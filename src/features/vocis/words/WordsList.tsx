import type { Row } from '@tanstack/react-table';
import { ChevronRight } from 'lucide-react';
import { DialectTag } from '@/components/DialectTag';
import { cn } from '@/lib/cn';
import type { LearnState, VocisRow } from '../lib/search';
import { LearnMark } from './LearnMark';
import { GroupLabel } from './WordsTable';

type Visible = { gj: boolean; st: boolean; to: boolean; learn: boolean };

/** iPhone-Ansicht: statt breiter Tabelle eine ruhige Liste von Zeilen-Karten */
export function WordsList({
  rows,
  grouped,
  groupCounts,
  learnState,
  onOpen,
  visible,
  className,
}: {
  rows: Row<VocisRow>[];
  grouped: boolean;
  groupCounts: Map<string, number>;
  learnState: (id: string) => LearnState;
  onOpen: (id: string) => void;
  visible: Visible;
  className?: string;
}) {
  // in Gruppen aufteilen (ohne Gruppierung: eine einzige Liste)
  const groups: { key: string; topicId: string; title: string; rows: Row<VocisRow>[] }[] = [];
  for (const row of rows) {
    const w = row.original.word;
    const lastGroup = groups[groups.length - 1];
    if (!lastGroup || (grouped && lastGroup.topicId !== w.topicId)) {
      groups.push({ key: `${w.topicId}-${row.id}`, topicId: w.topicId, title: row.original.topicTitle, rows: [row] });
    } else lastGroup.rows.push(row);
  }

  return (
    <div className={cn('flex flex-col gap-5', className)}>
      {groups.map((g) => (
        <section key={g.key} aria-label={grouped ? g.title : undefined}>
          {grouped && (
            <h3 className="mb-2 px-1">
              <GroupLabel topicId={g.topicId} title={g.title} count={groupCounts.get(g.topicId) ?? 0} />
            </h3>
          )}
          <ul className="divide-y divide-line overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-card)]">
            {g.rows.map((row) => {
              const w = row.original.word;
              const same = w.st === w.to;
              return (
                <li key={row.id}>
                  <button
                    type="button"
                    onClick={() => onOpen(w.id)}
                    className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-100 active:bg-surface-2"
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="flex items-baseline gap-1.5">
                        <span className="text-[16px] font-bold leading-snug text-ink">{w.de}</span>
                        {w.custom && (
                          <span className="rounded-full bg-surface-3 px-2 py-0.5 text-[11px] font-bold text-ink-2">eigenes</span>
                        )}
                      </span>
                      {visible.gj && (
                        <span className="flex items-center gap-1.5">
                          <DialectTag d="gj" />
                          <span className="text-[15px] font-semibold leading-snug text-gj-ink" lang="sq">
                            {w.gj}
                          </span>
                        </span>
                      )}
                      {(visible.st || visible.to) && (
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          {visible.st && visible.to && same ? (
                            <span className="flex items-center gap-1.5">
                              <span className="flex gap-0.5">
                                <DialectTag d="st" />
                                <DialectTag d="to" />
                              </span>
                              <span className="text-[13.5px] font-semibold leading-snug text-st-ink" lang="sq">
                                {w.st}
                              </span>
                            </span>
                          ) : (
                            <>
                              {visible.st && (
                                <span className="flex items-center gap-1.5">
                                  <DialectTag d="st" />
                                  <span className="text-[13.5px] font-semibold leading-snug text-st-ink" lang="sq">
                                    {w.st}
                                  </span>
                                </span>
                              )}
                              {visible.to && (
                                <span className="flex items-center gap-1.5">
                                  <DialectTag d="to" />
                                  <span className="text-[13.5px] font-semibold italic leading-snug text-st-ink" lang="sq">
                                    {w.to}
                                  </span>
                                </span>
                              )}
                            </>
                          )}
                        </span>
                      )}
                    </span>
                    {visible.learn && <LearnMark state={learnState(w.id)} className="shrink-0" />}
                    <ChevronRight size={18} className="shrink-0 text-ink-3" aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
