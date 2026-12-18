/**
 * Einstellungen der Karteikarten (eigener kleiner Speicher, damit der Haupt-Store unberührt bleibt).
 *   direction: was steht vorne? Deutsch (dann Albanisch nennen) oder Albanisch (dann Deutsch nennen)
 *   mode:      „Aufdecken“ (umdrehen und selbst bewerten) oder „Tippen“ (Antwort schreiben, wird geprüft)
 */
import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { appStorage } from '@/state/storage';

export type CardDirection = 'de-sq' | 'sq-de';
export type CardMode = 'reveal' | 'type';

interface KartenSettings {
  direction: CardDirection;
  mode: CardMode;
  setDirection: (d: CardDirection) => void;
  setMode: (m: CardMode) => void;
}

export const useKartenSettings = create<KartenSettings>()(
  persist(
    (set) => ({
      direction: 'de-sq',
      mode: 'reveal',
      setDirection: (direction) => set({ direction }),
      setMode: (mode) => set({ mode }),
    }),
    {
      name: 'taqifshalingo-karten',
      version: 1,
      storage: createJSONStorage(() => appStorage),
      partialize: (s) => ({ direction: s.direction, mode: s.mode }),
    },
  ),
);

/*
 * Ist der Karteikarten-Speicher geladen? Der Speicher antwortet asynchron (IndexedDB).
 * Ohne diese Prüfung würde eine direkt geöffnete Wiederholung kurz im falschen Modus starten.
 * Antwortet der Speicher nie, geht es nach kurzer Zeit trotzdem weiter.
 */
let hydrationForced = false;
const forceListeners = new Set<() => void>();
if (typeof window !== 'undefined') {
  window.setTimeout(() => {
    hydrationForced = true;
    forceListeners.forEach((l) => l());
  }, 1500);
}

function subscribeHydration(cb: () => void): () => void {
  forceListeners.add(cb);
  const unsub = useKartenSettings.persist.onFinishHydration(cb);
  return () => {
    forceListeners.delete(cb);
    unsub();
  };
}

const isHydrated = () => hydrationForced || useKartenSettings.persist.hasHydrated();

export function useKartenHydrated(): boolean {
  return useSyncExternalStore(subscribeHydration, isHydrated, () => true);
}
