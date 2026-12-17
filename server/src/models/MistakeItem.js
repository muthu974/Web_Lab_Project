import mongoose from "mongoose";

const mistakeItemSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Question",
      required: true,
    },
    wrongCount: {
      type: Number,
      default: 1,
      min: 1,
    },
    consecutiveCorrect: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ["active", "mastered"],
      default: "active",
    },
    lastMissedAt: {
      type: Date,
      default: Date.now,
    },
    lastReviewedAt: {
      type: Date,
      default: null,
    },
    masteredAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

mistakeItemSchema.index({ user: 1, question: 1 }, { unique: true });

const MistakeItem = mongoose.model("MistakeItem", mistakeItemSchema);

export { MistakeItem };
export default MistakeItem;
