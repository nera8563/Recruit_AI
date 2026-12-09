import ApiError from "../utils/ApiError.js";

// Rejects Mongo operator injection ({"email": {"$gt": ""}}) anywhere in body / query / params.
const hasOperatorKey = (value, depth = 0) => {
  if (!value || typeof value !== "object" || depth > 8) return false;
  for (const key of Object.keys(value)) {
    if (key.startsWith("$") || key.includes("\0")) return true;
    if (hasOperatorKey(value[key], depth + 1)) return true;
  }
  return false;
};

export const noSqlGuard = (req, _res, next) => {
  if (hasOperatorKey(req.body) || hasOperatorKey(req.query) || hasOperatorKey(req.params)) {
    return next(new ApiError("Invalid characters in request.", 400));
  }
  next();
};
