/**
 * Zusätzliche Qualitätsprüfungen über das Schema hinaus.
 * Fehler brechen den Build ab, Hinweise (warnings) nicht.
 */
import type { Topic } from './schema';

export interface QualityReport {
  errors: string[];
  warnings: string[];
}

const PLACEHOLDER = /^(=|-|–|\?|tbd|todo|\.\.\.)$/i;

export function checkTopicQuality(t: Topic): QualityReport {
  const errors: string[] = [];
  const warnings: string[] = [];

  const seen = new Set<string>();
  const dup = (kind: string, id: string) => {
    if (seen.has(id)) errors.push(`${kind}-ID doppelt: ${id}`);
    seen.add(id);
  };

  for (const w of t.words) {
    dup('Wort', w.id);
    if (!w.id.startsWith(`${t.id}-`)) errors.push(`Wort-ID ${w.id} muss mit „${t.id}-“ beginnen`);
    for (const k of ['gj', 'st', 'to'] as const) {
      if (PLACEHOLDER.test(w[k])) errors.push(`${w.id}: Platzhalter „${w[k]}“ statt voller Form in ${k}`);
    }
    if (/\bduke\b/i.test(w.gj) || /\bduke\b/i.test(w.example.gj))
      warnings.push(`${w.id}: „duke“ in der Gjakova-Form, gegisch ist „tue“`);
    if (/\bdo të\b/i.test(w.example.gj))
      warnings.push(`${w.id}: „do të“ im gegischen Beispiel, Zukunft in Gjakova ist „kam me …“`);
  }
  for (const s of t.sentences) {
    dup('Satz', s.id);
    if (/\bduke\b/i.test(s.gj)) warnings.push(`${s.id}: „duke“ im gegischen Satz, gegisch ist „tue“`);
  }
  for (const c of t.cloze) dup('Lückentext', c.id);
  if (t.proverbs) for (const p of t.proverbs) dup('Sprichwort', p.id);

  const youLines = t.dialog.lines.filter((l) => l.you).length;
  if (youLines < 2) errors.push(`Dialog braucht mindestens 2 Zeilen mit "you": true (hat ${youLines})`);

  if (t.words.length < 25) warnings.push(`nur ${t.words.length} Wörter, Ziel sind etwa 30`);
  if (t.level === 2 && !t.reading) warnings.push('Niveau 2 sollte einen Lesetext (reading) haben');
  if (t.level === 2 && !t.discussion?.length) warnings.push('Niveau 2 sollte Diskussionsfragen haben');

  const sameGjSt = t.words.filter((w) => w.gj === w.st).length;
  if (sameGjSt / t.words.length > 0.85)
    warnings.push(`bei ${sameGjSt} von ${t.words.length} Wörtern sind Gjakova und Standard gleich, bitte prüfen`);

  return { errors, warnings };
}
