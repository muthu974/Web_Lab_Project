import mongoose from "mongoose";
import bcrypt from "bcrypt";

const subjectStatEntrySchema = new mongoose.Schema(
  {
    attempted: { type: Number, default: 0, min: 0 },
    correct: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const subjectStatsSchema = new mongoose.Schema(
  {
    "General Knowledge": { type: subjectStatEntrySchema, default: () => ({}) },
    Science: { type: subjectStatEntrySchema, default: () => ({}) },
    History: { type: subjectStatEntrySchema, default: () => ({}) },
    Geography: { type: subjectStatEntrySchema, default: () => ({}) },
    Math: { type: subjectStatEntrySchema, default: () => ({}) },
    Literature: { type: subjectStatEntrySchema, default: () => ({}) },
    "Computer Science": { type: subjectStatEntrySchema, default: () => ({}) },
  },
  { _id: false }
);

const botRecordSchema = new mongoose.Schema(
  {
    wins: { type: Number, default: 0, min: 0 },
    losses: { type: Number, default: 0, min: 0 },
    ties: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

function sanitizeUserDoc(_doc, ret) {
  delete ret.passwordHash;
  delete ret.__v;
  return ret;
}

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      minlength: [2, "Username must be at least 2 characters"],
      maxlength: [30, "Username must be at most 30 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required"],
      select: false,
    },
    xp: {
      type: Number,
      default: 0,
      min: 0,
    },
    streakCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastActiveDate: {
      type: Date,
      default: null,
    },
    botRecord: {
      type: botRecordSchema,
      default: () => ({}),
    },
    subjectStats: {
      type: subjectStatsSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: sanitizeUserDoc,
    },
  }
);

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  if (!this.passwordHash) {
    return false;
  }
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return this.toJSON();
};

const User = mongoose.model("User", userSchema);

export { User };
export default User;
