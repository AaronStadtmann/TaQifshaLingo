import { useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';
import { shuffle } from '@/lib/random';
import { isGameWord, pickDistinct } from '../logic/pool';
import { MEMORY_PAIRS, formatClock, memoryScore } from '../logic/scoring';
import { GameFrame, Stat } from '../ui/GameFrame';
import { useLater, useStopwatch } from '../ui/useGameClock';
import type { GameProps } from '../ui/types';

interface Card {
  key: string;
  pair: string;
  side: 'sq' | 'de';
  text: string;
}

export function Memory({ dialect, words, onDone }: GameProps) {
  const later = useLater();
  const reduce = useReducedMotion();
  const cards = useMemo<Card[]>(() => {
    const picked = pickDistinct(words.pool.words, words.backup, MEMORY_PAIRS, dialect, (w) => isGameWord(w, dialect));
    return shuffle(
      picked.flatMap((w) => [
        { key: `${w.id}-sq`, pair: w.id, side: 'sq' as const, text: w[dialect] },
        { key: `${w.id}-de`, pair: w.id, side: 'de' as const, text: w.de },
      ]),
    );
  }, [words, dialect]);

  const [open, setOpen] = useState<string[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [wrong, setWrong] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [done, setDone] = useState(false);
  const elapsed = useStopwatch(!done);
  const elapsedRef = useRef(0);
  elapsedRef.current = elapsed;
  const lock = useRef(false);

  const flip = (c: Card) => {
    if (lock.current || done || open.includes(c.key) || matched.has(c.pair)) return;
    const next = [...open, c.key];
    setOpen(next);
    if (next.length < 2) return;
    lock.current = true;
    const m = moves + 1;
    setMoves(m);
    const [a, b] = next.map((k) => cards.find((x) => x.key === k)!);
    if (a.pair === b.pair) {
      later(() => {
        const mt = new Set(matched).add(a.pair);
        setMatched(mt);
        setOpen([]);
        lock.current = false;
        if (mt.size >= MEMORY_PAIRS) {
          setDone(true);
          const secs = Math.round(elapsedRef.current / 1000);
          later(
            () =>
              onDone({
                score: memoryScore(m, secs),
                weekly: 1,
                detail: `${m} Züge in ${secs} Sekunden`,
              }),
            650,
          );
        }
      }, 380);
    } else {
      setWrong(next);
      later(() => {
        setOpen([]);
        setWrong([]);
        lock.current = false;
      }, 950);
    }
  };

  const secs = Math.round(elapsed / 1000);
  return (
    <GameFrame
      title="Memory"
      right={
        <>
          <Stat label="Züge" value={moves} />
          <Stat label="Zeit" value={formatClock(elapsed + 999)} />
        </>
      }
    >
      <p className="mb-4 text-center text-[15px] text-ink-2" aria-live="polite">
        {matched.size} von {MEMORY_PAIRS} Paaren gefunden
        <span className="sr-only">, {secs} Sekunden</span>
      </p>
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3" style={{ perspective: 900 }}>
        {cards.map((c, i) => {
          const isOpen = open.includes(c.key) || matched.has(c.pair);
          const isMatched = matched.has(c.pair);
          const isWrong = wrong.includes(c.key);
          return (
            <button
              key={c.key}
              onClick={() => flip(c)}
              aria-label={isOpen ? `${c.side === 'sq' ? 'Albanisch' : 'Deutsch'}: ${c.text}` : `Karte ${i + 1}, verdeckt`}
              aria-pressed={isOpen}
              className="relative h-[104px] w-full rounded-2xl outline-offset-2 sm:h-[116px]"
            >
              <motion.div
                className="absolute inset-0"
                style={{ transformStyle: 'preserve-3d' }}
                initial={false}
                animate={{ rotateY: reduce ? 0 : isOpen ? 180 : 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              >
                <motion.div
                  className="absolute inset-0 grid place-items-center rounded-2xl border-2 border-brand-deep bg-brand shadow-[0_3px_0_var(--brand-deep)]"
                  style={{ backfaceVisibility: 'hidden' }}
                  animate={{ opacity: reduce ? (isOpen ? 0 : 1) : 1 }}
                  transition={{ duration: 0.15 }}
                >
                  <span aria-hidden className="text-3xl font-extrabold text-white/80">
                    ?
                  </span>
                </motion.div>
                <motion.div
                  className={cn(
                    'absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-2xl border-2 px-1.5 text-center transition-colors duration-150',
                    isMatched ? 'border-ok bg-ok-soft' : isWrong ? 'border-err bg-err-soft' : 'border-line-strong bg-surface',
                  )}
                  style={{ backfaceVisibility: 'hidden', rotateY: reduce ? 0 : 180 }}
                  animate={{ opacity: reduce ? (isOpen ? 1 : 0) : 1 }}
                  transition={{ duration: 0.15 }}
                >
                  <span
                    lang={c.side === 'sq' ? 'sq' : 'de'}
                    className={cn(
                      'text-[15px] font-extrabold leading-tight [hyphens:auto] [overflow-wrap:anywhere] sm:text-base',
                      c.side === 'sq' ? (dialect === 'gj' ? 'text-gj-ink' : dialect === 'st' ? 'text-st-ink' : 'text-st-ink italic') : 'text-ink',
                    )}
                  >
                    {c.text}
                  </span>
                  <span className="flex h-4 items-center text-[11px] font-extrabold uppercase tracking-wider text-ink-3">
                    {isMatched ? <Check size={14} className="text-ok-ink" aria-hidden /> : c.side === 'sq' ? dialect.toUpperCase() : 'DE'}
                  </span>
                </motion.div>
              </motion.div>
            </button>
          );
        })}
      </div>
    </GameFrame>
  );
}
