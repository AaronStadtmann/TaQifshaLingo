import { describe, expect, it } from 'vitest';
import { fixtureTopic } from './fixture';
import { advance, applyResult, currentStep, flowSummary, initFlow, isFinished, progress } from './flow';
import type { ChoiceStep, IntroStep, Step } from './types';

const [kafe, caj, uj] = fixtureTopic.words;
const intro: IntroStep = { kind: 'intro', id: 'i1', word: kafe };
const q1: ChoiceStep = { kind: 'choice', id: 'q1', direction: 'sq-de', word: kafe, options: [kafe, caj] };
const q2: ChoiceStep = { kind: 'choice', id: 'q2', direction: 'de-sq', word: uj, options: [uj, caj] };
const steps: Step[] = [intro, q1, q2];

const ok = (id: string) => ({ score: 1, verdict: 'correct' as const, words: [{ id, correct: true }] });
const bad = (id: string) => ({ score: 0, verdict: 'wrong' as const, words: [{ id, correct: false }] });

describe('Lektionsablauf', () => {
  it('läuft durch alle Schritte', () => {
    let s = initFlow(steps);
    expect(currentStep(s)).toBe(intro);
    s = advance(applyResult(s, { score: 1, verdict: 'correct', words: [] }));
    s = advance(applyResult(s, ok(kafe.id)));
    s = advance(applyResult(s, ok(uj.id)));
    expect(isFinished(s)).toBe(true);
    expect(flowSummary(s)).toEqual({ total: 2, mistakes: 0, accuracy: 1 });
    expect(progress(s)).toBe(1);
  });

  it('falsche Aufgaben kommen am Ende genau einmal wieder und zählen nur beim ersten Versuch', () => {
    let s = initFlow(steps);
    s = advance(applyResult(s, { score: 1, verdict: 'correct', words: [] }));
    s = applyResult(s, bad(kafe.id));
    expect(s.queue).toHaveLength(4);
    expect(s.pending?.verdict).toBe('wrong');
    s = advance(s);
    s = advance(applyResult(s, ok(uj.id)));
    const retry = currentStep(s)!;
    expect(retry.retry).toBe(true);
    expect(retry.kind).toBe('choice');
    // auch beim zweiten Mal falsch: keine weitere Wiederholung
    s = applyResult(s, bad(kafe.id));
    expect(s.queue).toHaveLength(4);
    s = advance(s);
    expect(isFinished(s)).toBe(true);
    expect(flowSummary(s)).toEqual({ total: 2, mistakes: 1, accuracy: 0.5 });
    expect(s.wrongWordIds).toEqual([kafe.id]);
  });

  it('Einführungen zählen nicht in die Genauigkeit', () => {
    let s = initFlow([intro]);
    s = advance(applyResult(s, { score: 1, verdict: 'correct', words: [] }));
    expect(flowSummary(s).total).toBe(0);
  });
});
