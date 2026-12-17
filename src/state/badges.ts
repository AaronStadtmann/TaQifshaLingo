/**
 * Abzeichen. Jedes hat eine Bedingung, die nach jedem Fortschritt geprüft wird.
 * Neue Abzeichen einfach unten anhängen.
 */
import type { AppState } from './store';
import { topics } from '@/content';
import { isLearned } from './srs';

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  /** Lucide-Icon-Name aus BADGE_ICONS in components/ui/BadgeIcon */
  icon: 'coffee' | 'flame' | 'crown' | 'book' | 'star' | 'trophy' | 'gamepad' | 'feather' | 'mountain' | 'sparkles' | 'pen' | 'snowflake';
  check: (s: AppState) => boolean;
}

const crowned = (s: AppState, id: string) => !!s.units[id]?.crowned;
const learnedCount = (s: AppState) => Object.values(s.srs).filter(isLearned).length;
const level = (n: 1 | 2) => topics.filter((t) => t.level === n).map((t) => t.id);

export const BADGES: BadgeDef[] = [
  { id: 'erste-lektion', title: 'Fillimi', description: 'Erste Lektion geschafft.', icon: 'star', check: (s) => Object.values(s.units).some((u) => u.lessonsDone > 0) },
  { id: 'e-para-filxhan', title: 'E para filxhan', description: 'Das Thema Café abgeschlossen.', icon: 'coffee', check: (s) => crowned(s, 'cafe') },
  { id: 'streak-3', title: '3 Tage Feuer', description: '3 Tage am Stück das Tagesziel erreicht.', icon: 'flame', check: (s) => s.streak.best >= 3 },
  { id: 'streak-7', title: 'Eine Woche', description: '7 Tage am Stück das Tagesziel erreicht.', icon: 'flame', check: (s) => s.streak.best >= 7 },
  { id: 'streak-30', title: 'Ein Monat', description: '30 Tage am Stück das Tagesziel erreicht.', icon: 'flame', check: (s) => s.streak.best >= 30 },
  { id: 'woerter-50', title: '50 Wörter', description: '50 Wörter sicher gelernt.', icon: 'book', check: (s) => learnedCount(s) >= 50 },
  { id: 'woerter-100', title: '100 Wörter', description: '100 Wörter sicher gelernt.', icon: 'book', check: (s) => learnedCount(s) >= 100 },
  { id: 'woerter-300', title: '300 Wörter', description: '300 Wörter sicher gelernt.', icon: 'book', check: (s) => learnedCount(s) >= 300 },
  { id: 'erste-krone', title: 'Kurora e parë', description: 'Erste Einheit mit Krone abgeschlossen.', icon: 'crown', check: (s) => Object.values(s.units).some((u) => u.crowned && !u.skipped) },
  { id: 'niveau-1', title: 'Niveau 1 geschafft', description: 'Alle Themen von Niveau 1 abgeschlossen.', icon: 'mountain', check: (s) => level(1).length > 0 && level(1).every((id) => crowned(s, id)) },
  { id: 'niveau-2', title: 'Niveau 2 geschafft', description: 'Alle Themen von Niveau 2 abgeschlossen.', icon: 'trophy', check: (s) => level(2).length > 0 && level(2).every((id) => crowned(s, id)) },
  { id: 'xp-500', title: '500 XP', description: '500 Punkte gesammelt.', icon: 'sparkles', check: (s) => s.xpTotal >= 500 },
  { id: 'xp-2000', title: '2000 XP', description: '2000 Punkte gesammelt.', icon: 'sparkles', check: (s) => s.xpTotal >= 2000 },
  { id: 'spieler', title: 'Pause mit Plan', description: 'Alle sechs Spiele einmal gespielt.', icon: 'gamepad', check: (s) => Object.keys(s.gamesPlayed).length >= 6 },
  { id: 'sprichwort', title: 'Fjala e urtë', description: 'Das Thema Sprichwörter abgeschlossen.', icon: 'feather', check: (s) => crowned(s, 'sprichwoerter') },
  { id: 'eigenes-wort', title: 'Eigene Wörter', description: 'Das erste eigene Wort hinzugefügt.', icon: 'pen', check: (s) => s.customWords.length > 0 },
  { id: 'frostschutz', title: 'Gut vorbereitet', description: 'Einen Frostschutz gekauft.', icon: 'snowflake', check: (s) => s.xpSpent > 0 },
];

export function evaluateBadges(s: AppState): string[] {
  return BADGES.filter((b) => {
    try {
      return b.check(s);
    } catch {
      return false;
    }
  }).map((b) => b.id);
}
