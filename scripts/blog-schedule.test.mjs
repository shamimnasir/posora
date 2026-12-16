/**
 * Scheduled blog publishing: an article is invisible until its Dhaka day.
 *   npm run test:blog-schedule
 * The data modules import without file extensions, so they are bundled with
 * esbuild (already installed with Astro) and loaded from memory.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const entry = fileURLToPath(new URL('./blog-schedule-entry.ts', import.meta.url));
const out = await build({
  stdin: {
    contents: `export * from '../src/data/blog'; export { SCHEDULE } from '../src/data/posts/scheduled';`,
    resolveDir: fileURLToPath(new URL('.', import.meta.url)), sourcefile: entry, loader: 'ts',
  },
  bundle: true, platform: 'node', format: 'esm', write: false, logLevel: 'silent',
});
const blog = await import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString('base64')}`);
const { ALL_POSTS, SCHEDULE, livePosts, isPublished, blogToday } = blog;
const scheduled = ALL_POSTS.filter((p) => p.slug in SCHEDULE);
const days = [...new Set(Object.values(SCHEDULE))].sort();

test('every date in the calendar has its article, and every article its date', () => {
  for (const slug of Object.keys(SCHEDULE)) assert.ok(ALL_POSTS.some((p) => p.slug === slug), `no article written for ${slug}`);
  for (const p of scheduled) assert.equal(p.updated, SCHEDULE[p.slug], p.slug);
});

test('an article is hidden before its day and shown from its day on', () => {
  for (const p of scheduled) {
    const before = new Date(`${p.updated}T00:00:00+06:00`).getTime() - 1;
    assert.equal(isPublished(p, blogToday(new Date(before))), false, `${p.slug} visible a moment before Dhaka midnight`);
    assert.equal(isPublished(p, blogToday(new Date(before + 1))), true, `${p.slug} hidden at Dhaka midnight`);
    assert.equal(livePosts(p.updated).includes(p), true);
  }
  const first = days[0];
  const dayBefore = new Date(Date.parse(`${first}T00:00:00Z`) - 86400000).toISOString().slice(0, 10);
  assert.equal(livePosts(dayBefore).some((p) => p.slug in SCHEDULE), false);
});

test('the calendar is sane: no typo years, nothing in the far future', () => {
  for (const day of days) {
    assert.match(day, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(day >= '2026-12-16' && day <= '2027-12-31', `suspicious date ${day}`);
  }
});

test('no published article links to one that is not published yet', () => {
  const when = new Map(ALL_POSTS.map((p) => [p.slug, p.updated]));
  for (const day of days) {
    for (const p of livePosts(day)) {
      const text = JSON.stringify([p.refs, p.sections, p.intro, p.faq]);
      for (const [, slug] of text.matchAll(/(?<![\w.])\/blog\/([a-z0-9-]+)\//g)) {
        assert.ok(when.has(slug), `${p.slug} links to /blog/${slug}/, which does not exist`);
        assert.ok(when.get(slug) <= day, `${p.slug} (live ${p.updated}) links to /blog/${slug}/, live only from ${when.get(slug)}`);
      }
    }
  }
});

test('new articles meet the house rules', () => {
  for (const p of scheduled) {
    const all = JSON.stringify(p);
    assert.ok(!all.includes('\u2014'), `${p.slug}: em dash`);
    assert.ok(!all.includes('\u2013'), `${p.slug}: en dash`);
    assert.ok(p.title.length <= 70, `${p.slug}: title ${p.title.length} characters`);
    assert.ok(p.description.length <= 155, `${p.slug}: description ${p.description.length} characters`);
    assert.ok((p.featuredAnswer ?? '').length >= 120, `${p.slug}: featured answer too short`);
    assert.ok(p.sections.length >= 4, `${p.slug}: only ${p.sections.length} sections`);
    for (const r of p.refs) assert.ok(r.href.startsWith('/') || r.href.startsWith('https://'), `${p.slug}: odd link ${r.href}`);
  }
});
