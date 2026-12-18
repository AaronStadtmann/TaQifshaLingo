import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ChevronRight, Layers, MessageSquareWarning, Pencil, Trash2 } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';
import { WordForms } from '@/components/WordForms';
import { DialectTag, dialectText } from '@/components/DialectTag';
import { CoachBubble } from '@/components/coach/CoachBubble';
import { useCoach } from '@/components/coach/useCoach';
import { Rich } from '@/components/ui/Rich';
import { useApp } from '@/state/store';
import { formatInterval, isDue, isLearned } from '@/state/srs';
import type { DialectKey } from '@/content/schema';
import { GENDER_LABEL, POS_LABEL, REGISTER_LABEL } from '../lib/labels';
import type { TableWord } from '../lib/search';
import { LEARN_LABEL } from './LearnMark';

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-[13px] font-extrabold text-ink-2">{title}</h3>
      {children}
    </section>
  );
}

const DIALECTS: DialectKey[] = ['gj', 'st', 'to'];

/** Wortkarte: alles zu einem Wort auf einen Blick */
export function WordSheet({
  word,
  topicTitle,
  onClose,
  onCorrect,
  onEdit,
  onDelete,
}: {
  word: TableWord | undefined;
  topicTitle: string;
  onClose: () => void;
  onCorrect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  // beim Schließen den Inhalt behalten, bis das Blatt weggeglitten ist
  const [last, setLast] = useState(word);
  if (word && word !== last) setLast(word);
  const w = word ?? last;
  const coach = useCoach();
  const stat = useApp((s) => (w ? s.wordStats[w.id] : undefined));
  const card = useApp((s) => (w ? s.srs[w.id] : undefined));
  const introduce = useApp((s) => s.introduceWords);
  const pushToast = useApp((s) => s.pushToast);

  const meta = w
    ? [POS_LABEL[w.pos], w.gender ? GENDER_LABEL[w.gender] : null, w.register && w.register !== 'neutral' ? REGISTER_LABEL[w.register] : null].filter(
        Boolean,
      )
    : [];
  const exampleIsWord =
    w && w.example.de === w.de && w.example.gj === w.gj && w.example.st === w.st && w.example.to === w.to;

  let next: string;
  if (!card) next = 'Noch nicht in deinen Karteikarten.';
  else if (isDue(card)) next = 'Jetzt fällig.';
  else {
    const due = new Date(card.due);
    next = `In ${formatInterval(due)} (${due.toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric' })}).`;
  }
  const state = isLearned(card) ? 'learned' : card ? 'started' : 'new';

  return (
    <Sheet
      open={!!word}
      onClose={onClose}
      title="Wortkarte"
      wide
      footer={
        w && (
          <div className="flex flex-wrap items-center gap-2">
            {!card && (
              <Button
                variant="secondary"
                onClick={() => {
                  introduce([w.id]);
                  pushToast({ kind: 'info', title: 'In deinen Karteikarten', text: `„${w.de}“ kommt in die nächste Wiederholung.` });
                }}
              >
                <Layers size={18} aria-hidden />
                Zu Karteikarten
              </Button>
            )}
            {w.custom ? (
              <>
                <Button variant="secondary" onClick={onEdit}>
                  <Pencil size={18} aria-hidden />
                  Bearbeiten
                </Button>
                <Button variant="ghost" onClick={onDelete} className="text-err hover:text-err">
                  <Trash2 size={18} aria-hidden />
                  Löschen
                </Button>
              </>
            ) : (
              <Button variant="ghost" onClick={onCorrect}>
                <MessageSquareWarning size={18} aria-hidden />
                Korrektur vorschlagen
              </Button>
            )}
          </div>
        )
      }
    >
      {w && (
        <div className="flex flex-col gap-6 pt-1">
          <div className="flex flex-col gap-4">
            <div>
              <p className="text-[22px] font-extrabold leading-tight tracking-[-0.01em] text-ink">{w.de}</p>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-2">
                <span>{meta.join(' · ')}</span>
                <span aria-hidden className="text-ink-3">
                  ·
                </span>
                <Link
                  to={`/vocis/${w.topicId}`}
                  onClick={onClose}
                  className="inline-flex min-h-8 items-center gap-0.5 font-bold text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
                >
                  {topicTitle}
                  <ChevronRight size={15} aria-hidden />
                </Link>
                {w.custom && <span className="rounded-full bg-surface-3 px-2 py-0.5 text-xs font-bold text-ink-2">eigenes Wort</span>}
              </p>
            </div>
            <WordForms forms={w} size="lg" />
          </div>

          {!exampleIsWord && (
            <Block title="Beispiel">
              <p className="text-[15px] text-ink">{w.example.de}</p>
              <ul className="flex flex-col gap-1.5">
                {DIALECTS.map((d) => (
                  <li key={d} className="flex items-start gap-2">
                    <DialectTag d={d} className="mt-[3px] shrink-0" />
                    <span className={`text-[15px] font-semibold leading-snug ${dialectText(d)}`} lang="sq">
                      {w.example[d]}
                    </span>
                  </li>
                ))}
              </ul>
            </Block>
          )}

          {w.pron && (
            <Block title="Aussprache">
              <p className="text-[15px] leading-relaxed text-ink-2">
                <Rich text={w.pron} />
              </p>
            </Block>
          )}

          {coach.enabled ? (
            <CoachBubble text={w.coach} compact={false} />
          ) : (
            <Block title="Coach-Notiz">
              <p className="text-[15px] leading-relaxed text-ink-2">
                <Rich text={w.coach} />
              </p>
            </Block>
          )}

          {w.culture && (
            <Block title="Kultur">
              <p className="text-[15px] leading-relaxed text-ink-2">
                <Rich text={w.culture} />
              </p>
            </Block>
          )}

          <Block title="Dein Lernstand">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[15px]">
              <dt className="text-ink-2">Stand</dt>
              <dd className="font-semibold text-ink">{LEARN_LABEL[state]}</dd>
              <dt className="text-ink-2">Geübt</dt>
              <dd className="font-semibold text-ink tabular">
                {stat ? `${stat.seen}-mal, ${stat.correct} richtig, ${stat.wrong} falsch` : 'noch nie'}
              </dd>
              <dt className="text-ink-2">Nächste Wiederholung</dt>
              <dd className="font-semibold text-ink">{next}</dd>
            </dl>
          </Block>
        </div>
      )}
    </Sheet>
  );
}
