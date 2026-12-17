import { describe, expect, it } from 'vitest';
import { weekKey } from '@/lib/date';
import { availableChallenges, challengeForGame, challengeForWeek, CHALLENGES, daysLeft, daysLeftLabel, weeklyStatus } from './weekly';

describe('challengeForWeek', () => {
  it('wechselt jede Woche reihum', () => {
    const weeks = ['2026-12-14', '2026-12-21', '2026-12-28', '2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25'];
    const ids = weeks.map((w) => challengeForWeek(w).id);
    expect(new Set(ids.slice(0, 6)).size).toBe(6);
    expect(ids[6]).toBe(ids[0]);
  });

  it('ist für jeden Tag derselben Woche gleich', () => {
    const mon = weekKey(new Date(2026, 11, 14));
    const sun = weekKey(new Date(2026, 11, 20));
    expect(mon).toBe(sun);
    expect(challengeForWeek(mon)).toBe(challengeForWeek(sun));
  });

  it('lässt Sprichwörter weg, wenn es keine gibt', () => {
    expect(availableChallenges(0).some((c) => c.gameId === 'sprichwort-puzzle')).toBe(false);
    expect(availableChallenges(10)).toHaveLength(CHALLENGES.length);
  });

  it('zählt nur für das Spiel der Woche', () => {
    const week = '2026-12-14';
    const c = challengeForWeek(week);
    expect(challengeForGame(week, c.gameId)).toBe(c);
    const other = CHALLENGES.find((x) => x.gameId !== c.gameId)!;
    expect(challengeForGame(week, other.gameId)).toBeUndefined();
  });
});

describe('weeklyStatus', () => {
  const c = CHALLENGES[0];
  it('liest den Fortschritt der aktuellen Woche', () => {
    expect(weeklyStatus({ week: '2026-12-14', progress: { [c.id]: 25 }, done: [] }, '2026-12-14', c)).toEqual({
      progress: 25,
      done: false,
      fraction: 0.5,
    });
  });
  it('ignoriert alte Wochen und erkennt erledigte', () => {
    expect(weeklyStatus({ week: '2026-12-07', progress: { [c.id]: 60 }, done: [c.id] }, '2026-12-14', c).progress).toBe(0);
    expect(weeklyStatus({ week: '2026-12-14', progress: { [c.id]: 60 }, done: [] }, '2026-12-14', c)).toMatchObject({
      done: true,
      fraction: 1,
    });
  });
  it('zählt die Tage bis Sonntag', () => {
    expect(daysLeft('2026-12-14', '2026-12-14')).toBe(7);
    expect(daysLeft('2026-12-20', '2026-12-14')).toBe(1);
    expect(daysLeftLabel(1)).toBe('Heute letzter Tag');
    expect(daysLeftLabel(4)).toBe('Noch 4 Tage');
  });
});
