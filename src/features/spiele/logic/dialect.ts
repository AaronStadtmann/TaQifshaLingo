/**
 * Blau oder Rot?: Ein Wort erscheint in seiner Gjakova-Form oder in seiner Standard-/Tosk-Form.
 * Nur Wörter, bei denen sich die Formen (per fold) unterscheiden, und nur Formen, die eindeutig
 * zu einer Seite gehören (auch nicht als Alternativ-Schreibweise der anderen Seite).
 */
import type { WordRef } from '@/content';
import type { DialectKey } from '@/content/schema';
import { fold } from '@/lib/text';
import { pick, shuffle } from '@/lib/random';
import { MAX_FORM_LENGTH } from './pool';

export interface DialectCandidate {
  word: WordRef;
  /** Formen, die gezeigt werden dürfen (gj und mindestens eine aus st/to) */
  prompts: DialectKey[];
}

export interface DialectQuestion {
  key: number;
  word: WordRef;
  shown: DialectKey;
  text: string;
  /** richtige Seite */
  side: 'gj' | 'st';
}

const forms = (w: WordRef, d: DialectKey) => [w[d], ...(w.alt?.[d] ?? [])].map(fold);

export function dialectCandidate(w: WordRef): DialectCandidate | null {
  if (w.pos === 'sprichwort' || w.pos === 'redewendung') return null;
  if ([w.gj, w.st, w.to].some((f) => f.trim().length > MAX_FORM_LENGTH)) return null;
  const gj = fold(w.gj);
  const st = fold(w.st);
  if (gj === st) return null;
  const gjSide = new Set(forms(w, 'gj'));
  const stSide = new Set([...forms(w, 'st'), ...forms(w, 'to')]);
  const prompts: DialectKey[] = [];
  if (!stSide.has(gj)) prompts.push('gj');
  if (!gjSide.has(st)) prompts.push('st');
  const to = fold(w.to);
  if (to !== st && !gjSide.has(to)) prompts.push('to');
  if (!prompts.includes('gj') || prompts.length < 2) return null;
  return { word: w, prompts };
}

export function dialectCandidates(words: readonly WordRef[]): DialectCandidate[] {
  const seen = new Set<string>();
  const out: DialectCandidate[] = [];
  for (const w of words) {
    if (seen.has(w.id)) continue;
    const c = dialectCandidate(w);
    if (c) {
      seen.add(w.id);
      out.push(c);
    }
  }
  return out;
}

/**
 * Stapel für eine Runde: bekannte Wörter zuerst; reichen sie nicht (unter `min`), kommen weitere dazu.
 */
export function dialectDeck(primary: readonly WordRef[], backup: readonly WordRef[], min = 12): DialectCandidate[] {
  const first = dialectCandidates(primary);
  if (first.length >= min) return first;
  const ids = new Set(first.map((c) => c.word.id));
  const more = shuffle(dialectCandidates(backup)).filter((c) => !ids.has(c.word.id));
  return [...first, ...more.slice(0, Math.max(0, min * 2 - first.length))];
}

/** Nächste Frage: etwa halb Gjakova, halb Standard/Tosk; nicht zweimal dasselbe Wort hintereinander */
export function nextDialectQuestion(
  deck: readonly DialectCandidate[],
  prevWordId: string | undefined,
  key: number,
  rnd: () => number = Math.random,
): DialectQuestion {
  const options = deck.length > 1 ? deck.filter((c) => c.word.id !== prevWordId) : deck;
  const c = options[Math.floor(rnd() * options.length)];
  const wantGj = rnd() < 0.5;
  const shown: DialectKey = wantGj ? 'gj' : pick(c.prompts.filter((p) => p !== 'gj'));
  return { key, word: c.word, shown, text: c.word[shown], side: shown === 'gj' ? 'gj' : 'st' };
}
