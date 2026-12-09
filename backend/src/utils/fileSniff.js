// Detects the REAL type of an upload from its first bytes. The browser-supplied mimetype is only a claim.
const startsWith = (buf, bytes, offset = 0) => bytes.every((b, i) => buf[offset + i] === b);

export const sniff = (buf) => {
  if (!buf || buf.length < 4) return null;
  if (startsWith(buf, [0x25, 0x50, 0x44, 0x46, 0x2d])) return { kind: "pdf", mime: "application/pdf" };
  if (startsWith(buf, [0x50, 0x4b, 0x03, 0x04])) {
    // A .docx is a zip that contains word/document.xml (names are stored uncompressed in the zip headers).
    if (buf.includes(Buffer.from("word/document.xml"))) {
      return { kind: "docx", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
    }
    return { kind: "zip", mime: "application/zip" };
  }
  if (startsWith(buf, [0xff, 0xd8, 0xff])) return { kind: "jpeg", mime: "image/jpeg" };
  if (startsWith(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { kind: "png", mime: "image/png" };
  if (startsWith(buf, [0x47, 0x49, 0x46, 0x38])) return { kind: "gif", mime: "image/gif" };
  if (startsWith(buf, [0x52, 0x49, 0x46, 0x46]) && buf.length > 12 && buf.toString("ascii", 8, 12) === "WEBP") {
    return { kind: "webp", mime: "image/webp" };
  }
  // Plain text: no NUL bytes in the first 4 KB.
  if (!buf.subarray(0, 4096).includes(0)) return { kind: "text", mime: "text/plain" };
  return null;
};
