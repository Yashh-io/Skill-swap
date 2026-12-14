import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  CalendarCheck2,
  Clock,
  Coins,
  Menu,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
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
  activeBookingsCount,
  theme,
  onToggleTheme,
  now,
  onNavigate,
  activeSection,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [creditFlash, setCreditFlash] = useState(null); // 'gain' | 'spend' | null
  const prevWalletRef = useRef({ memberId: activeMemberId, balance: memberBalance });

  // Flash/pulse Credit Balance badge for 600ms when active member's credits change
  useEffect(() => {
    const prev = prevWalletRef.current;
    if (prev.memberId === activeMemberId && prev.balance !== memberBalance) {
      setCreditFlash(memberBalance > prev.balance ? 'gain' : 'spend');
      const timer = setTimeout(() => setCreditFlash(null), 600);
      prevWalletRef.current = { memberId: activeMemberId, balance: memberBalance };
      return () => clearTimeout(timer);
    }
    prevWalletRef.current = { memberId: activeMemberId, balance: memberBalance };
    return undefined;
  }, [activeMemberId, memberBalance]);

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

  const atLimit = activeBookingsCount >= 3;

  const creditPillFlashClass =
    creditFlash === 'gain'
      ? 'scale-105 border-emerald-400 bg-emerald-100 ring-2 ring-emerald-400/50 dark:border-emerald-400 dark:bg-emerald-500/30 dark:text-[#34D399] dark:ring-emerald-400/40'
      : creditFlash === 'spend'
      ? 'scale-105 border-rose-400 bg-rose-100 text-rose-800 ring-2 ring-rose-400/50 dark:border-rose-400 dark:bg-rose-500/25 dark:text-rose-200 dark:ring-rose-400/40'
      : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-300 hover:bg-emerald-100 hover:ring-2 hover:ring-emerald-500/15 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-[#FBBF24] dark:hover:border-amber-400/50 dark:hover:bg-amber-500/25 dark:hover:ring-2 dark:hover:ring-amber-400/20';

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7E5E4]/80 bg-white/80 backdrop-blur-md transition-colors duration-200 dark:border-white/[0.08] dark:bg-[#0B0F19]/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        {/* Brand Mark */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('hero');
          }}
          className="group flex items-center gap-2.5 shrink-0"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D9488] text-white shadow-sm transition-transform duration-200 ease-out group-hover:scale-105 dark:bg-[#6366F1] dark:shadow-md dark:shadow-indigo-500/25">
            <Sparkles className="h-4.5 w-4.5" />
          </span>
          <div className="leading-none">
            <span className="block font-display text-xl tracking-wider text-[#1C1917] dark:text-white">
              SKILLSWAP
            </span>
            <span className="block font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-[#0D9488] dark:text-indigo-400">
              TIME-CREDIT EXCHANGE
            </span>
          </div>
        </a>

        {/* Desktop Quick Links */}
        <nav className="hidden xl:flex items-center gap-1 rounded-full border border-[#E7E5E4] bg-[#FAF8F5]/90 px-1.5 py-1 dark:border-white/[0.08] dark:bg-[#131A2A]/90">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNavClick(link.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 ease-out ${
                  isActive
                    ? 'bg-[#0D9488] text-white shadow-sm dark:bg-[#6366F1] dark:text-white dark:shadow-md dark:shadow-indigo-500/20'
                    : 'text-[#57534E] hover:bg-black/[0.04] hover:text-[#1C1917] dark:text-[#94A3B8] dark:hover:bg-[#172033] dark:hover:text-white'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Live System Clock Pill */}
          <div
            title="Live System Clock used for 2-hour cancellation and session completion rules"
            className="hidden 2xl:flex items-center gap-1.5 rounded-full border border-[#E7E5E4] bg-[#FAF8F5] px-3 py-1.5 font-mono text-[11px] text-[#57534E] dark:border-white/[0.08] dark:bg-[#131A2A] dark:text-[#94A3B8]"
          >
            <Clock className="h-3.5 w-3.5 text-[#0D9488] dark:text-indigo-400" />
            <span>{formattedDate}</span>
            <span className="font-semibold text-[#1C1917] dark:text-white">
              {formattedClock}
            </span>
          </div>

          {/* Demo Member Switcher Dropdown */}
          <div className="relative flex items-center">
            <UserCheck className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#0D9488] dark:text-indigo-400" />
            <select
              aria-label="Demo Member Switcher"
              value={activeMemberId}
              onChange={(e) => onSelectMember(e.target.value)}
              className="appearance-none rounded-full border border-[#E7E5E4] bg-[#FAF8F5] py-1.5 pl-8 pr-7 text-xs font-semibold text-[#1C1917] outline-none transition-all duration-200 ease-out hover:border-[#0D9488]/60 hover:bg-white hover:ring-2 hover:ring-[#0D9488]/15 focus:ring-2 focus:ring-[#0D9488]/25 cursor-pointer dark:border-white/[0.08] dark:bg-[#131A2A] dark:text-white dark:hover:border-indigo-400/50 dark:hover:bg-[#172033] dark:hover:ring-2 dark:hover:ring-indigo-400/20 dark:focus:ring-indigo-500/30"
            >
              {MEMBERS.map((member) => (
                <option
                  key={member.id}
                  value={member.id}
                  className="bg-white text-[#1C1917] dark:bg-[#131A2A] dark:text-white"
                >
                  {member.name}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-2.5 text-[9px] text-[#57534E] dark:text-[#94A3B8]">
              ▼
            </span>
          </div>

          {/* Live Credit Balance Pill with 600ms transaction flash/pulse */}
          <button
            type="button"
            onClick={() => handleNavClick('wallet')}
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-xs font-semibold transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-95 ${creditPillFlashClass}`}
            title="Available Time Credits"
          >
            <Coins className="h-3.5 w-3.5" />
            <span>{memberBalance} Cr</span>
          </button>

          {/* Active Bookings Counter Badge (X / 3) */}
          <button
            type="button"
            onClick={() => handleNavClick('sessions')}
            title="Active booked sessions out of maximum 3 allowed"
            className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-xs font-semibold transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-95 ${
              atLimit
                ? 'border-amber-300 bg-amber-50 text-amber-800 hover:border-amber-400 hover:bg-amber-100 hover:ring-2 hover:ring-amber-500/20 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:border-amber-400/50 dark:hover:ring-2 dark:hover:ring-amber-400/20'
                : 'border-[#E7E5E4] bg-[#FAF8F5] text-[#57534E] hover:border-[#0D9488]/50 hover:bg-white hover:text-[#1C1917] hover:ring-2 hover:ring-[#0D9488]/15 dark:border-white/[0.08] dark:bg-[#131A2A] dark:text-[#CBD5E1] dark:hover:border-indigo-400/45 dark:hover:bg-[#172033] dark:hover:text-white dark:hover:ring-2 dark:hover:ring-indigo-400/20'
            }`}
          >
            <CalendarCheck2
              className={`h-3.5 w-3.5 ${
                atLimit
                  ? 'text-amber-600 dark:text-[#FBBF24]'
                  : 'text-[#0D9488] dark:text-indigo-400'
              }`}
            />
            <span>Active Bookings: {activeBookingsCount} / 3</span>
          </button>

          {/* Theme Toggle (Light / Dark) */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E7E5E4] bg-[#FAF8F5] text-[#57534E] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#0D9488]/60 hover:bg-white hover:text-[#1C1917] hover:ring-2 hover:ring-[#0D9488]/15 active:scale-95 dark:border-white/[0.08] dark:bg-[#131A2A] dark:text-[#CBD5E1] dark:hover:border-indigo-400/50 dark:hover:bg-[#172033] dark:hover:text-white dark:hover:ring-2 dark:hover:ring-indigo-400/20"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[#FBBF24]" />
            ) : (
              <Moon className="h-4 w-4 text-[#2563EB]" />
            )}
          </button>

          {/* Reset Demo Data Button */}
          <button
            type="button"
            onClick={onResetDemo}
            title="Reset Demo Data to fresh defaults"
            className="hidden lg:inline-flex items-center gap-1.5 rounded-full border border-[#E7E5E4] bg-white px-3 py-1.5 text-xs font-medium text-[#57534E] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-stone-300 hover:bg-[#FAF8F5] hover:text-[#1C1917] active:scale-95 dark:border-white/[0.08] dark:bg-[#131A2A] dark:text-[#CBD5E1] dark:hover:border-indigo-400/40 dark:hover:bg-[#172033] dark:hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Demo</span>
          </button>

          {/* Explore Skills Pill CTA */}
          <button
            type="button"
            onClick={() => handleNavClick('marketplace')}
            className="group hidden sm:inline-flex items-center gap-1 rounded-full bg-[#0D9488] px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-teal-700 hover:brightness-105 active:scale-95 dark:bg-[#6366F1] dark:text-white dark:shadow-md dark:shadow-indigo-500/20 dark:hover:bg-[#4F46E5]"
          >
            <span>Explore Skills</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
          </button>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex xl:hidden items-center justify-center rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] p-2 text-[#1C1917] hover:bg-stone-100 dark:border-white/[0.08] dark:bg-[#131A2A] dark:text-white dark:hover:bg-[#172033]"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E7E5E4] bg-white/95 px-4 py-4 backdrop-blur-md xl:hidden dark:border-white/[0.08] dark:bg-[#0B0F19]/95">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] px-3 py-2 font-mono text-xs dark:border-white/[0.08] dark:bg-[#131A2A]">
            <span className="flex items-center gap-1.5 text-[#57534E] dark:text-[#94A3B8]">
              <Clock className="h-3.5 w-3.5 text-[#0D9488] dark:text-indigo-400" />
              {formattedDate} · {formattedClock}
            </span>
            <div className="flex items-center gap-3">
              <span className="font-semibold text-emerald-700 dark:text-[#FBBF24]">
                {memberBalance} Cr
              </span>
              <span
                className={`font-semibold ${
                  atLimit
                    ? 'text-amber-700 dark:text-amber-300'
                    : 'text-[#1C1917] dark:text-white'
                }`}
              >
                Bookings: {activeBookingsCount}/3
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNavClick(link.id)}
                className={`rounded-xl px-3 py-2 text-left text-xs font-semibold transition-all duration-200 ease-out ${
                  activeSection === link.id
                    ? 'bg-[#0D9488] text-white dark:bg-[#6366F1] dark:text-white'
                    : 'bg-[#FAF8F5] text-[#57534E] hover:text-[#1C1917] dark:bg-[#131A2A] dark:text-[#CBD5E1] dark:hover:bg-[#172033] dark:hover:text-white'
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
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] py-2 text-xs font-semibold text-[#1C1917] dark:border-white/[0.08] dark:bg-[#131A2A] dark:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('marketplace')}
              className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#0D9488] py-2 text-xs font-semibold text-white dark:bg-[#6366F1] dark:text-white"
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
