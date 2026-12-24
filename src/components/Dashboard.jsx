import React, { useEffect, useMemo, useState } from 'react';
import { Trophy, Clock, Layers, Play, Newspaper, Calendar } from 'lucide-react';
import JumpBackIn from './JumpBackIn';
import RecentlyCompleted from './RecentlyCompleted';
import HallOfFame from './HallOfFame';
import { latestReleases } from '../data/mockData';
import { fetchLatestReleases } from '../utils/rawgReleases';

export default function Dashboard({
  games = [],
  news = [],
  releases = latestReleases,
  onSelectGame,
  onNavigate,
}) {
  const [liveReleases, setLiveReleases] = useState(releases);
  const [releasesSource, setReleasesSource] = useState('fallback');

  useEffect(() => {
    let active = true;

    fetchLatestReleases({ limit: 3, daysBack: 30 })
      .then((items) => {
        if (!active || !items || items.length === 0) return;
        setLiveReleases(items);
        setReleasesSource('rawg');
      })
      .catch(() => {
        // keep fallback releases on network/quota errors
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const completed = games.filter((g) => g.status === 'completed').length;
    const backlog = games.filter((g) => g.status === 'backlog').length;
    const playing = games.filter((g) => g.status === 'playing').length;
    const onHold = games.filter((g) => g.status === 'on-hold').length;
    const totalHours = games.reduce(
      (sum, g) => sum + (Number(g.hoursPlayed) || 0),
      0
    );

    return {
      completed,
      backlog,
      playing,
      onHold,
      totalHours: Math.round(totalHours * 10) / 10,
    };
  }, [games]);

  const kpis = [
    {
      label: 'Currently Playing',
      value: stats.playing,
      sub: stats.onHold > 0 ? `${stats.onHold} on hold` : 'Active now',
      icon: Play,
      accent: 'text-accentCyan',
      onClick: () => onNavigate?.('playing'),
    },
    {
      label: 'Backlog Queue',
      value: stats.backlog,
      sub: 'Ready to pick',
      icon: Layers,
      accent: 'text-accentPurple',
      onClick: () => onNavigate?.('backlog'),
    },
    {
      label: 'Completed Games',
      value: stats.completed,
      sub: `${games.length} total library`,
      icon: Trophy,
      accent: 'text-accentGold',
      onClick: () => onNavigate?.('binder'),
    },
    {
      label: 'Hours Logged',
      value: `${stats.totalHours}h`,
      sub: 'Across all games',
      icon: Clock,
      accent: 'text-emerald-400',
      onClick: () => onNavigate?.('stats'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={kpi.onClick}
              className="bg-cardBg border border-gray-800 hover:border-gray-600 rounded-2xl p-4 text-left transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-gray-400">
                  {kpi.label}
                </span>
                <Icon className={`w-4 h-4 ${kpi.accent}`} />
              </div>
              <div className="text-2xl font-extrabold text-white">
                {kpi.value}
              </div>
              <div className="text-[11px] text-gray-500 mt-1">{kpi.sub}</div>
            </button>
          );
        })}
      </div>

      {/* Jump Back In — 2-column showcase with portrait art */}
      <JumpBackIn
        games={games}
        limit={2}
        onSelectGame={onSelectGame}
        onViewAll={() => onNavigate?.('playing')}
      />

      {/* Side-by-side Shelves */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-stretch">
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

      {/* News Feed */}
      {news.length > 0 && (
        <section className="bg-cardBg border border-gray-800 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
            <Newspaper className="w-4 h-4 text-accentCyan" />
            Latest Gaming News
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {news.slice(0, 3).map((item, idx) => (
              <div
                key={item.id || idx}
                className="rounded-xl bg-gray-900/60 border border-gray-800 p-3 space-y-1"
              >
                <div className="text-xs font-bold text-white line-clamp-2">
                  {item.title}
                </div>
                {item.date && (
                  <div className="text-[11px] text-gray-500">{item.date}</div>
                )}
                {item.summary && (
                  <p className="text-xs text-gray-400 line-clamp-2">
                    {item.summary}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Latest Game Releases — matches News width & height */}
      {liveReleases.length > 0 && (
        <section className="bg-cardBg border border-gray-800 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-accentGold" />
              Latest Game Releases
            </h3>
            <span className="text-[10px] uppercase tracking-wider text-gray-500">
              {releasesSource === 'rawg' ? 'RAWG' : 'Curated'}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {liveReleases.slice(0, 3).map((release, idx) => (
              <div
                key={release.id || idx}
                className="rounded-xl bg-gray-900/60 border border-gray-800 p-3 space-y-1"
              >
                <div className="text-xs font-bold text-white line-clamp-2">
                  {release.title}
                </div>
                {release.date && (
                  <div className="text-[11px] text-gray-500">{release.date}</div>
                )}
                {release.platforms && (
                  <p className="text-xs text-gray-400 line-clamp-1">
                    {release.platforms}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}