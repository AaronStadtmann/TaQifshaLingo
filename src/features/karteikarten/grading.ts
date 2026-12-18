/** Bewertung im Modus „Tippen“: aus dem Prüfergebnis wird eine FSRS-Bewertung. */
import type { Verdict } from '@/lib/answer';
import { Rating, type Grade } from '@/state/srs';

/** richtig und Tippfehler → Gut, andere Form (Dialekt) → Schwer, falsch → Nochmal */
export function gradeForVerdict(v: Verdict): Grade {
  switch (v) {
    case 'correct':
    case 'typo':
      return Rating.Good;
    case 'dialect':
      return Rating.Hard;
    case 'wrong':
      return Rating.Again;
  }
}

export const GRADE_LABEL: Record<Grade, string> = {
  [Rating.Again]: 'Nochmal',
  [Rating.Hard]: 'Schwer',
  [Rating.Good]: 'Gut',
  [Rating.Easy]: 'Leicht',
};

export const GRADES: Grade[] = [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy];

/** Schlüssel für srs.preview() */
export const GRADE_KEY: Record<Grade, 'again' | 'hard' | 'good' | 'easy'> = {
  [Rating.Again]: 'again',
  [Rating.Hard]: 'hard',
  [Rating.Good]: 'good',
  [Rating.Easy]: 'easy',
};
