import { useRef, type KeyboardEvent } from 'react';
import { cn } from '@/lib/cn';

export interface Tab<T extends string> {
  value: T;
  label: string;
}

/**
 * Bereichs-Umschalter im Stil von <Segmented>, aber mit 44px hohen Zielen und Tab-Semantik
 * (Pfeiltasten wechseln den Bereich). Auf dem iPhone füllt er die ganze Breite.
 */
export function SectionTabs<T extends string>({
  value,
  tabs,
  onChange,
  label,
  idPrefix,
}: {
  value: T;
  tabs: Tab<T>[];
  onChange: (v: T) => void;
  label: string;
  idPrefix: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next < 0) return;
    e.preventDefault();
    onChange(tabs[next].value);
    refs.current[next]?.focus();
  };
  return (
    <div
      role="tablist"
      aria-label={label}
      className="grid w-full grid-cols-[repeat(4,auto)] rounded-full border border-line bg-surface-2 p-1 sm:inline-grid sm:w-auto"
    >
      {tabs.map((t, i) => {
        const active = t.value === value;
        return (
          <button
            key={t.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            id={`${idPrefix}-tab-${t.value}`}
            aria-selected={active}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(t.value)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              'h-11 whitespace-nowrap rounded-full px-2 text-[14px] font-bold transition-colors duration-150 sm:px-5 sm:text-[15px]',
              active ? 'bg-surface text-ink shadow-sm' : 'text-ink-2 hover:text-ink',
            )}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
