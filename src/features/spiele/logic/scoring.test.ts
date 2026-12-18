import { describe, expect, it } from 'vitest';
import { buildPoints, formatClock, GAME_IDS, isGameId, memoryScore, xpForGame, XP_CAP } from './scoring';

describe('xpForGame', () => {
  it('gibt höchstens 15 XP und nichts für 0 Punkte', () => {
    for (const id of GAME_IDS) {
      expect(xpForGame(id, 0)).toBe(0);
      expect(xpForGame(id, 1)).toBeGreaterThan(0);
      expect(xpForGame(id, 10_000)).toBe(XP_CAP);
    }
  });

  it('steigt mit den Punkten', () => {
    expect(xpForGame('blitzrunde', 10)).toBeLessThan(xpForGame('blitzrunde', 20));
    expect(xpForGame('blitzrunde', 30)).toBe(15);
    expect(xpForGame('kafja-e-baces', 20)).toBe(15);
    expect(xpForGame('wortbaumeister', 80)).toBe(15);
    expect(xpForGame('sprichwort-puzzle', 50)).toBe(15);
    expect(xpForGame('memory', 100)).toBe(15);
  });
});

describe('memoryScore', () => {
  it('gibt 100 für ein perfektes, schnelles Spiel', () => {
    expect(memoryScore(6, 15)).toBe(100);
  });
  it('zieht für Züge und Zeit ab, mindestens 10', () => {
    expect(memoryScore(10, 20)).toBe(80);
    expect(memoryScore(6, 30)).toBe(95);
    expect(memoryScore(60, 600)).toBe(10);
  });
});

describe('Hilfen', () => {
  it('Wortbaumeister-Punkte', () => {
    expect(buildPoints(0, false)).toBe(10);
    expect(buildPoints(2, false)).toBe(5);
    expect(buildPoints(0, true)).toBe(0);
  });
  it('formatClock', () => {
    expect(formatClock(60_000)).toBe('1:00');
    expect(formatClock(9_100)).toBe('0:10');
    expect(formatClock(-5)).toBe('0:00');
  });
  it('isGameId', () => {
    expect(isGameId('memory')).toBe(true);
    expect(isGameId('schach')).toBe(false);
    expect(isGameId(undefined)).toBe(false);
  });
});
