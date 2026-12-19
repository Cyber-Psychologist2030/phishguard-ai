import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Link2,
  MailSearch,
  Menu,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { CyberBackdrop } from '../components/home/CyberBackdrop';
import { HeroShieldVisual } from '../components/home/HeroShieldVisual';
import { HomeComparison } from '../components/home/HomeComparison';
import { HomeQuiz } from '../components/home/HomeQuiz';
import {
  HomeFaq,
  HomeFeaturesShowcase,
  HomeSecurityTips,
  HomeThreatAwareness,
  HomeWorkflow,
} from '../components/home/HomeAwarenessAndInfo';
import { useAuth } from '../context/AuthContext';

type PolicyModalType = 'about' | 'privacy' | 'terms' | null;

const POLICY_COPY: Record<Exclude<PolicyModalType, null>, { title: string; body: string[] }> = {
  about: {
    title: 'About PhishGuard AI',
    body: [
      'PhishGuard AI is an educational and defensive cybersecurity web application built to help everyday users inspect suspicious emails, examine unfamiliar links, and learn how to recognize phishing tactics.',
      'All analysis tools and training modules run directly inside your browser using structured heuristics and local storage—requiring no external database, API keys, or cloud account setup.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    body: [
      'Homepage URL and email demonstrations execute locally in temporary browser memory and are not sent to external servers or third-party trackers.',
      'When you create a local account inside PhishGuard AI, your profile, scan history, quiz progress, rewards, and notifications are stored strictly inside your browser\'s localStorage. Passwords are stored using salted SHA-256 hashing via Web Crypto.',
      'You can export a JSON backup or clear all stored local data anytime from Settings or the Admin Dashboard.',
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    body: [
      'PhishGuard AI provides heuristic phishing indicators and educational guidance for defensive awareness only. Automated risk scores are informational and do not guarantee protection against every threat.',
      'Always verify unexpected financial, credential, or attachment requests independently through official channels before taking action. Never intentionally submit sensitive secrets you do not want stored in your browser.',
    ],
  },
};

export function LandingPage() {
  const { profile } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [policyModal, setPolicyModal] = useState<PolicyModalType>(null);

  const primaryHref = profile ? '/app' : '/auth';

  return (
    <div className="relative min-h-screen overflow-x-clip text-slate-900 dark:text-slate-100">
      <CyberBackdrop />

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-[#1B2C47]/90 dark:bg-[#050B16]/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
          <Link to="/" className="whitespace-nowrap shrink-0">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex dark:text-slate-300">
            <Link to="/demo" className="transition-colors hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0">
              Demo Lab
            </Link>
            <a href="#how-it-works" className="transition-colors hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0">
              How It Works
            </a>
            <a href="#threats" className="transition-colors hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0">
              Threats
            </a>
            <a href="#quiz" className="transition-colors hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0">
              Quiz
            </a>
            <a href="#faq" className="transition-colors hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={primaryHref}
              className="hidden h-9 items-center justify-center rounded-lg bg-cyan-600 px-4 text-xs font-medium text-white transition-colors hover:bg-cyan-500 sm:inline-flex dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400 whitespace-nowrap shrink-0"
            >
              {profile ? 'Open Workspace' : 'Sign In'}
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden dark:border-[#1B2C47] dark:text-slate-200"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav className="border-t border-slate-200 bg-white/95 px-5 py-4 md:hidden dark:border-[#1B2C47] dark:bg-[#060D1A]/95">
            <div className="flex flex-col space-y-2 text-sm font-medium">
              <Link
                to="/demo"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-cyan-700 hover:bg-slate-100 dark:text-cyan-400 dark:hover:bg-[#0B1526]"
              >
                Interactive Demo Lab
              </Link>
              {[
                { href: '#how-it-works', label: 'How It Works' },
                { href: '#threats', label: 'Threats' },
                { href: '#quiz', label: 'Quiz' },
                { href: '#faq', label: 'FAQ' },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#0B1526]"
                >
                  {item.label}
                </a>
              ))}
              <Link
                to={primaryHref}
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 inline-flex h-11 items-center justify-center rounded-lg bg-cyan-600 px-4 text-sm font-medium text-white dark:bg-cyan-500 dark:text-slate-950"
              >
                {profile ? 'Open Workspace' : 'Sign In'}
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* 1. Hero Section */}
        <section className="mx-auto max-w-6xl px-5 pb-16 pt-12 sm:px-8 lg:pb-20 lg:pt-16">
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="pg-animate-enter flex flex-col justify-center space-y-6 lg:col-span-6">
              <p className="text-xs font-medium text-cyan-700 dark:text-cyan-400">
                Email inspection · Safe URL analysis · Awareness training
              </p>

              <h1
                className="font-display font-bold leading-[1.06] tracking-tight text-slate-900 dark:text-white"
                style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.65rem)', textWrap: 'balance' }}
              >
                Stay Ahead of Every Phishing Threat.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                Protect your digital world with intelligent email analysis, suspicious URL
                detection, and AI-powered cybersecurity insights.
              </p>

              <p className="max-w-xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                PhishGuard AI inspects sender headers, lookalike domains, deceptive links, and
                social engineering patterns—all right inside your browser without automatically
                opening untrusted websites.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/app/url-checker"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-cyan-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400 whitespace-nowrap"
                >
                  <Link2 className="h-4 w-4" />
                  Scan a URL
                </Link>
                <Link
                  to="/app/email-scanner"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/80 px-6 text-sm font-semibold text-slate-900 transition-colors hover:border-cyan-500/60 hover:bg-white dark:border-[#243857] dark:bg-[#0B1526]/80 dark:text-white dark:hover:bg-[#101E35] whitespace-nowrap"
                >
                  <MailSearch className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                  Analyze an Email
                </Link>
              </div>
            </div>

            <div className="pg-animate-enter lg:col-span-6">
              <HeroShieldVisual />
            </div>
          </div>

          {/* Supported Capabilities Strip */}
          <div className="mt-14 grid grid-cols-2 gap-6 border-t border-slate-200/80 pt-8 md:grid-cols-4 dark:border-[#1B2C47]">
            <div>
              <p className="font-mono text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
                0–100 Score
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                Weighted indicators with plain-language evidence
              </p>
            </div>
            <div>
              <p className="font-mono text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
                SPF · DKIM · DMARC
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                Sender domain and header alignment checks
              </p>
            </div>
            <div>
              <p className="font-mono text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
                Browser-Local
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                No external accounts or API keys needed
              </p>
            </div>
            <div>
              <p className="font-mono text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
                6 Modules
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                Interactive awareness lessons & quizzes
              </p>
            </div>
          </div>
        </section>

        {/* 2. Dedicated Interactive Demo Lab Launcher */}
        <section className="border-t border-slate-200/80 py-20 dark:border-[#16243B]">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-medium text-cyan-700 dark:text-cyan-400">
                  Interactive Demo Lab · Dedicated sandbox page
                </p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Try sample threats safely before signing in
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                  Experiment with our four illustrative URL samples and three fictional email
                  scenarios—or paste your own—inside a dedicated interactive lab page.
                </p>
              </div>
              <Link
                to="/demo"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-700 hover:underline dark:text-cyan-400 whitespace-nowrap shrink-0"
              >
                Open Demo Lab
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              <Link
                to="/demo?tab=url"
                className="pg-glass group flex flex-col justify-between rounded-2xl border border-slate-200 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-500/50 sm:p-8 dark:border-[#1B2C47]"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/12 text-cyan-700 dark:text-cyan-400">
                    <Link2 className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-slate-900 dark:text-white">
                    URL Scanner Preview
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Test four illustrative sample URLs (clean HTTPS, unencrypted login, verification
                    path, and deceptive &ldquo;@&rdquo; host trick) or paste your own link without
                    ever opening it.
                  </p>
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    4 sample URLs · Static syntax inspection · No login required
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-700 group-hover:underline dark:text-cyan-400">
                  Launch URL Preview
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>

              <Link
                to="/demo?tab=email"
                className="pg-glass group flex flex-col justify-between rounded-2xl border border-slate-200 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-500/50 sm:p-8 dark:border-[#1B2C47]"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/12 text-teal-700 dark:text-teal-400">
                    <MailSearch className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-slate-900 dark:text-white">
                    Email Phishing Preview
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Inspect three fictional email scenarios—account verification, bank
                    impersonation, and a legitimate-looking order confirmation—or paste your own
                    message for instant local analysis.
                  </p>
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    3 fictional scenarios · Custom paste mode · Phrase highlighting
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 group-hover:underline dark:text-teal-400">
                  Launch Email Preview
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* 4. Phishing vs. Legitimate Comparison */}
        <HomeComparison />

        {/* 5. How PhishGuard AI Works (5 Steps) */}
        <HomeWorkflow />

        {/* 6. Cybersecurity Awareness (8 Interactive Threat Cards) */}
        <HomeThreatAwareness />

        {/* 7. Interactive Phishing Knowledge Quiz */}
        <HomeQuiz />

        {/* 8. Security Features Showcase */}
        <HomeFeaturesShowcase />

        {/* 9. Rotating Curated Cybersecurity Tips */}
        <HomeSecurityTips />

        {/* 10. FAQ Section */}
        <HomeFaq />

        {/* 11. Final Call-to-Action Section */}
        <section className="border-t border-slate-200/80 py-20 dark:border-[#16243B]">
          <div className="mx-auto max-w-5xl px-5 sm:px-8">
            <div className="relative overflow-hidden rounded-3xl border border-cyan-500/25 bg-gradient-to-br from-[#07152B] via-[#0B1E38] to-[#0B2A3C] p-8 text-center text-white shadow-lg sm:p-12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-cyan-500/15 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-teal-500/15 blur-3xl"
              />
              <div className="relative z-10 mx-auto max-w-2xl space-y-4">
                <h2
                  className="font-display font-bold tracking-tight text-white"
                  style={{ fontSize: 'clamp(1.875rem, 3.2vw, 2.75rem)', textWrap: 'balance' }}
                >
                  Your First Line of Defense Starts Here.
                </h2>
                <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                  Analyze suspicious emails, inspect unfamiliar links, and make smarter
                  cybersecurity decisions.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                  <Link
                    to="/app/url-checker"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-cyan-400 px-6 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300 whitespace-nowrap"
                  >
                    Start Scanning
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to={primaryHref}
                    className="inline-flex h-12 items-center justify-center rounded-xl border border-white/25 bg-white/5 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10 whitespace-nowrap"
                  >
                    Explore Security Tools
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white/70 py-12 dark:border-[#1B2C47] dark:bg-[#050B16]/85">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="space-y-3 md:col-span-5">
              <BrandLogo />
              <p className="max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Browser-native email phishing inspection, safe static URL analysis, security
                analytics, and interactive awareness training.
              </p>
            </div>

            <div className="space-y-2.5 text-sm md:col-span-2">
              <p className="font-display text-xs font-semibold text-slate-900 dark:text-white">
                Platform
              </p>
              <ul className="space-y-2 text-slate-600 dark:text-slate-400">
                <li>
                  <a href="#" className="hover:text-cyan-600 dark:hover:text-cyan-400">
                    Home
                  </a>
                </li>
                <li>
                  <Link to="/app/email-scanner" className="hover:text-cyan-600 dark:hover:text-cyan-400">
                    Email Scanner
                  </Link>
                </li>
                <li>
                  <Link to="/app/url-checker" className="hover:text-cyan-600 dark:hover:text-cyan-400">
                    URL Checker
                  </Link>
                </li>
                <li>
                  <Link to="/app/learning" className="hover:text-cyan-600 dark:hover:text-cyan-400">
                    Awareness Center
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 text-sm md:col-span-2">
              <p className="font-display text-xs font-semibold text-slate-900 dark:text-white">
                Information
              </p>
              <ul className="space-y-2 text-slate-600 dark:text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => setPolicyModal('about')}
                    className="hover:text-cyan-600 dark:hover:text-cyan-400"
                  >
                    About
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setPolicyModal('privacy')}
                    className="hover:text-cyan-600 dark:hover:text-cyan-400"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setPolicyModal('terms')}
                    className="hover:text-cyan-600 dark:hover:text-cyan-400"
                  >
                    Terms & Conditions
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 text-sm md:col-span-3">
              <p className="font-display text-xs font-semibold text-slate-900 dark:text-white">
                Deployment & Support
              </p>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                GitHub repository link: configure your own repository URL after syncing this
                project to GitHub.
              </p>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Contact: add your organization support address in your fork before public launch.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row dark:border-[#1B2C47] dark:text-slate-400">
            <p>© {new Date().getFullYear()} PhishGuard AI · Defensive phishing awareness platform</p>
            <p>All homepage demonstrations run locally in your browser.</p>
          </div>
        </div>
      </footer>

      {/* About / Privacy / Terms Modal */}
      {policyModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="policy-modal-title"
          onClick={() => setPolicyModal(null)}
        >
          <div
            className="pg-animate-enter w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-[#243857] dark:bg-[#0B1526]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h3
                id="policy-modal-title"
                className="font-display text-lg font-bold text-slate-900 dark:text-white"
              >
                {POLICY_COPY[policyModal].title}
              </h3>
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#101E35]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {POLICY_COPY[policyModal].body.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                className="rounded-lg bg-cyan-600 px-4 py-2 text-xs font-medium text-white hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
