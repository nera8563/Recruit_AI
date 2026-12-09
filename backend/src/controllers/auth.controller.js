import crypto from "crypto";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { sendToken, clearToken } from "../utils/token.js";
import { notify } from "../services/notify.js";
import { sendEmail, smtpReady } from "../services/email.js";

const publicUser = (u) => ({ id: u._id.toString(), name: u.name, email: u.email, role: u.role, verified: u.verified });

const ROLE_LABEL = { student: "a Student", recruiter: "a Recruiter", admin: "an Admin" };

// POST /api/auth/signup
export const signup = asyncHandler(async (req, res) => {
  const { name, email, password, role = "student", company = "" } = req.body;
  if (!name?.trim() || !email?.trim() || !password) throw new ApiError("Name, email and password are required.");
  if (password.length < 6) throw new ApiError("Password must be at least 6 characters long.");
  if (await User.exists({ email: email.toLowerCase().trim() })) throw new ApiError("An account with this email already exists.");

  const safeRole = role === "recruiter" ? "recruiter" : "student"; // admin can never self-register
  if (safeRole === "recruiter" && !company.trim()) throw new ApiError("Company name is required for recruiters.");

  const user = await User.create({
    name: name.trim(),
    email,
    password,
    role: safeRole,
    company: company.trim(),
    verified: safeRole !== "recruiter",
    profile: safeRole === "student" ? { name: name.trim(), email } : {},
    companyProfile: safeRole === "recruiter" ? { name: company.trim(), size: "1-10" } : {},
  });

  await notify(
    user,
    "Welcome to RecruitAI",
    safeRole === "recruiter"
      ? "Complete your company profile. An admin will verify your account soon."
      : "Complete your profile and upload your resume to get better job matches.",
    "success",
    { link: safeRole === "recruiter" ? "/recruiter/company" : "/profile" }
  );

  if (safeRole === "recruiter") {
    const admins = await User.find({ role: "admin" });
    await Promise.all(admins.map((a) => notify(a, "New recruiter signup", `${user.name} (${user.company}) is waiting for verification.`, "info", { link: "/admin/recruiters" })));
  }

  res.status(201).json({ success: true, message: "Signed up successfully." });
});

// POST /api/auth/signin
export const signin = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;
  const user = await User.findOne({ email: (email || "").toLowerCase().trim() }).select("+password");
  if (!user || !(await user.matchPassword(password || ""))) throw new ApiError("Sign in failed. Please check your credentials.");
  // The role tab chosen on the sign-in page must match the account's real role.
  if (role !== undefined && user.role !== role) {
    throw new ApiError(`This account is not ${ROLE_LABEL[role] || "registered for that role"}. Please select the correct tab.`, 403);
  }
  if (user.blocked) throw new ApiError("Your account has been blocked. Please contact the admin.", 403);
  const token = sendToken(res, user);
  res.json({ user: publicUser(user), token });
});

// POST /api/auth/signout
export const signout = (_req, res) => {
  clearToken(res);
  res.json({ message: "Signed out." });
};

// GET /api/auth/me
export const me = (req, res) => res.json({ user: publicUser(req.user) });

// POST /api/auth/forgot
export const forgot = asyncHandler(async (req, res) => {
  const out = { message: "If an account exists for this email, a reset link has been sent." };
  const user = await User.findOne({ email: (req.body.email || "").toLowerCase().trim() });
  if (user) {
    const raw = crypto.randomBytes(32).toString("hex");
    user.resetToken = crypto.createHash("sha256").update(raw).digest("hex");
    user.resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const url = `${process.env.CLIENT_URL}/reset-password?token=${raw}`;
    await sendEmail({
      to: user.email,
      subject: "Reset your RecruitAI password",
      title: "Password reset requested",
      body: "Click the button below to choose a new password. This link expires in 1 hour. If you didn't request this, ignore this email.",
      cta: { url, label: "Reset password" },
    });
    // Dev convenience only: when SMTP isn't set up, hand the token back so the demo button works.
    if (!smtpReady() && process.env.NODE_ENV !== "production") out.demoToken = raw;
  }
  res.json(out);
});

// POST /api/auth/reset
export const reset = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!password || password.length < 6) throw new ApiError("Password must be at least 6 characters long.");
  const hashed = crypto.createHash("sha256").update(token || "").digest("hex");
  const user = await User.findOne({ resetToken: hashed, resetTokenExpires: { $gt: new Date() } }).select("+resetToken +resetTokenExpires");
  if (!user) throw new ApiError("This reset link is invalid or has expired.");
  user.password = password;
  user.resetToken = undefined;
  user.resetTokenExpires = undefined;
  await user.save();
  await notify(user, "Password changed", "Your password was changed. If this wasn't you, contact the admin.", "warning");
  res.json({ message: "Password updated. You can sign in now." });
});