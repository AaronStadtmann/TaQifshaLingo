import { Fragment } from 'react';
import type { Row, Table } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { DialectTag, dialectText } from '@/components/DialectTag';
import { getTopic } from '@/content';
import { TopicIcon } from '@/components/TopicIcon';
import { cn } from '@/lib/cn';
import type { DialectKey } from '@/content/schema';
import { POS_LABEL } from '../lib/labels';
import type { LearnState, VocisRow } from '../lib/search';
import { LearnMark } from './LearnMark';
import { COLUMN_LABEL, type ColumnId } from './columns';

const DIALECT_COLS: ColumnId[] = ['gj', 'st', 'to'];

const WIDTH: Record<ColumnId, string> = {
  de: 'w-[22%]',
  gj: 'w-[19%]',
  st: 'w-[19%]',
  to: 'w-[19%]',
  pos: 'w-[9rem]',
  topic: 'w-[11rem]',
  learn: 'w-[6.5rem]',
};

/** Zwischenüberschrift einer Themengruppe */
export function GroupLabel({ topicId, title, count }: { topicId: string; title: string; count: number }) {
  const t = getTopic(topicId);
  return (
    <span className="flex items-baseline gap-2">
      {t && <TopicIcon name={t.icon} size={18} className="relative top-[3px] text-ink-2" />}
      <span className="text-[15px] font-extrabold text-ink">{title}</span>
      {t && (
        <span className="text-sm text-ink-3" lang="sq">
          {t.titleSq}
        </span>
      )}
      <span className="text-sm text-ink-3 tabular">· {count}</span>
    </span>
  );
}

/** Echte Tabelle ab Tablet-Breite (und beim Drucken) */
export function WordsTable({
  table,
  rows,
  grouped,
  groupCounts,
  learnState,
  onOpen,
  className,
}: {
  table: Table<VocisRow>;
  rows: Row<VocisRow>[];
  grouped: boolean;
  groupCounts: Map<string, number>;
  learnState: (id: string) => LearnState;
  onOpen: (id: string) => void;
  className?: string;
}) {
  const colCount = table.getVisibleLeafColumns().length;
  return (
    <div className={cn('rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-card)]', className)}>
      <table className="w-full table-fixed border-separate border-spacing-0 text-left text-[15px]">
        <caption className="sr-only">Vokabeln: Deutsch, Gjakova, Standard und Tosk</caption>
        <thead>
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>
              {hg.headers.map((h, i) => {
                const id = h.column.id as ColumnId;
                const sorted = h.column.getIsSorted();
                const isDialect = DIALECT_COLS.includes(id);
                return (
                  <th
                    key={h.id}
                    scope="col"
                    aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined}
                    className={cn(
                      'sticky top-[72px] z-10 border-b border-line-strong bg-surface px-2 py-1.5 align-bottom print:static',
                      WIDTH[id],
                      i === 0 && 'rounded-tl-[var(--radius-card)] pl-3',
                      i === hg.headers.length - 1 && 'rounded-tr-[var(--radius-card)]',
                    )}
                  >
                    <button
                      type="button"
                      onClick={h.column.getToggleSortingHandler()}
                      title={`Nach ${COLUMN_LABEL[id]} sortieren`}
                      className={cn(
                        'group/sort inline-flex min-h-11 w-full items-center gap-1.5 rounded-lg px-1.5 text-left text-[13.5px] font-extrabold text-ink-2 hover:text-ink',
                        sorted && 'text-ink',
                      )}
                    >
                      {isDialect && <DialectTag d={id as DialectKey} />}
                      <span>{COLUMN_LABEL[id]}</span>
                      {sorted === 'asc' ? (
                        <ArrowUp size={15} strokeWidth={2.5} aria-hidden />
                      ) : sorted === 'desc' ? (
                        <ArrowDown size={15} strokeWidth={2.5} aria-hidden />
                      ) : (
                        <ChevronsUpDown
                          size={14}
                          className="text-ink-3 opacity-0 transition-opacity group-hover/sort:opacity-100 group-focus-visible/sort:opacity-100 print:hidden"
                          aria-hidden
                        />
                      )}
                    </button>
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const w = row.original.word;
            const prev = rows[i - 1]?.original.word.topicId;
            const showGroup = grouped && w.topicId !== prev;
            const last = i === rows.length - 1;
            return (
              <Fragment key={row.id}>
                {showGroup && (
                  <tr>
                    <th
                      colSpan={colCount}
                      scope="colgroup"
                      className={cn('bg-surface-2 px-4 pb-2 text-left font-normal', i === 0 ? 'pt-3' : 'pt-5')}
                    >
                      <GroupLabel
                        topicId={w.topicId}
                        title={row.original.topicTitle}
                        count={groupCounts.get(w.topicId) ?? 0}
                      />
                    </th>
                  </tr>
                )}
                <tr
                  onClick={() => onOpen(w.id)}
                  className="cursor-pointer transition-colors duration-100 hover:bg-surface-2 print:break-inside-avoid"
                >
                  {row.getVisibleCells().map((cell, ci, cells) => {
                    const id = cell.column.id as ColumnId;
                    const td = cn(
                      'border-b border-line px-3.5 py-2.5 align-top leading-snug print:py-1.5',
                      last && 'border-b-0',
                      last && ci === 0 && 'rounded-bl-[var(--radius-card)]',
                      last && ci === cells.length - 1 && 'rounded-br-[var(--radius-card)]',
                    );
                    switch (id) {
                      case 'de':
                        return (
                          <td key={cell.id} className={cn(td, 'pl-3')}>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpen(w.id);
                              }}
                              aria-label={`Wortkarte öffnen: ${w.de}`}
                              className="rounded-md px-1 text-left font-bold text-ink"
                            >
                              {w.de}
                            </button>
                            {w.custom && (
                              <span className="ml-1.5 whitespace-nowrap rounded-full bg-surface-3 px-2 py-0.5 text-[11px] font-bold text-ink-2">
                                eigenes
                              </span>
                            )}
                          </td>
                        );
                      case 'gj':
                      case 'st':
                      case 'to':
                        return (
                          <td key={cell.id} className={cn(td, 'font-semibold', dialectText(id))} lang="sq">
                            {w[id]}
                          </td>
                        );
                      case 'pos':
                        return (
                          <td key={cell.id} className={cn(td, 'text-ink-2')}>
                            {POS_LABEL[w.pos]}
                          </td>
                        );
                      case 'topic':
                        return (
                          <td key={cell.id} className={cn(td, 'text-ink-2')}>
                            {row.original.topicTitle}
                          </td>
                        );
                      case 'learn':
                        return (
                          <td key={cell.id} className={cn(td, 'py-2')}>
                            <LearnMark state={learnState(w.id)} />
                          </td>
                        );
                    }
                  })}
                </tr>
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
