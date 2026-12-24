import playingCsv from './currently-playing.csv?raw';

function parseCsvLine(line) {
  const out = [];
  let cur = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function parseHours(val) {
  if (!val) return null;
  const cleaned = String(val).trim().toLowerCase().replace(/h$/, '');
  const num = Number(cleaned);
  return Number.isFinite(num) && cleaned !== '' ? num : null;
}

function normalizeStatus(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (s === 'on hold' || s === 'on_hold' || s === 'paused') return 'on-hold';
  if (s === 'completed' || s === 'finished') return 'completed';
  if (s === 'backlog') return 'backlog';
  return 'playing';
}

export function loadPlayingFromCsv() {
  const lines = playingCsv
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase());

  return lines.slice(1).map((line, index) => {
    const values = parseCsvLine(line);
    const row = {};
    headers.forEach((header, i) => {
      row[header] = (values[i] ?? '').trim();
    });

    const prevPlayed =
      row['previously played'] ?? row['prevously played'] ?? '';

    return {
      id: `playing-${index + 1}`,
      title: row['title'] || 'Untitled',
      developer: row['developer'] || '',
      platform: row['platform'] || '',
      genre: row['genre'] || '',
      status: normalizeStatus(row['status']),
      hoursPlayed: parseHours(row['hours played']),
      completedDate: row['completed date'] || null,
      releaseYear: row['release year'] ? Number(row['release year']) : null,
      hltbMain: parseHours(row['hltb main']),
      priority: (row['priority'] || 'medium').toLowerCase(),
      previouslyPlayed: prevPlayed.toLowerCase() === 'yes',
      cover: row['cover'] || '',
    };
  });
}

export const playingGames = loadPlayingFromCsv();