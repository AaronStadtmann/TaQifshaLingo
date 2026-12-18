/**
 * Hinweis „Neu in vX“ (steht außerhalb des Routers, darum ein normaler Link): erscheint einmal pro neuer Version (lastSeenVersion), nicht beim allerersten Start.
 * Wird in App.tsx eingehängt.
 */
import { useState } from 'react';
import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';
import { Foffelli } from '@/components/coach/Foffelli';
import { useApp } from '@/state/store';
import { findEntry, shouldAnnounce } from './changelog';
import { Inline } from './VersionsSection';
import { APP_VERSION, CHANGELOG } from './version';

export function WhatsNew() {
  const lastSeen = useApp((s) => s.lastSeenVersion);
  const setLastSeen = useApp((s) => s.setLastSeenVersion);
  const onboardingDone = useApp((s) => s.settings.onboardingDone);
  const hasProgress = useApp((s) => s.xpTotal > 0 || Object.keys(s.units).length > 0);
  const [closed, setClosed] = useState(false);

  const entry = findEntry(CHANGELOG, APP_VERSION);
  const announce = !!entry && shouldAnnounce(APP_VERSION, lastSeen, hasProgress);

  // Ganz neue Nutzer: Version still merken, damit sie später nur echte Neuerungen sehen
  if (onboardingDone && !lastSeen && !hasProgress && lastSeen !== APP_VERSION) {
    queueMicrotask(() => setLastSeen(APP_VERSION));
  }

  const open = onboardingDone && announce && !closed;
  const close = () => {
    setClosed(true);
    setLastSeen(APP_VERSION);
  };

  return (
    <Sheet
      open={open}
      onClose={close}
      title={`Neu in Version ${APP_VERSION}`}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <a
            href="#/profil/versionen"
            onClick={close}
            className="inline-flex h-11 items-center rounded-xl px-2 text-sm font-bold text-brand-soft-ink underline underline-offset-2"
          >
            Alle Versionen
          </a>
          <Button onClick={close}>Alles klar</Button>
        </div>
      }
    >
      <div className="flex items-start gap-4">
        <Foffelli mood="cheer" size={56} className="shrink-0" />
        <div>
          {entry?.title && <p className="font-extrabold text-ink">{entry.title}</p>}
          <ul className="mt-2 flex flex-col gap-1.5 text-[14.5px] leading-snug text-ink-2">
            {entry?.items.map((it, i) => (
              <li key={i} className="flex gap-2.5">
                <span aria-hidden className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-line-strong" />
                <span>
                  <Inline text={it} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Sheet>
  );
}
