import React, { useState } from 'react';
import { updateLocalProfile } from '../lib/localStore';
import { useAuth } from '../context/AuthContext';
import { formatDateTime } from '../lib/utils';
import { Button, Input, Surface } from '../components/ui/primitives';

export function ProfilePage() {
  const { profile, totalPoints, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [organization, setOrganization] = useState(profile?.organization || '');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setStatus(null);
    setError(null);
    try {
      updateLocalProfile(profile.id, {
        fullName: fullName.trim() || profile.fullName,
        organization: organization.trim(),
      });
      refreshProfile();
      setStatus('Profile updated in local storage.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          User Profile
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Manage your PhishGuard AI identity stored locally on this browser.
        </p>
      </div>

      <Surface className="p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div
            aria-hidden="true"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-cyan-500/15 font-display text-xl font-semibold text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300"
          >
            {(profile?.fullName || profile?.email || 'U')
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part[0]?.toUpperCase() || '')
              .join('') || 'U'}
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {profile?.fullName || 'Security Analyst'}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{profile?.email}</p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
              Role: {profile?.role === 'admin' ? 'Administrator' : 'Member'} · {totalPoints} points · Joined{' '}
              {profile?.createdAt ? formatDateTime(profile.createdAt) : '—'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-6 space-y-4 border-t border-slate-200 pt-6 dark:border-[#1B2C47]">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="profile-name" className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Full Name
              </label>
              <Input
                id="profile-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="profile-org" className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Organization / Team (optional)
              </label>
              <Input
                id="profile-org"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Company or department"
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          {status && <p className="text-sm text-teal-600 dark:text-teal-400">{status}</p>}

          <div className="flex justify-end pt-2">
            <Button type="submit">Save Profile</Button>
          </div>
        </form>
      </Surface>
    </div>
  );
}
