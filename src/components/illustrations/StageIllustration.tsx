import type { Stage } from '@/content/schema';

/**
 * Illustration im Etappen-Banner (Motive aus Gjakova).
 * PLATZHALTER: wird durch die endgültigen Zeichnungen ersetzt. Props bleiben gleich.
 * Gezeichnet für den weinroten Banner-Hintergrund (helle Linien, Gold-Akzente).
 */
export function StageIllustration({ kind, className }: { kind: Stage['illustration']; className?: string }) {
  return (
    <svg viewBox="0 0 220 140" className={className} aria-hidden data-kind={kind}>
      <path d="M20 120 L80 50 L110 85 L140 40 L200 120 Z" fill="#E7878F" opacity="0.85" />
      <path d="M140 40 L150 20 L170 25 L150 30" fill="#F5B83D" />
      <circle cx="60" cy="40" r="3" fill="#F5B83D" />
      <path d="M10 125 Q110 100 210 125" stroke="#fff" strokeDasharray="4 6" fill="none" opacity="0.5" />
    </svg>
  );
}
