import path from "path";
import Job from "../models/Job.js";
import Application from "../models/Application.js";
import Interview from "../models/Interview.js";
import Feedback from "../models/Feedback.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { matchJob, today, nowTime } from "../utils/match.js";
import { uploadBuffer, deleteResume, resumeFetchUrl } from "../utils/cloudinary.js";
import { publicJob, resumeInfo } from "../utils/serialize.js";
import { str, score, list } from "../utils/validate.js";
import { notify } from "../services/notify.js";
import { streamRemoteFile } from "./media.controller.js";

const PROFILE_FIELDS = ["name", "phone", "branch", "graduationYear", "cgpa", "skills", "bio"];
const PROFILE_LIMITS = { name: 100, phone: 20, branch: 100, graduationYear: 10, cgpa: 10, skills: 1000, bio: 1000 };
const MAX_JOB_LIST = 500; 

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const profileOut = (user) => {
  const p = user.profile?.toObject?.() || user.profile || {};
  return {
    name: p.name || user.name,
    email: user.email,
    phone: p.phone || "",
    branch: p.branch || "",
    graduationYear: p.graduationYear || "",
    cgpa: p.cgpa || "",
    skills: p.skills || "",
    bio: p.bio || "",
    resume: resumeInfo(p.resume),
  };
};


export const getProfile = (req, res) => {
  const u = req.user;
  if (u.role !== "student") return res.json({ profile: { name: u.name, email: u.email } });
  res.json({ profile: profileOut(u) });
};

// POST /api/profile  (multipart: fields + optional "resume" file, or removeResume=true)
export const saveProfile = asyncHandler(async (req, res) => {
  const user = req.user;
  if (user.role !== "student") throw new ApiError("Only students have this profile.", 403);

  const clean = {};
  PROFILE_FIELDS.forEach((f) => {
    if (req.body[f] !== undefined) clean[f] = str(req.body[f], f, { max: PROFILE_LIMITS[f] });
  });
  if (clean.skills !== undefined) clean.skills = list(clean.skills, "Skills", { maxItems: 40, maxLen: 50 }).join(", ");
  Object.assign(user.profile, clean);
  if (user.profile.name) user.name = user.profile.name;

  const old = user.profile.resume?.publicId ? { ...user.profile.resume.toObject() } : null;

  if (req.file) {
    const ext = path.extname(req.file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, "") || ".pdf";
    const result = await uploadBuffer(req.file.buffer, {
      folder: "recruitai/resumes",
      resource_type: "raw",
      type: "authenticated", // private: no public URL exists for this file
      public_id: `resume_${user._id}_${Date.now()}${ext}`,
    });
    user.profile.resume = {
      name: req.file.originalname.slice(0, 200),
      size: req.file.size,
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: "raw",
      accessType: "authenticated",
    };
  } else if (String(req.body.removeResume) === "true") {
    user.profile.resume = undefined;
  }

  user.markModified("profile");
  await user.save();
  if (old && old.publicId !== user.profile.resume?.publicId) await deleteResume(old);

  res.json({ message: "Profile saved.", profile: profileOut(user) });
});

export const downloadMyResume = asyncHandler(async (req, res) => {
  const r = req.user.profile?.resume;
  if (!r?.url) throw new ApiError("No resume uploaded.", 404);
  await streamRemoteFile(res, resumeFetchUrl(r), r.name);
});


export const listJobs = asyncHandler(async (req, res) => {
  const q = str(req.query.q, "Search", { max: 100 });
  const type = str(req.query.type, "Type", { max: 30 });
  const location = str(req.query.location, "Location", { max: 100 });

  const filter = { status: "open" };
  if (type && type !== "All") filter.type = type;
  if (location && location !== "All") filter.location = new RegExp(escapeRegex(location), "i");
  if (q) {
    const re = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ title: re }, { company: re }, { skills: re }, { location: re }];
  }
  const jobs = await Job.find(filter).sort({ createdAt: -1 }).limit(MAX_JOB_LIST);
  res.json({ jobs: jobs.map(publicJob) });
});


export const jobMatches = asyncHandler(async (req, res) => {
  const skills = req.user.skillList();
  const jobs = (await Job.find({ status: "open" }).sort({ createdAt: -1 }).limit(MAX_JOB_LIST))
    .map((j) => ({ ...publicJob(j), ...matchJob(j.skills, skills) }))
    .sort((a, b) => b.matchScore - a.matchScore);
  res.json({ jobs, hasSkills: skills.length > 0 });
});


export const getJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError("Job not found", 404);
  const hasApplied = !!(await Application.exists({ job: job._id, student: req.user._id }));
  res.json({ job: { ...publicJob(job), hasApplied } });
});

// POST /api/jobs/:id/apply
export const applyJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError("Job not found", 404);
  if (job.status === "closed") throw new ApiError("This job is no longer accepting applications.");
  if (await Application.exists({ job: job._id, student: req.user._id })) throw new ApiError("You have already applied to this job.");

  await Application.create({ job: job._id, student: req.user._id });
  await notify(job.owner, "New application", `${req.user.name} applied for ${job.title}.`, "info", { link: `/recruiter/jobs/${job._id}/applicants` });
  await notify(req.user, "Application submitted", `You applied for ${job.title} at ${job.company}.`, "success", { link: "/applications" });
  res.status(201).json({ message: "Applied successfully." });
});


export const withdrawJob = asyncHandler(async (req, res) => {
  const app = await Application.findOne({ job: req.params.id, student: req.user._id }).populate("job", "title company owner");
  if (!app) throw new ApiError("You have not applied to this job.", 404);
  if (app.status === "Selected") {
    throw new ApiError("You have been selected for this job, so it can't be withdrawn here. Please contact the recruiter.");
  }

  const cancelled = await Interview.find({ applicantId: app._id, status: "Scheduled" });
  await Interview.updateMany({ applicantId: app._id, status: "Scheduled" }, { status: "Cancelled" });
  await app.deleteOne();

  if (app.job) {
    const extra = cancelled.length ? ` ${cancelled.length === 1 ? "Their scheduled interview was" : "Their scheduled interviews were"} cancelled.` : "";
    await notify(app.job.owner, "Application withdrawn", `${req.user.name} withdrew their application for ${app.job.title}.${extra}`, "warning", { link: `/recruiter/jobs/${app.job._id}/applicants` });
  }
  res.json({ message: "Application withdrawn." });
});


export const myApplications = asyncHandler(async (req, res) => {
  const apps = await Application.find({ student: req.user._id }).populate("job").sort({ appliedAt: -1 });
  const applications = apps
    .filter((a) => a.job)
    .map((a) => ({ ...publicJob(a.job), applicationId: a._id.toString(), appliedAt: a.appliedAt.getTime(), status: a.status }));
  res.json({ applications });
});


export const studentStats = asyncHandler(async (req, res) => {
  const user = req.user;
  const apps = await Application.find({ student: user._id }).populate("job", "_id");
  const mine = apps.filter((a) => a.job);
  const count = (s) => mine.filter((a) => a.status === s).length;

  const p = user.profile || {};
  const filled = PROFILE_FIELDS.filter((f) => p[f]).length + (p.resume?.url ? 1 : 0);
  const skills = user.skillList();

  const topMatches = (await Job.find({ status: "open" }).sort({ createdAt: -1 }).limit(MAX_JOB_LIST))
    .map((j) => ({ ...publicJob(j), ...matchJob(j.skills, skills) }))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3);

  const upcoming = await Interview.find({ student: user._id, status: "Scheduled", $or: [{ date: { $gt: today() } }, { date: today(), time: { $gte: nowTime() } }] }).sort({ date: 1, time: 1 }).limit(3);

  res.json({
    applied: mine.length,
    underReview: count("Under Review"),
    shortlisted: count("Shortlisted"),
    selected: count("Selected"),
    rejected: count("Rejected"),
    profileCompletion: Math.round((filled / 8) * 100),
    hasSkills: skills.length > 0,
    topMatches,
    upcomingInterviews: upcoming,
  });
});


export const myInterviews = asyncHandler(async (req, res) => {
  const docs = await Interview.find({ student: req.user._id })
    .sort({ date: -1, time: -1 })
    .populate("recruiter", "name email company companyProfile profile.phone")
    .populate("jobId", "title location type salary logo");
  // Only the public company / recruiter details a candidate needs for their own interview.
  const interviews = docs.map((d) => {
    const o = d.toJSON();
    o.expired = d.status === "Scheduled" && (d.date < today() || (d.date === today() && d.time < nowTime()));
    const r = d.recruiter && d.recruiter.name ? d.recruiter : null;
    const j = d.jobId && d.jobId.title ? d.jobId : null;
    const c = r?.companyProfile || {};
    o.recruiter = r?.id || o.recruiter?.toString?.() || null;
    o.jobId = j?.id || null;
    o.recruiterInfo = { name: r?.name || o.recruiterName, email: r?.email || o.recruiterEmail, phone: r?.profile?.phone || "" };
    o.companyInfo = {
      name: c.name || r?.company || o.company,
      logo: c.logo || j?.logo || "",
      website: c.website || "",
      industry: c.industry || "",
      size: c.size || "",
      location: c.location || "",
      about: c.about || "",
    };
    o.jobInfo = j ? { title: j.title, location: j.location, type: j.type, salary: j.salary } : { title: o.jobTitle };
    return o;
  });
  res.json({ interviews });
});


export const listFeedback = asyncHandler(async (req, res) => {
  const feedbacks = await Feedback.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ feedbacks });
});


export const getFeedback = asyncHandler(async (req, res) => {
  const feedback = await Feedback.findOne({ _id: req.params.id, user: req.user._id });
  if (!feedback) throw new ApiError("Feedback not found", 404);
  res.json({ feedback });
});


export const createFeedback = asyncHandler(async (req, res) => {
  const b = req.body;
  const scores = {
    communication: score(b.communication, "Communication"),
    technical: score(b.technical, "Technical"),
    problemSolving: score(b.problemSolving, "Problem solving"),
    culturalFit: score(b.culturalFit, "Cultural fit"),
    confidence: score(b.confidence, "Confidence"),
  };
  
  if (Object.values(scores).every((v) => v === 0)) throw new ApiError("This interview had no answers to evaluate, so no feedback was saved.");

  const feedback = await Feedback.create({
    user: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: str(b.role, "Role", { max: 100 }) || "General",
    ...scores,
    summary: str(b.summary, "Summary", { max: 3000 }),
    suggestions: list(b.suggestions, "Suggestions", { maxItems: 10, maxLen: 300 }),
  });
  res.status(201).json({ message: "Feedback saved.", feedback });
});