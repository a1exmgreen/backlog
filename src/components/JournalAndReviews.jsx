import React, { useEffect, useMemo, useState } from 'react';
import {
  NotebookPen,
  Star,
  Plus,
  Trash2,
  Tag,
  Calendar,
  Gamepad2,
  CheckCircle2,
  X,
} from 'lucide-react';

const JOURNAL_STORAGE_KEY = 'backlogdex_journal_reviews_v1';

const SUGGESTED_TAGS = [
  'Masterpiece',
  'Cozy',
  'Challenging',
  'Great Story',
  'Great OST',
  'Replayable',
];

function loadEntries() {
  try {
    const raw = localStorage.getItem(JOURNAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function JournalAndReviews({ games = [], onSelectGame }) {
  const [entriesById, setEntriesById] = useState(loadEntries);
  const [selectedId, setSelectedId] = useState(games[0]?.id ?? null);
  const [searchQuery, setSearchQuery] = useState('');
  const [newLogText, setNewLogText] = useState('');
  const [newLogDate, setNewLogDate] = useState(
    () => new Date().toISOString().slice(0, 10)
  );
  const [tagInput, setTagInput] = useState('');
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(entriesById));
    } catch {
      // Ignore storage quota errors
    }
  }, [entriesById]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return games;
    return games.filter(
      (g) =>
        g.title?.toLowerCase().includes(q) ||
        g.platform?.toLowerCase().includes(q)
    );
  }, [games, searchQuery]);

  const activeGame =
    games.find((g) => g.id === selectedId) || filteredGames[0] || null;

  const currentEntry = activeGame
    ? entriesById[activeGame.id] || {
        rating: 0,
        review: '',
        tags: [],
        logs: [],
      }
    : null;

  const flashSaved = () => {
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1200);
  };

  const updateCurrentEntry = (updater) => {
    if (!activeGame) return;
    setEntriesById((prev) => {
      const existing = prev[activeGame.id] || {
        rating: 0,
        review: '',
        tags: [],
        logs: [],
      };
      const next = typeof updater === 'function' ? updater(existing) : { ...existing, ...updater };
      return { ...prev, [activeGame.id]: next };
    });
    flashSaved();
  };

  const handleAddTag = (rawTag) => {
    const tag = rawTag.trim();
    if (!tag || !currentEntry) return;
    if (currentEntry.tags.includes(tag)) {
      setTagInput('');
      return;
    }
    updateCurrentEntry((existing) => ({
      ...existing,
      tags: [...existing.tags, tag],
    }));
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove) => {
    updateCurrentEntry((existing) => ({
      ...existing,
      tags: existing.tags.filter((t) => t !== tagToRemove),
    }));
  };

  const handleAddLog = (e) => {
    e.preventDefault();
    const note = newLogText.trim();
    if (!note) return;

    const logItem = {
      id: `${Date.now()}`,
      date: newLogDate || new Date().toISOString().slice(0, 10),
      note,
    };

    updateCurrentEntry((existing) => ({
      ...existing,
      logs: [logItem, ...existing.logs],
    }));
    setNewLogText('');
  };

  const handleDeleteLog = (logId) => {
    updateCurrentEntry((existing) => ({
      ...existing,
      logs: existing.logs.filter((l) => l.id !== logId),
    }));
  };

  const reviewedCount = Object.values(entriesById).filter(
    (entry) => entry.rating > 0 || entry.review?.trim() || entry.logs?.length > 0
  ).length;

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <NotebookPen className="w-6 h-6 text-accentCyan" />
            Journal & Reviews
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Rate games, write final verdicts, tag highlights, and log dated play notes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {savedToast && (
            <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Saved
            </span>
          )}
          <span className="text-xs font-semibold bg-gray-900 border border-gray-800 px-3 py-1.5 rounded-lg text-accentGold">
            {reviewedCount} Logged {reviewedCount === 1 ? 'Game' : 'Games'}
          </span>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Game Selector List */}
        <aside className="lg:col-span-4 bg-cardBg border border-gray-800 rounded-2xl p-4 space-y-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter games..."
            className="w-full bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-accentCyan"
          />

          <div className="space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
            {filteredGames.map((game) => {
              const entry = entriesById[game.id];
              const isSelected = activeGame?.id === game.id;

              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => setSelectedId(game.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-accentPurple/20 border-accentCyan'
                      : 'bg-gray-900/60 border-gray-800 hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-bold text-white leading-snug truncate">
                      {game.title}
                    </span>
                    {entry?.rating > 0 && (
                      <span className="text-[11px] font-bold text-accentGold flex items-center gap-0.5 shrink-0">
                        <Star className="w-3 h-3 fill-accentGold" />
                        {entry.rating}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-gray-400 mt-1">
                    <span>{game.platform}</span>
                    {entry?.logs?.length > 0 && (
                      <span className="text-accentCyan">
                        {entry.logs.length} {entry.logs.length === 1 ? 'note' : 'notes'}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Game Journal Panel */}
        <div className="lg:col-span-8 bg-cardBg border border-gray-800 rounded-2xl p-6 space-y-6">
          {!activeGame || !currentEntry ? (
            <p className="text-sm text-gray-400">Select a game from the list to begin journaling.</p>
          ) : (
            <>
              {/* Game Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-800">
                <div>
                  <h3 className="text-xl font-extrabold text-white">{activeGame.title}</h3>
                  <p className="text-xs text-gray-400 flex items-center gap-2 mt-1">
                    <Gamepad2 className="w-3.5 h-3.5 text-accentCyan" />
                    {activeGame.platform}
                    {activeGame.genre ? ` · ${activeGame.genre}` : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectGame?.(activeGame)}
                  className="text-xs font-semibold bg-gray-900 hover:bg-gray-800 text-gray-200 border border-gray-800 px-3 py-1.5 rounded-lg cursor-pointer w-fit"
                >
                  Open Details
                </button>
              </div>

              {/* Star Rating */}
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Personal Rating
                </div>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= currentEntry.rating;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() =>
                          updateCurrentEntry({
                            rating: currentEntry.rating === star ? 0 : star,
                          })
                        }
                        aria-label={`Rate ${star} stars`}
                        className="p-1.5 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            active ? 'text-accentGold fill-accentGold' : 'text-gray-600'
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="text-xs text-gray-400 ml-2">
                    {currentEntry.rating > 0 ? `${currentEntry.rating} / 5` : 'Not rated yet'}
                  </span>
                </div>
              </div>

              {/* Review / Verdict */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400 block">
                  Review / Verdict
                </label>
                <textarea
                  rows={4}
                  value={currentEntry.review}
                  onChange={(e) => updateCurrentEntry({ review: e.target.value })}
                  placeholder="Write your thoughts, favorite moments, or final verdict..."
                  className="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-sm text-gray-200 focus:outline-none focus:border-accentCyan resize-y"
                />
              </div>

              {/* Tags */}
              <div className="space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-purple-400" />
                  Tags
                </div>

                {currentEntry.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {currentEntry.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-accentPurple/20 text-accentCyan border border-accentCyan/30"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          aria-label={`Remove ${tag}`}
                          className="hover:text-white cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag(tagInput);
                      }
                    }}
                    placeholder="Add custom tag..."
                    className="bg-gray-900 border border-gray-800 rounded-lg px-3 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-accentCyan"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddTag(tagInput)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-800 hover:bg-gray-700 text-gray-200 cursor-pointer"
                  >
                    Add Tag
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {SUGGESTED_TAGS.filter((t) => !currentEntry.tags.includes(t)).map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleAddTag(tag)}
                      className="text-[11px] text-gray-400 hover:text-white bg-gray-900/70 hover:bg-gray-800 border border-gray-800 px-2 py-0.5 rounded-full cursor-pointer"
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dated Play-Log Journal */}
              <div className="space-y-3 pt-4 border-t border-gray-800">
                <div className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-accentCyan" />
                  Play-Log Notes ({currentEntry.logs.length})
                </div>

                <form onSubmit={handleAddLog} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="date"
                    value={newLogDate}
                    onChange={(e) => setNewLogDate(e.target.value)}
                    className="bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-accentCyan sm:w-40"
                  />
                  <input
                    type="text"
                    value={newLogText}
                    onChange={(e) => setNewLogText(e.target.value)}
                    placeholder="Log a session note (e.g., Beat Act 1 boss, found secret area...)"
                    className="flex-1 bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-accentCyan"
                  />
                  <button
                    type="submit"
                    className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-gradient-to-r from-accentPurple to-accentCyan text-white hover:opacity-90 cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    Add Note
                  </button>
                </form>

                {currentEntry.logs.length === 0 ? (
                  <p className="text-xs text-gray-500">
                    No play-log notes recorded for this game yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {currentEntry.logs.map((log) => (
                      <div
                        key={log.id}
                        className="flex items-start justify-between gap-3 p-3 rounded-xl bg-gray-900/70 border border-gray-800"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="text-[11px] font-semibold text-accentCyan">
                            {log.date}
                          </div>
                          <p className="text-sm text-gray-200 break-words">{log.note}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteLog(log.id)}
                          aria-label="Delete note"
                          className="p-1.5 rounded-lg text-gray-500 hover:text-rose-400 hover:bg-gray-800 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}