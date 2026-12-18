import { Link, useNavigate } from 'react-router';
import { BookOpen, Check, ClipboardCheck, Landmark, Languages, Lock, Play, ScrollText } from 'lucide-react';
import type { Topic } from '@/content';
import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';
import { Sheet } from '@/components/ui/Sheet';
import { TopicIcon } from '@/components/TopicIcon';
import { useApp } from '@/state/store';
import { nextLessonIndex, type UnitStatus } from '@/state/selectors';
import { LESSON_TITLES } from '@/features/lektion/engine/build';
import { cn } from '@/lib/cn';

const linkCls =
  'flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-[15px] font-bold text-ink-2 hover:bg-surface-2 hover:text-ink';

/** Blatt zu einem Thema: Lektionen, Start-Knopf, Nebenaktionen (bzw. Einstufungstest bei gesperrten Themen) */
export function TopicSheet({ topic, status, onClose }: { topic: Topic | null; status: UnitStatus; onClose: () => void }) {
  const navigate = useNavigate();
  const units = useApp((s) => s.units);
  if (!topic) return <Sheet open={false} onClose={onClose}>{null}</Sheet>;
  const unit = units[topic.id];
  const done = unit?.lessonsDone ?? 0;
  const crowned = !!unit?.crowned;
  const next = nextLessonIndex(units, topic.id);
  const go = (path: string) => {
    onClose();
    navigate(path);
  };

  if (status === 'locked') {
    return (
      <Sheet
        open
        onClose={onClose}
        title={topic.title}
        footer={
          <div className="flex flex-col gap-3">
            <Button size="lg" block onClick={() => go(`/test/${topic.id}`)}>
              <ClipboardCheck size={20} aria-hidden /> Einstufungstest starten
            </Button>
            <Button size="lg" block variant="secondary" onClick={onClose}>
              Später
            </Button>
          </div>
        }
      >
        <p lang="sq" className="text-[15px] italic text-ink-3">
          {topic.titleSq}
        </p>
        <div className="mt-3 flex items-start gap-3 rounded-2xl bg-surface-2 p-4">
          <Lock size={20} className="mt-0.5 shrink-0 text-ink-3" aria-hidden />
          <p className="text-[15px] leading-snug text-ink-2">
            Dieses Thema öffnet sich, sobald du das Thema davor mit einer Krone abgeschlossen hast.
          </p>
        </div>
        <p className="mt-4 text-[15px] leading-snug text-ink-2">
          <strong className="font-bold text-ink">Kennst du das schon?</strong> Im Einstufungstest bekommst du 14 gemischte Aufgaben. Ab 80 % richtig schaltest du
          alle Themen bis hier frei.
        </p>
      </Sheet>
    );
  }

  const mainLabel = crowned ? 'Abschlusstest wiederholen' : done > 0 ? `Weiter mit Lektion ${next + 1}` : 'Lektion 1 starten';
  return (
    <Sheet
      open
      onClose={onClose}
      title={topic.title}
      footer={
        <Button size="lg" block onClick={() => go(`/lektion/${topic.id}/${crowned ? 4 : next}`)}>
          <Play size={18} fill="currentColor" aria-hidden /> {mainLabel}
        </Button>
      }
    >
      <div className="flex items-start gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand-soft-ink">
          <TopicIcon name={topic.icon} size={24} />
        </span>
        <div>
          <p lang="sq" className="text-[15px] font-semibold italic text-ink-3">
            {topic.titleSq}
          </p>
          <p className="mt-0.5 text-[15px] leading-snug text-ink-2">{topic.description}</p>
        </div>
      </div>

      <ol className="mt-5 flex flex-col gap-2" aria-label="Lektionen">
        {LESSON_TITLES.map((title, i) => {
          const isDone = i < done;
          const isCurrent = !crowned && i === done;
          const reachable = isDone || isCurrent || crowned;
          return (
            <li key={title}>
              <button
                type="button"
                disabled={!reachable}
                onClick={() => go(`/lektion/${topic.id}/${i}`)}
                className={cn(
                  'flex min-h-12 w-full items-center gap-3 rounded-2xl border px-3 py-2 text-left transition-colors',
                  isCurrent ? 'border-brand bg-brand-soft' : 'border-line bg-surface hover:bg-surface-2',
                  !reachable && 'opacity-55 hover:bg-surface',
                )}
              >
                <span
                  className={cn(
                    'grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-extrabold tabular',
                    isDone || crowned ? 'bg-gold-soft text-gold-ink' : isCurrent ? 'bg-brand text-white' : 'bg-surface-3 text-ink-3',
                  )}
                >
                  {isDone || crowned ? <Check size={16} strokeWidth={3} aria-label="geschafft" /> : i + 1}
                </span>
                <span className={cn('flex-1 text-[15px] font-bold', isCurrent ? 'text-brand-soft-ink' : 'text-ink')}>{title}</span>
                {isCurrent && <Pill tone="brand">Als Nächstes</Pill>}
                {(isDone || crowned) && !isCurrent && <span className="text-xs font-bold text-ink-3">Wiederholen</span>}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-5 flex flex-col">
        <Link to={`/lesen/${topic.id}/grammatik`} className={linkCls} onClick={onClose}>
          <Languages size={19} aria-hidden /> Grammatik lesen
        </Link>
        <Link to={`/lesen/${topic.id}/kultur`} className={linkCls} onClick={onClose}>
          <Landmark size={19} aria-hidden /> Kultur lesen
        </Link>
        {topic.level === 2 && topic.reading && (
          <Link to={`/lesen/${topic.id}/lesetext`} className={linkCls} onClick={onClose}>
            <ScrollText size={19} aria-hidden /> Lesetext
          </Link>
        )}
        <Link to={`/vocis/${topic.id}`} className={linkCls} onClick={onClose}>
          <BookOpen size={19} aria-hidden /> Vokabeln ansehen
        </Link>
      </div>
    </Sheet>
  );
}
