import { describe, expect, it } from 'vitest';
import { checkAnswer, checkChoice } from './answer';

const future = { gj: 'kam me shku', st: 'do të shkoj', to: 'do shkoj' };
const tea = { gj: 'çaj', st: 'çaj', to: 'çaj' };
const much = { gj: 'shum', st: 'shumë', to: 'shumë' };
const what = { gj: 'çka', st: 'çfarë', to: 'ç’' , alt: { gj: ['qka'], to: ['çfarë'] } };

describe('checkAnswer', () => {
  it('erkennt exakte Antworten unabhängig von Groß/Klein und Satzzeichen', () => {
    expect(checkAnswer('Kam me shku!', future, 'gj').verdict).toBe('correct');
  });

  it('akzeptiert fehlendes ç als Tippfehler', () => {
    const r = checkAnswer('caj', tea, 'st');
    expect(r.verdict).toBe('typo');
    expect(r.score).toBe(1);
  });

  it('akzeptiert fehlendes End-ë', () => {
    expect(checkAnswer('shum', much, 'st').verdict).toBe('typo');
    expect(checkAnswer('shume', much, 'gj').verdict).toBe('typo');
  });

  it('erkennt Standard im Gjakova-Modus als halb richtig', () => {
    const r = checkAnswer('do të shkoj', future, 'gj');
    expect(r.verdict).toBe('dialect');
    expect(r.score).toBe(0.5);
    expect(r.matchedDialect).toBe('st');
    expect(r.hint).toContain('kam me shku');
  });

  it('erkennt Gegisch im Standard-Modus', () => {
    const r = checkAnswer('kam me shku', future, 'st');
    expect(r.verdict).toBe('dialect');
    expect(r.matchedDialect).toBe('gj');
  });

  it('nimmt Alternativen an', () => {
    expect(checkAnswer('qka', what, 'gj').verdict).toBe('correct');
  });

  it('toleriert einen kleinen Tippfehler bei längeren Wörtern', () => {
    expect(checkAnswer('faleminderti', { gj: 'falemnderës', st: 'faleminderit', to: 'faleminderit' }, 'st').verdict).toBe(
      'typo',
    );
  });

  it('lehnt falsche Antworten ab', () => {
    expect(checkAnswer('buk', tea, 'gj').verdict).toBe('wrong');
    expect(checkAnswer('', tea, 'gj').verdict).toBe('wrong');
  });
});

describe('checkChoice', () => {
  it('prüft Kacheln exakt', () => {
    expect(checkChoice('kam me shku', future, 'gj').verdict).toBe('correct');
    expect(checkChoice('do të shkoj', future, 'gj').verdict).toBe('dialect');
    expect(checkChoice('xyz', future, 'gj').verdict).toBe('wrong');
  });
});
