import Job from "../models/Job.js";
import Application, { STATUSES } from "../models/Application.js";
import Interview from "../models/Interview.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { matchJob, today, nowTime, shortTitle } from "../utils/match.js";
import { uploadBuffer, deleteAsset, resumeFetchUrl } from "../utils/cloudinary.js";
import { resumeInfo } from "../utils/serialize.js";
import { str, oneOf, list, isDate, isTime, httpUrl } from "../utils/validate.js";
import { notify } from "../services/notify.js";
import { streamRemoteFile } from "./media.controller.js";

const JOB_TYPES = ["Full-time", "Internship", "Part-time", "Contract"];
const INTERVIEW_MODES = ["Online", "In-person", "Phone"];

// Shape used by Applicants, ApplicantDetail, ScheduleInterviewModal.
export const toApplicant = (app, job) => {
  const u = app.student;
  const p = u.profile || {};
  const skills = (p.skills || "").split(",").map((s) => s.trim()).filter(Boolean);
  return {
    id: app._id.toString(),
    jobId: job._id.toString(),
    isReal: true,
    student: {
      id: u._id.toString(),
      name: p.name || u.name,
      email: u.email,
      phone: p.phone || "",
      branch: p.branch || "Not provided",
      graduationYear: p.graduationYear || "-",
      cgpa: p.cgpa || "-",
      skills,
      bio: p.bio || "This student has not added a bio yet.",
    },
    appliedAt: app.appliedAt.getTime(),
    ...matchJob(job.skills, skills),
    resume: resumeInfo(p.resume),
    resumeName: p.resume?.name || "No resume uploaded",
    status: app.status,
  };
};

const ownJob = async (req) => {
  const job = await Job.findById(req.params.id);
  if (!job || !job.owner.equals(req.user._id)) throw new ApiError("Job not found", 404);
  return job;
};

const ownApplicationById = async (id, user) => {
  if (typeof id !== "string" || !/^[a-f\d]{24}$/i.test(id)) throw new ApiError("Applicant not found", 404);
  const app = await Application.findById(id).populate("student").populate("job");
  if (!app || !app.job || !app.student || !app.job.owner.equals(user._id)) throw new ApiError("Applicant not found", 404);
  return app;
};
const ownApplication = (req) => ownApplicationById(req.params.id, req.user);

// The company shown on a job always comes from the recruiter's own (admin-verified) company profile.
const companyName = (user) => user.companyProfile?.name || user.company || "";

// Validates the job fields that were actually sent. `full` = creating (required fields enforced).
const cleanJob = (body, { full }) => {
  const out = {};
  const has = (k) => body[k] !== undefined;
  if (full || has("title")) out.title = str(body.title, "Job title", { required: true, max: 120 });
  if (full || has("location")) out.location = str(body.location, "Location", { required: true, max: 100 });
  if (has("type") || full) out.type = oneOf(body.type, "Job type", JOB_TYPES, "Full-time");
  if (has("salary")) out.salary = str(body.salary, "Salary", { max: 60 });
  if (has("description")) out.description = str(body.description, "Description", { max: 5000 });
  if (has("requirements")) out.requirements = list(body.requirements, "Requirements", { maxItems: 20, maxLen: 300 });
  if (full || has("skills")) {
    out.skills = list(body.skills, "Skills", { maxItems: 30, maxLen: 40 });
    if (!out.skills.length) throw new ApiError("Add at least one required skill.");
  }
  if (has("status")) out.status = oneOf(body.status, "Status", ["open", "closed"]);
  return out;
};

// ===== company =====
// GET /api/recruiter/company
export const getCompany = (req, res) => {
  const c = req.user.companyProfile?.toObject?.() || {};
  res.json({
    company: { name: c.name || req.user.company || "", website: c.website || "", industry: c.industry || "", size: c.size || "1-10", location: c.location || "", about: c.about || "", logo: c.logo || "" },
    verified: req.user.verified,
  });
};

// POST /api/recruiter/company  (multipart: fields + optional "logo" image)
export const saveCompany = asyncHandler(async (req, res) => {
  const user = req.user;
  const clean = {
    name: str(req.body.name, "Company name", { required: true, max: 100 }),
    website: httpUrl(req.body.website, "Website", 200),
    industry: str(req.body.industry, "Industry", { max: 80 }),
    size: str(req.body.size, "Company size", { max: 20 }),
    location: str(req.body.location, "Location", { max: 100 }),
    about: str(req.body.about, "About", { max: 2000 }),
  };
  Object.keys(clean).forEach((f) => {
    if (req.body[f] !== undefined || f === "name") user.companyProfile[f] = clean[f];
  });
  user.company = user.companyProfile.name;

  const oldLogoId = user.companyProfile.logoPublicId;
  if (req.file) {
    const result = await uploadBuffer(req.file.buffer, {
      folder: "recruitai/logos",
      resource_type: "image",
      transformation: [{ width: 300, height: 300, crop: "fill", gravity: "auto" }, { quality: "auto", fetch_format: "auto" }],
    });
    user.companyProfile.logo = result.secure_url;
    user.companyProfile.logoPublicId = result.public_id;
  }
  user.markModified("companyProfile");
  await user.save();

  if (req.file) await deleteAsset(oldLogoId, "image");

  // Keep everything that was copied from the profile in sync (the name used to go stale on old jobs).
  const jobUpdate = { company: user.companyProfile.name };
  if (req.file) jobUpdate.logo = user.companyProfile.logo;
  await Job.updateMany({ owner: user._id }, jobUpdate);
  await Interview.updateMany({ recruiter: user._id }, { company: user.companyProfile.name });

  res.json({ message: "Company profile saved.", logo: user.companyProfile.logo || "" });
});

// ===== jobs =====
// GET /api/recruiter/jobs
export const myJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ owner: req.user._id }).sort({ createdAt: -1 });
  const counts = await Application.aggregate([{ $match: { job: { $in: jobs.map((j) => j._id) } } }, { $group: { _id: "$job", n: { $sum: 1 } } }]);
  const map = Object.fromEntries(counts.map((c) => [c._id.toString(), c.n]));
  res.json({ jobs: jobs.map((j) => ({ ...j.toJSON(), applicantCount: map[j._id.toString()] || 0 })) });
});

// POST /api/recruiter/jobs
export const createJob = asyncHandler(async (req, res) => {
  if (!req.user.verified) {
    throw new ApiError("Your recruiter account is waiting for admin verification. You can post jobs once it is verified.", 403);
  }
  const data = cleanJob(req.body, { full: true });
  const job = await Job.create({
    ...data,
    company: companyName(req.user), // never taken from the request
    status: "open",
    logo: req.user.companyProfile?.logo || "/ai.png",
    owner: req.user._id,
    ownerEmail: req.user.email,
  });
  res.status(201).json({ message: "Job posted.", job });
});

// GET /api/recruiter/jobs/:id
export const getMyJob = asyncHandler(async (req, res) => res.json({ job: await ownJob(req) }));

// PUT /api/recruiter/jobs/:id
export const updateJob = asyncHandler(async (req, res) => {
  const job = await ownJob(req);
  const data = cleanJob(req.body, { full: false });
  if (job.adminClosed && data.status === "open") {
    throw new ApiError("This job was closed by an admin and can't be reopened. Please contact the admin.", 403);
  }
  Object.assign(job, data);
  job.company = companyName(req.user);
  await job.save();
  res.json({ message: "Job updated.", job });
});

// DELETE /api/recruiter/jobs/:id
export const deleteJob = asyncHandler(async (req, res) => {
  const job = await ownJob(req);
  await removeJobCascade(job);
  res.json({ message: "Job deleted." });
});

export const removeJobCascade = async (job) => {
  const apps = await Application.find({ job: job._id }).populate("student", "name email prefs");
  await Promise.all(apps.map((a) => a.student && notify(a.student, "Job removed", `${job.title} at ${job.company} is no longer available.`, "warning", { link: "/jobs" })));
  await Interview.deleteMany({ jobId: job._id });
  await Application.deleteMany({ job: job._id });
  await job.deleteOne();
};

// ===== applicants =====
// GET /api/recruiter/jobs/:id/applicants
export const jobApplicants = asyncHandler(async (req, res) => {
  const job = await ownJob(req);
  const apps = await Application.find({ job: job._id }).populate("student").sort({ appliedAt: -1 });
  res.json({ job, applicants: apps.filter((a) => a.student).map((a) => toApplicant(a, job)) });
});

// GET /api/recruiter/applicants/:id   (read-only: opening a profile through a link/prefetch changes nothing)
export const getApplicant = asyncHandler(async (req, res) => {
  const app = await ownApplication(req);
  res.json({ applicant: toApplicant(app, app.job), job: app.job });
});

// POST /api/recruiter/applicants/:id/opened   (the page calls this once the recruiter really looks at the profile)
export const markApplicantOpened = asyncHandler(async (req, res) => {
  const app = await ownApplication(req);
  if (app.status === "Applied") {
    app.status = "Under Review";
    await app.save();
  }
  res.json({ status: app.status });
});

// POST /api/recruiter/applicants/:id/status
export const setApplicantStatus = asyncHandler(async (req, res) => {
  const status = oneOf(req.body.status, "Status", STATUSES);
  const app = await ownApplication(req);
  if (app.status === status) return res.json({ message: "Status updated." }); // no duplicate notification
  app.status = status;
  await app.save();
  await notify(app.student, "Application update", `Your application for ${app.job.title} at ${app.job.company} is now: ${status}.`, status === "Rejected" ? "warning" : "success", { link: "/applications" });
  res.json({ message: "Status updated." });
});

// GET /api/recruiter/applicants/:id/resume
export const downloadApplicantResume = asyncHandler(async (req, res) => {
  const app = await ownApplication(req);
  const r = app.student.profile?.resume;
  if (!r?.url) throw new ApiError("This student has not uploaded a resume.", 404);
  await streamRemoteFile(res, resumeFetchUrl(r), r.name);
});

// ===== interviews =====
// GET /api/recruiter/interviews
export const recruiterInterviews = asyncHandler(async (req, res) => {
  const interviews = await Interview.find({ recruiter: req.user._id }).sort({ date: -1, time: -1 });
  res.json({ interviews });
});

// POST /api/recruiter/interviews
export const scheduleInterview = asyncHandler(async (req, res) => {
  const { date, time } = req.body;
  if (!isDate(date) || !isTime(time)) throw new ApiError("Please choose a valid date and time.");
  const mode = oneOf(req.body.mode, "Mode", INTERVIEW_MODES, "Online");
  let link = str(req.body.link, "Meeting link / location", { required: true, max: 500 });
  // "meet.google.com/abc" -> "https://meet.google.com/abc" so the candidate gets a clickable link.
  if (mode === "Online" && !/^[a-z][a-z0-9+.-]*:/i.test(link) && /^[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(link)) link = `https://${link}`;
  if (/^\s*(javascript|data|vbscript|file):/i.test(link)) throw new ApiError("Meeting link must be a normal web link or an address.");
  const notes = str(req.body.notes, "Notes", { max: 1000 });

  // Compared in the platform time zone (see utils/match.js), not in UTC.
  if (date < today() || (date === today() && time <= nowTime())) throw new ApiError("Interview date and time cannot be in the past.");

  const app = await ownApplicationById(req.body.applicantId, req.user);
  const { job, student } = app;
  if (app.status === "Rejected") throw new ApiError("This candidate was rejected. Change their status before scheduling an interview.");
  if (await Interview.exists({ applicantId: app._id, status: "Scheduled" })) {
    throw new ApiError("This candidate already has a scheduled interview. Cancel it first to schedule a new one.");
  }

  const interview = await Interview.create({
    applicantId: app._id,
    jobId: job._id,
    jobTitle: job.title,
    company: job.company,
    student: student._id,
    studentName: student.profile?.name || student.name,
    studentEmail: student.email,
    recruiter: req.user._id,
    recruiterName: req.user.name,
    recruiterEmail: req.user.email,
    date, time, mode, link, notes,
  });

  if (["Applied", "Under Review"].includes(app.status)) {
    app.status = "Shortlisted";
    await app.save();
  }

  await notify(
    student,
    "Interview scheduled",
    `${job.company} scheduled an interview for ${job.title} on ${date} at ${time} (${mode}).${link ? ` Link/location: ${link}.` : ""}${notes ? ` Notes: ${notes}` : ""}`,
    "success",
    { link: "/interviews" }
  );
  res.status(201).json({ message: "Interview scheduled.", interview });
});

// POST /api/recruiter/interviews/:id/status
export const setInterviewStatus = asyncHandler(async (req, res) => {
  const status = oneOf(req.body.status, "Status", ["Scheduled", "Completed", "Cancelled"]);
  const item = await Interview.findOne({ _id: req.params.id, recruiter: req.user._id });
  if (!item) throw new ApiError("Interview not found", 404);
  if (item.status === status) return res.json({ message: "Interview updated." });
  item.status = status;
  await item.save();
  await notify(item.student, `Interview ${status.toLowerCase()}`, `Your interview for ${item.jobTitle} at ${item.company} was marked ${status.toLowerCase()}.`, status === "Cancelled" ? "warning" : "info", { link: "/interviews" });
  res.json({ message: "Interview updated." });
});

// ===== dashboard =====
// GET /api/recruiter/stats
export const recruiterStats = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ owner: req.user._id });
  const apps = await Application.find({ job: { $in: jobs.map((j) => j._id) } }).populate("student").sort({ appliedAt: -1 });
  const jobById = Object.fromEntries(jobs.map((j) => [j._id.toString(), j]));
  const all = apps.filter((a) => a.student).map((a) => ({ ...toApplicant(a, jobById[a.job.toString()]), jobTitle: jobById[a.job.toString()].title }));

  const byStatus = STATUSES.map((name) => ({ name, value: all.filter((a) => a.status === name).length }));
  const upcoming = await Interview.countDocuments({ recruiter: req.user._id, status: "Scheduled", $or: [{ date: { $gt: today() } }, { date: today(), time: { $gte: nowTime() } }] });

  res.json({
    totalJobs: jobs.length,
    openJobs: jobs.filter((j) => j.status !== "closed").length,
    totalApplicants: all.length,
    shortlisted: byStatus.find((x) => x.name === "Shortlisted").value,
    selected: byStatus.find((x) => x.name === "Selected").value,
    upcomingInterviews: upcoming,
    byStatus,
    perJob: jobs.map((j) => ({ name: shortTitle(j.title), value: all.filter((a) => a.jobId === j._id.toString()).length })),
    recent: all.slice(0, 5).map((a) => ({ id: a.id, name: a.student.name, jobTitle: a.jobTitle, status: a.status, matchScore: a.matchScore })),
    verified: req.user.verified,
  });
});