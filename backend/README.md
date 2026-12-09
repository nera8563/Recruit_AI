# RecruitAI Backend (Node + Express + MongoDB)

## Setup
1. `cd backend && npm install`
2. Copy `.env.example` to `.env` and fill MONGO_URI (local MongoDB or Atlas), JWT_SECRET, Cloudinary keys.
   GEMINI_API_KEY and SMTP are optional (rule-based AI + console emails are used when empty).
3. `npm run seed` (creates admin + demo accounts + sample jobs)
4. `npm run dev` -> http://localhost:5000/api

Frontend: `cd frontend && npm install && npm run dev` (VITE_API_URL=http://localhost:5000/api)

Demo logins: admin@recruitai.com / admin123 · recruiter@recruitai.com / recruiter123 · student@recruitai.com / student123

## Tests
- `npm run test:unit` - pure logic (skills, matching, time zones, validation, file sniffing, email escaping). No database needed.
- `npm run test:api`  - full API tests against a real MongoDB. Set `TEST_MONGO_URI` (default `mongodb://127.0.0.1:27017`); a throw-away database is created and dropped per test file.
- `npm test` - both.

## Deploying (frontend and API on different domains)
- `NODE_ENV=production` (cookies become secure + sameSite=none) and `CLIENT_URL=https://your-frontend-domain` (required).
- `JWT_SECRET`: 32+ random characters (the server refuses to start otherwise).
- Cookie sessions are protected from cross-site requests by an Origin check, so `CLIENT_URL` must list every frontend origin.
- Do NOT run `npm run seed` in production (it refuses unless `ALLOW_SEED_IN_PROD=true`).
- Resumes are stored as private Cloudinary assets; they are only ever served through the API after an ownership check.

## Rules the API enforces
- Recruiters must be verified by an admin before posting jobs. The company name on a job always comes from the recruiter's company profile.
- A job closed by an admin cannot be reopened by its recruiter.
- Passwords: 8-72 characters. A password reset signs the account out everywhere.
- Interviews: valid date/time in the platform time zone (`APP_TIMEZONE`), not in the past, one scheduled interview per candidate, not for rejected candidates.
- Uploads: PDF/DOCX resumes (5 MB) and JPG/PNG/WEBP/GIF logos (2 MB); the real file type is checked, not just the name.
