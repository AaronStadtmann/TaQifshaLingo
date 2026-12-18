/**
 * Auf welchem Gerät läuft die App? Für die Anleitung „Auf den Home-Bildschirm“.
 */
export type Platform = 'ios' | 'mac' | 'windows' | 'other';

export function detectPlatform(userAgent: string, maxTouchPoints = 0): Platform {
  if (/iPhone|iPad|iPod/i.test(userAgent)) return 'ios';
  // iPadOS meldet sich als Mac, hat aber einen Touchscreen
  if (/Macintosh/i.test(userAgent) && maxTouchPoints > 1) return 'ios';
  if (/Macintosh|Mac OS X/i.test(userAgent)) return 'mac';
  if (/Windows/i.test(userAgent)) return 'windows';
  return 'other';
}

export function currentPlatform(): Platform {
  if (typeof navigator === 'undefined') return 'other';
  return detectPlatform(navigator.userAgent, navigator.maxTouchPoints ?? 0);
}

/** Läuft die App schon als installierte App (vom Home-Bildschirm / aus dem Dock)? */
export function isInstalled(): boolean {
  try {
    const nav = navigator as Navigator & { standalone?: boolean };
    return nav.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  } catch {
    return false;
  }
}

/** Vollbild-Ansichten (Lektion, Test, Wiederholung, Spiel, Lesen): dort nie dazwischenfunken */
const FULLSCREEN = /^#?\/?(lektion|test|wiederholung|spiel|lesen)(\/|\?|$)/;

export function isFullscreenRoute(hash: string): boolean {
  return FULLSCREEN.test(hash);
}
