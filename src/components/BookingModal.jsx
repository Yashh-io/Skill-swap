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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="glass-card relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl p-6 sm:p-7">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#F000D8]/20 px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#F000D8] border border-[#F000D8]/40">
                {offer.category}
              </span>
              <span className="rounded-full bg-white/10 px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white/85">
                {offer.level}
              </span>
              {isOwnOffer && (
                <span className="rounded-full bg-amber-400/20 px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300 border border-amber-400/40">
                  Your Offer
                </span>
              )}
            </div>
            <h3 id="booking-modal-title" className="mt-3 text-xl font-bold text-white sm:text-2xl">
              {offer.title}
            </h3>
            <p className="mt-1.5 text-sm text-white/75">{offer.description}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/15 bg-white/5 p-2 text-white/75 transition hover:bg-white/15 hover:text-white"
            aria-label="Close booking modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Meta strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-[#35006F]/55 p-3.5 sm:grid-cols-4">
          <div>
            <div className="font-mono text-[10px] uppercase text-white/55">Mentor</div>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-white">
              <User className="h-3.5 w-3.5 text-[#F000D8]" />
              {mentor.name}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-white/55">Duration</div>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-white">
              <Clock className="h-3.5 w-3.5 text-[#F000D8]" />
              {offer.duration} mins
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-white/55">Cost</div>
            <div className="mt-0.5 flex items-center gap-1.5 font-mono text-xs font-bold text-[#F000D8]">
              <Coins className="h-3.5 w-3.5" />
              {offer.creditCost} Cr
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-white/55">Rating</div>
            <div className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-white">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {stats.averageRating ? `${stats.averageRating} (${stats.reviewCount})` : 'New'}
            </div>
          </div>
        </div>

        {/* Balance check banner */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs">
          <span className="text-white/80">
            Booking as <strong className="text-white">{activeMember.name}</strong>
          </span>
          <span
            className={`font-mono font-bold ${
              memberBalance >= offer.creditCost ? 'text-emerald-300' : 'text-rose-400'
            }`}
          >
            Wallet: {memberBalance} Cr {memberBalance < offer.creditCost ? '(Insufficient)' : ''}
          </span>
        </div>

        {/* Slot List */}
        <div className="mt-5">
          <div className="flex items-center justify-between">
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-white/80">
              Select a Time Slot ({sortedSlots.length} total)
            </h4>
            <span className="text-[11px] text-white/60">1 learner per slot</span>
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
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                    isSelected
                      ? 'border-[#F000D8] bg-[#F000D8]/15 shadow-[0_0_20px_rgba(240,0,216,0.25)]'
                      : isAvailable
                      ? 'border-white/15 bg-[#35006F]/45 hover:border-[#F000D8]/60'
                      : 'border-white/10 bg-white/5 opacity-70 hover:border-rose-400/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                        isAvailable
                          ? 'bg-[#F000D8]/20 text-[#F000D8]'
                          : 'bg-white/10 text-white/50'
                      }`}
                    >
                      {isAvailable ? (
                        <Calendar className="h-4 w-4" />
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {formatDateTime(slot.startTime)}
                      </div>
                      <div className="text-xs text-white/60">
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
                      <span className="rounded-full border border-rose-400/40 bg-rose-500/20 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-rose-300">
                        Taken ({slot.bookedBySessionId})
                      </span>
                    ) : isPast ? (
                      <span className="rounded-full border border-amber-400/40 bg-amber-500/20 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-amber-300">
                        Past Start Time
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-emerald-300">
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
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3.5 py-2.5 text-xs text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
            <span>
              This is your own skill offer. Attempting to book will trigger the self-booking validation block.
            </span>
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/20 px-5 py-2.5 text-xs font-semibold text-white/85 transition hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!selectedSlotId}
            onClick={handleConfirm}
            className="inline-flex items-center gap-2 rounded-full bg-[#F000D8] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white neon-glow transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Coins className="h-3.5 w-3.5" />
            Confirm Booking ({offer.creditCost} Cr)
          </button>
        </div>
      </div>
    </div>
  );
}
