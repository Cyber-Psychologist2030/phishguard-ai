import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Globe,
  Link2,
  Loader2,
  Lock,
  LockOpen,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { SAMPLE_URLS } from '../../data/homepageData';
import { analyzeUrlLocal, type LocalUrlScanOutput } from '../../lib/analyzers';
import { cn, riskMeta } from '../../lib/utils';

export function HomeUrlDemo() {
  const [urlInput, setUrlInput] = useState(SAMPLE_URLS[3].url);
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<LocalUrlScanOutput | null>(() =>
    analyzeUrlLocal(SAMPLE_URLS[3].url, true),
  );

  const runScan = (candidate: string) => {
    setError('');
    const trimmed = candidate.trim();
    if (!trimmed) {
      setError('Enter a web address starting with http:// or https://, or pick a sample URL.');
      return;
    }

    setScanning(true);
    window.setTimeout(() => {
      try {
        const analysis = analyzeUrlLocal(trimmed, true);
        setResult(analysis);
        setError('');
        toast.success(`URL demonstration complete: ${analysis.data.riskScore}/100`);
      } catch (err) {
        setResult(null);
        setError(err instanceof Error ? err.message : 'Unable to parse that URL.');
      } finally {
        setScanning(false);
      }
    }, 380);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runScan(urlInput);
  };

  const handlePickSample = (sampleUrl: string) => {
    setUrlInput(sampleUrl);
    setError('');
    runScan(sampleUrl);
  };

  const handleTryRandomSample = () => {
    const idx = SAMPLE_URLS.findIndex((s) => s.url === urlInput.trim());
    const next = SAMPLE_URLS[(idx + 1) % SAMPLE_URLS.length];
    handlePickSample(next.url);
  };

  const handleClear = () => {
    setUrlInput('');
    setResult(null);
    setError('');
  };

  const meta = result ? riskMeta(result.data.riskLevel) : null;

  return (
    <section id="url-demo" className="scroll-mt-20 py-10">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium text-cyan-700 dark:text-cyan-400">
              Interactive URL scanner demonstration
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Inspect a suspicious link before clicking
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Select an illustrative sample or paste any web address. Links are parsed statically
              in your browser—they are never opened, fetched, or navigated to.
            </p>
          </div>
          <Link
            to="/app/url-checker"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-700 hover:underline dark:text-cyan-400 whitespace-nowrap shrink-0"
          >
            Open Full URL Checker
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="pg-glass mt-8 rounded-2xl border border-slate-200 p-5 shadow-sm sm:p-7 dark:border-[#1B2C47]">
          {/* URL input form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="relative flex-1">
                <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="https://example.com/login"
                  aria-label="URL to inspect"
                  autoComplete="off"
                  spellCheck={false}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/25 dark:border-[#243857] dark:bg-[#060E1C] dark:text-slate-100"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                <button
                  type="submit"
                  disabled={scanning}
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-cyan-600 px-5 text-sm font-medium text-white transition-colors hover:bg-cyan-500 disabled:opacity-60 sm:flex-none dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400 whitespace-nowrap"
                >
                  {scanning ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing
                    </>
                  ) : (
                    'Analyze URL'
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleTryRandomSample}
                  className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-[#243857] dark:bg-[#0B1526] dark:text-slate-200 dark:hover:bg-[#101E35] whitespace-nowrap"
                >
                  Try Sample URL
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex h-12 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-transparent px-3.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-[#243857] dark:text-slate-300 dark:hover:bg-[#101E35] whitespace-nowrap"
                  aria-label="Clear URL input"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span className="hidden sm:inline">Clear</span>
                </button>
              </div>
            </div>

            {error && (
              <p className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </p>
            )}

            {/* Selectable sample URLs */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Illustrative sample URLs — click any example to populate and inspect
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {SAMPLE_URLS.map((sample) => {
                  const active = urlInput.trim() === sample.url;
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => handlePickSample(sample.url)}
                      className={cn(
                        'flex flex-col items-start rounded-xl border p-3 text-left transition-colors',
                        active
                          ? 'border-cyan-500/70 bg-cyan-500/10 text-slate-900 dark:text-white'
                          : 'border-slate-200 bg-white/70 text-slate-700 hover:border-cyan-500/40 dark:border-[#1B2C47] dark:bg-[#081224]/70 dark:text-slate-200',
                      )}
                    >
                      <span className="text-xs font-semibold">{sample.label}</span>
                      <span className="mt-1 w-full truncate font-mono text-[11px] text-cyan-700 dark:text-cyan-400">
                        {sample.url}
                      </span>
                      <span className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {sample.expectedHint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </form>

          {/* Scanning skeleton */}
          {scanning && (
            <div className="mt-6 space-y-3 border-t border-slate-200 pt-6 dark:border-[#1B2C47]">
              <div className="h-4 w-48 animate-pulse rounded bg-slate-200 dark:bg-[#162640]" />
              <div className="grid gap-4 md:grid-cols-3">
                <div className="h-24 animate-pulse rounded-xl bg-slate-200/80 dark:bg-[#101E35]" />
                <div className="h-24 animate-pulse rounded-xl bg-slate-200/80 dark:bg-[#101E35] md:col-span-2" />
              </div>
            </div>
          )}

          {/* Result preview */}
          {!scanning && result && meta && (
            <div className="pg-animate-enter mt-6 border-t border-slate-200 pt-6 dark:border-[#1B2C47]">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Local demonstration scan · Static browser syntax analysis (no external network requests or server-side fetch performed)
                </span>
                <span>URL is shown as plain text and never opened</span>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                {/* Score & key facts */}
                <div className="space-y-4 lg:col-span-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Risk Score
                      </p>
                      <p className={cn('font-mono text-4xl font-bold tabular-nums', meta.textClass)}>
                        {result.data.riskScore}
                        <span className="text-base font-normal text-slate-400"> / 100</span>
                      </p>
                    </div>
                    <div
                      className={cn(
                        'flex h-12 w-12 items-center justify-center rounded-xl',
                        meta.subtleBgClass,
                        meta.textClass,
                      )}
                    >
                      {result.data.riskScore >= 50 ? (
                        <ShieldAlert className="h-6 w-6" />
                      ) : (
                        <ShieldCheck className="h-6 w-6" />
                      )}
                    </div>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#162640]">
                    <div
                      className={cn('h-full rounded-full transition-all duration-300', meta.barClass)}
                      style={{ width: `${Math.max(4, result.data.riskScore)}%` }}
                    />
                  </div>

                  <div className="space-y-2.5 border-t border-slate-200 pt-4 text-sm dark:border-[#1B2C47]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400">Classification</span>
                      <span className={cn('font-semibold', meta.textClass)}>{meta.label}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                        <Globe className="h-3.5 w-3.5" />
                        Parsed Host
                      </span>
                      <span className="max-w-[190px] truncate font-mono text-xs text-slate-900 dark:text-slate-100">
                        {result.data.domain || '—'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400">HTTPS Status</span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-900 dark:text-slate-100">
                        {result.data.isHttps ? (
                          <>
                            <Lock className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                            HTTPS (Encrypted)
                          </>
                        ) : (
                          <>
                            <LockOpen className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                            HTTP (Unencrypted)
                          </>
                        )}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400">Heuristic Confidence</span>
                      <span className="font-mono text-xs tabular-nums text-slate-900 dark:text-slate-100">
                        {result.data.confidenceScore}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Findings & recommended actions */}
                <div className="space-y-5 lg:col-span-8">
                  <div>
                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {result.data.summary}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                      Detected Indicators ({result.findings.length})
                    </h3>
                    {result.findings.length === 0 ? (
                      <div className="flex items-center gap-2.5 rounded-xl bg-teal-500/10 p-3.5 text-sm text-teal-800 dark:text-teal-200">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>
                          No suspicious structural patterns, impersonation signals, or redirect tricks
                          were found in this demonstration URL.
                        </span>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 dark:divide-[#1B2C47] dark:border-[#1B2C47]">
                        {result.findings.map((finding, idx) => {
                          const fm = riskMeta(finding.severity);
                          return (
                            <div key={idx} className="flex flex-col gap-1 p-3.5 sm:flex-row sm:items-start sm:justify-between">
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                  <span className={cn('font-semibold', fm.textClass)}>
                                    {finding.severity.toUpperCase()}
                                  </span>
                                  <span aria-hidden="true" className="text-slate-400">·</span>
                                  <span className="text-slate-500 dark:text-slate-400">
                                    {finding.category}
                                  </span>
                                </div>
                                <p className="text-sm font-medium text-slate-900 dark:text-white">
                                  {finding.title}
                                </p>
                                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                  {finding.explanation}
                                </p>
                                {finding.evidence && (
                                  <p className="break-all font-mono text-[11px] text-cyan-700 dark:text-cyan-400">
                                    Evidence: {finding.evidence}
                                  </p>
                                )}
                              </div>
                              <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                                +{finding.scoreImpact} pts
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                      Recommended Actions
                    </h3>
                    <ul className="grid gap-2 text-xs text-slate-600 sm:grid-cols-2 dark:text-slate-300">
                      {result.data.recommendedActions.map((action, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-600 dark:text-cyan-400" />
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    Note: This homepage demo runs strictly in your browser with static rules. When deploying with a custom backend, pair URL inspection with server-side SSRF filtering, private-IP blocking, DNS rebinding guards, and redirect limits.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
