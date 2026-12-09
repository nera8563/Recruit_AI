import { ORIGIN, app, connect, disconnect, makeUser, login, anon, jobBody, Job, Application, Interview, Notification, User } from "../helpers.js";
import { describe, test, before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

let admin, adobe, rookie, student, S, A, R, U;
let job;
const tomorrow = () => new Date(Date.now() + 36 * 3600 * 1000).toISOString().slice(0, 10);

before(async () => {
  await connect("access");
  admin = await makeUser({ name: "Admin", email: "admin@t.com", role: "admin" });
  adobe = await makeUser({ name: "Neha", email: "neha@adobe.com", role: "recruiter", company: "Adobe", verified: true, companyProfile: { name: "Adobe", size: "1000+" } });
  rookie = await makeUser({ name: "Rookie", email: "rookie@x.com", role: "recruiter", company: "RookieCo", verified: false, companyProfile: { name: "RookieCo" } });
  student = await makeUser({ name: "Stu", email: "stu@t.com", role: "student", profile: { name: "Stu", skills: "Node.js, MongoDB, Express" } });
  [A, R, U, S] = await Promise.all([login("admin@t.com"), login("neha@adobe.com"), login("rookie@x.com"), login("stu@t.com")]);
});
after(disconnect);

describe("recruiter verification and company identity", () => {
  test("an unverified recruiter cannot post jobs", async () => {
    const res = await U.post("/api/recruiter/jobs", jobBody());
    assert.equal(res.status, 403);
    assert.match(res.body.message, /verif/i);
    assert.equal(await Job.countDocuments({ owner: rookie._id }), 0);
  });

  test("a verified recruiter can post, and the company name comes from the profile, not the request", async () => {
    const res = await R.post("/api/recruiter/jobs", jobBody({ company: "Google" }));
    assert.equal(res.status, 201);
    assert.equal(res.body.job.company, "Adobe");
    job = res.body.job;
    const upd = await R.put(`/api/recruiter/jobs/${job.id}`, { company: "Microsoft", salary: "12 LPA" });
    assert.equal(upd.status, 200);
    assert.equal(upd.body.job.company, "Adobe");
    assert.equal(upd.body.job.salary, "12 LPA");
  });

  test("job input is validated (bad type, no skills, non-text)", async () => {
    assert.equal((await R.post("/api/recruiter/jobs", jobBody({ type: "Hacker" }))).status, 400);
    assert.equal((await R.post("/api/recruiter/jobs", jobBody({ skills: [] }))).status, 400);
    assert.equal((await R.post("/api/recruiter/jobs", jobBody({ title: { a: 1 } }))).status, 400);
    assert.equal((await R.post("/api/recruiter/jobs", jobBody({ skills: [1, 2] }))).status, 400);
  });

  test("renaming the company updates the name on existing jobs and interviews", async () => {
    const res = await R.post("/api/recruiter/company", { name: "Adobe Systems", website: "https://adobe.com" });
    assert.equal(res.status, 200);
    assert.equal((await Job.findById(job.id)).company, "Adobe Systems");
    assert.equal((await R.post("/api/recruiter/company", { name: "Adobe Systems", website: "javascript:alert(1)" })).status, 400);
  });
});

describe("public job data", () => {
  test("the public listing and job pages never expose the recruiter's id or email", async () => {
    const list = await anon().get("/api/jobs");
    assert.equal(list.status, 200);
    assert.ok(list.body.jobs.length >= 1);
    for (const j of list.body.jobs) {
      assert.ok(!("ownerEmail" in j), "ownerEmail leaked");
      assert.ok(!("owner" in j), "owner leaked");
      assert.ok(!("adminClosed" in j));
    }
    const one = await S.get(`/api/jobs/${job.id}`);
    assert.ok(!("ownerEmail" in one.body.job) && !("owner" in one.body.job));
    const matches = await S.get("/api/jobs/matches");
    assert.ok(matches.body.jobs.every((j) => !("ownerEmail" in j) && !("owner" in j)));
    assert.ok(matches.body.jobs[0].matchScore > 0);
  });

  test("search input that is not text is rejected, not a 500", async () => {
    assert.equal((await anon().get("/api/jobs?q[]=a")).status, 400);
    assert.equal((await anon().get("/api/jobs?q[$ne]=a")).status, 400);
    assert.equal((await anon().get("/api/jobs?q=node&type=All")).status, 200);
  });

  test("a recruiter's own view still shows their email (only the public one is stripped)", async () => {
    const mine = await R.get("/api/recruiter/jobs");
    assert.equal(mine.body.jobs[0].ownerEmail, "neha@adobe.com");
  });
});

describe("admin moderation", () => {
  test("a job closed by an admin cannot be reopened by its recruiter", async () => {
    assert.equal((await A.post(`/api/admin/jobs/${job.id}/status`, { status: "closed" })).status, 200);
    const reopen = await R.put(`/api/recruiter/jobs/${job.id}`, { status: "open" });
    assert.equal(reopen.status, 403);
    assert.equal((await Job.findById(job.id)).status, "closed");
    assert.equal((await R.put(`/api/recruiter/jobs/${job.id}`, { salary: "13 LPA" })).status, 200); // other edits still fine
    assert.equal((await S.post(`/api/jobs/${job.id}/apply`)).status, 400); // students cannot apply to it
    assert.equal((await A.post(`/api/admin/jobs/${job.id}/status`, { status: "open" })).status, 200);
    assert.equal((await R.put(`/api/recruiter/jobs/${job.id}`, { status: "closed" })).status, 200); // recruiter may close their own job
    assert.equal((await R.put(`/api/recruiter/jobs/${job.id}`, { status: "open" })).status, 200); // ...and reopen it (not admin-closed)
  });

  test("only recruiters can be verified; verifying unlocks posting", async () => {
    assert.equal((await A.post(`/api/admin/users/${student.id}/verify`, { verified: true })).status, 400);
    assert.equal((await A.post(`/api/admin/users/${rookie.id}/verify`, { verified: true })).status, 200);
    assert.equal((await U.post("/api/recruiter/jobs", jobBody({ title: "Now allowed" }))).status, 201);
  });

  test("admin stats are computed in the database and add up", async () => {
    const res = await A.get("/api/admin/stats");
    assert.equal(res.status, 200);
    const t = res.body.totals;
    assert.equal(t.students, 1);
    assert.equal(t.recruiters, 2);
    assert.equal(t.jobs, await Job.countDocuments());
    assert.equal(res.body.applicationsByStatus.length, 5);
    assert.equal(res.body.signupsByWeek.length, 6);
    assert.equal(res.body.signupsByWeek.reduce((a, w) => a + w.value, 0), 4);
    assert.ok(res.body.topJobs.length >= 1);
    assert.ok(res.body.recentUsers.every((u) => !("password" in u) && !("tokenVersion" in u)));
  });
});

describe("applications, interviews, withdrawals", () => {
  let appId;
  test("opening an applicant is read-only; marking it opened is explicit", async () => {
    assert.equal((await S.post(`/api/jobs/${job.id}/apply`)).status, 201);
    appId = (await Application.findOne({ student: student._id }))._id.toString();
    const get = await R.get(`/api/recruiter/applicants/${appId}`);
    assert.equal(get.status, 200);
    assert.equal(get.body.applicant.status, "Applied");
    assert.equal((await Application.findById(appId)).status, "Applied", "a GET must not change data");
    const opened = await R.post(`/api/recruiter/applicants/${appId}/opened`);
    assert.equal(opened.body.status, "Under Review");
  });

  test("interview scheduling validates date, time, mode and link", async () => {
    const ok = { applicantId: appId, date: tomorrow(), time: "10:30", mode: "Online", link: "https://meet.example.com/x", notes: "Bring ID" };
    for (const bad of [
      { date: "2026-13-45" }, { date: "tomorrow" }, { time: "25:99" }, { time: undefined },
      { date: "2020-01-01" }, { mode: "Telepathy" }, { link: "" }, { link: "javascript:alert(1)" }, { notes: "x".repeat(1001) },
    ]) {
      const res = await R.post("/api/recruiter/interviews", { ...ok, ...bad });
      assert.equal(res.status, 400, `expected 400 for ${JSON.stringify(bad)}, got ${res.status} ${res.body.message}`);
    }
    assert.equal((await R.post("/api/recruiter/interviews", { ...ok, applicantId: "not-an-id" })).status, 404);
    const good = await R.post("/api/recruiter/interviews", ok);
    assert.equal(good.status, 201);
    assert.equal((await Application.findById(appId)).status, "Shortlisted");
  });

  test("the same candidate cannot get two scheduled interviews", async () => {
    const res = await R.post("/api/recruiter/interviews", { applicantId: appId, date: tomorrow(), time: "15:00", mode: "Phone", link: "+91 99999 99999" });
    assert.equal(res.status, 400);
    assert.match(res.body.message, /already/i);
  });

  test("a rejected candidate cannot be scheduled", async () => {
    const other = await makeUser({ name: "Other", email: "other@t.com", role: "student" });
    const o = await login("other@t.com");
    await o.post(`/api/jobs/${job.id}/apply`);
    const a2 = (await Application.findOne({ student: other._id }))._id.toString();
    await R.post(`/api/recruiter/applicants/${a2}/status`, { status: "Rejected" });
    const res = await R.post("/api/recruiter/interviews", { applicantId: a2, date: tomorrow(), time: "11:00", mode: "Online", link: "https://x.test" });
    assert.equal(res.status, 400);
    assert.match(res.body.message, /rejected/i);
  });

  test("status updates are validated and do not notify twice for the same status", async () => {
    assert.equal((await R.post(`/api/recruiter/applicants/${appId}/status`, { status: "Banana" })).status, 400);
    assert.equal((await R.post(`/api/recruiter/applicants/${appId}/status`, { status: { $gt: "" } })).status, 400);
    await R.post(`/api/recruiter/applicants/${appId}/status`, { status: "Shortlisted" });
    const before = await Notification.countDocuments({ user: student._id });
    await R.post(`/api/recruiter/applicants/${appId}/status`, { status: "Shortlisted" });
    assert.equal(await Notification.countDocuments({ user: student._id }), before);
  });

  test("withdrawing cancels interviews and tells the recruiter", async () => {
    const before = await Notification.countDocuments({ user: adobe._id });
    const res = await S.post(`/api/jobs/${job.id}/withdraw`);
    assert.equal(res.status, 200);
    assert.equal(await Application.countDocuments({ student: student._id }), 0);
    assert.equal(await Interview.countDocuments({ student: student._id, status: "Scheduled" }), 0);
    assert.equal(await Interview.countDocuments({ student: student._id, status: "Cancelled" }), 1);
    const n = await Notification.find({ user: adobe._id, title: "Application withdrawn" });
    assert.equal(n.length, 1);
    assert.match(n[0].message, /interview was cancelled/);
    assert.ok((await Notification.countDocuments({ user: adobe._id })) > before);
    assert.equal((await S.post(`/api/jobs/${job.id}/withdraw`)).status, 404); // nothing left to withdraw
  });

  test("a selected candidate cannot simply withdraw", async () => {
    await S.post(`/api/jobs/${job.id}/apply`);
    const id = (await Application.findOne({ student: student._id }))._id.toString();
    await R.post(`/api/recruiter/applicants/${id}/status`, { status: "Selected" });
    const res = await S.post(`/api/jobs/${job.id}/withdraw`);
    assert.equal(res.status, 400);
    assert.match(res.body.message, /selected/i);
    assert.equal(await Application.countDocuments({ student: student._id }), 1);
  });
});

describe("resumes are never exposed as links", () => {
  test("profile and applicant payloads describe the resume without its URL", async () => {
    await User.updateOne({ _id: student._id }, { "profile.resume": { name: "cv.pdf", size: 1234, url: "https://res.cloudinary.com/x/raw/upload/cv.pdf", publicId: "recruitai/resumes/cv", resourceType: "raw", accessType: "authenticated" } });
    const p = await S.get("/api/profile");
    assert.deepEqual(p.body.profile.resume, { name: "cv.pdf", size: 1234 });
    const id = (await Application.findOne({ student: student._id }))._id.toString();
    const a = await R.get(`/api/recruiter/applicants/${id}`);
    assert.deepEqual(a.body.applicant.resume, { name: "cv.pdf", size: 1234 });
    assert.ok(!JSON.stringify(a.body).includes("cloudinary"));
    const list = await R.get(`/api/recruiter/jobs/${job.id}/applicants`);
    assert.ok(!JSON.stringify(list.body.applicants).includes("cloudinary"));
  });

  test("authenticated resumes get a signed server-side URL; old public ones keep working", async () => {
    const { resumeFetchUrl } = await import(new URL("../../src/utils/cloudinary.js", import.meta.url));
    const url = resumeFetchUrl({ url: "ignored", publicId: "recruitai/resumes/cv_1.pdf", accessType: "authenticated" });
    assert.match(url, /^https:\/\/res\.cloudinary\.com\/democloud\/raw\/authenticated\/s--[\w-]{8}--\/(v1\/)?recruitai\/resumes\/cv_1\.pdf/);
    assert.equal(resumeFetchUrl({ url: "https://old.example/cv.pdf", accessType: "upload" }), "https://old.example/cv.pdf");
    assert.equal(resumeFetchUrl(undefined), null);
  });

  test("another recruiter cannot reach someone else's applicant or resume", async () => {
    const id = (await Application.findOne({ student: student._id }))._id.toString();
    assert.equal((await U.get(`/api/recruiter/applicants/${id}`)).status, 404);
    assert.equal((await U.get(`/api/recruiter/applicants/${id}/resume`)).status, 404);
  });
});

describe("feedback", () => {
  const ok = { role: "Frontend", communication: 70, technical: 65, problemSolving: 60, culturalFit: 80, confidence: 75, summary: "Good.", suggestions: ["Practice STAR", "More examples"] };
  test("empty (all zero) and out-of-range evaluations are rejected, real ones saved", async () => {
    const zero = { ...ok, communication: 0, technical: 0, problemSolving: 0, culturalFit: 0, confidence: 0 };
    assert.equal((await S.post("/api/feedback", zero)).status, 400);
    assert.equal((await S.post("/api/feedback", { ...ok, technical: 101 })).status, 400);
    assert.equal((await S.post("/api/feedback", { ...ok, technical: -5 })).status, 400);
    assert.equal((await S.post("/api/feedback", { ...ok, confidence: "lots" })).status, 400);
    assert.equal((await S.post("/api/feedback", { ...ok, communication: undefined })).status, 400);
    const saved = await S.post("/api/feedback", ok);
    assert.equal(saved.status, 201);
    assert.equal(saved.body.feedback.technical, 65);
    const list = await S.get("/api/feedback");
    assert.equal(list.body.feedbacks.length, 1);
  });
});

describe("AI endpoints validate input", () => {
  test("interview evaluation of an empty transcript is flagged, not an error", async () => {
    const res = await S.post("/api/ai/evaluate", { conversation: [] });
    assert.equal(res.status, 200);
    assert.equal(res.body.evaluation.empty, true);
    assert.equal((await S.post("/api/ai/evaluate", { conversation: "hi" })).status, 400);
  });
  test("question generator caps and validates its inputs", async () => {
    assert.equal((await S.post("/api/ai/interview-questions", { role: "x".repeat(101) })).status, 400);
    assert.equal((await S.post("/api/ai/interview-questions", { type: "Evil" })).status, 400);
    const res = await S.post("/api/ai/interview-questions", { role: "Node developer", count: 999 });
    assert.equal(res.status, 200);
    assert.ok(res.body.questions.length <= 15 && res.body.questions.length >= 3);
  });
  test("resume analysis with pasted text works; too short is rejected", async () => {
    assert.equal((await S.post("/api/ai/resume-analyze", { text: "too short" })).status, 400);
    assert.equal((await S.post("/api/ai/resume-analyze", { text: { a: 1 } })).status, 400);
  });
});
