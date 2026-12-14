import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Coins,
  Plus,
  Trash2,
  User,
} from 'lucide-react';
import {
  CATEGORIES,
  LEVELS,
  formatDateTime,
  getMemberById,
} from '../engine/skillSwapEngine';

function getDefaultFutureInput(hoursAhead = 4) {
  const d = new Date(Date.now() + hoursAhead * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function MentorDeskModule({
  state,
  activeMember,
  now,
  onCreateOffer,
  onCompleteSession,
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Programming');
  const [level, setLevel] = useState('Intermediate');
  const [duration, setDuration] = useState(60);
  const [creditCost, setCreditCost] = useState(3);
  const [description, setDescription] = useState('');
  const [slotInput, setSlotInput] = useState(() => getDefaultFutureInput(4));
  const [slots, setSlots] = useState([]);
  const [formError, setFormError] = useState('');
  const [slotError, setSlotError] = useState('');

  // Incoming bookings on the active member's offers sorted chronologically by startTime
  const incomingBookings = useMemo(() => {
    return state.sessions
      .filter((s) => s.mentorId === activeMember.id)
      .sort((a, b) => a.startTime - b.startTime);
  }, [state.sessions, activeMember.id]);

  const handleAddSlot = () => {
    setSlotError('');
    if (!slotInput) {
      setSlotError('Please pick a date and time for the slot.');
      return;
    }
    const ts = new Date(slotInput).getTime();
    if (!Number.isFinite(ts)) {
      setSlotError('Invalid date/time value.');
      return;
    }
    if (ts <= Date.now()) {
      setSlotError('Slot start time must be in the future.');
      return;
    }
    if (slots.includes(ts)) {
      setSlotError('This exact slot time is already added.');
      return;
    }
    setSlots((prev) => [...prev, ts].sort((a, b) => a - b));
    setFormError('');
  };

  const handleRemoveSlot = (ts) => {
    setSlots((prev) => prev.filter((item) => item !== ts));
  };

  const handlePublishOffer = (e) => {
    e.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('Offer title is required.');
      return;
    }
    const costNum = Number(creditCost);
    if (!Number.isInteger(costNum) || costNum < 1 || costNum > 5) {
      setFormError('Credit cost must be a whole number between 1 and 5.');
      return;
    }
    if (slots.length === 0) {
      setFormError('Please add at least 1 future time slot before publishing.');
      return;
    }
    const hasPast = slots.some((ts) => ts <= Date.now());
    if (hasPast) {
      setFormError('One or more slots are now in the past. Please remove past slots.');
      return;
    }

    const res = onCreateOffer({
      title,
      category,
      level,
      duration: Number(duration),
      creditCost: costNum,
      slotTimestamps: slots,
      description,
    });

    if (!res.ok) {
      setFormError(res.error);
      return;
    }

    // Reset form on success
    setTitle('');
    setDescription('');
    setSlots([]);
    setSlotInput(getDefaultFutureInput(5));
    setFormError('');
    setSlotError('');
  };

  return (
    <section id="mentor-desk" className="scroll-mt-24 border-t border-white/10 py-12">
      <div>
        <div className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#F000D8]">
          MODULE E // MENTOR DESK (MENTOR VIEW)
        </div>
        <h2 className="mt-1 font-display text-4xl tracking-wide text-white sm:text-5xl">
          TEACH &amp; MANAGE BOOKINGS
        </h2>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left: Create New Offer Form */}
        <form
          onSubmit={handlePublishOffer}
          noValidate
          className="glass-card rounded-3xl p-6 lg:col-span-5"
        >
          <div className="flex items-center gap-2">
            <CalendarPlus className="h-5 w-5 text-[#F000D8]" />
            <h3 className="text-lg font-bold text-white">Create New Skill Offer</h3>
          </div>
          <p className="mt-1 text-xs text-white/65">
            Publishing as <strong className="text-white">{activeMember.name}</strong>
          </p>

          <div className="mt-5 space-y-4">
            {/* Title */}
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-white/75">
                Skill Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Tailwind CSS Layout Workshop"
                className="mt-1.5 w-full rounded-2xl border border-white/15 bg-[#35006F]/70 px-4 py-2.5 text-sm text-white placeholder-white/40 outline-none focus:border-[#F000D8]"
              />
            </div>

            {/* Category & Level */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-white/75">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-white/15 bg-[#35006F]/70 px-3 py-2.5 text-sm text-white outline-none focus:border-[#F000D8]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-[#1E0042]">
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-white/75">
                  Level
                </label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-white/15 bg-[#35006F]/70 px-3 py-2.5 text-sm text-white outline-none focus:border-[#F000D8]"
                >
                  {LEVELS.map((l) => (
                    <option key={l} value={l} className="bg-[#1E0042]">
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Duration & Credit Cost */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-white/75">
                  Duration
                </label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-2xl border border-white/15 bg-[#35006F]/70 px-3 py-2.5 text-sm text-white outline-none focus:border-[#F000D8]"
                >
                  <option value={30} className="bg-[#1E0042]">
                    30 mins
                  </option>
                  <option value={60} className="bg-[#1E0042]">
                    60 mins
                  </option>
                </select>
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-white/75">
                  Credit Cost (1–5)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={creditCost}
                  onChange={(e) => setCreditCost(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-white/15 bg-[#35006F]/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#F000D8]"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-white/75">
                Short Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What will learners walk away with?"
                className="mt-1.5 w-full rounded-2xl border border-white/15 bg-[#35006F]/70 px-4 py-2 text-sm text-white placeholder-white/40 outline-none focus:border-[#F000D8]"
              />
            </div>

            {/* Dynamic Time Slot Builder */}
            <div className="rounded-2xl border border-white/15 bg-[#35006F]/45 p-3.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#F000D8]">
                Time Slot Builder *
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  type="datetime-local"
                  value={slotInput}
                  onChange={(e) => setSlotInput(e.target.value)}
                  className="flex-1 rounded-xl border border-white/15 bg-[#1E0042] px-3 py-2 text-xs text-white outline-none focus:border-[#F000D8]"
                />
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#F000D8]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Slot
                </button>
              </div>

              {slotError && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-rose-300">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {slotError}
                </p>
              )}

              <div className="mt-3 space-y-1.5">
                {slots.length === 0 ? (
                  <div className="text-[11px] text-white/50">
                    No slots added yet. Add at least 1 future date &amp; time.
                  </div>
                ) : (
                  slots.map((ts) => (
                    <div
                      key={ts}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-[#1E0042]/80 px-3 py-1.5 text-xs"
                    >
                      <span className="font-mono text-white/90">{formatDateTime(ts)}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(ts)}
                        className="text-rose-300 hover:text-rose-200"
                        aria-label="Remove slot"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {formError && (
              <div className="flex items-center gap-2 rounded-2xl border border-rose-400/60 bg-rose-500/20 px-3.5 py-2.5 text-xs font-medium text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-[#F000D8] py-3 text-xs font-bold uppercase tracking-wider text-white neon-glow transition hover:brightness-110 active:scale-[0.99]"
            >
              Publish Skill Offer
            </button>
          </div>
        </form>

        {/* Right: Incoming Bookings Manager */}
        <div className="glass-card flex flex-col rounded-3xl p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-white">
                Incoming Bookings Manager
              </h3>
              <p className="text-xs text-white/65">
                Sorted chronologically · Mark Completed available once session start time passes
              </p>
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs font-bold text-white">
              {incomingBookings.length} total
            </span>
          </div>

          {incomingBookings.length === 0 ? (
            <div className="mt-8 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 p-10 text-center">
              <Clock className="h-8 w-8 text-[#F000D8]" />
              <div className="mt-3 text-sm font-bold text-white">No incoming bookings yet</div>
              <p className="mt-1 text-xs text-white/65">
                Publish a new offer or switch to another demo member to inspect incoming sessions.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {incomingBookings.map((session) => {
                const learner = getMemberById(session.learnerId);
                const hasStarted = now >= session.startTime;
                const isBooked = session.status === 'Booked';
                const isCompleted = session.status === 'Completed';
                const isCancelled = session.status === 'Cancelled';

                return (
                  <div
                    key={session.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-white/12 bg-[#35006F]/55 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                          {session.id}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                            isCompleted
                              ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                              : isCancelled
                              ? 'border-rose-400/50 bg-rose-500/20 text-rose-300'
                              : hasStarted
                              ? 'border-[#F000D8]/60 bg-[#F000D8]/20 text-pink-200'
                              : 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200'
                          }`}
                        >
                          {isBooked
                            ? hasStarted
                              ? 'Started · Ready to Complete'
                              : 'Upcoming Booked'
                            : session.status}
                        </span>
                      </div>

                      <div className="font-bold text-white">{session.title}</div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-white/75">
                        <span className="inline-flex items-center gap-1">
                          <User className="h-3.5 w-3.5 text-[#F000D8]" />
                          Learner: {learner.name}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#F000D8]" />
                          {formatDateTime(session.startTime)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono font-bold text-emerald-300">
                          <Coins className="h-3.5 w-3.5" />
                          {session.creditCost} Cr
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isBooked && (
                        <button
                          type="button"
                          onClick={() => onCompleteSession(session.id)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                            hasStarted
                              ? 'bg-[#F000D8] text-white shadow-[0_0_18px_rgba(240,0,216,0.45)] hover:brightness-110'
                              : 'border border-white/25 bg-white/10 text-white/80 hover:border-rose-400/60'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Mark Completed
                        </button>
                      )}

                      {isCompleted && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-1.5 font-mono text-xs font-bold text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          +{session.creditCost} Cr Earned
                        </span>
                      )}

                      {isCancelled && (
                        <span className="inline-flex items-center rounded-full border border-rose-400/35 bg-rose-500/10 px-3.5 py-1.5 font-mono text-xs text-rose-300">
                          Cancelled
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
