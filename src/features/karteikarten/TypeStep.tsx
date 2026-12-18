import { useEffect, useRef, useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { WordRef } from '@/content';
import { DIALECT_LABEL } from '@/content';
import type { DialectKey } from '@/content/schema';
import { DialectTag, dialectText } from '@/components/DialectTag';
import { Button } from '@/components/ui/Button';
import { checkAnswer, type CheckResult } from '@/lib/answer';
import { cn } from '@/lib/cn';
import { useApp } from '@/state/store';
import type { Grade } from '@/state/srs';
import { announceText, FeedbackPanel, typedGrade } from './FeedbackPanel';
import { gradeForVerdict } from './grading';
import { insertText } from './input';
import { COLUMN, FOOTER, enterMotion } from './layout';
import { SpecialChars } from './SpecialChars';
import { wordMeta } from './WordDetails';

/**
 * Modus „Tippen“: Deutsch steht vorne, du schreibst die Form, die du eingestellt hast.
 * Nach „Prüfen“ kommt die Feedback-Leiste (wie in den Lektionen) und die Bewertung ergibt sich aus dem Ergebnis.
 * Wird pro Karte neu angelegt (key).
 */
export function TypeStep({
  word,
  dialect,
  againRepeats,
  onRate,
}: {
  word: WordRef;
  dialect: DialectKey;
  againRepeats: boolean;
  onRate: (g: Grade) => void;
}) {
  const reduce = useReducedMotion();
  const card = useApp((s) => s.srs[word.id]);
  const [value, setValue] = useState('');
  const [result, setResult] = useState<(CheckResult & { given: string }) | null>(null);
  const [easy, setEasy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (result) nextRef.current?.focus({ preventScroll: true });
  }, [result]);

  const check = (given: string) => setResult({ ...checkAnswer(given, word, dialect), given });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (result) return;
    check(value);
  };

  const insert = (ch: string) => {
    const el = inputRef.current;
    const r = insertText(value, el?.selectionStart ?? null, el?.selectionEnd ?? null, ch);
    setValue(r.value);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(r.caret, r.caret);
    });
  };

  const base = result ? gradeForVerdict(result.verdict) : null;
  const grade = result && base ? typedGrade(base, result.verdict, easy) : null;

  return (
    <>
      <main className={`${COLUMN} flex-1 pb-8 pt-4 sm:pt-6`}>
        <motion.div {...enterMotion(reduce)}>
          <form
            onSubmit={submit}
            className="rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:p-7"
          >
            <p className="inline-flex items-center gap-1.5 text-[13px] font-bold text-ink-2">
              Wie sagt man das auf <span className={cn('font-extrabold', dialectText(dialect))}>{DIALECT_LABEL[dialect]}</span>
              <DialectTag d={dialect} />?
            </p>
            <p className="mt-3 text-[30px] font-extrabold leading-tight tracking-[-0.02em] text-ink [overflow-wrap:anywhere] sm:text-[36px]">
              {word.de}
            </p>
            <p className="mt-1 text-[13px] font-semibold text-ink-3">{wordMeta(word)}</p>

            <label htmlFor="karte-antwort" className="mt-6 block text-[13px] font-bold text-ink-2">
              Deine Antwort
            </label>
            <input
              id="karte-antwort"
              ref={inputRef}
              lang="sq"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              readOnly={!!result}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="done"
              placeholder="Schreibe hier …"
              className={cn(
                'mt-1.5 h-14 w-full rounded-2xl border-2 bg-bg px-4 text-[18px] font-semibold text-ink outline-none transition-colors placeholder:font-normal placeholder:text-ink-3',
                result ? 'border-line' : 'border-line-strong focus:border-brand',
              )}
            />
            <SpecialChars onInsert={insert} disabled={!!result} />
            <p className="sr-only" role="status" aria-live="polite">
              {result ? announceText(result) : ''}
            </p>
          </form>
        </motion.div>
      </main>
      {result && grade ? (
        <FeedbackPanel
          ref={nextRef}
          word={word}
          dialect={dialect}
          result={result}
          grade={grade}
          card={card}
          easy={easy}
          onEasy={setEasy}
          againRepeats={againRepeats}
          onNext={() => onRate(grade)}
        />
      ) : (
        <footer className={FOOTER}>
          <div className={`${COLUMN} flex flex-col gap-2 sm:flex-row-reverse`}>
            <Button size="lg" block disabled={!value.trim()} onClick={() => check(value)}>
              Prüfen
            </Button>
            <Button size="lg" block variant="ghost" onClick={() => check('')}>
              Weiß ich nicht
            </Button>
          </div>
        </footer>
      )}
    </>
  );
}
