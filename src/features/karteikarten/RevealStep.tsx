import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { WordRef } from '@/content';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/state/store';
import type { Grade } from '@/state/srs';
import { FlipCard } from './FlipCard';
import { GRADES } from './grading';
import { COLUMN, FOOTER, enterMotion } from './layout';
import { RatingButtons } from './RatingButtons';
import type { CardDirection } from './settings';
import { WordDetails } from './WordDetails';

/**
 * Modus „Aufdecken“: Karte ansehen, umdrehen (Tippen, Leertaste oder Eingabe), selbst bewerten (Knöpfe oder 1–4).
 * Die Komponente wird für jede Karte neu angelegt (key), damit die nächste Karte nie umgedreht erscheint.
 */
export function RevealStep({
  word,
  direction,
  onRate,
  autoFocus,
}: {
  word: WordRef;
  direction: CardDirection;
  onRate: (g: Grade) => void;
  autoFocus?: boolean;
}) {
  const [flipped, setFlipped] = useState(false);
  const reduce = useReducedMotion();
  const card = useApp((s) => s.srs[word.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (target?.closest('input, textarea, select, [role="dialog"]')) return;
      if (!flipped) {
        // Auf Knöpfen und Links lösen Leertaste und Eingabe deren eigene Aktion aus
        if ((e.key === ' ' || e.key === 'Enter') && !target?.closest('button, a')) {
          e.preventDefault();
          setFlipped(true);
        }
        return;
      }
      const i = ['1', '2', '3', '4'].indexOf(e.key);
      if (i >= 0) {
        e.preventDefault();
        onRate(GRADES[i]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flipped, onRate]);

  return (
    <>
      <main className={`${COLUMN} flex-1 pb-8 pt-4 sm:pt-6`}>
        <motion.div {...enterMotion(reduce)}>
          <FlipCard word={word} direction={direction} flipped={flipped} onFlip={() => setFlipped(true)} autoFocus={autoFocus} />
        </motion.div>
        {flipped && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2, delay: reduce ? 0 : 0.15 }}
            className="mt-5 rounded-[var(--radius-card)] border border-line bg-surface-2 p-4 sm:p-5"
          >
            <WordDetails word={word} moment="tip" emptyText="Zu diesem Wort gibt es noch keine Notizen." />
          </motion.div>
        )}
      </main>
      <footer className={FOOTER}>
        <div className={COLUMN}>
          {flipped ? (
            <RatingButtons card={card} onRate={onRate} />
          ) : (
            <Button size="lg" block onClick={() => setFlipped(true)}>
              Antwort zeigen
            </Button>
          )}
        </div>
      </footer>
    </>
  );
}
