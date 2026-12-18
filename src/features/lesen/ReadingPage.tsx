import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { getTopic } from '@/content';
import { Foffelli } from '@/components/coach/Foffelli';
import { Rich } from '@/components/ui/Rich';
import { Button } from '@/components/ui/Button';
import { useUnitStatuses } from '@/state/selectors';
import { useApp } from '@/state/store';
import { Discussion, Proverbs, ReadingBody } from './ReadingText';
import { SectionView } from './Sections';

type Kind = 'grammatik' | 'kultur' | 'lesetext';
const KINDS: Kind[] = ['grammatik', 'kultur', 'lesetext'];
const KIND_LABEL: Record<Kind, string> = { grammatik: 'Grammatik', kultur: 'Kultur', lesetext: 'Lesetext' };

const COL = 'mx-auto w-full max-w-[44rem] px-5 sm:px-6';

/** Ruhige Leseansicht für Grammatik-, Kultur- und Lesetext-Karten. Route: /lesen/:topicId/:kind */
export function ReadingPage() {
  const { topicId = '', kind = '' } = useParams();
  const navigate = useNavigate();
  const statuses = useUnitStatuses();
  const markRead = useApp((s) => s.markRead);
  const topic = getTopic(topicId);
  const valid = (KINDS as string[]).includes(kind);
  const locked = statuses[topicId] === 'locked';
  const k = kind as Kind;

  const info = topic && valid && k !== 'lesetext' ? (k === 'grammatik' ? topic.grammar : topic.culture) : undefined;
  const reading = topic && k === 'lesetext' ? topic.reading : undefined;
  const available = !!topic && valid && !locked && (info || reading);

  useEffect(() => {
    if (available) markRead(`${topicId}:${kind}`);
  }, [available, markRead, topicId, kind]);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [topicId, kind]);

  if (!available || !topic) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 px-6 text-center">
        <Foffelli size={88} mood="sleep" />
        <h1 className="text-[26px] font-extrabold tracking-[-0.02em] text-ink">
          {locked ? 'Diese Einheit ist noch gesperrt' : 'Das gibt es hier nicht'}
        </h1>
        <p className="max-w-[40ch] text-[16px] text-ink-2">
          {locked ? 'Schließe zuerst die Einheit davor ab, dann öffnet sich diese Karte.' : 'Diese Karte konnte ich nicht finden.'}
        </p>
        <Button size="lg" className="mt-2" onClick={() => navigate('/')}>
          Zurück zum Lernpfad
        </Button>
      </div>
    );
  }

  const practice =
    k === 'grammatik'
      ? { to: `/lektion/${topic.id}/2`, label: 'Dazu üben', hint: 'Übungen zur Grammatik dieser Einheit.' }
      : k === 'kultur'
        ? { to: `/lektion/${topic.id}/3`, label: 'Dazu üben', hint: 'Übungen zur Kultur dieser Einheit.' }
        : { to: '/', label: 'Zurück zum Lernpfad', hint: 'Weiter mit der nächsten Lektion.' };

  const title = info?.title ?? reading?.title ?? '';

  return (
    <div className="min-h-dvh bg-bg pb-[max(40px,env(safe-area-inset-bottom))]">
      <header className="sticky top-0 z-10 border-b border-line bg-bg/95 backdrop-blur">
        <div className={`${COL} flex h-14 items-center gap-2 !px-2 sm:!px-4`}>
          <Link
            to="/"
            aria-label="Zurück zum Lernpfad"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
          >
            <ArrowLeft size={24} aria-hidden />
          </Link>
          <p className="min-w-0 truncate text-[14px] font-bold text-ink-2">
            <span className="rounded-md bg-surface-3 px-2 py-0.5 text-[12px] font-extrabold text-ink-2">{KIND_LABEL[k]}</span>
            <span className="ml-2">{topic.title}</span>
          </p>
        </div>
      </header>

      <article className={`${COL} pt-8 sm:pt-12`}>
        <h1 className="text-[34px] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink [text-wrap:balance] sm:text-[44px]">{title}</h1>
        {info && (
          <p className="mt-4 text-[18px] leading-[1.6] text-ink-2">
            <Rich text={info.intro} />
          </p>
        )}
        {info && (
          <div className="mt-10 flex flex-col gap-10">
            {info.sections.map((s, i) => (
              <SectionView key={i} section={s} />
            ))}
          </div>
        )}
        {reading && (
          <div className="mt-8">
            <ReadingBody reading={reading} />
            {topic.discussion && topic.discussion.length > 0 && <Discussion items={topic.discussion} />}
            {topic.proverbs && topic.proverbs.length > 0 && <Proverbs items={topic.proverbs} />}
          </div>
        )}

        <footer className="mt-14 rounded-[var(--radius-card)] border border-line bg-surface p-5 text-center shadow-[var(--shadow-card)]">
          <p className="mb-3 text-[15px] text-ink-2">{practice.hint}</p>
          <Button size="lg" block onClick={() => navigate(practice.to)}>
            {practice.label}
          </Button>
        </footer>
      </article>
    </div>
  );
}
