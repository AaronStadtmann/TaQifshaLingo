/**
 * Kleine Bausteine, die mehrere Übungsarten teilen.
 */
import { useEffect, type ReactNode, type RefObject } from 'react';
import type { DialectKey, Forms, PartOfSpeech, Word } from '@/content/schema';
import { DialectTag, dialectText } from '@/components/DialectTag';
import { cn } from '@/lib/cn';

export const POS_LABEL: Record<PartOfSpeech, string> = {
  nomen: 'Nomen',
  verb: 'Verb',
  adjektiv: 'Adjektiv',
  adverb: 'Adverb',
  pronomen: 'Pronomen',
  zahl: 'Zahl',
  praeposition: 'Präposition',
  konjunktion: 'Konjunktion',
  partikel: 'Partikel',
  ausdruck: 'Ausdruck',
  redewendung: 'Redewendung',
  sprichwort: 'Sprichwort',
};

export const GENDER_LABEL: Record<NonNullable<Word['gender']>, string> = {
  m: 'männlich',
  f: 'weiblich',
  n: 'sächlich',
};

export const DIALECT_IN: Record<DialectKey, string> = { gj: 'in Gjakova', st: 'im Standard', to: 'im Tosk' };
export const DIALECT_NAME: Record<DialectKey, string> = { gj: 'Gjakova', st: 'Standard', to: 'Tosk' };

/** Überschrift einer Aufgabe („Was heißt das?“) */
export function TaskTitle({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h2 className={cn('text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-[26px]', className)}>
      {children}
    </h2>
  );
}

/** Albanischer Text in der Farbe seiner Form, mit Etikett GJ / ST / TO */
export function SqText({
  d,
  children,
  className,
  tagClassName,
  solidTag,
}: {
  d: DialectKey;
  children: ReactNode;
  className?: string;
  tagClassName?: string;
  solidTag?: boolean;
}) {
  return (
    <span className="inline-flex items-baseline gap-2">
      <DialectTag d={d} solid={solidTag} className={cn('relative -top-px shrink-0 self-center', tagClassName)} />
      <span lang="sq" className={cn(dialectText(d), className)}>
        {children}
      </span>
    </span>
  );
}

/** Alle drei Formen kompakt untereinander, jede mit Etikett (abgefragte Form zuerst). Tosk nur, wenn anders als Standard. */
export function TaggedForms({ forms, first, className }: { forms: Forms; first: DialectKey; className?: string }) {
  const order = [first, ...(['gj', 'st', 'to'] as DialectKey[]).filter((d) => d !== first)];
  const shown = order.filter((d) => !(d === 'to' && first !== 'to' && forms.to === forms.st) && !(d === 'st' && first === 'to' && forms.st === forms.to));
  return (
    <span className={cn('flex flex-col gap-1', className)}>
      {shown.map((d, i) => (
        <SqText key={d} d={d} className={cn(i === 0 ? 'font-bold' : 'font-semibold')}>
          {forms[d]}
        </SqText>
      ))}
    </span>
  );
}

export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong' | 'muted';

/** Große Antwort-Option mit Ziffer (Tastatur 1–4) */
export function OptionButton({
  index,
  state,
  onClick,
  disabled,
  children,
  lang,
  className,
}: {
  index?: number;
  state: OptionState;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
  lang?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      data-lesson-option
      onClick={onClick}
      disabled={disabled}
      aria-pressed={state === 'selected'}
      className={cn(
        'group flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[17px] font-bold transition-[background-color,border-color,box-shadow,transform] duration-150',
        'disabled:cursor-default',
        state === 'idle' &&
          'border-line-strong bg-surface text-ink shadow-[0_3px_0_var(--line-strong)] hover:bg-surface-2 active:translate-y-[2px] active:shadow-none',
        state === 'selected' && 'border-brand bg-brand-soft text-brand-soft-ink shadow-[0_3px_0_var(--brand)]',
        state === 'correct' && 'border-ok bg-ok-soft text-ok-ink',
        state === 'wrong' && 'border-err bg-err-soft text-err',
        state === 'muted' && 'border-line bg-surface text-ink-3',
        className,
      )}
    >
      {index !== undefined && (
        <span
          aria-hidden
          className={cn(
            'grid h-7 w-7 shrink-0 place-items-center rounded-lg border text-[13px] font-extrabold tabular',
            state === 'selected' ? 'border-brand text-brand-soft-ink' : 'border-line-strong text-ink-3',
            (state === 'correct' || state === 'wrong') && 'border-current text-current',
          )}
        >
          {index + 1}
        </span>
      )}
      <span lang={lang} className="min-w-0 flex-1 break-words">
        {children}
      </span>
    </button>
  );
}

/** Ziffern 1–n wählen eine Option (nicht, während man in ein Feld tippt) */
export function useDigitKeys(count: number, onPick: (i: number) => void, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (document.querySelector('[role="dialog"]')) return;
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= count) {
        e.preventDefault();
        onPick(n - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [count, onPick, enabled]);
}

/** Leiste mit „ë“ und „ç“ zum Einfügen an der Schreibmarke */
export function SpecialKeys({
  inputRef,
  value,
  onChange,
  disabled,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  const insert = (ch: string) => {
    const el = inputRef.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const next = value.slice(0, start) + ch + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + ch.length, start + ch.length);
    });
  };
  return (
    <div className="flex gap-2" role="group" aria-label="Sonderzeichen">
      {['ë', 'ç', 'Ë', 'Ç'].map((ch) => (
        <button
          key={ch}
          type="button"
          disabled={disabled}
          // Fokus im Eingabefeld lassen (sonst springt die Tastatur auf dem iPhone weg)
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => insert(ch)}
          aria-label={`${ch} einfügen`}
          className="grid h-11 min-w-11 place-items-center rounded-xl border border-line-strong bg-surface px-3 text-lg font-bold text-ink shadow-[0_2px_0_var(--line-strong)] hover:bg-surface-2 active:translate-y-[2px] active:shadow-none disabled:opacity-45"
        >
          <span lang="sq">{ch}</span>
        </button>
      ))}
    </div>
  );
}

/** Sprechblase im Dialog. `you` = eigene Zeile (rechts, weinrot getönt). */
export function ChatBubble({
  speaker,
  you,
  d,
  text,
  de,
  showDe,
  onToggleDe,
  className,
}: {
  speaker: string;
  you?: boolean;
  d: DialectKey;
  text: string;
  de?: string;
  showDe?: boolean;
  onToggleDe?: () => void;
  className?: string;
}) {
  const body = (
    <>
      <span className={cn('mb-1 block text-xs font-extrabold', you ? 'text-brand-soft-ink' : 'text-ink-3')}>{speaker}</span>
      <SqText d={d} className="text-[17px] font-bold leading-snug">
        {text}
      </SqText>
      {de && showDe && <span className="mt-1.5 block text-[15px] leading-snug text-ink-2">{de}</span>}
    </>
  );
  const shape = cn(
    'max-w-[85%] rounded-3xl border px-4 py-3 text-left',
    you ? 'self-end rounded-br-lg border-brand-soft bg-brand-soft' : 'self-start rounded-bl-lg border-line bg-surface shadow-[var(--shadow-card)]',
    className,
  );
  if (!onToggleDe || !de) return <div className={shape}>{body}</div>;
  return (
    <button
      type="button"
      onClick={onToggleDe}
      aria-expanded={!!showDe}
      className={cn(shape, 'transition-colors hover:border-line-strong')}
    >
      {body}
      <span className="sr-only">{showDe ? ' (Übersetzung ausblenden)' : ' (Antippen für Deutsch)'}</span>
    </button>
  );
}
