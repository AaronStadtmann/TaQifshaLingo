import { useId, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { copyText } from '@/lib/download';
import { cn } from '@/lib/cn';

/**
 * Text zum Kopieren: schreibgeschütztes Feld + „Kopieren“.
 * Klappt das Kopieren nicht (manche Vorschauen sperren es), wird der Text markiert,
 * damit man ihn selbst kopieren kann.
 */
export function CopyBox({
  text,
  label,
  rows = 8,
  copyLabel = 'Kopieren',
  onBeforeCopy,
  className,
}: {
  text: string;
  label: string;
  rows?: number;
  copyLabel?: string;
  /** false zurückgeben, um das Kopieren abzubrechen (z. B. bei Fehlern im Formular) */
  onBeforeCopy?: () => boolean;
  className?: string;
}) {
  const id = useId();
  const area = useRef<HTMLTextAreaElement>(null);
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');

  const copy = async () => {
    if (onBeforeCopy && !onBeforeCopy()) return;
    const ok = await copyText(text);
    setState(ok ? 'ok' : 'fail');
    if (!ok) {
      area.current?.focus();
      area.current?.select();
    }
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={id} className="text-sm font-bold text-ink">
        {label}
      </label>
      <textarea
        ref={area}
        id={id}
        readOnly
        rows={rows}
        value={text}
        onFocus={(e) => e.currentTarget.select()}
        className="w-full resize-y rounded-xl border border-line-strong bg-surface-2 px-3.5 py-3 font-mono text-[13.5px] leading-snug text-ink"
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={copy}>
          {state === 'ok' ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
          {state === 'ok' ? 'Kopiert' : copyLabel}
        </Button>
        <p aria-live="polite" className={cn('text-[13.5px]', state === 'fail' ? 'font-semibold text-err' : 'text-ink-2')}>
          {state === 'ok' && 'Liegt in der Zwischenablage.'}
          {state === 'fail' && 'Kopieren ging hier nicht. Der Text ist markiert, kopier ihn bitte selbst.'}
        </p>
      </div>
    </div>
  );
}
