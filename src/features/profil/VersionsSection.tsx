import { Fragment } from 'react';
import { ChevronDown, History } from 'lucide-react';
import changelog from '../../../CHANGELOG.md?raw';
import { Card } from '@/components/ui/Card';
import { Pill } from '@/components/ui/Pill';
import { Section } from './parts';
import { findEntry, parseChangelog, parseInline, type ChangelogEntry } from './changelog';
import { formatShortDate } from './stats';

export const CHANGELOG = parseChangelog(changelog);
export const APP_VERSION = __APP_VERSION__;

function Inline({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((p, i) =>
        p.kind === 'bold' ? (
          <strong key={i} className="font-bold text-ink">
            {p.text}
          </strong>
        ) : p.kind === 'code' ? (
          <code key={i} className="rounded bg-surface-2 px-1 text-[0.92em] text-ink">
            {p.text}
          </code>
        ) : (
          <Fragment key={i}>{p.text}</Fragment>
        ),
      )}
    </>
  );
}

function EntryHeading({ e, current }: { e: ChangelogEntry; current: boolean }) {
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span className="font-extrabold text-ink">{e.version ? `v${e.version}` : e.title}</span>
      {e.version && e.title && <span className="font-semibold text-ink-2">{e.title}</span>}
      {e.date && <span className="text-[13px] text-ink-3 tabular">{e.date}</span>}
      {current && <Pill tone="brand">Diese Version</Pill>}
    </span>
  );
}

function Items({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 flex flex-col gap-1.5 text-[14.5px] leading-snug text-ink-2">
      {items.map((it, i) => (
        <li key={i} className="flex gap-2.5">
          <span aria-hidden className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-line-strong" />
          <span>
            <Inline text={it} />
          </span>
        </li>
      ))}
    </ul>
  );
}

export function VersionsSection() {
  const current = findEntry(CHANGELOG, APP_VERSION);
  const [first, ...older] = current ? [current, ...CHANGELOG.filter((e) => e !== current)] : CHANGELOG;
  const built = formatShortDate(__BUILD_DATE__);

  return (
    <Section id="versionen" title="Versionen">
      <Card className="p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-ink-2">
            <History size={20} aria-hidden />
          </span>
          <div>
            <p className="text-[17px] font-extrabold text-ink tabular">Version {APP_VERSION}</p>
            {built && <p className="text-[13px] text-ink-2 tabular">gebaut am {built}</p>}
          </div>
        </div>
        <p className="mt-3 text-[14.5px] leading-snug text-ink-2">
          Vor jeder größeren Änderung wird eine Kopie gesichert; jede alte Version lässt sich zurückholen. Dein
          Fortschritt bleibt bei jedem Update erhalten.
        </p>

        <h3 className="mt-5 text-[15px] font-bold text-ink">Was ist neu</h3>
        {first ? (
          <div className="mt-2 rounded-2xl border border-line p-4">
            <EntryHeading e={first} current={first === current} />
            <Items items={first.items} />
          </div>
        ) : (
          <p className="mt-1 text-sm text-ink-2">Noch keine Einträge.</p>
        )}
        {older.length > 0 && (
          <div className="mt-2 flex flex-col gap-2">
            {older.map((e) => (
              <details key={e.heading} className="group rounded-2xl border border-line">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2.5 [&::-webkit-details-marker]:hidden">
                  <EntryHeading e={e} current={false} />
                  <ChevronDown size={18} aria-hidden className="shrink-0 text-ink-3 transition-transform group-open:rotate-180" />
                </summary>
                <div className="px-4 pb-4">
                  <Items items={e.items} />
                </div>
              </details>
            ))}
          </div>
        )}
      </Card>
    </Section>
  );
}
