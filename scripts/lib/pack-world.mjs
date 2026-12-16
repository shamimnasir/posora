/**
 * One world's PDF: cover, contents, the world's own special pages (letters for
 * language, numbers, clocks and money for math, the bodies for space), then
 * for every readable category a পড়ো card page, the অনুশীলনী and the যাচাই,
 * then the world's missions on paper, and every answer collected at the end.
 * All content comes from the snapshot; this file only lays it out.
 */
import { esc, escName, bn, fromBn, OPT, shuffle, shuffleMoved, block, keep, group, cutFrame, picture, outline, inkOf, qr, rng } from './pack-kit.mjs';

const BLANK = '______';

export const secHead = (eyebrow, title, lede = '', extra = '') => keep(`<div class="sec-head"><span class="eyebrow">${esc(eyebrow)}</span><span class="h1">${esc(title)}</span>${lede ? `<p class="lede">${esc(lede)}</p>` : ''}</div>${extra}`);
/** A section heading with a QR code beside it: the same chapter, live on the site. */
const qrHead = (eyebrow, title, lede, url) => keep(`<div class="sec-head hasqr"><div class="htxt"><span class="eyebrow">${esc(eyebrow)}</span><span class="h1">${esc(title)}</span><p class="lede">${esc(lede)}</p></div><div class="qrbox">${qr(url)}<span>থ্রিডিতে দেখতে ফোনের ক্যামেরা ধরো</span></div></div>`);
export const nameBar = () => `<div class="namebar"><span>নাম <i></i></span><span style="flex:.6">তারিখ <i></i></span></div>`;
const subHead = (t, inst = '') => keep(`<p class="h2">${esc(t)}</p>${inst ? `<p class="inst">${esc(inst)}</p>` : ''}`);

/* ---------------- dotted tracing glyphs ---------------- */
/**
 * A tracing cell: the glyph in pale grey for a child to write over (or solid
 * for the model). HTML, not SVG, so a wide letter or a long word grows its
 * cell instead of being clipped; `w` is only the minimum width.
 */
export function traceGlyph(text, { w = 19, h = 19, size = 16, solid = false } = {}) {
  // Chandrabindu sits above its letter, so alone it needs headroom.
  const high = /^[◌ঁ]+$/u.test(text);
  return `<span class="tg${solid ? ' solid' : ''}" style="min-width:${w}mm;height:${h}mm;font-size:${(size * (high ? 1.6 : 2.2)).toFixed(1)}pt${high ? ';padding-top:5mm' : ''}">${esc(text)}</span>`;
}

/* ---------------- category pages ---------------- */
function factCard(it) {
  const chips = (it.chips ?? []).filter((c) => c && c !== it.name).slice(0, 3);
  return `<div class="blk card">${cutFrame}<span class="snip">✂</span><div class="ctop">${picture(it.art)}<div><div class="nm">${escName(it.name)}</div>${chips.length ? `<div class="chips">${chips.map((c) => `<span class="pill">${esc(c)}</span>`).join('')}</div>` : ''}</div></div><p class="l1">${esc(it.l1)}</p>${it.fun ? `<p class="fun"><b>মজার তথ্য:</b> ${esc(it.fun)}</p>` : ''}</div>`;
}

/** A blank card to finish the set: the child adds one thing this topic left out. */
function ownCard() {
  return `<div class="blk card own">${cutFrame}<span class="snip">✂</span><div class="nm"><span class="em" aria-hidden="true">✎</span>নিজের কার্ড</div><p class="small muted">এই বিভাগে আর কী থাকতে পারত? একটা নাম লেখো, ছবি আঁকো, আর এক লাইনে লেখো কেন।</p><div class="ownpic"></div><div class="ownl"><i></i><i></i></div></div>`;
}

function promptHtml(prompt) {
  const parts = String(prompt).split(BLANK);
  if (parts.length === 1) return { html: esc(prompt), inline: false };
  return { html: parts.map(esc).join('<span class="blank"></span>'), inline: true };
}

export function categorySections(world, cat, n, keys) {
  const label = `বিভাগ ${bn(n)}`;
  const sections = [];
  sections.push({
    id: `rd-${cat.index}`, cont: `${cat.name} · পড়ো`,
    parts: [
      qrHead(`${label} · পড়ো`, cat.name, `${bn(cat.items.length)}টি কার্ড। জোরে পড়ো, তারপর দাগ ধরে কেটে নাও। কার্ড উল্টে রেখে একজন নাম বলবে, আরেকজন মনে করে বলবে কার্ডে কী লেখা ছিল।`, `https://posora.com/${world.slug}/?cat=${cat.index}`),
      group('cards', [...cat.items.map(factCard), ...(cat.items.length % 2 ? [ownCard()] : [])]),
    ],
  });
  const col = colouring(cat);
  if (col) sections.push({ id: `cl-${cat.index}`, cont: `${cat.name} · রং করো`, parts: [secHead(`${label} · রং করো`, cat.name, 'ছবিগুলো এই বিভাগের মডেল থেকে আঁকা। আগে রং করো, তারপর ধূসর নামের ওপর পেন্সিল বুলিয়ে লেখো। আসল রং দেখতে কার্ডের ছবি মেলাও।', nameBar()), group('colour', col)] });
  const ws = cat.worksheet;
  if (ws) {
    const blanks = ws.blanks.map((b) => {
      const p = promptHtml(b.prompt);
      return block(`<div class="bl"><span class="num">${bn(b.n)}.</span><div>${p.html}${p.inline ? '' : `<div class="ansline">কোনটির কথা? <i></i></div>`}</div></div>`);
    });
    const match = matchExercise(cat, ws);
    sections.push({
      id: `ws-${cat.index}`, cont: `${cat.name} · অনুশীলনী`,
      parts: [
        secHead(`${label} · অনুশীলনী`, cat.name, '', nameBar()),
        block(`<div class="bank"><p class="h3">শব্দের ঝুড়ি</p>${ws.bank.map((w) => `<span class="pill">${escName(w)}</span>`).join('')}</div>`),
        subHead('ক. শূন্যস্থান পূরণ করো', 'প্রতিটি বাক্য পড়ো। ঝুড়ি থেকে ঠিক নামটা বেছে খালি দাগে লেখো। যে বাক্যে খালি দাগ নেই, তার নিচের দাগে লেখো বাক্যটা কোনটির কথা বলছে।'),
        group('blanks', blanks),
        ...(match ? match.parts : []),
      ],
    });
    keys.push({
      title: `${label} · ${cat.name} · অনুশীলনী`, ref: `ws-${cat.index}`,
      rows: [
        `<b>ক.</b> ${ws.blanks.map((b) => `${bn(b.n)}. ${escName(b.answer)}`).join(' · ')}`,
        ...(match ? [`<b>খ.</b> ${match.key}`] : []),
      ],
    });
  }
  const search = wordSearch(world, cat);
  if (search) {
    sections.push({ id: `wz-${cat.index}`, cont: `${cat.name} · শব্দ খোঁজা`, flow: true, parts: [block('<div class="sep"></div>'), ...search.parts] });
    keys.push({ title: `${label} · ${cat.name} · শব্দ খোঁজা`, ref: `wz-${cat.index}`, rows: [search.key] });
  }
  // The paper quiz asks about the cards' মজার তথ্য, not the sentences the
  // অনুশীলনী already blanked; the site's quiz is the fallback for a category
  // whose facts all name their own item.
  const quiz = cat.factQuiz?.length >= 4 ? cat.factQuiz : cat.quiz;
  if (quiz?.length) {
    const facts = quiz === cat.factQuiz;
    const qs = quiz.map((q, i) => {
      const p = promptHtml(q.prompt);
      return block(`<div class="q"><span class="num">${bn(i + 1)}.</span><div><div>${p.html}</div><div class="opts${q.options.every((o) => Array.from(o).length <= 13) ? ' four' : ''}">${q.options.map((o, k) => `<span class="opt"><span class="o">${OPT[k]}</span>${escName(o)}</span>`).join('')}</div></div></div>`);
    });
    sections.push({
      id: `qz-${cat.index}`, cont: `${cat.name} · যাচাই`, flow: false,
      parts: [
        secHead(`${label} · যাচাই`, cat.name, facts
          ? 'প্রতিটি মজার তথ্য কোন কার্ডের? ঠিক নামের গোলটা ভরাট করো। আগে কার্ড না দেখে চেষ্টা করো।'
          : 'প্রতিটি বর্ণনা কোনটির, চারটি নামের মধ্য থেকে বেছে গোলটা ভরাট করো। আগে কার্ড না দেখে চেষ্টা করো।', nameBar()),
        group('mcq', qs),
        block(`<div class="reflect"><b>পেলাম <i class="sc"></i> / ${bn(quiz.length)}</b><span class="rl">আজ নতুন শিখলাম <i></i></span><span class="stars">☆☆☆☆☆</span></div>`),
      ],
    });
    keys.push({
      title: `${label} · ${cat.name} · যাচাই`, ref: `qz-${cat.index}`,
      rows: [quiz.map((q, i) => `${bn(i + 1)}. <b>${OPT[q.answer]}</b> ${escName(q.options[q.answer])}`).join(' · ')],
    });
  }
  return sections;
}

/** Six outlines to colour, the ones that are neither bare nor too busy. */
function colouring(cat) {
  // Stars and galaxies are light, not shapes: their outlines are scribbles.
  if (/^space-[23]-/.test(cat.items[0]?.art ?? '')) return null;
  const good = cat.items.map((it) => ({ it, ink: inkOf(it.art) })).filter((x) => x.ink > 0.016 && x.ink < 0.1);
  if (good.length < 4) return null;
  const take = new Set(good.slice().sort((a, b) => Math.abs(a.ink - 0.045) - Math.abs(b.ink - 0.045)).slice(0, good.length >= 6 ? 6 : 4));
  return good.filter((x) => take.has(x)).map(({ it }) => block(`<div class="colc${take.size < 6 ? ' big' : ''}">${outline(it.art)}<div class="coln">${traceGlyph(escPlain(it.name), { w: 60, h: 12, size: Array.from(it.name).length > 18 ? 6 : 8 })}</div></div>`));
}
const escPlain = (name) => String(name).replace(/(^|[\s,(])([ঁ-ঃা-ৄেৈোৌৗ])/gu, '$1◌$2');

/** Bangla letters as a reader counts them: a conjunct with its vowel sign is one square. */
const clusters = (w) => w.match(/(?:[ক-হড়ঢ়য়ৎ]়?(?:্[ক-হড়ঢ়য়]়?)*|[অ-ঔ](?:্য)?)[া-ৌৗ]*[ঁ-ঃ]*/gu) ?? [];

/**
 * A word search made from the cards' own names. Every word is placed once,
 * left to right, downwards or on the diagonal, and the grid is refused if the
 * filling happens to spell a word a second time.
 */
function wordSearch(world, cat) {
  const N = 9, words = new Map(); let least = 3;
  const ok = (w) => { const c = clusters(w); return c.length >= least && c.length <= 7 && c.join('') === w ? c : null; };
  const names = cat.items.map((it) => it.name.replace(/\(.*?\)/g, '').trim());
  for (const n of names) { const c = ok(n); if (c) words.set(n, c); }
  if (words.size < 7) for (const n of names) for (const w of n.split(/[\s,-]+/)) { if (words.size >= 8) break; const c = ok(w); if (c && ![...words.keys()].some((x) => x.includes(w) || w.includes(x))) words.set(w, c); }
  // A chapter of short names (মূল, ফুল, পাতা) still gets its grid.
  if (words.size < 5) { least = 2; for (const n of names) { const c = ok(n); if (c && words.size < 8) words.set(n, c); } }
  let list = [...words]; list = list.filter(([w]) => !list.some(([x]) => x !== w && x.includes(w)));
  if (list.length < 5) return null;
  list = shuffle(list, `${world.slug}:${cat.index}:wz`).slice(0, 8).sort((a, b) => b[1].length - a[1].length);
  const DIR = [[0, 1], [1, 0], [1, 1]], common = list.flatMap(([, c]) => c).filter((c) => Array.from(c).length < 4);
  for (let attempt = 0; attempt < 400; attempt++) {
    const r = rng(`${world.slug}:${cat.index}:wz:${attempt}`), grid = Array.from({ length: N }, () => Array(N).fill('')), at = [];
    const put = list.every(([w, c], k) => {
      for (let t = 0; t < 80; t++) {
        const [dy, dx] = DIR[(k + Math.floor(r() * 3)) % 3], y = Math.floor(r() * (N - dy * (c.length - 1))), x = Math.floor(r() * (N - dx * (c.length - 1)));
        if (c.every((ch, i) => !grid[y + dy * i][x + dx * i] || grid[y + dy * i][x + dx * i] === ch)) { c.forEach((ch, i) => { grid[y + dy * i][x + dx * i] = ch; }); at.push({ w, y, x, dir: dy && dx ? 'কোনাকুনি' : dy ? 'নিচে' : 'ডানে' }); return true; }
      }
      return false;
    });
    if (!put) continue;
    for (const row of grid) row.forEach((v, i) => { if (!v) row[i] = common[Math.floor(r() * common.length)]; });
    const count = (c) => { let n = 0; for (const [dy, dx] of DIR) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (c.every((ch, i) => grid[y + dy * i]?.[x + dx * i] === ch)) n++; return n; };
    if (!list.every(([, c]) => count(c) === 1)) continue;
    const shown = shuffle(at, `${world.slug}:${cat.index}:wzl`);
    return {
      parts: [block(`<p class="h2">শব্দ খোঁজা</p><p class="inst">কার্ডের ${bn(list.length)}টি শব্দ ছকে লুকিয়ে আছে: ডানে, নিচে বা কোনাকুনি। পেলে গোল দাগ দাও, তারপর তালিকায় টিক দাও। যুক্তবর্ণ আর কারসহ বর্ণ এক ঘরেই বসে।</p><div class="wz"><div class="wzg">${grid.flat().map((v) => `<span>${esc(v)}</span>`).join('')}</div><div class="wzl">${shown.map((p) => `<span><i class="tick"></i>${esc(p.w)}</span>`).join('')}</div></div>`)],
      key: shown.map((p) => `<b>${esc(p.w)}</b>: সারি ${bn(p.y + 1)}, ঘর ${bn(p.x + 1)} থেকে ${p.dir}`).join(' · '),
    };
  }
  return null;
}

/**
 * খ. মেলাও on the worksheet. Where at least four cards carry a picture it is
 * "কার্ডের ছবি মনে আছে?": pictures down the left, the names shuffled down
 * the right. Framed as recall of the cards, not as guessing from a picture:
 * for an idea like a law of motion the picture is a reminder, not a
 * definition. Otherwise it is the keyword matching, minus any pair whose
 * keyword repeats a word of the name ("নিউটনের প্রথম সূত্র" and "প্রথম
 * সূত্র"), which would be a giveaway rather than an exercise.
 */
function matchExercise(cat, ws) {
  const pics = shuffle(cat.items, `pp:${cat.name}`).slice(0, 5);
  if (pics.length >= 4) {
    const names = shuffleMoved(pics.map((it) => it.name), `pm:${cat.name}`);
    const rows = pics.map((it, i) => `<div class="pmrow"><span class="pmpic"><b>${bn(i + 1)}</b>${picture(it.art)}</span><span class="dot"></span><span></span><span class="dot"></span><span class="pmname">${escName(names[i])}</span></div>`).join('');
    return {
      parts: [
        keep(`<p class="h2">খ. কার্ডের ছবি মনে আছে?</p><p class="inst">পড়ো পাতার প্রতিটি কার্ডে একটা ছবি ছিল। কার্ড না দেখে বাঁয়ের ছবির বিন্দু থেকে ডানের ঠিক নামের বিন্দু পর্যন্ত দাগ টানো, তারপর কার্ড দেখে মিলিয়ে নাও।</p>`),
        block(`<div class="pm">${rows}</div>`),
      ],
      key: pics.map((it, i) => `${bn(i + 1)}. ${escName(it.name)}`).join(' · '),
    };
  }
  const words = (t) => String(t).split(/[\s,()-]+/).filter((w) => Array.from(w).length >= 3);
  const shares = (a, b) => a.includes(b) || b.includes(a) || words(a).some((w) => b.includes(w)) || words(b).some((w) => a.includes(w));
  const pairs = ws.matchKey.filter((m) => !shares(m.left, m.right));
  if (pairs.length < 4) return null;
  const right = shuffleMoved(pairs.map((m) => m.right), `mr:${cat.name}`);
  const rows = pairs.map((m, i) => `<div class="mrow"><div class="l">${escName(m.left)}</div><div></div><div class="r">${escName(right[i])}</div></div>`).join('');
  return {
    parts: [block(`<p class="h2">খ. দাগ টেনে মেলাও</p><p class="inst">বাঁ দিকের প্রতিটি নামের সঙ্গে ডান দিকের ঠিক শব্দটা একটা দাগ টেনে জোড়ো।</p><div class="match">${rows}</div>`)],
    key: pairs.map((m) => `${escName(m.left)} → ${escName(m.right)}`).join(' · '),
  };
}

/* ---------------- missions on paper ---------------- */
function solveBuild(spec) {
  const pool = spec.pool.map((p, i) => ({ ...p, i })).filter((p) => p.tags.length);
  const need = spec.need.map((x) => x.tag);
  let best = null;
  const n = pool.length;
  for (let mask = 1; mask < (1 << n); mask++) {
    const pick = pool.filter((_, k) => mask & (1 << k));
    const cost = pick.reduce((s, p) => s + p.cost, 0);
    if (cost > spec.budget) continue;
    const tags = new Set(pick.flatMap((p) => p.tags));
    if (!need.every((t) => tags.has(t))) continue;
    // Use the budget well (a whole day, a full bag) but never pay for an item twice over.
    if (!best || cost > best.cost || (cost === best.cost && pick.length < best.pick.length)) best = { pick, cost };
  }
  return best;
}

const optList = (opts) => `<div class="opts">${opts.map((o, k) => `<span class="opt"><span class="o">${OPT[k]}</span>${escName(o)}</span>`).join('')}</div>`;

export function missionSections(world, keys) {
  const out = [];
  world.missions.forEach((m, mi) => {
    const s = m.spec;
    const id = `ms-${m.index}`;
    const seed = `${world.slug}:m${m.index}`;
    const head = secHead(`মিশন ${bn(mi + 1)} · কাগজে খেলো`, m.name, s.intro);
    const parts = [head];
    const krows = [];
    if (s.type === 'order') {
      parts.push(keep(`<p class="inst">প্রতিটি সারিতে ঠিক ক্রমে সাজাও: যেটা প্রথমে আসে তার ঘরে ১, তারপরেরটায় ২, এভাবে লেখো।</p>`));
      s.rounds.forEach((r, ri) => {
        const sh = shuffleMoved(r.chain, `${seed}:${ri}`);
        parts.push(block(`<p class="h3">${bn(ri + 1)}. ${esc(r.title)}</p><div class="ord">${sh.map((c) => `<span class="ordi"><span class="box"></span>${esc(c)}</span>`).join('')}</div>`));
        krows.push(`${bn(ri + 1)}. ${r.chain.map(esc).join(' → ')}${r.note ? `<br><span class="why">${esc(r.note)}</span>` : ''}`);
      });
    } else if (s.type === 'calc') {
      parts.push(keep(`<p class="inst">হিসাব করে উত্তর ঘরে লেখো। খসড়া করার জায়গা পাশে আছে।</p>`));
      parts.push(group('calc', s.rounds.map((r, ri) => block(`<div class="calc-q"><span class="num">${bn(ri + 1)}.</span><span>${esc(r.q)}</span><span class="calc-a"><i></i>${esc(r.unit ?? s.unit)}</span></div>`))));
      s.rounds.forEach((r, ri) => krows.push(`${bn(ri + 1)}. <b>${bn(r.a)} ${esc(r.unit ?? s.unit)}</b>${r.fact ? ` <span class="why">${esc(r.fact)}</span>` : ''}`));
    } else if (s.type === 'sort') {
      const items = shuffle(s.items, `${seed}:sort`);
      parts.push(keep(`<p class="inst">প্রতিটি জিনিস কোন দলে পড়ে, সেই ঘরে টিক দাও।</p>`));
      const head = `<div class="srow sh" style="--n:${s.buckets.length}"><span>জিনিস</span>${s.buckets.map((b) => `<span>${esc(b.name)}</span>`).join('')}</div>`;
      parts.push(group('sort', items.map((it) => block(`<div class="srow" style="--n:${s.buckets.length}"><span>${esc(it.name)}</span>${s.buckets.map(() => '<span><i class="tick"></i></span>').join('')}</div>`)), head));
      s.buckets.forEach((b, bi) => krows.push(`<b>${esc(b.name)}:</b> ${s.items.filter((it) => it.bucket === bi).map((it) => esc(it.name)).join(', ')}`));
      s.items.forEach((it) => krows.push(`<span class="why">${esc(it.name)}: ${esc(it.fact)}</span>`));
    } else if (s.type === 'identify') {
      parts.push(keep(`<p class="inst">সূত্র পড়ো${s.rounds.some((r) => r.art || r.big) ? ' আর ছবিটা দেখো' : ''}, তারপর ঠিক উত্তরের গোলটা ভরাট করো।</p>`));
      parts.push(group('ident', s.rounds.map((r, ri) => {
        const art = r.art ? `<svg viewBox="0 0 100 100" class="art">${r.art}</svg>`
          : r.big ? `<span class="big${r.shadow ? ' shadow' : ''}${Array.from(r.big).length > 2 ? ' word' : ''}">${esc(r.big)}</span>` : '';
        return block(`<div class="idq">${art ? `<div class="artbox">${art}</div>` : ''}<div><p><span class="num">${bn(ri + 1)}.</span> ${esc(r.clue)}</p>${optList(r.options)}</div></div>`);
      })));
      s.rounds.forEach((r, ri) => krows.push(`${bn(ri + 1)}. <b>${OPT[r.options.indexOf(r.answer)] ?? ''} ${esc(r.answer)}</b>${r.fact ? ` <span class="why">${esc(r.fact)}</span>` : ''}`));
      if (s.caption) parts.push(block(`<p class="small muted">${esc(s.caption)}</p>`));
    } else if (s.type === 'choice') {
      parts.push(keep(`<p class="inst">প্রতিটি অবস্থায় সবচেয়ে ভালো উত্তরটা বেছে গোল ভরাট করো। কেন বেছে নিলে, বড় কাউকে বলো।</p>`));
      parts.push(group('mcq', s.rounds.map((r, ri) => {
        const opts = shuffle(r.options, `${seed}:${ri}`);
        const good = opts.findIndex((o) => o.good);
        krows.push(`${bn(ri + 1)}. <b>${OPT[good]} ${esc(opts[good].text)}</b> <span class="why">${esc(opts[good].why)}</span>`);
        return block(`<div class="q"><span class="num">${bn(ri + 1)}.</span><div><div>${esc(r.situation)}</div><div class="opts one">${opts.map((o, k) => `<span class="opt"><span class="o">${OPT[k]}</span>${esc(o.text)}</span>`).join('')}</div></div></div>`);
      })));
    } else if (s.type === 'path') {
      const sh = shuffleMoved(s.stops.map((x) => x.name), `${seed}:path`);
      parts.push(keep(`<p class="inst">${esc(s.tokenName)} কোন পথে যায়? ধাপগুলো ঠিক ক্রমে সাজাও: প্রথম ধাপের ঘরে ১, তারপর ২, এভাবে।</p>`));
      parts.push(block(`<div class="ord">${sh.map((c) => `<span class="ordi"><span class="box"></span>${esc(c)}</span>`).join('')}</div>`));
      krows.push(`<b>${s.stops.map((x) => esc(x.name)).join(' → ')}</b>`);
      s.stops.forEach((x, i) => krows.push(`<span class="why">${bn(i + 1)}. ${esc(x.name)}: ${esc(x.fact)}</span>`));
    } else if (s.type === 'build') {
      parts.push(block(`<p class="inst">সীমা: <b>${esc(s.budgetLabel)} ${bn(s.budget)} ${esc(s.unit)}</b>। নিচের সব দরকার মেটাতে হবে: ${s.need.map((x) => esc(x.label)).join(', ')}। যা নেবে তার পাশে টিক দাও, তারপর মোট যোগ করো।</p>`));
      parts.push(group('build', s.pool.map((p) => block(`<div class="brow"><i class="tick"></i><span>${esc(p.name)}</span><b>${bn(p.cost)} ${esc(s.unit)}</b></div>`))));
      parts.push(block(`<div class="score">মোট <i></i> ${esc(s.unit)}</div>`));
      const best = solveBuild(s);
      s.need.forEach((nd) => krows.push(`<b>${esc(nd.label)}:</b> ${s.pool.filter((x) => x.tags.includes(nd.tag)).map((x) => esc(x.name)).join(' বা ')}`));
      if (best) krows.push(`একটি ঠিক উত্তর: <b>${best.pick.map((p) => esc(p.name)).join(', ')}</b> (মোট ${bn(best.cost)} ${esc(s.unit)})। সীমার মধ্যে থেকে সব দরকার মেটালে অন্য সাজও ঠিক।`);
      s.pool.filter((p) => p.warn).forEach((p) => krows.push(`<span class="why">${esc(p.name)}: ${esc(p.warn)}</span>`));
      if (s.note) krows.push(`<span class="why">${esc(s.note)}</span>`);
    } else {
      return;
    }
    out.push({ id, cont: `মিশন · ${m.name}`, flow: mi > 0, parts: mi > 0 ? [block('<div class="sep"></div>'), ...parts] : parts });
    keys.push({ title: `মিশন ${bn(mi + 1)} · ${m.name}`, ref: id, rows: krows });
  });
  return out;
}

/* ---------------- answer key ---------------- */
export function keySection(keys) {
  return {
    id: 'key', cont: 'উত্তরপত্র',
    parts: [
      secHead('বড়দের জন্য', 'উত্তরপত্র', 'শিশু নিজে চেষ্টা করার পরে মেলান। প্রতিটি অংশের পাশে লেখা পৃষ্ঠায় কাজটি আছে।'),
      ...keys.map((k) => block(`<div class="key"><p class="h3">${esc(k.title)} <span class="muted small">(পৃষ্ঠা <span data-toc="${esc(k.ref)}"></span>)</span></p>${k.rows.map((r) => `<p class="row">${r}</p>`).join('')}</div>`)),
    ],
  };
}

/* ---------------- cover & contents ---------------- */
export function coverHtml(pack, world, stats) {
  const deco = `<svg class="cv-deco" viewBox="0 0 200 200"><circle cx="150" cy="50" r="70" fill="none" stroke="var(--c)" stroke-width="2.5" opacity=".55"/><circle cx="150" cy="50" r="48" fill="none" stroke="var(--c)" stroke-width="1.4" opacity=".4"/><circle cx="150" cy="50" r="26" fill="var(--c)" opacity=".14"/></svg>`;
  return `<div class="cv">${deco}
  <div class="cv-top"><span class="cv-brand">পসরা</span><span class="cv-site">posora.com</span></div>
  <div class="cv-main">
    <p class="cv-world">${esc(world.bn)} ভুবন</p>
    <h1 class="cv-title">${esc(pack.title)}</h1>
    <p class="cv-hook">${esc(pack.hook)}</p>
    <p class="cv-age"><span class="tag">বয়স ${esc(pack.audience.split('·')[0].trim())}</span> <span class="muted">${esc(pack.audience.split('·').slice(1).join('·').trim())}</span></p>
    <div class="cv-stats">${stats.map(([n, l]) => `<div><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join('')}</div>
  </div>
  <div class="cv-owner"><span>এই প্যাকটি যার</span><i></i></div>
  <div class="cv-foot"><span>পসরা · ${esc(world.bn)}</span><span>পৃষ্ঠা ১</span></div>
</div>`;
}

export function tocSection(rows) {
  const row = (r) => r.kind === 'cat'
    ? block(`<div class="trow"><b>${esc(r.n)}</b><span>${esc(r.label)}</span><span class="pg"><span data-toc="rd-${r.index}"></span></span><span class="pg">${r.ws ? `<span data-toc="ws-${r.index}"></span>` : '-'}</span><span class="pg">${r.qz ? `<span data-toc="qz-${r.index}"></span>` : '-'}</span></div>`)
    : block(`<div class="trow"><b>${esc(r.n ?? '')}</b><span>${esc(r.label)}</span><span class="pg"><span data-toc="${esc(r.ref)}"></span></span><span class="pg"></span><span class="pg"></span></div>`);
  return {
    id: 'toc', cont: 'সূচিপত্র',
    parts: [
      secHead('এই প্যাকে যা আছে', 'সূচিপত্র', 'সংখ্যাগুলো পৃষ্ঠা নম্বর। পুরো প্যাক একসঙ্গে ছাপার দরকার নেই, আজ যে পাতাগুলো লাগবে শুধু সেগুলো ছাপুন।'),
      group('toc', rows.map(row), `<div class="trow th"><b></b><span>অংশ</span><span class="pg">পড়ো / শুরু</span><span class="pg">অনুশীলনী</span><span class="pg">যাচাই</span></div>`),
      block(`<p class="small muted"><b>পড়ো:</b> ছবিসহ কার্ড, তারপর রং করার পাতা। <b>অনুশীলনী:</b> শূন্যস্থান, ছবি মেলানো আর শব্দ খোঁজা। <b>যাচাই:</b> কার্ডের মজার তথ্য কোনটির। <b>★:</b> এই ভুবনের নিজস্ব পাতা।</p>`),
    ],
  };
}

export const WORLD_CSS = String.raw`
.cv{position:relative;height:100%;padding:22mm 22mm 15mm;display:flex;flex-direction:column;border:0}
.cv::before{content:'';position:absolute;inset:11mm;border:1.6pt solid var(--c);border-radius:6mm;pointer-events:none}
.cv-deco{position:absolute;right:11mm;top:11mm;width:95mm;height:95mm}
.cv-top{display:flex;justify-content:space-between;align-items:center;font-size:11pt;position:relative}
.cv-brand{font-size:18pt;font-weight:800;color:var(--c)}
.cv-site{color:#5b6475}
.cv-main{margin-top:52mm;display:flex;flex-direction:column;gap:5mm;position:relative}
.cv-world{font-size:14pt;font-weight:700;color:var(--c)}
.cv-title{font-size:34pt;line-height:1.2;font-weight:800;margin:0;color:#141b2b}
.cv-hook{font-size:15pt;color:#3a4356}
.cv-age{font-size:12pt;display:flex;gap:3mm;align-items:center}
.cv-age .tag{font-size:11pt}
.cv-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;margin-top:8mm}
.cv-stats div{border:1pt solid color-mix(in srgb,var(--c) 45%,#fff);border-radius:3mm;padding:3.4mm 4mm;display:flex;flex-direction:column}
.cv-stats b{font-size:20pt;color:var(--c);line-height:1.2}
.cv-stats span{font-size:11pt;color:#3a4356}
.cv-intro{font-size:12pt;color:#3a4356;line-height:1.65;border-left:1.6mm solid color-mix(in srgb,var(--c) 45%,#fff);padding-left:4mm;margin-top:4mm}
.cv-owner{margin-top:auto;display:flex;gap:4mm;align-items:flex-end;font-size:13pt;font-weight:700;padding:0 2mm 8mm;position:relative}
.cv-owner i{flex:1;border-bottom:1.2pt solid #4c5568;height:9mm}
.cv-foot{display:flex;justify-content:space-between;font-size:9pt;color:#5b6475;padding:0 2mm;position:relative}
.g.toc{display:flex;flex-direction:column;border:.8pt solid #d7dbe3;border-radius:2mm;overflow:hidden}
.trow{display:grid;grid-template-columns:12mm 1fr 24mm 24mm 24mm;border-top:.8pt solid #e1e4ea;align-items:center}
.trow>*{padding:1mm 2.4mm}
.trow b{color:var(--c);text-align:center}
.trow .pg{text-align:center;font-weight:700;border-left:.8pt solid #e1e4ea}
.trow.th{background:color-mix(in srgb,var(--c) 10%,#fff);font-weight:800;border-top:0;font-size:10.5pt}
.legend{border:1pt solid #d7dbe3;border-radius:3mm;padding:3mm 4mm;display:flex;flex-direction:column;gap:1mm}
.q .opts.four{grid-template-columns:repeat(4,1fr);gap:1mm 2mm}
.q .opts.four .opt{font-size:11pt;gap:1.4mm;line-height:1.25}
.g.mcq{gap:2.6mm}
.sep{border-top:1.2pt solid #e1e4ea;margin:1mm 0 2mm}
.card .nm{display:flex;align-items:center;gap:2.4mm}
.card .nm .em{font-size:20pt;line-height:1;width:11mm;height:11mm;flex:none;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;background:color-mix(in srgb,var(--c) 14%,#fff)}
.ctop{display:grid;grid-template-columns:30mm 1fr;gap:3mm;align-items:center}
.ctop .chips{margin-top:1.4mm}
.pic{width:30mm;height:22.5mm;object-fit:contain;display:block}
.g.colour{display:grid;grid-template-columns:1fr 1fr;gap:4mm 5mm}
.colc{border:1pt solid #c9ced8;border-radius:3mm;padding:1.6mm;display:flex;flex-direction:column;align-items:center;gap:.6mm}
.colc .line{width:64mm;height:47mm;object-fit:contain}
.colc.big{padding:3mm}.colc.big .line{width:80mm;height:76mm}
.coln .tg{border:0;background:none}
.wz{display:grid;grid-template-columns:auto 1fr;gap:7mm;margin-top:3mm;align-items:start}
.wzg{display:grid;grid-template-columns:repeat(9,11mm);border:1.2pt solid #4c5568;border-radius:1.6mm;overflow:hidden}
.wzg span{height:11mm;border:.5pt solid #d7dbe3;display:flex;align-items:center;justify-content:center;font-size:13pt;font-weight:600}
.wzl{display:flex;flex-direction:column;gap:2.4mm}
.wzl span{display:flex;align-items:center;gap:2.4mm;font-weight:700}
.mrow .em{font-size:13pt}
.pm{display:flex;flex-direction:column;gap:1.6mm;padding:0 6mm}
.pmrow{display:grid;grid-template-columns:34mm 3mm 1fr 3mm 62mm;align-items:center;gap:1.6mm}
.card.own .ownpic{border:1pt dashed #c9ced8;border-radius:2mm;min-height:24mm}
.card.own .ownl{display:flex;flex-direction:column;gap:1mm}
.card.own .ownl i{display:block;border-bottom:1pt solid #8a93a3;height:6.5mm}
.reflect{border:1.2pt dashed color-mix(in srgb,var(--c) 60%,#fff);border-radius:3mm;padding:2mm 4mm 2.6mm;display:grid;grid-template-columns:auto 1fr auto;gap:6mm;align-items:end;font-size:11pt}
.reflect .sc{display:inline-block;width:12mm;border-bottom:1pt solid #4c5568}
.rl{display:flex;gap:2mm;align-items:flex-end;color:#3a4356}
.rl i{flex:1;border-bottom:1pt solid #4c5568;height:7mm}
.stars{font-size:15pt;line-height:1;letter-spacing:.6mm;color:#4c5568}
.pmpic{display:flex;align-items:center;gap:2mm;border:1pt solid #c9ced8;border-radius:2.4mm;padding:.6mm 1.6mm}
.pmpic b{color:var(--c)}
.pmpic .pic{width:21mm;height:15mm}
.pmrow .dot{width:2.6mm;height:2.6mm;border-radius:50%;background:#4c5568}
.pmname{font-weight:700;border:1pt solid color-mix(in srgb,var(--c) 55%,#fff);border-radius:2mm;padding:1mm 2.6mm;min-width:22mm}
.ord{display:flex;flex-wrap:wrap;gap:3mm 5mm;margin-top:1.6mm}
.ordi{display:inline-flex;align-items:center;gap:2mm;border:1pt solid #c9ced8;border-radius:2mm;padding:1.4mm 3mm 1.4mm 1.4mm}
.ordi .box{width:8mm;height:8mm}
.g.calc{display:flex;flex-direction:column;gap:2.6mm}
.calc-q{display:grid;grid-template-columns:7mm 1fr 44mm;gap:2mm;align-items:center}
.calc-a{display:flex;gap:2mm;align-items:flex-end}
.calc-a i{flex:1;border:1.2pt solid #4c5568;border-radius:1.6mm;height:9mm}
.g.sort{display:flex;flex-direction:column;border:.8pt solid #c9ced8;border-radius:2mm;overflow:hidden}
.srow{display:grid;grid-template-columns:2fr repeat(var(--n),1fr);border-top:.8pt solid #e1e4ea}
.srow span{padding:1.6mm 2.6mm;display:flex;align-items:center;justify-content:center;border-left:.8pt solid #e1e4ea}
.srow span:first-child{justify-content:flex-start;border-left:0}
.srow.sh{background:color-mix(in srgb,var(--c) 10%,#fff);font-weight:800;border-top:0}
.tick{display:inline-block;width:6mm;height:6mm;border:1pt solid #4c5568;border-radius:1.2mm;flex:none}
.g.ident{display:grid;grid-template-columns:1fr 1fr;gap:4mm}
.idq{display:flex;gap:3mm;border:1pt solid #d7dbe3;border-radius:3mm;padding:3mm}
.idq .opts{display:grid;grid-template-columns:1fr 1fr;gap:1.2mm 3mm;margin-top:1.6mm}
.idq .opt{display:flex;gap:1.6mm;align-items:center}
.idq .opt .o{width:5.6mm;height:5.6mm;border:1pt solid #4c5568;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:9pt;flex:none}
.artbox{width:24mm;height:24mm;flex:none;display:flex;align-items:center;justify-content:center;border-radius:2mm;background:#f6f7f9;color:#2c3445;--muted:#5b6475;--ink:#1d2433;--line:#c9ced8}
.artbox .art{width:22mm;height:22mm;fill:color-mix(in srgb,var(--c) 75%,#1d2433)}
.artbox .big{font-size:26pt;line-height:1}
.artbox .big.word{font-size:13pt;font-weight:800}
.artbox .big.shadow{filter:brightness(0)}
.opts.one{grid-template-columns:1fr !important}
.g.build{display:grid;grid-template-columns:1fr 1fr;gap:2mm 5mm}
.brow{display:flex;gap:2.4mm;align-items:center;border-bottom:.8pt solid #e1e4ea;padding:1.4mm 0}
.brow b{margin-left:auto;white-space:nowrap}
`;
