/**
 * Kafja e Bacës: Speisekarte (Getränke und Speisen) aus den Themen „cafe“ und „essen“,
 * sonst aus allen Wörtern; Bestellungen der Gäste und Sprüche von Baca.
 */
import type { WordRef } from '@/content';
import type { DialectKey } from '@/content/schema';
import { fold } from '@/lib/text';
import { shuffle } from '@/lib/random';
import { germanKey, MAX_FORM_LENGTH } from './pool';

export type MenuIcon =
  | 'coffee'
  | 'tea'
  | 'water'
  | 'juice'
  | 'milk'
  | 'beer'
  | 'wine'
  | 'bread'
  | 'pastry'
  | 'cake'
  | 'cookie'
  | 'icecream'
  | 'soup'
  | 'salad'
  | 'pizza'
  | 'chicken'
  | 'fish'
  | 'meat'
  | 'egg'
  | 'bean'
  | 'fruit'
  | 'cherry'
  | 'grape'
  | 'banana'
  | 'citrus'
  | 'vegetable'
  | 'nut'
  | 'sweets'
  | 'sandwich'
  | 'burger'
  | 'pot'
  | 'plate';

/** Reihenfolge zählt: „Apfelsaft“ ist Saft, „Eistee“ ist Tee, „Wassermelone“ ist Obst */
const GERMAN_RULES: [RegExp, MenuIcon][] = [
  [/melone/, 'fruit'],
  [/kaffee|makiato|macchiato|espresso|cappuccino|mokka/, 'coffee'],
  [/(^|[\s-])tee|tee($|[\s,])|kräutertee|bergtee/, 'tea'],
  [/saft|limonade|cola|sprudel|getränk|limo($|\s)/, 'juice'],
  [/wasser/, 'water'],
  [/milch|joghurt|ayran|kefir/, 'milk'],
  [/bier/, 'beer'],
  [/wein|raki|rakija|schnaps/, 'wine'],
  [/burek|börek|byrek|pite|pita|flija|blätterteig|gebäck|croissant|kipferl|pastete/, 'pastry'],
  [/brot|brötchen|fladen|somun|pogača|semmel/, 'bread'],
  [/kuchen|torte|baklava|bakllava|tulumba|kadaif|dessert|nachtisch|süßspeise|trileçe|halva|pudding/, 'cake'],
  [/keks|plätzchen/, 'cookie'],
  [/(^|\s)eis($|\s)|eiscreme|speiseeis|eisbecher/, 'icecream'],
  [/suppe|eintopf|brühe|auflauf|gulasch/, 'soup'],
  [/salat/, 'salad'],
  [/pizza/, 'pizza'],
  [/hähnchen|huhn|hühnchen|geflügel|hendl/, 'chicken'],
  [/fisch|forelle/, 'fish'],
  [/fleisch|kebab|kebap|qebap|ćevap|cevap|frikadelle|köfte|steak|sucuk|wurst|lamm|braten|grill/, 'meat'],
  [/spiegelei|omelett|rührei|(^|\s)eier?($|\s)/, 'egg'],
  [/bohnen|linsen|fasule/, 'bean'],
  [/kirsche/, 'cherry'],
  [/traube/, 'grape'],
  [/banane/, 'banana'],
  [/zitrone|orange|mandarine|grapefruit/, 'citrus'],
  [/apfel|äpfel|obst|frucht|früchte|birne|pfirsich|pflaume|feige|erdbeer/, 'fruit'],
  [/gemüse|karotte|möhre|paprika|tomate|gurke|kartoffel|zwiebel|pommes|spinat|aubergine/, 'vegetable'],
  [/nuss|nüsse|mandel/, 'nut'],
  [/zucker|honig|süßigkeit|bonbon|schokolade/, 'sweets'],
  [/sandwich|toast/, 'sandwich'],
  [/burger/, 'burger'],
  [/reis|pilaf|nudel|pasta|spaghetti|mais|tavë|tave|ofengericht/, 'pot'],
  [/käse|quark|butter|sahne|kajmak|ajvar|oliven/, 'plate'],
];

/** Dinge im Café, die man nicht bestellt */
const NOT_ORDERABLE =
  /rechnung|kellner|tisch|stuhl|speisekarte|trinkgeld|restaurant|bäckerei|löffel|gabel|messer|teller|kaffeehaus|^café$|^cafe$|kanne|becher|tasse$|glas$|durst|hunger|geschmack|rezept|koch|küche|frühstück|mittagessen|abendessen|essen$|mahlzeit|bestellen|zahlen/;

/** Albanische Begriffe für den Fallback ohne Themen „cafe“ und „essen“ */
const ALBANIAN_TERMS =
  /\b(kafe|kafja|makiato|caj|uj|uje|leng|qumesht|kos|dhalle|birr|birre|vere|raki|buk|buke|byrek|pite|flija|djath|djathe|mish|qebap|qebapa|peshk|pule|sallat|sallate|supe|akullore|torte|bakllava|tulumba|veze|oriz|fasule|molle|dardhe|qershi|rrush|banane|portokall|limon|arra|sheqer|mjalte)\b/;

export function menuIconFor(de: string): MenuIcon | null {
  const k = de.toLowerCase().normalize('NFC');
  if (NOT_ORDERABLE.test(k)) return null;
  for (const [re, icon] of GERMAN_RULES) if (re.test(k)) return icon;
  return null;
}

export interface MenuItem {
  word: WordRef;
  icon: MenuIcon;
}

const orderable = (w: WordRef, dialect: DialectKey) =>
  (w.pos === 'nomen' || w.pos === 'ausdruck') && w[dialect].trim().length <= MAX_FORM_LENGTH && w.de.length <= 24;

/** Alle bestellbaren Dinge: erst Themen „cafe“ und „essen“, sonst alle Wörter mit passenden Begriffen */
export function cafeItems(words: readonly WordRef[], dialect: DialectKey, topicIds = ['cafe', 'essen']): MenuItem[] {
  const seen = new Set<string>();
  const out: MenuItem[] = [];
  const push = (w: WordRef, icon: MenuIcon) => {
    const kd = germanKey(w.de);
    const ks = fold(w[dialect]);
    if (seen.has(kd) || seen.has(`sq:${ks}`)) return;
    seen.add(kd);
    seen.add(`sq:${ks}`);
    out.push({ word: w, icon });
  };
  const fromTopics = words.filter((w) => topicIds.includes(w.topicId) && orderable(w, dialect));
  for (const w of fromTopics) {
    const icon = menuIconFor(w.de);
    if (icon) push(w, icon);
  }
  if (out.length < 6) {
    for (const w of words) {
      if (topicIds.includes(w.topicId) || !orderable(w, dialect)) continue;
      const icon = menuIconFor(w.de);
      const sqHit = ALBANIAN_TERMS.test(fold(w.st)) || ALBANIAN_TERMS.test(fold(w.gj));
      if (icon && (sqHit || (w.tags ?? []).some((t) => /essen|trinken|cafe|getränk|speise/i.test(t)))) push(w, icon);
      else if (icon && out.length < 4) push(w, icon);
    }
  }
  return out;
}

/** Tageskarte: bis zu `n` Dinge, möglichst verschiedene Symbole */
export function dailyMenu(items: readonly MenuItem[], n = 8): MenuItem[] {
  const mixed = shuffle(items);
  const icons = new Set<MenuIcon>();
  const first: MenuItem[] = [];
  const rest: MenuItem[] = [];
  for (const it of mixed) {
    if (!icons.has(it.icon)) {
      icons.add(it.icon);
      first.push(it);
    } else rest.push(it);
  }
  return [...first, ...rest].slice(0, n);
}

interface Template {
  gj: string;
  st: string;
  to: string;
}

/** Wie Gäste bestellen ({X} = großgeschrieben am Satzanfang) */
export const ORDER_TEMPLATES: Template[] = [
  { gj: '{X}, të lutem!', st: '{X}, të lutem!', to: '{X}, të lutem!' },
  { gj: 'A ki {x}?', st: 'A ke {x}?', to: 'A ke {x}, mor?' },
  { gj: '{X}, ju lutem.', st: '{X}, ju lutem.', to: '{X}, ju lutem.' },
  { gj: 'Për mue {x}.', st: 'Për mua {x}.', to: 'Për mua {x}.' },
];

const capitalize = (s: string) => s.charAt(0).toLocaleUpperCase('sq') + s.slice(1);

export function orderText(item: MenuItem, dialect: DialectKey, templateIndex: number): string {
  const t = ORDER_TEMPLATES[templateIndex % ORDER_TEMPLATES.length][dialect];
  const x = item.word[dialect].trim().replace(/[.!?]+$/, '');
  const lower = x.charAt(0).toLocaleLowerCase('sq') + x.slice(1);
  return t.replace('{X}', capitalize(x)).replace('{x}', lower);
}

export interface BacaLine {
  sq: string;
  de: string;
}

/** Baca spricht Gjakova, egal welche Form abgefragt wird */
export const BACA_HAPPY: BacaLine[] = [
  { sq: 'Aferim!', de: 'Bravo!' },
  { sq: 'Bujrum!', de: 'Bitte schön!' },
  { sq: 'Shum mirë!', de: 'Sehr gut!' },
  { sq: "T'lumtë!", de: 'Gut gemacht!' },
  { sq: 'Faleminderit, djalë!', de: 'Danke, Junge!' },
];

export const BACA_OOPS: BacaLine[] = [
  { sq: 'Jo, bre, jo!', de: 'Nein, Mensch, nein!' },
  { sq: 'Kqyr mirë!', de: 'Schau genau hin!' },
  { sq: "S'ka gajle!", de: 'Halb so wild!' },
];

export const BACA_WELCOME: BacaLine = { sq: 'Mirë se erdhe!', de: 'Willkommen!' };

/** Kurzer Name für die Kachel: ohne Artikel und ohne Erklärung in Klammern („die Flija (Schichtgericht)“ → „Flija“) */
export function menuLabel(de: string): string {
  const s = de
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/^(der|die|das|ein|eine|einen)\s+/i, '')
    .trim();
  return s ? s.charAt(0).toLocaleUpperCase('de') + s.slice(1) : de;
}

/** Nächste Zeile aus einer Liste, nie zweimal dieselbe hintereinander */
export function nextLine(list: readonly BacaLine[], prev: BacaLine | undefined, rnd: () => number = Math.random): BacaLine {
  const options = list.length > 1 ? list.filter((l) => l !== prev) : list;
  return options[Math.floor(rnd() * options.length)];
}
