import { Readable } from "stream";
import ApiError from "../utils/ApiError.js";

// Proxies a stored file so the browser downloads it with the original filename.
export const streamRemoteFile = async (res, url, fileName = "file") => {
  if (!url) throw new ApiError("File not found.", 404);
  let r;
  try {
    r = await fetch(url, { signal: AbortSignal.timeout(15000) });
  } catch {
    throw new ApiError("Could not fetch the file from storage.", 502);
  }
  if (!r.ok || !r.body) throw new ApiError("Could not fetch the file from storage.", 502);
  res.setHeader("Content-Type", r.headers.get("content-type") || "application/octet-stream");
  res.setHeader("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}`);
  res.setHeader("Access-Control-Expose-Headers", "Content-Disposition");
  res.setHeader("Cache-Control", "private, no-store");
  const stream = Readable.fromWeb(r.body);
  stream.on("error", () => res.destroy());
  stream.pipe(res);
};
