/** Hooks, die Inhalte und Fortschritt für die Stapel zusammenbringen. */
import { useMemo } from 'react';
import { topics, type WordRef } from '@/content';
import { useAllWords } from '@/state/selectors';
import { useApp } from '@/state/store';
import type { DeckContext } from './deck';

const topicWordIds = new Map(topics.map((t) => [t.id, t.words.map((w) => w.id)]));

/** Alle Wörter (inklusive eigener) nach ID */
export function useWordMap(): Map<string, WordRef> {
  const words = useAllWords();
  return useMemo(() => new Map(words.map((w) => [w.id, w])), [words]);
}

/** Alles, was deck.ts braucht, um Stapel zu bilden */
export function useDeckContext(): DeckContext {
  const srs = useApp((s) => s.srs);
  const wordStats = useApp((s) => s.wordStats);
  const customWords = useApp((s) => s.customWords);
  const wordMap = useWordMap();
  return useMemo(
    () => ({
      srs,
      wordStats,
      customWordIds: customWords.map((w) => w.id),
      topicWordIds: (id: string) => topicWordIds.get(id),
      exists: (id: string) => wordMap.has(id),
    }),
    [srs, wordStats, customWords, wordMap],
  );
}

export function getTopicWordIds(topicId: string): string[] {
  return topicWordIds.get(topicId) ?? [];
}
