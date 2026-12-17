import { useEffect, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * Dialog als Blatt von unten (iPhone) bzw. mittig (großer Bildschirm).
 * Ersetzt alert/confirm, die in eingebetteten Vorschauen nicht gehen.
 */
export function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
  className,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  wide?: boolean;
}) {
  const reduce = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.activeElement as HTMLElement | null;
    setTimeout(() => panel.current?.focus(), 30);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
          <motion.div
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            initial={reduce ? { opacity: 0 } : { y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 36 }}
            className={cn(
              'relative z-10 flex max-h-[88dvh] w-full flex-col rounded-t-3xl border border-line bg-surface shadow-[var(--shadow-pop)] outline-none sm:rounded-3xl',
              wide ? 'sm:max-w-2xl' : 'sm:max-w-lg',
              className,
            )}
          >
            <div className="flex items-center justify-between gap-3 px-5 pb-2 pt-4 sm:px-6">
              <h2 className="text-lg font-extrabold text-ink">{title}</h2>
              <button
                onClick={onClose}
                aria-label="Schließen"
                className="grid h-10 w-10 place-items-center rounded-full text-ink-2 hover:bg-surface-2 hover:text-ink"
              >
                <X size={20} />
              </button>
            </div>
            <div className="overflow-y-auto px-5 pb-5 sm:px-6">{children}</div>
            {footer && <div className="border-t border-line px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
