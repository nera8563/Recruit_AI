import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { str, oneOf, list } from "../utils/validate.js";
import { analyzeResume, careerSuggestions, evaluateInterview, interviewQuestions, aiReady } from "../services/ai.js";
import { extractText, extractFromUrl } from "../services/resumeText.js";
import { resumeFetchUrl } from "../utils/cloudinary.js";

const MAX_TEXT = 30000;

// POST /api/ai/resume-analyze
// Accepts: JSON { text } | multipart "file" (pdf/docx/txt) | JSON { useProfileResume: true }
export const resumeAnalyze = asyncHandler(async (req, res) => {
  let text = str(req.body.text, "Resume text", { max: MAX_TEXT });
  if (req.file) text = await extractText(req.file.buffer, req.file.mimetype);
  else if (String(req.body.useProfileResume) === "true") {
    const r = req.user.profile?.resume;
    if (!r?.url) throw new ApiError("Upload a resume on your Profile first.", 400);
    text = await extractFromUrl(resumeFetchUrl(r), r.name);
  }
  text = text.slice(0, MAX_TEXT);
  if (!text || text.trim().split(/\s+/).length < 30) throw new ApiError("Please provide at least a few lines of your resume (30+ words).");
  const targetRole = str(req.body.targetRole, "Target role", { max: 100 });
  const result = await analyzeResume(text, targetRole);
  res.json({ ...result, text: req.file || req.body.useProfileResume ? text : undefined });
});

// GET /api/ai/career-suggestions
export const careers = asyncHandler(async (req, res) => {
  const skills = req.user.skillList();
  res.json({ careers: await careerSuggestions(skills), hasSkills: skills.length > 0, skills });
});

// POST /api/ai/interview-questions  { role, level, type, count, skills? }
export const questions = asyncHandler(async (req, res) => {
  const role = str(req.body.role, "Role", { max: 100 }) || "Software Developer";
  const level = str(req.body.level, "Level", { max: 50 }) || "Fresher";
  const type = oneOf(req.body.type, "Type", ["Mixed", "Technical", "Behavioral", "HR"], "Mixed");
  const count = Math.max(3, Math.min(15, Number(req.body.count) || 8));
  const sent = list(req.body.skills, "Skills", { maxItems: 30, maxLen: 50 });
  const skills = sent.length ? sent : req.user.skillList();
  res.json({ questions: await interviewQuestions({ role, level, type, count, skills }), source: aiReady() ? "ai" : "rules" });
});

// POST /api/ai/evaluate  { conversation: [{role:"ai"|"user", content}] }
export const evaluate = asyncHandler(async (req, res) => {
  const raw = req.body.conversation === undefined ? [] : req.body.conversation;
  if (!Array.isArray(raw)) throw new ApiError("conversation must be a list of messages.");
  if (raw.length > 300) throw new ApiError("This interview is too long to evaluate.");
  const conversation = raw
    .filter((m) => m && typeof m === "object" && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role === "ai" ? "ai" : "user", content: m.content.trim().slice(0, 3000) }));
  res.json({ evaluation: await evaluateInterview(conversation) });
});
