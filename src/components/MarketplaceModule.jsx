import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Calendar,
  Clock,
  Coins,
  Filter,
  Lock,
  Search,
  Sparkles,
  Star,
  User,
} from 'lucide-react';
import {
  CATEGORIES,
  LEVELS,
  getMemberById,
  getOfferStats,
} from '../engine/skillSwapEngine';
import MentorAvatar from './MentorAvatar';

const CATEGORY_COLORS = {
  Programming:
    'border-sky-200 bg-sky-50 text-sky-800 dark:border-indigo-500/25 dark:bg-indigo-500/15 dark:text-indigo-300',
  Design:
    'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-violet-500/25 dark:bg-violet-500/15 dark:text-violet-300',
  Music:
    'border-teal-200 bg-teal-50 text-teal-800 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300',
  Languages:
    'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-teal-500/25 dark:bg-teal-500/15 dark:text-teal-300',
  Academics:
    'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300',
};

export default function MarketplaceModule({
  state,
  activeMember,
  now,
  onSelectOffer,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [sortBy, setSortBy] = useState('highest-rated');

  const recommendedData = useMemo(() => {
    const memberBookings = state.sessions.filter(
      (s) => s.learnerId === activeMember.id
    );
    const bookedCategories = [...new Set(memberBookings.map((s) => s.category))];
    const bookedOfferIds = new Set(memberBookings.map((s) => s.offerId));

    let recs = state.offers.filter((offer) => {
      if (offer.mentorId === activeMember.id) return false;
      const stats = getOfferStats(offer, now);
      if (stats.isFullyBooked) return false;
      if (bookedCategories.length > 0) {
        return bookedCategories.includes(offer.category) && !bookedOfferIds.has(offer.id);
      }
      return true;
    });

    if (recs.length === 0) {
      recs = state.offers.filter((offer) => {
        if (offer.mentorId === activeMember.id) return false;
        return !getOfferStats(offer, now).isFullyBooked;
      });
    }

    recs = recs
      .sort((a, b) => {
        const ra = getOfferStats(a, now).averageRating || 0;
        const rb = getOfferStats(b, now).averageRating || 0;
        return rb - ra;
      })
      .slice(0, 3);

    return { recs, bookedCategories };
  }, [state.offers, state.sessions, activeMember.id, now]);

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = state.offers.filter((offer) => {
      const mentorName = getMemberById(offer.mentorId).name.toLowerCase();
      const matchesSearch =
        !q ||
        offer.title.toLowerCase().includes(q) ||
        mentorName.includes(q) ||
        offer.description.toLowerCase().includes(q);
      const matchesCategory =
        selectedCategory === 'All' || offer.category === selectedCategory;
      const matchesLevel = selectedLevel === 'All' || offer.level === selectedLevel;
      return matchesSearch && matchesCategory && matchesLevel;
    });

    return list.sort((a, b) => {
      if (sortBy === 'lowest-cost') {
        return a.creditCost - b.creditCost;
      }
      if (sortBy === 'highest-cost') {
        return b.creditCost - a.creditCost;
      }
      const statsA = getOfferStats(a, now);
      const statsB = getOfferStats(b, now);
      const ratingA = statsA.averageRating ?? 0;
      const ratingB = statsB.averageRating ?? 0;
      if (ratingB !== ratingA) return ratingB - ratingA;
      return statsB.reviewCount - statsA.reviewCount;
    });
  }, [state.offers, searchQuery, selectedCategory, selectedLevel, sortBy, now]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLevel('All');
    setSortBy('highest-rated');
  };

  return (
    <section id="marketplace" className="scroll-mt-20 py-12">
      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#0D9488] dark:text-indigo-400">
            MODULE A // SKILL MARKETPLACE
          </div>
          <h2 className="mt-1 font-display text-4xl tracking-wide text-[#1C1917] dark:text-white sm:text-5xl">
            EXPLORE PEER OFFERS
          </h2>
        </div>
        <div className="font-mono text-xs text-[#57534E] dark:text-[#94A3B8]">
          Showing <strong className="text-[#1C1917] dark:text-white">{filteredOffers.length}</strong> of{' '}
          {state.offers.length} offers
        </div>
      </div>

      {/* Recommended For You Strip */}
      {recommendedData.recs.length > 0 && (
        <div className="surface-card mt-6 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#0D9488] dark:text-indigo-400" />
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#1C1917] dark:text-white">
                Recommended For {activeMember.name}
              </span>
            </div>
            <span className="text-xs text-[#57534E] dark:text-[#94A3B8]">
              {recommendedData.bookedCategories.length > 0
                ? `Based on your past bookings in ${recommendedData.bookedCategories.join(', ')}`
                : 'Top-rated open sessions ready to book'}
            </span>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {recommendedData.recs.map((offer) => {
              const mentor = getMemberById(offer.mentorId);
              const stats = getOfferStats(offer, now);
              return (
                <button
                  key={offer.id}
                  type="button"
                  onClick={() => onSelectOffer(offer)}
                  className="group flex flex-col justify-between rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] p-4 text-left transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#0D9488]/60 hover:bg-white hover:shadow-lg dark:border-white/[0.08] dark:bg-[#0B0F19] dark:hover:border-indigo-400/45 dark:hover:bg-[#172033]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                          CATEGORY_COLORS[offer.category] ||
                          'border-stone-200 text-stone-700'
                        }`}
                      >
                        {offer.category}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#0D9488] dark:text-[#FBBF24]">
                        {offer.creditCost} Cr
                      </span>
                    </div>
                    <div className="mt-2.5 font-bold text-[#1C1917] transition-colors group-hover:text-[#0D9488] dark:text-white dark:group-hover:text-indigo-300">
                      {offer.title}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-[#57534E] dark:text-[#94A3B8]">
                    <span>by {mentor.name}</span>
                    <span>
                      {stats.openSlotsCount} slot{stats.openSlotsCount === 1 ? '' : 's'} ·{' '}
                      {offer.duration}m
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Search, Filter & Sort Controls */}
      <div className="surface-card mt-6 p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          {/* Search Input */}
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E] dark:text-[#94A3B8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by skill title or mentor name..."
              className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] py-2.5 pl-10 pr-4 text-sm text-[#1C1917] placeholder-[#78716C] outline-none transition focus:border-[#0D9488] focus:bg-white dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-white dark:placeholder-[#94A3B8] dark:focus:border-indigo-400"
            />
          </div>

          {/* Category Filter */}
          <div className="relative md:col-span-3">
            <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0D9488] dark:text-indigo-400" />
            <select
              aria-label="Filter by category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full appearance-none rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] py-2.5 pl-10 pr-8 text-sm text-[#1C1917] outline-none transition focus:border-[#0D9488] cursor-pointer dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-white dark:focus:border-indigo-400"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Level Filter */}
          <div className="md:col-span-2">
            <select
              aria-label="Filter by level"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1C1917] outline-none transition focus:border-[#0D9488] cursor-pointer dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-white dark:focus:border-indigo-400"
            >
              <option value="All">All Levels</option>
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Dropdown */}
          <div className="relative md:col-span-2">
            <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E] dark:text-[#94A3B8]" />
            <select
              aria-label="Sort offers"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] py-2.5 pl-9 pr-3 text-sm text-[#1C1917] outline-none transition focus:border-[#0D9488] cursor-pointer dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-white dark:focus:border-indigo-400"
            >
              <option value="highest-rated">Highest Rated</option>
              <option value="lowest-cost">Lowest Credit Cost</option>
              <option value="highest-cost">Highest Credit Cost</option>
            </select>
          </div>
        </div>
      </div>

      {/* Offer Grid or Helpful Empty State */}
      {filteredOffers.length === 0 ? (
        <div className="surface-card animate-fade-in-up mt-6 flex flex-col items-center justify-center p-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E7E5E4] bg-[#FAF8F5] dark:border-white/[0.08] dark:bg-[#0B0F19]">
            <Search className="h-7 w-7 text-[#0D9488] dark:text-indigo-400" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-[#1C1917] dark:text-white">
            No matching skill offers
          </h3>
          <p className="mt-1 max-w-md text-sm text-[#57534E] dark:text-[#CBD5E1]">
            Try clearing your search term or switching category and level filters to explore all
            peer sessions.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-full bg-[#0D9488] px-5 py-2 text-xs font-semibold text-white transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-teal-700 hover:brightness-105 active:scale-95 dark:bg-[#6366F1] dark:text-white dark:shadow-md dark:shadow-indigo-500/20 dark:hover:bg-[#4F46E5]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div
          key={`${selectedCategory}-${selectedLevel}-${sortBy}-${searchQuery}`}
          className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredOffers.map((offer, idx) => {
            const mentor = getMemberById(offer.mentorId);
            const stats = getOfferStats(offer, now);
            const isOwnOffer = offer.mentorId === activeMember.id;
            const bookingDisabled = stats.isFullyBooked || isOwnOffer;

            return (
              <article
                key={offer.id}
                style={{ animationDelay: `${Math.min(idx, 8) * 50}ms` }}
                className="surface-card surface-card-hover animate-fade-in-up flex flex-col justify-between p-5"
              >
                <div>
                  {/* Top Badges Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                          CATEGORY_COLORS[offer.category] ||
                          'border-stone-200 text-stone-700'
                        }`}
                      >
                        {offer.category}
                      </span>
                      <span className="rounded-full border border-[#E7E5E4] bg-[#FAF8F5] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#57534E] dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-[#CBD5E1]">
                        {offer.level}
                      </span>
                    </div>

                    {stats.isFullyBooked ? (
                      <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300">
                        Fully Booked
                      </span>
                    ) : (
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300">
                        {stats.openSlotsCount} Open Slot{stats.openSlotsCount === 1 ? '' : 's'}
                      </span>
                    )}
                  </div>

                  {/* Title & Description */}
                  <h3 className="mt-3.5 text-lg font-bold leading-snug text-[#1C1917] dark:text-white">
                    {offer.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#57534E] dark:text-[#CBD5E1]">
                    {offer.description}
                  </p>

                  {/* Mentor & Rating Row */}
                  <div className="mt-4 flex items-center justify-between border-t border-[#E7E5E4] pt-3.5 text-xs dark:border-white/[0.08]">
                    <div className="flex items-center gap-2.5">
                      <MentorAvatar member={mentor} size="sm" />
                      <div>
                        <div className="flex items-center gap-1.5 font-semibold text-[#1C1917] dark:text-white">
                          <User className="h-3 w-3 text-[#57534E] dark:text-[#94A3B8]" />
                          <span>{mentor.name}</span>
                        </div>
                        {isOwnOffer && (
                          <span className="mt-0.5 inline-block rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300">
                            Your Offer
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 rounded-full border border-[#E7E5E4] bg-[#FAF8F5] px-2.5 py-1 dark:border-white/[0.08] dark:bg-[#0B0F19]">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-bold text-[#1C1917] dark:text-white">
                        {stats.averageRating ?? 'New'}
                      </span>
                      <span className="text-[#57534E] dark:text-[#94A3B8]">
                        ({stats.reviewCount})
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Specs & CTA */}
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#E7E5E4] pt-4 dark:border-white/[0.08]">
                  <div className="flex items-center gap-3 text-xs">
                    <span className="inline-flex items-center gap-1 font-medium text-[#57534E] dark:text-[#CBD5E1]">
                      <Clock className="h-3.5 w-3.5 text-[#0D9488] dark:text-indigo-400" />
                      {offer.duration}m
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-transparent px-2 py-0.5 font-mono font-bold text-[#2563EB] dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-[#FBBF24]">
                      <Coins className="h-3.5 w-3.5" />
                      {offer.creditCost} Cr
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={bookingDisabled}
                    title={
                      isOwnOffer
                        ? 'Self-booking is disabled on your own offer'
                        : stats.isFullyBooked
                        ? 'No open slots remaining'
                        : 'Select a time slot to book'
                    }
                    onClick={() => onSelectOffer(offer)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 ease-out ${
                      bookingDisabled
                        ? 'cursor-not-allowed border border-[#E7E5E4] bg-[#FAF8F5] text-[#78716C] dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-[#94A3B8]'
                        : 'bg-[#0D9488] text-white shadow-sm hover:-translate-y-0.5 hover:bg-teal-700 hover:brightness-105 active:scale-95 dark:bg-[#6366F1] dark:text-white dark:shadow-md dark:shadow-indigo-500/20 dark:hover:bg-[#4F46E5]'
                    }`}
                  >
                    {isOwnOffer ? (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        Your Offer
                      </>
                    ) : stats.isFullyBooked ? (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        Fully Booked
                      </>
                    ) : (
                      <>
                        <Calendar className="h-3.5 w-3.5" />
                        Book Slot
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
