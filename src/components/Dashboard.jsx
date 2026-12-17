import React from 'react';
import {
  BookOpen,
  Trophy,
  Play,
  Clock,
  Sliders,
  Heart,
  Newspaper,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';

export default function Dashboard({ games, news, onSelectGame, onNavigate }) {
  // Derive live counts and totals from the games array
  const completedGames = games.filter((g) => g.status === 'completed');
  const playingGames = games.filter((g) => g.status === 'playing' || g.status === 'on hold');
  const backlogGames = games.filter((g) => g.status === 'backlog');
  const wishlistGames = games.filter((g) => g.status === 'wishlist');

  const totalHoursPlayed = games.reduce((sum, game) => {
    return sum + (typeof game.hoursPlayed === 'number' ? game.hoursPlayed : 0);
  }, 0);

  const stats = [
    {
      label: 'Completed',
      value: completedGames.length,
      icon: Trophy,
      color: 'text-accentGold',
      bg: 'bg-amber-500/10 border-amber-500/20',
      tab: 'binder',
    },
    {
      label: 'Playing / On Hold',
      value: playingGames.length,
      icon: Play,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10 border-emerald-500/20',
      tab: 'playing',
    },
    {
      label: 'Backlog',
      value: backlogGames.length,
      icon: Sliders,
      color: 'text-accentCyan',
      bg: 'bg-accentPurple/15 border-accentCyan/20',
      tab: 'backlog',
    },
    {
      label: 'Hours Logged',
      value: `${Math.round(totalHoursPlayed)}h`,
      icon: Clock,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10 border-purple-500/20',
      tab: 'stats',
    },
  ];

  return (
    <section className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-accentCyan" />
            Dashboard Overview
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            A quick snapshot of your collection, active playthroughs, and gaming news.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate?.('wishlist')}
          className="flex items-center gap-2 text-xs font-semibold bg-gray-900 hover:bg-gray-800 border border-gray-800 px-3 py-2 rounded-lg text-gray-300 transition-colors cursor-pointer w-fit"
        >
          <Heart className="w-3.5 h-3.5 text-rose-400" />
          {wishlistGames.length} on Wishlist
        </button>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => onNavigate?.(stat.tab)}
              className="bg-cardBg hover:bg-gray-900/90 border border-gray-800 hover:border-gray-700 rounded-xl p-4 text-left transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-gray-400">{stat.label}</span>
                <div className={`p-2 rounded-lg border ${stat.bg}`}>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-white">{stat.value}</div>
            </button>
          );
        })}
      </div>

      {/* Main Two-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Currently Playing Preview */}
        <div className="lg:col-span-2 bg-cardBg border border-gray-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Play className="w-5 h-5 text-emerald-400" />
              Jump Back In
            </h3>
            <button
              type="button"
              onClick={() => onNavigate?.('playing')}
              className="text-xs font-semibold text-accentCyan hover:underline flex items-center gap-1 cursor-pointer"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {playingGames.length === 0 ? (
            <p className="text-sm text-gray-400 py-4">No active games match your current view.</p>
          ) : (
            <div className="space-y-3">
              {playingGames.map((game) => (
                <div
                  key={game.id}
                  onClick={() => onSelectGame?.(game)}
                  className="bg-gray-900/70 hover:bg-gray-900 border border-gray-800 rounded-xl p-4 cursor-pointer transition-colors"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <h4 className="text-sm font-bold text-white">{game.title}</h4>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {game.platform}
                        {game.lastPlayed ? ` · Last played ${game.lastPlayed}` : ''}
                      </p>
                    </div>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${
                        game.status === 'playing'
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                      }`}
                    >
                      {game.status === 'playing' ? 'Playing' : 'On Hold'}
                    </span>
                  </div>

                  {typeof game.progress === 'number' && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-gray-400">
                        <span>Progress</span>
                        <span className="text-white font-semibold">{game.progress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-950 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-accentPurple to-accentCyan rounded-full"
                          style={{ width: `${game.progress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Gaming News Feed */}
        <div className="bg-cardBg border border-gray-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Newspaper className="w-5 h-5 text-accentGold" />
            Gaming News
          </h3>

          <div className="space-y-3">
            {news.map((item) => (
              <a
                key={item.id}
                href={item.url}
                className="block p-3 rounded-xl bg-gray-900/60 hover:bg-gray-900 border border-gray-800/80 transition-colors"
              >
                <div className="flex items-center justify-between text-[11px] text-gray-400 mb-1">
                  <span className="font-semibold text-accentCyan">{item.source}</span>
                  <span>{item.time}</span>
                </div>
                <p className="text-xs font-medium text-gray-200 leading-relaxed flex items-start justify-between gap-2">
                  <span>{item.title}</span>
                  <ExternalLink className="w-3 h-3 text-gray-500 shrink-0 mt-0.5" />
                </p>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}