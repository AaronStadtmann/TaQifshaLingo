import { DialectTag } from '@/components/DialectTag';
import type { ChoiceStep, DialectStep } from '../engine/types';
import { DIALECT_IN, OptionButton, SqText, TaskTitle, useDigitKeys } from '../ui';
import type { StepViewProps } from './types';

/** d) Auswahl: Albanisch → Deutsch oder umgekehrt */
export function ChoiceView({ step, dialect, response, onResponse, result }: StepViewProps<ChoiceStep>) {
  const sel = response?.kind === 'index' ? response.value : -1;
  const pick = (i: number) => !result && onResponse({ kind: 'index', value: i });
  useDigitKeys(step.options.length, pick, !result);
  const sqToDe = step.direction === 'sq-de';
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <TaskTitle>{sqToDe ? 'Was heißt das?' : 'Wie sagt man das?'}</TaskTitle>
        {sqToDe ? (
          <SqText d={dialect} className="text-[32px] font-extrabold leading-tight tracking-[-0.01em] sm:text-[36px]">
            {step.word[dialect]}
          </SqText>
        ) : (
          <p className="flex items-center gap-2 text-[32px] font-extrabold leading-tight tracking-[-0.01em] text-ink sm:text-[36px]">
            {step.word.de}
          </p>
        )}
        {!sqToDe && (
          <p className="flex items-center gap-2 text-sm font-semibold text-ink-2">
            Gefragt ist die Form <DialectTag d={dialect} solid /> {DIALECT_IN[dialect]}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-3" role="group" aria-label="Antworten">
        {step.options.map((o, i) => {
          const state = result ? (o.id === step.word.id ? 'correct' : sel === i ? 'wrong' : 'muted') : sel === i ? 'selected' : 'idle';
          return (
            <OptionButton key={o.id} index={i} state={state} onClick={() => pick(i)} disabled={!!result} lang={sqToDe ? undefined : 'sq'}>
              {sqToDe ? o.de : o[dialect]}
            </OptionButton>
          );
        })}
      </div>
    </div>
  );
}

/** g) Dialekt-Wechsel */
export function DialectView({ step, response, onResponse, result }: StepViewProps<DialectStep>) {
  const sel = response?.kind === 'index' ? response.value : -1;
  const pick = (i: number) => !result && onResponse({ kind: 'index', value: i });
  useDigitKeys(step.options.length, pick, !result);
  const target = step.item[step.to];
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <TaskTitle>
          Wie sagt man das {DIALECT_IN[step.to]}?
        </TaskTitle>
        <SqText d={step.from} className="text-[32px] font-extrabold leading-tight tracking-[-0.01em] sm:text-[36px]">
          {step.item[step.from]}
        </SqText>
        <p className="text-[15px] text-ink-2">{step.item.de}</p>
        <p className="flex items-center gap-2 text-sm font-semibold text-ink-2">
          Gesucht ist die Form <DialectTag d={step.to} solid />
        </p>
      </div>
      <div className="flex flex-col gap-3" role="group" aria-label="Antworten">
        {step.options.map((o, i) => {
          const state = result ? (o === target ? 'correct' : sel === i ? 'wrong' : 'muted') : sel === i ? 'selected' : 'idle';
          return (
            <OptionButton key={o} index={i} state={state} onClick={() => pick(i)} disabled={!!result} lang="sq">
              {o}
            </OptionButton>
          );
        })}
      </div>
    </div>
  );
}
