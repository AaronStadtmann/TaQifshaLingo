import { Check, Minus } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { LearnState } from '../lib/search';

export const LEARN_LABEL: Record<LearnState, string> = {
  learned: 'Gelernt',
  started: 'Angefangen',
  new: 'Noch nicht geübt',
};

/** Lernstand als Zeichen: Haken = gelernt, Punkt = angefangen, Strich = neu (mit Text für Screenreader) */
export function LearnMark({ state, className }: { state: LearnState; className?: string }) {
  return (
    <span className={cn('inline-grid h-6 w-6 place-items-center', className)} title={LEARN_LABEL[state]}>
      {state === 'learned' ? (
        <span className="grid h-6 w-6 place-items-center rounded-full bg-ink text-surface">
          <Check size={14} strokeWidth={3} aria-hidden />
        </span>
      ) : state === 'started' ? (
        <span className="h-2.5 w-2.5 rounded-full bg-ink-2" aria-hidden />
      ) : (
        <Minus size={16} className="text-ink-3" aria-hidden />
      )}
      <span className="sr-only">{LEARN_LABEL[state]}</span>
    </span>
  );
}
