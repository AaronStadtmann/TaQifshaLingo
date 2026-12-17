import { describe, expect, it } from 'vitest';
import {
  NO_FILTERS,
  activeFilterCount,
  buildRows,
  compareText,
  filterRows,
  matchScore,
  normalizeQuery,
  type FilterContext,
  type TableWord,
  type TopicLike,
} from './search';

const ex = { de: 'x', gj: 'x', st: 'x', to: 'x' };
const word = (id: string, topicId: string, de: string, gj: string, st: string, to = st, extra: Partial<TableWord> = {}): TableWord => ({
  id,
  topicId,
  de,
  gj,
  st,
  to,
  pos: 'nomen',
  example: ex,
  coach: 'c',
  ...extra,
});

const topics: TopicLike[] = [
  { id: 'begruessung', title: 'Begrüßung', level: 1 },
  { id: 'essen', title: 'Essen', level: 1 },
  { id: 'werte', title: 'Werte', level: 2 },
];

const words: TableWord[] = [
  word('essen-001', 'essen', 'das Brot', 'buk', 'bukë'),
  word('essen-002', 'essen', 'der Tee', 'çaj', 'çaj', 'çaj', { pos: 'nomen' }),
  word('begruessung-001', 'begruessung', 'Wie geht es dir?', 'Qysh je?', 'Si je?', 'Si je, mor?', { pos: 'ausdruck' }),
  word('werte-001', 'werte', 'Ehrenwort', 'besë', 'besë', 'besë', { alt: { gj: ['bes'] } }),
  word('eigen-1', 'eigene', 'Straße', 'rrugë', 'rrugë', 'rrugë', { custom: true }),
  word('eigen-2', 'essen', 'Pita', 'pite', 'pite', 'pite', { custom: true }),
];

const ctx = (learned: string[] = [], started: string[] = [], wrong: string[] = []): FilterContext => ({
  learnState: (id) => (learned.includes(id) ? 'learned' : started.includes(id) ? 'started' : 'new'),
  oftenWrong: new Set(wrong),
});

describe('normalizeQuery', () => {
  it('entfernt ë, ç, Satzzeichen und Groß/Klein', () => {
    expect(normalizeQuery('  Çaj, Bukë! ')).toBe('caj buke');
  });
  it('macht aus ß ein ss', () => {
    expect(normalizeQuery('Straße')).toBe('strasse');
  });
});

describe('buildRows', () => {
  const rows = buildRows(words, topics);

  it('ordnet nach Lernpfad, eigene Wörter ohne Thema ganz hinten', () => {
    expect(rows.map((r) => r.word.id)).toEqual([
      'begruessung-001',
      'essen-001',
      'essen-002',
      'eigen-2',
      'werte-001',
      'eigen-1',
    ]);
    expect(rows.map((r) => r.index)).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it('setzt Thema, Niveau und den Titel für eigene Wörter', () => {
    const own = rows.find((r) => r.word.id === 'eigen-1')!;
    expect(own.topicTitle).toBe('Eigene Wörter');
    expect(own.level).toBeNull();
    const pita = rows.find((r) => r.word.id === 'eigen-2')!;
    expect(pita.topicTitle).toBe('Essen');
    expect(pita.level).toBe(1);
  });

  it('nimmt Alternativen in den Suchschlüssel auf', () => {
    const besa = rows.find((r) => r.word.id === 'werte-001')!;
    expect(besa.fields).toContain('bes');
  });
});

describe('matchScore', () => {
  const rows = buildRows(words, topics);
  const tea = rows.find((r) => r.word.id === 'essen-002')!;
  const qysh = rows.find((r) => r.word.id === 'begruessung-001')!;

  it('findet ç auch ohne Sonderzeichen', () => {
    expect(matchScore(tea, 'caj')).toBe(0);
  });
  it('bewertet Anfang besser als Mitte', () => {
    expect(matchScore(qysh, 'qysh')).toBe(1);
    expect(matchScore(qysh, 'je')).toBe(2);
    expect(matchScore(qysh, 'ys')).toBe(3);
  });
  it('verlangt alle Suchwörter', () => {
    expect(matchScore(qysh, 'si mor')).toBeGreaterThanOrEqual(0);
    expect(matchScore(qysh, 'si brot')).toBe(-1);
  });
});

describe('filterRows', () => {
  const rows = buildRows(words, topics);
  const ids = (q: string, f = NO_FILTERS, c = ctx()) => filterRows(rows, q, f, c).map((r) => r.word.id);

  it('lässt ohne Suche und Filter alles in Lernpfad-Reihenfolge', () => {
    expect(ids('')).toHaveLength(words.length);
  });
  it('sucht Deutsch und Albanisch, ohne ë', () => {
    expect(ids('buke')).toEqual(['essen-001']);
    expect(ids('brot')).toEqual(['essen-001']);
    expect(ids('rruge')).toEqual(['eigen-1']);
  });
  it('stellt genaue Treffer nach oben', () => {
    const r = filterRows(
      buildRows([word('a-1', 'essen', 'Teekanne', 'çajnik', 'çajnik'), word('a-2', 'essen', 'Tee', 'çaj', 'çaj')], topics),
      'caj',
      NO_FILTERS,
      ctx(),
    );
    expect(r.map((x) => x.word.id)).toEqual(['a-2', 'a-1']);
  });
  it('filtert nach Niveau, Thema, Wortart und eigenen Wörtern', () => {
    expect(ids('', { ...NO_FILTERS, level: 2 })).toEqual(['werte-001']);
    expect(ids('', { ...NO_FILTERS, topicId: 'essen' })).toEqual(['essen-001', 'essen-002', 'eigen-2']);
    expect(ids('', { ...NO_FILTERS, pos: 'ausdruck' })).toEqual(['begruessung-001']);
    expect(ids('', { ...NO_FILTERS, custom: true })).toEqual(['eigen-2', 'eigen-1']);
  });
  it('filtert „noch nicht gelernt“ und „oft falsch“', () => {
    const c = ctx(['essen-001'], ['essen-002'], ['essen-002']);
    expect(ids('', { ...NO_FILTERS, notLearned: true }, c)).not.toContain('essen-001');
    expect(ids('', { ...NO_FILTERS, notLearned: true }, c)).toContain('essen-002');
    expect(ids('', { ...NO_FILTERS, oftenWrong: true }, c)).toEqual(['essen-002']);
  });
});

describe('activeFilterCount', () => {
  it('zählt gesetzte Filter', () => {
    expect(activeFilterCount(NO_FILTERS)).toBe(0);
    expect(activeFilterCount({ ...NO_FILTERS, level: 1, custom: true, pos: 'verb' })).toBe(3);
  });
});

describe('compareText', () => {
  it('sortiert albanisch: ç nach c, ë nach e', () => {
    const list = ['ëndërr', 'çaj', 'det', 'cep', 'emër'].sort((a, b) => compareText(a, b, 'sq'));
    expect(list.indexOf('çaj')).toBeGreaterThan(list.indexOf('cep'));
    expect(list.indexOf('ëndërr')).toBeGreaterThan(list.indexOf('det'));
  });
  it('ignoriert Groß/Klein im Deutschen', () => {
    expect(compareText('apfel', 'Apfel', 'de')).toBe(0);
  });
});
