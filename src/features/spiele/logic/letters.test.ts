import { describe, expect, it } from 'vitest';
import { assemble, isBuildable, isBuiltCorrectly, makeTiles, pickBuildWords, splitLetters, tileForKey } from './letters';
import { word } from './fixtures';

const texts = (s: string) => splitLetters(s).map((u) => u.text);

describe('splitLetters', () => {
  it('macht aus Digraphen eine Kachel', () => {
    expect(texts('shtëpi')).toEqual(['sh', 't', 'ë', 'p', 'i']);
    expect(texts('gjuha')).toEqual(['gj', 'u', 'h', 'a']);
    expect(texts('xhami')).toEqual(['xh', 'a', 'm', 'i']);
    expect(texts('rrugë')).toEqual(['rr', 'u', 'g', 'ë']);
    expect(texts('dhjetë')).toEqual(['dh', 'j', 'e', 't', 'ë']);
    expect(texts('nji')).toEqual(['nj', 'i']);
    expect(texts('zhurmë')).toEqual(['zh', 'u', 'r', 'm', 'ë']);
    expect(texts('thikë')).toEqual(['th', 'i', 'k', 'ë']);
    expect(texts('mollë')).toEqual(['m', 'o', 'll', 'ë']);
  });

  it('behandelt ë und ç als eigene Buchstaben', () => {
    expect(texts('çaj')).toEqual(['ç', 'a', 'j']);
  });

  it('macht Leerzeichen und Apostroph zu festen Zeichen und lässt Satzzeichen am Ende weg', () => {
    const units = splitLetters("Qysh je?");
    expect(units.map((u) => u.text)).toEqual(['q', 'y', 'sh', ' ', 'j', 'e']);
    expect(units.filter((u) => u.fixed).map((u) => u.text)).toEqual([' ']);
    expect(splitLetters("n'shpi").find((u) => u.text === "'")?.fixed).toBe(true);
  });
});

describe('makeTiles', () => {
  it('mischt alle Kacheln und legt sie nie gelöst hin', () => {
    const units = splitLetters('shtëpi');
    for (let i = 0; i < 30; i++) {
      const tiles = makeTiles(units);
      expect(tiles.map((t) => t.text).sort()).toEqual(['i', 'p', 'sh', 't', 'ë'].sort());
      expect(tiles.map((t) => t.text).join('')).not.toBe('shtëpi');
    }
  });
});

describe('isBuildable / pickBuildWords', () => {
  it('nimmt 3 bis 12 Kacheln, keine Satzzeichen in der Mitte', () => {
    expect(isBuildable('buk')).toBe(true);
    expect(isBuildable('uj')).toBe(false);
    expect(isBuildable('Qysh je?')).toBe(true);
    expect(isBuildable('Po, po, mirë')).toBe(false);
    expect(isBuildable('a'.repeat(13))).toBe(false);
  });

  it('bevorzugt Einzelwörter aus dem Pool', () => {
    const pool = [word({ de: 'Brot', gj: 'buk' }), word({ de: 'Haus', gj: 'shpi' }), word({ de: 'Wie geht’s?', gj: 'Qysh je?' })];
    const backup = [word({ de: 'Tee', gj: 'çaj' })];
    const out = pickBuildWords(pool, backup, 3, 'gj');
    expect(out.map((w) => w.de).sort()).toEqual(['Brot', 'Haus', 'Tee']);
  });
});

describe('tileForKey', () => {
  const free = [
    { id: 0, text: 'sh' },
    { id: 1, text: 'ë' },
    { id: 2, text: 'p' },
  ];
  it('findet exakte Buchstaben, ë für e und Digraphe über den ersten Buchstaben', () => {
    expect(tileForKey('p', free)?.id).toBe(2);
    expect(tileForKey('e', free)?.id).toBe(1);
    expect(tileForKey('s', free)?.id).toBe(0);
    expect(tileForKey('x', free)).toBeUndefined();
    expect(tileForKey('Enter', free)).toBeUndefined();
  });
});

describe('assemble / isBuiltCorrectly', () => {
  it('prüft das gebaute Wort Kachel für Kachel', () => {
    const units = splitLetters('Qysh je?');
    expect(assemble(units, ['q', 'y', 'sh'])).toBe('qysh ');
    expect(isBuiltCorrectly(units, ['q', 'y', 'sh', 'j', 'e'])).toBe(true);
    expect(isBuiltCorrectly(units, ['q', 'y', 'sh', 'e', 'j'])).toBe(false);
    expect(isBuiltCorrectly(units, ['q', 'y'])).toBe(false);
  });
});
