import React, { useEffect, useMemo, useState } from 'react';
import { Newspaper, ExternalLink, RefreshCw } from 'lucide-react';

const CACHE_KEY = 'backlogdex_gaming_news_v1';
const CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutes

const NEWS_SOURCES = [
  {
    id: 'ign',
    name: 'IGN',
    rssUrl: 'https://feeds.feedburner.com/ign/news',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  },
  {
    id: 'pcgamer',
    name: 'PC Gamer',
    rssUrl: 'https://www.pcgamer.com/rss/',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  {
    id: 'eurogamer',
    name: 'Eurogamer',
    rssUrl: 'https://www.eurogamer.net/feed/news',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
];

function stripHtml(text = '') {
  return String(text).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.timestamp || !Array.isArray(parsed?.items)) return null;
    if (Date.now() - parsed.timestamp > CACHE_TTL_MS) return null;
    return parsed.items;
  } catch {
    return null;
  }
}

function writeCache(items) {
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ timestamp: Date.now(), items })
    );
  } catch {
    // Ignore quota errors
  }
}

async function fetchSourceFeed(source) {
  const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(
    source.rssUrl
  )}`;
  const res = await fetch(endpoint);
  if (!res.ok) throw new Error(`${source.name} returned ${res.status}`);
  const data = await res.json();
  if (data.status !== 'ok' || !Array.isArray(data.items)) {
    throw new Error(`${source.name} feed unavailable`);
  }

  return data.items.slice(0, 8).map((item, idx) => ({
    id: `${source.id}-${item.guid || item.link || idx}`,
    title: stripHtml(item.title),
    link: item.link,
    pubDate: item.pubDate || '',
    timestamp: Date.parse(item.pubDate || '') || 0,
    sourceId: source.id,
    sourceName: source.name,
    badgeClass: source.badgeClass,
  }));
}

export default function LatestNewsTile({ limit = 6 }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeSource, setActiveSource] = useState('all');

  const loadNews = async (force = false) => {
    setError('');
    if (!force) {
      const cached = readCache();
      if (cached && cached.length > 0) {
        setArticles(cached);
        setLoading(false);
        return;
      }
    }

    setLoading(true);
    try {
      const results = await Promise.allSettled(
        NEWS_SOURCES.map((source) => fetchSourceFeed(source))
      );

      const merged = results
        .filter((r) => r.status === 'fulfilled')
        .flatMap((r) => r.value)
        .sort((a, b) => b.timestamp - a.timestamp);

      if (merged.length === 0) {
        setError('Could not load news feeds right now.');
      } else {
        setArticles(merged);
        writeCache(merged);
      }
    } catch {
      setError('Could not load news feeds right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNews(false);
  }, []);

  const visibleArticles = useMemo(() => {
    const list =
      activeSource === 'all'
        ? articles
        : articles.filter((a) => a.sourceId === activeSource);
    return list.slice(0, limit);
  }, [articles, activeSource, limit]);

  return (
    <section className="bg-cardBg border border-gray-800/90 rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Newspaper className="w-4 h-4 text-accentCyan" />
          <h3 className="text-sm font-extrabold text-white">Latest Gaming News</h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveSource('all')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
              activeSource === 'all'
                ? 'bg-accentCyan/15 text-accentCyan border-accentCyan/40'
                : 'bg-gray-900/70 text-gray-400 border-gray-800 hover:text-white'
            }`}
          >
            All
          </button>
          {NEWS_SOURCES.map((source) => (
            <button
              key={source.id}
              type="button"
              onClick={() => setActiveSource(source.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                activeSource === source.id
                  ? source.badgeClass
                  : 'bg-gray-900/70 text-gray-400 border-gray-800 hover:text-white'
              }`}
            >
              {source.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => loadNews(true)}
            title="Refresh news"
            className="ml-1 p-1.5 rounded-lg bg-gray-900/70 text-gray-400 border border-gray-800 hover:text-accentCyan hover:border-accentCyan/40 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {loading && articles.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-xl bg-gray-900/60 border border-gray-800 animate-pulse"
            />
          ))}
        </div>
      ) : error && visibleArticles.length === 0 ? (
        <div className="rounded-xl bg-gray-900/60 border border-dashed border-gray-800 p-6 text-center text-xs text-gray-400">
          {error}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {visibleArticles.map((article) => (
            <a
              key={article.id}
              href={article.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-gray-900/60 hover:bg-gray-900 border border-gray-800/90 hover:border-accentCyan/40 rounded-xl p-3.5 flex flex-col justify-between gap-2.5 transition-colors"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${article.badgeClass}`}
                  >
                    {article.sourceName}
                  </span>
                  <ExternalLink className="w-3 h-3 text-gray-600 group-hover:text-accentCyan shrink-0" />
                </div>
                <h4 className="text-xs font-bold text-gray-100 group-hover:text-accentCyan line-clamp-2 leading-snug transition-colors">
                  {article.title}
                </h4>
              </div>
              <p className="text-[11px] text-gray-500">
                {formatDate(article.pubDate)}
              </p>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}