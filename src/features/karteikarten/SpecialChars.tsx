/**
 * Leiste mit den Sonderzeichen ë und ç (auf dem Handy fehlen sie oft auf der Tastatur).
 * Ein Tipp fügt das Zeichen an der Cursor-Position ein, das Eingabefeld behält den Fokus.
 */
/** Groß- und Kleinschreibung zählt bei der Prüfung nicht, darum reichen die kleinen Zeichen. */
const CHARS = ['ë', 'ç'] as const;

export function SpecialChars({ onInsert, disabled }: { onInsert: (ch: string) => void; disabled?: boolean }) {
  const keepFocus = (e: { preventDefault: () => void }) => e.preventDefault();
  return (
    <div role="group" aria-label="Sonderzeichen einfügen" className="mt-2.5 flex flex-wrap gap-2">
      {CHARS.map((ch) => (
        <button
          key={ch}
          type="button"
          lang="sq"
          disabled={disabled}
          onPointerDown={keepFocus}
          onMouseDown={keepFocus}
          onClick={() => onInsert(ch)}
          aria-label={`${ch} einfügen`}
          className="grid h-11 min-w-14 place-items-center rounded-xl border border-line-strong bg-surface px-3 text-lg font-bold text-ink shadow-[0_2px_0_var(--line-strong)] transition-[transform,box-shadow,background-color] duration-100 hover:bg-surface-2 active:translate-y-[2px] active:shadow-none disabled:pointer-events-none disabled:opacity-45"
        >
          {ch}
        </button>
      ))}
    </div>
  );
}
