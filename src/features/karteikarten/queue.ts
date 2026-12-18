/**
 * Warteschlange einer Wiederholungsrunde.
 * Bei „Nochmal“ kommt die Karte ein paar Karten später noch einmal (höchstens MAX_APPEARANCES-mal pro Runde).
 * Reine Funktionen: jede Aktion gibt einen neuen Zustand zurück.
 */
import { Rating, type Grade } from '@/state/srs';

/** Nach so vielen anderen Karten kommt eine „Nochmal“-Karte zurück */
export const REQUEUE_GAP = 3;
/** So oft darf dieselbe Karte in einer Runde höchstens erscheinen */
export const MAX_APPEARANCES = 3;

export interface CardResult {
  /** Bewertung beim ersten Versuch (zählt für die Genauigkeit) */
  first: Grade;
  /** letzte Bewertung */
  last: Grade;
  attempts: number;
}

export interface SessionState {
  /** noch offene Karten, [0] ist die aktuelle */
  queue: string[];
  /** Anzahl verschiedener Karten zu Beginn */
  total: number;
  results: Record<string, CardResult>;
  /** Reihenfolge der ersten Bewertung */
  order: string[];
  /** Anzahl aller Bewertungen (inklusive Wiederholungen) */
  ratings: number;
}

export function createSession(ids: string[]): SessionState {
  const unique = [...new Set(ids)];
  return { queue: unique, total: unique.length, results: {}, order: [], ratings: 0 };
}

export function currentCard(s: SessionState): string | undefined {
  return s.queue[0];
}

export function isFinished(s: SessionState): boolean {
  return s.queue.length === 0;
}

/** Aktuelle Karte bewerten. */
export function rateCurrent(s: SessionState, grade: Grade, gap = REQUEUE_GAP, maxAppearances = MAX_APPEARANCES): SessionState {
  const id = s.queue[0];
  if (id === undefined) return s;
  const prev = s.results[id];
  const attempts = (prev?.attempts ?? 0) + 1;
  const result: CardResult = { first: prev?.first ?? grade, last: grade, attempts };
  const rest = s.queue.slice(1);
  let queue = rest;
  if (grade === Rating.Again && attempts < maxAppearances) {
    const at = Math.min(Math.max(1, gap), rest.length);
    queue = [...rest.slice(0, at), id, ...rest.slice(at)];
  }
  return {
    queue,
    total: s.total,
    results: { ...s.results, [id]: result },
    order: prev ? s.order : [...s.order, id],
    ratings: s.ratings + 1,
  };
}

/** Fortschritt 0–1: Anteil der Karten, die nicht mehr wiederkommen */
export function sessionProgress(s: SessionState): number {
  if (s.total === 0) return 1;
  const open = new Set(s.queue).size;
  return (s.total - open) / s.total;
}

/** Wert eines ersten Versuchs: Nochmal 0, Schwer halb, Gut und Leicht ganz */
export function gradeScore(g: Grade): number {
  return g === Rating.Again ? 0 : g === Rating.Hard ? 0.5 : 1;
}

export interface SessionSummary {
  /** verschiedene bewertete Karten */
  cards: number;
  /** 0–1, nach dem ersten Versuch */
  accuracy: number;
  /** Karten, die beim ersten Versuch sicher saßen (Gut oder Leicht) */
  known: number;
  /** Karten mit „Nochmal“ irgendwann in der Runde */
  again: string[];
  /** +1 XP pro bewerteter Karte, höchstens maxXp */
  xp: number;
}

export function summarize(s: SessionState, maxXp = 20): SessionSummary {
  const ids = s.order;
  const cards = ids.length;
  const score = ids.reduce((a, id) => a + gradeScore(s.results[id].first), 0);
  const known = ids.filter((id) => s.results[id].first >= Rating.Good).length;
  const again = ids.filter((id) => s.results[id].first === Rating.Again || s.results[id].attempts > 1);
  return { cards, accuracy: cards ? score / cards : 0, known, again, xp: Math.min(maxXp, cards) };
}
