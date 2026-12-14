import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Coins,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  CATEGORIES,
  LEVELS,
  formatDateTime,
  getMemberById,
} from '../engine/skillSwapEngine';
import MentorAvatar from './MentorAvatar';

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
  onNavigate,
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

    setTitle('');
    setDescription('');
    setSlots([]);
    setSlotInput(getDefaultFutureInput(5));
    setFormError('');
    setSlotError('');
  };

  return (
    <section
      id="mentor-desk"
      className="scroll-mt-20 border-t border-[#E7E5E4] py-12 dark:border-white/[0.08]"
    >
      <div>
        <div className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#0D9488] dark:text-indigo-400">
          MODULE E // MENTOR DESK (MENTOR VIEW)
        </div>
        <h2 className="mt-1 font-display text-4xl tracking-wide text-[#1C1917] dark:text-white sm:text-5xl">
          TEACH &amp; MANAGE BOOKINGS
        </h2>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left: Create New Offer Form */}
        <form
          onSubmit={handlePublishOffer}
          noValidate
          className="surface-card p-6 lg:col-span-5"
        >
          <div className="flex items-center gap-2">
            <CalendarPlus className="h-5 w-5 text-[#0D9488] dark:text-indigo-400" />
            <h3 className="text-lg font-bold text-[#1C1917] dark:text-white">
              Create New Skill Offer
            </h3>
          </div>
          <p className="mt-1 text-xs text-[#57534E] dark:text-[#CBD5E1]">
            Publishing as <strong className="text-[#1C1917] dark:text-white">{activeMember.name}</strong>
          </p>

          <div className="mt-5 space-y-4">
            {/* Title */}
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#94A3B8]">
                Skill Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Tailwind CSS Layout Workshop"
                className="mt-1.5 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1C1917] placeholder-[#78716C] outline-none focus:border-[#0D9488] focus:bg-white dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-white dark:placeholder-[#94A3B8] dark:focus:border-indigo-400"
              />
            </div>

            {/* Category & Level */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#94A3B8]">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] px-3 py-2.5 text-sm text-[#1C1917] outline-none focus:border-[#0D9488] dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-white dark:focus:border-indigo-400"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#94A3B8]">
                  Level
                </label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] px-3 py-2.5 text-sm text-[#1C1917] outline-none focus:border-[#0D9488] dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-white dark:focus:border-indigo-400"
                >
                  {LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Duration & Credit Cost */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#94A3B8]">
                  Duration
                </label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] px-3 py-2.5 text-sm text-[#1C1917] outline-none focus:border-[#0D9488] dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-white dark:focus:border-indigo-400"
                >
                  <option value={30}>30 mins</option>
                  <option value={60}>60 mins</option>
                </select>
              </div>
              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#94A3B8]">
                  Credit Cost (1–5)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={creditCost}
                  onChange={(e) => setCreditCost(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1C1917] outline-none focus:border-[#0D9488] dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-white dark:focus:border-indigo-400"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#94A3B8]">
                Short Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What will learners walk away with?"
                className="mt-1.5 w-full rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] px-4 py-2 text-sm text-[#1C1917] placeholder-[#78716C] outline-none focus:border-[#0D9488] focus:bg-white dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-white dark:placeholder-[#94A3B8] dark:focus:border-indigo-400"
              />
            </div>

            {/* Dynamic Time Slot Builder */}
            <div className="rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] p-3.5 dark:border-white/[0.08] dark:bg-[#0B0F19]">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0D9488] dark:text-indigo-400">
                Time Slot Builder *
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  type="datetime-local"
                  value={slotInput}
                  onChange={(e) => setSlotInput(e.target.value)}
                  className="flex-1 rounded-xl border border-[#E7E5E4] bg-white px-3 py-2 text-xs text-[#1C1917] outline-none focus:border-[#0D9488] dark:border-white/[0.08] dark:bg-[#131A2A] dark:text-white dark:focus:border-indigo-400"
                />
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#0D9488]/40 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-[#0F766E] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-teal-100 active:scale-95 dark:border-indigo-500/25 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Slot
                </button>
              </div>

              {slotError && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-rose-700 dark:text-rose-300">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {slotError}
                </p>
              )}

              <div className="mt-3 space-y-1.5">
                {slots.length === 0 ? (
                  <div className="text-[11px] text-[#78716C] dark:text-[#94A3B8]">
                    No slots added yet. Add at least 1 future date &amp; time.
                  </div>
                ) : (
                  slots.map((ts) => (
                    <div
                      key={ts}
                      className="flex items-center justify-between rounded-lg border border-[#E7E5E4] bg-white px-3 py-1.5 text-xs dark:border-white/[0.08] dark:bg-[#131A2A]"
                    >
                      <span className="font-mono text-[#1C1917] dark:text-white">
                        {formatDateTime(ts)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(ts)}
                        className="text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300"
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
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-[#0D9488] py-3 text-xs font-semibold text-white shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-teal-700 hover:brightness-105 active:scale-95 dark:bg-[#6366F1] dark:text-white dark:shadow-md dark:shadow-indigo-500/20 dark:hover:bg-[#4F46E5]"
            >
              Publish Skill Offer
            </button>
          </div>
        </form>

        {/* Right: Incoming Bookings Manager */}
        <div className="surface-card flex flex-col overflow-hidden lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E5E4] px-6 py-5 dark:border-white/[0.08]">
            <div>
              <h3 className="text-lg font-bold text-[#1C1917] dark:text-white">
                Incoming Bookings Manager
              </h3>
              <p className="text-xs text-[#57534E] dark:text-[#94A3B8]">
                Sorted chronologically · Mark Completed available once session start time passes
              </p>
            </div>
            <span className="rounded-full border border-[#E7E5E4] bg-[#FAF8F5] px-3 py-1 font-mono text-xs font-bold text-[#1C1917] dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-white">
              {incomingBookings.length} total
            </span>
          </div>

          {incomingBookings.length === 0 ? (
            <div className="m-6 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#E7E5E4] p-10 text-center dark:border-white/[0.08]">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E7E5E4] bg-[#FAF8F5] dark:border-white/[0.08] dark:bg-[#0B0F19]">
                <Clock className="h-6 w-6 text-[#0D9488] dark:text-indigo-400" />
              </div>
              <div className="mt-3 text-sm font-bold text-[#1C1917] dark:text-white">
                No incoming bookings yet
              </div>
              <p className="mt-1 max-w-sm text-xs text-[#57534E] dark:text-[#94A3B8]">
                Publish a new offer on the left or explore peer offers in the Marketplace.
              </p>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('marketplace')}
                  className="group mt-4 inline-flex items-center gap-1 rounded-full border border-[#E7E5E4] bg-white px-4 py-1.5 text-xs font-semibold text-[#1C1917] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#0D9488] dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-white dark:hover:border-indigo-400"
                >
                  <span>Browse Marketplace</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[#E7E5E4] dark:divide-white/[0.06]">
              {incomingBookings.map((session, idx) => {
                const learner = getMemberById(session.learnerId);
                const hasStarted = now >= session.startTime;
                const isBooked = session.status === 'Booked';
                const isCompleted = session.status === 'Completed';
                const isCancelled = session.status === 'Cancelled';

                return (
                  <div
                    key={session.id}
                    style={{ animationDelay: `${Math.min(idx, 8) * 50}ms` }}
                    className="animate-fade-in-up flex flex-col justify-between gap-4 px-6 py-4 odd:bg-white even:bg-[#FAF8F5]/75 transition-all duration-200 ease-out hover:bg-black/[0.03] dark:odd:bg-[#131A2A] dark:even:bg-[#0F1523] dark:hover:bg-white/[0.04] sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md border border-[#E7E5E4] bg-[#FAF8F5] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1C1917] dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-white">
                          {session.id}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                            isCompleted
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300'
                              : isCancelled
                              ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300'
                              : hasStarted
                              ? 'border-teal-200 bg-teal-50 text-[#0F766E] dark:border-indigo-500/25 dark:bg-indigo-500/15 dark:text-indigo-300'
                              : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300'
                          }`}
                        >
                          {isBooked
                            ? hasStarted
                              ? 'Started · Ready to Complete'
                              : 'Upcoming Booked'
                            : session.status}
                        </span>
                      </div>

                      <div className="font-bold text-[#1C1917] dark:text-white">
                        {session.title}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#57534E] dark:text-[#CBD5E1]">
                        <span className="inline-flex items-center gap-1.5">
                          <MentorAvatar member={learner} size="sm" titlePrefix="Learner" />
                          <span>Learner: {learner.name}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#0D9488] dark:text-indigo-400" />
                          {formatDateTime(session.startTime)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono font-bold text-emerald-700 dark:text-[#34D399]">
                          <Coins className="h-3.5 w-3.5 dark:text-[#FBBF24]" />+{session.creditCost} Cr
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isBooked && (
                        <button
                          type="button"
                          onClick={() => onCompleteSession(session.id)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-95 ${
                            hasStarted
                              ? 'bg-[#0D9488] text-white shadow-sm hover:bg-teal-700 hover:brightness-105 dark:bg-[#6366F1] dark:text-white dark:shadow-md dark:shadow-indigo-500/20 dark:hover:bg-[#4F46E5]'
                              : 'border border-[#E7E5E4] bg-[#FAF8F5] text-[#57534E] hover:border-rose-300 hover:text-rose-700 dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-[#94A3B8] dark:hover:border-rose-500/35 dark:hover:text-rose-300'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Mark Completed
                        </button>
                      )}

                      {isCompleted && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 font-mono text-xs font-bold text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-[#34D399]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          +{session.creditCost} Cr Earned
                        </span>
                      )}

                      {isCancelled && (
                        <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 font-mono text-xs text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300">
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
