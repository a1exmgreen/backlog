import React from 'react';
import { Trophy, Sparkles } from 'lucide-react';

export default function FinishedBinder({ games, onSelectGame }) {
  const completedGames = games.filter((g) => g.status === 'completed');

  // Pad the binder page so it looks like a 4-column trading card sheet
  const totalSlots = Math.max(8, Math.ceil(completedGames.length / 4) * 4);
  const emptySlots = Array.from({ length: totalSlots - completedGames.length });

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-accentGold" />
            Finished Binder
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Completed games collected as foil cards. Click any card to view details.
          </p>
        </div>
        <span className="text-xs font-semibold bg-gray-900 border border-gray-800 px-3 py-1.5 rounded-lg text-accentGold w-fit">
          {completedGames.length} / {totalSlots} Slots Filled
        </span>
      </div>

      {/* Binder Sheet */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 p-6 bg-gray-950 rounded-2xl border border-gray-800">
        {completedGames.map((game) => (
          <button
            key={game.id}
            type="button"
            onClick={() => onSelectGame?.(game)}
            className="holo-card rounded-xl p-3 text-left flex flex-col justify-between cursor-pointer"
          >
            <div>
              <div className="relative aspect-[3/4] rounded-lg overflow-hidden mb-3 bg-gray-800">
                <img
                  src={game.cover}
                  alt={game.title}
                  className="w-full h-full object-cover"
                />
                {game.foilType && (
                  <span className="absolute top-2 right-2 bg-accentGold text-gray-950 text-[10px] font-bold px-2 py-0.5 rounded shadow uppercase">
                    {game.foilType}
                  </span>
                )}
                <span className="absolute bottom-2 left-2 bg-black/75 text-accentCyan text-[10px] font-medium px-2 py-0.5 rounded">
                  {game.platform}
                </span>
              </div>

              <h3 className="text-sm font-bold text-white truncate">{game.title}</h3>
              <p className="text-xs text-gray-400 truncate mt-0.5">{game.genre}</p>
            </div>

            <div className="mt-3 pt-2 border-t border-gray-800 flex items-center justify-between text-[11px]">
              <span className="text-accentGold font-semibold">
                {game.achievements ? game.achievements.split(' ')[0] : '100%'}
              </span>
              <span className="text-gray-400">{game.hoursPlayed}h</span>
            </div>
          </button>
        ))}

        {/* Empty Binder Pockets */}
        {emptySlots.map((_, idx) => (
          <div
            key={`empty-${idx}`}
            className="border-2 border-dashed border-gray-800 rounded-xl flex flex-col items-center justify-center p-4 text-center text-gray-600 aspect-[3/4]"
          >
            <Sparkles className="w-6 h-6 mb-2 opacity-40" />
            <span className="text-xs font-medium">Empty Pocket</span>
          </div>
        ))}
      </div>
    </section>
  );
}