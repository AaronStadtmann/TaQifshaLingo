/**
 * Bildschirmfoto der laufenden App (zum Prüfen des Designs).
 *   pnpm shot http://localhost:5173/#/vocis out.png [--mobile] [--dark] [--state=pfad/zu/state.json] [--full] [--wait=800]
 * Ohne --state wird ein frischer Zustand mit erledigtem Onboarding gesetzt.
 * Nutzt das installierte Google Chrome.
 */
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const [url, out = 'shot.png', ...flags] = process.argv.slice(2);
if (!url) {
  console.error('Aufruf: pnpm shot <url> <datei.png> [--mobile] [--dark] [--state=…] [--full] [--wait=ms]');
  process.exit(1);
}
const has = (f: string) => flags.includes(f);
const opt = (name: string) => flags.find((f) => f.startsWith(`--${name}=`))?.split('=')[1];

const mobile = has('--mobile');
const dark = has('--dark');
const statePath = opt('state');
const wait = Number(opt('wait') ?? 700);

const baseState = {
  state: {
    settings: { onboardingDone: true, theme: dark ? 'dark' : 'light' },
  },
  version: 1,
};
const state = statePath ? JSON.parse(readFileSync(statePath, 'utf8')) : baseState;
if (!state.state.settings) state.state.settings = {};
state.state.settings.onboardingDone = state.state.settings.onboardingDone ?? true;
state.state.settings.theme = dark ? 'dark' : 'light';

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await browser.newContext({
  viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 900 },
  deviceScaleFactor: mobile ? 2 : 1,
  isMobile: mobile,
  hasTouch: mobile,
  colorScheme: dark ? 'dark' : 'light',
  locale: 'de-DE',
});
await ctx.addInitScript(
  ([s, theme]) => {
    try {
      if (!localStorage.getItem('__shot_seeded')) {
        localStorage.setItem('taqifshalingo-v1', s);
        localStorage.setItem('taqifshalingo-theme', theme);
        localStorage.setItem('__shot_seeded', '1');
      }
    } catch {
      // localStorage nicht verfügbar
    }
  },
  [JSON.stringify(state), dark ? 'dark' : 'light'] as const,
);
const page = await ctx.newPage();
const errors: string[] = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(wait);
await page.screenshot({ path: out, fullPage: has('--full') });
await browser.close();
console.log(`Gespeichert: ${out}`);
if (errors.length) {
  console.log('Fehler in der Konsole:');
  for (const e of errors) console.log('  ' + e);
}
