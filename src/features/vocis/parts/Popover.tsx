import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Kleines Aufklapp-Menü an einem Knopf (z. B. Spaltenauswahl).
 * Schließt mit Escape oder Klick daneben; der Fokus springt zurück auf den Knopf.
 */
export function Popover({
  button,
  label,
  children,
  align = 'right',
  className,
}: {
  button: (props: { open: boolean; toggle: () => void; id: string; 'aria-expanded': boolean; 'aria-controls': string }) => ReactNode;
  label: string;
  children: ReactNode;
  align?: 'left' | 'right';
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
        (wrap.current?.querySelector('[aria-expanded]') as HTMLElement | null)?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    const first = panel.current?.querySelector<HTMLElement>('input, button');
    first?.focus();
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={wrap} className={cn('relative', className)}>
      {button({ open, toggle: () => setOpen((o) => !o), id: `${id}-btn`, 'aria-expanded': open, 'aria-controls': `${id}-panel` })}
      {open && (
        <div
          ref={panel}
          id={`${id}-panel`}
          role="group"
          aria-label={label}
          className={cn(
            'absolute top-[calc(100%+6px)] z-40 min-w-56 rounded-2xl border border-line bg-surface p-2 shadow-[var(--shadow-pop)]',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}
