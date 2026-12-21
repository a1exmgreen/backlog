import React, { useMemo } from 'react';
import { Trophy, Play, Sliders, Newspaper } from 'lucide-react';
import HoursLoggedCard from './HoursLoggedCard';
import RecentlyCompleted from './RecentlyCompleted';
import HallOfFame from './HallOfFame';

export default function Dashboard({ games = [], news = [], onSelectGame, onNavigate }) {
  const stats = useMemo(() => {
    const completed = games.filter((g) => g.status === 'completed').length;
    const playing = games.filter((g) => g.status === 'playing').length;
    const backlog = games.filter((g) => g.status === 'backlog').length;
    const totalHours = games.reduce((sum, g) => sum + (Number(g.hoursPlayed) || 0), 0);
    return { completed, playing, backlog, totalHours };
  }, [games]);

  const currentlyPlaying = useMemo(
    () => games.filter((g) => g.status === 'playing').slice(0, 4),
    [games]
  );

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate?.('binder')}
          className="bg-cardBg border border-gray-800 hover:border-accentCyan/50 rounded-2xl p-5 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-gray-400">Completed</span>
            <span className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center">
              <Trophy className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-white">{stats.completed}</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate?.('playing')}
          className="bg-cardBg border border-gray-800 hover:border-accentCyan/50 rounded-2xl p-5 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-gray-400">Currently Playing</span>
            <span className="w-8 h-8 rounded-lg bg-cyan-500/15 text-cyan-400 flex items-center justify-center">
              <Play className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-white">{stats.playing}</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate?.('backlog')}
          className="bg-cardBg border border-gray-800 hover:border-accentCyan/50 rounded-2xl p-5 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-gray-400">In Backlog</span>
            <span className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <Sliders className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-white">{stats.backlog}</div>
        </button>

        {/* Cycles hours → days → years → minutes → seconds on click */}
        <HoursLoggedCard totalHours={stats.totalHours} />
      </div>

      {/* Jump Back In & Gaming News */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-cardBg border border-gray-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Play className="w-4 h-4 text-accentCyan" />
              Jump Back In
            </h3>
            <button
              type="button"
              onClick={() => onNavigate?.('playing')}
              className="text-xs font-semibold text-accentCyan hover:underline cursor-pointer"
            >
              View all →
            </button>
          </div>

          {currentlyPlaying.length === 0 ? (
            <p className="text-sm text-gray-400">
              No games currently in progress. Pick something from your backlog to get started!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentlyPlaying.map((game) => (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => onSelectGame?.(game)}
                  className="bg-gray-900/70 border border-gray-800 hover:border-accentCyan/50 rounded-xl p-3 text-left transition-colors cursor-pointer"
                >
                  <div className="text-sm font-bold text-white truncate">{game.title}</div>
                  <div className="text-xs text-gray-400 mt-1 flex items-center justify-between">
                    <span>{game.platform}</span>
                    <span>{game.hoursPlayed ? `${game.hoursPlayed}h` : '—'}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bg-cardBg border border-gray-800 rounded-2xl p-5">
          <h3 className="text-base font-bold text-white flex items-center gap-2 mb-4">
            <Newspaper className="w-4 h-4 text-accentPurple" />
            Gaming News
          </h3>
          {news.length === 0 ? (
            <p className="text-sm text-gray-400">No news items available.</p>
          ) : (
            <ul className="space-y-3">
              {news.slice(0, 4).map((item, idx) => (
                <li
                  key={item.id ?? idx}
                  className="border-b border-gray-800/80 last:border-0 pb-3 last:pb-0"
                >
                  <div className="text-sm font-semibold text-gray-100 leading-snug">
                    {item.title}
                  </div>
                  {(item.source || item.date) && (
                    <div className="text-[11px] text-gray-500 mt-1">
                      {[item.source, item.date].filter(Boolean).join(' · ')}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Side-by-side Scrollable Shelves */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <RecentlyCompleted
          games={games}
          limit={10}
          onSelectGame={onSelectGame}
          onViewBinder={() => onNavigate?.('binder')}
        />

        <HallOfFame
          games={games}
          onSelectGame={onSelectGame}
          onViewWrapped={() => onNavigate?.('wrapped')}
        />
      </div>
    </div>
  );
}