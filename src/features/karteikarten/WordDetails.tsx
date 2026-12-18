import type { WordRef } from '@/content';
import { CoachBubble } from '@/components/coach/CoachBubble';
import { useCoach, type CoachMoment } from '@/components/coach/useCoach';
import { Rich } from '@/components/ui/Rich';
import { useApp } from '@/state/store';
import { cn } from '@/lib/cn';
import { TriLines } from '@/features/lesen/TriLines';

/**
 * Erklärung zu einem Wort: Beispielsatz in drei Formen, Aussprache, Kulturnotiz und Coach-Notiz.
 * Wird auf der Rückseite der Karte und bei Fehlern im Modus „Tippen“ gezeigt.
 */
export function WordDetails({
  word,
  moment,
  className,
  emptyText,
}: {
  word: WordRef;
  /** wann spricht Foffelli? 'tip' = nur bei „immer“, 'error' = auch bei „nur bei Fehlern“ */
  moment: CoachMoment;
  className?: string;
  /** Text, wenn es nichts zu zeigen gibt (sonst bleibt der Bereich leer) */
  emptyText?: string;
}) {
  const coach = useCoach();
  const dialect = useApp((s) => s.settings.dialect);
  // eigene Wörter haben nicht immer einen Beispielsatz
  const ex = word.example;
  const hasExample = !!ex && !!(ex.gj?.trim() || ex.st?.trim());
  const showCoach = !!word.coach?.trim() && coach.shouldSpeak(moment);
  if (!hasExample && !word.pron && !word.culture && !showCoach) {
    return emptyText ? <p className={cn('text-[14.5px] text-ink-2', className)}>{emptyText}</p> : null;
  }
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {hasExample && (
        <div>
          <h3 className="mb-1.5 text-[12.5px] font-bold text-ink-2">Beispiel</h3>
          <TriLines forms={ex} de={ex.de} first={dialect} />
        </div>
      )}
      {word.pron && (
        <div>
          <h3 className="mb-0.5 text-[12.5px] font-bold text-ink-2">Aussprache</h3>
          <p className="text-[15px] leading-snug text-ink">
            <Rich text={word.pron} />
          </p>
        </div>
      )}
      {word.culture && (
        <div>
          <h3 className="mb-0.5 text-[12.5px] font-bold text-ink-2">Kultur</h3>
          <p className="text-[15px] leading-snug text-ink">
            <Rich text={word.culture} />
          </p>
        </div>
      )}
      {showCoach && <CoachBubble text={word.coach} mood={moment === 'error' ? 'thinking' : 'happy'} />}
    </div>
  );
}

const POS_LABEL: Record<string, string> = {
  nomen: 'Nomen',
  verb: 'Verb',
  adjektiv: 'Adjektiv',
  adverb: 'Adverb',
  pronomen: 'Pronomen',
  zahl: 'Zahl',
  praeposition: 'Präposition',
  konjunktion: 'Konjunktion',
  partikel: 'Partikel',
  ausdruck: 'Ausdruck',
  redewendung: 'Redewendung',
  sprichwort: 'Sprichwort',
};
const GENDER_LABEL = { m: 'männlich', f: 'weiblich', n: 'sächlich' } as const;

/** „Nomen · weiblich · locker“ */
export function wordMeta(word: WordRef): string {
  const parts = [POS_LABEL[word.pos] ?? word.pos];
  if (word.gender) parts.push(GENDER_LABEL[word.gender]);
  if (word.register && word.register !== 'neutral') parts.push(word.register);
  return parts.join(' · ');
}
