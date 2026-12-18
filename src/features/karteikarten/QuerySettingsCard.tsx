import { Eye, Keyboard } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { DialectTag, dialectText } from '@/components/DialectTag';
import { DIALECT_LABEL } from '@/content';
import { useApp } from '@/state/store';
import { cn } from '@/lib/cn';
import { OptionToggle } from './OptionToggle';
import { useKartenSettings } from './settings';

/** Wie wird abgefragt? Modus (Aufdecken / Tippen) und was vorne steht. */
export function QuerySettingsCard() {
  const dialect = useApp((s) => s.settings.dialect);
  const { mode, direction, setMode, setDirection } = useKartenSettings();
  return (
    <Card className="p-5">
      <h2 className="text-lg font-extrabold text-ink">So fragst du ab</h2>
      <p className="mt-1 text-sm text-ink-2">
        Form:{' '}
        <span className="inline-flex items-center gap-1.5 align-middle">
          <DialectTag d={dialect} />
          <span className={cn('font-bold', dialectText(dialect))}>{DIALECT_LABEL[dialect]}</span>
        </span>
        . Umstellen kannst du sie oben in der Kopfzeile.
      </p>

      <div className="mt-4 flex flex-col gap-1.5">
        <span id="karten-modus" className="text-[13px] font-bold text-ink-2">
          Modus
        </span>
        <OptionToggle
          label="Modus"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'reveal', label: <><Eye size={17} aria-hidden /> Aufdecken</> },
            { value: 'type', label: <><Keyboard size={17} aria-hidden /> Tippen</> },
          ]}
        />
        <p className="text-[13px] leading-snug text-ink-3">
          {mode === 'reveal'
            ? 'Karte umdrehen und selbst bewerten, wie gut du sie wusstest.'
            : 'Antwort schreiben. Die App prüft, erkennt andere Formen und erklärt Fehler.'}
        </p>
      </div>

      <div className="mt-4 flex flex-col gap-1.5">
        <span className="text-[13px] font-bold text-ink-2">Vorne steht</span>
        {mode === 'reveal' ? (
          <OptionToggle
            label="Vorne steht"
            value={direction}
            onChange={setDirection}
            options={[
              { value: 'de-sq', label: 'Deutsch' },
              { value: 'sq-de', label: 'Albanisch' },
            ]}
          />
        ) : (
          <p className="rounded-xl bg-surface-2 px-3 py-2.5 text-[13.5px] leading-snug text-ink-2">
            Beim Tippen steht immer Deutsch vorne, du schreibst die albanische Form.
          </p>
        )}
      </div>
    </Card>
  );
}
