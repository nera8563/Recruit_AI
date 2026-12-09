import User from "../models/User.js";
import Job from "../models/Job.js";
import Application, { STATUSES } from "../models/Application.js";
import Interview from "../models/Interview.js";
import Notification from "../models/Notification.js";
import Feedback from "../models/Feedback.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { shortTitle } from "../utils/match.js";
import { oneOf } from "../utils/validate.js";
import { deleteAsset, deleteResume } from "../utils/cloudinary.js";
import { notify } from "../services/notify.js";
import { removeJobCascade } from "./recruiter.controller.js";

const LIST_CAP = 1000;
const WEEK = 7 * 86400000;

const findTarget = async (req, action) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError("User not found", 404);
  if (action && (user.role === "admin" || user._id.equals(req.user._id))) throw new ApiError(`You cannot ${action} this account.`);
  return user;
};

// GET /api/admin/users?role=
export const listUsers = asyncHandler(async (req, res) => {
  const filter = req.query.role ? { role: oneOf(req.query.role, "Role", ["student", "recruiter", "admin"]) } : {};
  const users = await User.find(filter).sort({ createdAt: -1 }).limit(LIST_CAP);
  res.json({ users });
});

// POST /api/admin/users/:id/block
export const blockUser = asyncHandler(async (req, res) => {
  const user = await findTarget(req, "block");
  user.blocked = !!req.body.blocked;
  await user.save();
  res.json({ message: user.blocked ? "User blocked." : "User unblocked." });
});

// POST /api/admin/users/:id/verify
export const verifyUser = asyncHandler(async (req, res) => {
  const user = await findTarget(req);
  if (user.role !== "recruiter") throw new ApiError("Only recruiter accounts are verified.");
  user.verified = !!req.body.verified;
  await user.save();
  await notify(
    user,
    user.verified ? "Account verified" : "Verification removed",
    user.verified ? "Your recruiter account has been verified by the admin. You can now post jobs." : "Your recruiter verification was removed by the admin.",
    user.verified ? "success" : "warning",
    { link: user.verified ? "/recruiter/jobs/new" : "/recruiter/company" }
  );
  res.json({ message: user.verified ? "Recruiter verified." : "Verification removed." });
});

// DELETE /api/admin/users/:id
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await findTarget(req, "delete");
  if (user.role === "recruiter") {
    for (const job of await Job.find({ owner: user._id })) await removeJobCascade(job);
    await Interview.deleteMany({ recruiter: user._id });
    await deleteAsset(user.companyProfile?.logoPublicId, "image");
  }
  if (user.role === "student") {
    const apps = await Application.find({ student: user._id });
    await Interview.deleteMany({ $or: [{ applicantId: { $in: apps.map((a) => a._id) } }, { student: user._id }] });
    await Application.deleteMany({ student: user._id });
    await Feedback.deleteMany({ user: user._id });
    await deleteResume(user.profile?.resume);
  }
  await Notification.deleteMany({ user: user._id });
  await user.deleteOne();
  res.json({ message: "User deleted." });
});

// GET /api/admin/jobs
export const listAllJobs = asyncHandler(async (_req, res) => {
  const jobs = await Job.find().sort({ createdAt: -1 }).limit(LIST_CAP);
  const counts = await Application.aggregate([{ $group: { _id: "$job", n: { $sum: 1 } } }]);
  const map = Object.fromEntries(counts.map((c) => [c._id.toString(), c.n]));
  res.json({ jobs: jobs.map((j) => ({ ...j.toJSON(), applicantCount: map[j._id.toString()] || 0 })) });
});

// POST /api/admin/jobs/:id/status
export const setJobStatus = asyncHandler(async (req, res) => {
  const status = oneOf(req.body.status, "Status", ["open", "closed"]);
  // adminClosed stops the recruiter from simply reopening a job an admin took down.
  const job = await Job.findByIdAndUpdate(req.params.id, { status, adminClosed: status === "closed" }, { new: true });
  if (!job) throw new ApiError("Job not found", 404);
  await notify(job.owner, `Job ${job.status === "closed" ? "closed" : "reopened"} by admin`, `${job.title} was marked ${job.status} by the admin.`, "warning", { link: "/recruiter/jobs" });
  res.json({ message: "Job updated." });
});

// DELETE /api/admin/jobs/:id
export const deleteAnyJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError("Job not found", 404);
  await notify(job.owner, "Job removed by admin", `${job.title} was removed by the admin.`, "warning", { link: "/recruiter/jobs" });
  await removeJobCascade(job);
  res.json({ message: "Job deleted." });
});

// GET /api/admin/stats   (database-side counting: nothing here loads whole collections into memory)
export const adminStats = asyncHandler(async (_req, res) => {
  const now = Date.now();
  const weekRanges = Array.from({ length: 6 }, (_, i) => ({
    name: `W${i + 1}`,
    start: new Date(now - (6 - i) * WEEK),
    end: new Date(now - (5 - i) * WEEK),
  }));

  const [byRole, jobsByStatus, jobsByType, appsByStatus, applications, interviews, pendingRecruiters, blocked, perJobAgg, recentUsers, weekCounts, latestJobs] =
    await Promise.all([
      User.aggregate([{ $group: { _id: "$role", n: { $sum: 1 } } }]),
      Job.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
      Job.aggregate([{ $group: { _id: "$type", n: { $sum: 1 } } }]),
      Application.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
      Application.countDocuments(),
      Interview.countDocuments(),
      User.countDocuments({ role: "recruiter", verified: false }),
      User.countDocuments({ blocked: true }),
      Application.aggregate([{ $group: { _id: "$job", n: { $sum: 1 } } }, { $sort: { n: -1 } }, { $limit: 6 }]),
      User.find().sort({ createdAt: -1 }).limit(5),
      Promise.all(weekRanges.map((w) => User.countDocuments({ createdAt: { $gt: w.start, $lte: w.end } }))),
      Job.find().sort({ createdAt: -1 }).limit(6).select("title"),
    ]);

  const roleCount = (r) => byRole.find((x) => x._id === r)?.n || 0;
  const statusCount = (s) => jobsByStatus.find((x) => x._id === s)?.n || 0;
  const toPairs = (rows) => rows.map((r) => ({ name: r._id, value: r.n }));

  const topIds = perJobAgg.map((r) => r._id);
  const titled = await Job.find({ _id: { $in: topIds } }).select("title");
  const titleById = Object.fromEntries(titled.map((j) => [j._id.toString(), j.title]));
  const topJobs = perJobAgg.filter((r) => titleById[r._id.toString()]).map((r) => ({ name: shortTitle(titleById[r._id.toString()]), value: r.n }));
  // pad with jobs that have no applications yet, so the chart is never empty on a fresh install
  for (const j of latestJobs) {
    if (topJobs.length >= 6) break;
    if (!topIds.some((id) => id.equals(j._id))) topJobs.push({ name: shortTitle(j.title), value: 0 });
  }

  res.json({
    totals: {
      students: roleCount("student"),
      recruiters: roleCount("recruiter"),
      jobs: jobsByStatus.reduce((a, r) => a + r.n, 0),
      openJobs: statusCount("open"),
      applications,
      interviews,
      pendingRecruiters,
      blocked,
    },
    usersByRole: toPairs(byRole),
    applicationsByStatus: STATUSES.map((name) => ({ name, value: appsByStatus.find((x) => x._id === name)?.n || 0 })),
    jobsByType: toPairs(jobsByType),
    signupsByWeek: weekRanges.map((w, i) => ({ name: w.name, value: weekCounts[i] })),
    topJobs,
    recentUsers,
  });
});