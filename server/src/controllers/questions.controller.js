import mongoose from "mongoose";
import Question, { DIFFICULTIES, SUBJECTS } from "../models/Question.js";
import MistakeItem from "../models/MistakeItem.js";

function getSubjectStatEntry(subjectStats, subject) {
  if (!subjectStats) {
    return null;
  }
  if (subjectStats instanceof Map) {
    return subjectStats.get(subject) || null;
  }
  return subjectStats[subject] || null;
}

/**
 * Rank all 7 SUBJECTS by lowest accuracy (untried subjects have 0 accuracy and
 * highest priority) and distribute totalCount slots using largest remainder.
 */
export function allocateAdaptiveSubjects(subjectStats, totalCount = 10) {
  const safeTotal = Math.max(0, Math.floor(Number(totalCount) || 0));
  const allocation = Object.fromEntries(SUBJECTS.map((subject) => [subject, 0]));

  if (safeTotal === 0) {
    return allocation;
  }

  const ranked = SUBJECTS.map((subject, index) => {
    const entry = getSubjectStatEntry(subjectStats, subject);
    const attempted = Math.max(0, Number(entry?.attempted) || 0);
    const correct = Math.max(0, Number(entry?.correct) || 0);
    const accuracy = attempted === 0 ? 0 : correct / attempted;

    return {
      subject,
      attempted,
      accuracy,
      originalIndex: index,
    };
  }).sort((a, b) => {
    if (a.accuracy !== b.accuracy) {
      return a.accuracy - b.accuracy;
    }
    if (a.attempted !== b.attempted) {
      return a.attempted - b.attempted;
    }
    return a.originalIndex - b.originalIndex;
  });

  const n = ranked.length;
  const totalWeight = (n * (n + 1)) / 2;

  const shares = ranked.map((item, rank) => {
    const weight = n - rank;
    const exact = (safeTotal * weight) / totalWeight;
    const base = Math.floor(exact);
    return {
      subject: item.subject,
      base,
      remainder: exact - base,
      rank,
    };
  });

  let assigned = 0;
  for (const share of shares) {
    allocation[share.subject] = share.base;
    assigned += share.base;
  }

  let remaining = safeTotal - assigned;
  const byRemainder = [...shares].sort((a, b) => {
    if (b.remainder !== a.remainder) {
      return b.remainder - a.remainder;
    }
    return a.rank - b.rank;
  });

  for (let i = 0; i < remaining; i += 1) {
    const target = byRemainder[i % byRemainder.length];
    allocation[target.subject] += 1;
  }

  return allocation;
}

function buildScopeFilter(userId, scopeParam) {
  const scope = typeof scopeParam === "string" ? scopeParam.toLowerCase().trim() : "all";
  if (scope === "global") {
    return { scope: "global" };
  }
  if (scope === "personal") {
    return { scope: "personal", createdBy: userId };
  }
  return {
    $or: [{ scope: "global" }, { scope: "personal", createdBy: userId }],
  };
}

function isWildcardFilter(value) {
  if (typeof value !== "string") {
    return true;
  }
  const normalized = value.trim().toLowerCase();
  return !normalized || normalized === "mixed" || normalized === "all";
}

export async function getQuestions(req, res, next) {
  try {
    const { subject, difficulty, scope } = req.query;
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));

    const matchFilter = buildScopeFilter(req.user._id, scope);

    if (!isWildcardFilter(subject)) {
      matchFilter.subject = subject.trim();
    }
    if (!isWildcardFilter(difficulty)) {
      matchFilter.difficulty = difficulty.trim();
    }

    const questions = await Question.aggregate([
      { $match: matchFilter },
      { $sample: { size: limit } },
    ]);

    return res.status(200).json({
      ok: true,
      count: questions.length,
      questions,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getDailyWorkout(req, res, next) {
  try {
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const allocation = allocateAdaptiveSubjects(req.user.subjectStats, limit);

    const focusSubjects = Object.entries(allocation)
      .filter(([, target]) => target > 0)
      .map(([subject]) => subject);

    const accessFilter = buildScopeFilter(req.user._id, "all");

    const perSubjectResults = await Promise.all(
      focusSubjects.map((subject) =>
        Question.aggregate([
          { $match: { ...accessFilter, subject } },
          { $sample: { size: allocation[subject] } },
        ])
      )
    );

    const seenIds = new Set();
    const questions = [];

    for (const batch of perSubjectResults) {
      for (const q of batch) {
        const key = q._id.toString();
        if (!seenIds.has(key)) {
          seenIds.add(key);
          questions.push(q);
        }
      }
    }

    if (questions.length < limit) {
      const needed = limit - questions.length;
      const excludedObjectIds = Array.from(seenIds).map(
        (id) => new mongoose.Types.ObjectId(id)
      );
      const topUp = await Question.aggregate([
        {
          $match: {
            ...accessFilter,
            _id: { $nin: excludedObjectIds },
          },
        },
        { $sample: { size: needed } },
      ]);

      for (const q of topUp) {
        const key = q._id.toString();
        if (!seenIds.has(key)) {
          seenIds.add(key);
          questions.push(q);
        }
      }
    }

    return res.status(200).json({
      ok: true,
      focusSubjects,
      count: questions.length,
      questions,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getCustomQuestions(req, res, next) {
  try {
    const questions = await Question.find({
      isCustom: true,
      createdBy: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      ok: true,
      count: questions.length,
      questions,
    });
  } catch (error) {
    return next(error);
  }
}

export async function createCustomQuestion(req, res, next) {
  try {
    const {
      prompt,
      options,
      correctIndex,
      subject,
      difficulty,
      explanation,
      scope = "personal",
    } = req.body || {};

    if (typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({
        ok: false,
        error: "Question prompt is required",
      });
    }

    if (!Array.isArray(options) || options.length !== 4) {
      return res.status(400).json({
        ok: false,
        error: "Question must include exactly 4 options",
      });
    }

    const trimmedOptions = options.map((opt) =>
      typeof opt === "string" ? opt.trim() : ""
    );
    if (trimmedOptions.some((opt) => !opt)) {
      return res.status(400).json({
        ok: false,
        error: "All 4 options must be non-empty strings",
      });
    }

    if (new Set(trimmedOptions).size !== 4) {
      return res.status(400).json({
        ok: false,
        error: "All 4 options must be unique",
      });
    }

    if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 3) {
      return res.status(400).json({
        ok: false,
        error: "correctIndex must be an integer between 0 and 3",
      });
    }

    if (!SUBJECTS.includes(subject)) {
      return res.status(400).json({
        ok: false,
        error: `subject must be one of: ${SUBJECTS.join(", ")}`,
      });
    }

    if (!DIFFICULTIES.includes(difficulty)) {
      return res.status(400).json({
        ok: false,
        error: `difficulty must be one of: ${DIFFICULTIES.join(", ")}`,
      });
    }

    if (typeof explanation !== "string" || !explanation.trim()) {
      return res.status(400).json({
        ok: false,
        error: "Explanation is required",
      });
    }

    if (scope !== "personal" && scope !== "global") {
      return res.status(400).json({
        ok: false,
        error: "scope must be either 'personal' or 'global'",
      });
    }

    const question = await Question.create({
      prompt: prompt.trim(),
      options: trimmedOptions,
      correctIndex,
      subject,
      difficulty,
      explanation: explanation.trim(),
      isCustom: true,
      scope,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      ok: true,
      question,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ ok: false, error: error.message });
    }
    return next(error);
  }
}

export async function deleteCustomQuestion(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        ok: false,
        error: "Invalid question id",
      });
    }

    const question = await Question.findById(id);
    if (!question) {
      return res.status(404).json({
        ok: false,
        error: "Question not found",
      });
    }

    if (!question.createdBy || question.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        ok: false,
        error: "Forbidden: you can only delete your own custom questions",
      });
    }

    await question.deleteOne();
    await MistakeItem.deleteMany({ question: question._id });

    return res.status(200).json({
      ok: true,
    });
  } catch (error) {
    return next(error);
  }
}
