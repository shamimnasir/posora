/**
 * Photographs every item's own model for the picture chips, the world cards
 * and the home page: public/items/<world>-<category>-<item>.webp.
 *
 *   node scripts/make-item-thumbs.mjs [--world=physics] [--cat=0,1] [--base=http://localhost:4321]
 *
 * Run it after changing a scene, with the dev server up, and bump VERSION in
 * src/lib/item-thumb.ts.
 */
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const base = arg('base', 'http://localhost:4321'), only = arg('world', '').split(',').filter(Boolean), cats = arg('cat', '').split(',').filter(Boolean).map(Number);
const WORLDS = ['space', 'physics', 'chemistry', 'life', 'nature', 'food', 'math', 'money', 'language', 'social', 'discovery'];
const out = new URL('../public/items/', import.meta.url); mkdirSync(out, { recursive: true });
const READY = new URL('../src/data/ready-scenes.json', import.meta.url), ready = JSON.parse(readFileSync(READY, 'utf8'));
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
let made = 0, bytes = 0; const bad = [];
for (const world of only.length ? only : WORLDS) {
  const ctx = await browser.newContext({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 1 }); await ctx.routeWebSocket(/.*/, () => {});
  const page = await ctx.newPage(); await page.goto(`${base}/${world}/?cat=0&item=0`, { waitUntil: 'load' });
  const data = await page.evaluate(() => JSON.parse(document.getElementById('world-data').textContent).map((c) => c.items));
  for (let c = 0; c < data.length; c++) {
    if (cats.length && !cats.includes(c)) continue;
    const before = bad.length;
    for (let i = 0; i < data[c].length; i++) {
      await page.evaluate(([cat, item]) => document.querySelector('#world, #space-world').dispatchEvent(new CustomEvent('posora:open-item', { detail: { cat, item } })), [c, i]);
      const ok = await page.waitForFunction(([n]) => { const e = document.querySelector('#item-stage'); return e.dataset.item === n && e.dataset.ready === '1' && e.posoraStage.info().pending === 0; }, [data[c][i]], { timeout: 30000 }).then(() => true, () => false);
      if (!ok) { bad.push(`${world}-${c} ${data[c][i]}`); continue; }
      // The solved state of the first challenge is when a scene looks most like itself.
      const url = await page.evaluate(() => { const st = document.querySelector('#item-stage').posoraStage, g = st.info().goals[0].at; return st.portrait((g[0] + g[1]) / 2); });
      const trimmed = await sharp(Buffer.from(url.split(',')[1], 'base64')).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 8 }).toBuffer();
      const info = await sharp(trimmed).resize(176, 132, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 74, alphaQuality: 80, effort: 6 }).toFile(new URL(`${world}-${c}-${i}.webp`, out).pathname);
      made++; bytes += info.size;
    }
    // Only a category with every picture is offered to the pages.
    const list = new Set(ready[world] ?? []); if (bad.length === before) list.add(c); else list.delete(c);
    ready[world] = [...list].sort((a, b) => a - b);
  }
  console.log(`${world}: done`); await ctx.close();
}
await browser.close();
writeFileSync(READY, `{\n${WORLDS.filter((w) => ready[w]?.length).map((w) => `  ${JSON.stringify(w)}: ${JSON.stringify(ready[w])}`).join(',\n')}\n}\n`);
console.log(`${made} pictures, ${(bytes / 1024 / 1024).toFixed(2)} MB`); if (bad.length) { console.error(`no picture for: ${bad.join(', ')}`); process.exit(1); }
