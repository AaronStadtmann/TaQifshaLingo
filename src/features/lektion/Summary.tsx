import { motion, useReducedMotion } from 'motion/react';
import { Flame, Target, Zap } from 'lucide-react';
import type { Topic } from '@/content/schema';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Pill } from '@/components/ui/Pill';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { Foffelli } from '@/components/coach/Foffelli';
import { useCoach } from '@/components/coach/useCoach';
import { FormsInline } from '@/components/WordForms';
import { useApp } from '@/state/store';
import { useToday } from '@/state/selectors';
import { cn } from '@/lib/cn';
import { TaskTitle } from './ui';

export interface Outcome {
  xp: number;
  passed: boolean;
  placement: boolean;
  total: number;
  mistakes: number;
  accuracy: number;
  /** Titel der Lektion bzw. „Einstufungstest“ */
  label: string;
  /** Hinweis, wie viel zum Bestehen nötig war (nur Tests) */
  need?: number;
}

function coachLine(o: Outcome): string {
  if (!o.passed) return 'Das war noch nicht ganz es. Schau dir die Wörter unten an und versuch es gleich noch einmal, du schaffst das.';
  if (o.placement) return 'Stark! Dieses Thema kannst du schon. Ich habe den Lernpfad für dich freigeschaltet.';
  if (o.mistakes === 0) return 'Ohne einen einzigen Fehler. Das wäre in Gjakova ein Kaffee wert!';
  if (o.accuracy >= 0.8) return 'Sehr gut. Die Fehler von eben sitzen morgen schon besser.';
  return 'Fehler gehören dazu. Jedes Mal, wenn du eins korrigierst, merkst du es dir besser.';
}

export function Summary({
  outcome,
  topic,
  wrongWords,
  actions,
}: {
  outcome: Outcome;
  topic: Topic;
  wrongWords: string[];
  actions: { label: string; onClick: () => void; variant?: 'primary' | 'secondary' }[];
}) {
  const reduce = useReducedMotion();
  const coach = useCoach();
  const today = useToday();
  const streak = useApp((s) => s.streak.current);
  const pct = Math.round(outcome.accuracy * 100);
  const words = wrongWords.map((id) => topic.words.find((w) => w.id === id)).filter((w): w is NonNullable<typeof w> => !!w);
  const title = outcome.placement
    ? outcome.passed
      ? 'Einstufungstest bestanden'
      : 'Einstufungstest noch nicht bestanden'
    : !outcome.passed
      ? 'Abschlusstest noch nicht bestanden'
      : outcome.label === 'Abschlusstest'
        ? 'Krone gewonnen!'
        : 'Lektion geschafft!';
  const stat = (icon: React.ReactNode, value: string, label: string, tone: string) => (
    <Card className="flex flex-col items-center gap-1 px-2 py-4 text-center">
      <span className={cn('mb-1', tone)} aria-hidden>
        {icon}
      </span>
      <span className="text-[26px] font-extrabold leading-none tabular text-ink">{value}</span>
      <span className="text-xs font-bold text-ink-3">{label}</span>
    </Card>
  );
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-8 sm:px-6 sm:pt-14">
      <motion.div
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="flex flex-1 flex-col gap-6"
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <Foffelli size={96} mood={outcome.passed ? 'cheer' : 'thinking'} />
          <h1 className="text-[32px] font-extrabold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[40px]">{title}</h1>
          <p className="text-[15px] text-ink-2">
            {topic.title} · {outcome.label}
          </p>
        </div>

        {!outcome.placement || outcome.passed ? null : (
          <p className="text-center text-[15px] text-ink-2">Ab {Math.round((outcome.need ?? 0.8) * 100)} % wird der Lernpfad freigeschaltet.</p>
        )}

        <div className="grid grid-cols-3 gap-3">
          {stat(<Zap size={22} fill="currentColor" strokeWidth={0} />, `+${outcome.xp}`, outcome.xp > 10 ? 'XP, ohne Fehler' : 'XP', 'text-gold-ink')}
          {stat(<Target size={22} strokeWidth={2} />, `${pct} %`, 'Genauigkeit', 'text-brand-ink')}
          {stat(<Flame size={22} fill={today.reached ? 'currentColor' : 'none'} strokeWidth={2.2} />, String(streak), streak === 1 ? 'Tag Serie' : 'Tage Serie', 'text-flame')}
        </div>

        <Card className="flex items-center gap-4 p-4">
          <ProgressRing value={today.goal ? today.xp / today.goal : 0} size={64}>
            <Zap size={20} className="text-gold-ink" fill="currentColor" strokeWidth={0} aria-hidden />
          </ProgressRing>
          <div>
            <p className="text-[17px] font-extrabold text-ink">Tagesziel</p>
            <p className="text-[15px] text-ink-2">
              {today.reached ? 'Geschafft! Dein Ziel für heute ist erreicht.' : `Noch ${today.goal - today.xp} XP bis zum Tagesziel.`}
            </p>
            <p className="text-xs font-bold text-ink-3 tabular">
              {Math.min(today.xp, today.goal)} / {today.goal} XP
            </p>
          </div>
        </Card>

        {words.length > 0 && (
          <section aria-labelledby="wrong-words" className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <TaskTitle className="!text-[19px]">
                <span id="wrong-words">Das üben wir noch</span>
              </TaskTitle>
              <Pill tone="brand">{words.length}</Pill>
            </div>
            <ul className="flex flex-col gap-2">
              {words.map((w) => (
                <li key={w.id} className="rounded-2xl border border-line bg-surface p-3">
                  <p className="text-[14px] font-bold text-ink-2">{w.de}</p>
                  <FormsInline forms={w} className="text-[16px]" />
                </li>
              ))}
            </ul>
          </section>
        )}

        {coach.shouldSpeak('end') && (
          <div className="flex items-end gap-2.5">
            <Foffelli size={44} mood={outcome.passed ? 'happy' : 'thinking'} className="shrink-0" />
            <p className="rounded-2xl rounded-bl-md border border-line bg-surface px-3.5 py-2.5 text-[14.5px] leading-snug text-ink-2 shadow-[var(--shadow-card)]">
              {coachLine(outcome)}
            </p>
          </div>
        )}
      </motion.div>

      <div className="sticky bottom-0 mt-6 flex flex-col gap-3 bg-bg/90 py-3 backdrop-blur-sm">
        {actions.map((a, i) => (
          <Button key={a.label} size="lg" block variant={a.variant ?? (i === 0 ? 'primary' : 'secondary')} onClick={a.onClick} autoFocus={i === 0}>
            {a.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
