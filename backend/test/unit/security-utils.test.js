import { test } from "node:test";
import assert from "node:assert/strict";
import { escapeHtml, layout } from "../../src/services/email.js";
import { sniff } from "../../src/utils/fileSniff.js";
import * as v from "../../src/utils/validate.js";
import { noSqlGuard } from "../../src/utils/sanitize.js";

test("emails escape user-controlled text (no HTML / link injection)", () => {
  const html = layout("Hi", 'New application: <a href="https://evil.test">click</a> & "more"', { url: "javascript:alert(1)", label: "<b>Open</b>" });
  assert.ok(!html.includes('<a href="https://evil.test">'));
  assert.ok(html.includes("&lt;a href=&quot;https://evil.test&quot;&gt;"));
  assert.ok(!html.includes('href="javascript:'));
  assert.ok(html.includes("&lt;b&gt;Open&lt;/b&gt;"));
  assert.equal(escapeHtml("<&>'\""), "&lt;&amp;&gt;&#39;&quot;");
});

test("file sniffing trusts bytes, not the claimed mimetype", () => {
  assert.equal(sniff(Buffer.from("%PDF-1.7\n...")).kind, "pdf");
  assert.equal(sniff(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0])).kind, "png");
  assert.equal(sniff(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0])).kind, "jpeg");
  const docx = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from("....word/document.xml....")]);
  assert.equal(sniff(docx).kind, "docx");
  const xlsx = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from("....xl/workbook.xml....")]);
  assert.equal(sniff(xlsx).kind, "zip");
  assert.equal(sniff(Buffer.from("just some text of a resume")).kind, "text");
  assert.equal(sniff(Buffer.from([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00])), null); // Windows .exe (MZ) with a NUL byte
  assert.equal(sniff(Buffer.from("<svg onload=alert(1)>")).kind, "text"); // SVG is no longer an allowed image kind
});

test("validators reject non-strings and out-of-range input instead of crashing", () => {
  assert.throws(() => v.str({}, "X"), /must be text/);
  assert.throws(() => v.str(["a"], "X"), /must be text/);
  assert.throws(() => v.str("a".repeat(11), "X", { max: 10 }), /at most 10/);
  assert.equal(v.str("  hi ", "X"), "hi");
  assert.throws(() => v.email({ $gt: "" }), /must be text/);
  assert.throws(() => v.email("nope"), /valid email/);
  assert.equal(v.email(" A@B.co "), "a@b.co");
  assert.throws(() => v.password("1234567"), /at least 8/);
  assert.throws(() => v.password("x".repeat(73)), /at most 72/);
  assert.throws(() => v.score(101, "S"), /0 to 100/);
  assert.throws(() => v.score(-1, "S"), /0 to 100/);
  assert.throws(() => v.score("abc", "S"), /0 to 100/);
  assert.equal(v.score("55", "S"), 55);
  assert.deepEqual(v.list("React, react, Node ,", "Skills"), ["React", "Node"]);
  assert.throws(() => v.list([1], "Skills"), /only contain text/);
  assert.equal(v.isDate("2026-02-30"), false);
  assert.equal(v.isDate("2026-12-07"), true);
  assert.equal(v.isTime("24:00"), false);
  assert.equal(v.isTime("09:30"), true);
  assert.throws(() => v.httpUrl("javascript:alert(1)", "Website"), /http/);
  assert.equal(v.httpUrl("https://adobe.com", "Website"), "https://adobe.com");
});

test("noSqlGuard blocks Mongo operators anywhere in the request", () => {
  const run = (req) => { let err; noSqlGuard(req, null, (e) => (err = e)); return err; };
  assert.ok(run({ body: { email: { $gt: "" } }, query: {}, params: {} }));
  assert.ok(run({ body: {}, query: { q: { $ne: 1 } }, params: {} }));
  assert.ok(run({ body: { a: [{ b: { $where: "1" } }] }, query: {}, params: {} }));
  assert.equal(run({ body: { email: "a@b.co" }, query: { q: "x" }, params: {} }), undefined);
});
