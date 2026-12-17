import type { ReactNode } from 'react';

export function EmptyState({ title, text, action, art }: { title: string; text?: string; action?: ReactNode; art?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      {art}
      <h3 className="mt-4 text-lg font-extrabold text-ink">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-ink-2">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
