/** order[cellIndex] = tileId. Solved when order[i] === i for every cell. */
export type PuzzleOrder = number[];

export function solvedOrder(size: number): PuzzleOrder {
  return Array.from({ length: size * size }, (_, i) => i);
}

export function isSolved(order: PuzzleOrder): boolean {
  return order.every((tile, cell) => tile === cell);
}

export function correctCount(order: PuzzleOrder): number {
  return order.reduce((n, tile, cell) => n + (tile === cell ? 1 : 0), 0);
}

/** Fisher–Yates shuffle that guarantees at least half the tiles start misplaced. */
export function shuffledOrder(size: number, random: () => number = Math.random): PuzzleOrder {
  const total = size * size;
  const minMisplaced = Math.max(2, Math.ceil(total / 2));
  for (let attempt = 0; attempt < 100; attempt++) {
    const order = solvedOrder(size);
    for (let i = total - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    if (total - correctCount(order) >= minMisplaced) return order;
  }
  // Deterministic fallback: rotate by one, every tile misplaced.
  return solvedOrder(size).map((_, i) => (i + 1) % total);
}

export function swapCells(order: PuzzleOrder, a: number, b: number): PuzzleOrder {
  if (a === b) return order;
  const next = [...order];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}

/** Hint: moves one misplaced tile into its home cell. */
export function hintSwap(order: PuzzleOrder): { from: number; to: number } | null {
  const tileHome = order.findIndex((tile, cell) => tile !== cell);
  if (tileHome === -1) return null;
  const from = order.indexOf(tileHome);
  return { from, to: tileHome };
}
