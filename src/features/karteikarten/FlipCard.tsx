import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { RotateCw } from 'lucide-react';
import type { WordRef } from '@/content';
import { DIALECT_LABEL } from '@/content';
import { DialectTag, dialectText } from '@/components/DialectTag';
import { WordForms } from '@/components/WordForms';
import { useApp } from '@/state/store';
import { cn } from '@/lib/cn';
import type { CardDirection } from './settings';
import { wordMeta } from './WordDetails';

const face =
  'col-start-1 row-start-1 flex min-h-[248px] flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border border-line bg-surface px-5 py-7 text-center shadow-[var(--shadow-card)] sm:min-h-[288px] sm:px-8';

/**
 * Karteikarte zum Umdrehen (Modus „Aufdecken“).
 * Vorne Deutsch oder Albanisch, hinten die Antwort. 3D-Drehung mit motion; bei „Bewegung reduzieren“ nur Überblenden.
 * Es gibt immer nur eine Karte gleichzeitig, damit die Drehung flüssig bleibt.
 */
export function FlipCard({
  word,
  direction,
  flipped,
  onFlip,
  autoFocus,
}: {
  word: WordRef;
  direction: CardDirection;
  flipped: boolean;
  onFlip: () => void;
  autoFocus?: boolean;
}) {
  const reduce = useReducedMotion();
  const dialect = useApp((s) => s.settings.dialect);
  const backRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLButtonElement>(null);
  const meta = wordMeta(word);

  // Neue Karte: Fokus auf die Vorderseite, damit Screenreader sie vorlesen und Tasten sofort gehen
  useEffect(() => {
    if (autoFocus) frontRef.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  // Nach dem Umdrehen den Fokus auf die Antwort setzen (Screenreader lesen sie vor, Tasten 1–4 gehen weiter)
  useEffect(() => {
    if (flipped) backRef.current?.focus({ preventScroll: true });
  }, [flipped]);

  const front =
    direction === 'de-sq' ? (
      <>
        <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-ink-2">
          Wie sagt man das auf <span className={cn('font-extrabold', dialectText(dialect))}>{DIALECT_LABEL[dialect]}</span>
          <DialectTag d={dialect} />?
        </span>
        <span className="text-[30px] font-extrabold leading-tight tracking-[-0.02em] text-ink [overflow-wrap:anywhere] sm:text-[36px]">{word.de}</span>
        <span className="text-[13px] font-semibold text-ink-3">{meta}</span>
      </>
    ) : (
      <>
        <span className="text-[13px] font-bold text-ink-2">Was heißt das auf Deutsch?</span>
        <span className="flex items-center gap-2">
          <DialectTag d={dialect} solid />
          <span lang="sq" className={cn('text-[30px] font-extrabold leading-tight tracking-[-0.01em] [overflow-wrap:anywhere] sm:text-[36px]', dialectText(dialect))}>
            {word[dialect]}
          </span>
        </span>
        <span className="text-[13px] font-semibold text-ink-3">{meta}</span>
      </>
    );

  const back =
    direction === 'de-sq' ? (
      <>
        <span className="text-[15px] font-semibold text-ink-2">{word.de}</span>
        <WordForms forms={word} size="xl" center />
      </>
    ) : (
      <>
        <span lang="sq" className={cn('text-[15px] font-semibold', dialectText(dialect))}>
          {word[dialect]}
        </span>
        <span className="text-[30px] font-extrabold leading-tight tracking-[-0.02em] text-ink [overflow-wrap:anywhere] sm:text-[34px]">{word.de}</span>
        <WordForms forms={word} size="sm" center className="mt-1" />
      </>
    );

  const hint = (
    <span className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-3">
      <RotateCw size={14} aria-hidden /> Antippen zum Umdrehen<span className="hidden [@media(hover:hover)]:inline">, oder Leertaste</span>
    </span>
  );

  if (reduce) {
    return (
      <div className="grid">
        <motion.button
          ref={frontRef}
          type="button"
          onClick={onFlip}
          inert={flipped}
          aria-label={`Karte umdrehen: ${direction === 'de-sq' ? word.de : word[dialect]}`}
          animate={{ opacity: flipped ? 0 : 1 }}
          transition={{ duration: 0.15 }}
          className={cn(face, 'cursor-pointer focus-visible:rounded-[var(--radius-card)]', flipped && 'pointer-events-none')}
        >
          {front}
          {hint}
        </motion.button>
        <motion.div
          ref={backRef}
          tabIndex={-1}
          role="group"
          aria-label="Antwort"
          inert={!flipped}
          initial={false}
          animate={{ opacity: flipped ? 1 : 0 }}
          transition={{ duration: 0.15 }}
          className={cn(face, 'outline-none', !flipped && 'pointer-events-none')}
        >
          {back}
        </motion.div>
      </div>
    );
  }

  return (
    <div style={{ perspective: 1400 }}>
      <motion.div
        className="grid"
        style={{ transformStyle: 'preserve-3d' }}
        initial={false}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 30, mass: 0.9 }}
      >
        <button
          ref={frontRef}
          type="button"
          onClick={onFlip}
          inert={flipped}
          aria-label={`Karte umdrehen: ${direction === 'de-sq' ? word.de : word[dialect]}`}
          className={cn(face, 'cursor-pointer transition-colors hover:border-line-strong focus-visible:rounded-[var(--radius-card)]', flipped && 'pointer-events-none')}
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
        >
          {front}
          {hint}
        </button>
        <div
          ref={backRef}
          tabIndex={-1}
          role="group"
          aria-label="Antwort"
          inert={!flipped}
          className={cn(face, 'outline-none', !flipped && 'pointer-events-none')}
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          {back}
        </div>
      </motion.div>
    </div>
  );
}
