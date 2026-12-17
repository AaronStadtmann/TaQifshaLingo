/**
 * Prüft alle Inhaltsdateien (oder nur die übergebenen) gegen das Schema.
 *   pnpm validate                      → alle Dateien
 *   pnpm validate inhalte/niveau1/04-cafe.json  → nur diese Datei
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import {
  TopicSchema,
  StagesFileSchema,
  VerbTableSchema,
  PronunciationSchema,
  type Topic,
} from '../src/content/schema.ts';
import { checkTopicQuality } from '../src/content/quality.ts';

const root = join(import.meta.dirname, '..', 'inhalte');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.json') ? [p] : [];
  });
}

const args = process.argv.slice(2);
const files = args.length ? args.map((a) => join(process.cwd(), a)) : walk(root);
let errors = 0;
let warnings = 0;
const topics: Topic[] = [];
const wordIds = new Map<string, string>();

for (const file of files) {
  const rel = relative(process.cwd(), file);
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    console.error(`✗ ${rel}: kein gültiges JSON (${(e as Error).message})`);
    errors++;
    continue;
  }
  const name = file.replace(/\\/g, '/');
  const schema = name.endsWith('etappen.json')
    ? StagesFileSchema
    : name.endsWith('extras/verben.json')
      ? VerbTableSchema
      : name.endsWith('extras/aussprache.json')
        ? PronunciationSchema
        : TopicSchema;
  const res = schema.safeParse(data);
  if (!res.success) {
    errors++;
    console.error(`✗ ${rel}`);
    for (const issue of res.error.issues.slice(0, 40)) {
      console.error(`   - ${issue.path.join('.')}: ${issue.message}`);
    }
    continue;
  }
  if (schema === TopicSchema) {
    const t = res.data as Topic;
    topics.push(t);
    for (const w of t.words) {
      if (wordIds.has(w.id)) {
        console.error(`✗ ${rel}: Wort-ID doppelt: ${w.id} (auch in ${wordIds.get(w.id)})`);
        errors++;
      }
      wordIds.set(w.id, rel);
    }
    const q = checkTopicQuality(t);
    for (const m of q.errors) {
      console.error(`✗ ${rel}: ${m}`);
      errors++;
    }
    for (const m of q.warnings) {
      console.warn(`! ${rel}: ${m}`);
      warnings++;
    }
    console.log(
      `✓ ${rel}: ${t.words.length} Wörter, ${t.sentences.length} Sätze, ${t.cloze.length} Lückentexte, ${t.dialog.lines.length} Dialogzeilen`,
    );
  } else {
    console.log(`✓ ${rel}`);
  }
}

console.log(`\n${files.length} Dateien geprüft, ${errors} Fehler, ${warnings} Hinweise.`);
process.exit(errors ? 1 : 0);
