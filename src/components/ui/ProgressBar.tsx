import { cn } from '@/lib/cn';

export function ProgressBar({
  value,
  className,
  tone = 'brand',
  label,
}: {
  /** 0 bis 1 */
  value: number;
  className?: string;
  tone?: 'brand' | 'gj' | 'ok' | 'gold';
  label?: string;
}) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  const color = { brand: 'bg-brand', gj: 'bg-gj', ok: 'bg-ok', gold: 'bg-gold' }[tone];
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-label={label}
      className={cn('h-2.5 w-full overflow-hidden rounded-full bg-surface-3', className)}
    >
      <div className={cn('h-full rounded-full transition-[width] duration-500 ease-out', color)} style={{ width: `${pct}%` }} />
    </div>
  );
}
