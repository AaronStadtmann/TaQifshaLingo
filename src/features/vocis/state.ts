/**
 * Ansichts-Zustand von Vocis (kein Lernfortschritt!):
 * Suche und Filter bleiben erhalten, solange die App offen ist;
 * sichtbare Spalten werden auf dem Gerät gemerkt.
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { SortingState, VisibilityState } from '@tanstack/react-table';
import { NO_FILTERS, type Filters } from './lib/search';

export type VocisSection = 'woerter' | 'grammatik' | 'sprichwoerter' | 'aussprache';

interface VocisUi {
  query: string;
  filters: Omit<Filters, 'topicId'>;
  sorting: SortingState;
  columns: VisibilityState;
  verbId?: string;
  setQuery: (q: string) => void;
  setFilters: (patch: Partial<Omit<Filters, 'topicId'>>) => void;
  resetFilters: () => void;
  setSorting: (s: SortingState) => void;
  setColumns: (c: VisibilityState) => void;
  setVerbId: (id: string) => void;
}

const baseFilters: Omit<Filters, 'topicId'> = {
  level: NO_FILTERS.level,
  pos: NO_FILTERS.pos,
  notLearned: NO_FILTERS.notLearned,
  oftenWrong: NO_FILTERS.oftenWrong,
  custom: NO_FILTERS.custom,
};

export const useVocisUi = create<VocisUi>()(
  persist(
    (set) => ({
      query: '',
      filters: baseFilters,
      sorting: [],
      columns: {},
      setQuery: (query) => set({ query }),
      setFilters: (patch) => set((s) => ({ filters: { ...s.filters, ...patch } })),
      resetFilters: () => set({ filters: baseFilters, query: '' }),
      setSorting: (sorting) => set({ sorting }),
      setColumns: (columns) => set({ columns }),
      setVerbId: (verbId) => set({ verbId }),
    }),
    {
      name: 'taqifshalingo-vocis-ansicht',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // nur die Spaltenauswahl merken; Suche und Filter starten beim nächsten Öffnen leer
      partialize: (s) => ({ columns: s.columns }),
    },
  ),
);
