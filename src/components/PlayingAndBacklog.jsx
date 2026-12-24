import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  ListOrdered,
  Shuffle,
  Upload,
  CheckCircle2,
  ArrowUpCircle,
  ArrowLeft,
  Search,
  Clock,
  Calendar,
  User,
  Sparkles,
  Plus,
} from 'lucide-react';
import { matchPlayingCsvToGames } from '../utils/PlayingCsvMatcher';

const RAWG_API_KEY = import.meta.env.VITE_RAWG_API_KEY;
const RAWG_DESC_CACHE_PREFIX = 'rawg_desc_v1:';

function CoverArtwork({ src, title, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-950/90 text-xs text-gray-500 text-center px-2 ${className}`}
      >
        No Art
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={title}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-contain ${className}`}
    />
  );
}

function PlayingHeroCard({ game, onSelect, onComplete, onHold }) {
  const [description, setDescription] = useState(game.description || '');

  useEffect(() => {
    if (game.description) {
      setDescription(game.description);
      return;
    }
    if (!RAWG_API_KEY || !game.title) return;

    const cacheKey = `${RAWG_DESC_CACHE_PREFIX}${game.rawgId || game.title.toLowerCase()}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        setDescription(cached);
        return;
      }
    } catch {
      // ignore storage errors
    }

    let cancelled = false;

    async function loadDescription() {
      try {
        let rawgId = game.rawgId;
        if (!rawgId) {
          const searchRes = await fetch(
            `https://api.rawg.io/api/games?key=${encodeURIComponent(
              RAWG_API_KEY
            )}&search=${encodeURIComponent(game.title)}&page_size=1`
          );
          if (!searchRes.ok) return;
          const searchData = await searchRes.json();
          rawgId = searchData?.results?.[0]?.id;
          if (!rawgId) return;
        }

        const detailRes = await fetch(
          `https://api.rawg.io/api/games/${rawgId}?key=${encodeURIComponent(RAWG_API_KEY)}`
        );
        if (!detailRes.ok) return;
        const details = await detailRes.json();
        const raw = (details?.description_raw || '').trim();
        if (!raw || cancelled) return;

        setDescription(raw);
        try {
          localStorage.setItem(cacheKey, raw);
        } catch {
          // ignore quota errors
        }
      } catch {
        // silent fallback if offline or rate-limited
      }
    }

    loadDescription();
    return () => {
      cancelled = true;
    };
  }, [game.description, game.rawgId, game.title]);

  const hours = Number(game.hoursPlayed) || 0;
  const hltb = Number(game.hltbMain) || 0;
  const pct = hltb > 0 ? Math.min(100, Math.round((hours / hltb) * 100)) : null;

  return (
    <article className="group rounded-2xl border border-gray-800 hover:border-accentCyan/50 bg-gradient-to-br from-slate-900/90 via-cardBg to-accentPurple/10 p-5 flex flex-col sm:flex-row gap-5 transition-all">
      <button
        type="button"
        onClick={() => onSelect?.(game)}
        className="w-36 sm:w-44 aspect-[3/4] shrink-0 rounded-xl overflow-hidden bg-gray-950/90 border border-white/10 shadow-xl cursor-pointer self-center sm:self-stretch"
      >
        <CoverArtwork
          src={game.cover}
          title={game.title}
          className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      <div className="min-w-0 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center flex-wrap gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <Sparkles className="w-3 h-3" />
              Playing Now
            </span>
            {game.platform && (
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-gray-800 text-gray-200 border border-gray-700">
                {game.platform}
              </span>
            )}
            {game.priority && (
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 capitalize">
                {game.priority} priority
              </span>
            )}
          </div>

          <div>
            <button
              type="button"
              onClick={() => onSelect?.(game)}
              className="text-left cursor-pointer"
            >
              <h3 className="text-2xl font-extrabold text-white leading-tight group-hover:text-accentCyan transition-colors">
                {game.title}
              </h3>
            </button>
            {game.genre && (
              <p className="text-xs text-accentCyan/80 font-medium mt-1">
                {game.genre}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400">
            {game.developer && (
              <span className="inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-gray-500" />
                {game.developer}
              </span>
            )}
            {game.releaseYear && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-gray-500" />
                {game.releaseYear}
              </span>
            )}
          </div>

          <p className="text-xs text-gray-300/90 leading-relaxed line-clamp-3">
            {description ||
              'Click the cover art or title to view full details, notes, and metadata for this playthrough.'}
          </p>
        </div>

        <div className="space-y-4 pt-2 border-t border-gray-800/80">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 text-gray-200 font-semibold">
                <Clock className="w-3.5 h-3.5 text-accentCyan" />
                {hours}h played
              </span>
              <span className="text-gray-400">
                {hltb ? `HLTB Main: ${hltb}h (${pct}%)` : 'No HLTB estimate'}
              </span>
            </div>
            {pct !== null && (
              <div className="h-2 w-full rounded-full bg-gray-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-accentCyan to-accentPurple transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onComplete?.(game.id)}
              className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30 transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Completed / Finished
            </button>

            <button
              type="button"
              onClick={() => onHold?.(game.id)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gray-800/90 text-gray-200 border border-gray-700 hover:border-amber-400/50 hover:text-amber-300 transition-colors cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5" />
              On Hold
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function PlayingAndBacklog({
  mode = 'playing',
  games = [],
  onSelectGame,
  onUpdateGameStatus,
  onBulkSetPlaying,
}) {
  const [query, setQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [showPicker, setShowPicker] = useState(false);
  const [rolledGame, setRolledGame] = useState(null);
  const [csvReport, setCsvReport] = useState(null);

  const isPlayingView = mode === 'playing';

  const platforms = useMemo(() => {
    const set = new Set(games.map((g) => g.platform).filter(Boolean));
    return ['all', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [games]);

  const playingNow = useMemo(
    () => games.filter((g) => g.status === 'playing'),
    [games]
  );

  const onHoldGames = useMemo(
    () => games.filter((g) => g.status === 'on-hold'),
    [games]
  );

  const upNextGames = useMemo(
    () => games.filter((g) => g.status === 'up-next'),
    [games]
  );

  const backlogCandidates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return games.filter((g) => {
      if (g.status !== 'backlog') return false;
      if (platformFilter !== 'all' && g.platform !== platformFilter) return false;
      if (!q) return true;
      return (
        g.title?.toLowerCase().includes(q) ||
        g.genre?.toLowerCase().includes(q) ||
        g.platform?.toLowerCase().includes(q)
      );
    });
  }, [games, query, platformFilter]);

  const rollRandom = () => {
    if (backlogCandidates.length === 0) return;
    const pick =
      backlogCandidates[Math.floor(Math.random() * backlogCandidates.length)];
    setRolledGame(pick);
  };

  const handleCsvUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const { matchedIds, unmatched } = matchPlayingCsvToGames(text, games);
    onBulkSetPlaying?.(matchedIds);
    setCsvReport({ matchedCount: matchedIds.length, unmatched });
    e.target.value = '';
  };

  if (!isPlayingView) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-white">Backlog List</h2>
            <p className="text-xs text-gray-400">
              {backlogCandidates.length} games queued
            </p>
          </div>
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-1.5 text-xs text-gray-200"
          >
            {platforms.map((p) => (
              <option key={p} value={p}>
                {p === 'all' ? 'All Platforms' : p}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {backlogCandidates.map((game) => (
            <div
              key={game.id}
              className="bg-cardBg border border-gray-800 rounded-2xl p-3 flex flex-col justify-between gap-3"
            >
              <button
                type="button"
                onClick={() => onSelectGame?.(game)}
                className="flex gap-3 text-left cursor-pointer"
              >
                <div className="w-14 aspect-[3/4] rounded-lg overflow-hidden bg-gray-950 border border-white/10 shrink-0">
                  <CoverArtwork
                    src={game.cover}
                    title={game.title}
                    className="w-full h-full"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white line-clamp-2">
                    {game.title}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">{game.platform}</div>
                  <div className="text-[11px] text-gray-500 mt-1 inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {game.hltbMain ? `${game.hltbMain}h HLTB` : 'No HLTB'}
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateGameStatus?.(game.id, 'playing')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold bg-accentCyan/15 text-accentCyan hover:bg-accentCyan/25 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Start Playing
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateGameStatus?.(game.id, 'up-next')}
                  title="Queue in Up Next"
                  className="inline-flex items-center justify-center px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-gray-800 text-purple-300 hover:bg-purple-500/20 cursor-pointer"
                >
                  <ListOrdered className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const totalActiveCount =
    playingNow.length + onHoldGames.length + upNextGames.length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2.5">
            <Play className="w-5 h-5 text-accentCyan" />
            Currently Playing & On Hold
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Active playthroughs, paused games, and picks queued up next.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-gray-300">
            {totalActiveCount} {totalActiveCount === 1 ? 'Game' : 'Games'}
          </span>

          <button
            type="button"
            onClick={rollRandom}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-accentPurple/20 text-accentCyan border border-accentCyan/40 hover:bg-accentPurple/30 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Random
          </button>

          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-900 text-gray-200 border border-gray-700 hover:border-accentCyan cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Match CSV
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleCsvUpload}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => setShowPicker((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-900 text-gray-200 border border-gray-700 hover:border-accentCyan cursor-pointer"
          >
            {showPicker ? 'Hide Picker' : 'Add from Backlog'}
          </button>
        </div>
      </div>

      {/* CSV Match Summary */}
      {csvReport && (
        <div className="bg-cardBg border border-accentCyan/40 rounded-xl p-4 text-xs space-y-1">
          <div className="font-bold text-accentCyan">
            Moved {csvReport.matchedCount} CSV matches into Playing Now.
          </div>
          {csvReport.unmatched.length > 0 && (
            <div className="text-gray-400">
              Not found in library ({csvReport.unmatched.length}):{' '}
              {csvReport.unmatched
                .slice(0, 6)
                .map((u) => u.title)
                .join(', ')}
            </div>
          )}
        </div>
      )}

      {/* Random Roll Card */}
      {rolledGame && (
        <div className="bg-gradient-to-r from-accentPurple/15 to-cyan-500/10 border border-accentCyan/50 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 aspect-[3/4] rounded-lg overflow-hidden bg-gray-950 border border-white/10 shrink-0">
              <CoverArtwork
                src={rolledGame.cover}
                title={rolledGame.title}
                className="w-full h-full"
              />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-accentCyan font-bold">
                Random Pick
              </div>
              <div className="text-sm font-bold text-white truncate">
                {rolledGame.title}
              </div>
              <div className="text-xs text-gray-400">
                {rolledGame.platform} ·{' '}
                {rolledGame.hltbMain ? `${rolledGame.hltbMain}h` : '—'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onUpdateGameStatus?.(rolledGame.id, 'up-next');
                setRolledGame(null);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-accentPurple/30 text-purple-200 border border-purple-400/40 hover:bg-accentPurple/40 cursor-pointer"
            >
              Queue Up Next
            </button>
            <button
              type="button"
              onClick={() => {
                onUpdateGameStatus?.(rolledGame.id, 'playing');
                setRolledGame(null);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-accentCyan text-darkBg cursor-pointer"
            >
              Play Now
            </button>
            <button
              type="button"
              onClick={rollRandom}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-900 border border-gray-700 text-gray-200 cursor-pointer"
            >
              Re-roll
            </button>
          </div>
        </div>
      )}

      {/* Playing Now — Large 2-Column Showcase */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400">
            Playing Now ({playingNow.length})
          </h3>
        </div>

        {playingNow.length === 0 ? (
          <div className="bg-cardBg border border-gray-800 rounded-2xl p-8 text-center text-sm text-gray-400">
            No games marked as Playing Now. Promote one from On Hold or Up Next below.
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {playingNow.map((game) => (
              <PlayingHeroCard
                key={game.id}
                game={game}
                onSelect={onSelectGame}
                onComplete={(id) => onUpdateGameStatus?.(id, 'completed')}
                onHold={(id) => onUpdateGameStatus?.(id, 'on-hold')}
              />
            ))}
          </div>
        )}
      </section>

      {/* On Hold — Compact Tiles with Promote Button */}
      <section className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
          <Pause className="w-4 h-4" />
          On Hold ({onHoldGames.length})
        </h3>

        {onHoldGames.length === 0 ? (
          <div className="bg-cardBg border border-gray-800 rounded-2xl p-5 text-xs text-gray-400">
            No games currently on hold.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {onHoldGames.map((game) => (
              <div
                key={game.id}
                className="bg-cardBg border border-gray-800 hover:border-amber-400/40 rounded-2xl p-3.5 flex flex-col justify-between gap-3 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectGame?.(game)}
                  className="flex gap-3 text-left cursor-pointer"
                >
                  <div className="w-16 aspect-[3/4] rounded-lg overflow-hidden bg-gray-950 border border-white/10 shrink-0">
                    <CoverArtwork
                      src={game.cover}
                      title={game.title}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 mb-1">
                      On Hold
                    </span>
                    <div className="text-sm font-bold text-white line-clamp-2 leading-snug">
                      {game.title}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {game.platform}
                    </div>
                    <div className="text-[11px] text-gray-500 mt-1 inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {game.hoursPlayed ? `${game.hoursPlayed}h` : '0h'}
                      {game.hltbMain ? ` / ${game.hltbMain}h` : ''}
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-2 pt-2 border-t border-gray-800">
                  <button
                    type="button"
                    onClick={() => onUpdateGameStatus?.(game.id, 'playing')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold bg-accentCyan/15 text-accentCyan border border-accentCyan/30 hover:bg-accentCyan/25 cursor-pointer"
                  >
                    <ArrowUpCircle className="w-3.5 h-3.5" />
                    Promote
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateGameStatus?.(game.id, 'backlog')}
                    title="Move back to Backlog"
                    className="inline-flex items-center justify-center px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-gray-800 text-gray-400 hover:text-white cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Up Next — Queued Random / Discovered Games */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-purple-300 flex items-center gap-2">
            <ListOrdered className="w-4 h-4" />
            Up Next ({upNextGames.length})
          </h3>
          <button
            type="button"
            onClick={rollRandom}
            className="text-xs font-semibold text-purple-300 hover:text-white cursor-pointer"
          >
            + Roll random pick
          </button>
        </div>

        {upNextGames.length === 0 ? (
          <div className="bg-cardBg border border-gray-800 rounded-2xl p-5 text-xs text-gray-400 flex flex-wrap items-center justify-between gap-3">
            <span>
              No games queued in Up Next yet. Use Random, Add from Backlog, or Discover & Pick to stage your next playthrough.
            </span>
            <button
              type="button"
              onClick={() => setShowPicker(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold bg-purple-500/15 text-purple-200 border border-purple-400/30 hover:bg-purple-500/25 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Browse Backlog
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {upNextGames.map((game) => (
              <div
                key={game.id}
                className="bg-cardBg border border-gray-800 hover:border-purple-400/50 rounded-2xl p-3.5 flex flex-col justify-between gap-3 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectGame?.(game)}
                  className="flex gap-3 text-left cursor-pointer"
                >
                  <div className="w-16 aspect-[3/4] rounded-lg overflow-hidden bg-gray-950 border border-white/10 shrink-0">
                    <CoverArtwork
                      src={game.cover}
                      title={game.title}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-400/30 mb-1">
                      Up Next
                    </span>
                    <div className="text-sm font-bold text-white line-clamp-2 leading-snug">
                      {game.title}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {game.platform}
                    </div>
                    <div className="text-[11px] text-gray-500 mt-1 inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {game.hltbMain ? `${game.hltbMain}h HLTB` : 'No HLTB'}
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-2 pt-2 border-t border-gray-800">
                  <button
                    type="button"
                    onClick={() => onUpdateGameStatus?.(game.id, 'playing')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold bg-accentCyan/15 text-accentCyan border border-accentCyan/30 hover:bg-accentCyan/25 cursor-pointer"
                  >
                    <ArrowUpCircle className="w-3.5 h-3.5" />
                    Promote
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateGameStatus?.(game.id, 'backlog')}
                    title="Move back to Backlog"
                    className="inline-flex items-center justify-center px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-gray-800 text-gray-400 hover:text-white cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Manual Backlog Picker */}
      {showPicker && (
        <section className="bg-cardBg border border-gray-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-white">
              Add from Backlog ({backlogCandidates.length})
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter backlog..."
                  className="bg-gray-900 border border-gray-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-accentCyan"
                />
              </div>
              <select
                value={platformFilter}
                onChange={(e) => setPlatformFilter(e.target.value)}
                className="bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-1.5 text-xs text-gray-200"
              >
                {platforms.map((p) => (
                  <option key={p} value={p}>
                    {p === 'all' ? 'All Platforms' : p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto shelf-scroll divide-y divide-gray-800/80">
            {backlogCandidates.slice(0, 60).map((game) => (
              <div
                key={game.id}
                className="py-2 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-white truncate">
                    {game.title}
                  </div>
                  <div className="text-gray-400">
                    {game.platform} · {game.genre}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdateGameStatus?.(game.id, 'up-next')}
                    className="px-2.5 py-1 rounded-lg font-semibold bg-purple-500/15 text-purple-300 hover:bg-purple-500/25 cursor-pointer"
                  >
                    + Up Next
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateGameStatus?.(game.id, 'playing')}
                    className="px-3 py-1 rounded-lg font-semibold bg-accentCyan/15 text-accentCyan hover:bg-accentCyan/25 cursor-pointer"
                  >
                    + Play
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}