import { useCallback, useMemo } from 'react';
import { orderedTopics, topics } from '@/content';
import { useAllWords, oftenWrongIds } from '@/state/selectors';
import { useApp } from '@/state/store';
import { isLearned } from '@/state/srs';
import { buildRows, type LearnState, type TopicLike, type VocisRow } from '../lib/search';

/** Themen in Lernpfad-Reihenfolge; Themen ohne Etappe hinten dran */
export function useTopicList(): TopicLike[] {
  return useMemo(() => {
    const seen = new Set(orderedTopics.map((t) => t.id));
    return [...orderedTopics, ...topics.filter((t) => !seen.has(t.id))];
  }, []);
}

/** Zeilen der Tabelle (Suchschlüssel vorberechnet) + Lernstand */
export function useVocisData(): {
  rows: VocisRow[];
  learnState: (id: string) => LearnState;
  oftenWrong: Set<string>;
  topicList: TopicLike[];
} {
  const words = useAllWords();
  const topicList = useTopicList();
  const rows = useMemo(() => buildRows(words, topicList), [words, topicList]);
  const srs = useApp((s) => s.srs);
  const stats = useApp((s) => s.wordStats);
  const learnState = useCallback(
    (id: string): LearnState => {
      const card = srs[id];
      return isLearned(card) ? 'learned' : card ? 'started' : 'new';
    },
    [srs],
  );
  const oftenWrong = useMemo(() => new Set(oftenWrongIds(stats)), [stats]);
  return { rows, learnState, oftenWrong, topicList };
}
