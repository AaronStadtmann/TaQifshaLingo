/**
 * CSV für Excel und Numbers: Tabelle exportieren und eigene Wörter einlesen.
 * Wird von der App (Import/Export in Vocis) und von scripts/csv-import.ts benutzt,
 * deshalb nur relative Importe und keine Browser-APIs außer TextDecoder.
 */
import Papa from 'papaparse';
import type { PartOfSpeech } from '../../../content/schema';
import { POS_LABEL, parsePos } from './labels';
import { emptyDraft, validateDraft, type WordDraft } from './wordDraft';

/** Byte-Order-Mark: damit Excel die Datei als UTF-8 erkennt (ë und ç bleiben richtig) */
export const BOM = '\uFEFF';

export const EXPORT_HEADERS = ['Deutsch', 'Gjakova', 'Standard', 'Tosk', 'Wortart', 'Thema'] as const;
export const IMPORT_HEADERS = [
  ...EXPORT_HEADERS,
  'Beispiel_Deutsch',
  'Beispiel_Gjakova',
  'Beispiel_Standard',
  'Beispiel_Tosk',
  'Notiz',
] as const;

/** Vorlage mit zwei Beispielzeilen (identisch mit docs/vorlage-woerter.csv) */
export const TEMPLATE_CSV =
  BOM +
  [
    IMPORT_HEADERS.join(';'),
    'Wie geht es dir?;Qysh je?;Si je?;Si je, mor?;Ausdruck;Begrüßung;Hallo, wie geht es dir?;Tung, qysh je?;Përshëndetje, si je?;Tungjatjeta, si je, mor?;Im Kosovo sagt man fast immer „qysh“.',
    'Haus;shpi;shtëpi;shtëpi;Nomen;;;;;;',
  ].join('\r\n') +
  '\r\n';

export interface ExportRow {
  de: string;
  gj: string;
  st: string;
  to: string;
  pos: PartOfSpeech;
  topic: string;
  /** nur für den ausführlichen Export (eigene Wörter) */
  example?: { de: string; gj: string; st: string; to: string };
  note?: string;
}

/**
 * Tabelle → CSV mit Semikolon und BOM (öffnet sich in Excel und Numbers direkt richtig).
 * `full`: zusätzlich Beispielsatz und Notiz (gleiche Spalten wie die Import-Vorlage),
 * damit eigene Wörter beim Sichern nichts verlieren.
 */
export function toCsv(rows: ExportRow[], opts: { full?: boolean } = {}): string {
  const fields: string[] = opts.full ? [...IMPORT_HEADERS] : [...EXPORT_HEADERS];
  const data = rows.map((r) => {
    const base = [r.de, r.gj, r.st, r.to, POS_LABEL[r.pos], r.topic];
    if (!opts.full) return base;
    const ex = r.example;
    return [...base, ex?.de ?? '', ex?.gj ?? '', ex?.st ?? '', ex?.to ?? '', r.note ?? ''];
  });
  // escapeFormulae: Zellen wie „=…“ werden in Excel nicht als Formel ausgeführt
  return BOM + Papa.unparse({ fields, data }, { delimiter: ';', newline: '\r\n', escapeFormulae: true }) + '\r\n';
}

/**
 * Datei-Inhalt → Text. Excel speichert „CSV“ manchmal nicht als UTF-8, sondern als Windows-1252;
 * dann wären ë und ç kaputt. Wir versuchen erst UTF-8 und fallen sonst auf Windows-1252 zurück.
 */
export function decodeCsvBytes(bytes: ArrayBuffer | Uint8Array): { text: string; encoding: 'utf-8' | 'windows-1252' } {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  try {
    return { text: new TextDecoder('utf-8', { fatal: true }).decode(view), encoding: 'utf-8' };
  } catch {
    return { text: new TextDecoder('windows-1252').decode(view), encoding: 'windows-1252' };
  }
}

type Column =
  | 'de'
  | 'gj'
  | 'st'
  | 'to'
  | 'pos'
  | 'topic'
  | 'exDe'
  | 'exGj'
  | 'exSt'
  | 'exTo'
  | 'note';

const HEADER_ALIASES: Record<string, Column> = {
  deutsch: 'de',
  de: 'de',
  german: 'de',
  bedeutung: 'de',
  gjakova: 'gj',
  gj: 'gj',
  gegisch: 'gj',
  kosovo: 'gj',
  standard: 'st',
  st: 'st',
  tosk: 'to',
  to: 'to',
  toskisch: 'to',
  wortart: 'pos',
  pos: 'pos',
  thema: 'topic',
  topic: 'topic',
  beispieldeutsch: 'exDe',
  beispielde: 'exDe',
  beispielgjakova: 'exGj',
  beispielgj: 'exGj',
  beispielstandard: 'exSt',
  beispielst: 'exSt',
  beispieltosk: 'exTo',
  beispielto: 'exTo',
  notiz: 'note',
  coach: 'note',
  hinweis: 'note',
  anmerkung: 'note',
};

const REQUIRED: { col: 'de' | 'gj' | 'st' | 'to'; label: string }[] = [
  { col: 'de', label: 'Deutsch' },
  { col: 'gj', label: 'Gjakova' },
  { col: 'st', label: 'Standard' },
  { col: 'to', label: 'Tosk' },
];

function headerKey(h: string): string {
  return h
    .replace(BOM, '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '');
}

export interface TopicRef {
  id: string;
  title: string;
  titleSq?: string;
}

export interface ParsedRow {
  /** Zeilennummer wie in Excel (Kopfzeile = 1) */
  line: number;
  draft: WordDraft;
  /** Thema so, wie es in der Datei stand (leer = Standard-Thema) */
  topicText: string;
  errors: string[];
  warnings: string[];
}

export interface ParseResult {
  rows: ParsedRow[];
  /** Fehler, die die ganze Datei betreffen (z. B. fehlende Spalte) */
  fileErrors: string[];
  delimiter: string;
}

export interface ParseOptions {
  /** bekannte Themen, um die Spalte „Thema“ (ID, deutscher oder albanischer Titel) zuzuordnen */
  topics?: TopicRef[];
  /** Thema für Zeilen ohne (oder mit unbekanntem) Thema */
  defaultTopicId: string;
  /** Wortart, wenn die Spalte leer ist */
  defaultPos?: PartOfSpeech;
  /** Spalte „Thema“ nicht auswerten (Skript: alle Zeilen kommen in ein festes Thema) */
  ignoreTopicColumn?: boolean;
}

function normTopic(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]/g, '');
}

/** „Begrüßung“, „begruessung“ oder „Përshëndetja“ → Themen-ID */
export function matchTopic(text: string, topics: TopicRef[]): string | undefined {
  const key = normTopic(text);
  if (!key) return undefined;
  const umlaut = normTopic(text.replace(/ä/gi, 'ae').replace(/ö/gi, 'oe').replace(/ü/gi, 'ue'));
  for (const t of topics) {
    const keys = [normTopic(t.id), normTopic(t.title), t.titleSq ? normTopic(t.titleSq) : ''];
    if (keys.includes(key) || keys.includes(umlaut)) return t.id;
  }
  return undefined;
}

/**
 * Liest eine CSV mit Kopfzeile (Deutsch;Gjakova;Standard;Tosk;Wortart;Thema, optional
 * Beispiel_Deutsch;Beispiel_Gjakova;Beispiel_Standard;Beispiel_Tosk;Notiz).
 * Trennzeichen (Semikolon, Komma, Tab) wird automatisch erkannt.
 */
export function parseWordsCsv(input: string, opts: ParseOptions): ParseResult {
  const text = input.replace(/^\uFEFF/, '');
  const res = Papa.parse<string[]>(text, { skipEmptyLines: 'greedy', delimitersToGuess: [';', ',', '\t'] });
  const fileErrors: string[] = [];
  const table = res.data.filter((r) => r.some((c) => c.trim()));
  if (!table.length) return { rows: [], fileErrors: ['Die Datei ist leer.'], delimiter: res.meta.delimiter };

  const header = table[0];
  const colIndex = new Map<Column, number>();
  header.forEach((h, i) => {
    const col = HEADER_ALIASES[headerKey(h)];
    if (col && !colIndex.has(col)) colIndex.set(col, i);
  });
  const missing = REQUIRED.filter((r) => !colIndex.has(r.col)).map((r) => `„${r.label}“`);
  if (missing.length) {
    fileErrors.push(
      missing.length === 1
        ? `In der Kopfzeile fehlt die Spalte ${missing[0]}. Nimm am besten die Vorlage.`
        : `In der Kopfzeile fehlen die Spalten ${missing.join(', ')}. Nimm am besten die Vorlage.`,
    );
    return { rows: [], fileErrors, delimiter: res.meta.delimiter };
  }

  const get = (row: string[], col: Column) => {
    const i = colIndex.get(col);
    return i === undefined ? '' : (row[i] ?? '').trim();
  };

  const rows: ParsedRow[] = [];
  // Leerzeilen fallen weg; für Fehlermeldungen brauchen wir die Zeilennummer wie in Excel
  const lineNumbers = lineIndex(text, table.length);
  table.slice(1).forEach((row, i) => {
    const errors: string[] = [];
    const warnings: string[] = [];
    const posText = get(row, 'pos');
    let pos = opts.defaultPos ?? 'ausdruck';
    if (posText) {
      const p = parsePos(posText);
      if (p) pos = p;
      else errors.push(`Wortart „${posText}“ kenne ich nicht. Erlaubt: ${Object.values(POS_LABEL).join(', ')}.`);
    } else {
      warnings.push(`Keine Wortart angegeben, ich nehme „${POS_LABEL[pos]}“.`);
    }

    const topicText = opts.ignoreTopicColumn ? '' : get(row, 'topic');
    let topicId = opts.defaultTopicId;
    if (topicText) {
      const found = matchTopic(topicText, opts.topics ?? []);
      if (found) topicId = found;
      else warnings.push(`Thema „${topicText}“ gibt es nicht, das Wort kommt zu deinem gewählten Thema.`);
    }

    const draft: WordDraft = {
      ...emptyDraft(topicId, pos),
      de: get(row, 'de'),
      gj: get(row, 'gj'),
      st: get(row, 'st'),
      to: get(row, 'to'),
      exDe: get(row, 'exDe'),
      exGj: get(row, 'exGj'),
      exSt: get(row, 'exSt'),
      exTo: get(row, 'exTo'),
      note: get(row, 'note'),
    };
    const v = validateDraft(draft);
    for (const r of REQUIRED) {
      const msg = v[r.col];
      if (msg) errors.push(draft[r.col] ? msg : `${r.label} fehlt.`);
    }
    if (v.exDe || v.exGj || v.exSt || v.exTo)
      errors.push('Beispielsatz unvollständig: bitte alle vier Beispiel-Spalten ausfüllen oder alle leer lassen.');
    if (v.note) errors.push(v.note);

    rows.push({ line: lineNumbers[i + 1] ?? i + 2, draft, topicText, errors, warnings });
  });

  if (!rows.length) fileErrors.push('Unter der Kopfzeile stehen keine Wörter.');
  return { rows, fileErrors, delimiter: res.meta.delimiter };
}

/** Zeilennummern (1-basiert) der nicht-leeren Zeilen, damit Fehlermeldungen zur Tabelle passen */
function lineIndex(text: string, max: number): number[] {
  const out: number[] = [];
  const lines = text.split(/\r\n|\n|\r/);
  let inQuote = false;
  let start = 1;
  let buf = '';
  for (let i = 0; i < lines.length && out.length < max; i++) {
    const l = lines[i];
    if (!inQuote) {
      start = i + 1;
      buf = '';
    }
    buf += l;
    const quotes = (l.match(/"/g) ?? []).length;
    if (quotes % 2 === 1) inQuote = !inQuote;
    if (!inQuote && buf.replace(/[;,\t\s"]/g, '')) out.push(start);
  }
  return out;
}

/** Schlüssel für „gibt es schon“: deutsche Bedeutung + Gjakova-Form, ohne Sonderzeichen */
export function duplicateKey(de: string, gj: string): string {
  const f = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '');
  return `${f(de)}|${f(gj)}`;
}
