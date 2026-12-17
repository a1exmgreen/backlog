import React from 'react';
import { Play, Sliders, Clock, Layers } from 'lucide-react';

const STATUS_STYLES = {
  playing: {
    label: 'Playing Now',
    badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  },
  'on hold': {
    label: 'On Hold',
    badgeClass: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  },
  backlog: {
    label: 'Backlog',
    badgeClass: 'bg-accentPurple/20 text-accentCyan border-accentCyan/30',
  },
};

export default function PlayingAndBacklog({ mode, games, onSelectGame }) {
  const isPlayingView = mode === 'playing';

  const filteredGames = isPlayingView
    ? games.filter((g) => g.status === 'playing' || g.status === 'on hold')
    : games.filter((g) => g.status === 'backlog');

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            {isPlayingView ? (
              <>
                <Play className="w-6 h-6 text-emerald-400" />
                Currently Playing & On Hold
              </>
            ) : (
              <>
                <Sliders className="w-6 h-6 text-accentCyan" />
                Backlog List
              </>
            )}
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            {isPlayingView
              ? 'Active playthroughs and games currently paused on hold.'
              : 'Queued games ready to jump into next, sorted by your library.'}
          </p>
        </div>

        <span className="text-xs font-semibold bg-gray-900 border border-gray-800 px-3 py-1.5 rounded-lg text-gray-300 w-fit">
          {filteredGames.length} {filteredGames.length === 1 ? 'Game' : 'Games'}
        </span>
      </div>

      {/* Game Cards Grid */}
      {filteredGames.length === 0 ? (
        <div className="bg-cardBg border border-gray-800 rounded-2xl p-8 text-center text-gray-400">
          No games found in this list yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredGames.map((game) => {
            const statusInfo = STATUS_STYLES[game.status] || STATUS_STYLES.backlog;

            return (
              <div
                key={game.id}
                onClick={() => onSelectGame?.(game)}
                className="bg-cardBg hover:bg-gray-900/90 border border-gray-800 hover:border-gray-700 rounded-xl p-4 transition-all cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${statusInfo.badgeClass}`}
                      >
                        {statusInfo.label}
                      </span>
                      <span className="text-xs text-gray-400 bg-gray-900 px-2 py-0.5 rounded border border-gray-800">
                        {game.platform}
                      </span>
                      {game.priority && (
                        <span className="text-[11px] font-semibold text-accentGold bg-amber-500/10 px-2 py-0.5 rounded">
                          {game.priority} Priority
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-white">{game.title}</h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {game.genre}
                      {game.developer ? ` · ${game.developer}` : ''}
                    </p>
                  </div>

                  {game.avgRating && (
                    <span className="text-xs font-bold bg-gray-900 text-accentCyan px-2.5 py-1 rounded-lg border border-gray-800 shrink-0">
                      ★ {game.avgRating}
                    </span>
                  )}
                </div>

                {/* Progress Bar for Playing / On Hold games */}
                {typeof game.progress === 'number' && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>Completion Progress</span>
                      <span className="font-semibold text-white">{game.progress}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-900 rounded-full overflow-hidden border border-gray-800">
                      <div
                        className="h-full bg-gradient-to-r from-accentPurple to-accentCyan rounded-full transition-all"
                        style={{ width: `${game.progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Footer Metadata */}
                <div className="pt-3 border-t border-gray-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400">
                  <div className="flex items-center gap-3">
                    {game.hoursPlayed !== undefined && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-accentCyan" />
                        {game.hoursPlayed}h played
                      </span>
                    )}
                    {game.hltbMain && (
                      <span className="flex items-center gap-1">
                        <Layers className="w-3.5 h-3.5 text-purple-400" />
                        HLTB Main: {game.hltbMain}
                      </span>
                    )}
                  </div>

                  {game.lastPlayed && (
                    <span className="text-[11px] text-gray-500">Last: {game.lastPlayed}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}