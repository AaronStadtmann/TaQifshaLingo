/**
 * Datentypen des Übungsgenerators.
 * Ein Schritt ist reine Daten (JSON-fähig): Die Oberfläche zeigt ihn an, `grade()` bewertet die Antwort.
 */
import type { Cloze, DialectKey, DialogLine, Sentence, Tri, Word } from '@/content/schema';
import type { Verdict } from '@/lib/answer';
import type { AnswerMode } from '@/state/store';

/** 0–4 = Lektionen einer Einheit, 'placement' = Einstufungstest */
export type LessonKind = 0 | 1 | 2 | 3 | 4 | 'placement';

export interface BuildOptions {
  /** abgefragte Form */
  dialect: DialectKey;
  /** Kacheln, Tippen oder abwechselnd (gilt für Lückentexte) */
  answerMode: AnswerMode;
  /** Zufallsquelle (Standard: Math.random) */
  random?: () => number;
}

interface StepBase {
  id: string;
  /** true = Wiederholung einer falsch beantworteten Aufgabe am Ende der Lektion */
  retry?: boolean;
}

/** Neues Wort (Einführung, nicht bewertet) */
export interface IntroStep extends StepBase {
  kind: 'intro';
  word: Word;
}

/** Kurze Grammatik-Vorschau (nicht bewertet) */
export interface GrammarStep extends StepBase {
  kind: 'grammar';
  title: string;
  intro: string;
}

/** Dialog lesen (nicht bewertet) */
export interface DialogReadStep extends StepBase {
  kind: 'dialog-read';
  title: string;
  setting: string;
  lines: DialogLine[];
}

/** Karteikarte mit Selbstbewertung */
export interface FlashcardStep extends StepBase {
  kind: 'flashcard';
  word: Word;
}

/** Lückentext: Kacheln oder Tippen */
export interface ClozeStep extends StepBase {
  kind: 'cloze';
  cloze: Cloze;
  input: 'tiles' | 'typing';
  /** Antwort + Distraktoren gemischt (in der abgefragten Form) */
  tiles: string[];
  /** Wort des Themas, auf das sich die Lücke bezieht (für die Statistik) */
  wordId?: string;
}

/** Auswahl: Albanisch → Deutsch (sq-de) oder Deutsch → Albanisch (de-sq) */
export interface ChoiceStep extends StepBase {
  kind: 'choice';
  direction: 'sq-de' | 'de-sq';
  word: Word;
  /** gemischt, enthält `word` genau einmal */
  options: Word[];
}

/** Satzbau aus Wort-Kacheln */
export interface BuildStep extends StepBase {
  kind: 'build';
  sentence: Sentence;
  /** Wörter des Satzes in der abgefragten Form + 1–2 fremde Kacheln, gemischt */
  tiles: string[];
}

/** Paare finden: Albanisch ↔ Deutsch */
export interface PairsStep extends StepBase {
  kind: 'pairs';
  words: Word[];
  /** Reihenfolge links (Albanisch) und rechts (Deutsch) als Wort-IDs */
  left: string[];
  right: string[];
}

/** Dialekt-Wechsel: „Wie sagt man „kam me shku“ im Standard?“ */
export interface DialectStep extends StepBase {
  kind: 'dialect';
  item: Tri;
  from: DialectKey;
  to: DialectKey;
  /** Optionen in der Zielform, enthält die richtige Form und die Ausgangsform als Falle */
  options: string[];
  wordId?: string;
  /** Coach-Notiz des Wortes oder Satz-Notiz */
  note?: string;
}

/** Dialog: passende Antwort wählen */
export interface DialogChoiceStep extends StepBase {
  kind: 'dialog-choice';
  /** vorherige Zeile(n) */
  context: DialogLine[];
  answer: DialogLine;
  /** gemischt, enthält `answer` genau einmal */
  options: DialogLine[];
}

export type Step =
  | IntroStep
  | GrammarStep
  | DialogReadStep
  | FlashcardStep
  | ClozeStep
  | ChoiceStep
  | BuildStep
  | PairsStep
  | DialectStep
  | DialogChoiceStep;

export type StepKind = Step['kind'];

/** Schritte ohne Bewertung (nur lesen / kennenlernen) */
export const UNGRADED: StepKind[] = ['intro', 'grammar', 'dialog-read'];

export function isGraded(s: Step): boolean {
  return !UNGRADED.includes(s.kind);
}

/** Bewertung einer Antwort */
export type ResultVerdict = Verdict | 'unsure';

export interface StepResult {
  /** 1 = richtig, 0.5 = halb (Dialekt erkannt, unsicher), 0 = falsch */
  score: number;
  verdict: ResultVerdict;
  /** erwartete Antwort in der abgefragten Form */
  expected?: string;
  /** kurzer Hinweis (Tippfehler, Dialekt) */
  hint?: string;
  /** betroffene Wörter für recordAnswer */
  words: { id: string; correct: boolean }[];
}

/** Antworten je Schrittart */
export type Response =
  | { kind: 'index'; value: number }
  | { kind: 'text'; value: string }
  | { kind: 'tiles'; value: number[] };
