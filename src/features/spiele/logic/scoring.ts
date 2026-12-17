/** Spiel-IDs, Punkte und XP. Höchstens 15 XP pro Runde. */

export const GAME_IDS = [
  'blitzrunde',
  'memory',
  'blau-oder-rot',
  'wortbaumeister',
  'kafja-e-baces',
  'sprichwort-puzzle',
] as const;

export type GameId = (typeof GAME_IDS)[number];

export function isGameId(id: string | undefined): id is GameId {
  return !!id && (GAME_IDS as readonly string[]).includes(id);
}

export const XP_CAP = 15;

const clampXp = (n: number) => Math.max(0, Math.min(XP_CAP, Math.round(n)));

/** XP hängen von den Punkten ab, höchstens 15 */
export function xpForGame(gameId: GameId, score: number): number {
  if (score <= 0) return 0;
  switch (gameId) {
    case 'blitzrunde': // 30 richtige = 15 XP
    case 'blau-oder-rot':
      return clampXp(Math.ceil(score / 2));
    case 'kafja-e-baces': // 20 Gäste = 15 XP
      return clampXp(Math.ceil(score * 0.75));
    case 'memory': // 100 Punkte = 15 XP
      return clampXp(Math.max(2, score * 0.15));
    case 'wortbaumeister': // 8 fehlerfreie Wörter (80 Punkte) = 15 XP
      return clampXp(Math.max(1, score / 5.3));
    case 'sprichwort-puzzle': // 50 Punkte = 15 XP
      return clampXp(Math.max(1, score * 0.3));
  }
}

export const MEMORY_PAIRS = 6;

/**
 * Memory-Punkte: 100 für ein perfektes, schnelles Spiel.
 * Jeder Zug über 6 kostet 5 Punkte, jede angefangene 2 Sekunden über 20 Sekunden 1 Punkt. Mindestens 10.
 */
export function memoryScore(moves: number, seconds: number): number {
  const movePenalty = Math.max(0, moves - MEMORY_PAIRS) * 5;
  const timePenalty = Math.ceil(Math.max(0, seconds - 20) / 2);
  return Math.max(10, 100 - movePenalty - timePenalty);
}

/** Punkte im Wortbaumeister: 10 pro fehlerfrei gebautem Wort, 5 nach Fehlversuch, 0 mit Lösung gezeigt */
export const BUILD_POINTS = 10;
export const BUILD_ROUNDS = 8;

export function buildPoints(mistakes: number, revealed: boolean): number {
  if (revealed) return 0;
  return mistakes === 0 ? BUILD_POINTS : BUILD_POINTS / 2;
}

/** Sekunden pro Spiel */
export const BLITZ_SECONDS = 60;
export const BLITZ_BONUS_SECONDS = 2;
export const DIALECT_SECONDS = 45;
export const CAFE_SECONDS = 90;
export const PROVERB_ROUNDS = 5;

/** m:ss */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
