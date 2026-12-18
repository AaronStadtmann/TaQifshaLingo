import { useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { DialectTag, dialectText } from '@/components/DialectTag';
import { cn } from '@/lib/cn';
import { shuffle } from '@/lib/random';
import { meaningOptions, pickProverbs, proverbPoints, splitProverb } from '../logic/proverbs';
import { PROVERB_ROUNDS } from '../logic/scoring';
import { AnswerButton, type AnswerState } from '../ui/AnswerButton';
import { GameFrame, Stat } from '../ui/GameFrame';
import { useKeys, useLater } from '../ui/useGameClock';
import type { GameProps } from '../ui/types';

interface Piece {
  id: number;
  text: string;
}

export function SprichwortPuzzle({ dialect, proverbs, onDone }: GameProps) {
  const later = useLater();
  const reduce = useReducedMotion();
  const list = useMemo(() => pickProverbs(proverbs, PROVERB_ROUNDS, dialect), [proverbs, dialect]);
  const rounds = list.length;

  const setup = (i: number) => {
    const parts = splitProverb(list[i][dialect]);
    const pieces: Piece[] = parts.map((text, id) => ({ id, text }));
    let mixed = shuffle(pieces);
    for (let t = 0; t < 8 && mixed.every((p, k) => p.id === k); t++) mixed = shuffle(pieces);
    return { parts, mixed, options: meaningOptions(list[i], proverbs, 3) };
  };

  const [round, setRound] = useState(0);
  const [cur, setCur] = useState(() => setup(0));
  const [placed, setPlaced] = useState<Piece[]>([]);
  const [stage, setStage] = useState<'order' | 'meaning' | 'done'>('order');
  const [mistakes, setMistakes] = useState(0);
  const [bad, setBad] = useState<number | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const doneRef = useRef(0);
  const wrongOnes = useRef<number[]>([]);

  const proverb = list[round];

  const tap = (p: Piece) => {
    if (stage !== 'order' || bad !== null || placed.some((x) => x.id === p.id)) return;
    if (p.text === cur.parts[placed.length]) {
      const next = [...placed, p];
      setPlaced(next);
      if (next.length === cur.parts.length) later(() => setStage('meaning'), 650);
    } else {
      setMistakes((m) => m + 1);
      setBad(p.id);
      later(() => setBad(null), 500);
    }
  };

  const choose = (m: string) => {
    if (picked || stage !== 'meaning') return;
    const right = m === proverb.meaning;
    setPicked(m);
    const pts = proverbPoints(mistakes, right);
    scoreRef.current += pts;
    setScore(scoreRef.current);
    doneRef.current += 1;
    if (!right || mistakes > 0) wrongOnes.current.push(round);
    later(() => {
      if (round + 1 >= rounds) {
        onDone({
          score: scoreRef.current,
          weekly: doneRef.current,
          detail: `${doneRef.current} Sprichwörter zusammengesetzt`,
          review: wrongOnes.current.map((i) => ({ sq: list[i][dialect], de: list[i].meaning, dialect })),
        });
        return;
      }
      setRound(round + 1);
      setCur(setup(round + 1));
      setPlaced([]);
      setMistakes(0);
      setPicked(null);
      setStage('order');
    }, right ? 900 : 1700);
  };

  useKeys(stage === 'meaning' && !picked, (e) => {
    const n = Number(e.key);
    if (n >= 1 && n <= cur.options.length) choose(cur.options[n - 1]);
  });

  const state = (m: string): AnswerState => {
    if (!picked) return 'idle';
    if (m === proverb.meaning) return 'right';
    return m === picked ? 'wrong' : 'dim';
  };

  return (
    <GameFrame
      title="Sprichwort-Puzzle"
      right={
        <>
          <Stat label="Runde" value={`${round + 1}/${rounds}`} />
          <Stat label="Punkte" value={score} />
        </>
      }
    >
      <div className="rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5">
        <p className="flex items-center gap-2 text-sm font-bold text-ink-2">
          {stage === 'order' ? 'Tippe die Teile in der richtigen Reihenfolge' : 'Was bedeutet das Sprichwort?'}
          <DialectTag d={dialect} solid />
        </p>
        <div className="mt-3 flex min-h-[112px] flex-wrap content-start gap-2" aria-live="polite">
          {stage === 'order'
            ? cur.parts.map((part, i) => {
                const p = placed[i];
                return (
                  <span
                    key={i}
                    lang="sq"
                    className={cn(
                      'rounded-xl border-2 px-3 py-2 text-[18px] font-extrabold leading-snug [overflow-wrap:anywhere]',
                      p ? cn('border-ok bg-ok-soft', dialectText(dialect)) : 'border-dashed border-line-strong bg-surface-2 text-transparent',
                    )}
                  >
                    {p ? p.text : part}
                  </span>
                );
              })
            : (
              <p lang="sq" className={cn('text-[22px] font-extrabold leading-snug tracking-[-0.01em] [overflow-wrap:anywhere]', dialectText(dialect))}>
                {list[round][dialect]}
              </p>
            )}
        </div>
      </div>

      {stage === 'order' ? (
        <div className="mt-5 flex min-h-[160px] flex-wrap content-start gap-2.5" role="group" aria-label="Teile des Sprichworts">
          {cur.mixed.map((p) => {
            const used = placed.some((x) => x.id === p.id);
            return (
              <motion.button
                key={p.id}
                onClick={() => tap(p)}
                disabled={used}
                lang="sq"
                animate={bad === p.id && !reduce ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
                transition={{ duration: 0.3 }}
                className={cn(
                  'min-h-12 rounded-xl border-2 px-3.5 py-2 text-left text-[17px] font-bold leading-snug transition-colors duration-150 [overflow-wrap:anywhere]',
                  used && 'border-dashed border-line bg-surface-2/40 text-transparent',
                  !used && bad === p.id && 'border-err bg-err-soft text-ink',
                  !used && bad !== p.id && 'border-line-strong bg-surface text-ink shadow-[0_3px_0_var(--line-strong)] active:translate-y-[3px] active:shadow-none',
                )}
              >
                {p.text}
              </motion.button>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 grid gap-3" role="group" aria-label="Bedeutung wählen">
          {cur.options.map((m, i) => (
            <AnswerButton key={m} hint={String(i + 1)} state={state(m)} disabled={!!picked} onClick={() => choose(m)}>
              {m}
            </AnswerButton>
          ))}
        </div>
      )}
      <p className="mt-3 h-6 text-center text-[15px] font-bold text-ink-2" aria-live="polite">
        {stage === 'order' && mistakes > 0 && `${mistakes} ${mistakes === 1 ? 'Fehlgriff' : 'Fehlgriffe'}`}
      </p>
    </GameFrame>
  );
}
