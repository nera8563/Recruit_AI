// Central place for env-derived values so every module agrees on them.
export const isProd = () => process.env.NODE_ENV === "production";

// CLIENT_URL may hold several comma-separated origins (CORS allows all of them).
export const allowedOrigins = () =>
  (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((s) => s.trim().replace(/\/$/, ""))
    .filter(Boolean);

// Links that go into emails must use ONE origin, the first one.
export const clientBase = () => allowedOrigins()[0];

// Opt-in only: lets the "forgot password" response include the raw token when SMTP is not set up.
export const demoResetEnabled = () => process.env.ENABLE_DEMO_RESET === "true" && !isProd();
