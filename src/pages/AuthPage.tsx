import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { Button, Input, Surface } from '../components/ui/primitives';
import { useAuth } from '../context/AuthContext';
import { getLocalUserCount } from '../lib/localStore';
import { assetPath, GENERATED_ASSETS } from '../lib/utils';

export function AuthPage() {
  const { profile, loading, signIn, register } = useAuth();
  const hasExistingAccounts = getLocalUserCount() > 0;
  const [mode, setMode] = useState<'login' | 'register'>(
    hasExistingAccounts ? 'login' : 'register',
  );
  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && profile) {
      navigate('/app', { replace: true });
    }
  }, [profile, loading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSubmitting(true);
    try {
      if (mode === 'register') {
        await register({ fullName, email, password, organization });
      } else {
        await signIn(email, password);
      }
      navigate('/app');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to continue.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FB] text-slate-900 dark:bg-[#060D1A] dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white px-5 py-4 dark:border-[#1B2C47] dark:bg-[#060D1A] sm:px-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link to="/">
            <BrandLogo />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center px-5 py-12 sm:px-8">
        <div className="grid w-full items-stretch gap-8 lg:grid-cols-12">
          <Surface className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-6">
            <div className="mb-6 inline-flex w-fit rounded-lg bg-slate-100 p-1 dark:bg-[#08101E]">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setLocalError(null);
                }}
                className={`rounded-md px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-cyan-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setLocalError(null);
                }}
                className={`rounded-md px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-cyan-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="space-y-1.5">
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                {mode === 'register' ? 'Create your local account' : 'Sign in to PhishGuard AI'}
              </h1>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {mode === 'register'
                  ? hasExistingAccounts
                    ? 'Saved in your browser storage—no external database or API keys required.'
                    : 'Saved in your browser storage. Sign up with your email to get started.'
                  : 'Enter your local email and password stored on this browser.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === 'register' && (
                <>
                  <div className="space-y-1.5">
                    <label htmlFor="auth-name" className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      Full Name
                    </label>
                    <Input
                      id="auth-name"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alex Rivera"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="auth-org" className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      Organization (optional)
                    </label>
                    <Input
                      id="auth-org"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Team or company"
                    />
                  </div>
                </>
              )}

              <div className="space-y-1.5">
                <label htmlFor="auth-email" className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Email Address
                </label>
                <Input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="auth-password" className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Password
                </label>
                <Input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'At least 6 characters' : 'Enter your password'}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                />
              </div>

              {localError && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">
                  {localError}
                </div>
              )}

              <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === 'register' ? 'Create Account & Enter' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-7 space-y-2 border-t border-slate-200 pt-5 text-xs text-slate-500 dark:border-[#1B2C47] dark:text-slate-400">
              {[
                'Runs 100% in your browser via localStorage',
                'Zero environment variables or external database needed',
                'Passwords are stored as salted SHA-256 hashes (not plaintext)',
              ].map((item) => (
                <p key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-cyan-600 dark:text-cyan-400" />
                  <span>{item}</span>
                </p>
              ))}
            </div>
          </Surface>

          <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-[#08101E] lg:col-span-6 lg:block dark:border-[#1B2C47]">
            <div className="relative h-full">
              <img
                src={assetPath(GENERATED_ASSETS.heroSoc)}
                alt="PhishGuard AI layered security shields"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060D1A]/90 via-[#060D1A]/30 to-transparent" />
              <div className="absolute bottom-8 left-8 right-8 text-white">
                <h2 className="font-display text-xl font-semibold">
                  Instant local-first phishing defense
                </h2>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  Analyze emails and URLs, review charts, complete awareness quizzes, and manage
                  users inside your own browser—ready for GitHub Pages with zero setup.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
