import { Router } from "express";
import { protect, authorize } from "../middleware/auth.js";
import { uploadResume } from "../middleware/upload.js";
import * as c from "../controllers/student.controller.js";

const router = Router();
const student = [protect, authorize("student")];

router.get("/profile", protect, c.getProfile);
router.post("/profile", protect, uploadResume, c.saveProfile);
router.get("/profile/resume/download", ...student, c.downloadMyResume);

router.get("/jobs", c.listJobs); // public listing
router.get("/jobs/matches", ...student, c.jobMatches);
router.get("/jobs/:id", protect, c.getJob);
router.post("/jobs/:id/apply", ...student, c.applyJob);
router.post("/jobs/:id/withdraw", ...student, c.withdrawJob);

router.get("/applications", ...student, c.myApplications);
router.get("/student/stats", ...student, c.studentStats);
router.get("/interviews", ...student, c.myInterviews);

router.get("/feedback", ...student, c.listFeedback);
router.post("/feedback", ...student, c.createFeedback);
router.get("/feedback/:id", ...student, c.getFeedback);

export default router;
