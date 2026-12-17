/**
 * Lädt alle Inhalte aus dem Ordner `inhalte/`.
 * Neue JSON-Dateien werden automatisch erkannt (import.meta.glob).
 */
import {
  TopicSchema,
  StagesFileSchema,
  VerbTableSchema,
  PronunciationSchema,
  type Topic,
  type Stage,
  type Word,
  type VerbTable,
  type Pronunciation,
  type Proverb,
} from './schema';

export * from './schema';

const topicModules = import.meta.glob<{ default: unknown }>('../../inhalte/niveau*/*.json', { eager: true });
const stageModule = import.meta.glob<{ default: unknown }>('../../inhalte/etappen.json', { eager: true });
const verbModule = import.meta.glob<{ default: unknown }>('../../inhalte/extras/verben.json', { eager: true });
const pronModule = import.meta.glob<{ default: unknown }>('../../inhalte/extras/aussprache.json', { eager: true });

/** Fehler beim Laden (werden im Profil unter „Inhalte“ angezeigt, statt die App abstürzen zu lassen) */
export const contentErrors: string[] = [];

function loadTopics(): Topic[] {
  const list: Topic[] = [];
  for (const [path, mod] of Object.entries(topicModules)) {
    const res = TopicSchema.safeParse(mod.default);
    if (res.success) list.push(res.data);
    else {
      const msg = `${path.replace('../../', '')}: ${res.error.issues
        .slice(0, 3)
        .map((i) => `${i.path.join('.')} ${i.message}`)
        .join('; ')}`;
      contentErrors.push(msg);
      console.error('[Inhalte]', msg);
    }
  }
  return list.sort((a, b) => a.level - b.level || a.order - b.order);
}

function loadStages(topics: Topic[]): Stage[] {
  const mod = Object.values(stageModule)[0];
  const res = StagesFileSchema.safeParse(mod?.default);
  if (!res.success) {
    contentErrors.push('etappen.json ist ungültig');
    return [];
  }
  const known = new Set(topics.map((t) => t.id));
  // Nur Themen, die es wirklich gibt; Themen ohne Etappe kommen in eine Sammel-Etappe am Ende.
  const stages = res.data.stages
    .map((s) => ({ ...s, topics: s.topics.filter((id) => known.has(id)) }))
    .filter((s) => s.topics.length > 0)
    .sort((a, b) => a.number - b.number);
  const inStage = new Set(stages.flatMap((s) => s.topics));
  const orphans = topics.filter((t) => !inStage.has(t.id));
  if (orphans.length) {
    stages.push({
      id: 'etappe-extra',
      number: stages.length + 1,
      level: orphans[0].level,
      title: 'Weitere Themen',
      description: 'Neu hinzugefügte Themen.',
      illustration: 'basar',
      topics: orphans.map((t) => t.id),
    });
  }
  return stages;
}

export const topics: Topic[] = loadTopics();
export const stages: Stage[] = loadStages(topics);

const topicById = new Map(topics.map((t) => [t.id, t]));
export function getTopic(id: string): Topic | undefined {
  return topicById.get(id);
}

/** Themen in Lernpfad-Reihenfolge (nach Etappen) */
export const orderedTopics: Topic[] = stages.flatMap((s) => s.topics.map((id) => topicById.get(id)!));

export function getStageOfTopic(topicId: string): Stage | undefined {
  return stages.find((s) => s.topics.includes(topicId));
}

/** Ein Wort mit Bezug zu seinem Thema */
export type WordRef = Word & { topicId: string; level: 1 | 2; custom?: boolean };

export const allWords: WordRef[] = topics.flatMap((t) =>
  t.words.map((w) => ({ ...w, topicId: t.id, level: t.level })),
);

const wordById = new Map(allWords.map((w) => [w.id, w]));
export function getWord(id: string): WordRef | undefined {
  return wordById.get(id);
}

export type ProverbRef = Proverb & { topicId: string };
export const allProverbs: ProverbRef[] = topics.flatMap((t) =>
  (t.proverbs ?? []).map((p) => ({ ...p, topicId: t.id })),
);

function loadOptional<T>(mods: Record<string, { default: unknown }>, schema: { safeParse: (d: unknown) => { success: boolean; data?: T } }): T | undefined {
  const mod = Object.values(mods)[0];
  if (!mod) return undefined;
  const res = schema.safeParse(mod.default);
  return res.success ? res.data : undefined;
}

export const verbTable: VerbTable | undefined = loadOptional<VerbTable>(verbModule, VerbTableSchema);
export const pronunciation: Pronunciation | undefined = loadOptional<Pronunciation>(pronModule, PronunciationSchema);

export const LEVEL_NAMES: Record<1 | 2, string> = { 1: 'Niveau 1', 2: 'Niveau 2' };

export const DIALECT_LABEL = { gj: 'Gjakova', st: 'Standard', to: 'Tosk' } as const;
export const DIALECT_SHORT = { gj: 'GJ', st: 'ST', to: 'TO' } as const;
