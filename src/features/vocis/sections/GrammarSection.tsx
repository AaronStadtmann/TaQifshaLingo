import { useState } from 'react';
import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { DialectTag, dialectText } from '@/components/DialectTag';
import { TopicIcon } from '@/components/TopicIcon';
import { EmptyState } from '@/components/ui/EmptyState';
import { orderedTopics, verbTable } from '@/content';
import { SelectField } from '../parts/Field';
import { useVocisUi } from '../state';

/** Verbtabelle (falls vorhanden) und alle Grammatik-Karten der Themen */
export function GrammarSection() {
  return (
    <div className="flex flex-col gap-10">
      <VerbTableBlock />
      <section aria-labelledby="gram-cards" className="flex flex-col gap-3">
        <h2 id="gram-cards" className="text-xl font-extrabold text-ink">
          Grammatik-Karten
        </h2>
        {orderedTopics.length === 0 ? (
          <EmptyState title="Noch keine Grammatik" text="Sobald Themen da sind, stehen ihre Grammatik-Karten hier." />
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {orderedTopics.map((t) => (
              <li key={t.id}>
                <Link
                  to={`/lesen/${t.id}/grammatik`}
                  className="flex min-h-16 items-center gap-3 rounded-[var(--radius-card)] border border-line bg-surface px-4 py-3 shadow-[var(--shadow-card)] transition-colors hover:bg-surface-2"
                >
                  <TopicIcon name={t.icon} size={22} className="shrink-0 text-ink-2" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[15px] font-bold text-ink">{t.grammar.title}</span>
                    <span className="truncate text-sm text-ink-3">{t.title}</span>
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-ink-3" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function VerbTableBlock() {
  const storedId = useVocisUi((s) => s.verbId);
  const setVerbId = useVocisUi((s) => s.setVerbId);
  const [open] = useState(true);
  if (!verbTable || !open) return null;
  const verb = verbTable.verbs.find((v) => v.id === storedId) ?? verbTable.verbs[0];
  return (
    <section aria-labelledby="verb-h" className="flex flex-col gap-3">
      <div>
        <h2 id="verb-h" className="text-xl font-extrabold text-ink">
          {verbTable.title}
        </h2>
        <p className="mt-1 max-w-2xl text-[15px] text-ink-2">{verbTable.intro}</p>
      </div>
      <SelectField
        label="Verb"
        value={verb.id}
        onChange={(e) => setVerbId(e.target.value)}
        className="max-w-xs"
      >
        {verbTable.verbs.map((v) => (
          <option key={v.id} value={v.id}>
            {v.de}
          </option>
        ))}
      </SelectField>
      <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-card)]">
        <table className="w-full min-w-[34rem] border-separate border-spacing-0 text-left text-[15px]">
          <caption className="sr-only">Verb „{verb.de}“ in allen Zeitformen</caption>
          <thead>
            <tr className="text-[13.5px] font-extrabold text-ink-2">
              <th scope="col" className="border-b border-line-strong px-3.5 py-3">
                Zeitform
              </th>
              <th scope="col" className="border-b border-line-strong px-3.5 py-3">
                Deutsch
              </th>
              {(['gj', 'st', 'to'] as const).map((d) => (
                <th key={d} scope="col" className="border-b border-line-strong px-3.5 py-3">
                  <span className="inline-flex items-center gap-1.5">
                    <DialectTag d={d} />
                    {d === 'gj' ? 'Gjakova' : d === 'st' ? 'Standard' : 'Tosk'}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {verb.rows.map((r, i) => (
              <tr key={i}>
                <th scope="row" className="border-b border-line px-3.5 py-2.5 text-left font-bold text-ink">
                  {r.tense}
                </th>
                <td className="border-b border-line px-3.5 py-2.5 text-ink">{r.de}</td>
                {(['gj', 'st', 'to'] as const).map((d) => (
                  <td key={d} lang="sq" className={`border-b border-line px-3.5 py-2.5 font-semibold ${dialectText(d)}`}>
                    {r[d]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
