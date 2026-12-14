import React, { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Lock,
  Star,
  User,
  X,
} from 'lucide-react';
import {
  formatDateTime,
  getMemberById,
  getOfferStats,
} from '../engine/skillSwapEngine';
import MentorAvatar from './MentorAvatar';

export default function BookingModal({
  offer,
  activeMember,
  memberBalance,
  now,
  onClose,
  onConfirmBook,
}) {
  const [selectedSlotId, setSelectedSlotId] = useState(() => {
    const firstOpen = offer.slots.find(
      (s) => s.bookedBySessionId === null && s.startTime > now
    );
    return firstOpen ? firstOpen.id : offer.slots[0]?.id || null;
  });

  if (!offer) return null;

  const mentor = getMemberById(offer.mentorId);
  const stats = getOfferStats(offer, now);
  const isOwnOffer = offer.mentorId === activeMember.id;
  const sortedSlots = [...offer.slots].sort((a, b) => a.startTime - b.startTime);

  const handleConfirm = () => {
    if (!selectedSlotId) return;
    onConfirmBook(offer.id, selectedSlotId);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm dark:bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="surface-card animate-modal-pop relative max-h-[90vh] w-full max-w-xl overflow-y-auto p-6 shadow-xl sm:p-7">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#0D9488] dark:border-indigo-500/25 dark:bg-indigo-500/15 dark:text-indigo-300">
                {offer.category}
              </span>
              <span className="rounded-full border border-[#E7E5E4] bg-[#FAF8F5] px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#57534E] dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-[#CBD5E1]">
                {offer.level}
              </span>
              {isOwnOffer && (
                <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300">
                  Your Offer
                </span>
              )}
            </div>
            <h3
              id="booking-modal-title"
              className="mt-3 text-xl font-bold text-[#1C1917] dark:text-white sm:text-2xl"
            >
              {offer.title}
            </h3>
            <p className="mt-1.5 text-sm text-[#57534E] dark:text-[#CBD5E1]">
              {offer.description}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] p-2 text-[#57534E] transition hover:bg-stone-100 hover:text-[#1C1917] dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-[#94A3B8] dark:hover:bg-[#172033] dark:hover:text-white"
            aria-label="Close booking modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Meta strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] p-3.5 dark:border-white/[0.08] dark:bg-[#0B0F19] sm:grid-cols-4">
          <div>
            <div className="font-mono text-[10px] uppercase text-[#57534E] dark:text-[#94A3B8]">
              Mentor
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#1C1917] dark:text-white">
              <MentorAvatar member={mentor} size="sm" />
              <span className="truncate">{mentor.name}</span>
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-[#57534E] dark:text-[#94A3B8]">
              Duration
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-[#1C1917] dark:text-white">
              <Clock className="h-3.5 w-3.5 text-[#0D9488] dark:text-indigo-400" />
              {offer.duration} mins
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-[#57534E] dark:text-[#94A3B8]">
              Cost
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 font-mono text-xs font-bold text-[#2563EB] dark:text-[#FBBF24]">
              <Coins className="h-3.5 w-3.5" />
              {offer.creditCost} Cr
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-[#57534E] dark:text-[#94A3B8]">
              Rating
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-[#1C1917] dark:text-white">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {stats.averageRating ? `${stats.averageRating} (${stats.reviewCount})` : 'New'}
            </div>
          </div>
        </div>

        {/* Balance check banner */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] px-4 py-2.5 text-xs dark:border-white/[0.08] dark:bg-[#0B0F19]">
          <span className="text-[#57534E] dark:text-[#CBD5E1]">
            Booking as <strong className="text-[#1C1917] dark:text-white">{activeMember.name}</strong>
          </span>
          <span
            className={`font-mono font-bold ${
              memberBalance >= offer.creditCost
                ? 'text-emerald-700 dark:text-[#34D399]'
                : 'text-rose-700 dark:text-rose-300'
            }`}
          >
            Wallet: {memberBalance} Cr {memberBalance < offer.creditCost ? '(Insufficient)' : ''}
          </span>
        </div>

        {/* Slot List */}
        <div className="mt-5">
          <div className="flex items-center justify-between">
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[#1C1917] dark:text-white">
              Select a Time Slot ({sortedSlots.length} total)
            </h4>
            <span className="text-[11px] text-[#57534E] dark:text-[#94A3B8]">
              1 learner per slot
            </span>
          </div>

          <div className="mt-3 space-y-2.5">
            {sortedSlots.map((slot) => {
              const isTaken = slot.bookedBySessionId !== null;
              const isPast = slot.startTime <= now;
              const isSelected = selectedSlotId === slot.id;
              const isAvailable = !isTaken && !isPast;

              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setSelectedSlotId(slot.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all duration-200 ease-out ${
                    isSelected
                      ? isAvailable
                        ? 'border-[#0D9488] bg-teal-50/70 ring-2 ring-[#0D9488]/20 hover:scale-[1.02] dark:border-indigo-400 dark:bg-indigo-500/15 dark:ring-indigo-500/25'
                        : 'cursor-not-allowed border-[#0D9488] bg-teal-50/70 ring-2 ring-[#0D9488]/20 dark:border-indigo-400 dark:bg-indigo-500/15 dark:ring-indigo-500/25'
                      : isAvailable
                      ? 'border-[#E7E5E4] bg-white hover:scale-[1.02] hover:border-[#0D9488] dark:border-white/[0.08] dark:bg-[#0B0F19] dark:hover:border-indigo-400 dark:hover:bg-[#172033]'
                      : 'cursor-not-allowed border-[#E7E5E4] bg-[#FAF8F5] opacity-75 hover:border-rose-300 dark:border-white/[0.08] dark:bg-[#0B0F19]/60 dark:hover:border-rose-500/35'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                        isAvailable
                          ? 'bg-teal-50 text-[#0D9488] dark:bg-indigo-500/15 dark:text-indigo-300'
                          : 'bg-stone-200/70 text-[#78716C] dark:bg-white/[0.06] dark:text-[#94A3B8]'
                      }`}
                    >
                      {isAvailable ? (
                        <Calendar className="h-4 w-4" />
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-[#1C1917] dark:text-white">
                        {formatDateTime(slot.startTime)}
                      </div>
                      <div className="text-xs text-[#57534E] dark:text-[#94A3B8]">
                        {offer.duration} min · Ends{' '}
                        {new Intl.DateTimeFormat('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        }).format(new Date(slot.startTime + offer.duration * 60_000))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isTaken ? (
                      <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300">
                        Already Booked ({slot.bookedBySessionId})
                      </span>
                    ) : isPast ? (
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300">
                        Past Time
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        Open
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Warning notice if own offer */}
        {isOwnOffer && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-[#FBBF24]" />
            <span>
              This is your own skill offer. Self-booking is blocked by platform rules.
            </span>
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#E7E5E4] pt-4 dark:border-white/[0.08]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#E7E5E4] bg-white px-5 py-2.5 text-xs font-semibold text-[#57534E] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-[#FAF8F5] hover:text-[#1C1917] active:scale-95 dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-[#CBD5E1] dark:hover:bg-[#172033] dark:hover:text-white"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!selectedSlotId || isOwnOffer}
            onClick={handleConfirm}
            className="inline-flex items-center gap-2 rounded-full bg-[#0D9488] px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-teal-700 hover:brightness-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 disabled:active:scale-100 dark:bg-[#6366F1] dark:text-white dark:shadow-md dark:shadow-indigo-500/20 dark:hover:bg-[#4F46E5]"
          >
            <Coins className="h-3.5 w-3.5" />
            Confirm Booking ({offer.creditCost} Cr)
          </button>
        </div>
      </div>
    </div>
  );
}
