/**
 * Coach Foffelli: die Katze aus dem TaqifshaLingo-Logo (weinrot mit weißer Blesse und Brust).
 * PLATZHALTER: wird von der Design-Arbeit durch die endgültige Figur ersetzt. Die Props bleiben gleich.
 */
export type FoffelliMood = 'happy' | 'thinking' | 'sad' | 'cheer' | 'sleep' | 'wave';

export function Foffelli({ mood = 'happy', size = 64, className }: { mood?: FoffelliMood; size?: number; className?: string }) {
  const closed = mood === 'sleep' || mood === 'cheer';
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} role="img" aria-label="Coach Foffelli">
      <path d="M14 20 L18 6 L28 16 Z M50 20 L46 6 L36 16 Z" fill="var(--brand)" />
      <ellipse cx="32" cy="30" rx="19" ry="16" fill="var(--brand)" />
      <path d="M32 18 C29 24 25 30 24 38 L40 38 C39 30 35 24 32 18 Z" fill="#fff" />
      <ellipse cx="32" cy="52" rx="14" ry="10" fill="var(--brand)" />
      <ellipse cx="32" cy="54" rx="7" ry="7" fill="#fff" />
      {closed ? (
        <>
          <path d="M22 28 q3 -3 6 0" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M36 28 q3 -3 6 0" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="25" cy="28" r="2.6" fill="#fff" />
          <circle cx="39" cy="28" r="2.6" fill="#fff" />
        </>
      )}
      <ellipse cx="32" cy="33" rx="2.2" ry="1.6" fill="var(--brand-deep)" />
      <path d={mood === 'sad' ? 'M28 38 q4 -3 8 0' : 'M28 36 q4 3 8 0'} stroke="var(--brand-deep)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}
