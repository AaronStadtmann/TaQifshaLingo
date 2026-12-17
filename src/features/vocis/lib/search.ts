/**
 * Suche, Filter und natürliche Reihenfolge der Vokabeltabelle.
 * Reine Funktionen, damit sie ohne Oberfläche getestet werden können (search.test.ts).
 */
import type { PartOfSpeech, Word } from '@/content/schema';
import { fold } from '@/lib/text';
import { CUSTOM_TOPIC_ID, CUSTOM_TOPIC_TITLE } from './labels';

export type LearnState = 'learned' | 'started' | 'new';

/** Was die Tabelle über ein Wort wissen muss (WordRef aus @/content passt dazu) */
export type TableWord = Word & { topicId: string; level?: 1 | 2; custom?: boolean };

export interface TopicLike {
  id: string;
  title: string;
  titleSq?: string;
  level: 1 | 2;
}

export interface VocisRow {
  word: TableWord;
  topicTitle: string;
  /** Position des Themas im Lernpfad (eigene Wörter ganz hinten) */
  topicOrder: number;
  /** Niveau des Themas; null bei eigenen Wörtern ohne Thema */
  level: 1 | 2 | null;
  /** natürliche Reihenfolge: Lernpfad, dann Reihenfolge im Thema */
  index: number;
  /** vorberechnete Suchschlüssel (ohne ë, ç, Akzente, Satzzeichen) */
  fields: string[];
  key: string;
}

export interface Filters {
  level: 0 | 1 | 2;
  topicId: string;
  pos: PartOfSpeech | '';
  notLearned: boolean;
  oftenWrong: boolean;
  custom: boolean;
}

export const NO_FILTERS: Filters = {
  level: 0,
  topicId: '',
  pos: '',
  notLearned: false,
  oftenWrong: false,
  custom: false,
};

/** Suchtext normalisieren: wie fold() (ë → e, ç → c, ohne Satzzeichen), zusätzlich ß → ss */
export function normalizeQuery(s: string): string {
  return fold(s.replace(/ß/g, 'ss'));
}

/**
 * Baut die Zeilen einmal auf (Suchschlüssel vorberechnet), damit das Tippen in der Suche nicht ruckelt.
 * `topics` in Lernpfad-Reihenfolge.
 */
export function buildRows(words: TableWord[], topics: TopicLike[]): VocisRow[] {
  const order = new Map(topics.map((t, i) => [t.id, i]));
  const byId = new Map(topics.map((t) => [t.id, t]));
  const rows = words.map((w, i): VocisRow => {
    const t = byId.get(w.topicId);
    const fields = [w.de, w.gj, w.st, w.to, ...(w.alt?.gj ?? []), ...(w.alt?.st ?? []), ...(w.alt?.to ?? [])].map(
      normalizeQuery,
    );
    return {
      word: w,
      topicTitle: t?.title ?? (w.topicId === CUSTOM_TOPIC_ID ? CUSTOM_TOPIC_TITLE : w.topicId),
      topicOrder: order.get(w.topicId) ?? topics.length + (w.topicId === CUSTOM_TOPIC_ID ? 1 : 0),
      level: t?.level ?? null,
      index: i,
      fields,
      key: fields.join(' | '),
    };
  });
  rows.sort((a, b) => a.topicOrder - b.topicOrder || a.index - b.index);
  rows.forEach((r, i) => (r.index = i));
  return rows;
}

/** Wie gut passt die Zeile? 0 = genau, 1 = Anfang, 2 = Wortanfang, 3 = irgendwo, -1 = gar nicht */
export function matchScore(row: VocisRow, q: string): number {
  if (!q) return 3;
  const tokens = q.split(' ').filter(Boolean);
  if (!tokens.every((t) => row.key.includes(t))) return -1;
  let best = 3;
  for (const f of row.fields) {
    if (f === q) return 0;
    if (f.startsWith(q)) best = Math.min(best, 1);
    else if (f.includes(` ${q}`)) best = Math.min(best, 2);
  }
  return best;
}

export interface FilterContext {
  learnState: (id: string) => LearnState;
  oftenWrong: Set<string>;
}

/** Filter + Suche. Mit Suchbegriff stehen die besten Treffer oben, sonst bleibt die Lernpfad-Reihenfolge. */
export function filterRows(rows: VocisRow[], query: string, f: Filters, ctx: FilterContext): VocisRow[] {
  const q = normalizeQuery(query);
  const scored: { row: VocisRow; score: number }[] = [];
  for (const row of rows) {
    const w = row.word;
    if (f.level && row.level !== f.level) continue;
    if (f.topicId && w.topicId !== f.topicId) continue;
    if (f.pos && w.pos !== f.pos) continue;
    if (f.custom && !w.custom) continue;
    if (f.oftenWrong && !ctx.oftenWrong.has(w.id)) continue;
    if (f.notLearned && ctx.learnState(w.id) === 'learned') continue;
    const score = matchScore(row, q);
    if (score < 0) continue;
    scored.push({ row, score });
  }
  if (q) scored.sort((a, b) => a.score - b.score || a.row.index - b.row.index);
  return scored.map((s) => s.row);
}

export function activeFilterCount(f: Filters): number {
  return (
    (f.level ? 1 : 0) +
    (f.topicId ? 1 : 0) +
    (f.pos ? 1 : 0) +
    (f.notLearned ? 1 : 0) +
    (f.oftenWrong ? 1 : 0) +
    (f.custom ? 1 : 0)
  );
}

export const LEARN_RANK: Record<LearnState, number> = { new: 0, started: 1, learned: 2 };

const collators = new Map<string, Intl.Collator>();
/** Alphabetisch sortieren: Deutsch nach deutschem, Albanisch nach albanischem Alphabet (ç nach c, ë nach e) */
export function compareText(a: string, b: string, locale: 'de' | 'sq'): number {
  let c = collators.get(locale);
  if (!c) {
    c = new Intl.Collator(locale, { sensitivity: 'base', ignorePunctuation: true, numeric: true });
    collators.set(locale, c);
  }
  return c.compare(a, b);
}
