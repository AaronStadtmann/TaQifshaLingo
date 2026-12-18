import { formatInterval, newCard, preview, type StoredCard } from '@/state/srs';
import type { Grade } from '@/state/srs';
import { cn } from '@/lib/cn';
import { GRADE_KEY, GRADE_LABEL, GRADES } from './grading';

const TONE: Record<'again' | 'hard' | 'good' | 'easy', string> = {
  again: 'text-err',
  hard: 'text-hint-ink',
  good: 'text-ok-ink',
  easy: 'text-ok-ink',
};

/**
 * Die vier Bewertungen nach dem Umdrehen, jeweils mit dem nächsten Abstand („in 3 Tagen“).
 * Tasten 1 bis 4 lösen sie ebenfalls aus (siehe RevealStep).
 */
export function RatingButtons({ card, onRate }: { card: StoredCard | undefined; onRate: (g: Grade) => void }) {
  const now = new Date();
  const next = preview(card ?? newCard(now), now);
  return (
    <div>
      <p id="bewertung-frage" className="mb-2 text-center text-[13px] font-bold text-ink-2">
        Wie gut wusstest du es?
      </p>
      <div role="group" aria-labelledby="bewertung-frage" className="grid grid-cols-4 gap-2">
        {GRADES.map((g, i) => {
          const key = GRADE_KEY[g];
          const when = formatInterval(next[key], now);
          return (
            <button
              key={g}
              type="button"
              onClick={() => onRate(g)}
              aria-keyshortcuts={String(i + 1)}
              aria-label={`${GRADE_LABEL[g]}: kommt wieder in ${when}`}
              className="relative flex min-h-[62px] flex-col items-center justify-center gap-0.5 rounded-2xl border border-line-strong bg-surface px-1 py-2 shadow-[0_3px_0_var(--line-strong)] transition-[transform,box-shadow,background-color] duration-100 hover:bg-surface-2 active:translate-y-[3px] active:shadow-none"
            >
              <span className={cn('text-[15px] font-extrabold leading-tight', TONE[key])}>{GRADE_LABEL[g]}</span>
              <span className="text-[12px] font-semibold leading-tight text-ink-2 tabular">in {when}</span>
              <kbd
                aria-hidden
                className="absolute right-2 top-1.5 hidden font-sans text-[10.5px] font-bold text-ink-3 [@media(hover:hover)]:block"
              >
                {i + 1}
              </kbd>
            </button>
          );
        })}
      </div>
    </div>
  );
}
