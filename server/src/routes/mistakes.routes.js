import { Router } from "express";
import {
  attemptMistake,
  deleteMistake,
  getMistakeQuiz,
  getMistakes,
} from "../controllers/mistakes.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = Router();

router.use(protect);

router.get("/", getMistakes);
router.get("/quiz", getMistakeQuiz);
router.post("/:id/attempt", attemptMistake);
router.delete("/:id", deleteMistake);

export default router;
