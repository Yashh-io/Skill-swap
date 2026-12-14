import React from 'react';

function FlowingRibbonSVG({ gradientPrefix, flip = false }) {
  return (
    <svg
      viewBox="0 0 260 320"
      className={`h-full w-full overflow-visible ${flip ? '-scale-x-100' : ''}`}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${gradientPrefix}-indigo`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6366F1" stopOpacity="0.05" />
          <stop offset="50%" stopColor="#6366F1" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#818CF8" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id={`${gradientPrefix}-teal`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0D9488" stopOpacity="0.08" />
          <stop offset="50%" stopColor="#2DD4BF" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#0D9488" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id={`${gradientPrefix}-seafoam`} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.06" />
          <stop offset="50%" stopColor="#6366F1" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#818CF8" stopOpacity="0.08" />
        </linearGradient>
      </defs>

      <path
        d="M14,290 C68,230 18,160 88,108 C144,66 112,24 198,14"
        stroke={`url(#${gradientPrefix}-indigo)`}
        strokeWidth="2.2"
        strokeLinecap="round"
        className="animate-flow-wave-1"
      />
      <path
        d="M34,306 C92,240 42,168 112,118 C172,76 138,32 222,22"
        stroke={`url(#${gradientPrefix}-teal)`}
        strokeWidth="1.9"
        strokeLinecap="round"
        className="animate-flow-wave-2"
      />
      <path
        d="M52,312 C110,248 64,178 134,128 C196,84 162,40 244,34"
        stroke={`url(#${gradientPrefix}-seafoam)`}
        strokeWidth="1.6"
        strokeLinecap="round"
        className="animate-flow-wave-3"
      />
      <path
        d="M2,272 C52,216 12,148 74,98 C126,56 96,18 176,8"
        stroke={`url(#${gradientPrefix}-teal)`}
        strokeWidth="1.2"
        strokeDasharray="5 7"
        strokeLinecap="round"
        className="animate-flow-wave-4"
      />
    </svg>
  );
}

const STREAM_PARTICLES = [
  { top: '18%', delay: '0s', color: 'bg-[#0D9488] dark:bg-[#2DD4BF]' },
  { top: '46%', delay: '1.3s', color: 'bg-[#6366F1] dark:bg-[#818CF8]' },
  { top: '74%', delay: '2.5s', color: 'bg-[#2DD4BF] dark:bg-[#6366F1]' },
];

export default function HeroFlowRibbons({ pointerOffset }) {
  const shiftX = pointerOffset?.x ?? 0;
  const shiftY = pointerOffset?.y ?? 0;
  const isHovering = pointerOffset?.active ?? false;

  // When hovering hero, ribbons gently converge inward (max ±10px) + subtle mouse parallax
  const leftTransform = `translate3d(${(isHovering ? 6 : 0) + shiftX * 0.45}px, ${
    shiftY * 0.55
  }px, 0)`;
  const rightTransform = `translate3d(${(isHovering ? -6 : 0) - shiftX * 0.45}px, ${
    -shiftY * 0.55
  }px, 0)`;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Left Ambient Flowing Wave Ribbon */}
      <div
        style={{ transform: leftTransform }}
        className="absolute -left-10 top-6 hidden h-80 w-64 opacity-75 transition-transform duration-300 ease-out md:block lg:-left-4"
      >
        <FlowingRibbonSVG gradientPrefix="left-ribbon" />
      </div>

      {/* Right Ambient Flowing Wave Ribbon */}
      <div
        style={{ transform: rightTransform }}
        className="absolute -right-10 bottom-4 hidden h-80 w-64 opacity-75 transition-transform duration-300 ease-out md:block lg:-right-4"
      >
        <FlowingRibbonSVG gradientPrefix="right-ribbon" flip />
      </div>

      {/* Vertical Editorial Accent Line + Drifting Particle Stream (Left Edge Frame) */}
      <div
        style={{ transform: `translate3d(${shiftX * 0.25}px, 0, 0)` }}
        className="absolute bottom-14 left-3 top-16 hidden w-px bg-gradient-to-b from-transparent via-[#0D9488]/30 to-transparent transition-transform duration-300 ease-out xl:block dark:via-indigo-400/25"
      >
        {/* Top micro-pulse node */}
        <span className="absolute -left-[3px] top-6 flex h-2 w-2 items-center justify-center">
          <span className="animate-ping-slow absolute inline-flex h-3.5 w-3.5 rounded-full bg-[#0D9488] opacity-25 dark:bg-[#2DD4BF]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#0D9488] dark:bg-[#2DD4BF]" />
        </span>

        {/* Slow-drifting vertical particles */}
        {STREAM_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            style={{ top: p.top, animationDelay: p.delay }}
            className={`animate-particle-up absolute -left-[2px] h-1.5 w-1.5 rounded-full ${p.color}`}
          />
        ))}
      </div>

      {/* Vertical Editorial Accent Line + Drifting Particle Stream (Right Edge Frame) */}
      <div
        style={{ transform: `translate3d(${-shiftX * 0.25}px, 0, 0)` }}
        className="absolute bottom-14 right-3 top-16 hidden w-px bg-gradient-to-b from-transparent via-[#6366F1]/30 to-transparent transition-transform duration-300 ease-out xl:block dark:via-[#2DD4BF]/25"
      >
        {/* Bottom micro-pulse node */}
        <span className="absolute -left-[3px] bottom-8 flex h-2 w-2 items-center justify-center">
          <span className="animate-ping-slow absolute inline-flex h-3.5 w-3.5 rounded-full bg-[#6366F1] opacity-25 dark:bg-[#818CF8]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#6366F1] dark:bg-[#818CF8]" />
        </span>

        {STREAM_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            style={{ top: p.top, animationDelay: `${idx * 1.1 + 0.5}s` }}
            className={`animate-particle-up absolute -left-[2px] h-1.5 w-1.5 rounded-full ${p.color}`}
          />
        ))}
      </div>
    </div>
  );
}
