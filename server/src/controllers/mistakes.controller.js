import mongoose from "mongoose";
import MistakeItem from "../models/MistakeItem.js";

/**
 * Pure transition helper for reviewing a MistakeItem.
 * 2 consecutive correct answers mark the item as 'mastered';
 * any wrong answer resets consecutiveCorrect to 0 and increments wrongCount.
 */
export function computeMistakeTransition(item, isCorrect, now = new Date()) {
  const wasMastered = item.status === "mastered";

  if (isCorrect) {
    item.consecutiveCorrect = (Number(item.consecutiveCorrect) || 0) + 1;
    item.lastReviewedAt = now;

    if (item.consecutiveCorrect >= 2) {
      item.status = "mastered";
      if (!wasMastered || !item.masteredAt) {
        item.masteredAt = now;
      }
      return {
        item,
        justMastered: !wasMastered,
      };
    }

    return {
      item,
      justMastered: false,
    };
  }

  item.consecutiveCorrect = 0;
  item.wrongCount = (Number(item.wrongCount) || 0) + 1;
  item.status = "active";
  item.lastMissedAt = now;
  item.lastReviewedAt = now;
  item.masteredAt = null;

  return {
    item,
    justMastered: false,
  };
}

export async function getMistakes(req, res, next) {
  try {
    const statusParam =
      typeof req.query.status === "string"
        ? req.query.status.toLowerCase().trim()
        : "active";

    if (!["active", "mastered", "all"].includes(statusParam)) {
      return res.status(400).json({
        ok: false,
        error: "status must be 'active', 'mastered', or 'all'",
      });
    }

    const filter = { user: req.user._id };
    if (statusParam !== "all") {
      filter.status = statusParam;
    }

    const [activeCount, masteredCount, rawItems] = await Promise.all([
      MistakeItem.countDocuments({ user: req.user._id, status: "active" }),
      MistakeItem.countDocuments({ user: req.user._id, status: "mastered" }),
      MistakeItem.find(filter).populate("question").sort({ lastMissedAt: -1 }),
    ]);

    const subjectParam =
      typeof req.query.subject === "string" ? req.query.subject.trim() : "";
    const filterBySubject =
      subjectParam &&
      !["mixed", "all"].includes(subjectParam.toLowerCase());

    const items = rawItems.filter((item) => {
      if (!item.question) {
        return false;
      }
      if (filterBySubject) {
        return item.question.subject === subjectParam;
      }
      return true;
    });

    return res.status(200).json({
      ok: true,
      counts: {
        active: activeCount,
        mastered: masteredCount,
      },
      count: items.length,
      items,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMistakeQuiz(req, res, next) {
  try {
    const limit = Math.min(30, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));

    const rawItems = await MistakeItem.find({
      user: req.user._id,
      status: "active",
    })
      .sort({ wrongCount: -1, lastReviewedAt: 1 })
      .limit(limit)
      .populate("question");

    const items = rawItems.filter((item) => Boolean(item.question));

    return res.status(200).json({
      ok: true,
      count: items.length,
      items,
    });
  } catch (error) {
    return next(error);
  }
}

export async function attemptMistake(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        ok: false,
        error: "Invalid mistake item id",
      });
    }

    const item = await MistakeItem.findById(id).populate("question");
    if (!item) {
      return res.status(404).json({
        ok: false,
        error: "Mistake item not found",
      });
    }

    if (item.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        ok: false,
        error: "Forbidden: you do not own this mistake item",
      });
    }

    const { isCorrect, selectedIndex } = req.body || {};
    let resolvedIsCorrect;

    if (typeof selectedIndex === "number" || selectedIndex === null) {
      if (
        Number.isInteger(selectedIndex) &&
        selectedIndex >= 0 &&
        selectedIndex <= 3 &&
        item.question
      ) {
        resolvedIsCorrect = selectedIndex === item.question.correctIndex;
      } else {
        resolvedIsCorrect = false;
      }
    } else if (typeof isCorrect === "boolean") {
      resolvedIsCorrect = isCorrect;
    } else {
      return res.status(400).json({
        ok: false,
        error: "Provide boolean isCorrect or numeric selectedIndex",
      });
    }

    const { justMastered } = computeMistakeTransition(item, resolvedIsCorrect);
    await item.save();

    return res.status(200).json({
      ok: true,
      item,
      justMastered,
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteMistake(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        ok: false,
        error: "Invalid mistake item id",
      });
    }

    const item = await MistakeItem.findById(id);
    if (!item) {
      return res.status(404).json({
        ok: false,
        error: "Mistake item not found",
      });
    }

    if (item.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        ok: false,
        error: "Forbidden: you do not own this mistake item",
      });
    }

    await item.deleteOne();

    return res.status(200).json({
      ok: true,
    });
  } catch (error) {
    return next(error);
  }
}
