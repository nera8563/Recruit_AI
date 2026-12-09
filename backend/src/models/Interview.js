import mongoose from "mongoose";
import { jsonPlugin } from "./plugins.js";

const interviewSchema = new mongoose.Schema(
  {
    applicantId: { type: mongoose.Schema.Types.ObjectId, ref: "Application", required: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job" },
    jobTitle: String,
    company: String,
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    studentName: String,
    studentEmail: String,
    recruiter: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    recruiterName: String,
    recruiterEmail: String,
    date: { type: String, required: true }, // YYYY-MM-DD
    time: { type: String, required: true }, // HH:mm
    mode: { type: String, enum: ["Online", "In-person", "Phone"], default: "Online" },
    link: String,
    notes: String,
    status: { type: String, enum: ["Scheduled", "Completed", "Cancelled"], default: "Scheduled" },
  },
  { timestamps: true }
);

interviewSchema.index({ student: 1, date: -1 });
interviewSchema.index({ recruiter: 1, date: -1 });
interviewSchema.index({ applicantId: 1, status: 1 });
interviewSchema.plugin(jsonPlugin);

export default mongoose.model("Interview", interviewSchema);
