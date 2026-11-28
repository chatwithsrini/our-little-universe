/**
 * Classic parametric heart, normalized so the shape spans roughly [-1, 1]
 * with the point at the bottom (screen coordinates, y grows downward).
 */
export function heartPoint(t: number): { x: number; y: number } {
  const x = 16 * Math.sin(t) ** 3;
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return { x: x / 17, y: -y / 17 };
}

export const HEART_POLYGON: { x: number; y: number }[] = Array.from({ length: 72 }, (_, i) =>
  heartPoint((i / 72) * Math.PI * 2),
);

export function traceHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.beginPath();
  HEART_POLYGON.forEach((p, i) => {
    const x = cx + p.x * size;
    const y = cy + p.y * size;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
}

/** Point-in-heart test in screen space. `tolerance` scales the shape up slightly. */
export function pointInHeart(px: number, py: number, cx: number, cy: number, size: number, tolerance = 1.08): boolean {
  const x = (px - cx) / (size * tolerance);
  const y = (py - cy) / (size * tolerance);
  let inside = false;
  for (let i = 0, j = HEART_POLYGON.length - 1; i < HEART_POLYGON.length; j = i++) {
    const a = HEART_POLYGON[i];
    const b = HEART_POLYGON[j];
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/** SVG path for a heart in a 0..100 box. */
export const HEART_SVG_PATH =
  'M50 88 C 20 66, 4 48, 4 30 C 4 15, 15 5, 28 5 C 38 5, 46 11, 50 20 C 54 11, 62 5, 72 5 C 85 5, 96 15, 96 30 C 96 48, 80 66, 50 88 Z';
