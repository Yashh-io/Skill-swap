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

export default function App() {
  const [state, setState] = useState(() => loadInitialState());
  const [now, setNow] = useState(() => Date.now());
  const [selectedOfferId, setSelectedOfferId] = useState(null);
  const [activeSection, setActiveSection] = useState('marketplace');
  const [toasts, setToasts] = useState([]);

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

  const selectedOffer = selectedOfferId
    ? state.offers.find((o) => o.id === selectedOfferId) || null
    : null;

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
    <div className="min-h-screen bg-[#35006F] text-white">
      <Navbar
        activeMemberId={activeMember.id}
        onSelectMember={handleSelectMember}
        onResetDemo={handleResetDemo}
        memberBalance={memberBalance}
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
          />

          <MentorDeskModule
            state={state}
            activeMember={activeMember}
            now={now}
            onCreateOffer={handleCreateOffer}
            onCompleteSession={handleCompleteSession}
          />

          <LeaderboardModule state={state} activeMember={activeMember} />
        </div>
      </main>

      <footer className="border-t border-white/10 bg-[#1E0042]/80 py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-white/65 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg tracking-wider text-white">SKILLSWAP</span>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#F000D8]">
              PEER EXCHANGE // SERIES 01
            </span>
          </div>
          <div className="font-mono text-[11px] font-semibold text-white/85">
            Yash Sonawane · ROLL NO: [2601040102] · Persisted in localStorage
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
