import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Check, Crown, Landmark, Languages, Lock } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { Topic } from '@/content';
import { TopicIcon } from '@/components/TopicIcon';
import { Foffelli } from '@/components/coach/Foffelli';
import { useCoach } from '@/components/coach/useCoach';

import { useApp } from '@/state/store';
import type { UnitStatus } from '@/state/selectors';
import { cn } from '@/lib/cn';
import { midPoint, NODE, nodePoint, PATH_W, pathD, pathHeight, tailPoint } from './geometry';

const nodeCls: Record<UnitStatus, string> = {
  done: 'bg-gold-soft text-gold-ink shadow-[0_6px_0_var(--gold)]',
  current: 'bg-brand-soft text-brand-soft-ink shadow-[0_6px_0_var(--brand)]',
  open: 'bg-surface text-ink border-2 border-line-strong shadow-[0_6px_0_var(--line-strong)]',
  locked: 'bg-surface-3 text-ink-3 shadow-[0_6px_0_var(--line-strong)]',
};

const STATUS_LABEL: Record<UnitStatus, string> = { done: 'Abgeschlossen', current: '', open: 'Offen', locked: 'Gesperrt' };

/** Kleiner Knoten (44px) für Grammatik- und Kulturkarte */
function MiniNode({
  at,
  icon: Icon,
  label,
  read,
  locked,
  onOpen,
}: {
  at: { x: number; y: number };
  icon: typeof Languages;
  label: string;
  read: boolean;
  locked: boolean;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      disabled={locked}
      onClick={onOpen}
      aria-label={`${label}${read ? ', gelesen' : ''}`}
      className="group absolute flex w-16 -translate-x-1/2 flex-col items-center gap-0.5 disabled:cursor-default"
      style={{ left: at.x, top: at.y - 22 }}
    >
      <span
        className={cn(
          'relative grid h-11 w-11 place-items-center rounded-full border-2 border-bg transition-transform',
          read ? 'bg-ok-soft text-ok-ink' : locked ? 'bg-surface-3 text-ink-3' : 'bg-surface-2 text-ink-2 group-hover:bg-surface-3',
          !locked && 'group-active:scale-95',
        )}
      >
        <Icon size={19} strokeWidth={1.9} aria-hidden />
        {read && (
          <span className="absolute -right-1 -top-1 grid h-[18px] w-[18px] place-items-center rounded-full bg-ok text-white ring-2 ring-bg">
            <Check size={11} strokeWidth={3.5} aria-hidden />
          </span>
        )}
      </span>
      <span className={cn('rounded bg-bg px-1 text-[11px] font-bold leading-tight', locked ? 'text-ink-3' : 'text-ink-2')}>{label}</span>
    </button>
  );
}

/** Pfad einer Etappe: Zickzack aus runden Themen-Knoten mit gestrichelter Linie */
export function StagePath({
  topics,
  statuses,
  onOpen,
  currentRef,
}: {
  topics: Topic[];
  statuses: Record<string, UnitStatus>;
  onOpen: (t: Topic) => void;
  currentRef: (el: HTMLElement | null) => void;
}) {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const coach = useCoach();
  const units = useApp((s) => s.units);
  const readCards = useApp((s) => s.readCards);
  const [hint, setHint] = useState('');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const muteCoach = () => {
    coach.toggle();
    setHint(coach.enabled ? 'Okay, ich bin still. Im Profil holst du mich zurück.' : '');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setHint(''), 4500);
  };

  return (
    <div className="relative mx-auto" style={{ width: PATH_W, height: pathHeight(topics.length) }}>
      <svg className="absolute inset-0" width={PATH_W} height={pathHeight(topics.length)} aria-hidden>
        <path d={pathD(topics.length)} fill="none" stroke="var(--line-strong)" strokeWidth={3} strokeDasharray="2 9" strokeLinecap="round" />
      </svg>

      {topics.map((t, i) => {
        const st = statuses[t.id] ?? 'locked';
        const p = nodePoint(i);
        const u = units[t.id];
        const mid = i < topics.length - 1 ? midPoint(i) : tailPoint(i);
        const locked = st === 'locked';
        const word = t.words[0];
        const showCoach = st === 'current' && (coach.shouldSpeak('tip') || !!hint) && !!word;
        const lessonText = st === 'current' ? ((u?.lessonsDone ?? 0) > 0 ? `Lektion ${Math.min(u!.lessonsDone + 1, 5)} von 5` : 'Lektion 1 von 5') : STATUS_LABEL[st];
        return (
          <div key={t.id}>
            <button
              type="button"
              ref={st === 'current' ? currentRef : undefined}
              onClick={() => onOpen(t)}
              aria-label={`${t.title}, ${st === 'current' ? lessonText : STATUS_LABEL[st]}`}
              className="group absolute flex items-center gap-4 text-left"
              style={{ left: p.x - NODE / 2 - 6, top: p.y - NODE / 2 - 6 }}
            >
              <span className="relative shrink-0 p-[6px]">
                <span
                  className={cn(
                    'relative grid place-items-center rounded-full transition-transform duration-150 group-active:translate-y-[3px]',
                    st === 'current' && 'animate-pulse-ring',
                    nodeCls[st],
                  )}
                  style={{ width: NODE, height: NODE }}
                >
                  {locked ? <Lock size={28} strokeWidth={1.9} aria-hidden /> : <TopicIcon name={t.icon} size={32} />}
                  {st === 'done' && (
                    <span className="absolute -right-0.5 -top-0.5 grid h-8 w-8 place-items-center rounded-full bg-gold text-[#3d2800] ring-4 ring-bg">
                      <Crown size={16} fill="currentColor" strokeWidth={1.5} aria-hidden />
                    </span>
                  )}
                </span>
                {st === 'current' && <span aria-hidden className="pointer-events-none absolute inset-0 rounded-full border-[3px] border-brand" />}
              </span>
              <span className="flex min-w-0 max-w-[168px] flex-col items-start gap-0.5">
                {st === 'current' && <span className="mb-0.5 rounded-full bg-brand px-2.5 py-0.5 text-xs font-extrabold tracking-wider text-white">{(u?.lessonsDone ?? 0) > 0 ? 'WEITER' : 'START'}</span>}
                <span className={cn('text-[16px] font-extrabold leading-tight', locked ? 'text-ink-3' : 'text-ink')}>{t.title}</span>
                <span className="inline-flex items-center gap-1 text-[13px] text-ink-2">
                  {locked && <Lock size={12} aria-hidden />}
                  {lessonText}
                </span>
              </span>
            </button>

            {showCoach && word && (
              <motion.div
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.25 }}
                className="absolute flex items-end gap-1.5"
                style={{ left: p.x + NODE / 2 + 16, top: p.y + 30, width: PATH_W - (p.x + NODE / 2 + 16) }}
              >
                {coach.enabled && (
                  <button
                    type="button"
                    onClick={muteCoach}
                    aria-label="Coach Foffelli ausschalten"
                    title="Antippen: Coach ausschalten"
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-surface-2"
                  >
                    <Foffelli size={34} mood="wave" />
                  </button>
                )}
                <p className="rounded-2xl rounded-bl-md border border-line bg-surface px-2.5 py-1.5 text-[12.5px] leading-snug text-ink-2 shadow-[var(--shadow-card)]">
                  {hint || <span className="line-clamp-3">{word.coach}</span>}
                </p>
              </motion.div>
            )}

            {/* Grammatik- und Kulturkarte nach dem Thema */}
            <MiniNode
              at={{ x: mid.x - 34, y: mid.y }}
              icon={Languages}
              label="Grammatik"
              read={readCards.includes(`${t.id}:grammatik`)}
              locked={locked}
              onOpen={() => navigate(`/lesen/${t.id}/grammatik`)}
            />
            <MiniNode
              at={{ x: mid.x + 34, y: mid.y }}
              icon={Landmark}
              label="Kultur"
              read={readCards.includes(`${t.id}:kultur`)}
              locked={locked}
              onOpen={() => navigate(`/lesen/${t.id}/kultur`)}
            />
          </div>
        );
      })}
    </div>
  );
}
