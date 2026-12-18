/** Kleine Helfer für die Wiederholung (ohne React, testbar). */
import { getTopic } from '@/content';
import type { DeckSpec } from './deck';

/** Text an der Cursor-Position einfügen (ersetzt eine Markierung). Gibt neuen Text und Cursor zurück. */
export function insertText(value: string, start: number | null, end: number | null, text: string): { value: string; caret: number } {
  const s = clamp(start ?? value.length, 0, value.length);
  const e = clamp(end ?? s, s, value.length);
  return { value: value.slice(0, s) + text + value.slice(e), caret: s + text.length };
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

/** Name eines Stapels für Kopfzeile und Zusammenfassung */
export function deckLabel(spec: DeckSpec): string {
  switch (spec.kind) {
    case 'due':
      return 'Heute fällig';
    case 'wrong':
      return 'Oft falsch';
    case 'custom':
      return 'Eigene Wörter';
    case 'topic':
      return getTopic(spec.topicId)?.title ?? 'Thema';
  }
}

/** Ein Satz zur Genauigkeit am Ende einer Runde */
export function summaryLine(accuracy: number, cards: number): string {
  if (cards === 0) return 'Diesmal war nichts zu wiederholen.';
  if (accuracy >= 0.9) return 'Stark, fast alles saß. Diese Wörter kommen erst in einigen Tagen wieder.';
  if (accuracy >= 0.6) return 'Gut gemacht. Die schweren Karten kommen bald noch einmal.';
  return 'Dranbleiben lohnt sich: Die schweren Karten kommen bald wieder, bis sie sitzen.';
}
