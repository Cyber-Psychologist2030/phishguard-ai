import React from 'react';

const NETWORK_NODES = [
  { x: 110, y: 120, r: 3.2, delay: '0s' },
  { x: 260, y: 78, r: 2.4, delay: '1.1s' },
  { x: 420, y: 175, r: 3.0, delay: '0.6s' },
  { x: 640, y: 95, r: 2.6, delay: '2.1s' },
  { x: 880, y: 160, r: 3.4, delay: '1.5s' },
  { x: 1090, y: 88, r: 2.6, delay: '0.3s' },
  { x: 1310, y: 155, r: 3.0, delay: '2.4s' },
  { x: 185, y: 310, r: 2.4, delay: '1.8s' },
  { x: 520, y: 360, r: 2.8, delay: '0.9s' },
  { x: 1010, y: 340, r: 2.5, delay: '2.7s' },
  { x: 1265, y: 390, r: 3.1, delay: '1.2s' },
];

const NETWORK_EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [0, 7],
  [2, 8],
  [4, 9],
  [6, 10],
  [7, 8],
  [9, 10],
];

export function CyberBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#F4F7FB] dark:bg-[#050B16]"
    >
      {/* Layered soft radial cyan, blue, and subtle indigo ambient illumination */}
      <div
        className="absolute inset-0 opacity-70 dark:opacity-100"
        style={{
          background:
            'radial-gradient(65% 48% at 18% 8%, rgba(6, 182, 212, 0.16), transparent 68%), radial-gradient(52% 44% at 84% 14%, rgba(56, 189, 248, 0.12), transparent 66%), radial-gradient(60% 45% at 50% 62%, rgba(79, 70, 229, 0.08), transparent 72%), radial-gradient(48% 36% at 82% 88%, rgba(20, 184, 166, 0.11), transparent 70%)',
        }}
      />

      {/* Subtle drifting architectural grid */}
      <div className="absolute -inset-12 opacity-25 dark:opacity-45">
        <div className="pg-cyber-grid pg-animate-grid h-full w-full" />
      </div>

      {/* Circuit-board trace patterns and digital network nodes */}
      <svg
        className="absolute inset-x-0 top-0 h-[560px] w-full opacity-35 dark:opacity-55"
        viewBox="0 0 1440 560"
        fill="none"
        preserveAspectRatio="xMidYMin slice"
      >
        <defs>
          <linearGradient id="pg-edge-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.05" />
            <stop offset="50%" stopColor="#22D3EE" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0.08" />
          </linearGradient>
        </defs>

        {/* Abstract orthogonal circuit traces */}
        <path
          d="M0 190 H140 L180 230 H320 L355 195 H490"
          stroke="url(#pg-edge-grad)"
          strokeWidth="1"
        />
        <path
          d="M1440 215 H1290 L1245 260 H1080 L1035 215 H910"
          stroke="url(#pg-edge-grad)"
          strokeWidth="1"
        />
        <path
          d="M40 420 H210 L255 375 H430"
          stroke="#06B6D4"
          strokeOpacity="0.14"
          strokeWidth="1"
        />
        <path
          d="M1400 445 H1210 L1165 400 H980"
          stroke="#14B8A6"
          strokeOpacity="0.16"
          strokeWidth="1"
        />

        {/* Subtle network connection edges */}
        {NETWORK_EDGES.map(([a, b], idx) => (
          <line
            key={idx}
            x1={NETWORK_NODES[a].x}
            y1={NETWORK_NODES[a].y}
            x2={NETWORK_NODES[b].x}
            y2={NETWORK_NODES[b].y}
            stroke="url(#pg-edge-grad)"
            strokeWidth="0.9"
            strokeDasharray={idx % 3 === 0 ? '4 6' : undefined}
          />
        ))}

        {/* Drifting data particles */}
        {NETWORK_NODES.map((node, idx) => (
          <g
            key={idx}
            className="pg-animate-node"
            style={{ animationDelay: node.delay }}
          >
            <circle
              cx={node.x}
              cy={node.y}
              r={node.r * 2.5}
              fill="#06B6D4"
              fillOpacity="0.1"
            />
            <circle
              cx={node.x}
              cy={node.y}
              r={node.r}
              fill={idx % 3 === 0 ? '#22D3EE' : '#14B8A6'}
              fillOpacity="0.72"
            />
          </g>
        ))}
      </svg>

      {/* Soft sweeping scanning beam */}
      <div className="absolute inset-0 overflow-hidden opacity-30 dark:opacity-55">
        <div
          className="pg-animate-scan h-28 w-full"
          style={{
            background:
              'linear-gradient(180deg, transparent 0%, rgba(6, 182, 212, 0.14) 50%, rgba(34, 211, 238, 0.24) 52%, transparent 100%)',
          }}
        />
      </div>

      {/* Bottom readability vignette fade */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#F4F7FB]/85 dark:to-[#050B16]/85" />
    </div>
  );
}
