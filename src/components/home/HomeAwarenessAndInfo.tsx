import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  ArrowRight,
  BarChart3,
  Bot,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  Gauge,
  Globe,
  History,
  Link2,
  Mail,
  MailSearch,
  Paperclip,
  Pause,
  PhoneCall,
  Play,
  ShieldAlert,
  Smartphone,
  Users,
  X,
} from 'lucide-react';
import {
  HOME_FAQ_ITEMS,
  SECURITY_TIPS,
  SHOWCASE_FEATURES,
  THREAT_TOPICS,
  WORKFLOW_STEPS,
  type ShowcaseFeature,
} from '../../data/homepageData';
import { cn } from '../../lib/utils';

const THREAT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'email-phishing': Mail,
  'website-spoofing': Globe,
  'url-manipulation': Link2,
  'domain-impersonation': ShieldAlert,
  'social-engineering': Users,
  'malicious-attachments': Paperclip,
  smishing: Smartphone,
  vishing: PhoneCall,
};

const FEATURE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'email-analysis': MailSearch,
  'url-detection': Link2,
  'risk-scoring': Gauge,
  'threat-indicators': AlertOctagon,
  history: History,
  analytics: BarChart3,
  assistant: Bot,
  reports: FileText,
};

export function HomeWorkflow() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-t border-slate-200/80 py-20 dark:border-[#16243B]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-cyan-700 dark:text-cyan-400">How PhishGuard AI works</p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Five steps from suspicious message to clear action
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            Every inspection follows a predictable, transparent process—so you can always see why a
            score was assigned.
          </p>
        </div>

        <div className="relative mt-12">
          {/* Connecting line on desktop */}
          <div
            aria-hidden="true"
            className="absolute left-8 right-8 top-6 hidden h-px bg-gradient-to-r from-cyan-500/20 via-cyan-400/50 to-teal-400/20 lg:block"
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="group relative flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white/75 p-5 transition-transform duration-200 hover:-translate-y-1 dark:border-[#1B2C47] dark:bg-[#0B1526]/75"
              >
                <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 font-mono text-sm font-bold tabular-nums text-cyan-700 dark:text-cyan-300">
                  {item.step}
                </div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomeThreatAwareness() {
  const [expandedId, setExpandedId] = useState<string | null>(THREAT_TOPICS[0].id);

  return (
    <section id="threats" className="scroll-mt-20 border-t border-slate-200/80 py-20 dark:border-[#16243B]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
            Cybersecurity awareness
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Recognize the threat before it reaches you
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            Select any attack technique below to read how it works and practical steps to stay
            protected.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {THREAT_TOPICS.map((topic) => {
            const Icon = THREAT_ICONS[topic.id] ?? ShieldAlert;
            const isOpen = expandedId === topic.id;
            return (
              <div
                key={topic.id}
                className={cn(
                  'pg-glass flex flex-col rounded-2xl border transition-colors',
                  isOpen
                    ? 'border-cyan-500/60 dark:border-cyan-400/50'
                    : 'border-slate-200 hover:border-cyan-500/40 dark:border-[#1B2C47]',
                )}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedId(isOpen ? null : topic.id)}
                  className="flex w-full flex-col items-start p-5 text-left"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/12 text-cyan-700 dark:text-cyan-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 text-slate-400 transition-transform duration-200',
                        isOpen && 'rotate-180 text-cyan-500',
                      )}
                    />
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
                    {topic.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {topic.summary}
                  </p>
                </button>

                {isOpen && (
                  <div className="pg-animate-enter space-y-3 border-t border-slate-200/80 px-5 pb-5 pt-4 text-xs dark:border-[#1B2C47]">
                    <p className="leading-relaxed text-slate-700 dark:text-slate-200">
                      {topic.explanation}
                    </p>
                    <div className="space-y-1.5">
                      <p className="font-semibold text-cyan-700 dark:text-cyan-400">
                        Prevention tips
                      </p>
                      <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
                        {topic.tips.map((tip, idx) => (
                          <li key={idx} className="leading-relaxed">
                            · {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function HomeFeaturesShowcase() {
  const [activeFeature, setActiveFeature] = useState<ShowcaseFeature | null>(null);

  return (
    <section id="features" className="scroll-mt-20 border-t border-slate-200/80 py-20 dark:border-[#16243B]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-cyan-700 dark:text-cyan-400">
            Platform capabilities
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Security tools built into one workspace
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            Every feature works directly inside the browser with local persistence and zero external
            API setup required.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SHOWCASE_FEATURES.map((feat) => {
            const Icon = FEATURE_ICONS[feat.id] ?? FileText;
            return (
              <div
                key={feat.id}
                className="pg-glass flex flex-col justify-between rounded-2xl border border-slate-200 p-5 transition-transform duration-200 hover:-translate-y-0.5 hover:border-cyan-500/40 dark:border-[#1B2C47]"
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/12 text-teal-700 dark:text-teal-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {feat.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveFeature(feat)}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-cyan-700 hover:underline dark:text-cyan-400"
                >
                  Learn more
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Feature detail modal */}
      {activeFeature && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="feature-modal-title"
          onClick={() => setActiveFeature(null)}
        >
          <div
            className="pg-animate-enter w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-[#243857] dark:bg-[#0B1526]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h3
                id="feature-modal-title"
                className="font-display text-lg font-bold text-slate-900 dark:text-white"
              >
                {activeFeature.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveFeature(null)}
                aria-label="Close feature details"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#101E35]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {activeFeature.detail}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveFeature(null)}
                className="rounded-lg px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#101E35]"
              >
                Close
              </button>
              <Link
                to={activeFeature.targetRoute}
                className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-medium text-white hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
              >
                {activeFeature.actionLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function HomeSecurityTips() {
  const [tipIndex, setTipIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setTipIndex((prev) => (prev + 1) % SECURITY_TIPS.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const activeTip = SECURITY_TIPS[tipIndex];

  return (
    <section className="border-t border-slate-200/80 py-16 dark:border-[#16243B]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="pg-glass flex flex-col gap-6 rounded-2xl border border-slate-200 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between dark:border-[#1B2C47]">
          <div className="max-w-2xl space-y-2">
            <div className="flex items-center gap-2 text-xs text-cyan-700 dark:text-cyan-400">
              <span className="font-semibold">Curated safety reminder</span>
              <span aria-hidden="true">·</span>
              <span>{activeTip.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {tipIndex + 1}/{SECURITY_TIPS.length}
              </span>
            </div>
            <h3
              key={activeTip.id}
              className="pg-animate-enter font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-white"
            >
              {activeTip.tip}
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {activeTip.detail}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setTipIndex((prev) => (prev - 1 + SECURITY_TIPS.length) % SECURITY_TIPS.length)
              }
              aria-label="Previous safety tip"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#243857] dark:bg-[#081224] dark:text-slate-200"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume tip rotation' : 'Pause tip rotation'}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#243857] dark:bg-[#081224] dark:text-slate-200"
            >
              {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setTipIndex((prev) => (prev + 1) % SECURITY_TIPS.length)}
              aria-label="Next safety tip"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#243857] dark:bg-[#081224] dark:text-slate-200"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomeFaq() {
  const [openId, setOpenId] = useState<string | null>(HOME_FAQ_ITEMS[0].id);

  return (
    <section id="faq" className="scroll-mt-20 border-t border-slate-200/80 py-20 dark:border-[#16243B]">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <div className="text-center">
          <p className="text-xs font-medium text-cyan-700 dark:text-cyan-400">
            Frequently asked questions
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Honest answers about how scanning works
          </h2>
        </div>

        <div className="mt-10 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white/75 dark:divide-[#1B2C47] dark:border-[#1B2C47] dark:bg-[#0B1526]/75">
          {HOME_FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                >
                  <span className="font-display text-sm font-semibold text-slate-900 sm:text-base dark:text-white">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200',
                      isOpen && 'rotate-180 text-cyan-500',
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="pg-animate-enter px-5 pb-5 text-sm leading-relaxed text-slate-600 sm:px-6 dark:text-slate-300">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
