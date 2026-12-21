import fs from 'node:fs';
import path from 'node:path';

const INPUT_DIR = path.resolve('data-imports');
const OUTPUT_FILE = path.resolve('src/data/importedGames.js');

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        cell += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      row.push(cell.trim());
      cell = '';
    } else if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && next === '\n') i++;
      row.push(cell.trim());
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += char;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((v) => v !== '')) rows.push(row);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.replace(/^\uFEFF/, '').trim());
  return rows.slice(1).map((values) => {
    const obj = {};
    headers.forEach((header, idx) => {
      obj[header] = values[idx] ?? '';
    });
    return obj;
  });
}

function pick(row, candidates) {
  const keys = Object.keys(row);
  for (const candidate of candidates) {
    const match = keys.find((k) => k.toLowerCase() === candidate.toLowerCase());
    if (match && row[match] !== '') return row[match];
  }
  return '';
}

function inferStatusFromFilename(filename) {
  const name = filename.toLowerCase();
  if (
    name.includes('complet') ||
    name.includes('finish') ||
    name.includes('beat') ||
    name.includes('done')
  ) {
    return 'completed';
  }
  if (name.includes('playing') || name.includes('current') || name.includes('active')) {
    return 'playing';
  }
  if (name.includes('hold') || name.includes('pause') || name.includes('shelved')) {
    return 'on hold';
  }
  if (name.includes('wish')) {
    return 'wishlist';
  }
  return 'backlog';
}

function parseCompletion(rawStatus, filename) {
  const s = String(rawStatus || '').trim().toLowerCase();

  if (!s) {
    const inferred = inferStatusFromFilename(filename);
    return {
      status: inferred,
      completionTier: inferred === 'completed' ? 'finished' : inferred,
      rawStatus: inferred,
    };
  }

  if (s === 'completed' || s === '100%' || s === 'completionist' || s === 'platinum') {
    return { status: 'completed', completionTier: 'completed', rawStatus: s };
  }
  if (s === 'finished' || s === 'beaten' || s === 'done' || s === 'complete') {
    return { status: 'completed', completionTier: 'finished', rawStatus: s };
  }
  if (s.includes('play') || s.includes('progress')) {
    return { status: 'playing', completionTier: 'playing', rawStatus: s };
  }
  if (s.includes('hold') || s.includes('pause') || s.includes('shelved')) {
    return { status: 'on hold', completionTier: 'on hold', rawStatus: s };
  }
  if (s.includes('wish')) {
    return { status: 'wishlist', completionTier: 'wishlist', rawStatus: s };
  }
  return { status: 'backlog', completionTier: 'backlog', rawStatus: s };
}

function parseHours(raw) {
  const cleaned = String(raw || '').replace(/[^0-9.]/g, '');
  const num = parseFloat(cleaned);
  return Number.isFinite(num) ? num : 0;
}

function parseDateToIso(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  const ukMatch = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (ukMatch) {
    const [, day, month, year] = ukMatch;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }
  return s;
}

if (!fs.existsSync(INPUT_DIR)) {
  console.error(
    `Missing folder: ${INPUT_DIR}\nCreate data-imports/ and drop your CSV file(s) inside.`
  );
  process.exit(1);
}

const csvFiles = fs
  .readdirSync(INPUT_DIR)
  .filter((f) => f.toLowerCase().endsWith('.csv'));

if (csvFiles.length === 0) {
  console.error('No .csv files found in data-imports/.');
  process.exit(1);
}

let idCounter = 1;
const allGames = [];

for (const file of csvFiles) {
  const fullPath = path.join(INPUT_DIR, file);
  const content = fs.readFileSync(fullPath, 'utf8');
  const rows = parseCsv(content);
  const sourceSheet = path.basename(file, path.extname(file));
  const inferredPlatform = sourceSheet.replace(/^Games\s*-\s*/i, '').trim();

  for (const row of rows) {
    const title = pick(row, ['Title', 'Game', 'Name', 'Game Title']);
    if (!title) continue;

    const developer = pick(row, ['Developer', 'Studio', 'Dev']) || '';
    const platform =
      pick(row, ['Platform', 'System', 'Console', 'Device']) ||
      inferredPlatform ||
      'Unspecified';
    const genre = pick(row, ['Genre', 'Category', 'Type']) || '';
    const { status, completionTier, rawStatus } = parseCompletion(
      pick(row, ['Status', 'State', 'Progress']),
      file
    );
    const hoursPlayed = parseHours(
      pick(row, ['Hours', 'Hours Played', 'Playtime', 'Time Played'])
    );
    const completedDate = parseDateToIso(
      pick(row, [
        'Completed Date',
        'Competed Date',
        'Date Completed',
        'Date Finished',
        'Finished',
        'Date',
      ])
    );
    const releaseYearRaw = pick(row, ['Release Year', 'Year']);
    const releaseYear = releaseYearRaw ? Number(releaseYearRaw) : undefined;
    const hltbMain = pick(row, ['HLTB', 'HLTB Main', 'Main Story', 'Length']);
    const priority = pick(row, ['Priority', 'Tier', 'Rank']);
    const ratingRaw = pick(row, ['Rating', 'Score', 'Avg Rating', 'Metacritic']);
    const rating = ratingRaw !== '' ? Number(ratingRaw) : undefined;
    const top10Raw = pick(row, ['Top 10', 'Top 10 Rank', 'Top10']);
    const top10Rank = top10Raw !== '' ? Number(top10Raw) || top10Raw : undefined;
    const cover = pick(row, ['Cover', 'Image', 'Cover URL', 'Art']);

    allGames.push({
      id: `csv-${idCounter++}`,
      title,
      ...(developer ? { developer } : {}),
      platform,
      genre,
      status,
      completionTier,
      rawStatus,
      hoursPlayed,
      ...(completedDate ? { completedDate } : {}),
      ...(releaseYear && Number.isFinite(releaseYear) ? { releaseYear } : {}),
      ...(hltbMain ? { hltbMain } : {}),
      ...(priority ? { priority } : {}),
      ...(rating !== undefined && Number.isFinite(rating)
        ? { rating, userRating: rating }
        : {}),
      ...(top10Rank !== undefined ? { top10Rank } : {}),
      ...(cover ? { cover } : {}),
      sourceSheet,
    });
  }

  console.log(`Parsed ${rows.length} rows from ${file}`);
}

const output = `// Auto-generated by scripts/import-csv.mjs on ${new Date().toISOString()}
// Source: ${csvFiles.length} CSV file(s), ${allGames.length} game entries.

export const importedGames = ${JSON.stringify(allGames, null, 2)};
`;

fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
fs.writeFileSync(OUTPUT_FILE, output, 'utf8');
console.log(`\nWrote ${allGames.length} games to src/data/importedGames.js`);