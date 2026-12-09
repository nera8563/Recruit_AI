import mongoose from "mongoose";

const connectDB = async (uri = process.env.MONGO_URI) => {
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
};

export default connectDB;
