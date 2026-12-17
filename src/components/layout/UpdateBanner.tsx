import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { onUpdateReady, applyUpdate } from '@/pwa';

/** Zeigt „Neue Version verfügbar“, wenn ein Update geladen wurde */
export function UpdateBanner() {
  const [ready, setReady] = useState(false);
  useEffect(() => onUpdateReady(() => setReady(true)), []);
  if (!ready) return null;
  return (
    <div className="fixed inset-x-0 bottom-[calc(84px+env(safe-area-inset-bottom))] z-40 flex justify-center px-4">
      <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 shadow-[var(--shadow-pop)]">
        <RefreshCw size={18} className="text-gj" />
        <span className="text-sm font-semibold text-ink">Neue Version von TaqifshaLingo ist da.</span>
        <Button size="sm" variant="gj" onClick={applyUpdate}>
          Aktualisieren
        </Button>
      </div>
    </div>
  );
}
