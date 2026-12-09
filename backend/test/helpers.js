// Shared test setup. API tests need a MongoDB: set TEST_MONGO_URI (default mongodb://127.0.0.1:27017).
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test_secret_test_secret_test_secret_1234";
process.env.CLIENT_URL = "http://localhost:5173";
delete process.env.GEMINI_API_KEY;
delete process.env.SMTP_HOST;
// fake keys: lets us test signed-URL building offline (no upload is ever attempted in tests)
process.env.CLOUDINARY_CLOUD_NAME = "democloud";
process.env.CLOUDINARY_API_KEY = "123";
process.env.CLOUDINARY_API_SECRET = "secret";

import mongoose from "mongoose";
import request from "supertest";
import path from "path";
import { pathToFileURL } from "url";

export const ORIGIN = "http://localhost:5173";

// APP_PATH lets the same tests run against another copy of the backend (used to prove the bugs existed).
const appPath = process.env.APP_PATH || path.resolve(import.meta.dirname, "../src/app.js");
const base = path.dirname(path.dirname(appPath));
export const { default: app } = await import(pathToFileURL(appPath).href);
export const User = (await import(pathToFileURL(path.join(base, "src/models/User.js")).href)).default;
export const Job = (await import(pathToFileURL(path.join(base, "src/models/Job.js")).href)).default;
export const Application = (await import(pathToFileURL(path.join(base, "src/models/Application.js")).href)).default;
export const Interview = (await import(pathToFileURL(path.join(base, "src/models/Interview.js")).href)).default;
export const Notification = (await import(pathToFileURL(path.join(base, "src/models/Notification.js")).href)).default;

export const connect = async (label) => {
  const uri = `${process.env.TEST_MONGO_URI || "mongodb://127.0.0.1:27017"}/recruitai_test_${label}_${process.pid}`;
  await mongoose.connect(uri);
  await mongoose.connection.dropDatabase();
};
export const disconnect = async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
};

export const makeUser = (o) => User.create({ password: "password123", ...o });

// A signed-in browser: keeps the cookie and always sends the site's Origin header, like the real frontend does.
export const login = async (email, password = "password123") => {
  const agent = request.agent(app);
  const res = await agent.post("/api/auth/signin").set("Origin", ORIGIN).send({ email, password });
  if (res.status !== 200) throw new Error(`login failed for ${email}: ${res.status} ${JSON.stringify(res.body)}`);
  const call = (method) => (url, body) => {
    const r = agent[method](url).set("Origin", ORIGIN);
    return body === undefined ? r : r.send(body);
  };
  return { agent, get: call("get"), post: call("post"), put: call("put"), delete: call("delete"), signinResponse: res };
};

export const anon = () => ({
  get: (url) => request(app).get(url),
  post: (url, body) => request(app).post(url).set("Origin", ORIGIN).send(body),
});

export const jobBody = (o = {}) => ({ title: "Backend Engineer", location: "Remote", type: "Full-time", salary: "10 LPA", skills: ["Node.js", "MongoDB", "Express"], description: "Build APIs.", requirements: ["1+ years"], ...o });
