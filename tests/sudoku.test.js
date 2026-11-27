import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse, format, peers, candidates, conflicts, solve, countSolutions, generate, hint, rng, LEVELS } from '../src/sudoku.js';

const P = '53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79';
const S = '534678912672195348198342567859761423426853791713924856961537284287419635345286179';

test('parse and format round trip', () => {
  assert.equal(format(parse(P)), P);
  assert.equal(parse(P.replace(/\./g, '0')).length, 81);
  assert.throws(() => parse('123'));
});

test('every cell has 20 peers', () => {
  assert.ok(peers.every((p) => p.length === 20));
});

test('candidates exclude row, column and box', () => {
  const g = parse(P);
  assert.deepEqual(candidates(g, 2), [1, 2, 4]);
  assert.deepEqual(candidates(g, 0), []);
});

test('conflicts finds duplicates', () => {
  const g = parse(P); assert.deepEqual(conflicts(g), []);
  g[2] = 5;
  assert.deepEqual(conflicts(g), [0, 2]);
});

test('solves the classic puzzle', () => {
  assert.equal(format(solve(parse(P))), S);
  assert.equal(countSolutions(parse(P)), 1);
});

test('rejects broken grids and dead ends', () => {
  const g = parse(P); g[2] = 5;
  assert.equal(solve(g), null);
  const dead = Array(81).fill(0);
  for (let c = 0; c < 8; c++) dead[c] = c + 1;
  dead[17] = 9; // cell 8 now has no digit left
  assert.deepEqual(candidates(dead, 8), []);
  assert.equal(solve(dead), null);
  assert.equal(countSolutions(dead), 0);
});

test('empty grid has many solutions', () => {
  assert.equal(countSolutions(Array(81).fill(0), 2), 2);
});

test('seeded generator is repeatable and unique', () => {
  const a = generate(7, 'easy'), b = generate(7, 'easy');
  assert.deepEqual(a, b);
  assert.equal(countSolutions(a.puzzle), 1);
  assert.deepEqual(solve(a.puzzle), a.solution);
  assert.notDeepEqual(generate(8, 'easy').puzzle, a.puzzle);
});

test('levels control the number of clues', () => {
  const clues = (g) => g.filter(Boolean).length;
  const e = generate(3, 'easy'), m = generate(3, 'medium');
  assert.ok(clues(e.puzzle) <= LEVELS.easy + 1 && clues(e.puzzle) > clues(m.puzzle) - 1);
  assert.ok(clues(m.puzzle) >= LEVELS.medium);
});

test('hint gives a correct move', () => {
  const g = parse(P), h = hint(g), sol = solve(g);
  assert.equal(sol[h.cell], h.value);
  assert.ok(h.why.length > 5);
});


test('rng is deterministic', () => {
  const a = rng(5), b = rng(5);
  assert.equal(a(), b());
  assert.notEqual(rng(5)(), rng(6)());
});
