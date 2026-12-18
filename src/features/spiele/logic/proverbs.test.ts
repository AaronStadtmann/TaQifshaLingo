import { describe, expect, it } from 'vitest';
import { distinctProverbCount, groupWords, meaningOptions, pickProverbs, proverbPoints, splitProverb } from './proverbs';
import { proverb } from './fixtures';

describe('splitProverb', () => {
  it('trennt an Kommas', () => {
    expect(splitProverb("Gjuha s'ka kocka, por kocka thyen.")).toEqual(["Gjuha s'ka kocka,", 'por kocka thyen.']);
  });

  it('teilt Sprichwörter ohne Komma in Wortgruppen', () => {
    expect(splitProverb('Koha osht flori.')).toEqual(['Koha osht', 'flori.']);
    const parts = splitProverb('Fjala e ambël e nxjerr gjarprin prej vrimës.');
    expect(parts).toHaveLength(3);
    expect(parts.join(' ')).toBe('Fjala e ambël e nxjerr gjarprin prej vrimës.');
  });

  it('teilt lange Sprichwörter mit einem Komma weiter auf, höchstens 4 Teile', () => {
    const parts = splitProverb("Shko me t'mirët, që t'bohesh si ata e jo si të tjerët.");
    expect(parts.length).toBeGreaterThanOrEqual(3);
    expect(parts.length).toBeLessThanOrEqual(4);
    expect(parts.join(' ')).toBe("Shko me t'mirët, që t'bohesh si ata e jo si të tjerët.");
    const many = splitProverb('A, b, c, d, e, f.');
    expect(many).toHaveLength(4);
    expect(many.join(' ')).toBe('A, b, c, d, e, f.');
  });

  it('verteilt Wörter gleichmäßig', () => {
    expect(groupWords(['a', 'b', 'c', 'd', 'e'], 2)).toEqual(['a b c', 'd e']);
  });
});

const a = proverb({ gj: 'Koha osht flori.', st: 'Koha është flori.', meaning: 'Zeit ist wertvoll.' });
const b1 = proverb({ gj: 'Fjala e ambël e nxjerr gjarprin prej vrimës.', meaning: 'Freundlichkeit hilft.', topicId: 'x' });
const b2 = proverb({ gj: 'Fjala e ambël e nxjerr gjarprin prej vrimës.', meaning: 'Freundlichkeit hilft beim Überzeugen.', topicId: 'y' });
const c = proverb({ gj: 'Me fjalë s’bohet qull.', meaning: 'Taten zählen.' });
const d = proverb({ gj: 'Punën e sotme mos e lë për nesër.', meaning: 'Nicht aufschieben.' });

describe('pickProverbs / meaningOptions', () => {
  it('nimmt dasselbe Sprichwort aus zwei Themen nur einmal', () => {
    expect(distinctProverbCount([a, b1, b2, c])).toBe(3);
    for (let i = 0; i < 20; i++) {
      const out = pickProverbs([a, b1, b2, c], 5, 'gj');
      expect(out).toHaveLength(3);
    }
  });

  it('bietet die richtige Bedeutung und andere, nie die zweite Bedeutung desselben Sprichworts', () => {
    for (let i = 0; i < 20; i++) {
      const opts = meaningOptions(b1, [a, b1, b2, c, d]);
      expect(opts).toHaveLength(3);
      expect(opts).toContain(b1.meaning);
      expect(opts).not.toContain(b2.meaning);
      expect(new Set(opts).size).toBe(3);
    }
  });

  it('vergibt Punkte für Reihenfolge und Bedeutung', () => {
    expect(proverbPoints(0, true)).toBe(10);
    expect(proverbPoints(2, true)).toBe(5);
    expect(proverbPoints(0, false)).toBe(5);
    expect(proverbPoints(1, false)).toBe(0);
  });
});
