/**
 * Abschnitte im Profil und welche Adressen (/profil/:section) dorthin führen.
 */
export const SECTION_IDS = [
  'statistik',
  'serie',
  'abzeichen',
  'einstellungen',
  'erinnerung',
  'sicherung',
  'versionen',
  'inhalte',
  'ueber',
  'gefahrenzone',
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

/** andere Schreibweisen, die auch zum richtigen Abschnitt führen */
const ALIASES: Record<string, SectionId> = {
  settings: 'einstellungen',
  badges: 'abzeichen',
  backup: 'sicherung',
  export: 'sicherung',
  version: 'versionen',
  neu: 'versionen',
  streak: 'serie',
  frostschutz: 'serie',
  stats: 'statistik',
  about: 'ueber',
  'über': 'ueber',
  zuruecksetzen: 'gefahrenzone',
  reset: 'gefahrenzone',
};

/** „/profil/Einstellungen“ → „einstellungen“; Unbekanntes → undefined (dann bleibt die Seite oben) */
export function resolveSection(param: string | undefined): SectionId | undefined {
  if (!param) return undefined;
  let key = param;
  try {
    key = decodeURIComponent(param);
  } catch {
    /* kaputte Kodierung: so nehmen, wie es ist */
  }
  key = key.trim().toLowerCase();
  if ((SECTION_IDS as readonly string[]).includes(key)) return key as SectionId;
  return ALIASES[key];
}
