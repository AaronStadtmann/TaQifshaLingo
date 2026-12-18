/**
 * Kleine Bausteine fürs Profil: Abschnitt, Auswahl-Schalter (echte Radio-Felder, 44px Ziele), Hinweis-Box.
 */
import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, XCircle, type LucideIcon } from 'lucide-react';
import type { DialectKey } from '@/content/schema';
import { cn } from '@/lib/cn';

export const SCROLL_OFFSET = 'scroll-mt-[calc(env(safe-area-inset-top)+84px)] sm:scroll-mt-[calc(env(safe-area-inset-top)+96px)]';

export function Section({
  id,
  title,
  aside,
  description,
  children,
  className,
}: {
  id: string;
  title: string;
  aside?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-titel`} className={cn(SCROLL_OFFSET, className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2
          id={`${id}-titel`}
          tabIndex={-1}
          className="text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-ink outline-none sm:text-2xl"
        >
          {title}
        </h2>
        {aside}
      </div>
      {description && <p className="mt-1 max-w-[62ch] text-[15px] text-ink-2">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

const DIALECT_SHORT: Record<DialectKey, string> = { gj: 'GJ', st: 'ST', to: 'TO' };
const DIALECT_TITLE: Record<DialectKey, string> = { gj: 'Gjakova (Gegisch)', st: 'Standard', to: 'Tosk' };

/** Etikett GJ/ST/TO in der Textfarbe (sichtbar auf heller und gefüllter Fläche) */
export function OutlineTag({ d }: { d: DialectKey }) {
  return (
    <abbr
      title={DIALECT_TITLE[d]}
      className="inline-grid h-[18px] min-w-[26px] place-items-center rounded-md border border-current px-1 text-[10px] font-extrabold not-italic tracking-wider no-underline"
    >
      {DIALECT_SHORT[d]}
    </abbr>
  );
}

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
  /** zweite Zeile, z. B. „20 XP“ */
  sub?: string;
  /** Sprach-Option: blau (GJ) oder rot (ST, TO kursiv), immer mit Etikett */
  dialect?: DialectKey;
  icon?: LucideIcon;
}

function optionClass(active: boolean, dialect?: DialectKey) {
  if (dialect === 'gj') {
    return active
      ? 'bg-gj text-white shadow-sm dark:bg-gj-soft dark:text-gj-ink dark:shadow-none dark:ring-2 dark:ring-inset dark:ring-gj'
      : 'text-gj-ink hover:bg-gj-soft';
  }
  if (dialect) {
    return active
      ? 'bg-st text-white shadow-sm dark:bg-st-soft dark:text-st-ink dark:shadow-none dark:ring-2 dark:ring-inset dark:ring-st'
      : 'text-st-ink hover:bg-st-soft';
  }
  return active ? 'bg-surface text-ink shadow-sm ring-1 ring-line-strong' : 'text-ink-2 hover:bg-surface hover:text-ink';
}

/**
 * Auswahl als Segment-Leiste aus echten Radio-Feldern
 * (Pfeiltasten, Bildschirmleser und Beschriftung funktionieren von selbst).
 * Ab mittlerer Breite stehen Titel und Schalter nebeneinander wie in den Systemeinstellungen.
 */
export function ChoiceGroup<T extends string>({
  name,
  legend,
  description,
  value,
  options,
  onChange,
  stacked,
}: {
  name: string;
  legend: string;
  description?: ReactNode;
  value: T;
  options: ChoiceOption<T>[];
  onChange: (v: T) => void;
  /** Titel immer über dem Schalter (statt daneben) */
  stacked?: boolean;
}) {
  const legendId = `${name}-titel`;
  const descId = description ? `${name}-hinweis` : undefined;
  return (
    <div
      role="radiogroup"
      aria-labelledby={legendId}
      aria-describedby={descId}
      className={cn('grid gap-3', !stacked && 'md:grid-cols-[minmax(0,1fr)_minmax(0,23rem)] md:items-center md:gap-8')}
    >
      <div>
        <p id={legendId} className="text-[15px] font-bold text-ink">
          {legend}
        </p>
        {description && (
          <p id={descId} className="mt-0.5 text-sm text-ink-2">
            {description}
          </p>
        )}
      </div>
      <div
        className="grid gap-1 rounded-2xl border border-line bg-surface-2 p-1"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((o) => {
          const active = o.value === value;
          const Icon = o.icon;
          return (
            <label
              key={o.value}
              className={cn(
                'flex min-h-11 cursor-pointer select-none flex-col items-center justify-center rounded-xl px-1.5 py-1.5 text-center text-[13px] font-bold leading-tight transition-colors duration-150 sm:text-sm',
                'has-[:focus-visible]:outline has-[:focus-visible]:outline-[2.5px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gj',
                optionClass(active, o.dialect),
              )}
            >
              <input
                type="radio"
                className="sr-only"
                name={name}
                value={o.value}
                checked={active}
                onChange={() => onChange(o.value)}
              />
              {Icon && <Icon size={17} strokeWidth={2.1} aria-hidden className="mb-1 shrink-0" />}
              <span className="inline-flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5">
                {o.dialect && <OutlineTag d={o.dialect} />}
                <span className={cn(o.dialect === 'to' && 'italic')}>{o.label}</span>
              </span>
              {o.sub && (
                <span className={cn('mt-0.5 text-[12px] font-semibold tabular', active ? '' : 'text-ink-2')}>{o.sub}</span>
              )}
            </label>
          );
        })}
      </div>
    </div>
  );
}

const NOTICE = {
  ok: { icon: CheckCircle2, cls: 'bg-ok-soft text-ok-ink' },
  err: { icon: XCircle, cls: 'bg-err-soft text-err' },
  hint: { icon: AlertTriangle, cls: 'bg-hint-soft text-hint-ink' },
  neutral: { icon: Info, cls: 'bg-surface-2 text-ink-2' },
} as const;

/** Farbige Meldung mit Symbol (Erfolg, Fehler, Warnung, neutral) */
export function Notice({
  tone,
  title,
  children,
  className,
  live,
}: {
  tone: keyof typeof NOTICE;
  title?: string;
  children?: ReactNode;
  className?: string;
  /** für Ergebnis-Meldungen: wird vorgelesen */
  live?: boolean;
}) {
  const { icon: Icon, cls } = NOTICE[tone];
  return (
    <div
      role={live ? (tone === 'err' ? 'alert' : 'status') : undefined}
      className={cn('flex gap-3 rounded-2xl px-4 py-3 text-[14.5px] leading-snug', cls, className)}
    >
      <Icon size={19} className="mt-px shrink-0" aria-hidden />
      <div className="min-w-0">
        {title && <p className="font-bold">{title}</p>}
        {children && <div className={cn(title && 'mt-0.5')}>{children}</div>}
      </div>
    </div>
  );
}
