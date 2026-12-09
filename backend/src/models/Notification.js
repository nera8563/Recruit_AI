import mongoose from "mongoose";
import { jsonPlugin } from "./plugins.js";

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: String,
    message: String,
    type: { type: String, enum: ["info", "success", "warning"], default: "info" },
    link: { type: String, default: "" }, // in-app path to open when the notification is tapped
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.plugin(jsonPlugin);

export default mongoose.model("Notification", notificationSchema);