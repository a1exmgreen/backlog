import React, { useMemo, useState } from 'react';
import {
  Trophy,
  Sparkles,
  CheckCircle2,
  Star,
  Search,
  RotateCcw,
  Award,
} from 'lucide-react';

function isFullCompletion(game) {
  return (
    game.completionTier === 'completed' ||
    String(game.rawStatus || '').toLowerCase() === 'completed'
  );
}

function getYearFromGame(game) {
  if (game.completedDate) {
    const match = String(game.completedDate).match(/^(\d{4})/);
    if (match) return match[1];
  }
  return game.releaseYear ? String(game.releaseYear) : '';
}

function getFoilStyle(game) {
  if (isFullCompletion(game)) {
    return {
      label: '100%',
      card: 'border-amber-400/65 bg-gradient-to-br from-amber-500/15 via-cardBg to-fuchsia-500/10 shadow-[0_0_16px_rgba(251,191,36,0.16)]',
      shimmer:
        'bg-gradient-to-tr from-transparent via-amber-200/15 to-cyan-200/15',
      badge: 'bg-amber-400/20 text-amber-300 border border-amber-400/50',
      icon: Sparkles,
    };
  }

  return {
    label: 'Finished',
    card: 'border-cyan-400/40 bg-gradient-to-br from-slate-800/85 via-cardBg to-cyan-950/35 shadow-[0_0_10px_rgba(34,211,238,0.08)]',
    shimmer:
      'bg-gradient-to-tr from-transparent via-cyan-300/10 to-transparent',
    badge: 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/40',
    icon: CheckCircle2,
  };
}

function BinderCover({ src, title }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-full h-full flex items-center justify-center px-2 text-center text-[10px] text-gray-500">
        No Cover
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={title}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-contain p-1 transition-transform duration-200 group-hover:scale-[1.03]"
    />
  );
}

export default function FinishedBinder({ games = [], onSelectGame }) {
  const [foilFilter, setFoilFilter] = useState('all'); // 'all' | 'completed' | 'finished'
  const [search, setSearch] = useState('');
  const [platform, setPlatform] = useState('all');
  const [genre, setGenre] = useState('all');
  const [year, setYear] = useState('all');
  const [minRating, setMinRating] = useState('all');
  const [top10Only, setTop10Only] = useState(false);
  const [sortBy, setSortBy] = useState('newest');

  const finishedGames = useMemo(
    () => games.filter((g) => g.status === 'completed'),
    [games]
  );

  const masteredCount = useMemo(
    () => finishedGames.filter((g) => isFullCompletion(g)).length,
    [finishedGames]
  );

  const clearedOnlyCount = finishedGames.length - masteredCount;

  const platforms = useMemo(() => {
    return [...new Set(finishedGames.map((g) => g.platform).filter(Boolean))].sort();
  }, [finishedGames]);

  const genres = useMemo(() => {
    return [...new Set(finishedGames.map((g) => g.genre).filter(Boolean))].sort();
  }, [finishedGames]);

  const years = useMemo(() => {
    return [...new Set(finishedGames.map(getYearFromGame).filter(Boolean))]
      .sort((a, b) => Number(b) - Number(a));
  }, [finishedGames]);

  const hasActiveFilters =
    foilFilter !== 'all' ||
    search.trim() !== '' ||
    platform !== 'all' ||
    genre !== 'all' ||
    year !== 'all' ||
    minRating !== 'all' ||
    top10Only;

  const resetFilters = () => {
    setFoilFilter('all');
    setSearch('');
    setPlatform('all');
    setGenre('all');
    setYear('all');
    setMinRating('all');
    setTop10Only(false);
    setSortBy('newest');
  };

  const visibleGames = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = finishedGames.filter((game) => {
      if (foilFilter === 'completed' && !isFullCompletion(game)) return false;
      if (foilFilter === 'finished' && isFullCompletion(game)) return false;
      if (platform !== 'all' && game.platform !== platform) return false;
      if (genre !== 'all' && game.genre !== genre) return false;
      if (year !== 'all' && getYearFromGame(game) !== year) return false;
      if (top10Only && !game.top10Rank) return false;

      if (minRating !== 'all') {
        const rating = Number(game.rating ?? game.userRating ?? 0);
        if (rating < Number(minRating)) return false;
      }

      if (q) {
        const hay = `${game.title || ''} ${game.developer || ''} ${game.platform || ''} ${game.genre || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.completedDate || 0) - new Date(b.completedDate || 0);
        case 'title':
          return String(a.title).localeCompare(String(b.title));
        case 'hours':
          return (Number(b.hoursPlayed) || 0) - (Number(a.hoursPlayed) || 0);
        case 'rating':
          return (Number(b.rating) || 0) - (Number(a.rating) || 0);
        case 'top10': {
          const ra = Number(a.top10Rank) || 999;
          const rb = Number(b.top10Rank) || 999;
          return ra - rb || String(a.title).localeCompare(String(b.title));
        }
        case 'newest':
        default:
          return new Date(b.completedDate || 0) - new Date(a.completedDate || 0);
      }
    });
  }, [
    finishedGames,
    foilFilter,
    search,
    platform,
    genre,
    year,
    minRating,
    top10Only,
    sortBy,
  ]);

  return (
    <section className="space-y-4">
      {/* Header & Foil Pills */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-accentGold" />
            Finished Binder
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Showing {visibleGames.length} of {finishedGames.length} games · Gold foil = 100% achievements, cyan foil = finished.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFoilFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              foilFilter === 'all'
                ? 'bg-accentPurple/25 border-accentCyan text-accentCyan'
                : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            All ({finishedGames.length})
          </button>
          <button
            type="button"
            onClick={() => setFoilFilter('completed')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              foilFilter === 'completed'
                ? 'bg-amber-400/20 border-amber-400 text-amber-300'
                : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            100% Mastered ({masteredCount})
          </button>
          <button
            type="button"
            onClick={() => setFoilFilter('finished')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              foilFilter === 'finished'
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            Finished ({clearedOnlyCount})
          </button>
        </div>
      </div>

      {/* Filter & Sort Toolbar */}
      <div className="bg-cardBg border border-gray-800 rounded-xl p-3 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, studio, genre..."
            className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-accentCyan"
          />
        </div>

        <select
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          className="bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-accentCyan"
        >
          <option value="all">All Platforms</option>
          {platforms.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <select
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
          className="bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-accentCyan"
        >
          <option value="all">All Genres</option>
          {genres.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>

        <select
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-accentCyan"
        >
          <option value="all">All Years</option>
          {years.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>

        <select
          value={minRating}
          onChange={(e) => setMinRating(e.target.value)}
          className="bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-accentCyan"
        >
          <option value="all">Any Rating</option>
          <option value="5">5★ Only</option>
          <option value="4">4★+</option>
          <option value="3">3★+</option>
        </select>

        <button
          type="button"
          onClick={() => setTop10Only((v) => !v)}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
            top10Only
              ? 'bg-accentGold/20 border-accentGold text-accentGold'
              : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-white'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          Top 10
        </button>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-accentCyan"
        >
          <option value="newest">Sort: Newest</option>
          <option value="oldest">Sort: Oldest</option>
          <option value="top10">Sort: Top 10 Rank</option>
          <option value="rating">Sort: Rating</option>
          <option value="hours">Sort: Hours</option>
          <option value="title">Sort: A–Z</option>
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-gray-900 border border-gray-700 text-gray-300 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        )}
      </div>

      {/* Compact Binder Grid */}
      {visibleGames.length === 0 ? (
        <div className="bg-cardBg border border-gray-800 rounded-2xl p-8 text-center text-sm text-gray-400">
          No games match those filters.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5">
          {visibleGames.map((game) => {
            const foil = getFoilStyle(game);
            const TierIcon = foil.icon;

            return (
              <button
                key={game.id}
                type="button"
                onClick={() => onSelectGame?.(game)}
                className={`group relative overflow-hidden rounded-xl border p-2.5 text-left transition-all hover:-translate-y-0.5 cursor-pointer ${foil.card}`}
              >
                <div
                  className={`pointer-events-none absolute inset-0 opacity-75 group-hover:opacity-100 transition-opacity ${foil.shimmer}`}
                />

                <div className="relative space-y-2">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full ${foil.badge}`}
                    >
                      <TierIcon className="w-2.5 h-2.5" />
                      {foil.label}
                    </span>
                    {game.top10Rank && (
                      <span className="text-[10px] font-extrabold text-accentGold">
                        #{game.top10Rank}
                      </span>
                    )}
                  </div>

                  <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-gray-950/90 border border-white/10">
                    <BinderCover src={game.cover} title={game.title} />
                  </div>

                  <div className="space-y-0.5">
                    <h3 className="text-xs font-bold text-white line-clamp-2 leading-tight min-h-[2rem]">
                      {game.title}
                    </h3>
                    <div className="flex items-center justify-between text-[10px] text-gray-400">
                      <span className="truncate">{game.platform}</span>
                      <span className="shrink-0 ml-1">
                        {game.hoursPlayed ? `${game.hoursPlayed}h` : '—'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1 border-t border-white/10">
                    <span>{game.completedDate || '—'}</span>
                    {game.rating ? (
                      <span className="inline-flex items-center gap-0.5 text-accentGold font-semibold">
                        <Star className="w-2.5 h-2.5 fill-accentGold" />
                        {game.rating}
                      </span>
                    ) : null}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}