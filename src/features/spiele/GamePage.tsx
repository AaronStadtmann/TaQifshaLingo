import { useCallback, useMemo, useRef, useState, type ComponentType } from 'react';
import { Link, useParams } from 'react-router';
import { motion, useReducedMotion } from 'motion/react';
import { Sparkles, Target } from 'lucide-react';
import { allProverbs } from '@/content';
import { DialectSwitch } from '@/components/DialectSwitch';
import { DialectTag, dialectText } from '@/components/DialectTag';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pill } from '@/components/ui/Pill';
import { cn } from '@/lib/cn';
import { useApp } from '@/state/store';
import { GAMES } from './meta';
import { unavailableReason } from './logic/availability';
import { isGameId, xpForGame, type GameId } from './logic/scoring';
import { Blitzrunde } from './games/Blitzrunde';
import { Memory } from './games/Memory';
import { BlauOderRot } from './games/BlauOderRot';
import { Wortbaumeister } from './games/Wortbaumeister';
import { KafjaEBaces } from './games/KafjaEBaces';
import { SprichwortPuzzle } from './games/SprichwortPuzzle';
import { GameFrame } from './ui/GameFrame';
import { useGameWords } from './ui/useGameWords';
import { useWeekly } from './ui/useWeekly';
import type { GameProps, GameResult } from './ui/types';

const GAME_COMPONENTS: Partial<Record<GameId, ComponentType<GameProps>>> = {
  blitzrunde: Blitzrunde,
  memory: Memory,
  'blau-oder-rot': BlauOderRot,
  wortbaumeister: Wortbaumeister,
  'kafja-e-baces': KafjaEBaces,
  'sprichwort-puzzle': SprichwortPuzzle,
};

type Phase = 'start' | 'play' | 'result';

/** Ein Spiel im Vollbild: Startkarte, Spiel, Ergebnis. Route: /spiel/:gameId */
export function GamePage() {
  const { gameId } = useParams();
  if (!isGameId(gameId)) {
    return (
      <GameFrame title="Spiel">
        <EmptyState
          title="Dieses Spiel gibt es nicht"
          text="Such dir in der Übersicht eines der sechs Spiele aus."
          action={
            <Link to="/spiele" className="inline-flex h-11 items-center rounded-2xl bg-brand px-5 font-bold text-white">
              Zu den Spielen
            </Link>
          }
        />
      </GameFrame>
    );
  }
  return <Game gameId={gameId} />;
}

function Game({ gameId }: { gameId: GameId }) {
  const meta = GAMES[gameId];
  const dialect = useApp((s) => s.settings.dialect);
  const best = useApp((s) => s.gameBests[gameId] ?? 0);
  const finishGame = useApp((s) => s.finishGame);
  const addWeeklyProgress = useApp((s) => s.addWeeklyProgress);
  const words = useGameWords(dialect);
  const { challenge, status } = useWeekly();

  const [phase, setPhase] = useState<Phase>('start');
  const [run, setRun] = useState(0);
  const [result, setResult] = useState<(GameResult & { xp: number; newBest: boolean; weeklyDone: boolean }) | null>(null);
  const finished = useRef(false);

  const blocked = useMemo(
    () =>
      unavailableReason(gameId, {
        pool: words.pool.words,
        backup: words.backup,
        all: words.all,
        proverbs: allProverbs,
        dialect,
      }),
    [gameId, words, dialect],
  );

  const onDone = useCallback(
    (r: GameResult) => {
      if (finished.current) return;
      finished.current = true;
      const xp = xpForGame(gameId, r.score);
      const { newBest } = finishGame(gameId, r.score, xp);
      let weeklyDone = false;
      if (challenge.gameId === gameId && r.weekly > 0 && !status.done) {
        addWeeklyProgress(challenge.id, r.weekly, challenge.target);
        weeklyDone = status.progress + r.weekly >= challenge.target;
      }
      setResult({ ...r, xp, newBest, weeklyDone });
      setPhase('result');
    },
    [gameId, finishGame, addWeeklyProgress, challenge, status.done, status.progress],
  );

  const start = () => {
    finished.current = false;
    setRun((n) => n + 1);
    setPhase('play');
  };

  const Comp = GAME_COMPONENTS[gameId];

  if (phase === 'play' && Comp) {
    return <Comp key={run} dialect={dialect} words={words} proverbs={allProverbs} onDone={onDone} />;
  }

  if (phase === 'result' && result) {
    return (
      <GameFrame title={meta.name}>
        <ResultCard gameId={gameId} result={result} best={best} onAgain={start} />
      </GameFrame>
    );
  }

  const Icon = meta.icon;
  return (
    <GameFrame title={meta.name}>
      <div className="flex flex-1 flex-col">
        <div className="my-auto flex flex-col items-center py-6 text-center">
          <span className="grid h-20 w-20 place-items-center rounded-3xl bg-brand-soft text-brand-soft-ink">
            <Icon size={38} strokeWidth={2} aria-hidden />
          </span>
          <h2 className="mt-5 text-[28px] font-extrabold leading-tight tracking-[-0.02em] text-ink">{meta.name}</h2>
          <p className="mt-3 max-w-md text-[17px] leading-relaxed text-ink-2">{meta.rule}</p>
          {meta.keys && <p className="mt-2 hidden text-sm text-ink-3 [@media(hover:hover)]:block">{meta.keys}</p>}

          {blocked ? (
            <p className="mt-6 max-w-md rounded-2xl bg-hint-soft px-4 py-3 text-[15px] text-hint-ink" role="status">
              {blocked}
            </p>
          ) : (
            <>
              {meta.usesDialect && (
                <div className="mt-6 flex flex-col items-center gap-2">
                  <span className="text-sm font-bold text-ink-2">Abgefragte Form</span>
                  <DialectSwitch />
                </div>
              )}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                <Pill>{meta.duration}</Pill>
                {best > 0 && <Pill tone="gold">Bestwert {best}</Pill>}
                {challenge.gameId === gameId && !status.done && (
                  <Pill tone="brand">
                    <Target size={12} aria-hidden /> Wochenziel {status.progress} / {challenge.target}
                  </Pill>
                )}
              </div>
              {words.pool.fallbackTopicIds.length > 0 && words.pool.knownCount < 16 && (
                <p className="mt-4 max-w-sm text-sm text-ink-3">
                  Du kennst noch wenige Wörter, deshalb mischen wir ein paar aus den ersten Themen dazu.
                </p>
              )}
            </>
          )}
        </div>
        <div className="flex flex-col gap-3">
          <Button size="lg" block disabled={!!blocked || !Comp} onClick={start} autoFocus>
            Los
          </Button>
          <Link to="/spiele" className="grid h-11 place-items-center text-[15px] font-bold text-ink-2 hover:text-ink">
            Zu den Spielen
          </Link>
        </div>
      </div>
    </GameFrame>
  );
}

function ResultCard({
  gameId,
  result,
  best,
  onAgain,
}: {
  gameId: GameId;
  result: GameResult & { xp: number; newBest: boolean; weeklyDone: boolean };
  best: number;
  onAgain: () => void;
}) {
  const meta = GAMES[gameId];
  const reduce = useReducedMotion();
  return (
    <div className="flex flex-1 flex-col">
      <div className="my-auto flex flex-col items-center py-4 text-center">
        <div className="flex h-8 items-center">
          {result.newBest && result.score > 0 && (
            <motion.span
              initial={reduce ? { opacity: 0 } : { scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 18 }}
            >
              <Pill tone="gold" className="px-3 py-1 text-sm">
                <Sparkles size={14} aria-hidden /> Neuer Bestwert!
              </Pill>
            </motion.span>
          )}
        </div>
        <motion.p
          initial={reduce ? { opacity: 0 } : { y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mt-2 text-[72px] font-extrabold leading-none tracking-[-0.04em] text-ink tabular"
          aria-label={`${result.score} ${meta.unit(result.score)}`}
        >
          {result.score}
        </motion.p>
        <p className="mt-1 text-lg font-bold text-ink-2">{meta.unit(result.score)}</p>
        {result.detail && <p className="mt-2 text-[15px] text-ink-2">{result.detail}</p>}
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Pill tone="gold">+{result.xp} XP</Pill>
          {!result.newBest && best > 0 && <Pill>Bestwert {best}</Pill>}
          {result.weeklyDone && <Pill tone="ok">Wochen-Herausforderung geschafft</Pill>}
        </div>
        {result.review && result.review.length > 0 && (
          <div className="mt-6 w-full max-w-md rounded-2xl border border-line bg-surface p-4 text-left">
            <h3 className="text-sm font-extrabold text-ink">Zum Nachschauen</h3>
            <ul className="mt-2 divide-y divide-line">
              {result.review.map((r, i) => (
                <li key={i} className="flex items-center justify-between gap-3 py-2 text-[15px]">
                  <span className="flex min-w-0 items-center gap-2">
                    {r.dialect && <DialectTag d={r.dialect} />}
                    <span lang="sq" className={cn('font-bold', r.dialect ? dialectText(r.dialect) : 'text-ink')}>
                      {r.sq}
                    </span>
                  </span>
                  <span className="text-right text-ink-2">{r.de}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-3">
        <Button size="lg" block onClick={onAgain} autoFocus>
          Nochmal
        </Button>
        <Link
          to="/spiele"
          className="grid h-12 place-items-center rounded-2xl border border-line-strong bg-surface text-[15px] font-bold text-ink hover:bg-surface-2"
        >
          Zu den Spielen
        </Link>
      </div>
    </div>
  );
}
