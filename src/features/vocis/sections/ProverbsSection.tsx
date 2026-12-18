import { useDeferredValue, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { DialectTag, dialectText } from '@/components/DialectTag';
import { EmptyState } from '@/components/ui/EmptyState';
import { allProverbs, getTopic, type DialectKey } from '@/content';
import { useApp } from '@/state/store';
import { fold } from '@/lib/text';
import { SearchField } from '../parts/SearchField';

/** Sprichwörter ruhig gelistet: eingestellte Form groß, die anderen klein */
export function ProverbsSection() {
  const main = useApp((s) => s.settings.dialect);
  const [q, setQ] = useState('');
  const dq = useDeferredValue(q);
  const list = useMemo(() => {
    const k = fold(dq);
    if (!k) return allProverbs;
    return allProverbs.filter((p) =>
      fold([p.gj, p.st, p.to, p.literal, p.meaning, p.german ?? ''].join(' ')).includes(k),
    );
  }, [dq]);

  if (allProverbs.length === 0)
    return (
      <EmptyState
        title="Noch keine Sprichwörter"
        text="Sobald in den Themen Sprichwörter stehen, findest du sie hier."
      />
    );
  const others = (['gj', 'st', 'to'] as DialectKey[]).filter((d) => d !== main);
  return (
    <div className="flex flex-col gap-4">
      <SearchField value={q} onChange={setQ} label="Sprichwörter durchsuchen" placeholder="Sprichwort oder Bedeutung suchen" />
      <p className="text-sm text-ink-2 tabular" aria-live="polite">
        {list.length === 1 ? '1 Sprichwort' : `${list.length} Sprichwörter`}
      </p>
      {list.length === 0 ? (
        <EmptyState title="Nichts gefunden" text="Probier einen anderen Suchbegriff." />
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {list.map((p) => {
            const t = getTopic(p.topicId);
            return (
              <li
                key={`${p.topicId}-${p.id}`}
                className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5"
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-start gap-2">
                    <DialectTag d={main} solid className="mt-[7px] shrink-0" />
                    <p className={`text-xl font-extrabold leading-snug ${dialectText(main)}`} lang="sq">
                      {p[main]}
                    </p>
                  </div>
                  {others.map((d) => (
                    <div key={d} className="flex items-start gap-2">
                      <DialectTag d={d} className="mt-[3px] shrink-0" />
                      <p className={`text-[14.5px] font-semibold leading-snug ${dialectText(d)}`} lang="sq">
                        {p[d]}
                      </p>
                    </div>
                  ))}
                </div>
                <dl className="flex flex-col gap-1.5 text-[15px]">
                  <div>
                    <dt className="inline text-[13px] font-extrabold text-ink-2">Wörtlich: </dt>
                    <dd className="inline text-ink">{p.literal}</dd>
                  </div>
                  <div>
                    <dt className="inline text-[13px] font-extrabold text-ink-2">Sinn: </dt>
                    <dd className="inline text-ink">{p.meaning}</dd>
                  </div>
                  {p.german && (
                    <div>
                      <dt className="inline text-[13px] font-extrabold text-ink-2">Deutsches Gegenstück: </dt>
                      <dd className="inline text-ink">{p.german}</dd>
                    </div>
                  )}
                </dl>
                {t && (
                  <Link
                    to={`/vocis/${t.id}`}
                    className="inline-flex min-h-8 w-fit items-center text-sm font-bold text-ink-2 underline decoration-line-strong underline-offset-4 hover:text-ink"
                  >
                    Thema: {t.title}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
