import type { ReactNode } from 'react';

/** Große Seitenüberschrift wie „Dein Lernpfad“ mit Unterzeile */
export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
      <div>
        <h1 className="text-[34px] font-extrabold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[52px]">{title}</h1>
        {subtitle && <p className="mt-2 text-[15px] text-ink-2 sm:text-[17px]">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
