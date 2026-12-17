/**
 * Hilfen für scripts/csv-import.ts: neue Wörter an eine Themendatei anhängen,
 * ohne die übrige Formatierung der Datei anzufassen (kleiner, sauberer Git-Unterschied).
 * Reine Funktionen, nur relative Importe.
 */
import type { Word } from '../../../content/schema';
import { DEFAULT_COACH, draftToWord, type WordDraft } from './wordDraft';

/** Coach-Text für Wörter aus einer Tabelle ohne Notiz */
export const IMPORT_COACH = 'Dieses Wort kommt aus deiner eigenen Wortliste. Ein Tipp von mir folgt noch.';

/** Nächste freie Nummer für `<thema>-NNN` */
export function nextWordNumber(topicId: string, ids: string[]): number {
  const re = new RegExp(`^${topicId.replace(/[-]/g, '\\-')}-(\\d+)$`);
  let max = 0;
  for (const id of ids) {
    const m = re.exec(id);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return max + 1;
}

export function wordId(topicId: string, n: number): string {
  return `${topicId}-${String(n).padStart(3, '0')}`;
}

/** Entwurf aus der CSV → Wort für die Inhaltsdatei (ohne topicId, mit fortlaufender ID) */
export function draftToContentWord(d: WordDraft, id: string): Word {
  const { id: wid, de, gj, st, to, pos, example, coach } = draftToWord(d, id);
  return { id: wid, de, gj, st, to, pos, example, coach: coach === DEFAULT_COACH ? IMPORT_COACH : coach, tags: ['import'] };
}

/**
 * Findet öffnende und schließende Klammer des Arrays `"words": [ … ]` (Zeichen-Index) und beachtet dabei Strings.
 * Gibt null zurück, wenn es nicht eindeutig klappt.
 */
export function findWordsArrayEnd(text: string): { open: number; close: number } | null {
  const m = /"words"\s*:\s*\[/.exec(text);
  if (!m) return null;
  const open = m.index + m[0].length - 1;
  let depth = 0;
  let inString = false;
  for (let i = open; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (ch === '\\') i++;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === '[' || ch === '{') depth++;
    else if (ch === ']' || ch === '}') {
      depth--;
      if (depth === 0) return ch === ']' ? { open, close: i } : null;
    }
  }
  return null;
}

/** Einrückung eines Elements im Array (aus der Datei abgelesen, sonst 4 Leerzeichen) */
function itemIndent(text: string, open: number, close: number): string {
  const inner = text.slice(open + 1, close);
  const m = /\n([ \t]+)\{/.exec(inner);
  return m ? m[1] : '    ';
}

/**
 * Hängt Wörter an das words-Array an und lässt den Rest der Datei unverändert.
 * Klappt das nicht (ungewöhnliche Formatierung), wird die ganze Datei neu geschrieben.
 */
export function appendWordsToTopicJson(text: string, words: Word[]): string {
  if (!words.length) return text;
  const pos = findWordsArrayEnd(text);
  if (pos) {
    const indent = itemIndent(text, pos.open, pos.close);
    const block = words
      .map((w) =>
        JSON.stringify(w, null, 2)
          .split('\n')
          .map((l) => indent + l)
          .join('\n'),
      )
      .join(',\n');
    const before = text.slice(0, pos.close).replace(/\s*$/, '');
    const closingIndent = indent.slice(0, Math.max(0, indent.length - 2));
    const empty = before.endsWith('[');
    const out = `${before}${empty ? '' : ','}\n${block}\n${closingIndent}${text.slice(pos.close)}`;
    try {
      const parsed = JSON.parse(out) as { words?: unknown[] };
      const orig = JSON.parse(text) as { words?: unknown[] };
      if (parsed.words?.length === (orig.words?.length ?? 0) + words.length) return out;
    } catch {
      // unten neu schreiben
    }
  }
  const data = JSON.parse(text) as { words: Word[] };
  data.words = [...data.words, ...words];
  return JSON.stringify(data, null, 2) + '\n';
}
