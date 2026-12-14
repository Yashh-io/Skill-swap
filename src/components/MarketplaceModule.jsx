import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Calendar,
  Clock,
  Coins,
  Filter,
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

const CATEGORY_COLORS = {
  Programming: 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200',
  Design: 'border-[#F000D8]/50 bg-[#F000D8]/20 text-pink-200',
  Music: 'border-violet-300/40 bg-violet-500/20 text-violet-200',
  Languages: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
  Academics: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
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

  // Recommended For You: based on categories the active member has previously booked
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

  // Combined Filtering & Sorting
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
      // highest-rated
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
    <section id="marketplace" className="scroll-mt-24 py-12">
      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#F000D8]">
            MODULE A // SKILL MARKETPLACE
          </div>
          <h2 className="mt-1 font-display text-4xl tracking-wide text-white sm:text-5xl">
            EXPLORE PEER OFFERS
          </h2>
        </div>
        <div className="font-mono text-xs text-white/70">
          Showing <strong className="text-white">{filteredOffers.length}</strong> of{' '}
          {state.offers.length} offers
        </div>
      </div>

      {/* Recommended For You Strip */}
      {recommendedData.recs.length > 0 && (
        <div className="mt-6 rounded-3xl border border-[#F000D8]/35 bg-[#1E0042]/75 p-5 backdrop-blur-lg">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#F000D8]" />
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-white">
                Recommended For {activeMember.name}
              </span>
            </div>
            <span className="text-xs text-white/65">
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
                  className="group flex flex-col justify-between rounded-2xl border border-white/15 bg-[#35006F]/60 p-4 text-left transition hover:border-[#F000D8] hover:bg-[#35006F]/90"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          CATEGORY_COLORS[offer.category] || 'border-white/20 text-white'
                        }`}
                      >
                        {offer.category}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#F000D8]">
                        {offer.creditCost} Cr
                      </span>
                    </div>
                    <div className="mt-2.5 font-bold text-white group-hover:text-[#F000D8] transition-colors">
                      {offer.title}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-white/70">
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
      <div className="glass-card mt-6 rounded-3xl p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          {/* Search Input */}
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by skill title or mentor name..."
              className="w-full rounded-2xl border border-white/15 bg-[#35006F]/70 py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/45 outline-none transition focus:border-[#F000D8]"
            />
          </div>

          {/* Category Filter */}
          <div className="relative md:col-span-3">
            <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F000D8]" />
            <select
              aria-label="Filter by category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full appearance-none rounded-2xl border border-white/15 bg-[#35006F]/70 py-2.5 pl-10 pr-8 text-sm text-white outline-none transition focus:border-[#F000D8] cursor-pointer"
            >
              <option value="All" className="bg-[#1E0042]">
                All Categories
              </option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-[#1E0042]">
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
              className="w-full rounded-2xl border border-white/15 bg-[#35006F]/70 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-[#F000D8] cursor-pointer"
            >
              <option value="All" className="bg-[#1E0042]">
                All Levels
              </option>
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl} className="bg-[#1E0042]">
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Dropdown */}
          <div className="relative md:col-span-2">
            <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" />
            <select
              aria-label="Sort offers"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-2xl border border-white/15 bg-[#35006F]/70 py-2.5 pl-9 pr-3 text-sm text-white outline-none transition focus:border-[#F000D8] cursor-pointer"
            >
              <option value="highest-rated" className="bg-[#1E0042]">
                Highest Rated
              </option>
              <option value="lowest-cost" className="bg-[#1E0042]">
                Lowest Credit Cost
              </option>
              <option value="highest-cost" className="bg-[#1E0042]">
                Highest Credit Cost
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* Offer Grid or Helpful Empty State */}
      {filteredOffers.length === 0 ? (
        <div className="glass-card mt-6 flex flex-col items-center justify-center rounded-3xl p-12 text-center">
          <Search className="h-10 w-10 text-[#F000D8]" />
          <h3 className="mt-4 text-lg font-bold text-white">No matching skill offers</h3>
          <p className="mt-1 max-w-md text-sm text-white/70">
            Try clearing your search term or switching category and level filters to explore all
            peer sessions.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-full bg-[#F000D8] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredOffers.map((offer) => {
            const mentor = getMemberById(offer.mentorId);
            const stats = getOfferStats(offer, now);
            const isOwnOffer = offer.mentorId === activeMember.id;

            return (
              <article
                key={offer.id}
                className="glass-card glass-card-hover flex flex-col justify-between rounded-3xl p-5"
              >
                <div>
                  {/* Top Badges Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                          CATEGORY_COLORS[offer.category] || 'border-white/20 text-white'
                        }`}
                      >
                        {offer.category}
                      </span>
                      <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white/85">
                        {offer.level}
                      </span>
                    </div>

                    {stats.isFullyBooked ? (
                      <span className="rounded-full border border-rose-400/50 bg-rose-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-rose-300">
                        Fully Booked
                      </span>
                    ) : (
                      <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                        {stats.openSlotsCount} Open Slot{stats.openSlotsCount === 1 ? '' : 's'}
                      </span>
                    )}
                  </div>

                  {/* Title & Description */}
                  <h3 className="mt-3.5 text-lg font-bold leading-snug text-white">
                    {offer.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-white/70">
                    {offer.description}
                  </p>

                  {/* Mentor & Rating Row */}
                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#35006F] font-mono text-[10px] font-bold text-[#F000D8] border border-[#F000D8]/40">
                        {mentor.initials}
                      </span>
                      <div>
                        <div className="flex items-center gap-1 font-semibold text-white">
                          <User className="h-3 w-3 text-white/50" />
                          <span>{mentor.name}</span>
                        </div>
                        {isOwnOffer && (
                          <span className="font-mono text-[10px] text-amber-300">Your Offer</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-bold text-white">
                        {stats.averageRating ?? 'New'}
                      </span>
                      <span className="text-white/55">({stats.reviewCount})</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Specs & CTA */}
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <div className="flex items-center gap-3 text-xs">
                    <span className="inline-flex items-center gap-1 font-medium text-white/80">
                      <Clock className="h-3.5 w-3.5 text-[#F000D8]" />
                      {offer.duration}m
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono font-bold text-[#F000D8]">
                      <Coins className="h-3.5 w-3.5" />
                      {offer.creditCost} Cr
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={stats.isFullyBooked}
                    onClick={() => onSelectOffer(offer)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                      stats.isFullyBooked
                        ? 'cursor-not-allowed border border-white/15 bg-white/5 text-white/40'
                        : 'bg-[#F000D8] text-white shadow-[0_0_16px_rgba(240,0,216,0.4)] hover:brightness-110 active:scale-95'
                    }`}
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    {stats.isFullyBooked ? 'Fully Booked' : 'Book Slot'}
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
