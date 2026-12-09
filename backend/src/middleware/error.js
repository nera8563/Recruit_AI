import multer from "multer";
import ApiError from "../utils/ApiError.js";
import { isProd } from "../utils/config.js";

export const notFound = (req, res) =>
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  let status = err.status || 500;
  let message = err.message || "Server error";

  if (err instanceof multer.MulterError) {
    status = 400;
    message = err.code === "LIMIT_FILE_SIZE" ? "File is too large." : err.message;
  } else if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(", ");
  } else if (err.name === "CastError") {
    status = 404;
    message = "Resource not found";
  } else if (err.code === 11000) {
    status = 400;
    message = "This record already exists.";
  } else if (err.type === "entity.too.large") {
    status = 413;
    message = "Request is too large.";
  }

  if (status >= 500) console.error(err);
  // Never leak internals (stack-ish messages, driver errors) to clients in production.
  if (status >= 500 && !(err instanceof ApiError) && isProd()) message = "Something went wrong. Please try again.";
  res.status(status).json({ success: false, message });
};
