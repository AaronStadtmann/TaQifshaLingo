import { useMemo } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { useApp } from '@/state/store';
import { dueForecast, dueIds, nextDueDate, stateCounts, wrongIds } from './deck';
import { DueCard } from './DueCard';
import { DeckList } from './DeckList';
import { QuerySettingsCard } from './QuerySettingsCard';
import { StatsCard } from './StatsCard';
import { useWordMap } from './useDeckData';
import { useNow } from './useNow';

/** Reiter „Karteikarten“: fällige Karten, Lernstand, Abfrage-Einstellungen und alle Stapel */
export function KarteikartenPage() {
  const srs = useApp((s) => s.srs);
  const wordStats = useApp((s) => s.wordStats);
  const customWords = useApp((s) => s.customWords);
  const wordMap = useWordMap();
  const now = useNow();

  const data = useMemo(() => {
    const exists = (id: string) => wordMap.has(id);
    const due = dueIds(srs, now, exists);
    return {
      due,
      fresh: due.filter((id) => srs[id].reps === 0).length,
      hasCards: Object.keys(srs).some(exists),
      nextDue: nextDueDate(srs, now, exists),
      counts: stateCounts(srs, exists),
      forecast: dueForecast(srs, now, 7, exists),
      wrong: wrongIds(wordStats).filter(exists),
    };
  }, [srs, wordStats, wordMap, now]);

  const customIds = useMemo(() => customWords.map((w) => w.id), [customWords]);

  return (
    <>
      <PageHeader title="Karteikarten" subtitle="Wörter kommen genau dann wieder, wenn du sie fast vergessen hast." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-8">
        <div className="lg:col-start-1 lg:row-start-1">
          <DueCard due={data.due.length} fresh={data.fresh} nextDue={data.nextDue} hasCards={data.hasCards} now={now} />
        </div>
        <aside
          aria-label="Abfrage und Lernstand"
          className="flex flex-col gap-4 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
          <QuerySettingsCard />
          <StatsCard counts={data.counts} forecast={data.forecast} />
        </aside>
        <div className="lg:col-start-1 lg:row-start-2">
          <DeckList srs={srs} wrongIds={data.wrong} customIds={customIds} now={now} />
        </div>
      </div>
    </>
  );
}
