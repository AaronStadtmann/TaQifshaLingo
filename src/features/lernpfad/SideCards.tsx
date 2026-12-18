import { Link } from 'react-router';
import { ArrowRight, Flame, Target, Trophy, Layers } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { useApp } from '@/state/store';
import { useDueCount, useToday } from '@/state/selectors';
import { cn } from '@/lib/cn';

function goalText(today: { xp: number; goal: number; reached: boolean }) {
  return today.reached ? 'Geschafft!' : `Noch ${today.goal - today.xp} XP bis zum Tagesziel`;
}

/** Tagesziel mit Ring, Streak-Flamme und Text */
export function GoalCard({ compact }: { compact?: boolean }) {
  const today = useToday();
  const streak = useApp((s) => s.streak.current);
  const value = today.goal ? today.xp / today.goal : 0;
  const shown = Math.min(today.xp, today.goal);
  return (
    <Card className={cn(compact ? 'p-3.5' : 'p-5')}>
      <div className={cn('flex items-center', compact ? 'gap-3' : 'gap-4')}>
        <ProgressRing value={value} size={compact ? 52 : 72} stroke={compact ? 6 : 8}>
          <Target size={compact ? 18 : 24} className="text-gold-ink" aria-hidden />
        </ProgressRing>
        <div className="min-w-0">
          <h2 className={cn('font-extrabold text-ink', compact ? 'text-[15px]' : 'text-xl')}>Tagesziel</h2>
          <p className={cn('font-bold tabular text-gold-ink', compact ? 'text-[13px]' : 'text-[15px]')}>
            {shown} / {today.goal} XP
          </p>
        </div>
      </div>
      <p className={cn('text-ink-2', compact ? 'mt-2 text-[13px] leading-snug' : 'mt-3 text-[15px]')}>{goalText(today)}</p>
      <p
        className={cn(
          'mt-2 inline-flex items-center gap-1 font-bold',
          compact ? 'text-[13px]' : 'text-sm',
          today.reached ? 'text-flame' : 'text-ink-3',
        )}
      >
        <Flame size={compact ? 15 : 17} fill={today.reached ? 'currentColor' : 'none'} strokeWidth={2.2} aria-hidden />
        {streak === 1 ? '1 Tag Serie' : `${streak} Tage Serie`}
      </p>
    </Card>
  );
}

/** „Lust auf eine Wiederholung?“ in hellem Blau (Karteikarten sind Sprachstoff, daher Gjakova-Blau) */
export function ReviewCard({ compact }: { compact?: boolean }) {
  const due = useDueCount();
  return (
    <div className={cn('flex flex-col rounded-[var(--radius-card)] border border-line bg-gj-soft text-gj-ink', compact ? 'p-3.5' : 'p-5')}>
      <div className="flex items-start gap-3">
        <h2 className={cn('flex-1 font-extrabold leading-tight', compact ? 'text-[15px]' : 'text-xl')}>Lust auf eine Wiederholung?</h2>
        {!compact && <Layers size={30} strokeWidth={1.7} aria-hidden className="shrink-0 opacity-80" />}
      </div>
      <p className={cn('mt-2 leading-snug', compact ? 'text-[13px]' : 'text-[15px]')}>
        {due === 0 ? 'Gerade ist nichts fällig. Zum Üben geht es trotzdem.' : due === 1 ? '1 Karteikarte ist fällig.' : `${due} Karteikarten sind fällig.`}
      </p>
      <Link
        to="/karteikarten"
        className={cn('mt-auto inline-flex min-h-11 items-center gap-1.5 pt-2 font-extrabold underline-offset-4 hover:underline', compact ? 'text-[13px]' : 'text-[15px]')}
      >
        Zu den Karteikarten <ArrowRight size={compact ? 14 : 16} aria-hidden />
      </Link>
    </div>
  );
}

/** Wochen-Herausforderung als Link zu den Spielen */
export function WeeklyCard() {
  const done = useApp((s) => s.weekly.done.length);
  return (
    <Link
      to="/spiele"
      className="flex min-h-11 items-center gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-4 shadow-[var(--shadow-card)] hover:bg-surface-2"
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold-ink">
        <Trophy size={22} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-extrabold text-ink">Wochen-Herausforderung</span>
        <span className="block text-[13px] text-ink-2">{done > 0 ? 'Diese Woche schon geschafft. Mehr bei den Spielen.' : 'Spiele eine Runde und sammle Bonus-XP.'}</span>
      </span>
      <ArrowRight size={18} className="shrink-0 text-ink-3" aria-hidden />
    </Link>
  );
}
