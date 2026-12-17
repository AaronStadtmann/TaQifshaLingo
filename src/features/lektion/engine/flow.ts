/**
 * Ablauf einer Lektion als reine Funktionen (ohne React):
 * Warteschlange der Schritte, Erstversuche für die Genauigkeit und
 * „falsche Aufgaben kommen am Ende einmal wieder“.
 */
import { retryStep, summarize } from './build';
import { needsRetry } from './grade';
import type { Rand } from './rand';
import { isGraded, type Step, type StepResult } from './types';

export interface FlowState {
  queue: Step[];
  index: number;
  /** Punkte des ersten Versuchs je bewerteter Aufgabe (id → 0 / 0.5 / 1) */
  firstScores: Record<string, number>;
  /** Wörter, die mindestens einmal falsch waren (Reihenfolge des ersten Fehlers) */
  wrongWordIds: string[];
  /** Ergebnis des aktuellen Schritts, solange die Feedback-Leiste offen ist */
  pending?: StepResult;
}

export function initFlow(steps: Step[]): FlowState {
  return { queue: steps, index: 0, firstScores: {}, wrongWordIds: [] };
}

export function currentStep(state: FlowState): Step | undefined {
  return state.queue[state.index];
}

export function isFinished(state: FlowState): boolean {
  return state.index >= state.queue.length;
}

/** Ergebnis des aktuellen Schritts eintragen (vor dem Anzeigen der Feedback-Leiste). */
export function applyResult(state: FlowState, result: StepResult, rand: Rand = Math.random): FlowState {
  const step = currentStep(state);
  if (!step || !isGraded(step)) return { ...state, pending: result };
  const firstScores = step.retry ? state.firstScores : { ...state.firstScores, [step.id]: result.score };
  const wrongWordIds = [...state.wrongWordIds];
  for (const w of result.words) if (!w.correct && !wrongWordIds.includes(w.id)) wrongWordIds.push(w.id);
  const queue = needsRetry(step, result) ? [...state.queue, retryStep(step, rand)] : state.queue;
  return { ...state, queue, firstScores, wrongWordIds, pending: result };
}

/** Zum nächsten Schritt */
export function advance(state: FlowState): FlowState {
  return { ...state, index: state.index + 1, pending: undefined };
}

/** Fortschritt 0–1 für den Balken (Wiederholungen verlängern die Strecke) */
export function progress(state: FlowState): number {
  if (!state.queue.length) return 0;
  return Math.min(1, state.index / state.queue.length);
}

/** Endergebnis aus den Erstversuchen */
export function flowSummary(state: FlowState) {
  return summarize(Object.values(state.firstScores));
}
