import { createHashRouter, RouterProvider } from 'react-router';
import { AppShell, FullscreenShell } from '@/components/layout/AppShell';
import { Toasts } from '@/components/layout/Toasts';
import { useThemeEffect } from '@/hooks/useThemeEffect';
import { useApp } from '@/state/store';
import { LernpfadPage } from '@/features/lernpfad/LernpfadPage';
import { KarteikartenPage } from '@/features/karteikarten/KarteikartenPage';
import { ReviewSession } from '@/features/karteikarten/ReviewSession';
import { SpielePage } from '@/features/spiele/SpielePage';
import { GamePage } from '@/features/spiele/GamePage';
import { VocisPage } from '@/features/vocis/VocisPage';
import { ProfilPage } from '@/features/profil/ProfilPage';
import { Onboarding } from '@/features/profil/Onboarding';
import { WhatsNew } from '@/features/profil/WhatsNew';
import { LessonPage } from '@/features/lektion/LessonPage';
import { ReadingPage } from '@/features/lesen/ReadingPage';
import { Foffelli } from '@/components/coach/Foffelli';
import { UpdateBanner } from '@/components/layout/UpdateBanner';

/**
 * Routen (Hash-Routing, damit die App auch als einzelne Datei und in Vorschauen läuft):
 *   /                      Lernpfad
 *   /karteikarten          Karteikarten-Übersicht
 *   /spiele                Spiele-Übersicht
 *   /vocis, /vocis/:topicId  Vokabeltabellen
 *   /profil, /profil/:section  Profil (einstellungen | abzeichen | versionen | sicherung)
 *   /lektion/:topicId/:lesson  Lektion (Vollbild), lesson = 0..4
 *   /test/:topicId         Einstufungstest (Vollbild)
 *   /wiederholung?deck=…   Karteikarten-Wiederholung (Vollbild)
 *   /spiel/:gameId         Spiel (Vollbild)
 *   /lesen/:topicId/:kind  Grammatik-, Kultur- oder Lesetext-Karte (Vollbild)
 */
const router = createHashRouter([
  {
    element: <AppShell />,
    children: [
      { index: true, element: <LernpfadPage /> },
      { path: 'karteikarten', element: <KarteikartenPage /> },
      { path: 'spiele', element: <SpielePage /> },
      { path: 'vocis', element: <VocisPage /> },
      { path: 'vocis/:topicId', element: <VocisPage /> },
      { path: 'profil', element: <ProfilPage /> },
      { path: 'profil/:section', element: <ProfilPage /> },
    ],
  },
  {
    element: <FullscreenShell />,
    children: [
      { path: 'lektion/:topicId/:lesson', element: <LessonPage /> },
      { path: 'test/:topicId', element: <LessonPage /> },
      { path: 'wiederholung', element: <ReviewSession /> },
      { path: 'spiel/:gameId', element: <GamePage /> },
      { path: 'lesen/:topicId/:kind', element: <ReadingPage /> },
    ],
  },
  { path: '*', element: <AppShell /> },
]);

export default function App() {
  useThemeEffect();
  const hydrated = useApp((s) => s.hydrated);
  const onboardingDone = useApp((s) => s.settings.onboardingDone);
  if (!hydrated) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <Foffelli size={72} mood="sleep" />
      </div>
    );
  }
  return (
    <>
      <RouterProvider router={router} />
      {!onboardingDone && <Onboarding />}
      {onboardingDone && <WhatsNew />}
      <Toasts />
      <UpdateBanner />
    </>
  );
}
