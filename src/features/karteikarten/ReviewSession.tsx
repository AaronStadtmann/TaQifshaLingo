import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Foffelli } from '@/components/coach/Foffelli';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/state/store';
import type { Grade } from '@/state/srs';
import { buildSession, nextDueDate, parseDeck } from './deck';
import { deckLabel } from './input';
import { COLUMN } from './layout';
import { createSession, currentCard, isFinished, MAX_APPEARANCES, rateCurrent, summarize, type SessionState } from './queue';
import { RevealStep } from './RevealStep';
import { SessionSummary } from './SessionSummary';
import { SessionTopBar } from './SessionTopBar';
import { useKartenHydrated, useKartenSettings } from './settings';
import { TypeStep } from './TypeStep';
import { useDeckContext, useWordMap } from './useDeckData';

/** Wiederholung im Vollbild. Route: /wiederholung?deck=due|wrong|custom|topic:<id> */
export function ReviewSession() {
  const hydrated = useKartenHydrated();
  if (!hydrated) return <div className="min-h-dvh" aria-busy="true" />;
  return <Runner />;
}

function Runner() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const spec = useMemo(() => parseDeck(params.get('deck')), [params]);
  const mode = useKartenSettings((s) => s.mode);
  const direction = useKartenSettings((s) => s.direction);
  const dialect = useApp((s) => s.settings.dialect);
  const ctx = useDeckContext();
  const wordMap = useWordMap();
  // Die Runde wird beim Start zusammengestellt; spätere Änderungen mischen sie nicht um
  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;

  const [round, setRound] = useState(0);
  const [session, setSession] = useState<SessionState>(() => createSession(buildSession(spec, ctx, new Date())));
  const [now, setNow] = useState(() => new Date());
  const awarded = useRef(false);

  // Neue Wörter bekommen ihren Lernstand, bevor sie bewertet werden
  useEffect(() => {
    const fresh = session.queue.filter((id) => !ctxRef.current.srs[id]);
    if (fresh.length) useApp.getState().introduceWords(fresh);
    // nur beim Start einer Runde
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const award = useCallback((s: SessionState) => {
    if (awarded.current) return;
    awarded.current = true;
    const { xp } = summarize(s);
    if (xp > 0) useApp.getState().addXp(xp, 'review');
  }, []);

  const finished = isFinished(session);
  useEffect(() => {
    if (finished && session.order.length > 0) {
      setNow(new Date());
      award(session);
    }
  }, [finished, session, award]);

  const id = currentCard(session);
  const word = id ? wordMap.get(id) : undefined;

  const rate = useCallback(
    (grade: Grade) => {
      if (!id) return;
      useApp.getState().reviewCard(id, grade);
      setSession((s) => rateCurrent(s, grade));
    },
    [id],
  );

  const close = () => {
    if (!finished && session.order.length > 0) award(session);
    navigate('/karteikarten');
  };

  const again = () => {
    awarded.current = false;
    setSession(createSession(buildSession(spec, ctxRef.current, new Date())));
    setRound((r) => r + 1);
  };

  const label = deckLabel(spec);
  const shell = 'flex min-h-dvh flex-col bg-bg';

  if (session.total === 0) {
    return (
      <div className={shell}>
        <SessionTopBar label={label} done={0} total={0} onClose={close} />
        <main className={`${COLUMN} flex flex-1 flex-col items-center justify-center gap-3 pb-16 text-center`}>
          <Foffelli size={96} mood="sleep" />
          <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.02em] text-ink">Hier ist nichts zu wiederholen</h1>
          <p className="max-w-[42ch] text-[16px] text-ink-2">{emptyText(spec.kind)}</p>
          <Button size="lg" className="mt-3" onClick={() => navigate('/karteikarten')}>
            Zu den Karteikarten
          </Button>
        </main>
      </div>
    );
  }

  if (finished) {
    const exists = (w: string) => wordMap.has(w);
    const more = buildSession(spec, ctx, now).length > 0;
    return (
      <div className={shell}>
        <SessionSummary
          summary={summarize(session)}
          label={label}
          nextDue={nextDueDate(ctx.srs, now, exists)}
          moreAvailable={more}
          onAgain={again}
          onDone={() => navigate('/karteikarten')}
          now={now}
        />
      </div>
    );
  }

  const done = session.total - new Set(session.queue).size;
  // Karte, deren Wort inzwischen fehlt (Inhalte geändert): überspringen
  if (!word) {
    return (
      <div className={shell}>
        <SessionTopBar label={label} done={done} total={session.total} onClose={close} />
        <main className={`${COLUMN} flex flex-1 flex-col items-center justify-center gap-3 text-center`}>
          <p className="text-[16px] text-ink-2">Dieses Wort gibt es nicht mehr.</p>
          <Button onClick={() => setSession((s) => ({ ...s, queue: s.queue.slice(1) }))}>Überspringen</Button>
        </main>
      </div>
    );
  }

  const attempts = session.results[word.id]?.attempts ?? 0;
  const key = `${word.id}-${session.ratings}`;
  return (
    <div className={shell}>
      <SessionTopBar label={label} done={done} total={session.total} onClose={close} />
      {mode === 'type' ? (
        <TypeStep key={key} word={word} dialect={dialect} againRepeats={attempts + 1 < MAX_APPEARANCES} onRate={rate} />
      ) : (
        <RevealStep key={key} word={word} direction={direction} onRate={rate} autoFocus />
      )}
    </div>
  );
}

function emptyText(kind: string): string {
  switch (kind) {
    case 'wrong':
      return 'Es gibt noch keine Wörter, die dir oft Probleme machen. Das ist ein gutes Zeichen.';
    case 'custom':
      return 'Du hast noch keine eigenen Wörter. Du kannst sie bei den Vokabeln hinzufügen.';
    case 'due':
      return 'Gerade ist keine Karte fällig. Komm später wieder, oder übe in den Lektionen neue Wörter.';
    default:
      return 'Zu diesem Thema gibt es noch keine Wörter.';
  }
}
