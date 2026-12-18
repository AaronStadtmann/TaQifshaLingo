import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/cn';
import { gradePairs } from '../engine/grade';
import type { PairsStep } from '../engine/types';
import { TaskTitle } from '../ui';
import type { StepViewProps } from './types';

type Side = 'l' | 'r';

/** f) Paare finden: Albanisch links, Deutsch rechts */
export function PairsView({ step, dialect, onComplete, result, footer }: StepViewProps<PairsStep>) {
  const byId = new Map(step.words.map((w) => [w.id, w]));
  const [matched, setMatched] = useState<string[]>([]);
  const [sel, setSel] = useState<{ side: Side; id: string } | null>(null);
  const [flash, setFlash] = useState<string[]>([]);
  const wrongIds = useRef<string[]>([]);
  const errors = useRef(0);
  const done = useRef(false);

  const tap = (side: Side, id: string) => {
    if (result || matched.includes(id) || done.current) return;
    if (!sel || sel.side === side) {
      setSel(sel && sel.side === side && sel.id === id ? null : { side, id });
      return;
    }
    const leftId = side === 'l' ? id : sel.id;
    const rightId = side === 'r' ? id : sel.id;
    if (leftId === rightId) {
      const next = [...matched, leftId];
      setMatched(next);
      setSel(null);
      if (next.length === step.words.length) {
        done.current = true;
        window.setTimeout(() => onComplete(gradePairs(step, wrongIds.current, errors.current)), 450);
      }
    } else {
      errors.current += 1;
      if (!wrongIds.current.includes(leftId)) wrongIds.current.push(leftId);
      setFlash([`l${leftId}`, `r${rightId}`]);
      setSel(null);
      window.setTimeout(() => setFlash([]), 450);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSel(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const item = (side: Side, id: string) => {
    const w = byId.get(id)!;
    const key = `${side}${id}`;
    const isMatched = matched.includes(id);
    const isSel = sel?.side === side && sel.id === id;
    const isFlash = flash.includes(key);
    return (
      <button
        key={key}
        type="button"
        lang={side === 'l' ? 'sq' : undefined}
        disabled={isMatched || !!result}
        aria-pressed={isSel}
        onClick={() => tap(side, id)}
        className={cn(
          'min-h-14 w-full rounded-2xl border-2 px-3 py-2 text-left text-[16px] font-bold leading-snug transition-[background-color,border-color,opacity,transform] duration-150',
          isMatched && 'border-ok bg-ok-soft text-ok-ink opacity-70',
          !isMatched && isFlash && 'border-err bg-err-soft text-err',
          !isMatched && !isFlash && isSel && 'border-brand bg-brand-soft text-brand-soft-ink shadow-[0_3px_0_var(--brand)]',
          !isMatched && !isFlash && !isSel && 'border-line-strong bg-surface text-ink shadow-[0_3px_0_var(--line-strong)] hover:bg-surface-2 active:translate-y-[2px] active:shadow-none',
        )}
      >
        {side === 'l' ? w[dialect] : w.de}
      </button>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <TaskTitle>Finde die Paare</TaskTitle>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-3" role="group" aria-label="Albanisch">
          {step.left.map((id) => item('l', id))}
        </div>
        <div className="flex flex-col gap-3" role="group" aria-label="Deutsch">
          {step.right.map((id) => item('r', id))}
        </div>
      </div>
      {footer &&
        createPortal(
          <p className="py-3 text-center text-[15px] font-semibold text-ink-2" aria-live="polite">
            {matched.length} von {step.words.length} Paaren gefunden
          </p>,
          footer,
        )}
    </div>
  );
}
