import React, { useMemo, useState } from 'react';
import { Play, Clock, Sparkles } from 'lucide-react';

function CoverArtwork({ src, title }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-full h-full flex items-center justify-center px-2 text-center text-xs text-gray-500">
        No Art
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

export default function JumpBackIn({
  games = [],
  limit = 2,
  onSelectGame,
  onViewAll,
}) {
  const activeGames = useMemo(() => {
    const playing = games.filter((g) => g.status === 'playing');
    const pool =
      playing.length > 0 ? playing : games.filter((g) => g.status === 'on-hold');
    return pool.slice(0, limit);
  }, [games, limit]);

  return (
    <section className="bg-cardBg border border-gray-800 rounded-2xl p-5">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Play className="w-4 h-4 text-accentCyan shrink-0" />
          Jump Back In
        </h3>

        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-xs font-semibold text-accentCyan hover:underline cursor-pointer"
          >
            View all →
          </button>
        )}
      </div>

      {activeGames.length === 0 ? (
        <p className="text-sm text-gray-400 py-6 text-center">
          No active games right now. Pull one from your backlog to get started.
        </p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {activeGames.map((game) => {
            const hours = Number(game.hoursPlayed) || 0;
            const hltb = Number(game.hltbMain) || 0;
            const pct =
              hltb > 0 ? Math.min(100, Math.round((hours / hltb) * 100)) : null;

            return (
              <button
                key={game.id}
                type="button"
                onClick={() => onSelectGame?.(game)}
                className="group relative flex items-center gap-4 rounded-2xl border border-gray-800 hover:border-accentCyan/60 bg-gradient-to-br from-slate-900/90 via-cardBg to-accentPurple/10 p-4 text-left transition-all hover:-translate-y-0.5 cursor-pointer overflow-hidden"
              >
                <div className="w-24 sm:w-28 aspect-[3/4] shrink-0 rounded-xl overflow-hidden bg-gray-950/90 border border-white/10 shadow-lg">
                  <CoverArtwork src={game.cover} title={game.title} />
                </div>

                <div className="min-w-0 flex-1 flex flex-col justify-between self-stretch py-0.5">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-accentCyan/15 text-accentCyan border border-accentCyan/35">
                        <Sparkles className="w-2.5 h-2.5" />
                        {game.status === 'on-hold' ? 'On Hold' : 'Playing'}
                      </span>
                      {game.priority && (
                        <span className="text-[11px] capitalize text-gray-400">
                          {game.priority} priority
                        </span>
                      )}
                    </div>

                    <h4 className="text-lg font-extrabold text-white leading-snug line-clamp-2 group-hover:text-accentCyan transition-colors">
                      {game.title}
                    </h4>

                    <p className="text-xs text-gray-400">
                      {game.platform}
                      {game.genre ? ` · ${game.genre}` : ''}
                    </p>
                  </div>

                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 text-gray-300 font-semibold">
                        <Clock className="w-3.5 h-3.5 text-accentGold" />
                        {hours ? `${hours}h logged` : '0h logged'}
                      </span>
                      <span className="text-gray-400">
                        {hltb ? `${pct}% of ${hltb}h HLTB` : 'No HLTB'}
                      </span>
                    </div>

                    {pct !== null && (
                      <div className="h-1.5 w-full rounded-full bg-gray-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-accentCyan to-accentPurple transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}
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