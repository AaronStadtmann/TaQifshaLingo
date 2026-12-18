import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ChevronRight, PenLine, RotateCcw } from 'lucide-react';
import { LEVEL_NAMES, orderedTopics, type Topic } from '@/content';
import { TopicIcon } from '@/components/TopicIcon';
import type { StoredCard } from '@/state/srs';
import { cn } from '@/lib/cn';
import { deckHref, deckStats, type DeckSpec } from './deck';
import { DeckStackIcon } from './DeckStackIcon';
import { getTopicWordIds } from './useDeckData';

/** Stapel: „Oft falsch“, „Eigene Wörter“ und ein Stapel pro Thema, nach Niveau gruppiert */
export function DeckList({
  srs,
  wrongIds,
  customIds,
  now,
}: {
  srs: Record<string, StoredCard>;
  wrongIds: string[];
  customIds: string[];
  now: Date;
}) {
  const levels = ([1, 2] as const)
    .map((level) => ({ level, topics: orderedTopics.filter((t) => t.level === level) }))
    .filter((g) => g.topics.length > 0);
  const wrongStats = deckStats(wrongIds, srs, now);
  const customStats = deckStats(customIds, srs, now);

  return (
    <section aria-labelledby="stapel-titel" className="flex flex-col gap-6">
      <h2 id="stapel-titel" className="text-[22px] font-extrabold tracking-[-0.02em] text-ink sm:text-2xl">
        Stapel
      </h2>

      <ul className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-card)]">
        <DeckRow
          spec={{ kind: 'wrong' }}
          disabled={wrongIds.length === 0}
          icon={<RotateCcw size={22} strokeWidth={1.9} />}
          title="Oft falsch"
          sub={
            wrongIds.length === 0
              ? 'Hier landen Wörter, die du öfter falsch hattest.'
              : `${wrongIds.length} ${wrongIds.length === 1 ? 'Wort' : 'Wörter'}${wrongStats.due ? ` · ${wrongStats.due} fällig` : ''}`
          }
          due={wrongStats.due}
        />
        {customIds.length === 0 ? (
          <li className="border-t border-line">
            <Link
              to="/vocis"
              className="flex min-h-[72px] items-center gap-3.5 px-4 py-3 transition-colors hover:bg-surface-2 focus-visible:outline-offset-[-3px] sm:px-5"
            >
              <DeckStackIcon layers={0} tone="neutral">
                <PenLine size={22} strokeWidth={1.9} />
              </DeckStackIcon>
              <span className="flex-1">
                <span className="block font-bold text-ink">Eigene Wörter</span>
                <span className="block text-[13.5px] leading-snug text-ink-2">Noch keine. In Vocis kannst du eigene Wörter anlegen.</span>
              </span>
              <ChevronRight size={20} className="shrink-0 text-ink-3" aria-hidden />
            </Link>
          </li>
        ) : (
          <DeckRow
            spec={{ kind: 'custom' }}
            icon={<PenLine size={22} strokeWidth={1.9} />}
            title="Eigene Wörter"
            sub={`${customStats.learned} von ${customIds.length} sicher`}
            progress={customStats.learned / customIds.length}
            due={customStats.due}
          />
        )}
      </ul>

      {levels.map(({ level, topics }) => (
        <div key={level} className="flex flex-col gap-2.5">
          <h3 className="text-[15px] font-extrabold text-ink-2">{LEVEL_NAMES[level]}</h3>
          <ul className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-card)] lg:grid lg:grid-cols-2">
            {topics.map((t, i) => (
              <TopicDeckRow key={t.id} topic={t} srs={srs} now={now} index={i} />
            ))}
          </ul>
        </div>
      ))}

      {levels.length === 0 && (
        <p className="rounded-[var(--radius-card)] border border-dashed border-line-strong px-5 py-6 text-center text-ink-2">
          Die Themen werden gerade geladen oder fehlen noch. Schau im Profil unter „Inhalte“ nach.
        </p>
      )}
    </section>
  );
}

function TopicDeckRow({ topic, srs, now, index }: { topic: Topic; srs: Record<string, StoredCard>; now: Date; index: number }) {
  const ids = getTopicWordIds(topic.id);
  const st = deckStats(ids, srs, now);
  return (
    <DeckRow
      spec={{ kind: 'topic', topicId: topic.id }}
      icon={<TopicIcon name={topic.icon} size={22} />}
      title={topic.title}
      titleSq={topic.titleSq}
      sub={`${st.learned} von ${st.total} sicher`}
      progress={st.total ? st.learned / st.total : 0}
      due={st.due}
      layers={st.started === 0 ? 1 : 2}
      className={cn(index > 0 && 'border-t border-line', index === 1 && 'lg:border-t-0', 'lg:[&:nth-child(even)]:border-l lg:[&:nth-child(even)]:border-line')}
    />
  );
}

function DeckRow({
  spec,
  icon,
  title,
  titleSq,
  sub,
  progress,
  due = 0,
  disabled,
  layers = 2,
  className,
}: {
  spec: DeckSpec;
  icon: ReactNode;
  title: string;
  titleSq?: string;
  sub: string;
  progress?: number;
  due?: number;
  disabled?: boolean;
  layers?: 0 | 1 | 2;
  className?: string;
}) {
  const body = (
    <>
      <DeckStackIcon layers={disabled ? 0 : layers} tone={disabled ? 'neutral' : 'brand'}>
        {icon}
      </DeckStackIcon>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-baseline gap-2">
          <span className={cn('truncate font-bold', disabled ? 'text-ink-2' : 'text-ink')}>{title}</span>
          {titleSq && (
            <span lang="sq" className="hidden truncate text-[13px] font-semibold text-ink-3 sm:inline">
              {titleSq}
            </span>
          )}
        </span>
        <span className="flex items-center gap-2 text-[13.5px] leading-snug text-ink-2">
          <span className="truncate">{sub}</span>
          {due > 0 && !disabled && spec.kind !== 'wrong' && (
            <span className="shrink-0 rounded-full bg-gj-soft px-2 py-px text-[12px] font-bold text-gj-ink tabular">{due} fällig</span>
          )}
        </span>
        {progress !== undefined && (
          <span aria-hidden className="mt-0.5 block h-1.5 w-full max-w-[220px] overflow-hidden rounded-full bg-surface-3">
            <span className="block h-full rounded-full bg-brand" style={{ width: `${Math.round(progress * 100)}%` }} />
          </span>
        )}
      </span>
      {!disabled && <ChevronRight size={20} className="shrink-0 text-ink-3" aria-hidden />}
    </>
  );
  const row = 'flex min-h-[72px] items-center gap-3.5 px-4 py-3 sm:px-5';
  return (
    <li className={className}>
      {disabled ? (
        <div className={row}>{body}</div>
      ) : (
        <Link
          to={deckHref(spec)}
          aria-label={`${title} üben: ${sub}${due > 0 && spec.kind !== 'wrong' ? `, ${due} fällig` : ''}`}
          className={cn(row, 'transition-colors hover:bg-surface-2 focus-visible:outline-offset-[-3px]')}
        >
          {body}
        </Link>
      )}
    </li>
  );
}
