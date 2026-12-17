import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  Flame,
  Loader2,
  MinusCircle,
  RefreshCw,
  Sparkles,
  Swords,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { fetchDashboard } from '../services/api';

const SHORT_SUBJECT_LABELS = {
  'General Knowledge': 'Gen Know',
  Science: 'Science',
  History: 'History',
  Geography: 'Geog',
  Math: 'Math',
  Literature: 'Lit',
  'Computer Science': 'Comp Sci',
};

const RISO_BAR_COLORS = ['#1B43B8', '#F6B91E', '#B81D5B', '#172154'];

const MODE_LABELS = {
  bot_battle: 'Bot Battle',
  daily_workout: 'Daily Workout',
  mistake_vault: 'Mistake Vault',
  solo_practice: 'Solo Practice',
};

function getOutcomeBadge(outcome) {
  switch (outcome) {
    case 'win':
      return {
        label: 'WIN',
        icon: Trophy,
        className: 'bg-[#F6B91E] text-[#172154]',
      };
    case 'loss':
      return {
        label: 'LOSS',
        icon: XCircle,
        className: 'bg-[#B81D5B] text-[#FCF9F2]',
      };
    case 'tie':
      return {
        label: 'TIE',
        icon: MinusCircle,
        className: 'bg-[#EFE8D8] text-[#172154]',
      };
    default:
      return {
        label: 'COMPLETED',
        icon: CheckCircle2,
        className: 'bg-[#1B43B8] text-[#FCF9F2]',
      };
  }
}

function MasteryTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) {
    return null;
  }

  const row = payload[0].payload;
  return (
    <div className="border-2 border-[#172154] bg-[#FCF9F2] px-3 py-2 text-[#172154] shadow-[3px_3px_0_#172154]">
      <p className="font-mono text-xs font-bold uppercase">{row.subject}</p>
      <p className="mt-1 font-mono text-xs font-bold text-[#1B43B8] tabular-nums">
        Accuracy: {row.accuracy}%
      </p>
      <p className="font-mono text-[11px] text-[#172154]/80 tabular-nums">
        {row.correct} / {row.attempted} correct
      </p>
    </div>
  );
}

export default function DashboardPage() {
  const { user: authUser, updateUser } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => setReducedMotion(event.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchDashboard();
      setDashboard(response.data);
      if (response.data?.user) {
        updateUser(response.data.user);
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.message ||
          'Unable to load dashboard analytics.'
      );
    } finally {
      setLoading(false);
    }
  }, [updateUser]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading && !dashboard) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="ink-card flex items-center gap-3 p-6"
      >
        <Loader2
          className="h-5 w-5 animate-spin riso-spin text-[#1B43B8]"
          aria-hidden="true"
        />
        <span className="font-mono text-xs font-bold tracking-wider uppercase">
          Printing Mastery Ledger...
        </span>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <section
        role="alert"
        className="ink-card border-2 border-[#172154] bg-[#FCF9F2] p-6"
      >
        <div className="flex items-start gap-3">
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-[#B81D5B]"
            aria-hidden="true"
          />
          <div>
            <h1 className="font-mono text-sm font-bold uppercase">
              Dashboard Unavailable
            </h1>
            <p className="mt-1 text-sm text-[#172154]/85">{error}</p>
            <p className="mt-1 text-xs text-[#172154]/70">
              Confirm the Express server and MongoDB are running, then retry.
            </p>
            <button
              type="button"
              onClick={loadDashboard}
              className="riso-btn mt-4 bg-[#F6B91E] px-4 py-2 font-mono text-xs font-bold uppercase text-[#172154]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry Load
            </button>
          </div>
        </div>
      </section>
    );
  }

  const profile = dashboard?.user || authUser || {};
  const subjectAccuracy = dashboard?.subjectAccuracy || [];
  const activeMistakes = dashboard?.activeMistakesCount ?? 0;
  const masteredMistakes = dashboard?.masteredMistakesCount ?? 0;
  const recentSessions = dashboard?.recentSessions || [];

  const wins = profile?.botRecord?.wins ?? 0;
  const losses = profile?.botRecord?.losses ?? 0;
  const ties = profile?.botRecord?.ties ?? 0;
  const totalMatches = wins + losses + ties;
  const winRate = totalMatches > 0 ? Math.round((wins / totalMatches) * 100) : 0;

  const totalAttempted = subjectAccuracy.reduce(
    (sum, item) => sum + (item.attempted || 0),
    0
  );

  const chartData = subjectAccuracy.map((item) => ({
    ...item,
    shortLabel: SHORT_SUBJECT_LABELS[item.subject] || item.subject,
  }));

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="ink-card riso-enter relative overflow-hidden p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-8 -right-8 h-28 w-28 rounded-full bg-[#F6B91E] opacity-75 riso-overprint"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-4 right-8 h-16 w-16 rounded-full bg-[#E8337A] opacity-70 riso-overprint"
        />

        <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-bold tracking-[0.16em] uppercase text-[#1B43B8]">
              INKWELL ANALYTICS // PHASE 05
            </p>
            <h1
              className="mt-1 text-4xl leading-none font-extrabold tracking-tight uppercase sm:text-5xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              MASTERY DASHBOARD
            </h1>
            <p className="mt-2 text-sm font-medium text-[#172154]/85">
              Subject accuracy breakdown, Bot Battle record, and Mistake Vault
              progress for <strong>{profile.username || 'Player'}</strong>.
            </p>
          </div>

          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="riso-btn bg-[#FCF9F2] px-3.5 py-2 font-mono text-xs font-bold uppercase text-[#172154]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin riso-spin' : ''}`}
              aria-hidden="true"
            />
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </section>

      {/* KPI Press Cards */}
      <section
        aria-label="Player key metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="ink-card riso-enter p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold uppercase text-[#1B43B8]">
              Total XP
            </span>
            <Sparkles className="h-4 w-4 text-[#1B43B8]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-3xl font-extrabold tabular-nums">
            {profile.xp ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#172154]/75">
            Earned from trivia speed &amp; battle wins
          </p>
        </div>

        <div className="ink-card riso-enter p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold uppercase text-[#172154]">
              Daily Streak
            </span>
            <Flame className="h-4 w-4 text-[#B81D5B]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-3xl font-extrabold tabular-nums">
            {profile.streakCount ?? 0}d
          </p>
          <p className="mt-1 text-xs text-[#172154]/75">
            Consecutive UTC active days
          </p>
        </div>

        <div className="ink-card riso-enter p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold uppercase text-[#172154]">
              Bot Battles
            </span>
            <Swords className="h-4 w-4 text-[#1B43B8]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums">
            {wins}W - {losses}L - {ties}T
          </p>
          <p className="mt-1 font-mono text-xs font-bold text-[#1B43B8] tabular-nums">
            {winRate}% win rate ({totalMatches} matches)
          </p>
        </div>

        <div className="ink-card-cobalt riso-enter flex flex-col justify-between p-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold uppercase text-[#B81D5B]">
                Mistake Vault
              </span>
              <BookOpenCheck
                className="h-4 w-4 text-[#B81D5B]"
                aria-hidden="true"
              />
            </div>
            <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums">
              {activeMistakes} Active
            </p>
            <p className="mt-0.5 font-mono text-xs text-[#172154]/80 tabular-nums">
              {masteredMistakes} mastered
            </p>
          </div>
          <Link
            to="/mistakes"
            className="riso-btn mt-3 bg-[#F6B91E] px-3 py-1.5 font-mono text-[11px] font-bold uppercase text-[#172154]"
          >
            <span>Open Vault</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Recharts Subject Mastery Breakdown */}
      <section
        aria-labelledby="subject-mastery-heading"
        className="ink-card riso-enter p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#172154] pb-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[#1B43B8]" aria-hidden="true" />
            <h2
              id="subject-mastery-heading"
              className="text-2xl font-extrabold tracking-tight uppercase"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              SUBJECT MASTERY BREAKDOWN
            </h2>
          </div>
          <span className="border border-[#172154] bg-[#EFE8D8] px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums">
            {totalAttempted} TOTAL QUESTIONS
          </span>
        </div>

        {totalAttempted === 0 ? (
          <div className="mt-4 border-2 border-dashed border-[#172154]/50 bg-[#F7F2E7] p-5 text-center">
            <p className="font-mono text-xs font-bold uppercase text-[#172154]">
              No Subject Attempts Recorded Yet
            </p>
            <p className="mt-1 text-sm text-[#172154]/80">
              Complete a Bot Battle or Daily Brain Workout to populate your
              7-subject accuracy chart.
            </p>
            <Link
              to="/"
              className="riso-btn mt-4 bg-[#F6B91E] px-4 py-2 font-mono text-xs font-bold uppercase text-[#172154]"
            >
              Launch First Match
            </Link>
          </div>
        ) : null}

        <div className="mt-5 h-64 w-full min-w-0 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 12, left: -16, bottom: 8 }}
            >
              <CartesianGrid stroke="#172154" strokeOpacity={0.15} vertical={false} />
              <XAxis
                dataKey="shortLabel"
                tick={{ fill: '#172154', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: '#172154', strokeWidth: 2 }}
                tickLine={{ stroke: '#172154' }}
                interval={0}
              />
              <YAxis
                domain={[0, 100]}
                unit="%"
                tick={{ fill: '#172154', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: '#172154', strokeWidth: 2 }}
                tickLine={{ stroke: '#172154' }}
              />
              <Tooltip
                cursor={{ fill: '#F6B91E', fillOpacity: 0.18 }}
                content={<MasteryTooltip />}
              />
              <Bar
                dataKey="accuracy"
                radius={[2, 2, 0, 0]}
                isAnimationActive={!reducedMotion}
                animationDuration={250}
              >
                {chartData.map((entry, idx) => (
                  <Cell
                    key={entry.subject}
                    fill={RISO_BAR_COLORS[idx % RISO_BAR_COLORS.length]}
                    stroke="#172154"
                    strokeWidth={2}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Accessible 320px-safe breakdown table */}
        <div className="mt-5 overflow-x-auto border-2 border-[#172154]">
          <table className="w-full border-collapse text-left text-xs">
            <caption className="sr-only">
              Accuracy breakdown across all seven trivia subjects
            </caption>
            <thead className="border-b-2 border-[#172154] bg-[#EFE8D8] font-mono uppercase">
              <tr>
                <th scope="col" className="px-3 py-2 font-bold">
                  Subject
                </th>
                <th scope="col" className="px-3 py-2 text-right font-bold">
                  Correct
                </th>
                <th scope="col" className="px-3 py-2 text-right font-bold">
                  Attempted
                </th>
                <th scope="col" className="px-3 py-2 text-right font-bold">
                  Accuracy
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#172154]/20 bg-[#FCF9F2]">
              {subjectAccuracy.map((row) => (
                <tr key={row.subject}>
                  <th scope="row" className="px-3 py-2 font-semibold text-[#172154]">
                    {row.subject}
                  </th>
                  <td className="px-3 py-2 text-right font-mono tabular-nums">
                    {row.correct}
                  </td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums">
                    {row.attempted}
                  </td>
                  <td className="px-3 py-2 text-right font-mono font-bold text-[#1B43B8] tabular-nums">
                    {row.accuracy}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Sessions Ledger */}
      <section
        aria-labelledby="recent-sessions-heading"
        className="ink-card riso-enter p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#172154] pb-3">
          <h2
            id="recent-sessions-heading"
            className="text-2xl font-extrabold tracking-tight uppercase"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            RECENT SESSIONS
          </h2>
          <span className="font-mono text-xs font-bold uppercase text-[#172154]/75">
            LAST {recentSessions.length} RUNS
          </span>
        </div>

        {recentSessions.length === 0 ? (
          <div className="mt-4 border-2 border-dashed border-[#172154]/50 bg-[#F7F2E7] p-5 text-center">
            <p className="text-sm font-medium text-[#172154]/85">
              No completed quiz sessions yet. Your Bot Battle and Daily Workout
              logs will appear here.
            </p>
            <Link
              to="/"
              className="riso-btn mt-4 bg-[#1B43B8] px-4 py-2 font-mono text-xs font-bold uppercase text-[#FCF9F2]"
            >
              Go to Arena Setup
            </Link>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {recentSessions.map((session) => {
              const badge = getOutcomeBadge(session.outcome);
              const BadgeIcon = badge.icon;
              const isBotBattle = session.mode === 'bot_battle';
              const dateLabel = session.completedAt
                ? new Date(session.completedAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })
                : 'Recent';

              return (
                <li
                  key={session._id}
                  className="riso-row flex flex-wrap items-center justify-between gap-3 border-2 border-[#172154] bg-[#F7F2E7] p-3.5"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold uppercase text-[#1B43B8]">
                        {MODE_LABELS[session.mode] || session.mode}
                      </span>
                      <span className="border border-[#172154] bg-[#FCF9F2] px-2 py-0.5 font-mono text-[11px] font-bold">
                        {session.subject || 'Mixed'}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 border border-[#172154] px-2 py-0.5 font-mono text-[11px] font-bold uppercase ${badge.className}`}
                      >
                        <BadgeIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{badge.label}</span>
                      </span>
                    </div>

                    <p className="text-xs font-medium text-[#172154]/80 tabular-nums">
                      {isBotBattle ? (
                        <>
                          vs {session.botProfile?.name || 'Bot'}:{' '}
                          <strong>{session.playerScore}</strong> –{' '}
                          <strong>{session.botScore}</strong> pts
                        </>
                      ) : (
                        <>
                          Score: <strong>{session.playerScore}</strong> pts
                        </>
                      )}{' '}
                      · {session.correctCount}/{session.totalAnswered || session.roundCount}{' '}
                      correct
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 font-mono text-xs">
                    <span className="border border-[#172154] bg-[#F6B91E] px-2 py-1 font-bold text-[#172154] tabular-nums">
                      +{session.xpEarned || 0} XP
                    </span>
                    <span className="text-[11px] text-[#172154]/75">{dateLabel}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
