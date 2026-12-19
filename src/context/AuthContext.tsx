import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getActiveLocalUser,
  getProfileSummaryLocal,
  registerLocalUser,
  signInLocalUser,
  signOutLocalUser,
} from '../lib/localStore';
import type { UserProfile } from '../types/api';

interface AuthContextValue {
  profile: UserProfile | null;
  unreadNotifications: number;
  totalPoints: number;
  loading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  register: (input: {
    fullName: string;
    email: string;
    password: string;
    organization?: string;
  }) => Promise<void>;
  signOutUser: () => void;
  refreshProfile: () => void;
  applyTheme: (theme: 'dark' | 'light') => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [totalPoints, setTotalPoints] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const applyTheme = useCallback((theme: 'dark' | 'light') => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('pg_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, []);

  const refreshProfile = useCallback(() => {
    const active = getActiveLocalUser();
    if (!active) {
      setProfile(null);
      setUnreadNotifications(0);
      setTotalPoints(0);
      return;
    }
    const summary = getProfileSummaryLocal(active.id);
    setProfile(summary.profile);
    setUnreadNotifications(summary.unreadNotifications);
    setTotalPoints(summary.totalPoints);
    if (summary.profile?.theme === 'light' || summary.profile?.theme === 'dark') {
      applyTheme(summary.profile.theme);
    }
  }, [applyTheme]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('pg_theme');
      if (saved === 'light' || saved === 'dark') applyTheme(saved);
      else applyTheme('dark');
    } catch {
      applyTheme('dark');
    }
    refreshProfile();
    setLoading(false);
  }, [applyTheme, refreshProfile]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      setError(null);
      try {
        const user = await signInLocalUser(email, password);
        const summary = getProfileSummaryLocal(user.id);
        setProfile(summary.profile);
        setUnreadNotifications(summary.unreadNotifications);
        setTotalPoints(summary.totalPoints);
        if (summary.profile?.theme) applyTheme(summary.profile.theme);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to sign in.';
        setError(msg);
        throw err;
      }
    },
    [applyTheme],
  );

  const register = useCallback(
    async (input: {
      fullName: string;
      email: string;
      password: string;
      organization?: string;
    }) => {
      setError(null);
      try {
        const user = await registerLocalUser(input);
        const summary = getProfileSummaryLocal(user.id);
        setProfile(summary.profile);
        setUnreadNotifications(summary.unreadNotifications);
        setTotalPoints(summary.totalPoints);
        if (summary.profile?.theme) applyTheme(summary.profile.theme);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to create account.';
        setError(msg);
        throw err;
      }
    },
    [applyTheme],
  );

  const signOutUser = useCallback(() => {
    signOutLocalUser();
    setProfile(null);
    setUnreadNotifications(0);
    setTotalPoints(0);
    setError(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        profile,
        unreadNotifications,
        totalPoints,
        loading,
        error,
        signIn,
        register,
        signOutUser,
        refreshProfile,
        applyTheme,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
