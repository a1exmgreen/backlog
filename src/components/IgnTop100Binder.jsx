import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { IGN_TOP_100 } from '../data/ignTop100';
import { matchIgnBinderEntries } from '../utils/matchIgnGames';

export default function IgnTop100Binder({ games, onSelectGame }) {
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'played' | 'missing'

  const entries = useMemo(() => matchIgnBinderEntries(IGN_TOP_100, games), [games]);

  const playedCount = entries.filter((e) => e.isPlayed).length;
  const totalSlots = entries.length;
  const progressPct = totalSlots > 0 ? Math.round((playedCount / totalSlots) * 100) : 0;

  const visibleEntries = useMemo(() => {
    if (filterMode === 'played') return entries.filter((e) => e.isPlayed);
    if (filterMode === 'missing') return entries.filter((e) => !e.isPlayed);
    return entries;
  }, [entries, filterMode]);

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Award className="w-6 h-6 text-accentGold" />
            IGN Top 100 Binder
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Games you&apos;ve played appear in full colour; unplayed titles stay as missing binder pockets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: `All (${totalSlots})` },
            { id: 'played', label: `Played (${playedCount})` },
            { id: 'missing', label: `Missing (${totalSlots - playedCount})` },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilterMode(btn.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                filterMode === btn.id
                  ? 'bg-accentPurple/20 text-accentCyan border-accentCyan'
                  : 'bg-gray-900 text-gray-400 border-gray-800 hover:text-white'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Binder Completion Bar */}
      <div className="bg-cardBg border border-gray-800 rounded-2xl p-5 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-gray-300 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-accentGold" />
            Binder Completion
          </span>
          <span className="font-bold text-accentCyan">
            {playedCount} / {totalSlots} Matched ({progressPct}%)
          </span>
        </div>
        <div className="w-full h-2.5 bg-gray-950 rounded-full overflow-hidden border border-gray-800">
          <div
            className="h-full bg-gradient-to-r from-accentGold via-accentCyan to-accentPurple transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Binder Pockets Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {visibleEntries.map((entry) => {
          const { rank, title, year, genre, isPlayed, isCompleted, matchedGame } = entry;

          if (isPlayed) {
            return (
              <button
                key={rank}
                type="button"
                onClick={() => matchedGame && onSelectGame?.(matchedGame)}
                className="holo-card group relative text-left rounded-2xl p-4 bg-gradient-to-br from-accentPurple/25 via-cardBg to-accentCyan/15 border border-accentCyan/40 hover:border-accentGold transition-all cursor-pointer flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-accentGold/20 text-accentGold border border-accentGold/40">
                      #{rank}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isCompleted ? 'Completed' : 'Played'}
                    </span>
                  </div>

                  {matchedGame?.cover && (
                    <div className="aspect-[16/9] rounded-xl overflow-hidden bg-gray-950 border border-gray-800">
                      <img
                        src={matchedGame.cover}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                  )}

                  <h3 className="text-sm font-bold text-white leading-snug">{title}</h3>
                </div>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-gray-300">
                  <span>{matchedGame?.platform || genre}</span>
                  <span>{year}</span>
                </div>
              </button>
            );
          }

          // Missing / unplayed binder slot
          return (
            <div
              key={rank}
              className="rounded-2xl p-4 bg-gray-950/60 border border-dashed border-gray-800 flex flex-col justify-between gap-3 opacity-65 grayscale"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-gray-900 text-gray-500 border border-gray-800">
                    #{rank}
                  </span>
                  <span className="text-[11px] text-gray-500 flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    Missing Slot
                  </span>
                </div>

                <div className="aspect-[16/9] rounded-xl bg-gray-900/50 border border-gray-800/70 flex items-center justify-center text-xs text-gray-600">
                  Not in Played Library
                </div>

                <h3 className="text-sm font-semibold text-gray-400 leading-snug">{title}</h3>
              </div>

              <div className="pt-2 border-t border-gray-800/60 flex items-center justify-between text-[11px] text-gray-600">
                <span>{genre}</span>
                <span>{year}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}