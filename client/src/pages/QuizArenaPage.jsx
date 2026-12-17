import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Bot,
  CheckCircle2,
  Clock,
  Flame,
  Loader2,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Swords,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  fetchDailyWorkout,
  fetchQuestions,
  saveQuizSession,
} from '../services/api';
import BotAvatar from '../components/BotAvatar';
import {
  BOTS,
  QUESTION_TIME_SEC,
  calculateQuestionPoints,
  getStreakMultiplier,
  pickBotAction,
} from '../data/bots';

const QUESTION_TIME_MS = QUESTION_TIME_SEC * 1000;
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function QuizArenaPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const matchConfig = useMemo(() => {
    const raw = location.state;
    if (!raw || !raw.mode) return null;
    return {
      mode: raw.mode,
      botId: raw.botId || 'rookie',
      subject: raw.subject || 'Mixed',
      difficulty: raw.difficulty || 'Mixed',
      roundCount: Number(raw.roundCount) || 10,
    };
  }, [location.state]);

  const isBotBattle = matchConfig?.mode === 'bot_battle';
  const activeBot = isBotBattle ? BOTS[matchConfig.botId] || BOTS.rookie : null;

  const [status, setStatus] = useState(matchConfig ? 'loading' : 'missing');
  const [errorMessage, setErrorMessage] = useState('');
  const [questions, setQuestions] = useState([]);
  const [focusSubjects, setFocusSubjects] = useState([]);
  const [matchNonce, setMatchNonce] = useState(0);

  // Match progress state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playerScore, setPlayerScore] = useState(0);
  const [botScore, setBotScore] = useState(0);
  const [playerStreak, setPlayerStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [botStreak, setBotStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answers, setAnswers] = useState([]);

  // Lifelines
  const [lifelinesUsed, setLifelinesUsed] = useState({
    fiftyFifty: false,
    doublePoints: false,
  });
  const [eliminatedIndices, setEliminatedIndices] = useState([]);
  const [doublePointsActive, setDoublePointsActive] = useState(false);

  // Active question state
  const [timeLeftMs, setTimeLeftMs] = useState(QUESTION_TIME_MS);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [lastPointsEarned, setLastPointsEarned] = useState(0);

  // Bot simulation state for current round
  const [botRoundState, setBotRoundState] = useState({
    status: 'thinking',
    action: null,
    pointsEarned: 0,
  });

  // Session save state
  const [saveStatus, setSaveStatus] = useState('idle');
  const [saveError, setSaveError] = useState('');
  const [savedSession, setSavedSession] = useState(null);
  const [mistakesAdded, setMistakesAdded] = useState(0);

  // Refs for accurate timing and race-free settlement
  const questionStartRef = useRef(0);
  const roundSettledRef = useRef(false);
  const botPlannedRef = useRef(null);
  const botTimeoutRef = useRef(null);
  const timerIntervalRef = useRef(null);
  const sessionPayloadRef = useRef(null);

  const currentQuestion = questions[currentIndex] || null;

  const clearRoundTimers = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (botTimeoutRef.current) {
      clearTimeout(botTimeoutRef.current);
      botTimeoutRef.current = null;
    }
  }, []);

  const resetMatchState = useCallback(() => {
    clearRoundTimers();
    roundSettledRef.current = false;
    botPlannedRef.current = null;
    sessionPayloadRef.current = null;
    setCurrentIndex(0);
    setPlayerScore(0);
    setBotScore(0);
    setPlayerStreak(0);
    setBestStreak(0);
    setBotStreak(0);
    setCorrectCount(0);
    setAnswers([]);
    setLifelinesUsed({ fiftyFifty: false, doublePoints: false });
    setEliminatedIndices([]);
    setDoublePointsActive(false);
    setTimeLeftMs(QUESTION_TIME_MS);
    setSelectedIndex(null);
    setIsRevealed(false);
    setTimedOut(false);
    setLastPointsEarned(0);
    setBotRoundState({ status: 'thinking', action: null, pointsEarned: 0 });
    setSaveStatus('idle');
    setSaveError('');
    setSavedSession(null);
    setMistakesAdded(0);
  }, [clearRoundTimers]);

  const loadQuestions = useCallback(async () => {
    if (!matchConfig) {
      setStatus('missing');
      return;
    }

    resetMatchState();
    setStatus('loading');
    setErrorMessage('');

    try {
      const response =
        matchConfig.mode === 'daily_workout'
          ? await fetchDailyWorkout()
          : await fetchQuestions({
              subject: matchConfig.subject,
              difficulty: matchConfig.difficulty,
              limit: matchConfig.roundCount,
            });

      const fetchedQuestions = Array.isArray(response.data?.questions)
        ? response.data.questions
        : [];

      if (fetchedQuestions.length === 0) {
        setQuestions([]);
        setStatus('empty');
        return;
      }

      setQuestions(fetchedQuestions);
      setFocusSubjects(
        Array.isArray(response.data?.focusSubjects)
          ? response.data.focusSubjects
          : []
      );
      setStatus('playing');
      setMatchNonce((n) => n + 1);
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        'Unable to load trivia questions.';
      setErrorMessage(msg);
      setStatus('error');
    }
  }, [matchConfig, resetMatchState]);

  useEffect(() => {
    loadQuestions();
    return () => clearRoundTimers();
  }, [loadQuestions, clearRoundTimers]);

  const settleRound = useCallback(
    (choiceIndex) => {
      if (roundSettledRef.current || !currentQuestion) return;
      roundSettledRef.current = true;
      clearRoundTimers();

      const elapsedMs = Math.min(
        QUESTION_TIME_MS,
        Math.max(0, Math.round(performance.now() - questionStartRef.current))
      );
      const isTimeout = choiceIndex === -1;
      const timeLeftSec = isTimeout
        ? 0
        : Math.max(0, (QUESTION_TIME_MS - elapsedMs) / 1000);

      const isCorrect =
        !isTimeout && choiceIndex === currentQuestion.correctIndex;
      const nextStreak = isCorrect ? playerStreak + 1 : 0;
      const pointsEarned = calculateQuestionPoints({
        isCorrect,
        timeLeftSec,
        streak: nextStreak,
        doublePointsActive,
      });

      setSelectedIndex(choiceIndex);
      setTimedOut(isTimeout);
      setIsRevealed(true);
      setLastPointsEarned(pointsEarned);
      setPlayerStreak(nextStreak);
      setBestStreak((prev) => Math.max(prev, nextStreak));

      if (isCorrect) {
        setCorrectCount((prev) => prev + 1);
        setPlayerScore((prev) => prev + pointsEarned);
      }

      setAnswers((prev) => [
        ...prev,
        {
          question: currentQuestion._id,
          selectedIndex: choiceIndex,
          isCorrect,
          timeTakenMs: isTimeout ? QUESTION_TIME_MS : elapsedMs,
          pointsEarned,
        },
      ]);

      if (isBotBattle && activeBot) {
        const botAction =
          botPlannedRef.current || pickBotAction(activeBot, currentQuestion);
        const botTimeLeftSec = Math.max(
          0,
          (QUESTION_TIME_MS - botAction.delayMs) / 1000
        );
        const nextBotStreak = botAction.isCorrect ? botStreak + 1 : 0;
        const botPoints = calculateQuestionPoints({
          isCorrect: botAction.isCorrect,
          timeLeftSec: botTimeLeftSec,
          streak: nextBotStreak,
          doublePointsActive: false,
        });

        setBotStreak(nextBotStreak);
        if (botPoints > 0) {
          setBotScore((prev) => prev + botPoints);
        }
        setBotRoundState({
          status: 'revealed',
          action: botAction,
          pointsEarned: botPoints,
        });
      }
    },
    [
      activeBot,
      botStreak,
      clearRoundTimers,
      currentQuestion,
      doublePointsActive,
      isBotBattle,
      playerStreak,
    ]
  );

  // Start countdown timer & bot simulation when entering an unrevealed question
  useEffect(() => {
    if (status !== 'playing' || !currentQuestion || isRevealed) {
      return undefined;
    }

    roundSettledRef.current = false;
    questionStartRef.current = performance.now();
    setTimeLeftMs(QUESTION_TIME_MS);

    if (isBotBattle && activeBot) {
      const planned = pickBotAction(activeBot, currentQuestion);
      botPlannedRef.current = planned;
      setBotRoundState({
        status: 'thinking',
        action: planned,
        pointsEarned: 0,
      });

      botTimeoutRef.current = setTimeout(() => {
        if (!roundSettledRef.current) {
          setBotRoundState({
            status: 'locked',
            action: planned,
            pointsEarned: 0,
          });
        }
      }, planned.delayMs);
    }

    timerIntervalRef.current = setInterval(() => {
      const elapsed = performance.now() - questionStartRef.current;
      const remaining = Math.max(0, QUESTION_TIME_MS - elapsed);
      setTimeLeftMs(remaining);

      if (remaining <= 0) {
        settleRound(-1);
      }
    }, 100);

    return () => {
      clearRoundTimers();
    };
  }, [
    status,
    currentIndex,
    matchNonce,
    currentQuestion,
    isRevealed,
    isBotBattle,
    activeBot,
    clearRoundTimers,
    settleRound,
  ]);

  const persistSession = useCallback(
    async (payload) => {
      setSaveStatus('saving');
      setSaveError('');

      try {
        const res = await saveQuizSession(payload);
        if (res.data?.user) {
          updateUser(res.data.user);
        }
        setSavedSession(res.data?.session || null);
        setMistakesAdded(Number(res.data?.mistakesAdded) || 0);
        setSaveStatus('saved');
      } catch (err) {
        const msg =
          err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          'Could not save your quiz session.';
        setSaveError(msg);
        setSaveStatus('error');
      }
    },
    [updateUser]
  );

  const handleNextQuestion = useCallback(() => {
    if (!isRevealed) return;

    const nextIndex = currentIndex + 1;
    if (nextIndex < questions.length) {
      setCurrentIndex(nextIndex);
      setEliminatedIndices([]);
      setDoublePointsActive(false);
      setSelectedIndex(null);
      setTimedOut(false);
      setIsRevealed(false);
      setLastPointsEarned(0);
      setTimeLeftMs(QUESTION_TIME_MS);
      return;
    }

    const payload = {
      mode: matchConfig.mode,
      subject: matchConfig.subject,
      difficulty: matchConfig.difficulty,
      roundCount: questions.length,
      botProfile:
        isBotBattle && activeBot
          ? {
              id: activeBot.id,
              name: activeBot.name,
              accuracy: activeBot.accuracy,
              speedProfile: activeBot.speedProfile,
            }
          : null,
      playerScore,
      botScore: isBotBattle ? botScore : 0,
      lifelinesUsed,
      answers,
    };

    sessionPayloadRef.current = payload;
    setStatus('summary');
    persistSession(payload);
  }, [
    activeBot,
    answers,
    botScore,
    currentIndex,
    isBotBattle,
    isRevealed,
    lifelinesUsed,
    matchConfig,
    persistSession,
    playerScore,
    questions.length,
  ]);

  // Keyboard shortcuts: 1-4 to select, Enter to advance when revealed (no shortcut animations)
  useEffect(() => {
    if (status !== 'playing' || !currentQuestion) return undefined;

    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (!isRevealed && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (
          idx >= 0 &&
          idx < currentQuestion.options.length &&
          !eliminatedIndices.includes(idx)
        ) {
          e.preventDefault();
          settleRound(idx);
        }
        return;
      }

      if (isRevealed && e.key === 'Enter') {
        if (tag === 'A') return;
        e.preventDefault();
        handleNextQuestion();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    status,
    currentQuestion,
    isRevealed,
    eliminatedIndices,
    settleRound,
    handleNextQuestion,
  ]);

  const handleUseFiftyFifty = () => {
    if (
      status !== 'playing' ||
      isRevealed ||
      lifelinesUsed.fiftyFifty ||
      !currentQuestion
    ) {
      return;
    }

    const wrongIndices = currentQuestion.options
      .map((_, idx) => idx)
      .filter((idx) => idx !== currentQuestion.correctIndex);

    for (let i = wrongIndices.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [wrongIndices[i], wrongIndices[j]] = [wrongIndices[j], wrongIndices[i]];
    }

    setEliminatedIndices(wrongIndices.slice(0, 2));
    setLifelinesUsed((prev) => ({ ...prev, fiftyFifty: true }));
  };

  const handleUseDoublePoints = () => {
    if (
      status !== 'playing' ||
      isRevealed ||
      lifelinesUsed.doublePoints ||
      !currentQuestion
    ) {
      return;
    }

    setDoublePointsActive(true);
    setLifelinesUsed((prev) => ({ ...prev, doublePoints: true }));
  };

  const handleRetrySave = () => {
    if (!sessionPayloadRef.current || saveStatus === 'saving') return;
    persistSession(sessionPayloadRef.current);
  };

  const handleLaunchQuickWorkout = () => {
    navigate('/play', {
      replace: true,
      state: { mode: 'daily_workout', roundCount: 10, subject: 'Mixed' },
    });
  };

  // 1. Missing match state screen
  if (status === 'missing') {
    return (
      <section
        aria-labelledby="missing-match-heading"
        className="ink-card riso-enter mx-auto max-w-xl p-5 sm:p-7"
      >
        <div className="flex items-center gap-2.5 text-[#B81D5B]">
          <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="font-mono text-xs font-bold uppercase">
            Match Setup Required
          </span>
        </div>
        <h1
          id="missing-match-heading"
          className="mt-2 text-3xl font-extrabold uppercase text-[#172154]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          No Active Match Loaded
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#172154]/85">
          Select an opponent, subject, and round count in the Arena Lobby, or
          jump straight into a 10-question Daily Brain Workout.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/"
            className="riso-btn bg-[#1B43B8] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#FCF9F2] no-underline"
          >
            <Swords className="h-4 w-4" aria-hidden="true" />
            Go to Arena Setup
          </Link>
          <button
            type="button"
            onClick={handleLaunchQuickWorkout}
            className="riso-btn bg-[#F6B91E] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#172154]"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Quick 10Q Daily Workout
          </button>
        </div>
      </section>
    );
  }

  // 2. Loading screen
  if (status === 'loading') {
    return (
      <section
        role="status"
        aria-live="polite"
        className="ink-card mx-auto max-w-xl p-6 sm:p-8"
      >
        <div className="flex items-center gap-3">
          <Loader2
            className="h-6 w-6 shrink-0 animate-spin riso-spin text-[#1B43B8]"
            aria-hidden="true"
          />
          <div>
            <p className="font-mono text-xs font-bold uppercase text-[#1B43B8]">
              Preparing Inkwell Press Plates
            </p>
            <h1 className="text-xl font-extrabold text-[#172154]">
              {isBotBattle
                ? `Loading ${matchConfig.roundCount}Q match vs ${activeBot?.name}...`
                : 'Building your 10Q Daily Brain Workout...'}
            </h1>
          </div>
        </div>
      </section>
    );
  }

  // 3. Error / Empty bank screens
  if (status === 'error' || status === 'empty') {
    const isEmpty = status === 'empty';
    return (
      <section
        role="alert"
        className="ink-card riso-enter mx-auto max-w-xl p-5 sm:p-7"
      >
        <div className="flex items-center gap-2 text-[#B81D5B]">
          <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="font-mono text-xs font-bold uppercase">
            {isEmpty ? 'Empty Question Bank' : 'Question Fetch Failed'}
          </span>
        </div>
        <h1
          className="mt-2 text-3xl font-extrabold uppercase text-[#172154]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {isEmpty ? 'No Matching Questions Found' : 'Could Not Start Match'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#172154]/85">
          {isEmpty
            ? `No questions matched "${matchConfig.subject}" at "${matchConfig.difficulty}" difficulty. Try retrying or choosing Mixed filters.`
            : errorMessage}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={loadQuestions}
            className="riso-btn bg-[#F6B91E] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#172154]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry
          </button>
          <Link
            to="/"
            className="riso-btn bg-[#FCF9F2] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#172154] no-underline"
          >
            Back to Arena Setup
          </Link>
        </div>
      </section>
    );
  }

  // 4. End-of-Match Summary
  if (status === 'summary') {
    const totalCount = questions.length;
    const accuracyPct =
      totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

    let outcome = 'completed';
    if (isBotBattle) {
      if (playerScore > botScore) outcome = 'win';
      else if (playerScore < botScore) outcome = 'loss';
      else outcome = 'tie';
    }

    const bannerConfig = {
      win: {
        bg: '#1B43B8',
        text: '#FCF9F2',
        label: 'VICTORY',
        headline: `You defeated ${activeBot?.name}!`,
        Icon: Trophy,
      },
      loss: {
        bg: '#B81D5B',
        text: '#FCF9F2',
        label: 'DEFEAT',
        headline: `${activeBot?.name} edged you out`,
        Icon: Bot,
      },
      tie: {
        bg: '#F6B91E',
        text: '#172154',
        label: 'DEAD HEAT',
        headline: `Tied match with ${activeBot?.name}`,
        Icon: Swords,
      },
      completed: {
        bg: '#1B43B8',
        text: '#FCF9F2',
        label: 'WORKOUT COMPLETE',
        headline: 'Daily Brain Workout Logged',
        Icon: Award,
      },
    }[outcome];

    const BannerIcon = bannerConfig.Icon;
    const fallbackXp =
      correctCount * 20 +
      Math.round(playerScore / 25) +
      (outcome === 'win' ? 50 : 0);
    const displayedXp =
      typeof savedSession?.xpEarned === 'number'
        ? savedSession.xpEarned
        : fallbackXp;

    return (
      <div className="space-y-5">
        <section
          aria-labelledby="summary-heading"
          className="ink-card riso-enter overflow-hidden"
        >
          {/* Win / Loss / Tie Banner */}
          <div
            className="border-b-2 border-[#172154] p-5 sm:p-6"
            style={{
              backgroundColor: bannerConfig.bg,
              color: bannerConfig.text,
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-[#172154] bg-[#FCF9F2] text-[#172154]">
                  <BannerIcon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono text-xs font-bold tracking-widest uppercase">
                    {bannerConfig.label}
                  </p>
                  <h1
                    id="summary-heading"
                    className="text-3xl leading-none font-extrabold uppercase sm:text-4xl"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {bannerConfig.headline}
                  </h1>
                </div>
              </div>

              <span className="border-2 border-[#172154] bg-[#F6B91E] px-3 py-1.5 font-mono text-sm font-bold text-[#172154] tabular-nums">
                +{displayedXp} XP
              </span>
            </div>
          </div>

          <div className="p-4 sm:p-6 space-y-5">
            {/* Save Status / Error with Retry */}
            {saveStatus === 'saving' && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-2.5 border-2 border-[#172154] bg-[#F6B91E] px-3.5 py-2.5 font-mono text-xs font-bold text-[#172154]"
              >
                <Loader2
                  className="h-4 w-4 shrink-0 animate-spin riso-spin"
                  aria-hidden="true"
                />
                <span>Saving match results &amp; updating your XP...</span>
              </div>
            )}

            {saveStatus === 'error' && (
              <div
                role="alert"
                className="flex flex-col gap-3 border-2 border-[#172154] bg-[#EFE8D8] p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-2.5 text-[#172154]">
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#B81D5B]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-mono text-xs font-bold uppercase text-[#B81D5B]">
                      Session Not Saved
                    </p>
                    <p className="text-xs text-[#172154]/85">{saveError}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRetrySave}
                  className="riso-btn shrink-0 bg-[#F6B91E] px-3.5 py-2 font-mono text-xs font-bold uppercase text-[#172154]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retry Save
                </button>
              </div>
            )}

            {saveStatus === 'saved' && (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-wrap items-center justify-between gap-2 border-2 border-[#172154] bg-[#F7F2E7] px-3.5 py-2.5 font-mono text-xs text-[#172154]"
              >
                <span className="inline-flex items-center gap-2 font-bold">
                  <CheckCircle2
                    className="h-4 w-4 text-[#1B43B8]"
                    aria-hidden="true"
                  />
                  Session saved to your BrainBlitz profile
                </span>
                {mistakesAdded > 0 && (
                  <span className="border border-[#172154] bg-[#B81D5B] px-2 py-0.5 font-bold text-[#FCF9F2] tabular-nums">
                    {mistakesAdded} added to Mistake Vault
                  </span>
                )}
              </div>
            )}

            {/* Player vs Bot Scoreboard (Bot Battle) */}
            {isBotBattle && activeBot && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="border-2 border-[#172154] bg-[#F7F2E7] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold uppercase text-[#1B43B8]">
                      Player
                    </span>
                    <span className="font-mono text-xs font-bold text-[#172154]">
                      {user?.username || 'You'}
                    </span>
                  </div>
                  <p className="mt-2 font-mono text-3xl font-extrabold text-[#172154] tabular-nums">
                    {playerScore} pts
                  </p>
                </div>

                <div className="border-2 border-[#172154] bg-[#F7F2E7] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <BotAvatar botId={activeBot.id} size={32} />
                      <span className="font-mono text-xs font-bold uppercase text-[#172154]">
                        {activeBot.name}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] font-bold uppercase text-[#172154]/75">
                      {Math.round(activeBot.accuracy * 100)}% ACC
                    </span>
                  </div>
                  <p className="mt-2 font-mono text-3xl font-extrabold text-[#172154] tabular-nums">
                    {botScore} pts
                  </p>
                </div>
              </div>
            )}

            {/* Key Metrics */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="border-2 border-[#172154] bg-[#FCF9F2] p-3">
                <p className="font-mono text-[11px] font-bold uppercase text-[#172154]/75">
                  Final Score
                </p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-[#172154] tabular-nums">
                  {playerScore}
                </p>
              </div>
              <div className="border-2 border-[#172154] bg-[#FCF9F2] p-3">
                <p className="font-mono text-[11px] font-bold uppercase text-[#172154]/75">
                  Accuracy
                </p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-[#1B43B8] tabular-nums">
                  {accuracyPct}%
                </p>
              </div>
              <div className="border-2 border-[#172154] bg-[#FCF9F2] p-3">
                <p className="font-mono text-[11px] font-bold uppercase text-[#172154]/75">
                  Correct
                </p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-[#172154] tabular-nums">
                  {correctCount}/{totalCount}
                </p>
              </div>
              <div className="border-2 border-[#172154] bg-[#FCF9F2] p-3">
                <p className="font-mono text-[11px] font-bold uppercase text-[#172154]/75">
                  Best Streak
                </p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-[#172154] tabular-nums">
                  {bestStreak}
                </p>
              </div>
            </div>

            {/* Navigation Actions */}
            <div className="flex flex-wrap gap-3 border-t-2 border-[#172154] pt-4">
              <button
                type="button"
                onClick={loadQuestions}
                className="riso-btn bg-[#F6B91E] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#172154]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Rematch
              </button>
              <Link
                to="/"
                className="riso-btn bg-[#1B43B8] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#FCF9F2] no-underline"
              >
                <Swords className="h-4 w-4" aria-hidden="true" />
                Arena Setup
              </Link>
              <Link
                to="/dashboard"
                className="riso-btn bg-[#FCF9F2] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#172154] no-underline"
              >
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
                Dashboard
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // 5. Active Quiz Gameplay
  const timeLeftSecDisplay = Math.ceil(timeLeftMs / 1000);
  const timerPct = Math.max(0, Math.min(100, (timeLeftMs / QUESTION_TIME_MS) * 100));
  const isUrgent = timeLeftSecDisplay <= 4 && !isRevealed;
  const currentMultiplier = getStreakMultiplier(playerStreak);
  const isLastQuestion = currentIndex + 1 >= questions.length;

  return (
    <div className="space-y-4">
      {/* Top Scoreboard & Mode Bar */}
      <section
        aria-label="Live scoreboard"
        className="ink-card p-3.5 sm:p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase">
            <span className="border-2 border-[#172154] bg-[#172154] px-2 py-0.5 text-[#FCF9F2] tabular-nums">
              Q {currentIndex + 1}/{questions.length}
            </span>
            <span className="border-2 border-[#172154] bg-[#F7F2E7] px-2 py-0.5 text-[#172154]">
              {isBotBattle ? 'Bot Battle' : 'Daily Workout'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold">
            <span className="inline-flex items-center gap-1 border-2 border-[#172154] bg-[#F6B91E] px-2.5 py-0.5 text-[#172154] tabular-nums">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Streak {playerStreak} · {currentMultiplier}x
              </span>
            </span>
            <span className="border-2 border-[#172154] bg-[#1B43B8] px-2.5 py-0.5 text-[#FCF9F2] tabular-nums">
              YOU: {playerScore}
            </span>
          </div>
        </div>

        {/* Live Head-to-Head Bot Status (Bot Battle mode) */}
        {isBotBattle && activeBot && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#172154]/20 pt-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <BotAvatar botId={activeBot.id} size={36} />
              <div className="min-w-0">
                <p className="font-mono text-xs font-bold text-[#172154] truncate">
                  {activeBot.name}
                </p>
                <div
                  role="status"
                  aria-live="polite"
                  className="font-mono text-[11px] font-bold"
                >
                  {botRoundState.status === 'thinking' && (
                    <span className="inline-flex items-center gap-1 text-[#1B43B8]">
                      <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {activeBot.name} is thinking...
                    </span>
                  )}
                  {botRoundState.status === 'locked' && (
                    <span className="inline-flex items-center gap-1 border border-[#172154] bg-[#F6B91E] px-1.5 py-0.5 text-[#172154]">
                      <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {activeBot.name} locked in!
                    </span>
                  )}
                  {botRoundState.status === 'revealed' && (
                    <span
                      className={`inline-flex items-center gap-1 border border-[#172154] px-1.5 py-0.5 ${
                        botRoundState.action?.isCorrect
                          ? 'bg-[#1B43B8] text-[#FCF9F2]'
                          : 'bg-[#B81D5B] text-[#FCF9F2]'
                      }`}
                    >
                      {botRoundState.action?.isCorrect ? (
                        <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                      )}
                      {botRoundState.action?.isCorrect
                        ? `Correct (+${botRoundState.pointsEarned} pts)`
                        : 'Missed (+0 pts)'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="font-mono text-xs font-bold text-[#172154] tabular-nums">
              BOT: {botScore} pts
            </div>
          </div>
        )}

        {/* Daily Workout focus badge */}
        {!isBotBattle && focusSubjects.length > 0 && (
          <div className="mt-2.5 border-t border-[#172154]/20 pt-2 font-mono text-[11px] font-medium text-[#172154]/80">
            Adaptive focus: {focusSubjects.slice(0, 3).join(' · ')}
          </div>
        )}
      </section>

      {/* Main Question Card */}
      {currentQuestion && (
        <section
          aria-labelledby="question-prompt-heading"
          className="ink-card p-4 sm:p-6 space-y-5"
        >
          {/* Timer + Subject/Difficulty */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold uppercase">
                <span className="border border-[#172154] bg-[#EFE8D8] px-2 py-0.5 text-[#172154]">
                  {currentQuestion.subject}
                </span>
                <span className="border border-[#172154] bg-[#FCF9F2] px-2 py-0.5 text-[#172154]">
                  {currentQuestion.difficulty}
                </span>
              </div>

              <div
                aria-label={`${timeLeftSecDisplay} seconds remaining`}
                className={`inline-flex items-center gap-1.5 border-2 border-[#172154] px-2.5 py-1 font-mono text-sm font-bold tabular-nums ${
                  isUrgent
                    ? 'bg-[#B81D5B] text-[#FCF9F2]'
                    : 'bg-[#F7F2E7] text-[#172154]'
                }`}
              >
                <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{timeLeftSecDisplay}s</span>
                {isUrgent && <span className="text-[11px] uppercase">Hurry</span>}
              </div>
            </div>

            {/* Progress Bar */}
            <div
              role="progressbar"
              aria-label="Question countdown timer"
              aria-valuemin={0}
              aria-valuemax={QUESTION_TIME_SEC}
              aria-valuenow={timeLeftSecDisplay}
              className="h-3 w-full overflow-hidden border-2 border-[#172154] bg-[#EFE8D8]"
            >
              <div
                className="h-full"
                style={{
                  width: `${timerPct}%`,
                  backgroundColor: isUrgent ? '#B81D5B' : '#1B43B8',
                }}
              />
            </div>
          </div>

          {/* Lifelines */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-y-2 border-dashed border-[#172154]/30 py-2.5">
            <span className="font-mono text-[11px] font-bold uppercase text-[#172154]/80">
              Lifelines (1 each per match)
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleUseFiftyFifty}
                disabled={lifelinesUsed.fiftyFifty || isRevealed}
                aria-label={
                  lifelinesUsed.fiftyFifty
                    ? '50/50 lifeline already used'
                    : 'Use 50/50 lifeline to eliminate two wrong options'
                }
                className="riso-btn bg-[#F7F2E7] px-3 py-1.5 font-mono text-xs font-bold uppercase text-[#172154]"
              >
                <span>50/50</span>
                <span className="text-[10px]">
                  {lifelinesUsed.fiftyFifty ? '(Used)' : '(Ready)'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleUseDoublePoints}
                disabled={lifelinesUsed.doublePoints || isRevealed}
                aria-label={
                  doublePointsActive
                    ? 'Double Points active for this question'
                    : lifelinesUsed.doublePoints
                      ? 'Double Points lifeline already used'
                      : 'Use Double Points lifeline for this question'
                }
                className={`riso-btn px-3 py-1.5 font-mono text-xs font-bold uppercase ${
                  doublePointsActive
                    ? 'bg-[#F6B91E] text-[#172154]'
                    : 'bg-[#F7F2E7] text-[#172154]'
                }`}
              >
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>2x Points</span>
                <span className="text-[10px]">
                  {doublePointsActive
                    ? '(Active)'
                    : lifelinesUsed.doublePoints
                      ? '(Used)'
                      : '(Ready)'}
                </span>
              </button>
            </div>
          </div>

          {/* Prompt */}
          <h1
            id="question-prompt-heading"
            className="text-lg font-extrabold leading-snug text-[#172154] sm:text-xl break-words"
          >
            {currentQuestion.prompt}
          </h1>

          {/* Options (static state change on keyboard 1-4 / click — no shortcut animation) */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {currentQuestion.options.map((optionText, idx) => {
              const isEliminated = eliminatedIndices.includes(idx);
              const isCorrectOption = idx === currentQuestion.correctIndex;
              const isUserChoice = selectedIndex === idx;

              let containerClass = 'bg-[#FCF9F2] text-[#172154]';
              let badgeClass = 'bg-[#EFE8D8] text-[#172154]';
              let statusLabel = null;

              if (isRevealed) {
                if (isCorrectOption) {
                  containerClass = 'bg-[#1B43B8] text-[#FCF9F2]';
                  badgeClass = 'bg-[#F6B91E] text-[#172154]';
                  statusLabel = 'Correct';
                } else if (isUserChoice) {
                  containerClass = 'bg-[#B81D5B] text-[#FCF9F2]';
                  badgeClass = 'bg-[#FCF9F2] text-[#172154]';
                  statusLabel = 'Your Pick';
                } else {
                  containerClass = 'bg-[#EFE8D8] text-[#172154]/75';
                  badgeClass = 'bg-[#F7F2E7] text-[#172154]/75';
                }
              } else if (isEliminated) {
                containerClass = 'bg-[#EFE8D8] text-[#172154]/55 line-through';
                badgeClass = 'bg-[#F7F2E7] text-[#172154]/55';
                statusLabel = 'Eliminated';
              }

              return (
                <button
                  key={`${currentQuestion._id}-opt-${idx}`}
                  type="button"
                  disabled={isEliminated || isRevealed}
                  onClick={() => settleRound(idx)}
                  aria-label={`Option ${idx + 1}: ${optionText}${
                    isEliminated ? ' (eliminated by 50/50)' : ''
                  }`}
                  className={`flex w-full items-start justify-between gap-3 border-2 border-[#172154] p-3.5 text-left shadow-[3px_3px_0_#172154] transition-[background-color,border-color] duration-150 ${containerClass} ${
                    !isEliminated && !isRevealed
                      ? 'cursor-pointer hover:bg-[#F6B91E]/30 active:translate-y-[1px]'
                      : 'cursor-default'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border-2 border-[#172154] font-mono text-xs font-bold ${badgeClass}`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-sm font-semibold leading-snug break-words">
                      <span className="sr-only">{OPTION_LETTERS[idx]}. </span>
                      {optionText}
                    </span>
                  </div>

                  {isRevealed && isCorrectOption && (
                    <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-bold uppercase">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only sm:not-sr-only">{statusLabel}</span>
                    </span>
                  )}
                  {isRevealed && !isCorrectOption && isUserChoice && (
                    <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-bold uppercase">
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only sm:not-sr-only">{statusLabel}</span>
                    </span>
                  )}
                  {!isRevealed && isEliminated && (
                    <span className="shrink-0 font-mono text-[10px] font-bold uppercase">
                      50/50
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant "Learn More" Explanation & Next Button */}
          {isRevealed ? (
            <div
              role="region"
              aria-label="Answer explanation"
              className="border-2 border-[#172154] bg-[#F7F2E7] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                {timedOut ? (
                  <span className="inline-flex items-center gap-1.5 border-2 border-[#172154] bg-[#F6B91E] px-2.5 py-1 font-mono text-xs font-bold uppercase text-[#172154]">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    Time&apos;s Up! (+0 pts)
                  </span>
                ) : selectedIndex === currentQuestion.correctIndex ? (
                  <span className="inline-flex items-center gap-1.5 border-2 border-[#172154] bg-[#1B43B8] px-2.5 py-1 font-mono text-xs font-bold uppercase text-[#FCF9F2]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Correct! (+{lastPointsEarned} pts)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 border-2 border-[#172154] bg-[#B81D5B] px-2.5 py-1 font-mono text-xs font-bold uppercase text-[#FCF9F2]">
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    Incorrect (+0 pts)
                  </span>
                )}

                <span className="font-mono text-[11px] font-bold uppercase text-[#172154]/75">
                  Press Enter to continue
                </span>
              </div>

              <div className="border-t border-[#172154]/20 pt-2.5">
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[#1B43B8]">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Learn More
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#172154]">
                  {currentQuestion.explanation}
                </p>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="riso-btn w-full sm:w-auto bg-[#F6B91E] px-5 py-2.5 font-mono text-xs font-bold uppercase text-[#172154]"
                >
                  <span>{isLastQuestion ? 'Finish Match' : 'Next Question'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <p className="font-mono text-[11px] font-medium text-[#172154]/75">
              Tip: Press keys 1–4 to lock in your answer quickly.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
