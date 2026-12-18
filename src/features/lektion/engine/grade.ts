/**
 * Bewertung der Antworten (reine Funktionen).
 * Tippen: Dialekt-Erkennung und Tippfehler-Toleranz über checkAnswer, Kacheln über checkChoice.
 */
import type { Cloze, DialectKey } from '@/content/schema';
import { checkAnswer, checkChoice, DIALECT_NAME, type AnswerTarget } from '@/lib/answer';
import { clean, fold } from '@/lib/text';
import type { PairsStep, Response, Step, StepResult } from './types';

const DIALECTS: DialectKey[] = ['gj', 'st', 'to'];
const IN: Record<DialectKey, string> = { gj: 'in Gjakova', st: 'im Standard', to: 'im Tosk' };

/**
 * Ziel für einen Lückentext. Ein anderer Dialekt zählt nur als „Dialekt erkannt“, wenn dort derselbe Satz steht
 * (sonst passt dessen Antwort nicht in diesen Satz, z. B. „kam ___ pi“ vs. „___ të pi“).
 */
export function clozeTarget(c: Cloze, mode: DialectKey): AnswerTarget {
  const sameSentence = (d: DialectKey) => fold(c[d].text) === fold(c[mode].text);
  return {
    gj: sameSentence('gj') ? c.gj.answer : c[mode].answer,
    st: sameSentence('st') ? c.st.answer : c[mode].answer,
    to: sameSentence('to') ? c.to.answer : c[mode].answer,
  };
}

/** Ist eine Antwort vollständig genug, um „Prüfen“ freizugeben? */
export function isReady(step: Step, response: Response | undefined): boolean {
  switch (step.kind) {
    case 'intro':
    case 'grammar':
    case 'dialog-read':
      return true;
    case 'choice':
    case 'dialect':
    case 'dialog-choice':
      return response?.kind === 'index' && response.value >= 0;
    case 'cloze':
      return response?.kind === 'text' && response.value.trim().length > 0;
    case 'build':
      return response?.kind === 'tiles' && response.value.length > 0;
    default:
      return false;
  }
}

const wrong = (expected?: string, words: StepResult['words'] = []): StepResult => ({ score: 0, verdict: 'wrong', expected, words });

/** Bewertet eine Antwort. Karteikarten und Paare haben eigene Funktionen (gradeFlashcard, gradePairs). */
export function grade(step: Step, response: Response | undefined, mode: DialectKey): StepResult {
  switch (step.kind) {
    case 'choice': {
      const idx = response?.kind === 'index' ? response.value : -1;
      const ok = step.options[idx]?.id === step.word.id;
      const expected = step.direction === 'sq-de' ? step.word.de : step.word[mode];
      return {
        score: ok ? 1 : 0,
        verdict: ok ? 'correct' : 'wrong',
        expected,
        words: [{ id: step.word.id, correct: ok }],
      };
    }
    case 'cloze': {
      const value = response?.kind === 'text' ? response.value : '';
      const target = clozeTarget(step.cloze, mode);
      const res = step.input === 'tiles' ? checkChoice(value, target, mode) : checkAnswer(value, target, mode);
      return {
        score: res.score,
        verdict: res.verdict,
        expected: res.expected,
        hint: res.hint,
        words: step.wordId ? [{ id: step.wordId, correct: res.score >= 0.5 }] : [],
      };
    }
    case 'build': {
      const idx = response?.kind === 'tiles' ? response.value : [];
      const built = idx.map((i) => step.tiles[i]).join(' ');
      const expected = step.sentence[mode];
      if (clean(built) === clean(expected) || fold(built) === fold(expected)) {
        return { score: 1, verdict: 'correct', expected, words: [] };
      }
      for (const d of DIALECTS) {
        if (d === mode || fold(step.sentence[d]) === fold(expected)) continue;
        if (fold(built) === fold(step.sentence[d])) {
          return {
            score: 0.5,
            verdict: 'dialect',
            expected,
            hint: `Richtig ${IN[d]}. ${cap(IN[mode])} sagt man „${expected}“.`,
            words: [],
          };
        }
      }
      return wrong(expected);
    }
    case 'dialect': {
      const idx = response?.kind === 'index' ? response.value : -1;
      const chosen = step.options[idx] ?? '';
      const expected = step.item[step.to];
      const ok = clean(chosen) === clean(expected);
      const words = step.wordId ? [{ id: step.wordId, correct: ok }] : [];
      if (ok) return { score: 1, verdict: 'correct', expected, words };
      const isSource = clean(chosen) === clean(step.item[step.from]);
      return {
        score: 0,
        verdict: 'wrong',
        expected,
        hint: isSource
          ? `„${chosen}“ ist die Form ${IN[step.from]}. ${cap(IN[step.to])} sagt man „${expected}“.`
          : undefined,
        words,
      };
    }
    case 'dialog-choice': {
      const idx = response?.kind === 'index' ? response.value : -1;
      const chosen = step.options[idx];
      const ok = !!chosen && clean(chosen[mode]) === clean(step.answer[mode]);
      return { score: ok ? 1 : 0, verdict: ok ? 'correct' : 'wrong', expected: step.answer[mode], words: [] };
    }
    case 'intro':
    case 'grammar':
    case 'dialog-read':
      return { score: 1, verdict: 'correct', words: [] };
    case 'flashcard':
      return gradeFlashcard(step.word.id, 0);
    case 'pairs':
      return gradePairs(step, [], 0);
  }
}

/** Karteikarte: Selbstbewertung 1 = wusste ich, 0.5 = unsicher, 0 = nicht gewusst */
export function gradeFlashcard(wordId: string, rating: 0 | 0.5 | 1): StepResult {
  return {
    score: rating,
    verdict: rating === 1 ? 'correct' : rating === 0.5 ? 'unsure' : 'wrong',
    words: [{ id: wordId, correct: rating >= 0.5 }],
  };
}

/** Paare: 0 Fehler = richtig, 1–2 Fehler = halb, ab 3 Fehlern = falsch */
export function gradePairs(step: PairsStep, wrongIds: readonly string[], errors: number): StepResult {
  const score = errors === 0 ? 1 : errors <= 2 ? 0.5 : 0;
  return {
    score,
    verdict: score === 1 ? 'correct' : score === 0.5 ? 'unsure' : 'wrong',
    hint:
      errors === 0
        ? undefined
        : errors === 1
          ? 'Ein Paar war erst falsch verbunden.'
          : `${errors} Paare waren erst falsch verbunden.`,
    words: step.words.map((w) => ({ id: w.id, correct: !wrongIds.includes(w.id) })),
  };
}

/** Soll die Aufgabe am Ende der Lektion noch einmal kommen? */
export function needsRetry(step: Step, result: StepResult): boolean {
  return !step.retry && result.score === 0;
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export { DIALECT_NAME };
