import { useId, useState, type FormEvent } from 'react';
import { ChevronDown, Copy } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';
import { DialectTag } from '@/components/DialectTag';
import { useApp } from '@/state/store';
import { cn } from '@/lib/cn';
import type { PartOfSpeech } from '@/content/schema';
import { CUSTOM_TOPIC_ID, CUSTOM_TOPIC_TITLE, POS_LABEL, POS_ORDER } from '../lib/labels';
import {
  FIELD_ORDER,
  customWordId,
  draftToWord,
  emptyDraft,
  validateDraft,
  wordToDraft,
  type DraftErrors,
  type WordDraft,
} from '../lib/wordDraft';
import type { TableWord, TopicLike } from '../lib/search';
import { SelectField, TextAreaField, TextField } from '../parts/Field';

/** Albanische Eingaben: keine Autokorrektur, keine automatische Großschreibung */
const sq = { lang: 'sq', autoCorrect: 'off', autoCapitalize: 'none', spellCheck: false } as const;

function CopyStButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="-my-2.5 inline-flex min-h-11 items-center gap-1 rounded-lg px-1.5 text-[13.5px] font-bold text-ink-2 underline decoration-line-strong underline-offset-4 hover:text-ink hover:decoration-ink"
    >
      <Copy size={14} aria-hidden />
      {label}
    </button>
  );
}

/** Formular „Wort hinzufügen“ / „Wort bearbeiten“ (nur eigene Wörter) */
export function WordFormSheet({
  open,
  onClose,
  topics,
  editing,
  defaultTopicId,
  initial,
}: {
  open: boolean;
  onClose: () => void;
  topics: TopicLike[];
  /** gesetzt = bearbeiten */
  editing?: TableWord;
  defaultTopicId?: string;
  /** vorausgefüllte Felder, z. B. der Suchbegriff als deutsche Bedeutung */
  initial?: Partial<WordDraft>;
}) {
  return (
    <Sheet open={open} onClose={onClose} title={editing ? 'Wort bearbeiten' : 'Wort hinzufügen'} wide>
      <WordForm onDone={onClose} topics={topics} editing={editing} defaultTopicId={defaultTopicId} initial={initial} />
    </Sheet>
  );
}

function WordForm({
  onDone,
  topics,
  editing,
  defaultTopicId,
  initial,
}: {
  onDone: () => void;
  topics: TopicLike[];
  editing?: TableWord;
  defaultTopicId?: string;
  initial?: Partial<WordDraft>;
}) {
  const id = useId();
  const [d, setD] = useState<WordDraft>(() =>
    editing ? wordToDraft(editing) : { ...emptyDraft(defaultTopicId || CUSTOM_TOPIC_ID), ...initial },
  );
  const [errors, setErrors] = useState<DraftErrors>({});
  const [showExample, setShowExample] = useState(() => !!(d.exDe || d.exGj || d.exSt || d.exTo));
  const addCustomWord = useApp((s) => s.addCustomWord);
  const updateCustomWord = useApp((s) => s.updateCustomWord);
  const introduceWords = useApp((s) => s.introduceWords);
  const pushToast = useApp((s) => s.pushToast);

  const set = <K extends keyof WordDraft>(k: K, v: WordDraft[K]) => {
    setD((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const fid = (k: keyof WordDraft) => `${id}-${k}`;
  const field = (k: 'de' | 'gj' | 'st' | 'to' | 'exDe' | 'exGj' | 'exSt' | 'exTo') => ({
    id: fid(k),
    value: d[k],
    error: errors[k],
    onChange: (e: { target: { value: string } }) => set(k, e.target.value),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validateDraft(d);
    setErrors(errs);
    const first = FIELD_ORDER.find((k) => errs[k]);
    if (first) {
      if (/^ex/.test(first)) setShowExample(true);
      setTimeout(() => document.getElementById(fid(first))?.focus(), 0);
      return;
    }
    if (editing) {
      const w = draftToWord(d, editing.id);
      updateCustomWord(editing.id, w);
      pushToast({ kind: 'info', title: 'Gespeichert', text: `„${w.de}“ ist aktualisiert.` });
    } else {
      const ids = new Set(useApp.getState().customWords.map((w) => w.id));
      const w = draftToWord(d, customWordId(Date.now(), 0, ids));
      addCustomWord(w);
      // sofort in die Karteikarten, damit das Wort auch in Wiederholung und Spielen auftaucht
      introduceWords([w.id]);
      pushToast({ kind: 'info', title: 'Wort hinzugefügt', text: `„${w.de}“ steht jetzt in Vocis und in deinen Karteikarten.` });
    }
    onDone();
  };

  const level1 = topics.filter((t) => t.level === 1);
  const level2 = topics.filter((t) => t.level === 2);

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5 pt-1">
      <p className="text-[15px] text-ink-2">
        Pflicht sind Deutsch und alle drei Formen. Das Wort bleibt auf diesem Gerät und erscheint sofort in Vocis,
        Karteikarten und Spielen.
      </p>
      <TextField label="Deutsch" autoComplete="off" {...field('de')} placeholder="z. B. Wie geht es dir?" />
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField
          label={
            <>
              <DialectTag d="gj" /> Gjakova
            </>
          }
          {...sq}
          {...field('gj')}
          placeholder="Qysh je?"
        />
        <TextField
          label={
            <>
              <DialectTag d="st" /> Standard
            </>
          }
          {...sq}
          {...field('st')}
          placeholder="Si je?"
        />
        <TextField
          label={
            <>
              <DialectTag d="to" /> Tosk
            </>
          }
          {...sq}
          {...field('to')}
          placeholder="Si je, mor?"
        />
      </div>
      <div className="-mt-3 flex justify-end">
        <CopyStButton label="Tosk = Standard übernehmen" onClick={() => set('to', d.st)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Wortart"
          id={fid('pos')}
          value={d.pos}
          onChange={(e) => set('pos', e.target.value as PartOfSpeech)}
        >
          {POS_ORDER.map((p) => (
            <option key={p} value={p}>
              {POS_LABEL[p]}
            </option>
          ))}
        </SelectField>
        <SelectField label="Thema" id={fid('topicId')} value={d.topicId} onChange={(e) => set('topicId', e.target.value)}>
          <option value={CUSTOM_TOPIC_ID}>{CUSTOM_TOPIC_TITLE}</option>
          {level1.length > 0 && (
            <optgroup label="Niveau 1">
              {level1.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </optgroup>
          )}
          {level2.length > 0 && (
            <optgroup label="Niveau 2">
              {level2.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </optgroup>
          )}
        </SelectField>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface-2 p-4">
        <button
          type="button"
          aria-expanded={showExample}
          aria-controls={`${id}-example`}
          onClick={() => setShowExample((v) => !v)}
          className="-m-2 flex min-h-11 items-center justify-between gap-2 rounded-xl p-2 text-left"
        >
          <span>
            <span className="block text-[15px] font-bold text-ink">Beispielsatz</span>
            <span className="block text-[13.5px] text-ink-2">Optional. Ohne Satz übt die App das Wort allein.</span>
          </span>
          <ChevronDown
            size={20}
            className={cn('shrink-0 text-ink-2 transition-transform duration-200', showExample && 'rotate-180')}
            aria-hidden
          />
        </button>
        {showExample && (
          <div id={`${id}-example`} className="flex flex-col gap-4">
            <TextField label="Deutsch" autoComplete="off" {...field('exDe')} placeholder="Hallo, wie geht es dir?" />
            <TextField
              label={
                <>
                  <DialectTag d="gj" /> Gjakova
                </>
              }
              {...sq}
              autoCapitalize="sentences"
              {...field('exGj')}
            />
            <TextField
              label={
                <>
                  <DialectTag d="st" /> Standard
                </>
              }
              {...sq}
              autoCapitalize="sentences"
              {...field('exSt')}
            />
            <TextField
              label={
                <>
                  <DialectTag d="to" /> Tosk
                </>
              }
              aside={<CopyStButton label="= Standard" onClick={() => set('exTo', d.exSt)} />}
              {...sq}
              autoCapitalize="sentences"
              {...field('exTo')}
            />
          </div>
        )}
      </div>

      <TextAreaField
        label="Notiz"
        id={fid('note')}
        value={d.note}
        error={errors.note}
        onChange={(e) => set('note', e.target.value)}
        hint="Optional. Erscheint als Coach-Notiz auf der Wortkarte, z. B. wo man das sagt."
        rows={3}
      />

      <div className="sticky bottom-0 -mx-5 flex flex-col-reverse gap-2 border-t border-line bg-surface px-5 pb-[max(0.25rem,env(safe-area-inset-bottom))] pt-4 sm:-mx-6 sm:flex-row sm:justify-end sm:px-6">
        <Button variant="secondary" onClick={onDone}>
          Abbrechen
        </Button>
        <Button type="submit">{editing ? 'Änderungen speichern' : 'Wort speichern'}</Button>
      </div>
    </form>
  );
}
