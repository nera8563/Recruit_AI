import mongoose from "mongoose";

const mediaSchema = new mongoose.Schema(
  {
    name: String,
    size: Number,
    url: String,
    publicId: String,
    resourceType: { type: String, default: "image" },
    accessType: { type: String, enum: ["upload", "authenticated"], default: "upload" }, // "authenticated" = private, signed URLs only
  },
  { _id: false }
);

export default mediaSchema;
