import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { COMPARISON_ROWS } from '../../data/homepageData';
import { cn } from '../../lib/utils';

type ViewMode = 'compare' | 'suspicious' | 'legitimate';

export function HomeComparison() {
  const [view, setView] = useState<ViewMode>('compare');

  return (
    <section className="border-t border-slate-200/80 py-20 dark:border-[#16243B]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium text-cyan-700 dark:text-cyan-400">
              Side-by-side comparison
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Phishing vs. legitimate-looking emails
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Compare how subtle differences in sender domains, links, and tone separate routine
              messages from credential-theft attempts.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Comparison view mode"
            className="inline-flex items-center gap-1 self-start rounded-xl border border-slate-200 bg-white/80 p-1 dark:border-[#1B2C47] dark:bg-[#0B1526]/80"
          >
            {(
              [
                { id: 'compare', label: 'Side by Side' },
                { id: 'suspicious', label: 'Suspicious' },
                { id: 'legitimate', label: 'Legitimate-Looking' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={view === tab.id}
                onClick={() => setView(tab.id)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                  view === tab.id
                    ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white',
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="pg-glass mt-8 overflow-hidden rounded-2xl border border-slate-200 dark:border-[#1B2C47]">
          {/* Header row */}
          <div
            className={cn(
              'hidden border-b border-slate-200 bg-slate-50/80 px-6 py-3.5 text-xs font-semibold md:grid dark:border-[#1B2C47] dark:bg-[#081224]/90',
              view === 'compare' ? 'md:grid-cols-12' : 'md:grid-cols-12',
            )}
          >
            <div className="text-slate-500 md:col-span-3 dark:text-slate-400">Inspection Area</div>
            {(view === 'compare' || view === 'suspicious') && (
              <div
                className={cn(
                  'flex items-center gap-2 text-amber-700 dark:text-amber-400',
                  view === 'compare' ? 'md:col-span-4 md:pr-4' : 'md:col-span-9',
                )}
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                Suspicious Email Example
              </div>
            )}
            {(view === 'compare' || view === 'legitimate') && (
              <div
                className={cn(
                  'flex items-center gap-2 text-teal-700 dark:text-teal-400',
                  view === 'compare' ? 'md:col-span-5' : 'md:col-span-9',
                )}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Legitimate-Looking Email Example
              </div>
            )}
          </div>

          <div className="divide-y divide-slate-200 dark:divide-[#1B2C47]">
            {COMPARISON_ROWS.map((row) => (
              <div key={row.field} className="grid gap-4 px-5 py-5 md:grid-cols-12 md:px-6">
                <div className="md:col-span-3">
                  <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {row.field}
                  </p>
                </div>

                {(view === 'compare' || view === 'suspicious') && (
                  <div
                    className={cn(
                      'space-y-1',
                      view === 'compare' ? 'md:col-span-4 md:pr-4' : 'md:col-span-9',
                    )}
                  >
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 md:hidden dark:text-amber-400">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Suspicious Example
                    </p>
                    <p className="break-words text-sm font-medium text-slate-900 dark:text-slate-100">
                      {row.suspicious}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {row.suspiciousNote}
                    </p>
                  </div>
                )}

                {(view === 'compare' || view === 'legitimate') && (
                  <div
                    className={cn(
                      'space-y-1',
                      view === 'compare' ? 'md:col-span-5' : 'md:col-span-9',
                    )}
                  >
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-teal-700 md:hidden dark:text-teal-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Legitimate-Looking Example
                    </p>
                    <p className="break-words text-sm font-medium text-slate-900 dark:text-slate-100">
                      {row.legitimate}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {row.legitimateNote}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Educational note */}
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-slate-200 bg-white/70 p-4 text-sm text-slate-700 dark:border-[#1B2C47] dark:bg-[#0B1526]/70 dark:text-slate-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
          <p className="leading-relaxed">
            <span className="font-semibold text-slate-900 dark:text-white">
              Why a legitimate-looking email is not automatically safe:{' '}
            </span>
            Attackers increasingly copy clean branding, use polite everyday tone, and even send
            messages from compromised real accounts. Always verify unexpected requests for money,
            files, or sign-in details through an independent channel you already trust.
          </p>
        </div>
      </div>
    </section>
  );
}
