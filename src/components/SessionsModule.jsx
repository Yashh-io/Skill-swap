import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Coins,
  LayoutList,
  Lock,
  Star,
  X,
  XCircle,
} from 'lucide-react';
import {
  calculateRefundPreview,
  formatDateTime,
  formatShortDate,
  formatTimeOnly,
  getMemberById,
} from '../engine/skillSwapEngine';
import MentorAvatar from './MentorAvatar';

const STATUS_STYLES = {
  Booked:
    'border-sky-200 bg-sky-50 text-sky-800 dark:border-indigo-500/25 dark:bg-indigo-500/15 dark:text-indigo-300',
  Completed:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300',
  Cancelled:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300',
};

function formatTimeRemaining(ms) {
  if (ms <= 0) {
    const pastMins = Math.abs(Math.floor(ms / 60_000));
    return `Started ${pastMins}m ago`;
  }
  const totalMins = Math.floor(ms / 60_000);
  const days = Math.floor(totalMins / (60 * 24));
  const hours = Math.floor((totalMins % (60 * 24)) / 60);
  const mins = totalMins % 60;

  if (days > 0) return `${days}d ${hours}h ${mins}m remaining`;
  if (hours > 0) return `${hours}h ${mins}m remaining`;
  return `${mins}m remaining`;
}

function StarRatingControl({ currentRating, onSubmit }) {
  const [hovered, setHovered] = useState(0);

  if (currentRating !== null) {
    return (
      <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs dark:border-emerald-500/25 dark:bg-emerald-500/15">
        <Lock className="h-3.5 w-3.5 text-emerald-700 dark:text-[#34D399]" />
        <span className="font-semibold text-emerald-800 dark:text-emerald-300">
          Rated {currentRating}/5
        </span>
        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`h-3.5 w-3.5 ${
                star <= currentRating
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-stone-300 dark:text-white/20'
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 rounded-full border border-[#E7E5E4] bg-[#FAF8F5] px-3 py-1.5 dark:border-white/[0.08] dark:bg-[#0B0F19]">
      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#94A3B8]">
        Rate Session:
      </span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => onSubmit(star)}
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
            className="cursor-pointer transition-all duration-200 ease-out hover:scale-125"
          >
            <Star
              className={`h-4 w-4 ${
                star <= hovered
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-stone-300 hover:text-amber-400 dark:text-white/25'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function SessionsModule({
  state,
  activeMember,
  now,
  onCancelSession,
  onRateSession,
  onNavigate,
}) {
  const [statusFilter, setStatusFilter] = useState('Booked');
  const [viewMode, setViewMode] = useState('list');
  const [cancelTarget, setCancelTarget] = useState(null);

  const memberSessions = useMemo(() => {
    return state.sessions
      .filter((s) => s.learnerId === activeMember.id)
      .sort((a, b) => a.startTime - b.startTime);
  }, [state.sessions, activeMember.id]);

  const counts = useMemo(() => {
    return {
      Booked: memberSessions.filter((s) => s.status === 'Booked').length,
      Completed: memberSessions.filter((s) => s.status === 'Completed').length,
      Cancelled: memberSessions.filter((s) => s.status === 'Cancelled').length,
    };
  }, [memberSessions]);

  const filteredSessions = useMemo(() => {
    if (statusFilter === 'All') return memberSessions;
    return memberSessions.filter((s) => s.status === statusFilter);
  }, [memberSessions, statusFilter]);

  const sevenDaySchedule = useMemo(() => {
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const days = [];

    for (let i = 0; i < 7; i += 1) {
      const dayStart = startOfToday.getTime() + i * 24 * 60 * 60 * 1000;
      const dayEnd = dayStart + 24 * 60 * 60 * 1000;
      const daySessions = memberSessions.filter(
        (s) => s.startTime >= dayStart && s.startTime < dayEnd && s.status !== 'Cancelled'
      );
      days.push({
        dayStart,
        label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : formatShortDate(dayStart),
        subLabel: formatShortDate(dayStart),
        sessions: daySessions,
      });
    }
    return days;
  }, [memberSessions, now]);

  const cancelPreview = cancelTarget ? calculateRefundPreview(cancelTarget, now) : null;

  return (
    <section
      id="sessions"
      className="scroll-mt-20 border-t border-[#E7E5E4] py-12 dark:border-white/[0.08]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#0D9488] dark:text-indigo-400">
            MODULE D // MY SESSIONS (LEARNER VIEW)
          </div>
          <h2 className="mt-1 font-display text-4xl tracking-wide text-[#1C1917] dark:text-white sm:text-5xl">
            MY BOOKED SESSIONS
          </h2>
        </div>

        {/* View Toggle: List vs 7-Day Timeline */}
        <div className="flex items-center gap-1 rounded-full border border-[#E7E5E4] bg-white p-1 shadow-sm dark:border-white/[0.08] dark:bg-[#131A2A]">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 ease-out active:scale-95 ${
              viewMode === 'list'
                ? 'bg-[#0D9488] text-white dark:bg-[#6366F1] dark:text-white dark:shadow-md dark:shadow-indigo-500/20'
                : 'text-[#57534E] hover:bg-black/[0.04] hover:text-[#1C1917] dark:text-[#94A3B8] dark:hover:bg-white/[0.05] dark:hover:text-white'
            }`}
          >
            <LayoutList className="h-3.5 w-3.5" />
            Cards View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('timeline')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 ease-out active:scale-95 ${
              viewMode === 'timeline'
                ? 'bg-[#0D9488] text-white dark:bg-[#6366F1] dark:text-white dark:shadow-md dark:shadow-indigo-500/20'
                : 'text-[#57534E] hover:bg-black/[0.04] hover:text-[#1C1917] dark:text-[#94A3B8] dark:hover:bg-white/[0.05] dark:hover:text-white'
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            7-Day Timeline
          </button>
        </div>
      </div>

      {/* Filter Pills + Active Limit Meter */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {['Booked', 'Completed', 'Cancelled', 'All'].map((tab) => {
            const active = statusFilter === tab;
            const badge = tab === 'All' ? memberSessions.length : counts[tab];
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setViewMode('list');
                  setStatusFilter(tab);
                }}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-95 ${
                  active
                    ? 'border-[#0D9488] bg-[#0D9488] text-white shadow-sm dark:border-[#6366F1] dark:bg-[#6366F1] dark:text-white dark:shadow-md dark:shadow-indigo-500/20'
                    : 'border-[#E7E5E4] bg-white text-[#57534E] hover:border-stone-300 hover:bg-[#FAF8F5] hover:text-[#1C1917] dark:border-white/[0.08] dark:bg-[#131A2A] dark:text-[#CBD5E1] dark:hover:bg-[#172033] dark:hover:text-white'
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                    active
                      ? 'bg-white/25 text-white'
                      : 'bg-[#FAF8F5] text-[#57534E] dark:bg-[#0B0F19] dark:text-[#94A3B8]'
                  }`}
                >
                  {badge}
                </span>
              </button>
            );
          })}
        </div>

        <div className="rounded-full border border-[#E7E5E4] bg-white px-4 py-1.5 font-mono text-xs text-[#57534E] shadow-sm dark:border-white/[0.08] dark:bg-[#131A2A] dark:text-[#CBD5E1]">
          Active Quota:{' '}
          <strong
            className={
              counts.Booked >= 3
                ? 'text-amber-700 dark:text-[#FBBF24]'
                : 'text-emerald-700 dark:text-[#34D399]'
            }
          >
            {counts.Booked} / 3 Booked
          </strong>
        </div>
      </div>

      {/* 7-Day Visual Schedule Timeline */}
      {viewMode === 'timeline' ? (
        <div className="surface-card animate-fade-in-up mt-6 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#0D9488] dark:text-indigo-400">
              7-Day Visual Learning Schedule
            </h3>
            <span className="text-xs text-[#57534E] dark:text-[#94A3B8]">
              Showing Booked &amp; Completed sessions across the next 7 days
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
            {sevenDaySchedule.map((day) => (
              <div
                key={day.dayStart}
                className="flex min-h-[160px] flex-col rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] p-3 dark:border-white/[0.08] dark:bg-[#0B0F19]"
              >
                <div className="border-b border-[#E7E5E4] pb-2 dark:border-white/[0.08]">
                  <div className="text-xs font-bold text-[#1C1917] dark:text-white">
                    {day.label}
                  </div>
                  <div className="font-mono text-[10px] text-[#57534E] dark:text-[#94A3B8]">
                    {day.subLabel}
                  </div>
                </div>

                <div className="mt-2.5 flex-1 space-y-2">
                  {day.sessions.length === 0 ? (
                    <div className="flex h-20 items-center justify-center text-[11px] text-[#78716C] dark:text-[#94A3B8]/60">
                      Open day
                    </div>
                  ) : (
                    day.sessions.map((s) => {
                      const mentor = getMemberById(s.mentorId);
                      return (
                        <div
                          key={s.id}
                          className="rounded-lg border border-[#E7E5E4] bg-white p-2.5 text-xs shadow-sm dark:border-white/[0.08] dark:bg-[#131A2A]"
                        >
                          <div className="flex items-center justify-between font-mono text-[10px] font-semibold text-[#0D9488] dark:text-indigo-300">
                            <span>{formatTimeOnly(s.startTime)}</span>
                            <span>{s.duration}m</span>
                          </div>
                          <div className="mt-1 font-semibold leading-tight text-[#1C1917] dark:text-white">
                            {s.title}
                          </div>
                          <div className="mt-1 text-[10px] text-[#57534E] dark:text-[#94A3B8]">
                            with {mentor.name}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="surface-card animate-fade-in-up mt-6 flex flex-col items-center justify-center p-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E7E5E4] bg-[#FAF8F5] dark:border-white/[0.08] dark:bg-[#0B0F19]">
            <CalendarDays className="h-7 w-7 text-[#0D9488] dark:text-indigo-400" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-[#1C1917] dark:text-white">
            No {statusFilter === 'All' ? '' : statusFilter.toLowerCase()} sessions yet
          </h3>
          <p className="mt-1 max-w-md text-sm text-[#57534E] dark:text-[#CBD5E1]">
            Book a session from the Skill Marketplace above to start learning with peer mentors.
          </p>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('marketplace')}
              className="group mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#0D9488] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-teal-700 hover:brightness-105 active:scale-95 dark:bg-[#6366F1] dark:text-white dark:shadow-md dark:shadow-indigo-500/20 dark:hover:bg-[#4F46E5]"
            >
              <span>Browse Marketplace</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
            </button>
          )}
        </div>
      ) : (
        <div key={statusFilter} className="mt-6 grid gap-4 md:grid-cols-2">
          {filteredSessions.map((session, idx) => {
            const mentor = getMemberById(session.mentorId);
            const preview =
              session.status === 'Booked' ? calculateRefundPreview(session, now) : null;

            return (
              <div
                key={session.id}
                style={{ animationDelay: `${Math.min(idx, 8) * 50}ms` }}
                className="surface-card surface-card-hover animate-fade-in-up flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md border border-[#E7E5E4] bg-[#FAF8F5] px-2.5 py-1 font-mono text-xs font-bold text-[#1C1917] dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-white">
                      {session.id}
                    </span>
                    <span
                      className={`rounded-full border px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                        STATUS_STYLES[session.status]
                      }`}
                    >
                      {session.status}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold text-[#1C1917] dark:text-white">
                    {session.title}
                  </h3>

                  <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs text-[#57534E] dark:text-[#CBD5E1]">
                    <div className="flex items-center gap-2">
                      <MentorAvatar member={mentor} size="sm" />
                      <span>Mentor: {mentor.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono font-semibold dark:text-[#FBBF24]">
                      <Coins className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#FBBF24]" />
                      <span>Paid: {session.creditCost} Cr</span>
                    </div>
                    <div className="col-span-2 flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#0D9488] dark:text-indigo-400" />
                      <span>
                        {formatDateTime(session.startTime)} ({session.duration} mins)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E5E4] pt-4 dark:border-white/[0.08]">
                  {session.status === 'Booked' && preview && (
                    <>
                      <div className="text-[11px]">
                        {preview.isFullRefund ? (
                          <span className="font-medium text-emerald-700 dark:text-[#34D399]">
                            &ge;2h notice · 100% refund ({preview.refundAmount} Cr)
                          </span>
                        ) : (
                          <span className="font-medium text-amber-700 dark:text-[#FBBF24]">
                            &lt;2h notice · 50% refund ({preview.refundAmount} Cr)
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setCancelTarget(session)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-rose-100 active:scale-95 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel Session
                      </button>
                    </>
                  )}

                  {session.status === 'Completed' && (
                    <div className="flex w-full flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-[#34D399]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Completed
                      </span>
                      <StarRatingControl
                        currentRating={session.rating}
                        onSubmit={(stars) => onRateSession(session.id, stars)}
                      />
                    </div>
                  )}

                  {session.status === 'Cancelled' && (
                    <div className="flex w-full items-center justify-between text-xs text-[#57534E] dark:text-[#94A3B8]">
                      <span>Cancelled on {formatDateTime(session.cancelledAt)}</span>
                      <span className="font-mono font-bold text-emerald-700 dark:text-[#34D399]">
                        Refunded +{session.refundAmount} Cr
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Transparent 2-Hour Refund Breakdown Modal */}
      {cancelTarget && cancelPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm dark:bg-black/75"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-modal-title"
        >
          <div className="surface-card animate-modal-pop w-full max-w-md p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300">
                  <AlertTriangle className="h-5 w-5" />
                </span>
                <div>
                  <h3
                    id="cancel-modal-title"
                    className="text-lg font-bold text-[#1C1917] dark:text-white"
                  >
                    Refund Breakdown &amp; Cancel
                  </h3>
                  <div className="font-mono text-xs text-[#57534E] dark:text-[#94A3B8]">
                    Booking {cancelTarget.id}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-xl p-1.5 text-[#57534E] hover:bg-[#FAF8F5] hover:text-[#1C1917] dark:text-[#94A3B8] dark:hover:bg-[#172033] dark:hover:text-white"
                aria-label="Close cancellation modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] p-4 text-sm dark:border-white/[0.08] dark:bg-[#0B0F19]">
              <div className="font-semibold text-[#1C1917] dark:text-white">
                {cancelTarget.title}
              </div>
              <div className="mt-1 text-xs text-[#57534E] dark:text-[#94A3B8]">
                Scheduled Start: {formatDateTime(cancelTarget.startTime)}
              </div>

              <div className="mt-4 space-y-2.5 border-t border-[#E7E5E4] pt-3 text-xs dark:border-white/[0.08]">
                <div className="flex items-center justify-between">
                  <span className="text-[#57534E] dark:text-[#94A3B8]">Time Until Start</span>
                  <span className="font-mono font-semibold text-[#1C1917] dark:text-white">
                    {formatTimeRemaining(cancelPreview.msUntilStart)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#57534E] dark:text-[#94A3B8]">Applicable Rule</span>
                  <span
                    className={`font-mono font-semibold ${
                      cancelPreview.isFullRefund
                        ? 'text-emerald-700 dark:text-[#34D399]'
                        : 'text-amber-700 dark:text-[#FBBF24]'
                    }`}
                  >
                    {cancelPreview.isFullRefund
                      ? '≥ 2 hrs: 100% Full Refund'
                      : '< 2 hrs: 50% Refund Rounded Down'}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-[#E7E5E4] pt-2.5 dark:border-white/[0.08]">
                  <span className="font-semibold text-[#1C1917] dark:text-white">
                    Credits Returning to Wallet
                  </span>
                  <span className="font-mono text-sm font-bold text-emerald-700 dark:text-[#34D399]">
                    +{cancelPreview.refundAmount} Cr (of {cancelTarget.creditCost} Cr paid)
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-full border border-[#E7E5E4] bg-white px-5 py-2 text-xs font-semibold text-[#57534E] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-[#FAF8F5] hover:text-[#1C1917] active:scale-95 dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-[#CBD5E1] dark:hover:bg-[#172033] dark:hover:text-white"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={() => {
                  onCancelSession(cancelTarget.id);
                  setCancelTarget(null);
                }}
                className="rounded-full bg-rose-600 px-5 py-2 text-xs font-semibold text-white transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-rose-700 hover:brightness-105 active:scale-95 dark:bg-rose-500 dark:hover:bg-rose-600"
              >
                Confirm Cancel (+{cancelPreview.refundAmount} Cr)
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
