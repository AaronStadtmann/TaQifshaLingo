import { useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import type { DialectKey } from '@/content/schema';
import { DialectTag, dialectText } from '@/components/DialectTag';
import { cn } from '@/lib/cn';
import { dialectDeck, nextDialectQuestion, type DialectQuestion } from '../logic/dialect';
import { DIALECT_SECONDS, formatClock } from '../logic/scoring';
import { GameFrame, Stat } from '../ui/GameFrame';
import { useCountdown, useKeys, useLater } from '../ui/useGameClock';
import type { GameProps } from '../ui/types';

const FORMS: DialectKey[] = ['gj', 'st', 'to'];

export function BlauOderRot({ words, onDone }: GameProps) {
  const later = useLater();
  const reduce = useReducedMotion();
  const deck = useMemo(() => dialectDeck(words.pool.words, words.backup), [words]);
  const counter = useRef(0);
  const [q, setQ] = useState<DialectQuestion>(() => nextDialectQuestion(deck, undefined, counter.current++));
  const [result, setResult] = useState<null | { side: 'gj' | 'st'; right: boolean }>(null);
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const missed = useRef<DialectQuestion[]>([]);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-160, 0, 160], reduce ? [0, 0, 0] : [-8, 0, 8]);
  const leftGlow = useTransform(x, [-120, 0], [1, 0]);
  const rightGlow = useTransform(x, [0, 120], [0, 1]);

  const clock = useCountdown(DIALECT_SECONDS * 1000, true, () => {
    const s = scoreRef.current;
    onDone({
      score: s,
      weekly: s,
      detail: s === 1 ? 'Ein Treffer in 45 Sekunden.' : `${s} Treffer in 45 Sekunden.`,
      review: missed.current.slice(0, 6).map((m) => ({ sq: m.text, de: m.word.de, dialect: m.shown })),
    });
  });

  const answer = (side: 'gj' | 'st') => {
    if (result || clock.ended) return;
    const right = side === q.side;
    setResult({ side, right });
    if (right) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
    } else if (!missed.current.some((m) => m.word.id === q.word.id)) missed.current.push(q);
    later(() => {
      x.set(0);
      setResult(null);
      setQ((prev) => nextDialectQuestion(deck, prev.word.id, counter.current++));
    }, right ? 750 : 1300);
  };

  useKeys(!clock.ended, (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      answer('gj');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      answer('st');
    }
  });

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -90 || info.velocity.x < -500) answer('gj');
    else if (info.offset.x > 90 || info.velocity.x > 500) answer('st');
  };

  const revealed = result ? q.side : null;
  const forms = FORMS.filter((d, i) => FORMS.findIndex((e) => q.word[e] === q.word[d]) === i);

  return (
    <GameFrame
      title="Blau oder Rot?"
      fraction={clock.fraction}
      urgent={clock.remaining < 8000}
      right={
        <>
          <Stat label="Treffer" value={score} />
          <Stat label="Zeit" value={formatClock(clock.remaining)} />
        </>
      }
    >
      <p className="text-center text-[15px] text-ink-2">Welche Form ist das?</p>
      <div className="relative mt-4 flex h-[200px] items-center justify-center">
        <motion.div aria-hidden style={{ opacity: leftGlow }} className="pointer-events-none absolute inset-y-0 left-0 w-1/3 rounded-3xl bg-gradient-to-r from-gj-soft to-transparent" />
        <motion.div aria-hidden style={{ opacity: rightGlow }} className="pointer-events-none absolute inset-y-0 right-0 w-1/3 rounded-3xl bg-gradient-to-l from-st-soft to-transparent" />
        <motion.div
          key={q.key}
          drag={result ? false : 'x'}
          dragSnapToOrigin
          dragElastic={0.6}
          onDragEnd={onDragEnd}
          style={{ x, rotate, touchAction: 'pan-y' }}
          initial={reduce ? { opacity: 0 } : { scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.16 }}
          className={cn(
            'flex w-full max-w-sm cursor-grab flex-col items-center justify-center rounded-3xl border-2 px-5 py-8 text-center shadow-[var(--shadow-card)] transition-colors duration-150 active:cursor-grabbing',
            revealed === 'gj' ? 'border-gj bg-gj-soft' : revealed === 'st' ? 'border-st bg-st-soft' : 'border-line-strong bg-surface',
          )}
        >
          <div className="flex h-[18px] items-center">{revealed && <DialectTag d={q.shown} solid />}</div>
          <p
            lang="sq"
            className={cn(
              'mt-2 text-[36px] font-extrabold leading-tight tracking-[-0.02em] [overflow-wrap:anywhere] sm:text-[42px]',
              revealed ? dialectText(q.shown) : 'text-ink',
            )}
          >
            {q.text}
          </p>
          <p className="mt-1 text-[15px] text-ink-2">{q.word.de}</p>
        </motion.div>
      </div>

      <div className="mt-3 flex h-[68px] flex-col items-center justify-center gap-1.5" aria-live="polite">
        {result ? (
          <>
            <p className={cn('flex items-center gap-1.5 text-[15px] font-extrabold', result.right ? 'text-ok-ink' : 'text-ink')}>
              {result.right ? <Check size={18} aria-hidden /> : <X size={18} className="text-err" aria-hidden />}
              {result.right ? 'Richtig' : q.side === 'gj' ? 'Das war Gjakova' : q.shown === 'to' ? 'Das war Tosk' : 'Das war Standard'}
            </p>
            <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[14px]">
              {forms.map((d) => (
                <span key={d} className="inline-flex items-center gap-1.5">
                  <DialectTag d={d} />
                  <span lang="sq" className={cn('font-bold', dialectText(d))}>
                    {q.word[d]}
                  </span>
                </span>
              ))}
            </p>
          </>
        ) : (
          <p className="hidden items-center gap-2 text-sm text-ink-3 sm:flex">
            <ArrowLeft size={14} aria-hidden /> Wisch oder tippe <ArrowRight size={14} aria-hidden />
          </p>
        )}
      </div>

      <div className="mt-auto grid grid-cols-2 gap-3 pt-4">
        <button
          onClick={() => answer('gj')}
          disabled={!!result}
          className="flex h-16 flex-col items-center justify-center rounded-2xl bg-gj text-white shadow-[0_3px_0_color-mix(in_srgb,var(--gj)_60%,black)] transition-[transform,box-shadow,opacity] active:translate-y-[3px] active:shadow-none disabled:opacity-60 dark:text-[#06142e]"
        >
          <span className="flex items-center gap-1.5 text-[17px] font-extrabold">
            <ArrowLeft size={18} aria-hidden /> Gjakova
          </span>
          <span className="text-[11px] font-bold tracking-wider opacity-90">GJ</span>
        </button>
        <button
          onClick={() => answer('st')}
          disabled={!!result}
          className="flex h-16 flex-col items-center justify-center rounded-2xl bg-st text-white shadow-[0_3px_0_color-mix(in_srgb,var(--st)_60%,black)] transition-[transform,box-shadow,opacity] active:translate-y-[3px] active:shadow-none disabled:opacity-60 dark:text-[#2a0710]"
        >
          <span className="flex items-center gap-1.5 text-[17px] font-extrabold">
            Standard / Tosk <ArrowRight size={18} aria-hidden />
          </span>
          <span className="text-[11px] font-bold tracking-wider opacity-90">ST / TO</span>
        </button>
      </div>
    </GameFrame>
  );
}
