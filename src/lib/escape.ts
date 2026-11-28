export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function inflate(rect: Rect, by: number): Rect {
  return { x: rect.x - by, y: rect.y - by, width: rect.width + by * 2, height: rect.height + by * 2 };
}

export function overlapArea(a: Rect, b: Rect): number {
  const w = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

export interface EscapeOptions {
  /** Area the button must stay within. */
  bounds: Rect;
  /** Button size. */
  size: { width: number; height: number };
  /** Rectangles the button must not cover (NO button, messages, …). */
  obstacles: Rect[];
  /** Current top-left of the button. */
  current: { x: number; y: number };
  /** Minimum travel so the escape is clearly visible. */
  minDistance: number;
  padding?: number;
  attempts?: number;
  random?: () => number;
}

/**
 * Picks a random top-left position for the escaping button that stays fully
 * inside `bounds`, avoids every obstacle and moves far enough to be noticed.
 * Falls back to the candidate with the least overlap when space is tight.
 */
export function pickEscapePosition(opts: EscapeOptions): { x: number; y: number } {
  const { bounds, size, obstacles, current, minDistance, padding = 12, attempts = 80, random = Math.random } = opts;
  const minX = bounds.x + padding;
  const minY = bounds.y + padding;
  const maxX = Math.max(minX, bounds.x + bounds.width - size.width - padding);
  const maxY = Math.max(minY, bounds.y + bounds.height - size.height - padding);

  let best = { x: clamp(current.x, minX, maxX), y: clamp(current.y, minY, maxY) };
  let bestScore = Number.POSITIVE_INFINITY;

  for (let i = 0; i < attempts; i++) {
    const x = minX + random() * (maxX - minX);
    const y = minY + random() * (maxY - minY);
    const candidate: Rect = { x, y, width: size.width, height: size.height };
    const overlap = obstacles.reduce((sum, o) => sum + overlapArea(candidate, o), 0);
    const distance = Math.hypot(x - current.x, y - current.y);
    const tooClose = distance < minDistance ? minDistance - distance : 0;
    if (overlap === 0 && tooClose === 0) return { x, y };
    const score = overlap * 10 + tooClose;
    if (score < bestScore) {
      bestScore = score;
      best = { x, y };
    }
  }
  return best;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
