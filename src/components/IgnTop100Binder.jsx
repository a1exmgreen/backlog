import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Search, Trophy } from 'lucide-react';
import * as ignModule from '../data/ignTop100';
import { matchIgnGames } from '../utils/matchIgnGames';

function SmallCoverArt({ src, title, rank, muted = false }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const broken = !src || failedSrc === src;

  if (broken) {
    return (
      <div className="w-11 sm:w-12 aspect-[3/4] shrink-0 rounded-md bg-gray-900 border border-gray-800 flex flex-col items-center justify-center text-[10px] font-bold text-gray-500">
        <span>#{rank}</span>
      </div>
    );
  }

  return (
    <div className="w-11 sm:w-12 aspect-[3/4] shrink-0 rounded-md overflow-hidden bg-gray-950 border border-white/10">
      <img
        src={src}
        alt={title}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(src)}
        className={`w-full h-full object-cover transition-all ${
          muted ? 'grayscale contrast-90 opacity-75 group-hover:grayscale-0 group-hover:opacity-100' : ''
        }`}
      />
    </div>
  );
}

function getRawIgnList() {
  if (Array.isArray(ignModule.ignTop100)) return ignModule.ignTop100;
  if (Array.isArray(ignModule.IGN_TOP_100)) return ignModule.IGN_TOP_100;
  if (Array.isArray(ignModule.default)) return ignModule.default;
  return [];
}

export default function IgnTop100Binder({ games = [], onSelectGame }) {
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState('all');
  const [decadeFilter, setDecadeFilter] = useState('all');

  const entries = useMemo(() => {
    const rawList = getRawIgnList();
    try {
      const matched = matchIgnGames(rawList, games);
      if (Array.isArray(matched)) return matched;
    } catch {
      // fall back to raw list if signature differs
    }
    return rawList;
  }, [games]);

  const decades = useMemo(() => {
    const set = new Set(
      entries
        .map((item) => {
          const year = Number(item?.year || item?.releaseYear);
          if (!year) return null;
          return `${Math.floor(year / 10) * 10}s`;
        })
        .filter(Boolean)
    );
    return ['all', ...Array.from(set).sort()];
  }, [entries]);

  const summary = useMemo(() => {
    let owned = 0;
    let completed = 0;
    for (const item of entries) {
      const matched = item?.matchedGame || item?.game;
      if (matched) owned += 1;
      if (matched?.status === 'completed' || item?.completed) completed += 1;
    }
    return { total: entries.length, owned, completed };
  }, [entries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((item) => {
      const matched = item?.matchedGame || item?.game;
      const isOwned = Boolean(matched);
      const isCompleted =
        matched?.status === 'completed' || Boolean(item?.completed);

      if (filterMode === 'owned' && !isOwned) return false;
      if (filterMode === 'completed' && !isCompleted) return false;
      if (filterMode === 'missing' && isOwned) return false;

      if (decadeFilter !== 'all') {
        const year = Number(
          item?.year || item?.releaseYear || matched?.releaseYear
        );
        const decade = year ? `${Math.floor(year / 10) * 10}s` : '';
        if (decade !== decadeFilter) return false;
      }

      if (!q) return true;
      return (
        String(item?.title || '').toLowerCase().includes(q) ||
        String(item?.platform || matched?.platform || '')
          .toLowerCase()
          .includes(q) ||
        String(item?.genre || matched?.genre || '')
          .toLowerCase()
          .includes(q)
      );
    });
  }, [entries, query, filterMode, decadeFilter]);

  const pct =
    summary.total > 0 ? Math.round((summary.completed / summary.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2.5">
            <Award className="w-6 h-6 text-accentGold" />
            IGN Top 100 Games
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            {summary.completed} completed · {summary.owned} in library ({pct}% finished)
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1.5 rounded-lg bg-cardBg border border-gray-800 text-gray-300 font-semibold">
            {filtered.length} Shown
          </span>
        </div>
      </div>

      <div className="bg-cardBg border border-gray-800 rounded-2xl p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search IGN Top 100..."
            className="w-full bg-gray-900 border border-gray-700 rounded-xl pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-accentCyan"
          />
        </div>

        <select
          value={decadeFilter}
          onChange={(e) => setDecadeFilter(e.target.value)}
          className="bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-xs text-gray-200"
        >
          {decades.map((d) => (
            <option key={d} value={d}>
              {d === 'all' ? 'All Decades' : d}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'completed', label: 'Completed' },
            { id: 'owned', label: 'In Library' },
            { id: 'missing', label: 'Missing' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                filterMode === tab.id
                  ? 'bg-accentPurple/20 text-accentCyan border-accentCyan/50'
                  : 'bg-gray-900 text-gray-400 border-gray-800 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map((item, idx) => {
          const rank = item?.rank ?? idx + 1;
          const matched = item?.matchedGame || item?.game;
          const isCompleted =
            matched?.status === 'completed' || Boolean(item?.completed);
          const isOwned = Boolean(matched);
          const isOwnedOnly = isOwned && !isCompleted;
          const coverSrc =
            matched?.cover || item?.cover || item?.coverUrl || item?.image || '';
          const targetGame = matched || item;

          return (
            <button
              key={item?.id ?? `${rank}-${item?.title ?? idx}`}
              type="button"
              onClick={() => onSelectGame?.(targetGame)}
              className={`group rounded-xl border p-3 text-left flex items-center gap-3 transition-all cursor-pointer ${
                isCompleted
                  ? 'bg-emerald-950/25 border-emerald-500/45 hover:border-emerald-400/70'
                  : isOwnedOnly
                    ? 'bg-zinc-900/65 border-zinc-700/70 opacity-75 hover:opacity-100 hover:border-zinc-500'
                    : 'bg-cardBg/50 border-gray-800/80 opacity-65 hover:opacity-95 hover:border-gray-700'
              }`}
            >
              <SmallCoverArt
                src={coverSrc}
                title={item?.title}
                rank={rank}
                muted={isOwnedOnly}
              />

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[11px] font-extrabold ${
                      isOwnedOnly ? 'text-zinc-400' : 'text-accentGold'
                    }`}
                  >
                    #{rank}
                  </span>
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                      <CheckCircle2 className="w-3 h-3" />
                      Done
                    </span>
                  ) : isOwnedOnly ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-zinc-400">
                      <Trophy className="w-3 h-3" />
                      Owned
                    </span>
                  ) : null}
                </div>

                <div
                  className={`text-sm font-bold truncate transition-colors ${
                    isOwnedOnly
                      ? 'text-zinc-300 group-hover:text-white'
                      : 'text-white group-hover:text-accentCyan'
                  }`}
                >
                  {item?.title}
                </div>

                <div className="text-[11px] text-gray-400 truncate mt-0.5">
                  {[
                    item?.platform || matched?.platform,
                    item?.year || item?.releaseYear || matched?.releaseYear,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}