import React from 'react';
import { Heart, Tag, Layers, Gamepad2, Star } from 'lucide-react';

export default function Wishlist({ games, onSelectGame }) {
  const wishlistGames = games.filter((g) => g.status === 'wishlist');

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Heart className="w-6 h-6 text-rose-400" />
            Wishlist
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Upcoming and wanted games with UK pricing and HowLongToBeat estimates.
          </p>
        </div>

        <span className="text-xs font-semibold bg-gray-900 border border-gray-800 px-3 py-1.5 rounded-lg text-rose-400 w-fit">
          {wishlistGames.length} {wishlistGames.length === 1 ? 'Game' : 'Games'}
        </span>
      </div>

      {/* Wishlist Grid */}
      {wishlistGames.length === 0 ? (
        <div className="bg-cardBg border border-gray-800 rounded-2xl p-8 text-center text-gray-400">
          No games found on your wishlist matching your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {wishlistGames.map((game) => (
            <button
              key={game.id}
              type="button"
              onClick={() => onSelectGame?.(game)}
              className="bg-cardBg hover:bg-gray-900/90 border border-gray-800 hover:border-gray-700 rounded-2xl p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-gray-900 border border-gray-800">
                  <img
                    src={game.cover}
                    alt={game.title}
                    className="w-full h-full object-cover"
                  />
                  {game.platform && (
                    <span className="absolute bottom-2 left-2 bg-black/75 text-accentCyan text-[10px] font-semibold px-2 py-0.5 rounded flex items-center gap-1">
                      <Gamepad2 className="w-3 h-3" />
                      {game.platform}
                    </span>
                  )}
                  {game.price && (
                    <span className="absolute top-2 right-2 bg-emerald-500 text-gray-950 text-xs font-extrabold px-2.5 py-0.5 rounded shadow flex items-center gap-1">
                      <Tag className="w-3 h-3" />
                      {game.price}
                    </span>
                  )}
                </div>

                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-white leading-snug">{game.title}</h3>
                    {game.avgRating && (
                      <span className="text-xs font-bold text-accentGold flex items-center gap-0.5 shrink-0">
                        <Star className="w-3 h-3 fill-accentGold" />
                        {game.avgRating}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    {game.genre}
                    {game.developer ? ` · ${game.developer}` : ''}
                  </p>
                </div>
              </div>

              {/* Footer Metadata */}
              <div className="pt-3 border-t border-gray-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400">
                <span className="flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-purple-400" />
                  HLTB Main: {game.hltbMain || 'TBA'}
                </span>
                {game.hltbCompletionist && (
                  <span className="text-[11px] text-gray-500">
                    100%: {game.hltbCompletionist}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}