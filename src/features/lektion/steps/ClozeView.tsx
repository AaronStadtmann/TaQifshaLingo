import { useRef } from 'react';
import { cn } from '@/lib/cn';
import type { ClozeStep } from '../engine/types';
import { OptionButton, SpecialKeys, TaskTitle, useDigitKeys } from '../ui';
import type { StepViewProps } from './types';

/** c) Lückentext: Kacheln oder Tippen */
export function ClozeView({ step, dialect, response, onResponse, result }: StepViewProps<ClozeStep>) {
  const value = response?.kind === 'text' ? response.value : '';
  const inputRef = useRef<HTMLInputElement>(null);
  const [before, after] = step.cloze[dialect].text.split('___');
  const typing = step.input === 'typing';
  const pick = (i: number) => !result && !typing && onResponse({ kind: 'text', value: step.tiles[i] });
  useDigitKeys(step.tiles.length, pick, !result && !typing);

  const tone = result
    ? result.verdict === 'correct' || result.verdict === 'typo'
      ? 'border-ok bg-ok-soft text-ok-ink'
      : result.verdict === 'dialect'
        ? 'border-hint bg-hint-soft text-hint-ink'
        : 'border-err bg-err-soft text-err'
    : value
      ? 'border-brand bg-brand-soft text-brand-soft-ink'
      : 'border-line-strong bg-surface-2 text-ink-3';

  return (
    <div className="flex flex-col gap-6">
      <TaskTitle>Ergänze die Lücke</TaskTitle>
      <div>
        <p lang="sq" className="text-[26px] font-extrabold leading-[1.6] tracking-[-0.01em] text-ink sm:text-[30px]">
          {before}
          <span
            className={cn(
              'mx-1 inline-block min-w-[4.5rem] rounded-xl border-2 border-dashed px-3 py-0.5 text-center align-baseline leading-[1.3]',
              tone,
              result && 'border-solid',
            )}
          >
            {value || '\u00a0'}
          </span>
          {after}
        </p>
        <p className="mt-2 text-[15px] text-ink-2">{step.cloze.de}</p>
      </div>
      {typing ? (
        <div className="flex flex-col gap-3">
          <label htmlFor="cloze-input" className="text-sm font-bold text-ink-2">
            Deine Antwort
          </label>
          <input
            id="cloze-input"
            ref={inputRef}
            lang="sq"
            value={value}
            disabled={!!result}
            onChange={(e) => onResponse({ kind: 'text', value: e.target.value })}
            autoFocus
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="done"
            className="h-14 w-full rounded-2xl border-2 border-line-strong bg-surface px-4 text-[18px] font-bold text-ink outline-none transition-colors focus:border-gj disabled:bg-surface-2 disabled:text-ink-2"
          />
          <SpecialKeys inputRef={inputRef} value={value} onChange={(v) => onResponse({ kind: 'text', value: v })} disabled={!!result} />
        </div>
      ) : (
        <div className="flex flex-col gap-3" role="group" aria-label="Antworten">
          {step.tiles.map((t, i) => {
            const state = result
              ? value === t
                ? result.verdict === 'wrong'
                  ? 'wrong'
                  : 'correct'
                : result.expected && t === result.expected
                  ? 'correct'
                  : 'muted'
              : value === t
                ? 'selected'
                : 'idle';
            return (
              <OptionButton key={t} index={i} state={state} onClick={() => pick(i)} disabled={!!result} lang="sq">
                {t}
              </OptionButton>
            );
          })}
        </div>
      )}
    </div>
  );
}
