import jwt from "jsonwebtoken";

const isProd = () => process.env.NODE_ENV === "production";

export const cookieOptions = () => ({
  httpOnly: true,
  secure: isProd(),
  sameSite: isProd() ? "none" : "lax", // frontend and API on different domains in production
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

export const sendToken = (res, user) => {
  const token = jwt.sign({ id: user._id, role: user.role, tv: user.tokenVersion ?? 0 }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
  res.cookie("token", token, cookieOptions());
  return token;
};

export const clearToken = (res) => {
  const { maxAge: _m, ...opts } = cookieOptions();
  res.clearCookie("token", opts);
};
