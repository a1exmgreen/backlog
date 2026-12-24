import React, { useMemo, useState } from 'react';
import {
  Heart,
  Search,
  Play,
  ListOrdered,
  BookmarkPlus,
  Trash2,
  Clock,
  Upload,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  parseSteamWishlistText,
  partitionWishlistAgainstLibrary,
} from '../utils/steamWishlistParser';

const PRIORITY_RANK = {
  high: 3,
  medium: 2,
  low: 1,
};

const PRIORITY_BADGE = {
  high: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  medium: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  low: 'bg-gray-800 text-gray-400 border-gray-700',
};

function WishlistCover({ src, title }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const broken = !src || failedSrc === src;

  if (broken) {
    return (
      <div className="w-14 aspect-[3/4] shrink-0 rounded-lg bg-gray-900 border border-gray-800 flex items-center justify-center text-[10px] font-bold text-gray-500">
        No Art
      </div>
    );
  }

  return (
    <div className="w-14 aspect-[3/4] shrink-0 rounded-lg overflow-hidden bg-gray-950 border border-white/10">
      <img
        src={src}
        alt={title}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(src)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}

export default function Wishlist({
  games = [],
  allGames,
  onSelectGame,
  onUpdateGameStatus,
  onImportWishlist,
}) {
  const [query, setQuery] = useState('');
  const [platform, setPlatform] = useState('all');
  const [sortBy, setSortBy] = useState('priority'); // priority | title | hltb

  const [importerOpen, setImporterOpen] = useState(false);
  const [rawWishlistText, setRawWishlistText] = useState('');
  const [importNotice, setImportNotice] = useState('');

  const libraryForDedupe = Array.isArray(allGames) ? allGames : games;

  const wishlistGames = useMemo(
    () => games.filter((g) => g.status === 'wishlist'),
    [games]
  );

  const platforms = useMemo(() => {
    const set = new Set(wishlistGames.map((g) => g.platform).filter(Boolean));
    return ['all', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [wishlistGames]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = wishlistGames.filter((game) => {
      if (platform !== 'all' && game.platform !== platform) return false;
      if (!q) return true;
      return (
        String(game.title || '').toLowerCase().includes(q) ||
        String(game.genre || '').toLowerCase().includes(q) ||
        String(game.platform || '').toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'title') {
        return String(a.title || '').localeCompare(String(b.title || ''));
      }
      if (sortBy === 'hltb') {
        return (Number(a.hltbMain) || 9999) - (Number(b.hltbMain) || 9999);
      }
      const pA = PRIORITY_RANK[String(a.priority || '').toLowerCase()] || 0;
      const pB = PRIORITY_RANK[String(b.priority || '').toLowerCase()] || 0;
      if (pB !== pA) return pB - pA;
      return String(a.title || '').localeCompare(String(b.title || ''));
    });
  }, [wishlistGames, query, platform, sortBy]);

  const totalHours = useMemo(
    () =>
      wishlistGames.reduce((sum, g) => sum + (Number(g.hltbMain) || 0), 0),
    [wishlistGames]
  );

  const parsedPreview = useMemo(() => {
    const parsed = parseSteamWishlistText(rawWishlistText);
    return partitionWishlistAgainstLibrary(parsed, libraryForDedupe);
  }, [rawWishlistText, libraryForDedupe]);

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setRawWishlistText(text);
    setImportNotice('');
  };

  const handleConfirmImport = () => {
    if (!onImportWishlist || parsedPreview.newItems.length === 0) return;
    const count = parsedPreview.newItems.length;
    onImportWishlist(parsedPreview.newItems);
    setImportNotice(
      `Imported ${count} new game${count === 1 ? '' : 's'} (${parsedPreview.alreadyInLibrary.length} skipped as already in library).`
    );
    setRawWishlistText('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2.5">
            <Heart className="w-6 h-6 text-rose-400" />
            Wishlist
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            {wishlistGames.length} saved games
            {totalHours > 0 ? ` · ~${Math.round(totalHours)}h main story` : ''}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-300 border border-rose-500/30">
            {filtered.length} Shown
          </span>
          {onImportWishlist && (
            <button
              type="button"
              onClick={() => setImporterOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cardBg text-gray-200 border border-gray-700 hover:border-accentCyan cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-accentCyan" />
              Import Steam .txt
              {importerOpen ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>
      </div>

      {importNotice && (
        <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-xl px-4 py-3 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{importNotice}</span>
        </div>
      )}

      {/* Collapsible Steam Wishlist Importer */}
      {importerOpen && onImportWishlist && (
        <div className="bg-cardBg border border-gray-800 rounded-2xl p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white">
                Import Steam Wishlist Export
              </h3>
              <p className="text-xs text-gray-400">
                Upload <code className="text-gray-300">wishlist.txt</code> or paste
                one game title per line. Duplicates in your library are skipped.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-gray-900 text-accentCyan border border-accentCyan/40 hover:bg-gray-800 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              Choose .txt File
              <input
                type="file"
                accept=".txt,text/plain"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          <textarea
            rows={5}
            value={rawWishlistText}
            onChange={(e) => {
              setRawWishlistText(e.target.value);
              setImportNotice('');
            }}
            placeholder={'Portal\nPortal 2\nHollow Knight: Silksong'}
            className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-gray-200 font-mono focus:outline-none focus:border-accentCyan"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4 text-xs">
              <span className="text-emerald-300 font-semibold">
                {parsedPreview.newItems.length} new to add
              </span>
              <span className="text-gray-400">
                {parsedPreview.alreadyInLibrary.length} already in library
              </span>
            </div>

            <div className="flex items-center gap-2">
              {rawWishlistText && (
                <button
                  type="button"
                  onClick={() => setRawWishlistText('')}
                  className="px-3 py-2 rounded-xl text-xs font-semibold bg-gray-900 text-gray-400 border border-gray-800 hover:text-white cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                disabled={parsedPreview.newItems.length === 0}
                onClick={handleConfirmImport}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-accentCyan/20 text-accentCyan border border-accentCyan/50 hover:bg-accentCyan/30 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Import {parsedPreview.newItems.length} Games
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filter & Sort Bar */}
      <div className="bg-cardBg border border-gray-800 rounded-2xl p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter wishlist by title, genre, or platform..."
            className="w-full bg-gray-900 border border-gray-700 rounded-xl pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-accentCyan"
          />
        </div>

        <select
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          className="bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-xs text-gray-200"
        >
          {platforms.map((p) => (
            <option key={p} value={p}>
              {p === 'all' ? 'All Platforms' : p}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-xs text-gray-200"
        >
          <option value="priority">Sort: Priority</option>
          <option value="title">Sort: Title (A–Z)</option>
          <option value="hltb">Sort: Shortest HLTB</option>
        </select>
      </div>

      {/* Wishlist Grid */}
      {filtered.length === 0 ? (
        <div className="bg-cardBg border border-dashed border-gray-700 rounded-2xl p-10 text-center space-y-2">
          <Heart className="w-7 h-7 mx-auto text-gray-600" />
          <p className="text-sm font-semibold text-gray-300">
            No wishlist games match your current view.
          </p>
          <p className="text-xs text-gray-500">
            Try clearing your search filter or import a Steam wishlist .txt file.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((game) => {
            const pKey = String(game.priority || 'low').toLowerCase();
            const badgeClass = PRIORITY_BADGE[pKey] || PRIORITY_BADGE.low;

            return (
              <div
                key={game.id}
                className="bg-cardBg border border-gray-800 hover:border-accentCyan/40 rounded-2xl p-4 flex items-center gap-4 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectGame?.(game)}
                  className="flex items-center gap-4 text-left flex-1 min-w-0 cursor-pointer group"
                >
                  <WishlistCover src={game.cover} title={game.title} />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-extrabold text-white truncate group-hover:text-accentCyan transition-colors">
                        {game.title}
                      </h3>
                      {game.priority && (
                        <span
                          className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-md border lowercase ${badgeClass}`}
                        >
                          {game.priority}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-gray-400 truncate mt-0.5">
                      {[game.platform, game.genre].filter(Boolean).join(' · ')}
                    </p>

                    {game.hltbMain && (
                      <p className="inline-flex items-center gap-1 text-[11px] text-gray-500 mt-1.5">
                        <Clock className="w-3 h-3" />
                        ~{game.hltbMain}h main story
                      </p>
                    )}
                  </div>
                </button>

                {onUpdateGameStatus && (
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateGameStatus(game.id, 'backlog')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-gray-900 text-gray-200 border border-gray-700 hover:border-accentCyan cursor-pointer"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      Backlog
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateGameStatus(game.id, 'up-next')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-purple-500/15 text-purple-200 border border-purple-400/30 hover:bg-purple-500/25 cursor-pointer"
                    >
                      <ListOrdered className="w-3.5 h-3.5" />
                      Up Next
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateGameStatus(game.id, 'playing')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-accentCyan/15 text-accentCyan border border-accentCyan/40 hover:bg-accentCyan/25 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Play
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateGameStatus(game.id, 'archived')}
                      title="Remove from wishlist"
                      className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-lg text-[10px] text-gray-500 hover:text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      Remove
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}