import React, { useEffect } from 'react';
import { X, Trophy, Clock, Star, Calendar, Gamepad2, StickyNote } from 'lucide-react';

export default function GameDetailsModal({ game, onClose }) {
  useEffect(() => {
    if (!game) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [game, onClose]);

  if (!game) return null;

  return (
    <div
      onClick={() => onClose?.()}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-game-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-cardBg border border-gray-800 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl"
      >
        {/* Top Header */}
        <div className="flex items-start justify-between gap-4 p-6 border-b border-gray-800">
          <div className="flex gap-4">
            <img
              src={game.cover}
              alt={game.title}
              className="w-20 h-28 object-cover rounded-lg border border-gray-700 shrink-0"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-accentPurple/20 text-accentCyan">
                  {game.platform}
                </span>
                {game.genre && (
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded bg-gray-800 text-gray-300">
                    {game.genre}
                  </span>
                )}
                {game.foilType && (
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-accentGold text-gray-950 uppercase">
                    {game.foilType}
                  </span>
                )}
              </div>

              <h2 id="modal-game-title" className="text-xl font-extrabold text-white">
                {game.title}
              </h2>
              {game.developer && (
                <p className="text-sm text-gray-400 mt-0.5">
                  Developer: <span className="text-gray-200">{game.developer}</span>
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onClose?.()}
            aria-label="Close modal"
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stats & Details */}
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-gray-900/80 border border-gray-800 rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <Clock className="w-3.5 h-3.5 text-accentCyan" />
                <span>Hours Played</span>
              </div>
              <p className="text-lg font-bold text-white mt-1">
                {game.hoursPlayed !== undefined ? `${game.hoursPlayed}h` : '—'}
              </p>
            </div>

            <div className="bg-gray-900/80 border border-gray-800 rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <Trophy className="w-3.5 h-3.5 text-accentGold" />
                <span>Achievements</span>
              </div>
              <p className="text-sm font-bold text-accentGold mt-1.5">
                {game.achievements || 'Not tracked'}
              </p>
            </div>

            <div className="bg-gray-900/80 border border-gray-800 rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <Calendar className="w-3.5 h-3.5 text-purple-400" />
                <span>Completed</span>
              </div>
              <p className="text-sm font-bold text-white mt-1.5">
                {game.completionDate || 'In progress'}
              </p>
            </div>

            <div className="bg-gray-900/80 border border-gray-800 rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <Star className="w-3.5 h-3.5 text-accentGold" />
                <span>My Rating</span>
              </div>
              <p className="text-lg font-bold text-white mt-1">
                {game.myRating && game.myRating !== 'null' && game.myRating !== 'n/a'
                  ? `${game.myRating} / 5`
                  : '—'}
              </p>
            </div>

            <div className="bg-gray-900/80 border border-gray-800 rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <Gamepad2 className="w-3.5 h-3.5 text-accentCyan" />
                <span>Avg / HLTB Main</span>
              </div>
              <p className="text-sm font-bold text-gray-200 mt-1.5">
                {game.avgRating ? `${game.avgRating}/10` : '—'}
                {game.hltbMain ? ` · ${game.hltbMain}` : ''}
              </p>
            </div>

            <div className="bg-gray-900/80 border border-gray-800 rounded-xl p-3">
              <div className="text-xs text-gray-400">HLTB 100%</div>
              <p className="text-sm font-bold text-gray-200 mt-1.5">
                {game.hltbCompletionist || '—'}
              </p>
            </div>
          </div>

          {/* Personal Notes */}
          {game.notes && (
            <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-accentCyan uppercase tracking-wider mb-1.5">
                <StickyNote className="w-4 h-4" />
                <span>Personal Notes</span>
              </div>
              <p className="text-sm text-gray-300 leading-relaxed">{game.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}