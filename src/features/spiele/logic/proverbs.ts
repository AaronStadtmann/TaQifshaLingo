/**
 * Sprichwort-Puzzle: Sprichwort in 2 bis 4 Teile zerlegen (an Kommas, sonst in Wortgruppen)
 * und Bedeutungen als Auswahl anbieten.
 */
import type { ProverbRef } from '@/content';
import type { DialectKey } from '@/content/schema';
import { fold } from '@/lib/text';
import { shuffle } from '@/lib/random';

const words = (s: string) => s.split(' ').filter(Boolean);

/** Wie viele Teile bei n Wörtern ohne Komma? */
export function partsForWordCount(n: number): number {
  if (n <= 1) return 1;
  if (n <= 5) return 2;
  if (n <= 8) return 3;
  return 4;
}

/** n Wörter möglichst gleichmäßig auf k Gruppen verteilen (vordere Gruppen bekommen den Rest) */
export function groupWords(list: readonly string[], k: number): string[] {
  const parts = Math.max(1, Math.min(k, list.length));
  const base = Math.floor(list.length / parts);
  let extra = list.length % parts;
  const out: string[] = [];
  let i = 0;
  for (let p = 0; p < parts; p++) {
    const size = base + (extra > 0 ? 1 : 0);
    if (extra > 0) extra--;
    out.push(list.slice(i, i + size).join(' '));
    i += size;
  }
  return out;
}

export function splitProverb(text: string, maxParts = 4): string[] {
  const t = text.trim().replace(/\s+/g, ' ');
  const total = words(t).length;
  if (total <= 1) return [t];

  // 1. An Kommas, Semikolons und Gedankenstrichen trennen (Zeichen bleiben am Teil davor)
  let pieces = t
    .split(/(?<=[,;:])\s+|\s+(?=[–—]\s)/)
    .map((p) => p.trim())
    .filter(Boolean);

  // Zu viele Teile: die kürzesten Nachbarn zusammenlegen
  while (pieces.length > maxParts) {
    let best = 0;
    let bestLen = Infinity;
    for (let i = 0; i < pieces.length - 1; i++) {
      const len = words(pieces[i]).length + words(pieces[i + 1]).length;
      if (len < bestLen) {
        bestLen = len;
        best = i;
      }
    }
    pieces = [...pieces.slice(0, best), `${pieces[best]} ${pieces[best + 1]}`, ...pieces.slice(best + 2)];
  }

  // 2. Kein Komma: in Wortgruppen teilen
  if (pieces.length < 2) return groupWords(words(t), partsForWordCount(total));

  // 3. Lange Sprichwörter mit nur zwei Teilen: den längsten Teil noch einmal teilen
  if (pieces.length === 2 && total >= 8 && maxParts >= 3) {
    const longest = words(pieces[0]).length >= words(pieces[1]).length ? 0 : 1;
    const w = words(pieces[longest]);
    if (w.length >= 4) {
      const split = groupWords(w, 2);
      pieces = longest === 0 ? [...split, pieces[1]] : [pieces[0], ...split];
    }
  }
  return pieces;
}

/** Kann man die Teile eindeutig ordnen? (zwei gleiche Teile werden beim Prüfen per Text verglichen) */
export function isPuzzle(parts: readonly string[]): boolean {
  return parts.length >= 2;
}

/** Gleiches Sprichwort (steht manchmal in zwei Themen)? */
function sameProverb(a: ProverbRef, b: ProverbRef): boolean {
  return a.id === b.id || fold(a.gj) === fold(b.gj) || fold(a.st) === fold(b.st);
}

/**
 * Sprichwörter für eine Runde: verschieden (auch über Themen hinweg), in der eingestellten Form
 * mindestens zwei Teile.
 */
export function pickProverbs(all: readonly ProverbRef[], n: number, dialect: DialectKey): ProverbRef[] {
  const out: ProverbRef[] = [];
  for (const p of shuffle(all)) {
    if (out.length >= n) break;
    if (out.some((q) => sameProverb(p, q))) continue;
    if (!isPuzzle(splitProverb(p[dialect]))) continue;
    out.push(p);
  }
  return out;
}

/** Wie viele verschiedene Sprichwörter gibt es? */
export function distinctProverbCount(all: readonly ProverbRef[]): number {
  const out: ProverbRef[] = [];
  for (const p of all) if (!out.some((q) => sameProverb(p, q))) out.push(p);
  return out.length;
}

/**
 * Bedeutungen zur Auswahl: richtige + bis zu n-1 andere, gemischt.
 * Andere Bedeutungen desselben Sprichworts (aus einem anderen Thema) sind keine falschen Antworten.
 */
export function meaningOptions(target: ProverbRef, all: readonly ProverbRef[], n = 3): string[] {
  const seen = new Set([fold(target.meaning)]);
  const others: string[] = [];
  for (const p of shuffle(all)) {
    if (others.length >= n - 1) break;
    const k = fold(p.meaning);
    if (sameProverb(p, target) || seen.has(k)) continue;
    seen.add(k);
    others.push(p.meaning);
  }
  return shuffle([target.meaning, ...others]);
}

/** Punkte für ein Sprichwort: 5 für fehlerfreie Reihenfolge, 5 für die richtige Bedeutung */
export function proverbPoints(orderMistakes: number, meaningRight: boolean): number {
  return (orderMistakes === 0 ? 5 : 0) + (meaningRight ? 5 : 0);
}
