/**
 * Opens every item on the site in a real browser and fails if one has no
 * working experiment of its own.
 *
 * The older audits only counted figures in collections.ts, and checked that a
 * canvas existed. Both passed while 612 of 835 items showed the same scene as
 * their neighbour. This one drives the actual page: pick the category, press
 * the item, then look at what was drawn.
 *
 *   node scripts/item-scene-audit.mjs                      everything
 *   node scripts/item-scene-audit.mjs --world=physics --cat=0,3
 *   --base=http://localhost:4321   --sheets=/some/dir (contact sheets)   --phone
 *
 * Fails on: no scene, blank canvas, a slider that changes nothing, a sentence
 * that never changes, a challenge already met at the start or impossible to
 * reach, anything outside the picture, two items that look the same, a model
 * that never loads, and any console error.
 */
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const base = arg('base', 'http://localhost:4321'), sheets = arg('sheets', ''), phone = process.argv.includes('--phone');
const WORLDS = ['space', 'physics', 'chemistry', 'life', 'nature', 'food', 'math', 'money', 'language', 'social', 'discovery'];
const worlds = arg('world', '').split(',').filter(Boolean), cats = arg('cat', '').split(',').filter(Boolean).map(Number);
const run = worlds.length ? worlds : WORLDS;
if (sheets) mkdirSync(sheets, { recursive: true });
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });

const problems = [], tally = {};
const note = (where, what) => { problems.push(`${where}: ${what}`); };

/** Runs in the page. Draw the current item at several slider positions and measure the pictures. */
async function look() {
  const el = document.querySelector('#item-stage'), st = el.posoraStage, info = st.info();
  const W = 96, H = 72, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true });
  const grab = async (q, t) => {
    const r = st.at(q, t), cost = st.info(); const im = new Image(); im.src = r.png; await im.decode();
    g.clearRect(0, 0, W, H); g.drawImage(im, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data; let on = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 120) on++;
    return { calls: cost.calls, tris: cost.tris, say: r.say, out: r.out, png: r.png, d: [...d], on: on / (W * H) };
  };
  const diff = (a, b) => { let n = 0; for (let i = 0; i < a.d.length; i += 4) { const k = Math.abs(a.d[i] - b.d[i]) + Math.abs(a.d[i + 1] - b.d[i + 1]) + Math.abs(a.d[i + 2] - b.d[i + 2]) + Math.abs(a.d[i + 3] - b.d[i + 3]); if (k > 60) n++; } return n / (W * H); };
  const shots = []; for (const q of [info.start, 0, 0.5, 1]) shots.push(await grab(q, 0.8));
  const says = new Set(); for (let i = 0; i <= 40; i++) says.add(st.say(i / 40));
  const longest = Math.max(...[...says].map((s) => s.length));
  info.calls = Math.max(...shots.map((s) => s.calls)); info.tris = Math.max(...shots.map((s) => s.tris));
  return { info, change: Math.max(diff(shots[1], shots[3]), diff(shots[1], shots[2]), diff(shots[2], shots[3])), on: Math.min(...shots.map((s) => s.on)), out: Math.max(...shots.map((s) => s.out)), says: says.size, longest, sayList: [...says], thumb: shots[0].d, pngs: shots.map((s) => s.png) };
}

for (const world of run) {
  const ctx = await browser.newContext({ viewport: phone ? { width: 375, height: 812 } : { width: 1280, height: 900 }, isMobile: phone, hasTouch: phone });
  // The dev server reloads pages when any file is saved; an audit must not be interrupted by that.
  await ctx.routeWebSocket(/.*/, () => {});
  const page = await ctx.newPage(); let where = world;
  page.on('pageerror', (e) => note(where, `page error: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/inline script|Content Security Policy|favicon/.test(m.text())) note(where, `console: ${m.text().slice(0, 200)}`); });
  await page.goto(`${base}/${world}/?cat=0&item=0`, { waitUntil: 'load' });
  const data = await page.evaluate(() => (document.getElementById('world-data') ? JSON.parse(document.getElementById('world-data').textContent).map((c) => ({ n: c.n, items: c.items })) : null));
  if (!data) { note(world, 'no item data on the page'); await ctx.close(); continue; }
  let good = 0, all = 0;
  for (let ci = 0; ci < data.length; ci++) {
    if (cats.length && !cats.includes(ci)) continue;
    const seen = [], cells = [];
    for (let ii = 0; ii < data[ci].items.length; ii++) {
      const name = data[ci].items[ii]; where = `${world}-${ci} ${data[ci].n} / ${name}`; all++; const before = problems.length;
      await page.evaluate(([c, i]) => { const open = document.querySelector('#world, #space-world'); open.dispatchEvent(new CustomEvent('posora:open-item', { detail: { cat: c, item: i } })); }, [ci, ii]);
      const ok = await page.waitForFunction(([n]) => { const e = document.querySelector('#item-stage'); return e && e.dataset.item === n && e.dataset.ready && e.dataset.ready !== ''; }, [name], { timeout: 20000 }).then(() => true, () => false);
      const state = ok ? await page.evaluate(() => document.querySelector('#item-stage').dataset.ready) : 'timeout';
      if (state !== '1') { note(where, state === 'none' ? 'no scene of its own' : `stage never became ready (${state})`); continue; }
      await page.waitForFunction(() => document.querySelector('#item-stage').posoraStage.info().pending === 0, null, { timeout: 30000 }).catch(() => note(where, 'a 3D model never loaded'));
      let r; try { r = await page.evaluate(look); } catch (e) { note(where, `could not draw: ${e.message.slice(0, 160)}`); continue; }
      const i = r.info;
      if (r.on < 0.02) note(where, `almost nothing drawn (${(r.on * 100).toFixed(1)}% of the picture)`);
      if (r.change < 0.012) note(where, `the slider changes nothing you can see (${(r.change * 100).toFixed(2)}%)`);
      if (r.says < 2) note(where, 'the sentence never changes');
      if (r.longest > 150) note(where, `a sentence is ${r.longest} characters long`);
      if (r.out > 1.04) note(where, `something leaves the picture (${r.out.toFixed(2)})`);
      if (!i.goals.length) note(where, 'no challenge');
      const pos = i.steps ? Array.from({ length: i.steps }, (_, n) => n / (i.steps - 1)) : Array.from({ length: 101 }, (_, n) => n / 100);
      const start = i.steps ? Math.round(i.start * (i.steps - 1)) / (i.steps - 1) : i.start;
      i.goals.forEach((g, n) => {
        if (!pos.some((q) => q >= g.at[0] - 1e-6 && q <= g.at[1] + 1e-6)) note(where, `challenge ${n + 1} cannot be reached`);
        if (!i.steps && g.at[1] - g.at[0] < 0.045) note(where, `challenge ${n + 1} is too narrow for a finger`);
        if (n === 0 && start >= g.at[0] && start <= g.at[1]) note(where, 'challenge 1 is already solved at the start');
      });
      const text = JSON.stringify([i, r.sayList]); if (/[–—]/.test(text)) note(where, 'contains an en or em dash'); if (/[0-9]/.test(r.sayList.join('') + i.goals.map((g) => g.ask + g.yes).join('') + i.ctl + i.ends.join(''))) note(where, 'contains English digits');
      for (const [other, t] of seen) { let n = 0; for (let k = 0; k < t.length; k += 4) if (Math.abs(t[k] - r.thumb[k]) + Math.abs(t[k + 1] - r.thumb[k + 1]) + Math.abs(t[k + 2] - r.thumb[k + 2]) + Math.abs(t[k + 3] - r.thumb[k + 3]) > 60) n++; if (n / (t.length / 4) < 0.012) note(where, `looks the same as ${other}`); }
      seen.push([name, r.thumb]); cells.push({ name, pngs: r.pngs, says: [r.sayList[0], r.sayList.at(-1)], calls: i.calls, tris: i.tris });
      if (i.calls > 260) note(where, `${i.calls} draw calls`); if (i.tris > 420000) note(where, `${i.tris} triangles`);
      if (problems.length === before) good++;
    }
    if (sheets && cells.length) {
      const sp = await browser.newPage({ viewport: { width: 1320, height: 200 } });
      await sp.setContent(`<body style="margin:0;background:#10183a;color:#fff;font:15px 'Noto Sans Bengali','Kohinoor Bangla',sans-serif">${cells.map((c) => `<div style="display:flex;align-items:center;border-bottom:1px solid #345"><div style="width:110px;padding:4px;font-size:13px">${c.name}<br><small>${c.calls}c ${Math.round(c.tris / 1000)}k</small></div>${c.pngs.map((p) => `<img src="${p}" style="width:300px;height:210px;object-fit:contain">`).join('')}</div>`).join('')}</body>`);
      await sp.waitForTimeout(150); await sp.screenshot({ path: join(sheets, `${world}-${ci}.png`), fullPage: true }); await sp.close();
    }
  }
  tally[world] = [good, all]; console.log(`${world.padEnd(10)} ${good}/${all} items have a working experiment of their own`);
  await ctx.close();
}
await browser.close();
if (sheets) writeFileSync(join(sheets, 'problems.txt'), problems.join('\n'));
const sum = Object.values(tally).reduce((a, [g, n]) => [a[0] + g, a[1] + n], [0, 0]);
console.log(`\nTOTAL ${sum[0]}/${sum[1]}`);
if (problems.length) { console.log(`\n${problems.length} problems:`); for (const p of problems.slice(0, 400)) console.log('  ' + p); process.exit(1); }
console.log('✓ every item opens its own model, reacts to its slider and can be solved');
