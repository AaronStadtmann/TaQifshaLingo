import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import { getTopic, orderedTopics, type Topic } from '@/content';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pill } from '@/components/ui/Pill';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Sheet } from '@/components/ui/Sheet';
import { Foffelli } from '@/components/coach/Foffelli';
import { useApp } from '@/state/store';
import { nextLessonIndex } from '@/state/selectors';
import {
  buildLesson,
  FINAL_PASS,
  introducedWordIds,
  LESSON_COUNT,
  LESSON_TITLES,
  placementTopicIds,
  PLACEMENT_PASS,
} from './engine/build';
import { advance, applyResult, currentStep, flowSummary, initFlow, isFinished, progress, type FlowState } from './engine/flow';
import { grade, isReady } from './engine/grade';
import { isGraded, type LessonKind, type Response, type StepResult } from './engine/types';
import { FeedbackBar } from './Feedback';
import { GrammarSheet } from './GrammarSheet';
import { StepView } from './steps/StepView';
import { Summary, type Outcome } from './Summary';

/** Lektion im Vollbild. Routen: /lektion/:topicId/:lesson (0–4) und /test/:topicId (Einstufungstest) */
export function LessonPage() {
  const { topicId = '', lesson } = useParams();
  const topic = getTopic(topicId);
  const [attempt, setAttempt] = useState(0);
  const navigate = useNavigate();

  const kind: LessonKind | null = useMemo(() => {
    if (lesson === undefined) return 'placement';
    const n = Number(lesson);
    return Number.isInteger(n) && n >= 0 && n < LESSON_COUNT ? (n as LessonKind) : null;
  }, [lesson]);

  if (!topic || kind === null) {
    return (
      <div className="mx-auto max-w-md px-4 pt-16">
        <EmptyState
          art={<Foffelli size={88} mood="thinking" />}
          title={!topic ? 'Dieses Thema gibt es nicht' : 'Diese Lektion gibt es nicht'}
          text="Vielleicht ist der Link veraltet. Auf dem Lernpfad findest du alle Themen."
          action={<Button onClick={() => navigate('/')}>Zum Lernpfad</Button>}
        />
      </div>
    );
  }
  return <Runner key={`${topic.id}-${String(kind)}-${attempt}`} topic={topic} kind={kind} onRetry={() => setAttempt((a) => a + 1)} />;
}

function Runner({ topic, kind, onRetry }: { topic: Topic; kind: LessonKind; onRetry: () => void }) {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  // Form und Antwortart gelten für die ganze Lektion, auch wenn man währenddessen etwas umstellt
  const [settings] = useState(() => {
    const s = useApp.getState().settings;
    return { dialect: s.dialect, answerMode: s.answerMode };
  });
  const dialect = settings.dialect;
  const initialSteps = useMemo(
    () => buildLesson(topic, kind, { dialect: settings.dialect, answerMode: settings.answerMode }),
    // einmal pro Start der Lektion
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const [flow, setFlow] = useState<FlowState>(() => initFlow(initialSteps));
  const [response, setResponse] = useState<Response | undefined>();
  const [footer, setFooter] = useState<HTMLElement | null>(null);
  const [quitOpen, setQuitOpen] = useState(false);
  const [grammarOpen, setGrammarOpen] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const completed = useRef(false);

  const step = currentStep(flow);
  const finished = isFinished(flow);
  const pending = flow.pending;
  const isPlacement = kind === 'placement';
  const lessonLabel = isPlacement ? 'Einstufungstest' : LESSON_TITLES[kind];

  const commit = useCallback((result: StepResult) => {
    const rec = useApp.getState().recordAnswer;
    if (result.words.length) result.words.forEach((w) => rec(w.id, w.correct));
    else rec(undefined, result.score >= 0.5);
    setFlow((f) => applyResult(f, result));
  }, []);

  const next = useCallback(() => {
    setFlow((f) => advance(f));
    setResponse(undefined);
  }, []);

  const completeSelf = useCallback(
    (result: StepResult) => {
      commit(result);
      // Karteikarten brauchen keine Feedback-Leiste, Paare schon
      if (step?.kind === 'flashcard') {
        setFlow((f) => advance({ ...f, pending: undefined }));
        setResponse(undefined);
      }
    },
    [commit, step?.kind],
  );

  const check = useCallback(() => {
    if (!step || pending || !isReady(step, response)) return;
    commit(grade(step, response, dialect));
  }, [step, pending, response, dialect, commit]);

  // Ende: Fortschritt speichern (genau einmal)
  useEffect(() => {
    if (!finished || completed.current) return;
    completed.current = true;
    const sum = flowSummary(flow);
    const st = useApp.getState();
    let xp = 0;
    let passed = true;
    if (isPlacement) {
      passed = sum.accuracy >= PLACEMENT_PASS;
      if (passed) st.skipToUnit(placementTopicIds(orderedTopics, topic.id));
    } else {
      passed = kind !== LESSON_COUNT - 1 || sum.accuracy >= FINAL_PASS;
      st.introduceWords(introducedWordIds(flow.queue));
      xp = st.completeLesson(topic.id, kind, sum);
    }
    setOutcome({
      ...sum,
      xp,
      passed,
      placement: isPlacement,
      label: lessonLabel,
      need: isPlacement ? PLACEMENT_PASS : FINAL_PASS,
    });
  }, [finished, flow, isPlacement, kind, topic.id, lessonLabel]);

  // Enter = Prüfen / Weiter
  const primaryRef = useRef<() => void>(() => {});
  primaryRef.current = () => {
    if (finished || !step) return;
    if (pending) return next();
    if (!isGraded(step)) return next();
    if (step.kind === 'flashcard' || step.kind === 'pairs') return;
    check();
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.isComposing || e.repeat) return;
      if (document.querySelector('[role="dialog"]')) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'A' || (t.tagName === 'BUTTON' && !t.hasAttribute('data-lesson-option')))) return;
      e.preventDefault();
      primaryRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (finished) {
    if (!outcome) return null;
    const idx = typeof kind === 'number' ? kind : -1;
    const ordered = orderedTopics;
    const nextTopic = ordered[ordered.findIndex((t) => t.id === topic.id) + 1];
    const actions: { label: string; onClick: () => void; variant?: 'primary' | 'secondary' }[] = [];
    if (!outcome.passed) {
      actions.push({ label: 'Nochmal versuchen', onClick: onRetry });
      actions.push({ label: 'Zum Lernpfad', onClick: () => navigate('/'), variant: 'secondary' });
    } else if (outcome.placement) {
      actions.push({ label: 'Weiter', onClick: () => navigate('/') });
    } else if (idx >= 0 && idx < LESSON_COUNT - 1) {
      const nxt = Math.min(nextLessonIndex(useApp.getState().units, topic.id), LESSON_COUNT - 1);
      actions.push({ label: 'Nächste Lektion', onClick: () => navigate(`/lektion/${topic.id}/${nxt}`, { replace: true }) });
      actions.push({ label: 'Weiter zum Lernpfad', onClick: () => navigate('/'), variant: 'secondary' });
    } else {
      actions.push({ label: 'Weiter zum Lernpfad', onClick: () => navigate('/') });
      if (nextTopic) actions.push({ label: `Nächstes Thema: ${nextTopic.title}`, onClick: () => navigate(`/lektion/${nextTopic.id}/0`, { replace: true }), variant: 'secondary' });
    }
    return <Summary outcome={outcome} topic={topic} wrongWords={flow.wrongWordIds} actions={actions} />;
  }
  if (!step) return null;

  const selfCompleting = step.kind === 'flashcard' || step.kind === 'pairs';
  const ready = isReady(step, response);

  return (
    <div className="flex h-dvh flex-col bg-bg">
      <header className="shrink-0">
        <div className="mx-auto flex w-full max-w-2xl items-center gap-3 px-4 pb-2 pt-3 sm:px-6 sm:pt-5">
          <button
            type="button"
            onClick={() => setQuitOpen(true)}
            aria-label="Lektion abbrechen"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-surface-2 hover:text-ink"
          >
            <X size={24} />
          </button>
          <ProgressBar value={progress(flow)} label="Fortschritt der Lektion" className="h-3.5" />
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-2xl px-4 pb-8 pt-4 sm:px-6 sm:pt-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step.id}
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              {step.retry && (
                <Pill tone="hint" className="mb-4">
                  Noch einmal
                </Pill>
              )}
              <StepView
                step={step}
                dialect={dialect}
                response={response}
                onResponse={setResponse}
                result={pending}
                onComplete={completeSelf}
                footer={footer}
                onOpenGrammar={() => setGrammarOpen(true)}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {pending ? (
        <FeedbackBar
          step={step}
          result={pending}
          dialect={dialect}
          topic={topic}
          onContinue={next}
          onMore={() => setGrammarOpen(true)}
        />
      ) : (
        <div className="shrink-0 border-t border-line bg-bg">
          <div className="mx-auto w-full max-w-2xl px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
            {selfCompleting ? (
              <div ref={setFooter} />
            ) : !isGraded(step) ? (
              <Button size="lg" block onClick={next}>
                Weiter
              </Button>
            ) : (
              <Button size="lg" block onClick={check} disabled={!ready}>
                Prüfen
              </Button>
            )}
          </div>
        </div>
      )}

      <GrammarSheet topic={topic} open={grammarOpen} onClose={() => setGrammarOpen(false)} />
      <Sheet
        open={quitOpen}
        onClose={() => setQuitOpen(false)}
        title="Lektion beenden?"
        footer={
          <div className="flex flex-col gap-3">
            <Button size="lg" block onClick={() => setQuitOpen(false)}>
              Weiter lernen
            </Button>
            <Button size="lg" block variant="secondary" onClick={() => navigate('/')}>
              Beenden
            </Button>
          </div>
        }
      >
        <p className="text-[16px] leading-relaxed text-ink-2">
          Wenn du jetzt aufhörst, zählt diese Lektion nicht. Deine bisherigen Antworten bleiben in der Statistik.
        </p>
      </Sheet>
    </div>
  );
}
