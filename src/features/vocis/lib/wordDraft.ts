/**
 * Eigene Wörter: Formular-Entwurf prüfen und in ein Wort für den Store umwandeln.
 * Reine Funktionen (getestet in wordDraft.test.ts). Nur relative Importe (auch für scripts/csv-import.ts).
 */
import type { PartOfSpeech, Word } from '../../../content/schema';

export interface WordDraft {
  de: string;
  gj: string;
  st: string;
  to: string;
  pos: PartOfSpeech;
  topicId: string;
  exDe: string;
  exGj: string;
  exSt: string;
  exTo: string;
  note: string;
}

export type DraftField = keyof WordDraft;
export type DraftErrors = Partial<Record<DraftField, string>>;

export const emptyDraft = (topicId: string, pos: PartOfSpeech = 'nomen'): WordDraft => ({
  de: '',
  gj: '',
  st: '',
  to: '',
  pos,
  topicId,
  exDe: '',
  exGj: '',
  exSt: '',
  exTo: '',
  note: '',
});

export const DEFAULT_COACH = 'Eigenes Wort.';

const PLACEHOLDER = /^(=|-|–|\?|tbd|todo|\.\.\.)$/i;

const FIELD_MESSAGES: Record<'de' | 'gj' | 'st' | 'to', string> = {
  de: 'Bitte gib die deutsche Bedeutung ein.',
  gj: 'Bitte gib die Gjakova-Form ein.',
  st: 'Bitte gib die Standard-Form ein.',
  to: 'Bitte gib die Tosk-Form ein. Ist sie gleich wie Standard, nimm „Tosk = Standard übernehmen“.',
};

const EXAMPLE_FIELDS = ['exDe', 'exGj', 'exSt', 'exTo'] as const;

/** Prüft den Entwurf. Leeres Objekt = alles in Ordnung. */
export function validateDraft(d: WordDraft): DraftErrors {
  const errors: DraftErrors = {};
  for (const k of ['de', 'gj', 'st', 'to'] as const) {
    const v = d[k].trim();
    if (!v) errors[k] = FIELD_MESSAGES[k];
    else if (PLACEHOLDER.test(v)) errors[k] = 'Bitte schreib die volle Form aus, keine Platzhalter wie „=“ oder „-“.';
    else if (v.length > 120) errors[k] = 'Das ist sehr lang. Bitte höchstens 120 Zeichen.';
  }
  const filled = EXAMPLE_FIELDS.filter((k) => d[k].trim());
  if (filled.length > 0 && filled.length < EXAMPLE_FIELDS.length) {
    for (const k of EXAMPLE_FIELDS) {
      if (!d[k].trim()) errors[k] = 'Fülle den Beispielsatz in allen vier Feldern aus oder lass ihn ganz leer.';
    }
  }
  if (d.note.trim().length > 400) errors.note = 'Die Notiz ist zu lang (höchstens 400 Zeichen).';
  return errors;
}

/** Reihenfolge der Felder, damit der Fokus bei Fehlern auf das oberste fehlerhafte Feld springt */
export const FIELD_ORDER: DraftField[] = ['de', 'gj', 'st', 'to', 'pos', 'topicId', ...EXAMPLE_FIELDS, 'note'];

const tidy = (s: string) => s.trim().replace(/\s+/g, ' ');

/** Neue ID für ein eigenes Wort, z. B. `eigen-1734450000000` (passt zum ID-Muster des Schemas) */
export function customWordId(now = Date.now(), index = 0, taken?: Set<string>): string {
  let id = index ? `eigen-${now}-${index}` : `eigen-${now}`;
  let n = index;
  while (taken?.has(id)) {
    n++;
    id = `eigen-${now}-${n}`;
  }
  return id;
}

/**
 * Entwurf → Wort für addCustomWord (ohne createdAt).
 * Ohne Beispielsatz wird er aus den Wortfeldern erzeugt; ohne Notiz sagt Foffelli „Eigenes Wort.“.
 */
export function draftToWord(d: WordDraft, id: string): Word & { topicId: string } {
  const de = tidy(d.de);
  const gj = tidy(d.gj);
  const st = tidy(d.st);
  const to = tidy(d.to);
  const hasExample = EXAMPLE_FIELDS.every((k) => d[k].trim());
  const example = hasExample
    ? { de: tidy(d.exDe), gj: tidy(d.exGj), st: tidy(d.exSt), to: tidy(d.exTo) }
    : { de, gj, st, to };
  return {
    id,
    de,
    gj,
    st,
    to,
    pos: d.pos,
    example,
    coach: tidy(d.note) || DEFAULT_COACH,
    topicId: d.topicId,
  };
}

/** Wort → Entwurf (zum Bearbeiten). Ein aus den Wortfeldern erzeugter Beispielsatz bleibt leer. */
export function wordToDraft(w: Word & { topicId: string }): WordDraft {
  const generated =
    w.example.de === w.de && w.example.gj === w.gj && w.example.st === w.st && w.example.to === w.to;
  return {
    de: w.de,
    gj: w.gj,
    st: w.st,
    to: w.to,
    pos: w.pos,
    topicId: w.topicId,
    exDe: generated ? '' : w.example.de,
    exGj: generated ? '' : w.example.gj,
    exSt: generated ? '' : w.example.st,
    exTo: generated ? '' : w.example.to,
    note: w.coach === DEFAULT_COACH ? '' : w.coach,
  };
}
