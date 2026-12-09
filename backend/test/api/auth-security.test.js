import { ORIGIN, app, connect, disconnect, makeUser, login, anon, jobBody, Job, User } from "../helpers.js";
import { describe, test, before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

let recruiter, job;
before(async () => {
  await connect("auth");
  recruiter = await makeUser({ name: "R", email: "r@t.com", role: "recruiter", company: "Co", verified: true, companyProfile: { name: "Co" } });
  await makeUser({ name: "S", email: "s@t.com", role: "student" });
  job = await Job.create({ ...jobBody(), company: "Co", owner: recruiter._id, ownerEmail: "r@t.com" });
});
after(disconnect);

describe("signup and signin", () => {
  test("signup validates input instead of crashing", async () => {
    const a = anon();
    for (const body of [
      { name: "A", email: { x: 1 }, password: "password123" },
      { name: "A", email: "nope", password: "password123" },
      { name: "A", email: "a@t.com", password: "short" },
      { name: "A", email: "a@t.com", password: "x".repeat(80) },
      { name: ["A"], email: "a@t.com", password: "password123" },
      { name: "A", email: "a@t.com", password: "password123", role: "admin" },
      { name: "A", email: "a@t.com", password: "password123", role: "recruiter" }, // company missing
      { name: "A", email: { $gt: "" }, password: "password123" },
    ]) {
      const res = await a.post("/api/auth/signup", body);
      assert.equal(res.status, 400, `expected 400 for ${JSON.stringify(body)} got ${res.status}`);
    }
    assert.equal(await User.countDocuments({ role: "admin" }), 0);
    assert.equal((await a.post("/api/auth/signup", { name: "Ok", email: "OK@T.com", password: "password123" })).status, 201);
    assert.equal((await a.post("/api/auth/signup", { name: "Ok", email: "ok@t.com", password: "password123" })).status, 400); // duplicate
    const rec = await a.post("/api/auth/signup", { name: "Rec", email: "rec@t.com", password: "password123", role: "recruiter", company: "NewCo" });
    assert.equal(rec.status, 201);
    assert.equal((await User.findOne({ email: "rec@t.com" })).verified, false);
  });

  test("signin sets an httpOnly cookie and never puts the token in the response body", async () => {
    const c = await login("s@t.com");
    const res = c.signinResponse;
    assert.ok(!("token" in res.body), "token must not be in the JSON body");
    assert.ok(!JSON.stringify(res.body).includes("eyJ"));
    const cookie = res.headers["set-cookie"].join(";");
    assert.match(cookie, /token=/);
    assert.match(cookie, /HttpOnly/i);
  });

  test("operator injection and wrong types on signin are 400, wrong credentials are 400 too", async () => {
    const a = anon();
    assert.equal((await a.post("/api/auth/signin", { email: { $gt: "" }, password: { $gt: "" } })).status, 400);
    assert.equal((await a.post("/api/auth/signin", { email: ["s@t.com"], password: "password123" })).status, 400);
    assert.equal((await a.post("/api/auth/signin", { email: "s@t.com", password: "wrong-password" })).status, 400);
    assert.equal((await a.post("/api/auth/signin", { email: "ghost@t.com", password: "password123" })).status, 400);
    assert.equal((await a.post("/api/auth/signin", {})).status, 400);
  });

  test("blocked users cannot sign in and existing sessions stop working", async () => {
    await makeUser({ name: "B", email: "b@t.com", role: "student" });
    const c = await login("b@t.com");
    assert.equal((await c.get("/api/auth/me")).status, 200);
    await User.updateOne({ email: "b@t.com" }, { blocked: true });
    assert.equal((await c.get("/api/auth/me")).status, 403);
    assert.equal((await anon().post("/api/auth/signin", { email: "b@t.com", password: "password123" })).status, 403);
  });
});

describe("password reset", () => {
  test("the reset token is NOT returned by default, even without SMTP", async () => {
    const res = await anon().post("/api/auth/forgot", { email: "s@t.com" });
    assert.equal(res.status, 200);
    assert.ok(!("demoToken" in res.body));
    // same answer for unknown emails (no account enumeration)
    const ghost = await anon().post("/api/auth/forgot", { email: "ghost@t.com" });
    assert.deepEqual(ghost.body, res.body);
    assert.equal((await anon().post("/api/auth/forgot", { email: { $ne: 1 } })).status, 400);
  });

  test("with the explicit demo flag the token is returned; using it signs out every old session", async () => {
    process.env.ENABLE_DEMO_RESET = "true";
    const old = await login("s@t.com");
    assert.equal((await old.get("/api/auth/me")).status, 200);

    const f = await anon().post("/api/auth/forgot", { email: "s@t.com" });
    process.env.ENABLE_DEMO_RESET = "";
    const token = f.body.demoToken;
    assert.ok(token && token.length === 64);

    assert.equal((await anon().post("/api/auth/reset", { token, password: "short" })).status, 400);
    assert.equal((await anon().post("/api/auth/reset", { token: "bad", password: "newpassword1" })).status, 400);
    const done = await anon().post("/api/auth/reset", { token, password: "newpassword1" });
    assert.equal(done.status, 200);

    assert.equal((await old.get("/api/auth/me")).status, 401, "a token issued before the reset must be dead");
    assert.equal((await anon().post("/api/auth/reset", { token, password: "another-pass1" })).status, 400); // single use
    assert.equal((await anon().post("/api/auth/signin", { email: "s@t.com", password: "password123" })).status, 400);
    const fresh = await login("s@t.com", "newpassword1");
    assert.equal((await fresh.get("/api/auth/me")).status, 200);
  });

  test("the reset link uses only the FIRST client origin when CLIENT_URL lists several", async () => {
    const { clientBase, allowedOrigins } = await import(new URL("../../src/utils/config.js", import.meta.url));
    const saved = process.env.CLIENT_URL;
    process.env.CLIENT_URL = "https://app.example.com/, http://localhost:5173";
    assert.equal(clientBase(), "https://app.example.com");
    assert.deepEqual(allowedOrigins(), ["https://app.example.com", "http://localhost:5173"]);
    process.env.CLIENT_URL = saved;
  });
});

describe("CSRF protection for cookie sessions", () => {
  test("state-changing requests must come from our own website", async () => {
    const c = await login("s@t.com", "newpassword1");
    const apply = (set) => { let r = c.agent.post(`/api/jobs/${job.id}/apply`); return set(r); };

    const evil = await apply((r) => r.set("Origin", "https://evil.example"));
    assert.equal(evil.status, 403);
    const evilForm = await apply((r) => r.set("Origin", "https://evil.example").set("Content-Type", "application/x-www-form-urlencoded").send("a=1"));
    assert.equal(evilForm.status, 403);
    const evilReferer = await apply((r) => r.set("Referer", "https://evil.example/page"));
    assert.equal(evilReferer.status, 403);
    const none = await apply((r) => r);
    assert.equal(none.status, 403, "no Origin/Referer + cookie must be refused");
    assert.equal((await User.countDocuments()) > 0, true);

    const good = await apply((r) => r.set("Origin", ORIGIN));
    assert.equal(good.status, 201);
  });

  test("safe reads and cookie-less API clients are unaffected", async () => {
    const c = await login("s@t.com", "newpassword1");
    assert.equal((await c.agent.get("/api/auth/me")).status, 200); // GET needs no Origin
    assert.equal((await anon().get("/api/jobs")).status, 200);
    const token = (c.signinResponse.headers["set-cookie"][0].match(/token=([^;]+)/) || [])[1];
    const bearer = await request(app).get("/api/auth/me").set("Authorization", `Bearer ${token}`);
    assert.equal(bearer.status, 200);
  });

  test("urlencoded bodies are not parsed at all", async () => {
    const res = await request(app).post("/api/auth/signin").set("Origin", ORIGIN).type("form").send("email=s@t.com&password=newpassword1");
    assert.equal(res.status, 400); // body is ignored => missing credentials
  });
});

describe("errors", () => {
  test("unknown routes and malformed JSON are clean 4xx", async () => {
    assert.equal((await request(app).get("/api/nope")).status, 404);
    const bad = await request(app).post("/api/auth/signin").set("Origin", ORIGIN).set("Content-Type", "application/json").send("{bad json");
    assert.equal(bad.status, 400);
  });
  test("invalid ids are 404, not 500", async () => {
    const c = await login("s@t.com", "newpassword1");
    assert.equal((await c.get("/api/jobs/not-an-id")).status, 404);
  });
});
