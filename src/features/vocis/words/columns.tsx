import { createColumnHelper, type SortingState } from '@tanstack/react-table';
import { compareText, LEARN_RANK, type LearnState, type VocisRow } from '../lib/search';
import { POS_LABEL } from '../lib/labels';

export type ColumnId = 'de' | 'gj' | 'st' | 'to' | 'pos' | 'topic' | 'learn';

export const COLUMN_LABEL: Record<ColumnId, string> = {
  de: 'Deutsch',
  gj: 'Gjakova',
  st: 'Standard',
  to: 'Tosk',
  pos: 'Wortart',
  topic: 'Thema',
  learn: 'Gelernt',
};

const helper = createColumnHelper<VocisRow>();

const byNatural = (a: VocisRow, b: VocisRow) => a.index - b.index;

/** Spalten der Vokabeltabelle. Lernstand hängt vom Fortschritt ab, deshalb als Funktion. */
export function makeColumns(learnState: (id: string) => LearnState) {
  return [
    helper.accessor((r) => r.word.de, {
      id: 'de',
      header: COLUMN_LABEL.de,
      enableHiding: false,
      sortingFn: (a, b) => compareText(a.original.word.de, b.original.word.de, 'de') || byNatural(a.original, b.original),
    }),
    helper.accessor((r) => r.word.gj, {
      id: 'gj',
      header: COLUMN_LABEL.gj,
      sortingFn: (a, b) => compareText(a.original.word.gj, b.original.word.gj, 'sq') || byNatural(a.original, b.original),
    }),
    helper.accessor((r) => r.word.st, {
      id: 'st',
      header: COLUMN_LABEL.st,
      sortingFn: (a, b) => compareText(a.original.word.st, b.original.word.st, 'sq') || byNatural(a.original, b.original),
    }),
    helper.accessor((r) => r.word.to, {
      id: 'to',
      header: COLUMN_LABEL.to,
      sortingFn: (a, b) => compareText(a.original.word.to, b.original.word.to, 'sq') || byNatural(a.original, b.original),
    }),
    helper.accessor((r) => POS_LABEL[r.word.pos], {
      id: 'pos',
      header: COLUMN_LABEL.pos,
      sortingFn: (a, b) =>
        compareText(POS_LABEL[a.original.word.pos], POS_LABEL[b.original.word.pos], 'de') ||
        byNatural(a.original, b.original),
    }),
    helper.accessor((r) => r.topicTitle, {
      id: 'topic',
      header: COLUMN_LABEL.topic,
      sortingFn: (a, b) => byNatural(a.original, b.original),
    }),
    helper.accessor((r) => LEARN_RANK[learnState(r.word.id)], {
      id: 'learn',
      header: COLUMN_LABEL.learn,
      sortingFn: (a, b) =>
        LEARN_RANK[learnState(a.original.word.id)] - LEARN_RANK[learnState(b.original.word.id)] ||
        byNatural(a.original, b.original),
    }),
  ];
}

/** Sortier-Auswahl fürs iPhone (dort gibt es keine Spaltenköpfe) */
export const SORT_OPTIONS: { value: string; label: string; sorting: SortingState }[] = [
  { value: 'pfad', label: 'Wie im Lernpfad', sorting: [] },
  { value: 'de', label: 'Deutsch A–Z', sorting: [{ id: 'de', desc: false }] },
  { value: 'gj', label: 'Gjakova A–Z', sorting: [{ id: 'gj', desc: false }] },
  { value: 'st', label: 'Standard A–Z', sorting: [{ id: 'st', desc: false }] },
  { value: 'learn', label: 'Lernstand', sorting: [{ id: 'learn', desc: false }] },
];

export function sortValue(sorting: SortingState): string {
  if (!sorting.length) return 'pfad';
  const s = sorting[0];
  if (s.id === 'topic') return 'pfad';
  const found = SORT_OPTIONS.find((o) => o.sorting[0]?.id === s.id && !s.desc);
  return found?.value ?? 'eigen';
}
