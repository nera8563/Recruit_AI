import { Router } from "express";
import { protect, authorize } from "../middleware/auth.js";
import * as c from "../controllers/admin.controller.js";

const router = Router();
router.use(protect, authorize("admin"));

router.get("/users", c.listUsers);
router.post("/users/:id/block", c.blockUser);
router.post("/users/:id/verify", c.verifyUser);
router.delete("/users/:id", c.deleteUser);

router.get("/jobs", c.listAllJobs);
router.post("/jobs/:id/status", c.setJobStatus);
router.delete("/jobs/:id", c.deleteAnyJob);

router.get("/stats", c.adminStats);

export default router;
