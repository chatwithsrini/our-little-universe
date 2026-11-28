/** Random item that avoids repeating the previous pick when possible. */
export function pickDifferent<T>(items: readonly T[], previous?: T): T {
  if (items.length <= 1) return items[0];
  let next = items[Math.floor(Math.random() * items.length)];
  while (next === previous) next = items[Math.floor(Math.random() * items.length)];
  return next;
}

export function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}
