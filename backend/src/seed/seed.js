// npm run seed  -> creates admin + demo accounts + sample jobs (safe to re-run; skips existing emails).
import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Job from "../models/Job.js";

// Demo data has publicly documented passwords, so it must never be loaded into a production database.
if (process.env.NODE_ENV === "production" && process.env.ALLOW_SEED_IN_PROD !== "true") {
  console.error("Refusing to seed demo accounts in production. (Set ALLOW_SEED_IN_PROD=true only if you really mean it.)");
  process.exit(1);
}

const daysAgo = (n) => new Date(Date.now() - n * 86400000);

const USERS = [
  { name: "Admin", email: "admin@recruitai.com", password: process.env.SEED_ADMIN_PASSWORD || "admin123", role: "admin" },
  { name: "Neha Kapoor", email: "recruiter@recruitai.com", password: "recruiter123", role: "recruiter", company: "Adobe", verified: true, companyProfile: { name: "Adobe", industry: "Software", size: "1000+", location: "Noida", website: "https://adobe.com", about: "Creative and document cloud software.", logo: "/covers/adobe.png" } },
  { name: "Vikram Rao", email: "vikram@amazon-demo.com", password: "recruiter123", role: "recruiter", company: "Amazon", verified: false, companyProfile: { name: "Amazon", industry: "E-commerce", size: "1000+", location: "Bangalore", logo: "/covers/amazon.png" } },
  { name: "Demo Student", email: "student@recruitai.com", password: "student123", role: "student", profile: { name: "Demo Student", phone: "9876543210", branch: "CSE", graduationYear: "2026", cgpa: "8.4", skills: "React, JavaScript, Node.js, MongoDB, Git", bio: "Final-year CSE student who loves building full stack apps." } },
];

const JOBS = (adobe, amazon) => [
  { owner: adobe, title: "Frontend Developer Intern", company: "Adobe", logo: "/covers/adobe.png", location: "Remote", type: "Internship", salary: "₹25,000/mo", skills: ["React", "JavaScript", "CSS3", "Tailwind"], description: "Work with the design systems team to build reusable UI components used across Adobe's web products.", requirements: ["Currently pursuing a degree in Computer Science or related field", "Solid understanding of React and modern JavaScript", "Familiarity with responsive design principles"], createdAt: daysAgo(2) },
  { owner: adobe, title: "Product Designer", company: "Adobe", logo: "/covers/adobe.png", location: "Remote", type: "Full-time", salary: "₹10-15 LPA", skills: ["Figma", "UI/UX", "Prototyping"], description: "Shape intuitive, delightful user interfaces for creative tools.", requirements: ["Portfolio showcasing end-to-end design projects", "Proficiency in Figma and design systems"], createdAt: daysAgo(7) },
  { owner: adobe, title: "Full Stack Developer", company: "Adobe", logo: "/covers/adobe.png", location: "Bangalore", type: "Full-time", salary: "₹14-20 LPA", skills: ["React", "Node.js", "PostgreSQL", "TypeScript"], description: "Own features end-to-end across the stack.", requirements: ["2+ years building full stack web applications", "Experience with TypeScript is a plus"], createdAt: daysAgo(6) },
  { owner: amazon, title: "Backend Engineer", company: "Amazon", logo: "/covers/amazon.png", location: "Bangalore", type: "Full-time", salary: "₹12-18 LPA", skills: ["Node.js", "AWS", "MongoDB", "System Design"], description: "Build and scale backend services powering millions of transactions daily.", requirements: ["1-3 years of backend development experience", "Strong grasp of REST APIs and database design"], createdAt: daysAgo(5) },
  { owner: amazon, title: "Data Analyst", company: "Amazon", logo: "/covers/amazon.png", location: "Hyderabad", type: "Full-time", salary: "₹6-9 LPA", skills: ["SQL", "Python", "Power BI"], description: "Analyze large datasets to uncover insights that drive product decisions.", requirements: ["Strong foundation in SQL and statistics", "Experience with a BI tool"], createdAt: daysAgo(3) },
  { owner: amazon, title: "DevOps Engineer Intern", company: "Amazon", logo: "/covers/amazon.png", location: "Remote", type: "Internship", salary: "₹20,000/mo", skills: ["Docker", "Kubernetes", "CI/CD"], description: "Automate deployments and improve system reliability.", requirements: ["Basic understanding of Linux and containerization"], createdAt: daysAgo(4) },
];

export const seed = async () => {
  for (const u of USERS) {
    if (!(await User.exists({ email: u.email }))) await User.create(u);
  }
  if ((await Job.countDocuments()) === 0) {
    const adobe = await User.findOne({ email: "recruiter@recruitai.com" });
    const amazon = await User.findOne({ email: "vikram@amazon-demo.com" });
    const owners = { [adobe._id]: adobe.email, [amazon._id]: amazon.email };
    await Job.insertMany(JOBS(adobe._id, amazon._id).map((j) => ({ ...j, ownerEmail: owners[j.owner] })));
  }
  console.log("Seed done. Logins: admin@recruitai.com/admin123, recruiter@recruitai.com/recruiter123, student@recruitai.com/student123");
};

if (process.argv[1]?.endsWith("seed.js")) {
  connectDB()
    .then(seed)
    .catch((e) => console.error(e))
    .finally(() => mongoose.disconnect());
}
