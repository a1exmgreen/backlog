export function normalizeGameTitle(title = '') {
    return String(title)
      .toLowerCase()
      .replace(/\(.*?\)/g, '')
      .replace(/\b(special edition|remastered|definitive edition|game of the year|goty|enhanced edition|legendary edition)\b/g, '')
      .replace(/^the\s+/, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  
  export function matchIgnBinderEntries(ignList, games = []) {
    const normalizedGames = games.map((game) => ({
      ...game,
      _norm: normalizeGameTitle(game.title),
    }));
  
    return ignList.map((entry) => {
      const entryNorm = normalizeGameTitle(entry.title);
  
      const matchedGame =
        normalizedGames.find((g) => g._norm === entryNorm) ||
        normalizedGames.find(
          (g) =>
            entryNorm.length > 4 &&
            (g._norm.includes(entryNorm) || entryNorm.includes(g._norm))
        );
  
      const isPlayed = Boolean(
        matchedGame &&
          (matchedGame.status === 'completed' ||
            matchedGame.status === 'playing' ||
            matchedGame.played === true)
      );
  
      return {
        ...entry,
        matchedGame: matchedGame || null,
        isPlayed,
        isCompleted: matchedGame?.status === 'completed',
      };
    });
  }