import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MailSearch,
  Link2,
  History,
  BarChart3,
  Bot,
  GraduationCap,
  Award,
  Bell,
  UserCircle,
  Settings,
  ShieldAlert,
  Menu,
  X,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';

interface NavEntry {
  to: string;
  label: string;
  icon: React.FC<{ className?: string }>;
  adminOnly?: boolean;
}

const PRIMARY_NAV: NavEntry[] = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/email-scanner', label: 'Email Scanner', icon: MailSearch },
  { to: '/app/url-checker', label: 'URL Checker', icon: Link2 },
  { to: '/app/history', label: 'History', icon: History },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/app/assistant', label: 'AI Assistant', icon: Bot },
];

const SECONDARY_NAV: NavEntry[] = [
  { to: '/app/learning', label: 'Learning Center', icon: GraduationCap },
  { to: '/app/rewards', label: 'Rewards', icon: Award },
  { to: '/app/notifications', label: 'Notifications', icon: Bell },
  { to: '/app/profile', label: 'Profile', icon: UserCircle },
  { to: '/app/settings', label: 'Settings', icon: Settings },
  { to: '/app/admin', label: 'Admin Console', icon: ShieldAlert, adminOnly: true },
];

const ROUTE_TITLES: Record<string, string> = {
  '/app': 'Security Dashboard',
  '/app/email-scanner': 'Email Phishing Scanner',
  '/app/url-checker': 'URL Security Checker',
  '/app/history': 'Analysis History',
  '/app/analytics': 'Security Analytics',
  '/app/assistant': 'AI Cybersecurity Assistant',
  '/app/learning': 'Awareness & Learning Center',
  '/app/rewards': 'Learning Rewards',
  '/app/notifications': 'Notifications',
  '/app/profile': 'User Profile',
  '/app/settings': 'Settings',
  '/app/admin': 'Admin Dashboard',
};

export function AppLayout() {
  const { profile, unreadNotifications, totalPoints, signOutUser } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const currentTitle =
    ROUTE_TITLES[location.pathname] ||
    (location.pathname.startsWith('/app/history/') ? 'Analysis Details' : 'Workspace');

  const handleSignOut = async () => {
    await signOutUser();
    navigate('/');
  };

  const renderNavSection = (title: string, items: NavEntry[]) => (
    <div className="space-y-1">
      <p className="px-3 pb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
        {title}
      </p>
      {items
        .filter((item) => !item.adminOnly || profile?.role === 'admin')
        .map((item) => {
          const Icon = item.icon;
          const isExact = item.to === '/app';
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={isExact}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 whitespace-nowrap',
                  isActive
                    ? 'bg-cyan-500/12 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-[#101E35] dark:hover:text-white',
                )
              }
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.to === '/app/notifications' && unreadNotifications > 0 && (
                <span className="ml-2 font-mono text-xs font-semibold tabular-nums text-cyan-600 dark:text-cyan-400">
                  {unreadNotifications}
                </span>
              )}
            </NavLink>
          );
        })}
    </div>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-5 dark:bg-[#08101E]">
      <div className="space-y-6 overflow-y-auto">
        <div className="flex items-center justify-between px-1">
          <NavLink to="/" className="focus-visible:outline-none">
            <BrandLogo />
          </NavLink>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-6">
          {renderNavSection('Detection Workspace', PRIMARY_NAV)}
          {renderNavSection('Account & Training', SECONDARY_NAV)}
        </nav>
      </div>

      <div className="mt-6 border-t border-slate-200 pt-4 dark:border-[#1B2C47]">
        <div className="flex items-center gap-3 px-1">
          <div
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-500/15 font-display text-xs font-semibold text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300"
          >
            {(profile?.fullName || profile?.email || 'U')
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part[0]?.toUpperCase() || '')
              .join('') || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
              {profile?.fullName || 'Security Analyst'}
            </p>
            <p className="truncate text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {totalPoints} pts · {profile?.role === 'admin' ? 'Admin' : 'Member'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F4F7FB] text-slate-900 dark:bg-[#060D1A] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 dark:border-[#1B2C47] lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] border-r border-slate-200 shadow-2xl dark:border-[#1B2C47]">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md dark:border-[#1B2C47] dark:bg-[#060D1A]/90 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#101E35] lg:hidden cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-center gap-1.5 text-sm">
              <span className="hidden text-slate-500 dark:text-slate-400 sm:inline whitespace-nowrap">
                PhishGuard AI
              </span>
              <ChevronRight className="hidden h-4 w-4 text-slate-400 sm:inline shrink-0" />
              <span className="truncate font-display font-semibold text-slate-900 dark:text-white">
                {currentTitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <NavLink
              to="/app/email-scanner"
              className="hidden h-9 items-center rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-[#223656] dark:bg-[#0B1526] dark:text-slate-200 dark:hover:bg-[#101E35] sm:inline-flex whitespace-nowrap shrink-0"
            >
              Scan Email
            </NavLink>
            <NavLink
              to="/app/url-checker"
              className="inline-flex h-9 items-center rounded-lg bg-cyan-600 px-3.5 text-xs font-medium text-white transition-colors hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400 whitespace-nowrap shrink-0"
            >
              Check URL
            </NavLink>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
