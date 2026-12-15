/** প্যাটার্ন ও যুক্তি: number patterns, bead patterns, a riddle, a 4 by 4 sudoku, a magic square, tangram, a maze and a logic circle. */
import { type CategoryScenes, clamp, lerp, ramp, bn, mat, glow, metal, type V3, type Group } from './kit';
import { many, slate, paint, write } from './math-parts';
import { BoxGeometry, SphereGeometry, CylinderGeometry, type MeshStandardMaterial } from 'three';

const SEQ: { name: string; rule: string; v: number[] }[] = [
  { name: '+২', rule: 'প্রতিবার ২ করে বাড়ে', v: [1, 3, 5, 7, 9, 11] },
  { name: '+৩', rule: 'প্রতিবার ৩ করে বাড়ে', v: [2, 5, 8, 11, 14, 17] },
  { name: '×২', rule: 'প্রতিবার দ্বিগুণ হয়', v: [1, 2, 4, 8, 16, 32] },
  { name: 'ফিবোনাচি', rule: 'আগের দুটো যোগ করলে পরেরটা', v: [1, 1, 2, 3, 5, 8] },
];
const BEAD = ['লাল গোল', 'নীল চৌকো', 'হলুদ শঙ্কু', 'সবুজ গোল'];
const BEADC = ['#e5484d', '#3f8fd0', '#f0b429', '#2fa08c'];
const CLUES = ['৩ দিয়ে ভাগ যায়', 'জোড় সংখ্যা', '২০-এর চেয়ে ছোট', 'অঙ্ক দুটোর যোগফল ৯'];
const clue = (n: number) => [n % 3 === 0, n % 2 === 0, n < 20, String(n).split('').reduce((a, d) => a + +d, 0) === 9];
const SUDOKU = [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]];
const BLANK = [[1, 1], [1, 2], [0, 3], [2, 0], [3, 2]];
const LOSHU = [[2, 7, 6], [9, 0, 1], [4, 3, 8]];
/** Tangram pieces on a 4 by 4 square, in the order they are put down. */
const TAN: { c: string; pts: [number, number][] }[] = [
  { c: '#e5484d', pts: [[0, 0], [4, 0], [2, 2]] },
  { c: '#3f8fd0', pts: [[0, 0], [2, 2], [0, 4]] },
  { c: '#f0b429', pts: [[4, 2], [4, 4], [2, 4]] },
  { c: '#2fa08c', pts: [[4, 0], [4, 2], [3, 1]] },
  { c: '#8a5cd6', pts: [[3, 1], [4, 2], [3, 3], [2, 2]] },
  { c: '#e9873a', pts: [[2, 2], [3, 3], [1, 3]] },
  { c: '#d55ca0', pts: [[1, 3], [3, 3], [2, 4], [0, 4]] },
];
const area = (p: [number, number][]) => Math.abs(p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]!; return a + x * v - u * y; }, 0)) / 2;
/** The maze, and the walk of someone keeping the right hand on the wall. */
const MAZE = [
  '###########',
  'S   #     #',
  '# # # ### #',
  '# #   # # #',
  '# ##### # #',
  '#     # # #',
  '### # # # #',
  '#   #   # #',
  '# ### ### #',
  '#   #     E',
  '###########',
];
const WALK = (() => {
  let r = 1, c = 0, d: [number, number] = [0, 1]; const path: [number, number][] = [[r, c]], back: number[] = [];
  const open = (r: number, c: number) => r >= 0 && r < 11 && c >= 0 && c < 11 && MAZE[r]![c] !== '#';
  for (let i = 0; i < 400 && MAZE[r]![c] !== 'E'; i++) {
    const right: [number, number] = [d[1], -d[0]], left: [number, number] = [-d[1], d[0]], rev: [number, number] = [-d[0], -d[1]];
    for (const [nd, k] of [[right, 0], [d, 0], [left, 0], [rev, 1]] as [[number, number], number][]) {
      if (open(r + nd[0], c + nd[1])) { if (k) back.push(path.length - 1); d = nd; r += nd[0]; c += nd[1]; path.push([r, c]); break; }
    }
  }
  return { path, back };
})();
const WN = WALK.path.length, DEAD = WALK.back[0] ?? 1;

const scenes: CategoryScenes = {
  'সংখ্যা ধারা': {
    ctl: 'কোন ধারা', ends: ['+২', 'ফিবোনাচি'], start: 0, steps: 4, eye: 12,
    say: (p) => {
      const s = SEQ[Math.round(p * 3)]!;
      return `${s.v.slice(0, 5).map(bn).join(', ')}, ...? নিয়ম: ${s.rule}। তাই পরেরটা ${bn(s.v[5]!)}।`;
    },
    goals: [
      { ask: 'কোন ধারায় প্রতিটা আগেরটার দ্বিগুণ?', at: [0.66, 0.67], yes: '১, ২, ৪, ৮, ১৬, ৩২: প্রতিবার × ২।' },
      { ask: 'কোন ধারায় আগের দুটো যোগ করে পরেরটা হয়?', at: [0.99, 1], yes: '১ + ১ = ২, ১ + ২ = ৩, ২ + ৩ = ৫, ৩ + ৫ = ৮।' },
    ],
    build(k) {
      const S = 0.09, GAP = 0.6, X0 = -1.5;
      const cubes = many(k, new BoxGeometry(S * 0.92 * 3, S * 0.92, S * 0.92 * 3), '#ffffff', 80);
      const B = 0.6;
      k.box('#5b6a86', 3.8, B, 0.9, [0, B / 2, 0]);
      const strip = paint(k, 3.6, 0.5, () => {}, [0, B / 2, 0.455], [0, 0, 0], 1024);
      const rule = slate(k, '', 2.0, 0.42, [-0.9, 3.0, -0.3], '#ffd24a');
      let prev = -1, s = 9;
      return (p, _t, dt) => {
        const i = Math.round(p * 3), q = SEQ[i]!;
        if (i !== prev) {
          prev = i; s = 0; rule.set(`নিয়ম: ${q.name}`);
          strip.draw((g, W, H) => {
            q.v.forEach((v, j) => write(g, j === 5 ? `${bn(v)}?` : bn(v), (j * GAP + 0.3) / 3.6 * W, H * 0.3, H * 0.45, j === 5 ? '#ffd24a' : '#ffffff'));
            for (let j = 1; j < 6; j++) { const d = i === 2 ? '×২' : i === 3 ? `${bn(q.v[j - 2] ?? 0)}+${bn(q.v[j - 1]!)}` : q.name; write(g, j === 1 && i === 3 ? '' : d, ((j - 0.5) * GAP + 0.3) / 3.6 * W, H * 0.78, H * 0.26, '#8fd0ff', GAP / 3.6 * W * 0.9); }
          });
        }
        s += dt; let n = 0;
        q.v.forEach((v, j) => {
          const grow = j === 5 ? ramp(s, 0.4, 1.2) : 1;
          for (let h = 0; h < v; h++) { cubes.put(n, X0 + j * GAP, B + S / 2 + h * S, 0, h < v * grow ? 1 : 0); cubes.tint(n, j === 5 ? '#ffd24a' : ['#e5484d', '#3f8fd0', '#2fa08c', '#8a5cd6'][i]!); n++; }
        });
        for (; n < 80; n++) cubes.put(n, X0, B + S / 2, 0, 0);
        cubes.done();
      };
    },
  },

  'আকৃতির প্যাটার্ন': {
    ctl: 'কয়টা পুঁতি গাঁথা', ends: ['১', '১৬'], start: 2 / 15, steps: 16, eye: 18,
    say: (p) => {
      const n = Math.round(p * 15) + 1, full = Math.floor(n / 4), rest = n % 4;
      return `${bn(n)}টা পুঁতি: নকশা পুরো ${bn(full)} বার${rest ? ` আর ${bn(rest)}টা বেশি` : ''}। চারটা পুঁতি ঘুরে ঘুরে আসে, তাই পরেরটা ${BEAD[n % 4]}।`;
    },
    goals: [
      { ask: 'নকশাটা ঠিক দুই বার পুরো করো।', at: [0.46, 0.47], yes: '৮টা পুঁতি = ২ × ৪।' },
      { ask: 'এবার ঠিক তিনবার। কয়টা পুঁতি লাগল?', at: [0.73, 0.74], yes: '৩ × ৪ = ১২টা পুঁতি।' },
    ],
    build(k) {
      // four to a string, so a finished pattern is a finished row and the same bead always falls in the same column
      const DX = 0.62, X0 = -0.93, at = (j: number): [number, number] => [X0 + (j % 4) * DX, 2.3 - Math.floor(j / 4) * 0.6];
      for (let r = 0; r < 4; r++) k.rod('#e9dcc0', 0.018, 2.8, [0, 2.3 - r * 0.6, 0], [0, 0, Math.PI / 2]);
      const kinds = [
        many(k, new SphereGeometry(0.24, 20, 14), BEADC[0]!, 4), many(k, new BoxGeometry(0.4, 0.4, 0.4), BEADC[1]!, 4),
        many(k, new CylinderGeometry(0, 0.27, 0.48, 20), BEADC[2]!, 4), many(k, new SphereGeometry(0.24, 20, 14), BEADC[3]!, 4),
      ];
      const ghost = [k.ball(glow('#e5484d', 0.35), 0.2), k.box(glow('#3f8fd0', 0.35), 0.34, 0.34, 0.34), k.cone(glow('#f0b429', 0.35), 0.22, 0.4), k.ball(glow('#2fa08c', 0.35), 0.2)];
      const brackets = many(k, new BoxGeometry(0.09, 0.5, 0.02), glow('#ffd24a'), 4);
      const tag = k.text('', 0.36, [0, 2.95, 0], '#ffd24a');
      let s = 9, prev = -1;
      return (p, t, dt) => {
        const n = Math.round(p * 15) + 1; if (n !== prev) { prev = n; s = 0; } s += dt;
        for (let j = 0; j < 16; j++) {
          const kind = j % 4, slot = Math.floor(j / 4), on = j < n, drop = j === n - 1 ? (1 - ramp(s, 0, 0.3)) * 0.5 : 0;
          kinds[kind]!.put(slot, at(j)[0], at(j)[1] + (on ? drop * 0.6 : 0), 0, on ? 1 : 0, j === n - 1 ? s * 3 : 0);
        }
        kinds.forEach((m) => m.done());
        ghost.forEach((g, j) => { g.visible = n < 16 && j === n % 4; g.position.set(at(n)[0], at(n)[1] + Math.sin(t * 4) * 0.04, 0); });
        for (let b = 0; b < 4; b++) brackets.put(b, 1.5, 2.3 - b * 0.6, 0, (b + 1) * 4 <= n ? 1 : 0);
        brackets.done();
        tag.set(`${bn(n)} = ৪ × ${bn(Math.floor(n / 4))}${n % 4 ? ` + ${bn(n % 4)}` : ''}`);
      };
    },
  },

  'ধাঁধা': {
    ctl: 'কোন সংখ্যা', ends: ['১', '৩০'], start: 0.1, steps: 30, eye: 14,
    say: (p) => {
      const n = Math.round(p * 29) + 1, c = clue(n), ok = c.filter(Boolean).length;
      return ok === 4 ? `${bn(n)}! চারটা সূত্রই মিলে গেছে: ৩ দিয়ে ভাগ যায়, জোড়, ২০-এর ছোট, ১ + ৮ = ৯।`
        : `${bn(n)}: চারটার মধ্যে ${bn(ok)}টা সূত্র মেলে। ${c.map((v, i) => v ? '' : CLUES[i]).filter(Boolean)[0]}, এটা মেলেনি।`;
    },
    goals: [
      { ask: 'আমি কে? চারটা বাতিই জ্বালাও।', at: [0.58, 0.59], yes: '১৮: ৩ দিয়ে ভাগ যায়, জোড়, ২০-এর ছোট, ১ + ৮ = ৯।' },
      { ask: 'প্রথম তিনটা বাতি জ্বলে এমন সবচেয়ে ছোট সংখ্যা কোনটা?', at: [0.17, 0.175], yes: '৬: ৩ দিয়ে ভাগ যায়, জোড়, ২০-এর ছোট। কিন্তু ৬-এর যোগফল ৯ নয়।' },
    ],
    build(k) {
      const big = k.tile('', 1.3, 1.0, [-1.2, 1.1, 0], '#fdf6e3', '#1d2433', 0.2);
      k.box('#5b6a86', 1.5, 0.5, 0.6, [-1.2, 0.25, 0]);
      const lamps = CLUES.map((c, i) => {
        const y = 1.85 - i * 0.5;
        k.tile(c, 1.9, 0.36, [0.95, y, 0], '#22304a', '#ffffff', 0.05);
        k.rod(metal('#8c96aa'), 0.1, 0.06, [-0.25, y, 0], [Math.PI / 2, 0, 0]);
        return k.ball(mat('#555c6b', { emissive: '#000000' }), 0.13, [-0.25, y, 0.06]);
      });
      let prev = -1;
      return (p) => {
        const n = Math.round(p * 29) + 1; if (n === prev) return; prev = n; big.set(bn(n));
        const c = clue(n); lamps.forEach((l, i) => { const m = l.material as MeshStandardMaterial; m.color.set(c[i] ? '#57e4a0' : '#555c6b'); m.emissive.set(c[i] ? '#2fa08c' : '#000000'); });
      };
    },
  },

  'সুডোকু': {
    ctl: 'ফাঁকা ঘরে কোন সংখ্যা', ends: ['১', '৪'], start: 0, steps: 4, eye: 8,
    say: (p) => {
      const v = Math.round(p * 3) + 1, why = sudokuClash(v);
      return why.length ? `${bn(v)} বসানো যাবে না: ${why.join(', ')}-এ আগেই ${bn(v)} আছে। প্রতি সারি, কলাম আর ছোট বাক্সে ১ থেকে ৪ একবার করে।`
        : '৪ বসল! সারি, কলাম, বাক্স, কোথাও ৪ দুবার নেই।';
    },
    goals: [{ ask: 'হলুদ ঘরে কোন সংখ্যা বসবে? লাল দাগ যেন না থাকে।', at: [0.99, 1], yes: 'সারিতে ৩ আর ২ আছে, কলামে ১ আছে, তাই বাকি থাকে ৪।' }],
    build(k) {
      const C = 0.62, X = (c: number) => (c - 1.5) * C + (c >= 2 ? 0.05 : -0.05), Y = (r: number) => 1.3 - (r - 1.5) * C - (r >= 2 ? 0.05 : -0.05);
      k.box('#1d2433', 4 * C + 0.25, 4 * C + 0.25, 0.08, [0, 1.3, -0.08]);
      const bad = Array.from({ length: 16 }, (_, i) => k.box(glow('#ff6b5e'), C * 0.95, C * 0.95, 0.02, [X(i % 4), Y(Math.floor(i / 4)), -0.03]));
      const target: [number, number] = [1, 1];
      const tiles = Array.from({ length: 16 }, (_, i) => {
        const r = Math.floor(i / 4), c = i % 4, blank = BLANK.some(([a, b]) => a === r && b === c), isT = r === target[0] && c === target[1];
        return k.tile(blank ? '' : bn(SUDOKU[r]![c]!), C * 0.86, C * 0.86, [X(c), Y(r), 0.02], isT ? '#ffd24a' : blank ? '#d5dbe5' : '#fdf6e3', '#1d2433', 0.08);
      });
      return (p, t) => {
        const v = Math.round(p * 3) + 1; tiles[target[0] * 4 + target[1]]!.set(bn(v));
        const hits = sudokuHits(v);
        bad.forEach((b, i) => { b.visible = hits.includes(i); b.scale.setScalar(1 + Math.sin(t * 6) * 0.03); });
      };
    },
  },

  'ম্যাজিক স্কয়ার': {
    ctl: 'মাঝের ঘরে কত', ends: ['১', '৯'], start: 0.1, steps: 9, eye: 8,
    say: (p) => {
      const c = Math.round(p * 8) + 1, m = 10 + c;
      return m === 15 ? '৫! এখন প্রতিটা সারি, কলাম আর কোনাকুনি, সব যোগফল ১৫। এটাই জাদুর বর্গ।'
        : `মাঝে ${bn(c)}: মাঝ দিয়ে যাওয়া চারটা রেখার যোগফল ${bn(m)}, বাকিগুলো ১৫। সব সমান হয়নি।`;
    },
    goals: [
      { ask: 'মাঝে এমন সংখ্যা বসাও যাতে সব যোগফল সমান হয়।', at: [0.49, 0.51], yes: '৫ বসালে সব আটটা রেখার যোগফল ১৫।' },
      { ask: 'মাঝের সারির যোগফল ১৭ করো।', at: [0.74, 0.76], yes: '৯ + ৭ + ১ = ১৭।' },
    ],
    build(k) {
      const C = 0.7, X = (c: number) => (c - 1) * C - 0.3, Y = (r: number) => 1.9 - (r - 1) * C;
      k.box('#1d2433', 3 * C + 0.15, 3 * C + 0.15, 0.08, [X(1), Y(1), -0.08]);
      const cells = LOSHU.flatMap((row, r) => row.map((v, c) => k.tile(v ? bn(v) : '', C * 0.9, C * 0.9, [X(c), Y(r), 0.02], r === 1 && c === 1 ? '#ffd24a' : '#fdf6e3', '#1d2433', 0.1)));
      const lines: { pos: V3; f: (c: number) => number }[] = [
        { pos: [X(3) + 0.05, Y(0), 0], f: () => 15 }, { pos: [X(3) + 0.05, Y(1), 0], f: (c) => 10 + c }, { pos: [X(3) + 0.05, Y(2), 0], f: () => 15 },
        { pos: [X(0), Y(3) - 0.05, 0], f: () => 15 }, { pos: [X(1), Y(3) - 0.05, 0], f: (c) => 10 + c }, { pos: [X(2), Y(3) - 0.05, 0], f: () => 15 },
        { pos: [X(3) + 0.05, Y(3) - 0.05, 0], f: (c) => 10 + c }, { pos: [X(3) + 0.05, Y(-1) + 0.05, 0], f: (c) => 10 + c },
      ];
      const sums = lines.map((l) => ({ ok: k.tile('', 0.56, 0.4, l.pos, '#2fa08c', '#ffffff', 0.05), no: k.tile('', 0.56, 0.4, l.pos, '#c0473e', '#ffffff', 0.05), f: l.f }));
      let prev = -1;
      return (p) => {
        const c = Math.round(p * 8) + 1; if (c === prev) return; prev = c; cells[4]!.set(bn(c));
        sums.forEach((s) => { const v = s.f(c), good = v === 15; s.ok.visible = good; s.no.visible = !good; s.ok.set(bn(v)); s.no.set(bn(v)); });
      };
    },
  },

  'তানগ্রাম': {
    ctl: 'কয়টা টুকরো বসাবে', ends: ['০', '৭'], start: 1 / 7, steps: 8, eye: 6,
    say: (p) => {
      const n = Math.round(p * 7), a = TAN.slice(0, n).reduce((s, q) => s + area(q.pts), 0);
      return n === 7 ? 'সাতটা টুকরো মিলে পুরো বর্গ! কোনো ফাঁক নেই, কোনো টুকরো একটার ওপর আরেকটা নেই।'
        : `${bn(n)}টা টুকরো বসেছে, ঢেকেছে ১৬ ঘরের ${bn(a)} ঘর। ${n === 2 ? 'দুটো বড় ত্রিভুজ ঠিক অর্ধেক!' : 'বাকি টুকরোগুলোও ঘুরিয়ে বসাও।'}`;
    },
    goals: [
      { ask: 'সাতটা টুকরো দিয়ে পুরো বর্গটা বানাও।', at: [0.99, 1], yes: 'তানগ্রামের ৭ টুকরো: ৫টা ত্রিভুজ, ১টা বর্গ, ১টা সামান্তরিক।' },
      { ask: 'কয়টা টুকরোতে ঠিক অর্ধেক বর্গ ঢাকা পড়ে?', at: [0.28, 0.29], yes: 'দুটো বড় ত্রিভুজ: ৪ + ৪ = ৮, ১৬-র অর্ধেক।' },
    ],
    build(k) {
      const U = 0.5, OX = -2.0, OY = 0.25;
      k.box('#22304a', 4 * U + 0.1, 4 * U + 0.1, 0.05, [OX + 2 * U, OY + 2 * U, -0.06]);
      const loose: V3[] = [[1.0, 1.6, 0], [1.9, 1.5, 0], [0.6, 0.7, 0], [1.5, 0.5, 0], [2.2, 0.7, 0], [0.7, 2.3, 0], [1.8, 2.4, 0]];
      const pieces = TAN.map((q, i) => {
        const cx = q.pts.reduce((a, p) => a + p[0], 0) / q.pts.length, cy = q.pts.reduce((a, p) => a + p[1], 0) / q.pts.length;
        const g = k.group(() => { k.shape(q.c, q.pts.map(([x, y]) => [(x - cx) * U, (y - cy) * U] as [number, number]), 0.06, [0, 0, 0]); });
        return { g, home: [OX + cx * U, OY + cy * U, 0] as V3, loose: loose[i]!, spin: (i % 3 - 1) * 0.9 + 0.5 };
      });
      const tag = k.text('', 0.28, [OX + 2 * U, OY + 4 * U + 0.35, 0], '#ffd24a');
      let shown = 1;
      return (p, _t, dt) => {
        const n = Math.round(p * 7); shown += (n - shown) * Math.min(1, dt * 5 || 1); if (Math.abs(shown - n) < 0.01) shown = n;
        pieces.forEach((q, i) => {
          const u = clamp(shown - i); q.g.position.set(lerp(q.loose[0], q.home[0], u), lerp(q.loose[1], q.home[1], u), (1 - u) * 0.1 + 0.02);
          q.g.rotation.z = (1 - u) * q.spin;
        });
        tag.set(`${bn(TAN.slice(0, n).reduce((s, q) => s + area(q.pts), 0))} / ১৬ ঘর`);
      };
    },
  },

  'গোলকধাঁধা': {
    ctl: 'কত পা হাঁটল', ends: ['শুরু', 'শেষ'], start: 0, steps: WN, eye: 58,
    say: (p) => {
      const i = Math.round(p * (WN - 1));
      return i === WN - 1 ? `বেরিয়ে এলাম! ডান হাত দেয়ালে রেখে ${bn(WN - 1)} পা হেঁটে। এই নিয়মে কখনো হারাবে না।`
        : WALK.back.includes(i) ? 'কানাগলি! সামনে, ডানে, বাঁয়ে সব দেয়াল। ডান হাত দেয়ালে রেখেই ঘুরে ফিরে যাও।'
        : `${bn(i)} পা। নিয়ম: ডান হাত সবসময় দেয়ালে। ডানে পথ থাকলে ডানে, না হলে সোজা, না হলে বাঁয়ে।`;
    },
    goals: [
      { ask: 'হাঁটতে থাকো, প্রথম কানাগলিতে থামো।', at: [(DEAD - 0.4) / (WN - 1), (DEAD + 0.4) / (WN - 1)], yes: 'কানাগলিতে ঘুরে দাঁড়াও, হাত দেয়াল ছাড়বে না।' },
      { ask: 'এবার গোলকধাঁধা থেকে বেরিয়ে এসো।', at: [0.99, 1], yes: 'দেয়াল ধরে হাঁটলে একসময় বেরোনোর পথ মিলবেই।' },
    ],
    build(k) {
      const S = 0.32, X = (c: number) => (c - 5) * S, Z = (r: number) => (r - 5) * S;
      const nW = MAZE.join('').split('').filter((ch) => ch === '#').length;
      const walls = many(k, new BoxGeometry(S, 0.3, S), '#8a5cd6', nW); let w = 0;
      MAZE.forEach((row, r) => row.split('').forEach((ch, c) => { if (ch === '#') { walls.put(w, X(c), 0.15, Z(r), 1); walls.tint(w, (r + c) % 2 ? '#7a4fc6' : '#8f66da'); w++; } }));
      walls.done();
      k.box('#e9dcc0', 11 * S, 0.02, 11 * S, [0, 0.0, 0]);
      k.box(glow('#57e4a0'), S, 0.03, S, [X(10), 0.02, Z(9)]);
      const trail = many(k, new BoxGeometry(S * 0.4, 0.03, S * 0.4), glow('#ffd24a'), WN);
      const walker = k.group(() => { k.ball('#e5484d', 0.15, [0, 0.17, 0]); k.ball('#ffffff', 0.04, [0.09, 0.2, 0.05]); k.ball('#ffffff', 0.04, [0.09, 0.2, -0.05]); });
      const dead = k.text('কানাগলি!', 0.3, [0, 0.9, 0], '#ff6b5e');
      let shown = 0;
      return (p, _t, dt) => {
        const i = Math.round(p * (WN - 1)); shown += (i - shown) * Math.min(1, dt * 6 || 1); if (Math.abs(shown - i) < 0.02) shown = i;
        const a = Math.floor(shown), b = Math.min(WN - 1, a + 1), f = shown - a, A = WALK.path[a]!, B = WALK.path[b]!;
        walker.position.set(X(lerp(A[1], B[1], f)), 0, Z(lerp(A[0], B[0], f)));
        if (b !== a) walker.rotation.y = Math.atan2(-(B[0] - A[0]), B[1] - A[1]);
        for (let j = 0; j < WN; j++) { const [r, c] = WALK.path[j]!; trail.put(j, X(c), 0.02, Z(r), j <= i ? 1 : 0); }
        trail.done();
        dead.visible = WALK.back.includes(i); dead.position.set(walker.position.x, 0.9, walker.position.z);
      };
    },
  },

  'যুক্তির প্রশ্ন': {
    ctl: 'কাকে দেখবে', ends: ['টুনি বিড়াল', 'গাছ'], start: 0, steps: 4, eye: 46,
    say: (p) => [
      'সব বিড়াল প্রাণী। টুনি একটা বিড়াল। তাই টুনি ছোট বৃত্তে, আর ছোট বৃত্ত তো বড় বৃত্তের ভেতরেই: টুনিও প্রাণী!',
      'কুকুর প্রাণী, কিন্তু বিড়াল নয়। তাই বড় বৃত্তে, ছোট বৃত্তের বাইরে।',
      'পাখিও প্রাণী, বিড়াল নয়। বড় বৃত্তে আছে, ছোট বৃত্তে নেই।',
      'গাছ প্রাণী নয়, তাই বিড়ালও নয়। দুই বৃত্তেরই বাইরে।',
    ][Math.round(p * 3)]!,
    goals: [
      { ask: 'এমন কাউকে খোঁজো যে প্রাণী, কিন্তু বিড়াল নয়।', at: [0.3, 0.7], yes: 'বড় বৃত্তে আছে, ছোট বৃত্তে নেই।' },
      { ask: 'কে দুই বৃত্তেরই বাইরে?', at: [0.99, 1], yes: 'গাছ প্রাণী নয়, তাই বিড়ালও হতে পারে না।' },
    ],
    build(k) {
      k.disc(mat('#3f8fd0', { transparent: true, opacity: 0.35 }), 1.3, [-0.4, 0.01, 0]);
      k.ring('#3f8fd0', 1.3, 0.03, [-0.4, 0.02, 0]);
      k.disc(mat('#f0a24a', { transparent: true, opacity: 0.6 }), 0.55, [-0.9, 0.02, 0.1]);
      k.ring('#f0a24a', 0.55, 0.03, [-0.9, 0.03, 0.1]);
      k.tile('প্রাণী', 1.1, 0.4, [0.45, 0.22, 1.05], '#3f8fd0', '#ffffff', 0.05);
      k.tile('বিড়াল', 1.0, 0.4, [-0.95, 0.22, 0.8], '#f0a24a', '#ffffff', 0.05);
      const cat = k.group(() => { k.ball('#e9873a', 0.16, [0, 0.16, 0]); k.ball('#e9873a', 0.11, [0.14, 0.32, 0]); k.cone('#e9873a', 0.04, 0.09, [0.12, 0.45, 0.05]); k.cone('#e9873a', 0.04, 0.09, [0.12, 0.45, -0.05]); k.rod('#e9873a', 0.02, 0.25, [-0.18, 0.28, 0], [0, 0, 0.5]); });
      const dog = k.group(() => { k.box('#8a5a34', 0.34, 0.16, 0.16, [0, 0.2, 0]); k.box('#8a5a34', 0.14, 0.14, 0.14, [0.2, 0.32, 0]); for (const x of [-0.12, 0.12]) for (const z of [-0.06, 0.06]) k.box('#6b4426', 0.04, 0.12, 0.04, [x, 0.06, z]); });
      const bird = k.group(() => { k.ball('#3fb8e9', 0.13, [0, 0.2, 0]); k.ball('#3fb8e9', 0.08, [0.12, 0.3, 0]); k.cone('#f0b429', 0.03, 0.08, [0.21, 0.3, 0], [0, 0, -Math.PI / 2]); });
      const tree = k.group(() => { k.rod('#8a5a34', 0.04, 0.3, [0, 0.15, 0]); k.ball('#4f9a3a', 0.2, [0, 0.4, 0]); });
      const all = [cat, dog, bird, tree], home: V3[] = [[-0.9, 0.03, 0.05], [0.1, 0.03, -0.5], [0.3, 0.03, 0.35], [1.6, 0.0, 0.2]], park: V3[] = [[-0.6, 0, -1.7], [0, 0, -1.7], [0.6, 0, -1.7], [1.2, 0, -1.7]];
      const pin = k.ring(glow('#57e4a0'), 0.28, 0.02);
      let shown = 0;
      return (p, t, dt) => {
        const i = Math.round(p * 3); shown += (i - shown) * Math.min(1, dt * 5 || 1);
        all.forEach((g, j) => {
          const u = clamp(1 - Math.abs(shown - j)), h = home[j]!, q = park[j]!;
          g.position.set(lerp(q[0], h[0], u), lerp(q[1], h[1], u) + Math.sin(u * Math.PI) * 0.4, lerp(q[2], h[2], u)); g.scale.setScalar(1.3);
        });
        const h = home[i]!; pin.position.set(h[0], 0.05, h[2]); pin.scale.setScalar(1 + Math.sin(t * 5) * 0.1);
      };
    },
  },
};

/** Which given cells clash with putting v in the yellow cell (row 1, column 1). */
function sudokuHits(v: number): number[] {
  const out: number[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    if (r === 1 && c === 1) continue;
    const blank = BLANK.some(([a, b]) => a === r && b === c); if (blank || SUDOKU[r]![c] !== v) continue;
    if (r === 1 || c === 1 || (r < 2 && c < 2)) out.push(r * 4 + c);
  }
  return out;
}
function sudokuClash(v: number): string[] {
  const hits = sudokuHits(v), why: string[] = [];
  if (hits.some((i) => Math.floor(i / 4) === 1)) why.push('এই সারি');
  if (hits.some((i) => i % 4 === 1)) why.push('এই কলাম');
  if (hits.some((i) => Math.floor(i / 4) < 2 && i % 4 < 2)) why.push('এই বাক্স');
  return why;
}
export default scenes;
