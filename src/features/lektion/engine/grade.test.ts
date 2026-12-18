import { describe, expect, it } from 'vitest';
import { fixtureTopic } from './fixture';
import { clozeTarget, grade, gradeFlashcard, gradePairs, isReady, needsRetry } from './grade';
import type { BuildStep, ChoiceStep, ClozeStep, DialectStep, DialogChoiceStep, PairsStep } from './types';

const words = fixtureTopic.words;
const [kafe, caj, uj] = words;
const shku = words[8];

const cloze = (i: number, input: 'tiles' | 'typing', tiles: string[] = []): ClozeStep => ({
  kind: 'cloze',
  id: `c${i}`,
  cloze: fixtureTopic.cloze[i],
  input,
  tiles,
});

describe('isReady', () => {
  it('gibt „Prüfen“ erst mit einer Antwort frei', () => {
    const c = cloze(1, 'typing');
    expect(isReady(c, undefined)).toBe(false);
    expect(isReady(c, { kind: 'text', value: '  ' })).toBe(false);
    expect(isReady(c, { kind: 'text', value: 'çaj' })).toBe(true);
    const choice: ChoiceStep = { kind: 'choice', id: 'x', direction: 'sq-de', word: kafe, options: [kafe, caj] };
    expect(isReady(choice, { kind: 'index', value: 1 })).toBe(true);
    expect(isReady({ kind: 'intro', id: 'i', word: kafe }, undefined)).toBe(true);
  });
});

describe('grade', () => {
  it('Auswahl: richtig und falsch', () => {
    const step: ChoiceStep = { kind: 'choice', id: 'x', direction: 'sq-de', word: kafe, options: [caj, kafe, uj] };
    expect(grade(step, { kind: 'index', value: 1 }, 'gj')).toMatchObject({ score: 1, verdict: 'correct', expected: 'Kaffee' });
    const r = grade(step, { kind: 'index', value: 0 }, 'gj');
    expect(r.score).toBe(0);
    expect(r.words).toEqual([{ id: kafe.id, correct: false }]);
  });

  it('Lückentext tippen: Tippfehler ohne ë zählt als richtig', () => {
    const r = grade(cloze(3, 'typing'), { kind: 'text', value: 'shume' }, 'st');
    expect(r.verdict).toBe('typo');
    expect(r.score).toBe(1);
  });

  it('Lückentext: Standard im Gjakova-Modus ist halb richtig, wenn es derselbe Satz ist', () => {
    const r = grade(cloze(3, 'typing'), { kind: 'text', value: 'shumë' }, 'gj');
    // „shumë“ vs. „shum“: in Gjakova nur End-ë-Unterschied → Tippfehler-Hinweis, zählt als richtig
    expect(r.score).toBe(1);
  });

  it('Lückentext: Antwort aus anderem Satzbau ist falsch, nicht „Dialekt“', () => {
    // gj: „Nesër kam ___ pi kafe.“ (me) – „do“ gehört zum Standard-Satz „Nesër ___ të pi kafe.“
    const target = clozeTarget(fixtureTopic.cloze[0], 'gj');
    expect(target.st).toBe('me');
    const r = grade(cloze(0, 'tiles', ['me', 'të', 'do']), { kind: 'text', value: 'do' }, 'gj');
    expect(r.verdict).toBe('wrong');
    expect(r.expected).toBe('me');
  });

  it('Satzbau: richtige Reihenfolge, Dialekt-Variante und falsch', () => {
    const s = fixtureTopic.sentences[2];
    const step: BuildStep = { kind: 'build', id: 'b', sentence: s, tiles: ['tash?', 'Çka', 'pin', 'po', 'tani?', 'Çfarë', 'pi'] };
    expect(grade(step, { kind: 'tiles', value: [1, 3, 2, 0] }, 'gj').verdict).toBe('correct');
    expect(grade(step, { kind: 'tiles', value: [5, 3, 6, 4] }, 'gj')).toMatchObject({ verdict: 'dialect', score: 0.5 });
    expect(grade(step, { kind: 'tiles', value: [0, 1, 2, 3] }, 'gj').verdict).toBe('wrong');
  });

  it('Dialekt-Wechsel: Ausgangsform als Falle bekommt einen Hinweis', () => {
    const step: DialectStep = {
      kind: 'dialect',
      id: 'd',
      item: shku,
      from: 'gj',
      to: 'st',
      options: ['të shkosh', 'me shku', 'të pish', 'të hash'],
      wordId: shku.id,
    };
    expect(grade(step, { kind: 'index', value: 0 }, 'gj')).toMatchObject({ score: 1, verdict: 'correct' });
    const trap = grade(step, { kind: 'index', value: 1 }, 'gj');
    expect(trap.verdict).toBe('wrong');
    expect(trap.hint).toContain('in Gjakova');
    expect(trap.hint).toContain('të shkosh');
  });

  it('Dialog: richtige Antwort', () => {
    const lines = fixtureTopic.dialog.lines;
    const step: DialogChoiceStep = { kind: 'dialog-choice', id: 'g', context: [lines[0]], answer: lines[1], options: [lines[3], lines[1], lines[5]] };
    expect(grade(step, { kind: 'index', value: 1 }, 'gj').score).toBe(1);
    expect(grade(step, { kind: 'index', value: 0 }, 'gj')).toMatchObject({ score: 0, expected: 'Ni makiato, ju lutem.' });
  });

  it('Karteikarte und Paare', () => {
    expect(gradeFlashcard(kafe.id, 0.5)).toMatchObject({ score: 0.5, verdict: 'unsure', words: [{ id: kafe.id, correct: true }] });
    expect(gradeFlashcard(kafe.id, 0).verdict).toBe('wrong');
    const pairs: PairsStep = { kind: 'pairs', id: 'p', words: [kafe, caj, uj], left: [], right: [] };
    expect(gradePairs(pairs, [], 0).score).toBe(1);
    const half = gradePairs(pairs, [caj.id], 1);
    expect(half.score).toBe(0.5);
    expect(half.words.find((w) => w.id === caj.id)?.correct).toBe(false);
    expect(gradePairs(pairs, [caj.id, uj.id], 3).score).toBe(0);
  });

  it('needsRetry: nur falsche Erstversuche kommen wieder', () => {
    const c = cloze(1, 'typing');
    expect(needsRetry(c, { score: 0, verdict: 'wrong', words: [] })).toBe(true);
    expect(needsRetry(c, { score: 0.5, verdict: 'dialect', words: [] })).toBe(false);
    expect(needsRetry({ ...c, retry: true }, { score: 0, verdict: 'wrong', words: [] })).toBe(false);
  });
});
