const ROMAN_TO_NUM = {
  i: '1',
  ii: '2',
  iii: '3',
  iv: '4',
  v: '5',
  vi: '6',
  vii: '7',
  viii: '8',
  ix: '9',
  x: '10',
};

function normalizeTitle(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[:\-–—]/g, ' ')
    .replace(
      /\b(hd|remastered|remake|definitive edition|game of the year|goty|complete edition|directors? cut|collection|anthology)\b/g,
      ' '
    )
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => ROMAN_TO_NUM[token] ?? token)
    .join(' ');
}

function extractNumbers(normTitle) {
  return normTitle.match(/\b\d+\b/g) || [];
}

function tokenize(normTitle) {
  return new Set(normTitle.split(' ').filter(Boolean));
}

function jaccardScore(a, b) {
  if (!a.size || !b.size) return 0;
  let shared = 0;
  for (const token of a) {
    if (b.has(token)) shared += 1;
  }
  return shared / new Set([...a, ...b]).size;
}

function hasCompatibleNumbers(entryNums, candidateNums) {
  if (entryNums.length === 0 && candidateNums.length === 0) return true;
  if (entryNums.length !== candidateNums.length) return false;
  return entryNums.every((num, idx) => num === candidateNums[idx]);
}

export function matchIgnGames(ignList = [], games = []) {
  if (!Array.isArray(ignList)) return [];
  if (!Array.isArray(games) || games.length === 0) {
    return ignList.map((entry) => ({
      ...entry,
      matchedGame: null,
      matchConfidence: 'none',
      completed: Boolean(entry?.completed),
    }));
  }

  const byExactNorm = new Map();
  const indexedGames = games.map((game) => {
    const norm = normalizeTitle(game?.title);
    const numbers = extractNumbers(norm);
    const tokens = tokenize(norm);
    const year = Number(game?.releaseYear || game?.year) || null;
    if (norm && !byExactNorm.has(norm)) {
      byExactNorm.set(norm, game);
    }
    return { game, norm, numbers, tokens, year };
  });

  return ignList.map((entry) => {
    const entryNorm = normalizeTitle(entry?.title);
    const entryNums = extractNumbers(entryNorm);
    const entryYear = Number(entry?.year || entry?.releaseYear) || null;

    let matchedGame = byExactNorm.get(entryNorm) || null;
    let matchConfidence = matchedGame ? 'exact' : 'none';

    if (!matchedGame && entryNorm) {
      const entryTokens = tokenize(entryNorm);
      let bestCandidate = null;
      let bestScore = 0;

      for (const candidate of indexedGames) {
        if (!candidate.norm) continue;
        if (!hasCompatibleNumbers(entryNums, candidate.numbers)) continue;

        let score = jaccardScore(entryTokens, candidate.tokens);

        const shorter = Math.min(entryNorm.length, candidate.norm.length);
        if (
          shorter >= 10 &&
          (candidate.norm.includes(entryNorm) ||
            entryNorm.includes(candidate.norm))
        ) {
          score = Math.max(score, 0.82);
        }

        if (
          entryYear &&
          candidate.year &&
          Math.abs(entryYear - candidate.year) > 3
        ) {
          score -= 0.2;
        }

        if (score > bestScore) {
          bestScore = score;
          bestCandidate = candidate;
        }
      }

      if (bestCandidate && bestScore >= 0.8) {
        matchedGame = bestCandidate.game;
        matchConfidence = 'fuzzy';
      }
    }

    const completed =
      matchedGame?.status === 'completed' || Boolean(entry?.completed);

    const safeMatchedCover =
      matchConfidence === 'exact' ? matchedGame?.cover : '';
    const cover =
      entry?.cover || entry?.coverUrl || entry?.image || safeMatchedCover || '';

    return {
      ...entry,
      cover,
      matchedGame,
      matchConfidence,
      completed,
    };
  });
}