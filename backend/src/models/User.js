import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import mediaSchema from "./mediaSchema.js";
import { jsonPlugin } from "./plugins.js";

const profileSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    phone: String,
    branch: String,
    graduationYear: String,
    cgpa: String,
    skills: { type: String, default: "" }, // comma separated, as the form sends it
    bio: String,
    resume: mediaSchema,
  },
  { _id: false }
);

const companySchema = new mongoose.Schema(
  {
    name: String,
    website: String,
    industry: String,
    size: String,
    location: String,
    about: String,
    logo: String,
    logoPublicId: String,
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ["student", "recruiter", "admin"], default: "student" },
    company: { type: String, default: "" }, // recruiter's company name (used in lists)
    verified: { type: Boolean, default: true },
    blocked: { type: Boolean, default: false },
    profile: { type: profileSchema, default: {} },
    companyProfile: { type: companySchema, default: {} },
    prefs: { email: { type: Boolean, default: true } },
    tokenVersion: { type: Number, default: 0 }, // bump to invalidate all issued JWTs
    resetToken: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.methods.skillList = function () {
  return (this.profile?.skills || "").split(",").map((s) => s.trim()).filter(Boolean);
};

userSchema.plugin(jsonPlugin);

export default mongoose.model("User", userSchema);
