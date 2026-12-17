import mongoose from "mongoose";

const botProfileSchema = new mongoose.Schema(
  {
    id: { type: String },
    name: { type: String },
    accuracy: { type: Number },
    speedProfile: { type: String },
  },
  { _id: false }
);

const lifelinesUsedSchema = new mongoose.Schema(
  {
    fiftyFifty: { type: Boolean, default: false },
    doublePoints: { type: Boolean, default: false },
  },
  { _id: false }
);

const answerSchema = new mongoose.Schema(
  {
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Question",
    },
    selectedIndex: { type: Number },
    isCorrect: { type: Boolean },
    timeTakenMs: { type: Number },
    pointsEarned: { type: Number },
  },
  { _id: false }
);

const quizSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    mode: {
      type: String,
      enum: ["bot_battle", "daily_workout", "mistake_vault", "solo_practice"],
      required: true,
    },
    subject: {
      type: String,
      default: "Mixed",
    },
    difficulty: {
      type: String,
      default: "Mixed",
    },
    roundCount: {
      type: Number,
      required: true,
      min: 1,
    },
    botProfile: {
      type: botProfileSchema,
      default: null,
    },
    playerScore: {
      type: Number,
      default: 0,
    },
    botScore: {
      type: Number,
      default: 0,
    },
    outcome: {
      type: String,
      enum: ["win", "loss", "tie", "completed"],
      default: "completed",
    },
    xpEarned: {
      type: Number,
      default: 0,
    },
    correctCount: {
      type: Number,
      default: 0,
    },
    totalAnswered: {
      type: Number,
      default: 0,
    },
    lifelinesUsed: {
      type: lifelinesUsedSchema,
      default: () => ({}),
    },
    answers: {
      type: [answerSchema],
      default: [],
    },
    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const QuizSession = mongoose.model("QuizSession", quizSessionSchema);

export { QuizSession };
export default QuizSession;
