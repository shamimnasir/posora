/**
 * Pictures for the paid PDFs, taken from every item's own model:
 *   private-downloads/print-art/<world>-<cat>-<item>.jpg   colour, for the cards
 *   private-downloads/print-art/<world>-<cat>-<item>.line.png   outline, for the colouring pages
 *
 *   node scripts/make-print-art.mjs [--world=physics] [--cat=0,1] [--item=2] [--base=http://localhost:4321]
 *
 * Needs the dev server. Run it after changing a scene, before
 * scripts/generate-digital-packs.mjs.
 */
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const list = (k) => arg(k, '').split(',').filter(Boolean);
const base = arg('base', 'http://localhost:4321'), only = list('world'), cats = list('cat').map(Number), picks = list('item').map(Number);
const WORLDS = ['space', 'physics', 'chemistry', 'life', 'nature', 'food', 'math', 'money', 'language', 'social', 'discovery'];
const out = new URL('../private-downloads/print-art/', import.meta.url); mkdirSync(out, { recursive: true });
const W = 900, H = 675;
const png = (url) => Buffer.from(url.split(',')[1], 'base64');

/** Both renders cut to the same box, so the outline sits exactly on the picture. */
async function prepare(colorUrl, shapeUrl) {
  const color = png(colorUrl), { data, info } = await sharp(color).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let x0 = info.width, y0 = info.height, x1 = 0, y1 = 0;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 <= x0) throw new Error('empty picture');
  const box = { left: Math.max(0, x0 - 6), top: Math.max(0, y0 - 6), width: 0, height: 0 };
  box.width = Math.min(info.width - box.left, x1 - box.left + 7); box.height = Math.min(info.height - box.top, y1 - box.top + 7);
  const fit = (buf) => sharp(buf).extract(box).resize(W, H, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).ensureAlpha();
  return { shape: await fit(png(shapeUrl)).raw().toBuffer(), flat: await fit(color).raw().toBuffer() };
}

/** Outline = where the surface turns sharply, where it ends, or where its colour changes strongly. */
async function outline(shape, flat, file, speck) {
  const edge = Buffer.alloc(W * H);
  const lum = (b, i) => (b[i] * 0.3 + b[i + 1] * 0.59 + b[i + 2] * 0.11);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = (y * W + x) * 4; let e = 0;
    for (const j of [i + 4, i + W * 4, i + W * 4 + 4]) {
      const turn = Math.abs(shape[i] - shape[j]) + Math.abs(shape[i + 1] - shape[j + 1]) + Math.abs(shape[i + 2] - shape[j + 2]);
      const rim = Math.abs(shape[i + 3] - shape[j + 3]) > 90 || Math.abs(flat[i + 3] - flat[j + 3]) > 110;
      const hue = Math.abs(flat[i] - flat[j]) + Math.abs(flat[i + 1] - flat[j + 1]) + Math.abs(flat[i + 2] - flat[j + 2]);
      if (rim || turn > 120 || (hue > 130 && Math.abs(lum(flat, i) - lum(flat, j)) > 14)) e = 255;
    }
    edge[y * W + x] = e;
  }
  // Thicken to a line a child can colour up to, then drop the specks.
  const fat = await sharp(edge, { raw: { width: W, height: H, channels: 1 } }).blur(1.5).threshold(46).toColourspace('b-w').raw().toBuffer();
  const seen = new Uint8Array(W * H), stack = []; let ink = 0;
  for (let s = 0; s < W * H; s++) {
    if (seen[s] || !fat[s]) continue;
    const part = []; stack.push(s); seen[s] = 1;
    while (stack.length) { const k = stack.pop(); part.push(k); for (const n of [k - 1, k + 1, k - W, k + W]) if (n >= 0 && n < W * H && !seen[n] && fat[n]) { seen[n] = 1; stack.push(n); } }
    if (part.length < speck) for (const k of part) fat[k] = 0; else ink += part.length;
  }
  for (let k = 0; k < W * H; k++) fat[k] = fat[k] ? 20 : 255;
  await sharp(fat, { raw: { width: W, height: H, channels: 1 } }).png({ palette: true, colours: 4, compressionLevel: 9 }).toFile(file);
  return ink / (W * H);
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
// How much of each outline is ink: a page picks drawings that are neither bare nor too busy.
const INK = new URL('ink.json', out), ink = existsSync(INK) ? JSON.parse(readFileSync(INK, 'utf8')) : {};
let made = 0; const bad = [];
for (const world of only.length ? only : WORLDS) {
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 2 }); await ctx.routeWebSocket(/.*/, () => {});
  const page = await ctx.newPage(); await page.goto(`${base}/${world}/?cat=0&item=0`, { waitUntil: 'load' });
  const data = await page.evaluate(() => JSON.parse(document.getElementById('world-data').textContent).map((c) => c.items));
  for (let c = 0; c < data.length; c++) {
    if (cats.length && !cats.includes(c)) continue;
    for (let i = 0; i < data[c].length; i++) {
      if (picks.length && !picks.includes(i)) continue;
      try {
        await page.evaluate(([cat, item]) => document.querySelector('#world, #space-world').dispatchEvent(new CustomEvent('posora:open-item', { detail: { cat, item } })), [c, i]);
        await page.waitForFunction(([n]) => { const e = document.querySelector('#item-stage'); return e.dataset.item === n && e.dataset.ready === '1' && e.posoraStage.info().pending === 0; }, [data[c][i]], { timeout: 30000 });
        const [a, b] = await page.evaluate(() => { const st = document.querySelector('#item-stage').posoraStage, g = st.info().goals[0].at, q = (g[0] + g[1]) / 2; return [st.portrait(q), st.portrait(q, true)]; });
        const { shape, flat } = await prepare(a, b), name = `${world}-${c}-${i}`;
        await sharp(flat, { raw: { width: W, height: H, channels: 4 } }).resize(520, 390).flatten({ background: '#ffffff' }).jpeg({ quality: 82, mozjpeg: true }).toFile(new URL(`${name}.jpg`, out).pathname);
        ink[name] = +(await outline(shape, flat, new URL(`${name}.line.png`, out).pathname, world === 'space' ? 700 : 130)).toFixed(4);
        made++;
      } catch (e) { bad.push(`${world}-${c}-${i} ${data[c][i]}: ${e.message.split('\n')[0]}`); }
    }
  }
  console.log(`${world}: done (${made} so far)`); await ctx.close();
}
await browser.close(); writeFileSync(INK, JSON.stringify(ink));
console.log(`${made} items`); if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
