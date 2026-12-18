import { describe, expect, it } from 'vitest';
import { dialectCandidate, dialectDeck, nextDialectQuestion } from './dialect';
import { word } from './fixtures';

describe('dialectCandidate', () => {
  it('nimmt nur Wörter mit verschiedener Gjakova- und Standard-Form', () => {
    expect(dialectCandidate(word({ de: 'Fleisch', gj: 'mish' }))).toBeNull();
    expect(dialectCandidate(word({ de: 'jetzt', gj: 'tash', st: 'tani' }))?.prompts).toEqual(['gj', 'st']);
  });

  it('nimmt Tosk dazu, wenn es anders ist', () => {
    expect(dialectCandidate(word({ de: 'Mädchen', gj: 'çikë', st: 'vajzë', to: 'çupë' }))?.prompts).toEqual(['gj', 'st', 'to']);
  });

  it('zeigt keine Form, die auch auf der anderen Seite gilt', () => {
    // „bukë“ ist auch eine Gjakova-Schreibweise: dann darf die Standard-Form nicht gezeigt werden
    expect(dialectCandidate(word({ de: 'Brot', gj: 'buk', st: 'bukë', alt: { gj: ['bukë'] } }))).toBeNull();
  });

  it('lässt Sprichwörter weg', () => {
    expect(dialectCandidate(word({ de: 'x', gj: 'Koha osht flori.', st: 'Koha është flori.', pos: 'sprichwort' }))).toBeNull();
  });
});

describe('dialectDeck / nextDialectQuestion', () => {
  const known = [word({ de: 'jetzt', gj: 'tash', st: 'tani' }), word({ de: 'hier', gj: 'qitu', st: 'këtu' })];
  const backup = Array.from({ length: 30 }, (_, i) => word({ de: `w${i}`, gj: `gj${i}`, st: `st${i}` }));

  it('füllt mit weiteren Wörtern auf, wenn zu wenige bekannt sind', () => {
    const deck = dialectDeck(known, backup, 12);
    expect(deck.slice(0, 2).map((c) => c.word.de)).toEqual(['jetzt', 'hier']);
    expect(deck.length).toBeGreaterThanOrEqual(12);
  });

  it('ordnet die gezeigte Form der richtigen Seite zu', () => {
    const deck = dialectDeck(known, backup, 2);
    let prev: string | undefined;
    for (let i = 0; i < 50; i++) {
      const q = nextDialectQuestion(deck, prev, i);
      expect(q.text).toBe(q.word[q.shown]);
      expect(q.side).toBe(q.shown === 'gj' ? 'gj' : 'st');
      expect(q.word.id).not.toBe(prev);
      prev = q.word.id;
    }
  });
});
