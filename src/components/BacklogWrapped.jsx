import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  Trophy,
  Gamepad2,
  Calendar,
  Award,
  Layers,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

function parseDateSafe(value) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function getTopEntry(games, field, fallback = 'Unknown') {
  const counts = games.reduce((acc, game) => {
    const key = game[field] ? String(game[field]).trim() : fallback;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  return sorted[0] ? { label: sorted[0][0], count: sorted[0][1] } : null;
}

export default function BacklogWrapped({ games, onSelectGame }) {
  const [mode, setMode] = useState('yearly'); // 'yearly' | 'monthly'
  const [cardIndex, setCardIndex] = useState(0);

  // Extract available years and months from completed/dated games
  const { years, months } = useMemo(() => {
    const yearSet = new Set();
    const monthSet = new Set();

    games.forEach((g) => {
      const d = parseDateSafe(g.completedDate || g.dateFinished || g.date);
      if (!d) return;
      const y = String(d.getUTCFullYear());
      const m = `${y}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
      yearSet.add(y);
      monthSet.add(m);
    });

    const sortedYears = Array.from(yearSet).sort((a, b) => b.localeCompare(a));
    const sortedMonths = Array.from(monthSet).sort((a, b) => b.localeCompare(a));

    return {
      years: sortedYears.length ? sortedYears : ['2026', '2025', '2024'],
      months: sortedMonths.length ? sortedMonths : ['2026-12', '2026-11'],
    };
  }, [games]);

  const [selectedYear, setSelectedYear] = useState(years[0]);
  const [selectedMonth, setSelectedMonth] = useState(months[0]);

  const periodGames = useMemo(() => {
    return games.filter((g) => {
      const d = parseDateSafe(g.completedDate || g.dateFinished || g.date);
      if (!d) return false;
      const y = String(d.getUTCFullYear());
      const ym = `${y}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
      return mode === 'yearly' ? y === selectedYear : ym === selectedMonth;
    });
  }, [games, mode, selectedYear, selectedMonth]);

  const summary = useMemo(() => {
    const completed = periodGames.filter((g) => g.status === 'completed');
    const pool = completed.length > 0 ? completed : periodGames;

    const totalHours = pool.reduce(
      (sum, g) => sum + (typeof g.hoursPlayed === 'number' ? g.hoursPlayed : 0),
      0
    );

    const topPlatform = getTopEntry(pool, 'platform', 'Unspecified');
    const topGenre = getTopEntry(pool, 'genre', 'Uncategorized');

    const top10Pick =
      pool.find((g) => Number(g.top10Rank) === 1) ||
      [...pool].sort((a, b) => (Number(a.top10Rank) || 999) - (Number(b.top10Rank) || 999))[0] ||
      null;

    return {
      count: pool.length,
      totalHours,
      topPlatform,
      topGenre,
      top10Pick,
    };
  }, [periodGames]);

  const periodLabel =
    mode === 'yearly'
      ? `${selectedYear} Wrapped`
      : new Date(`${selectedMonth}-01T00:00:00Z`).toLocaleDateString('en-GB', {
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC',
        }) + ' Wrapped';

  const cards = [
    {
      id: 'headline',
      title: periodLabel,
      subtitle: 'Your finishing cadence',
      stat: `${summary.count}`,
      unit: summary.count === 1 ? 'Game Completed' : 'Games Completed',
      detail: `${Math.round(summary.totalHours)} hours logged across this period`,
      icon: Trophy,
      accent: 'from-accentPurple/30 via-cardBg to-accentCyan/20',
    },
    {
      id: 'platform',
      title: 'Signature System',
      subtitle: 'Where you spent the most time',
      stat: summary.topPlatform?.label || 'No Data',
      unit: summary.topPlatform ? `${summary.topPlatform.count} games` : 'Add completion dates',
      detail: 'Based on completed entries in your selected window',
      icon: Gamepad2,
      accent: 'from-cyan-500/20 via-cardBg to-blue-600/20',
    },
    {
      id: 'genre',
      title: 'Go-To Genre',
      subtitle: 'Dominant style this period',
      stat: summary.topGenre?.label || 'No Data',
      unit: summary.topGenre ? `${summary.topGenre.count} games` : 'Add genres',
      detail: 'Calculated from your library metadata',
      icon: Layers,
      accent: 'from-amber-500/20 via-cardBg to-purple-600/20',
    },
    {
      id: 'spotlight',
      title: 'Spotlight Pick',
      subtitle: 'Standout title from the recap',
      stat: summary.top10Pick?.title || 'None Yet',
      unit: summary.top10Pick?.top10Rank
        ? `Personal Top 10 #${summary.top10Pick.top10Rank}`
        : summary.top10Pick?.platform || '',
      detail: summary.top10Pick ? 'Click to open details' : 'Tag a game with a completion date',
      icon: Award,
      game: summary.top10Pick,
      accent: 'from-rose-500/20 via-cardBg to-accentGold/20',
    },
  ];

  const activeCard = cards[cardIndex % cards.length];
  const ActiveIcon = activeCard.icon;

  return (
    <section className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-accentGold" />
            Backlog Wrapped
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Yearly and monthly recap cards powered by your completion dates and Top 10 picks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg bg-gray-900 border border-gray-800 p-1">
            {['yearly', 'monthly'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setCardIndex(0);
                }}
                className={`px-3 py-1 rounded-md text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  mode === m ? 'bg-accentPurple/30 text-accentCyan' : 'text-gray-400 hover:text-white'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {mode === 'yearly' ? (
            <select
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(e.target.value);
                setCardIndex(0);
              }}
              className="bg-gray-900 border border-gray-800 rounded-lg px-3 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-accentCyan"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          ) : (
            <select
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(e.target.value);
                setCardIndex(0);
              }}
              className="bg-gray-900 border border-gray-800 rounded-lg px-3 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-accentCyan"
            >
              {months.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Hero Story Card */}
      <div
        onClick={() => activeCard.game && onSelectGame?.(activeCard.game)}
        className={`bg-gradient-to-br ${activeCard.accent} border border-gray-700/80 rounded-3xl p-8 space-y-6 ${
          activeCard.game ? 'cursor-pointer hover:border-accentGold transition-colors' : ''
        }`}
      >
        <div className="flex items-center justify-between text-xs text-gray-300">
          <span className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-accentCyan">
            <Calendar className="w-4 h-4" />
            {activeCard.title}
          </span>
          <span>
            Card {(cardIndex % cards.length) + 1} / {cards.length}
          </span>
        </div>

        <div className="space-y-2">
          <p className="text-sm text-gray-400">{activeCard.subtitle}</p>
          <div className="text-4xl sm:text-5xl font-black text-white tracking-tight">
            {activeCard.stat}
          </div>
          {activeCard.unit && (
            <div className="text-sm font-bold text-accentGold">{activeCard.unit}</div>
          )}
        </div>

        <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-gray-300">
          <span>{activeCard.detail}</span>
          <ActiveIcon className="w-5 h-5 text-accentCyan" />
        </div>
      </div>

      {/* Card Stepper */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCardIndex((prev) => (prev - 1 + cards.length) % cards.length)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-gray-900 border border-gray-800 text-gray-300 hover:text-white cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>

        <div className="flex gap-2">
          {cards.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              aria-label={`Go to ${c.title}`}
              onClick={() => setCardIndex(idx)}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                idx === cardIndex ? 'w-7 bg-accentCyan' : 'w-2.5 bg-gray-700 hover:bg-gray-600'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => setCardIndex((prev) => (prev + 1) % cards.length)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-gray-900 border border-gray-800 text-gray-300 hover:text-white cursor-pointer"
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Period Games List */}
      <div className="bg-cardBg border border-gray-800 rounded-2xl p-6 space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-gray-300">
          Games in This Recap ({periodGames.length})
        </h3>
        {periodGames.length === 0 ? (
          <p className="text-sm text-gray-400">
            No games with completion dates match this {mode === 'yearly' ? 'year' : 'month'} yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {periodGames.map((game) => (
              <button
                key={game.id}
                type="button"
                onClick={() => onSelectGame?.(game)}
                className="text-left p-3.5 rounded-xl bg-gray-900/70 hover:bg-gray-900 border border-gray-800 flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white truncate">{game.title}</div>
                  <div className="text-xs text-gray-400">
                    {game.platform} · {game.completedDate || game.dateFinished || game.date}
                  </div>
                </div>
                {game.top10Rank && (
                  <span className="text-xs font-bold text-accentGold bg-amber-500/10 px-2 py-0.5 rounded shrink-0">
                    Top 10 #{game.top10Rank}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}