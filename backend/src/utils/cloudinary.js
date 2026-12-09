import cloudinary, { cloudinaryReady } from "../config/cloudinary.js";
import ApiError from "./ApiError.js";

export const uploadBuffer = (buffer, options = {}) => {
  if (!cloudinaryReady()) throw new ApiError("File storage is not configured on the server (Cloudinary keys missing).", 503);
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ overwrite: true, ...options }, (err, result) =>
      err ? reject(new ApiError(`Upload failed: ${err.message}`, 502)) : resolve(result)
    );
    stream.end(buffer);
  });
};

// Resumes are uploaded as "authenticated" assets: the plain Cloudinary URL does NOT work.
// Only the server can build a signed URL, and it is never sent to the browser (files go through our API).
export const resumeFetchUrl = (resume) => {
  if (!resume?.url) return null;
  if (resume.accessType === "authenticated" && resume.publicId) {
    return cloudinary.url(resume.publicId, { resource_type: "raw", type: "authenticated", sign_url: true, secure: true });
  }
  return resume.url; // older uploads were public
};

export const deleteAsset = async (publicId, resourceType = "image", type = "upload") => {
  if (!publicId || !cloudinaryReady()) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType, type, invalidate: true });
  } catch (e) {
    console.error("Cloudinary delete failed:", e.message);
  }
};

export const deleteResume = (resume) => resume?.publicId && deleteAsset(resume.publicId, resume.resourceType || "raw", resume.accessType === "authenticated" ? "authenticated" : "upload");
