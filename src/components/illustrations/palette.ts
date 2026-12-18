/**
 * Farben der Illustrationen (Etappen-Banner, Coach Foffelli, App-Symbol).
 *
 * Ausnahme von der Regel „keine Hex-Farben in Komponenten“: Die Banner-Illustrationen
 * liegen in beiden Modi auf dem weinroten Etappen-Banner und brauchen deshalb feste Farben.
 * Alles, was auf normaler Fläche steht (Foffelli), nutzt die CSS-Variablen der Tokens.
 */
export const ART = {
  /** Koralle / Rosé: Hauptformen */
  rose: '#E7878F',
  /** dunkleres Rosé für Seitenflächen und Schatten auf Rosé */
  roseDeep: '#C9606F',
  /** helles Rosé */
  blush: '#F2B8BE',
  /** Creme (= brand-soft im Light Mode): helle Flächen, Linien */
  cream: '#FBE3E8',
  /** reines Weiß: Glanzpunkte */
  white: '#FFFFFF',
  /** Gold-Akzente (= gold-Token) */
  gold: '#F5B83D',
  /** dunkleres Gold für Holz und Kanten */
  goldDeep: '#C98A1E',
  /** tiefes Weinrot für Bodenschatten und Fugen */
  shade: '#2A0B16',
} as const;

/** Werte der Marken-Tokens im Light Mode (für statische Dateien wie favicon.svg und App-Symbole) */
export const BRAND_LIGHT = {
  brand: '#6B1E33',
  brandDeep: '#3E1020',
  brandInk: '#6B1E33',
  brandSoft: '#FBE3E8',
} as const;

/** Vierzackiger Funkel-Stern (wiederkehrendes Motiv in Banner und bei Foffelli) als Pfad */
export function sparklePath(cx: number, cy: number, r: number) {
  const k = r * 0.28;
  return `M${cx} ${cy - r} Q${cx + k} ${cy - k} ${cx + r} ${cy} Q${cx + k} ${cy + k} ${cx} ${cy + r} Q${cx - k} ${cy + k} ${cx - r} ${cy} Q${cx - k} ${cy - k} ${cx} ${cy - r} Z`;
}
