import React from 'react';
import { ShieldCheck, Lock, MailSearch, Link2 } from 'lucide-react';
import { assetPath, GENERATED_ASSETS } from '../../lib/utils';

export function HeroShieldVisual() {
  return (
    <div className="relative flex h-full min-h-[340px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 bg-[#081224] p-6 shadow-sm dark:border-cyan-500/20">
      {/* Subtle hero artwork blended into deep navy */}
      <img
        src={assetPath(GENERATED_ASSETS.heroSoc)}
        alt="Layered glass security shields representing email and URL threat inspection"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover opacity-35"
      />
      <div className="absolute inset-0 bg-gradient-to-tr from-[#050B16]/95 via-[#07152B]/75 to-[#062438]/65" />

      {/* Precision SVG orbital shield visualization */}
      <div className="relative z-10 flex w-full max-w-[380px] flex-col items-center">
        <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
          <svg
            viewBox="0 0 280 280"
            className="absolute inset-0 h-full w-full"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="140"
              cy="140"
              r="128"
              stroke="#22D3EE"
              strokeOpacity="0.16"
              strokeWidth="1"
            />
            <circle
              cx="140"
              cy="140"
              r="98"
              stroke="#14B8A6"
              strokeOpacity="0.22"
              strokeWidth="1"
              strokeDasharray="6 8"
            />
            <g className="pg-animate-orbit">
              <path
                d="M140 12 A128 128 0 0 1 258 92"
                stroke="#22D3EE"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeOpacity="0.85"
              />
              <circle cx="258" cy="92" r="4" fill="#22D3EE" />
            </g>
            <g className="pg-animate-orbit-reverse">
              <path
                d="M140 238 A98 98 0 0 1 52 184"
                stroke="#818CF8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeOpacity="0.7"
              />
              <circle cx="52" cy="184" r="3.5" fill="#818CF8" />
            </g>
          </svg>

          {/* Central glowing glass shield emblem */}
          <div className="relative flex h-36 w-36 flex-col items-center justify-center rounded-3xl border border-cyan-400/35 bg-[#0A1830]/85 shadow-[0_0_50px_rgba(6,182,212,0.25)] backdrop-blur-md">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-300">
              <ShieldCheck className="h-9 w-9" strokeWidth={1.8} />
            </div>
            <p className="mt-2 font-display text-xs font-semibold tracking-wide text-white">
              PhishGuard AI
            </p>
            <p className="text-[11px] text-cyan-300/90">Client-Side Defense</p>
          </div>
        </div>

        {/* Clean capability summary row inside the hero visual */}
        <div className="mt-3 grid w-full grid-cols-3 gap-2 border-t border-white/10 pt-4 text-center text-white">
          <div className="space-y-1">
            <MailSearch className="mx-auto h-4 w-4 text-cyan-300" />
            <p className="text-[11px] font-medium text-slate-200">Headers & Body</p>
          </div>
          <div className="space-y-1">
            <Link2 className="mx-auto h-4 w-4 text-teal-300" />
            <p className="text-[11px] font-medium text-slate-200">URL Structure</p>
          </div>
          <div className="space-y-1">
            <Lock className="mx-auto h-4 w-4 text-indigo-300" />
            <p className="text-[11px] font-medium text-slate-200">Zero Auto-Open</p>
          </div>
        </div>
      </div>
    </div>
  );
}
