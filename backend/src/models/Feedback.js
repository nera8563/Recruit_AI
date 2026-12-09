import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: String,
    email: String,
    role: { type: String, default: "General" },
    communication: Number,
    technical: Number,
    problemSolving: Number,
    culturalFit: Number,
    confidence: Number,
    summary: String,
    suggestions: { type: [String], default: [] },
  },
  { timestamps: true }
);

// FeedbackPage / InterviewCard read snake_case + _id + a comma separated suggestions string.
feedbackSchema.set("toJSON", {
  versionKey: false,
  transform: (_doc, r) => ({
    _id: r._id.toString(),
    id: r._id.toString(),
    name: r.name,
    email: r.email,
    role: r.role,
    communication: r.communication,
    technical: r.technical,
    problem_solving: r.problemSolving,
    cultural_fit: r.culturalFit,
    confidence: r.confidence,
    problemSolving: r.problemSolving,
    culturalFit: r.culturalFit,
    summary: r.summary,
    suggestions: (r.suggestions || []).join(", "),
    created_at: r.createdAt?.getTime?.() ?? r.createdAt,
  }),
});

export default mongoose.model("Feedback", feedbackSchema);
