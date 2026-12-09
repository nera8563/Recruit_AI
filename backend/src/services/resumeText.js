import { extractText as pdfText, getDocumentProxy } from "unpdf";
import mammoth from "mammoth";
import ApiError from "../utils/ApiError.js";

export const extractText = async (buffer, mimetype) => {
  try {
    if (mimetype === "application/pdf") {
      const doc = await getDocumentProxy(new Uint8Array(buffer));
      return (await pdfText(doc, { mergePages: true })).text;
    }
    if (mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document")
      return (await mammoth.extractRawText({ buffer })).value;
    if (mimetype === "text/plain") return buffer.toString("utf8");
  } catch {
    throw new ApiError("Could not read this file. Try another PDF/DOCX or paste the text.", 400);
  }
  throw new ApiError("This file type can't be read. Upload a PDF, DOCX or TXT file, or paste the text.", 400);
};

// Downloads a stored resume (Cloudinary URL) and extracts its text.
export const extractFromUrl = async (url, name = "") => {
  let r;
  try {
    r = await fetch(url, { signal: AbortSignal.timeout(15000) });
  } catch {
    throw new ApiError("Could not fetch your stored resume.", 502);
  }
  if (!r.ok) throw new ApiError("Could not fetch your stored resume.", 502);
  const buf = Buffer.from(await r.arrayBuffer());
  const lower = name.toLowerCase();
  const mime = lower.endsWith(".pdf")
    ? "application/pdf"
    : lower.endsWith(".docx")
      ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      : r.headers.get("content-type") || "";
  return extractText(buf, mime);
};
