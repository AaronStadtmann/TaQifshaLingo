import { BookOpenText } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';
import { Rich } from '@/components/ui/Rich';
import { WordForms } from '@/components/WordForms';
import { CoachBubble } from '@/components/coach/CoachBubble';
import { useCoach } from '@/components/coach/useCoach';
import { GENDER_LABEL, POS_LABEL, TaggedForms, TaskTitle } from '../ui';
import type { GrammarStep, IntroStep } from '../engine/types';
import type { DialectKey } from '@/content/schema';

/** a) Neues Wort */
export function IntroView({ step, dialect }: { step: IntroStep; dialect: DialectKey }) {
  const coach = useCoach();
  const w = step.word;
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <Pill tone="brand">Neues Wort</Pill>
        <Pill>{POS_LABEL[w.pos]}</Pill>
        {w.gender && <Pill>{GENDER_LABEL[w.gender]}</Pill>}
      </div>
      <div>
        <WordForms forms={w} size="xl" primary={dialect} />
        <p className="mt-3 text-xl font-bold text-ink">{w.de}</p>
      </div>
      <Card className="p-4">
        <p className="mb-2 text-xs font-extrabold text-ink-3">Im Satz</p>
        <TaggedForms forms={w.example} first={dialect} />
        <p className="mt-2 text-[15px] text-ink-2">{w.example.de}</p>
      </Card>
      {w.pron && (
        <p className="text-[15px] text-ink-2">
          <span className="font-bold text-ink">Aussprache: </span>
          {w.pron}
        </p>
      )}
      <CoachBubble show={coach.shouldSpeak('new')} text={w.coach} mood="happy" />
    </div>
  );
}

/** Grammatik-Vorschau */
export function GrammarView({ step, onOpenGrammar }: { step: GrammarStep; onOpenGrammar: () => void }) {
  return (
    <div className="flex flex-col gap-5">
      <Pill tone="brand" className="self-start">
        Grammatik im Kontext
      </Pill>
      <TaskTitle>{step.title}</TaskTitle>
      <p className="text-[17px] leading-relaxed text-ink-2">
        <Rich text={step.intro} />
      </p>
      <Button variant="secondary" onClick={onOpenGrammar} className="self-start">
        <BookOpenText size={18} aria-hidden /> Grammatik ansehen
      </Button>
      <p className="text-[15px] text-ink-3">Gleich kommen Aufgaben dazu. Du kannst die Karte auch später nachlesen.</p>
    </div>
  );
}
