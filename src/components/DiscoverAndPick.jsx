import React, { useMemo, useState } from 'react';
import {
  Compass,
  Shuffle,
  Gamepad2,
  Layers,
  Clock,
  Star,
  Sparkles,
  RotateCcw,
} from 'lucide-react';

export default function DiscoverAndPick({ games, onSelectGame }) {
  const [selectedPlatform, setSelectedPlatform] = useState('All');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [includeOnHold, setIncludeOnHold] = useState(true);
  const [pickedGame, setPickedGame] = useState(null);

  // Pool of eligible games to pick from
  const eligibleGames = useMemo(() => {
    return games.filter((game) => {
      if (game.status === 'backlog') return true;
      if (includeOnHold && game.status === 'on hold') return true;
      return false;
    });
  }, [games, includeOnHold]);

  // Unique platform & genre options for filter dropdowns
  const platforms = useMemo(() => {
    const unique = new Set(eligibleGames.map((g) => g.platform).filter(Boolean));
    return ['All', ...Array.from(unique).sort()];
  }, [eligibleGames]);

  const genres = useMemo(() => {
    const unique = new Set(eligibleGames.map((g) => g.genre).filter(Boolean));
    return ['All', ...Array.from(unique).sort()];
  }, [eligibleGames]);

  // Filtered candidate list
  const candidates = useMemo(() => {
    return eligibleGames.filter((game) => {
      const platformMatch = selectedPlatform === 'All' || game.platform === selectedPlatform;
      const genreMatch = selectedGenre === 'All' || game.genre === selectedGenre;
      return platformMatch && genreMatch;
    });
  }, [eligibleGames, selectedPlatform, selectedGenre]);

  const handlePickRandom = () => {
    if (candidates.length === 0) {
      setPickedGame(null);
      return;
    }

    // Avoid picking the exact same game twice in a row when multiple exist
    if (candidates.length === 1) {
      setPickedGame(candidates[0]);
      return;
    }

    let next;
    do {
      next = candidates[Math.floor(Math.random() * candidates.length)];
    } while (pickedGame && next.id === pickedGame.id);

    setPickedGame(next);
  };

  const handleResetFilters = () => {
    setSelectedPlatform('All');
    setSelectedGenre('All');
    setIncludeOnHold(true);
    setPickedGame(null);
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Compass className="w-6 h-6 text-accentCyan" />
            Discover & Pick
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Can&apos;t decide what to play next? Filter your backlog and roll a random pick.
          </p>
        </div>

        <span className="text-xs font-semibold bg-gray-900 border border-gray-800 px-3 py-1.5 rounded-lg text-accentCyan w-fit">
          {candidates.length} {candidates.length === 1 ? 'Candidate' : 'Candidates'}
        </span>
      </div>

      {/* Controls Bar */}
      <div className="bg-cardBg border border-gray-800 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
          {/* Platform Filter */}
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Platform
            </span>
            <select
              value={selectedPlatform}
              onChange={(e) => {
                setSelectedPlatform(e.target.value);
                setPickedGame(null);
              }}
              className="w-full bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-accentCyan"
            >
              {platforms.map((platform) => (
                <option key={platform} value={platform}>
                  {platform}
                </option>
              ))}
            </select>
          </label>

          {/* Genre Filter */}
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Genre
            </span>
            <select
              value={selectedGenre}
              onChange={(e) => {
                setSelectedGenre(e.target.value);
                setPickedGame(null);
              }}
              className="w-full bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-accentCyan"
            >
              {genres.map((genre) => (
                <option key={genre} value={genre}>
                  {genre}
                </option>
              ))}
            </select>
          </label>

          {/* Include On Hold Toggle */}
          <div className="flex items-end pb-1">
            <label className="flex items-center gap-2.5 text-sm text-gray-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeOnHold}
                onChange={(e) => {
                  setIncludeOnHold(e.target.checked);
                  setPickedGame(null);
                }}
                className="w-4 h-4 accent-accentCyan rounded cursor-pointer"
              />
              Include On Hold games
            </label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleResetFilters}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-gray-900 hover:bg-gray-800 text-gray-300 border border-gray-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={handlePickRandom}
            disabled={candidates.length === 0}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold bg-gradient-to-r from-accentPurple to-accentCyan text-white hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity cursor-pointer shadow-lg shadow-accentPurple/20"
          >
            <Shuffle className="w-4 h-4" />
            {pickedGame ? 'Roll Again' : 'Pick a Game'}
          </button>
        </div>
      </div>

      {/* Random Pick Spotlight */}
      {pickedGame ? (
        <div className="bg-gradient-to-br from-accentPurple/15 via-cardBg to-accentCyan/10 border border-accentCyan/40 rounded-2xl p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accentCyan mb-4">
            <Sparkles className="w-4 h-4" />
            Your Next Game Pick
          </div>

          <div className="flex flex-col md:flex-row gap-6 items-start">
            {pickedGame.cover && (
              <div className="w-full md:w-56 aspect-[16/10] rounded-xl overflow-hidden bg-gray-900 border border-gray-800 shrink-0">
                <img
                  src={pickedGame.cover}
                  alt={pickedGame.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-gray-900 border border-gray-800 text-accentCyan flex items-center gap-1">
                  <Gamepad2 className="w-3 h-3" />
                  {pickedGame.platform}
                </span>
                {pickedGame.genre && (
                  <span className="text-xs text-gray-300 bg-gray-900 px-2.5 py-0.5 rounded-full border border-gray-800">
                    {pickedGame.genre}
                  </span>
                )}
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                    pickedGame.status === 'on hold'
                      ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                      : 'bg-accentPurple/20 text-accentCyan border-accentCyan/30'
                  }`}
                >
                  {pickedGame.status === 'on hold' ? 'On Hold' : 'Backlog'}
                </span>
              </div>

              <h3 className="text-2xl font-extrabold text-white">{pickedGame.title}</h3>

              <div className="flex flex-wrap items-center gap-4 text-xs text-gray-300">
                {pickedGame.hltbMain && (
                  <span className="flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-purple-400" />
                    HLTB Main: {pickedGame.hltbMain}
                  </span>
                )}
                {pickedGame.hoursPlayed !== undefined && (
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-accentCyan" />
                    {pickedGame.hoursPlayed}h played
                  </span>
                )}
                {pickedGame.avgRating && (
                  <span className="flex items-center gap-1 text-accentGold font-semibold">
                    <Star className="w-3.5 h-3.5 fill-accentGold" />
                    {pickedGame.avgRating}
                  </span>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onSelectGame?.(pickedGame)}
                  className="text-xs font-bold bg-gray-900 hover:bg-gray-800 text-white border border-gray-700 px-4 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  Open Game Details
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-cardBg border border-dashed border-gray-700 rounded-2xl p-8 text-center">
          <Shuffle className="w-8 h-8 text-gray-500 mx-auto mb-2" />
          <p className="text-sm text-gray-300 font-medium">
            {candidates.length === 0
              ? 'No games match those filters. Try widening your platform or genre.'
              : 'Hit "Pick a Game" above to randomly select something from your pool.'}
          </p>
        </div>
      )}

      {/* Candidate Pool Grid */}
      {candidates.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider">
            Pool Preview ({candidates.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {candidates.map((game) => (
              <button
                key={game.id}
                type="button"
                onClick={() => onSelectGame?.(game)}
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                  pickedGame?.id === game.id
                    ? 'bg-accentPurple/15 border-accentCyan'
                    : 'bg-cardBg hover:bg-gray-900/90 border-gray-800 hover:border-gray-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-bold text-white leading-snug">{game.title}</span>
                  {game.priority && (
                    <span className="text-[10px] font-semibold text-accentGold bg-amber-500/10 px-1.5 py-0.5 rounded shrink-0">
                      {game.priority}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  {game.platform}
                  {game.genre ? ` · ${game.genre}` : ''}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}