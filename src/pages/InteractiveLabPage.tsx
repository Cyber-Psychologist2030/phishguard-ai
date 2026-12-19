import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Link2, MailSearch, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { CyberBackdrop } from '../components/home/CyberBackdrop';
import { HomeUrlDemo } from '../components/home/HomeUrlDemo';
import { HomeEmailDemo } from '../components/home/HomeEmailDemo';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';

type LabTab = 'both' | 'url' | 'email';

export function InteractiveLabPage() {
  const { profile } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState<LabTab>(
    initialParam === 'url' || initialParam === 'email' ? initialParam : 'both',
  );

  useEffect(() => {
    const param = searchParams.get('tab');
    if (param === 'url' || param === 'email') {
      setActiveTab(param);
    } else {
      setActiveTab('both');
    }
  }, [searchParams]);

  const handleTabChange = (tab: LabTab) => {
    setActiveTab(tab);
    if (tab === 'both') {
      searchParams.delete('tab');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ tab }, { replace: true });
    }
  };

  const primaryHref = profile ? '/app' : '/auth';

  return (
    <div className="relative min-h-screen overflow-x-clip text-slate-900 dark:text-slate-100">
      <CyberBackdrop />

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-[#1B2C47]/90 dark:bg-[#050B16]/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
          <Link to="/" className="whitespace-nowrap shrink-0">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex dark:text-slate-300">
            <Link to="/" className="transition-colors hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0">
              Home
            </Link>
            <button
              type="button"
              onClick={() => handleTabChange('url')}
              className={cn(
                'transition-colors whitespace-nowrap shrink-0',
                activeTab === 'url'
                  ? 'text-cyan-700 dark:text-cyan-400'
                  : 'hover:text-slate-900 dark:hover:text-white',
              )}
            >
              URL Preview
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('email')}
              className={cn(
                'transition-colors whitespace-nowrap shrink-0',
                activeTab === 'email'
                  ? 'text-cyan-700 dark:text-cyan-400'
                  : 'hover:text-slate-900 dark:hover:text-white',
              )}
            >
              Email Preview
            </button>
            <Link to="/app/url-checker" className="transition-colors hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0">
              Full Scanner
            </Link>
          </nav>

          <Link
            to={primaryHref}
            className="inline-flex h-9 items-center justify-center rounded-lg bg-cyan-600 px-4 text-xs font-medium text-white transition-colors hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400 whitespace-nowrap shrink-0"
          >
            {profile ? 'Open Workspace' : 'Sign In'}
          </Link>
        </div>
      </header>

      <main className="pb-20">
        {/* Compact Lab Header */}
        <section className="mx-auto max-w-6xl px-5 pb-6 pt-10 sm:px-8 lg:pt-14">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-cyan-700 dark:text-slate-400 dark:hover:text-cyan-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>

          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-xs font-medium text-cyan-700 dark:text-cyan-400">
                No account required · Local browser sandbox
              </p>
              <h1
                className="font-display font-bold tracking-tight text-slate-900 dark:text-white"
                style={{ fontSize: 'clamp(1.9rem, 3.5vw, 2.85rem)', textWrap: 'balance' }}
              >
                Interactive Phishing Demo Lab
              </h1>
              <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                Test all four illustrative sample URLs and three fictional email scenarios—or paste
                your own text and links safely. Everything runs in temporary browser memory without
                opening links or sending data anywhere.
              </p>
            </div>

            {/* Segmented View Control */}
            <div
              role="tablist"
              aria-label="Choose interactive preview"
              className="inline-flex items-center gap-1 self-start rounded-xl border border-slate-200 bg-white/85 p-1 dark:border-[#1B2C47] dark:bg-[#0B1526]/85"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'both'}
                onClick={() => handleTabChange('both')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap',
                  activeTab === 'both'
                    ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white',
                )}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Both Demos
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'url'}
                onClick={() => handleTabChange('url')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap',
                  activeTab === 'url'
                    ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white',
                )}
              >
                <Link2 className="h-3.5 w-3.5" />
                URL Scanner
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'email'}
                onClick={() => handleTabChange('email')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap',
                  activeTab === 'email'
                    ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white',
                )}
              >
                <MailSearch className="h-3.5 w-3.5" />
                Email Checker
              </button>
            </div>
          </div>
        </section>

        {/* Dedicated interactive previews */}
        {(activeTab === 'both' || activeTab === 'url') && <HomeUrlDemo />}
        {(activeTab === 'both' || activeTab === 'email') && <HomeEmailDemo />}

        {/* Next Step Callout */}
        <section className="mx-auto mt-4 max-w-6xl px-5 sm:px-8">
          <div className="pg-glass flex flex-col gap-5 rounded-2xl border border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8 dark:border-[#1B2C47]">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Want to save scan history and track trends?
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Sign in to use the full Email Scanner (with .eml file upload), URL Checker,
                analytics dashboard, and assistant—stored locally in your browser.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/app/url-checker"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-cyan-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400 whitespace-nowrap"
              >
                Full URL Checker
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/app/email-scanner"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white/80 px-4 text-xs font-semibold text-slate-900 transition-colors hover:border-cyan-500/60 dark:border-[#243857] dark:bg-[#081224] dark:text-white whitespace-nowrap"
              >
                Full Email Scanner
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/80 bg-white/70 py-8 dark:border-[#1B2C47] dark:bg-[#050B16]/85">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-xs text-slate-500 sm:flex-row sm:px-8 dark:text-slate-400">
          <BrandLogo />
          <p>Demonstration scans run locally in temporary browser memory.</p>
          <Link to="/" className="hover:text-cyan-600 dark:hover:text-cyan-400">
            Return to Homepage
          </Link>
        </div>
      </footer>
    </div>
  );
}
