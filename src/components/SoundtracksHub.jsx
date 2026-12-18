import React, { useEffect, useMemo, useState } from 'react';
import {
  Music,
  Heart,
  ExternalLink,
  Search,
  Disc3,
  Gamepad2,
} from 'lucide-react';
import { SOUNDTRACKS } from '../data/soundtracks';

const FAVORITES_KEY = 'backlogdex_favorite_tracks_v1';

export default function SoundtracksHub({ games = [], onSelectGame }) {
  const [query, setQuery] = useState('');
  const [moodFilter, setMoodFilter] = useState('All');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [favoriteTracks, setFavoriteTracks] = useState(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteTracks));
    } catch {
      // Ignore storage quota errors
    }
  }, [favoriteTracks]);

  const moods = useMemo(() => {
    const unique = new Set(SOUNDTRACKS.map((s) => s.mood).filter(Boolean));
    return ['All', ...Array.from(unique)];
  }, []);

  const toggleFavoriteTrack = (trackKey) => {
    setFavoriteTracks((prev) =>
      prev.includes(trackKey) ? prev.filter((k) => k !== trackKey) : [...prev, trackKey]
    );
  };

  const findMatchedGame = (gameTitle) => {
    const target = gameTitle.toLowerCase();
    return games.find((g) => g.title?.toLowerCase() === target) || null;
  };

  const filteredSoundtracks = useMemo(() => {
    const q = query.trim().toLowerCase();

    return SOUNDTRACKS.filter((ost) => {
      const moodMatch = moodFilter === 'All' || ost.mood === moodFilter;
      const textMatch =
        !q ||
        ost.gameTitle.toLowerCase().includes(q) ||
        ost.composer.toLowerCase().includes(q) ||
        ost.highlights.some((track) => track.toLowerCase().includes(q));

      const hasFav = ost.highlights.some((track) =>
        favoriteTracks.includes(`${ost.id}::${track}`)
      );
      const favMatch = !showFavoritesOnly || hasFav;

      return moodMatch && textMatch && favMatch;
    });
  }, [query, moodFilter, showFavoritesOnly, favoriteTracks]);

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Music className="w-6 h-6 text-accentCyan" />
            Soundtracks Hub
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Browse iconic OSTs, save favourite tracks, and jump straight to YouTube or Spotify.
          </p>
        </div>

        <span className="text-xs font-semibold bg-gray-900 border border-gray-800 px-3 py-1.5 rounded-lg text-accentGold w-fit flex items-center gap-1.5">
          <Heart className="w-3.5 h-3.5 fill-accentGold" />
          {favoriteTracks.length} Saved {favoriteTracks.length === 1 ? 'Track' : 'Tracks'}
        </span>
      </div>

      {/* Filters */}
      <div className="bg-cardBg border border-gray-800 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by game, composer, or track..."
            className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-9 pr-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-accentCyan"
          />
        </div>

        <select
          value={moodFilter}
          onChange={(e) => setMoodFilter(e.target.value)}
          className="bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-accentCyan"
        >
          {moods.map((mood) => (
            <option key={mood} value={mood}>
              {mood}
            </option>
          ))}
        </select>

        <label className="flex items-center gap-2 text-xs font-semibold text-gray-300 px-3 py-2 rounded-lg bg-gray-900 border border-gray-800 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showFavoritesOnly}
            onChange={(e) => setShowFavoritesOnly(e.target.checked)}
            className="accent-accentCyan cursor-pointer"
          />
          Favourites Only
        </label>
      </div>

      {/* Soundtrack Cards */}
      {filteredSoundtracks.length === 0 ? (
        <div className="bg-cardBg border border-dashed border-gray-700 rounded-2xl p-8 text-center">
          <Disc3 className="w-8 h-8 text-gray-500 mx-auto mb-2" />
          <p className="text-sm text-gray-400">
            No soundtracks match your current filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredSoundtracks.map((ost) => {
            const matchedGame = findMatchedGame(ost.gameTitle);
            const ytSearch = `https://www.youtube.com/results?search_query=${encodeURIComponent(
              `${ost.gameTitle} soundtrack`
            )}`;
            const spotifySearch = `https://open.spotify.com/search/${encodeURIComponent(
              `${ost.gameTitle} soundtrack`
            )}`;

            return (
              <div
                key={ost.id}
                className="bg-cardBg border border-gray-800 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-gray-700 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-extrabold text-white leading-snug">
                        {ost.gameTitle}
                      </h3>
                      <p className="text-xs text-gray-400 mt-0.5">{ost.composer}</p>
                    </div>
                    <span className="text-[11px] font-semibold bg-gray-900 border border-gray-800 text-accentCyan px-2.5 py-1 rounded-full shrink-0">
                      {ost.year}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] text-purple-300 bg-accentPurple/15 border border-accentPurple/30 px-2.5 py-0.5 rounded-full">
                      {ost.mood}
                    </span>
                    {matchedGame && (
                      <button
                        type="button"
                        onClick={() => onSelectGame?.(matchedGame)}
                        className="text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full flex items-center gap-1 hover:bg-emerald-500/20 cursor-pointer"
                      >
                        <Gamepad2 className="w-3 h-3" />
                        In Library
                      </button>
                    )}
                  </div>

                  {/* Highlight Tracks */}
                  <div className="space-y-1.5 pt-1">
                    {ost.highlights.map((track) => {
                      const trackKey = `${ost.id}::${track}`;
                      const isFav = favoriteTracks.includes(trackKey);

                      return (
                        <div
                          key={trackKey}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-gray-900/70 border border-gray-800/80"
                        >
                          <span className="text-xs text-gray-200 truncate">{track}</span>
                          <button
                            type="button"
                            onClick={() => toggleFavoriteTrack(trackKey)}
                            aria-label={isFav ? 'Remove favourite' : 'Save favourite'}
                            className="p-1 rounded hover:bg-gray-800 transition-colors cursor-pointer shrink-0"
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${
                                isFav ? 'text-accentGold fill-accentGold' : 'text-gray-500'
                              }`}
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Listen Links */}
                <div className="pt-3 border-t border-gray-800 flex items-center gap-2">
                  <a
                    href={ytSearch}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-gray-900 hover:bg-gray-800 text-gray-200 border border-gray-800 transition-colors"
                  >
                    YouTube
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={spotifySearch}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-gray-900 hover:bg-gray-800 text-gray-200 border border-gray-800 transition-colors"
                  >
                    Spotify
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}