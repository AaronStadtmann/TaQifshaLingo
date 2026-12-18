/** Zufallshilfen mit austauschbarer Quelle (in Tests mit festem Startwert, damit sie wiederholbar sind). */

export type Rand = () => number;

/** Kleiner, schneller Zufallsgenerator mit Startwert (mulberry32) */
export function seeded(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleWith<T>(arr: readonly T[], rand: Rand): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pickN<T>(arr: readonly T[], n: number, rand: Rand): T[] {
  return shuffleWith(arr, rand).slice(0, Math.max(0, n));
}

/** Mischt so, dass die Reihenfolge möglichst nicht der Ausgangsreihenfolge entspricht (für Kacheln). */
export function shuffleAway<T>(arr: readonly T[], rand: Rand, same: (a: T[], b: readonly T[]) => boolean): T[] {
  let out = shuffleWith(arr, rand);
  for (let i = 0; i < 6 && arr.length > 1 && same(out, arr); i++) out = shuffleWith(arr, rand);
  return out;
}

/** Teilt n Elemente in Gruppen von etwa `size` (keine Gruppe mit nur einem Element, wenn es sich vermeiden lässt). */
export function chunk<T>(arr: readonly T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  if (out.length > 1 && out[out.length - 1].length === 1) {
    const last = out.pop()!;
    out[out.length - 1].push(...last);
  }
  return out;
}

/** Verteilt `total` auf Gruppen proportional zu ihrer Größe, mindestens 1 je Gruppe, höchstens die Gruppengröße. */
export function distribute(total: number, sizes: number[]): number[] {
  if (!sizes.length) return [];
  const sum = sizes.reduce((a, b) => a + b, 0);
  const out = sizes.map((s) => Math.min(s, Math.max(1, Math.floor((total * s) / Math.max(1, sum)))));
  let rest = total - out.reduce((a, b) => a + b, 0);
  for (let i = 0; rest > 0 && i < sizes.length * 4; i++) {
    const k = i % sizes.length;
    if (out[k] < sizes[k]) {
      out[k]++;
      rest--;
    }
  }
  return out;
}
