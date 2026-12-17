/**
 * Deutsche Bezeichnungen für Wortart, Genus und Register.
 * Nur relative Importe, weil auch scripts/csv-import.ts diese Datei nutzt.
 */
import type { PartOfSpeech } from '../../../content/schema';

/** Themen-ID für eigene Wörter ohne festes Thema */
export const CUSTOM_TOPIC_ID = 'eigene';
export const CUSTOM_TOPIC_TITLE = 'Eigene Wörter';

export const POS_LABEL: Record<PartOfSpeech, string> = {
  nomen: 'Nomen',
  verb: 'Verb',
  adjektiv: 'Adjektiv',
  adverb: 'Adverb',
  pronomen: 'Pronomen',
  zahl: 'Zahl',
  praeposition: 'Präposition',
  konjunktion: 'Konjunktion',
  partikel: 'Partikel',
  ausdruck: 'Ausdruck',
  redewendung: 'Redewendung',
  sprichwort: 'Sprichwort',
};

export const POS_ORDER = Object.keys(POS_LABEL) as PartOfSpeech[];

export const GENDER_LABEL = { m: 'maskulin', f: 'feminin', n: 'neutrum' } as const;

export const REGISTER_LABEL = { locker: 'locker', neutral: 'neutral', formell: 'formell' } as const;

/** Weitere Schreibweisen, die beim Einlesen aus Excel/Numbers als Wortart erkannt werden */
const POS_ALIASES: Record<string, PartOfSpeech> = {
  substantiv: 'nomen',
  hauptwort: 'nomen',
  nomen: 'nomen',
  n: 'nomen',
  verb: 'verb',
  tunwort: 'verb',
  zeitwort: 'verb',
  v: 'verb',
  adjektiv: 'adjektiv',
  eigenschaftswort: 'adjektiv',
  adj: 'adjektiv',
  adverb: 'adverb',
  adv: 'adverb',
  pronomen: 'pronomen',
  furwort: 'pronomen',
  zahl: 'zahl',
  zahlwort: 'zahl',
  numerale: 'zahl',
  praposition: 'praeposition',
  praeposition: 'praeposition',
  verhaltniswort: 'praeposition',
  konjunktion: 'konjunktion',
  bindewort: 'konjunktion',
  partikel: 'partikel',
  ausdruck: 'ausdruck',
  phrase: 'ausdruck',
  satz: 'ausdruck',
  redewendung: 'redewendung',
  redensart: 'redewendung',
  sprichwort: 'sprichwort',
};

function plain(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '');
}

/** „Präposition“, „praeposition“, „Adj.“ … → Wortart; unbekannt → undefined */
export function parsePos(input: string): PartOfSpeech | undefined {
  const key = plain(input);
  if (!key) return undefined;
  return POS_ALIASES[key];
}
