import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Trash2, ArrowRight } from 'lucide-react';
import { deleteAnalysisLocal, getUserHistoryLocal } from '../lib/localStore';
import { useAuth } from '../context/AuthContext';
import { formatDateTime, riskMeta } from '../lib/utils';
import { Input, Surface } from '../components/ui/primitives';
import type { HistoryItem } from '../types/api';

export function HistoryPage() {
  const { profile } = useAuth();
  const [version, setVersion] = useState(0);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'email' | 'url'>('all');
  const [riskFilter, setRiskFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');

  const items = useMemo(() => {
    void version;
    return profile ? getUserHistoryLocal(profile.id) : [];
  }, [profile, version]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (riskFilter === 'high' && item.riskLevel !== 'high' && item.riskLevel !== 'critical') return false;
      if (riskFilter === 'medium' && item.riskLevel !== 'medium') return false;
      if (riskFilter === 'low' && item.riskLevel !== 'low') return false;
      if (q) {
        return (
          item.target.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, query, typeFilter, riskFilter]);

  const handleDelete = (item: HistoryItem) => {
    if (!profile) return;
    deleteAnalysisLocal(profile, item.type, item.id);
    setVersion((v) => v + 1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Analysis History
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Search, inspect, or remove past email and URL scans saved in local storage.
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {filtered.length} of {items.length} records
        </span>
      </div>

      <Surface className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search subjects, senders, or domains..."
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-[#08101E]">
              {(['all', 'email', 'url'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    typeFilter === t
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-[#152642] dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {t === 'all' ? 'All Types' : t === 'email' ? 'Emails' : 'URLs'}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-[#08101E]">
              {(['all', 'high', 'medium', 'low'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRiskFilter(r)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    riskFilter === r
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-[#152642] dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {r === 'all' ? 'All Risk' : r === 'high' ? 'High / Crit' : r === 'medium' ? 'Moderate' : 'Low'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Surface>

      <Surface className="overflow-hidden">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              No matching analysis records
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Try clearing your filters or run a new email or URL scan.
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <Link
                to="/app/email-scanner"
                className="inline-flex h-9 items-center rounded-lg bg-cyan-600 px-4 text-xs font-medium text-white hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950"
              >
                Scan Email
              </Link>
              <Link
                to="/app/url-checker"
                className="inline-flex h-9 items-center rounded-lg border border-slate-300 px-4 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-[#223656] dark:text-slate-200 dark:hover:bg-[#101E35]"
              >
                Check URL
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs text-slate-500 dark:border-[#1B2C47] dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3 font-medium">Type</th>
                  <th className="px-6 py-3 font-medium">Target</th>
                  <th className="px-6 py-3 font-medium">Classification</th>
                  <th className="px-6 py-3 text-right font-medium">Score</th>
                  <th className="px-6 py-3 text-right font-medium">Analyzed</th>
                  <th className="px-6 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#1B2C47]">
                {filtered.map((item) => {
                  const meta = riskMeta(item.riskLevel);
                  return (
                    <tr
                      key={`${item.type}-${item.id}`}
                      className="hover:bg-slate-50 dark:hover:bg-[#101E35]/60 transition-colors"
                    >
                      <td className="px-6 py-3.5 text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {item.type === 'email' ? 'Email' : 'URL'}
                      </td>
                      <td className="max-w-sm px-6 py-3.5">
                        <Link
                          to={`/app/history/${item.type}/${item.id}`}
                          className="block truncate font-medium text-slate-900 hover:text-cyan-600 dark:text-slate-100 dark:hover:text-cyan-400"
                        >
                          {item.target}
                        </Link>
                        <p className="truncate font-mono text-xs text-slate-500 dark:text-slate-400">
                          {item.subtitle}
                        </p>
                      </td>
                      <td className={`px-6 py-3.5 text-xs font-medium whitespace-nowrap ${meta.textClass}`}>
                        {meta.label}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                        {item.riskScore}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatDateTime(item.createdAt)}
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/app/history/${item.type}/${item.id}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-cyan-700 hover:underline dark:text-cyan-400"
                          >
                            View
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="rounded p-1.5 text-slate-400 hover:bg-red-500/10 hover:text-red-500 cursor-pointer"
                            title="Delete record"
                            aria-label="Delete record"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Surface>
    </div>
  );
}
