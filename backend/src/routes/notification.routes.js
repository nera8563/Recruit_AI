import { Router } from "express";
import { protect } from "../middleware/auth.js";
import * as c from "../controllers/notification.controller.js";

const router = Router();
router.use(protect);

router.get("/", c.list);
router.get("/unread-count", c.unreadCount);
router.post("/read-all", c.readAll);
router.post("/prefs", c.setPrefs);
router.post("/:id/read", c.readOne);
router.delete("/:id", c.remove);

export default router;
