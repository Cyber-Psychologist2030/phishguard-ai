import type {
  AnalyticsData,
  EmailAnalysisRecord,
  FindingItem,
  HistoryItem,
  LearningModuleItem,
  NotificationItem,
  UrlAnalysisRecord,
  UserProfile,
  UserRewardItem,
} from '../types/api';
import {
  analyzeEmailLocal,
  analyzeUrlLocal,
} from './analyzers';
import { LEARNING_MODULES } from './learningModules';

export const PRIMARY_ADMIN_EMAIL = 'rashidhania500@gmail.com';

function isPrimaryAdminEmail(email: string): boolean {
  return email.trim().toLowerCase() === PRIMARY_ADMIN_EMAIL;
}

const KEYS = {
  users: 'pg_local_users_v1',
  session: 'pg_local_session_v1',
  emails: 'pg_local_email_analyses_v1',
  urls: 'pg_local_url_analyses_v1',
  findings: 'pg_local_findings_v1',
  notifications: 'pg_local_notifications_v1',
  quizAttempts: 'pg_local_quiz_attempts_v1',
  rewards: 'pg_local_rewards_v1',
  audits: 'pg_local_audit_logs_v1',
  counters: 'pg_local_counters_v1',
} as const;

interface StoredUser extends UserProfile {
  passwordSalt: string;
  passwordHash: string;
}

interface StoredEmail extends EmailAnalysisRecord {
  userId: number;
}

interface StoredUrl extends UrlAnalysisRecord {
  userId: number;
}

interface StoredFinding extends FindingItem {
  id: number;
  userId: number;
  analysisType: 'email' | 'url';
  emailAnalysisId?: number;
  urlAnalysisId?: number;
  createdAt: string;
}

interface StoredNotification extends NotificationItem {
  userId: number;
}

interface StoredQuizAttempt {
  id: number;
  userId: number;
  moduleId: number;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  answers: number[];
  createdAt: string;
}

interface StoredReward extends UserRewardItem {
  userId: number;
}

export interface StoredAuditLog {
  id: number;
  userId: number | null;
  userEmail: string;
  action: string;
  resourceType: string;
  resourceId: string;
  createdAt: string;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function nextId(bucket: string): number {
  const counters = readJson<Record<string, number>>(KEYS.counters, {});
  const next = (counters[bucket] ?? 0) + 1;
  counters[bucket] = next;
  writeJson(KEYS.counters, counters);
  return next;
}

function toPublicProfile(user: StoredUser): UserProfile {
  const { passwordHash: _ph, passwordSalt: _ps, ...publicUser } = user;
  return publicUser;
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Minimal deterministic fallback if Web Crypto is unavailable
  let h = 2166136261;
  for (let i = 0; i < data.length; i++) {
    h ^= data[i];
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function createSalt(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return String(Date.now());
}

function addAudit(
  user: UserProfile | null,
  action: string,
  resourceType: string,
  resourceId = '',
): void {
  const audits = readJson<StoredAuditLog[]>(KEYS.audits, []);
  audits.unshift({
    id: nextId('audits'),
    userId: user?.id ?? null,
    userEmail: user?.email ?? 'local',
    action,
    resourceType,
    resourceId,
    createdAt: new Date().toISOString(),
  });
  writeJson(KEYS.audits, audits.slice(0, 200));
}

function pushNotification(
  userId: number,
  title: string,
  message: string,
  severity: 'info' | 'warning' | 'critical' | 'success',
  relatedType = '',
  relatedId: number | null = null,
): void {
  const items = readJson<StoredNotification[]>(KEYS.notifications, []);
  items.unshift({
    id: nextId('notifications'),
    userId,
    title,
    message,
    severity,
    isRead: false,
    relatedType,
    relatedId,
    createdAt: new Date().toISOString(),
  });
  writeJson(KEYS.notifications, items.slice(0, 200));
}

function awardRewardIfNew(
  userId: number,
  rewardKey: string,
  title: string,
  description: string,
  points: number,
  badgeTier: 'bronze' | 'silver' | 'gold' | 'platinum',
): boolean {
  const rewards = readJson<StoredReward[]>(KEYS.rewards, []);
  if (rewards.some((r) => r.userId === userId && r.rewardKey === rewardKey)) {
    return false;
  }
  const newReward: StoredReward = {
    id: nextId('rewards'),
    userId,
    rewardKey,
    title,
    description,
    points,
    badgeTier,
    earnedAt: new Date().toISOString(),
  };
  rewards.unshift(newReward);
  writeJson(KEYS.rewards, rewards);
  pushNotification(
    userId,
    `Badge Earned: ${title}`,
    `${description} (+${points} pts)`,
    'success',
    'reward',
    newReward.id,
  );
  return true;
}

// --- Auth & Users ---
export function getLocalUserCount(): number {
  return readJson<StoredUser[]>(KEYS.users, []).length;
}

function syncPrimaryAdminRole(users: StoredUser[]): boolean {
  let changed = false;
  for (const u of users) {
    if (isPrimaryAdminEmail(u.email) && u.role !== 'admin') {
      u.role = 'admin';
      u.updatedAt = new Date().toISOString();
      changed = true;
    }
  }
  if (changed) {
    writeJson(KEYS.users, users);
  }
  return changed;
}

export function getActiveLocalUser(): UserProfile | null {
  const session = readJson<{ userId: number } | null>(KEYS.session, null);
  if (!session) return null;
  const users = readJson<StoredUser[]>(KEYS.users, []);
  syncPrimaryAdminRole(users);
  const found = users.find((u) => u.id === session.userId);
  return found ? toPublicProfile(found) : null;
}

export async function registerLocalUser(input: {
  fullName: string;
  email: string;
  password: string;
  organization?: string;
}): Promise<UserProfile> {
  const email = input.email.trim().toLowerCase();
  const fullName = input.fullName.trim();
  if (!fullName) throw new Error('Please enter your full name.');
  if (!email || !email.includes('@')) throw new Error('Please enter a valid email address.');
  if (input.password.length < 6) throw new Error('Password must be at least 6 characters.');

  const users = readJson<StoredUser[]>(KEYS.users, []);
  if (users.some((u) => u.email.toLowerCase() === email)) {
    throw new Error('An account with this email already exists on this browser.');
  }

  const salt = createSalt();
  const hash = await hashPassword(input.password, salt);
  const now = new Date().toISOString();
  const id = nextId('users');
  const role: 'admin' | 'user' = isPrimaryAdminEmail(email) ? 'admin' : 'user';

  const newUser: StoredUser = {
    id,
    uid: `local-${id}-${salt.slice(0, 6)}`,
    email,
    fullName,
    avatarUrl: '',
    role,
    organization: (input.organization || '').trim(),
    emailNotifications: true,
    highRiskAlerts: true,
    learningReminders: true,
    theme: 'dark',
    createdAt: now,
    updatedAt: now,
    passwordSalt: salt,
    passwordHash: hash,
  };

  users.push(newUser);
  writeJson(KEYS.users, users);
  writeJson(KEYS.session, { userId: id });
  const pub = toPublicProfile(newUser);
  addAudit(pub, 'account.registered', 'profile', String(id));
  return pub;
}

export async function signInLocalUser(email: string, password: string): Promise<UserProfile> {
  const normalized = email.trim().toLowerCase();
  const users = readJson<StoredUser[]>(KEYS.users, []);
  const user = users.find((u) => u.email.toLowerCase() === normalized);
  if (!user) {
    throw new Error('No local account found with that email on this browser.');
  }
  const candidateHash = await hashPassword(password, user.passwordSalt);
  if (candidateHash !== user.passwordHash) {
    throw new Error('Incorrect password. Please try again.');
  }
  syncPrimaryAdminRole(users);
  writeJson(KEYS.session, { userId: user.id });
  const pub = toPublicProfile(user);
  addAudit(pub, 'account.signed_in', 'profile', String(user.id));
  return pub;
}

export function signOutLocalUser(): void {
  const active = getActiveLocalUser();
  if (active) {
    addAudit(active, 'account.signed_out', 'profile', String(active.id));
  }
  localStorage.removeItem(KEYS.session);
}

export function getProfileSummaryLocal(userId: number): {
  profile: UserProfile | null;
  unreadNotifications: number;
  totalPoints: number;
} {
  const users = readJson<StoredUser[]>(KEYS.users, []);
  syncPrimaryAdminRole(users);
  const found = users.find((u) => u.id === userId);
  if (!found) return { profile: null, unreadNotifications: 0, totalPoints: 0 };
  const unread = readJson<StoredNotification[]>(KEYS.notifications, []).filter(
    (n) => n.userId === userId && !n.isRead,
  ).length;
  const totalPoints = readJson<StoredReward[]>(KEYS.rewards, [])
    .filter((r) => r.userId === userId)
    .reduce((sum, r) => sum + r.points, 0);
  return { profile: toPublicProfile(found), unreadNotifications: unread, totalPoints };
}

export function updateLocalProfile(
  userId: number,
  updates: Partial<
    Pick<
      UserProfile,
      | 'fullName'
      | 'organization'
      | 'emailNotifications'
      | 'highRiskAlerts'
      | 'learningReminders'
      | 'theme'
    >
  >,
): UserProfile {
  const users = readJson<StoredUser[]>(KEYS.users, []);
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) throw new Error('Account not found.');
  users[idx] = {
    ...users[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  writeJson(KEYS.users, users);
  const pub = toPublicProfile(users[idx]);
  addAudit(pub, 'profile.updated', 'profile', String(userId));
  return pub;
}

// --- Email & URL Analyses ---
export function runAndSaveEmailAnalysis(
  user: UserProfile,
  input: {
    rawEmail: string;
    subject?: string;
    sender?: string;
    fileName?: string;
    includeSummary?: boolean;
  },
): { analysis: EmailAnalysisRecord; findings: FindingItem[] } {
  const result = analyzeEmailLocal(input);
  const id = nextId('emails');
  const now = new Date().toISOString();

  const record: StoredEmail = {
    id,
    userId: user.id,
    ...result.data,
    createdAt: now,
  };

  const emails = readJson<StoredEmail[]>(KEYS.emails, []);
  emails.unshift(record);
  writeJson(KEYS.emails, emails);

  const findingsStore = readJson<StoredFinding[]>(KEYS.findings, []);
  for (const f of result.findings) {
    findingsStore.unshift({
      ...f,
      id: nextId('findings'),
      userId: user.id,
      analysisType: 'email',
      emailAnalysisId: id,
      createdAt: now,
    });
  }
  writeJson(KEYS.findings, findingsStore);

  if (user.highRiskAlerts && (record.riskLevel === 'high' || record.riskLevel === 'critical')) {
    pushNotification(
      user.id,
      `${record.riskLevel === 'critical' ? 'Critical' : 'High'} phishing risk detected`,
      `Email "${record.subject.slice(0, 80)}" scored ${record.riskScore}/100.`,
      record.riskLevel === 'critical' ? 'critical' : 'warning',
      'email',
      id,
    );
  }

  awardRewardIfNew(
    user.id,
    'first_email_scan',
    'Inbox Sentinel',
    'Completed your first email phishing analysis.',
    50,
    'bronze',
  );
  addAudit(user, 'email.analyzed', 'email_analysis', String(id));

  const { userId: _uid, ...publicRecord } = record;
  return { analysis: publicRecord, findings: result.findings };
}

export function runAndSaveUrlAnalysis(
  user: UserProfile,
  rawUrl: string,
  includeSummary = true,
): { analysis: UrlAnalysisRecord; findings: FindingItem[] } {
  const result = analyzeUrlLocal(rawUrl, includeSummary);
  const id = nextId('urls');
  const now = new Date().toISOString();

  const record: StoredUrl = {
    id,
    userId: user.id,
    ...result.data,
    createdAt: now,
  };

  const urls = readJson<StoredUrl[]>(KEYS.urls, []);
  urls.unshift(record);
  writeJson(KEYS.urls, urls);

  const findingsStore = readJson<StoredFinding[]>(KEYS.findings, []);
  for (const f of result.findings) {
    findingsStore.unshift({
      ...f,
      id: nextId('findings'),
      userId: user.id,
      analysisType: 'url',
      urlAnalysisId: id,
      createdAt: now,
    });
  }
  writeJson(KEYS.findings, findingsStore);

  if (user.highRiskAlerts && (record.riskLevel === 'high' || record.riskLevel === 'critical')) {
    pushNotification(
      user.id,
      `${record.riskLevel === 'critical' ? 'Critical' : 'High'} URL risk detected`,
      `Domain "${record.domain}" scored ${record.riskScore}/100.`,
      record.riskLevel === 'critical' ? 'critical' : 'warning',
      'url',
      id,
    );
  }

  awardRewardIfNew(
    user.id,
    'first_url_scan',
    'Link Guardian',
    'Completed your first safe URL security inspection.',
    50,
    'bronze',
  );
  addAudit(user, 'url.analyzed', 'url_analysis', String(id));

  const { userId: _uid, ...publicRecord } = record;
  return { analysis: publicRecord, findings: result.findings };
}

// --- History ---
export function getUserHistoryLocal(userId: number): HistoryItem[] {
  const emails = readJson<StoredEmail[]>(KEYS.emails, []).filter((e) => e.userId === userId);
  const urls = readJson<StoredUrl[]>(KEYS.urls, []).filter((u) => u.userId === userId);

  return [
    ...emails.map((e) => ({
      id: e.id,
      type: 'email' as const,
      target: e.subject || e.senderAddress || 'Email scan',
      subtitle:
        e.senderAddress ||
        e.senderDomain ||
        (e.fileName ? `File: ${e.fileName}` : 'Pasted message'),
      riskScore: e.riskScore,
      riskLevel: e.riskLevel,
      confidenceScore: e.confidenceScore,
      isPhishing: e.isPhishing,
      summary: e.summary,
      createdAt: e.createdAt,
    })),
    ...urls.map((u) => ({
      id: u.id,
      type: 'url' as const,
      target: u.domain,
      subtitle: u.normalizedUrl,
      riskScore: u.riskScore,
      riskLevel: u.riskLevel,
      confidenceScore: u.confidenceScore,
      isPhishing: u.isPhishing,
      summary: u.summary,
      createdAt: u.createdAt,
    })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getAnalysisDetailLocal(
  userId: number,
  type: 'email' | 'url',
  id: number,
):
  | { type: 'email'; record: EmailAnalysisRecord; findings: FindingItem[] }
  | { type: 'url'; record: UrlAnalysisRecord; findings: FindingItem[] }
  | null {
  if (type === 'email') {
    const rec = readJson<StoredEmail[]>(KEYS.emails, []).find(
      (e) => e.id === id && e.userId === userId,
    );
    if (!rec) return null;
    const findings = readJson<StoredFinding[]>(KEYS.findings, [])
      .filter((f) => f.userId === userId && f.emailAnalysisId === id)
      .sort((a, b) => b.scoreImpact - a.scoreImpact);
    const { userId: _uid, ...publicRec } = rec;
    return { type: 'email', record: publicRec, findings };
  }

  const rec = readJson<StoredUrl[]>(KEYS.urls, []).find(
    (u) => u.id === id && u.userId === userId,
  );
  if (!rec) return null;
  const findings = readJson<StoredFinding[]>(KEYS.findings, [])
    .filter((f) => f.userId === userId && f.urlAnalysisId === id)
    .sort((a, b) => b.scoreImpact - a.scoreImpact);
  const { userId: _uid, ...publicRec } = rec;
  return { type: 'url', record: publicRec, findings };
}

export function deleteAnalysisLocal(
  user: UserProfile,
  type: 'email' | 'url',
  id: number,
): void {
  if (type === 'email') {
    writeJson(
      KEYS.emails,
      readJson<StoredEmail[]>(KEYS.emails, []).filter(
        (e) => !(e.userId === user.id && e.id === id),
      ),
    );
    writeJson(
      KEYS.findings,
      readJson<StoredFinding[]>(KEYS.findings, []).filter(
        (f) => !(f.userId === user.id && f.emailAnalysisId === id),
      ),
    );
  } else {
    writeJson(
      KEYS.urls,
      readJson<StoredUrl[]>(KEYS.urls, []).filter(
        (u) => !(u.userId === user.id && u.id === id),
      ),
    );
    writeJson(
      KEYS.findings,
      readJson<StoredFinding[]>(KEYS.findings, []).filter(
        (f) => !(f.userId === user.id && f.urlAnalysisId === id),
      ),
    );
  }
  addAudit(user, 'analysis.deleted', `${type}_analysis`, String(id));
}

// --- Analytics ---
export function getUserAnalyticsLocal(
  userId: number,
  range: '7d' | '30d' | '90d' | 'all',
): AnalyticsData {
  const now = new Date();
  let cutoffMs = 0;
  if (range === '7d') cutoffMs = now.getTime() - 7 * 86400_000;
  if (range === '30d') cutoffMs = now.getTime() - 30 * 86400_000;
  if (range === '90d') cutoffMs = now.getTime() - 90 * 86400_000;

  const emails = readJson<StoredEmail[]>(KEYS.emails, []).filter(
    (e) => e.userId === userId && new Date(e.createdAt).getTime() >= cutoffMs,
  );
  const urls = readJson<StoredUrl[]>(KEYS.urls, []).filter(
    (u) => u.userId === userId && new Date(u.createdAt).getTime() >= cutoffMs,
  );
  const findings = readJson<StoredFinding[]>(KEYS.findings, []).filter(
    (f) => f.userId === userId && new Date(f.createdAt).getTime() >= cutoffMs,
  );

  const combined = [
    ...emails.map((e) => ({
      type: 'email' as const,
      riskScore: e.riskScore,
      riskLevel: e.riskLevel,
      isPhishing: e.isPhishing,
      createdAt: new Date(e.createdAt),
    })),
    ...urls.map((u) => ({
      type: 'url' as const,
      riskScore: u.riskScore,
      riskLevel: u.riskLevel,
      isPhishing: u.isPhishing,
      createdAt: new Date(u.createdAt),
    })),
  ];

  const totalAnalyses = combined.length;
  const avgRiskScore =
    totalAnalyses > 0
      ? Math.round(combined.reduce((sum, i) => sum + i.riskScore, 0) / totalAnalyses)
      : 0;
  const highRiskDetections = combined.filter(
    (i) => i.riskLevel === 'high' || i.riskLevel === 'critical',
  ).length;
  const phishingCount = combined.filter((i) => i.isPhishing).length;
  const phishingPercentage =
    totalAnalyses > 0 ? Math.round((phishingCount / totalAnalyses) * 100) : 0;

  const riskDistribution = [
    { level: 'Low', count: combined.filter((i) => i.riskLevel === 'low').length, color: '#14b8a6' },
    { level: 'Medium', count: combined.filter((i) => i.riskLevel === 'medium').length, color: '#f59e0b' },
    { level: 'High', count: combined.filter((i) => i.riskLevel === 'high').length, color: '#f97316' },
    { level: 'Critical', count: combined.filter((i) => i.riskLevel === 'critical').length, color: '#ef4444' },
  ];

  const dayMap = new Map<string, { date: string; emails: number; urls: number; highRisk: number }>();
  const daysToFill = range === '7d' ? 7 : range === '30d' ? 30 : range === '90d' ? 30 : 14;
  if (range !== 'all') {
    for (let i = daysToFill - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400_000);
      const key = d.toISOString().slice(0, 10);
      dayMap.set(key, { date: key, emails: 0, urls: 0, highRisk: 0 });
    }
  }
  for (const item of combined) {
    const key = item.createdAt.toISOString().slice(0, 10);
    const entry = dayMap.get(key) ?? { date: key, emails: 0, urls: 0, highRisk: 0 };
    if (item.type === 'email') entry.emails += 1;
    else entry.urls += 1;
    if (item.riskLevel === 'high' || item.riskLevel === 'critical') entry.highRisk += 1;
    dayMap.set(key, entry);
  }
  const trends = Array.from(dayMap.values()).sort((a, b) => a.date.localeCompare(b.date));

  const categoryCounts = new Map<string, number>();
  for (const f of findings) {
    categoryCounts.set(f.category, (categoryCounts.get(f.category) ?? 0) + 1);
  }
  const topCategories = Array.from(categoryCounts.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    range,
    totalAnalyses,
    totalEmails: emails.length,
    totalUrls: urls.length,
    avgRiskScore,
    highRiskDetections,
    phishingCount,
    phishingPercentage,
    riskDistribution,
    trends,
    topCategories,
  };
}

// --- Notifications ---
export function getNotificationsLocal(userId: number): NotificationItem[] {
  return readJson<StoredNotification[]>(KEYS.notifications, [])
    .filter((n) => n.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function markNotificationReadLocal(userId: number, id: number): void {
  const items = readJson<StoredNotification[]>(KEYS.notifications, []).map((n) =>
    n.userId === userId && n.id === id ? { ...n, isRead: true } : n,
  );
  writeJson(KEYS.notifications, items);
}

export function markAllNotificationsReadLocal(userId: number): void {
  const items = readJson<StoredNotification[]>(KEYS.notifications, []).map((n) =>
    n.userId === userId ? { ...n, isRead: true } : n,
  );
  writeJson(KEYS.notifications, items);
}

// --- Learning & Rewards ---
export function getLearningModulesLocal(userId: number): LearningModuleItem[] {
  const attempts = readJson<StoredQuizAttempt[]>(KEYS.quizAttempts, []).filter(
    (a) => a.userId === userId,
  );
  return LEARNING_MODULES.map((mod) => {
    const modAttempts = attempts.filter((a) => a.moduleId === mod.id);
    const bestPercentage = modAttempts.reduce((max, a) => Math.max(max, a.percentage), 0);
    const passed = modAttempts.some((a) => a.passed);
    return {
      id: mod.id,
      slug: mod.slug,
      title: mod.title,
      category: mod.category,
      difficulty: mod.difficulty,
      durationMinutes: mod.durationMinutes,
      points: mod.points,
      summary: mod.summary,
      sections: mod.sections,
      quiz: mod.quiz.map(({ id, question, options }) => ({ id, question, options })),
      attemptCount: modAttempts.length,
      bestPercentage,
      passed,
    };
  });
}

export function submitQuizLocal(
  user: UserProfile,
  moduleId: number,
  answers: number[],
) {
  const mod = LEARNING_MODULES.find((m) => m.id === moduleId);
  if (!mod) throw new Error('Learning module not found.');
  if (answers.length !== mod.quiz.length) {
    throw new Error('Please answer every quiz question.');
  }

  let score = 0;
  const feedback = mod.quiz.map((q, idx) => {
    const selectedIndex = answers[idx];
    const correct = selectedIndex === q.correctIndex;
    if (correct) score += 1;
    return {
      id: q.id,
      correct,
      selectedIndex,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    };
  });

  const totalQuestions = mod.quiz.length;
  const percentage = Math.round((score / Math.max(1, totalQuestions)) * 100);
  const passed = percentage >= 70;

  const attempts = readJson<StoredQuizAttempt[]>(KEYS.quizAttempts, []);
  attempts.unshift({
    id: nextId('quizAttempts'),
    userId: user.id,
    moduleId,
    score,
    totalQuestions,
    percentage,
    passed,
    answers,
    createdAt: new Date().toISOString(),
  });
  writeJson(KEYS.quizAttempts, attempts);

  let rewardUnlocked = false;
  if (passed) {
    rewardUnlocked = awardRewardIfNew(
      user.id,
      `module_${mod.slug}`,
      `Completed: ${mod.title.split('&')[0].trim()}`,
      `Passed the "${mod.title}" quiz with ${percentage}%.`,
      mod.points,
      percentage === 100 ? 'gold' : 'silver',
    );
    if (percentage === 100) {
      awardRewardIfNew(
        user.id,
        'perfect_quiz_score',
        'Sharp Eye',
        'Scored 100% on a phishing awareness quiz.',
        100,
        'gold',
      );
    }
    const passedSet = new Set(
      attempts.filter((a) => a.userId === user.id && a.passed).map((a) => a.moduleId),
    );
    if (passedSet.size >= 3) {
      awardRewardIfNew(
        user.id,
        'three_modules_mastered',
        'Defense Specialist',
        'Passed at least 3 cybersecurity awareness modules.',
        200,
        'platinum',
      );
    }
  }

  addAudit(user, 'quiz.submitted', 'learning_module', String(moduleId));
  return { score, totalQuestions, percentage, passed, feedback, rewardUnlocked };
}

export function getRewardsLocal(userId: number) {
  const rewards = readJson<StoredReward[]>(KEYS.rewards, []).filter(
    (r) => r.userId === userId,
  );
  const attempts = readJson<StoredQuizAttempt[]>(KEYS.quizAttempts, []).filter(
    (a) => a.userId === userId,
  );
  const totalPoints = rewards.reduce((sum, r) => sum + r.points, 0);
  const passedModules = new Set(attempts.filter((a) => a.passed).map((a) => a.moduleId)).size;
  const totalModules = LEARNING_MODULES.length;
  const level =
    totalPoints >= 700
      ? 'Security Champion'
      : totalPoints >= 400
        ? 'Threat Defender'
        : totalPoints >= 150
          ? 'Vigilant Analyst'
          : 'Trainee';

  return {
    rewards,
    totalPoints,
    passedModules,
    totalModules,
    totalAttempts: attempts.length,
    level,
  };
}

// --- Admin Dashboard (localStorage) ---
export function getAdminOverviewLocal() {
  const rawUsers = readJson<StoredUser[]>(KEYS.users, []);
  syncPrimaryAdminRole(rawUsers);
  const users = rawUsers.map(toPublicProfile);
  const emails = readJson<StoredEmail[]>(KEYS.emails, []);
  const urls = readJson<StoredUrl[]>(KEYS.urls, []);
  const attempts = readJson<StoredQuizAttempt[]>(KEYS.quizAttempts, []);
  const audits = readJson<StoredAuditLog[]>(KEYS.audits, []);

  const highRiskTotal =
    emails.filter((e) => e.riskLevel === 'high' || e.riskLevel === 'critical').length +
    urls.filter((u) => u.riskLevel === 'high' || u.riskLevel === 'critical').length;

  return {
    stats: {
      totalUsers: users.length,
      totalEmailScans: emails.length,
      totalUrlScans: urls.length,
      highRiskTotal,
      learningModules: LEARNING_MODULES.length,
      quizAttempts: attempts.length,
    },
    users,
    auditLogs: audits,
  };
}

export function updateUserRoleLocal(
  actor: UserProfile,
  targetUserId: number,
  role: 'user' | 'admin',
): void {
  const users = readJson<StoredUser[]>(KEYS.users, []);
  const idx = users.findIndex((u) => u.id === targetUserId);
  if (idx === -1) throw new Error('User not found.');
  if (isPrimaryAdminEmail(users[idx].email) && role !== 'admin') {
    throw new Error('The primary administrator account cannot be demoted.');
  }
  users[idx].role = role;
  users[idx].updatedAt = new Date().toISOString();
  writeJson(KEYS.users, users);
  addAudit(actor, `user.role_${role}`, 'profile', String(targetUserId));
}

export function deleteLocalUserLocal(actor: UserProfile, targetUserId: number): void {
  if (actor.id === targetUserId) {
    throw new Error('You cannot delete your own active admin account.');
  }
  const existingUsers = readJson<StoredUser[]>(KEYS.users, []);
  const target = existingUsers.find((u) => u.id === targetUserId);
  if (target && isPrimaryAdminEmail(target.email)) {
    throw new Error('The primary administrator account cannot be deleted.');
  }
  writeJson(
    KEYS.users,
    existingUsers.filter((u) => u.id !== targetUserId),
  );
  writeJson(
    KEYS.emails,
    readJson<StoredEmail[]>(KEYS.emails, []).filter((e) => e.userId !== targetUserId),
  );
  writeJson(
    KEYS.urls,
    readJson<StoredUrl[]>(KEYS.urls, []).filter((u) => u.userId !== targetUserId),
  );
  writeJson(
    KEYS.findings,
    readJson<StoredFinding[]>(KEYS.findings, []).filter((f) => f.userId !== targetUserId),
  );
  writeJson(
    KEYS.notifications,
    readJson<StoredNotification[]>(KEYS.notifications, []).filter((n) => n.userId !== targetUserId),
  );
  writeJson(
    KEYS.quizAttempts,
    readJson<StoredQuizAttempt[]>(KEYS.quizAttempts, []).filter((q) => q.userId !== targetUserId),
  );
  writeJson(
    KEYS.rewards,
    readJson<StoredReward[]>(KEYS.rewards, []).filter((r) => r.userId !== targetUserId),
  );
  addAudit(actor, 'user.deleted', 'profile', String(targetUserId));
}

export function exportLocalDataJson(): string {
  const payload = {
    exportedAt: new Date().toISOString(),
    users: readJson<StoredUser[]>(KEYS.users, []).map(toPublicProfile),
    emailAnalyses: readJson<StoredEmail[]>(KEYS.emails, []),
    urlAnalyses: readJson<StoredUrl[]>(KEYS.urls, []),
    findings: readJson<StoredFinding[]>(KEYS.findings, []),
    notifications: readJson<StoredNotification[]>(KEYS.notifications, []),
    quizAttempts: readJson<StoredQuizAttempt[]>(KEYS.quizAttempts, []),
    rewards: readJson<StoredReward[]>(KEYS.rewards, []),
    auditLogs: readJson<StoredAuditLog[]>(KEYS.audits, []),
  };
  return JSON.stringify(payload, null, 2);
}

export function clearAllLocalData(): void {
  Object.values(KEYS).forEach((key) => localStorage.removeItem(key));
}
