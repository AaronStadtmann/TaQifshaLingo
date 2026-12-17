import { describe, expect, it } from 'vitest';
import { buildWordPool, Deck, isGameWord, pickDistinct, pickOptions, startedTopics } from './pool';
import { word } from './fixtures';

const essen = Array.from({ length: 10 }, (_, i) => word({ de: `Essen ${i}`, gj: `ha${i}`, topicId: 'essen' }));
const gruss = Array.from({ length: 10 }, (_, i) => word({ de: `Gruß ${i}`, gj: `tung${i}`, topicId: 'begruessung' }));
const charakter = Array.from({ length: 10 }, (_, i) => word({ de: `Art ${i}`, gj: `karakter${i}`, topicId: 'charakter' }));
const all = [...essen, ...gruss, ...charakter];

describe('isGameWord', () => {
  it('lässt Sprichwörter, Redewendungen und lange Formen weg', () => {
    expect(isGameWord(word({ de: 'x', gj: 'buk' }), 'gj')).toBe(true);
    expect(isGameWord(word({ de: 'x', gj: 'Koha osht flori.', pos: 'sprichwort' }), 'gj')).toBe(false);
    expect(isGameWord(word({ de: 'x', gj: 'me ra n’dashni', pos: 'redewendung' }), 'gj')).toBe(false);
    expect(isGameWord(word({ de: 'x', gj: 'a'.repeat(23) }), 'gj')).toBe(false);
    expect(isGameWord(word({ de: 'y'.repeat(29), gj: 'buk' }), 'gj')).toBe(false);
  });
});

describe('buildWordPool', () => {
  it('nimmt Wörter mit Karteikarte und aus Themen mit Fortschritt', () => {
    const pool = buildWordPool({
      words: all,
      cardIds: [charakter[0].id, charakter[1].id],
      startedTopicIds: ['essen'],
      fallbackTopicIds: ['begruessung'],
      dialect: 'gj',
    });
    expect(pool.knownCount).toBe(12);
    expect(pool.words.slice(0, 12).map((w) => w.id).sort()).toEqual(
      [...essen.map((w) => w.id), charakter[0].id, charakter[1].id].sort(),
    );
  });

  it('füllt unter 16 Wörtern mit den ersten Themen von Niveau 1 auf', () => {
    const pool = buildWordPool({ words: all, cardIds: [], startedTopicIds: ['essen'], fallbackTopicIds: ['begruessung'], dialect: 'gj' });
    expect(pool.words).toHaveLength(16);
    expect(pool.fallbackTopicIds).toEqual(['begruessung']);
    expect(pool.words.slice(10).every((w) => w.topicId === 'begruessung')).toBe(true);
  });

  it('geht auch ohne gelernte Wörter und ohne Niveau-1-Themen', () => {
    const pool = buildWordPool({ words: charakter, cardIds: [], startedTopicIds: [], fallbackTopicIds: [], dialect: 'gj' });
    expect(pool.knownCount).toBe(0);
    expect(pool.words).toHaveLength(10);
  });

  it('liest Themen mit Fortschritt aus dem Store', () => {
    expect(
      startedTopics({
        a: { lessonsDone: 1, crowned: false },
        b: { lessonsDone: 0, crowned: false },
        c: { lessonsDone: 0, crowned: false, skipped: true },
      }),
    ).toEqual(['a', 'c']);
  });
});

describe('pickDistinct', () => {
  it('liefert keine doppelten Bedeutungen oder Formen', () => {
    const dup = [word({ de: 'Brot', gj: 'buk' }), word({ de: 'das Brot', gj: 'buk' }), word({ de: 'Brot', gj: 'bukë' })];
    const out = pickDistinct(dup, essen, 5, 'gj');
    expect(out).toHaveLength(5);
    expect(out.filter((w) => w.gj === 'buk' || w.de === 'Brot').length).toBe(1);
  });
});

describe('pickOptions', () => {
  it('wählt falsche Antworten ohne die richtige Bedeutung', () => {
    const target = essen[0];
    const same = word({ de: target.de, gj: 'tjeter' });
    for (let i = 0; i < 20; i++) {
      const out = pickOptions(target, [...essen, same], 3, 'gj');
      expect(out).toHaveLength(3);
      expect(out.map((w) => w.de)).not.toContain(target.de);
      expect(new Set(out.map((w) => w.de)).size).toBe(3);
    }
  });

  it('bevorzugt dieselbe Wortart', () => {
    const verb = word({ de: 'essen', gj: 'me hangër', pos: 'verb' });
    const verbs = [word({ de: 'trinken', gj: 'me pi', pos: 'verb' }), word({ de: 'gehen', gj: 'me shku', pos: 'verb' })];
    const out = pickOptions(verb, [...essen, ...verbs], 3, 'gj');
    expect(out.slice(0, 2).every((w) => w.pos === 'verb')).toBe(true);
  });
});

describe('Deck', () => {
  it('wiederholt nie dasselbe Element direkt hintereinander', () => {
    const deck = new Deck([1, 2, 3]);
    let prev = deck.next();
    for (let i = 0; i < 200; i++) {
      const cur = deck.next();
      expect(cur).not.toBe(prev);
      prev = cur;
    }
  });
});
