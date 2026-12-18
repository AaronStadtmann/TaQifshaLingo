import { useMemo } from 'react';
import { allProverbs, orderedTopics, type WordRef } from '@/content';
import type { DialectKey } from '@/content/schema';
import { useApp } from '@/state/store';
import { useAllWords } from '@/state/selectors';
import { buildWordPool, isGameWord, startedTopics, type WordPool } from '../logic/pool';

export interface GameWords {
  /** Wörter, die Aaron kennt (aufgefüllt auf mindestens 16) */
  pool: WordPool;
  /** alle kurzen Wörter als Reserve */
  backup: WordRef[];
  /** alle Wörter inklusive eigener Wörter */
  all: WordRef[];
}

/** Wortpool für die Spiele aus Karteikarten und Themen mit Fortschritt */
export function useGameWords(dialect: DialectKey): GameWords {
  const all = useAllWords();
  const srs = useApp((s) => s.srs);
  const units = useApp((s) => s.units);
  return useMemo(() => {
    const fallbackTopicIds = orderedTopics.filter((t) => t.level === 1).map((t) => t.id);
    const pool = buildWordPool({
      words: all,
      cardIds: Object.keys(srs),
      startedTopicIds: startedTopics(units),
      fallbackTopicIds,
      dialect,
    });
    return { pool, backup: all.filter((w) => isGameWord(w, dialect)), all };
  }, [all, srs, units, dialect]);
}

export { allProverbs };
