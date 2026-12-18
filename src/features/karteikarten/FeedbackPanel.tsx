import { forwardRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check, CircleCheck, CircleX, Clock, Lightbulb } from 'lucide-react';
import type { DialectKey, WordRef } from '@/content';
import { Button } from '@/components/ui/Button';
import { WordForms } from '@/components/WordForms';
import type { CheckResult } from '@/lib/answer';
import { formatInterval, newCard, preview, Rating, type Grade, type StoredCard } from '@/state/srs';
import { cn } from '@/lib/cn';
import { GRADE_KEY } from './grading';
import { COLUMN } from './layout';
import { WordDetails } from './WordDetails';

type Tone = 'ok' | 'hint' | 'err';

const TONE: Record<Tone, { panel: string; title: string; icon: typeof CircleCheck; button: 'ok' | 'primary' | 'danger' }> = {
  ok: { panel: 'bg-ok-soft', title: 'text-ok-ink', icon: CircleCheck, button: 'ok' },
  hint: { panel: 'bg-hint-soft', title: 'text-hint-ink', icon: Lightbulb, button: 'primary' },
  err: { panel: 'bg-err-soft', title: 'text-err', icon: CircleX, button: 'danger' },
};

export function toneOf(verdict: CheckResult['verdict']): Tone {
  return verdict === 'wrong' ? 'err' : verdict === 'dialect' ? 'hint' : 'ok';
}

/** Kurzer Text für Screenreader, sobald das Ergebnis da ist */
export function announceText(result: CheckResult): string {
  switch (result.verdict) {
    case 'correct':
      return 'Saktë! Richtig.';
    case 'typo':
      return `Saktë! ${result.hint ?? ''}`;
    case 'dialect':
      return result.hint ?? `Andere Form. Richtig ist ${result.expected}.`;
    case 'wrong':
      return `Nicht ganz. Richtig ist ${result.expected}.`;
  }
}

/**
 * Feedback-Leiste im Modus „Tippen“: schiebt sich von unten hoch, wie in den Lektionen.
 * Grün „Saktë!“ (auch bei kleinem Tippfehler), Bernstein bei einer anderen Form, Weinrot mit Erklärung bei falsch.
 */
export const FeedbackPanel = forwardRef<
  HTMLButtonElement,
  {
    word: WordRef;
    dialect: DialectKey;
    result: CheckResult & { given: string };
    grade: Grade;
    card: StoredCard | undefined;
    easy: boolean;
    onEasy: (v: boolean) => void;
    /** kommt die Karte bei „falsch“ in dieser Runde noch einmal? */
    againRepeats: boolean;
    onNext: () => void;
  }
>(function FeedbackPanel({ word, dialect, result, grade, card, easy, onEasy, againRepeats, onNext }, ref) {
  const reduce = useReducedMotion();
  const tone = TONE[toneOf(result.verdict)];
  const Icon = tone.icon;
  const now = new Date();
  const next = preview(card ?? newCard(now), now);
  const correct = result.verdict === 'correct' || result.verdict === 'typo';

  const title =
    result.verdict === 'wrong' ? 'Nicht ganz' : result.verdict === 'dialect' ? 'Fast!' : <span lang="sq">Saktë!</span>;
  const sub =
    result.verdict === 'correct'
      ? 'Richtig.'
      : result.verdict === 'wrong'
        ? result.given.trim()
          ? null
          : 'Kein Problem, so heißt es:'
        : result.hint;

  return (
    <motion.footer
      aria-label="Ergebnis"
      initial={reduce ? { opacity: 0 } : { y: 48, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 38 }}
      className={cn('sticky bottom-0 z-10 border-t border-line', tone.panel)}
    >
      <div className={cn(COLUMN, 'max-h-[min(58dvh,560px)] overflow-y-auto overscroll-contain pt-4')}>
        <div className="flex items-start gap-3">
          <Icon size={30} strokeWidth={2.2} className={cn('mt-0.5 shrink-0', tone.title)} aria-hidden />
          <div className="min-w-0 flex-1">
            <h2 className={cn('text-[22px] font-extrabold leading-tight tracking-[-0.02em]', tone.title)}>{title}</h2>
            {sub && <p className="mt-0.5 text-[15px] leading-snug text-ink">{sub}</p>}
            {result.verdict === 'wrong' && result.given.trim() && (
              <p className="mt-0.5 text-[15px] leading-snug text-ink">
                Deine Antwort:{' '}
                <del lang="sq" className="font-semibold text-ink-2 decoration-err decoration-2">
                  {result.given.trim()}
                </del>
              </p>
            )}
          </div>
        </div>

        <div className="mt-3 rounded-2xl bg-surface p-4">
          <p className="mb-1.5 text-[12.5px] font-bold text-ink-2">{correct ? word.de : `Richtig ist: ${word.de}`}</p>
          <WordForms forms={word} primary={dialect} size="md" />
        </div>

        {result.verdict === 'wrong' && (
          <div className="mt-3 rounded-2xl bg-surface p-4">
            <WordDetails word={word} moment="error" />
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 pb-1">
          <p className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-ink-2">
            <Clock size={16} aria-hidden />
            {result.verdict === 'wrong' && againRepeats
              ? 'Kommt in dieser Runde gleich noch einmal.'
              : `Kommt wieder in ${formatInterval(next[GRADE_KEY[grade]], now)}.`}
          </p>
          {correct && (
            <button
              type="button"
              aria-pressed={easy}
              onClick={() => onEasy(!easy)}
              className={cn(
                'inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-[14px] font-bold transition-colors',
                easy ? 'border-transparent bg-surface text-ok-ink shadow-[var(--shadow-card)]' : 'border-line-strong text-ink-2 hover:bg-surface',
              )}
            >
              {easy && <Check size={16} strokeWidth={2.6} aria-hidden />}
              Das war leicht
            </button>
          )}
        </div>
      </div>
      <div className={cn(COLUMN, 'pb-[max(12px,env(safe-area-inset-bottom))] pt-3')}>
        <Button ref={ref} size="lg" block variant={tone.button} onClick={onNext}>
          Weiter
        </Button>
      </div>
    </motion.footer>
  );
});

/** Bewertung im Modus „Tippen“, mit optionalem Hochstufen auf „Leicht“ */
export function typedGrade(base: Grade, verdict: CheckResult['verdict'], easy: boolean): Grade {
  return easy && (verdict === 'correct' || verdict === 'typo') ? Rating.Easy : base;
}
