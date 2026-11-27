import { generate, conflicts, hint, solve, peers } from './src/sudoku.js';

const $ = (id) => document.getElementById(id);
let puzzle, grid, solution, sel = 0;

function newGame() {
  const r = generate(+$('seed').value || 1, $('lvl').value);
  puzzle = r.puzzle; solution = r.solution; grid = puzzle.slice(); sel = puzzle.findIndex((v) => !v); $('msg').textContent = ''; draw();
}
function draw() {
  const bad = new Set(conflicts(grid)), v = grid[sel];
  $('board').innerHTML = grid.map((n, i) => {
    const cls = ['c', puzzle[i] ? 'g' : '', i === sel ? 's' : peers[sel].includes(i) ? 'p' : n && n === v ? 'same' : '', bad.has(i) ? 'bad' : ''].join(' ');
    return `<div class="${cls}" data-i="${i}">${n || ''}</div>`;
  }).join('');
  $('pad').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => `<button data-n="${n}">${n || '×'}</button>`).join('');
}
function put(n) { if (puzzle[sel]) return; grid[sel] = n; draw(); if (!grid.includes(0) && !conflicts(grid).length) $('msg').textContent = 'Solved. Nicely done.'; }
$('board').onclick = (e) => { const c = e.target.closest('.c'); if (c) { sel = +c.dataset.i; draw(); } };
$('pad').onclick = (e) => { const b = e.target.closest('button'); if (b) put(+b.dataset.n); };
document.onkeydown = (e) => {
  if (/^[0-9]$/.test(e.key)) put(+e.key); else if (e.key === 'Backspace') put(0);
  else { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -9, ArrowDown: 9 }[e.key]; if (d && sel + d >= 0 && sel + d < 81) { sel += d; draw(); } }
};
$('new').onclick = newGame;
$('hint').onclick = () => { const h = hint(grid); if (!h) { $('msg').textContent = 'No simple move left. Try Check.'; return; } sel = h.cell; $('msg').textContent = `Row ${Math.floor(h.cell / 9) + 1}, column ${(h.cell % 9) + 1} is ${h.value}: ${h.why}.`; draw(); };
$('check').onclick = () => { const bad = conflicts(grid), wrong = grid.filter((n, i) => n && n !== solution[i]).length; $('msg').textContent = bad.length ? `${bad.length} cells clash.` : wrong ? `No clashes, but ${wrong} digits are not part of the solution.` : 'Looks right so far.'; };
$('solve').onclick = () => { grid = solve(puzzle); $('msg').textContent = 'Solution shown.'; draw(); };
$('theme').onclick = () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'dark' ? '' : 'dark'; };
newGame(); window.__ready = true; window.__hint = () => $('hint').click();
