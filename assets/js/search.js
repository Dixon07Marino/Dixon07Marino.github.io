const TITLE_WEIGHT = 1;
const KEYWORD_WEIGHT = 0.7;
const WORD_BOUNDARIES = " -/.";

// One output character per input character, so indices map back onto the original title.
export function normalize(text) {
  return text
    .split("")
    .map((char) => char.normalize("NFD").charAt(0).toLowerCase().charAt(0))
    .join("");
}

const range = (start, length) => Array.from({ length }, (_, offset) => start + offset);
const isWordStart = (field, index) => index === 0 || WORD_BOUNDARIES.includes(field[index - 1]);

function findWordStart(field, token) {
  for (let index = 0; index < field.length; index++) {
    if (isWordStart(field, index) && field.startsWith(token, index)) return index;
  }
  return -1;
}

function matchSubsequence(field, token) {
  const indices = [];
  let from = 0;
  for (const char of token) {
    const index = field.indexOf(char, from);
    if (index === -1) return null;
    indices.push(index);
    from = index + 1;
  }
  let score = 10;
  indices.forEach((index, position) => {
    if (isWordStart(field, index)) score += 3;
    if (position > 0 && index === indices[position - 1] + 1) score += 2;
  });
  const skipped = indices.at(-1) - indices[0] + 1 - token.length;
  return { score: Math.min(50, Math.max(1, score - skipped * 0.5)), indices };
}

function matchField(field, token) {
  if (field.startsWith(token)) return { score: 100, indices: range(0, token.length) };
  const wordStart = findWordStart(field, token);
  if (wordStart !== -1) return { score: 80, indices: range(wordStart, token.length) };
  const anywhere = field.indexOf(token);
  if (anywhere !== -1) return { score: 60, indices: range(anywhere, token.length) };
  return matchSubsequence(field, token);
}

function scoreEntry(entry, tokens) {
  const title = normalize(entry.title);
  const keywords = entry.keywords.map(normalize);
  const matches = new Set();
  let total = 0;

  for (const token of tokens) {
    const titleHit = matchField(title, token);
    let best = titleHit ? titleHit.score * TITLE_WEIGHT : 0;
    for (const keyword of keywords) {
      const hit = matchField(keyword, token);
      if (hit) best = Math.max(best, hit.score * KEYWORD_WEIGHT);
    }
    if (best === 0) return null;
    total += best;
    titleHit?.indices.forEach((index) => matches.add(index));
  }
  return { entry, score: total, matches: [...matches].sort((a, b) => a - b) };
}

export function rank(entries, query) {
  const tokens = normalize(query).trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return entries.map((entry) => ({ entry, matches: [] }));
  return entries
    .map((entry) => scoreEntry(entry, tokens))
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);
}
