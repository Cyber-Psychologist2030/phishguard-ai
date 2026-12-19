import React, { useState } from 'react';
import { Moon, Sun, Download } from 'lucide-react';
import { exportLocalDataJson, updateLocalProfile } from '../lib/localStore';
import { useAuth } from '../context/AuthContext';
import { Button, Surface } from '../components/ui/primitives';

export function SettingsPage() {
  const { profile, applyTheme, refreshProfile } = useAuth();
  const [emailNotifications, setEmailNotifications] = useState(
    profile?.emailNotifications ?? true,
  );
  const [highRiskAlerts, setHighRiskAlerts] = useState(profile?.highRiskAlerts ?? true);
  const [learningReminders, setLearningReminders] = useState(
    profile?.learningReminders ?? true,
  );
  const [theme, setTheme] = useState<'dark' | 'light'>(profile?.theme || 'dark');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectTheme = (next: 'dark' | 'light') => {
    setTheme(next);
    applyTheme(next);
  };

  const handleSave = () => {
    if (!profile) return;
    setStatus(null);
    setError(null);
    try {
      updateLocalProfile(profile.id, {
        emailNotifications,
        highRiskAlerts,
        learningReminders,
        theme,
      });
      refreshProfile();
      setStatus('Preferences saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const handleExport = () => {
    const json = exportLocalDataJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `phishguard-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Customize alert preferences, appearance, and local data backups.
        </p>
      </div>

      <Surface className="space-y-6 p-6">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Appearance
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Dark Navy is the default PhishGuard AI workspace theme.
          </p>
          <div className="mt-4 inline-flex rounded-lg bg-slate-100 p-1 dark:bg-[#08101E]">
            <button
              type="button"
              onClick={() => selectTheme('dark')}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                theme === 'dark'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-cyan-500 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              Dark Navy
            </button>
            <button
              type="button"
              onClick={() => selectTheme('light')}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                theme === 'light'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-cyan-500 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              Light Mode
            </button>
          </div>
        </div>

        <div className="space-y-4 border-t border-slate-200 pt-6 dark:border-[#1B2C47]">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Alert Preferences
          </h2>

          {[
            {
              label: 'High-risk threat notifications',
              desc: 'Create an alert whenever an email or URL scores High or Critical.',
              checked: highRiskAlerts,
              onChange: setHighRiskAlerts,
            },
            {
              label: 'Email summary preferences',
              desc: 'Save preference for future reporting digests.',
              checked: emailNotifications,
              onChange: setEmailNotifications,
            },
            {
              label: 'Learning reminders',
              desc: 'Keep awareness module suggestions visible in your workspace.',
              checked: learningReminders,
              onChange: setLearningReminders,
            },
          ].map((pref) => (
            <label
              key={pref.label}
              className="flex items-start justify-between gap-4 py-1 cursor-pointer"
            >
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {pref.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{pref.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={pref.checked}
                onChange={(e) => pref.onChange(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 accent-cyan-500"
              />
            </label>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-[#1B2C47]">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Backup Local Data
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Download your localStorage users, checks, badges, and logs as JSON.
            </p>
          </div>
          <Button type="button" variant="secondary" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export JSON
          </Button>
        </div>

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        {status && <p className="text-sm text-teal-600 dark:text-teal-400">{status}</p>}

        <div className="flex justify-end border-t border-slate-200 pt-5 dark:border-[#1B2C47]">
          <Button type="button" onClick={handleSave}>
            Save Settings
          </Button>
        </div>
      </Surface>
    </div>
  );
}
