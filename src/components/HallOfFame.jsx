import React, { useMemo, useState } from 'react';
import { Crown, Star } from 'lucide-react';

function getCompletedYear(game) {
  if (game.completedDate) {
    const match = String(game.completedDate).match(/^(\d{4})/);
    if (match) return Number(match[1]);
  }
  return game.releaseYear ? Number(game.releaseYear) : null;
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

export default function HallOfFame({ games = [], onSelectGame, onViewWrapped }) {
  const winners = useMemo(() => {
    return [...games]
      .filter((g) => Number(g.top10Rank) === 1)
      .map((g) => ({ ...g, _year: getCompletedYear(g) }))
      .sort((a, b) => (b._year || 0) - (a._year || 0));
  }, [games]);

  if (winners.length === 0) {
    return null;
  }

  return (
    <section className="bg-cardBg border border-gray-800 rounded-2xl p-4 min-w-0">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2 truncate">
          <Crown className="w-4 h-4 text-accentGold shrink-0" />
          Hall of Fame — Yearly #1s
        </h3>

        {onViewWrapped && (
          <button
            type="button"
            onClick={onViewWrapped}
            className="text-xs font-semibold text-accentCyan hover:underline shrink-0 cursor-pointer"
          >
            View Wrapped →
          </button>
        )}
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
        {winners.map((game) => (
          <button
            key={game.id}
            type="button"
            onClick={() => onSelectGame?.(game)}
            className="group relative w-36 sm:w-40 shrink-0 snap-start overflow-hidden rounded-xl border border-amber-400/65 bg-gradient-to-br from-amber-500/15 via-cardBg to-fuchsia-500/10 p-2.5 text-left transition-all hover:-translate-y-0.5 shadow-[0_0_14px_rgba(251,191,36,0.14)] cursor-pointer"
          >
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-amber-200/15 to-cyan-200/10 opacity-75 group-hover:opacity-100 transition-opacity" />

            <div className="relative space-y-2">
              <div className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/50">
                  <Crown className="w-2.5 h-2.5" />
                  #1
                </span>
                <span className="text-[11px] font-bold text-gray-300">
                  {game._year || '—'}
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
        ))}
      </div>
    </section>
  );
}