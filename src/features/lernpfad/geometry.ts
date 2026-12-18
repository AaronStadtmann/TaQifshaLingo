/**
 * Geometrie des Zickzack-Pfads (reine Funktionen, getestet).
 * Alle Maße in px innerhalb einer Pfad-Spalte von PATH_W Breite.
 */
export const PATH_W = 340;
export const NODE = 80;
/** Abstand zwischen zwei Themen-Knoten (Mitte zu Mitte) */
export const STEP = 184;
/** Mitte des ersten Knotens von oben */
export const TOP = 56;

export interface Point {
  x: number;
  y: number;
}

/** Waagerechte Mitte des i-ten Knotens: schwingt sanft zwischen 52 und 112 */
export function nodeX(i: number): number {
  return 52 + Math.round(Math.sin(i * 1.15) * 30 + 30);
}

export function nodePoint(i: number): Point {
  return { x: nodeX(i), y: TOP + i * STEP };
}

/** Gesamthöhe der Pfad-Spalte für n Themen */
export function pathHeight(n: number): number {
  return TOP + Math.max(0, n - 1) * STEP + NODE / 2 + 110;
}

/** Mitte zwischen Knoten i und i+1 (dort sitzen die kleinen Grammatik-/Kultur-Knoten) */
export function midPoint(i: number): Point {
  const a = nodePoint(i);
  const b = nodePoint(i + 1);
  return { x: Math.round((a.x + b.x) / 2), y: Math.round((a.y + b.y) / 2) };
}

/** Ort der kleinen Knoten nach dem letzten Thema (kein Nachfolger): unterhalb des Knotens */
export function tailPoint(i: number): Point {
  const a = nodePoint(i);
  return { x: a.x, y: a.y + STEP / 2 };
}

/** SVG-Pfad (gestrichelt gezeichnet) durch alle Knoten, S-Kurven mit senkrechten Tangenten */
export function pathD(n: number): string {
  if (n < 2) return '';
  let d = '';
  for (let i = 0; i < n; i++) {
    const p = nodePoint(i);
    if (i === 0) d += `M ${p.x} ${p.y}`;
    else {
      const q = nodePoint(i - 1);
      const k = (p.y - q.y) / 2;
      d += ` C ${q.x} ${q.y + k} ${p.x} ${p.y - k} ${p.x} ${p.y}`;
    }
  }
  return d;
}
