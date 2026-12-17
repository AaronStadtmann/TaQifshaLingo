import { describe, expect, it } from 'vitest';
import { clean, fold, tokenize } from '@/lib/text';
import type { DialectKey } from '@/content/schema';
import {
  buildLesson,
  clozeForms,
  clozeWordId,
  introducedWordIds,
  placementTopicIds,
  retryStep,
  splitWords,
  summarize,
  MAX_GRADED,
  MIN_GRADED,
  TEST_SIZE,
} from './build';
import { fixtureTopic, tinyTopic } from './fixture';
import { seeded } from './rand';
import { isGraded, type LessonKind, type Step } from './types';

const LESSONS: LessonKind[] = [0, 1, 2, 3, 4, 'placement'];
const DIALECTS: DialectKey[] = ['gj', 'st', 'to'];
const graded = (steps: Step[]) => steps.filter(isGraded);

/** Prüft, dass jeder Schritt in sich stimmig ist (Antwort unter den Optionen, keine doppelten Optionen …) */
function expectConsistent(steps: Step[], d: DialectKey) {
  const ids = new Set<string>();
  for (const s of steps) {
    expect(ids.has(s.id), `doppelte id ${s.id}`).toBe(false);
    ids.add(s.id);
    switch (s.kind) {
      case 'choice': {
        expect(s.options.filter((o) => o.id === s.word.id)).toHaveLength(1);
        expect(s.options.length).toBeGreaterThanOrEqual(2);
        expect(s.options.length).toBeLessThanOrEqual(4);
        const shown = s.options.map((o) => fold(s.direction === 'sq-de' ? o.de : o[d]));
        expect(new Set(shown).size).toBe(shown.length);
        break;
      }
      case 'cloze': {
        expect(s.tiles.map(clean)).toContain(clean(s.cloze[d].answer));
        expect(new Set(s.tiles.map(clean)).size).toBe(s.tiles.length);
        break;
      }
      case 'build': {
        const tokens = tokenize(s.sentence[d]);
        const rest = [...s.tiles];
        for (const t of tokens) {
          const i = rest.indexOf(t);
          expect(i, `Kachel „${t}“ fehlt`).toBeGreaterThanOrEqual(0);
          rest.splice(i, 1);
        }
        expect(rest.length).toBeGreaterThanOrEqual(0);
        expect(rest.length).toBeLessThanOrEqual(2);
        break;
      }
      case 'pairs': {
        expect(s.words.length).toBeGreaterThanOrEqual(3);
        expect(s.words.length).toBeLessThanOrEqual(5);
        expect([...s.left].sort()).toEqual(s.words.map((w) => w.id).sort());
        expect([...s.right].sort()).toEqual(s.words.map((w) => w.id).sort());
        break;
      }
      case 'dialect': {
        expect(fold(s.item[s.from])).not.toBe(fold(s.item[s.to]));
        expect(s.options).toContain(s.item[s.to]);
        expect(s.options).toContain(s.item[s.from]);
        expect(new Set(s.options.map(fold)).size).toBe(s.options.length);
        break;
      }
      case 'dialog-choice': {
        expect(s.options.filter((o) => o === s.answer)).toHaveLength(1);
        expect(s.answer.you).toBe(true);
        const shown = s.options.map((o) => clean(o[d]));
        expect(new Set(shown).size).toBe(shown.length);
        break;
      }
    }
  }
}

describe('splitWords', () => {
  it('teilt in drei möglichst gleiche Teile', () => {
    const parts = splitWords(Array.from({ length: 30 }, (_, i) => i));
    expect(parts.map((p) => p.length)).toEqual([10, 10, 10]);
    expect(splitWords([1, 2, 3, 4]).map((p) => p.length)).toEqual([2, 1, 1]);
    expect(splitWords([]).map((p) => p.length)).toEqual([0, 0, 0]);
  });
});

describe('buildLesson', () => {
  for (const d of DIALECTS) {
    for (const lesson of LESSONS) {
      it(`Lektion ${lesson} (${d}) hat 10–14 bewertete Aufgaben und ist stimmig`, () => {
        for (let seed = 1; seed <= 12; seed++) {
          const steps = buildLesson(fixtureTopic, lesson, { dialect: d, answerMode: 'mixed', random: seeded(seed) });
          const n = graded(steps).length;
          expect(n).toBeGreaterThanOrEqual(MIN_GRADED);
          expect(n).toBeLessThanOrEqual(lesson === 4 || lesson === 'placement' ? TEST_SIZE : MAX_GRADED);
          expectConsistent(steps, d);
        }
      });
    }
  }

  it('Lektion 0 führt die Wörter A ein, bevor sie abgefragt werden', () => {
    const steps = buildLesson(fixtureTopic, 0, { dialect: 'gj', answerMode: 'tiles', random: seeded(3) });
    const [A] = splitWords(fixtureTopic.words);
    const intros = steps.filter((s) => s.kind === 'intro').map((s) => (s.kind === 'intro' ? s.word.id : ''));
    expect(intros).toEqual(A.map((w) => w.id));
    // Jede Abfrage eines Wortes kommt nach seiner Einführung
    steps.forEach((s, i) => {
      if (s.kind === 'choice' || s.kind === 'flashcard') {
        const introAt = steps.findIndex((x) => x.kind === 'intro' && x.word.id === s.word.id);
        expect(introAt).toBeGreaterThanOrEqual(0);
        expect(introAt).toBeLessThan(i);
      }
    });
  });

  it('Lektion 1 enthält Satzbau und Lückentexte und führt die Wörter B ein', () => {
    const steps = buildLesson(fixtureTopic, 1, { dialect: 'gj', answerMode: 'mixed', random: seeded(5) });
    const [, B] = splitWords(fixtureTopic.words);
    expect(steps.some((s) => s.kind === 'build')).toBe(true);
    expect(steps.some((s) => s.kind === 'cloze')).toBe(true);
    const intros = steps.filter((s) => s.kind === 'intro').map((s) => (s.kind === 'intro' ? s.word.id : ''));
    expect(intros).toEqual(B.map((w) => w.id));
  });

  it('Lektion 2 beginnt mit der Grammatik-Vorschau und enthält Dialekt-Wechsel', () => {
    const steps = buildLesson(fixtureTopic, 2, { dialect: 'gj', answerMode: 'mixed', random: seeded(7) });
    expect(steps[0].kind).toBe('grammar');
    expect(steps.some((s) => s.kind === 'dialect')).toBe(true);
    expect(steps.some((s) => s.kind === 'cloze')).toBe(true);
  });

  it('Lektion 3 beginnt mit dem Dialog und fragt die eigenen Zeilen ab', () => {
    const steps = buildLesson(fixtureTopic, 3, { dialect: 'st', answerMode: 'mixed', random: seeded(9) });
    expect(steps[0].kind).toBe('dialog-read');
    const asked = steps.filter((s) => s.kind === 'dialog-choice');
    expect(asked.length).toBe(3);
  });

  it('Abschlusstest: genau 14 Aufgaben, ohne Einführungen und ohne Selbstbewertung', () => {
    for (const lesson of [4, 'placement'] as const) {
      const steps = buildLesson(fixtureTopic, lesson, { dialect: 'gj', answerMode: 'mixed', random: seeded(11) });
      expect(steps).toHaveLength(TEST_SIZE);
      expect(steps.every(isGraded)).toBe(true);
      expect(steps.some((s) => s.kind === 'flashcard')).toBe(false);
      expect(steps[0].kind).not.toBe('pairs');
    }
  });

  it('Lückentexte: „mixed“ wechselt zwischen Kacheln und Tippen, sonst wie eingestellt', () => {
    const mixed = buildLesson(fixtureTopic, 4, { dialect: 'gj', answerMode: 'mixed', random: seeded(2) }).filter(
      (s) => s.kind === 'cloze',
    );
    expect(new Set(mixed.map((s) => (s.kind === 'cloze' ? s.input : ''))).size).toBe(mixed.length > 1 ? 2 : 1);
    for (const mode of ['tiles', 'typing'] as const) {
      const steps = buildLesson(fixtureTopic, 2, { dialect: 'gj', answerMode: mode, random: seeded(2) });
      for (const s of steps) if (s.kind === 'cloze') expect(s.input).toBe(mode);
    }
  });

  it('ist mit gleichem Startwert wiederholbar', () => {
    const a = buildLesson(fixtureTopic, 1, { dialect: 'gj', answerMode: 'mixed', random: seeded(42) });
    const b = buildLesson(fixtureTopic, 1, { dialect: 'gj', answerMode: 'mixed', random: seeded(42) });
    expect(a).toEqual(b);
  });

  it('kommt mit sehr kleinen Themen zurecht', () => {
    for (const lesson of LESSONS) {
      for (const d of DIALECTS) {
        const steps = buildLesson(tinyTopic, lesson, { dialect: d, answerMode: 'mixed', random: seeded(1) });
        expect(steps.length).toBeGreaterThan(0);
        expect(graded(steps).length).toBeGreaterThan(0);
        expectConsistent(steps, d);
      }
    }
  });
});

describe('Hilfsfunktionen', () => {
  it('clozeForms füllt die Lücke in allen drei Formen', () => {
    expect(clozeForms(fixtureTopic.cloze[0])).toEqual({
      gj: 'Nesër kam me pi kafe.',
      st: 'Nesër do të pi kafe.',
      to: 'Nesër do pi kafe.',
    });
  });

  it('clozeWordId findet das Wort zur Lücke', () => {
    expect(clozeWordId(fixtureTopic.cloze[1], fixtureTopic.words)).toBe('cafe-002');
    expect(clozeWordId(fixtureTopic.cloze[3], fixtureTopic.words)).toBe('cafe-012');
    expect(clozeWordId(fixtureTopic.cloze[0], fixtureTopic.words)).toBeUndefined();
  });

  it('placementTopicIds: alle Themen bis einschließlich diesem', () => {
    const ordered = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    expect(placementTopicIds(ordered, 'b')).toEqual(['a', 'b']);
    expect(placementTopicIds(ordered, 'x')).toEqual([]);
  });

  it('summarize zählt halbe Punkte als Fehler, aber zur Hälfte in der Genauigkeit', () => {
    expect(summarize([1, 1, 0.5, 0])).toEqual({ total: 4, mistakes: 2, accuracy: 0.625 });
    expect(summarize([])).toEqual({ total: 0, mistakes: 0, accuracy: 1 });
  });

  it('introducedWordIds sammelt eingeführte und geübte Wörter', () => {
    const steps = buildLesson(fixtureTopic, 0, { dialect: 'gj', answerMode: 'mixed', random: seeded(4) });
    const [A] = splitWords(fixtureTopic.words);
    expect(introducedWordIds(steps)).toEqual(expect.arrayContaining(A.map((w) => w.id)));
  });

  it('retryStep markiert die Kopie und behält den Inhalt', () => {
    const steps = buildLesson(fixtureTopic, 4, { dialect: 'gj', answerMode: 'mixed', random: seeded(8) });
    const r = retryStep(steps[0], seeded(1));
    expect(r.retry).toBe(true);
    expect(r.id).not.toBe(steps[0].id);
    expect(r.kind).toBe(steps[0].kind);
  });
});
