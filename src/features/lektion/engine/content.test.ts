import { describe, expect, it } from 'vitest';
import { topics } from '@/content';
import type { DialectKey } from '@/content/schema';
import { buildLesson, MIN_GRADED, TEST_SIZE } from './build';
import { seeded } from './rand';
import { isGraded, type LessonKind } from './types';

/** Der Generator muss mit allen echten Themen funktionieren (die Inhalte wachsen parallel). */
describe('Generator mit den echten Inhalten', () => {
  const lessons: LessonKind[] = [0, 1, 2, 3, 4, 'placement'];
  const dialects: DialectKey[] = ['gj', 'st', 'to'];
  for (const topic of topics) {
    it(`${topic.id}: alle Lektionen haben 10–14 bewertete Aufgaben`, () => {
      for (const lesson of lessons) {
        for (const d of dialects) {
          for (let seed = 1; seed <= 3; seed++) {
            const steps = buildLesson(topic, lesson, { dialect: d, answerMode: 'mixed', random: seeded(seed) });
            const n = steps.filter(isGraded).length;
            expect(n, `${topic.id} L${lesson} ${d}`).toBeGreaterThanOrEqual(MIN_GRADED);
            expect(n, `${topic.id} L${lesson} ${d}`).toBeLessThanOrEqual(TEST_SIZE);
          }
        }
      }
    });
  }
});
