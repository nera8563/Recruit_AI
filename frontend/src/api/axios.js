// ⚠️ DEMO-ONLY MOCK API — no real backend / MongoDB is used.
// Everything lives in localStorage so the whole product (student, recruiter, admin,
// AI tools, notifications) can be demoed. When the real backend is ready, replace this
// file with a real axios instance (baseURL + withCredentials). Endpoint names are kept
// REST-like so the pages will not need to change.

const delay = (ms = 250) => new Promise((res) => setTimeout(res, ms));

// ---------- storage ----------
const USERS_KEY = "mockmate_demo_users";
const SESSION_KEY = "mockmate_demo_session";
const APPLICATIONS_KEY = "mockmate_demo_applications";
const PROFILE_PREFIX = "mockmate_demo_profile_";
const COMPANY_PREFIX = "recruitai_company_";
const PREFS_PREFIX = "recruitai_prefs_";
const CUSTOM_JOBS_KEY = "mockmate_demo_custom_jobs";
const OVERRIDES_KEY = "recruitai_job_overrides";
const REMOVED_KEY = "recruitai_removed_jobs";
const STATUS_KEY = "mockmate_demo_applicant_status";
const INTERVIEWS_KEY = "recruitai_interviews";
const NOTIFS_KEY = "recruitai_notifications";
const RESET_KEY = "recruitai_reset_tokens";

const read = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const apiError = (message, status = 400) => {
  const err = new Error(message);
  err.response = { data: { message }, status };
  return err;
};

const daysAgo = (n) => Date.now() - n * 86400000;
const today = () => new Date().toISOString().slice(0, 10);

// ---------- seed data ----------
const JOBS = [
  { id: "1", title: "Frontend Developer Intern", company: "Adobe", logo: "/covers/adobe.png", location: "Remote", type: "Internship", salary: "₹25,000/mo", skills: ["React", "JavaScript", "CSS3", "Tailwind"], description: "Work with the design systems team to build reusable UI components used across Adobe's web products.", requirements: ["Currently pursuing a degree in Computer Science or related field", "Solid understanding of React and modern JavaScript", "Familiarity with responsive design principles"], postedDate: "2 days ago" },
  { id: "2", title: "Backend Engineer", company: "Amazon", logo: "/covers/amazon.png", location: "Bangalore", type: "Full-time", salary: "₹12-18 LPA", skills: ["Node.js", "AWS", "MongoDB", "System Design"], description: "Build and scale backend services powering millions of transactions daily on Amazon's marketplace platform.", requirements: ["1-3 years of backend development experience", "Strong grasp of REST APIs and database design", "Experience with cloud infrastructure (AWS preferred)"], postedDate: "5 days ago" },
  { id: "3", title: "Product Designer", company: "Spotify", logo: "/covers/spotify.png", location: "Remote", type: "Full-time", salary: "₹10-15 LPA", skills: ["Figma", "UI/UX", "Prototyping"], description: "Shape the future of audio streaming experiences by designing intuitive, delightful user interfaces.", requirements: ["Portfolio showcasing end-to-end design projects", "Proficiency in Figma and design systems", "Strong communication and collaboration skills"], postedDate: "1 week ago" },
  { id: "4", title: "Data Analyst", company: "Yahoo", logo: "/covers/yahoo.png", location: "Hyderabad", type: "Full-time", salary: "₹6-9 LPA", skills: ["SQL", "Python", "Power BI"], description: "Analyze large datasets to uncover insights that drive product and business decisions.", requirements: ["Strong foundation in SQL and statistics", "Experience with a BI tool such as Power BI or Tableau", "Bachelor's degree in a quantitative field"], postedDate: "3 days ago" },
  { id: "5", title: "DevOps Engineer Intern", company: "Hostinger", logo: "/covers/hostinger.png", location: "Remote", type: "Internship", salary: "₹20,000/mo", skills: ["Docker", "Kubernetes", "CI/CD"], description: "Support the infrastructure team in automating deployments and improving system reliability.", requirements: ["Basic understanding of Linux and containerization", "Exposure to CI/CD pipelines is a plus", "Eagerness to learn cloud-native tooling"], postedDate: "4 days ago" },
  { id: "6", title: "Full Stack Developer", company: "Reddit", logo: "/covers/reddit.png", location: "Bangalore", type: "Full-time", salary: "₹14-20 LPA", skills: ["React", "Node.js", "PostgreSQL", "TypeScript"], description: "Own features end-to-end across the stack for one of the world's most visited community platforms.", requirements: ["2+ years building full stack web applications", "Comfortable with both relational and NoSQL databases", "Experience with TypeScript is a plus"], postedDate: "6 days ago" },
];

// Fake applicants shown on seed/new jobs so the recruiter side has data to work with.
const STUDENTS = [
  { id: "s1", name: "Aarav Sharma", email: "aarav.sharma@example.com", branch: "CSE", graduationYear: "2026", cgpa: "8.9", skills: ["React", "JavaScript", "CSS3", "Tailwind", "Node.js"], bio: "Frontend-focused student with two internships and several shipped React projects." },
  { id: "s2", name: "Priya Verma", email: "priya.verma@example.com", branch: "IT", graduationYear: "2026", cgpa: "9.1", skills: ["Python", "SQL", "Power BI", "Statistics"], bio: "Data enthusiast who has built dashboards for college clubs and a local NGO." },
  { id: "s3", name: "Rohan Gupta", email: "rohan.gupta@example.com", branch: "CSE", graduationYear: "2025", cgpa: "8.2", skills: ["Node.js", "MongoDB", "AWS", "System Design", "TypeScript"], bio: "Backend developer who has deployed REST APIs on AWS for a startup." },
  { id: "s4", name: "Sneha Patel", email: "sneha.patel@example.com", branch: "ECE", graduationYear: "2027", cgpa: "8.5", skills: ["Figma", "UI/UX", "Prototyping", "CSS3"], bio: "Designer with a portfolio of mobile app case studies." },
  { id: "s5", name: "Karan Mehta", email: "karan.mehta@example.com", branch: "CSE", graduationYear: "2026", cgpa: "7.8", skills: ["Docker", "Kubernetes", "CI/CD", "Linux", "Python"], bio: "Cloud and DevOps learner, maintains a homelab and open-source CI templates." },
  { id: "s6", name: "Ananya Singh", email: "ananya.singh@example.com", branch: "CSE", graduationYear: "2026", cgpa: "9.3", skills: ["React", "Node.js", "PostgreSQL", "TypeScript", "JavaScript"], bio: "Full stack developer, hackathon winner, and campus placement coordinator." },
];

// Demo accounts (created once). Admin cannot be created from the sign up page.
const SEED_USERS = [
  { id: "u-admin", name: "Admin", email: "admin@recruitai.com", password: "admin123", role: "admin", verified: true, createdAt: daysAgo(60) },
  { id: "u-rec1", name: "Neha Kapoor", email: "recruiter@recruitai.com", password: "recruiter123", role: "recruiter", company: "Adobe", verified: true, createdAt: daysAgo(30) },
  { id: "u-rec2", name: "Vikram Rao", email: "vikram@amazon-demo.com", password: "recruiter123", role: "recruiter", company: "Amazon", verified: false, createdAt: daysAgo(4) },
  { id: "u-stu", name: "Demo Student", email: "student@recruitai.com", password: "student123", role: "student", verified: true, createdAt: daysAgo(12) },
  ...STUDENTS.map((s, i) => ({ id: `u-${s.id}`, name: s.name, email: s.email, password: "demo123", role: "student", verified: true, createdAt: daysAgo(45 - i * 8) })),
];

const getUsers = () =>
  read(USERS_KEY, []).map((u, i) => ({
    id: u.id || `u-legacy-${i}`,
    role: "student",
    blocked: false,
    verified: u.role === "recruiter" ? !!u.verified : true,
    createdAt: u.createdAt || daysAgo(1),
    ...u,
  }));
const saveUsers = (users) => write(USERS_KEY, users);

const ensureSeed = () => {
  const users = getUsers();
  const have = new Set(users.map((u) => u.email));
  const add = SEED_USERS.filter((u) => !have.has(u.email));
  if (add.length) saveUsers([...users, ...add]);
};
ensureSeed();

// ---------- helpers ----------
const getSession = () => read(SESSION_KEY, null);
const requireUser = (...roles) => {
  const s = getSession();
  if (!s) throw apiError("Not authenticated", 401);
  if (roles.length && !roles.includes(s.role)) throw apiError("You do not have access to this resource.", 403);
  return s;
};

const getApplications = () => read(APPLICATIONS_KEY, []).filter((a) => a.email);
const saveApplications = (apps) => write(APPLICATIONS_KEY, apps);
const getStatusMap = () => read(STATUS_KEY, {});

const profileOf = (email) => read(PROFILE_PREFIX + email, null);
const skillsOf = (email) =>
  (profileOf(email)?.skills || "").split(",").map((s) => s.trim()).filter(Boolean);

const matchJob = (job, skills) => {
  const have = skills.map((s) => s.toLowerCase());
  const matchedSkills = job.skills.filter((s) => have.includes(s.toLowerCase()));
  const missingSkills = job.skills.filter((s) => !have.includes(s.toLowerCase()));
  const matchScore = have.length && job.skills.length ? Math.round((matchedSkills.length / job.skills.length) * 100) : 0;
  return { matchScore, matchedSkills, missingSkills };
};

// jobs: seed jobs (with edits / removals) + jobs posted by recruiters
const getCustomJobs = () => read(CUSTOM_JOBS_KEY, []);
const saveCustomJobs = (jobs) => write(CUSTOM_JOBS_KEY, jobs);
const getAllJobs = () => {
  const overrides = read(OVERRIDES_KEY, {});
  const removed = new Set(read(REMOVED_KEY, []));
  const seeds = JOBS.filter((j) => !removed.has(j.id)).map((j) => ({ status: "open", ownerEmail: null, ...j, ...(overrides[j.id] || {}) }));
  const custom = getCustomJobs().map((j) => ({ status: "open", ...j }));
  return [...custom, ...seeds];
};
const getOpenJobs = () => getAllJobs().filter((j) => j.status !== "closed");
const findJob = (id) => getAllJobs().find((j) => j.id === id);
const updateJob = (id, patch) => {
  const custom = getCustomJobs();
  if (custom.some((j) => j.id === id)) {
    saveCustomJobs(custom.map((j) => (j.id === id ? { ...j, ...patch } : j)));
  } else {
    const overrides = read(OVERRIDES_KEY, {});
    overrides[id] = { ...(overrides[id] || {}), ...patch };
    write(OVERRIDES_KEY, overrides);
  }
};
const removeJob = (id) => {
  if (getCustomJobs().some((j) => j.id === id)) {
    saveCustomJobs(getCustomJobs().filter((j) => j.id !== id));
  } else {
    write(REMOVED_KEY, [...read(REMOVED_KEY, []), id]);
  }
};
const canManageJob = (session, job) => session.role === "admin" || !job.ownerEmail || job.ownerEmail === session.email;

// applicants of a job = real students who applied + a few demo applicants
const buildApplicants = (job) => {
  const statusMap = getStatusMap();
  const users = getUsers();

  const real = getApplications()
    .filter((a) => a.jobId === job.id)
    .map((a) => {
      const user = users.find((u) => u.email === a.email);
      const p = profileOf(a.email) || {};
      const skills = (p.skills || "").split(",").map((s) => s.trim()).filter(Boolean);
      const id = `${job.id}__u~${a.email}`;
      return {
        id,
        jobId: job.id,
        isReal: true,
        student: {
          id: `u~${a.email}`,
          name: p.name || user?.name || a.email,
          email: a.email,
          phone: p.phone || "",
          branch: p.branch || "Not provided",
          graduationYear: p.graduationYear || "-",
          cgpa: p.cgpa || "-",
          skills,
          bio: p.bio || "This student has not added a bio yet.",
        },
        appliedAt: a.appliedAt,
        ...matchJob(job, skills),
        resume: p.resume || null,
        resumeName: p.resume?.name || p.resumeName || "No resume uploaded",
        status: statusMap[id] || "Applied",
      };
    });

  const hash = [...String(job.id)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const total = 3 + (hash % 3);
  const fake = Array.from({ length: total }, (_, i) => {
    const student = STUDENTS[(hash + i) % STUDENTS.length];
    const id = `${job.id}__${student.id}`;
    return {
      id,
      jobId: job.id,
      isReal: false,
      student,
      appliedAt: daysAgo(i + 1),
      ...matchJob(job, student.skills),
      resume: null,
      resumeName: `${student.name.replace(" ", "_")}_Resume.pdf`,
      status: statusMap[id] || "Applied",
    };
  });

  return [...real, ...fake];
};
const findApplicant = (appId) => {
  const job = findJob(appId.split("__")[0]);
  const applicant = job && buildApplicants(job).find((a) => a.id === appId);
  return { job, applicant };
};

// notifications (+ mocked email)
const getPrefs = (email) => ({ email: true, ...read(PREFS_PREFIX + email, {}) });
const notify = (toEmail, title, message, type = "info") => {
  if (!toEmail) return;
  const list = read(NOTIFS_KEY, []);
  list.unshift({ id: `n${Date.now()}${Math.random().toString(36).slice(2, 6)}`, toEmail, title, message, type, read: false, createdAt: Date.now() });
  write(NOTIFS_KEY, list.slice(0, 300));
  if (getPrefs(toEmail).email) console.info(`[mock email -> ${toEmail}] ${title}: ${message}`);
};

const countBy = (items, keyFn) => {
  const map = {};
  items.forEach((i) => {
    const k = keyFn(i);
    map[k] = (map[k] || 0) + 1;
  });
  return Object.entries(map).map(([name, value]) => ({ name, value }));
};

const STATUSES = ["Applied", "Under Review", "Shortlisted", "Selected", "Rejected"];

// ---------- AI (rule-based mock; swap with a real LLM endpoint later) ----------
const SKILL_BANK = ["React", "JavaScript", "TypeScript", "HTML", "CSS3", "Tailwind", "Node.js", "Express", "MongoDB", "SQL", "PostgreSQL", "MySQL", "Python", "Java", "C++", "Django", "Flask", "AWS", "Docker", "Kubernetes", "CI/CD", "Git", "Linux", "REST", "GraphQL", "Figma", "UI/UX", "Prototyping", "Power BI", "Tableau", "Excel", "Statistics", "Machine Learning", "Pandas", "System Design", "Redux", "Next.js"];
const ACTION_VERBS = ["built", "developed", "designed", "implemented", "led", "created", "improved", "optimized", "launched", "managed", "deployed", "automated", "reduced", "increased", "analyzed", "delivered"];

const analyzeResume = (text) => {
  const t = text.toLowerCase();
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const sections = {
    Contact: /@/.test(text) && /\d{10}|\+\d{1,3}[\s-]?\d{5,}/.test(text.replace(/[\s-]/g, "")),
    Education: /education|b\.?tech|bachelor|degree|university|college|cgpa/.test(t),
    Experience: /experience|intern|worked|employment/.test(t),
    Projects: /project/.test(t),
    Skills: /skills|technologies|tools/.test(t),
  };
  const detectedSkills = SKILL_BANK.filter((s) => t.includes(s.toLowerCase()));
  const numbers = (text.match(/\d+(\.\d+)?\s?(%|\+|k|x|users|lpa)?/gi) || []).length;
  const verbs = ACTION_VERBS.filter((v) => t.includes(v));

  let score = 0;
  score += Object.values(sections).filter(Boolean).length * 10;
  score += words >= 250 && words <= 900 ? 15 : words >= 120 ? 8 : 2;
  score += Math.min(detectedSkills.length, 8) * 2;
  score += Math.min(numbers, 5) * 2;
  score += Math.min(verbs.length, 5);
  score = Math.min(100, score);

  const strengths = [];
  const improvements = [];
  if (detectedSkills.length >= 6) strengths.push(`Good skills coverage (${detectedSkills.length} relevant skills found).`);
  else improvements.push("List more relevant technical skills; aim for at least 6 that match the jobs you want.");
  if (verbs.length >= 4) strengths.push("Strong action verbs make your experience easy to scan.");
  else improvements.push("Start bullet points with action verbs such as built, optimized, led, delivered.");
  if (numbers >= 3) strengths.push("You quantify your impact with numbers.");
  else improvements.push("Add measurable results (percentages, users, time saved) to your projects and experience.");
  Object.entries(sections).forEach(([name, ok]) => {
    if (ok) strengths.push(`${name} section found.`);
    else improvements.push(`Add a clear ${name} section.`);
  });
  if (words < 150) improvements.push("Your resume looks very short; add more detail about projects and internships.");
  if (words > 900) improvements.push("Your resume is long; trim it to one or two pages.");

  return { score, words, sections, detectedSkills, strengths: strengths.slice(0, 6), improvements: improvements.slice(0, 7), stats: { numbers, actionVerbs: verbs.length } };
};

const CAREERS = [
  { title: "Frontend Developer", salary: "₹6-18 LPA", description: "Build fast, accessible interfaces for web products.", skills: ["HTML", "CSS3", "JavaScript", "React", "Tailwind", "TypeScript"], steps: ["Build 3 responsive projects", "Learn TypeScript and testing", "Contribute to an open-source UI library"] },
  { title: "Backend Developer", salary: "₹8-22 LPA", description: "Design APIs, databases and services that scale.", skills: ["Node.js", "MongoDB", "SQL", "REST", "AWS", "Docker"], steps: ["Build a REST API with auth", "Learn SQL and indexing", "Deploy a service on AWS"] },
  { title: "Full Stack Developer", salary: "₹8-24 LPA", description: "Own features across frontend, backend and database.", skills: ["React", "Node.js", "MongoDB", "SQL", "TypeScript", "Git"], steps: ["Ship one end-to-end product", "Add CI/CD to it", "Write a technical blog post"] },
  { title: "Data Analyst", salary: "₹5-14 LPA", description: "Turn raw data into dashboards and decisions.", skills: ["SQL", "Python", "Power BI", "Excel", "Statistics"], steps: ["Practice SQL joins and windows", "Build a Power BI dashboard", "Learn basic statistics"] },
  { title: "Data Scientist", salary: "₹8-28 LPA", description: "Build models that predict and recommend.", skills: ["Python", "Machine Learning", "Statistics", "Pandas", "SQL"], steps: ["Complete a Kaggle competition", "Learn scikit-learn", "Deploy a model as an API"] },
  { title: "DevOps Engineer", salary: "₹7-24 LPA", description: "Automate builds, deployments and infrastructure.", skills: ["Docker", "Kubernetes", "CI/CD", "Linux", "AWS", "Git"], steps: ["Containerize an app", "Set up a CI/CD pipeline", "Learn Kubernetes basics"] },
  { title: "UI/UX Designer", salary: "₹5-16 LPA", description: "Research users and design delightful experiences.", skills: ["Figma", "UI/UX", "Prototyping", "CSS3"], steps: ["Create 3 case studies", "Learn design systems", "Run a usability test"] },
];

// ---------- router ----------
const routes = [];
const on = (method, pattern, fn) => routes.push({ method, pattern, fn });
const match = (pattern, url) => {
  const keys = [];
  const re = new RegExp("^" + pattern.replace(/:(\w+)/g, (_, k) => (keys.push(k), "([^/]+)")) + "$");
  const m = url.match(re);
  return m ? Object.fromEntries(keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])) : null;
};
const run = async (method, url, body = {}) => {
  await delay();
  const [path, qs] = url.split("?");
  const query = Object.fromEntries(new URLSearchParams(qs || ""));
  for (const r of routes) {
    if (r.method !== method) continue;
    const params = match(r.pattern, path);
    if (params) return { data: await r.fn(params, body, query) };
  }
  throw apiError(`Mock API: no handler for ${method} ${url}`, 404);
};

// ===== auth =====
on("POST", "/auth/signup", (_, { name, email, password, role = "student", company = "" }) => {
  const users = getUsers();
  if (users.some((u) => u.email === email)) throw apiError("An account with this email already exists.");
  const safeRole = role === "recruiter" ? "recruiter" : "student";
  users.push({ id: `u${Date.now()}`, name, email, password, role: safeRole, company, blocked: false, verified: safeRole !== "recruiter", createdAt: Date.now() });
  saveUsers(users);
  notify(email, "Welcome to RecruitAI", safeRole === "recruiter" ? "Complete your company profile. An admin will verify your account soon." : "Complete your profile and upload your resume to get better job matches.", "success");
  return { success: true, message: "Signed up successfully." };
});

on("POST", "/auth/signin", (_, { email, password }) => {
  const found = getUsers().find((u) => u.email === email && u.password === password);
  if (!found) throw apiError("Sign in failed. Please check your credentials.");
  if (found.blocked) throw apiError("Your account has been blocked. Please contact the admin.", 403);
  write(SESSION_KEY, { id: found.id, name: found.name, email: found.email, role: found.role });
  return { user: { id: found.id, name: found.name, email: found.email, role: found.role } };
});

on("POST", "/auth/signout", () => {
  localStorage.removeItem(SESSION_KEY);
  return { message: "Signed out." };
});

on("GET", "/auth/me", () => {
  const s = requireUser();
  const u = getUsers().find((x) => x.email === s.email);
  if (!u || u.blocked) {
    localStorage.removeItem(SESSION_KEY);
    throw apiError("Not authenticated", 401);
  }
  return { user: { id: u.id, name: u.name, email: u.email, role: u.role, verified: u.verified } };
});

on("POST", "/auth/forgot", (_, { email }) => {
  const user = getUsers().find((u) => u.email === email);
  const out = { message: "If an account exists for this email, a reset link has been sent." };
  if (user) {
    const token = `rt${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
    write(RESET_KEY, { ...read(RESET_KEY, {}), [token]: { email, expires: Date.now() + 3600000 } });
    notify(email, "Password reset requested", "A reset link was sent to your email.", "warning");
    out.demoToken = token; // demo only: the real backend emails this link and never returns it
  }
  return out;
});

on("POST", "/auth/reset", (_, { token, password }) => {
  const tokens = read(RESET_KEY, {});
  const entry = tokens[token];
  if (!entry || entry.expires < Date.now()) throw apiError("This reset link is invalid or has expired.");
  saveUsers(getUsers().map((u) => (u.email === entry.email ? { ...u, password } : u)));
  delete tokens[token];
  write(RESET_KEY, tokens);
  return { message: "Password updated. You can sign in now." };
});

// ===== student: profile, jobs, applications =====
on("GET", "/feedback", () => ({ feedbacks: [] }));
on("GET", "/feedback/:id", () => {
  throw apiError("Feedback not found", 404);
});

on("GET", "/profile", () => {
  const s = requireUser();
  return { profile: profileOf(s.email) || { name: s.name, email: s.email } };
});
on("POST", "/profile", (_, body) => {
  const s = requireUser();
  write(PROFILE_PREFIX + s.email, body);
  return { message: "Profile saved.", profile: body };
});

on("GET", "/jobs", () => ({ jobs: getOpenJobs() }));

on("GET", "/jobs/matches", () => {
  const s = requireUser("student");
  const skills = skillsOf(s.email);
  const jobs = getOpenJobs().map((job) => ({ ...job, ...matchJob(job, skills) })).sort((a, b) => b.matchScore - a.matchScore);
  return { jobs, hasSkills: skills.length > 0 };
});

on("GET", "/jobs/:id", ({ id }) => {
  const s = requireUser();
  const job = findJob(id);
  if (!job) throw apiError("Job not found", 404);
  const hasApplied = getApplications().some((a) => a.jobId === id && a.email === s.email);
  return { job: { ...job, hasApplied } };
});

on("POST", "/jobs/:id/apply", ({ id }) => {
  const s = requireUser("student");
  const job = findJob(id);
  if (!job) throw apiError("Job not found", 404);
  if (job.status === "closed") throw apiError("This job is no longer accepting applications.");
  const apps = getApplications();
  if (apps.some((a) => a.jobId === id && a.email === s.email)) throw apiError("You have already applied to this job.");
  apps.push({ jobId: id, email: s.email, appliedAt: Date.now() });
  saveApplications(apps);
  notify(job.ownerEmail, "New application", `${s.name} applied for ${job.title}.`, "info");
  return { message: "Applied successfully." };
});

on("POST", "/jobs/:id/withdraw", ({ id }) => {
  const s = requireUser("student");
  saveApplications(getApplications().filter((a) => !(a.jobId === id && a.email === s.email)));
  return { message: "Application withdrawn." };
});

on("GET", "/applications", () => {
  const s = requireUser("student");
  const statusMap = getStatusMap();
  const applications = getApplications()
    .filter((a) => a.email === s.email)
    .map((a) => {
      const job = findJob(a.jobId);
      return job ? { ...job, appliedAt: a.appliedAt, status: statusMap[`${a.jobId}__u~${s.email}`] || "Applied" } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.appliedAt - a.appliedAt);
  return { applications };
});

on("GET", "/student/stats", () => {
  const s = requireUser("student");
  const statusMap = getStatusMap();
  const mine = getApplications().filter((a) => a.email === s.email && findJob(a.jobId));
  const statusOf = (a) => statusMap[`${a.jobId}__u~${s.email}`] || "Applied";
  const count = (st) => mine.filter((a) => statusOf(a) === st).length;
  const p = profileOf(s.email) || {};
  const fields = ["name", "phone", "branch", "graduationYear", "cgpa", "skills", "bio"].filter((f) => p[f]).length + (p.resume ? 1 : 0);
  const skills = skillsOf(s.email);
  const topMatches = getOpenJobs().map((j) => ({ ...j, ...matchJob(j, skills) })).sort((a, b) => b.matchScore - a.matchScore).slice(0, 3);
  const upcoming = read(INTERVIEWS_KEY, []).filter((i) => i.studentEmail === s.email && i.status === "Scheduled" && i.date >= today()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  return {
    applied: mine.length,
    underReview: count("Under Review"),
    shortlisted: count("Shortlisted"),
    selected: count("Selected"),
    rejected: count("Rejected"),
    profileCompletion: Math.round((fields / 8) * 100),
    hasSkills: skills.length > 0,
    topMatches,
    upcomingInterviews: upcoming.slice(0, 3),
  };
});

// ===== interviews =====
on("GET", "/interviews", () => {
  const s = requireUser("student");
  return { interviews: read(INTERVIEWS_KEY, []).filter((i) => i.studentEmail === s.email).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)) };
});

on("GET", "/recruiter/interviews", () => {
  const s = requireUser("recruiter");
  return { interviews: read(INTERVIEWS_KEY, []).filter((i) => i.recruiterEmail === s.email).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)) };
});

on("POST", "/recruiter/interviews", (_, { applicantId, date, time, mode, link, notes }) => {
  const s = requireUser("recruiter");
  const { job, applicant } = findApplicant(applicantId);
  if (!applicant) throw apiError("Applicant not found", 404);
  if (!date || !time) throw apiError("Please choose a date and time.");
  if (date < today()) throw apiError("Interview date cannot be in the past.");
  const interview = { id: `i${Date.now()}`, applicantId, jobId: job.id, jobTitle: job.title, company: job.company, studentName: applicant.student.name, studentEmail: applicant.student.email, recruiterEmail: s.email, recruiterName: s.name, date, time, mode, link, notes, status: "Scheduled", createdAt: Date.now() };
  write(INTERVIEWS_KEY, [interview, ...read(INTERVIEWS_KEY, [])]);
  const map = getStatusMap();
  if (["Applied", "Under Review"].includes(applicant.status)) {
    map[applicantId] = "Shortlisted";
    write(STATUS_KEY, map);
  }
  if (applicant.isReal) notify(applicant.student.email, "Interview scheduled", `${job.company} scheduled an interview for ${job.title} on ${date} at ${time} (${mode}).`, "success");
  return { message: "Interview scheduled.", interview };
});

on("POST", "/recruiter/interviews/:id/status", ({ id }, { status }) => {
  const s = requireUser("recruiter");
  const list = read(INTERVIEWS_KEY, []);
  const item = list.find((i) => i.id === id && i.recruiterEmail === s.email);
  if (!item) throw apiError("Interview not found", 404);
  write(INTERVIEWS_KEY, list.map((i) => (i.id === id ? { ...i, status } : i)));
  notify(item.studentEmail, `Interview ${status.toLowerCase()}`, `Your interview for ${item.jobTitle} at ${item.company} was marked ${status.toLowerCase()}.`, status === "Cancelled" ? "warning" : "info");
  return { message: "Interview updated." };
});

// ===== recruiter =====
on("GET", "/recruiter/company", () => {
  const s = requireUser("recruiter");
  const user = getUsers().find((u) => u.email === s.email);
  return { company: { name: user?.company || "", website: "", industry: "", size: "", location: "", about: "", logo: "", ...read(COMPANY_PREFIX + s.email, {}) }, verified: !!user?.verified };
});
on("POST", "/recruiter/company", (_, body) => {
  const s = requireUser("recruiter");
  write(COMPANY_PREFIX + s.email, body);
  saveUsers(getUsers().map((u) => (u.email === s.email ? { ...u, company: body.name } : u)));
  return { message: "Company profile saved." };
});

const recruiterJobs = (s) => getAllJobs().filter((j) => !j.ownerEmail || j.ownerEmail === s.email);

on("GET", "/recruiter/jobs", () => {
  const s = requireUser("recruiter");
  return { jobs: recruiterJobs(s).map((j) => ({ ...j, applicantCount: buildApplicants(j).length })) };
});
on("POST", "/recruiter/jobs", (_, body) => {
  const s = requireUser("recruiter");
  const company = read(COMPANY_PREFIX + s.email, {});
  const job = { ...body, id: `c${Date.now()}`, logo: company.logo || "/ai.png", status: "open", ownerEmail: s.email, postedDate: "Just now" };
  saveCustomJobs([job, ...getCustomJobs()]);
  return { message: "Job posted.", job };
});
on("GET", "/recruiter/jobs/:id", ({ id }) => {
  const s = requireUser("recruiter");
  const job = findJob(id);
  if (!job || !canManageJob(s, job)) throw apiError("Job not found", 404);
  return { job };
});
on("PUT", "/recruiter/jobs/:id", ({ id }, body) => {
  const s = requireUser("recruiter");
  const job = findJob(id);
  if (!job || !canManageJob(s, job)) throw apiError("Job not found", 404);
  const { id: _i, ownerEmail: _o, logo: _l, ...patch } = body;
  updateJob(id, patch);
  return { message: "Job updated." };
});
on("DELETE", "/recruiter/jobs/:id", ({ id }) => {
  const s = requireUser("recruiter");
  const job = findJob(id);
  if (!job || !canManageJob(s, job)) throw apiError("Job not found", 404);
  removeJob(id);
  return { message: "Job deleted." };
});
on("GET", "/recruiter/jobs/:id/applicants", ({ id }) => {
  const s = requireUser("recruiter");
  const job = findJob(id);
  if (!job || !canManageJob(s, job)) throw apiError("Job not found", 404);
  return { job, applicants: buildApplicants(job) };
});
on("GET", "/recruiter/applicants/:id", ({ id }) => {
  requireUser("recruiter");
  const { job, applicant } = findApplicant(id);
  if (!applicant) throw apiError("Applicant not found", 404);
  return { applicant, job };
});
on("POST", "/recruiter/applicants/:id/status", ({ id }, { status }) => {
  requireUser("recruiter");
  const { job, applicant } = findApplicant(id);
  if (!applicant) throw apiError("Applicant not found", 404);
  write(STATUS_KEY, { ...getStatusMap(), [id]: status });
  if (applicant.isReal) notify(applicant.student.email, "Application update", `Your application for ${job.title} at ${job.company} is now: ${status}.`, status === "Rejected" ? "warning" : "success");
  return { message: "Status updated." };
});

on("GET", "/recruiter/stats", () => {
  const s = requireUser("recruiter");
  const jobs = recruiterJobs(s);
  const all = jobs.flatMap((j) => buildApplicants(j).map((a) => ({ ...a, jobTitle: j.title })));
  const byStatus = STATUSES.map((name) => ({ name, value: all.filter((a) => a.status === name).length }));
  const upcoming = read(INTERVIEWS_KEY, []).filter((i) => i.recruiterEmail === s.email && i.status === "Scheduled" && i.date >= today());
  return {
    totalJobs: jobs.length,
    openJobs: jobs.filter((j) => j.status !== "closed").length,
    totalApplicants: all.length,
    shortlisted: byStatus.find((x) => x.name === "Shortlisted").value,
    selected: byStatus.find((x) => x.name === "Selected").value,
    upcomingInterviews: upcoming.length,
    byStatus,
    perJob: jobs.map((j) => ({ name: j.title.length > 16 ? j.title.slice(0, 15) + "…" : j.title, value: buildApplicants(j).length })),
    recent: all.sort((a, b) => b.appliedAt - a.appliedAt).slice(0, 5).map((a) => ({ id: a.id, name: a.student.name, jobTitle: a.jobTitle, status: a.status, matchScore: a.matchScore })),
    verified: !!getUsers().find((u) => u.email === s.email)?.verified,
  };
});

// ===== notifications =====
on("GET", "/notifications", () => {
  const s = requireUser();
  return { notifications: read(NOTIFS_KEY, []).filter((n) => n.toEmail === s.email), prefs: getPrefs(s.email) };
});
on("GET", "/notifications/unread-count", () => {
  const s = requireUser();
  return { count: read(NOTIFS_KEY, []).filter((n) => n.toEmail === s.email && !n.read).length };
});
on("POST", "/notifications/read-all", () => {
  const s = requireUser();
  write(NOTIFS_KEY, read(NOTIFS_KEY, []).map((n) => (n.toEmail === s.email ? { ...n, read: true } : n)));
  return { message: "All marked as read." };
});
on("POST", "/notifications/prefs", (_, body) => {
  const s = requireUser();
  write(PREFS_PREFIX + s.email, body);
  return { prefs: getPrefs(s.email) };
});
on("POST", "/notifications/:id/read", ({ id }) => {
  const s = requireUser();
  write(NOTIFS_KEY, read(NOTIFS_KEY, []).map((n) => (n.id === id && n.toEmail === s.email ? { ...n, read: true } : n)));
  return { message: "Marked as read." };
});
on("DELETE", "/notifications/:id", ({ id }) => {
  const s = requireUser();
  write(NOTIFS_KEY, read(NOTIFS_KEY, []).filter((n) => !(n.id === id && n.toEmail === s.email)));
  return { message: "Deleted." };
});

// ===== AI =====
on("POST", "/ai/resume-analyze", (_, { text }) => {
  requireUser("student");
  if (!text || text.trim().split(/\s+/).length < 30) throw apiError("Please paste at least a few lines of your resume (30+ words).");
  return analyzeResume(text);
});
on("GET", "/ai/career-suggestions", () => {
  const s = requireUser("student");
  const skills = skillsOf(s.email);
  const have = skills.map((x) => x.toLowerCase());
  const careers = CAREERS.map((c) => {
    const matched = c.skills.filter((k) => have.includes(k.toLowerCase()));
    return { ...c, matchedSkills: matched, missingSkills: c.skills.filter((k) => !have.includes(k.toLowerCase())), fit: Math.round((matched.length / c.skills.length) * 100) };
  }).sort((a, b) => b.fit - a.fit);
  return { careers: careers.slice(0, 4), hasSkills: skills.length > 0, skills };
});

// ===== admin =====
const safeUser = ({ password: _p, ...u }) => u;

on("GET", "/admin/users", (_, __, { role }) => {
  requireUser("admin");
  const users = getUsers().filter((u) => !role || u.role === role).map(safeUser);
  return { users: users.sort((a, b) => b.createdAt - a.createdAt) };
});
on("POST", "/admin/users/:id/block", ({ id }, { blocked }) => {
  const s = requireUser("admin");
  const user = getUsers().find((u) => u.id === id);
  if (!user) throw apiError("User not found", 404);
  if (user.role === "admin" || user.email === s.email) throw apiError("You cannot block this account.");
  saveUsers(getUsers().map((u) => (u.id === id ? { ...u, blocked } : u)));
  return { message: blocked ? "User blocked." : "User unblocked." };
});
on("POST", "/admin/users/:id/verify", ({ id }, { verified }) => {
  requireUser("admin");
  const user = getUsers().find((u) => u.id === id);
  if (!user) throw apiError("User not found", 404);
  saveUsers(getUsers().map((u) => (u.id === id ? { ...u, verified } : u)));
  notify(user.email, verified ? "Account verified" : "Verification removed", verified ? "Your recruiter account has been verified by the admin." : "Your recruiter verification was removed by the admin.", verified ? "success" : "warning");
  return { message: verified ? "Recruiter verified." : "Verification removed." };
});
on("DELETE", "/admin/users/:id", ({ id }) => {
  const s = requireUser("admin");
  const user = getUsers().find((u) => u.id === id);
  if (!user) throw apiError("User not found", 404);
  if (user.role === "admin" || user.email === s.email) throw apiError("You cannot delete this account.");
  saveUsers(getUsers().filter((u) => u.id !== id));
  saveApplications(getApplications().filter((a) => a.email !== user.email));
  return { message: "User deleted." };
});

on("GET", "/admin/jobs", () => {
  requireUser("admin");
  const jobs = getAllJobs().map((j) => ({ ...j, applicantCount: buildApplicants(j).length }));
  return { jobs };
});
on("POST", "/admin/jobs/:id/status", ({ id }, { status }) => {
  requireUser("admin");
  if (!findJob(id)) throw apiError("Job not found", 404);
  updateJob(id, { status });
  return { message: "Job updated." };
});
on("DELETE", "/admin/jobs/:id", ({ id }) => {
  requireUser("admin");
  if (!findJob(id)) throw apiError("Job not found", 404);
  removeJob(id);
  return { message: "Job deleted." };
});

on("GET", "/admin/stats", () => {
  requireUser("admin");
  const users = getUsers();
  const jobs = getAllJobs();
  const applicants = jobs.flatMap((j) => buildApplicants(j).map((a) => ({ ...a, jobTitle: j.title })));
  const weeks = Array.from({ length: 6 }, (_, i) => {
    const end = Date.now() - (5 - i) * 7 * 86400000;
    const start = end - 7 * 86400000;
    return { name: `W${i + 1}`, value: users.filter((u) => u.createdAt > start && u.createdAt <= end).length };
  });
  const perJob = jobs.map((j) => ({ name: j.title.length > 16 ? j.title.slice(0, 15) + "…" : j.title, value: applicants.filter((a) => a.jobId === j.id).length })).sort((a, b) => b.value - a.value).slice(0, 6);
  return {
    totals: {
      students: users.filter((u) => u.role === "student").length,
      recruiters: users.filter((u) => u.role === "recruiter").length,
      jobs: jobs.length,
      openJobs: jobs.filter((j) => j.status !== "closed").length,
      applications: applicants.length,
      interviews: read(INTERVIEWS_KEY, []).length,
      pendingRecruiters: users.filter((u) => u.role === "recruiter" && !u.verified).length,
      blocked: users.filter((u) => u.blocked).length,
    },
    usersByRole: countBy(users, (u) => u.role),
    applicationsByStatus: STATUSES.map((name) => ({ name, value: applicants.filter((a) => a.status === name).length })),
    jobsByType: countBy(jobs, (j) => j.type),
    signupsByWeek: weeks,
    topJobs: perJob,
    recentUsers: users.sort((a, b) => b.createdAt - a.createdAt).slice(0, 5).map(safeUser),
  };
});

const api = {
  get: (url) => run("GET", url),
  post: (url, body) => run("POST", url, body),
  put: (url, body) => run("PUT", url, body),
  delete: (url) => run("DELETE", url),
};

export default api;
