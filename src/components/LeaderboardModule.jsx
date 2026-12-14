import React from 'react';
import { Award, Coins, Star, Trophy } from 'lucide-react';
import { getLeaderboard } from '../engine/skillSwapEngine';

export default function LeaderboardModule({ state, activeMember }) {
  const rows = getLeaderboard(state);

  return (
    <section id="leaderboard" className="scroll-mt-24 border-t border-white/10 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#F000D8]">
            COMMUNITY RANKING // TOP MENTORS
          </div>
          <h2 className="mt-1 font-display text-4xl tracking-wide text-white sm:text-5xl">
            MENTOR LEADERBOARD
          </h2>
        </div>
        <div className="font-mono text-xs text-white/70">
          Ranked by completed sessions &amp; average peer rating
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-5">
        {rows.map((entry, idx) => {
          const isCurrent = entry.member.id === activeMember.id;
          const rank = idx + 1;
          return (
            <div
              key={entry.member.id}
              className={`glass-card relative flex flex-col justify-between rounded-3xl p-5 transition ${
                isCurrent ? 'border-[#F000D8] shadow-[0_0_24px_rgba(240,0,216,0.28)]' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-xl font-mono text-xs font-bold ${
                      rank === 1
                        ? 'bg-[#F000D8] text-white shadow-[0_0_16px_rgba(240,0,216,0.6)]'
                        : rank === 2
                        ? 'bg-white/20 text-white'
                        : 'bg-white/10 text-white/75'
                    }`}
                  >
                    #{rank}
                  </span>
                  {rank === 1 ? (
                    <Trophy className="h-5 w-5 text-[#F000D8]" />
                  ) : (
                    <Award className="h-4 w-4 text-white/40" />
                  )}
                </div>

                <div className="mt-4 flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#F000D8]/40 bg-[#35006F] font-mono text-xs font-bold text-[#F000D8]">
                    {entry.member.initials}
                  </span>
                  <div>
                    <div className="font-bold text-white leading-tight">
                      {entry.member.name}
                    </div>
                    <div className="text-[11px] text-white/60">
                      {isCurrent ? 'Active Profile' : entry.member.department}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-white/65">Completed</span>
                  <span className="font-mono font-bold text-white">
                    {entry.completedTaught} session{entry.completedTaught === 1 ? '' : 's'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/65">Avg Rating</span>
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-300">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {entry.reviewCount > 0
                      ? `${entry.avgRating.toFixed(1)} (${entry.reviewCount})`
                      : 'No reviews'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/65">Earned</span>
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-emerald-300">
                    <Coins className="h-3.5 w-3.5" />
                    +{entry.creditsEarned} Cr
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
