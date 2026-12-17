/**
 * Liest CHANGELOG.md („Was ist neu“) in eine einfache Liste.
 * Verstanden werden nur `## Überschriften` (eine pro Version) und `- Punkte`.
 * Alles andere (Titel, Einleitung) wird übersprungen, damit Entwickler-Hinweise nicht in der App landen.
 */

export interface ChangelogEntry {
  /** ganze Überschrift ohne `## ` */
  heading: string;
  /** z. B. "0.1.0" (ohne v), falls in der Überschrift erkennbar */
  version?: string;
  /** Titel ohne Version und Datum, z. B. "Grundgerüst" */
  title: string;
  /** Datum wie in der Datei, z. B. "17.12.2026" */
  date?: string;
  items: string[];
}

const VERSION_RE = /\bv?(\d+\.\d+\.\d+)\b/;
const DATE_RE = /\(?\s*(\d{1,2}\.\d{1,2}\.\d{4})\s*\)?/;
const BULLET_RE = /^\s*[-*]\s+(.*)$/;

export function parseChangelog(md: string): ChangelogEntry[] {
  const entries: ChangelogEntry[] = [];
  let current: ChangelogEntry | null = null;
  let lastItemOpen = false;

  for (const raw of md.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trimEnd();
    if (/^##\s+/.test(line) && !/^###/.test(line)) {
      const heading = line.replace(/^##\s+/, '').trim();
      const version = heading.match(VERSION_RE)?.[1];
      const date = heading.match(DATE_RE)?.[1];
      const title = heading
        .replace(VERSION_RE, '')
        .replace(DATE_RE, '')
        .replace(/^[\s–—\-:·|]+|[\s–—\-:·|]+$/g, '')
        .trim();
      current = { heading, version, title: title || heading, date, items: [] };
      entries.push(current);
      lastItemOpen = false;
      continue;
    }
    if (!current) continue;
    const bullet = line.match(BULLET_RE);
    if (bullet) {
      const text = bullet[1].trim();
      if (text) {
        current.items.push(text);
        lastItemOpen = true;
      }
      continue;
    }
    if (!line.trim()) {
      lastItemOpen = false;
      continue;
    }
    // eingerückte Folgezeile eines Punktes
    if (lastItemOpen && /^\s+\S/.test(raw)) {
      current.items[current.items.length - 1] += ` ${line.trim()}`;
    }
  }
  return entries;
}

/** Einfache Inline-Formatierung: **fett** und `code` */
export type InlinePart = { text: string; kind: 'text' | 'bold' | 'code' };

export function parseInline(s: string): InlinePart[] {
  const out: InlinePart[] = [];
  const re = /\*\*(.+?)\*\*|`([^`]+)`/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push({ text: s.slice(last, m.index), kind: 'text' });
    if (m[1] !== undefined) out.push({ text: m[1], kind: 'bold' });
    else out.push({ text: m[2], kind: 'code' });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ text: s.slice(last), kind: 'text' });
  return out;
}

/** Vergleicht "1.2.0" mit "1.10.0" (negativ, 0, positiv). Unbekannte Teile zählen als 0. */
export function compareVersions(a: string, b: string): number {
  const pa = a.replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

export function findEntry(entries: ChangelogEntry[], version: string): ChangelogEntry | undefined {
  const v = version.replace(/^v/, '');
  return entries.find((e) => e.version === v);
}

/**
 * Soll „Neu in vX“ erscheinen?
 * - noch nie gesehen und noch kein Fortschritt → nein (ganz neu, das Willkommen reicht)
 * - gleiche oder ältere Version (z. B. alte Kopie geöffnet) → nein
 */
export function shouldAnnounce(current: string, lastSeen: string | undefined, hasProgress: boolean): boolean {
  if (!lastSeen) return hasProgress;
  return compareVersions(current, lastSeen) > 0;
}
