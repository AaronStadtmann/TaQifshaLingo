import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/cn';
import { shuffle } from '@/lib/random';
import { BACA_HAPPY, BACA_OOPS, BACA_WELCOME, cafeItems, dailyMenu, menuLabel, nextLine, orderText, type BacaLine, type MenuItem } from '../logic/cafe';
import { CAFE_SECONDS, formatClock } from '../logic/scoring';
import { AnswerButton, type AnswerState } from '../ui/AnswerButton';
import { GameFrame, Stat } from '../ui/GameFrame';
import { useCountdown, useKeys, useLater } from '../ui/useGameClock';
import type { GameProps } from '../ui/types';
import { CafeScene, MENU_ICONS } from './cafeScene';

interface Order {
  item: MenuItem;
  text: string;
  guest: number;
}

export function KafjaEBaces({ dialect, words, onDone }: GameProps) {
  const later = useLater();
  const reduce = useReducedMotion();
  const menu = useMemo(() => {
    const items = cafeItems(words.all, dialect);
    return dailyMenu(items, 6);
  }, [words.all, dialect]);
  const tiles = useMemo(() => shuffle(menu), [menu]);

  const counter = useRef(0);
  const make = (prev?: Order): Order => {
    const options = menu.length > 1 ? menu.filter((m) => m.word.id !== prev?.item.word.id) : menu;
    const item = options[Math.floor(Math.random() * options.length)];
    const n = counter.current++;
    return { item, text: orderText(item, dialect, Math.floor(Math.random() * 4)), guest: n };
  };

  const [order, setOrder] = useState<Order>(() => make());
  const [picked, setPicked] = useState<string | null>(null);
  const [line, setLine] = useState<BacaLine>(BACA_WELCOME);
  const [served, setServed] = useState(0);
  const servedRef = useRef(0);
  const missed = useRef<MenuItem[]>([]);

  const clock = useCountdown(CAFE_SECONDS * 1000, true, () => {
    const s = servedRef.current;
    onDone({
      score: s,
      weekly: s,
      detail: s === 1 ? 'Ein Gast in anderthalb Minuten bedient.' : `${s} Gäste in anderthalb Minuten bedient.`,
      review: missed.current.slice(0, 6).map((m) => ({ sq: m.word[dialect], de: m.word.de, dialect })),
    });
  });

  const answer = (m: MenuItem) => {
    if (picked || clock.ended) return;
    const right = m.word.id === order.item.word.id;
    setPicked(m.word.id);
    setLine((l) => nextLine(right ? BACA_HAPPY : BACA_OOPS, l));
    if (right) {
      servedRef.current += 1;
      setServed(servedRef.current);
    } else if (!missed.current.some((x) => x.word.id === order.item.word.id)) missed.current.push(order.item);
    later(() => {
      setPicked(null);
      setOrder((o) => make(o));
    }, right ? 650 : 1200);
  };

  useKeys(!clock.ended, (e) => {
    const n = Number(e.key);
    if (n >= 1 && n <= tiles.length) answer(tiles[n - 1]);
  });

  const state = (m: MenuItem): AnswerState => {
    if (!picked) return 'idle';
    if (m.word.id === order.item.word.id) return 'right';
    return m.word.id === picked ? 'wrong' : 'dim';
  };
  const mood = !picked ? 'idle' : picked === order.item.word.id ? 'happy' : 'oops';

  return (
    <GameFrame
      title="Kafja e Bacës"
      fraction={clock.fraction}
      urgent={clock.remaining < 12000}
      right={
        <>
          <Stat label="Gäste" value={served} />
          <Stat label="Zeit" value={formatClock(clock.remaining)} />
        </>
      }
    >
      <div className="relative h-[170px] overflow-hidden rounded-3xl border border-line shadow-[var(--shadow-card)] dark:brightness-[0.8]">
        <CafeScene guest={order.guest} mood={mood} />
      </div>
      <div className="relative mb-1 mt-3 flex min-h-[64px] items-start pl-14">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={order.guest}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 max-w-[92%] rounded-2xl border border-line-strong bg-surface px-4 py-2.5 shadow-[var(--shadow-card)]"
          >
            <span aria-hidden className="absolute -top-[7px] left-6 h-3 w-3 rotate-45 border-l border-t border-line-strong bg-surface" />
            <p lang="sq" className="text-[19px] font-extrabold leading-snug text-ink">
              {order.text}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <p className="mb-3 flex min-h-[44px] items-center gap-2 text-[14px] text-ink-2" aria-live="polite">
        <span className="shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-extrabold text-brand-soft-ink">Baca</span>
        <span>
          <span lang="sq" className="font-bold text-ink">
            {line.sq}
          </span>{' '}
          {line.de}
        </span>
      </p>

      <div className={cn('grid gap-2.5', tiles.length <= 4 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3')} role="group" aria-label="Was bestellt der Gast?">
        {tiles.map((m, i) => {
          const Icon = MENU_ICONS[m.icon];
          return (
            <AnswerButton key={m.word.id} hint={String(i + 1)} state={state(m)} disabled={!!picked} onClick={() => answer(m)} className="min-h-16">
              <span className="flex items-center gap-2.5">
                <Icon size={24} className="shrink-0 text-brand-ink" aria-hidden />
                <span className="[overflow-wrap:anywhere]">{menuLabel(m.word.de)}</span>
              </span>
            </AnswerButton>
          );
        })}
      </div>
    </GameFrame>
  );
}
