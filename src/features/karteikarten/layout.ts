/** Gemeinsame Klassen der Vollbild-Wiederholung */
export const COLUMN = 'mx-auto w-full max-w-[640px] px-4 sm:px-6';

/** Untere Leiste mit der Hauptaktion (bleibt am unteren Rand, auch beim Scrollen) */
export const FOOTER = 'sticky bottom-0 z-10 border-t border-line bg-bg pt-3 pb-[max(12px,env(safe-area-inset-bottom))]';

/** Sanftes Hereinkommen einer neuen Karte; bei „Bewegung reduzieren“ nur Überblenden */
export function enterMotion(reduce: boolean | null) {
  return {
    initial: reduce ? { opacity: 0 } : { opacity: 0, x: 24 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const },
  };
}
