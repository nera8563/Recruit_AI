import "../helpers.js"; // sets env (no Gemini key => rule based mode)
import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzeResume, evaluateInterview, careerSuggestions } from "../../src/services/ai.js";

const filler = "Worked on several things. ".repeat(20);

test("resume analyzer: phone numbers and years are not 'achievements', real metrics are", async () => {
  const noMetrics = `Contact: me@mail.com +91 9876543210. Graduated 2024, joined 2022. ${filler} Education B.Tech university. Experience intern. Projects. Skills`;
  const a = await analyzeResume(noMetrics);
  assert.equal(a.stats.numbers, 0);

  const withMetrics = `${noMetrics} Reduced load time by 40% and served 2k users across 5 projects, 3x faster.`;
  const b = await analyzeResume(withMetrics);
  assert.ok(b.stats.numbers >= 3, `expected >=3 metrics, got ${b.stats.numbers}`);
});

test("resume analyzer: no skills from plain English words", async () => {
  const text = `I have a strong interest in digital marketing and excellent communication. ${filler} Education degree. Experience. Projects. Skills. me@x.com 9876543210`;
  const r = await analyzeResume(text);
  assert.deepEqual(r.detectedSkills, []);
  assert.equal(r.source, "rules");
});

test("interview evaluation: nothing said => flagged empty with zero scores (and is never treated as real feedback)", async () => {
  const r = await evaluateInterview([]);
  assert.equal(r.empty, true);
  assert.equal(r.communication, 0);
  const onlyInterviewer = await evaluateInterview([{ role: "ai", content: "Tell me about yourself" }]);
  assert.equal(onlyInterviewer.empty, true);

  const real = await evaluateInterview([
    { role: "ai", content: "Tell me about yourself" },
    { role: "user", content: "I built a REST API with Node.js and MongoDB and first I designed the schema because it is important." },
  ]);
  assert.ok(!real.empty);
  assert.ok(real.technical > 35);
});

test("career fit treats Node/NodeJS/Node.js alike", async () => {
  const r = await careerSuggestions(["NodeJS", "Mongo", "SQL", "REST APIs", "AWS", "Docker"]);
  const backend = r.find((c) => c.title === "Backend Developer");
  assert.equal(backend.fit, 100);
});
