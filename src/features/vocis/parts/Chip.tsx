import type { ButtonHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

const base =
  'inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border text-[15px] font-semibold transition-colors duration-150';
const idle = 'border-line-strong bg-surface text-ink-2 hover:border-ink-3 hover:text-ink';
const on = 'border-transparent bg-brand-soft text-brand-soft-ink';

/** Filter-Chip zum Ein- und Ausschalten (aria-pressed) */
export function ToggleChip({
  pressed,
  onToggle,
  children,
  className,
}: {
  pressed: boolean;
  onToggle: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onToggle}
      className={cn(base, 'px-4', pressed ? on : idle, pressed && 'pl-3', className)}
    >
      {pressed && <Check size={16} strokeWidth={2.6} aria-hidden />}
      {children}
    </button>
  );
}

/**
 * Auswahl als Chip. Nutzt das native select (auf dem iPhone das gewohnte Auswahlrad).
 * `active` färbt den Chip, wenn ein Filter gesetzt ist.
 */
export function SelectChip({
  label,
  active,
  className,
  children,
  ...rest
}: { label: string; active?: boolean } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className={cn('relative shrink-0', className)}>
      <select
        aria-label={label}
        className={cn(
          base,
          // 16px Schrift, sonst zoomt iOS beim Antippen
          'appearance-none pl-4 pr-9 text-base',
          active ? on : idle,
        )}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown
        size={16}
        strokeWidth={2.4}
        className={cn(
          'pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2',
          active ? 'text-brand-soft-ink' : 'text-ink-3',
        )}
        aria-hidden
      />
    </span>
  );
}

/** Knopf in der Werkzeugleiste: gleiche Form wie die Filter-Chips, 44px hoch */
export function ToolButton({
  className,
  children,
  active,
  ...rest
}: { active?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(base, 'px-3.5 disabled:pointer-events-none disabled:opacity-45', active ? on : idle, className)}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Eintrag in einem Aufklapp-Menü (Popover) */
export function MenuItem({ className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        'flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-semibold text-ink hover:bg-surface-2 disabled:pointer-events-none disabled:opacity-45',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
