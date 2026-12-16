export const GOL_ROWS = 7;
export const GOL_COLS = 14;

export type Grid = boolean[][];

/** Creates an empty GOL_ROWS x GOL_COLS grid seeded with an R-pentomino in the center. */
export const createInitialGrid = (): Grid => {
  const grid: Grid = Array.from({ length: GOL_ROWS }, () =>
    Array.from({ length: GOL_COLS }, () => false),
  );

  // Seed an R-pentomino near the center for rich evolution on a compact grid
  const seedCoords: [number, number][] = [
    [1, 8],
    [2, 6],
    [2, 8],
    [3, 7],
    [4, 7],
  ];

  for (const [r, c] of seedCoords) {
    if (r >= 0 && r < GOL_ROWS && c >= 0 && c < GOL_COLS) {
      grid[r][c] = true;
    }
  }

  return grid;
};

/** Counts the 8 surrounding live neighbors using toroidal wrap-around edges. */
export const countLiveNeighbors = (
  grid: Grid,
  row: number,
  col: number,
): number => {
  let count = 0;

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = (row + dr + GOL_ROWS) % GOL_ROWS;
      const nc = (col + dc + GOL_COLS) % GOL_COLS;
      if (grid[nr][nc]) count++;
    }
  }

  return count;
};

/** Computes the next generation according to Conway's Game of Life rules. */
export const stepGeneration = (grid: Grid): Grid =>
  grid.map((rowArr, r) =>
    rowArr.map((isAlive, c) => {
      const neighbors = countLiveNeighbors(grid, r, c);
      if (isAlive) {
        return neighbors === 2 || neighbors === 3;
      }
      return neighbors === 3;
    }),
  );

/** Returns a new grid with the target cell's alive state inverted. */
export const toggleCell = (grid: Grid, row: number, col: number): Grid =>
  grid.map((rowArr, r) =>
    r === row ? rowArr.map((cell, c) => (c === col ? !cell : cell)) : rowArr,
  );
