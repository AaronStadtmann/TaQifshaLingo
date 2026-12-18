import { useState } from 'react';
import { Check, CircleX, Eye, EyeOff, Languages } from 'lucide-react';
import type { Proverb, Reading, Tri } from '@/content/schema';
import { DialectTag, dialectText } from '@/components/DialectTag';
import { cn } from '@/lib/cn';
import { useApp } from '@/state/store';
import { TriLines } from './TriLines';

const toggle =
  'inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-strong px-3.5 text-[14px] font-bold text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink aria-expanded:bg-surface-2 aria-expanded:text-ink';

function Paragraph({ p, index }: { p: Tri; index: number }) {
  const dialect = useApp((s) => s.settings.dialect);
  const [de, setDe] = useState(false);
  const [others, setOthers] = useState(false);
  const rest = (['gj', 'st', 'to'] as const).filter((d) => d !== dialect);
  return (
    <div>
      <p className="flex items-start gap-3">
        <DialectTag d={dialect} className="mt-2 shrink-0" />
        <span lang="sq" className={cn('text-[19px] font-semibold leading-[1.7]', dialectText(dialect))}>
          {p[dialect]}
        </span>
      </p>
      <div className="mt-2 flex flex-wrap gap-2 pl-[38px]">
        <button type="button" className={toggle} aria-expanded={de} aria-controls={`absatz-${index}-de`} onClick={() => setDe((v) => !v)}>
          {de ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
          {de ? 'Deutsch verbergen' : 'Deutsch zeigen'}
        </button>
        <button type="button" className={toggle} aria-expanded={others} aria-controls={`absatz-${index}-more`} onClick={() => setOthers((v) => !v)}>
          <Languages size={16} aria-hidden />
          {others ? 'Andere Formen verbergen' : 'Andere Formen'}
        </button>
      </div>
      {de && (
        <p id={`absatz-${index}-de`} className="mt-3 border-l-2 border-line-strong pl-3 text-[16px] leading-[1.6] text-ink-2">
          {p.de}
        </p>
      )}
      {others && (
        <div id={`absatz-${index}-more`} className="mt-3 flex flex-col gap-2 rounded-2xl bg-surface-2 p-3.5">
          {rest.map((d) => (
            <p key={d} className="flex items-baseline gap-2">
              <DialectTag d={d} className="shrink-0" />
              <span lang="sq" className={cn('text-[16px] font-semibold leading-snug', dialectText(d))}>
                {p[d]}
              </span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

function Question({ q, index }: { q: Reading['questions'][number]; index: number }) {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const right = picked === q.answer;
  return (
    <fieldset className="rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)]">
      <legend className="sr-only">Frage {index + 1}</legend>
      <p className="text-[17px] font-bold leading-snug text-ink">
        {index + 1}. {q.de}
      </p>
      <div className="mt-3 flex flex-col gap-2">
        {q.options.map((o, i) => {
          const isRight = answered && i === q.answer;
          const isWrong = answered && i === picked && !right;
          return (
            <button
              key={i}
              type="button"
              disabled={answered}
              aria-pressed={picked === i}
              onClick={() => setPicked(i)}
              className={cn(
                'flex min-h-12 items-center gap-2 rounded-xl border-2 px-3.5 py-2 text-left text-[16px] font-semibold leading-snug transition-colors disabled:pointer-events-none',
                !answered && 'border-line-strong bg-surface text-ink hover:bg-surface-2',
                isRight && 'border-ok bg-ok-soft text-ok-ink',
                isWrong && 'border-err bg-err-soft text-err',
                answered && !isRight && !isWrong && 'border-line text-ink-3',
              )}
            >
              <span className="flex-1">{o}</span>
              {isRight && <Check size={20} strokeWidth={2.6} aria-label="richtig" />}
              {isWrong && <CircleX size={20} aria-label="falsch" />}
            </button>
          );
        })}
      </div>
      <p role="status" aria-live="polite" className={cn('mt-3 text-[15px] font-semibold', right ? 'text-ok-ink' : 'text-err', !answered && 'sr-only')}>
        {answered ? (right ? 'Richtig!' : `Nicht ganz. Richtig ist: ${q.options[q.answer]}`) : ''}
      </p>
    </fieldset>
  );
}

export function ReadingBody({ reading }: { reading: Reading }) {
  return (
    <>
      <div className="flex flex-col gap-8">
        {reading.paragraphs.map((p, i) => (
          <Paragraph key={i} p={p} index={i} />
        ))}
      </div>
      <section aria-labelledby="fragen" className="mt-12">
        <h2 id="fragen" className="mb-4 text-[24px] font-extrabold leading-tight tracking-[-0.02em] text-ink">
          Hast du es verstanden?
        </h2>
        <div className="flex flex-col gap-4">
          {reading.questions.map((q, i) => (
            <Question key={i} q={q} index={i} />
          ))}
        </div>
      </section>
    </>
  );
}

export function Discussion({ items }: { items: Tri[] }) {
  const dialect = useApp((s) => s.settings.dialect);
  return (
    <section aria-labelledby="diskussion" className="mt-12">
      <h2 id="diskussion" className="text-[24px] font-extrabold leading-tight tracking-[-0.02em] text-ink">
        Zum Nachdenken und Antworten
      </h2>
      <p className="mt-1 text-[15px] text-ink-2">Antworte laut oder schriftlich, so gut du kannst.</p>
      <ul className="mt-4 flex flex-col gap-3">
        {items.map((t, i) => (
          <li key={i} className="rounded-2xl border border-line bg-surface p-4">
            <TriLines forms={t} de={t.de} first={dialect} size="lg" />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Proverbs({ items }: { items: Proverb[] }) {
  const dialect = useApp((s) => s.settings.dialect);
  return (
    <section aria-labelledby="sprichwoerter" className="mt-12">
      <h2 id="sprichwoerter" className="mb-4 text-[24px] font-extrabold leading-tight tracking-[-0.02em] text-ink">
        Sprichwörter
      </h2>
      <ul className="flex flex-col gap-3">
        {items.map((p) => (
          <li key={p.id} className="rounded-2xl border border-line bg-surface p-4">
            <TriLines forms={p} first={dialect} size="lg" />
            <dl className="mt-3 flex flex-col gap-1.5 border-t border-line pt-3 text-[15px] leading-snug">
              <div>
                <dt className="inline font-bold text-ink-2">Wörtlich: </dt>
                <dd className="inline text-ink">{p.literal}</dd>
              </div>
              <div>
                <dt className="inline font-bold text-ink-2">Sinn: </dt>
                <dd className="inline text-ink">{p.meaning}</dd>
              </div>
              {p.german && (
                <div>
                  <dt className="inline font-bold text-ink-2">Bei uns: </dt>
                  <dd className="inline text-ink">{p.german}</dd>
                </div>
              )}
            </dl>
          </li>
        ))}
      </ul>
    </section>
  );
}
