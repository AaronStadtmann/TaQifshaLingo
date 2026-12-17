/**
 * Versionskopie: sichert den aktuellen Stand, BEVOR etwas Größeres geändert wird.
 *   pnpm version:snapshot            → nimmt die Version aus package.json
 *   pnpm version:snapshot 0.3.1      → eigene Bezeichnung
 *
 * Ergebnis:
 *   1. Git-Tag  v<version>  (alte Stände jederzeit mit `git checkout v<version>` zurückholen)
 *   2. ZIP-Datei  versionen/taqifshalingo-v<version>.zip  (Quellcode ohne node_modules)
 *   3. optional eine Kopie in den Ordner aus der Umgebungsvariable TAQ_BACKUP_DIR
 */
import { execSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const version = process.argv[2] ?? pkg.version;
const tag = `v${version}`;
const run = (cmd: string) => execSync(cmd, { cwd: root, stdio: 'pipe' }).toString().trim();

const dirty = run('git status --porcelain');
if (dirty) {
  console.error('Es gibt noch nicht gespeicherte Änderungen. Bitte zuerst committen:\n' + dirty);
  process.exit(1);
}
const tags = run('git tag').split('\n');
if (!tags.includes(tag)) run(`git tag -a ${tag} -m "TaqifshaLingo ${tag}"`);

mkdirSync(join(root, 'versionen'), { recursive: true });
const zip = join(root, 'versionen', `taqifshalingo-${tag}.zip`);
run(`git archive --format=zip --prefix=taqifshalingo-${tag}/ -o "${zip}" ${tag}`);
console.log(`✓ Git-Tag ${tag}`);
console.log(`✓ Kopie: ${zip}`);

const extra = process.env.TAQ_BACKUP_DIR;
if (extra) {
  if (!existsSync(extra)) mkdirSync(extra, { recursive: true });
  copyFileSync(zip, join(extra, `taqifshalingo-${tag}.zip`));
  console.log(`✓ Zusätzliche Kopie in ${extra}`);
}
