/** Testdaten für die Spiele-Logik (nur in Tests benutzt) */
import type { ProverbRef, WordRef } from '@/content';

let n = 0;
export function word(p: Partial<WordRef> & Pick<WordRef, 'de' | 'gj'>): WordRef {
  n += 1;
  return {
    id: p.id ?? `test-${String(n).padStart(3, '0')}`,
    topicId: p.topicId ?? 'test',
    level: p.level ?? 1,
    pos: p.pos ?? 'nomen',
    st: p.st ?? p.gj,
    to: p.to ?? p.st ?? p.gj,
    example: { de: 'x', gj: 'x', st: 'x', to: 'x' },
    coach: 'x',
    ...p,
  } as WordRef;
}

export function proverb(p: Partial<ProverbRef> & Pick<ProverbRef, 'gj' | 'meaning'>): ProverbRef {
  n += 1;
  return {
    id: p.id ?? `test-p${n}`,
    topicId: p.topicId ?? 'test',
    st: p.st ?? p.gj,
    to: p.to ?? p.st ?? p.gj,
    literal: p.literal ?? 'x',
    ...p,
  } as ProverbRef;
}
