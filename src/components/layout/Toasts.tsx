import { AnimatePresence, motion } from 'motion/react';
import { Award, Flame, Zap, Info } from 'lucide-react';
import { useApp } from '@/state/store';

const ICON = { xp: Zap, badge: Award, streak: Flame, info: Info };
const TONE = {
  xp: 'bg-gold-soft text-gold-ink',
  badge: 'bg-gold-soft text-gold-ink',
  streak: 'bg-[color-mix(in_srgb,var(--flame)_16%,transparent)] text-flame',
  info: 'bg-gj-soft text-gj-ink',
};

export function Toasts() {
  const toasts = useApp((s) => s.toasts);
  const dismiss = useApp((s) => s.dismissToast);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+76px)] z-[60] flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = ICON[t.kind];
          return (
            <motion.button
              key={t.id}
              layout
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              onClick={() => dismiss(t.id)}
              className="pointer-events-auto flex max-w-sm items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-left shadow-[var(--shadow-pop)]"
            >
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${TONE[t.kind]}`}>
                <Icon size={19} />
              </span>
              <span>
                <span className="block text-sm font-extrabold text-ink">{t.title}</span>
                {t.text && <span className="block text-[13px] text-ink-2">{t.text}</span>}
              </span>
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
