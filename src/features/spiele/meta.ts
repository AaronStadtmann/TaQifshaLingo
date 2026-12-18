/**
 * Die sechs Spiele: Name, ein Satz für die Übersicht, Regel für die Startkarte, Dauer, Symbol.
 */
import { ArrowLeftRight, Blocks, Coffee, LayoutGrid, Puzzle, Timer, type LucideIcon } from 'lucide-react';
import { GAME_IDS, type GameId } from './logic/scoring';

export interface GameMeta {
  id: GameId;
  name: string;
  /** ein Satz für die Karte in der Übersicht */
  teaser: string;
  /** die Regel in einem Satz (Startkarte) */
  rule: string;
  duration: string;
  icon: LucideIcon;
  /** Einheit der Punkte, z. B. „23 Treffer“ */
  unit: (n: number) => string;
  /** Hinweis für die Tastatur (nur am Computer sichtbar) */
  keys?: string;
  /** Spielt die eingestellte Form eine Rolle? (sonst kein Dialekt-Schalter auf der Startkarte) */
  usesDialect: boolean;
}

const plural = (one: string, many: string) => (n: number) => (n === 1 ? one : many);

export const GAMES: Record<GameId, GameMeta> = {
  blitzrunde: {
    id: 'blitzrunde',
    name: 'Blitzrunde',
    teaser: 'So viele Wörter wie möglich in 60 Sekunden.',
    rule: 'Tippe die richtige Bedeutung, jede richtige Antwort bringt 2 Sekunden extra.',
    duration: '1 Min.',
    icon: Timer,
    unit: plural('Wort', 'Wörter'),
    keys: 'Tasten 1 bis 4',
    usesDialect: true,
  },
  memory: {
    id: 'memory',
    name: 'Memory',
    teaser: 'Finde die Paare aus Albanisch und Deutsch.',
    rule: 'Deck je zwei Karten auf und finde die sechs Paare aus Wort und Bedeutung.',
    duration: '1–2 Min.',
    icon: LayoutGrid,
    unit: plural('Punkt', 'Punkte'),
    usesDialect: true,
  },
  'blau-oder-rot': {
    id: 'blau-oder-rot',
    name: 'Blau oder Rot?',
    teaser: 'Gjakova oder Standard? Sortier die Wörter nach Gefühl.',
    rule: 'Wisch das Wort nach links, wenn es Gjakova ist, und nach rechts, wenn es Standard oder Tosk ist.',
    duration: '45 Sek.',
    icon: ArrowLeftRight,
    unit: plural('Treffer', 'Treffer'),
    keys: 'Pfeiltasten links und rechts',
    usesDialect: false,
  },
  wortbaumeister: {
    id: 'wortbaumeister',
    name: 'Wortbaumeister',
    teaser: 'Bau Wörter aus Buchstaben, mit ë und ç.',
    rule: 'Bau aus den Kacheln das albanische Wort, Doppelbuchstaben wie sh oder gj sind eine Kachel.',
    duration: '2–3 Min.',
    icon: Blocks,
    unit: plural('Punkt', 'Punkte'),
    keys: 'Du kannst auch auf der Tastatur tippen',
    usesDialect: true,
  },
  'kafja-e-baces': {
    id: 'kafja-e-baces',
    name: 'Kafja e Bacës',
    teaser: 'Hilf Baca im Café am Basar und bring jedem Gast das Richtige.',
    rule: 'Lies, was die Gäste auf Albanisch bestellen, und tippe auf das Richtige.',
    duration: '1,5 Min.',
    icon: Coffee,
    unit: plural('Gast', 'Gäste'),
    keys: 'Tasten 1 bis 6',
    usesDialect: true,
  },
  'sprichwort-puzzle': {
    id: 'sprichwort-puzzle',
    name: 'Sprichwort-Puzzle',
    teaser: 'Setz Sprichwörter zusammen und finde heraus, was sie bedeuten.',
    rule: 'Tippe die Teile in der richtigen Reihenfolge und wähle dann die Bedeutung.',
    duration: '2–3 Min.',
    icon: Puzzle,
    unit: plural('Punkt', 'Punkte'),
    keys: 'Tasten 1 bis 4',
    usesDialect: true,
  },
};

export const GAME_LIST: GameMeta[] = GAME_IDS.map((id) => GAMES[id]);
