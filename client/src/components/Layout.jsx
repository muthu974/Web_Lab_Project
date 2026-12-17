import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BarChart3,
  BookOpenCheck,
  Flame,
  LogOut,
  Menu,
  PenTool,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Arena', icon: Swords, end: true },
  { to: '/dashboard', label: 'Dashboard', icon: BarChart3, end: false },
  { to: '/mistakes', label: 'Mistake Vault', icon: BookOpenCheck, end: false },
  { to: '/create', label: 'Custom Lab', icon: PenTool, end: false },
];

function NavLinks({ onNavigate }) {
  return (
    <ul className="space-y-2">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `riso-row flex items-center gap-3 border-2 border-[#172154] px-3 py-2.5 text-sm font-bold ${
                  isActive
                    ? 'bg-[#172154] text-[#FCF9F2] shadow-[3px_3px_0_#E8337A]'
                    : 'bg-[#FCF9F2] text-[#172154]'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          </li>
        );
      })}
    </ul>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileNavOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMobileNavOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileNavOpen]);

  const xp = user?.xp ?? 0;
  const streak = user?.streakCount ?? 0;
  const username = user?.username || 'Player';

  return (
    <div className="min-h-screen bg-[#F7F2E7] text-[#172154] selection:bg-[#F6B91E] selection:text-[#172154]">
      {/* Registration strip */}
      <div className="border-b-2 border-[#172154] bg-[#EFE8D8]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-1.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] font-bold tracking-wider uppercase">
            <span className="inline-flex shrink-0 items-center" aria-hidden="true">
              <span className="inline-block h-2.5 w-2.5 rounded-full border border-[#172154] bg-[#E8337A]" />
              <span className="inline-block h-2.5 w-2.5 -ml-1 rounded-full border border-[#172154] bg-[#1B43B8] riso-overprint" />
              <span className="inline-block h-2.5 w-2.5 -ml-1 rounded-full border border-[#172154] bg-[#F6B91E] riso-overprint" />
            </span>
            <span className="truncate">INKWELL PRESS // BRAINBLITZ</span>
          </div>
          <span className="shrink-0 border border-[#172154] bg-[#FCF9F2] px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-[#172154]">
            STUDIO EDITION
          </span>
        </div>
      </div>

      {/* Mobile Top Bar (< lg) */}
      <header className="sticky top-0 z-30 border-b-2 border-[#172154] bg-[#FCF9F2] lg:hidden">
        <div className="flex items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={
                mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'
              }
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-nav-drawer"
              className="riso-btn h-9 w-9 shrink-0 bg-[#F6B91E] p-0 text-[#172154]"
            >
              {mobileNavOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <span
              className="truncate text-2xl leading-none font-extrabold tracking-tight uppercase"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              BRAINBLITZ
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-bold">
            <span
              className="inline-flex items-center gap-1 border border-[#172154] bg-[#F6B91E] px-2 py-1 text-[#172154] tabular-nums"
              title="Daily streak"
            >
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{streak}d</span>
            </span>
            <span
              className="inline-flex items-center gap-1 border border-[#172154] bg-[#1B43B8] px-2 py-1 text-[#FCF9F2] tabular-nums"
              title="Total XP"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{xp} XP</span>
            </span>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <div
            id="mobile-nav-drawer"
            className="riso-enter border-t-2 border-[#172154] bg-[#F7F2E7] px-3 py-4 sm:px-5"
          >
            <div className="mb-3 flex items-center justify-between gap-2 border-2 border-[#172154] bg-[#FCF9F2] px-3 py-2">
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-bold uppercase text-[#1B43B8]">
                  Signed in
                </p>
                <p className="truncate text-sm font-bold">{username}</p>
              </div>
              <button
                type="button"
                onClick={logout}
                className="riso-btn shrink-0 bg-[#EFE8D8] px-2.5 py-1.5 font-mono text-xs font-bold uppercase text-[#172154]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign Out
              </button>
            </div>

            <nav aria-label="Mobile navigation">
              <NavLinks onNavigate={() => setMobileNavOpen(false)} />
            </nav>
          </div>
        )}
      </header>

      {/* Main Responsive Shell */}
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-3 py-4 sm:px-6 lg:flex-row lg:items-start lg:py-7">
        {/* Desktop Left Navigation Rail */}
        <aside className="hidden lg:sticky lg:top-6 lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:gap-5">
          <div className="ink-card relative overflow-hidden p-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 -right-6 h-20 w-20 rounded-full bg-[#F6B91E] opacity-80 riso-overprint"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-3 right-3 h-12 w-12 rounded-full bg-[#E8337A] opacity-75 riso-overprint"
            />

            <p className="relative font-mono text-[11px] font-bold tracking-[0.16em] uppercase text-[#1B43B8]">
              PRESS DESK
            </p>
            <p
              className="relative mt-0.5 text-4xl leading-none font-extrabold tracking-tight uppercase"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              BRAINBLITZ
            </p>
            <p className="relative mt-1.5 text-xs font-medium text-[#172154]/80">
              Bot Battles &amp; Mistake Vault
            </p>
          </div>

          <div className="ink-card p-4">
            <div className="border-b-2 border-[#172154] pb-3">
              <p className="font-mono text-[11px] font-bold tracking-wider uppercase text-[#1B43B8]">
                Player Card
              </p>
              <p className="mt-0.5 truncate text-base font-bold">{username}</p>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-xs font-bold">
              <div className="border-2 border-[#172154] bg-[#1B43B8] p-2 text-[#FCF9F2]">
                <p className="text-[10px] tracking-wider uppercase text-[#FCF9F2]/85">
                  Total XP
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-sm tabular-nums">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{xp}</span>
                </p>
              </div>

              <div className="border-2 border-[#172154] bg-[#F6B91E] p-2 text-[#172154]">
                <p className="text-[10px] tracking-wider uppercase text-[#172154]/85">
                  Streak
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-sm tabular-nums">
                  <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{streak}d</span>
                </p>
              </div>
            </div>
          </div>

          <nav aria-label="Primary navigation" className="ink-card-cobalt p-4">
            <p className="mb-3 font-mono text-[11px] font-bold tracking-wider uppercase text-[#172154]/75">
              Studio Sections
            </p>
            <NavLinks />

            <div className="mt-4 border-t-2 border-dashed border-[#172154]/30 pt-4">
              <button
                type="button"
                onClick={logout}
                className="riso-btn w-full bg-[#EFE8D8] px-3 py-2 font-mono text-xs font-bold uppercase text-[#172154]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign Out
              </button>
            </div>
          </nav>
        </aside>

        {/* Main Content Area */}
        <main id="main-content" className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
