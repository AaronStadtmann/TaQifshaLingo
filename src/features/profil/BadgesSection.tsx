import {
  BookOpen,
  Coffee,
  Crown,
  Feather,
  Flame,
  Gamepad2,
  Lock,
  Mountain,
  PenLine,
  Snowflake,
  Sparkles,
  Star,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import { useApp } from '@/state/store';
import { BADGES, type BadgeDef } from '@/state/badges';
import { cn } from '@/lib/cn';
import { Section } from './parts';
import { formatShortDate } from './stats';

export const BADGE_ICONS: Record<BadgeDef['icon'], LucideIcon> = {
  coffee: Coffee,
  flame: Flame,
  crown: Crown,
  book: BookOpen,
  star: Star,
  trophy: Trophy,
  gamepad: Gamepad2,
  feather: Feather,
  mountain: Mountain,
  sparkles: Sparkles,
  pen: PenLine,
  snowflake: Snowflake,
};

/** Albanische Abzeichen-Namen mit deutscher Bedeutung (Albanisches immer mit Bedeutung) */
const ALBANIAN_TITLES: Record<string, string> = {
  'erste-lektion': 'Der Anfang',
  'e-para-filxhan': 'Die erste Tasse',
  'erste-krone': 'Die erste Krone',
  sprichwort: 'Das weise Wort',
};

export function BadgesSection() {
  const earned = useApp((s) => s.badges);
  const count = BADGES.filter((b) => earned[b.id]).length;
  return (
    <Section
      id="abzeichen"
      title="Abzeichen"
      aside={
        <span className="text-sm font-bold text-ink-2 tabular">
          {count} von {BADGES.length}
        </span>
      }
    >
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {BADGES.map((b) => {
          const at = earned[b.id];
          const Icon = BADGE_ICONS[b.icon] ?? Star;
          const meaning = ALBANIAN_TITLES[b.id];
          return (
            <li
              key={b.id}
              className={cn(
                'flex flex-col gap-2 rounded-[var(--radius-card)] border p-3.5',
                at ? 'border-transparent bg-gold-soft' : 'border-line bg-surface',
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={cn(
                    'grid h-10 w-10 place-items-center rounded-full',
                    at ? 'bg-gold text-[color-mix(in_srgb,var(--gold)_25%,black)]' : 'bg-surface-2 text-ink-3',
                  )}
                >
                  <Icon size={20} strokeWidth={2} aria-hidden />
                </span>
                {!at && <Lock size={14} className="mt-1 text-ink-3" aria-hidden />}
              </div>
              <div>
                <p className={cn('text-[15px] font-extrabold leading-tight', at ? 'text-ink' : 'text-ink-2')}>
                  <span lang={meaning ? 'sq' : undefined}>{b.title}</span>
                  <span className="sr-only">{at ? ', erreicht' : ', noch offen'}</span>
                </p>
                {meaning && <p className={cn('text-[12.5px] italic', at ? 'text-gold-ink' : 'text-ink-3')}>„{meaning}“</p>}
              </div>
              <p className="text-[13px] leading-snug text-ink-2">{b.description}</p>
              {at && <p className="mt-auto text-[12px] font-bold text-gold-ink">Erreicht am {formatShortDate(at)}</p>}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
