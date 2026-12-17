/**
 * Antwortprüfung mit Dialekt-Erkennung und Tippfehler-Toleranz.
 *
 *  correct  → genau richtig (Groß/Klein, Satzzeichen egal)
 *  typo     → richtig, aber ohne ë/ç, ohne End-ë oder mit einem kleinen Tippfehler (zählt als richtig, mit Hinweis)
 *  dialect  → richtig in einer anderen Form (z. B. Standard statt Gjakova): halb richtig, mit Hinweis
 *  wrong    → falsch
 */
import type { DialectKey } from '@/content/schema';
import { clean, fold, foldLoose, distance } from './text';

export type Verdict = 'correct' | 'typo' | 'dialect' | 'wrong';

export interface AnswerTarget {
  gj: string;
  st: string;
  to: string;
  alt?: Partial<Record<DialectKey, string[]>>;
}

export interface CheckResult {
  verdict: Verdict;
  /** 1 = richtig, 0.5 = halb richtig (Dialekt), 0 = falsch */
  score: number;
  /** die erwartete Antwort in der abgefragten Form */
  expected: string;
  /** bei verdict = dialect: in welcher Form die Antwort richtig gewesen wäre */
  matchedDialect?: DialectKey;
  /** kurzer deutscher Hinweis für die Feedback-Leiste */
  hint?: string;
}

export const DIALECT_NAME: Record<DialectKey, string> = { gj: 'Gjakova', st: 'Standard', to: 'Tosk' };
const DIALECT_IN: Record<DialectKey, string> = { gj: 'in Gjakova', st: 'im Standard', to: 'im Tosk' };

function accepted(target: AnswerTarget, d: DialectKey): string[] {
  return [target[d], ...(target.alt?.[d] ?? [])];
}

export function checkAnswer(input: string, target: AnswerTarget, mode: DialectKey): CheckResult {
  const expected = target[mode];
  const mine = accepted(target, mode);
  const inClean = clean(input);
  if (!inClean) return { verdict: 'wrong', score: 0, expected };

  if (mine.some((a) => clean(a) === inClean)) return { verdict: 'correct', score: 1, expected };

  const inFold = fold(input);
  if (mine.some((a) => fold(a) === inFold)) {
    return {
      verdict: 'typo',
      score: 1,
      expected,
      hint: `Richtig! Achte auf die Sonderzeichen: „${expected}“.`,
    };
  }

  const inLoose = foldLoose(input);
  if (mine.some((a) => foldLoose(a) === inLoose)) {
    return {
      verdict: 'typo',
      score: 1,
      expected,
      hint:
        mode === 'gj'
          ? `Richtig! In Gjakova schreibt man meist „${expected}“.`
          : `Richtig! Geschrieben wird es „${expected}“, mit End-ë.`,
    };
  }

  // Dialekt erkannt? (vor der Tippfehler-Toleranz, damit „do të shkoj“ nicht als Tippfehler durchgeht)
  for (const d of (['gj', 'st', 'to'] as DialectKey[]).filter((x) => x !== mode)) {
    const other = accepted(target, d);
    const sameAsMine = other.every((o) => mine.some((m) => foldLoose(m) === foldLoose(o)));
    if (sameAsMine) continue;
    if (other.some((o) => foldLoose(o) === inLoose)) {
      return {
        verdict: 'dialect',
        score: 0.5,
        expected,
        matchedDialect: d,
        hint: `Richtig ${DIALECT_IN[d]}. ${capitalize(DIALECT_IN[mode])} sagt man „${expected}“.`,
      };
    }
  }

  // Kleiner Tippfehler
  const tolerance = (len: number) => (len >= 12 ? 2 : len >= 5 ? 1 : 0);
  for (const a of mine) {
    const af = fold(a);
    if (distance(af, inFold) <= tolerance(af.length)) {
      return { verdict: 'typo', score: 1, expected, hint: `Fast perfekt, kleiner Tippfehler: „${expected}“.` };
    }
  }

  return { verdict: 'wrong', score: 0, expected };
}

/** Prüft eine gewählte Kachel / Option (kein Tippen): nur exakter Vergleich + Dialekt-Erkennung */
export function checkChoice(choice: string, target: AnswerTarget, mode: DialectKey): CheckResult {
  const expected = target[mode];
  if (accepted(target, mode).some((a) => clean(a) === clean(choice))) return { verdict: 'correct', score: 1, expected };
  for (const d of (['gj', 'st', 'to'] as DialectKey[]).filter((x) => x !== mode)) {
    if (clean(target[d]) === clean(choice) && clean(target[d]) !== clean(expected)) {
      return {
        verdict: 'dialect',
        score: 0.5,
        expected,
        matchedDialect: d,
        hint: `Richtig ${DIALECT_IN[d]}. ${capitalize(DIALECT_IN[mode])} sagt man „${expected}“.`,
      };
    }
  }
  return { verdict: 'wrong', score: 0, expected };
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
