import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  MailSearch,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { SAMPLE_EMAIL_SCENARIOS } from '../../data/homepageData';
import { analyzeEmailLocal, type LocalEmailScanOutput } from '../../lib/analyzers';
import { cn, riskMeta } from '../../lib/utils';

function highlightPhrasesSafely(text: string, phrases: string[]): React.ReactNode {
  if (!phrases.length) return text;
  const escaped = phrases
    .filter(Boolean)
    .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!escaped.length) return text;
  const pattern = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(pattern);
  const lowerSet = new Set(phrases.map((p) => p.toLowerCase()));

  return parts.map((part, idx) =>
    lowerSet.has(part.toLowerCase()) ? (
      <mark
        key={idx}
        className="rounded bg-amber-500/25 px-1 py-0.5 text-amber-950 dark:bg-amber-400/20 dark:text-amber-200"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    ),
  );
}

export function HomeEmailDemo() {
  const [selectedId, setSelectedId] = useState<string>(SAMPLE_EMAIL_SCENARIOS[0].id);
  const [customMode, setCustomMode] = useState(false);
  const [customText, setCustomText] = useState('');
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<LocalEmailScanOutput>(() =>
    analyzeEmailLocal({
      rawEmail: SAMPLE_EMAIL_SCENARIOS[0].rawEmail,
      includeSummary: true,
    }),
  );

  const activeScenario =
    SAMPLE_EMAIL_SCENARIOS.find((s) => s.id === selectedId) ?? SAMPLE_EMAIL_SCENARIOS[0];

  const runEmailScan = (rawEmail: string) => {
    setError('');
    if (rawEmail.trim().length < 15) {
      setError('Paste at least a short email message (sender, subject, or body) to analyze.');
      return;
    }
    setScanning(true);
    window.setTimeout(() => {
      try {
        const output = analyzeEmailLocal({ rawEmail, includeSummary: true });
        setResult(output);
        toast.success(`Email demonstration complete: ${output.data.riskScore}/100`);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not analyze email content.');
      } finally {
        setScanning(false);
      }
    }, 420);
  };

  const handleSelectScenario = (id: string) => {
    setCustomMode(false);
    setSelectedId(id);
    setError('');
    const scenario = SAMPLE_EMAIL_SCENARIOS.find((s) => s.id === id);
    if (scenario) {
      runEmailScan(scenario.rawEmail);
    }
  };

  const meta = riskMeta(result.data.riskLevel);

  return (
    <section id="email-demo" className="scroll-mt-20 border-t border-slate-200/80 py-12 dark:border-[#16243B]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
              Interactive email phishing checker
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Inspect sender clues, headers, and message wording
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Explore three clearly fictional scenarios—or paste your own sample message. Urgent
              wording alone never triggers a malicious verdict without supporting evidence.
            </p>
          </div>
          <Link
            to="/app/email-scanner"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-700 hover:underline dark:text-cyan-400 whitespace-nowrap shrink-0"
          >
            Open Full Email Scanner
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Scenario selector bar */}
        <div className="mt-8 flex flex-wrap items-center gap-2">
          {SAMPLE_EMAIL_SCENARIOS.map((scenario) => {
            const active = !customMode && selectedId === scenario.id;
            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => handleSelectScenario(scenario.id)}
                className={cn(
                  'rounded-lg border px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap',
                  active
                    ? 'border-cyan-500 bg-cyan-500/15 text-cyan-900 dark:border-cyan-400 dark:text-cyan-200'
                    : 'border-slate-200 bg-white/70 text-slate-600 hover:text-slate-900 dark:border-[#1B2C47] dark:bg-[#0B1526]/70 dark:text-slate-300 dark:hover:text-white',
                )}
              >
                {scenario.tabLabel}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setCustomMode(true);
              setError('');
            }}
            className={cn(
              'rounded-lg border px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap',
              customMode
                ? 'border-teal-500 bg-teal-500/15 text-teal-900 dark:border-teal-400 dark:text-teal-200'
                : 'border-slate-200 bg-white/70 text-slate-600 hover:text-slate-900 dark:border-[#1B2C47] dark:bg-[#0B1526]/70 dark:text-slate-300 dark:hover:text-white',
            )}
          >
            Paste Your Own Sample
          </button>
        </div>

        {/* Main 2-column split */}
        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          {/* Email viewer / composer */}
          <div className="pg-glass flex flex-col rounded-2xl border border-slate-200 p-5 sm:p-6 dark:border-[#1B2C47] lg:col-span-6">
            {!customMode ? (
              <>
                <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-[#1B2C47]">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {activeScenario.badge}
                    </p>
                    <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                      {activeScenario.subject}
                    </h3>
                  </div>
                  <MailSearch className="h-5 w-5 shrink-0 text-cyan-600 dark:text-cyan-400" />
                </div>

                <div className="space-y-1.5 border-b border-slate-200 py-3 text-xs dark:border-[#1B2C47]">
                  <p className="flex flex-wrap gap-x-2">
                    <span className="font-medium text-slate-500 dark:text-slate-400">From:</span>
                    <span className="text-slate-900 dark:text-slate-100">
                      {activeScenario.senderDisplay}{' '}
                      <span className="font-mono text-cyan-700 dark:text-cyan-400">
                        &lt;{activeScenario.senderEmail}&gt;
                      </span>
                    </span>
                  </p>
                  <p className="flex flex-wrap gap-x-2">
                    <span className="font-medium text-slate-500 dark:text-slate-400">Reply-To:</span>
                    <span className="font-mono text-slate-700 dark:text-slate-200">
                      {activeScenario.replyTo}
                    </span>
                  </p>
                </div>

                <div className="mt-4 flex-1 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 dark:bg-[#060E1C] dark:text-slate-200">
                  {highlightPhrasesSafely(activeScenario.body, activeScenario.suspiciousPhrases)}
                </div>

                <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {activeScenario.educationalNote}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={scanning}
                    onClick={() => runEmailScan(activeScenario.rawEmail)}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-cyan-600 px-5 text-sm font-medium text-white transition-colors hover:bg-cyan-500 disabled:opacity-60 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400 whitespace-nowrap"
                  >
                    {scanning && <Loader2 className="h-4 w-4 animate-spin" />}
                    Analyze Email
                  </button>
                  <Link
                    to="/app/email-scanner"
                    className="text-xs font-medium text-slate-600 hover:text-cyan-600 hover:underline dark:text-slate-300 dark:hover:text-cyan-400"
                  >
                    Upload .eml in Full Scanner
                  </Link>
                </div>
              </>
            ) : (
              <div className="flex flex-1 flex-col space-y-4">
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    Paste your own sample email
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Include optional headers (From, Reply-To, Subject, Authentication-Results) for
                    stronger heuristic analysis. Processed locally in memory.
                  </p>
                </div>
                <textarea
                  value={customText}
                  onChange={(e) => {
                    setCustomText(e.target.value);
                    if (error) setError('');
                  }}
                  rows={10}
                  placeholder={
                    'From: Example Alerts <notify@example.net>\nSubject: Verify your account\n\nPaste sample email content here...'
                  }
                  className="w-full flex-1 rounded-xl border border-slate-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/25 dark:border-[#243857] dark:bg-[#060E1C] dark:text-slate-100"
                />
                {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={scanning}
                    onClick={() => runEmailScan(customText)}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-cyan-600 px-5 text-sm font-medium text-white transition-colors hover:bg-cyan-500 disabled:opacity-60 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400 whitespace-nowrap"
                  >
                    {scanning && <Loader2 className="h-4 w-4 animate-spin" />}
                    Analyze Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomText('')}
                    className="text-xs font-medium text-slate-600 hover:underline dark:text-slate-300"
                  >
                    Clear Text
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Analysis results panel */}
          <div className="pg-glass flex flex-col rounded-2xl border border-slate-200 p-5 sm:p-6 dark:border-[#1B2C47] lg:col-span-6">
            {scanning ? (
              <div className="space-y-4 py-6">
                <div className="h-5 w-40 animate-pulse rounded bg-slate-200 dark:bg-[#162640]" />
                <div className="h-24 animate-pulse rounded-xl bg-slate-200/80 dark:bg-[#101E35]" />
                <div className="h-20 animate-pulse rounded-xl bg-slate-200/80 dark:bg-[#101E35]" />
                <div className="h-20 animate-pulse rounded-xl bg-slate-200/80 dark:bg-[#101E35]" />
              </div>
            ) : (
              <div className="pg-animate-enter flex h-full flex-col space-y-5">
                <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-[#1B2C47]">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Demonstration report · Local heuristic analysis
                    </p>
                    <div className="mt-1 flex items-baseline gap-3">
                      <span className={cn('font-mono text-3xl font-bold tabular-nums', meta.textClass)}>
                        {result.data.riskScore} / 100
                      </span>
                      <span className={cn('text-sm font-semibold', meta.textClass)}>
                        {meta.label}
                      </span>
                    </div>
                  </div>
                  <div
                    className={cn(
                      'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                      meta.subtleBgClass,
                      meta.textClass,
                    )}
                  >
                    {result.data.riskScore >= 50 ? (
                      <ShieldAlert className="h-5 w-5" />
                    ) : (
                      <ShieldCheck className="h-5 w-5" />
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-3">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Confidence</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                      {result.data.confidenceScore}%
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Indicators Flagged</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                      {result.findings.length}
                    </p>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <p className="text-slate-500 dark:text-slate-400">URLs Found</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                      {result.data.extractedUrls.length}
                    </p>
                  </div>
                </div>

                <div className="flex-1 space-y-2.5">
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                    Detected Indicators
                  </h4>
                  {result.findings.length === 0 ? (
                    <div className="flex items-start gap-2.5 rounded-xl bg-teal-500/10 p-3.5 text-sm text-teal-800 dark:text-teal-200">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>
                        No spoofing, header failure, or suspicious link indicators triggered. Still
                        confirm unexpected orders directly on the official website.
                      </span>
                    </div>
                  ) : (
                    <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                      {result.findings.map((finding, idx) => {
                        const fm = riskMeta(finding.severity);
                        return (
                          <div
                            key={idx}
                            className="rounded-xl border border-slate-200/80 bg-white/60 p-3 dark:border-[#1B2C47] dark:bg-[#060E1C]/70"
                          >
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className={cn('font-semibold', fm.textClass)}>
                                {finding.severity.toUpperCase()} · {finding.category}
                              </span>
                              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                +{finding.scoreImpact}
                              </span>
                            </div>
                            <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
                              {finding.title}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                              {finding.explanation}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="space-y-2 border-t border-slate-200 pt-4 dark:border-[#1B2C47]">
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                    Safety Recommendations
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {result.data.recommendedActions.slice(0, 3).map((rec, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-600 dark:text-cyan-400" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
