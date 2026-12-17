/**
 * „Korrektur vorschlagen“: macht aus dem Formular einen kurzen Text,
 * den Aaron kopieren und an Claude schicken kann. Reine Funktionen (getestet).
 */
import type { Word } from '../../../content/schema';

export type CorrectionField = 'gj' | 'st' | 'to' | 'de' | 'beispiel' | 'notiz' | 'sonstiges';

export const CORRECTION_FIELDS: { value: CorrectionField; label: string }[] = [
  { value: 'gj', label: 'Gjakova-Form' },
  { value: 'st', label: 'Standard-Form' },
  { value: 'to', label: 'Tosk-Form' },
  { value: 'de', label: 'Deutsche Bedeutung' },
  { value: 'beispiel', label: 'Beispielsatz' },
  { value: 'notiz', label: 'Coach- oder Kulturnotiz' },
  { value: 'sonstiges', label: 'Etwas anderes' },
];

export interface CorrectionDraft {
  field: CorrectionField;
  /** wie es richtig wäre */
  suggestion: string;
  /** woher weißt du das, wer sagt es so? */
  comment: string;
}

export type CorrectionErrors = Partial<Record<'suggestion' | 'comment', string>>;

export function validateCorrection(c: CorrectionDraft): CorrectionErrors {
  if (!c.suggestion.trim() && !c.comment.trim()) {
    return { suggestion: 'Schreib kurz, wie es richtig wäre, oder erklär es in der Bemerkung.' };
  }
  return {};
}

const label = (f: CorrectionField) => CORRECTION_FIELDS.find((x) => x.value === f)?.label ?? f;

/** Text zum Kopieren. Enthält ID und alle Formen, damit Claude das Wort in inhalte/ sofort findet. */
export function correctionText(
  w: Pick<Word, 'id' | 'de' | 'gj' | 'st' | 'to' | 'example'> & { topicId: string },
  topicTitle: string,
  c: CorrectionDraft,
): string {
  const lines = [
    'Korrekturvorschlag für TaqifshaLingo',
    '',
    `Wort: ${w.de} (ID ${w.id}, Thema ${topicTitle} / ${w.topicId})`,
    `Jetzt: Gjakova „${w.gj}“ · Standard „${w.st}“ · Tosk „${w.to}“`,
  ];
  if (c.field === 'beispiel') {
    lines.push(`Beispiel jetzt: ${w.example.de} | GJ ${w.example.gj} | ST ${w.example.st} | TO ${w.example.to}`);
  }
  lines.push(`Betrifft: ${label(c.field)}`);
  if (c.suggestion.trim()) lines.push(`Richtig wäre: ${c.suggestion.trim()}`);
  if (c.comment.trim()) lines.push(`Bemerkung: ${c.comment.trim()}`);
  lines.push('', 'Bitte in inhalte/ korrigieren und die Version hochzählen.');
  return lines.join('\n');
}
