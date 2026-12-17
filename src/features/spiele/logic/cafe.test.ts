import { describe, expect, it } from 'vitest';
import { BACA_HAPPY, cafeItems, dailyMenu, menuIconFor, menuLabel, nextLine, orderText } from './cafe';
import { word } from './fixtures';

describe('menuIconFor', () => {
  it('erkennt Getränke und Speisen', () => {
    expect(menuIconFor('der Kaffee')).toBe('coffee');
    expect(menuIconFor('der Tee')).toBe('tea');
    expect(menuIconFor('der Apfelsaft')).toBe('juice');
    expect(menuIconFor('das Wasser')).toBe('water');
    expect(menuIconFor('die Wassermelone')).toBe('fruit');
    expect(menuIconFor('der Byrek')).toBe('pastry');
    expect(menuIconFor('die Flija (Schichtgericht)')).toBe('pastry');
    expect(menuIconFor('das Brot')).toBe('bread');
    expect(menuIconFor('die Suppe')).toBe('soup');
  });

  it('lässt Dinge weg, die man nicht bestellt', () => {
    expect(menuIconFor('die Rechnung')).toBeNull();
    expect(menuIconFor('das Mittagessen')).toBeNull();
    expect(menuIconFor('der Kellner')).toBeNull();
    expect(menuIconFor('hungrig')).toBeNull();
  });
});

describe('cafeItems', () => {
  const cafe = [
    word({ de: 'der Kaffee', gj: 'kafe', topicId: 'cafe' }),
    word({ de: 'der Tee', gj: 'çaj', topicId: 'cafe' }),
    word({ de: 'die Rechnung', gj: 'llogaria', topicId: 'cafe' }),
    word({ de: 'bestellen', gj: 'me porosit', pos: 'verb', topicId: 'cafe' }),
  ];
  const essen = [
    word({ de: 'das Brot', gj: 'buk', topicId: 'essen' }),
    word({ de: 'das Wasser', gj: 'uj', topicId: 'essen' }),
    word({ de: 'die Suppe', gj: 'çorbë', topicId: 'essen' }),
    word({ de: 'der Käse', gj: 'djath', topicId: 'essen' }),
  ];
  const other = [word({ de: 'die Kirsche', gj: 'qershi', topicId: 'obst' }), word({ de: 'das Haus', gj: 'shpi', topicId: 'haus' })];

  it('nimmt bestellbare Wörter aus Café und Essen', () => {
    const items = cafeItems([...cafe, ...essen, ...other], 'gj');
    expect(items.map((i) => i.word.de)).toEqual(
      expect.arrayContaining(['der Kaffee', 'der Tee', 'das Brot', 'das Wasser', 'die Suppe', 'der Käse']),
    );
    expect(items.map((i) => i.word.de)).not.toContain('die Rechnung');
    expect(items.map((i) => i.word.de)).not.toContain('bestellen');
  });

  it('sucht sonst passende Wörter in anderen Themen', () => {
    const items = cafeItems([...essen.slice(0, 2), ...other], 'gj');
    expect(items.map((i) => i.word.de)).toContain('die Kirsche');
    expect(items.map((i) => i.word.de)).not.toContain('das Haus');
  });

  it('stellt eine Tageskarte mit verschiedenen Symbolen zusammen', () => {
    const items = cafeItems([...cafe, ...essen], 'gj');
    const menu = dailyMenu(items, 4);
    expect(menu).toHaveLength(4);
    expect(new Set(menu.map((m) => m.icon)).size).toBe(4);
  });
});

describe('Texte', () => {
  const item = { word: word({ de: 'das Brot', gj: 'buk', st: 'bukë', to: 'bukë' }), icon: 'bread' as const };
  it('baut Bestellungen in der eingestellten Form', () => {
    expect(orderText(item, 'gj', 0)).toBe('Buk, të lutem!');
    expect(orderText(item, 'st', 1)).toBe('A ke bukë?');
    expect(orderText(item, 'gj', 3)).toBe('Për mue buk.');
  });
  it('kürzt deutsche Namen für die Kacheln', () => {
    expect(menuLabel('das Brot')).toBe('Brot');
    expect(menuLabel('die Flija (Schichtgericht)')).toBe('Flija');
    expect(menuLabel('Paprika mit Gjizë (Frischkäse)')).toBe('Paprika mit Gjizë');
  });
  it('wiederholt Baca nicht direkt', () => {
    let prev = nextLine(BACA_HAPPY, undefined);
    for (let i = 0; i < 30; i++) {
      const cur = nextLine(BACA_HAPPY, prev);
      expect(cur).not.toBe(prev);
      prev = cur;
    }
  });
});
