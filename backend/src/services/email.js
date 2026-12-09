import nodemailer from "nodemailer";

const brevoReady = () => !!process.env.BREVO_API_KEY;
const smtpConfigured = () => !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

export const smtpReady = () => brevoReady() || smtpConfigured();

let transporter = null;
const getTransporter = () => {
  if (!transporter && smtpConfigured()) {
    const port = Number(process.env.SMTP_PORT || 465);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465, // 465 = SSL, 587 = STARTTLS (upgraded automatically)
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }
  return transporter;
};

// MAIL_FROM can be: RecruitAI <name@domain.com>  or just  name@domain.com
const parseFrom = () => {
  const raw = process.env.MAIL_FROM || process.env.SMTP_USER || "";
  const m = raw.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/);
  return m ? { name: m[1].trim() || "RecruitAI", email: m[2].trim() } : { name: "RecruitAI", email: raw.trim() };
};

const sendViaBrevo = async ({ to, subject, html }) => {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({ sender: parseFrom(), to: [{ email: to }], subject, htmlContent: html }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
};

export const escapeHtml = (v = "") =>
  String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

// Only real web links may become a button.
const safeUrl = (u = "") => (/^https?:\/\//i.test(u) ? u : "");

export const layout = (title, body, cta) => {
  const url = cta ? safeUrl(cta.url) : "";
  return `
<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;border:1px solid #eee;border-radius:12px">
  <h2 style="margin:0 0 12px;color:#4f46e5">RecruitAI</h2>
  <h3 style="margin:0 0 8px">${escapeHtml(title)}</h3>
  <p style="color:#444;line-height:1.5">${escapeHtml(body)}</p>
  ${url ? `<p><a href="${escapeHtml(url)}" style="display:inline-block;background:#4f46e5;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none">${escapeHtml(cta.label)}</a></p>` : ""}
  <p style="color:#999;font-size:12px;margin-top:24px">You can turn off email updates from the Notifications page.</p>
</div>`;
};

// Never throws: email failure must not break the API request. Every result is logged so problems are visible.
export const sendEmail = async ({ to, subject, title, body, cta }) => {
  const html = layout(title || subject, body, cta);

  if (brevoReady()) {
    try {
      await sendViaBrevo({ to, subject, html });
      console.log(`[email] sent via Brevo API -> ${to} | ${subject}`);
      return true;
    } catch (e) {
      console.error(`[email] FAILED via Brevo API -> ${to} | ${e.message}`);
      return false;
    }
  }

  const t = getTransporter();
  if (!t) {
    console.info(`[email:dev] SMTP not configured, not sent -> ${to} | ${subject} | ${body}${cta ? ` | ${cta.url}` : ""}`);
    return false;
  }
  try {
    const info = await t.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject, html });
    console.log(`[email] sent via SMTP -> ${to} | ${subject} | ${info.messageId}`);
    return true;
  } catch (e) {
    console.error(`[email] FAILED via SMTP -> ${to} | ${e.code || ""} ${e.responseCode || ""} ${e.message}`);
    return false;
  }
};