import { NavLink } from 'react-router';
import { Route, Layers, Gamepad2, BookOpen, User } from 'lucide-react';
import { useDueCount } from '@/state/selectors';
import { cn } from '@/lib/cn';

const TABS = [
  { to: '/', label: 'Lernpfad', icon: Route, end: true },
  { to: '/karteikarten', label: 'Karteikarten', icon: Layers },
  { to: '/spiele', label: 'Spiele', icon: Gamepad2 },
  { to: '/vocis', label: 'Vocis', icon: BookOpen },
  { to: '/profil', label: 'Profil', icon: User },
];

/** Untere Leiste mit fünf Reitern wie in Aarons Entwurf. Aktiver Reiter: weiche rosa Pille. */
export function BottomNav() {
  const due = useDueCount();
  return (
    <nav aria-label="Hauptnavigation" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/92 pb-safe backdrop-blur-md">
      <ul className="mx-auto grid max-w-[900px] grid-cols-5 gap-1 px-2 py-1.5 sm:gap-3 sm:px-6 sm:py-2">
        {TABS.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'relative flex h-14 flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-bold transition-colors sm:h-[60px] sm:text-[13px]',
                  isActive ? 'bg-brand-soft text-brand-soft-ink' : 'text-ink-2 hover:bg-surface-2 hover:text-ink',
                )
              }
            >
              <Icon size={22} strokeWidth={1.9} aria-hidden />
              <span className="truncate">{label}</span>
              {to === '/karteikarten' && due > 0 && (
                <span className="absolute right-[18%] top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gj px-1 text-[10px] font-extrabold text-white tabular">
                  {due > 99 ? '99+' : due}
                </span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
