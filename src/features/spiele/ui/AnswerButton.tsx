import type { ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/cn';

export type AnswerState = 'idle' | 'right' | 'wrong' | 'dim';

/** Große Antwort-Kachel mit kurzem Aufleuchten (Farbe + Symbol, nicht nur Farbe) */
export function AnswerButton({
  children,
  state = 'idle',
  onClick,
  disabled,
  hint,
  className,
  lang,
  label,
}: {
  children: ReactNode;
  state?: AnswerState;
  onClick: () => void;
  disabled?: boolean;
  /** Tastenkürzel, z. B. „1“ (nur am Computer sichtbar) */
  hint?: string;
  className?: string;
  lang?: string;
  label?: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      lang={lang}
      className={cn(
        'relative flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 px-4 py-2.5 text-left text-[16px] font-bold leading-snug transition-[background-color,border-color,opacity,transform] duration-150 active:scale-[0.985]',
        state === 'idle' && 'border-line-strong bg-surface text-ink shadow-[0_3px_0_var(--line-strong)] hover:bg-surface-2 disabled:shadow-none',
        state === 'right' && 'border-ok bg-ok-soft text-ok-ink',
        state === 'wrong' && 'border-err bg-err-soft text-ink',
        state === 'dim' && 'border-line bg-surface text-ink-3 opacity-60',
        className,
      )}
    >
      {hint && (
        <kbd className="hidden h-6 min-w-6 shrink-0 place-items-center rounded-md bg-surface-3 px-1 text-xs font-extrabold text-ink-2 [@media(hover:hover)]:grid">
          {hint}
        </kbd>
      )}
      <span className="min-w-0 flex-1">{children}</span>
      {state === 'right' && <Check size={20} className="shrink-0" aria-label="Richtig" />}
      {state === 'wrong' && <X size={20} className="shrink-0 text-err" aria-label="Falsch" />}
    </button>
  );
}
