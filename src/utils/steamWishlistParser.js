export function normalizeWishlistTitle(title) {
    return String(title || '')
      .toLowerCase()
      .replace(/[®™©]/g, '')
      .replace(/[’']/g, "'")
      .replace(/[–—]/g, '-')
      .replace(/\s+/g, ' ')
      .trim();
  }
  
  export function slugifyWishlistTitle(title) {
    return normalizeWishlistTitle(title)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  
  export function parseSteamWishlistText(rawText = '') {
    const seen = new Set();
    const items = [];
  
    for (const rawLine of String(rawText || '').split(/\r?\n/)) {
      const title = rawLine.trim();
      if (!title) continue;
  
      const norm = normalizeWishlistTitle(title);
      if (!norm || seen.has(norm)) continue;
      seen.add(norm);
  
      items.push({
        id: `steam-wl-${slugifyWishlistTitle(title)}`,
        title,
        normalizedTitle: norm,
        platform: 'Steam',
        status: 'wishlist',
        priority: 'medium',
        source: 'steam-wishlist',
        cover: '',
      });
    }
  
    return items;
  }
  
  export function partitionWishlistAgainstLibrary(wishlistItems = [], libraryGames = []) {
    const libraryByNorm = new Map();
    for (const game of libraryGames) {
      const norm = normalizeWishlistTitle(game?.title);
      if (norm && !libraryByNorm.has(norm)) {
        libraryByNorm.set(norm, game);
      }
    }
  
    const newItems = [];
    const alreadyInLibrary = [];
  
    for (const item of wishlistItems) {
      const existing = libraryByNorm.get(item.normalizedTitle);
      if (existing) {
        alreadyInLibrary.push({ ...item, existingGame: existing });
      } else {
        newItems.push(item);
      }
    }
  
    return { newItems, alreadyInLibrary };
  }