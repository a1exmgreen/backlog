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
      label: '100%',
      card: 'border-amber-400/65 bg-gradient-to-br from-amber-500/15 via-cardBg to-fuchsia-500/10 shadow-[0_0_14px_rgba(251,191,36,0.14)]',
      badge: 'bg-amber-400/20 text-amber-300 border border-amber-400/50',
      icon: Sparkles,
    };
  }

  return {
    label: 'Finished',
    card: 'border-cyan-400/40 bg-gradient-to-br from-slate-800/85 via-cardBg to-cyan-950/35 shadow-[0_0_10px_rgba(34,211,238,0.08)]',
    badge: 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/40',
    icon: CheckCircle2,
  };
}

function CoverImage({ src, title }) {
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
      className="w-full h-full object-contain p-1 transition-transform duration-300 group-hover:scale-[1.04]"
    />
  );
}

export default function RecentlyCompleted({
  games = [],
  limit = 10,
  onSelectGame,
  onViewBinder,
}) {
  const recentGames = useMemo(() => {
    return [...games]
      .filter((g) => g.status === 'completed')
      .sort((a, b) => new Date(b.completedDate || 0) - new Date(a.completedDate || 0))
      .slice(0, limit);
  }, [games, limit]);

  return (
    <section className="bg-cardBg border border-gray-800 rounded-2xl p-4 min-w-0">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2 truncate">
          <Trophy className="w-4 h-4 text-accentGold shrink-0" />
          Recently Completed
        </h3>

        {onViewBinder && (
          <button
            type="button"
            onClick={onViewBinder}
            className="text-xs font-semibold text-accentCyan hover:underline shrink-0 cursor-pointer"
          >
            View binder →
          </button>
        )}
      </div>

      {recentGames.length === 0 ? (
        <p className="text-xs text-gray-400 py-6 text-center">
          No completed games yet.
        </p>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
          {recentGames.map((game) => {
            const foil = getFoilStyle(game);
            const TierIcon = foil.icon;

            return (
              <button
                key={game.id}
                type="button"
                onClick={() => onSelectGame?.(game)}
                className={`group relative w-36 sm:w-40 shrink-0 snap-start overflow-hidden rounded-xl border p-2.5 text-left transition-all hover:-translate-y-0.5 cursor-pointer ${foil.card}`}
              >
                <div className="relative space-y-2">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full ${foil.badge}`}
                    >
                      <TierIcon className="w-2.5 h-2.5" />
                      {foil.label}
                    </span>
                    <span className="text-[10px] font-semibold text-gray-300 truncate">
                      {game.completedDate ? String(game.completedDate).slice(0, 10) : '—'}
                    </span>
                  </div>

                  <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-gray-950/90 border border-white/10">
                    <CoverImage src={game.cover} title={game.title} />
                  </div>

                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-white line-clamp-2 leading-tight min-h-[2rem]">
                      {game.title}
                    </h4>
                    <div className="flex items-center justify-between text-[10px] text-gray-400">
                      <span className="truncate">{game.platform}</span>
                      <span className="shrink-0 ml-1">
                        {game.hoursPlayed ? `${game.hoursPlayed}h` : '—'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-end pt-1 border-t border-white/10 min-h-[1.15rem]">
                    {game.rating ? (
                      <span className="inline-flex items-center gap-0.5 text-[10px] text-accentGold font-semibold">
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