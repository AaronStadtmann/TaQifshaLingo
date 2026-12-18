/**
 * Erzeugt favicon.svg und die App-Symbole (PNG) aus der Foffelli-Zeichnung.
 *   npx tsx scripts/render-icons.ts
 * Nutzt playwright-core mit dem installierten Google Chrome.
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FoffelliArt } from '../src/components/coach/Foffelli';
import { BRAND_LIGHT } from '../src/components/illustrations/palette';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, 'public/icons');
mkdirSync(out, { recursive: true });

const VARS: Record<string, string> = {
  'var(--brand)': BRAND_LIGHT.brand,
  'var(--brand-deep)': BRAND_LIGHT.brandDeep,
  'var(--brand-ink)': BRAND_LIGHT.brandInk,
};
const art = renderToStaticMarkup(createElement(FoffelliArt, { mood: 'happy', detail: true, animated: false }))
  .replace(/var\(--[a-z-]+\)/g, (m) => VARS[m] ?? m)
  .replace(/ class="[^"]*"/g, '');

/** Quadrat 100x100 mit Foffelli; scale/offset für den Rand (maskable) */
function icon(size: number, { rx, scale }: { rx: number; scale: number }) {
  const s = scale;
  const t = (100 - 100 * s) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}">
<rect width="100" height="100" rx="${rx}" fill="${BRAND_LIGHT.brandSoft}"/>
<g transform="translate(${t} ${t + 3 * s}) scale(${s})">${art}</g></svg>`;
}

// favicon: abgerundet, Foffelli groß
writeFileSync(resolve(out, 'favicon.svg'), icon(64, { rx: 22, scale: 0.9 }).replace(/\n/g, ''));

const jobs: { file: string; size: number; svg: string }[] = [
  { file: 'icon-192.png', size: 192, svg: icon(192, { rx: 22, scale: 0.84 }) },
  { file: 'icon-512.png', size: 512, svg: icon(512, { rx: 22, scale: 0.84 }) },
  // maskable: vollflächig, Motiv innerhalb der Sicherheitszone (~12 % Rand)
  { file: 'icon-maskable-512.png', size: 512, svg: icon(512, { rx: 0, scale: 0.68 }) },
  // Apple rundet selbst ab: vollflächig, ohne Transparenz
  { file: 'apple-touch-icon.png', size: 180, svg: icon(180, { rx: 0, scale: 0.8 }) },
];

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
for (const j of jobs) {
  const page = await browser.newPage({ viewport: { width: j.size, height: j.size } });
  await page.setContent(`<html><body style="margin:0;background:${BRAND_LIGHT.brandSoft}">${j.svg}</body></html>`);
  await page.screenshot({ path: resolve(out, j.file), omitBackground: false });
  await page.close();
  console.log('geschrieben', j.file);
}
await browser.close();
