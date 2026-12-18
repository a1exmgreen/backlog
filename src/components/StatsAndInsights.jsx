import React, { useMemo } from 'react';
import {
  BarChart2,
  Trophy,
  Clock,
  Gamepad2,
  Layers,
  TrendingUp,
} from 'lucide-react';

function countByField(games, field, fallback = 'Unknown') {
  const counts = games.reduce((acc, game) => {
    const key = game[field] ? String(game[field]).trim() : fallback;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  return Object.entries(counts)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
}

export default function StatsAndInsights({ games, onSelectGame }) {
  const metrics = useMemo(() => {
    const total = games.length;
    const completed = games.filter((g) => g.status === 'completed').length;
    const playing = games.filter((g) => g.status === 'playing').length;
    const onHold = games.filter((g) => g.status === 'on hold').length;
    const backlog = games.filter((g) => g.status === 'backlog').length;
    const wishlist = games.filter((g) => g.status === 'wishlist').length;

    const totalHours = games.reduce(
      (sum, g) => sum + (typeof g.hoursPlayed === 'number' ? g.hoursPlayed : 0),
      0
    );

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const byPlatform = countByField(games, 'platform', 'Unspecified');
    const byGenre = countByField(games, 'genre', 'Uncategorized');

    const topHoursGames = [...games]
      .filter((g) => typeof g.hoursPlayed === 'number' && g.hoursPlayed > 0)
      .sort((a, b) => b.hoursPlayed - a.hoursPlayed)
      .slice(0, 5);

    return {
      total,
      completed,
      playing,
      onHold,
      backlog,
      wishlist,
      totalHours,
      completionRate,
      byPlatform,
      byGenre,
      topHoursGames,
    };
  }, [games]);

  const maxPlatformCount = metrics.byPlatform[0]?.count || 1;
  const maxGenreCount = metrics.byGenre[0]?.count || 1;

  const statusBreakdown = [
    { label: 'Completed', count: metrics.completed, barClass: 'bg-amber-400' },
    { label: 'Playing', count: metrics.playing, barClass: 'bg-emerald-400' },
    { label: 'On Hold', count: metrics.onHold, barClass: 'bg-orange-400' },
    { label: 'Backlog', count: metrics.backlog, barClass: 'bg-accentCyan' },
    { label: 'Wishlist', count: metrics.wishlist, barClass: 'bg-rose-400' },
  ];

  return (
    <section className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <BarChart2 className="w-6 h-6 text-accentCyan" />
            Stats & Insights
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Breakdowns across your library&apos;s statuses, platforms, genres, and playtime.
          </p>
        </div>

        <span className="text-xs font-semibold bg-gray-900 border border-gray-800 px-3 py-1.5 rounded-lg text-gray-300 w-fit">
          {metrics.total} Tracked Games
        </span>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-cardBg border border-gray-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
            <span>Completion Rate</span>
            <Trophy className="w-4 h-4 text-accentGold" />
          </div>
          <div className="text-3xl font-extrabold text-white">{metrics.completionRate}%</div>
          <p className="text-xs text-gray-500 mt-1">
            {metrics.completed} of {metrics.total} games finished
          </p>
        </div>

        <div className="bg-cardBg border border-gray-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
            <span>Total Hours Logged</span>
            <Clock className="w-4 h-4 text-accentCyan" />
          </div>
          <div className="text-3xl font-extrabold text-white">
            {Math.round(metrics.totalHours)}h
          </div>
          <p className="text-xs text-gray-500 mt-1">Across all recorded playthroughs</p>
        </div>

        <div className="bg-cardBg border border-gray-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
            <span>Top Platform</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-white truncate">
            {metrics.byPlatform[0]?.label || 'N/A'}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {metrics.byPlatform[0]?.count || 0} games in current view
          </p>
        </div>
      </div>

      {/* Status Distribution */}
      <div className="bg-cardBg border border-gray-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-lg font-bold text-white">Status Distribution</h3>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {statusBreakdown.map((item) => {
            const pct = metrics.total > 0 ? Math.round((item.count / metrics.total) * 100) : 0;
            return (
              <div
                key={item.label}
                className="bg-gray-900/70 border border-gray-800 rounded-xl p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-300 font-medium">{item.label}</span>
                  <span className="text-gray-400">{pct}%</span>
                </div>
                <div className="text-xl font-extrabold text-white">{item.count}</div>
                <div className="w-full h-1.5 bg-gray-950 rounded-full overflow-hidden">
                  <div className={`h-full ${item.barClass}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Platform & Genre Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-cardBg border border-gray-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-accentCyan" />
            Games by Platform
          </h3>
          <div className="space-y-3">
            {metrics.byPlatform.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-200 font-medium">{row.label}</span>
                  <span className="text-gray-400 font-semibold">{row.count}</span>
                </div>
                <div className="w-full h-2 bg-gray-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-accentPurple to-accentCyan rounded-full"
                    style={{ width: `${(row.count / maxPlatformCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-cardBg border border-gray-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-purple-400" />
            Games by Genre
          </h3>
          <div className="space-y-3">
            {metrics.byGenre.slice(0, 8).map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-200 font-medium">{row.label}</span>
                  <span className="text-gray-400 font-semibold">{row.count}</span>
                </div>
                <div className="w-full h-2 bg-gray-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-amber-400 rounded-full"
                    style={{ width: `${(row.count / maxGenreCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Most Played Titles */}
      <div className="bg-cardBg border border-gray-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-lg font-bold text-white">Most Hours Logged</h3>
        {metrics.topHoursGames.length === 0 ? (
          <p className="text-sm text-gray-400">No playtime hours recorded yet.</p>
        ) : (
          <div className="divide-y divide-gray-800">
            {metrics.topHoursGames.map((game, index) => (
              <button
                key={game.id}
                type="button"
                onClick={() => onSelectGame?.(game)}
                className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-gray-900/50 px-2 rounded-lg transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xs font-extrabold text-accentGold w-6">
                    #{index + 1}
                  </span>
                  <div className="truncate">
                    <div className="text-sm font-bold text-white truncate">{game.title}</div>
                    <div className="text-xs text-gray-400">
                      {game.platform}
                      {game.genre ? ` · ${game.genre}` : ''}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-accentCyan bg-gray-900 border border-gray-800 px-2.5 py-1 rounded-lg shrink-0">
                  {game.hoursPlayed}h
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}