import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  Bot,
  Check,
  Flame,
  Layers,
  Play,
  SlidersHorizontal,
  Sparkles,
  Timer,
  Trophy,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BotAvatar from '../components/BotAvatar';
import {
  BOTS,
  BOT_LIST,
  DIFFICULTIES,
  ROUND_OPTIONS,
  SUBJECTS,
} from '../data/bots';

function computeLowestAccuracySubjects(subjectStats) {
  const entries = SUBJECTS.map((subject) => {
    const stat = subjectStats?.[subject];
    const attempted = Number(stat?.attempted) || 0;
    const correct = Number(stat?.correct) || 0;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    return { subject, attempted, accuracy };
  });

  return entries
    .sort((a, b) => {
      if (a.accuracy !== b.accuracy) return a.accuracy - b.accuracy;
      return a.attempted - b.attempted;
    })
    .slice(0, 3);
}

export default function ArenaSetupPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [selectedMode, setSelectedMode] = useState('bot_battle');
  const [selectedBotId, setSelectedBotId] = useState('rookie');
  const [selectedSubject, setSelectedSubject] = useState('Mixed');
  const [selectedDifficulty, setSelectedDifficulty] = useState('Mixed');
  const [roundCount, setRoundCount] = useState(10);

  const activeBot = BOTS[selectedBotId] || BOTS.rookie;

  const focusSubjects = useMemo(
    () => computeLowestAccuracySubjects(user?.subjectStats),
    [user?.subjectStats]
  );

  const botRecord = user?.botRecord || { wins: 0, losses: 0, ties: 0 };

  const handleStartBotBattle = () => {
    navigate('/play', {
      state: {
        mode: 'bot_battle',
        botId: activeBot.id,
        subject: selectedSubject,
        difficulty: selectedDifficulty,
        roundCount,
      },
    });
  };

  const handleStartDailyWorkout = () => {
    navigate('/play', {
      state: {
        mode: 'daily_workout',
        roundCount: 10,
        subject: 'Mixed',
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Arena Masthead */}
      <section
        aria-labelledby="arena-setup-heading"
        className="ink-card riso-enter relative overflow-hidden p-4 sm:p-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-8 -right-8 h-28 w-28 rounded-full bg-[#F6B91E] opacity-75 riso-overprint"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-4 right-10 h-16 w-16 rounded-full bg-[#E8337A] opacity-70 riso-overprint"
        />

        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <p className="font-mono text-xs font-bold tracking-[0.16em] uppercase text-[#1B43B8]">
              INKWELL ARENA // MATCH CONFIGURATION
            </p>
            <h1
              id="arena-setup-heading"
              className="mt-1 text-3xl leading-none font-extrabold tracking-tight uppercase sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              CHOOSE YOUR CHALLENGE
            </h1>
            <p className="mt-2 max-w-2xl text-sm font-medium text-[#172154]/85">
              Duel calibrated AI opponents in timed 15-second rounds or launch a
              10-question adaptive Daily Brain Workout.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="inline-flex items-center gap-1.5 border-2 border-[#172154] bg-[#F7F2E7] px-2.5 py-1.5 font-bold text-[#172154] tabular-nums">
              <Trophy className="h-3.5 w-3.5 text-[#1B43B8]" aria-hidden="true" />
              <span>
                RECORD: {botRecord.wins || 0}W-{botRecord.losses || 0}L-{botRecord.ties || 0}T
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 border-2 border-[#172154] bg-[#F6B91E] px-2.5 py-1.5 font-bold text-[#172154] tabular-nums">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{user?.xp || 0} XP</span>
            </span>
          </div>
        </div>
      </section>

      {/* Mode Selector */}
      <section aria-labelledby="mode-selector-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="mode-selector-heading"
            className="font-mono text-xs font-bold tracking-wider uppercase text-[#172154]"
          >
            Select Mode
          </h2>
          <span className="font-mono text-[11px] font-medium text-[#172154]/75">
            15s per question · 2 lifelines
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Bot Battle Mode Card */}
          <button
            type="button"
            onClick={() => setSelectedMode('bot_battle')}
            aria-pressed={selectedMode === 'bot_battle'}
            className={`ink-card text-left p-4 sm:p-5 transition-[transform,background-color,border-color] duration-150 ease-[var(--ease-out)] cursor-pointer ${
              selectedMode === 'bot_battle'
                ? 'bg-[#FCF9F2] ring-2 ring-[#1B43B8] ring-offset-2 ring-offset-[#F7F2E7]'
                : 'bg-[#F7F2E7] hover:bg-[#FCF9F2]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-[#172154] bg-[#1B43B8] text-[#FCF9F2]">
                  <Bot className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <span className="font-mono text-[11px] font-bold uppercase text-[#1B43B8]">
                    Head-to-Head Duel
                  </span>
                  <h3 className="text-lg font-extrabold leading-tight text-[#172154]">
                    Bot Battle
                  </h3>
                </div>
              </div>

              {selectedMode === 'bot_battle' ? (
                <span className="inline-flex items-center gap-1 border-2 border-[#172154] bg-[#1B43B8] px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-[#FCF9F2]">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  Selected
                </span>
              ) : (
                <span className="border-2 border-[#172154] bg-[#EFE8D8] px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-[#172154]">
                  Choose
                </span>
              )}
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#172154]/85">
              Pick an AI opponent, subject, difficulty, and round count. Beat the
              bot on speed and streak multipliers for bonus +50 win XP.
            </p>
          </button>

          {/* Daily Brain Workout Mode Card */}
          <div
            className={`ink-card flex flex-col justify-between p-4 sm:p-5 transition-[transform,background-color,border-color] duration-150 ease-[var(--ease-out)] ${
              selectedMode === 'daily_workout'
                ? 'bg-[#FCF9F2] ring-2 ring-[#1B43B8] ring-offset-2 ring-offset-[#F7F2E7]'
                : 'bg-[#F7F2E7]'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedMode('daily_workout')}
                  aria-pressed={selectedMode === 'daily_workout'}
                  className="flex flex-1 items-center gap-2.5 text-left cursor-pointer"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-[#172154] bg-[#F6B91E] text-[#172154]">
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="font-mono text-[11px] font-bold uppercase text-[#B81D5B]">
                      Adaptive 10Q Mix
                    </span>
                    <h3 className="text-lg font-extrabold leading-tight text-[#172154]">
                      Daily Brain Workout
                    </h3>
                  </div>
                </button>

                <span className="inline-flex items-center gap-1 border-2 border-[#172154] bg-[#F6B91E] px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-[#172154]">
                  <Timer className="h-3 w-3" aria-hidden="true" />
                  10 Qs
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#172154]/85">
                10-question adaptive mix prioritizing your lowest-accuracy
                subjects:{' '}
                <span className="font-semibold text-[#172154]">
                  {focusSubjects.map((item) => item.subject).join(', ')}
                </span>
                .
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#172154]/20 pt-3">
              <button
                type="button"
                onClick={() => setSelectedMode('daily_workout')}
                aria-pressed={selectedMode === 'daily_workout'}
                className="font-mono text-xs font-bold uppercase text-[#1B43B8] underline underline-offset-4 cursor-pointer"
              >
                {selectedMode === 'daily_workout'
                  ? 'Viewing Workout Focus'
                  : 'Inspect Workout Mix'}
              </button>

              <button
                type="button"
                onClick={handleStartDailyWorkout}
                className="riso-btn bg-[#F6B91E] px-3.5 py-2 font-mono text-xs font-bold uppercase text-[#172154]"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                Start Daily Workout
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Active Mode Configuration */}
      {selectedMode === 'bot_battle' ? (
        <section
          aria-labelledby="bot-battle-config-heading"
          className="ink-card riso-enter p-4 sm:p-6 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#172154] pb-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal
                className="h-4 w-4 text-[#1B43B8]"
                aria-hidden="true"
              />
              <h2
                id="bot-battle-config-heading"
                className="font-mono text-xs font-bold tracking-wider uppercase text-[#172154]"
              >
                Bot Battle Setup
              </h2>
            </div>
            <span className="border border-[#172154] bg-[#EFE8D8] px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-[#172154]">
              Opponent: {activeBot.name}
            </span>
          </div>

          {/* 1. Bot Opponent Picker */}
          <fieldset className="space-y-3">
            <legend className="font-mono text-xs font-bold tracking-wider uppercase text-[#172154]">
              1. Choose Bot Opponent
            </legend>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {BOT_LIST.map((bot) => {
                const isSelected = bot.id === selectedBotId;
                const accuracyPct = Math.round(bot.accuracy * 100);

                return (
                  <button
                    key={bot.id}
                    type="button"
                    onClick={() => setSelectedBotId(bot.id)}
                    aria-pressed={isSelected}
                    className={`flex flex-col justify-between border-2 border-[#172154] p-4 text-left transition-[transform,background-color,border-color] duration-150 ease-[var(--ease-out)] cursor-pointer ${
                      isSelected
                        ? 'bg-[#FCF9F2] shadow-[4px_4px_0_#172154]'
                        : 'bg-[#F7F2E7] hover:bg-[#FCF9F2]'
                    }`}
                    style={{
                      borderTopWidth: '6px',
                      borderTopColor: bot.accent,
                    }}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <BotAvatar botId={bot.id} size={52} />
                        <span
                          className="inline-flex items-center gap-1 border-2 border-[#172154] px-2 py-0.5 font-mono text-[11px] font-bold uppercase"
                          style={{
                            backgroundColor: bot.badgeBg,
                            color: bot.badgeText,
                          }}
                        >
                          {isSelected && (
                            <Check className="h-3 w-3" aria-hidden="true" />
                          )}
                          {accuracyPct}% ACC
                        </span>
                      </div>

                      <h3 className="mt-3 text-base font-extrabold text-[#172154]">
                        {bot.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#172154]/85">
                        {bot.tagline}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#172154]/20 pt-2.5 font-mono text-[11px] font-bold text-[#172154]">
                      <span>SPEED: {bot.speedProfile}</span>
                      {bot.id === 'professor' && (
                        <span className="text-[#1B43B8]">95% SCI/HIS</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 2. Subject Picker */}
          <fieldset className="space-y-2.5">
            <legend className="font-mono text-xs font-bold tracking-wider uppercase text-[#172154]">
              2. Subject
            </legend>
            <div className="flex flex-wrap gap-2">
              {['Mixed', ...SUBJECTS].map((subject) => {
                const active = selectedSubject === subject;
                return (
                  <button
                    key={subject}
                    type="button"
                    onClick={() => setSelectedSubject(subject)}
                    aria-pressed={active}
                    className={`riso-btn px-3 py-1.5 font-mono text-xs font-bold ${
                      active
                        ? 'bg-[#172154] text-[#FCF9F2]'
                        : 'bg-[#F7F2E7] text-[#172154]'
                    }`}
                  >
                    {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{subject}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 3. Difficulty & Round Count */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <fieldset className="space-y-2.5">
              <legend className="font-mono text-xs font-bold tracking-wider uppercase text-[#172154]">
                3. Difficulty
              </legend>
              <div className="flex flex-wrap gap-2">
                {DIFFICULTIES.map((difficulty) => {
                  const active = selectedDifficulty === difficulty;
                  return (
                    <button
                      key={difficulty}
                      type="button"
                      onClick={() => setSelectedDifficulty(difficulty)}
                      aria-pressed={active}
                      className={`riso-btn px-3 py-1.5 font-mono text-xs font-bold ${
                        active
                          ? 'bg-[#1B43B8] text-[#FCF9F2]'
                          : 'bg-[#F7F2E7] text-[#172154]'
                      }`}
                    >
                      {active && (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{difficulty}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="space-y-2.5">
              <legend className="font-mono text-xs font-bold tracking-wider uppercase text-[#172154]">
                4. Round Count
              </legend>
              <div className="flex flex-wrap gap-2">
                {ROUND_OPTIONS.map((count) => {
                  const active = roundCount === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setRoundCount(count)}
                      aria-pressed={active}
                      className={`riso-btn px-3.5 py-1.5 font-mono text-xs font-bold tabular-nums ${
                        active
                          ? 'bg-[#F6B91E] text-[#172154]'
                          : 'bg-[#F7F2E7] text-[#172154]'
                      }`}
                    >
                      {active && (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{count} Rounds</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {/* Match Summary & Start Match CTA */}
          <div className="flex flex-col gap-3 border-t-2 border-[#172154] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#172154]">
              <Layers className="h-4 w-4 text-[#1B43B8]" aria-hidden="true" />
              <span className="font-bold">MATCH:</span>
              <span>
                {activeBot.name} · {selectedSubject} · {selectedDifficulty} ·{' '}
                {roundCount}Q
              </span>
            </div>

            <button
              type="button"
              onClick={handleStartBotBattle}
              className="riso-btn w-full sm:w-auto bg-[#1B43B8] px-5 py-3 font-mono text-sm font-bold uppercase text-[#FCF9F2]"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              Start Match
            </button>
          </div>
        </section>
      ) : (
        <section
          aria-labelledby="daily-workout-config-heading"
          className="ink-card riso-enter p-4 sm:p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#172154] pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#B81D5B]" aria-hidden="true" />
              <h2
                id="daily-workout-config-heading"
                className="font-mono text-xs font-bold tracking-wider uppercase text-[#172154]"
              >
                Daily Brain Workout Breakdown
              </h2>
            </div>
            <span className="border-2 border-[#172154] bg-[#F6B91E] px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-[#172154]">
              10 Adaptive Questions
            </span>
          </div>

          <p className="text-sm leading-relaxed text-[#172154]/85">
            Your Daily Brain Workout builds a personalized 10-question mix weighted
            toward the subjects where you currently have the lowest accuracy or
            fewest attempts.
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {focusSubjects.map((item, idx) => (
              <div
                key={item.subject}
                className="border-2 border-[#172154] bg-[#F7F2E7] p-3"
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-bold uppercase">
                  <span className="text-[#1B43B8]">Priority #{idx + 1}</span>
                  <span className="tabular-nums text-[#172154]">
                    {item.attempted > 0 ? `${item.accuracy}% ACC` : 'NEW'}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-extrabold text-[#172154]">
                  {item.subject}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-[#172154]/75 tabular-nums">
                  {item.attempted} attempted
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3 border-t-2 border-[#172154] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-mono text-xs font-medium text-[#172154]/85">
              Includes 50/50 &amp; Double Points lifelines · Counts toward daily streak
            </span>
            <button
              type="button"
              onClick={handleStartDailyWorkout}
              className="riso-btn w-full sm:w-auto bg-[#F6B91E] px-5 py-3 font-mono text-sm font-bold uppercase text-[#172154]"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              Start Daily Workout
            </button>
          </div>
        </section>
      )}

      {/* Mistake Vault & Mastery Dashboard Links */}
      <section aria-label="Study tools" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          to="/mistakes"
          className="ink-card riso-row flex items-center justify-between gap-4 p-4 sm:p-5 no-underline text-[#172154]"
        >
          <div className="flex items-start gap-3 min-w-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-[#172154] bg-[#B81D5B] text-[#FCF9F2]">
              <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-bold uppercase text-[#B81D5B]">
                Spaced Review
              </p>
              <h2 className="text-base font-extrabold text-[#172154]">
                Mistake Vault
              </h2>
              <p className="mt-0.5 text-xs text-[#172154]/80">
                Revisit missed questions and clear them with consecutive hits.
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0 text-[#172154]" aria-hidden="true" />
        </Link>

        <Link
          to="/dashboard"
          className="ink-card riso-row flex items-center justify-between gap-4 p-4 sm:p-5 no-underline text-[#172154]"
        >
          <div className="flex items-start gap-3 min-w-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-[#172154] bg-[#1B43B8] text-[#FCF9F2]">
              <BarChart3 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-bold uppercase text-[#1B43B8]">
                Subject Analytics
              </p>
              <h2 className="text-base font-extrabold text-[#172154]">
                Mastery Dashboard
              </h2>
              <p className="mt-0.5 text-xs text-[#172154]/80">
                Track subject accuracy, bot battle records, and XP progress.
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0 text-[#172154]" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
