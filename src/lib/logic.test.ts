import { describe, expect, it } from 'vitest';
import { computeLifetime, formatArrivalWindow, formatBirthdayDate, parseLocalDate } from './time';
import { overlapArea, pickEscapePosition } from './escape';
import { correctCount, hintSwap, isSolved, shuffledOrder, solvedOrder, swapCells } from './puzzle';
import { activateYes, initialYesChallenge, type YesChallengeState } from './forever';
import { pointInHeart } from './heart';

describe('lifetime counters', () => {
  it('counts whole years and months respecting the day of month', () => {
    const birth = parseLocalDate('2000-03-15T10:00');
    expect(computeLifetime(birth, parseLocalDate('2026-03-15T09:59'))).toMatchObject({ years: 25, months: 311 });
    expect(computeLifetime(birth, parseLocalDate('2026-03-15T10:00'))).toMatchObject({ years: 26, months: 312 });
  });

  it('handles month-end birthdays', () => {
    const birth = parseLocalDate('2000-01-31');
    expect(computeLifetime(birth, parseLocalDate('2000-02-29')).months).toBe(1);
    expect(computeLifetime(birth, parseLocalDate('2000-02-28')).months).toBe(0);
  });

  it('derives days, hours, minutes and seconds from elapsed time', () => {
    const birth = new Date(2020, 0, 1, 0, 0, 0);
    const now = new Date(birth.getTime() + 2 * 86_400_000 + 3 * 3_600_000 + 4 * 60_000 + 5_000);
    expect(computeLifetime(birth, now)).toEqual({
      years: 0,
      months: 0,
      days: 2,
      hours: 51,
      minutes: 51 * 60 + 4,
      seconds: (51 * 60 + 4) * 60 + 5,
    });
  });

  it('never goes negative', () => {
    const lt = computeLifetime(parseLocalDate('2030-01-01'), parseLocalDate('2026-01-01'));
    expect(Object.values(lt).every((v) => v === 0)).toBe(true);
  });

  it('formats the arrival window', () => {
    expect(formatArrivalWindow('2027-05', '2027-06')).toBe('May / June 2027');
    expect(formatArrivalWindow('2027-05', '2027-05')).toBe('May 2027');
  });

  it('formats her birthday in the celebration year for the ticket', () => {
    expect(formatBirthdayDate('1998-11-29T00:00', 2026)).toBe('Sun · 29 Nov 2026');
    expect(formatBirthdayDate('2000-02-29', 2028)).toBe('Tue · 29 Feb 2028');
  });
});

describe('YES button escape challenge', () => {
  it('escapes exactly five times and accepts on the sixth activation', () => {
    let state: YesChallengeState = initialYesChallenge;
    const results: string[] = [];
    for (let i = 0; i < 6; i++) {
      const next = activateYes(state, 5);
      state = next.state;
      results.push(next.result);
    }
    expect(results).toEqual(['escaped', 'escaped', 'escaped', 'escaped', 'became-final', 'accepted']);
    expect(state.phase).toBe('accepted');
    expect(activateYes(state, 5).result).toBe('ignored');
  });

  it('keeps the escaping button inside bounds and away from obstacles', () => {
    const bounds = { x: 0, y: 0, width: 390, height: 800 };
    const noButton = { x: 200, y: 600, width: 140, height: 60 };
    const message = { x: 20, y: 100, width: 350, height: 120 };
    for (let i = 0; i < 200; i++) {
      const pos = pickEscapePosition({
        bounds,
        size: { width: 140, height: 60 },
        obstacles: [noButton, message],
        current: { x: 40, y: 600 },
        minDistance: 120,
      });
      const rect = { ...pos, width: 140, height: 60 };
      expect(rect.x).toBeGreaterThanOrEqual(0);
      expect(rect.y).toBeGreaterThanOrEqual(0);
      expect(rect.x + rect.width).toBeLessThanOrEqual(390);
      expect(rect.y + rect.height).toBeLessThanOrEqual(800);
      expect(overlapArea(rect, noButton)).toBe(0);
      expect(overlapArea(rect, message)).toBe(0);
      expect(Math.hypot(pos.x - 40, pos.y - 600)).toBeGreaterThanOrEqual(120);
    }
  });
});

describe('photo puzzle', () => {
  it('shuffles into an unsolved permutation of every tile', () => {
    for (const size of [2, 3, 4]) {
      const order = shuffledOrder(size);
      expect([...order].sort((a, b) => a - b)).toEqual(solvedOrder(size));
      expect(isSolved(order)).toBe(false);
    }
  });

  it('is solvable by repeated hint swaps', () => {
    let order = shuffledOrder(4);
    let guard = 0;
    while (!isSolved(order) && guard++ < 32) {
      const hint = hintSwap(order)!;
      const before = correctCount(order);
      order = swapCells(order, hint.from, hint.to);
      expect(correctCount(order)).toBeGreaterThan(before);
    }
    expect(isSolved(order)).toBe(true);
    expect(hintSwap(order)).toBeNull();
  });
});

describe('heart collision', () => {
  it('detects points inside and outside the heart', () => {
    expect(pointInHeart(100, 100, 100, 100, 50)).toBe(true);
    expect(pointInHeart(100, 100 + 80, 100, 100, 50)).toBe(false);
    expect(pointInHeart(100 + 90, 100, 100, 100, 50)).toBe(false);
    // the dip between the two lobes is outside
    expect(pointInHeart(100, 100 - 48, 100, 100, 50)).toBe(false);
  });
});
