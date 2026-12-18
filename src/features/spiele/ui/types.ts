import type { ProverbRef } from '@/content';
import type { DialectKey } from '@/content/schema';
import type { GameWords } from './useGameWords';

export interface GameResult {
  /** Punkte der Runde (für Bestwert und XP) */
  score: number;
  /** Fortschritt für die Wochen-Herausforderung (Wörter, Treffer, Gäste ...) */
  weekly: number;
  /** kurze Zeile unter den Punkten, z. B. „14 Züge in 48 Sekunden“ */
  detail?: string;
  /** Wörter zum Nachschauen (z. B. Fehler) */
  review?: { sq: string; de: string; dialect?: DialectKey }[];
}

export interface GameProps {
  dialect: DialectKey;
  words: GameWords;
  proverbs: readonly ProverbRef[];
  onDone: (r: GameResult) => void;
}
