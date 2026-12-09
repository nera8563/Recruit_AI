import mongoose from "mongoose";
import { jsonPlugin } from "./plugins.js";

const ago = (date) => {
  const days = Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
  if (days <= 0) return "Today";
  if (days === 1) return "1 day ago";
  if (days < 7) return `${days} days ago`;
  const weeks = Math.floor(days / 7);
  return weeks === 1 ? "1 week ago" : `${weeks} weeks ago`;
};

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    logo: { type: String, default: "/ai.png" },
    location: { type: String, required: true, trim: true },
    type: { type: String, enum: ["Full-time", "Internship", "Part-time", "Contract"], default: "Full-time" },
    salary: { type: String, default: "" },
    skills: { type: [String], default: [] },
    description: { type: String, default: "" },
    requirements: { type: [String], default: [] },
    status: { type: String, enum: ["open", "closed"], default: "open" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    ownerEmail: String,
    adminClosed: { type: Boolean, default: false }, // closed by an admin: the recruiter may not reopen it
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

jobSchema.virtual("postedDate").get(function () {
  return ago(this.createdAt);
});

jobSchema.index({ owner: 1, createdAt: -1 });
jobSchema.index({ status: 1, createdAt: -1 });
jobSchema.index({ title: "text", company: "text", skills: "text", description: "text" });

jobSchema.plugin(jsonPlugin);

export default mongoose.model("Job", jobSchema);
