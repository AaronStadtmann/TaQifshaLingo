/**
 * Wiederholungsplan mit FSRS (ts-fsrs).
 * Karten werden als JSON gespeichert (Datum als ISO-Text).
 */
import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card, type Grade } from 'ts-fsrs';

export { Rating, State };
export type { Grade };

export interface StoredCard {
  due: string;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: number;
  last_review?: string;
}

const scheduler = fsrs(generatorParameters({ enable_fuzz: true, maximum_interval: 365 }));

export function toStored(c: Card): StoredCard {
  return {
    ...c,
    due: c.due.toISOString(),
    last_review: c.last_review ? c.last_review.toISOString() : undefined,
    state: c.state as number,
  };
}

export function fromStored(s: StoredCard): Card {
  return {
    ...s,
    due: new Date(s.due),
    last_review: s.last_review ? new Date(s.last_review) : undefined,
    state: s.state as State,
  };
}

export function newCard(now = new Date()): StoredCard {
  return toStored(createEmptyCard(now));
}

export function review(card: StoredCard, grade: Grade, now = new Date()): StoredCard {
  return toStored(scheduler.next(fromStored(card), now, grade).card);
}

/** Vorschau: wann käme die Karte bei welcher Bewertung wieder? (für Knöpfe „in 3 Tagen“) */
export function preview(card: StoredCard, now = new Date()): Record<'again' | 'hard' | 'good' | 'easy', Date> {
  const p = scheduler.repeat(fromStored(card), now);
  return {
    again: p[Rating.Again].card.due,
    hard: p[Rating.Hard].card.due,
    good: p[Rating.Good].card.due,
    easy: p[Rating.Easy].card.due,
  };
}

export function isDue(card: StoredCard, now = new Date()): boolean {
  return new Date(card.due).getTime() <= now.getTime();
}

/** Grob: gilt ein Wort als „gelernt“? (mindestens einmal erfolgreich wiederholt und nicht im Neu-Zustand) */
export function isLearned(card: StoredCard | undefined): boolean {
  return !!card && card.reps > 0 && card.state === State.Review;
}

export function formatInterval(due: Date, now = new Date()): string {
  const mins = Math.round((due.getTime() - now.getTime()) / 60000);
  if (mins < 60) return `${Math.max(1, mins)} Min.`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} Std.`;
  const days = Math.round(hours / 24);
  if (days < 31) return days === 1 ? '1 Tag' : `${days} Tagen`;
  const months = Math.round(days / 30);
  return months === 1 ? '1 Monat' : `${months} Monaten`;
}
