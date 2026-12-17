import { Router } from "express";
import {
  createSession,
  getDashboard,
  listSessions,
} from "../controllers/sessions.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = Router();

router.use(protect);

router.get("/dashboard", getDashboard);
router.get("/", listSessions);
router.post("/", createSession);

export default router;
