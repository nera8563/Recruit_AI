import mongoose from "mongoose";
import { jsonPlugin } from "./plugins.js";

export const STATUSES = ["Applied", "Under Review", "Shortlisted", "Selected", "Rejected"];

const applicationSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: STATUSES, default: "Applied" },
    appliedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

applicationSchema.index({ job: 1, student: 1 }, { unique: true });
applicationSchema.index({ student: 1, appliedAt: -1 });
applicationSchema.plugin(jsonPlugin);

export default mongoose.model("Application", applicationSchema);
