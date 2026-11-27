// A grid is an array of 81 numbers, 0 for empty, row by row.
export const parse = (s) => {
  const t = String(s).replace(/[.\-_]/g, '0').replace(/\s/g, '');
  if (!/^[0-9]{81}$/.test(t)) throw new Error('need 81 digits');
  return [...t].map(Number);
};
export const format = (g) => g.join('').replace(/0/g, '.');

const row = (i) => Math.floor(i / 9), col = (i) => i % 9, box = (i) => Math.floor(row(i) / 3) * 3 + Math.floor(col(i) / 3);
export const peers = Array.from({ length: 81 }, (_, i) => {
  const out = [];
  for (let j = 0; j < 81; j++) if (j !== i && (row(j) === row(i) || col(j) === col(i) || box(j) === box(i))) out.push(j);
  return out;
});

export function candidates(g, i) {
  if (g[i]) return [];
  const used = new Set(peers[i].map((p) => g[p]));
  return [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !used.has(n));
}

export function conflicts(g) {
  const bad = new Set();
  for (let i = 0; i < 81; i++) if (g[i]) for (const p of peers[i]) if (g[p] === g[i]) { bad.add(i); bad.add(p); }
  return [...bad].sort((a, b) => a - b);
}

function search(g, limit, rnd) {
  let best = -1, bestC = null;
  for (let i = 0; i < 81; i++) if (!g[i]) {
    const c = candidates(g, i);
    if (c.length === 0) return [];
    if (!bestC || c.length < bestC.length) { best = i; bestC = c; if (c.length === 1) break; }
  }
  if (best < 0) return [g.slice()];
  if (rnd) bestC = shuffle(bestC, rnd);
  const found = [];
  for (const n of bestC) {
    g[best] = n;
    found.push(...search(g, limit - found.length, rnd));
    g[best] = 0;
    if (found.length >= limit) break;
  }
  return found;
}

export function solve(g) { if (conflicts(g).length) return null; return search(g.slice(), 1)[0] ?? null; }
export function countSolutions(g, limit = 2) { if (conflicts(g).length) return 0; return search(g.slice(), limit).length; }

export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function shuffle(a, rnd) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export const LEVELS = { easy: 40, medium: 32, hard: 27 };

// Make a puzzle with exactly one solution: fill a grid, then remove clues while it stays unique.
export function generate(seed, level = 'medium') {
  const rnd = rng(seed);
  const full = search(Array(81).fill(0), 1, rnd)[0];
  const puzzle = full.slice(), target = LEVELS[level];
  let clues = 81;
  for (const i of shuffle([...Array(81).keys()], rnd)) {
    if (clues <= target) break;
    const keep = puzzle[i]; puzzle[i] = 0;
    if (countSolutions(puzzle, 2) !== 1) puzzle[i] = keep; else clues--;
  }
  return { puzzle, solution: full };
}

// Next logical step: a cell with one candidate, or a digit that fits only one cell of a unit.
export function hint(g) {
  for (let i = 0; i < 81; i++) { const c = candidates(g, i); if (c.length === 1) return { cell: i, value: c[0], why: 'only one digit fits this cell' }; }
  const units = [];
  for (let k = 0; k < 9; k++) {
    units.push({ name: `row ${k + 1}`, cells: [...Array(9).keys()].map((c) => k * 9 + c) });
    units.push({ name: `column ${k + 1}`, cells: [...Array(9).keys()].map((r) => r * 9 + k) });
    units.push({ name: `box ${k + 1}`, cells: [...Array(81).keys()].filter((i) => box(i) === k) });
  }
  for (const u of units) for (let n = 1; n <= 9; n++) {
    if (u.cells.some((i) => g[i] === n)) continue;
    const spots = u.cells.filter((i) => !g[i] && candidates(g, i).includes(n));
    if (spots.length === 1) return { cell: spots[0], value: n, why: `${n} can only go here in ${u.name}` };
  }
  return null;
}
