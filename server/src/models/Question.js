import mongoose from "mongoose";

export const SUBJECTS = [
  "General Knowledge",
  "Science",
  "History",
  "Geography",
  "Math",
  "Literature",
  "Computer Science",
];

export const DIFFICULTIES = ["Easy", "Medium", "Hard"];

const questionSchema = new mongoose.Schema(
  {
    prompt: {
      type: String,
      required: [true, "Question prompt is required"],
      trim: true,
    },
    options: {
      type: [String],
      required: [true, "Question options are required"],
      validate: {
        validator: (arr) =>
          Array.isArray(arr) &&
          arr.length === 4 &&
          arr.every((opt) => typeof opt === "string" && opt.trim().length > 0),
        message: "Options must contain exactly 4 non-empty strings",
      },
    },
    correctIndex: {
      type: Number,
      required: [true, "correctIndex is required"],
      min: [0, "correctIndex must be between 0 and 3"],
      max: [3, "correctIndex must be between 0 and 3"],
      validate: {
        validator: Number.isInteger,
        message: "correctIndex must be an integer",
      },
    },
    subject: {
      type: String,
      required: [true, "Subject is required"],
      enum: SUBJECTS,
    },
    difficulty: {
      type: String,
      required: [true, "Difficulty is required"],
      enum: DIFFICULTIES,
    },
    explanation: {
      type: String,
      required: [true, "Explanation is required"],
      trim: true,
    },
    isCustom: {
      type: Boolean,
      default: false,
    },
    scope: {
      type: String,
      enum: ["global", "personal"],
      default: "global",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

questionSchema.index({ subject: 1, difficulty: 1, scope: 1 });

const Question = mongoose.model("Question", questionSchema);

export { Question };
export default Question;
