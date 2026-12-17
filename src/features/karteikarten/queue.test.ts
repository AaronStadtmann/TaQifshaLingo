import { describe, expect, it } from 'vitest';
import { Rating } from '@/state/srs';
import { createSession, currentCard, isFinished, rateCurrent, sessionProgress, summarize } from './queue';
import { gradeForVerdict } from './grading';

describe('Warteschlange', () => {
  it('geht Karte für Karte durch', () => {
    let s = createSession(['a', 'b', 'c']);
    expect(currentCard(s)).toBe('a');
    s = rateCurrent(s, Rating.Good);
    expect(currentCard(s)).toBe('b');
    expect(sessionProgress(s)).toBeCloseTo(1 / 3);
    s = rateCurrent(rateCurrent(s, Rating.Easy), Rating.Hard);
    expect(isFinished(s)).toBe(true);
    expect(sessionProgress(s)).toBe(1);
  });

  it('entfernt doppelte IDs', () => {
    expect(createSession(['a', 'a', 'b']).queue).toEqual(['a', 'b']);
  });

  it('„Nochmal“ bringt die Karte drei Karten später zurück', () => {
    let s = createSession(['a', 'b', 'c', 'd', 'e']);
    s = rateCurrent(s, Rating.Again);
    expect(s.queue).toEqual(['b', 'c', 'd', 'a', 'e']);
    // Fortschritt zählt „a“ noch als offen
    expect(sessionProgress(s)).toBe(0);
  });

  it('„Nochmal“ bei der letzten Karte: sie kommt sofort wieder', () => {
    let s = createSession(['a']);
    s = rateCurrent(s, Rating.Again);
    expect(s.queue).toEqual(['a']);
    s = rateCurrent(s, Rating.Good);
    expect(isFinished(s)).toBe(true);
  });

  it('dieselbe Karte erscheint höchstens dreimal', () => {
    let s = createSession(['a']);
    s = rateCurrent(s, Rating.Again);
    s = rateCurrent(s, Rating.Again);
    s = rateCurrent(s, Rating.Again);
    expect(isFinished(s)).toBe(true);
    expect(s.results.a.attempts).toBe(3);
    expect(s.ratings).toBe(3);
  });

  it('Zusammenfassung: Genauigkeit nach dem ersten Versuch, XP pro Karte', () => {
    let s = createSession(['a', 'b', 'c', 'd']);
    s = rateCurrent(s, Rating.Again); // a
    s = rateCurrent(s, Rating.Good); // b
    s = rateCurrent(s, Rating.Hard); // c
    s = rateCurrent(s, Rating.Good); // a (zweiter Versuch)
    s = rateCurrent(s, Rating.Easy); // d
    const sum = summarize(s);
    expect(isFinished(s)).toBe(true);
    expect(sum.cards).toBe(4);
    expect(sum.known).toBe(2);
    expect(sum.again).toEqual(['a']);
    expect(sum.accuracy).toBeCloseTo((0 + 1 + 0.5 + 1) / 4);
    expect(sum.xp).toBe(4);
  });

  it('XP höchstens 20', () => {
    let s = createSession(Array.from({ length: 25 }, (_, i) => `w${i}`));
    while (!isFinished(s)) s = rateCurrent(s, Rating.Good);
    expect(summarize(s).xp).toBe(20);
  });
});

describe('Bewertung beim Tippen', () => {
  it('ordnet Prüfergebnisse zu', () => {
    expect(gradeForVerdict('correct')).toBe(Rating.Good);
    expect(gradeForVerdict('typo')).toBe(Rating.Good);
    expect(gradeForVerdict('dialect')).toBe(Rating.Hard);
    expect(gradeForVerdict('wrong')).toBe(Rating.Again);
  });
});
