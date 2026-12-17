/**
 * Wochen-Herausforderung: jede Woche (ab Montag) eine andere, reihum aus der Liste.
 * Fortschritt liegt im Store unter `weekly.progress[challenge.id]`.
 */
import { addDays, daysBetween } from '@/lib/date';
import type { GameId } from './scoring';

export interface Challenge {
  id: string;
  gameId: GameId;
  target: number;
  title: string;
  /** Einheit für „23 / 50 Wörter“ */
  unit: string;
}

export const WEEKLY_XP = 30;

export const CHALLENGES: Challenge[] = [
  { id: 'woche-blitzrunde-50', gameId: 'blitzrunde', target: 50, title: '50 Wörter in der Blitzrunde', unit: 'Wörter' },
  { id: 'woche-memory-5', gameId: 'memory', target: 5, title: '5 Memory-Runden', unit: 'Runden' },
  { id: 'woche-blau-rot-30', gameId: 'blau-oder-rot', target: 30, title: '30 Blau-oder-Rot-Treffer', unit: 'Treffer' },
  { id: 'woche-wortbau-10', gameId: 'wortbaumeister', target: 10, title: '10 Wörter gebaut', unit: 'Wörter' },
  { id: 'woche-cafe-15', gameId: 'kafja-e-baces', target: 15, title: '15 Gäste im Café bedient', unit: 'Gäste' },
  { id: 'woche-sprichwort-8', gameId: 'sprichwort-puzzle', target: 8, title: '8 Sprichwörter zusammengesetzt', unit: 'Sprichwörter' },
];

/** Ein Montag als fester Bezugspunkt */
const EPOCH = '2024-01-01';

export function weekIndex(week: string): number {
  return Math.floor(daysBetween(EPOCH, week) / 7);
}

/** Herausforderung der Woche (`week` = Montag, siehe weekKey()). `list` z. B. ohne Sprichwörter, wenn es keine gibt. */
export function challengeForWeek(week: string, list: readonly Challenge[] = CHALLENGES): Challenge {
  const n = list.length;
  const i = ((weekIndex(week) % n) + n) % n;
  return list[i];
}

/** Herausforderungen, die mit den vorhandenen Inhalten machbar sind */
export function availableChallenges(proverbCount: number): Challenge[] {
  return proverbCount >= 3 ? CHALLENGES : CHALLENGES.filter((c) => c.gameId !== 'sprichwort-puzzle');
}

/** Die Herausforderung dieser Woche, falls sie zu diesem Spiel gehört (nur dann zählt der Fortschritt) */
export function challengeForGame(week: string, gameId: GameId, list: readonly Challenge[] = CHALLENGES): Challenge | undefined {
  const c = challengeForWeek(week, list);
  return c.gameId === gameId ? c : undefined;
}

export interface WeeklyStatus {
  progress: number;
  done: boolean;
  /** 0 bis 1 */
  fraction: number;
}

export function weeklyStatus(
  weekly: { week: string; progress: Record<string, number>; done: string[] },
  week: string,
  challenge: Challenge,
): WeeklyStatus {
  const current = weekly.week === week;
  const progress = current ? (weekly.progress[challenge.id] ?? 0) : 0;
  const done = current && (weekly.done.includes(challenge.id) || progress >= challenge.target);
  return { progress, done, fraction: Math.min(1, progress / challenge.target) };
}

/** Wie viele Tage läuft die Woche noch (inklusive heute)? Montag = 7, Sonntag = 1 */
export function daysLeft(today: string, week: string): number {
  return Math.max(1, daysBetween(today, addDays(week, 7)));
}

export function daysLeftLabel(n: number): string {
  if (n <= 1) return 'Heute letzter Tag';
  return `Noch ${n} Tage`;
}
