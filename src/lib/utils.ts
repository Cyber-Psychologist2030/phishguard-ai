import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function assetPath(relativePath: string): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  const normalized = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;
  return `${base}${normalized}`;
}

export function formatDateTime(value: string | Date): string {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(d);
}

export function formatShortDate(value: string | Date): string {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(d);
}

export function riskMeta(level: string): {
  label: string;
  textClass: string;
  barClass: string;
  subtleBgClass: string;
} {
  switch (level.toLowerCase()) {
    case 'critical':
      return {
        label: 'Critical Risk',
        textClass: 'text-red-500 dark:text-red-400',
        barClass: 'bg-red-500',
        subtleBgClass: 'bg-red-500/10',
      };
    case 'high':
      return {
        label: 'High Risk',
        textClass: 'text-orange-500 dark:text-orange-400',
        barClass: 'bg-orange-500',
        subtleBgClass: 'bg-orange-500/10',
      };
    case 'medium':
      return {
        label: 'Moderate Risk',
        textClass: 'text-amber-600 dark:text-amber-400',
        barClass: 'bg-amber-500',
        subtleBgClass: 'bg-amber-500/10',
      };
    default:
      return {
        label: 'Low Risk',
        textClass: 'text-teal-600 dark:text-teal-400',
        barClass: 'bg-teal-500',
        subtleBgClass: 'bg-teal-500/10',
      };
  }
}

export const GENERATED_ASSETS = {
  heroSoc: '/src/assets/images/hero_phishguard_soc_1797650407454.jpg',
  emailShield: '/src/assets/images/feature_email_shield_1797650407586.jpg',
  urlPrism: '/src/assets/images/feature_url_prism_1797650407382.jpg',
} as const;
