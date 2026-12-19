import { useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { allProverbs, allWords, contentErrors, topics } from '@/content';
import type { DialectKey } from '@/content/schema';
import { useApp } from '@/state/store';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';
import { DialectTag, dialectText } from '@/components/DialectTag';
import { Logo } from '@/components/Logo';
import { cn } from '@/lib/cn';
import { Notice, Section } from './parts';
import { formatNumber, isDeleteConfirmation } from './stats';
import { useBackupExport } from './BackupSection';

/** Anzahl Themen, Wörter, Sprichwörter + Ladefehler */
export function ContentSection() {
  const custom = useApp((s) => s.customWords.length);
  const rows: [string, number][] = [
    ['Themen', topics.length],
    ['Wörter', allWords.length],
    ['Sprichwörter', allProverbs.length],
    ['Eigene Wörter', custom],
  ];
  return (
    <Section id="inhalte" title="Inhalte">
      <Card className="p-4 sm:p-5">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
          {rows.map(([label, n]) => (
            <div key={label}>
              <dt className="text-[13px] font-semibold text-ink-2">{label}</dt>
              <dd className="text-[22px] font-extrabold leading-tight text-ink tabular">{formatNumber(n)}</dd>
            </div>
          ))}
        </dl>
        {topics.length === 0 && contentErrors.length === 0 && (
          <Notice tone="neutral" className="mt-4">
            Noch keine Themen gefunden. Sie kommen als Dateien in den Ordner „inhalte“.
          </Notice>
        )}
        {contentErrors.length > 0 && (
          <Notice tone="err" className="mt-4" title={`${contentErrors.length} ${contentErrors.length === 1 ? 'Datei konnte' : 'Dateien konnten'} nicht geladen werden`}>
            <ul className="mt-1 flex flex-col gap-1 text-[13px]">
              {contentErrors.map((e) => (
                <li key={e} className="break-words">
                  {e}
                </li>
              ))}
            </ul>
          </Notice>
        )}
      </Card>
    </Section>
  );
}

const FORMS: { d: DialectKey; name: string; text: string; example: string }[] = [
  { d: 'gj', name: 'Gjakova (Gegisch)', text: 'So spricht man in Gjakova und im ganzen Kosovo. Die Hauptform der App.', example: 'Qysh je?' },
  { d: 'st', name: 'Standard', text: 'Die Schriftsprache für Schule, Ämter und Nachrichten.', example: 'Si je?' },
  { d: 'to', name: 'Tosk', text: 'So klingt es im Süden Albaniens, die Grundlage des Standards.', example: 'Si je, mor?' },
];

export function AboutSection() {
  return (
    <Section id="ueber" title="Über TaqifshaLingo">
      <Card className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <Logo />
        </div>
        <p className="text-[15px] leading-snug text-ink-2">
          Albanisch aus Gjakova lernen, mit Standard und Tosk. Ohne Konto und ohne Server: alles bleibt auf deinem
          Gerät. Coach Foffelli ist die Französische Bulldogge aus dem Logo und erklärt dir beim Kaffee im Basar von Gjakova, wo und wie
          man ein Wort benutzt.
        </p>

        <div>
          <h3 className="text-[15px] font-bold text-ink">Drei Formen, ein Satz: „Wie geht’s?“</h3>
          <ul className="mt-2 flex flex-col gap-2.5">
            {FORMS.map((f) => (
              <li key={f.d} className="flex items-start gap-3">
                <DialectTag d={f.d} className="mt-[3px]" />
                <div className="min-w-0 text-[14.5px] leading-snug">
                  <p>
                    <span className="font-bold text-ink">{f.name}</span>{' '}
                    <span lang="sq" className={cn('font-bold', dialectText(f.d))}>
                      {f.example}
                    </span>
                  </p>
                  <p className="text-ink-2">{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <Notice tone="neutral">
          Gegisch hat keine feste Rechtschreibung. Die gegischen Formen folgen der Schreibweise, die man im Kosovo im
          Alltag sieht, und sollten noch von einem Muttersprachler aus Gjakova geprüft werden.
        </Notice>

        <p className="text-[13.5px] leading-snug text-ink-2">
          <span className="font-bold text-ink">Quellen:</span> Grundlage ist das Recherche-Dokument der App
          (docs/recherche.md), unter anderem Wikipedia zu Gegisch und den albanischen Dialekten, die Arbeiten von Naim
          Berisha zur Mundart von Gjakova (<span lang="sq">Gjurmime Albanologjike</span>, 2019) und die Ohio State
          University zu Grüßen im Standard.
        </p>
      </Card>
    </Section>
  );
}

/** Fortschritt zurücksetzen, mit Bestätigung durch Eintippen von „löschen“ */
export function DangerZone() {
  const resetProgress = useApp((s) => s.resetProgress);
  const exp = useBackupExport();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [done, setDone] = useState(false);
  const ok = isDeleteConfirmation(value);

  const close = () => {
    setOpen(false);
    setValue('');
  };
  const confirm = () => {
    if (!ok) return;
    resetProgress();
    setDone(true);
    close();
  };

  return (
    <Section id="gefahrenzone" title="Gefahrenzone">
      <Card className="flex flex-col gap-3 border-[color-mix(in_srgb,var(--err)_30%,var(--line))] p-4 sm:p-5">
        <div>
          <h3 className="text-[15px] font-bold text-ink">Fortschritt zurücksetzen</h3>
          <p className="mt-0.5 text-sm text-ink-2">
            Löscht XP, Serie, Karteikarten, Abzeichen und eigene Wörter auf diesem Gerät. Deine Einstellungen bleiben.
          </p>
        </div>
        <Button variant="danger" className="self-start" onClick={() => { setDone(false); setOpen(true); }}>
          <Trash2 size={17} aria-hidden />
          Fortschritt zurücksetzen
        </Button>
        {done && (
          <Notice tone="neutral" live>
            Dein Fortschritt wurde zurückgesetzt. Du startest wieder bei null.
          </Notice>
        )}
      </Card>

      <Sheet
        open={open}
        onClose={close}
        title="Wirklich alles löschen?"
        footer={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={close}>
              Abbrechen
            </Button>
            <Button variant="danger" disabled={!ok} onClick={confirm}>
              Endgültig löschen
            </Button>
          </div>
        }
      >
        <p className="text-[15px] text-ink-2">
          XP, Serie, Kronen, Karteikarten, Abzeichen und eigene Wörter sind danach weg. Das lässt sich nur mit einer
          Sicherung rückgängig machen.
        </p>
        <Button variant="secondary" block className="mt-4" onClick={exp.run}>
          <Download size={18} aria-hidden />
          Vorher Sicherung exportieren
        </Button>
        {exp.saved && (
          <Notice tone="ok" live className="mt-3">
            Gespeichert als <span className="break-all font-bold">{exp.saved}</span>.
          </Notice>
        )}
        <form
          className="mt-5"
          onSubmit={(e) => {
            e.preventDefault();
            confirm();
          }}
        >
          <label htmlFor="loeschen-bestaetigen" className="block text-sm font-bold text-ink">
            Tippe „löschen“, um zu bestätigen
          </label>
          <input
            id="loeschen-bestaetigen"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
            className="mt-1.5 h-12 w-full rounded-xl border border-line-strong bg-surface px-3.5 text-base text-ink"
          />
        </form>
      </Sheet>
      {exp.sheet}
    </Section>
  );
}
