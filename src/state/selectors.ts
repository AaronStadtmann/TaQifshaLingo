/**
 * Abgeleitete Werte aus dem Zustand (Hooks und reine Funktionen).
 */
import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { allWords, orderedTopics, type WordRef } from '@/content';
import { dayKey } from '@/lib/date';
import { useApp, type AppState, LESSONS_PER_UNIT } from './store';
import { isDue, isLearned } from './srs';

export type UnitStatus = 'locked' | 'current' | 'open' | 'done';

/** Status jeder Einheit im Lernpfad. Eine Einheit öffnet sich, wenn die vorherige eine Krone hat. */
export function unitStatuses(units: AppState['units']): Record<string, UnitStatus> {
  const out: Record<string, UnitStatus> = {};
  let currentAssigned = false;
  let prevDone = true;
  for (const t of orderedTopics) {
    const u = units[t.id];
    if (u?.crowned) {
      out[t.id] = 'done';
      prevDone = true;
      continue;
    }
    if (prevDone || (u && u.lessonsDone > 0)) {
      out[t.id] = currentAssigned ? 'open' : 'current';
      currentAssigned = true;
    } else {
      out[t.id] = 'locked';
    }
    prevDone = false;
  }
  return out;
}

export function useUnitStatuses() {
  const units = useApp((s) => s.units);
  return useMemo(() => unitStatuses(units), [units]);
}

/** Nächste Lektion einer Einheit (0–4) */
export function nextLessonIndex(units: AppState['units'], topicId: string): number {
  const done = units[topicId]?.lessonsDone ?? 0;
  return Math.min(done, LESSONS_PER_UNIT - 1);
}

/** Alle Wörter inklusive eigener Wörter */
export function useAllWords(): WordRef[] {
  const custom = useApp((s) => s.customWords);
  return useMemo(
    () => [...allWords, ...custom.map((w) => ({ ...w, level: 1 as const, custom: true }))],
    [custom],
  );
}

/** IDs der heute fälligen Karteikarten */
export function dueWordIds(srs: AppState['srs'], now = new Date()): string[] {
  return Object.entries(srs)
    .filter(([, c]) => isDue(c, now))
    .sort((a, b) => new Date(a[1].due).getTime() - new Date(b[1].due).getTime())
    .map(([id]) => id);
}

export function useDueCount(): number {
  const srs = useApp((s) => s.srs);
  return useMemo(() => dueWordIds(srs).length, [srs]);
}

/** Wörter, die oft falsch waren (mind. 2 Fehler und mehr Fehler als 40 %) */
export function oftenWrongIds(stats: AppState['wordStats']): string[] {
  return Object.entries(stats)
    .filter(([, s]) => s.wrong >= 2 && s.wrong / Math.max(1, s.seen) > 0.4)
    .sort((a, b) => b[1].wrong - a[1].wrong)
    .map(([id]) => id);
}

export function useToday() {
  return useApp(
    useShallow((s) => {
      const log = s.days[dayKey()] ?? { xp: 0, lessons: 0, answers: 0, correct: 0 };
      return { ...log, goal: s.settings.dailyGoal, reached: log.xp >= s.settings.dailyGoal };
    }),
  );
}

export function learnedWordCount(srs: AppState['srs']): number {
  return Object.values(srs).filter(isLearned).length;
}

/** Statistik fürs Profil */
export function useStats() {
  const s = useApp(
    useShallow((st) => ({ days: st.days, srs: st.srs, xpTotal: st.xpTotal, streak: st.streak, units: st.units })),
  );
  return useMemo(() => {
    const dayList = Object.values(s.days);
    const activeDays = Object.entries(s.days).filter(([, d]) => d.xp > 0).length;
    const answers = dayList.reduce((a, d) => a + d.answers, 0);
    const correct = dayList.reduce((a, d) => a + d.correct, 0);
    return {
      activeDays,
      learnedWords: learnedWordCount(s.srs),
      startedWords: Object.keys(s.srs).length,
      accuracy: answers ? correct / answers : 0,
      answers,
      xpTotal: s.xpTotal,
      streak: s.streak,
      crowns: Object.values(s.units).filter((u) => u.crowned).length,
      lessons: dayList.reduce((a, d) => a + d.lessons, 0),
    };
  }, [s]);
}

export function availableXp(s: Pick<AppState, 'xpTotal' | 'xpSpent'>): number {
  return s.xpTotal - s.xpSpent;
}
