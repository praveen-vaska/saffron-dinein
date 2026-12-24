import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Mail, Lock, User, Phone, KeyRound } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';
import type { UserProfile } from '../types/restaurant';

type AuthMode = 'login' | 'register' | 'forgot';

export function AuthModal() {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    setSessionUser,
    signInWithGoogle,
    showToast,
  } = useApp();

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [demoCodeHint, setDemoCodeHint] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetState = () => {
    setError(null);
    setResetSent(false);
    setDemoCodeHint(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await apiFetch<{ token: string; user: UserProfile }>(
          '/api/auth/login',
          {
            method: 'POST',
            body: JSON.stringify({ email, password }),
          }
        );
        setSessionUser(res.user, res.token);
        showToast(`Welcome back, ${res.user.name}`);
        setIsAuthModalOpen(false);
      } else if (mode === 'register') {
        const res = await apiFetch<{ token: string; user: UserProfile }>(
          '/api/auth/register',
          {
            method: 'POST',
            body: JSON.stringify({ name, email, phone, password }),
          }
        );
        setSessionUser(res.user, res.token);
        showToast('Account created. Welcome to Saffron & Ember.');
        setIsAuthModalOpen(false);
      } else if (mode === 'forgot') {
        if (!resetSent) {
          const res = await apiFetch<{ message: string; demoResetCode?: string }>(
            '/api/auth/forgot-password',
            {
              method: 'POST',
              body: JSON.stringify({ email }),
            }
          );
          setResetSent(true);
          if (res.demoResetCode) {
            setDemoCodeHint(res.demoResetCode);
          }
          showToast(res.message, 'info');
        } else {
          await apiFetch('/api/auth/reset-password', {
            method: 'POST',
            body: JSON.stringify({ email, resetCode, newPassword: password }),
          });
          showToast('Password updated. Please sign in.');
          setMode('login');
          setResetSent(false);
          setPassword('');
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setLoading(true);
    const signed = await signInWithGoogle();
    setLoading(false);
    if (signed) {
      setIsAuthModalOpen(false);
    }
  };

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsAuthModalOpen(false)}
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-md rounded-2xl bg-elevated border border-edge p-6 sm:p-8 shadow-[var(--shadow-elevated)] z-10"
          >
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(false)}
              aria-label="Close sign in dialog"
              className="absolute top-5 right-5 p-2 rounded-lg text-ink-secondary hover:text-ink hover:bg-surface transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h2
              id="auth-modal-title"
              className="font-display text-2xl font-bold text-ink"
            >
              {mode === 'login' && 'Welcome Back'}
              {mode === 'register' && 'Create Guest Account'}
              {mode === 'forgot' && 'Reset Your Password'}
            </h2>
            <p className="text-sm text-ink-secondary mt-1">
              {mode === 'login' && 'Sign in to track orders, save addresses, and manage reservations.'}
              {mode === 'register' && 'Join Saffron & Ember for faster checkout and personalized tables.'}
              {mode === 'forgot' && 'Enter your email to generate a secure password reset code.'}
            </p>

            {/* Google Sign-In */}
            <button
              type="button"
              onClick={handleGoogle}
              disabled={loading}
              className="w-full mt-5 py-2.5 px-4 rounded-lg bg-white text-[#171717] border border-edge text-sm font-semibold flex items-center justify-center gap-2.5 hover:bg-neutral-100 transition-colors disabled:opacity-60 shadow-xs"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                />
              </svg>
              Continue with Google
            </button>

            <div className="relative my-5 flex items-center justify-center">
              <span className="border-t border-edge w-full" />
              <span className="px-3 text-xs text-ink-faint bg-elevated whitespace-nowrap">
                or with email
              </span>
              <span className="border-t border-edge w-full" />
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-[var(--toast-error-bg)] border border-[var(--toast-error-border)] text-xs text-[var(--toast-error-text)]">
                {error}
              </div>
            )}

            {demoCodeHint && (
              <div className="mb-4 p-3 rounded-lg bg-saffron/10 border border-saffron/40 text-xs text-saffron">
                Development Reset Code: <strong className="font-mono">{demoCodeHint}</strong>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <>
                  <div>
                    <label htmlFor="auth-name" className="block text-xs font-medium text-ink-secondary mb-1">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="auth-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Aarav Mehta"
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="auth-phone" className="block text-xs font-medium text-ink-secondary mb-1">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="auth-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98490 11223"
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-ink-secondary mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
                  />
                </div>
              </div>

              {mode === 'forgot' && resetSent && (
                <div>
                  <label htmlFor="auth-reset-code" className="block text-xs font-medium text-ink-secondary mb-1">
                    Reset Code
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-reset-code"
                      type="text"
                      required
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      placeholder="8-character code"
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-input border border-edge-strong text-sm font-mono text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
                    />
                  </div>
                </div>
              )}

              {(mode !== 'forgot' || resetSent) && (
                <div>
                  <label htmlFor="auth-password" className="block text-xs font-medium text-ink-secondary mb-1">
                    {mode === 'forgot' ? 'New Password' : 'Password'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-password"
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
                    />
                  </div>
                </div>
              )}

              <motion.button
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-semibold hover:brightness-110 transition-all disabled:opacity-60"
              >
                {loading
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In'
                  : mode === 'register'
                  ? 'Create Account'
                  : resetSent
                  ? 'Update Password'
                  : 'Send Reset Code'}
              </motion.button>
            </form>

            <div className="mt-5 flex items-center justify-between text-xs text-ink-secondary">
              {mode === 'login' ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      resetState();
                      setMode('forgot');
                    }}
                    className="hover:text-ink transition-colors"
                  >
                    Forgot password?
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetState();
                      setMode('register');
                    }}
                    className="text-saffron font-medium hover:underline"
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    resetState();
                    setMode('login');
                  }}
                  className="text-saffron font-medium hover:underline"
                >
                  Back to Sign In
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
