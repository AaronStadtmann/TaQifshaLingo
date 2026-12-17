/**
 * Service Worker (Offline + Updates). Läuft nur in der installierbaren Version,
 * nicht in der Einzeldatei und nicht in eingebetteten Vorschauen.
 */
import { isEmbedded } from '@/lib/download';

let listeners: (() => void)[] = [];
let updateFn: ((reload?: boolean) => Promise<void>) | null = null;
let isReady = false;

export function onUpdateReady(cb: () => void) {
  if (isReady) cb();
  listeners.push(cb);
  return () => {
    listeners = listeners.filter((l) => l !== cb);
  };
}

export function applyUpdate() {
  if (updateFn) updateFn(true);
  else location.reload();
}

export async function registerPwa() {
  if (import.meta.env.DEV || import.meta.env.MODE === 'offline') return;
  if (!('serviceWorker' in navigator) || isEmbedded() || location.protocol === 'file:') return;
  try {
    const { registerSW } = await import('virtual:pwa-register');
    updateFn = registerSW({
      immediate: true,
      onNeedRefresh() {
        isReady = true;
        listeners.forEach((l) => l());
      },
    });
  } catch {
    /* kein Service Worker möglich */
  }
}
