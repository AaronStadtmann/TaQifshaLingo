/**
 * Inhalts-Schema für TaqifshaLingo.
 *
 * Alle Lerninhalte liegen als JSON-Dateien im Ordner `inhalte/` (eine Datei pro Thema).
 * Dieses Schema prüft jede Datei beim Bauen und in `pnpm validate`.
 * Fehlt zum Beispiel eine Tosk-Form, meldet die Prüfung das sofort.
 *
 * Kürzel der drei Formen:
 *   gj = Gjakova / Gegisch (blau)
 *   st = Standard-Albanisch (rot)
 *   to = Tosk, wie man im Süden spricht (rot, kursiv)
 */
import { z } from 'zod';

const text = z.string().trim().min(1);
const id = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'IDs nur aus Kleinbuchstaben, Ziffern und Bindestrichen');

/** Die drei albanischen Formen. Sind Standard und Tosk gleich, steht trotzdem beide Male der volle Text. */
export const FormsSchema = z.object({ gj: text, st: text, to: text });

/** Ein deutscher Text plus die drei albanischen Formen. */
export const TriSchema = FormsSchema.extend({ de: text });

export const PartOfSpeechSchema = z.enum([
  'nomen',
  'verb',
  'adjektiv',
  'adverb',
  'pronomen',
  'zahl',
  'praeposition',
  'konjunktion',
  'partikel',
  'ausdruck',
  'redewendung',
  'sprichwort',
]);

export const RegisterSchema = z.enum(['locker', 'neutral', 'formell']);

export const TopicIconSchema = z.enum([
  'hand',
  'users',
  'house',
  'coffee',
  'utensils',
  'shopping-basket',
  'sun',
  'clock',
  'map',
  'history',
  'calendar',
  'book-open',
  'message-circle',
  'smile',
  'heart',
  'user',
  'handshake',
  'briefcase',
  'graduation-cap',
  'list-checks',
  'landmark',
  'scale',
  'quote',
  'scroll',
  'laugh',
  'lightbulb',
  'mic',
  'globe',
  'trending-up',
  'feather',
  'newspaper',
  'heart-handshake',
]);

export const WordSchema = z.object({
  /** eindeutig, Muster: `<themen-id>-001` */
  id,
  de: text,
  gj: text,
  st: text,
  to: text,
  pos: PartOfSpeechSchema,
  /** Genus bei Nomen: m = mashkullore, f = femërore, n = asnjanëse */
  gender: z.enum(['m', 'f', 'n']).optional(),
  /** Beispielsatz in allen drei Formen + Deutsch */
  example: TriSchema,
  /** Coach-Notiz von Coach Foffelli (Deutsch, 1 bis 3 Sätze): wo, wann, mit wem man das sagt */
  coach: text,
  /** Aussprache-Hinweis mit deutschem Vergleich, z. B. „q wie weiches tj“ */
  pron: text.optional(),
  /** Kurze Kulturnotiz */
  culture: text.optional(),
  register: RegisterSchema.optional(),
  /** Weitere Schreibweisen, die als richtig zählen (z. B. Chat-Schreibung „qka“ neben „çka“) */
  alt: z
    .object({
      gj: z.array(text).optional(),
      st: z.array(text).optional(),
      to: z.array(text).optional(),
    })
    .optional(),
  tags: z.array(text).optional(),
});

export const SentenceSchema = TriSchema.extend({
  id,
  /** optionale Erklärung, z. B. zur Grammatik */
  note: text.optional(),
});

const ClozePartSchema = z
  .object({
    /** Satz mit genau einer Lücke `___` */
    text: text.refine((s) => s.split('___').length === 2, 'Der Satz braucht genau eine Lücke ___'),
    answer: text,
    /** 2 bis 3 falsche Auswahl-Kacheln (ohne die richtige Antwort) */
    distractors: z.array(text).min(2).max(3),
  })
  .refine((p) => !p.distractors.includes(p.answer), 'Die richtige Antwort darf nicht unter den Distraktoren stehen');

export const ClozeSchema = z.object({
  id,
  /** deutsche Bedeutung des ganzen Satzes */
  de: text,
  gj: ClozePartSchema,
  st: ClozePartSchema,
  to: ClozePartSchema,
  /** Warum ist die Antwort richtig? Ein Satz zur Regel (Deutsch) */
  explanation: text,
});

export const DialogLineSchema = TriSchema.extend({
  /** Rolle, z. B. „Kamarieri“ oder „Ti“ */
  speaker: text,
  /** true = diese Zeile spricht die lernende Person (wird im Dialog-Training abgefragt) */
  you: z.boolean().optional(),
});

export const DialogSchema = z.object({
  title: text,
  /** Situation auf Deutsch, 1 bis 2 Sätze */
  setting: text,
  lines: z.array(DialogLineSchema).min(6),
});

export const TableSchema = z.object({
  headers: z.array(text).min(2),
  rows: z.array(z.array(z.string())).min(1),
});

export const InfoSectionSchema = z.object({
  heading: text.optional(),
  /** Absatz; **fett** ist erlaubt */
  text: text.optional(),
  table: TableSchema.optional(),
  examples: z.array(TriSchema).optional(),
  /** Merkkasten / Tipp */
  tip: text.optional(),
});

export const InfoCardSchema = z.object({
  title: text,
  intro: text,
  sections: z.array(InfoSectionSchema).min(1),
});

export const ReadingSchema = z.object({
  title: text,
  /** Lesetext, Absatz für Absatz in allen drei Formen + Deutsch */
  paragraphs: z.array(TriSchema).min(3),
  /** Verständnisfragen auf Deutsch */
  questions: z
    .array(
      z
        .object({
          de: text,
          options: z.array(text).min(3).max(4),
          /** Index der richtigen Option (ab 0) */
          answer: z.number().int().min(0),
        })
        .refine((q) => q.answer < q.options.length, 'answer zeigt auf keine Option'),
    )
    .min(2),
});

export const ProverbSchema = FormsSchema.extend({
  id,
  /** wörtliche Übersetzung */
  literal: text,
  /** Sinn / Bedeutung */
  meaning: text,
  /** passendes deutsches Sprichwort, falls es eines gibt */
  german: text.optional(),
  note: text.optional(),
});

export const TopicSchema = z.object({
  id,
  level: z.union([z.literal(1), z.literal(2)]),
  /** Reihenfolge innerhalb des Niveaus (1, 2, 3 …) */
  order: z.number().int().min(1),
  title: text,
  /** Titel auf Albanisch (Standard) */
  titleSq: text,
  /** Ein Satz: was man in diesem Thema lernt */
  description: text,
  icon: TopicIconSchema,
  words: z.array(WordSchema).min(20),
  sentences: z.array(SentenceSchema).min(8),
  cloze: z.array(ClozeSchema).min(8),
  dialog: DialogSchema,
  grammar: InfoCardSchema,
  culture: InfoCardSchema,
  /** Niveau 2: längerer Lesetext mit Fragen */
  reading: ReadingSchema.optional(),
  /** Niveau 2: Diskussionsfragen zum Nachdenken und Antworten */
  discussion: z.array(TriSchema).optional(),
  proverbs: z.array(ProverbSchema).optional(),
});

export const StageSchema = z.object({
  id,
  number: z.number().int().min(1),
  level: z.union([z.literal(1), z.literal(2)]),
  title: text,
  description: text,
  /** Illustration des Etappen-Banners */
  illustration: z.enum(['oda', 'kafe', 'basar', 'sahat-kulla', 'ura', 'bjeshket', 'qeleshe', 'filigran', 'libri', 'sheshi']),
  topics: z.array(id).min(1),
});

export const StagesFileSchema = z.object({ stages: z.array(StageSchema).min(1) });

export const VerbTableSchema = z.object({
  title: text,
  intro: text,
  verbs: z
    .array(
      z.object({
        id,
        /** deutscher Infinitiv, z. B. „gehen“ */
        de: text,
        rows: z.array(TriSchema.extend({ tense: text })).min(5),
      }),
    )
    .min(5),
});

export const PronunciationSchema = z.object({
  title: text,
  intro: text,
  letters: z.array(
    z.object({ letter: text, sound: text, example: text, exampleDe: text, kosovo: text.optional() }),
  ),
  tips: z.array(text),
});

export type Forms = z.infer<typeof FormsSchema>;
export type Tri = z.infer<typeof TriSchema>;
export type PartOfSpeech = z.infer<typeof PartOfSpeechSchema>;
export type Word = z.infer<typeof WordSchema>;
export type Sentence = z.infer<typeof SentenceSchema>;
export type Cloze = z.infer<typeof ClozeSchema>;
export type DialogLine = z.infer<typeof DialogLineSchema>;
export type Dialog = z.infer<typeof DialogSchema>;
export type InfoCard = z.infer<typeof InfoCardSchema>;
export type InfoSection = z.infer<typeof InfoSectionSchema>;
export type Reading = z.infer<typeof ReadingSchema>;
export type Proverb = z.infer<typeof ProverbSchema>;
export type Topic = z.infer<typeof TopicSchema>;
export type TopicIcon = z.infer<typeof TopicIconSchema>;
export type Stage = z.infer<typeof StageSchema>;
export type VerbTable = z.infer<typeof VerbTableSchema>;
export type Pronunciation = z.infer<typeof PronunciationSchema>;
export type DialectKey = keyof Forms;
export const DIALECTS: DialectKey[] = ['gj', 'st', 'to'];
