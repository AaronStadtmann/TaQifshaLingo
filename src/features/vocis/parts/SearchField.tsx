import { forwardRef } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/cn';

/** Suchfeld mit Lupe und Löschen-Knopf. 16px Schrift, damit iOS nicht zoomt. */
export const SearchField = forwardRef<
  HTMLInputElement,
  { value: string; onChange: (v: string) => void; label: string; placeholder?: string; className?: string; hint?: string }
>(function SearchField({ value, onChange, label, placeholder, className, hint }, ref) {
  return (
    <div className={cn('relative', className)}>
      <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" aria-hidden />
      <input
        ref={ref}
        type="search"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && value) {
            e.stopPropagation();
            onChange('');
          }
        }}
        className="h-12 w-full appearance-none rounded-2xl border border-line-strong bg-surface pl-12 pr-12 text-base text-ink shadow-[var(--shadow-card)] placeholder:text-ink-3 transition-colors duration-150 hover:border-ink-3 focus-visible:border-gj [&::-webkit-search-cancel-button]:hidden"
      />
      {hint && !value && (
        <kbd className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-md border border-line-strong px-1.5 text-xs font-bold text-ink-3 md:block">
          {hint}
        </kbd>
      )}
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Suche löschen"
          className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-ink-3 hover:bg-surface-2 hover:text-ink"
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
});
