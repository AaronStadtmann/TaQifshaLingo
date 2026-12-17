import type { DialectKey } from '@/content/schema';
import { useApp } from '@/state/store';
import { cn } from '@/lib/cn';

const OPTS: { value: DialectKey; label: string; short: string }[] = [
  { value: 'gj', label: 'Gjakova', short: 'GJ' },
  { value: 'st', label: 'Standard', short: 'ST' },
  { value: 'to', label: 'Tosk', short: 'TO' },
];

/** Schalter Gjakova | Standard | Tosk: legt fest, welche Form abgefragt wird. Gjakova blau, Standard/Tosk rot. */
export function DialectSwitch({ compact }: { compact?: boolean }) {
  const value = useApp((s) => s.settings.dialect);
  const setSettings = useApp((s) => s.setSettings);
  return (
    <div role="radiogroup" aria-label="Abgefragte Form" className="inline-flex rounded-full border border-line bg-surface p-1 shadow-[var(--shadow-card)]">
      {OPTS.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="radio"
            aria-checked={active}
            title={o.label}
            onClick={() => setSettings({ dialect: o.value })}
            className={cn(
              'h-8 rounded-full px-3 text-[13px] font-extrabold transition-colors duration-150 sm:h-9 sm:px-3.5 sm:text-sm',
              o.value === 'to' && active && 'italic',
              active
                ? o.value === 'gj'
                  ? 'bg-gj text-white'
                  : 'bg-st text-white'
                : o.value === 'gj'
                  ? 'text-gj-ink hover:bg-gj-soft'
                  : 'text-st-ink hover:bg-st-soft',
            )}
          >
            {compact ? o.short : o.label}
          </button>
        );
      })}
    </div>
  );
}
