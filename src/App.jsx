import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Gamepad2,
  Compass,
  Award,
  Heart,
  Trophy,
  BookOpen,
  BarChart3,
  Music,
  Sparkles,
  CheckSquare,
  RotateCcw,
  Search,
} from 'lucide-react';

import * as mockDataModule from './data/mockData';
import * as playingCsvModule from './data/loadPlayingCsv';
import { matchPlayingCsvToGames } from './utils/PlayingCsvMatcher';
import { normalizeWishlistTitle } from './utils/steamWishlistParser';

import Dashboard from './components/Dashboard';
import PlayingAndBacklog from './components/PlayingAndBacklog';
import JumpBackIn from './components/JumpBackIn';
import DiscoverAndPick from './components/DiscoverAndPick';
import IgnTop100Binder from './components/IgnTop100Binder';
import Wishlist from './components/Wishlist';
import FinishedBinder from './components/FinishedBinder';
import RecentlyCompleted from './components/RecentlyCompleted';
import HallOfFame from './components/HallOfFame';
import JournalAndReviews from './components/JournalAndReviews';
import StatsAndInsights from './components/StatsAndInsights';
import SoundtracksHub from './components/SoundtracksHub';
import BacklogWrapped from './components/BacklogWrapped';
import GameDetailsModal from './components/GameDetailsModal';

const STORAGE_KEY = 'backlogdex_games_v2';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'playing', label: 'Playing & Backlog', icon: Gamepad2 },
  { id: 'jump-back-in', label: 'Jump Back In', icon: RotateCcw },
  { id: 'discover', label: 'Discover & Pick', icon: Compass },
  { id: 'ign-100', label: 'IGN Top 100', icon: Award },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'finished', label: 'Finished Binder', icon: CheckSquare },
  { id: 'recent', label: 'Recently Completed', icon: Trophy },
  { id: 'hall-of-fame', label: 'Hall of Fame', icon: Sparkles },
  { id: 'journal', label: 'Journal & Reviews', icon: BookOpen },
  { id: 'stats', label: 'Stats & Insights', icon: BarChart3 },
  { id: 'soundtracks', label: 'Soundtracks', icon: Music },
  { id: 'wrapped', label: 'Backlog Wrapped', icon: Sparkles },
];

function getSeedGames() {
  if (Array.isArray(mockDataModule.initialGames)) {
    return mockDataModule.initialGames;
  }
  if (Array.isArray(mockDataModule.MOCK_GAMES)) {
    return mockDataModule.MOCK_GAMES;
  }
  if (Array.isArray(mockDataModule.mockGames)) {
    return mockDataModule.mockGames;
  }
  if (Array.isArray(mockDataModule.games)) {
    return mockDataModule.games;
  }
  if (Array.isArray(mockDataModule.default)) {
    return mockDataModule.default;
  }
  return [];
}

function resolvePlayingCsvRows() {
  const candidates = [
    playingCsvModule.loadPlayingCsv,
    playingCsvModule.getPlayingCsvRows,
    playingCsvModule.parsePlayingCsv,
    playingCsvModule.default,
  ];

  for (const fn of candidates) {
    if (typeof fn === 'function') {
      const rows = fn();
      if (Array.isArray(rows)) return rows;
    }
  }

  const arrayCandidates = [
    playingCsvModule.playingCsvRows,
    playingCsvModule.PLAYING_CSV_ROWS,
    playingCsvModule.default,
  ];

  for (const arr of arrayCandidates) {
    if (Array.isArray(arr)) return arr;
  }

  return [];
}

function mergeInitialGames() {
  const base = [...getSeedGames()];
  try {
    const csvRows = resolvePlayingCsvRows();
    if (Array.isArray(csvRows) && csvRows.length > 0) {
      const matched = matchPlayingCsvToGames(csvRows, base);
      if (Array.isArray(matched)) {
        const byId = new Map(base.map((g) => [String(g.id), g]));
        for (const item of matched) {
          const id = String(item.id ?? item.title);
          byId.set(id, { ...(byId.get(id) || {}), ...item });
        }
        return Array.from(byId.values());
      }
    }
  } catch {
    // Fall back to static library if CSV loader/matcher throws
  }
  return base;
}

function loadPersistedGames() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore malformed localStorage payload
  }
  return mergeInitialGames();
}

export default function App() {
  const [games, setGames] = useState(loadPersistedGames);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGame, setSelectedGame] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
    } catch {
      // Ignore quota errors
    }
  }, [games]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return games;
    return games.filter(
      (g) =>
        String(g.title || '').toLowerCase().includes(q) ||
        String(g.platform || '').toLowerCase().includes(q) ||
        String(g.genre || '').toLowerCase().includes(q)
    );
  }, [games, searchQuery]);

  const updateGameStatus = (gameId, nextStatus) => {
    setGames((prev) =>
      prev.map((game) =>
        game.id === gameId ? { ...game, status: nextStatus } : game
      )
    );
    setSelectedGame((prev) =>
      prev && prev.id === gameId ? { ...prev, status: nextStatus } : prev
    );
  };

  const handleUpdateGame = (updatedGame) => {
    if (!updatedGame?.id) return;
    setGames((prev) =>
      prev.map((g) => (g.id === updatedGame.id ? { ...g, ...updatedGame } : g))
    );
    setSelectedGame(updatedGame);
  };

  const handleImportWishlist = (incomingItems = []) => {
    if (!Array.isArray(incomingItems) || incomingItems.length === 0) return;

    setGames((prev) => {
      const existingIds = new Set(prev.map((g) => String(g.id)));
      const existingTitles = new Set(
        prev.map((g) => normalizeWishlistTitle(g?.title))
      );

      const additions = incomingItems.filter((item) => {
        const id = String(item.id);
        const normTitle = normalizeWishlistTitle(item?.title);
        if (!normTitle || existingIds.has(id) || existingTitles.has(normTitle)) {
          return false;
        }
        existingIds.add(id);
        existingTitles.add(normTitle);
        return true;
      });

      return additions.length > 0 ? [...prev, ...additions] : prev;
    });
  };

  const handleResetLibrary = () => {
    const fresh = mergeInitialGames();
    setGames(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="min-h-screen bg-darkBg text-gray-100 flex">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-cardBg/80 border-r border-gray-800/90 flex flex-col">
        <div className="p-5 border-b border-gray-800/80">
          <div className="flex items-center gap-2.5">
            <Gamepad2 className="w-6 h-6 text-accentCyan" />
            <span className="text-lg font-black tracking-tight text-white">
              BacklogDex
            </span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">
            {games.length} games in library
          </p>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-accentPurple/20 text-accentCyan border border-accentCyan/40'
                    : 'text-gray-400 hover:text-white hover:bg-gray-900/70 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-gray-800/80">
          <button
            type="button"
            onClick={handleResetLibrary}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-semibold text-gray-400 hover:text-white bg-gray-900 border border-gray-800 hover:border-gray-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset From CSV / Seed
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-darkBg/90 backdrop-blur border-b border-gray-800/80 px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your library..."
              className="w-full bg-cardBg border border-gray-800 rounded-xl pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-accentCyan"
            />
          </div>

          <div className="text-xs text-gray-400">
            Showing{' '}
            <span className="text-white font-semibold">{filteredGames.length}</span>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <Dashboard
              games={filteredGames}
              onSelectGame={setSelectedGame}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'playing' && (
            <PlayingAndBacklog
              games={filteredGames}
              onSelectGame={setSelectedGame}
              onUpdateGameStatus={updateGameStatus}
            />
          )}

          {activeTab === 'jump-back-in' && (
            <JumpBackIn
              games={filteredGames}
              onSelectGame={setSelectedGame}
              onUpdateGameStatus={updateGameStatus}
            />
          )}

          {activeTab === 'discover' && (
            <DiscoverAndPick
              games={filteredGames}
              onSelectGame={setSelectedGame}
              onUpdateGameStatus={updateGameStatus}
            />
          )}

          {activeTab === 'ign-100' && (
            <IgnTop100Binder games={games} onSelectGame={setSelectedGame} />
          )}

          {activeTab === 'wishlist' && (
            <Wishlist
              games={filteredGames}
              allGames={games}
              onSelectGame={setSelectedGame}
              onUpdateGameStatus={updateGameStatus}
              onImportWishlist={handleImportWishlist}
            />
          )}

          {activeTab === 'finished' && (
            <FinishedBinder games={filteredGames} onSelectGame={setSelectedGame} />
          )}

          {activeTab === 'recent' && (
            <RecentlyCompleted
              games={filteredGames}
              onSelectGame={setSelectedGame}
            />
          )}

          {activeTab === 'hall-of-fame' && (
            <HallOfFame games={filteredGames} onSelectGame={setSelectedGame} />
          )}

          {activeTab === 'journal' && (
            <JournalAndReviews
              games={filteredGames}
              onSelectGame={setSelectedGame}
            />
          )}

          {activeTab === 'stats' && <StatsAndInsights games={filteredGames} />}

          {activeTab === 'soundtracks' && <SoundtracksHub games={filteredGames} />}

          {activeTab === 'wrapped' && <BacklogWrapped games={filteredGames} />}
        </main>
      </div>

      {selectedGame && (
        <GameDetailsModal
          game={selectedGame}
          onClose={() => setSelectedGame(null)}
          onUpdateGame={handleUpdateGame}
          onUpdateGameStatus={updateGameStatus}
        />
      )}
    </div>
  );
}
