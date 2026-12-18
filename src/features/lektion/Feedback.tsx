import { motion, useReducedMotion } from 'motion/react';
import { CircleCheck, CircleX, Info } from 'lucide-react';
import type { DialectKey, Forms, Topic } from '@/content/schema';
import { WordForms } from '@/components/WordForms';
import { Button } from '@/components/ui/Button';
import { CoachBubble } from '@/components/coach/CoachBubble';
import { useCoach } from '@/components/coach/useCoach';
import { Rich } from '@/components/ui/Rich';
import { cn } from '@/lib/cn';
import { clozeForms } from './engine/build';
import type { Step, StepResult } from './engine/types';

/** Lösung einer Aufgabe in allen drei Formen */
export function solutionOf(step: Step): { forms: Forms; de?: string } | null {
  switch (step.kind) {
    case 'choice':
    case 'flashcard':
      return { forms: step.word, de: step.word.de };
    case 'cloze':
      return { forms: clozeForms(step.cloze), de: step.cloze.de };
    case 'build':
      return { forms: step.sentence, de: step.sentence.de };
    case 'dialect':
      return { forms: step.item, de: step.item.de };
    case 'dialog-choice':
      return { forms: step.answer, de: step.answer.de };
    default:
      return null;
  }
}

/** Erklärung zum Fehler (nur Lückentexte haben eine) */
function explanationOf(step: Step): string | undefined {
  return step.kind === 'cloze' ? step.cloze.explanation : undefined;
}

type Tone = 'ok' | 'hint' | 'err';

function toneOf(r: StepResult): Tone {
  if (r.verdict === 'correct' || r.verdict === 'typo') return 'ok';
  if (r.verdict === 'dialect' || r.verdict === 'unsure') return 'hint';
  return 'err';
}

const TITLE: Record<string, string> = {
  correct: 'Saktë!',
  typo: 'Saktë!',
  dialect: 'Fast richtig',
  unsure: 'Geschafft, mit kleinen Fehlern',
  wrong: 'Nicht ganz',
};

/** Feedback-Leiste unten: richtig, halb richtig (Dialekt) oder falsch mit Lösung und Erklärung */
export function FeedbackBar({
  step,
  result,
  dialect,
  topic,
  onContinue,
  onMore,
}: {
  step: Step;
  result: StepResult;
  dialect: DialectKey;
  topic: Topic;
  onContinue: () => void;
  onMore: () => void;
}) {
  const reduce = useReducedMotion();
  const coach = useCoach();
  const tone = toneOf(result);
  const sol = solutionOf(step);
  const explanation = tone === 'err' ? explanationOf(step) : undefined;
  const showSolution = !!sol && (tone !== 'ok' || result.verdict === 'typo') && step.kind !== 'pairs';
  const Icon = tone === 'ok' ? CircleCheck : tone === 'err' ? CircleX : Info;
  const coachText = tone === 'err' && 'word' in step ? step.word.coach : undefined;
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 38 }}
      className={cn(
        'border-t-2',
        tone === 'ok' && 'border-ok bg-ok-soft',
        tone === 'hint' && 'border-hint bg-hint-soft',
        tone === 'err' && 'border-err bg-err-soft',
      )}
      role="status"
      aria-live="polite"
    >
      <div className="mx-auto flex max-h-[62dvh] w-full max-w-2xl flex-col gap-3 overflow-y-auto px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Icon
            size={26}
            strokeWidth={2.2}
            aria-hidden
            className={cn(tone === 'ok' && 'text-ok-ink', tone === 'hint' && 'text-hint-ink', tone === 'err' && 'text-err')}
          />
          <p
            className={cn(
              'text-[22px] font-extrabold tracking-[-0.01em]',
              tone === 'ok' && 'text-ok-ink',
              tone === 'hint' && 'text-hint-ink',
              tone === 'err' && 'text-err',
            )}
          >
            <span lang={result.verdict === 'correct' || result.verdict === 'typo' ? 'sq' : undefined}>{TITLE[result.verdict]}</span>
          </p>
        </div>
        {result.hint && <p className="text-[15px] font-semibold leading-snug text-ink">{result.hint}</p>}
        {showSolution && sol && (
          <div className="rounded-2xl bg-surface/70 p-3">
            <p className="mb-1.5 text-xs font-extrabold text-ink-2">Richtig ist</p>
            <WordForms forms={sol.forms} size="md" primary={dialect} />
            {sol.de && <p className="mt-1.5 text-[14px] text-ink-2">{sol.de}</p>}
          </div>
        )}
        {explanation && (
          <p className="text-[15px] leading-snug text-ink-2">
            <Rich text={explanation} />{' '}
            {topic.grammar && (
              <button type="button" onClick={onMore} className="inline-flex min-h-11 items-center font-bold text-brand-ink underline underline-offset-2">
                Mehr dazu
              </button>
            )}
          </p>
        )}
        {coachText && <CoachBubble show={coach.shouldSpeak('error')} text={coachText} mood="thinking" compact />}
        <Button
          size="lg"
          block
          variant={tone === 'ok' ? 'ok' : tone === 'err' ? 'danger' : 'primary'}
          onClick={onContinue}
          autoFocus
          className="shrink-0"
        >
          Weiter
        </Button>
      </div>
    </motion.div>
  );
}
