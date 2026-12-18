import { useState } from 'react';
import { Sheet } from '@/components/ui/Sheet';
import { FormsInline } from '@/components/WordForms';
import { CORRECTION_FIELDS, correctionText, validateCorrection, type CorrectionDraft, type CorrectionErrors, type CorrectionField } from '../lib/correction';
import type { TableWord } from '../lib/search';
import { SelectField, TextAreaField, TextField } from '../parts/Field';
import { CopyBox } from '../parts/CopyBox';

/** „Korrektur vorschlagen“: kurzes Formular, daraus wird ein Text für Claude */
export function CorrectionSheet({
  word,
  topicTitle,
  onClose,
}: {
  word: TableWord | undefined;
  topicTitle: string;
  onClose: () => void;
}) {
  const [last, setLast] = useState(word);
  if (word && word !== last) setLast(word);
  const w = word ?? last;
  return (
    <Sheet open={!!word} onClose={onClose} title="Korrektur vorschlagen" wide>
      {w && <CorrectionForm key={w.id} word={w} topicTitle={topicTitle} />}
    </Sheet>
  );
}

function CorrectionForm({ word: w, topicTitle }: { word: TableWord; topicTitle: string }) {
  const [c, setC] = useState<CorrectionDraft>({ field: 'gj', suggestion: '', comment: '' });
  const [errors, setErrors] = useState<CorrectionErrors>({});
  const albanian = c.field === 'gj' || c.field === 'st' || c.field === 'to' || c.field === 'beispiel';
  const set = <K extends keyof CorrectionDraft>(k: K, v: CorrectionDraft[K]) => {
    setC((p) => ({ ...p, [k]: v }));
    if (errors.suggestion) setErrors({});
  };

  return (
    <div className="flex flex-col gap-5 pt-1">
      <div className="rounded-2xl border border-line bg-surface-2 px-4 py-3">
        <p className="font-bold text-ink">{w.de}</p>
        <FormsInline forms={w} className="mt-0.5 text-[15px]" />
      </div>
      <p className="text-[15px] text-ink-2">
        Stimmt etwas nicht, oder sagt man es in Gjakova anders? Schreib es hier auf. Daraus wird ein kurzer Text,
        den du an Claude schickst. Dann wird das Wort in der nächsten Version korrigiert.
      </p>
      <SelectField label="Was stimmt nicht?" value={c.field} onChange={(e) => set('field', e.target.value as CorrectionField)}>
        {CORRECTION_FIELDS.map((f) => (
          <option key={f.value} value={f.value}>
            {f.label}
          </option>
        ))}
      </SelectField>
      <TextField
        label="Wie wäre es richtig?"
        value={c.suggestion}
        onChange={(e) => set('suggestion', e.target.value)}
        error={errors.suggestion}
        autoComplete="off"
        {...(albanian ? { lang: 'sq', autoCorrect: 'off', autoCapitalize: 'none', spellCheck: false } : {})}
        placeholder={c.field === 'gj' ? w.gj : c.field === 'st' ? w.st : c.field === 'to' ? w.to : undefined}
      />
      <TextAreaField
        label="Bemerkung"
        hint="Optional. Zum Beispiel: So sagt man es in meiner Familie in Gjakova."
        value={c.comment}
        onChange={(e) => set('comment', e.target.value)}
        rows={3}
      />
      <CopyBox
        label="Text für Claude"
        text={correctionText(w, topicTitle, c)}
        rows={7}
        copyLabel="Text kopieren"
        onBeforeCopy={() => {
          const e = validateCorrection(c);
          setErrors(e);
          return !e.suggestion;
        }}
      />
    </div>
  );
}
