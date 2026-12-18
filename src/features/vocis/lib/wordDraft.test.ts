import { describe, expect, it } from 'vitest';
import { WordSchema } from '@/content/schema';
import { DEFAULT_COACH, customWordId, draftToWord, emptyDraft, validateDraft, wordToDraft } from './wordDraft';

const filled = () => ({ ...emptyDraft('eigene'), de: 'Haus', gj: 'shpi', st: 'shtëpi', to: 'shtëpi' });

describe('validateDraft', () => {
  it('verlangt Deutsch und alle drei Formen', () => {
    const e = validateDraft(emptyDraft('eigene'));
    expect(Object.keys(e).sort()).toEqual(['de', 'gj', 'st', 'to']);
    expect(e.to).toContain('Tosk = Standard übernehmen');
  });
  it('akzeptiert ein vollständiges Wort ohne Beispiel', () => {
    expect(validateDraft(filled())).toEqual({});
  });
  it('lehnt Platzhalter wie „=“ ab', () => {
    expect(validateDraft({ ...filled(), to: '=' }).to).toContain('Platzhalter');
  });
  it('verlangt den Beispielsatz ganz oder gar nicht', () => {
    const e = validateDraft({ ...filled(), exDe: 'Das Haus ist groß.' });
    expect(Object.keys(e).sort()).toEqual(['exGj', 'exSt', 'exTo']);
  });
  it('begrenzt die Notiz', () => {
    expect(validateDraft({ ...filled(), note: 'x'.repeat(401) }).note).toBeTruthy();
  });
});

describe('draftToWord', () => {
  it('erzeugt ein schema-gültiges Wort mit Beispiel aus den Wortfeldern und Standard-Notiz', () => {
    const w = draftToWord({ ...filled(), de: '  Haus  ' }, 'eigen-1734450000000');
    expect(w.de).toBe('Haus');
    expect(w.example).toEqual({ de: 'Haus', gj: 'shpi', st: 'shtëpi', to: 'shtëpi' });
    expect(w.coach).toBe(DEFAULT_COACH);
    expect(w.topicId).toBe('eigene');
    expect(WordSchema.safeParse(w).success).toBe(true);
  });
  it('übernimmt Beispiel und Notiz', () => {
    const w = draftToWord(
      { ...filled(), exDe: 'Mein Haus.', exGj: 'Shpia jem.', exSt: 'Shtëpia ime.', exTo: 'Shtëpia ime.', note: 'Sagt man überall.' },
      'eigen-1',
    );
    expect(w.example.gj).toBe('Shpia jem.');
    expect(w.coach).toBe('Sagt man überall.');
  });
});

describe('wordToDraft', () => {
  it('lässt einen erzeugten Beispielsatz und die Standard-Notiz leer', () => {
    const d = wordToDraft(draftToWord(filled(), 'eigen-1'));
    expect(d.exDe).toBe('');
    expect(d.note).toBe('');
    expect(d.de).toBe('Haus');
  });
  it('ist die Umkehrung von draftToWord', () => {
    const draft = { ...filled(), exDe: 'a', exGj: 'b', exSt: 'c', exTo: 'd', note: 'n', pos: 'verb' as const };
    expect(wordToDraft(draftToWord(draft, 'eigen-1'))).toEqual(draft);
  });
});

describe('customWordId', () => {
  it('nutzt den Zeitstempel und passt zum ID-Muster', () => {
    expect(customWordId(1734450000000)).toBe('eigen-1734450000000');
    expect(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(customWordId(5, 2))).toBe(true);
  });
  it('weicht vergebenen IDs aus', () => {
    expect(customWordId(5, 0, new Set(['eigen-5', 'eigen-5-1']))).toBe('eigen-5-2');
  });
});
