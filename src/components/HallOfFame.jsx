import React, { useMemo, useRef, useState } from 'react';
import { Crown, Star, ChevronLeft, ChevronRight } from 'lucide-react';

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
      className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}

export default function HallOfFame({ games = [], onSelectGame, onViewWrapped }) {
  const scrollRef = useRef(null);

  const winners = useMemo(() => {
    return [...games]
      .filter((g) => Number(g.top10Rank) === 1)
      .map((g) => ({ ...g, _year: getCompletedYear(g) }))
      .sort((a, b) => (b._year || 0) - (a._year || 0));
  }, [games]);

  const scrollShelf = (direction) => {
    scrollRef.current?.scrollBy({
      left: direction * 220,
      behavior: 'smooth',
    });
  };

  if (winners.length === 0) {
    return null;
  }

  return (
    <section className="bg-cardBg border border-gray-800 rounded-2xl p-4 min-w-0 flex flex-col">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2 truncate">
          <Crown className="w-4 h-4 text-accentGold shrink-0" />
          Hall of Fame — Yearly #1s
        </h3>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollShelf(-1)}
              aria-label="Scroll left"
              className="p-1 rounded-md bg-gray-900 border border-gray-800 text-gray-400 hover:text-white hover:border-gray-600 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => scrollShelf(1)}
              aria-label="Scroll right"
              className="p-1 rounded-md bg-gray-900 border border-gray-800 text-gray-400 hover:text-white hover:border-gray-600 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {onViewWrapped && (
            <button
              type="button"
              onClick={onViewWrapped}
              className="text-xs font-semibold text-accentCyan hover:underline cursor-pointer"
            >
              View Wrapped →
            </button>
          )}
        </div>
      </div>

      <div
        ref={scrollRef}
        className="shelf-scroll flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory"
      >
        {winners.map((game) => (
          <button
            key={game.id}
            type="button"
            onClick={() => onSelectGame?.(game)}
            className="group relative w-36 shrink-0 snap-start overflow-hidden rounded-xl border border-amber-400/65 bg-gradient-to-br from-amber-500/15 via-cardBg to-fuchsia-500/10 p-2 text-left transition-all hover:-translate-y-0.5 shadow-[0_0_14px_rgba(251,191,36,0.14)] cursor-pointer flex flex-col"
          >
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-amber-200/15 to-cyan-200/10 opacity-75 group-hover:opacity-100 transition-opacity" />

            <div className="relative flex flex-col flex-1">
              <div className="flex items-center justify-between gap-1 mb-2">
                <span className="inline-flex items-center gap-0.5 text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/50">
                  <Crown className="w-2.5 h-2.5" />
                  #1
                </span>
                <span className="text-[10px] font-bold text-gray-300">
                  {game._year || '—'}
                </span>
              </div>

              <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-gray-950/80 border border-white/10 mb-2">
                <CoverImage src={game.cover} title={game.title} />
              </div>

              <div className="space-y-0.5 flex-1">
                <h4 className="text-[11px] font-bold text-white line-clamp-2 leading-tight min-h-[1.8rem]">
                  {game.title}
                </h4>
                <div className="flex items-center justify-between text-[10px] text-gray-400">
                  <span className="truncate">{game.platform}</span>
                  <span className="shrink-0 ml-1">
                    {game.hoursPlayed ? `${game.hoursPlayed}h` : '—'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end pt-1 mt-1 border-t border-white/10 min-h-[1.1rem]">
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