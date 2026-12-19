import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link2, ShieldCheck } from 'lucide-react';
import { runAndSaveUrlAnalysis } from '../lib/localStore';
import { useAuth } from '../context/AuthContext';
import { Button, Input, Surface } from '../components/ui/primitives';
import { AnalysisResultView } from '../components/AnalysisResultView';
import type { FindingItem, UrlAnalysisRecord } from '../types/api';

export function UrlCheckerPage() {
  const { profile, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [urlInput, setUrlInput] = useState('');
  const [includeSummary, setIncludeSummary] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    analysis: UrlAnalysisRecord;
    findings: FindingItem[];
  } | null>(null);

  const handleInspect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setError(null);
    try {
      const saved = runAndSaveUrlAnalysis(profile, urlInput, includeSummary);
      setResult(saved);
      refreshProfile();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to inspect URL.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          URL Security Checker
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Inspect suspicious links locally for lookalike domains, typosquatting, shorteners,
          punycode, raw IPs, and redirect parameters. Never opens or navigates to submitted URLs.
        </p>
      </div>

      <Surface className="p-6">
        <form onSubmit={handleInspect} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="url-input" className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Suspicious URL or Domain
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                id="url-input"
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com/login"
                className="font-mono text-sm"
                autoComplete="off"
                spellCheck={false}
              />
              <Button type="submit" className="sm:w-44">
                <Link2 className="h-4 w-4" />
                Inspect URL
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={includeSummary}
                onChange={(e) => setIncludeSummary(e.target.checked)}
                className="h-4 w-4 rounded border-slate-400 accent-cyan-500"
              />
              <span>Include plain-language guided explanation</span>
            </label>
            <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-500" />
              <span>Zero outbound network requests · Safe local analysis</span>
            </p>
          </div>

          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          )}
        </form>
      </Surface>

      {result && (
        <AnalysisResultView
          title={result.analysis.domain}
          subtitle={result.analysis.normalizedUrl}
          riskScore={result.analysis.riskScore}
          riskLevel={result.analysis.riskLevel}
          confidenceScore={result.analysis.confidenceScore}
          summary={result.analysis.summary}
          recommendedActions={result.analysis.recommendedActions}
          findings={result.findings}
          aiExplanation={result.analysis.aiExplanation}
          analysisSource={result.analysis.analysisSource}
          metadata={[
            { label: 'Protocol', value: result.analysis.isHttps ? 'HTTPS' : 'HTTP (Unencrypted)' },
            { label: 'Shortener', value: result.analysis.isShortener ? 'Yes' : 'No' },
            { label: 'Lookalike Target', value: result.analysis.lookalikeTarget || 'None' },
            { label: 'Suspicious Params', value: String(result.analysis.suspiciousParams.length) },
          ]}
          onAskAssistant={() => navigate(`/app/assistant?type=url&id=${result.analysis.id}`)}
        />
      )}
    </div>
  );
}
