import { X } from 'lucide-react';
import { ProgressBar } from '@/components/ui/ProgressBar';

/** Oben in der Wiederholung: X zum Beenden, Fortschrittsbalken, Zähler und Name des Stapels */
export function SessionTopBar({
  label,
  done,
  total,
  onClose,
}: {
  label: string;
  done: number;
  total: number;
  onClose: () => void;
}) {
  const value = total ? done / total : 0;
  return (
    <div className="mx-auto w-full max-w-[640px] px-2 pt-2 sm:px-4 sm:pt-5">
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onClose}
          aria-label="Wiederholung beenden"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
        >
          <X size={24} strokeWidth={2.2} aria-hidden />
        </button>
        <ProgressBar value={value} label={`Fortschritt: ${done} von ${total} Karten geschafft`} className="h-3 flex-1" />
        <span aria-hidden className="min-w-12 shrink-0 pr-2 text-right text-sm font-bold text-ink-2 tabular">
          {done}/{total}
        </span>
      </div>
      <p className="mt-1 px-3 text-[13px] font-semibold text-ink-3">{label}</p>
    </div>
  );
}
