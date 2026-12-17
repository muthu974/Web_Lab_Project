import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Bot,
  BookOpenCheck,
  Eye,
  EyeOff,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const isRegister = mode === 'register';

  function handleModeSwitch(nextMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    setError(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    const trimmedUsername = username.trim();

    if (isRegister && (trimmedUsername.length < 2 || trimmedUsername.length > 30)) {
      setError({
        message: 'Username must be between 2 and 30 characters.',
        hint: 'Pick a short studio handle you want displayed on scoreboards.',
      });
      return;
    }

    if (!trimmedEmail) {
      setError({
        message: 'Email address is required.',
        hint: 'Enter the email associated with your BrainBlitz account.',
      });
      return;
    }

    if (password.length < 6) {
      setError({
        message: 'Password must be at least 6 characters.',
        hint: 'Use at least 6 characters to keep your player vault secure.',
      });
      return;
    }

    setSubmitting(true);
    try {
      if (isRegister) {
        await register({
          username: trimmedUsername,
          email: trimmedEmail,
          password,
        });
      } else {
        await login({
          email: trimmedEmail,
          password,
        });
      }
      navigate('/', { replace: true });
    } catch (err) {
      const status = err.response?.status;
      const serverMessage = err.response?.data?.error || err.response?.data?.message;

      let hint = 'Verify your details and try again.';
      if (!err.response || status >= 500) {
        hint =
          'Ensure the Express API (:5000) and MongoDB are running, then retry.';
      } else if (status === 401) {
        hint = 'Double-check your email and password, or switch to Create Account.';
      } else if (status === 409) {
        hint = 'Try signing in with that email, or pick a different username.';
      }

      setError({
        message: serverMessage || err.message || 'Authentication failed.',
        hint,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F2E7] text-[#172154] selection:bg-[#F6B91E] selection:text-[#172154]">
      {/* Registration strip */}
      <div className="border-b-2 border-[#172154] bg-[#EFE8D8]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 font-mono text-xs font-bold tracking-wider uppercase">
            <span className="inline-flex shrink-0 items-center" aria-hidden="true">
              <span className="inline-block h-2.5 w-2.5 rounded-full border border-[#172154] bg-[#E8337A]" />
              <span className="inline-block h-2.5 w-2.5 -ml-1 rounded-full border border-[#172154] bg-[#1B43B8] riso-overprint" />
              <span className="inline-block h-2.5 w-2.5 -ml-1 rounded-full border border-[#172154] bg-[#F6B91E] riso-overprint" />
            </span>
            <span className="truncate">INKWELL PRESS // PLAYER ACCESS</span>
          </div>
          <span className="shrink-0 border border-[#172154] bg-[#F6B91E] px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-[#172154]">
            EDITION 01
          </span>
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:py-12">
        {/* Editorial Intro Column */}
        <section className="ink-card riso-enter relative overflow-hidden p-6 lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-8 -right-8 h-32 w-32 rounded-full bg-[#F6B91E] opacity-80 riso-overprint"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-10 h-20 w-20 rounded-full bg-[#E8337A] opacity-75 riso-overprint"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-14 -right-2 h-16 w-16 rounded-full bg-[#1B43B8] opacity-70 riso-overprint"
          />

          <div className="relative z-10">
            <p className="font-mono text-xs font-bold tracking-[0.18em] uppercase text-[#1B43B8]">
              MERN TRIVIA STUDIO
            </p>
            <h1
              className="mt-1 text-5xl leading-none font-extrabold tracking-tight uppercase sm:text-6xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              BRAINBLITZ
            </h1>
            <p className="mt-3 text-sm leading-relaxed font-medium text-[#172154]/85">
              Enter the risograph trivia press. Challenge adaptive AI opponents,
              build daily streaks, and turn missed questions into mastery.
            </p>
          </div>

          <ul className="relative z-10 mt-6 space-y-3 border-t-2 border-[#172154] pt-5 text-sm">
            <li className="flex items-start gap-2.5">
              <Bot className="mt-0.5 h-4 w-4 shrink-0 text-[#1B43B8]" aria-hidden="true" />
              <span>
                <strong>Bot Battles:</strong> Race Rookie, Speedster, or Professor
                Bot across 7 subjects.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Sparkles
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B81D5B]"
                aria-hidden="true"
              />
              <span>
                <strong>Daily Brain Workout:</strong> Adaptive 10-question sets
                targeting weak subjects.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <BookOpenCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[#172154]"
                aria-hidden="true"
              />
              <span>
                <strong>Mistake Vault:</strong> Every miss is saved with explanations
                until mastered.
              </span>
            </li>
          </ul>
        </section>

        {/* Auth Form Card */}
        <section
          aria-labelledby="auth-heading"
          className="ink-card-cobalt riso-enter p-6 sm:p-8 lg:col-span-7"
        >
          {/* Mode Toggle */}
          <div
            role="group"
            aria-label="Authentication mode"
            className="grid grid-cols-2 gap-3"
          >
            <button
              type="button"
              onClick={() => handleModeSwitch('login')}
              aria-pressed={!isRegister}
              className={`riso-btn px-3 py-2.5 font-mono text-xs font-bold uppercase ${
                !isRegister
                  ? 'bg-[#172154] text-[#FCF9F2]'
                  : 'bg-[#F7F2E7] text-[#172154]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('register')}
              aria-pressed={isRegister}
              className={`riso-btn px-3 py-2.5 font-mono text-xs font-bold uppercase ${
                isRegister
                  ? 'bg-[#172154] text-[#FCF9F2]'
                  : 'bg-[#F7F2E7] text-[#172154]'
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="mt-6 border-b-2 border-[#172154] pb-3">
            <h2
              id="auth-heading"
              className="text-3xl leading-none font-extrabold tracking-tight uppercase"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {isRegister ? 'CREATE PLAYER PASS' : 'PLAYER SIGN IN'}
            </h2>
            <p className="mt-1 text-sm text-[#172154]/80">
              {isRegister
                ? 'Register a new BrainBlitz profile to track XP, streaks, and bot wins.'
                : 'Sign in with your email and password to resume your streak.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 border-2 border-[#172154] bg-[#EFE8D8] p-3.5 text-[#172154]"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#B81D5B]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold">{error.message}</p>
                  {error.hint && (
                    <p className="mt-1 text-xs text-[#172154]/80">{error.hint}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            {isRegister && (
              <div>
                <label
                  htmlFor="auth-username"
                  className="block font-mono text-xs font-bold tracking-wider uppercase"
                >
                  Username
                </label>
                <input
                  id="auth-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  minLength={2}
                  maxLength={30}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. inkwell_ace"
                  className="mt-1.5 w-full border-2 border-[#172154] bg-[#FCF9F2] px-3.5 py-2.5 text-sm font-medium text-[#172154] placeholder:text-[#172154]/45"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block font-mono text-xs font-bold tracking-wider uppercase"
              >
                Email Address
              </label>
              <input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="player@brainblitz.dev"
                className="mt-1.5 w-full border-2 border-[#172154] bg-[#FCF9F2] px-3.5 py-2.5 text-sm font-medium text-[#172154] placeholder:text-[#172154]/45"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block font-mono text-xs font-bold tracking-wider uppercase"
              >
                Password
              </label>
              <div className="relative mt-1.5 flex items-center">
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full border-2 border-[#172154] bg-[#FCF9F2] py-2.5 pr-11 pl-3.5 text-sm font-medium text-[#172154] placeholder:text-[#172154]/45"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 inline-flex h-8 w-8 items-center justify-center border border-[#172154] bg-[#EFE8D8] text-[#172154]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="riso-btn mt-2 w-full bg-[#F6B91E] px-4 py-3 font-mono text-sm font-bold uppercase text-[#172154]"
            >
              {submitting ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin riso-spin"
                    aria-hidden="true"
                  />
                  <span>
                    {isRegister ? 'Creating Account...' : 'Signing In...'}
                  </span>
                </>
              ) : (
                <>
                  <span>
                    {isRegister ? 'Create Account & Enter Arena' : 'Sign In to Arena'}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
