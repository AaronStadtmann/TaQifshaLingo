import { Link } from 'react-router';
import { Flame, Zap, Snowflake } from 'lucide-react';
import { useApp } from '@/state/store';
import { useToday } from '@/state/selectors';
import { DialectSwitch } from '@/components/DialectSwitch';
import { Logo } from '@/components/Logo';
import { cn } from '@/lib/cn';

export function Header() {
  const xp = useApp((s) => s.xpTotal);
  const streak = useApp((s) => s.streak);
  const today = useToday();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/85 pt-safe backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4 sm:h-[72px] sm:px-6">
        <Link to="/" aria-label="TaqifshaLingo, zum Lernpfad" className="shrink-0">
          <span className="hidden sm:inline"><Logo /></span>
          <span className="sm:hidden"><Logo withText={false} /></span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden md:inline"><DialectSwitch /></span>
          <span className="md:hidden"><DialectSwitch compact /></span>
          <Link
            to="/profil"
            title={today.reached ? 'Tagesziel heute erreicht' : 'Streak: Tage am Stück mit erreichtem Tagesziel'}
            className={cn(
              'inline-flex h-9 items-center gap-1 rounded-full px-2.5 text-sm font-extrabold tabular sm:h-10 sm:px-3',
              today.reached ? 'bg-[color-mix(in_srgb,var(--flame)_16%,transparent)] text-flame' : 'bg-surface-2 text-ink-3',
            )}
          >
            <Flame size={18} fill={today.reached ? 'currentColor' : 'none'} strokeWidth={2.2} />
            {streak.current}
            {streak.freezes > 0 && <Snowflake size={13} className="text-frost" aria-label={`${streak.freezes} Frostschutz`} />}
          </Link>
          <span className="inline-flex h-9 items-center gap-1 rounded-full bg-gold-soft px-2.5 text-sm font-extrabold text-gold-ink tabular sm:h-10 sm:px-3.5">
            <Zap size={17} fill="currentColor" strokeWidth={0} />
            {xp} <span className="hidden sm:inline">XP</span>
          </span>
        </div>
      </div>
    </header>
  );
}
