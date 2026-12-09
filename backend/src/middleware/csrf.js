import ApiError from "../utils/ApiError.js";
import { allowedOrigins } from "../utils/config.js";

const SAFE = new Set(["GET", "HEAD", "OPTIONS"]);

const originOf = (url) => {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
};

// The auth cookie is SameSite=None in production (frontend and API live on different domains), so the browser
// would attach it to a form posted from ANY site. For cookie-authenticated, state-changing requests we therefore
// require that the request comes from one of our own frontends (Origin / Referer header).
export const csrfGuard = (req, _res, next) => {
  if (SAFE.has(req.method)) return next();
  if (!req.cookies?.token) return next(); // no cookie = nothing for an attacker to ride on
  if (req.headers.authorization?.startsWith("Bearer ")) return next(); // explicit header can't be forged cross-site

  const origin = req.headers.origin || (req.headers.referer ? originOf(req.headers.referer) : null);
  if (origin && allowedOrigins().includes(origin)) return next();
  next(new ApiError("Request blocked: it did not come from the RecruitAI website.", 403));
};
