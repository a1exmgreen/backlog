import React, { useMemo } from 'react';
import { Trophy, Sparkles, CheckCircle2, Star } from 'lucide-react';

function isFullCompletion(game) {
  return (
    game.completionTier === 'completed' ||
    String(game.rawStatus || '').toLowerCase() === 'completed'
  );
}

export default function RecentlyCompleted({
  games = [],
  limit = 4,
  onSelectGame,
  onViewBinder,
}) {
  const recentGames = useMemo(() => {
    return [...games]
      .filter((g) => g.status === 'completed' && g.completedDate)
      .sort((a, b) => new Date(b.completedDate) - new Date(a.completedDate))
      .slice(0, limit);
  }, [games, limit]);

  return (
    <section className="bg-cardBg border border-gray-800 rounded-2xl p-5 mt-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Trophy className="w-4 h-4 text-accentGold" />
          Recently Completed
        </h3>

        {onViewBinder && (
          <button
            type="button"
            onClick={onViewBinder}
            className="text-xs font-semibold text-accentCyan hover:underline cursor-pointer"
          >
            View binder →
          </button>
        )}
      </div>

      {recentGames.length === 0 ? (
        <div className="rounded-xl border border-gray-800 bg-gray-900/40 p-6 text-center text-sm text-gray-400">
          No completed games with dates yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {recentGames.map((game) => {
            const isMastered = isFullCompletion(game);
            const TierIcon = isMastered ? Sparkles : CheckCircle2;

            return (
              <button
                key={game.id}
                type="button"
                onClick={() => onSelectGame?.(game)}
                className={`group relative overflow-hidden rounded-xl border p-3 text-left transition-all hover:-translate-y-0.5 cursor-pointer ${
                  isMastered
                    ? 'border-amber-400/55 bg-gradient-to-br from-amber-500/15 via-cardBg to-fuchsia-500/10 shadow-[0_0_18px_rgba(251,191,36,0.14)]'
                    : 'border-cyan-400/40 bg-gradient-to-br from-slate-800/85 via-cardBg to-cyan-950/35 shadow-[0_0_12px_rgba(34,211,238,0.08)]'
                }`}
              >
                <div
                  className={`pointer-events-none absolute inset-0 opacity-70 group-hover:opacity-100 transition-opacity ${
                    isMastered
                      ? 'bg-gradient-to-tr from-transparent via-amber-200/15 to-cyan-200/15'
                      : 'bg-gradient-to-tr from-transparent via-cyan-300/10 to-transparent'
                  }`}
                />

                <div className="relative">
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-gray-900 border border-white/10 mb-2.5">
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

                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                        isMastered
                          ? 'bg-amber-400/20 text-amber-300 border-amber-400/50'
                          : 'bg-cyan-500/15 text-cyan-300 border-cyan-400/40'
                      }`}
                    >
                      <TierIcon className="w-3 h-3" />
                      {isMastered ? '100%' : 'Finished'}
                    </span>

                    <span className="text-[11px] text-gray-400">
                      {game.completedDate}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-white line-clamp-1">
                    {game.title}
                  </h4>

                  <div className="flex items-center justify-between text-[11px] text-gray-400 mt-1">
                    <span>{game.platform}</span>
                    <div className="flex items-center gap-2">
                      <span>{game.hoursPlayed ? `${game.hoursPlayed}h` : '—'}</span>
                      {game.rating ? (
                        <span className="inline-flex items-center gap-0.5 text-accentGold font-semibold">
                          <Star className="w-3 h-3 fill-accentGold" />
                          {game.rating}
                        </span>
                      ) : null}
                    </div>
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