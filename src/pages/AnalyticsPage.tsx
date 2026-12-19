import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getUserAnalyticsLocal } from '../lib/localStore';
import { useAuth } from '../context/AuthContext';
import { formatShortDate } from '../lib/utils';
import { Surface } from '../components/ui/primitives';

const RANGE_OPTIONS: Array<{ value: '7d' | '30d' | '90d' | 'all'; label: string }> = [
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
  { value: '90d', label: '90 Days' },
  { value: 'all', label: 'All Time' },
];

export function AnalyticsPage() {
  const { profile } = useAuth();
  const [range, setRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  const data = useMemo(
    () => (profile ? getUserAnalyticsLocal(profile.id, range) : null),
    [profile, range],
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Security Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Real metrics calculated directly from your localStorage scan records.
          </p>
        </div>

        <div className="inline-flex rounded-lg bg-slate-200/80 p-1 dark:bg-[#0B1526]">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRange(opt.value)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                range === opt.value
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-cyan-500 dark:text-slate-950'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Surface className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Analyses</p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
            {data?.totalAnalyses ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {data?.totalEmails ?? 0} emails · {data?.totalUrls ?? 0} URLs
          </p>
        </Surface>
        <Surface className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Average Risk</p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
            {data?.avgRiskScore ?? 0}
            <span className="text-sm font-normal text-slate-400">/100</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Mean inspection score</p>
        </Surface>
        <Surface className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">High-Risk Detections</p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-orange-600 dark:text-orange-400">
            {data?.highRiskDetections ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">High & critical severity</p>
        </Surface>
        <Surface className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Phishing Ratio</p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-cyan-700 dark:text-cyan-400">
            {data?.phishingPercentage ?? 0}%
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {data?.phishingCount ?? 0} flagged phishing
          </p>
        </Surface>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Surface className="p-6 lg:col-span-8">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Detection Trends
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Volume of email scans, URL checks, and high-risk alerts
          </p>
          <div className="mt-5 h-72 w-full">
            {data && data.trends.length > 0 && data.totalAnalyses > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(v) => formatShortDate(v)}
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1526',
                      borderColor: '#1b2c47',
                      borderRadius: '0.5rem',
                      color: '#f1f5f9',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="emails"
                    name="Emails"
                    stroke="#06b6d4"
                    fill="#06b6d4"
                    fillOpacity={0.18}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="urls"
                    name="URLs"
                    stroke="#14b8a6"
                    fill="#14b8a6"
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="highRisk"
                    name="High Risk"
                    stroke="#ef4444"
                    fill="#ef4444"
                    fillOpacity={0.12}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-slate-300 text-sm text-slate-500 dark:border-[#223656] dark:text-slate-400">
                No scans recorded during this timeframe yet.
              </div>
            )}
          </div>
        </Surface>

        <Surface className="p-6 lg:col-span-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Risk Distribution
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Breakdown by severity band
          </p>
          <div className="mt-4 h-52 w-full">
            {data && data.totalAnalyses > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.riskDistribution.filter((d) => d.count > 0)}
                    dataKey="count"
                    nameKey="level"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {data.riskDistribution
                      .filter((d) => d.count > 0)
                      .map((entry) => (
                        <Cell key={entry.level} fill={entry.color} />
                      ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1526',
                      borderColor: '#1b2c47',
                      borderRadius: '0.5rem',
                      color: '#f1f5f9',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                Waiting for scan data
              </div>
            )}
          </div>
          <div className="mt-3 space-y-2 border-t border-slate-200 pt-3 dark:border-[#1B2C47]">
            {(data?.riskDistribution || []).map((row) => (
              <div key={row.level} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <span
                    className="h-2.5 w-2.5 rounded-sm"
                    style={{ backgroundColor: row.color }}
                  />
                  {row.level}
                </span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                  {row.count}
                </span>
              </div>
            ))}
          </div>
        </Surface>
      </div>

      <Surface className="p-6">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Top Finding Categories
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Most frequent phishing indicators triggered across your scans
        </p>
        <div className="mt-5 h-60 w-full">
          {data && data.topCategories.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.topCategories} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={150}
                  tick={{ fontSize: 12, fill: '#cbd5e1' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0b1526',
                    borderColor: '#1b2c47',
                    borderRadius: '0.5rem',
                    color: '#f1f5f9',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Findings" fill="#06b6d4" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-slate-300 text-sm text-slate-500 dark:border-[#223656] dark:text-slate-400">
              No indicator findings recorded yet.
            </div>
          )}
        </div>
      </Surface>
    </div>
  );
}
