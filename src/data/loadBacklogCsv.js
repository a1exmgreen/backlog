import backlogCsv from './backlog.csv?raw';

function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

function parseHours(val) {
  if (!val) return null;
  const cleaned = String(val).trim().toLowerCase().replace(/h$/, '');
  const num = Number(cleaned);
  return Number.isFinite(num) && cleaned !== '' ? num : null;
}

export function loadBacklogFromCsv() {
  const lines = backlogCsv
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase());

  return lines.slice(1).map((line, index) => {
    const values = parseCsvLine(line);
    const row = {};
    headers.forEach((header, i) => {
      row[header] = (values[i] ?? '').trim();
    });

    const previouslyPlayed =
      row['previously played'] ?? row['prevously played'] ?? '';

    return {
      id: `backlog-${index + 1}`,
      title: row['title'] || 'Untitled',
      developer: row['developer'] || '',
      platform: row['platform'] || '',
      genre: row['genre'] || '',
      status: 'backlog',
      hoursPlayed: parseHours(row['hours played']),
      completedDate: row['completed date'] || null,
      releaseYear: row['release year'] ? Number(row['release year']) : null,
      hltbMain: parseHours(row['hltb main']),
      priority: (row['priority'] || '').toLowerCase(),
      previouslyPlayed: previouslyPlayed.toLowerCase() === 'yes',
      cover: row['cover'] || '',
    };
  });
}

export const backlogGames = loadBacklogFromCsv();