import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing in .env");
  process.exit(1);
}
if (process.env.NODE_ENV === "production") {
  if (process.env.JWT_SECRET.length < 32 || /change_this/i.test(process.env.JWT_SECRET)) {
    console.error("JWT_SECRET is too weak for production. Use a random string of 32+ characters.");
    process.exit(1);
  }
  if (!process.env.CLIENT_URL) {
    console.error("CLIENT_URL must be set in production (it controls CORS and the CSRF check).");
    process.exit(1);
  }
}

process.on("unhandledRejection", (err) => console.error("Unhandled rejection:", err));

connectDB()
  .then(() => app.listen(PORT, () => console.log(`RecruitAI API running on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
