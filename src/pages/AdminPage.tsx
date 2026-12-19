import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, ShieldAlert, Trash2 } from 'lucide-react';
import {
  clearAllLocalData,
  deleteLocalUserLocal,
  exportLocalDataJson,
  getAdminOverviewLocal,
  updateUserRoleLocal,
} from '../lib/localStore';
import { useAuth } from '../context/AuthContext';
import { formatDateTime } from '../lib/utils';
import { Button, Surface } from '../components/ui/primitives';

export function AdminPage() {
  const { profile, signOutUser } = useAuth();
  const navigate = useNavigate();
  const [version, setVersion] = useState(0);
  const [confirmClear, setConfirmClear] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const data = useMemo(() => {
    void version;
    return getAdminOverviewLocal();
  }, [version]);

  if (!profile || profile.role !== 'admin') {
    return (
      <Surface className="p-8 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-amber-500" />
        <h1 className="mt-3 font-display text-lg font-semibold text-slate-900 dark:text-white">
          Administrator Access Required
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Only accounts with the administrator role can view platform-wide metrics and user
          management tools.
        </p>
      </Surface>
    );
  }

  const handleToggleRole = (targetId: number, currentRole: 'user' | 'admin') => {
    setError(null);
    if (targetId === profile.id && currentRole === 'admin') {
      setError('You cannot remove administrator access from your active account.');
      return;
    }
    try {
      updateUserRoleLocal(profile, targetId, currentRole === 'admin' ? 'user' : 'admin');
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update role.');
    }
  };

  const handleDeleteUser = (targetId: number) => {
    setError(null);
    try {
      deleteLocalUserLocal(profile, targetId);
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove user.');
    }
  };

  const handleExport = () => {
    const blob = new Blob([exportLocalDataJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `phishguard-admin-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearAll = () => {
    clearAllLocalData();
    signOutUser();
    navigate('/auth');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Manage localStorage users, review total checks, and inspect audit activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="secondary" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export Backup
          </Button>
          {confirmClear ? (
            <div className="flex items-center gap-2">
              <Button type="button" variant="danger" size="sm" onClick={handleClearAll}>
                Confirm Reset
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setConfirmClear(false)}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setConfirmClear(true)}
            >
              Reset Local Data
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Surface className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Local Accounts</p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
            {data.stats.totalUsers}
          </p>
        </Surface>
        <Surface className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Checks</p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-cyan-700 dark:text-cyan-400">
            {data.stats.totalEmailScans + data.stats.totalUrlScans}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {data.stats.totalEmailScans} emails · {data.stats.totalUrlScans} URLs
          </p>
        </Surface>
        <Surface className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">High-Risk Alerts</p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-orange-600 dark:text-orange-400">
            {data.stats.highRiskTotal}
          </p>
        </Surface>
        <Surface className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Quiz Attempts</p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-teal-600 dark:text-teal-400">
            {data.stats.quizAttempts}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {data.stats.learningModules} active modules
          </p>
        </Surface>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Surface className="overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-4 dark:border-[#1B2C47]">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Accounts
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs text-slate-500 dark:border-[#1B2C47] dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3 font-medium">User</th>
                  <th className="px-6 py-3 font-medium">Role</th>
                  <th className="px-6 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#1B2C47]">
                {data.users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-6 py-3">
                      <p className="font-medium text-slate-900 dark:text-white">{u.fullName || '—'}</p>
                      <p className="font-mono text-xs text-slate-500 dark:text-slate-400">{u.email}</p>
                    </td>
                    <td className="px-6 py-3 text-xs capitalize text-slate-600 dark:text-slate-300">
                      {u.role}
                    </td>
                    <td className="px-6 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {u.id !== profile.id && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleToggleRole(u.id, u.role)}
                              className="text-xs font-medium text-cyan-700 hover:underline dark:text-cyan-400 cursor-pointer"
                            >
                              {u.role === 'admin' ? 'Make Member' : 'Make Admin'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u.id)}
                              className="rounded p-1.5 text-slate-400 hover:bg-red-500/10 hover:text-red-500 cursor-pointer"
                              title="Delete account"
                              aria-label="Delete account"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                        {u.id === profile.id && (
                          <span className="text-xs text-slate-400">Active</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Surface>

        <Surface className="overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-4 dark:border-[#1B2C47]">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Recent Audit Activity
            </h2>
          </div>
          <div className="max-h-[420px] divide-y divide-slate-200 overflow-y-auto dark:divide-[#1B2C47]">
            {data.auditLogs.length === 0 ? (
              <p className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No audit events logged yet.
              </p>
            ) : (
              data.auditLogs.map((log) => (
                <div key={log.id} className="flex items-center justify-between gap-4 px-6 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
                      {log.action}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {log.userEmail || 'local'} · {log.resourceType}
                      {log.resourceId ? ` #${log.resourceId}` : ''}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-400">
                    {formatDateTime(log.createdAt)}
                  </span>
                </div>
              ))
            )}
          </div>
        </Surface>
      </div>
    </div>
  );
}
