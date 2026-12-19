import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Award, GraduationCap } from 'lucide-react';
import { getRewardsLocal } from '../lib/localStore';
import { useAuth } from '../context/AuthContext';
import { formatDateTime } from '../lib/utils';
import { Surface } from '../components/ui/primitives';

export function RewardsPage() {
  const { profile } = useAuth();
  const data = useMemo(() => (profile ? getRewardsLocal(profile.id) : null), [profile]);

  const progressPct =
    data && data.totalModules > 0
      ? Math.round((data.passedModules / data.totalModules) * 100)
      : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Learning Rewards
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track earned badges and progress saved in your browser.
          </p>
        </div>
        <Link
          to="/app/learning"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-cyan-600 px-4 text-sm font-medium text-white hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950 whitespace-nowrap"
        >
          <GraduationCap className="h-4 w-4" />
          Open Learning Center
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Surface className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Current Level</p>
          <p className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white">
            {data?.level || 'Trainee'}
          </p>
        </Surface>
        <Surface className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Points</p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-cyan-700 dark:text-cyan-400">
            {data?.totalPoints ?? 0}
          </p>
        </Surface>
        <Surface className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Modules Passed</p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
            {data?.passedModules ?? 0}
            <span className="text-sm font-normal text-slate-400">/{data?.totalModules ?? 6}</span>
          </p>
        </Surface>
        <Surface className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Badges Earned</p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-teal-600 dark:text-teal-400">
            {data?.rewards.length ?? 0}
          </p>
        </Surface>
      </div>

      <Surface className="p-6">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-900 dark:text-white">Curriculum Completion</span>
          <span className="font-mono tabular-nums text-cyan-700 dark:text-cyan-400">
            {progressPct}%
          </span>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#16253E]">
          <div
            className="h-full rounded-full bg-cyan-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </Surface>

      <Surface className="p-6">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Earned Badges
        </h2>
        {!data || data.rewards.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Complete your first scan or pass an awareness quiz to earn your first badge.
          </div>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.rewards.map((reward) => (
              <div
                key={reward.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-[#1B2C47] dark:bg-[#08101E]"
              >
                <div className="flex items-center justify-between">
                  <Award className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {reward.badgeTier.charAt(0).toUpperCase() + reward.badgeTier.slice(1)} · +{reward.points} pts
                  </span>
                </div>
                <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
                  {reward.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {reward.description}
                </p>
                <p className="mt-3 font-mono text-[11px] tabular-nums text-slate-400">
                  {formatDateTime(reward.earnedAt)}
                </p>
              </div>
            ))}
          </div>
        )}
      </Surface>
    </div>
  );
}
