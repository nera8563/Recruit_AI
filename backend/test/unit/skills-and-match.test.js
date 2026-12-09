import { test } from "node:test";
import assert from "node:assert/strict";
import { detectSkills, skillKey } from "../../src/utils/skills.js";
import { matchJob, today, nowTime } from "../../src/utils/match.js";

test("skill detection only matches whole words (no 'interest' = REST, 'digital' = Git, 'Java' in JavaScript)", () => {
  const text = "I have a great interest in digital products and excellent teamwork. Forest trips are fun.";
  assert.deepEqual(detectSkills(text), []);

  const js = detectSkills("Built apps with JavaScript and React.js");
  assert.ok(js.includes("JavaScript") && js.includes("React"));
  assert.ok(!js.includes("Java"), "Java must not be detected inside JavaScript");

  assert.ok(detectSkills("Designed REST APIs and used GitHub").includes("REST"));
  assert.ok(detectSkills("Designed REST APIs and used GitHub").includes("Git"));
  assert.ok(!detectSkills("I excel in teamwork").includes("Excel"));
  assert.ok(detectSkills("Advanced Excel and Power BI dashboards").includes("Excel"));
  assert.ok(detectSkills("Node.js, Express and MongoDB").includes("Express"));
  assert.ok(!detectSkills("I like to express myself").includes("Express"));
  assert.ok(detectSkills("C++ and CI/CD pipelines").includes("C++"));
  assert.ok(!detectSkills("MySQL database").includes("SQL"), "SQL must not match inside MySQL");
});

test("skill keys treat spelling variants as the same skill", () => {
  for (const v of ["Node.js", "NodeJS", "node", "node js", "NODE.JS"]) assert.equal(skillKey(v), skillKey("Node.js"));
  assert.equal(skillKey("React.js"), skillKey("react"));
  assert.equal(skillKey("CSS"), skillKey("CSS3"));
  assert.equal(skillKey("Postgres"), skillKey("PostgreSQL"));
  assert.notEqual(skillKey("Java"), skillKey("JavaScript"));
});

test("matchJob compares by canonical skill and needs enough skills for a full score", () => {
  const r = matchJob(["Node.js", "MongoDB", "React"], ["nodejs", "Mongo", "react.js"]);
  assert.equal(r.matchScore, 100);
  assert.deepEqual(r.missingSkills, []);

  // a job that lists only ONE skill used to give 100% for a single overlap
  assert.equal(matchJob(["React"], ["React"]).matchScore, 33);
  assert.equal(matchJob(["React", "Node.js"], ["React", "Node"]).matchScore, 67);
  assert.equal(matchJob(["React", "Node.js", "SQL", "AWS"], ["React"]).matchScore, 25);
  assert.equal(matchJob(["React"], []).matchScore, 0);
  assert.equal(matchJob([], ["React"]).matchScore, 0);
});

test("today() uses the platform time zone (IST), not UTC", () => {
  process.env.APP_TIMEZONE = "Asia/Kolkata";
  // 20:00 UTC on 7 Dec is already 01:30 on 8 Dec in India
  const d = new Date("2026-12-07T20:00:00Z");
  assert.equal(today(d), "2026-12-08");
  assert.equal(nowTime(d), "01:30");
  assert.equal(d.toISOString().slice(0, 10), "2026-12-07"); // what the old code compared against
  process.env.APP_TIMEZONE = "UTC";
  assert.equal(today(d), "2026-12-07");
  delete process.env.APP_TIMEZONE;
});
