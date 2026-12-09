import { Router } from "express";
import rateLimit from "express-rate-limit";
import { protect, authorize } from "../middleware/auth.js";
import { uploadResumeForAnalysis } from "../middleware/upload.js";
import * as c from "../controllers/ai.controller.js";

const router = Router();
const aiLimiter = rateLimit({ windowMs: 60 * 1000, max: 15, message: { message: "Too many AI requests. Wait a minute and try again." } });
router.use(protect, authorize("student"), aiLimiter);

router.post("/resume-analyze", uploadResumeForAnalysis, c.resumeAnalyze);
router.get("/career-suggestions", c.careers);
router.post("/interview-questions", c.questions);
router.post("/evaluate", c.evaluate);

export default router;
