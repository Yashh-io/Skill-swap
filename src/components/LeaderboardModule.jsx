import React from 'react';
import { Award, Coins, Star, Trophy } from 'lucide-react';
import { getLeaderboard } from '../engine/skillSwapEngine';
import MentorAvatar from './MentorAvatar';

export default function LeaderboardModule({ state, activeMember }) {
  const rows = getLeaderboard(state);

  return (
    <section
      id="leaderboard"
      className="scroll-mt-20 border-t border-[#E7E5E4] py-12 dark:border-white/[0.08]"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#0D9488] dark:text-indigo-400">
            COMMUNITY RANKING // TOP MENTORS
          </div>
          <h2 className="mt-1 font-display text-4xl tracking-wide text-[#1C1917] dark:text-white sm:text-5xl">
            MENTOR LEADERBOARD
          </h2>
        </div>
        <div className="font-mono text-xs text-[#57534E] dark:text-[#94A3B8]">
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
              style={{ animationDelay: `${idx * 50}ms` }}
              className={`surface-card surface-card-hover animate-fade-in-up relative flex flex-col justify-between p-5 ${
                isCurrent
                  ? 'border-[#0D9488] ring-2 ring-[#0D9488]/20 dark:border-indigo-400 dark:ring-indigo-500/25'
                  : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-xl font-mono text-xs font-bold ${
                      rank === 1
                        ? 'bg-[#0D9488] text-white dark:bg-[#6366F1] dark:text-white dark:shadow-md dark:shadow-indigo-500/20'
                        : rank === 2
                        ? 'bg-stone-200 text-[#1C1917] dark:bg-white/[0.12] dark:text-white'
                        : 'border border-[#E7E5E4] bg-[#FAF8F5] text-[#57534E] dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-[#94A3B8]'
                    }`}
                  >
                    #{rank}
                  </span>
                  {rank === 1 ? (
                    <Trophy className="h-5 w-5 text-amber-500 dark:text-[#FBBF24]" />
                  ) : (
                    <Award className="h-4 w-4 text-[#78716C] dark:text-[#94A3B8]" />
                  )}
                </div>

                <div className="mt-4 flex items-center gap-2.5">
                  <MentorAvatar member={entry.member} size="lg" />
                  <div>
                    <div className="font-bold leading-tight text-[#1C1917] dark:text-white">
                      {entry.member.name}
                    </div>
                    <div className="text-[11px] text-[#57534E] dark:text-[#94A3B8]">
                      {isCurrent ? 'Active Profile' : entry.member.department}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-2 border-t border-[#E7E5E4] pt-4 text-xs dark:border-white/[0.08]">
                <div className="flex items-center justify-between">
                  <span className="text-[#57534E] dark:text-[#94A3B8]">Completed</span>
                  <span className="font-mono font-bold text-[#1C1917] dark:text-white">
                    {entry.completedTaught} session{entry.completedTaught === 1 ? '' : 's'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#57534E] dark:text-[#94A3B8]">Avg Rating</span>
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-700 dark:text-[#FBBF24]">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {entry.reviewCount > 0
                      ? `${entry.avgRating.toFixed(1)} (${entry.reviewCount})`
                      : 'No reviews'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#57534E] dark:text-[#94A3B8]">Earned</span>
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-emerald-700 dark:text-[#34D399]">
                    <Coins className="h-3.5 w-3.5 dark:text-[#FBBF24]" />+{entry.creditsEarned} Cr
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
