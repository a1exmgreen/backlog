function parseCsvLine(line) {
    const out = [];
    let cur = '';
    let quoted = false;
  
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (quoted && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          quoted = !quoted;
        }
      } else if (ch === ',' && !quoted) {
        out.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out;
  }
  
  const norm = (v) => String(v || '').trim().toLowerCase();
  
  export function matchPlayingCsvToGames(csvText, games = []) {
    const lines = String(csvText || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
  
    if (lines.length < 2) return { matchedIds: [], unmatched: [] };
  
    const headers = parseCsvLine(lines[0]).map((h) => norm(h));
    const titleIdx = headers.indexOf('title');
    const platIdx = headers.indexOf('platform');
  
    const byTitlePlatform = new Map();
    const byTitle = new Map();
  
    for (const g of games) {
      const t = norm(g.title);
      const p = norm(g.platform);
      if (t && p && !byTitlePlatform.has(`${t}::${p}`)) {
        byTitlePlatform.set(`${t}::${p}`, g.id);
      }
      if (t && !byTitle.has(t)) {
        byTitle.set(t, g.id);
      }
    }
  
    const matchedIds = new Set();
    const unmatched = [];
  
    for (const line of lines.slice(1)) {
      const cols = parseCsvLine(line);
      const title = titleIdx >= 0 ? cols[titleIdx]?.trim() : cols[0]?.trim();
      const platform = platIdx >= 0 ? cols[platIdx]?.trim() : '';
      if (!title) continue;
  
      const id =
        (platform && byTitlePlatform.get(`${norm(title)}::${norm(platform)}`)) ||
        byTitle.get(norm(title));
  
      if (id) {
        matchedIds.add(id);
      } else {
        unmatched.push({ title, platform });
      }
    }
  
    return { matchedIds: [...matchedIds], unmatched };
  }