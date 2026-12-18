import { describe, expect, it } from 'vitest';
import { deckLabel, insertText, summaryLine } from './input';

describe('insertText', () => {
  it('fügt an der Cursor-Position ein', () => {
    expect(insertText('mir', 3, 3, 'ë')).toEqual({ value: 'mirë', caret: 4 });
    expect(insertText('aj', 0, 0, 'ç')).toEqual({ value: 'çaj', caret: 1 });
  });
  it('ersetzt eine Markierung', () => {
    expect(insertText('shume', 4, 5, 'ë')).toEqual({ value: 'shumë', caret: 5 });
  });
  it('ohne Cursor ans Ende, Werte außerhalb werden begrenzt', () => {
    expect(insertText('mir', null, null, 'ë')).toEqual({ value: 'mirë', caret: 4 });
    expect(insertText('ab', 9, 1, 'x')).toEqual({ value: 'abx', caret: 3 });
  });
});

describe('deckLabel und summaryLine', () => {
  it('benennt die Stapel', () => {
    expect(deckLabel({ kind: 'due' })).toBe('Heute fällig');
    expect(deckLabel({ kind: 'wrong' })).toBe('Oft falsch');
    expect(deckLabel({ kind: 'custom' })).toBe('Eigene Wörter');
    expect(deckLabel({ kind: 'topic', topicId: 'gibt-es-nicht' })).toBe('Thema');
  });
  it('passt den Satz an die Genauigkeit an', () => {
    expect(summaryLine(0.95, 10)).toMatch(/Stark/);
    expect(summaryLine(0.7, 10)).toMatch(/Gut gemacht/);
    expect(summaryLine(0.2, 10)).toMatch(/Dranbleiben/);
    expect(summaryLine(0, 0)).toMatch(/nichts/);
  });
});
