import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  Filter,
  Loader2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Swords,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  attemptMistake,
  deleteMistake,
  fetchMistakeQuiz,
  fetchMistakes,
  saveQuizSession,
} from '../services/api';
import { SUBJECTS } from '../data/bots';

const STATUS_TABS = [
  { id: 'active', label: 'Active' },
  { id: 'mastered', label: 'Mastered' },
  { id: 'all', label: 'All' },
];

function MasteryMeter({ consecutiveCorrect = 0, status = 'active' }) {
  const isMastered = status === 'mastered' || consecutiveCorrect >= 2;
  const stepsDone = isMastered ? 2 : Math.min(2, Math.max(0, consecutiveCorrect));

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] font-bold uppercase">
        <span className="inline-flex items-center gap-1.5 text-[#172154]">
          {isMastered ? (
            <CheckCircle2 className="h-3.5 w-3.5 text-[#1B43B8]" aria-hidden="true" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 text-[#B81D5B]" aria-hidden="true" />
          )}
          <span>
            {isMastered
              ? '2/2 MASTERED'
              : stepsDone === 1
                ? '1/2 · 1 more hit to master'
                : '0/2 · Needs 2 consecutive hits'}
          </span>
        </span>
      </div>

      <div
        className="grid grid-cols-2 gap-1.5"
        role="img"
        aria-label={`Mastery progress ${stepsDone} out of 2`}
      >
        <div
          className={`h-2.5 border border-[#172154] ${
            stepsDone >= 1
              ? isMastered
                ? 'bg-[#1B43B8]'
                : 'bg-[#F6B91E]'
              : 'bg-[#EFE8D8]'
          }`}
        />
        <div
          className={`h-2.5 border border-[#172154] ${
            stepsDone >= 2 ? 'bg-[#1B43B8]' : 'bg-[#EFE8D8]'
          }`}
        />
      </div>
    </div>
  );
}

export default function MistakeVaultPage() {
  const { updateUser } = useAuth();

  // View state: 'vault' | 'quiz' | 'summary'
  const [view, setView] = useState('vault');

  // Vault queue state
  const [statusFilter, setStatusFilter] = useState('active');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [vaultStatus, setVaultStatus] = useState('loading');
  const [vaultError, setVaultError] = useState('');
  const [counts, setCounts] = useState({ active: 0, mastered: 0 });
  const [items, setItems] = useState([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  // Quiz review state
  const [quizLoadStatus, setQuizLoadStatus] = useState('idle');
  const [quizLoadError, setQuizLoadError] = useState('');
  const [quizQueue, setQuizQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [attemptStatus, setAttemptStatus] = useState('idle'); // 'idle' | 'submitting' | 'error'
  const [attemptError, setAttemptError] = useState('');
  const [pendingChoiceIndex, setPendingChoiceIndex] = useState(null);
  const [lastAttemptResult, setLastAttemptResult] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [newlyMasteredCount, setNewlyMasteredCount] = useState(0);
  const [answers, setAnswers] = useState([]);

  // Session save state
  const [saveStatus, setSaveStatus] = useState('idle');
  const [saveError, setSaveError] = useState('');
  const [savedSession, setSavedSession] = useState(null);

  const questionStartRef = useRef(0);
  const sessionPayloadRef = useRef(null);

  const loadVault = useCallback(async () => {
    setVaultStatus('loading');
    setVaultError('');
    setDeleteError('');

    try {
      const params = { status: statusFilter };
      if (subjectFilter !== 'All') {
        params.subject = subjectFilter;
      }
      const res = await fetchMistakes(params);
      setCounts(res.data?.counts || { active: 0, mastered: 0 });
      setItems(Array.isArray(res.data?.items) ? res.data.items : []);
      setVaultStatus('ready');
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        'Unable to load Mistake Vault.';
      setVaultError(msg);
      setVaultStatus('error');
    }
  }, [statusFilter, subjectFilter]);

  useEffect(() => {
    if (view === 'vault') {
      loadVault();
    }
  }, [view, loadVault]);

  const handleDeleteMistake = async (id) => {
    setDeletingId(id);
    setDeleteError('');
    try {
      await deleteMistake(id);
      setConfirmDeleteId(null);
      await loadVault();
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        'Could not remove mistake item.';
      setDeleteError(msg);
    } finally {
      setDeletingId(null);
    }
  };

  const startReviewQuiz = useCallback(async () => {
    setView('quiz');
    setQuizLoadStatus('loading');
    setQuizLoadError('');
    setQuizQueue([]);
    setCurrentIndex(0);
    setSelectedIndex(null);
    setIsRevealed(false);
    setAttemptStatus('idle');
    setAttemptError('');
    setPendingChoiceIndex(null);
    setLastAttemptResult(null);
    setCorrectCount(0);
    setNewlyMasteredCount(0);
    setAnswers([]);
    setSaveStatus('idle');
    setSaveError('');
    setSavedSession(null);
    sessionPayloadRef.current = null;

    try {
      const res = await fetchMistakeQuiz({ limit: 10 });
      const fetched = Array.isArray(res.data?.items) ? res.data.items : [];
      if (fetched.length === 0) {
        setQuizLoadStatus('empty');
        return;
      }
      setQuizQueue(fetched);
      setQuizLoadStatus('ready');
      questionStartRef.current = performance.now();
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        'Could not load mistake review quiz.';
      setQuizLoadError(msg);
      setQuizLoadStatus('error');
    }
  }, []);

  const currentItem = quizQueue[currentIndex] || null;
  const currentQuestion = currentItem?.question || null;

  const submitChoice = useCallback(
    async (choiceIdx) => {
      if (
        !currentItem ||
        !currentQuestion ||
        isRevealed ||
        attemptStatus === 'submitting'
      ) {
        return;
      }

      setAttemptStatus('submitting');
      setAttemptError('');
      setPendingChoiceIndex(choiceIdx);

      const timeTakenMs = Math.max(
        0,
        Math.round(performance.now() - questionStartRef.current)
      );

      try {
        const res = await attemptMistake(currentItem._id, {
          selectedIndex: choiceIdx,
        });
        const updatedItem = res.data?.item;
        const justMastered = Boolean(res.data?.justMastered);
        const isCorrect = choiceIdx === currentQuestion.correctIndex;

        setSelectedIndex(choiceIdx);
        setIsRevealed(true);
        setAttemptStatus('idle');
        setPendingChoiceIndex(null);

        if (isCorrect) {
          setCorrectCount((prev) => prev + 1);
        }
        if (justMastered) {
          setNewlyMasteredCount((prev) => prev + 1);
        }

        const updatedConsecutive = Number(updatedItem?.consecutiveCorrect) || 0;
        const updatedStatus = updatedItem?.status || (isCorrect ? 'active' : 'active');

        setQuizQueue((prev) =>
          prev.map((entry, idx) =>
            idx === currentIndex
              ? {
                  ...entry,
                  consecutiveCorrect: updatedConsecutive,
                  status: updatedStatus,
                  wrongCount: updatedItem?.wrongCount ?? entry.wrongCount,
                }
              : entry
          )
        );

        setLastAttemptResult({
          isCorrect,
          justMastered,
          consecutiveCorrect: updatedConsecutive,
          status: updatedStatus,
        });

        setAnswers((prev) => [
          ...prev,
          {
            question: currentQuestion._id,
            selectedIndex: choiceIdx,
            isCorrect,
            timeTakenMs,
            pointsEarned: isCorrect ? 100 : 0,
          },
        ]);
      } catch (err) {
        const msg =
          err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          'Could not record attempt. Please retry.';
        setAttemptError(msg);
        setAttemptStatus('error');
      }
    },
    [attemptStatus, currentIndex, currentItem, currentQuestion, isRevealed]
  );

  const persistReviewSession = useCallback(
    async (payload) => {
      setSaveStatus('saving');
      setSaveError('');
      try {
        const res = await saveQuizSession(payload);
        if (res.data?.user) {
          updateUser(res.data.user);
        }
        setSavedSession(res.data?.session || null);
        setSaveStatus('saved');
      } catch (err) {
        const msg =
          err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          'Could not save review session.';
        setSaveError(msg);
        setSaveStatus('error');
      }
    },
    [updateUser]
  );

  const handleNextQuestion = useCallback(() => {
    if (!isRevealed) return;

    const nextIdx = currentIndex + 1;
    if (nextIdx < quizQueue.length) {
      setCurrentIndex(nextIdx);
      setSelectedIndex(null);
      setIsRevealed(false);
      setAttemptStatus('idle');
      setAttemptError('');
      setPendingChoiceIndex(null);
      setLastAttemptResult(null);
      questionStartRef.current = performance.now();
      return;
    }

    const payload = {
      mode: 'mistake_vault',
      subject: 'Mixed',
      difficulty: 'Mixed',
      roundCount: quizQueue.length,
      playerScore: correctCount * 100,
      botScore: 0,
      answers,
    };

    sessionPayloadRef.current = payload;
    setView('summary');
    persistReviewSession(payload);
  }, [
    answers,
    correctCount,
    currentIndex,
    isRevealed,
    persistReviewSession,
    quizQueue.length,
  ]);

  // Keyboard shortcuts: 1-4 to select, Enter to advance when revealed (no animation)
  useEffect(() => {
    if (view !== 'quiz' || quizLoadStatus !== 'ready' || !currentQuestion) {
      return undefined;
    }

    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (!isRevealed && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < currentQuestion.options.length) {
          e.preventDefault();
          submitChoice(idx);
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
    view,
    quizLoadStatus,
    currentQuestion,
    isRevealed,
    submitChoice,
    handleNextQuestion,
  ]);

  const totalCount = useMemo(
    () => (counts.active || 0) + (counts.mastered || 0),
    [counts]
  );

  // ==========================
  // VIEW 1: VAULT QUEUE
  // ==========================
  if (view === 'vault') {
    return (
      <div className="space-y-6">
        {/* Masthead */}
        <section
          aria-labelledby="mistake-vault-heading"
          className="ink-card riso-enter relative overflow-hidden p-4 sm:p-6"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-8 -right-8 h-28 w-28 rounded-full bg-[#E8337A] opacity-65 riso-overprint"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-6 right-12 h-16 w-16 rounded-full bg-[#F6B91E] opacity-75 riso-overprint"
          />

          <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
              <p className="font-mono text-xs font-bold tracking-[0.16em] uppercase text-[#B81D5B]">
                SPACED REPETITION // 2-STEP MASTERY
              </p>
              <h1
                id="mistake-vault-heading"
                className="mt-1 text-3xl leading-none font-extrabold tracking-tight uppercase sm:text-4xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                MISTAKE VAULT
              </h1>
              <p className="mt-2 max-w-2xl text-sm font-medium text-[#172154]/85">
                Every missed question lands here. Answer a question right twice
                in a row during review to master and clear it.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={startReviewQuiz}
                disabled={counts.active === 0 || vaultStatus === 'loading'}
                className="riso-btn w-full sm:w-auto bg-[#F6B91E] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#172154]"
              >
                <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
                <span>
                  {counts.active > 0
                    ? `Fix Your Mistakes (${Math.min(10, counts.active)})`
                    : 'No Active Mistakes'}
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Filter Bar */}
        <section
          aria-label="Vault filters"
          className="ink-card p-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.id;
              const badgeCount =
                tab.id === 'active'
                  ? counts.active
                  : tab.id === 'mastered'
                    ? counts.mastered
                    : totalCount;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  aria-pressed={active}
                  className={`riso-btn px-3 py-1.5 font-mono text-xs font-bold uppercase tabular-nums ${
                    active
                      ? 'bg-[#172154] text-[#FCF9F2]'
                      : 'bg-[#F7F2E7] text-[#172154]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`border border-[#172154] px-1.5 py-0.5 text-[10px] ${
                      active
                        ? 'bg-[#F6B91E] text-[#172154]'
                        : 'bg-[#FCF9F2] text-[#172154]'
                    }`}
                  >
                    {badgeCount}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <label
              htmlFor="vault-subject-filter"
              className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-bold uppercase text-[#172154]"
            >
              <Filter className="h-3.5 w-3.5 text-[#1B43B8]" aria-hidden="true" />
              <span>Subject</span>
            </label>
            <select
              id="vault-subject-filter"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="w-full sm:w-48 border-2 border-[#172154] bg-[#FCF9F2] px-2.5 py-1.5 font-mono text-xs font-bold text-[#172154]"
            >
              <option value="All">All Subjects</option>
              {SUBJECTS.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Delete error banner */}
        {deleteError && (
          <div
            role="alert"
            className="ink-card border-[#B81D5B] bg-[#EFE8D8] p-3.5 flex items-center justify-between gap-3"
          >
            <span className="font-mono text-xs font-bold text-[#B81D5B]">
              {deleteError}
            </span>
            <button
              type="button"
              onClick={() => setDeleteError('')}
              className="font-mono text-xs font-bold uppercase text-[#172154] underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Loading / Error / Empty / List */}
        {vaultStatus === 'loading' && (
          <section
            role="status"
            aria-live="polite"
            className="ink-card p-6 flex items-center gap-3"
          >
            <Loader2
              className="h-5 w-5 shrink-0 animate-spin riso-spin text-[#1B43B8]"
              aria-hidden="true"
            />
            <span className="font-mono text-xs font-bold uppercase text-[#172154]">
              Loading Mistake Vault...
            </span>
          </section>
        )}

        {vaultStatus === 'error' && (
          <section role="alert" className="ink-card p-5 space-y-3">
            <div className="flex items-center gap-2 text-[#B81D5B]">
              <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h2 className="font-mono text-xs font-bold uppercase">
                Failed to Load Vault
              </h2>
            </div>
            <p className="text-sm text-[#172154]/85">{vaultError}</p>
            <button
              type="button"
              onClick={loadVault}
              className="riso-btn bg-[#F6B91E] px-4 py-2 font-mono text-xs font-bold uppercase text-[#172154]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry
            </button>
          </section>
        )}

        {vaultStatus === 'ready' && items.length === 0 && (
          <section className="ink-card riso-enter p-6 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center border-2 border-[#172154] bg-[#F6B91E] text-[#172154]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold text-[#172154]">
                {statusFilter === 'active' && counts.active === 0
                  ? 'Active Vault Clear!'
                  : 'No Matching Mistakes'}
              </h2>
              <p className="mx-auto max-w-md text-sm text-[#172154]/80">
                {statusFilter === 'active' && counts.active === 0
                  ? 'You have zero active mistakes waiting for review. Jump into the Arena to test your streak.'
                  : 'Try switching the status tab or subject filter to inspect other items.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/"
                className="riso-btn bg-[#1B43B8] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#FCF9F2] no-underline"
              >
                <Swords className="h-4 w-4" aria-hidden="true" />
                Play Arena Match
              </Link>
              {(statusFilter !== 'all' || subjectFilter !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('all');
                    setSubjectFilter('All');
                  }}
                  className="riso-btn bg-[#FCF9F2] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#172154]"
                >
                  Show All Items
                </button>
              )}
            </div>
          </section>
        )}

        {vaultStatus === 'ready' && items.length > 0 && (
          <ul className="space-y-4">
            {items.map((item) => {
              const q = item.question;
              const isConfirming = confirmDeleteId === item._id;
              const isDeleting = deletingId === item._id;

              return (
                <li
                  key={item._id}
                  className="ink-card p-4 sm:p-5 space-y-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold uppercase">
                      <span className="border border-[#172154] bg-[#EFE8D8] px-2 py-0.5 text-[#172154]">
                        {q?.subject || 'General'}
                      </span>
                      <span className="border border-[#172154] bg-[#FCF9F2] px-2 py-0.5 text-[#172154]">
                        {q?.difficulty || 'Medium'}
                      </span>
                      <span className="border border-[#172154] bg-[#B81D5B] px-2 py-0.5 text-[#FCF9F2] tabular-nums">
                        Missed {item.wrongCount || 1}×
                      </span>
                    </div>

                    {/* Two-step Dismiss Confirmation */}
                    <div className="flex flex-wrap items-center gap-2">
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => handleDeleteMistake(item._id)}
                            className="riso-btn bg-[#B81D5B] px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-[#FCF9F2]"
                          >
                            {isDeleting ? 'Removing...' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => setConfirmDeleteId(null)}
                            className="riso-btn bg-[#FCF9F2] px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-[#172154]"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item._id)}
                          aria-label={`Remove mistake: ${q?.prompt || 'question'}`}
                          className="riso-btn bg-[#F7F2E7] px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-[#172154]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-base font-bold leading-snug text-[#172154] break-words">
                    {q?.prompt}
                  </p>

                  <MasteryMeter
                    consecutiveCorrect={item.consecutiveCorrect}
                    status={item.status}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  }

  // ==========================
  // VIEW 2: SUMMARY SCREEN
  // ==========================
  if (view === 'summary') {
    const totalReviewed = quizQueue.length;
    const accuracyPct =
      totalReviewed > 0 ? Math.round((correctCount / totalReviewed) * 100) : 0;
    const fallbackXp =
      correctCount * 20 + Math.round((correctCount * 100) / 25);
    const xpEarned =
      typeof savedSession?.xpEarned === 'number'
        ? savedSession.xpEarned
        : fallbackXp;

    return (
      <section
        aria-labelledby="vault-summary-heading"
        className="ink-card riso-enter overflow-hidden"
      >
        <div className="border-b-2 border-[#172154] bg-[#1B43B8] p-5 sm:p-6 text-[#FCF9F2]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-[#172154] bg-[#FCF9F2] text-[#172154]">
                <Award className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <p className="font-mono text-xs font-bold tracking-widest uppercase">
                  MISTAKE VAULT REVIEW COMPLETE
                </p>
                <h1
                  id="vault-summary-heading"
                  className="text-3xl leading-none font-extrabold uppercase sm:text-4xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Sharp Repetition Logged
                </h1>
              </div>
            </div>

            <span className="border-2 border-[#172154] bg-[#F6B91E] px-3 py-1.5 font-mono text-sm font-bold text-[#172154] tabular-nums">
              +{xpEarned} XP
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-5">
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
              <span>Saving review session &amp; awarding XP...</span>
            </div>
          )}

          {saveStatus === 'error' && (
            <div
              role="alert"
              className="flex flex-col gap-3 border-2 border-[#172154] bg-[#EFE8D8] p-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-2 text-[#172154]">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#B81D5B]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-mono text-xs font-bold uppercase text-[#B81D5B]">
                    Review Session Not Saved
                  </p>
                  <p className="text-xs text-[#172154]/85">{saveError}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  sessionPayloadRef.current &&
                  persistReviewSession(sessionPayloadRef.current)
                }
                className="riso-btn shrink-0 bg-[#F6B91E] px-3.5 py-2 font-mono text-xs font-bold uppercase text-[#172154]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry Save
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="border-2 border-[#172154] bg-[#FCF9F2] p-3.5">
              <p className="font-mono text-[11px] font-bold uppercase text-[#172154]/75">
                Newly Mastered
              </p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#1B43B8] tabular-nums">
                {newlyMasteredCount}
              </p>
            </div>
            <div className="border-2 border-[#172154] bg-[#FCF9F2] p-3.5">
              <p className="font-mono text-[11px] font-bold uppercase text-[#172154]/75">
                Review Accuracy
              </p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#172154] tabular-nums">
                {accuracyPct}% ({correctCount}/{totalReviewed})
              </p>
            </div>
            <div className="border-2 border-[#172154] bg-[#FCF9F2] p-3.5">
              <p className="font-mono text-[11px] font-bold uppercase text-[#172154]/75">
                XP Earned
              </p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#172154] tabular-nums">
                +{xpEarned} XP
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 border-t-2 border-[#172154] pt-4">
            <button
              type="button"
              onClick={() => setView('vault')}
              className="riso-btn bg-[#1B43B8] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#FCF9F2]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Mistake Vault
            </button>
            <button
              type="button"
              onClick={startReviewQuiz}
              className="riso-btn bg-[#F6B91E] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#172154]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Review Another Round
            </button>
          </div>
        </div>
      </section>
    );
  }

  // ==========================
  // VIEW 3: INTERACTIVE QUIZ MODE
  // ==========================
  if (quizLoadStatus === 'loading') {
    return (
      <section
        role="status"
        aria-live="polite"
        className="ink-card mx-auto max-w-xl p-6 flex items-center gap-3"
      >
        <Loader2
          className="h-5 w-5 shrink-0 animate-spin riso-spin text-[#1B43B8]"
          aria-hidden="true"
        />
        <span className="font-mono text-xs font-bold uppercase text-[#172154]">
          Loading Fix Your Mistakes Round...
        </span>
      </section>
    );
  }

  if (quizLoadStatus === 'error' || quizLoadStatus === 'empty') {
    const isEmpty = quizLoadStatus === 'empty';
    return (
      <section role="alert" className="ink-card mx-auto max-w-xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-[#B81D5B]">
          <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <h1 className="font-mono text-xs font-bold uppercase">
            {isEmpty ? 'No Active Mistakes Remaining' : 'Could Not Start Review'}
          </h1>
        </div>
        <p className="text-sm text-[#172154]/85">
          {isEmpty
            ? 'All your active mistakes have been cleared! Play another Arena match to challenge new questions.'
            : quizLoadError}
        </p>
        <div className="flex flex-wrap gap-3">
          {!isEmpty && (
            <button
              type="button"
              onClick={startReviewQuiz}
              className="riso-btn bg-[#F6B91E] px-4 py-2 font-mono text-xs font-bold uppercase text-[#172154]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry
            </button>
          )}
          <button
            type="button"
            onClick={() => setView('vault')}
            className="riso-btn bg-[#FCF9F2] px-4 py-2 font-mono text-xs font-bold uppercase text-[#172154]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Vault
          </button>
        </div>
      </section>
    );
  }

  const isLastQuestion = currentIndex + 1 >= quizQueue.length;

  return (
    <div className="space-y-4">
      {/* Top Review Bar */}
      <section
        aria-label="Review progress"
        className="ink-card p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold uppercase">
          <span className="border-2 border-[#172154] bg-[#172154] px-2 py-0.5 text-[#FCF9F2] tabular-nums">
            Review {currentIndex + 1}/{quizQueue.length}
          </span>
          <span className="border-2 border-[#172154] bg-[#F6B91E] px-2 py-0.5 text-[#172154]">
            Fix Your Mistakes
          </span>
        </div>

        <button
          type="button"
          onClick={() => setView('vault')}
          className="riso-btn bg-[#FCF9F2] px-3 py-1 font-mono text-xs font-bold uppercase text-[#172154]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Exit to Vault
        </button>
      </section>

      {currentItem && currentQuestion && (
        <section
          aria-labelledby="review-question-heading"
          className="ink-card p-4 sm:p-6 space-y-5"
        >
          {/* Badges + Live 2-Step Mastery Meter */}
          <div className="space-y-3 border-b-2 border-[#172154]/20 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold uppercase">
              <div className="flex flex-wrap items-center gap-2">
                <span className="border border-[#172154] bg-[#EFE8D8] px-2 py-0.5 text-[#172154]">
                  {currentQuestion.subject}
                </span>
                <span className="border border-[#172154] bg-[#FCF9F2] px-2 py-0.5 text-[#172154]">
                  {currentQuestion.difficulty}
                </span>
              </div>
              <span className="border border-[#172154] bg-[#B81D5B] px-2 py-0.5 text-[#FCF9F2] tabular-nums">
                Missed {currentItem.wrongCount || 1}×
              </span>
            </div>

            <MasteryMeter
              consecutiveCorrect={currentItem.consecutiveCorrect}
              status={currentItem.status}
            />
          </div>

          <h1
            id="review-question-heading"
            className="text-lg font-extrabold leading-snug text-[#172154] sm:text-xl break-words"
          >
            {currentQuestion.prompt}
          </h1>

          {/* Options (no animation on keyboard shortcuts 1-4) */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {currentQuestion.options.map((optionText, idx) => {
              const isCorrectOption = idx === currentQuestion.correctIndex;
              const isUserChoice = selectedIndex === idx;

              let containerClass = 'bg-[#FCF9F2] text-[#172154]';
              let badgeClass = 'bg-[#EFE8D8] text-[#172154]';

              if (isRevealed) {
                if (isCorrectOption) {
                  containerClass = 'bg-[#1B43B8] text-[#FCF9F2]';
                  badgeClass = 'bg-[#F6B91E] text-[#172154]';
                } else if (isUserChoice) {
                  containerClass = 'bg-[#B81D5B] text-[#FCF9F2]';
                  badgeClass = 'bg-[#FCF9F2] text-[#172154]';
                } else {
                  containerClass = 'bg-[#EFE8D8] text-[#172154]/75';
                  badgeClass = 'bg-[#F7F2E7] text-[#172154]/75';
                }
              }

              return (
                <button
                  key={`${currentItem._id}-opt-${idx}`}
                  type="button"
                  disabled={isRevealed || attemptStatus === 'submitting'}
                  onClick={() => submitChoice(idx)}
                  aria-label={`Option ${idx + 1}: ${optionText}`}
                  className={`flex w-full items-start justify-between gap-3 border-2 border-[#172154] p-3.5 text-left shadow-[3px_3px_0_#172154] transition-[background-color,border-color] duration-150 ${containerClass} ${
                    !isRevealed && attemptStatus !== 'submitting'
                      ? 'cursor-pointer hover:bg-[#F6B91E]/30'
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
                      {optionText}
                    </span>
                  </div>

                  {isRevealed && isCorrectOption && (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  {isRevealed && !isCorrectOption && isUserChoice && (
                    <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {attemptStatus === 'submitting' && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 font-mono text-xs font-bold text-[#1B43B8]"
            >
              <Loader2
                className="h-4 w-4 animate-spin riso-spin"
                aria-hidden="true"
              />
              <span>Updating mastery progress...</span>
            </div>
          )}

          {attemptStatus === 'error' && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 border-2 border-[#172154] bg-[#EFE8D8] p-3"
            >
              <span className="font-mono text-xs font-bold text-[#B81D5B]">
                {attemptError}
              </span>
              {pendingChoiceIndex !== null && (
                <button
                  type="button"
                  onClick={() => submitChoice(pendingChoiceIndex)}
                  className="riso-btn bg-[#F6B91E] px-3 py-1.5 font-mono text-xs font-bold uppercase text-[#172154]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retry Attempt
                </button>
              )}
            </div>
          )}

          {isRevealed && lastAttemptResult ? (
            <div
              role="region"
              aria-label="Review feedback and explanation"
              className="border-2 border-[#172154] bg-[#F7F2E7] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                {lastAttemptResult.isCorrect ? (
                  <span className="inline-flex items-center gap-1.5 border-2 border-[#172154] bg-[#1B43B8] px-2.5 py-1 font-mono text-xs font-bold uppercase text-[#FCF9F2]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Correct!
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 border-2 border-[#172154] bg-[#B81D5B] px-2.5 py-1 font-mono text-xs font-bold uppercase text-[#FCF9F2]">
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    Incorrect
                  </span>
                )}

                <span className="font-mono text-[11px] font-bold uppercase text-[#172154]/75">
                  Press Enter to continue
                </span>
              </div>

              {/* Updated Mastery Banner */}
              <div
                className={`border-2 border-[#172154] px-3 py-2 font-mono text-xs font-bold ${
                  lastAttemptResult.justMastered ||
                  lastAttemptResult.consecutiveCorrect >= 2
                    ? 'bg-[#1B43B8] text-[#FCF9F2]'
                    : lastAttemptResult.isCorrect
                      ? 'bg-[#F6B91E] text-[#172154]'
                      : 'bg-[#EFE8D8] text-[#172154]'
                }`}
              >
                {lastAttemptResult.justMastered ||
                lastAttemptResult.consecutiveCorrect >= 2
                  ? '2/2 — MASTERED! Cleared from active vault.'
                  : lastAttemptResult.isCorrect
                    ? '1/2 — One more correct answer to master!'
                    : 'Streak reset to 0/2 — kept in vault for review.'}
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
                  <span>{isLastQuestion ? 'Finish Review' : 'Next Question'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <p className="font-mono text-[11px] font-medium text-[#172154]/75">
              Tip: Press keys 1–4 to answer, then Enter for the next question.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
