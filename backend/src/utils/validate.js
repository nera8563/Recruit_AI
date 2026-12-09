import ApiError from "./ApiError.js";

// Every helper throws ApiError(400) so bad input never turns into a 500.

export const str = (value, label, { max = 200, min = 0, required = false } = {}) => {
  if (value === undefined || value === null || value === "") {
    if (required) throw new ApiError(`${label} is required.`);
    return "";
  }
  if (typeof value !== "string") throw new ApiError(`${label} must be text.`);
  const v = value.trim();
  if (required && !v) throw new ApiError(`${label} is required.`);
  if (v && v.length < min) throw new ApiError(`${label} must be at least ${min} characters long.`);
  if (v.length > max) throw new ApiError(`${label} must be at most ${max} characters long.`);
  return v;
};

export const oneOf = (value, label, allowed, fallback) => {
  if (value === undefined || value === null || value === "") {
    if (fallback !== undefined) return fallback;
    throw new ApiError(`${label} is required.`);
  }
  if (!allowed.includes(value)) throw new ApiError(`${label} must be one of: ${allowed.join(", ")}.`);
  return value;
};

// Array of short strings (or a comma separated string), trimmed, de-duplicated (case-insensitive).
export const list = (value, label, { maxItems = 30, maxLen = 60 } = {}) => {
  if (value === undefined || value === null || value === "") return [];
  const arr = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : null;
  if (!arr) throw new ApiError(`${label} must be a list.`);
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    if (typeof item !== "string") throw new ApiError(`${label} must only contain text.`);
    const v = item.trim();
    if (!v) continue;
    if (v.length > maxLen) throw new ApiError(`Each item in ${label} must be at most ${maxLen} characters long.`);
    const k = v.toLowerCase();
    if (!seen.has(k)) {
      seen.add(k);
      out.push(v);
    }
  }
  if (out.length > maxItems) throw new ApiError(`${label} can have at most ${maxItems} items.`);
  return out;
};

export const score = (value, label) => {
  const n = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  if (typeof n !== "number" || !Number.isFinite(n) || n < 0 || n > 100) throw new ApiError(`${label} must be a number from 0 to 100.`);
  return Math.round(n);
};

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const email = (value, label = "Email") => {
  const v = str(value, label, { max: 254, required: true }).toLowerCase();
  if (!EMAIL_RE.test(v)) throw new ApiError("Please enter a valid email address.");
  return v;
};

// bcrypt only uses the first 72 bytes, so longer passwords are rejected instead of silently truncated.
export const PASSWORD_MIN = 8;
export const password = (value, label = "Password") => {
  if (typeof value !== "string" || !value) throw new ApiError(`${label} is required.`);
  if (value.length < PASSWORD_MIN) throw new ApiError(`${label} must be at least ${PASSWORD_MIN} characters long.`);
  if (Buffer.byteLength(value) > 72) throw new ApiError(`${label} must be at most 72 bytes long.`);
  return value;
};

export const isDate = (v) => {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};
export const isTime = (v) => typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

// Only http(s) links (or empty). Blocks javascript:, data: and friends.
export const httpUrl = (value, label, max = 300) => {
  const v = str(value, label, { max });
  if (!v) return "";
  let u;
  try {
    u = new URL(v);
  } catch {
    throw new ApiError(`${label} must be a valid URL (https://...).`);
  }
  if (!["http:", "https:"].includes(u.protocol)) throw new ApiError(`${label} must start with http:// or https://`);
  return v;
};
