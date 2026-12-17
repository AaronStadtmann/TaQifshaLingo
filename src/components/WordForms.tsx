import { useState } from 'react';
import type { DialectKey, Forms } from '@/content/schema';
import { useApp } from '@/state/store';
import { cn } from '@/lib/cn';
import { DialectTag, dialectText } from './DialectTag';

/**
 * Zeigt ein Wort / einen Satz in allen drei Formen.
 * Die abgefragte Form (Einstellung „dialect“) steht groß oben, die anderen klein darunter.
 * Tosk ist je nach Einstellung immer sichtbar oder erscheint per Antippen.
 */
export function WordForms({
  forms,
  size = 'lg',
  primary,
  className,
  center,
}: {
  forms: Forms;
  size?: 'xl' | 'lg' | 'md' | 'sm';
  /** welche Form groß steht; Standard: die eingestellte */
  primary?: DialectKey;
  className?: string;
  center?: boolean;
}) {
  const setting = useApp((s) => s.settings.dialect);
  const showTosk = useApp((s) => s.settings.showTosk);
  const main = primary ?? setting;
  const [toskOpen, setToskOpen] = useState(false);
  const others = (['gj', 'st', 'to'] as DialectKey[]).filter((d) => d !== main);
  const big = { xl: 'text-[32px] sm:text-[36px]', lg: 'text-[28px]', md: 'text-xl', sm: 'text-base' }[size];
  const small = size === 'sm' ? 'text-sm' : 'text-[15px]';

  return (
    <div className={cn('flex flex-col gap-1.5', center && 'items-center text-center', className)}>
      <div className={cn('flex items-center gap-2', center && 'justify-center')}>
        <DialectTag d={main} solid />
        <span className={cn('font-extrabold leading-tight tracking-[-0.01em]', big, dialectText(main))} lang="sq">
          {forms[main]}
        </span>
      </div>
      <div className={cn('flex flex-col gap-1', center && 'items-center')}>
        {others.map((d) => {
          const hidden = d === 'to' && showTosk === 'tap' && !toskOpen;
          return (
            <div key={d} className="flex items-center gap-2">
              <DialectTag d={d} />
              {hidden ? (
                <button
                  onClick={() => setToskOpen(true)}
                  className={cn('rounded-md px-1.5 font-semibold text-ink-3 underline decoration-dotted underline-offset-4 hover:text-st-ink', small)}
                >
                  Tosk zeigen
                </button>
              ) : (
                <span className={cn('font-semibold', small, dialectText(d))} lang="sq">
                  {forms[d]}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Kompakte Inline-Anzeige: „qysh · si · si, mor“ */
export function FormsInline({ forms, className }: { forms: Forms; className?: string }) {
  return (
    <span className={cn('inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5', className)} lang="sq">
      <span className="font-bold text-gj-ink">{forms.gj}</span>
      <span className="text-ink-3">·</span>
      <span className="font-semibold text-st-ink">{forms.st}</span>
      {forms.to !== forms.st && (
        <>
          <span className="text-ink-3">·</span>
          <span className="font-semibold italic text-st-ink">{forms.to}</span>
        </>
      )}
    </span>
  );
}
