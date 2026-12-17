import { useRef, useState, type ChangeEvent } from 'react';
import { Copy, Download, FileUp, HardDrive, Upload } from 'lucide-react';
import { useApp } from '@/state/store';
import { storageMode } from '@/state/storage';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';
import { copyText, downloadText } from '@/lib/download';
import { Notice, Section } from './parts';
import { backupFileName } from './stats';

type Mode = typeof storageMode;

function localStorageWorks(): boolean {
  try {
    const k = '__tq_probe';
    window.localStorage.setItem(k, '1');
    window.localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

/**
 * Wo wird gespeichert? `storageMode` steht erst nach dem ersten Lesen/Schreiben fest.
 * Steht es noch auf „memory“, obwohl der Browser speichern kann, ist einfach noch nichts geschrieben worden.
 */
function effectiveMode(): Mode {
  if (storageMode !== 'memory') return storageMode;
  if (typeof window === 'undefined' || !localStorageWorks()) return 'memory';
  return typeof indexedDB !== 'undefined' ? 'indexeddb' : 'localstorage';
}

const MODE_LABEL: Record<Mode, string> = {
  indexeddb: 'Auf diesem Gerät, in der Datenbank des Browsers (IndexedDB)',
  localstorage: 'Auf diesem Gerät, im Browser-Speicher (localStorage)',
  memory: 'Nur im Arbeitsspeicher',
};

/** Export mit Rückfall auf „Kopieren“, wenn Downloads gesperrt sind (z. B. in Vorschauen) */
export function useBackupExport() {
  const exportBackup = useApp((s) => s.exportBackup);
  const [saved, setSaved] = useState<string | null>(null);
  const [copyJson, setCopyJson] = useState<string | null>(null);
  const [copied, setCopied] = useState<'ok' | 'fail' | null>(null);

  const run = () => {
    const json = exportBackup();
    const name = backupFileName();
    setCopied(null);
    if (downloadText(name, json, 'application/json')) {
      setSaved(name);
    } else {
      setSaved(null);
      setCopyJson(json);
    }
  };

  const sheet = (
    <Sheet
      open={copyJson !== null}
      onClose={() => setCopyJson(null)}
      title="Sicherung kopieren"
      footer={
        <Button block size="lg" onClick={async () => setCopied((await copyText(copyJson ?? '')) ? 'ok' : 'fail')}>
          <Copy size={18} aria-hidden />
          Kopieren
        </Button>
      }
    >
      <p className="text-[15px] text-ink-2">
        Hier kann die App keine Datei speichern. Kopiere den Text und leg ihn in einer Notiz oder Datei ab. Zum
        Zurückholen fügst du ihn unter „Sicherung laden“ wieder ein.
      </p>
      <label htmlFor="sicherung-export-text" className="mt-4 block text-sm font-bold text-ink">
        Deine Sicherung als Text
      </label>
      <textarea
        id="sicherung-export-text"
        readOnly
        value={copyJson ?? ''}
        rows={7}
        onFocus={(e) => e.currentTarget.select()}
        className="mt-1.5 w-full resize-none rounded-xl border border-line-strong bg-surface-2 p-3 text-base text-ink"
      />
      {copied && (
        <Notice tone={copied === 'ok' ? 'ok' : 'err'} live className="mt-3">
          {copied === 'ok' ? 'Kopiert. Füge den Text jetzt in eine Notiz oder Datei ein.' : 'Kopieren ging nicht. Markiere den Text und kopiere ihn von Hand.'}
        </Notice>
      )}
    </Sheet>
  );

  return { run, saved, sheet };
}

export function BackupSection() {
  const mode = effectiveMode();
  const exp = useBackupExport();
  const [importOpen, setImportOpen] = useState(false);

  return (
    <Section id="sicherung" title="Sicherung">
      <Card className="flex flex-col gap-4 p-4 sm:p-5">
        <p className="text-[15px] leading-snug text-ink-2">
          Dein Fortschritt liegt nur auf diesem Gerät. Um ihn auf den Mac oder das iPhone zu bringen: hier exportieren,
          die Datei per AirDrop oder als Datei schicken und auf dem anderen Gerät laden.
        </p>

        <div className="flex items-start gap-3 rounded-xl bg-surface-2 px-3.5 py-3">
          <HardDrive size={18} aria-hidden className="mt-0.5 shrink-0 text-ink-3" />
          <div className="min-w-0 text-sm">
            <p className="font-bold text-ink">Speicherort</p>
            <p className="text-ink-2">{MODE_LABEL[mode]}</p>
          </div>
        </div>
        {mode === 'memory' && (
          <Notice tone="hint" title="In dieser Vorschau wird nicht gespeichert">
            Wenn du das Fenster schließt, ist der Fortschritt weg. Exportiere vorher eine Sicherung.
          </Notice>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <Button variant="secondary" onClick={exp.run}>
            <Download size={18} aria-hidden />
            Sicherung exportieren
          </Button>
          <Button variant="secondary" onClick={() => setImportOpen(true)}>
            <Upload size={18} aria-hidden />
            Sicherung laden
          </Button>
        </div>
        {exp.saved && (
          <Notice tone="ok" live>
            Gespeichert als <span className="break-all font-bold">{exp.saved}</span>. Du findest die Datei in deinen
            Downloads, auf dem iPhone in der App „Dateien“.
          </Notice>
        )}
      </Card>
      {exp.sheet}
      <ImportSheet open={importOpen} onClose={() => setImportOpen(false)} />
    </Section>
  );
}

function ImportSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const importBackup = useApp((s) => s.importBackup);
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const close = () => {
    setText('');
    setResult(null);
    onClose();
  };

  const run = (json: string) => setResult(importBackup(json));

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      run(await file.text());
    } catch {
      setResult({ ok: false, message: 'Die Datei konnte nicht gelesen werden.' });
    }
  };

  return (
    <Sheet
      open={open}
      onClose={close}
      title="Sicherung laden"
      footer={
        result?.ok ? (
          <Button block size="lg" onClick={close}>
            Fertig
          </Button>
        ) : undefined
      }
    >
      {result?.ok ? (
        <Notice tone="ok" live title="Geladen">
          {result.message}
        </Notice>
      ) : (
        <>
          <p className="text-[15px] text-ink-2">
            Das ersetzt deinen jetzigen Fortschritt auf diesem Gerät durch den Stand aus der Sicherung.
          </p>
          <input
            ref={fileRef}
            id="sicherung-datei"
            type="file"
            accept=".json,application/json,text/plain"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={onFile}
          />
          <Button block variant="secondary" className="mt-4" onClick={() => fileRef.current?.click()}>
            <FileUp size={18} aria-hidden />
            Datei wählen
          </Button>
          <div className="my-4 flex items-center gap-3 text-[13px] font-semibold text-ink-3" aria-hidden>
            <span className="h-px flex-1 bg-line" />
            oder
            <span className="h-px flex-1 bg-line" />
          </div>
          <label htmlFor="sicherung-import-text" className="block text-sm font-bold text-ink">
            Text der Sicherung einfügen
          </label>
          <textarea
            id="sicherung-import-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            placeholder='{"app": "TaqifshaLingo", …}'
            className="mt-1.5 w-full resize-y rounded-xl border border-line-strong bg-surface p-3 text-base text-ink placeholder:text-ink-3"
          />
          <Button block className="mt-3" onClick={() => run(text)} disabled={!text.trim()}>
            Text laden
          </Button>
          {result && !result.ok && (
            <Notice tone="err" live className="mt-3">
              {result.message}
            </Notice>
          )}
        </>
      )}
    </Sheet>
  );
}
