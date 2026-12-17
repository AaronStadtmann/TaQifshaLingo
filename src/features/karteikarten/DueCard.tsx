import { useNavigate } from 'react-router';
import { Foffelli } from '@/components/coach/Foffelli';
import { Button } from '@/components/ui/Button';
import { formatInterval } from '@/state/srs';
import { cn } from '@/lib/cn';
import { SESSION_SIZE, deckHref, estimateMinutes } from './deck';

/**
 * Hauptkarte „Heute fällig“: wie viele Karten warten, und der Knopf zur Wiederholung.
 * Ohne fällige Karten: Foffelli schläft und sagt, wann die nächste Karte kommt.
 */
export function DueCard({
  due,
  fresh,
  nextDue,
  hasCards,
  now,
}: {
  /** fällige Karten jetzt */
  due: number;
  /** davon noch nie bewertet */
  fresh: number;
  nextDue?: Date;
  /** gibt es überhaupt schon Karteikarten? */
  hasCards: boolean;
  now: Date;
}) {
  const navigate = useNavigate();
  if (due === 0) {
    return (
      <section
        aria-labelledby="faellig-titel"
        className="flex flex-col gap-4 rounded-[var(--radius-card)] bg-gj-soft p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-7"
      >
        <Foffelli mood={hasCards ? 'sleep' : 'wave'} size={72} className="shrink-0" />
        <div className="flex-1">
          <h2 id="faellig-titel" className="text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-2xl">
            {hasCards ? 'Alles wiederholt' : 'Noch keine Karten'}
          </h2>
          <p className="mt-1 max-w-[52ch] text-[15px] text-ink/75">
            {hasCards
              ? nextDue
                ? `Für jetzt ist nichts fällig. Die nächste Karte kommt in ${formatInterval(nextDue, now)}.`
                : 'Für jetzt ist nichts fällig.'
              : 'Sobald du im Lernpfad neue Wörter lernst, landen sie hier. Du kannst auch unten einen Themen-Stapel üben.'}
          </p>
        </div>
        {!hasCards && (
          <Button variant="secondary" className="shrink-0" onClick={() => navigate('/')}>
            Zum Lernpfad
          </Button>
        )}
      </section>
    );
  }

  const roundSize = Math.min(due, SESSION_SIZE);
  return (
    <section
      aria-labelledby="faellig-titel"
      className="flex flex-col gap-5 rounded-[var(--radius-card)] bg-gj-soft p-5 sm:flex-row sm:items-center sm:gap-7 sm:p-7"
    >
      <div className="flex items-center gap-5 sm:contents">
        <StackVisual count={due} />
        <div className="flex-1">
          <h2 id="faellig-titel" className="text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-[26px]">
            Heute fällig
          </h2>
          <p className="mt-1 text-[15px] text-ink/75">
            <span className="font-bold text-ink">{due === 1 ? '1 Karte' : `${due} Karten`}</span> warten
            {fresh > 0 && <>, davon {fresh} neu</>}. Etwa {estimateMinutes(roundSize)} Min.
          </p>
          {due > SESSION_SIZE && (
            <p className="mt-0.5 text-[13.5px] text-ink/70">Eine Runde hat {SESSION_SIZE} Karten, danach kannst du weitermachen.</p>
          )}
        </div>
      </div>
      <Button size="lg" block className="sm:w-auto sm:shrink-0" onClick={() => navigate(deckHref({ kind: 'due' }))}>
        Wiederholung starten
      </Button>
    </section>
  );
}

/** Drei Karteikarten übereinander, oben die Zahl der fälligen Karten */
function StackVisual({ count }: { count: number }) {
  return (
    <div aria-hidden className="relative h-[88px] w-[72px] shrink-0 sm:h-[100px] sm:w-[82px]">
      <div className="absolute inset-0 translate-x-[9px] -translate-y-[3px] rotate-[7deg] rounded-xl border border-line bg-surface-2" />
      <div className="absolute inset-0 translate-x-[4px] -translate-y-[1px] rotate-[3deg] rounded-xl border border-line bg-surface" />
      <div className="absolute inset-0 grid place-items-center rounded-xl border border-line-strong bg-surface shadow-[var(--shadow-card)]">
        <span className={cn('font-extrabold leading-none tracking-[-0.03em] text-ink', count > 99 ? 'text-[26px]' : 'text-[36px]')}>{count}</span>
      </div>
    </div>
  );
}
