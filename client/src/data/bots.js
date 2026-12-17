export const SUBJECTS = [
  'General Knowledge',
  'Science',
  'History',
  'Geography',
  'Math',
  'Literature',
  'Computer Science',
];

export const DIFFICULTIES = ['Mixed', 'Easy', 'Medium', 'Hard'];

export const ROUND_OPTIONS = [5, 10, 15];

export const QUESTION_TIME_SEC = 15;

export const BOTS = {
  rookie: {
    id: 'rookie',
    name: 'Rookie Bot',
    accuracy: 0.6,
    speed: [6500, 11000],
    speedProfile: '6.5s - 11.0s',
    tagline: 'Curious apprentice printing first proofs — deliberate pace, occasional misprints.',
    accent: '#F6B91E',
    badgeBg: '#F6B91E',
    badgeText: '#172154',
  },
  speedster: {
    id: 'speedster',
    name: 'Speedster Bot',
    accuracy: 0.75,
    speed: [2200, 5200],
    speedProfile: '2.2s - 5.2s',
    tagline: 'High-velocity press runner — locks answers before the ink even dries.',
    accent: '#E8337A',
    badgeBg: '#B81D5B',
    badgeText: '#FCF9F2',
  },
  professor: {
    id: 'professor',
    name: 'Professor Bot',
    accuracy: 0.9,
    subjectAccuracy: {
      Science: 0.95,
      History: 0.95,
    },
    speed: [3500, 7500],
    speedProfile: '3.5s - 7.5s',
    tagline: 'Archival scholar — 95% sharp in Science & History, rarely leaves a blot.',
    accent: '#1B43B8',
    badgeBg: '#1B43B8',
    badgeText: '#FCF9F2',
  },
};

export const BOT_LIST = [BOTS.rookie, BOTS.speedster, BOTS.professor];

/**
 * Returns the bot's effective accuracy for a given question subject.
 */
export function getBotAccuracy(bot, subject) {
  const botProfile = typeof bot === 'string' ? BOTS[bot] : bot;
  if (!botProfile) return 0.6;
  if (
    subject &&
    botProfile.subjectAccuracy &&
    typeof botProfile.subjectAccuracy[subject] === 'number'
  ) {
    return botProfile.subjectAccuracy[subject];
  }
  return typeof botProfile.accuracy === 'number' ? botProfile.accuracy : 0.6;
}

/**
 * Simulates a bot's decision and response latency for a single trivia question.
 */
export function pickBotAction(bot, question) {
  const botProfile = typeof bot === 'string' ? BOTS[bot] : bot || BOTS.rookie;
  const [rawMin, rawMax] = Array.isArray(botProfile?.speed)
    ? botProfile.speed
    : [4000, 9000];
  const minMs = Math.max(500, Math.min(rawMin, rawMax));
  const maxMs = Math.min(QUESTION_TIME_SEC * 1000 - 400, Math.max(minMs, rawMax));
  const delayMs = Math.round(minMs + Math.random() * (maxMs - minMs));

  const accuracy = getBotAccuracy(botProfile, question?.subject);
  const isCorrect = Math.random() < accuracy;

  const optionCount =
    Array.isArray(question?.options) && question.options.length > 0
      ? question.options.length
      : 4;
  const correctIndex =
    Number.isInteger(question?.correctIndex) &&
    question.correctIndex >= 0 &&
    question.correctIndex < optionCount
      ? question.correctIndex
      : 0;

  let selectedIndex = correctIndex;
  if (!isCorrect) {
    const wrongIndices = [];
    for (let i = 0; i < optionCount; i += 1) {
      if (i !== correctIndex) wrongIndices.push(i);
    }
    selectedIndex =
      wrongIndices.length > 0
        ? wrongIndices[Math.floor(Math.random() * wrongIndices.length)]
        : 0;
  }

  return {
    delayMs,
    isCorrect,
    selectedIndex,
  };
}

/**
 * Returns the streak multiplier: 1x, 1.25x at 2+, 1.5x at 4+, 2x at 6+.
 */
export function getStreakMultiplier(streak = 0) {
  const safeStreak = Number.isFinite(Number(streak)) ? Number(streak) : 0;
  if (safeStreak >= 6) return 2;
  if (safeStreak >= 4) return 1.5;
  if (safeStreak >= 2) return 1.25;
  return 1;
}

/**
 * Calculates speed-weighted, streak-multiplied points for a single question.
 */
export function calculateQuestionPoints({
  isCorrect,
  timeLeftSec = 0,
  streak = 0,
  doublePointsActive = false,
} = {}) {
  if (!isCorrect) return 0;

  const clampedTime = Math.max(
    0,
    Math.min(QUESTION_TIME_SEC, Number(timeLeftSec) || 0)
  );
  const baseWithSpeed = 100 + Math.round(clampedTime * 10);
  const multiplier = getStreakMultiplier(streak);
  const doubled = doublePointsActive ? 2 : 1;

  return Math.round(baseWithSpeed * multiplier * doubled);
}
