/**
 * Wortpool für die Spiele: Wörter, die Aaron schon kennt (Karteikarte oder Thema mit Fortschritt).
 * Sind es zu wenige, wird mit den ersten Wörtern der ersten Themen von Niveau 1 aufgefüllt,
 * damit die Spiele vom ersten Tag an gehen.
 */
import type { WordRef } from '@/content';
import type { DialectKey } from '@/content/schema';
import { fold } from '@/lib/text';
import { shuffle } from '@/lib/random';

export const MIN_POOL = 16;
/** Höchstlänge der albanischen Form, damit Wörter in Kacheln und Karten passen */
export const MAX_FORM_LENGTH = 22;
/** Höchstlänge der deutschen Bedeutung (Antwort-Knöpfe, Memory-Karten) */
export const MAX_DE_LENGTH = 28;

/** Kurze Wörter: keine Sprichwörter und Redewendungen, albanische Form ≤ 22 Zeichen */
export function isGameWord(w: WordRef, dialect: DialectKey): boolean {
  if (w.pos === 'sprichwort' || w.pos === 'redewendung') return false;
  return w[dialect].trim().length <= MAX_FORM_LENGTH && w.de.trim().length <= MAX_DE_LENGTH;
}

/** Vergleichsschlüssel für deutsche Bedeutungen: ohne Artikel, ohne Klammern, ohne Sonderzeichen („das Brot“ = „Brot“) */
export function germanKey(de: string): string {
  return fold(
    de
      .replace(/\([^)]*\)/g, ' ')
      .replace(/^\s*(der|die|das|ein|eine|einen)\s+/i, ''),
  );
}

export interface PoolInput {
  words: readonly WordRef[];
  /** Wort-IDs mit Karteikarte (Schlüssel in `srs`) */
  cardIds: Iterable<string>;
  /** Themen mit Fortschritt (mindestens eine Lektion, Krone oder übersprungen) */
  startedTopicIds: Iterable<string>;
  /** Themen von Niveau 1 in Lernpfad-Reihenfolge (zum Auffüllen) */
  fallbackTopicIds: readonly string[];
  dialect: DialectKey;
  min?: number;
}

export interface WordPool {
  words: WordRef[];
  /** wie viele davon Aaron schon kennt */
  knownCount: number;
  /** Themen, aus denen aufgefüllt wurde */
  fallbackTopicIds: string[];
}

export function buildWordPool({
  words,
  cardIds,
  startedTopicIds,
  fallbackTopicIds,
  dialect,
  min = MIN_POOL,
}: PoolInput): WordPool {
  const cards = new Set(cardIds);
  const started = new Set(startedTopicIds);
  const ids = new Set<string>();
  const out: WordRef[] = [];
  const add = (w: WordRef) => {
    if (ids.has(w.id) || !isGameWord(w, dialect)) return false;
    ids.add(w.id);
    out.push(w);
    return true;
  };

  for (const w of words) if (cards.has(w.id) || started.has(w.topicId)) add(w);
  const knownCount = out.length;

  const used: string[] = [];
  for (const topicId of fallbackTopicIds) {
    if (out.length >= min) break;
    for (const w of words) {
      if (out.length >= min) break;
      if (w.topicId === topicId && add(w) && !used.includes(topicId)) used.push(topicId);
    }
  }
  // Letzter Ausweg (z. B. noch kein Niveau-1-Thema da): irgendwelche passenden Wörter
  for (const w of words) {
    if (out.length >= min) break;
    add(w);
  }
  return { words: out, knownCount, fallbackTopicIds: used };
}

/** Themen mit Fortschritt aus dem Store-Feld `units` */
export function startedTopics(units: Record<string, { lessonsDone: number; crowned: boolean; skipped?: boolean }>): string[] {
  return Object.entries(units)
    .filter(([, u]) => u.lessonsDone > 0 || u.crowned || u.skipped)
    .map(([id]) => id);
}

/**
 * Wählt n Wörter mit eindeutiger deutscher Bedeutung und eindeutiger albanischer Form
 * (damit es bei Memory und Auswahl keine zwei richtigen Antworten gibt).
 * Erst aus `primary`, dann aus `backup`.
 */
export function pickDistinct(
  primary: readonly WordRef[],
  backup: readonly WordRef[],
  n: number,
  dialect: DialectKey,
  accept: (w: WordRef) => boolean = () => true,
): WordRef[] {
  const de = new Set<string>();
  const sq = new Set<string>();
  const ids = new Set<string>();
  const out: WordRef[] = [];
  for (const list of [shuffle(primary), shuffle(backup)]) {
    for (const w of list) {
      if (out.length >= n) return out;
      const kd = germanKey(w.de);
      const ks = fold(w[dialect]);
      if (ids.has(w.id) || de.has(kd) || sq.has(ks) || !accept(w)) continue;
      ids.add(w.id);
      de.add(kd);
      sq.add(ks);
      out.push(w);
    }
  }
  return out;
}

/**
 * Falsche Antworten (deutsche Bedeutungen) für ein Wort: bevorzugt gleiche Wortart,
 * nie dieselbe Bedeutung oder dieselbe albanische Form.
 */
export function pickOptions(target: WordRef, candidates: readonly WordRef[], n: number, dialect: DialectKey): WordRef[] {
  const tDe = germanKey(target.de);
  const tSq = fold(target[dialect]);
  const seen = new Set<string>([tDe]);
  const ok = (w: WordRef) => w.id !== target.id && fold(w[dialect]) !== tSq && !seen.has(germanKey(w.de));
  const out: WordRef[] = [];
  const mixed = shuffle(candidates);
  for (const samePos of [true, false]) {
    for (const w of mixed) {
      if (out.length >= n) return out;
      if (samePos && w.pos !== target.pos) continue;
      if (!ok(w)) continue;
      seen.add(germanKey(w.de));
      out.push(w);
    }
  }
  return out;
}

/** Endlose, gemischte Reihenfolge ohne direkte Wiederholung */
export class Deck<T> {
  private queue: T[] = [];
  private last: T | undefined;
  constructor(private readonly items: readonly T[]) {}
  next(): T {
    if (!this.queue.length) {
      let q = shuffle(this.items);
      if (q.length > 1 && q[0] === this.last) q = [...q.slice(1), q[0]];
      this.queue = q;
    }
    const item = this.queue.shift() as T;
    this.last = item;
    return item;
  }
}
