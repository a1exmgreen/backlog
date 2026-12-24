import React, { useEffect, useState } from 'react';
import {
  Trophy,
  BookOpen,
  Play,
  Search,
  Compass,
  BarChart2,
  Award,
  Sliders,
  Heart,
  Sparkles,
  Music,
  NotebookPen,
  RotateCcw,
  X,
} from 'lucide-react';
import { mockNews } from './data/mockData';
import { importedGames } from './data/importedGames';
import { backlogGames } from './data/loadBacklogCsv';
import { playingGames } from './data/loadPlayingCsv';
import BacklogWrapped from './components/BacklogWrapped';
import Dashboard from './components/Dashboard';
import DiscoverAndPick from './components/DiscoverAndPick';
import FinishedBinder from './components/FinishedBinder';
import GameDetailsModal from './components/GameDetailsModal';
import IgnTop100Binder from './components/IgnTop100Binder';
import JournalAndReviews from './components/JournalAndReviews';
import PlayingAndBacklog from './components/PlayingAndBacklog';
import SoundtracksHub from './components/SoundtracksHub';
import StatsAndInsights from './components/StatsAndInsights';
import Wishlist from './components/Wishlist';

const STORAGE_KEY = 'backlogdex_games_v2';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: BookOpen },
  { id: 'playing', label: 'Currently Playing', icon: Play, filterStatus: 'active' },
  { id: 'backlog', label: 'Backlog List', icon: Sliders, filterStatus: 'backlog' },
  { id: 'binder', label: 'Finished Binder', icon: Trophy, filterStatus: 'completed' },
  { id: 'discover', label: 'Discover & Pick', icon: Compass },
  { id: 'stats', label: 'Stats & Insights', icon: BarChart2 },
  { id: 'wishlist', label: 'Wishlist', icon: Heart, filterStatus: 'wishlist' },
  { id: 'journal', label: 'Journal & Reviews', icon: NotebookPen },
  { id: 'wrapped', label: 'Backlog Wrapped', icon: Sparkles },
  { id: 'ign100', label: 'IGN Top 100', icon: Award },
  { id: 'soundtracks', label: 'Soundtracks', icon: Music },
];

const INTEGRATIONS = [
  { name: 'Steam', count: '84 Games' },
  { name: 'Xbox', count: '42 Games' },
  { name: 'TrueAchievements', count: '42,500 TA' },
  { name: 'HowLongToBeat', count: 'Connected' },
];

function buildInitialGames() {
  const seenKeys = new Set();
  const merged = [];

  for (const game of [...playingGames, ...importedGames, ...backlogGames]) {
    const key = `${String(game.title || '').trim().toLowerCase()}::${String(
      game.platform || ''
    )
      .trim()
      .toLowerCase()}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    merged.push(game);
  }

  return merged;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [games, setGames] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore storage read errors
    }
    return buildInitialGames();
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGame, setSelectedGame] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
    } catch {
      // ignore storage quota errors
    }
  }, [games]);

  const updateGameStatus = (gameId, nextStatus) => {
    setGames((prev) =>
      prev.map((game) =>
        game.id === gameId
          ? {
              ...game,
              status: nextStatus,
              completedDate:
                nextStatus === 'completed'
                  ? game.completedDate || new Date().toISOString().slice(0, 10)
                  : game.completedDate,
            }
          : game
      )
    );
  };

  const bulkSetPlaying = (ids) => {
    const idSet = new Set(ids);
    if (idSet.size === 0) return;
    setGames((prev) =>
      prev.map((game) =>
        idSet.has(game.id) ? { ...game, status: 'playing' } : game
      )
    );
  };

  const resetFromSources = () => {
    const fresh = buildInitialGames();
    setGames(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore storage errors
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredGames = normalizedQuery
    ? games.filter((game) => {
        const titleMatch = game.title?.toLowerCase().includes(normalizedQuery);
        const platformMatch = game.platform?.toLowerCase().includes(normalizedQuery);
        const genreMatch = game.genre?.toLowerCase().includes(normalizedQuery);

        return titleMatch || platformMatch || genreMatch;
      })
    : games;

  const activePlayingCount = games.filter(
    (g) =>
      g.status === 'playing' ||
      g.status === 'on-hold' ||
      g.status === 'up-next'
  ).length;
  const completedCount = games.filter((g) => g.status === 'completed').length;
  const backlogCount = games.filter((g) => g.status === 'backlog').length;
  const wishlistCount = games.filter((g) => g.status === 'wishlist').length;

  const getCountForTab = (filterStatus) => {
    if (filterStatus === 'active') return activePlayingCount;
    if (filterStatus === 'completed') return completedCount;
    if (filterStatus === 'backlog') return backlogCount;
    if (filterStatus === 'wishlist') return wishlistCount;
    return undefined;
  };

  return (
    <div className="flex min-h-screen bg-darkBg text-gray-100">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-cardBg border-r border-gray-800 p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-gradient-to-tr from-accentPurple to-accentCyan rounded-lg text-white font-bold text-xl">
              🎮
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-accentCyan to-accentPurple bg-clip-text text-transparent">
                Backlog
              </h1>
              <span className="text-xs text-gray-400">Game Backlog & Binder</span>
            </div>
          </div>

          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const count = getCountForTab(item.filterStatus);
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-accentPurple/20 text-accentCyan border-l-4 border-accentCyan'
                      : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {count !== undefined && (
                    <span className="text-xs bg-gray-800 px-2 py-0.5 rounded-full text-gray-300">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Integrations */}
        <div className="border-t border-gray-800 pt-5 mt-8 space-y-3">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Integrations
          </h3>
          <div className="space-y-2">
            {INTEGRATIONS.map((int) => (
              <div
                key={int.name}
                className="flex items-center justify-between p-2 rounded bg-gray-900/50 text-xs"
              >
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="font-medium text-gray-300">{int.name}</span>
                </div>
                <span className="text-[11px] text-gray-500">{int.count}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={resetFromSources}
            className="w-full mt-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-gray-900 border border-gray-800 text-gray-400 hover:text-white hover:border-gray-600 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Sync from CSVs
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-4 border-b border-gray-800">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search your backlog, binder, or wishlist..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-900 text-sm pl-10 pr-9 py-2 rounded-lg border border-gray-800 focus:outline-none focus:border-accentCyan"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-2.5 text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-gray-900 px-3 py-1.5 rounded-lg border border-gray-800 text-sm">
              <Award className="w-4 h-4 text-accentGold" />
              <span className="text-gray-300">
                Rank: <strong className="text-accentGold">Master Collector</strong>
              </span>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-400">Completed Games</div>
              <div className="text-sm font-bold text-accentCyan">
                {completedCount} / {games.length} Games
              </div>
            </div>
          </div>
        </header>

        {/* Active View */}
        {activeTab === 'dashboard' ? (
          <Dashboard
            games={filteredGames}
            news={mockNews}
            onSelectGame={setSelectedGame}
            onNavigate={setActiveTab}
          />
        ) : activeTab === 'binder' ? (
          <FinishedBinder games={filteredGames} onSelectGame={setSelectedGame} />
        ) : activeTab === 'ign100' ? (
          <IgnTop100Binder games={games} onSelectGame={setSelectedGame} />
        ) : activeTab === 'wrapped' ? (
          <BacklogWrapped games={games} onSelectGame={setSelectedGame} />
        ) : activeTab === 'soundtracks' ? (
          <SoundtracksHub games={games} onSelectGame={setSelectedGame} />
        ) : activeTab === 'journal' ? (
          <JournalAndReviews games={filteredGames} onSelectGame={setSelectedGame} />
        ) : activeTab === 'playing' || activeTab === 'backlog' ? (
          <PlayingAndBacklog
            mode={activeTab}
            games={filteredGames}
            onSelectGame={setSelectedGame}
            onUpdateGameStatus={updateGameStatus}
            onBulkSetPlaying={bulkSetPlaying}
          />
        ) : activeTab === 'discover' ? (
          <DiscoverAndPick
            games={filteredGames}
            onSelectGame={setSelectedGame}
            onUpdateGameStatus={updateGameStatus}
          />
        ) : activeTab === 'wishlist' ? (
          <Wishlist games={filteredGames} onSelectGame={setSelectedGame} />
        ) : activeTab === 'stats' ? (
          <StatsAndInsights games={filteredGames} onSelectGame={setSelectedGame} />
        ) : (
          <section className="bg-cardBg rounded-xl p-6 border border-gray-800">
            <p className="text-xs uppercase tracking-wider text-accentCyan font-semibold">
              Active View
            </p>
            <h2 className="text-2xl font-extrabold text-white mt-1 capitalize">{activeTab}</h2>
            <p className="text-sm text-gray-400 mt-2">
              Showing {filteredGames.length} of {games.length} games and {mockNews.length} news
              items.
            </p>
          </section>
        )}

        <GameDetailsModal game={selectedGame} onClose={() => setSelectedGame(null)} />
      </main>
    </div>
  );
}