import { useCallback, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { WordRef } from '@/content';
import { DialectTag, dialectText } from '@/components/DialectTag';
import { cn } from '@/lib/cn';
import { shuffle } from '@/lib/random';
import { Deck, pickOptions } from '../logic/pool';
import { BLITZ_BONUS_SECONDS, BLITZ_SECONDS, formatClock } from '../logic/scoring';
import { AnswerButton, type AnswerState } from '../ui/AnswerButton';
import { GameFrame, Stat } from '../ui/GameFrame';
import { useCountdown, useKeys, useLater } from '../ui/useGameClock';
import type { GameProps } from '../ui/types';

interface Question {
  word: WordRef;
  options: WordRef[];
}

export function Blitzrunde({ dialect, words, onDone }: GameProps) {
  const later = useLater();
  const reduce = useReducedMotion();
  const deck = useMemo(() => new Deck(words.pool.words), [words.pool.words]);
  const candidates = useMemo(() => [...words.pool.words, ...words.backup], [words]);
  const make = useCallback((): Question => {
    const word = deck.next();
    return { word, options: shuffle([word, ...pickOptions(word, candidates, 3, dialect)]) };
  }, [deck, candidates, dialect]);

  const [q, setQ] = useState<Question>(make);
  const [picked, setPicked] = useState<string | null>(null);
  const [bonus, setBonus] = useState(0);
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const missed = useRef<WordRef[]>([]);

  const clock = useCountdown(BLITZ_SECONDS * 1000, true, () => {
    const s = scoreRef.current;
    onDone({
      score: s,
      weekly: s,
      detail: s === 1 ? 'Ein Wort in 60 Sekunden.' : `${s} Wörter in 60 Sekunden.`,
      review: missed.current.slice(0, 6).map((w) => ({ sq: w[dialect], de: w.de, dialect })),
    });
  });

  const answer = (opt: WordRef) => {
    if (picked || clock.ended) return;
    const right = opt.id === q.word.id;
    setPicked(opt.id);
    if (right) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
      clock.addTime(BLITZ_BONUS_SECONDS * 1000);
      setBonus((b) => b + 1);
    } else if (!missed.current.some((w) => w.id === q.word.id)) {
      missed.current.push(q.word);
    }
    later(() => {
      setPicked(null);
      setQ(make());
    }, right ? 280 : 900);
  };

  useKeys(!clock.ended, (e) => {
    const n = Number(e.key);
    if (n >= 1 && n <= q.options.length) answer(q.options[n - 1]);
  });

  const state = (o: WordRef): AnswerState => {
    if (!picked) return 'idle';
    if (o.id === q.word.id) return 'right';
    return o.id === picked ? 'wrong' : 'dim';
  };

  return (
    <GameFrame
      title="Blitzrunde"
      fraction={clock.fraction}
      urgent={clock.remaining < 10000}
      right={
        <>
          <Stat label="Wörter" value={score} />
          <Stat label="Zeit" value={formatClock(clock.remaining)} />
        </>
      }
    >
      <div className="relative flex min-h-[148px] flex-col items-center justify-center rounded-3xl border border-line bg-surface px-4 py-6 text-center shadow-[var(--shadow-card)]">
        <DialectTag d={dialect} solid />
        <p lang="sq" className={cn('mt-2 text-[34px] font-extrabold leading-tight tracking-[-0.02em] [overflow-wrap:anywhere] sm:text-[40px]', dialectText(dialect))}>
          {q.word[dialect]}
        </p>
        {bonus > 0 && (
          <motion.span
            key={bonus}
            aria-hidden
            className="absolute right-4 top-3 text-sm font-extrabold text-ok-ink"
            initial={{ opacity: 1, y: reduce ? 0 : 6 }}
            animate={{ opacity: 0, y: reduce ? 0 : -8 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          >
            +{BLITZ_BONUS_SECONDS} s
          </motion.span>
        )}
      </div>
      <div className="mt-5 grid gap-3" role="group" aria-label="Was heißt das auf Deutsch?">
        {q.options.map((o, i) => (
          <AnswerButton key={o.id} hint={String(i + 1)} state={state(o)} disabled={!!picked} onClick={() => answer(o)}>
            {o.de}
          </AnswerButton>
        ))}
      </div>
    </GameFrame>
  );
}
