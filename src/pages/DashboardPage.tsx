import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, MailSearch, Link2, GraduationCap, ShieldAlert } from 'lucide-react';
import { getUserAnalyticsLocal, getUserHistoryLocal } from '../lib/localStore';
import { useAuth } from '../context/AuthContext';
import { formatShortDate, riskMeta } from '../lib/utils';
import { Surface } from '../components/ui/primitives';

export function DashboardPage() {
  const { profile, totalPoints } = useAuth();

  const analytics = useMemo(
    () => (profile ? getUserAnalyticsLocal(profile.id, '30d') : null),
    [profile],
  );
  const recent = useMemo(
    () => (profile ? getUserHistoryLocal(profile.id).slice(0, 6) : []),
    [profile],
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {profile?.fullName?.split(' ')[0] || 'Analyst'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            30-day summary calculated directly from your local browser storage.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/app/email-scanner"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-cyan-600 px-4 text-sm font-medium text-white transition-colors hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400 whitespace-nowrap"
          >
            <MailSearch className="h-4 w-4" />
            Scan Email
          </Link>
          <Link
            to="/app/url-checker"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-[#223656] dark:bg-[#0B1526] dark:text-slate-200 dark:hover:bg-[#101E35] whitespace-nowrap"
          >
            <Link2 className="h-4 w-4" />
            Check URL
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Surface className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Analyses</p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
            {analytics?.totalAnalyses ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {analytics?.totalEmails ?? 0} emails · {analytics?.totalUrls ?? 0} URLs
          </p>
        </Surface>
        <Surface className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Average Risk Score</p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
            {analytics?.avgRiskScore ?? 0}
            <span className="text-sm font-normal text-slate-400">/100</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Across last 30 days</p>
        </Surface>
        <Surface className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">High-Risk Detections</p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-orange-600 dark:text-orange-400">
            {analytics?.highRiskDetections ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {analytics?.phishingPercentage ?? 0}% flagged phishing
          </p>
        </Surface>
        <Surface className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Awareness Points</p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-cyan-700 dark:text-cyan-400">
            {totalPoints}
          </p>
          <Link
            to="/app/learning"
            className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-cyan-700 hover:underline dark:text-cyan-400"
          >
            Continue training
            <ArrowRight className="h-3 w-3" />
          </Link>
        </Surface>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Surface className="p-6 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Detection Activity (30 Days)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Daily email and URL inspections saved locally
              </p>
            </div>
            <Link
              to="/app/analytics"
              className="text-xs font-medium text-cyan-700 hover:underline dark:text-cyan-400"
            >
              Full Analytics
            </Link>
          </div>

          <div className="h-64 w-full">
            {analytics && analytics.totalAnalyses > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.trends}>
                  <defs>
                    <linearGradient id="pgCyanFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="pgOrangeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                    </linearGradient>
                  </defs>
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
                    name="Email Scans"
                    stroke="#06b6d4"
                    strokeWidth={2}
                    fill="url(#pgCyanFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="highRisk"
                    name="High Risk"
                    stroke="#f97316"
                    strokeWidth={2}
                    fill="url(#pgOrangeFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 px-6 text-center dark:border-[#223656]">
                <ShieldAlert className="h-8 w-8 text-slate-400" />
                <p className="mt-3 text-sm font-medium text-slate-900 dark:text-white">
                  No analyses recorded yet
                </p>
                <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
                  Run your first email scan or URL check to populate real charts and risk metrics.
                </p>
              </div>
            )}
          </div>
        </Surface>

        <Surface className="flex flex-col justify-between p-6">
          <div className="space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Quick Actions
            </h2>
            <div className="divide-y divide-slate-200 dark:divide-[#1B2C47]">
              {[
                {
                  to: '/app/email-scanner',
                  title: 'Inspect suspicious email',
                  desc: 'Paste content or upload .eml headers',
                  icon: MailSearch,
                },
                {
                  to: '/app/url-checker',
                  title: 'Verify a link safely',
                  desc: 'Check lookalikes, shorteners & parameters',
                  icon: Link2,
                },
                {
                  to: '/app/learning',
                  title: 'Take a phishing quiz',
                  desc: 'Build habits and earn reward badges',
                  icon: GraduationCap,
                },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.to}
                    to={action.to}
                    className="group flex items-start gap-3 py-3.5 first:pt-1 last:pb-0"
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900 group-hover:text-cyan-600 dark:text-slate-100 dark:group-hover:text-cyan-400 transition-colors">
                        {action.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{action.desc}</p>
                    </div>
                    <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-cyan-500 transition-colors" />
                  </Link>
                );
              })}
            </div>
          </div>
        </Surface>
      </div>

      <Surface className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-[#1B2C47]">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Recent Analyses
          </h2>
          <Link
            to="/app/history"
            className="text-xs font-medium text-cyan-700 hover:underline dark:text-cyan-400"
          >
            View All History
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Your completed email and URL scans will appear here.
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
                  <th className="px-6 py-3 text-right font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#1B2C47]">
                {recent.map((item) => {
                  const rMeta = riskMeta(item.riskLevel);
                  return (
                    <tr
                      key={`${item.type}-${item.id}`}
                      className="hover:bg-slate-50 dark:hover:bg-[#101E35]/60 transition-colors"
                    >
                      <td className="px-6 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {item.type === 'email' ? 'Email' : 'URL'}
                      </td>
                      <td className="max-w-xs truncate px-6 py-3">
                        <Link
                          to={`/app/history/${item.type}/${item.id}`}
                          className="font-medium text-slate-900 hover:text-cyan-600 dark:text-slate-100 dark:hover:text-cyan-400"
                        >
                          {item.target}
                        </Link>
                      </td>
                      <td className={`px-6 py-3 text-xs font-medium whitespace-nowrap ${rMeta.textClass}`}>
                        {rMeta.label}
                      </td>
                      <td className="px-6 py-3 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                        {item.riskScore}
                      </td>
                      <td className="px-6 py-3 text-right font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatShortDate(item.createdAt)}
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
