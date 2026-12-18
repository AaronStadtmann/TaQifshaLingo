import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { getTopic, LEVEL_NAMES, stages, type Stage, type Topic } from '@/content';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { Foffelli } from '@/components/coach/Foffelli';
import { StageIllustration } from '@/components/illustrations/StageIllustration';
import { useUnitStatuses, type UnitStatus } from '@/state/selectors';
import { GoalCard, ReviewCard, WeeklyCard } from './SideCards';
import { StagePath } from './StagePath';
import { TopicSheet } from './TopicSheet';

/** Etappen-Banner: weinroter Verlauf mit Titel, Beschreibung, Fortschritt und Illustration */
function StageBanner({ stage, statuses }: { stage: Stage; statuses: Record<string, UnitStatus> }) {
  const total = stage.topics.length;
  const done = stage.topics.filter((id) => statuses[id] === 'done').length;
  return (
    <section
      aria-label={`Etappe ${stage.number}: ${stage.title}`}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand to-brand-deep p-5 text-white sm:p-7"
    >
      <div className="relative z-10 max-w-[68%] sm:max-w-[60%]">
        <p className="text-[13px] font-extrabold tracking-[0.14em] text-white/80">ETAPPE {String(stage.number).padStart(2, '0')}</p>
        <h3 className="mt-1 text-[26px] font-extrabold leading-[1.1] tracking-[-0.02em] sm:text-[32px]">{stage.title}</h3>
        <p className="mt-1.5 text-[14.5px] leading-snug text-white/85 sm:text-[16px]">{stage.description}</p>
        <div className="mt-4 flex items-center gap-3">
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={done}
            aria-label={`${done} von ${total} Themen geschafft`}
            className="h-1.5 w-24 overflow-hidden rounded-full bg-white/25 sm:w-32"
          >
            <div className="h-full rounded-full bg-white" style={{ width: `${(done / total) * 100}%` }} />
          </div>
          <span className="text-[13px] font-bold tabular text-white/85">
            {done} von {total} Themen
          </span>
        </div>
      </div>
      <StageIllustration kind={stage.illustration} className="pointer-events-none absolute bottom-0 right-0 z-0 h-full max-h-[190px] w-auto max-w-[46%] opacity-95" />
    </section>
  );
}

/** Reiter „Lernpfad“ (Route /) */
export function LernpfadPage() {
  const statuses = useUnitStatuses();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<Topic | null>(null);
  const currentEl = useRef<HTMLElement | null>(null);

  const groups = useMemo(
    () =>
      stages.map((s) => ({ stage: s, topics: s.topics.map((id) => getTopic(id)).filter((t): t is Topic => !!t) })).filter((g) => g.topics.length > 0),
    [],
  );

  // Beim Öffnen sanft zum aktuellen Knoten scrollen, wenn er nicht schon im Blick ist
  useEffect(() => {
    if (reduce) return;
    const el = currentEl.current;
    if (!el) return;
    const t = window.setTimeout(() => {
      const r = el.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.55 || r.bottom < 0) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 250);
    return () => window.clearTimeout(t);
  }, [reduce]);

  if (groups.length === 0) {
    return (
      <>
        <PageHeader title="Dein Lernpfad" subtitle="Albanisch aus Gjakova, mit Standard und Tosk." />
        <EmptyState
          art={<Foffelli size={96} mood="sleep" />}
          title="Noch keine Themen da"
          text="Sobald Lerninhalte vorhanden sind, erscheinen sie hier als Pfad."
        />
      </>
    );
  }

  let lastLevel = 0;
  return (
    <>
      <PageHeader title="Dein Lernpfad" subtitle="Albanisch aus Gjakova, mit Standard und Tosk." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
        <div className="grid grid-cols-2 gap-3 lg:hidden">
          <GoalCard compact />
          <ReviewCard compact />
        </div>

        <div className="flex min-w-0 flex-col gap-10">
          {groups.map(({ stage, topics }) => {
            const heading = stage.level !== lastLevel ? LEVEL_NAMES[stage.level] : null;
            lastLevel = stage.level;
            return (
              <div key={stage.id} className="flex flex-col gap-5">
                {heading && <h2 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink sm:text-[26px]">{heading}</h2>}
                <StageBanner stage={stage} statuses={statuses} />
                <StagePath
                  topics={topics}
                  statuses={statuses}
                  onOpen={setOpen}
                  currentRef={(el) => {
                    if (el) currentEl.current = el;
                  }}
                />
              </div>
            );
          })}
        </div>

        <aside aria-label="Tagesziel und Wiederholung" className="hidden lg:block">
          <div className="sticky top-24 flex flex-col gap-4">
            <GoalCard />
            <ReviewCard />
            <WeeklyCard />
          </div>
        </aside>
      </div>
      <TopicSheet topic={open} status={open ? (statuses[open.id] ?? 'locked') : 'locked'} onClose={() => setOpen(null)} />
    </>
  );
}
