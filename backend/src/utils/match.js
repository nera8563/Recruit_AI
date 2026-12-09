import { skillKey, skillKeys } from "./skills.js";

// A job that lists fewer than this many skills can't give a 100% match from a single overlap.
export const MIN_SKILLS_FOR_FULL_MATCH = 3;

// Skill-overlap job matching (used by Matches, dashboards and applicant scoring).
// Skills are compared by canonical key, so "Node.js", "NodeJS" and "node" are the same skill.
export const matchJob = (jobSkills = [], skills = []) => {
  const have = skillKeys(skills);
  const matchedSkills = jobSkills.filter((s) => have.has(skillKey(s)));
  const missingSkills = jobSkills.filter((s) => !have.has(skillKey(s)));
  const denominator = Math.max(jobSkills.length, MIN_SKILLS_FOR_FULL_MATCH);
  const matchScore = have.size && jobSkills.length ? Math.round((matchedSkills.length / denominator) * 100) : 0;
  return { matchScore, matchedSkills, missingSkills };
};

// ---- dates are compared as YYYY-MM-DD / HH:mm strings in the platform's own time zone ----
// (UTC would make "today" wrong for 5.5 hours every day in India.)
export const appTimeZone = () => process.env.APP_TIMEZONE || "Asia/Kolkata";

const nowParts = (d = new Date()) => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: appTimeZone(),
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(d).map((x) => [x.type, x.value])
  );
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
};

export const today = (d) => nowParts(d).date;
export const nowTime = (d) => nowParts(d).time;

export const shortTitle = (t = "") => (t.length > 16 ? t.slice(0, 15) + "…" : t);
