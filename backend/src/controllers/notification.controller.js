import Notification from "../models/Notification.js";
import asyncHandler from "../utils/asyncHandler.js";

export const list = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(200);
  res.json({ notifications, prefs: { email: req.user.prefs?.email !== false } });
});

export const unreadCount = asyncHandler(async (req, res) => {
  res.json({ count: await Notification.countDocuments({ user: req.user._id, read: false }) });
});

export const readAll = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.json({ message: "All marked as read." });
});

export const setPrefs = asyncHandler(async (req, res) => {
  req.user.prefs = { email: !!req.body.email };
  await req.user.save();
  res.json({ prefs: req.user.prefs });
});

export const readOne = asyncHandler(async (req, res) => {
  await Notification.updateOne({ _id: req.params.id, user: req.user._id }, { read: true });
  res.json({ message: "Marked as read." });
});

export const remove = asyncHandler(async (req, res) => {
  await Notification.deleteOne({ _id: req.params.id, user: req.user._id });
  res.json({ message: "Deleted." });
});
