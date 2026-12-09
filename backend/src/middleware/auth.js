import jwt from "jsonwebtoken";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

export const protect = async (req, _res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = req.cookies?.token || (header.startsWith("Bearer ") ? header.slice(7) : null);
    if (!token) throw new ApiError("Not authenticated", 401);

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id);
    if (!user) throw new ApiError("Not authenticated", 401);
    // A password reset bumps tokenVersion, which kills every token issued before it.
    if ((payload.tv ?? 0) !== (user.tokenVersion ?? 0)) throw new ApiError("Session expired. Please sign in again.", 401);
    if (user.blocked) throw new ApiError("Your account has been blocked. Please contact the admin.", 403);

    req.user = user;
    next();
  } catch (e) {
    next(e instanceof ApiError ? e : new ApiError("Not authenticated", 401));
  }
};

export const authorize = (...roles) => (req, _res, next) =>
  roles.includes(req.user.role) ? next() : next(new ApiError("You do not have access to this resource.", 403));
