/**
 * Einstellungen der Karteikarten (eigener kleiner Speicher, damit der Haupt-Store unberührt bleibt).
 *   direction: was steht vorne? Deutsch (dann Albanisch nennen) oder Albanisch (dann Deutsch nennen)
 *   mode:      „Aufdecken“ (umdrehen und selbst bewerten) oder „Tippen“ (Antwort schreiben, wird geprüft)
 */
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
