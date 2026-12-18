import { EmptyState } from '@/components/ui/EmptyState';
import { pronunciation } from '@/content';

/** Buchstaben und Laute mit Beispiel; dazu Tipps */
export function PronunciationSection() {
  if (!pronunciation)
    return (
      <EmptyState
        title="Aussprache kommt noch"
        text="Sobald die Ausspracheregeln in den Inhalten stehen, findest du sie hier."
      />
    );
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-xl font-extrabold text-ink">{pronunciation.title}</h2>
        <p className="mt-1 max-w-2xl text-[15px] text-ink-2">{pronunciation.intro}</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {pronunciation.letters.map((l, i) => (
          <li
            key={`${l.letter}-${i}`}
            className="flex gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-4 shadow-[var(--shadow-card)]"
          >
            <span
              lang="sq"
              className="grid h-16 min-w-16 place-items-center rounded-2xl bg-surface-2 px-2 text-[32px] font-extrabold leading-none text-ink"
            >
              {l.letter}
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-[15px] font-bold text-ink">{l.sound}</p>
              <p className="text-[14.5px] text-ink-2">
                <span lang="sq" className="font-semibold text-ink">
                  {l.example}
                </span>{' '}
                = {l.exampleDe}
              </p>
              {l.kosovo && <p className="text-[13.5px] text-ink-2">Im Kosovo: {l.kosovo}</p>}
            </div>
          </li>
        ))}
      </ul>
      {pronunciation.tips.length > 0 && (
        <section aria-labelledby="pron-tips" className="flex flex-col gap-3">
          <h3 id="pron-tips" className="text-lg font-extrabold text-ink">
            Tipps
          </h3>
          <ul className="flex max-w-2xl flex-col gap-2">
            {pronunciation.tips.map((t, i) => (
              <li key={i} className="rounded-2xl bg-surface-2 px-4 py-3 text-[15px] leading-relaxed text-ink">
                {t}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
