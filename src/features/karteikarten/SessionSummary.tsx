import { Button } from '@/components/ui/Button';
import { Foffelli } from '@/components/coach/Foffelli';
import { formatInterval } from '@/state/srs';
import { COLUMN } from './layout';
import { summaryLine } from './input';
import type { SessionSummary as Summary } from './queue';

/** Ende einer Runde: Anzahl, Genauigkeit, XP und wann die nächste Karte fällig ist */
export function SessionSummary({
  summary,
  label,
  nextDue,
  moreAvailable,
  onAgain,
  onDone,
  now,
}: {
  summary: Summary;
  label: string;
  nextDue: Date | undefined;
  moreAvailable: boolean;
  onAgain: () => void;
  onDone: () => void;
  now: Date;
}) {
  const pct = Math.round(summary.accuracy * 100);
  const stats = [
    { label: 'Karten', value: String(summary.cards) },
    { label: 'Treffer', value: `${pct} %` },
    { label: 'XP', value: `+${summary.xp}` },
  ];
  return (
    <>
      <main className={`${COLUMN} flex flex-1 flex-col items-center pb-8 pt-8 text-center sm:pt-14`}>
        <Foffelli size={96} mood={summary.accuracy >= 0.6 ? 'cheer' : 'happy'} />
        <h1 className="mt-4 text-[32px] font-extrabold leading-tight tracking-[-0.03em] text-ink sm:text-[40px]">Runde geschafft</h1>
        <p className="mt-1 text-[13px] font-semibold text-ink-3">{label}</p>
        <p className="mt-3 max-w-[46ch] text-[16px] leading-snug text-ink-2">{summaryLine(summary.accuracy, summary.cards)}</p>

        <dl className="mt-7 grid w-full grid-cols-3 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-line bg-surface px-2 py-4 shadow-[var(--shadow-card)]">
              <dd className="text-[28px] font-extrabold leading-none tracking-[-0.02em] text-ink tabular">{s.value}</dd>
              <dt className="mt-1.5 text-[13px] font-semibold text-ink-2">{s.label}</dt>
            </div>
          ))}
        </dl>

        {summary.again.length > 0 && (
          <p className="mt-5 text-[14.5px] text-ink-2">
            {summary.again.length === 1 ? 'Eine Karte war' : `${summary.again.length} Karten waren`} schwer und kommt bald wieder.
          </p>
        )}
        <p className="mt-2 text-[14.5px] text-ink-2">
          {nextDue
            ? nextDue.getTime() <= now.getTime()
              ? 'Weitere Karten sind schon wieder fällig.'
              : `Die nächste Karte ist in ${formatInterval(nextDue, now)} fällig.`
            : 'Im Moment ist keine weitere Karte geplant.'}
        </p>
      </main>
      <footer className="sticky bottom-0 border-t border-line bg-bg pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
        <div className={`${COLUMN} flex flex-col gap-2 sm:flex-row-reverse`}>
          <Button size="lg" block onClick={onDone}>
            Fertig
          </Button>
          {moreAvailable && (
            <Button size="lg" block variant="secondary" onClick={onAgain}>
              Noch eine Runde
            </Button>
          )}
        </div>
      </footer>
    </>
  );
}
