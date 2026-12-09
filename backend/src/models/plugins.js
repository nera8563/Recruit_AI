// Shapes every document like the frontend expects:
// _id -> id, no __v / password, Dates -> epoch milliseconds (timeAgo() does Date.now() - ts).
const toPlain = (value) => {
  if (value instanceof Date) return value.getTime();
  if (Array.isArray(value)) return value.map(toPlain);
  if (value && typeof value === "object" && value.constructor === Object) {
    for (const k of Object.keys(value)) value[k] = toPlain(value[k]);
  }
  return value;
};

export const jsonPlugin = (schema) => {
  schema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret) => {
      ret.id = ret._id?.toString();
      delete ret._id;
      delete ret.password;
      delete ret.tokenVersion;
      delete ret.resetToken;
      delete ret.resetTokenExpires;
      return toPlain(ret);
    },
  });
};
