import React, { useMemo, useState } from 'react';
import { Trophy, Sparkles, CheckCircle2, Star } from 'lucide-react';

function isFullCompletion(game) {
  return (
    game.completionTier === 'completed' ||
    String(game.rawStatus || '').toLowerCase() === 'completed'
  );
}

function getFoilStyle(game) {
  if (isFullCompletion(game)) {
    return {
      tier: 'completed',
      label: '100% Mastered',
      card: 'border-amber-400/70 bg-gradient-to-br from-amber-500/20 via-fuchsia-500/10 to-cyan-400/15 shadow-[0_0_24px_rgba(251,191,36,0.22)]',
      shimmer:
        'bg-gradient-to-tr from-transparent via-amber-200/20 to-cyan-200/20',
      badge:
        'bg-amber-400/20 text-amber-300 border border-amber-400/50',
      icon: Sparkles,
    };
  }

  return {
    tier: 'finished',
    label: 'Finished',
    card: 'border-cyan-400/45 bg-gradient-to-br from-slate-800/90 via-cardBg to-cyan-950/50 shadow-[0_0_14px_rgba(34,211,238,0.12)]',
    shimmer:
      'bg-gradient-to-tr from-transparent via-cyan-300/10 to-transparent',
    badge:
      'bg-cyan-500/15 text-cyan-300 border border-cyan-400/40',
    icon: CheckCircle2,
  };
}

export default function FinishedBinder({ games = [], onSelectGame }) {
  const [foilFilter, setFoilFilter] = useState('all'); // 'all' | 'completed' | 'finished'

  const finishedGames = useMemo(
    () => games.filter((g) => g.status === 'completed'),
    [games]
  );

  const masteredCount = useMemo(
    () => finishedGames.filter((g) => isFullCompletion(g)).length,
    [finishedGames]
  );

  const clearedOnlyCount = finishedGames.length - masteredCount;

  const visibleGames = useMemo(() => {
    if (foilFilter === 'completed') {
      return finishedGames.filter((g) => isFullCompletion(g));
    }
    if (foilFilter === 'finished') {
      return finishedGames.filter((g) => !isFullCompletion(g));
    }
    return finishedGames;
  }, [finishedGames, foilFilter]);

  return (
    <section className="space-y-6">
      {/* Header & Foil Filter Pills */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-accentGold" />
            Finished Binder
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Gold-holo foil for 100% achievement completions; cyan-silver foil for main story finishes.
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

      {/* Binder Grid */}
      {visibleGames.length === 0 ? (
        <div className="bg-cardBg border border-gray-800 rounded-2xl p-8 text-center text-sm text-gray-400">
          No games in this foil tier yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
          {visibleGames.map((game) => {
            const foil = getFoilStyle(game);
            const TierIcon = foil.icon;

            return (
              <button
                key={game.id}
                type="button"
                onClick={() => onSelectGame?.(game)}
                className={`group relative overflow-hidden rounded-2xl border p-3.5 text-left transition-all hover:-translate-y-1 cursor-pointer ${foil.card}`}
              >
                <div
                  className={`pointer-events-none absolute inset-0 opacity-80 group-hover:opacity-100 transition-opacity ${foil.shimmer}`}
                />

                <div className="relative space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${foil.badge}`}
                    >
                      <TierIcon className="w-3 h-3" />
                      {foil.label}
                    </span>
                    {game.top10Rank && (
                      <span className="text-[11px] font-extrabold text-accentGold">
                        #{game.top10Rank}
                      </span>
                    )}
                  </div>

                  <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-gray-900 border border-white/10">
                    {game.cover ? (
                      <img
                        src={game.cover}
                        alt={game.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">
                        No Cover
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-white line-clamp-2 leading-snug">
                      {game.title}
                    </h3>
                    <div className="flex items-center justify-between text-[11px] text-gray-400">
                      <span>{game.platform}</span>
                      <span>{game.hoursPlayed ? `${game.hoursPlayed}h` : '—'}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-gray-400 pt-1 border-t border-white/10">
                    <span>{game.completedDate || 'No date'}</span>
                    {game.rating ? (
                      <span className="inline-flex items-center gap-0.5 text-accentGold font-semibold">
                        <Star className="w-3 h-3 fill-accentGold" />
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