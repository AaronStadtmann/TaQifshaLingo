import { Outlet, useLocation } from 'react-router';
import { useEffect } from 'react';
import { Header } from './Header';
import { BottomNav } from './BottomNav';

/** Rahmen für die fünf Reiter: Kopfzeile oben, Inhalt, Reiter-Leiste unten */
export function AppShell() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return (
    <div className="min-h-dvh">
      <Header />
      <main className="mx-auto max-w-[1200px] px-4 pb-[calc(96px+env(safe-area-inset-bottom))] pt-6 sm:px-6 sm:pt-10">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}

/** Rahmen für Vollbild-Ansichten (Lektion, Wiederholung, Spiel): ohne Kopfzeile und Reiter */
export function FullscreenShell() {
  return (
    <div className="min-h-dvh bg-bg pt-safe">
      <Outlet />
    </div>
  );
}
