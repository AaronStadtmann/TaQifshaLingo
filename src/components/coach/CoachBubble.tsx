import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/cn';
import { Rich } from '@/components/ui/Rich';
import { Foffelli, type FoffelliMood } from './Foffelli';

/**
 * Foffelli mit Sprechblase. Wird nur angezeigt, wenn `show` true ist
 * (die aufrufende Stelle prüft vorher mit useCoach().shouldSpeak).
 */
export function CoachBubble({
  text,
  mood = 'happy',
  show = true,
  title = 'Coach Foffelli',
  className,
  compact,
}: {
  text: string;
  mood?: FoffelliMood;
  show?: boolean;
  title?: string;
  className?: string;
  compact?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence>
      {show && text && (
        <motion.div
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className={cn('flex items-end gap-2.5', className)}
        >
          <Foffelli mood={mood} size={compact ? 40 : 52} className="shrink-0" />
          <div className="relative rounded-2xl rounded-bl-md border border-line bg-surface px-3.5 py-2.5 text-[14.5px] leading-snug text-ink-2 shadow-[var(--shadow-card)]">
            {!compact && <div className="mb-0.5 text-[11px] font-extrabold uppercase tracking-wide text-brand-ink">{title}</div>}
            <Rich text={text} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
