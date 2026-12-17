import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  PenTool,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { SUBJECTS } from '../data/bots';
import {
  createCustomQuestion,
  deleteCustomQuestion,
  fetchCustomQuestions,
} from '../services/api';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
const DIFFICULTY_OPTIONS = ['Easy', 'Medium', 'Hard'];

const INITIAL_FORM = {
  prompt: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  subject: SUBJECTS[0],
  difficulty: 'Medium',
  scope: 'personal',
  explanation: '',
};

export default function CustomCreatorPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const [questions, setQuestions] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadCustomQuestions = useCallback(async () => {
    setLoadingList(true);
    setListError(null);
    try {
      const response = await fetchCustomQuestions();
      setQuestions(response.data?.questions || []);
    } catch (err) {
      setListError(
        err.response?.data?.error ||
          err.message ||
          'Failed to load custom questions.'
      );
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadCustomQuestions();
  }, [loadCustomQuestions]);

  function handleOptionChange(index, value) {
    setForm((prev) => {
      const nextOptions = [...prev.options];
      nextOptions[index] = value;
      return { ...prev, options: nextOptions };
    });
  }

  function handleReset() {
    setForm(INITIAL_FORM);
    setFormError(null);
    setSuccessMsg(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError(null);
    setSuccessMsg(null);

    const trimmedPrompt = form.prompt.trim();
    const trimmedOptions = form.options.map((opt) => opt.trim());
    const trimmedExplanation = form.explanation.trim();

    if (!trimmedPrompt) {
      setFormError('Question prompt is required.');
      return;
    }

    if (trimmedOptions.some((opt) => !opt)) {
      setFormError('All 4 answer options (A–D) must be filled in.');
      return;
    }

    if (new Set(trimmedOptions).size !== 4) {
      setFormError('All 4 answer options must be distinct.');
      return;
    }

    if (!trimmedExplanation) {
      setFormError('Please provide a 1–2 sentence Learn More explanation.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await createCustomQuestion({
        prompt: trimmedPrompt,
        options: trimmedOptions,
        correctIndex: form.correctIndex,
        subject: form.subject,
        difficulty: form.difficulty,
        scope: form.scope,
        explanation: trimmedExplanation,
      });

      const created = response.data?.question;
      if (created) {
        setQuestions((prev) => [created, ...prev]);
      } else {
        await loadCustomQuestions();
      }

      setForm(INITIAL_FORM);
      setSuccessMsg('Custom trivia card printed and saved to your deck.');
    } catch (err) {
      setFormError(
        err.response?.data?.error ||
          err.message ||
          'Unable to save custom question.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete(id) {
    setDeletingId(id);
    setListError(null);
    try {
      await deleteCustomQuestion(id);
      setQuestions((prev) => prev.filter((item) => item._id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      setListError(
        err.response?.data?.error ||
          err.message ||
          'Unable to delete custom question.'
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="ink-card riso-enter relative overflow-hidden p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-8 -right-8 h-28 w-28 rounded-full bg-[#F6B91E] opacity-75 riso-overprint"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-4 right-8 h-16 w-16 rounded-full bg-[#E8337A] opacity-70 riso-overprint"
        />

        <div className="relative z-10 flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-[#172154] bg-[#F6B91E]">
            <PenTool className="h-5 w-5 text-[#172154]" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono text-xs font-bold tracking-[0.16em] uppercase text-[#1B43B8]">
              INKWELL STUDIO // CUSTOM DECK
            </p>
            <h1
              className="mt-0.5 text-4xl leading-none font-extrabold tracking-tight uppercase sm:text-5xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              CUSTOM QUESTION LAB
            </h1>
            <p className="mt-2 text-sm font-medium text-[#172154]/85">
              Author custom 4-option trivia questions with Learn More
              explanations for personal review or global studio battles.
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Question Builder Form */}
        <section
          aria-labelledby="creator-form-heading"
          className="ink-card-cobalt riso-enter p-5 sm:p-6 xl:col-span-6"
        >
          <h2
            id="creator-form-heading"
            className="border-b-2 border-[#172154] pb-3 text-2xl font-extrabold tracking-tight uppercase"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            DRAFT NEW QUESTION
          </h2>

          {formError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 border-2 border-[#172154] bg-[#EFE8D8] p-3 text-[#172154]"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B81D5B]"
                aria-hidden="true"
              />
              <p className="text-sm font-bold">{formError}</p>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              aria-live="polite"
              className="mt-4 flex items-start gap-2.5 border-2 border-[#172154] bg-[#1B43B8] p-3 text-[#FCF9F2]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p className="text-sm font-bold">{successMsg}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
            <div>
              <label
                htmlFor="custom-prompt"
                className="block font-mono text-xs font-bold tracking-wider uppercase"
              >
                Question Prompt
              </label>
              <textarea
                id="custom-prompt"
                rows={3}
                required
                value={form.prompt}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, prompt: e.target.value }))
                }
                placeholder="Write a clear, factual trivia question..."
                className="mt-1.5 w-full border-2 border-[#172154] bg-[#FCF9F2] px-3 py-2 text-sm font-medium text-[#172154] placeholder:text-[#172154]/45"
              />
            </div>

            <div className="space-y-2.5">
              <p className="font-mono text-xs font-bold tracking-wider uppercase">
                Answer Options (Select Correct Answer)
              </p>

              {OPTION_LETTERS.map((letter, index) => {
                const isCorrect = form.correctIndex === index;
                return (
                  <div
                    key={letter}
                    className={`border-2 border-[#172154] p-2.5 ${
                      isCorrect ? 'bg-[#F6B91E]/25' : 'bg-[#F7F2E7]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor={`custom-option-${index}`}
                        className="font-mono text-xs font-bold uppercase"
                      >
                        Option {letter}
                      </label>

                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, correctIndex: index }))
                        }
                        aria-pressed={isCorrect}
                        aria-label={`Mark Option ${letter} as correct answer`}
                        className={`riso-btn px-2.5 py-1 font-mono text-[11px] font-bold uppercase ${
                          isCorrect
                            ? 'bg-[#172154] text-[#F6B91E]'
                            : 'bg-[#FCF9F2] text-[#172154]'
                        }`}
                      >
                        {isCorrect ? 'Correct Answer' : 'Mark Correct'}
                      </button>
                    </div>

                    <input
                      id={`custom-option-${index}`}
                      type="text"
                      required
                      value={form.options[index]}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      placeholder={`Choice ${letter}`}
                      className="mt-2 w-full border-2 border-[#172154] bg-[#FCF9F2] px-3 py-2 text-sm font-medium text-[#172154] placeholder:text-[#172154]/45"
                    />
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="custom-subject"
                  className="block font-mono text-xs font-bold tracking-wider uppercase"
                >
                  Subject
                </label>
                <select
                  id="custom-subject"
                  value={form.subject}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, subject: e.target.value }))
                  }
                  className="mt-1.5 w-full border-2 border-[#172154] bg-[#FCF9F2] px-3 py-2 text-sm font-semibold text-[#172154]"
                >
                  {SUBJECTS.map((subj) => (
                    <option key={subj} value={subj}>
                      {subj}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="custom-difficulty"
                  className="block font-mono text-xs font-bold tracking-wider uppercase"
                >
                  Difficulty
                </label>
                <select
                  id="custom-difficulty"
                  value={form.difficulty}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, difficulty: e.target.value }))
                  }
                  className="mt-1.5 w-full border-2 border-[#172154] bg-[#FCF9F2] px-3 py-2 text-sm font-semibold text-[#172154]"
                >
                  {DIFFICULTY_OPTIONS.map((diff) => (
                    <option key={diff} value={diff}>
                      {diff}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block font-mono text-xs font-bold tracking-wider uppercase">
                Visibility Scope
              </span>
              <div
                role="group"
                aria-label="Question visibility scope"
                className="mt-1.5 grid grid-cols-2 gap-2.5"
              >
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({ ...prev, scope: 'personal' }))
                  }
                  aria-pressed={form.scope === 'personal'}
                  className={`riso-btn px-3 py-2 font-mono text-xs font-bold uppercase ${
                    form.scope === 'personal'
                      ? 'bg-[#172154] text-[#FCF9F2]'
                      : 'bg-[#F7F2E7] text-[#172154]'
                  }`}
                >
                  Personal Vault
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({ ...prev, scope: 'global' }))
                  }
                  aria-pressed={form.scope === 'global'}
                  className={`riso-btn px-3 py-2 font-mono text-xs font-bold uppercase ${
                    form.scope === 'global'
                      ? 'bg-[#1B43B8] text-[#FCF9F2]'
                      : 'bg-[#F7F2E7] text-[#172154]'
                  }`}
                >
                  Global Bank
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="custom-explanation"
                className="block font-mono text-xs font-bold tracking-wider uppercase"
              >
                Learn More Explanation
              </label>
              <textarea
                id="custom-explanation"
                rows={2}
                required
                value={form.explanation}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, explanation: e.target.value }))
                }
                placeholder="1–2 factual sentences revealed right after answering..."
                className="mt-1.5 w-full border-2 border-[#172154] bg-[#FCF9F2] px-3 py-2 text-sm font-medium text-[#172154] placeholder:text-[#172154]/45"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="riso-btn flex-1 bg-[#F6B91E] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#172154]"
              >
                {submitting ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin riso-spin"
                      aria-hidden="true"
                    />
                    <span>Saving Card...</span>
                  </>
                ) : (
                  <>
                    <PlusCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Publish Question</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                disabled={submitting}
                className="riso-btn bg-[#EFE8D8] px-3.5 py-2.5 font-mono text-xs font-bold uppercase text-[#172154]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </form>
        </section>

        {/* User Custom Questions List */}
        <section
          aria-labelledby="custom-list-heading"
          className="ink-card riso-enter p-5 sm:p-6 xl:col-span-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#172154] pb-3">
            <h2
              id="custom-list-heading"
              className="text-2xl font-extrabold tracking-tight uppercase"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              YOUR CUSTOM DECK ({questions.length})
            </h2>

            <button
              type="button"
              onClick={loadCustomQuestions}
              disabled={loadingList}
              className="riso-btn bg-[#FCF9F2] px-3 py-1.5 font-mono text-xs font-bold uppercase text-[#172154]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingList ? 'animate-spin riso-spin' : ''}`}
                aria-hidden="true"
              />
              Refresh
            </button>
          </div>

          {listError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 border-2 border-[#172154] bg-[#EFE8D8] p-3 text-[#172154]"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B81D5B]"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold">{listError}</p>
              </div>
            </div>
          )}

          {loadingList && questions.length === 0 ? (
            <div
              role="status"
              aria-live="polite"
              className="mt-4 flex items-center gap-3 border-2 border-[#172154] bg-[#F7F2E7] p-4"
            >
              <Loader2
                className="h-4 w-4 animate-spin riso-spin text-[#1B43B8]"
                aria-hidden="true"
              />
              <span className="font-mono text-xs font-bold uppercase">
                Loading Custom Questions...
              </span>
            </div>
          ) : questions.length === 0 ? (
            <div className="mt-4 border-2 border-dashed border-[#172154]/50 bg-[#F7F2E7] p-5 text-center">
              <p className="font-mono text-xs font-bold uppercase">
                No Custom Questions Yet
              </p>
              <p className="mt-1 text-sm text-[#172154]/80">
                Use the draft form to print your first custom question card.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-4">
              {questions.map((item) => {
                const isConfirming = confirmDeleteId === item._id;
                const isDeleting = deletingId === item._id;

                return (
                  <li
                    key={item._id}
                    className="border-2 border-[#172154] bg-[#F7F2E7] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] font-bold uppercase">
                        <span className="border border-[#172154] bg-[#1B43B8] px-2 py-0.5 text-[#FCF9F2]">
                          {item.subject}
                        </span>
                        <span className="border border-[#172154] bg-[#F6B91E] px-2 py-0.5 text-[#172154]">
                          {item.difficulty}
                        </span>
                        <span className="border border-[#172154] bg-[#FCF9F2] px-2 py-0.5 text-[#172154]">
                          {item.scope}
                        </span>
                      </div>

                      {!isConfirming ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item._id)}
                          className="riso-btn bg-[#EFE8D8] px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-[#172154]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Delete
                        </button>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(item._id)}
                            disabled={isDeleting}
                            className="riso-btn bg-[#B81D5B] px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-[#FCF9F2]"
                          >
                            {isDeleting ? 'Deleting...' : 'Confirm Delete'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            disabled={isDeleting}
                            className="riso-btn bg-[#FCF9F2] px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-[#172154]"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>

                    <p className="mt-2.5 text-sm font-bold leading-snug text-[#172154]">
                      {item.prompt}
                    </p>

                    <ul className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {(item.options || []).map((opt, idx) => {
                        const isAnswer = idx === item.correctIndex;
                        return (
                          <li
                            key={`${item._id}-opt-${idx}`}
                            className={`flex items-center gap-1.5 border border-[#172154] px-2.5 py-1.5 text-xs ${
                              isAnswer
                                ? 'bg-[#F6B91E] font-bold text-[#172154]'
                                : 'bg-[#FCF9F2] text-[#172154]/85'
                            }`}
                          >
                            <span className="font-mono font-bold">
                              {OPTION_LETTERS[idx]}.
                            </span>
                            <span className="min-w-0 break-words">{opt}</span>
                            {isAnswer && (
                              <CheckCircle2
                                className="ml-auto h-3.5 w-3.5 shrink-0"
                                aria-label="Correct answer"
                              />
                            )}
                          </li>
                        );
                      })}
                    </ul>

                    <p className="mt-2.5 border-t border-[#172154]/20 pt-2 text-xs leading-relaxed text-[#172154]/80">
                      <strong>Learn More:</strong> {item.explanation}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
