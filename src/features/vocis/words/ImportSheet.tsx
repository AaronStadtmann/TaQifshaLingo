import { useId, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Download, FileUp } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/state/store';
import { downloadText } from '@/lib/download';
import { useAllWords } from '@/state/selectors';
import { TEMPLATE_CSV, decodeCsvBytes, duplicateKey, parseWordsCsv } from '../lib/csv';
import { CUSTOM_TOPIC_ID, CUSTOM_TOPIC_TITLE, POS_LABEL } from '../lib/labels';
import { customWordId, draftToWord } from '../lib/wordDraft';
import type { TopicLike } from '../lib/search';
import { CopyBox } from '../parts/CopyBox';
import { SelectField, TextAreaField } from '../parts/Field';

/** Eigene Wörter aus einer CSV einlesen: Datei oder Text, Vorschau mit Fehlern, dann übernehmen */
export function ImportSheet({ open, onClose, topics }: { open: boolean; onClose: () => void; topics: TopicLike[] }) {
  return (
    <Sheet open={open} onClose={onClose} title="Wörter importieren" wide>
      {open && <ImportBody onClose={onClose} topics={topics} />}
    </Sheet>
  );
}

function ImportBody({ onClose, topics }: { onClose: () => void; topics: TopicLike[] }) {
  const id = useId();
  const file = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState('');
  const [topicId, setTopicId] = useState(CUSTOM_TOPIC_ID);
  const [showTemplate, setShowTemplate] = useState(false);
  const words = useAllWords();
  const addCustomWord = useApp((s) => s.addCustomWord);
  const introduceWords = useApp((s) => s.introduceWords);
  const pushToast = useApp((s) => s.pushToast);

  const existing = useMemo(() => new Set(words.map((w) => duplicateKey(w.de, w.gj))), [words]);
  const result = useMemo(
    () => (text.trim() ? parseWordsCsv(text, { topics, defaultTopicId: topicId }) : undefined),
    [text, topics, topicId],
  );
  const good = result?.rows.filter((r) => !r.errors.length) ?? [];
  const bad = result?.rows.filter((r) => r.errors.length) ?? [];
  const dupes = good.filter((r) => existing.has(duplicateKey(r.draft.de, r.draft.gj))).length;

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    setFileName(f.name);
    setText(decodeCsvBytes(await f.arrayBuffer()).text);
  };

  const commit = () => {
    const taken = new Set(useApp.getState().customWords.map((w) => w.id));
    const now = Date.now();
    const ids: string[] = [];
    good.forEach((r, i) => {
      const wid = customWordId(now, i, taken);
      taken.add(wid);
      addCustomWord(draftToWord(r.draft, wid));
      ids.push(wid);
    });
    introduceWords(ids);
    pushToast({
      kind: 'info',
      title: 'Import fertig',
      text: ids.length === 1 ? '1 Wort ist jetzt in Vocis.' : `${ids.length} Wörter sind jetzt in Vocis.`,
    });
    onClose();
  };

  return (
    <div className="flex flex-col gap-5 pt-1">
      <p className="text-[15px] leading-relaxed text-ink-2">
        Wähle eine CSV-Datei aus Excel oder Numbers oder füge die Tabelle als Text ein. Die Kopfzeile heißt
        Deutsch;Gjakova;Standard;Tosk;Wortart;Thema, mehr dazu steht in der Vorlage.
      </p>
      <div className="flex flex-wrap gap-2">
        <input
          ref={file}
          type="file"
          accept=".csv,text/csv,text/plain"
          className="sr-only"
          aria-label="CSV-Datei auswählen"
          tabIndex={-1}
          onChange={(e) => {
            void onFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <Button variant="secondary" onClick={() => file.current?.click()}>
          <FileUp size={18} aria-hidden />
          Datei wählen
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            if (!downloadText('vorlage-woerter.csv', TEMPLATE_CSV, 'text/csv')) setShowTemplate(true);
          }}
        >
          <Download size={18} aria-hidden />
          Vorlage
        </Button>
      </div>
      {showTemplate && (
        <CopyBox label="Vorlage (in eine Tabelle einfügen)" text={TEMPLATE_CSV.replace(/^\uFEFF/, '')} rows={5} />
      )}
      {fileName && <p className="text-sm font-semibold text-ink-2">Datei: {fileName}</p>}
      <TextAreaField
        label="Oder Text einfügen"
        id={`${id}-text`}
        rows={5}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setFileName('');
        }}
        placeholder="Deutsch;Gjakova;Standard;Tosk;Wortart;Thema"
        spellCheck={false}
        autoCapitalize="none"
        autoCorrect="off"
        className="[&_textarea]:font-mono"
      />
      <SelectField
        label="Thema für Zeilen ohne Thema"
        id={`${id}-topic`}
        value={topicId}
        onChange={(e) => setTopicId(e.target.value)}
      >
        <option value={CUSTOM_TOPIC_ID}>{CUSTOM_TOPIC_TITLE}</option>
        {topics.map((t) => (
          <option key={t.id} value={t.id}>
            {t.title}
          </option>
        ))}
      </SelectField>

      {result && (
        <section aria-live="polite" aria-label="Vorschau" className="flex flex-col gap-3">
          {result.fileErrors.map((e) => (
            <p key={e} className="flex items-start gap-2 text-[14.5px] font-semibold text-err">
              <AlertTriangle size={16} className="mt-[3px] shrink-0" aria-hidden />
              {e}
            </p>
          ))}
          {result.rows.length > 0 && (
            <>
              <p className="text-[15px] font-bold text-ink">
                {good.length} {good.length === 1 ? 'Wort' : 'Wörter'} bereit
                {bad.length > 0 && <span className="text-err">, {bad.length} mit Fehlern</span>}
                {dupes > 0 && <span className="font-normal text-ink-2"> ({dupes} gibt es wohl schon)</span>}
              </p>
              <ul className="flex max-h-72 flex-col divide-y divide-line overflow-y-auto rounded-2xl border border-line">
                {result.rows.map((r) => {
                  const dupe = !r.errors.length && existing.has(duplicateKey(r.draft.de, r.draft.gj));
                  return (
                    <li key={r.line} className="flex flex-col gap-0.5 px-3.5 py-2.5 text-[14.5px]">
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <span className="tabular text-xs text-ink-3">Zeile {r.line}</span>
                        <span className="font-bold text-ink">{r.draft.de || '(leer)'}</span>
                        <span lang="sq" className="font-semibold text-gj-ink">
                          {r.draft.gj}
                        </span>
                        <span className="text-xs text-ink-3">{POS_LABEL[r.draft.pos]}</span>
                      </span>
                      {r.errors.map((e) => (
                        <span key={e} className="font-semibold text-err">
                          {e}
                        </span>
                      ))}
                      {dupe && <span className="text-ink-2">Gibt es schon, wird trotzdem hinzugefügt.</span>}
                      {r.warnings.map((e) => (
                        <span key={e} className="text-ink-3">
                          {e}
                        </span>
                      ))}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </section>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose}>
          Abbrechen
        </Button>
        <Button onClick={commit} disabled={!good.length}>
          {good.length ? `${good.length} ${good.length === 1 ? 'Wort' : 'Wörter'} übernehmen` : 'Übernehmen'}
        </Button>
      </div>
    </div>
  );
}
