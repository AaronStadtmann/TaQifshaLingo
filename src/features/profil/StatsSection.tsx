import { useState } from 'react';
import { BookOpen, CalendarCheck, Crown, Flame, GraduationCap, Snowflake, Target, Zap, type LucideIcon } from 'lucide-react';
import { topics } from '@/content';
import { useApp, FREEZE_COST, MAX_FREEZES } from '@/state/store';
import { availableXp, useStats, useToday } from '@/state/selectors';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { Section, SCROLL_OFFSET } from './parts';
import { formatNumber, formatShortDate, freezeStatus, weekChart } from './stats';

function Stat({
  icon: Icon,
  label,
  value,
  sub,
  gold,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  gold?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 bg-surface px-4 py-4 sm:px-5">
      <dt className="flex items-center gap-1.5 text-[13px] font-semibold text-ink-2">
        <Icon size={16} strokeWidth={2.1} aria-hidden className={gold ? 'text-gold-ink' : 'text-ink-3'} />
        {label}
      </dt>
      <dd className="text-[28px] font-extrabold leading-none tracking-[-0.02em] text-ink tabular">{value}</dd>
      {sub && <dd className="text-[13px] text-ink-2 tabular">{sub}</dd>}
    </div>
  );
}

export function StatsSection() {
  const s = useStats();
  const available = useApp((st) => availableXp(st));
  const pct = s.answers ? `${Math.round(s.accuracy * 100)} %` : '–';
  return (
    <Section id="statistik" title="Statistik">
      <div className="flex flex-col gap-4">
        <Card className="overflow-hidden">
          <dl className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3">
            <Stat icon={CalendarCheck} label="Tage aktiv" value={formatNumber(s.activeDays)} />
            <Stat
              icon={BookOpen}
              label="Wörter sicher"
              value={formatNumber(s.learnedWords)}
              sub={`${formatNumber(s.startedWords)} angefangen`}
            />
            <Stat
              icon={Target}
              label="Genauigkeit"
              value={pct}
              sub={s.answers ? `aus ${formatNumber(s.answers)} Antworten` : 'noch keine Antworten'}
            />
            <Stat
              icon={Zap}
              gold
              label="XP gesamt"
              value={formatNumber(s.xpTotal)}
              sub={available !== s.xpTotal ? `${formatNumber(available)} verfügbar` : undefined}
            />
            <Stat
              icon={Crown}
              gold
              label="Kronen"
              value={formatNumber(s.crowns)}
              sub={topics.length ? `von ${topics.length} Themen` : undefined}
            />
            <Stat icon={GraduationCap} label="Lektionen" value={formatNumber(s.lessons)} />
          </dl>
        </Card>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <WeekCard />
          <StreakCard />
        </div>
      </div>
    </Section>
  );
}

/** „Letzte 7 Tage“: XP pro Tag als Säulen mit gestrichelter Tagesziel-Linie */
function WeekCard() {
  const days = useApp((s) => s.days);
  const goal = useApp((s) => s.settings.dailyGoal);
  const frozenDays = useApp((s) => s.streak.frozenDays);
  const c = weekChart(days, goal, frozenDays);
  const PLOT = 112; // px, Höhe der Säulen-Fläche (ohne Wert-Beschriftung)

  return (
    <Card className="flex flex-col p-4 sm:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[17px] font-extrabold text-ink">Letzte 7 Tage</h3>
        <span className="text-sm font-bold text-ink-2 tabular">{formatNumber(c.total)} XP</span>
      </div>
      <p className="mt-0.5 flex items-center gap-2 text-[13px] text-ink-2">
        <span aria-hidden className="inline-block w-5 border-t-[1.5px] border-dashed border-ink-2" />
        Tagesziel {goal} XP · {c.daysReached} von 7 Tagen erreicht
      </p>

      <figure className="mt-4">
        <figcaption className="sr-only">XP pro Tag in den letzten 7 Tagen, Tagesziel {goal} XP</figcaption>
        <div aria-hidden className="relative">
          <div className="relative grid grid-cols-7" style={{ height: PLOT + 20 }}>
            {/* Ziel-Linie */}
            <div
              className="pointer-events-none absolute inset-x-0 z-10 border-t-[1.5px] border-dashed border-ink-2"
              style={{ bottom: Math.round(c.goalRatio * PLOT) }}
            />
            {c.bars.map((b) => (
              <div
                key={b.key}
                title={`${b.label}, ${formatShortDate(b.key)}: ${b.xp} XP${b.reached ? ', Ziel erreicht' : ''}${b.frozen ? ', Frostschutz' : ''}`}
                className="flex flex-col items-center justify-end"
              >
                {b.xp > 0 && (
                  <span className={cn('mb-1 text-[11px] font-bold tabular', b.today ? 'text-ink' : 'text-ink-2')}>{b.xp}</span>
                )}
                {b.frozen && b.xp === 0 && <Snowflake size={15} className="mb-1 text-frost" />}
                <div
                  className={cn(
                    'w-[clamp(14px,45%,24px)] rounded-t-[4px]',
                    b.xp > 0 ? 'bg-gold' : 'bg-surface-3',
                  )}
                  style={{ height: b.xp > 0 ? Math.max(4, Math.round(b.ratio * PLOT)) : 3 }}
                />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 border-t border-line pt-1.5">
            {c.bars.map((b) => (
              <span
                key={b.key}
                className={cn('text-center text-[12px] tabular', b.today ? 'font-extrabold text-ink' : 'font-semibold text-ink-2')}
              >
                {b.today ? 'Heute' : b.label}
              </span>
            ))}
          </div>
        </div>
        <table className="sr-only">
          <thead>
            <tr>
              <th scope="col">Tag</th>
              <th scope="col">XP</th>
              <th scope="col">Tagesziel erreicht</th>
            </tr>
          </thead>
          <tbody>
            {c.bars.map((b) => (
              <tr key={b.key}>
                <th scope="row">
                  {b.today ? 'Heute' : b.label}, {formatShortDate(b.key)}
                </th>
                <td>{b.xp}</td>
                <td>{b.reached ? 'ja' : b.frozen ? 'Frostschutz' : 'nein'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
    </Card>
  );
}

/** Serie (Streak) mit Bestwert und Frostschutz */
function StreakCard() {
  const streak = useApp((s) => s.streak);
  const available = useApp((s) => availableXp(s));
  const buyFreeze = useApp((s) => s.buyFreeze);
  const today = useToday();
  /** nach dem Kauf: wie viele man danach hatte (Meldung gilt nur, solange das stimmt) */
  const [bought, setBought] = useState<number | null>(null);
  const status = freezeStatus(available, streak.freezes, FREEZE_COST, MAX_FREEZES);
  const left = Math.max(0, today.goal - today.xp);

  const buy = () => {
    if (buyFreeze()) setBought(useApp.getState().streak.freezes);
  };

  return (
    <Card id="serie" aria-labelledby="serie-titel" role="region" className={cn('flex flex-col p-4 sm:p-5', SCROLL_OFFSET)}>
      <h3 id="serie-titel" tabIndex={-1} className="text-[17px] font-extrabold text-ink outline-none">
        Serie
      </h3>
      <div className="mt-3 flex items-center gap-3">
        <span
          className={cn(
            'grid h-14 w-14 shrink-0 place-items-center rounded-2xl',
            today.reached ? 'bg-[color-mix(in_srgb,var(--flame)_16%,transparent)] text-flame' : 'bg-surface-2 text-ink-3',
          )}
        >
          <Flame size={30} strokeWidth={2} fill={streak.current > 0 ? 'currentColor' : 'none'} aria-hidden />
        </span>
        <div>
          <p className="text-[28px] font-extrabold leading-none tracking-[-0.02em] text-ink tabular">
            {streak.current} {streak.current === 1 ? 'Tag' : 'Tage'}
          </p>
          <p className="mt-1 text-[13px] text-ink-2 tabular">
            Bestwert {streak.best} · {today.reached ? 'heute geschafft' : `heute noch ${left} XP`}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-surface-2 px-3 py-2.5">
        <span className="text-sm font-semibold text-ink-2">Frostschutz</span>
        <span className="flex items-center gap-1.5" aria-label={`${streak.freezes} von ${MAX_FREEZES} Frostschutz`}>
          {Array.from({ length: MAX_FREEZES }, (_, i) => (
            <Snowflake
              key={i}
              size={20}
              strokeWidth={2.1}
              aria-hidden
              className={i < streak.freezes ? 'text-frost' : 'text-line-strong'}
            />
          ))}
          <span className="ml-1 text-sm font-bold text-ink tabular" aria-hidden>
            {streak.freezes} von {MAX_FREEZES}
          </span>
        </span>
      </div>

      <p className="mt-3 text-[13.5px] leading-snug text-ink-2">
        Ein Frostschutz rettet deine Serie, wenn du einen Tag aussetzt.
      </p>
      <div className="mt-auto pt-3">
        <Button
          variant="secondary"
          block
          onClick={buy}
          disabled={!status.canBuy}
          aria-describedby="frost-grund"
        >
          <Snowflake size={17} aria-hidden />
          Frostschutz kaufen ({FREEZE_COST} XP)
        </Button>
        <p id="frost-grund" role="status" className="mt-2 text-center text-[13px] text-ink-2 tabular">
          {bought === streak.freezes ? `Gekauft. Du hast jetzt ${bought} von ${MAX_FREEZES}.` : status.reason}
        </p>
      </div>
    </Card>
  );
}
