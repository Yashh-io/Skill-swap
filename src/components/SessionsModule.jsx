import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Coins,
  LayoutList,
  Lock,
  Star,
  User,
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

const STATUS_STYLES = {
  Booked: 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200',
  Completed: 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300',
  Cancelled: 'border-rose-400/50 bg-rose-500/20 text-rose-300',
};

function StarRatingControl({ currentRating, onSubmit }) {
  const [hovered, setHovered] = useState(0);

  if (currentRating !== null) {
    return (
      <div className="flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3 py-1.5 text-xs">
        <Lock className="h-3.5 w-3.5 text-emerald-300" />
        <span className="font-semibold text-emerald-200">Rated {currentRating}/5</span>
        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`h-3.5 w-3.5 ${
                star <= currentRating
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-white/25'
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 rounded-full border border-[#F000D8]/45 bg-[#35006F]/70 px-3 py-1.5">
      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-white/80">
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
            className="transition-transform hover:scale-125"
          >
            <Star
              className={`h-4 w-4 ${
                star <= hovered
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-white/40 hover:text-amber-300'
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
}) {
  const [statusFilter, setStatusFilter] = useState('Booked');
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'timeline'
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

  // 7-Day Visual Schedule Timeline buckets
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
    <section id="sessions" className="scroll-mt-24 border-t border-white/10 py-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#F000D8]">
            MODULE D // MY SESSIONS (LEARNER VIEW)
          </div>
          <h2 className="mt-1 font-display text-4xl tracking-wide text-white sm:text-5xl">
            MY BOOKED SESSIONS
          </h2>
        </div>

        {/* View Toggle: List vs 7-Day Timeline */}
        <div className="flex items-center gap-1 rounded-full border border-white/15 bg-[#1E0042] p-1">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              viewMode === 'list'
                ? 'bg-[#F000D8] text-white'
                : 'text-white/75 hover:text-white'
            }`}
          >
            <LayoutList className="h-3.5 w-3.5" />
            Cards View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('timeline')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              viewMode === 'timeline'
                ? 'bg-[#F000D8] text-white'
                : 'text-white/75 hover:text-white'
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
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'border-[#F000D8] bg-[#F000D8] text-white shadow-[0_0_18px_rgba(240,0,216,0.4)]'
                    : 'border-white/15 bg-[#1E0042]/75 text-white/80 hover:border-white/35'
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                    active ? 'bg-white/20 text-white' : 'bg-white/10 text-white/75'
                  }`}
                >
                  {badge}
                </span>
              </button>
            );
          })}
        </div>

        <div className="rounded-full border border-white/15 bg-[#1E0042]/80 px-4 py-1.5 font-mono text-xs text-white/80">
          Active Quota:{' '}
          <strong className={counts.Booked >= 3 ? 'text-[#F000D8]' : 'text-emerald-300'}>
            {counts.Booked} / 3 Booked
          </strong>
        </div>
      </div>

      {/* 7-Day Visual Schedule Timeline */}
      {viewMode === 'timeline' ? (
        <div className="glass-card mt-6 rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#F000D8]">
              7-Day Visual Learning Schedule
            </h3>
            <span className="text-xs text-white/60">
              Showing Booked &amp; Completed sessions across the next 7 days
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
            {sevenDaySchedule.map((day) => (
              <div
                key={day.dayStart}
                className="flex flex-col rounded-2xl border border-white/10 bg-[#35006F]/50 p-3 min-h-[160px]"
              >
                <div className="border-b border-white/10 pb-2">
                  <div className="text-xs font-bold text-white">{day.label}</div>
                  <div className="font-mono text-[10px] text-white/55">{day.subLabel}</div>
                </div>

                <div className="mt-2.5 flex-1 space-y-2">
                  {day.sessions.length === 0 ? (
                    <div className="flex h-20 items-center justify-center text-[11px] text-white/35">
                      Open day
                    </div>
                  ) : (
                    day.sessions.map((s) => {
                      const mentor = getMemberById(s.mentorId);
                      return (
                        <div
                          key={s.id}
                          className="rounded-xl border border-[#F000D8]/45 bg-[#1E0042]/90 p-2.5 text-xs"
                        >
                          <div className="flex items-center justify-between font-mono text-[10px] text-[#F000D8]">
                            <span>{formatTimeOnly(s.startTime)}</span>
                            <span>{s.duration}m</span>
                          </div>
                          <div className="mt-1 font-semibold leading-tight text-white">
                            {s.title}
                          </div>
                          <div className="mt-1 text-[10px] text-white/65">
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
        <div className="glass-card mt-6 flex flex-col items-center justify-center rounded-3xl p-12 text-center">
          <CalendarDays className="h-10 w-10 text-[#F000D8]" />
          <h3 className="mt-4 text-lg font-bold text-white">
            No {statusFilter === 'All' ? '' : statusFilter.toLowerCase()} sessions yet
          </h3>
          <p className="mt-1 max-w-md text-sm text-white/70">
            Book a session from the Skill Marketplace above to start learning with peer mentors.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {filteredSessions.map((session) => {
            const mentor = getMemberById(session.mentorId);
            const preview =
              session.status === 'Booked' ? calculateRefundPreview(session, now) : null;

            return (
              <div
                key={session.id}
                className="glass-card flex flex-col justify-between rounded-3xl p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-white/10 px-2.5 py-1 font-mono text-xs font-bold text-white">
                      {session.id}
                    </span>
                    <span
                      className={`rounded-full border px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                        STATUS_STYLES[session.status]
                      }`}
                    >
                      {session.status}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold text-white">{session.title}</h3>

                  <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs text-white/80">
                    <div className="flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-[#F000D8]" />
                      <span>Mentor: {mentor.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Coins className="h-3.5 w-3.5 text-[#F000D8]" />
                      <span>Paid: {session.creditCost} Cr</span>
                    </div>
                    <div className="flex items-center gap-1.5 col-span-2">
                      <Clock className="h-3.5 w-3.5 text-[#F000D8]" />
                      <span>
                        {formatDateTime(session.startTime)} ({session.duration} mins)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  {session.status === 'Booked' && preview && (
                    <>
                      <div className="text-[11px] text-white/70">
                        {preview.msUntilStart >= 0 ? (
                          preview.isFullRefund ? (
                            <span className="text-emerald-300">
                              &ge;2h notice: 100% refund ({preview.refundAmount} Cr)
                            </span>
                          ) : (
                            <span className="text-amber-300">
                              &lt;2h notice: 50% refund ({preview.refundAmount} Cr)
                            </span>
                          )
                        ) : (
                          <span className="text-amber-300">
                            Session started · late cancel 50% ({preview.refundAmount} Cr)
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setCancelTarget(session)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/50 bg-rose-500/15 px-4 py-2 text-xs font-bold text-rose-200 transition hover:bg-rose-500/30"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel Session
                      </button>
                    </>
                  )}

                  {session.status === 'Completed' && (
                    <div className="flex w-full flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-300">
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
                    <div className="flex w-full items-center justify-between text-xs text-white/65">
                      <span>Cancelled on {formatDateTime(session.cancelledAt)}</span>
                      <span className="font-mono font-bold text-emerald-300">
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

      {/* Cancellation Confirmation Modal */}
      {cancelTarget && cancelPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-card w-full max-w-md rounded-3xl p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-300">
                  <AlertTriangle className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-white">Confirm Cancellation</h3>
                  <div className="font-mono text-xs text-white/65">{cancelTarget.id}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-xl p-1.5 text-white/65 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-white/10 bg-[#35006F]/60 p-4 text-sm">
              <div className="font-semibold text-white">{cancelTarget.title}</div>
              <div className="mt-1 text-xs text-white/70">
                Scheduled: {formatDateTime(cancelTarget.startTime)}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                <span className="text-xs text-white/75">2-Hour Refund Policy</span>
                <span
                  className={`font-mono text-sm font-bold ${
                    cancelPreview.isFullRefund ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {cancelPreview.percentage}% Refund (+{cancelPreview.refundAmount} Cr)
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-white/65">
                {cancelPreview.isFullRefund
                  ? 'Session starts in 2 hours or more — you receive a 100% full credit refund.'
                  : 'Session starts in less than 2 hours — 50% credit refund (rounded down) applies.'}
              </p>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-full border border-white/20 px-5 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={() => {
                  onCancelSession(cancelTarget.id);
                  setCancelTarget(null);
                }}
                className="rounded-full bg-rose-500 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-rose-400"
              >
                Cancel &amp; Refund +{cancelPreview.refundAmount} Cr
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
