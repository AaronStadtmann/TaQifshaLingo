import type { InfoSection } from '@/content/schema';
import { Lightbulb } from 'lucide-react';
import { DialectTag, dialectText } from '@/components/DialectTag';
import { Rich } from '@/components/ui/Rich';
import { cn } from '@/lib/cn';
import { TriLines } from './TriLines';
import { useApp } from '@/state/store';

/** Spaltenkopf: „Gjakova“ blau, „Standard“ rot, „Tosk“ rot kursiv, mit Etikett (nie nur Farbe) */
function HeaderCell({ text }: { text: string }) {
  const t = text.trim().toLowerCase();
  const d = t.startsWith('gjakova') || t === 'gj' || t === 'gegisch' ? 'gj' : t.startsWith('standard') || t === 'st' ? 'st' : t.startsWith('tosk') || t === 'to' ? 'to' : null;
  return (
    <th scope="col" className="whitespace-nowrap bg-surface-2 px-3 py-2.5 text-left text-[13px] font-extrabold text-ink-2">
      {d ? (
        <span className="inline-flex items-center gap-1.5">
          <DialectTag d={d} />
          <span className={cn('text-[14px]', dialectText(d))}>{text}</span>
        </span>
      ) : (
        text
      )}
    </th>
  );
}

function Table({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div
      role="region"
      aria-label="Tabelle, seitlich scrollbar"
      tabIndex={0}
      className="max-w-full overflow-x-auto rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)]"
    >
      <table className="w-full min-w-[320px] border-collapse text-[15px]">
        <thead>
          <tr>
            {headers.map((h, i) => (
              <HeaderCell key={i} text={h} />
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri} className="border-t border-line align-top">
              {headers.map((h, ci) => {
                const lower = h.trim().toLowerCase();
                const sq = lower.startsWith('gjakova') ? 'gj' : lower.startsWith('standard') ? 'st' : lower.startsWith('tosk') ? 'to' : null;
                return (
                  <td
                    key={ci}
                    lang={sq ? 'sq' : undefined}
                    className={cn('px-3 py-2.5 leading-snug [overflow-wrap:anywhere]', sq ? cn('font-semibold', dialectText(sq)) : 'text-ink')}
                  >
                    <Rich text={r[ci] ?? ''} />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Ein Abschnitt einer Info-Karte (Grammatik oder Kultur) */
export function SectionView({ section }: { section: InfoSection }) {
  const dialect = useApp((s) => s.settings.dialect);
  return (
    <section className="flex flex-col gap-4">
      {section.heading && <h2 className="text-[24px] font-extrabold leading-tight tracking-[-0.02em] text-ink">{section.heading}</h2>}
      {section.text && (
        <p className="text-[17px] leading-[1.65] text-ink">
          <Rich text={section.text} />
        </p>
      )}
      {section.table && <Table headers={section.table.headers} rows={section.table.rows} />}
      {section.examples && section.examples.length > 0 && (
        <ul className="flex flex-col gap-3" aria-label="Beispiele">
          {section.examples.map((ex, i) => (
            <li key={i} className="rounded-2xl border border-line bg-surface p-4">
              <TriLines forms={ex} de={ex.de} first={dialect} size="lg" />
            </li>
          ))}
        </ul>
      )}
      {section.tip && (
        <aside className="flex gap-3 rounded-2xl bg-hint-soft p-4">
          <Lightbulb size={22} className="mt-0.5 shrink-0 text-hint-ink" aria-hidden />
          <div>
            <p className="text-[13px] font-extrabold text-hint-ink">Merke dir</p>
            <p className="mt-0.5 text-[16px] leading-[1.55] text-ink">
              <Rich text={section.tip} />
            </p>
          </div>
        </aside>
      )}
    </section>
  );
}
