import { describe, expect, it } from 'vitest';
import type { StoredCard } from '@/state/srs';
import { State } from '@/state/srs';
import {
  buildSession,
  deckCandidates,
  deckHref,
  deckParam,
  deckStats,
  dueForecast,
  nextDueDate,
  parseDeck,
  pickSession,
  stateCounts,
  type DeckContext,
} from './deck';

const NOW = new Date(2026, 11, 17, 12, 0, 0);
const at = (hoursFromNow: number) => new Date(NOW.getTime() + hoursFromNow * 3_600_000).toISOString();

function card(due: string, state: number = State.Review, reps = 2): StoredCard {
  return { due, stability: 3, difficulty: 5, elapsed_days: 1, scheduled_days: 3, learning_steps: 0, reps, lapses: 0, state };
}

const topicWords: Record<string, string[]> = {
  cafe: ['cafe-001', 'cafe-002', 'cafe-003', 'cafe-004', 'cafe-005'],
  essen: ['essen-001', 'essen-002'],
};

function ctx(partial: Partial<DeckContext> = {}): DeckContext {
  const known = new Set([...Object.values(topicWords).flat(), 'mein-1', 'mein-2']);
  return {
    srs: {},
    wordStats: {},
    customWordIds: ['mein-1', 'mein-2'],
    topicWordIds: (id) => topicWords[id],
    exists: (id) => known.has(id),
    ...partial,
  };
}

describe('parseDeck', () => {
  it('liest die bekannten Stapel', () => {
    expect(parseDeck('due')).toEqual({ kind: 'due' });
    expect(parseDeck('wrong')).toEqual({ kind: 'wrong' });
    expect(parseDeck('custom')).toEqual({ kind: 'custom' });
    expect(parseDeck('topic:cafe')).toEqual({ kind: 'topic', topicId: 'cafe' });
  });
  it('fällt bei Unbekanntem auf „fällig“ zurück', () => {
    expect(parseDeck(null)).toEqual({ kind: 'due' });
    expect(parseDeck('topic:')).toEqual({ kind: 'due' });
    expect(parseDeck('quatsch')).toEqual({ kind: 'due' });
  });
  it('baut Parameter und Links zurück', () => {
    expect(deckParam({ kind: 'topic', topicId: 'cafe' })).toBe('topic:cafe');
    expect(deckHref({ kind: 'wrong' })).toBe('/wiederholung?deck=wrong');
    expect(parseDeck(decodeURIComponent(deckHref({ kind: 'topic', topicId: 'cafe' }).split('=')[1]))).toEqual({
      kind: 'topic',
      topicId: 'cafe',
    });
  });
});

describe('deckCandidates', () => {
  it('fällig: nur fällige, älteste zuerst, nur vorhandene Wörter', () => {
    const srs = {
      'cafe-001': card(at(-1)),
      'cafe-002': card(at(-48)),
      'cafe-003': card(at(5)),
      'geloescht-001': card(at(-100)),
    };
    expect(deckCandidates({ kind: 'due' }, ctx({ srs }), NOW)).toEqual(['cafe-002', 'cafe-001']);
  });

  it('oft falsch: mindestens 2 Fehler und über 40 %', () => {
    const wordStats = {
      'cafe-001': { seen: 4, wrong: 2 },
      'cafe-002': { seen: 10, wrong: 3 },
      'cafe-003': { seen: 3, wrong: 3 },
    };
    expect(deckCandidates({ kind: 'wrong' }, ctx({ wordStats }), NOW)).toEqual(['cafe-003', 'cafe-001']);
  });

  it('eigene Wörter und Themen', () => {
    expect(deckCandidates({ kind: 'custom' }, ctx(), NOW)).toEqual(['mein-1', 'mein-2']);
    expect(deckCandidates({ kind: 'topic', topicId: 'essen' }, ctx(), NOW)).toEqual(['essen-001', 'essen-002']);
    expect(deckCandidates({ kind: 'topic', topicId: 'gibtsnicht' }, ctx(), NOW)).toEqual([]);
  });
});

describe('pickSession', () => {
  it('fällige zuerst, dann neue, dann noch nicht fällige', () => {
    const srs = {
      'cafe-001': card(at(30)),
      'cafe-002': card(at(-2)),
      'cafe-004': card(at(-30)),
      'cafe-005': card(at(2)),
    };
    expect(pickSession(topicWords.cafe, srs, NOW)).toEqual(['cafe-004', 'cafe-002', 'cafe-003', 'cafe-005', 'cafe-001']);
  });

  it('begrenzt auf die Rundengröße', () => {
    const ids = Array.from({ length: 30 }, (_, i) => `w-${i}`);
    expect(pickSession(ids, {}, NOW, 20)).toHaveLength(20);
    expect(pickSession(ids, {}, NOW, 20)[0]).toBe('w-0');
  });

  it('buildSession verbindet Auswahl und Begrenzung', () => {
    const srs = { 'essen-002': card(at(-1)) };
    expect(buildSession({ kind: 'topic', topicId: 'essen' }, ctx({ srs }), NOW, 1)).toEqual(['essen-002']);
  });
});

describe('Statistik', () => {
  const srs = {
    a: card(at(-1), State.New, 0),
    b: card(at(1), State.Learning, 1),
    c: card(at(20), State.Relearning, 3),
    d: card(at(30), State.Review, 4),
    e: card(at(24 * 10), State.Review, 4),
  };

  it('zählt neu / im Lernen / sicher', () => {
    expect(stateCounts(srs)).toEqual({ neu: 1, lernen: 2, sicher: 2 });
  });

  it('7-Tage-Vorschau: Überfälliges zählt zu heute, später als 7 Tage fällt weg', () => {
    const f = dueForecast(srs, NOW, 7);
    expect(f).toHaveLength(7);
    expect(f[0].offset).toBe(0);
    // a (überfällig) und b (in 1 Std.) heute; c (in 20 Std.) und d (in 30 Std.) morgen; e erst in 10 Tagen
    expect(f[0].count).toBe(2);
    expect(f.reduce((s, d) => s + d.count, 0)).toBe(4);
  });

  it('nächste Fälligkeit liegt in der Zukunft', () => {
    expect(nextDueDate(srs, NOW)?.toISOString()).toBe(at(1));
    expect(nextDueDate({}, NOW)).toBeUndefined();
  });

  it('Stapel-Statistik', () => {
    expect(deckStats(['a', 'b', 'd', 'x'], srs, NOW)).toEqual({ total: 4, learned: 1, started: 3, due: 1 });
  });
});
