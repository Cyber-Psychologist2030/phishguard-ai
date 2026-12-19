export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  avatarUrl: string;
  role: 'user' | 'admin';
  organization: string;
  emailNotifications: boolean;
  highRiskAlerts: boolean;
  learningReminders: boolean;
  theme: 'dark' | 'light';
  createdAt: string;
  updatedAt: string;
}

export interface FindingItem {
  id?: number;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  evidence: string;
  explanation: string;
  scoreImpact: number;
}

export interface EmailAnalysisRecord {
  id: number;
  subject: string;
  senderAddress: string;
  senderDomain: string;
  replyTo: string;
  rawSnippet: string;
  fileName: string;
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  confidenceScore: number;
  isPhishing: boolean;
  summary: string;
  extractedUrls: string[];
  recommendedActions: string[];
  analysisSource: string;
  aiExplanation: string;
  createdAt: string;
}

export interface UrlAnalysisRecord {
  id: number;
  submittedUrl: string;
  normalizedUrl: string;
  finalUrl: string;
  domain: string;
  scheme: string;
  isHttps: boolean;
  isShortener: boolean;
  redirectCount: number;
  dnsResolved: boolean;
  resolvedIps: string[];
  httpStatus: number | null;
  lookalikeTarget: string;
  suspiciousParams: string[];
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  confidenceScore: number;
  isPhishing: boolean;
  summary: string;
  recommendedActions: string[];
  analysisSource: string;
  aiExplanation: string;
  createdAt: string;
}

export interface HistoryItem {
  id: number;
  type: 'email' | 'url';
  target: string;
  subtitle: string;
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  confidenceScore: number;
  isPhishing: boolean;
  summary: string;
  createdAt: string;
}

export interface AnalyticsData {
  range: '7d' | '30d' | '90d' | 'all';
  totalAnalyses: number;
  totalEmails: number;
  totalUrls: number;
  avgRiskScore: number;
  highRiskDetections: number;
  phishingCount: number;
  phishingPercentage: number;
  riskDistribution: Array<{ level: string; count: number; color: string }>;
  trends: Array<{ date: string; emails: number; urls: number; highRisk: number }>;
  topCategories: Array<{ category: string; count: number }>;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical' | 'success';
  isRead: boolean;
  relatedType: string;
  relatedId: number | null;
  createdAt: string;
}

export interface LearningModuleItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  durationMinutes: number;
  points: number;
  summary: string;
  sections: Array<{ heading: string; body: string; example?: string }>;
  quiz: Array<{ id: string; question: string; options: string[] }>;
  attemptCount: number;
  bestPercentage: number;
  passed: boolean;
}

export interface UserRewardItem {
  id: number;
  rewardKey: string;
  title: string;
  description: string;
  points: number;
  badgeTier: 'bronze' | 'silver' | 'gold' | 'platinum';
  earnedAt: string;
}
