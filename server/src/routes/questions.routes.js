import { Router } from "express";
import {
  createCustomQuestion,
  deleteCustomQuestion,
  getCustomQuestions,
  getDailyWorkout,
  getQuestions,
} from "../controllers/questions.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = Router();

router.use(protect);

router.get("/", getQuestions);
router.get("/daily-workout", getDailyWorkout);
router.get("/custom", getCustomQuestions);
router.post("/custom", createCustomQuestion);
router.delete("/custom/:id", deleteCustomQuestion);

export default router;
