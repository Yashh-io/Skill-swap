import React, { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import MarketplaceModule from './components/MarketplaceModule';
import WalletModule from './components/WalletModule';
import SessionsModule from './components/SessionsModule';
import MentorDeskModule from './components/MentorDeskModule';
import LeaderboardModule from './components/LeaderboardModule';
import BookingModal from './components/BookingModal';
import ToastContainer from './components/ToastContainer';
import {
  bookSession,
  buildDemoState,
  cancelSession,
  completeSession,
  createOffer,
  getMemberBalance,
  getMemberById,
  loadInitialState,
  rateSession,
  saveState,
} from './engine/skillSwapEngine';

const THEME_STORAGE_KEY = 'skillswap_theme';

export default function App() {
  const [state, setState] = useState(() => loadInitialState());
  const [now, setNow] = useState(() => Date.now());
  const [selectedOfferId, setSelectedOfferId] = useState(null);
  const [activeSection, setActiveSection] = useState('marketplace');
  const [toasts, setToasts] = useState([]);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  // Sync Tailwind dark class on <html> and persist preference
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  // Persist every state transition immediately to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Live 1-second system clock for 2-hour refund and session start checks
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const addToast = useCallback((type, message) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const activeMember = getMemberById(state.activeMemberId);
  const memberBalance = getMemberBalance(state, activeMember.id);
  const activeBookingsCount = state.sessions.filter(
    (s) => s.learnerId === activeMember.id && s.status === 'Booked'
  ).length;

  const selectedOffer = selectedOfferId
    ? state.offers.find((o) => o.id === selectedOfferId) || null
    : null;

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleNavigate = (sectionId) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectMember = (memberId) => {
    const target = getMemberById(memberId);
    setState((prev) => ({ ...prev, activeMemberId: memberId }));
    addToast('info', `Switched active member to ${target.name}.`);
  };

  const handleResetDemo = () => {
    const fresh = buildDemoState(Date.now());
    setState(fresh);
    setSelectedOfferId(null);
    addToast('success', 'Demo data reset to fresh starting state.');
  };

  const handleConfirmBook = (offerId, slotId) => {
    const result = bookSession(state, {
      learnerId: activeMember.id,
      offerId,
      slotId,
      now: Date.now(),
    });
    if (!result.ok) {
      addToast('error', result.error);
      return;
    }
    setState(result.state);
    setSelectedOfferId(null);
    addToast('success', result.message);
  };

  const handleCancelSession = (sessionId) => {
    const result = cancelSession(state, {
      sessionId,
      actorId: activeMember.id,
      now: Date.now(),
    });
    if (!result.ok) {
      addToast('error', result.error);
      return;
    }
    setState(result.state);
    addToast('success', result.message);
  };

  const handleCompleteSession = (sessionId) => {
    const result = completeSession(state, {
      sessionId,
      actorId: activeMember.id,
      now: Date.now(),
    });
    if (!result.ok) {
      addToast('error', result.error);
      return;
    }
    setState(result.state);
    addToast('success', result.message);
  };

  const handleRateSession = (sessionId, stars) => {
    const result = rateSession(state, {
      sessionId,
      actorId: activeMember.id,
      stars,
      now: Date.now(),
    });
    if (!result.ok) {
      addToast('error', result.error);
      return;
    }
    setState(result.state);
    addToast('success', result.message);
  };

  const handleCreateOffer = (payload) => {
    const result = createOffer(state, {
      ...payload,
      mentorId: activeMember.id,
      now: Date.now(),
    });
    if (!result.ok) {
      addToast('error', result.error);
      return result;
    }
    setState(result.state);
    addToast('success', result.message);
    return result;
  };

  return (
    <div className="dark-canvas-glow min-h-screen bg-[#FAF8F5] text-[#1C1917] transition-colors duration-200 dark:bg-[#0B0F19] dark:text-white">
      <Navbar
        activeMemberId={activeMember.id}
        onSelectMember={handleSelectMember}
        onResetDemo={handleResetDemo}
        memberBalance={memberBalance}
        activeBookingsCount={activeBookingsCount}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        now={now}
        onNavigate={handleNavigate}
        activeSection={activeSection}
      />

      <main>
        <HeroSection
          state={state}
          activeMember={activeMember}
          memberBalance={memberBalance}
          now={now}
          onNavigate={handleNavigate}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <MarketplaceModule
            state={state}
            activeMember={activeMember}
            now={now}
            onSelectOffer={(offer) => setSelectedOfferId(offer.id)}
          />

          <WalletModule
            state={state}
            activeMember={activeMember}
            onToast={addToast}
          />

          <SessionsModule
            state={state}
            activeMember={activeMember}
            now={now}
            onCancelSession={handleCancelSession}
            onRateSession={handleRateSession}
            onNavigate={handleNavigate}
          />

          <MentorDeskModule
            state={state}
            activeMember={activeMember}
            now={now}
            onCreateOffer={handleCreateOffer}
            onCompleteSession={handleCompleteSession}
            onNavigate={handleNavigate}
          />

          <LeaderboardModule state={state} activeMember={activeMember} />
        </div>
      </main>

      <footer className="border-t border-[#E7E5E4] bg-white py-8 transition-colors duration-200 dark:border-white/[0.08] dark:bg-[#131A2A]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-[#57534E] dark:text-[#CBD5E1] sm:px-6">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg tracking-wider text-[#1C1917] dark:text-white">
              SKILLSWAP
            </span>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0D9488] dark:text-indigo-400">
              PEER EXCHANGE // SERIES 01
            </span>
          </div>
          <div className="font-mono text-[11px] font-semibold text-[#1C1917] dark:text-white">
            Yash Sonawane · ROLL NO: 2601040102 · Persisted in localStorage
          </div>
        </div>
      </footer>

      {selectedOffer && (
        <BookingModal
          offer={selectedOffer}
          activeMember={activeMember}
          memberBalance={memberBalance}
          now={now}
          onClose={() => setSelectedOfferId(null)}
          onConfirmBook={handleConfirmBook}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
