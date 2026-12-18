import { Card } from '@/components/ui/Card';
import { weekdayShort, parseDayKey } from '@/lib/date';
import { cn } from '@/lib/cn';
import type { ForecastDay, StateCounts } from './deck';

const dateFmt = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });

/** Lernstand (neu / im Lernen / sicher) und wie viele Karten in den nächsten 7 Tagen fällig werden */
export function StatsCard({ counts, forecast }: { counts: StateCounts; forecast: ForecastDay[] }) {
  const items = [
    { label: 'Neu', value: counts.neu, hint: 'angelegt, noch nicht wiederholt' },
    { label: 'Im Lernen', value: counts.lernen, hint: 'kommen bald wieder' },
    { label: 'Sicher', value: counts.sicher, hint: 'sitzen, lange Abstände' },
  ];
  return (
    <Card className="p-5">
      <h2 className="text-lg font-extrabold text-ink">Dein Lernstand</h2>
      <dl className="mt-3 grid grid-cols-3 gap-2">
        {items.map((it) => (
          <div key={it.label} className="rounded-xl bg-surface-2 px-3 py-2.5" title={it.hint}>
            <dt className="text-[12.5px] font-bold text-ink-2">{it.label}</dt>
            <dd className="mt-0.5 text-[22px] font-extrabold leading-none tracking-[-0.02em] text-ink">{it.value}</dd>
          </div>
        ))}
      </dl>

      <h3 id="vorschau-titel" className="mt-5 text-[15px] font-extrabold text-ink">
        Fällig in den nächsten 7 Tagen
      </h3>
      <Forecast days={forecast} />
    </Card>
  );
}

function Forecast({ days }: { days: ForecastDay[] }) {
  const max = Math.max(0, ...days.map((d) => d.count));
  const peak = days.findIndex((d) => d.count === max && max > 0);
  const total = days.reduce((a, d) => a + d.count, 0);
  const label = (d: ForecastDay) => (d.offset === 0 ? 'Heute' : d.offset === 1 ? 'Morgen' : weekdayShort(d.key));
  return (
    <figure className="mt-2" aria-labelledby="vorschau-titel">
      {total === 0 ? (
        <p className="rounded-xl bg-surface-2 px-3 py-3 text-[13.5px] text-ink-2">In den nächsten 7 Tagen ist nichts fällig.</p>
      ) : (
        <>
          <div className="flex h-[124px] items-end gap-1 border-b border-line-strong" aria-hidden>
            {days.map((d, i) => {
              const h = max ? Math.round((d.count / max) * 84) : 0;
              const showValue = d.count > 0 && (i === 0 || i === peak);
              return (
                <div
                  key={d.key}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                  title={`${dateFmt.format(parseDayKey(d.key))}: ${d.count} ${d.count === 1 ? 'Karte' : 'Karten'}`}
                >
                  <span className={cn('text-[12px] font-bold leading-none text-ink-2 tabular', !showValue && 'invisible')}>{d.count}</span>
                  {d.count > 0 && <span className="w-full max-w-6 rounded-t-[4px] bg-brand" style={{ height: Math.max(3, h) }} />}
                </div>
              );
            })}
          </div>
          <div className="mt-1.5 flex gap-1" aria-hidden>
            {days.map((d) => (
              <span key={d.key} className={cn('flex-1 text-center text-[11.5px] leading-tight', d.offset === 0 ? 'font-extrabold text-ink' : 'font-semibold text-ink-3')}>
                {label(d)}
              </span>
            ))}
          </div>
          <table className="sr-only">
            <caption>Fällige Karten pro Tag</caption>
            <thead>
              <tr>
                <th scope="col">Tag</th>
                <th scope="col">Karten</th>
              </tr>
            </thead>
            <tbody>
              {days.map((d) => (
                <tr key={d.key}>
                  <th scope="row">{d.offset === 0 ? 'Heute' : d.offset === 1 ? 'Morgen' : dateFmt.format(parseDayKey(d.key))}</th>
                  <td>{d.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </figure>
  );
}
