/**
 * Stapel der Karteikarten: welche Wörter gehören zu einem Stapel, welche kommen in eine Runde,
 * und kleine Statistiken (neu / im Lernen / sicher, 7-Tage-Vorschau).
 * Reine Funktionen ohne React, damit sie sich leicht testen lassen.
 */
import type { StoredCard } from '@/state/srs';
import { State } from '@/state/srs';
import { dayKey, daysBetween, addDays } from '@/lib/date';

/** Höchstens so viele verschiedene Karten in einer Runde */
export const SESSION_SIZE = 20;

export type DeckSpec =
  | { kind: 'due' }
  | { kind: 'wrong' }
  | { kind: 'custom' }
  | { kind: 'topic'; topicId: string };

/** `?deck=due|wrong|custom|topic:<id>` lesen. Unbekanntes wird zu „fällig“. */
export function parseDeck(raw: string | null | undefined): DeckSpec {
  if (raw === 'wrong' || raw === 'custom' || raw === 'due') return { kind: raw };
  if (raw?.startsWith('topic:')) {
    const topicId = raw.slice('topic:'.length).trim();
    if (topicId) return { kind: 'topic', topicId };
  }
  return { kind: 'due' };
}

export function deckParam(spec: DeckSpec): string {
  return spec.kind === 'topic' ? `topic:${spec.topicId}` : spec.kind;
}

export function deckHref(spec: DeckSpec): string {
  return `/wiederholung?deck=${encodeURIComponent(deckParam(spec))}`;
}

type SrsMap = Record<string, StoredCard>;
type StatMap = Record<string, { seen: number; wrong: number }>;

export interface DeckContext {
  srs: SrsMap;
  wordStats: StatMap;
  /** IDs der eigenen Wörter (in Reihenfolge des Anlegens) */
  customWordIds: string[];
  /** Wort-IDs eines Themas, oder undefined, wenn es das Thema nicht gibt */
  topicWordIds: (topicId: string) => string[] | undefined;
  /** Gibt es das Wort (noch)? Inhalte können sich ändern. */
  exists: (wordId: string) => boolean;
}

const dueTime = (c: StoredCard) => new Date(c.due).getTime();

export function isDueAt(card: StoredCard | undefined, now: Date): boolean {
  return !!card && dueTime(card) <= now.getTime();
}

/** Fällige IDs, älteste Fälligkeit zuerst */
export function dueIds(srs: SrsMap, now: Date, exists: (id: string) => boolean = () => true): string[] {
  return Object.entries(srs)
    .filter(([id, c]) => exists(id) && dueTime(c) <= now.getTime())
    .sort((a, b) => dueTime(a[1]) - dueTime(b[1]))
    .map(([id]) => id);
}

/** Wörter, die oft falsch waren (gleiche Regel wie im Store-Selektor oftenWrongIds) */
export function wrongIds(stats: StatMap): string[] {
  return Object.entries(stats)
    .filter(([, s]) => s.wrong >= 2 && s.wrong / Math.max(1, s.seen) > 0.4)
    .sort((a, b) => b[1].wrong - a[1].wrong)
    .map(([id]) => id);
}

/** Alle Wörter, die zu einem Stapel gehören (ohne Begrenzung) */
export function deckCandidates(spec: DeckSpec, ctx: DeckContext, now: Date): string[] {
  let ids: string[];
  switch (spec.kind) {
    case 'due':
      ids = dueIds(ctx.srs, now, ctx.exists);
      break;
    case 'wrong':
      ids = wrongIds(ctx.wordStats);
      break;
    case 'custom':
      ids = ctx.customWordIds;
      break;
    case 'topic':
      ids = ctx.topicWordIds(spec.topicId) ?? [];
      break;
  }
  const seen = new Set<string>();
  return ids.filter((id) => {
    if (seen.has(id) || !ctx.exists(id)) return false;
    seen.add(id);
    return true;
  });
}

/**
 * Auswahl für eine Runde: zuerst fällige Karten (älteste zuerst), dann neue Wörter
 * (in Stapel-Reihenfolge), dann noch nicht fällige Karten (die bald fälligen zuerst).
 */
export function pickSession(candidates: string[], srs: SrsMap, now: Date, max = SESSION_SIZE): string[] {
  const due: string[] = [];
  const fresh: string[] = [];
  const later: string[] = [];
  for (const id of candidates) {
    const c = srs[id];
    if (!c) fresh.push(id);
    else if (dueTime(c) <= now.getTime()) due.push(id);
    else later.push(id);
  }
  due.sort((a, b) => dueTime(srs[a]) - dueTime(srs[b]));
  later.sort((a, b) => dueTime(srs[a]) - dueTime(srs[b]));
  return [...due, ...fresh, ...later].slice(0, Math.max(0, max));
}

export function buildSession(spec: DeckSpec, ctx: DeckContext, now: Date, max = SESSION_SIZE): string[] {
  return pickSession(deckCandidates(spec, ctx, now), ctx.srs, now, max);
}

export interface StateCounts {
  /** angelegt, aber noch nie bewertet */
  neu: number;
  /** Learning oder Relearning */
  lernen: number;
  /** Review */
  sicher: number;
}

export function stateCounts(srs: SrsMap, exists: (id: string) => boolean = () => true): StateCounts {
  const out: StateCounts = { neu: 0, lernen: 0, sicher: 0 };
  for (const [id, c] of Object.entries(srs)) {
    if (!exists(id)) continue;
    if (c.state === State.New) out.neu++;
    else if (c.state === State.Review) out.sicher++;
    else out.lernen++;
  }
  return out;
}

export interface ForecastDay {
  key: string;
  /** 0 = heute (inklusive überfälliger Karten) */
  offset: number;
  count: number;
}

/** Wie viele Karten werden an welchem der nächsten Tage fällig? */
export function dueForecast(
  srs: SrsMap,
  now: Date,
  days = 7,
  exists: (id: string) => boolean = () => true,
): ForecastDay[] {
  const today = dayKey(now);
  const out: ForecastDay[] = Array.from({ length: days }, (_, i) => ({ key: addDays(today, i), offset: i, count: 0 }));
  for (const [id, c] of Object.entries(srs)) {
    if (!exists(id)) continue;
    const k = dayKey(new Date(c.due));
    const offset = k <= today ? 0 : daysBetween(today, k);
    if (offset < days) out[offset].count++;
  }
  return out;
}

/** Nächste Fälligkeit nach `now` (für „Die nächste Karte kommt in 3 Std.“) */
export function nextDueDate(srs: SrsMap, now: Date, exists: (id: string) => boolean = () => true): Date | undefined {
  let best: number | undefined;
  for (const [id, c] of Object.entries(srs)) {
    if (!exists(id)) continue;
    const t = dueTime(c);
    if (t > now.getTime() && (best === undefined || t < best)) best = t;
  }
  return best === undefined ? undefined : new Date(best);
}

export interface DeckStats {
  total: number;
  /** im Review-Zustand (sicher) */
  learned: number;
  /** schon einmal angelegt */
  started: number;
  due: number;
}

export function deckStats(ids: string[], srs: SrsMap, now: Date): DeckStats {
  let learned = 0;
  let started = 0;
  let due = 0;
  for (const id of ids) {
    const c = srs[id];
    if (!c) continue;
    started++;
    if (c.state === State.Review && c.reps > 0) learned++;
    if (dueTime(c) <= now.getTime()) due++;
  }
  return { total: ids.length, learned, started, due };
}

/** Grobe Dauer einer Runde in Minuten (etwa 10 Sekunden pro Karte) */
export function estimateMinutes(cards: number): number {
  return Math.max(1, Math.round((cards * 10) / 60));
}
