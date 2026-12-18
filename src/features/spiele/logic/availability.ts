/**
 * Kann ein Spiel mit den vorhandenen Inhalten gespielt werden? Sonst ein freundlicher Hinweis.
 */
import type { ProverbRef, WordRef } from '@/content';
import type { DialectKey } from '@/content/schema';
import { cafeItems } from './cafe';
import { dialectDeck } from './dialect';
import { pickBuildWords } from './letters';
import { distinctProverbCount } from './proverbs';
import type { GameId } from './scoring';

export interface AvailabilityInput {
  pool: readonly WordRef[];
  backup: readonly WordRef[];
  all: readonly WordRef[];
  proverbs: readonly ProverbRef[];
  dialect: DialectKey;
}

export function unavailableReason(gameId: GameId, i: AvailabilityInput): string | null {
  switch (gameId) {
    case 'blitzrunde':
    case 'memory':
      return i.backup.length >= 6 ? null : 'Dafür braucht die App mindestens sechs Wörter. Sobald Themen da sind, geht es los.';
    case 'blau-oder-rot':
      return dialectDeck(i.pool, i.backup).length >= 4
        ? null
        : 'Es gibt noch zu wenige Wörter, die in Gjakova anders heißen als im Standard.';
    case 'wortbaumeister':
      return pickBuildWords(i.pool, i.backup, 3, i.dialect).length >= 3
        ? null
        : 'Es gibt noch zu wenige kurze Wörter zum Bauen.';
    case 'kafja-e-baces':
      return cafeItems(i.all, i.dialect).length >= 4
        ? null
        : 'Das Café öffnet, sobald es Wörter zu Essen und Trinken gibt. Sie kommen mit den Themen „Café“ und „Essen“.';
    case 'sprichwort-puzzle':
      return distinctProverbCount(i.proverbs) >= 3
        ? null
        : 'Hier kommen bald Sprichwörter hin. Sie stecken vor allem in den Themen von Niveau 2.';
  }
}
