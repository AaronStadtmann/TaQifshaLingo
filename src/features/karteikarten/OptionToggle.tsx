import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface ToggleOption<T extends string> {
  value: T;
  label: ReactNode;
}

/**
 * Zwei bis drei Optionen nebeneinander (Radiogruppe), 44px hoch, volle Breite.
 * Pfeiltasten wechseln wie bei echten Radioknöpfen.
 */
export function OptionToggle<T extends string>({
  value,
  options,
  onChange,
  label,
  className,
}: {
  value: T;
  options: ToggleOption<T>[];
  onChange: (v: T) => void;
  /** Name der Gruppe für Screenreader */
  label: string;
  className?: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn('grid auto-cols-fr grid-flow-col gap-1 rounded-2xl border border-line bg-surface-2 p-1', className)}
    >
      {options.map((o, i) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-bold transition-colors duration-150',
              active ? 'bg-surface text-ink shadow-[var(--shadow-card)] ring-1 ring-line-strong' : 'text-ink-2 hover:bg-surface-3 hover:text-ink',
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
