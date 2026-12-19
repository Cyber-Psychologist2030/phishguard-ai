import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Surface, RiskScoreMeter } from './ui/primitives';
import { riskMeta } from '../lib/utils';
import type { FindingItem } from '../types/api';

interface AnalysisResultViewProps {
  title: string;
  subtitle: string;
  riskScore: number;
  riskLevel: string;
  confidenceScore: number;
  summary: string;
  recommendedActions: string[];
  findings: FindingItem[];
  aiExplanation?: string;
  analysisSource?: string;
  metadata?: Array<{ label: string; value: string }>;
  extractedUrls?: string[];
  onAskAssistant?: () => void;
}

export function AnalysisResultView({
  title,
  subtitle,
  riskScore,
  riskLevel,
  confidenceScore,
  summary,
  recommendedActions,
  findings,
  aiExplanation,
  analysisSource,
  metadata = [],
  extractedUrls = [],
  onAskAssistant,
}: AnalysisResultViewProps) {
  const meta = riskMeta(riskLevel);
  const VerdictIcon =
    riskLevel === 'critical' || riskLevel === 'high'
      ? ShieldAlert
      : riskLevel === 'medium'
        ? AlertTriangle
        : ShieldCheck;

  return (
    <div className="space-y-6">
      <Surface className="p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <VerdictIcon className={`h-4 w-4 ${meta.textClass}`} />
              <span className={meta.textClass}>{meta.label}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Confidence {confidenceScore}%</span>
              {analysisSource && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{analysisSource === 'deterministic+ai' ? 'Rules + AI summary' : 'Rule-based inspection'}</span>
                </>
              )}
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white break-words">
              {title}
            </h2>
            <p className="font-mono text-xs text-slate-500 dark:text-slate-400 break-all">
              {subtitle}
            </p>
            <p className="pt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {summary}
            </p>
          </div>

          <div className="w-full shrink-0 space-y-2.5 lg:w-52">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Risk Score
              </span>
              <span className="font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                {riskScore}
                <span className="text-sm font-normal text-slate-400">/100</span>
              </span>
            </div>
            <RiskScoreMeter score={riskScore} level={riskLevel} />
            {onAskAssistant && (
              <button
                type="button"
                onClick={onAskAssistant}
                className="mt-2 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-[#223656] dark:bg-[#08101E] dark:text-cyan-300 dark:hover:bg-[#101E35] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ask AI About This Result
              </button>
            )}
          </div>
        </div>

        {metadata.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-4 dark:border-[#1B2C47]">
            {metadata.map((item) => (
              <div key={item.label} className="min-w-0">
                <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
                <p className="mt-0.5 truncate font-mono text-sm font-medium tabular-nums text-slate-900 dark:text-slate-100">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        )}
      </Surface>

      {aiExplanation && (
        <Surface className="p-6">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-cyan-700 dark:text-cyan-400">
            <Sparkles className="h-4 w-4" />
            <span>AI Security Explanation</span>
          </div>
          <div className="space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
            {aiExplanation}
          </div>
        </Surface>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Surface className="p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Security Findings
            </h3>
            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {findings.length} {findings.length === 1 ? 'signal' : 'signals'}
            </span>
          </div>

          {findings.length === 0 ? (
            <div className="flex items-start gap-3 py-4 text-sm text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-500" />
              <p>
                No suspicious heuristic, header, or domain impersonation signals were triggered.
                Always continue verifying unexpected requests through trusted channels.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-[#1B2C47]">
              {findings.map((finding, idx) => {
                const fMeta = riskMeta(finding.severity);
                return (
                  <div key={`${finding.title}-${idx}`} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {finding.title}
                      </p>
                      <span className="flex items-center gap-2 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        <span className={fMeta.textClass}>{finding.severity.charAt(0).toUpperCase() + finding.severity.slice(1)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{finding.category}</span>
                        {finding.scoreImpact > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">+{finding.scoreImpact}</span>
                          </>
                        )}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {finding.explanation}
                    </p>
                    {finding.evidence && (
                      <p className="mt-2 break-all rounded-md bg-slate-100 px-3 py-1.5 font-mono text-xs text-slate-700 dark:bg-[#08101E] dark:text-slate-300">
                        {finding.evidence}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Surface>

        <div className="space-y-6">
          <Surface className="p-6">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Recommended Actions
            </h3>
            <ul className="mt-4 space-y-3">
              {recommendedActions.map((action, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </Surface>

          {extractedUrls.length > 0 && (
            <Surface className="p-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Extracted Links
                </h3>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {extractedUrls.length}
                </span>
              </div>
              <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
                Displayed as plain text for safety. Do not click unverified links.
              </p>
              <ul className="space-y-2">
                {extractedUrls.map((url, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 break-all rounded-md bg-slate-100 px-2.5 py-2 font-mono text-xs text-slate-700 dark:bg-[#08101E] dark:text-slate-300"
                  >
                    <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{url}</span>
                  </li>
                ))}
              </ul>
            </Surface>
          )}
        </div>
      </div>
    </div>
  );
}
