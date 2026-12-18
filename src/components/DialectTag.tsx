import type { DialectKey } from '@/content/schema';
import { cn } from '@/lib/cn';

const label = { gj: 'GJ', st: 'ST', to: 'TO' } as const;
const title = { gj: 'Gjakova (Gegisch)', st: 'Standard', to: 'Tosk' } as const;

/** Kleines Etikett GJ / ST / TO, damit man die Formen auch ohne Farben unterscheidet */
export function DialectTag({ d, className, solid }: { d: DialectKey; className?: string; solid?: boolean }) {
  return (
    <abbr
      title={title[d]}
      className={cn(
        'inline-grid h-[18px] min-w-[26px] place-items-center rounded-md px-1 text-[11px] font-extrabold no-underline tracking-wider',
        d === 'gj'
          ? solid
            ? 'bg-gj text-white'
            : 'bg-gj-soft text-gj-ink'
          : solid
            ? 'bg-st text-white'
            : 'bg-st-soft text-st-ink',
        className,
      )}
    >
      {label[d]}
    </abbr>
  );
}

/** Textfarbe einer Form: GJ blau, ST rot, TO rot + kursiv */
export function dialectText(d: DialectKey): string {
  return d === 'gj' ? 'text-gj-ink' : d === 'st' ? 'text-st-ink' : 'text-st-ink italic';
}
