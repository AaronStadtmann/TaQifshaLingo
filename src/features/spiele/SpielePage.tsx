import { Link } from 'react-router';
import { Check, Target } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Pill } from '@/components/ui/Pill';
import { dayKey } from '@/lib/date';
import { useApp } from '@/state/store';
import { GAME_LIST, GAMES } from './meta';
import { daysLeft, daysLeftLabel, WEEKLY_XP } from './logic/weekly';
import { useWeekly } from './ui/useWeekly';

/** Spiele-Übersicht mit Wochen-Herausforderung. Route: /spiele */
export function SpielePage() {
  const bests = useApp((s) => s.gameBests);
  const { week, challenge, status } = useWeekly();
  const target = GAMES[challenge.gameId];

  return (
    <div>
      <PageHeader title="Spiele" subtitle="Kurze Pausen mit Wörtern, die du schon kennst." />

      <section aria-labelledby="woche" className="mb-8 rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="woche" className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-ink-2">
            <Target size={16} aria-hidden /> Wochen-Herausforderung
          </h2>
          {status.done ? <Pill tone="ok">Geschafft, +{WEEKLY_XP} XP</Pill> : <Pill>{daysLeftLabel(daysLeft(dayKey(), week))}</Pill>}
        </div>
        <p className="mt-3 text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-[26px]">{challenge.title}</p>
        <div className="mt-4 flex items-center gap-3">
          <ProgressBar value={status.fraction} tone={status.done ? 'ok' : 'brand'} label={challenge.title} className="h-3" />
          <span className="shrink-0 text-sm font-extrabold tabular text-ink-2">
            {Math.min(status.progress, challenge.target)} / {challenge.target}
          </span>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[15px] text-ink-2">
            {status.done ? (
              <span className="inline-flex items-center gap-1.5 font-bold text-ok-ink">
                <Check size={16} aria-hidden /> Diese Woche erledigt. Nächsten Montag kommt eine neue.
              </span>
            ) : (
              <>Zählt in {target.name}. Zum Abschluss gibt es {WEEKLY_XP} XP.</>
            )}
          </p>
          {!status.done && (
            <Link
              to={`/spiel/${challenge.gameId}`}
              className="inline-flex h-11 items-center rounded-2xl bg-brand px-5 text-[15px] font-bold text-white shadow-[0_3px_0_var(--brand-deep)] hover:brightness-110"
            >
              {status.progress > 0 ? 'Weiter' : 'Los'}
            </Link>
          )}
        </div>
      </section>

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {GAME_LIST.map((g) => {
          const Icon = g.icon;
          const best = bests[g.id] ?? 0;
          return (
            <li key={g.id} className="flex">
              <Link
                to={`/spiel/${g.id}`}
                className="group flex w-full flex-col rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] transition-[transform,background-color] duration-150 hover:bg-surface-2 active:scale-[0.985] sm:p-5"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand-soft-ink">
                  <Icon size={24} aria-hidden />
                </span>
                <span className="mt-3 text-[17px] font-extrabold leading-tight tracking-[-0.01em] text-ink sm:text-[19px]">{g.name}</span>
                <span className="mt-1 text-[14px] leading-snug text-ink-2">{g.teaser}</span>
                <span className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
                  <Pill>{g.duration}</Pill>
                  {best > 0 ? <Pill tone="gold">Bestwert {best}</Pill> : <Pill tone="brand">Neu</Pill>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
