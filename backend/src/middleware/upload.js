import multer from "multer";
import ApiError from "../utils/ApiError.js";
import { sniff } from "../utils/fileSniff.js";

const DOC_MIMES = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
const IMAGE_MIMES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// 1) multer: cheap filter on the claimed mimetype + size limit.
const make = (allowedMimes, maxMB, message, field) =>
  multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxMB * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, cb) => (allowedMimes.includes(file.mimetype) ? cb(null, true) : cb(new ApiError(message, 400))),
  }).single(field);

// 2) magic-byte check: the file's real content must be one of `allowedKinds`; its mimetype is then corrected.
const verify = (allowedKinds, message) => (req, _res, next) => {
  if (!req.file) return next();
  const found = sniff(req.file.buffer);
  if (!found || !allowedKinds.includes(found.kind)) return next(new ApiError(message, 400));
  req.file.mimetype = found.mime;
  next();
};

const build = (mimes, kinds, maxMB, message, field) => [make(mimes, maxMB, message, field), verify(kinds, message)];

export const uploadResume = build(DOC_MIMES, ["pdf", "docx"], 5, "Resume must be a PDF or DOCX file.", "resume");
export const uploadResumeForAnalysis = build([...DOC_MIMES, "text/plain"], ["pdf", "docx", "text"], 5, "Upload a PDF, DOCX or TXT file.", "file");
export const uploadLogo = build(IMAGE_MIMES, ["jpeg", "png", "webp", "gif"], 2, "Logo must be an image (JPG, PNG, WEBP or GIF).", "logo");
