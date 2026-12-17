import { describe, expect, it } from 'vitest';
import { WordSchema } from '@/content/schema';
import { IMPORT_COACH, appendWordsToTopicJson, draftToContentWord, findWordsArrayEnd, nextWordNumber, wordId } from './appendWords';
import { emptyDraft } from './wordDraft';

const fileText = `{
  "id": "essen",
  "title": "Essen [mit Klammern] im Titel",
  "words": [
    {
      "id": "essen-001",
      "de": "das Brot ]",
      "gj": "buk",
      "alt": { "gj": ["bukë"] }
    },
    {
      "id": "essen-030",
      "de": "Wasser \\"kalt\\"",
      "gj": "uj"
    }
  ],
  "sentences": []
}
`;

describe('nextWordNumber / wordId', () => {
  it('zählt ab der höchsten Nummer weiter', () => {
    expect(nextWordNumber('essen', ['essen-001', 'essen-030', 'essen-x', 'cafe-099'])).toBe(31);
    expect(nextWordNumber('wirtschaft-politik', ['wirtschaft-politik-007'])).toBe(8);
    expect(nextWordNumber('essen', [])).toBe(1);
  });
  it('füllt auf drei Stellen auf', () => {
    expect(wordId('essen', 31)).toBe('essen-031');
    expect(wordId('essen', 1000)).toBe('essen-1000');
  });
});

describe('draftToContentWord', () => {
  it('macht ein schema-gültiges Wort ohne topicId, mit Import-Hinweis', () => {
    const w = draftToContentWord({ ...emptyDraft('essen', 'nomen'), de: 'Pita', gj: 'pite', st: 'pite', to: 'pite' }, 'essen-031');
    expect(w).not.toHaveProperty('topicId');
    expect(w.coach).toBe(IMPORT_COACH);
    expect(w.tags).toEqual(['import']);
    expect(WordSchema.safeParse(w).success).toBe(true);
  });
});

describe('appendWordsToTopicJson', () => {
  const add = draftToContentWord({ ...emptyDraft('essen', 'nomen'), de: 'Pita', gj: 'pite', st: 'pite', to: 'pite' }, 'essen-031');

  it('findet das words-Array trotz Klammern in Texten', () => {
    const pos = findWordsArrayEnd(fileText)!;
    expect(fileText[pos.open]).toBe('[');
    expect(fileText[pos.close]).toBe(']');
    expect(fileText.slice(pos.close, pos.close + 3)).toBe('],\n');
  });

  it('hängt an und lässt die übrige Formatierung stehen', () => {
    const out = appendWordsToTopicJson(fileText, [add]);
    const data = JSON.parse(out);
    expect(data.words.map((w: { id: string }) => w.id)).toEqual(['essen-001', 'essen-030', 'essen-031']);
    expect(out).toContain('"alt": { "gj": ["bukë"] }');
    expect(out).toContain('\n    {\n      "id": "essen-031",');
    expect(out.endsWith('  ],\n  "sentences": []\n}\n')).toBe(true);
  });

  it('kommt mit einem leeren Array zurecht', () => {
    const out = appendWordsToTopicJson('{ "words": [], "x": 1 }', [add]);
    expect(JSON.parse(out).words).toHaveLength(1);
  });

  it('ändert nichts ohne neue Wörter', () => {
    expect(appendWordsToTopicJson(fileText, [])).toBe(fileText);
  });
});
