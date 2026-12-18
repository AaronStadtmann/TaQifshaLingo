/**
 * Übungsgenerator: baut aus einem Thema die Schritte einer Lektion.
 *
 * Die Wörter eines Themas werden in drei Teile geteilt (A, B, C):
 *   Lektion 0 „Neue Wörter“          Wörter A einführen und üben
 *   Lektion 1 „Sätze“                Wörter B + Satzbau + Lückentexte
 *   Lektion 2 „Grammatik im Kontext“ Grammatik-Vorschau + Lückentexte + Dialekt-Wechsel + Wörter C
 *   Lektion 3 „Dialog aus Gjakova“   Dialog lesen, eigene Zeilen wählen, gemischte Wiederholung
 *   Lektion 4 „Abschlusstest“        14 gemischte Aufgaben, bestanden ab 70 %
 *   Einstufungstest                  wie der Abschlusstest, bestanden ab 80 %
 *
 * Alles hier sind reine Funktionen (keine React-, Store- oder Inhalts-Importe), damit sie testbar bleiben.
 */
import type { DialectKey, DialogLine, Sentence, Topic, Tri, Word, Cloze } from '@/content/schema';
import { clean, fold, tokenize } from '@/lib/text';
import { chunk, distribute, pickN, shuffleAway, shuffleWith, type Rand } from './rand';
import type {
  BuildOptions,
  BuildStep,
  ChoiceStep,
  ClozeStep,
  DialectStep,
  DialogChoiceStep,
  FlashcardStep,
  IntroStep,
  LessonKind,
  PairsStep,
  Step,
} from './types';
import { isGraded } from './types';

export const LESSON_TITLES = ['Neue Wörter', 'Sätze', 'Grammatik im Kontext', 'Dialog aus Gjakova', 'Abschlusstest'] as const;
export const LESSON_COUNT = LESSON_TITLES.length;
/** Abschlusstest bestanden ab … */
export const FINAL_PASS = 0.7;
/** Einstufungstest bestanden ab … */
export const PLACEMENT_PASS = 0.8;
export const MIN_GRADED = 10;
export const MAX_GRADED = 14;
export const TEST_SIZE = 14;

const DIALECTS: DialectKey[] = ['gj', 'st', 'to'];

/** Teilt die Wörter in drei möglichst gleich große Teile (A, B, C), Reihenfolge wie in der Datei. */
export function splitWords<T>(words: readonly T[]): [T[], T[], T[]] {
  const n = words.length;
  const a = Math.ceil(n / 3);
  const b = Math.ceil((n - a) / 2);
  return [words.slice(0, a), words.slice(a, a + b), words.slice(a + b)];
}

/** Teilt eine Liste in zwei Hälften (für Sätze und Lückentexte der Lektionen) */
function halves<T>(arr: readonly T[]): [T[], T[]] {
  const h = Math.ceil(arr.length / 2);
  return [arr.slice(0, h), arr.slice(h)];
}

/** Lückentext ausfüllen: „Nesër kam ___ pi.“ + „me“ → „Nesër kam me pi.“ */
export function fillCloze(text: string, answer: string): string {
  return text.replace('___', answer);
}

/** Der ganze Lückensatz in allen drei Formen (für die Lösung) */
export function clozeForms(c: Cloze): { gj: string; st: string; to: string } {
  return {
    gj: fillCloze(c.gj.text, c.gj.answer),
    st: fillCloze(c.st.text, c.st.answer),
    to: fillCloze(c.to.text, c.to.answer),
  };
}

type MixKind = 'choice-sq-de' | 'choice-de-sq' | 'flashcard' | 'cloze' | 'build' | 'dialect' | 'pairs';

/** Endlose Warteschlange: gibt Elemente gemischt aus, mischt neu, wenn alle einmal dran waren. */
function cycler<T>(items: readonly T[], rand: Rand) {
  let queue: T[] = [];
  return {
    get size() {
      return items.length;
    },
    next(skip?: (x: T) => boolean): T | undefined {
      if (!items.length) return undefined;
      for (let tries = 0; tries < items.length * 2 + 2; tries++) {
        if (!queue.length) queue = shuffleWith(items, rand);
        const x = queue.shift()!;
        if (!skip || !skip(x)) return x;
      }
      return undefined;
    },
  };
}

/** Einmal-Warteschlange (Sätze, Lückentexte): jedes Element höchstens einmal pro Lektion */
function once<T>(items: readonly T[], rand: Rand) {
  const queue = shuffleWith(items, rand);
  return {
    next: (): T | undefined => queue.shift(),
    get left() {
      return queue.length;
    },
  };
}

/** Sucht das Wort des Themas, zu dem eine Lücke gehört (gleiche Form in einem der Dialekte). */
export function clozeWordId(c: Cloze, words: readonly Word[]): string | undefined {
  for (const d of DIALECTS) {
    const ans = fold(c[d].answer);
    const hit = words.find((w) => fold(w[d]) === ans);
    if (hit) return hit.id;
  }
  return undefined;
}

class Factory {
  private n = 0;
  private clozeCount = 0;
  private dialectTurn = 0;
  constructor(
    private topic: Topic,
    private opts: Required<Pick<BuildOptions, 'dialect' | 'answerMode'>>,
    private rand: Rand,
  ) {}

  private id(kind: string) {
    this.n += 1;
    return `${kind}-${this.n}`;
  }

  intro(word: Word): IntroStep {
    return { kind: 'intro', id: this.id('intro'), word };
  }

  flashcard(word: Word): FlashcardStep {
    return { kind: 'flashcard', id: this.id('flashcard'), word };
  }

  /** Distraktor-Wörter: gleiche Wortart bevorzugt, eindeutig nach `key`, nie gleich der Antwort */
  private distractorWords(word: Word, n: number, key: (w: Word) => string, also?: (w: Word) => string): Word[] {
    const k = key(word);
    const k2 = also?.(word);
    const pool = this.topic.words.filter((w) => w.id !== word.id && key(w) !== k && (!also || also(w) !== k2));
    const same = shuffleWith(
      pool.filter((w) => w.pos === word.pos),
      this.rand,
    );
    const other = shuffleWith(
      pool.filter((w) => w.pos !== word.pos),
      this.rand,
    );
    const out: Word[] = [];
    const seen = new Set<string>([k]);
    for (const w of [...same, ...other]) {
      if (out.length >= n) break;
      const kw = key(w);
      if (seen.has(kw)) continue;
      seen.add(kw);
      out.push(w);
    }
    return out;
  }

  choice(word: Word, direction: 'sq-de' | 'de-sq'): ChoiceStep | null {
    const d = this.opts.dialect;
    const deKey = (w: Word) => fold(w.de);
    const sqKey = (w: Word) => fold(w[d]);
    // Optionen müssen sich in dem unterscheiden, was angezeigt wird, und dürfen nicht zufällig auch richtig sein.
    const distractors =
      direction === 'sq-de' ? this.distractorWords(word, 3, deKey, sqKey) : this.distractorWords(word, 3, sqKey, deKey);
    if (distractors.length < 1) return null;
    return {
      kind: 'choice',
      id: this.id('choice'),
      direction,
      word,
      options: shuffleWith([word, ...distractors], this.rand),
    };
  }

  cloze(c: Cloze): ClozeStep {
    const d = this.opts.dialect;
    const mode = this.opts.answerMode;
    const input = mode === 'tiles' ? 'tiles' : mode === 'typing' ? 'typing' : this.clozeCount % 2 === 0 ? 'tiles' : 'typing';
    this.clozeCount += 1;
    const part = c[d];
    const seen = new Set<string>();
    const tiles: string[] = [];
    for (const t of [part.answer, ...part.distractors]) {
      const k = clean(t);
      if (seen.has(k)) continue;
      seen.add(k);
      tiles.push(t);
    }
    return {
      kind: 'cloze',
      id: this.id('cloze'),
      cloze: c,
      input,
      tiles: shuffleWith(tiles, this.rand),
      wordId: clozeWordId(c, this.topic.words),
    };
  }

  build(s: Sentence): BuildStep | null {
    const d = this.opts.dialect;
    const tokens = tokenize(s[d]);
    if (tokens.length < 2) return null;
    const own = new Set(tokens.map((t) => clean(t)));
    const strip = (t: string) => t.replace(/^[„“"«»(¿¡]+|[.,!?;:…»“”")]+$/g, '');
    const usable = (t: string) => {
      const k = clean(t);
      return k.length > 0 && !own.has(k);
    };
    // Falle 1: ein Wort derselben Aussage in einer anderen Form (z. B. „do“ statt „kam me“)
    const fromOtherDialect = DIALECTS.filter((x) => x !== d)
      .flatMap((x) => tokenize(s[x]))
      .map(strip)
      .filter(usable);
    // Falle 2: ein Wort aus einem anderen Satz des Themas
    const fromOtherSentences = this.topic.sentences
      .filter((o) => o.id !== s.id)
      .flatMap((o) => tokenize(o[d]))
      .map(strip)
      .filter(usable);
    const extras: string[] = [];
    const want = tokens.length <= 6 ? 2 : 1;
    const a = pickN(Array.from(new Set(fromOtherDialect)), 1, this.rand)[0];
    if (a) extras.push(a);
    for (const b of shuffleWith(Array.from(new Set(fromOtherSentences)), this.rand)) {
      if (extras.length >= want) break;
      if (!extras.some((e) => clean(e) === clean(b))) extras.push(b);
    }
    const tiles = shuffleAway([...tokens, ...extras], this.rand, (x, y) => x.slice(0, tokens.length).join(' ') === y.slice(0, tokens.length).join(' '));
    return { kind: 'build', id: this.id('build'), sentence: s, tiles };
  }

  pairs(candidates: readonly Word[]): PairsStep | null {
    const d = this.opts.dialect;
    const seenDe = new Set<string>();
    const seenSq = new Set<string>();
    const picked: Word[] = [];
    for (const w of shuffleWith(candidates, this.rand)) {
      if (picked.length >= 5) break;
      const kd = fold(w.de);
      const ks = fold(w[d]);
      if (seenDe.has(kd) || seenSq.has(ks)) continue;
      seenDe.add(kd);
      seenSq.add(ks);
      picked.push(w);
    }
    if (picked.length < 3) return null;
    const ids = picked.map((w) => w.id);
    return {
      kind: 'pairs',
      id: this.id('pairs'),
      words: picked,
      left: shuffleWith(ids, this.rand),
      right: shuffleAway(ids, this.rand, (x, y) => x.join() === y.join()),
    };
  }

  /** Richtungen, die für einen Eintrag sinnvoll sind (nur, wenn sich die Formen unterscheiden) */
  static directions(item: Tri): [DialectKey, DialectKey][] {
    const out: [DialectKey, DialectKey][] = [];
    if (fold(item.gj) !== fold(item.st)) out.push(['gj', 'st'], ['st', 'gj']);
    if (fold(item.st) !== fold(item.to)) out.push(['st', 'to']);
    return out;
  }

  dialect(item: Tri, pool: readonly Tri[], meta?: { wordId?: string; note?: string; pos?: string; poolPos?: (t: Tri) => string | undefined }): DialectStep | null {
    const dirs = Factory.directions(item);
    if (!dirs.length) return null;
    const order: string[] = ['gj>st', 'st>gj', 'st>to'];
    const start = this.dialectTurn % order.length;
    let dir = dirs[0];
    for (let i = 0; i < order.length; i++) {
      const want = order[(start + i) % order.length];
      const hit = dirs.find(([f, t]) => `${f}>${t}` === want);
      if (hit) {
        dir = hit;
        break;
      }
    }
    this.dialectTurn += 1;
    const [from, to] = dir;
    const correct = item[to];
    const trap = item[from];
    const used = new Set([fold(correct), fold(trap)]);
    const others = pool.filter((p) => p !== item);
    const samePos = meta?.pos && meta.poolPos ? others.filter((p) => meta.poolPos!(p) === meta.pos) : [];
    const rest = others.filter((p) => !samePos.includes(p));
    const extra: string[] = [];
    for (const p of [...shuffleWith(samePos, this.rand), ...shuffleWith(rest, this.rand)]) {
      if (extra.length >= 2) break;
      const f = fold(p[to]);
      if (used.has(f)) continue;
      used.add(f);
      extra.push(p[to]);
    }
    return {
      kind: 'dialect',
      id: this.id('dialect'),
      item,
      from,
      to,
      options: shuffleWith([correct, trap, ...extra], this.rand),
      wordId: meta?.wordId,
      note: meta?.note,
    };
  }

  dialectFromWord(word: Word, pool: readonly Word[]): DialectStep | null {
    return this.dialect(word, pool.length > 3 ? pool : this.topic.words, {
      wordId: word.id,
      note: word.coach,
      pos: word.pos,
      poolPos: (t) => (t as Word).pos,
    });
  }

  dialogChoice(lines: readonly DialogLine[], index: number): DialogChoiceStep | null {
    const d = this.opts.dialect;
    const answer = lines[index];
    if (!answer) return null;
    const context = lines.slice(Math.max(0, index - 2), index);
    // Nur die direkt vorherige Zeile anzeigen, wenn die davor auch von „dir“ ist (sonst verwirrend)
    const ctx = context.length === 2 && context[0].you ? context.slice(1) : context;
    const key = clean(answer[d]);
    const seen = new Set([key, ...ctx.map((l) => clean(l[d]))]);
    const otherYou = lines.filter((l, i) => i !== index && l.you);
    const otherLines = lines.filter((l, i) => i !== index && !l.you && !ctx.includes(l));
    const opts: DialogLine[] = [];
    for (const l of [...shuffleWith(otherYou, this.rand), ...shuffleWith(otherLines, this.rand)]) {
      if (opts.length >= 2) break;
      const k = clean(l[d]);
      if (seen.has(k)) continue;
      seen.add(k);
      opts.push(l);
    }
    if (opts.length < 1) return null;
    return {
      kind: 'dialog-choice',
      id: this.id('dialog'),
      context: ctx,
      answer,
      options: shuffleWith([answer, ...opts], this.rand),
    };
  }
}

/** Gemischte Aufgaben erzeugen, bis `n` erreicht ist oder nichts mehr geht. */
function mixed(
  f: Factory,
  n: number,
  kinds: MixKind[],
  pools: {
    words: ReturnType<typeof cycler<Word>>;
    wordList: readonly Word[];
    sentences: ReturnType<typeof once<Sentence>>;
    clozes: ReturnType<typeof once<Cloze>>;
    dialectWords: ReturnType<typeof cycler<Word>>;
  },
  state: { pairsUsed: boolean },
): Step[] {
  const out: Step[] = [];
  let idle = 0;
  let k = 0;
  let lastWord: string | undefined;
  while (out.length < n && idle < kinds.length) {
    const kind = kinds[k % kinds.length];
    k += 1;
    let step: Step | null = null;
    const nextWord = () => pools.words.next((w) => w.id === lastWord && pools.words.size > 1);
    switch (kind) {
      case 'choice-sq-de':
      case 'choice-de-sq': {
        const w = nextWord();
        if (w) step = f.choice(w, kind === 'choice-sq-de' ? 'sq-de' : 'de-sq');
        if (w && step) lastWord = w.id;
        break;
      }
      case 'flashcard': {
        const w = nextWord();
        if (w) {
          step = f.flashcard(w);
          lastWord = w.id;
        }
        break;
      }
      case 'cloze': {
        const c = pools.clozes.next();
        if (c) step = f.cloze(c);
        break;
      }
      case 'build': {
        let s = pools.sentences.next();
        while (s && !(step = f.build(s))) s = pools.sentences.next();
        break;
      }
      case 'dialect': {
        for (let i = 0; i < pools.dialectWords.size && !step; i++) {
          const w = pools.dialectWords.next();
          if (w) step = f.dialectFromWord(w, pools.wordList);
        }
        break;
      }
      case 'pairs': {
        if (!state.pairsUsed) {
          step = f.pairs(pools.wordList);
          if (step) state.pairsUsed = true;
        }
        break;
      }
    }
    if (step) {
      out.push(step);
      idle = 0;
    } else idle += 1;
  }
  return out;
}

function countGraded(steps: readonly Step[]): number {
  return steps.filter(isGraded).length;
}

/** Wörter, bei denen sich mindestens zwei Formen unterscheiden (für Dialekt-Wechsel) */
function dialectCandidates(words: readonly Word[]): Word[] {
  return words.filter((w) => Factory.directions(w).length > 0);
}

/**
 * Wörter einführen, in Gruppen von etwa drei. Nach jeder Gruppe kommen Kontroll-Aufgaben zu diesen Wörtern.
 * `checkBudget` = wie viele Kontroll-Aufgaben insgesamt.
 */
function introGroups(
  f: Factory,
  words: readonly Word[],
  checkBudget: number,
  rand: Rand,
  kinds: MixKind[] = ['choice-sq-de', 'choice-de-sq', 'flashcard'],
): Step[][] {
  const groups = chunk(words, 3);
  const budgets = distribute(checkBudget, groups.map((g) => g.length));
  let turn = 0;
  return groups.map((g, gi) => {
    const out: Step[] = g.map((w) => f.intro(w));
    for (const w of pickN(g, budgets[gi], rand)) {
      let step: Step | null = null;
      for (let i = 0; i < kinds.length && !step; i++) {
        const kind = kinds[(turn + i) % kinds.length];
        step =
          kind === 'flashcard'
            ? f.flashcard(w)
            : kind === 'choice-de-sq'
              ? f.choice(w, 'de-sq')
              : f.choice(w, 'sq-de');
      }
      turn += 1;
      if (step) out.push(step);
    }
    return out;
  });
}

/** Verflechtet Gruppen mit Zusatz-Aufgaben: G1, x, y, G2, x, y, …, gleichmäßig verteilt */
function interleave(groups: Step[][], extras: Step[][]): Step[] {
  const out: Step[] = [];
  const n = Math.max(groups.length, 1);
  const cursors = extras.map(() => 0);
  for (let gi = 0; gi < n; gi++) {
    if (groups[gi]) out.push(...groups[gi]);
    extras.forEach((list, li) => {
      const left = list.length - cursors[li];
      const take = Math.ceil(left / (n - gi));
      out.push(...list.slice(cursors[li], cursors[li] + take));
      cursors[li] += take;
    });
  }
  return out;
}

/** Schneidet bewertete Schritte über dem Maximum ab (Einführungen bleiben). */
function capGraded(steps: Step[], max: number): Step[] {
  let graded = 0;
  return steps.filter((s) => {
    if (!isGraded(s)) return true;
    graded += 1;
    return graded <= max;
  });
}

/**
 * Baut die Schritte einer Lektion.
 * @param topic  das Thema
 * @param lesson 0–4 oder 'placement' (Einstufungstest)
 */
export function buildLesson(topic: Topic, lesson: LessonKind, options: BuildOptions): Step[] {
  const rand = options.random ?? Math.random;
  const f = new Factory(topic, { dialect: options.dialect, answerMode: options.answerMode }, rand);
  const [A, B, C] = splitWords(topic.words);
  const [s1, s2] = halves(topic.sentences);
  const clozeThirds = splitWords(topic.cloze);
  const state = { pairsUsed: false };

  const poolsFor = (words: readonly Word[], sentences: readonly Sentence[], clozes: readonly Cloze[]) => ({
    words: cycler(words.length ? words : topic.words, rand),
    wordList: words.length ? words : topic.words,
    sentences: once(sentences, rand),
    clozes: once(clozes, rand),
    dialectWords: cycler(dialectCandidates(words.length ? words : topic.words), rand),
  });

  const fill = (steps: Step[], pools: ReturnType<typeof poolsFor>, kinds: MixKind[]) => {
    const missing = MIN_GRADED - countGraded(steps);
    if (missing > 0) steps.push(...mixed(f, missing, kinds, pools, state));
    return capGraded(steps, MAX_GRADED);
  };

  if (lesson === 0) {
    const pools = poolsFor(A, [], []);
    const groups = introGroups(f, A, Math.min(A.length, MAX_GRADED - 2), rand);
    const steps = groups.flat();
    const dialectWord = pools.dialectWords.next();
    const dia = dialectWord ? f.dialectFromWord(dialectWord, A) : null;
    if (dia) steps.push(dia);
    const pairs = f.pairs(A);
    if (pairs) {
      steps.push(pairs);
      state.pairsUsed = true;
    }
    return fill(steps, pools, ['choice-sq-de', 'choice-de-sq', 'flashcard']);
  }

  if (lesson === 1) {
    const known = [...A, ...B];
    const pools = poolsFor(known, s1.length ? s1 : topic.sentences, clozeThirds[0].length ? clozeThirds[0] : topic.cloze);
    const builds = mixed(f, 3, ['build'], pools, state);
    const clozes = mixed(f, 3, ['cloze'], pools, state);
    const pairs = f.pairs(B.length >= 3 ? B : known);
    if (pairs) state.pairsUsed = true;
    const other = builds.length + clozes.length + (pairs ? 1 : 0);
    const groupCount = chunk(B, 3).length;
    const budget = Math.max(groupCount, Math.min(B.length, MAX_GRADED - other));
    const groups = introGroups(f, B, budget, rand, ['choice-sq-de', 'choice-de-sq']);
    const steps = interleave(groups, [builds, clozes]);
    if (pairs) steps.push(pairs);
    return fill(steps, pools, ['choice-de-sq', 'build', 'cloze', 'choice-sq-de']);
  }

  if (lesson === 2) {
    const known = [...A, ...B, ...C];
    const clozePool = clozeThirds[1].length ? [...clozeThirds[1], ...clozeThirds[2]] : topic.cloze;
    const pools = poolsFor(known, s2.length ? s2 : topic.sentences, clozePool);
    // Dialekt-Wechsel bevorzugt mit schon bekannten Wörtern (A, B)
    const diaPools = { ...pools, dialectWords: cycler(dialectCandidates([...A, ...B]).length ? dialectCandidates([...A, ...B]) : dialectCandidates(known), rand) };
    const clozes = mixed(f, 4, ['cloze'], pools, state);
    const dialects = mixed(f, 3, ['dialect'], diaPools, state);
    const pairs = f.pairs(C.length >= 3 ? C : known);
    if (pairs) state.pairsUsed = true;
    const other = clozes.length + dialects.length + (pairs ? 1 : 0);
    const groupCount = chunk(C, 3).length;
    const budget = Math.max(groupCount, Math.min(C.length, MAX_GRADED - other));
    const groups = introGroups(f, C, budget, rand, ['choice-sq-de', 'flashcard', 'choice-de-sq']);
    const grammar: Step = {
      kind: 'grammar',
      id: 'grammar-0',
      title: topic.grammar.title,
      intro: topic.grammar.intro,
    };
    // Grammatik zuerst, dann zwei Lücken, dann Wörter C im Wechsel mit Dialekt-Wechsel und weiteren Lücken
    const firstClozes = clozes.slice(0, 2);
    const steps = [grammar, ...firstClozes, ...interleave(groups, [dialects, clozes.slice(2)])];
    if (pairs) steps.push(pairs);
    return fill(steps, pools, ['cloze', 'dialect', 'choice-sq-de', 'build']);
  }

  const youIdx = topic.dialog.lines.map((l, i) => (l.you ? i : -1)).filter((i) => i >= 0);
  const all = topic.words;
  const pools = poolsFor(all, topic.sentences, topic.cloze);

  if (lesson === 3) {
    const steps: Step[] = [
      {
        kind: 'dialog-read',
        id: 'dialog-read-0',
        title: topic.dialog.title,
        setting: topic.dialog.setting,
        lines: topic.dialog.lines,
      },
    ];
    for (const i of youIdx.slice(0, 5)) {
      const s = f.dialogChoice(topic.dialog.lines, i);
      if (s) steps.push(s);
    }
    const target = 12 - countGraded(steps);
    steps.push(
      ...mixed(f, Math.max(0, target), ['choice-sq-de', 'build', 'cloze', 'dialect', 'choice-de-sq', 'pairs', 'flashcard'], pools, state),
    );
    return fill(steps, pools, ['choice-sq-de', 'choice-de-sq', 'cloze']);
  }

  // Abschlusstest und Einstufungstest: gemischt, ohne Einführung und ohne Selbstbewertung
  const steps: Step[] = [];
  for (const i of pickN(youIdx, 2, rand).sort((a, b) => a - b)) {
    const s = f.dialogChoice(topic.dialog.lines, i);
    if (s) steps.push(s);
  }
  steps.push(
    ...mixed(
      f,
      TEST_SIZE - steps.length,
      ['choice-sq-de', 'cloze', 'build', 'choice-de-sq', 'dialect', 'pairs', 'cloze', 'choice-sq-de', 'build', 'dialect', 'choice-de-sq'],
      pools,
      state,
    ),
  );
  if (steps.length < TEST_SIZE) steps.push(...mixed(f, TEST_SIZE - steps.length, ['choice-sq-de', 'choice-de-sq'], pools, state));
  let mixedOrder = shuffleWith(steps, rand);
  // Paare nicht als allererste Aufgabe
  if (mixedOrder.length > 1 && mixedOrder[0].kind === 'pairs') mixedOrder = [...mixedOrder.slice(1), mixedOrder[0]];
  return mixedOrder.slice(0, TEST_SIZE);
}

/** Kopie einer Aufgabe für die Wiederholung am Ende (Optionen neu gemischt) */
export function retryStep(step: Step, rand: Rand = Math.random): Step {
  const id = `${step.id}~r`;
  switch (step.kind) {
    case 'choice':
      return { ...step, id, retry: true, options: shuffleWith(step.options, rand) };
    case 'cloze':
      return { ...step, id, retry: true, tiles: shuffleWith(step.tiles, rand) };
    case 'build':
      return { ...step, id, retry: true, tiles: shuffleWith(step.tiles, rand) };
    case 'dialect':
      return { ...step, id, retry: true, options: shuffleWith(step.options, rand) };
    case 'dialog-choice':
      return { ...step, id, retry: true, options: shuffleWith(step.options, rand) };
    case 'pairs':
      return { ...step, id, retry: true, left: shuffleWith(step.left, rand), right: shuffleWith(step.right, rand) };
    default:
      return { ...step, id, retry: true };
  }
}

/** Themen, die ein bestandener Einstufungstest freischaltet: alle bis einschließlich diesem. */
export function placementTopicIds(ordered: readonly { id: string }[], topicId: string): string[] {
  const idx = ordered.findIndex((t) => t.id === topicId);
  if (idx < 0) return [];
  return ordered.slice(0, idx + 1).map((t) => t.id);
}

/** Ergebnis einer Lektion aus den Erstversuchen */
export function summarize(scores: readonly number[]): { total: number; mistakes: number; accuracy: number } {
  const total = scores.length;
  if (!total) return { total: 0, mistakes: 0, accuracy: 1 };
  const sum = scores.reduce((a, b) => a + b, 0);
  return { total, mistakes: scores.filter((s) => s < 1).length, accuracy: sum / total };
}

/** Wort-IDs, die in einer Lektion eingeführt bzw. geübt wurden */
export function introducedWordIds(steps: readonly Step[]): string[] {
  const ids = new Set<string>();
  for (const s of steps) {
    if (s.kind === 'intro' || s.kind === 'flashcard' || s.kind === 'choice') ids.add(s.word.id);
    else if (s.kind === 'pairs') s.words.forEach((w) => ids.add(w.id));
    else if (s.kind === 'dialect' && s.wordId) ids.add(s.wordId);
  }
  return [...ids];
}
