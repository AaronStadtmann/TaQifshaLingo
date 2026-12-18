import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * Rahmen für alle Spiele im Vollbild: X, Titel, Anzeige rechts (Punkte, Zeit), dünner Zeitbalken.
 * Die Höhe der Leiste ist fest, damit nichts springt.
 */
export function GameFrame({
  title,
  right,
  fraction,
  urgent,
  children,
}: {
  title: string;
  right?: ReactNode;
  /** 0 bis 1: Anteil der verbleibenden Zeit; ohne Angabe kein Balken */
  fraction?: number;
  urgent?: boolean;
  children: ReactNode;
}) {
  const nav = useNavigate();
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:max-w-2xl sm:px-6">
      <header className="flex h-16 shrink-0 items-center gap-2">
        <button
          onClick={() => nav('/spiele')}
          aria-label="Spiel verlassen"
          className="-ml-2 grid h-11 w-11 place-items-center rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
        >
          <X size={22} />
        </button>
        <h1 className="min-w-0 flex-1 truncate text-lg font-extrabold tracking-[-0.01em] text-ink">{title}</h1>
        <div className="flex items-center gap-3 text-[15px] font-extrabold tabular text-ink">{right}</div>
      </header>
      <div
        className="h-2 shrink-0 overflow-hidden rounded-full bg-surface-3"
        role={fraction === undefined ? undefined : 'progressbar'}
        aria-label={fraction === undefined ? undefined : 'Verbleibende Zeit'}
        aria-valuenow={fraction === undefined ? undefined : Math.round(fraction * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        {fraction !== undefined && (
          <div
            className={cn('h-full rounded-full transition-[width] duration-150 ease-linear', urgent ? 'bg-err' : 'bg-brand')}
            style={{ width: `${Math.max(0, Math.min(1, fraction)) * 100}%` }}
          />
        )}
      </div>
      <div className="flex flex-1 flex-col pt-5">{children}</div>
    </div>
  );
}

/** Anzeige „Punkte“ für die Leiste */
export function Stat({ label, value, tone }: { label: string; value: ReactNode; tone?: 'ok' }) {
  return (
    <span className="flex items-baseline gap-1.5" aria-label={`${label}: ${typeof value === 'string' || typeof value === 'number' ? value : ''}`}>
      <span className="text-xs font-bold uppercase tracking-wider text-ink-3">{label}</span>
      <span className={cn('min-w-[2ch] text-right', tone === 'ok' && 'text-ok-ink')}>{value}</span>
    </span>
  );
}
