import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Symbol-Kachel als kleiner Kartenstapel: zwei Karten liegen leicht versetzt dahinter.
 * `layers` zeigt grob, wie viel im Stapel liegt (0 = leer, 1–2 Karten dahinter).
 */
export function DeckStackIcon({
  children,
  layers = 2,
  tone = 'brand',
  className,
}: {
  children: ReactNode;
  layers?: 0 | 1 | 2;
  tone?: 'brand' | 'neutral';
  className?: string;
}) {
  return (
    <span aria-hidden className={cn('relative inline-grid h-12 w-12 shrink-0', className)}>
      {layers >= 2 && <span className="absolute inset-0 translate-x-[5px] -translate-y-[4px] rounded-xl border border-line bg-surface-3" />}
      {layers >= 1 && <span className="absolute inset-0 translate-x-[2.5px] -translate-y-[2px] rounded-xl border border-line bg-surface-2" />}
      <span
        className={cn(
          'relative grid place-items-center rounded-xl border',
          tone === 'brand' ? 'border-transparent bg-brand-soft text-brand-soft-ink' : 'border-line bg-surface-2 text-ink-3',
        )}
      >
        {children}
      </span>
    </span>
  );
}
