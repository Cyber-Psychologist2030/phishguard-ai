import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { cn } from '../lib/utils';

export function BrandLogo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 whitespace-nowrap shrink-0', className)}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
        <ShieldCheck className="h-4.5 w-4.5" strokeWidth={2.2} />
      </span>
      <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white">
        PhishGuard AI
      </span>
    </span>
  );
}
