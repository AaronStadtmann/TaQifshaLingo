import { useState } from 'react';
import type { DialectKey } from '@/content/schema';
import { Pill } from '@/components/ui/Pill';
import { ChatBubble, OptionButton, TaskTitle, useDigitKeys } from '../ui';
import type { DialogChoiceStep, DialogReadStep } from '../engine/types';
import type { StepViewProps } from './types';

/** Dialog lesen: Chat-Blasen in der eingestellten Form, Deutsch per Antippen */
export function DialogReadView({ step, dialect }: { step: DialogReadStep; dialect: DialectKey }) {
  const [open, setOpen] = useState<Set<number>>(new Set());
  const toggle = (i: number) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  return (
    <div className="flex flex-col gap-4">
      <Pill tone="brand" className="self-start">
        Dialog aus Gjakova
      </Pill>
      <div>
        <TaskTitle>{step.title}</TaskTitle>
        <p className="mt-1.5 text-[15px] text-ink-2">{step.setting}</p>
      </div>
      <div className="flex flex-col gap-2.5" role="list">
        {step.lines.map((l, i) => (
          <div key={i} role="listitem" className="flex flex-col">
            <ChatBubble
              speaker={l.speaker}
              you={l.you}
              d={dialect}
              text={l[dialect]}
              de={l.de}
              showDe={open.has(i)}
              onToggleDe={() => toggle(i)}
            />
          </div>
        ))}
      </div>
      <p className="text-sm text-ink-3">Tippe auf eine Sprechblase, um die deutsche Bedeutung zu sehen.</p>
    </div>
  );
}

/** h) Dialog-Auswahl: vorige Zeile als Blase, Antwort aus 3 */
export function DialogChoiceView({ step, dialect, response, onResponse, result }: StepViewProps<DialogChoiceStep>) {
  const sel = response?.kind === 'index' ? response.value : -1;
  const pick = (i: number) => !result && onResponse({ kind: 'index', value: i });
  useDigitKeys(step.options.length, pick, !result);
  return (
    <div className="flex flex-col gap-5">
      <TaskTitle>Was antwortest du?</TaskTitle>
      <div className="flex flex-col gap-2.5">
        {step.context.slice(-2).map((l, i) => (
          <div key={i} className="flex flex-col">
            <ChatBubble speaker={l.speaker} you={l.you} d={dialect} text={l[dialect]} de={l.de} showDe />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3" role="group" aria-label="Antworten">
        {step.options.map((o, i) => {
          const isAnswer = o === step.answer;
          const state = result ? (isAnswer ? 'correct' : sel === i ? 'wrong' : 'muted') : sel === i ? 'selected' : 'idle';
          return (
            <OptionButton key={i} index={i} state={state} onClick={() => pick(i)} disabled={!!result} lang="sq">
              {o[dialect]}
            </OptionButton>
          );
        })}
      </div>
    </div>
  );
}
