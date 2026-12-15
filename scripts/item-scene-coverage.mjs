/**
 * Fails if any item on the site has no scene of its own in the source.
 *
 * Fast and offline, so it can run before every deploy. It only proves a scene
 * exists; scripts/item-scene-audit.mjs opens each one in a browser and proves
 * it works.
 */
import ts from 'typescript';
import { readFileSync, existsSync } from 'node:fs';
import { worlds } from '../src/data/worlds.ts';

const dir = new URL('../src/components/explorer/items/', import.meta.url);
const ready = JSON.parse(readFileSync(new URL('../src/data/ready-scenes.json', import.meta.url), 'utf8'));
const problems = []; const rows = []; let total = 0, have = 0;
for (const w of worlds) {
  let n = 0, ok = 0;
  w.cats.forEach((c, ci) => {
    n += c.items.length;
    const file = new URL(`${w.slug}-${ci}.ts`, dir);
    if (!existsSync(file)) { problems.push(`${w.slug}-${ci}.ts is missing (${c.n}, ${c.items.length} items)`); return; }
    // Its picture is on the chips, the album and the world cards, and its category must be offered.
    c.items.forEach((it, i) => { if (!existsSync(new URL(`../public/items/${w.slug}-${ci}-${i}.webp`, import.meta.url))) problems.push(`${w.slug}-${ci} ${c.n}: no picture for ${it}`); });
    if (!ready[w.slug]?.includes(ci)) problems.push(`${w.slug}-${ci} ${c.n}: not listed in ready-scenes.json, so nobody sees it`);
    const text = readFileSync(file, 'utf8'), src = ts.createSourceFile(file.pathname, text, ts.ScriptTarget.Latest, true);
    // The scenes are the object literals typed CategoryScenes, or exported as default.
    const keys = new Set(); const dupes = [], drafts = new Set(), bodies = new Map();
    const named = new Map(); const collect = (o) => { for (const p of o.properties) if (p.name) { const k = p.name.text ?? p.name.getText(); if (keys.has(k)) dupes.push(k); keys.add(k);
      // A draft has one-letter words, or is another item's scene with only the text changed.
      const code = p.getText().slice(p.name.getText().length), strip = code.replace(/'[^']*'|"[^"]*"|`[^`]*`/g, '""').replace(/\s+/g, ' ');
      if (/\b(ctl|ask|yes): '.?'/.test(code)) drafts.add(k);
      if (strip.length > 160) { const twin = bodies.get(strip); if (twin) { drafts.add(k); drafts.add(twin); } else bodies.set(strip, k); }
    } };
    src.forEachChild((s) => {
      if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) { let i = d.initializer; while (i && (ts.isSatisfiesExpression(i) || ts.isAsExpression(i))) i = i.expression; if (i && ts.isObjectLiteralExpression(i)) named.set(d.name.getText(), i); }
      if (ts.isExportAssignment(s)) { let e = s.expression; while (ts.isSatisfiesExpression(e) || ts.isAsExpression(e)) e = e.expression; if (ts.isIdentifier(e)) e = named.get(e.text); if (e && ts.isObjectLiteralExpression(e)) collect(e); }
    });
    for (const it of c.items) { if (drafts.has(it)) problems.push(`${w.slug}-${ci} ${c.n}: the scene for ${it} is a draft or a copy of another`); else if (keys.has(it)) ok++; else problems.push(`${w.slug}-${ci} ${c.n}: no scene for ${it}`); }
    for (const k of keys) if (!c.items.includes(k)) problems.push(`${w.slug}-${ci} ${c.n}: scene "${k}" matches no item`);
    for (const k of dupes) problems.push(`${w.slug}-${ci}: "${k}" is defined twice`);
    if (/[–—]/.test(c.items.reduce((t, it) => t.replaceAll(it, ""), text))) problems.push(`${w.slug}-${ci}: contains an en or em dash`);
  });
  total += n; have += ok; rows.push(`${w.slug.padEnd(11)} ${String(ok).padStart(3)} / ${n}`);
}
console.log(rows.join('\n')); console.log(`\nitems with a scene of their own: ${have} / ${total}`);
if (problems.length) { console.error(`\n${problems.length} problems`); problems.forEach((p) => console.error('- ' + p)); process.exit(1); }
