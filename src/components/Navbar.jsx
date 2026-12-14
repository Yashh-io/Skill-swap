import React, { useState } from 'react';
import {
  ArrowUpRight,
  Clock,
  Coins,
  Menu,
  RotateCcw,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { MEMBERS } from '../engine/skillSwapEngine';

const NAV_LINKS = [
  { id: 'marketplace', label: 'Marketplace' },
  { id: 'wallet', label: 'Credit Wallet' },
  { id: 'sessions', label: 'My Sessions' },
  { id: 'mentor-desk', label: 'Mentor Desk' },
  { id: 'leaderboard', label: 'Leaderboard' },
];

export default function Navbar({
  activeMemberId,
  onSelectMember,
  onResetDemo,
  memberBalance,
  now,
  onNavigate,
  activeSection,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const formattedClock = new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date(now));

  const formattedDate = new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
  }).format(new Date(now));

  const handleNavClick = (sectionId) => {
    setMobileOpen(false);
    onNavigate(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#F000D8]/25 bg-[#1E0042]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand Mark */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('hero');
          }}
          className="group flex items-center gap-2.5 shrink-0"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F000D8] text-white shadow-[0_0_20px_rgba(240,0,216,0.55)] transition-transform group-hover:scale-105">
            <Sparkles className="h-5 w-5" />
          </span>
          <div className="leading-none">
            <span className="block font-display text-xl tracking-wider text-white">
              SKILLSWAP
            </span>
            <span className="block font-mono text-[9px] uppercase tracking-[0.22em] text-[#F000D8]">
              TIME-CREDIT EXCHANGE
            </span>
          </div>
        </a>

        {/* Desktop Quick Links */}
        <nav className="hidden lg:flex items-center gap-1 rounded-full border border-white/10 bg-[#35006F]/55 px-2 py-1">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNavClick(link.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-[#F000D8] text-white shadow-[0_0_16px_rgba(240,0,216,0.45)]'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Live System Clock Pill */}
          <div
            title="Live System Clock used for 2-hour cancellation and session completion rules"
            className="hidden xl:flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[11px] text-white/90"
          >
            <Clock className="h-3.5 w-3.5 text-[#F000D8]" />
            <span className="text-white/60">{formattedDate}</span>
            <span className="font-bold text-white">{formattedClock}</span>
          </div>

          {/* Demo Member Switcher Dropdown */}
          <div className="relative flex items-center">
            <UserCheck className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#F000D8]" />
            <select
              aria-label="Demo Member Switcher"
              value={activeMemberId}
              onChange={(e) => onSelectMember(e.target.value)}
              className="appearance-none rounded-full border border-[#F000D8]/50 bg-[#35006F] py-1.5 pl-8 pr-7 text-xs font-semibold text-white outline-none transition hover:border-[#F000D8] focus:ring-2 focus:ring-[#F000D8]/50 cursor-pointer"
            >
              {MEMBERS.map((member) => (
                <option key={member.id} value={member.id} className="bg-[#1E0042] text-white">
                  {member.name}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-2.5 text-[10px] text-white/70">
              ▼
            </span>
          </div>

          {/* Live Wallet Chip */}
          <button
            type="button"
            onClick={() => handleNavClick('wallet')}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 font-mono text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/25"
            title="Available Time Credits"
          >
            <Coins className="h-3.5 w-3.5" />
            <span>{memberBalance} Cr</span>
          </button>

          {/* Reset Demo Data Button */}
          <button
            type="button"
            onClick={onResetDemo}
            title="Reset Demo Data to fresh defaults"
            className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/85 transition hover:border-white/40 hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Demo Data</span>
          </button>

          {/* Explore Skills Pill CTA */}
          <button
            type="button"
            onClick={() => handleNavClick('marketplace')}
            className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#F000D8] px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-white shadow-[0_0_22px_rgba(240,0,216,0.55)] transition hover:brightness-110 active:scale-95"
          >
            <span>Explore Skills</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex lg:hidden items-center justify-center rounded-xl border border-white/20 bg-white/5 p-2 text-white hover:bg-white/10"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#1E0042] px-4 py-4 lg:hidden">
          <div className="mb-3 flex items-center justify-between rounded-xl border border-white/10 bg-[#35006F]/60 px-3 py-2 font-mono text-xs">
            <span className="flex items-center gap-1.5 text-white/80">
              <Clock className="h-3.5 w-3.5 text-[#F000D8]" />
              {formattedDate} · {formattedClock}
            </span>
            <span className="font-bold text-emerald-300">{memberBalance} Cr</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNavClick(link.id)}
                className={`rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                  activeSection === link.id
                    ? 'bg-[#F000D8] text-white'
                    : 'bg-white/5 text-white/85 hover:bg-white/10'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onResetDemo();
              }}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/5 py-2 text-xs font-semibold text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('marketplace')}
              className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#F000D8] py-2 text-xs font-bold text-white"
            >
              Explore Skills
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
