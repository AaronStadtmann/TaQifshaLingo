import { useMemo } from 'react';
import { allProverbs } from '@/content';
import { weekKey } from '@/lib/date';
import { useApp } from '@/state/store';
import { distinctProverbCount } from '../logic/proverbs';
import { availableChallenges, challengeForWeek, weeklyStatus, type Challenge, type WeeklyStatus } from '../logic/weekly';

/** Herausforderung dieser Woche mit Stand (Liste ohne Sprichwörter, wenn es keine gibt) */
export function useWeekly(): { week: string; challenge: Challenge; status: WeeklyStatus } {
  const weekly = useApp((s) => s.weekly);
  const week = weekKey();
  const challenge = useMemo(() => challengeForWeek(week, availableChallenges(distinctProverbCount(allProverbs))), [week]);
  return { week, challenge, status: weeklyStatus(weekly, week, challenge) };
}
