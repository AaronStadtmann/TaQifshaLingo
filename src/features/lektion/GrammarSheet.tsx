import { Link } from 'react-router';
import type { Topic } from '@/content/schema';
import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';
import { Rich } from '@/components/ui/Rich';
import { TaggedForms } from './ui';

/** Grammatikkarte des Themas im Blatt, damit die Lektion nicht verlassen werden muss */
export function GrammarSheet({ topic, open, onClose }: { topic: Topic; open: boolean; onClose: () => void }) {
  const g = topic.grammar;
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={g.title}
      wide
      footer={
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" block onClick={onClose}>
            Zurück zur Lektion
          </Button>
        </div>
      }
    >
      <p className="mb-4 text-[16px] leading-relaxed text-ink-2">
        <Rich text={g.intro} />
      </p>
      <div className="flex flex-col gap-5">
        {g.sections.map((s, i) => (
          <section key={i} className="flex flex-col gap-2">
            {s.heading && <h3 className="text-[17px] font-extrabold text-ink">{s.heading}</h3>}
            {s.text && (
              <p className="text-[15px] leading-relaxed text-ink-2">
                <Rich text={s.text} />
              </p>
            )}
            {s.table && (
              <div className="overflow-x-auto rounded-xl border border-line">
                <table className="w-full text-left text-[14px]">
                  <thead className="bg-surface-2 text-ink-2">
                    <tr>
                      {s.table.headers.map((h) => (
                        <th key={h} className="px-3 py-2 font-bold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {s.table.rows.map((r, ri) => (
                      <tr key={ri} className="border-t border-line">
                        {r.map((c, ci) => (
                          <td key={ci} className="px-3 py-2 text-ink">
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {s.examples?.map((e, ei) => (
              <div key={ei} className="rounded-xl bg-surface-2 p-3">
                <TaggedForms forms={e} first="gj" />
                <p className="mt-1 text-[14px] text-ink-2">{e.de}</p>
              </div>
            ))}
            {s.tip && (
              <p className="rounded-xl bg-gold-soft p-3 text-[14.5px] leading-snug text-gold-ink">
                <Rich text={s.tip} />
              </p>
            )}
          </section>
        ))}
      </div>
      <p className="mt-5 text-sm text-ink-3">
        Die ganze Karte findest du auch unter{' '}
        <Link to={`/lesen/${topic.id}/grammatik`} className="font-bold text-brand-ink underline underline-offset-2">
          Grammatik lesen
        </Link>
        .
      </p>
    </Sheet>
  );
}
