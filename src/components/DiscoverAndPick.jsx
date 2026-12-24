import React, { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Shuffle,
  RotateCcw,
  Play,
  ListOrdered,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const PREVIEW_LIMIT = 9;

const PRIORITY_BADGE = {
  high: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  medium: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  low: 'bg-gray-800 text-gray-400 border-gray-700',
};

export default function DiscoverAndPick({
  games = [],
  onSelectGame,
  onUpdateGameStatus,
}) {
  const [platform, setPlatform] = useState('all');
  const [genre, setGenre] = useState('all');
  const [includeOnHold, setIncludeOnHold] = useState(true);
  const [pickedGame, setPickedGame] = useState(null);
  const [showAllPreview, setShowAllPreview] = useState(false);

  const platforms = useMemo(() => {
    const set = new Set(games.map((g) => g.platform).filter(Boolean));
    return ['all', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [games]);

  const genres = useMemo(() => {
    const set = new Set(games.map((g) => g.genre).filter(Boolean));
    return ['all', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [games]);

  const candidates = useMemo(() => {
    return games.filter((g) => {
      const eligibleStatus =
        g.status === 'backlog' || (includeOnHold && g.status === 'on-hold');
      if (!eligibleStatus) return false;
      if (platform !== 'all' && g.platform !== platform) return false;
      if (genre !== 'all' && g.genre !== genre) return false;
      return true;
    });
  }, [games, platform, genre, includeOnHold]);

  useEffect(() => {
    setShowAllPreview(false);
  }, [platform, genre, includeOnHold]);

  const visiblePreview = showAllPreview
    ? candidates
    : candidates.slice(0, PREVIEW_LIMIT);

  const handlePickGame = () => {
    if (candidates.length === 0) return;
    const next = candidates[Math.floor(Math.random() * candidates.length)];
    setPickedGame(next);
  };

  const handleReset = () => {
    setPlatform('all');
    setGenre('all');
    setIncludeOnHold(true);
    setPickedGame(null);
    setShowAllPreview(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2.5">
            <Compass className="w-6 h-6 text-accentCyan" />
            Discover &amp; Pick
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Filter your backlog and roll a random pick.
          </p>
        </div>

        <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-accentCyan/10 text-accentCyan border border-accentCyan/30">
          {candidates.length} Candidates
        </span>
      </div>

      {/* Filters & Roll Bar */}
      <section className="bg-cardBg border border-gray-800 rounded-2xl p-5">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[180px]">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
              Platform
            </label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-accentCyan"
            >
              {platforms.map((p) => (
                <option key={p} value={p}>
                  {p === 'all' ? 'All' : p}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[180px]">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
              Genre
            </label>
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-accentCyan"
            >
              {genres.map((g) => (
                <option key={g} value={g}>
                  {g === 'all' ? 'All' : g}
                </option>
              ))}
            </select>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-gray-300 pb-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeOnHold}
              onChange={(e) => setIncludeOnHold(e.target.checked)}
              className="rounded border-gray-600 bg-gray-900 text-accentCyan focus:ring-accentCyan"
            />
            Include On Hold games
          </label>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gray-900 text-gray-300 border border-gray-700 hover:border-gray-500 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>

            <button
              type="button"
              onClick={handlePickGame}
              disabled={candidates.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-accentPurple to-accentCyan text-white shadow-lg hover:opacity-95 disabled:opacity-40 cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
              Pick a Game
            </button>
          </div>
        </div>
      </section>

      {/* Picked Game Spotlight */}
      <section className="bg-cardBg border border-dashed border-gray-700 rounded-2xl p-6 min-h-[120px] flex items-center justify-center">
        {!pickedGame ? (
          <div className="text-center text-gray-400 space-y-2">
            <Shuffle className="w-6 h-6 mx-auto text-gray-500" />
            <p className="text-sm">
              Hit &ldquo;Pick a Game&rdquo; above to randomly select something
              from your pool.
            </p>
          </div>
        ) : (
          <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onSelectGame?.(pickedGame)}
              className="flex items-center gap-4 text-left cursor-pointer group"
            >
              {pickedGame.cover && (
                <img
                  src={pickedGame.cover}
                  alt={pickedGame.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-14 aspect-[3/4] object-contain rounded-lg bg-gray-950 border border-white/10 shrink-0"
                />
              )}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-accentCyan">
                  Picked For You
                </span>
                <h3 className="text-lg font-extrabold text-white group-hover:text-accentCyan transition-colors">
                  {pickedGame.title}
                </h3>
                <p className="text-xs text-gray-400">
                  {[pickedGame.platform, pickedGame.genre]
                    .filter(Boolean)
                    .join(' · ')}
                  {pickedGame.hltbMain ? ` · ${pickedGame.hltbMain}h HLTB` : ''}
                </p>
              </div>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onUpdateGameStatus?.(pickedGame.id, 'up-next')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-purple-500/20 text-purple-200 border border-purple-400/40 hover:bg-purple-500/30 cursor-pointer"
              >
                <ListOrdered className="w-3.5 h-3.5" />
                Queue Up Next
              </button>
              <button
                type="button"
                onClick={() => onUpdateGameStatus?.(pickedGame.id, 'playing')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-accentCyan text-darkBg hover:opacity-95 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                Start Playing
              </button>
              <button
                type="button"
                onClick={handlePickGame}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-gray-900 text-gray-200 border border-gray-700 hover:border-accentCyan cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Re-roll
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Pool Preview */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-300">
            Pool Preview ({candidates.length})
          </h3>

          {candidates.length > PREVIEW_LIMIT && (
            <button
              type="button"
              onClick={() => setShowAllPreview((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-gray-900 text-accentCyan border border-gray-700 hover:border-accentCyan cursor-pointer"
            >
              {showAllPreview ? (
                <>
                  Show less
                  <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  View all ({candidates.length})
                  <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          )}
        </div>

        {candidates.length === 0 ? (
          <div className="bg-cardBg border border-gray-800 rounded-2xl p-6 text-center text-xs text-gray-400">
            No games match the current filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {visiblePreview.map((game) => {
              const priorityKey = String(game.priority || 'low').toLowerCase();
              const badgeClass =
                PRIORITY_BADGE[priorityKey] || PRIORITY_BADGE.low;

              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => onSelectGame?.(game)}
                  className="bg-cardBg border border-gray-800 hover:border-accentCyan/50 rounded-xl px-4 py-3 text-left flex items-start justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-white truncate">
                      {game.title}
                    </div>
                    <div className="text-xs text-gray-400 mt-0.5 truncate">
                      {[game.platform, game.genre].filter(Boolean).join(' · ')}
                    </div>
                  </div>

                  {game.priority && (
                    <span
                      className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-md border lowercase ${badgeClass}`}
                    >
                      {game.priority}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}