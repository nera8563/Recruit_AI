import { Router } from "express";
import rateLimit from "express-rate-limit";
import { protect } from "../middleware/auth.js";
import { signup, signin, signout, me, forgot, reset } from "../controllers/auth.controller.js";

const router = Router();
const make = (max, message) =>
  rateLimit({ windowMs: 15 * 60 * 1000, max, standardHeaders: true, legacyHeaders: false, skip: () => process.env.NODE_ENV === "test", message: { message } });

const authLimiter = make(50, "Too many attempts. Try again in a few minutes.");
const mailLimiter = make(10, "Too many reset requests. Try again in a few minutes."); // forgot/reset are the easiest to abuse

router.post("/signup", authLimiter, signup);
router.post("/signin", authLimiter, signin);
router.post("/signout", signout);
router.get("/me", protect, me);
router.post("/forgot", mailLimiter, forgot);
router.post("/reset", mailLimiter, reset);

export default router;
