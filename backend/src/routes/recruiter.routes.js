import { Router } from "express";
import { protect, authorize } from "../middleware/auth.js";
import { uploadLogo } from "../middleware/upload.js";
import * as c from "../controllers/recruiter.controller.js";

const router = Router();
router.use(protect, authorize("recruiter"));

router.get("/company", c.getCompany);
router.post("/company", uploadLogo, c.saveCompany);

router.get("/jobs", c.myJobs);
router.post("/jobs", c.createJob);
router.get("/jobs/:id", c.getMyJob);
router.put("/jobs/:id", c.updateJob);
router.delete("/jobs/:id", c.deleteJob);
router.get("/jobs/:id/applicants", c.jobApplicants);

router.get("/applicants/:id", c.getApplicant);
router.post("/applicants/:id/opened", c.markApplicantOpened);
router.post("/applicants/:id/status", c.setApplicantStatus);
router.get("/applicants/:id/resume", c.downloadApplicantResume);

router.get("/interviews", c.recruiterInterviews);
router.post("/interviews", c.scheduleInterview);
router.post("/interviews/:id/status", c.setInterviewStatus);

router.get("/stats", c.recruiterStats);

export default router;
