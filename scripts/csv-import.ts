/**
 * Wörter aus einer Tabelle (CSV aus Excel oder Numbers) fest in ein Thema einbauen.
 *
 *   pnpm csv:import <datei.csv> <themen-id>
 *   pnpm csv:import meine-woerter.csv essen
 *
 * Die CSV braucht eine Kopfzeile: Deutsch;Gjakova;Standard;Tosk;Wortart;Thema
 * (optional dazu Beispiel_Deutsch;Beispiel_Gjakova;Beispiel_Standard;Beispiel_Tosk;Notiz).
 * Semikolon oder Komma als Trennzeichen geht beides. Vorlage: docs/vorlage-woerter.csv.
 *
 * Ablauf: Datei lesen → jede Zeile prüfen → bei Fehlern abbrechen (nichts wird geändert)
 * → Sicherungskopie <datei>.bak → Wörter mit fortlaufenden IDs anhängen → Schema-Prüfung.
 * Schlägt die Prüfung fehl, wird die Sicherungskopie zurückgespielt.
 *
 * Zielordner: inhalte/ (mit der Umgebungsvariable INHALTE_DIR änderbar, z. B. zum Testen an einer Kopie).
 */
import { copyFileSync, existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { TopicSchema, type Topic } from '../src/content/schema.ts';
import { checkTopicQuality } from '../src/content/quality.ts';
import { decodeCsvBytes, duplicateKey, parseWordsCsv } from '../src/features/vocis/lib/csv.ts';
import {
  appendWordsToTopicJson,
  draftToContentWord,
  nextWordNumber,
  wordId,
} from '../src/features/vocis/lib/appendWords.ts';

const root = resolve(process.env.INHALTE_DIR ?? join(import.meta.dirname, '..', 'inhalte'));

/** Pfad zum Anzeigen: relativ, wenn er im Projekt liegt, sonst vollständig */
function show(p: string): string {
  const rel = relative(process.cwd(), p);
  return rel && !rel.startsWith('..') ? rel : p;
}

function fail(msg: string): never {
  console.error(`\n✗ ${msg}\n`);
  process.exit(1);
}

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.json') ? [p] : [];
  });
}

/** Themendatei finden: inhalte/niveau1|niveau2/<nr>-<id>.json (zur Sicherheit auch über die id im JSON) */
function findTopicFile(topicId: string): string | undefined {
  const files = ['niveau1', 'niveau2'].flatMap((d) => walk(join(root, d)));
  const byName = files.find((f) => basename(f) === `${topicId}.json` || basename(f).replace(/^\d+-/, '') === `${topicId}.json`);
  if (byName) return byName;
  return files.find((f) => {
    try {
      return (JSON.parse(readFileSync(f, 'utf8')) as { id?: string }).id === topicId;
    } catch {
      return false;
    }
  });
}

function knownTopicIds(): string[] {
  return ['niveau1', 'niveau2']
    .flatMap((d) => walk(join(root, d)))
    .map((f) => basename(f, '.json').replace(/^\d+-/, ''))
    .sort();
}

const [csvPath, topicId] = process.argv.slice(2);
if (!csvPath || !topicId) {
  console.log('Aufruf: pnpm csv:import <datei.csv> <themen-id>');
  console.log('Beispiel: pnpm csv:import meine-woerter.csv essen');
  const ids = knownTopicIds();
  if (ids.length) console.log(`\nThemen: ${ids.join(', ')}`);
  process.exit(1);
}

if (!existsSync(csvPath)) fail(`Die Datei „${csvPath}“ gibt es nicht.`);
const file = findTopicFile(topicId);
if (!file) {
  const ids = knownTopicIds();
  fail(`Das Thema „${topicId}“ gibt es in ${show(root)} nicht.${ids.length ? `\n  Vorhanden: ${ids.join(', ')}` : ''}`);
}

const original = readFileSync(file, 'utf8');
let topic: Topic;
try {
  const res = TopicSchema.safeParse(JSON.parse(original));
  if (!res.success) fail(`${basename(file)} ist schon vor dem Import ungültig. Bitte erst „pnpm validate“ ausführen.`);
  topic = res.data;
} catch (e) {
  fail(`${basename(file)} ist kein gültiges JSON: ${(e as Error).message}`);
}

const { text, encoding } = decodeCsvBytes(readFileSync(csvPath));
if (encoding !== 'utf-8') console.log('Hinweis: Die Datei war nicht als UTF-8 gespeichert, ich habe sie als Windows-Text gelesen.');

// Die Spalte „Thema“ wird hier nicht gebraucht: alle Zeilen kommen in das angegebene Thema.
const parsed = parseWordsCsv(text, { defaultTopicId: topic.id, ignoreTopicColumn: true });
if (parsed.fileErrors.length) fail(parsed.fileErrors.join('\n  '));

const bad = parsed.rows.filter((r) => r.errors.length);
if (bad.length) {
  console.error(`\n✗ ${bad.length} ${bad.length === 1 ? 'Zeile hat' : 'Zeilen haben'} Fehler. Es wurde nichts geändert.\n`);
  for (const r of bad) console.error(`  Zeile ${r.line}: ${r.errors.join(' ')}`);
  console.error('\nBitte in der Tabelle korrigieren und noch einmal starten.\n');
  process.exit(1);
}

// Doppelte Wörter (gleiche Bedeutung und gleiche Gjakova-Form) überspringen
const existing = new Set(topic.words.map((w) => duplicateKey(w.de, w.gj)));
let next = nextWordNumber(topic.id, topic.words.map((w) => w.id));
const added = [];
const addedLines = new Set<number>();
const skipped: string[] = [];
for (const r of parsed.rows) {
  const key = duplicateKey(r.draft.de, r.draft.gj);
  if (existing.has(key)) {
    skipped.push(`Zeile ${r.line}: „${r.draft.de}“ steht schon im Thema.`);
    continue;
  }
  existing.add(key);
  addedLines.add(r.line);
  added.push(draftToContentWord({ ...r.draft, topicId: topic.id }, wordId(topic.id, next++)));
}

if (!added.length) {
  console.log('\nKeine neuen Wörter: alle Zeilen stehen schon im Thema.');
  for (const s of skipped) console.log(`  ${s}`);
  process.exit(0);
}

const backup = `${file}.bak`;
copyFileSync(file, backup);
const updated = appendWordsToTopicJson(original, added);
writeFileSync(file, updated);

// Nachher prüfen; bei Fehlern den alten Stand zurückspielen
const check = TopicSchema.safeParse(JSON.parse(updated));
const quality = check.success ? checkTopicQuality(check.data) : undefined;
if (!check.success || quality?.errors.length) {
  copyFileSync(backup, file);
  const issues = check.success
    ? quality!.errors
    : check.error.issues.slice(0, 10).map((i) => `${i.path.join('.')}: ${i.message}`);
  fail(`Die Prüfung nach dem Einfügen ist fehlgeschlagen, der alte Stand ist wiederhergestellt.\n  ${issues.join('\n  ')}`);
}

const range = added.length === 1 ? added[0].id : `${added[0].id} bis ${added[added.length - 1].id}`;
console.log(`\n✓ ${added.length} ${added.length === 1 ? 'Wort' : 'Wörter'} an ${show(file)} angehängt (${range}).`);
for (const w of added) console.log(`  ${w.id}  ${w.de}  ·  ${w.gj}  ·  ${w.st}  ·  ${w.to}`);
for (const r of parsed.rows) {
  if (addedLines.has(r.line)) for (const wn of r.warnings) console.log(`  Hinweis Zeile ${r.line}: ${wn}`);
}
for (const s of skipped) console.log(`  Übersprungen, ${s}`);
for (const wn of quality?.warnings ?? []) console.log(`  Hinweis: ${wn}`);
console.log(`\nSicherungskopie: ${show(backup)}`);
console.log(`Das Thema hat jetzt ${check.data.words.length} Wörter. Die neuen Wörter sind mit „import“ markiert,`);
console.log('damit Claude später Beispielsätze und Coach-Notizen ergänzen kann.\n');
