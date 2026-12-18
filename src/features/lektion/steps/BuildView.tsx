import { cn } from '@/lib/cn';
import type { BuildStep } from '../engine/types';
import { TaskTitle } from '../ui';
import type { StepViewProps } from './types';

/** e) Satzbau aus Kacheln */
export function BuildView({ step, dialect, response, onResponse, result }: StepViewProps<BuildStep>) {
  const chosen = response?.kind === 'tiles' ? response.value : [];
  const add = (i: number) => !result && !chosen.includes(i) && onResponse({ kind: 'tiles', value: [...chosen, i] });
  const remove = (pos: number) => {
    if (result) return;
    const next = chosen.filter((_, p) => p !== pos);
    onResponse(next.length ? { kind: 'tiles', value: next } : undefined);
  };
  const answerTone = result
    ? result.verdict === 'correct'
      ? 'border-ok bg-ok-soft text-ok-ink'
      : result.verdict === 'dialect'
        ? 'border-hint bg-hint-soft text-hint-ink'
        : 'border-err bg-err-soft text-err'
    : 'border-line-strong bg-surface text-ink shadow-[0_3px_0_var(--line-strong)]';
  const tile = 'min-h-11 rounded-xl border-2 px-3.5 py-2 text-[18px] font-bold';
  return (
    <div className="flex flex-col gap-6">
      <div>
        <TaskTitle>Baue den Satz</TaskTitle>
        <p className="mt-2 text-[20px] font-bold leading-snug text-ink">{step.sentence.de}</p>
      </div>
      <div
        aria-label="Dein Satz"
        className="flex min-h-[84px] flex-wrap content-start gap-2 border-y-2 border-line py-3"
      >
        {chosen.length === 0 && <span className="self-center text-[15px] text-ink-3">Tippe die Wörter in der richtigen Reihenfolge an.</span>}
        {chosen.map((i, pos) => (
          <button
            key={`${i}-${pos}`}
            type="button"
            lang="sq"
            disabled={!!result}
            onClick={() => remove(pos)}
            aria-label={`${step.tiles[i]}, entfernen`}
            className={cn(tile, answerTone, 'disabled:cursor-default active:translate-y-[2px]')}
          >
            {step.tiles[i]}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2.5" role="group" aria-label={`Wörter, Form ${dialect}`}>
        {step.tiles.map((t, i) => {
          const used = chosen.includes(i);
          return (
            <button
              key={i}
              type="button"
              lang="sq"
              disabled={used || !!result}
              onClick={() => add(i)}
              className={cn(
                tile,
                used
                  ? 'border-line bg-surface-2 text-transparent shadow-none'
                  : 'border-line-strong bg-surface text-ink shadow-[0_3px_0_var(--line-strong)] hover:bg-surface-2 active:translate-y-[2px] active:shadow-none',
              )}
            >
              {t}
            </button>
          );
        })}
      </div>
    </div>
  );
}
