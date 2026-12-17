/**
 * Kleines Test-Thema für die Generator-Tests (nicht in der App benutzt).
 * Absichtlich kleiner als ein echtes Thema (12 statt 30 Wörter), damit die Tests auch die Ränder prüfen.
 */
import type { Topic, Word } from '@/content/schema';

const w = (
  n: number,
  de: string,
  gj: string,
  st: string,
  to: string,
  pos: Word['pos'],
  extra: Partial<Word> = {},
): Word => ({
  id: `cafe-${String(n).padStart(3, '0')}`,
  de,
  gj,
  st,
  to,
  pos,
  example: { de: `Beispiel ${de}.`, gj: `Shembull ${gj}.`, st: `Shembull ${st}.`, to: `Shembull ${to}.` },
  coach: `Coach-Notiz zu ${gj}.`,
  ...extra,
});

export const fixtureTopic: Topic = {
  id: 'cafe',
  level: 1,
  order: 4,
  title: 'Im Café',
  titleSq: 'Në kafene',
  description: 'Bestell Kaffee und Tee wie in Gjakova.',
  icon: 'coffee',
  words: [
    w(1, 'Kaffee', 'kafe', 'kafe', 'kafe', 'nomen'),
    w(2, 'Tee', 'çaj', 'çaj', 'çaj', 'nomen'),
    w(3, 'Wasser', 'uj', 'ujë', 'ujë', 'nomen', { alt: { gj: ['ujë'] } }),
    w(4, 'Brot', 'buk', 'bukë', 'bukë', 'nomen'),
    w(5, 'Milch', 'qumësht', 'qumësht', 'qumësht', 'nomen'),
    w(6, 'Zucker', 'sheqer', 'sheqer', 'sheqer', 'nomen'),
    w(7, 'trinken', 'me pi', 'të pish', 'të pish', 'verb'),
    w(8, 'essen', 'me hangër', 'të hash', 'të hash', 'verb'),
    w(9, 'gehen', 'me shku', 'të shkosh', 'të vesh', 'verb'),
    w(10, 'was', 'çka', 'çfarë', "ç'", 'pronomen', { alt: { gj: ['qka'] } }),
    w(11, 'jetzt', 'tash', 'tani', 'tani', 'adverb'),
    w(12, 'viel', 'shum', 'shumë', 'shumë', 'adverb'),
  ],
  sentences: [
    { id: 'cafe-s01', de: 'Ich möchte einen großen Macchiato.', gj: 'Du ni makiato t’madhe.', st: 'Dua një makiato të madhe.', to: 'Dua një makiato të madhe.' },
    { id: 'cafe-s02', de: 'Gehen wir einen Kaffee trinken?', gj: 'A po dalim për kafe?', st: 'A po dalim për kafe?', to: 'Do dalim për një kafe?' },
    { id: 'cafe-s03', de: 'Was trinkst du jetzt?', gj: 'Çka po pin tash?', st: 'Çfarë po pi tani?', to: "Ç'po pi tani?" },
    { id: 'cafe-s04', de: 'Ich trinke Tee mit Milch.', gj: 'Unë pi çaj me qumësht.', st: 'Unë pi çaj me qumësht.', to: 'Unë pi çaj me qumësht.' },
  ],
  cloze: [
    {
      id: 'cafe-c01',
      de: 'Morgen werde ich Kaffee trinken.',
      gj: { text: 'Nesër kam ___ pi kafe.', answer: 'me', distractors: ['të', 'do'] },
      st: { text: 'Nesër ___ të pi kafe.', answer: 'do', distractors: ['kam', 'me'] },
      to: { text: 'Nesër ___ pi kafe.', answer: 'do', distractors: ['kam', 'me'] },
      explanation: 'Die Zukunft bildet man in Gjakova mit „kam me“, im Standard mit „do të“.',
    },
    {
      id: 'cafe-c02',
      de: 'Ich trinke Tee.',
      gj: { text: 'Unë pi ___.', answer: 'çaj', distractors: ['kafe', 'uj'] },
      st: { text: 'Unë pi ___.', answer: 'çaj', distractors: ['kafe', 'ujë'] },
      to: { text: 'Unë pi ___.', answer: 'çaj', distractors: ['kafe', 'ujë'] },
      explanation: 'Tee heißt „çaj“.',
    },
    {
      id: 'cafe-c03',
      de: 'Das Wasser ist kalt.',
      gj: { text: '___ osht i ftohtë.', answer: 'Uji', distractors: ['Ujë', 'Uj'] },
      st: { text: '___ është i ftohtë.', answer: 'Uji', distractors: ['Ujë', 'Ujin'] },
      to: { text: '___ është i ftohtë.', answer: 'Uji', distractors: ['Ujë', 'Ujin'] },
      explanation: 'Als Subjekt steht die bestimmte Form „uji“.',
    },
    {
      id: 'cafe-c04',
      de: 'Ich trinke viel Kaffee.',
      gj: { text: 'Pi ___ kafe.', answer: 'shum', distractors: ['pak', 'mir'] },
      st: { text: 'Pi ___ kafe.', answer: 'shumë', distractors: ['pak', 'mirë'] },
      to: { text: 'Pi ___ kafe.', answer: 'shumë', distractors: ['pak', 'mirë'] },
      explanation: 'In Gjakova fällt das End-ë oft weg: „shum“.',
    },
  ],
  dialog: {
    title: 'Im Café am Basar',
    setting: 'Du sitzt in einem Café in der Çarshia e Madhe.',
    lines: [
      { speaker: 'Kamarieri', de: 'Was nehmt ihr?', gj: 'Çka po merrni?', st: 'Çfarë do të merrni?', to: "Ç'do merrni?" },
      { speaker: 'Ti', you: true, de: 'Einen Macchiato, bitte.', gj: 'Ni makiato, ju lutem.', st: 'Një makiato, ju lutem.', to: 'Një makiato, ju lutem.' },
      { speaker: 'Kamarieri', de: 'Mit Zucker?', gj: 'Me sheqer?', st: 'Me sheqer?', to: 'Me sheqer?' },
      { speaker: 'Ti', you: true, de: 'Nein, ohne Zucker.', gj: 'Jo, pa sheqer.', st: 'Jo, pa sheqer.', to: 'Jo, pa sheqer.' },
      { speaker: 'Kamarieri', de: 'Sonst noch etwas?', gj: 'Diçka tjetër?', st: 'Diçka tjetër?', to: 'Gjë tjetër?' },
      { speaker: 'Ti', you: true, de: 'Ein Wasser, danke.', gj: 'Ni uj, faleminderit.', st: 'Një ujë, faleminderit.', to: 'Një ujë, rrofsh.' },
      { speaker: 'Kamarieri', de: 'Gerne.', gj: 'Me qejf.', st: 'Me kënaqësi.', to: 'Me qejf.' },
    ],
  },
  grammar: {
    title: 'Der Infinitiv mit „me“',
    intro: 'Nur das Gegische hat einen echten Infinitiv: **me** + Partizip.',
    sections: [{ heading: 'So bildest du ihn', text: '**me** + Partizip: me shku, me pi.' }],
  },
  culture: {
    title: 'Kaffee in Gjakova',
    intro: 'Ein Kaffee dauert gern zwei Stunden.',
    sections: [{ text: 'Man lädt sich gegenseitig ein.' }],
  },
};

/** Ein sehr kleines Thema (Randfall): 4 Wörter, 1 Satz, 1 Lücke, kurzer Dialog */
export const tinyTopic: Topic = {
  ...fixtureTopic,
  id: 'mini',
  words: fixtureTopic.words.slice(0, 4),
  sentences: fixtureTopic.sentences.slice(0, 1),
  cloze: fixtureTopic.cloze.slice(1, 2),
  dialog: { ...fixtureTopic.dialog, lines: fixtureTopic.dialog.lines.slice(0, 4) },
};
