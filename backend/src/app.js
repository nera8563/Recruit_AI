import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

import authRoutes from "./routes/auth.routes.js";
import studentRoutes from "./routes/student.routes.js";
import recruiterRoutes from "./routes/recruiter.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import { notFound, errorHandler } from "./middleware/error.js";
import { csrfGuard } from "./middleware/csrf.js";
import { noSqlGuard } from "./utils/sanitize.js";
import { allowedOrigins } from "./utils/config.js";

const app = express();

app.set("trust proxy", 1); // needed behind Render/Railway for secure cookies + rate limit
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: allowedOrigins(), credentials: true }));
app.use(express.json({ limit: "1mb" }));
// (no urlencoded parser: the frontend only sends JSON and multipart, and form posts from other sites are not welcome)
app.use(cookieParser());
app.use(noSqlGuard);
app.use(csrfGuard);
if (process.env.NODE_ENV !== "test") app.use(morgan("dev"));

// Coarse safety net for every API route; auth and AI routes add their own, stricter limits.
app.use(
  "/api",
  rateLimit({ windowMs: 60 * 1000, max: 300, standardHeaders: true, legacyHeaders: false, skip: () => process.env.NODE_ENV === "test", message: { message: "Too many requests. Please slow down." } })
);

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/recruiter", recruiterRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api", studentRoutes); // /profile, /jobs, /applications, /student/stats, /interviews, /feedback

app.use(notFound);
app.use(errorHandler);

export default app;
