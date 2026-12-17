import { cn } from '@/lib/cn';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  /** optionale Farbe des aktiven Segments */
  tone?: 'gj' | 'st' | 'brand';
}

/** Segment-Schalter (z. B. Hell | Dunkel | System) */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  size = 'md',
  className,
}: {
  value: T;
  options: SegmentOption<T>[];
  onChange: (v: T) => void;
  label: string;
  size?: 'sm' | 'md';
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('inline-flex rounded-full bg-surface-2 p-1 border border-line', className)}>
      {options.map((o) => {
        const active = o.value === value;
        const tone = o.tone ?? 'brand';
        return (
          <button
            key={o.value}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'rounded-full font-bold transition-colors duration-150',
              size === 'sm' ? 'h-8 px-3 text-[13px]' : 'h-9 px-4 text-sm',
              active
                ? tone === 'gj'
                  ? 'bg-gj text-white shadow-sm'
                  : tone === 'st'
                    ? 'bg-st text-white shadow-sm'
                    : 'bg-surface text-ink shadow-sm'
                : 'text-ink-2 hover:text-ink',
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
