import { describe, expect, it } from 'vitest';
import type { DayLog } from '@/state/store';
import { backupFileName, freezeStatus, isDeleteConfirmation, weekChart } from './stats';

const log = (xp: number): DayLog => ({ xp, lessons: 0, answers: 0, correct: 0 });

describe('weekChart', () => {
  // 17.12.2026 ist ein Donnerstag
  const today = '2026-12-17';

  it('liefert 7 Tage, ältester zuerst, heute zuletzt, mit Wochentagen', () => {
    const c = weekChart({}, 20, [], today);
    expect(c.bars.map((b) => b.key)).toEqual([
      '2026-12-11',
      '2026-12-12',
      '2026-12-13',
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
    ]);
    expect(c.bars.map((b) => b.label)).toEqual(['Fr', 'Sa', 'So', 'Mo', 'Di', 'Mi', 'Do']);
    expect(c.bars.at(-1)?.today).toBe(true);
    expect(c.bars.filter((b) => b.today)).toHaveLength(1);
  });

  it('skaliert mindestens bis zum Tagesziel', () => {
    const c = weekChart({ '2026-12-17': log(10) }, 20, [], today);
    expect(c.max).toBe(20);
    expect(c.goalRatio).toBe(1);
    expect(c.bars.at(-1)?.ratio).toBe(0.5);
    expect(c.bars.at(-1)?.reached).toBe(false);
  });

  it('skaliert auf den höchsten Tag, wenn er über dem Ziel liegt', () => {
    const c = weekChart({ '2026-12-16': log(40), '2026-12-17': log(20) }, 20, [], today);
    expect(c.max).toBe(40);
    expect(c.goalRatio).toBe(0.5);
    expect(c.bars.at(-2)?.ratio).toBe(1);
    expect(c.total).toBe(60);
    expect(c.daysReached).toBe(2);
  });

  it('ignoriert Tage außerhalb der Woche und markiert Frostschutz-Tage', () => {
    const c = weekChart({ '2026-12-01': log(99), '2026-12-15': log(5) }, 10, ['2026-12-14'], today);
    expect(c.total).toBe(5);
    expect(c.bars.find((b) => b.key === '2026-12-14')?.frozen).toBe(true);
    expect(c.bars.filter((b) => b.frozen)).toHaveLength(1);
  });

  it('funktioniert über den Monatswechsel', () => {
    const c = weekChart({}, 10, [], '2027-01-02');
    expect(c.bars[0].key).toBe('2026-12-27');
    expect(c.bars.at(-1)?.key).toBe('2027-01-02');
  });
});

describe('backupFileName', () => {
  it('nutzt das lokale Datum JJJJ-MM-TT', () => {
    expect(backupFileName(new Date(2026, 11, 7, 23, 30))).toBe('taqifshalingo-sicherung-2026-12-07.json');
  });
});

describe('isDeleteConfirmation', () => {
  it('akzeptiert „löschen“ in jeder Schreibung', () => {
    expect(isDeleteConfirmation('löschen')).toBe(true);
    expect(isDeleteConfirmation('  LÖSCHEN ')).toBe(true);
    expect(isDeleteConfirmation('loeschen')).toBe(true);
    expect(isDeleteConfirmation('lösch')).toBe(false);
    expect(isDeleteConfirmation('')).toBe(false);
  });
});

describe('freezeStatus', () => {
  it('sperrt bei vollem Vorrat oder zu wenig XP und nennt den Grund', () => {
    expect(freezeStatus(500, 2, 100, 2).canBuy).toBe(false);
    expect(freezeStatus(500, 2, 100, 2).reason).toContain('2 von 2');
    expect(freezeStatus(60, 0, 100, 2)).toEqual({ canBuy: false, reason: 'Dir fehlen noch 40 XP. Verfügbar: 60 XP.' });
    expect(freezeStatus(100, 1, 100, 2).canBuy).toBe(true);
  });
});
