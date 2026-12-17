import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

/** Weiße Karte mit 16px Radius und feinem Schatten (nur Light Mode) */
export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-card)]', className)}
      {...rest}
    />
  );
}
