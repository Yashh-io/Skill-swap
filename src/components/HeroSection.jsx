import React from 'react';
import {
  ArrowUpRight,
  Award,
  CalendarCheck,
  Clock,
  Coins,
  Layers,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { MEMBERS, getOfferStats } from '../engine/skillSwapEngine';

export default function HeroSection({
  state,
  activeMember,
  memberBalance,
  now,
  onNavigate,
}) {
  const totalOpenSlots = state.offers.reduce(
    (sum, offer) => sum + getOfferStats(offer, now).openSlotsCount,
    0
  );
  const completedCount = state.sessions.filter((s) => s.status === 'Completed').length;
  const creditsCirculated = state.ledger
    .filter((e) => e.type === 'Booking' || e.type === 'Earning')
    .reduce((sum, e) => sum + Math.abs(e.amount), 0);

  return (
    <section
      id="hero"
      className="editorial-grid-bg relative overflow-hidden border-b border-[#F000D8]/25 pb-14 pt-8 sm:pb-20 sm:pt-12"
    >
      {/* Ambient neon radial glows */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#F000D8]/25 blur-[120px]" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-[#F000D8]/15 blur-[110px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        {/* Top Editorial Micro-Labels & Mandatory Roll Number Badge */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#F000D8]/50 bg-[#1E0042]/90 px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#F000D8]">
              <span className="h-2 w-2 rounded-full bg-[#F000D8] animate-pulse" />
              PEER EXCHANGE // SERIES 01
            </span>
            <span className="inline-flex items-center rounded-full border border-white/20 bg-white/5 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-white/85">
              &ldquo;TEACH ONE HOUR. LEARN ONE HOUR.&rdquo;
            </span>
          </div>

          {/* MANDATORY STUDENT & ROLL NUMBER BADGE */}
          <div className="inline-flex flex-wrap items-center gap-2.5 rounded-xl border-2 border-[#F000D8] bg-[#1E0042] px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-white shadow-[0_0_24px_rgba(240,0,216,0.45)]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#F000D8]" />
            <span className="text-white">Yash Sonawane</span>
            <span className="text-[#F000D8]">|</span>
            <span className="rounded bg-[#F000D8]/20 px-2 py-0.5 text-white border border-[#F000D8]/40">
              ROLL NO: [2601040102]
            </span>
          </div>
        </div>

        {/* Main Hero Grid: Oversized Editorial Headline + Glowing 3D Wave Visual */}
        <div className="relative mt-8 grid items-center gap-10 lg:grid-cols-12">
          <div className="relative z-10 lg:col-span-7">
            <h1 className="font-display text-[4.5rem] leading-[0.86] tracking-tight text-white sm:text-[7rem] md:text-[8.5rem] xl:text-[9.5rem]">
              SKILL
              <span className="relative inline-block text-white">
                SWAP
                <span className="absolute -bottom-2 left-0 right-0 h-2 rounded-full bg-[#F000D8] shadow-[0_0_24px_#F000D8]" />
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
              A student-to-student time-credit economy where every hour of mentorship earns
              verified Time Credits you can spend learning React, Figma, Ableton, Japanese,
              or Linear Algebra — zero currency, pure peer reciprocity.
            </p>

            {/* Active Member Context & Hero CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('marketplace')}
                className="inline-flex items-center gap-2 rounded-full bg-[#F000D8] px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-white neon-glow transition hover:brightness-110 active:scale-95"
              >
                <span>Explore Skills</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('mentor-desk')}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#1E0042]/75 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-[#F000D8] hover:bg-[#1E0042]"
              >
                <span>Open Mentor Desk</span>
              </button>

              <div className="flex items-center gap-2.5 rounded-full border border-white/15 bg-[#1E0042]/80 px-4 py-2 text-xs">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F000D8]/25 font-mono text-[11px] font-bold text-[#F000D8] border border-[#F000D8]/40">
                  {activeMember.initials}
                </span>
                <div>
                  <div className="font-semibold text-white leading-tight">
                    {activeMember.name}
                  </div>
                  <div className="font-mono text-[10px] text-emerald-300">
                    {memberBalance} Credits Available
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Layered Neon-Magenta Abstract Glassmorphic / 3D Wave Visual */}
          <div className="relative lg:col-span-5">
            <div className="relative mx-auto flex max-w-md items-center justify-center py-4">
              {/* Glowing Neon 3D Ribbon Wave SVG */}
              <svg
                viewBox="0 0 480 380"
                className="animate-float-wave w-full drop-shadow-[0_0_38px_rgba(240,0,216,0.55)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="waveGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F000D8" stopOpacity="0.95" />
                    <stop offset="50%" stopColor="#A21CAF" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#1E0042" stopOpacity="0.9" />
                  </linearGradient>
                  <linearGradient id="waveGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
                    <stop offset="45%" stopColor="#F000D8" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#35006F" stopOpacity="0.4" />
                  </linearGradient>
                </defs>
                <path
                  d="M25,220 C85,95 170,310 245,175 C315,50 385,260 455,120 L455,250 C385,360 315,155 245,275 C170,390 85,190 25,310 Z"
                  fill="url(#waveGrad1)"
                />
                <path
                  d="M15,175 C95,55 185,265 265,130 C335,15 405,215 465,85"
                  fill="none"
                  stroke="url(#waveGrad2)"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <path
                  d="M35,260 C115,140 200,340 280,205 C350,90 415,280 465,165"
                  fill="none"
                  stroke="#F000D8"
                  strokeWidth="4"
                  strokeOpacity="0.75"
                  strokeLinecap="round"
                />
              </svg>

              {/* Floating Glassmorphic Card Layered Over Wave */}
              <div className="glass-card absolute inset-x-4 bottom-2 rounded-2xl p-4 sm:inset-x-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F000D8]">
                    LIVE PROTOCOL INVARIANT
                  </span>
                  <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                    SYNCED LEDGER
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <div className="text-sm font-bold text-white">
                    1 Hour Taught = 1–5 Time Credits
                  </div>
                  <div className="font-mono text-xs text-white/70">100% LocalStorage</div>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-center">
                  <div>
                    <div className="font-mono text-[10px] text-white/60">MAX ACTIVE</div>
                    <div className="font-bold text-white text-xs">3 Sessions</div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-white/60">REFUND &ge;2H</div>
                    <div className="font-bold text-emerald-300 text-xs">100% Cr</div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-white/60">REFUND &lt;2H</div>
                    <div className="font-bold text-[#F000D8] text-xs">50% Cr</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Live Platform Stats Strip */}
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <div className="glass-card rounded-2xl p-4">
            <div className="flex items-center justify-between text-white/65">
              <span className="font-mono text-[11px] uppercase tracking-wider">Members</span>
              <Users className="h-4 w-4 text-[#F000D8]" />
            </div>
            <div className="mt-2 font-display text-3xl tracking-wide text-white">
              {MEMBERS.length}
            </div>
            <div className="mt-0.5 text-xs text-white/60">Verified peer accounts</div>
          </div>

          <div className="glass-card rounded-2xl p-4">
            <div className="flex items-center justify-between text-white/65">
              <span className="font-mono text-[11px] uppercase tracking-wider">Skill Offers</span>
              <Layers className="h-4 w-4 text-[#F000D8]" />
            </div>
            <div className="mt-2 font-display text-3xl tracking-wide text-white">
              {state.offers.length}
            </div>
            <div className="mt-0.5 text-xs text-white/60">{totalOpenSlots} open future slots</div>
          </div>

          <div className="glass-card rounded-2xl p-4">
            <div className="flex items-center justify-between text-white/65">
              <span className="font-mono text-[11px] uppercase tracking-wider">Swaps Done</span>
              <Award className="h-4 w-4 text-[#F000D8]" />
            </div>
            <div className="mt-2 font-display text-3xl tracking-wide text-white">
              {completedCount}
            </div>
            <div className="mt-0.5 text-xs text-white/60">Completed peer sessions</div>
          </div>

          <div className="glass-card rounded-2xl p-4">
            <div className="flex items-center justify-between text-white/65">
              <span className="font-mono text-[11px] uppercase tracking-wider">Credits Flow</span>
              <Coins className="h-4 w-4 text-[#F000D8]" />
            </div>
            <div className="mt-2 font-display text-3xl tracking-wide text-white">
              {creditsCirculated} Cr
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-xs text-white/60">
              <CalendarCheck className="h-3 w-3 text-emerald-300" />
              <span>Audited in ledger</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
