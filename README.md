# Sudoku Lab

A Sudoku generator, solver and playable board. No libraries.

![Sudoku Lab](docs/screenshots/board.png)

## How it works
- **Solver.** Backtracking that always picks the cell with the fewest candidates.
- **Generator.** Fills a full grid from a seeded random source, then removes clues one at a time and keeps each removal only if the puzzle still has exactly one solution. Easy, medium and hard stop at 40, 32 and 27 clues.
- **Seeds.** The same seed and level always give the same puzzle.
- **Hints.** Looks for a cell with one possible digit, then for a digit that fits only one cell in a row, column or box, and explains which.

## Tests
Cover parsing, peers, candidates, clash detection, the classic puzzle, dead ends, uniqueness and repeatability of generated puzzles, clue counts and hints.

## Run
```
npm test
npm start   # http://localhost:8801
```
Click a cell and type a digit, or use the pad. Arrow keys move.
