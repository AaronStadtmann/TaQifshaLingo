import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

const tones = {
  gold: 'bg-gold-soft text-gold-ink',
  brand: 'bg-brand-soft text-brand-soft-ink',
  gj: 'bg-gj-soft text-gj-ink',
  st: 'bg-st-soft text-st-ink',
  ok: 'bg-ok-soft text-ok-ink',
  hint: 'bg-hint-soft text-hint-ink',
  neutral: 'bg-surface-2 text-ink-2',
  start: 'bg-st text-white',
} as const;

export function Pill({ tone = 'neutral', className, ...rest }: HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof tones }) {
  return (
    <span
      className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold tabular', tones[tone], className)}
      {...rest}
    />
  );
}
