import mongoose from "mongoose";
import User from "../models/User.js";
import Question, { SUBJECTS } from "../models/Question.js";
import QuizSession from "../models/QuizSession.js";
import MistakeItem from "../models/MistakeItem.js";

const VALID_MODES = new Set([
  "bot_battle",
  "daily_workout",
  "mistake_vault",
  "solo_practice",
]);

const VALID_SUBJECTS = new Set(SUBJECTS);
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function toUtcDayStartMs(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

/**
 * Computes the user's updated daily streak using UTC calendar-day boundaries.
 */
export function computeNextStreak(lastActiveDate, currentStreak, now = new Date()) {
  const safeStreak =
    Number.isFinite(Number(currentStreak)) && Number(currentStreak) > 0
      ? Math.floor(Number(currentStreak))
      : 0;

  const lastDayMs = toUtcDayStartMs(lastActiveDate);
  const currentDayMs = toUtcDayStartMs(now);

  if (lastDayMs === null || currentDayMs === null) {
    return 1;
  }

  const diffDays = Math.round((currentDayMs - lastDayMs) / MS_PER_DAY);

  if (diffDays === 0) {
    return Math.max(1, safeStreak);
  }
  if (diffDays === 1) {
    return safeStreak + 1;
  }
  return 1;
}

/**
 * Calculates XP earned for a completed quiz session.
 */
export function calculateSessionXp({ mode, correctCount = 0, playerScore = 0, outcome } = {}) {
  const safeCorrect = Math.max(0, Number(correctCount) || 0);
  const safeScore = Math.max(0, Number(playerScore) || 0);
  const baseXp = safeCorrect * 20;
  const scoreBonus = Math.max(0, Math.round(safeScore / 25));
  const winBonus = mode === "bot_battle" && outcome === "win" ? 50 : 0;
  return baseXp + scoreBonus + winBonus;
}

function resolveSessionOutcome(mode, playerScore, botScore) {
  if (mode !== "bot_battle") {
    return "completed";
  }
  if (playerScore > botScore) return "win";
  if (playerScore < botScore) return "loss";
  return "tie";
}

function parseClampedLimit(rawValue, defaultLimit, min, max) {
  const parsed = Number.parseInt(rawValue, 10);
  if (!Number.isFinite(parsed)) {
    return defaultLimit;
  }
  return Math.min(max, Math.max(min, parsed));
}

export async function createSession(req, res, next) {
  try {
    const {
      mode,
      subject,
      difficulty,
      roundCount,
      botProfile,
      playerScore,
      botScore,
      lifelinesUsed,
      answers,
    } = req.body || {};

    if (!VALID_MODES.has(mode)) {
      return res.status(400).json({
        ok: false,
        error:
          "Invalid mode. Must be one of: bot_battle, daily_workout, mistake_vault, solo_practice",
      });
    }

    const parsedRoundCount = Number(roundCount);
    if (!Number.isInteger(parsedRoundCount) || parsedRoundCount < 1) {
      return res.status(400).json({
        ok: false,
        error: "roundCount must be an integer greater than or equal to 1",
      });
    }

    if (!Array.isArray(answers)) {
      return res.status(400).json({
        ok: false,
        error: "answers must be an array",
      });
    }

    const rawQuestionIds = answers
      .map((ans) => ans?.question ?? ans?.questionId)
      .filter((id) => id && mongoose.Types.ObjectId.isValid(String(id)))
      .map((id) => String(id));

    const uniqueQuestionIds = [...new Set(rawQuestionIds)];
    const questionDocs = uniqueQuestionIds.length
      ? await Question.find({ _id: { $in: uniqueQuestionIds } })
          .select("_id correctIndex subject")
          .lean()
      : [];

    const questionMap = new Map(questionDocs.map((q) => [q._id.toString(), q]));

    let correctCount = 0;
    const normalizedAnswers = [];
    const wrongCountByQuestion = new Map();
    const subjectDeltas = new Map();

    for (const rawAns of answers) {
      const ans = rawAns && typeof rawAns === "object" ? rawAns : {};
      const rawId = ans.question ?? ans.questionId;
      const validId =
        rawId && mongoose.Types.ObjectId.isValid(String(rawId))
          ? String(rawId)
          : null;
      const questionDoc = validId ? questionMap.get(validId) : null;

      const rawSelected = ans.selectedIndex;
      const isValidChoice =
        typeof rawSelected === "number" &&
        Number.isInteger(rawSelected) &&
        rawSelected >= 0 &&
        rawSelected <= 3;

      const isCorrect = Boolean(
        questionDoc && isValidChoice && rawSelected === questionDoc.correctIndex
      );

      if (isCorrect) {
        correctCount += 1;
      }

      if (questionDoc && VALID_SUBJECTS.has(questionDoc.subject)) {
        const current = subjectDeltas.get(questionDoc.subject) || {
          attempted: 0,
          correct: 0,
        };
        current.attempted += 1;
        if (isCorrect) {
          current.correct += 1;
        }
        subjectDeltas.set(questionDoc.subject, current);
      }

      if (mode !== "mistake_vault" && !isCorrect && questionDoc) {
        const qKey = questionDoc._id.toString();
        wrongCountByQuestion.set(qKey, (wrongCountByQuestion.get(qKey) || 0) + 1);
      }

      normalizedAnswers.push({
        ...(questionDoc
          ? { question: questionDoc._id }
          : validId
            ? { question: validId }
            : {}),
        selectedIndex: isValidChoice
          ? rawSelected
          : rawSelected === -1
            ? -1
            : null,
        isCorrect,
        timeTakenMs: Number.isFinite(Number(ans.timeTakenMs))
          ? Math.max(0, Number(ans.timeTakenMs))
          : 0,
        pointsEarned: Number.isFinite(Number(ans.pointsEarned))
          ? Number(ans.pointsEarned)
          : 0,
      });
    }

    const totalAnswered = normalizedAnswers.length;
    const safePlayerScore = Number.isFinite(Number(playerScore))
      ? Number(playerScore)
      : 0;
    const safeBotScore = Number.isFinite(Number(botScore))
      ? Number(botScore)
      : 0;

    const finalOutcome = resolveSessionOutcome(mode, safePlayerScore, safeBotScore);
    const xpEarned = calculateSessionXp({
      mode,
      correctCount,
      playerScore: safePlayerScore,
      outcome: finalOutcome,
    });

    const now = new Date();

    const session = await QuizSession.create({
      user: req.user._id,
      mode,
      subject:
        typeof subject === "string" && subject.trim() ? subject.trim() : "Mixed",
      difficulty:
        typeof difficulty === "string" && difficulty.trim()
          ? difficulty.trim()
          : "Mixed",
      roundCount: parsedRoundCount,
      botProfile:
        mode === "bot_battle" && botProfile && typeof botProfile === "object"
          ? {
              id: botProfile.id,
              name: botProfile.name,
              accuracy: botProfile.accuracy,
              speedProfile: botProfile.speedProfile,
            }
          : null,
      playerScore: safePlayerScore,
      botScore: safeBotScore,
      outcome: finalOutcome,
      xpEarned,
      correctCount,
      totalAnswered,
      lifelinesUsed: {
        fiftyFifty: Boolean(lifelinesUsed?.fiftyFifty),
        doublePoints: Boolean(lifelinesUsed?.doublePoints),
      },
      answers: normalizedAnswers,
      completedAt: now,
    });

    const user =
      typeof req.user.save === "function"
        ? req.user
        : await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        ok: false,
        error: "User not found",
      });
    }

    user.xp = (user.xp || 0) + xpEarned;
    user.streakCount = computeNextStreak(user.lastActiveDate, user.streakCount, now);
    user.lastActiveDate = now;

    if (mode === "bot_battle") {
      if (!user.botRecord) {
        user.botRecord = { wins: 0, losses: 0, ties: 0 };
      }
      if (finalOutcome === "win") {
        user.botRecord.wins = (user.botRecord.wins || 0) + 1;
      } else if (finalOutcome === "loss") {
        user.botRecord.losses = (user.botRecord.losses || 0) + 1;
      } else {
        user.botRecord.ties = (user.botRecord.ties || 0) + 1;
      }
      user.markModified("botRecord");
    }

    if (subjectDeltas.size > 0) {
      if (!user.subjectStats) {
        user.subjectStats = {};
      }
      for (const [subj, delta] of subjectDeltas.entries()) {
        if (!user.subjectStats[subj]) {
          user.subjectStats[subj] = { attempted: 0, correct: 0 };
        }
        user.subjectStats[subj].attempted =
          (user.subjectStats[subj].attempted || 0) + delta.attempted;
        user.subjectStats[subj].correct =
          (user.subjectStats[subj].correct || 0) + delta.correct;
      }
      user.markModified("subjectStats");
    }

    await user.save();

    let mistakesAdded = 0;
    if (mode !== "mistake_vault" && wrongCountByQuestion.size > 0) {
      await Promise.all(
        Array.from(wrongCountByQuestion.entries()).map(([questionId, count]) =>
          MistakeItem.updateOne(
            { user: user._id, question: questionId },
            {
              $inc: { wrongCount: count },
              $set: {
                status: "active",
                consecutiveCorrect: 0,
                lastMissedAt: now,
                masteredAt: null,
              },
              $setOnInsert: {
                lastReviewedAt: null,
              },
            },
            { upsert: true }
          )
        )
      );
      mistakesAdded = wrongCountByQuestion.size;
    }

    return res.status(201).json({
      ok: true,
      session,
      user: typeof user.toSafeJSON === "function" ? user.toSafeJSON() : user,
      mistakesAdded,
    });
  } catch (error) {
    return next(error);
  }
}

export async function listSessions(req, res, next) {
  try {
    const limit = parseClampedLimit(req.query.limit, 10, 1, 50);

    const sessions = await QuizSession.find({ user: req.user._id })
      .sort({ completedAt: -1, createdAt: -1 })
      .limit(limit)
      .lean();

    return res.status(200).json({
      ok: true,
      count: sessions.length,
      sessions,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getDashboard(req, res, next) {
  try {
    const rawStats = req.user.subjectStats || {};
    const subjectAccuracy = SUBJECTS.map((subject) => {
      const entry = rawStats[subject] || {};
      const attempted = Number(entry.attempted) || 0;
      const correct = Number(entry.correct) || 0;
      const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
      return {
        subject,
        attempted,
        correct,
        accuracy,
      };
    });

    const [activeMistakesCount, masteredMistakesCount, recentSessions] =
      await Promise.all([
        MistakeItem.countDocuments({ user: req.user._id, status: "active" }),
        MistakeItem.countDocuments({ user: req.user._id, status: "mastered" }),
        QuizSession.find({ user: req.user._id })
          .sort({ completedAt: -1, createdAt: -1 })
          .limit(5)
          .lean(),
      ]);

    return res.status(200).json({
      ok: true,
      user:
        typeof req.user?.toSafeJSON === "function"
          ? req.user.toSafeJSON()
          : req.user,
      subjectAccuracy,
      activeMistakesCount,
      masteredMistakesCount,
      recentSessions,
    });
  } catch (error) {
    return next(error);
  }
}
