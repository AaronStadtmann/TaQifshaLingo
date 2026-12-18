import { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'motion/react';
import { RotateCw } from 'lucide-react';
import { WordForms } from '@/components/WordForms';
import { Button } from '@/components/ui/Button';
import { gradeFlashcard } from '../engine/grade';
import type { FlashcardStep } from '../engine/types';
import { POS_LABEL, TaggedForms } from '../ui';
import type { StepViewProps } from './types';

/** b) Karteikarte: Deutsch vorne, umdrehen, Selbstbewertung */
export function FlashcardView({ step, dialect, onComplete, footer }: StepViewProps<FlashcardStep>) {
  const reduce = useReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const w = step.word;
  const rate = (r: 0 | 0.5 | 1) => onComplete(gradeFlashcard(w.id, r));
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink sm:text-[26px]">Weißt du es noch?</h2>
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={flipped ? 'Karte zurückdrehen' : 'Karte umdrehen'}
        className="relative min-h-[320px] w-full text-left [perspective:1200px]"
      >
        <motion.div
          className="relative h-full min-h-[320px] w-full [transform-style:preserve-3d]"
          animate={reduce ? undefined : { rotateY: flipped ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 28 }}
        >
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-3xl border-2 border-line-strong bg-surface p-6 text-center shadow-[var(--shadow-card)] [backface-visibility:hidden]"
            style={reduce ? { display: flipped ? 'none' : 'flex' } : undefined}
            aria-hidden={flipped}
          >
            <span className="text-xs font-extrabold text-ink-3">{POS_LABEL[w.pos]}</span>
            <span className="text-[36px] font-extrabold leading-tight tracking-[-0.02em] text-ink">{w.de}</span>
            <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-3">
              <RotateCw size={15} aria-hidden /> Antippen zum Umdrehen
            </span>
          </div>
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-3xl border-2 border-brand bg-surface p-6 text-center shadow-[var(--shadow-card)] [backface-visibility:hidden] [transform:rotateY(180deg)]"
            style={reduce ? { display: flipped ? 'flex' : 'none', transform: 'none' } : undefined}
            aria-hidden={!flipped}
          >
            <WordForms forms={w} size="lg" primary={dialect} center />
            <div className="text-left">
              <TaggedForms forms={w.example} first={dialect} className="text-sm" />
            </div>
          </div>
        </motion.div>
      </button>
      {footer &&
        createPortal(
          flipped ? (
            <div className="grid grid-cols-3 gap-2.5 py-3" role="group" aria-label="Wie gut wusstest du es?">
              <Button variant="danger" onClick={() => rate(0)} className="px-2 text-[14px]">
                Nicht gewusst
              </Button>
              <Button variant="secondary" onClick={() => rate(0.5)} className="px-2 text-[14px]">
                Unsicher
              </Button>
              <Button variant="ok" onClick={() => rate(1)} className="px-2 text-[14px]">
                Wusste ich
              </Button>
            </div>
          ) : (
            <div className="py-3">
              <Button size="lg" block onClick={() => setFlipped(true)}>
                Umdrehen
              </Button>
            </div>
          ),
          footer,
        )}
    </div>
  );
}
