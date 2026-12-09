import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { sendEmail } from "./email.js";


export const notify = async (userOrId, title, message, type = "info", { forceEmail = false, cta, link = "" } = {}) => {
  if (!userOrId) return;
  const user = userOrId.email ? userOrId : await User.findById(userOrId);
  if (!user) return;
  await Notification.create({ user: user._id, title, message, type, link });
  if (forceEmail || user.prefs?.email !== false) {
    sendEmail({ to: user.email, subject: `RecruitAI: ${title}`, title, body: message, cta });
  }
};