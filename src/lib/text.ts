/** Textwerkzeuge für den Antwortvergleich und die Suche. */

/** Kleinbuchstaben, typografische Zeichen vereinheitlichen, Satzzeichen weg, Leerzeichen zusammenfassen. */
export function clean(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFC')
    .replace(/[’‘`´]/g, "'")
    .replace(/[“”„«»"]/g, '')
    .replace(/[.,!?;:¿¡()\-–—…]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Zusätzlich: ë → e, ç → c, Zirkumflex und andere Akzente weg (für Tippen ohne Sonderzeichen). */
export function fold(s: string): string {
  return clean(s)
    .replace(/ë/g, 'e')
    .replace(/ç/g, 'c')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/'/g, '');
}

/** Zusätzlich: unbetontes End-e / End-ë jedes Wortes weg (shumë ~ shum). */
export function foldLoose(s: string): string {
  return fold(s)
    .split(' ')
    .map((w) => (w.length > 3 ? w.replace(/e$/, '') : w))
    .join(' ');
}

/** Levenshtein-Abstand (für „fast richtig“ bei Tippfehlern) */
export function distance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

/** Suchtext für Volltextsuche: ohne Sonderzeichen, damit „caj“ auch „çaj“ findet */
export function searchKey(...parts: (string | undefined)[]): string {
  return fold(parts.filter(Boolean).join(' '));
}

/** Teilt Text in Wörter für Satzbau-Kacheln (Satzzeichen bleiben am Wort) */
export function tokenize(sentence: string): string[] {
  return sentence.split(/\s+/).filter(Boolean);
}

/** Einfaches **fett** in Text → Segmente */
export function parseBold(s: string): { text: string; bold: boolean }[] {
  const out: { text: string; bold: boolean }[] = [];
  const re = /\*\*(.+?)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push({ text: s.slice(last, m.index), bold: false });
    out.push({ text: m[1], bold: true });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ text: s.slice(last), bold: false });
  return out;
}
