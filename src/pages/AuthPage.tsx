import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useI18n } from '../i18n/I18nContext';

type AuthMode = 'signin' | 'signup' | 'reset';

export const AuthPage: React.FC<{ initialMode?: AuthMode; isCallback?: boolean }> = ({
  initialMode = 'signin',
  isCallback = false,
}) => {
  const { lp } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    user,
    profile,
    loading,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
  } = useAuth();

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const nextParam = new URLSearchParams(location.search).get('next') || '/';

  // Redirect once authenticated (including after Google OAuth /auth/callback)
  useEffect(() => {
    if (!loading && user) {
      let target = nextParam;
      if (isCallback) {
        try {
          const saved = sessionStorage.getItem('tp_post_auth_redirect');
          if (saved) {
            target = saved;
            sessionStorage.removeItem('tp_post_auth_redirect');
          } else {
            target = profile?.role === 'admin' ? '/admin' : '/';
          }
        } catch {
          target = '/';
        }
      }
      navigate(target, { replace: true });
    }
  }, [isCallback, loading, navigate, nextParam, profile?.role, user]);

  if (isCallback) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center px-5 pt-28 text-center">
        <div className="glass max-w-md space-y-3 p-8" style={{ borderRadius: 24 }}>
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          <h1 className="font-display text-lg font-bold text-strong">
            Completing Google Sign-In...
          </h1>
          <p className="text-xs text-muted">
            Verifying your Supabase OAuth session and loading your TAKEPROFIT profile.
          </p>
        </div>
      </div>
    );
  }

  const handleGoogleClick = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setGoogleLoading(true);
    const res = await signInWithGoogle(nextParam || '/admin');
    if (!res.ok) {
      setErrorMsg(res.message || 'Unable to start Google Sign-In.');
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);

    if (mode === 'signin') {
      const res = await signInWithEmail(email, password);
      if (!res.ok) setErrorMsg(res.message || 'Invalid email or password.');
      else navigate(nextParam || '/', { replace: true });
    } else if (mode === 'signup') {
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters.');
        setSubmitting(false);
        return;
      }
      const res = await signUpWithEmail(email, password, fullName);
      if (!res.ok) setErrorMsg(res.message || 'Could not create account.');
      else setInfoMsg(res.message || 'Account created successfully!');
    } else {
      const res = await sendPasswordReset(email);
      if (!res.ok) setErrorMsg(res.message || 'Could not send password reset email.');
      else setInfoMsg(res.message || 'Password reset email sent!');
    }

    setSubmitting(false);
  };

  return (
    <div className="relative flex min-h-[85vh] items-center justify-center px-5 pb-16 pt-32">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="aurora aurora-soft" />
        <div className="grid-bg" />
      </div>

      <div className="glass relative w-full max-w-md p-7 sm:p-9" style={{ borderRadius: 28 }}>
        <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-brand/15 px-3 py-1 font-mono text-[11px] font-bold text-accent">
          <span className="h-2 w-2 rounded-full bg-[#00e676]" />
          TAKEPROFIT · SUPABASE AUTH
        </span>

        <h1 className="mt-4 font-display text-2xl font-extrabold text-strong sm:text-3xl">
          {mode === 'signin'
            ? 'Sign in to TAKEPROFIT'
            : mode === 'signup'
            ? 'Create Your Trader Account'
            : 'Reset Password'}
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          {mode === 'signin'
            ? 'Access your cTrader Algo licenses, saved progress, or Admin Console.'
            : mode === 'signup'
            ? 'Register with Google or Email to sync your account on takeprofit.cloud.'
            : 'Enter your account email and we will send a secure recovery link.'}
        </p>

        {/* Official Google OAuth Button */}
        {mode !== 'reset' && (
          <>
            <button
              type="button"
              disabled={googleLoading}
              onClick={handleGoogleClick}
              className="mt-6 flex w-full cursor-pointer items-center justify-center gap-3 rounded-2xl border border-tint/15 bg-white px-5 py-3 font-display text-sm font-bold text-[#0f172a] shadow-lg transition hover:bg-slate-100 disabled:opacity-60"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
                />
                <path
                  fill="#34A853"
                  d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09Z"
                />
                <path
                  fill="#EA4335"
                  d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
                />
              </svg>
              <span>{googleLoading ? 'Redirecting to Google...' : 'Continue with Google'}</span>
            </button>

            <div className="my-5 flex items-center gap-3">
              <span className="h-px flex-1 bg-line" />
              <span className="font-mono text-[11px] text-faint uppercase">or with email</span>
              <span className="h-px flex-1 bg-line" />
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-soft">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="NGUYEN DAT"
                className="w-full rounded-xl border border-tint/15 bg-bg/70 px-4 py-2.5 text-sm text-strong outline-none focus:border-accent"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-soft">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="trader@takeprofit.cloud"
              className="w-full rounded-xl border border-tint/15 bg-bg/70 px-4 py-2.5 text-sm text-strong outline-none focus:border-accent"
            />
          </div>

          {mode !== 'reset' && (
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-semibold text-soft">Password</label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('reset');
                      setErrorMsg(null);
                      setInfoMsg(null);
                    }}
                    className="cursor-pointer text-xs text-accent hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-tint/15 bg-bg/70 px-4 py-2.5 text-sm text-strong outline-none focus:border-accent"
              />
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-rose/40 bg-rose/10 px-3.5 py-2.5 text-xs text-rose">
              ⚠ {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="rounded-xl border border-[#00e676]/40 bg-[#00e676]/10 px-3.5 py-2.5 text-xs text-[#00e676]">
              ✓ {infoMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary w-full !py-3 !text-sm disabled:opacity-60"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'signin'
              ? 'Sign In →'
              : mode === 'signup'
              ? 'Create Account →'
              : 'Send Recovery Link →'}
          </button>
        </form>

        <div className="mt-6 border-t border-line pt-4 text-center text-xs text-muted">
          {mode === 'signin' ? (
            <>
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className="cursor-pointer font-semibold text-accent hover:underline"
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className="cursor-pointer font-semibold text-accent hover:underline"
              >
                Sign in
              </button>
            </>
          )}
          <div className="mt-3">
            <Link to={lp('/')} className="text-faint hover:text-soft">
              ← Back to takeprofit.cloud
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
