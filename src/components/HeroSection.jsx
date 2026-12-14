import React, { useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Award,
  CalendarCheck,
  Coins,
  Layers,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { MEMBERS, getMemberById, getOfferStats } from '../engine/skillSwapEngine';
import MentorAvatar from './MentorAvatar';
import HeroFlowRibbons from './HeroFlowRibbons';

function formatRelativeTime(ts, now) {
  const diffMin = Math.max(0, Math.floor((now - ts) / 60_000));
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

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

  // Recent live exchange activity derived from real ledger entries
  const recentFeed = [...state.ledger]
    .filter((entry) => entry.type !== 'Initial')
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 3);

  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0, active: false });

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1..1
    setPointerOffset({
      x: Math.max(-10, Math.min(10, nx * 10)),
      y: Math.max(-10, Math.min(10, ny * 10)),
      active: true,
    });
  };

  const handleHeroMouseLeave = () => {
    setPointerOffset({ x: 0, y: 0, active: false });
  };

  return (
    <section
      id="hero"
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
      className="editorial-grid-bg relative overflow-hidden border-b border-[#E7E5E4] bg-gradient-to-b from-white via-[#FAF8F5] to-[#FAF8F5] pb-14 pt-8 transition-colors duration-200 dark:border-white/[0.08] dark:bg-none dark:bg-transparent sm:pb-20 sm:pt-12"
    >
      {/* Fluid Ambient Flowing Lines & Vertical Particle Ribbons */}
      <HeroFlowRibbons pointerOffset={pointerOffset} />

      {/* Subtle ambient glow */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-teal-500/10 blur-[120px] dark:bg-indigo-500/15" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-blue-500/10 blur-[110px] dark:bg-violet-500/10" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        {/* Top Editorial Micro-Labels & Elevated Student Identity Badge */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#0D9488]/30 bg-teal-50 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0D9488] dark:border-indigo-500/25 dark:bg-indigo-500/15 dark:text-indigo-300">
              <span className="relative flex h-2 w-2 items-center justify-center">
                <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-[#0D9488] opacity-25 dark:bg-indigo-400" />
                <span className="h-2 w-2 rounded-full bg-[#0D9488] dark:bg-indigo-400" />
              </span>
              PEER EXCHANGE // SERIES 01
            </span>
            <span className="hidden sm:inline-flex items-center rounded-full border border-[#E7E5E4] bg-white px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-[#57534E] shadow-sm dark:border-white/[0.08] dark:bg-[#131A2A] dark:text-[#94A3B8]">
              [ 01 // 05 MODULES ]
            </span>
          </div>

          {/* MANDATORY STUDENT & ROLL NUMBER OFFICIAL GLOWING EDITORIAL BADGE */}
          <div className="inline-flex flex-wrap items-center gap-2.5 rounded-xl border border-[#0D9488]/30 bg-white/95 px-4 py-2 font-mono text-xs font-semibold text-[#1C1917] shadow-sm backdrop-blur-sm dark:border-indigo-400/35 dark:bg-[#131A2A]/95 dark:text-white dark:shadow-[0_0_24px_rgba(99,102,241,0.18),inset_0_1px_0_rgba(255,255,255,0.08)]">
            <span className="relative flex h-2.5 w-2.5 items-center justify-center">
              <span className="animate-ping-slow absolute inline-flex h-4 w-4 rounded-full bg-emerald-500 opacity-25" />
              <span className="h-2 w-2 rounded-full bg-emerald-500 dark:bg-[#34D399]" />
            </span>
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#0D9488] dark:text-indigo-400" />
            <span>Yash Sonawane</span>
            <span className="h-3.5 w-px bg-[#D6D3D1] dark:bg-white/20" />
            <span className="rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 text-[#0F766E] dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
              ROLL NO: 2601040102
            </span>
          </div>
        </div>

        {/* Main Hero Grid: Display Headline with Vertical Framing Line + Floating Live Exchange Feed */}
        <div className="relative mt-8 grid items-center gap-10 lg:grid-cols-12">
          <div className="relative z-10 lg:col-span-7">
            {/* Editorial framing header & micro-coordinates above headline */}
            <div className="mb-3 flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-[#57534E] dark:text-[#94A3B8]">
              <span className="inline-flex items-center gap-2 text-[#0D9488] dark:text-[#2DD4BF]">
                <span className="h-px w-6 bg-current" />
                | PEER EXCHANGE // TIME CREDIT PLATFORM
              </span>
              <span className="text-[#78716C] dark:text-[#94A3B8]">
                [ LIVE // 2601040102 ]
              </span>
            </div>

            {/* Vertical editorial accent bar + headline lockup */}
            <div className="relative pl-4 sm:pl-6">
              <div
                style={{
                  transform: `translate3d(${pointerOffset.x * 0.25}px, 0, 0)`,
                }}
                className="absolute bottom-2 left-0 top-2 w-[2px] rounded-full bg-gradient-to-b from-[#0D9488] via-[#6366F1] to-[#2DD4BF] transition-transform duration-300 ease-out"
              >
                <span className="animate-ping-slow absolute -left-[3px] top-1 h-2 w-2 rounded-full bg-[#2DD4BF] opacity-25" />
                <span className="animate-particle-up absolute -left-[2px] top-1/2 h-1.5 w-1.5 rounded-full bg-[#6366F1]" />
                <span
                  style={{ animationDelay: '1.6s' }}
                  className="animate-particle-up absolute -left-[2px] bottom-3 h-1.5 w-1.5 rounded-full bg-[#0D9488] dark:bg-[#2DD4BF]"
                />
              </div>

              <h1 className="font-display text-[4.5rem] leading-[0.88] tracking-tight text-[#1C1917] dark:text-white sm:text-[6.75rem] md:text-[8rem] xl:text-[8.75rem]">
                SKILL
                <span className="relative inline-block text-[#0D9488] dark:text-indigo-400">
                  SWAP
                  <span className="absolute -bottom-1.5 left-0 right-0 h-1.5 rounded-full bg-gradient-to-r from-[#0D9488] via-[#6366F1] to-[#2DD4BF]" />
                </span>
              </h1>
            </div>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#57534E] dark:text-[#CBD5E1] sm:text-lg">
              A calm, student-to-student time-credit exchange where every hour of mentorship
              earns verified Time Credits you can spend learning React, Figma, Ableton,
              Japanese, or Linear Algebra — pure peer reciprocity with full ledger transparency.
            </p>

            {/* Active Member Context & Hero CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('marketplace')}
                className="group inline-flex items-center gap-2 rounded-full bg-[#0D9488] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-teal-700 hover:brightness-105 active:scale-95 dark:bg-[#6366F1] dark:text-white dark:shadow-md dark:shadow-indigo-500/20 dark:hover:bg-[#4F46E5]"
              >
                <span>Explore Skills</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('mentor-desk')}
                className="inline-flex items-center gap-2 rounded-full border border-[#E7E5E4] bg-white px-6 py-3.5 text-sm font-semibold text-[#1C1917] shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#0D9488]/50 hover:bg-[#FAF8F5] active:scale-95 dark:border-white/[0.08] dark:bg-[#131A2A] dark:text-white dark:hover:border-indigo-400/40 dark:hover:bg-[#172033]"
              >
                <span>Open Mentor Desk</span>
              </button>

              <div className="flex items-center gap-2.5 rounded-full border border-[#E7E5E4] bg-white px-3.5 py-1.5 text-xs shadow-sm dark:border-white/[0.08] dark:bg-[#131A2A]">
                <MentorAvatar member={activeMember} size="sm" titlePrefix="Active Member" />
                <div>
                  <div className="font-semibold leading-tight text-[#1C1917] dark:text-white">
                    {activeMember.name}
                  </div>
                  <div className="font-mono text-[10px] font-semibold text-emerald-700 dark:text-[#FBBF24]">
                    {memberBalance} Credits Available
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Sleek Floating "Live Exchange Feed" Preview Widget */}
          <div className="relative lg:col-span-5">
            <div className="surface-card animate-float relative mx-auto max-w-md overflow-hidden p-5 sm:p-6">
              {/* Feed Header with Active Mentors Online */}
              <div className="flex items-center justify-between gap-2 border-b border-[#E7E5E4] pb-3.5 dark:border-white/[0.08]">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 text-[#0D9488] dark:bg-indigo-500/15 dark:text-indigo-300">
                    <Activity className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] dark:text-white">
                      Live Exchange Feed
                    </h2>
                    <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-[#34D399]">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>{MEMBERS.length} Active Mentors Online</span>
                    </div>
                  </div>
                </div>

                {/* Overlapping Mentor Avatar Stack */}
                <div className="flex -space-x-2">
                  {MEMBERS.map((m) => (
                    <MentorAvatar
                      key={m.id}
                      member={m}
                      size="sm"
                      showOnlineDot={false}
                      titlePrefix="Online Mentor"
                    />
                  ))}
                </div>
              </div>

              {/* Real-time Recent Activity List */}
              <div className="mt-3.5 space-y-2.5">
                {recentFeed.map((entry) => {
                  const actor = getMemberById(entry.memberId);
                  const isPositive = entry.amount > 0;
                  return (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] px-3 py-2.5 text-xs dark:border-white/[0.08] dark:bg-[#0B0F19]"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <MentorAvatar member={actor} size="sm" />
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-[#1C1917] dark:text-white">
                            {actor.name}{' '}
                            <span className="font-normal text-[#57534E] dark:text-[#94A3B8]">
                              · {entry.type}
                            </span>
                          </div>
                          <div className="truncate text-[11px] text-[#57534E] dark:text-[#CBD5E1]">
                            {entry.sessionId ? `${entry.sessionId} · ` : ''}
                            {formatRelativeTime(entry.createdAt, now)}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[11px] font-bold ${
                          isPositive
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-[#34D399]'
                            : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-[#FBBF24]'
                        }`}
                      >
                        {isPositive ? `+${entry.amount}` : entry.amount} Cr
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Live Community Metrics Footer */}
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#E7E5E4] pt-3.5 text-center dark:border-white/[0.08]">
                <div className="rounded-xl bg-[#FAF8F5] p-2 dark:bg-[#0B0F19]">
                  <div className="font-mono text-[10px] text-[#57534E] dark:text-[#94A3B8]">
                    CIRCULATED
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-[#1C1917] dark:text-[#FBBF24]">
                    {creditsCirculated} Cr
                  </div>
                </div>
                <div className="rounded-xl bg-[#FAF8F5] p-2 dark:bg-[#0B0F19]">
                  <div className="font-mono text-[10px] text-[#57534E] dark:text-[#94A3B8]">
                    OPEN SLOTS
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-emerald-700 dark:text-[#34D399]">
                    {totalOpenSlots} Live
                  </div>
                </div>
                <div className="rounded-xl bg-[#FAF8F5] p-2 dark:bg-[#0B0F19]">
                  <div className="font-mono text-[10px] text-[#57534E] dark:text-[#94A3B8]">
                    REFUND RULE
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-[#1C1917] dark:text-indigo-300">
                    &ge;2h 100%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Live Platform Stats Strip */}
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <div className="surface-card surface-card-hover p-4">
            <div className="flex items-center justify-between text-[#57534E] dark:text-[#94A3B8]">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider">
                Members
              </span>
              <Users className="h-4 w-4 text-[#0D9488] dark:text-indigo-400" />
            </div>
            <div className="mt-2 font-display text-3xl tracking-wide text-[#1C1917] dark:text-white">
              {MEMBERS.length}
            </div>
            <div className="mt-0.5 text-xs text-[#57534E] dark:text-[#CBD5E1]">
              Verified peer accounts
            </div>
          </div>

          <div className="surface-card surface-card-hover p-4">
            <div className="flex items-center justify-between text-[#57534E] dark:text-[#94A3B8]">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider">
                Skill Offers
              </span>
              <Layers className="h-4 w-4 text-[#2563EB] dark:text-indigo-300" />
            </div>
            <div className="mt-2 font-display text-3xl tracking-wide text-[#1C1917] dark:text-white">
              {state.offers.length}
            </div>
            <div className="mt-0.5 text-xs text-[#57534E] dark:text-[#CBD5E1]">
              {totalOpenSlots} open future slots
            </div>
          </div>

          <div className="surface-card surface-card-hover p-4">
            <div className="flex items-center justify-between text-[#57534E] dark:text-[#94A3B8]">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider">
                Swaps Done
              </span>
              <Award className="h-4 w-4 text-emerald-600 dark:text-[#34D399]" />
            </div>
            <div className="mt-2 font-display text-3xl tracking-wide text-[#1C1917] dark:text-white">
              {completedCount}
            </div>
            <div className="mt-0.5 text-xs text-[#57534E] dark:text-[#CBD5E1]">
              Completed peer sessions
            </div>
          </div>

          <div className="surface-card surface-card-hover p-4">
            <div className="flex items-center justify-between text-[#57534E] dark:text-[#94A3B8]">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider">
                Credits Flow
              </span>
              <Coins className="h-4 w-4 text-amber-600 dark:text-[#FBBF24]" />
            </div>
            <div className="mt-2 font-display text-3xl tracking-wide text-[#1C1917] dark:text-[#FBBF24]">
              {creditsCirculated} Cr
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-xs text-[#57534E] dark:text-[#CBD5E1]">
              <CalendarCheck className="h-3 w-3 text-emerald-600 dark:text-[#34D399]" />
              <span>Audited in ledger</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
