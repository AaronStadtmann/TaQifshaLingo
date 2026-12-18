import { useState } from 'react';
import { Bell, ChevronDown, Copy, Monitor, Moon, RotateCcw, Sun } from 'lucide-react';
import { useApp, type Settings } from '@/state/store';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { copyText } from '@/lib/download';
import { cn } from '@/lib/cn';
import { ChoiceGroup, SCROLL_OFFSET, Section, type ChoiceOption } from './parts';

const THEME: ChoiceOption<Settings['theme']>[] = [
  { value: 'light', label: 'Hell', icon: Sun },
  { value: 'dark', label: 'Dunkel', icon: Moon },
  { value: 'system', label: 'Wie das System', icon: Monitor },
];
const COACH: ChoiceOption<Settings['coach']>[] = [
  { value: 'off', label: 'Aus' },
  { value: 'errors', label: 'Nur bei Fehlern' },
  { value: 'always', label: 'Immer' },
];
const DIALECT: ChoiceOption<Settings['dialect']>[] = [
  { value: 'gj', label: 'Gjakova', dialect: 'gj' },
  { value: 'st', label: 'Standard', dialect: 'st' },
  { value: 'to', label: 'Tosk', dialect: 'to' },
];
const TOSK: ChoiceOption<Settings['showTosk']>[] = [
  { value: 'always', label: 'Immer zeigen' },
  { value: 'tap', label: 'Nur auf Antippen' },
];
const GOAL: ChoiceOption<'10' | '20' | '50'>[] = [
  { value: '10', label: 'Locker', sub: '10 XP' },
  { value: '20', label: 'Normal', sub: '20 XP' },
  { value: '50', label: 'Ehrgeizig', sub: '50 XP' },
];
const ANSWERS: ChoiceOption<Settings['answerMode']>[] = [
  { value: 'tiles', label: 'Kacheln' },
  { value: 'mixed', label: 'Gemischt' },
  { value: 'typing', label: 'Tippen' },
];

/** Adresse der App ohne #/route (für den Link in der Erinnerung) */
function appAddress(): string {
  if (typeof location === 'undefined') return '';
  return `${location.origin}${location.pathname}`;
}

export function SettingsSection() {
  const settings = useApp((s) => s.settings);
  const set = useApp((s) => s.setSettings);

  return (
    <Section id="einstellungen" title="Einstellungen" description="Änderungen gelten sofort.">
      <Card className="divide-y divide-line">
        <div className="p-4 sm:p-5">
          <ChoiceGroup name="theme" legend="Darstellung" value={settings.theme} options={THEME} onChange={(v) => set({ theme: v })} />
        </div>
        <div className="p-4 sm:p-5">
          <ChoiceGroup
            name="coach"
            legend="Coach Foffelli"
            description="Wann Foffelli dir Tipps gibt: bei neuen Wörtern, nach Fehlern und am Ende einer Lektion."
            value={settings.coach}
            options={COACH}
            onChange={(v) => set({ coach: v })}
          />
        </div>
        <div className="p-4 sm:p-5">
          <ChoiceGroup
            name="dialect"
            legend="Abgefragte Form"
            description="Diese Form fragt die App ab. Die anderen beiden siehst du immer mit."
            value={settings.dialect}
            options={DIALECT}
            onChange={(v) => set({ dialect: v })}
          />
        </div>
        <div className="p-4 sm:p-5">
          <ChoiceGroup
            name="tosk"
            legend="Tosk-Form"
            description="Die südalbanische Form gleich zeigen oder erst, wenn du sie antippst."
            value={settings.showTosk}
            options={TOSK}
            onChange={(v) => set({ showTosk: v })}
          />
        </div>
        <div className="p-4 sm:p-5">
          <ChoiceGroup
            name="goal"
            legend="Tagesziel"
            description="Eine Lektion bringt 10 XP, ohne Fehler 15 XP."
            value={String(settings.dailyGoal) as '10' | '20' | '50'}
            options={GOAL}
            onChange={(v) => set({ dailyGoal: Number(v) as Settings['dailyGoal'] })}
          />
        </div>
        <div className="p-4 sm:p-5">
          <ChoiceGroup
            name="answers"
            legend="Antworten"
            description="Aus Kacheln wählen, selbst tippen oder beides im Wechsel."
            value={settings.answerMode}
            options={ANSWERS}
            onChange={(v) => set({ answerMode: v })}
          />
        </div>
        <ReminderRow />
        <div className="p-4 sm:p-5">
          <Button variant="ghost" className="-ml-2 px-2" onClick={() => set({ onboardingDone: false })}>
            <RotateCcw size={17} aria-hidden />
            Willkommen noch einmal ansehen
          </Button>
        </div>
      </Card>
    </Section>
  );
}

function ReminderRow() {
  const time = useApp((s) => s.settings.reminderTime);
  const set = useApp((s) => s.setSettings);
  const [copied, setCopied] = useState<'ok' | 'fail' | null>(null);
  const address = appAddress();

  const copy = async () => setCopied((await copyText(address)) ? 'ok' : 'fail');

  return (
    <div id="erinnerung" className={cn('p-4 sm:p-5', SCROLL_OFFSET)}>
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,23rem)] md:items-center md:gap-8">
        <div>
          <h3 id="erinnerung-titel" tabIndex={-1} className="text-[15px] font-bold text-ink outline-none">
            Erinnerung
          </h3>
          <p className="mt-0.5 text-sm text-ink-2">
            Echte Push-Nachrichten gehen ohne Server nicht. Die iPhone-App „Erinnerungen“ kann dich aber jeden Tag
            erinnern.
          </p>
        </div>
        <div className="flex items-center gap-3 md:justify-end">
          <label htmlFor="erinnerung-zeit" className="flex items-center gap-2 text-sm font-semibold text-ink-2">
            <Bell size={17} aria-hidden className="text-ink-3" />
            Uhrzeit
          </label>
          <input
            id="erinnerung-zeit"
            type="time"
            value={time}
            onChange={(e) => e.target.value && set({ reminderTime: e.target.value })}
            className="h-11 rounded-xl border border-line-strong bg-surface px-3 text-base font-bold text-ink tabular"
          />
        </div>
      </div>

      <details className="group mt-4 rounded-2xl bg-surface-2">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-2 text-[15px] font-bold text-ink [&::-webkit-details-marker]:hidden">
          So richtest du die Erinnerung ein
          <ChevronDown size={18} aria-hidden className="shrink-0 text-ink-3 transition-transform group-open:rotate-180" />
        </summary>
        <div className="px-4 pb-4">
          <ol className="flex list-decimal flex-col gap-2 pl-5 text-[14.5px] leading-snug text-ink-2 marker:font-bold marker:text-ink-3">
            <li>Öffne auf dem iPhone die App „Erinnerungen“ und tippe auf „Neue Erinnerung“. Titel zum Beispiel: „Albanisch üben“.</li>
            <li>
              Öffne die Details, schalte „Datum“ und „Uhrzeit“ ein und stell <strong className="font-bold text-ink tabular">{time} Uhr</strong> ein.
            </li>
            <li>Bei „Wiederholen“ wählst du „Täglich“.</li>
            <li>Bei „URL“ fügst du die Adresse der App ein:</li>
          </ol>
          <div className="mt-2 flex flex-wrap items-center gap-2 pl-5">
            <code className="min-w-0 max-w-full break-all rounded-lg bg-surface px-2.5 py-1.5 text-[13px] text-ink">{address}</code>
            <Button variant="secondary" onClick={copy}>
              <Copy size={15} aria-hidden />
              Adresse kopieren
            </Button>
            <span role="status" className="text-[13px] text-ink-2">
              {copied === 'ok' ? 'Kopiert.' : copied === 'fail' ? 'Kopieren ging nicht. Markiere die Adresse von Hand.' : ''}
            </span>
          </div>
          <p className="mt-3 pl-5 text-[13.5px] leading-snug text-ink-2">
            Der Link öffnet Safari. Dein Fortschritt liegt aber in der App auf dem Home-Bildschirm. Tippe zum Lernen
            also am besten dort auf TaqifshaLingo.
          </p>
        </div>
      </details>
    </div>
  );
}
