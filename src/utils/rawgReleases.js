const API_KEY = import.meta.env.VITE_RAWG_API_KEY;
const CACHE_KEY = 'rawg_latest_releases_v1';
const CACHE_TTL_MS = 12 * 60 * 60 * 1000;

function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatReleaseDate(isoString) {
  if (!isoString) return '';
  const parsed = new Date(`${isoString}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoString;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export async function fetchLatestReleases({
  limit = 3,
  daysBack = 30,
  force = false,
} = {}) {
  if (!API_KEY) return null;

  if (!force) {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw);
        if (
          Date.now() - cached.savedAt < CACHE_TTL_MS &&
          Array.isArray(cached.items) &&
          cached.items.length > 0
        ) {
          return cached.items.slice(0, limit);
        }
      }
    } catch {
      // ignore cache read errors
    }
  }

  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - daysBack);

  const url = new URL('https://api.rawg.io/api/games');
  url.searchParams.set('key', API_KEY);
  url.searchParams.set('dates', `${toIsoDate(startDate)},${toIsoDate(endDate)}`);
  url.searchParams.set('ordering', '-released');
  url.searchParams.set('page_size', String(Math.max(limit * 2, 6)));

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`RAWG request failed (${res.status})`);
  }

  const data = await res.json();
  const items = (data?.results || []).slice(0, limit).map((game) => ({
    id: `rawg-${game.id}`,
    rawgId: game.id,
    title: game.name,
    date: formatReleaseDate(game.released),
    platforms: (game.platforms || [])
      .map((entry) => entry.platform?.name)
      .filter(Boolean)
      .slice(0, 3)
      .join(', '),
    cover: game.background_image || '',
  }));

  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), items })
    );
  } catch {
    // ignore storage quota errors
  }

  return items;
}