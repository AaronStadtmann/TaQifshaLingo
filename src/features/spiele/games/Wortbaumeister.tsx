import { useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Delete, Eye } from 'lucide-react';
import type { WordRef } from '@/content';
import { DialectTag, dialectText } from '@/components/DialectTag';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { assemble, isBuiltCorrectly, makeTiles, pickBuildWords, splitLetters, tileForKey, type Tile } from '../logic/letters';
import { BUILD_ROUNDS, buildPoints } from '../logic/scoring';
import { GameFrame, Stat } from '../ui/GameFrame';
import { useKeys, useLater } from '../ui/useGameClock';
import type { GameProps } from '../ui/types';

const MAX_MISTAKES = 3;
type Phase = 'play' | 'ok' | 'bad' | 'reveal';

export function Wortbaumeister({ dialect, words, onDone }: GameProps) {
  const later = useLater();
  const reduce = useReducedMotion();
  const list = useMemo(() => pickBuildWords(words.pool.words, words.backup, BUILD_ROUNDS, dialect), [words, dialect]);
  const rounds = list.length;

  const [round, setRound] = useState(0);
  const word: WordRef = list[round];
  const units = useMemo(() => splitLetters(word[dialect]), [word, dialect]);
  const [tiles, setTiles] = useState<Tile[]>(() => makeTiles(units));
  const [placed, setPlaced] = useState<Tile[]>([]);
  const [phase, setPhase] = useState<Phase>('play');
  const [mistakes, setMistakes] = useState(0);
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const builtRef = useRef(0);
  const missed = useRef<WordRef[]>([]);

  const free = tiles.filter((t) => !placed.some((p) => p.id === t.id));
  const total = tiles.length;

  const advance = (points: number, built: boolean, miss: boolean) => {
    scoreRef.current += points;
    setScore(scoreRef.current);
    if (built) builtRef.current += 1;
    if (miss && !missed.current.includes(word)) missed.current.push(word);
    const delay = miss ? 1700 : 750;
    later(() => {
      if (round + 1 >= rounds) {
        onDone({
          score: scoreRef.current,
          weekly: builtRef.current,
          detail: `${builtRef.current} von ${rounds} Wörtern gebaut`,
          review: missed.current.map((w) => ({ sq: w[dialect], de: w.de, dialect })),
        });
        return;
      }
      const nextUnits = splitLetters(list[round + 1][dialect]);
      setRound(round + 1);
      setTiles(makeTiles(nextUnits));
      setPlaced([]);
      setMistakes(0);
      setPhase('play');
    }, delay);
  };

  const check = (next: Tile[]) => {
    if (isBuiltCorrectly(units, next.map((t) => t.text))) {
      setPhase('ok');
      advance(buildPoints(mistakes, false), true, mistakes > 0);
    } else {
      const m = mistakes + 1;
      setMistakes(m);
      if (m >= MAX_MISTAKES) {
        reveal();
      } else {
        setPhase('bad');
        later(() => {
          setPlaced([]);
          setPhase('play');
        }, 800);
      }
    }
  };

  const reveal = () => {
    setPhase('reveal');
    advance(0, false, true);
  };

  const place = (t: Tile) => {
    if (phase !== 'play') return;
    const next = [...placed, t];
    setPlaced(next);
    if (next.length === total) check(next);
  };
  const removeLast = () => phase === 'play' && setPlaced((p) => p.slice(0, -1));
  const remove = (t: Tile) => phase === 'play' && setPlaced((p) => p.filter((x) => x.id !== t.id));

  useKeys(phase === 'play', (e) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      removeLast();
      return;
    }
    const t = tileForKey(e.key, free);
    if (t) place(t);
  });

  // Anzeige: feste Zeichen und Plätze
  const shown = phase === 'reveal' ? null : placed;
  let slot = 0;
  const solved = units.filter((u) => !u.fixed).map((u) => u.text);

  return (
    <GameFrame
      title="Wortbaumeister"
      right={
        <>
          <Stat label="Wort" value={`${Math.min(round + 1, rounds)}/${rounds}`} />
          <Stat label="Punkte" value={score} />
        </>
      }
    >
      <div className="flex h-[112px] flex-col items-center justify-center rounded-3xl border border-line bg-surface px-4 text-center shadow-[var(--shadow-card)]">
        <p className="flex items-center gap-2 text-sm font-bold text-ink-2">
          Baue auf Albanisch <DialectTag d={dialect} solid />
        </p>
        <p className="mt-1 text-[28px] font-extrabold leading-tight tracking-[-0.02em] text-ink [overflow-wrap:anywhere]">{word.de}</p>
      </div>

      <motion.div
        key={phase === 'bad' ? `bad-${mistakes}` : 'slots'}
        animate={phase === 'bad' && !reduce ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.35 }}
        className="mt-6 flex min-h-[64px] flex-wrap items-center justify-center gap-x-1.5 gap-y-2"
        role="group"
        aria-label="Dein Wort"
        aria-live="polite"
      >
        {units.map((u, i) => {
          if (u.fixed) {
            return u.text === ' ' ? <span key={i} className="w-3" aria-hidden /> : <span key={i} className="text-2xl font-extrabold text-ink-2">{u.text}</span>;
          }
          const idx = slot++;
          const tile = shown?.[idx];
          const text = phase === 'reveal' ? solved[idx] : tile?.text;
          return (
            <button
              key={i}
              disabled={!tile || phase !== 'play'}
              onClick={() => tile && remove(tile)}
              aria-label={text ? `${text}, entfernen` : 'leer'}
              lang="sq"
              className={cn(
                'grid h-[52px] min-w-[44px] place-items-center rounded-xl border-2 px-2 text-[22px] font-extrabold transition-colors duration-150',
                !text && 'border-dashed border-line-strong bg-surface-2',
                text && phase === 'play' && 'border-brand bg-brand-soft text-brand-soft-ink',
                text && phase === 'ok' && 'border-ok bg-ok-soft text-ok-ink',
                text && phase === 'bad' && 'border-err bg-err-soft text-ink',
                text && phase === 'reveal' && 'border-line-strong bg-surface-3 text-ink',
              )}
            >
              {text}
            </button>
          );
        })}
      </motion.div>

      <div className="mt-7 flex min-h-[120px] flex-wrap content-start items-center justify-center gap-2.5" role="group" aria-label="Buchstaben">
        {tiles.map((t) => {
          const used = placed.some((p) => p.id === t.id);
          return used ? (
            <span key={t.id} aria-hidden className="h-14 min-w-[48px] rounded-xl border-2 border-dashed border-line bg-surface-2/50" />
          ) : (
            <button
              key={t.id}
              onClick={() => place(t)}
              disabled={phase !== 'play'}
              lang="sq"
              className="grid h-14 min-w-[48px] place-items-center rounded-xl border-2 border-line-strong bg-surface px-2.5 text-2xl font-extrabold text-ink shadow-[0_3px_0_var(--line-strong)] transition-[transform,box-shadow] active:translate-y-[3px] active:shadow-none disabled:opacity-60"
            >
              {t.text}
            </button>
          );
        })}
      </div>

      <p className={cn('mt-3 h-6 text-center text-[15px] font-bold', phase === 'ok' ? 'text-ok-ink' : 'text-ink-2')} aria-live="polite">
        {phase === 'ok' && 'Richtig!'}
        {phase === 'bad' && 'Fast. Versuch es noch einmal.'}
        {phase === 'reveal' && (
          <>
            So heißt es: <span lang="sq" className={cn('font-extrabold', dialectText(dialect))}>{assemble(units, solved)}</span>
          </>
        )}
      </p>

      <div className="mt-auto grid grid-cols-2 gap-3 pt-4">
        <Button variant="secondary" size="lg" onClick={removeLast} disabled={phase !== 'play' || placed.length === 0}>
          <Delete size={18} aria-hidden /> Zurück
        </Button>
        <Button variant="secondary" size="lg" onClick={reveal} disabled={phase !== 'play'}>
          <Eye size={18} aria-hidden /> Lösung
        </Button>
      </div>
    </GameFrame>
  );
}
