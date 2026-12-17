/**
 * Buchstaben-Zerlegung für den Wortbaumeister.
 * Albanische Digraphe (dh, gj, ll, nj, rr, sh, th, xh, zh) sind EIN Buchstabe des Alphabets
 * und werden deshalb eine Kachel. ë und ç sind eigene Buchstaben und eigene Kacheln.
 * Leerzeichen und Satzzeichen sind feste Zeichen (keine Kachel).
 */
import type { DialectKey } from '@/content/schema';
import type { WordRef } from '@/content';
import { fold } from '@/lib/text';
import { shuffle } from '@/lib/random';

export const DIGRAPHS = ['dh', 'gj', 'll', 'nj', 'rr', 'sh', 'th', 'xh', 'zh'] as const;
const DIGRAPH_SET = new Set<string>(DIGRAPHS);

export interface LetterUnit {
  text: string;
  /** true = Leerzeichen, Apostroph, Satzzeichen: steht schon da, keine Kachel */
  fixed: boolean;
}

export function splitLetters(word: string): LetterUnit[] {
  const s = word.normalize('NFC').toLowerCase().trim().replace(/\s+/g, ' ');
  const out: LetterUnit[] = [];
  let i = 0;
  while (i < s.length) {
    const two = s.slice(i, i + 2);
    if (DIGRAPH_SET.has(two)) {
      out.push({ text: two, fixed: false });
      i += 2;
      continue;
    }
    const ch = s[i];
    out.push({ text: ch, fixed: !/\p{L}/u.test(ch) });
    i += 1;
  }
  // Satzzeichen am Ende (z. B. „?“) braucht man zum Bauen nicht
  while (out.length && out[out.length - 1].fixed) out.pop();
  return out;
}

export interface Tile {
  id: number;
  text: string;
}

/** Kacheln gemischt; nie genau in der richtigen Reihenfolge (sofern möglich) */
export function makeTiles(units: readonly LetterUnit[]): Tile[] {
  const tiles = units.filter((u) => !u.fixed).map((u, i) => ({ id: i, text: u.text }));
  const solved = tiles.map((t) => t.text).join('|');
  let mixed = shuffle(tiles);
  for (let tries = 0; tries < 8 && tiles.length > 1 && mixed.map((t) => t.text).join('|') === solved; tries++) {
    mixed = shuffle(tiles);
  }
  return mixed;
}

export function tileCount(units: readonly LetterUnit[]): number {
  return units.filter((u) => !u.fixed).length;
}

/** Eignet sich das Wort zum Bauen? 3 bis 12 Kacheln, nur Buchstaben, Leerzeichen und Apostroph */
export function isBuildable(form: string): boolean {
  const units = splitLetters(form);
  const n = tileCount(units);
  if (n < 3 || n > 12) return false;
  return units.every((u) => !u.fixed || u.text === ' ' || u.text === "'" || u.text === '’');
}

/** Einzelwörter (keine Leerzeichen) mit 3 bis 9 Kacheln sind am schönsten */
function isNice(form: string): boolean {
  const units = splitLetters(form);
  const n = tileCount(units);
  return units.every((u) => !u.fixed) && n >= 3 && n <= 9;
}

/** Wörter für eine Runde Wortbaumeister: erst schöne Einzelwörter, dann auch kurze Ausdrücke */
export function pickBuildWords(
  primary: readonly WordRef[],
  backup: readonly WordRef[],
  n: number,
  dialect: DialectKey,
): WordRef[] {
  const seen = new Set<string>();
  const out: WordRef[] = [];
  const passes: [readonly WordRef[], (f: string) => boolean][] = [
    [primary, isNice],
    [backup, isNice],
    [primary, isBuildable],
    [backup, isBuildable],
  ];
  for (const [list, test] of passes) {
    for (const w of shuffle(list)) {
      if (out.length >= n) return out;
      const key = fold(w[dialect]);
      if (seen.has(key) || seen.has(`de:${fold(w.de)}`) || !test(w[dialect])) continue;
      seen.add(key);
      seen.add(`de:${fold(w.de)}`);
      out.push(w);
    }
  }
  return out;
}

/** Was getippte Taste → welche freie Kachel? Erst exakte Buchstaben, sonst ein Digraph mit diesem Anfang. */
export function tileForKey(key: string, free: readonly Tile[]): Tile | undefined {
  const k = key.toLowerCase();
  return free.find((t) => t.text === k) ?? free.find((t) => t.text.length === 2 && t.text[0] === k);
}
