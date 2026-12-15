/** বিদ্যুৎ ও চুম্বক: twelve experiments with charges, circuits, switches, magnets, coils and a fuse. */
import { type CategoryScenes, type V3, type Kit, clamp, lerp, ramp, num, mat, metal, glass, glow, TAU } from './kit';
import { bulb, cell, wire, flow, needles } from './physics-parts';

/** A closed rectangle path in the x-y plane, starting at the bottom left and going round clockwise as seen. */
const rect = (x0: number, y0: number, x1: number, y1: number, z = 0): V3[] => [[x0, y0, z], [x0, y1, z], [x1, y1, z], [x1, y0, z], [x0, y0, z]];
/** A board standing up behind a circuit. */
const board = (k: Kit, w: number, h: number, y = 0) => { k.box('#56637c', w + 0.4, 0.08, 1.0, [0, -0.04, 0]); k.box('#2a3346', w, h, 0.06, [0, y + h / 2, -0.12]); };

const scenes: CategoryScenes = {
  'স্থির বিদ্যুৎ': {
    ctl: 'পশমে বেলুন কতবার ঘষলে', ends: ['একবারও না', 'অনেকবার'], start: 0.4,
    say: (p) => { const n = Math.round(p * 20), lift = bitsUp(p); return n === 0 ? 'বেলুনে কোনো বাড়তি চার্জ নেই। কাগজের টুকরো যেমন ছিল, তেমনই পড়ে আছে।'
      : lift === 0 ? `${num(n)} বার ঘষা: পশম থেকে কিছু ঋণাত্মক চার্জ বেলুনে এসেছে, তবে এখনো কাগজ তোলার মতো নয়।`
      : `${num(n)} বার ঘষায় বেলুনে অনেক চার্জ জমেছে। কোনো তার ছাড়াই ${num(lift)}টা কাগজের টুকরো উড়ে এসে বেলুনে লেগেছে!`; },
    goals: [
      { ask: 'সব কাগজের টুকরো বেলুনে তুলে ফেলো।', at: [0.9, 1], yes: 'বেশি ঘষায় বেশি চার্জ, আর বেশি চার্জ মানে বেশি টান।' },
      { ask: 'এত কম ঘষো যে একটা কাগজও না ওঠে।', at: [0, 0.15], yes: 'চার্জ কম থাকলে টানও দুর্বল। ঘষাতেই চার্জ পশম থেকে বেলুনে যায়।' },
    ],
    build(k) {
      const BX = 0.2, BY = 1.45, R = 0.42, N = 8;
      k.box('#56637c', 3.6, 0.08, 1.2, [0, -0.04, 0]); k.box('#8a5a32', 2.4, 0.08, 1.0, [0.2, 0.04, 0]);
      const balloon = k.group(() => { k.ball(mat('#e5484d', { roughness: 0.3 }), R, [0, 0, 0]); k.cone('#c0392b', 0.06, 0.1, [0, -R - 0.03, 0], [Math.PI, 0, 0]); }, [BX, BY, 0]);
      balloon.scale.set(1, 1.15, 1);
      k.tube('#e8e8ee', [[BX, BY - R * 1.15 - 0.08, 0], [BX + 0.05, BY - 0.8, 0.05], [BX - 0.02, BY - 1.0, 0.1]], 0.008);
      const wool = k.group(() => { k.box(mat('#d9c6a5', { roughness: 1 }), 0.7, 0.12, 0.55, [0, 0, 0]); for (let i = 0; i < 5; i++) k.ball(mat('#cdb892', { roughness: 1 }), 0.09, [-0.26 + i * 0.13, 0.06, (i % 2) * 0.1 - 0.05]); }, [-1.25, 0.14, 0.1]);
      void wool;
      const minus = k.swarm('#7fe3ff', 24, 0.022, 'box', { emissive: '#7fe3ff', emissiveIntensity: 0.8 });
      const plusH = k.swarm('#ff8a7a', 24, 0.026, 'ball', { emissive: '#ff6a5a', emissiveIntensity: 0.8 });
      const bits = k.swarm('#f4f1e6', N, 0.06, 'box');
      const home = Array.from({ length: N }, (_, i): V3 => [BX - 0.55 + (i % 4) * 0.36, 0.1, i < 4 ? -0.2 : 0.2]);
      const stick = Array.from({ length: N }, (_, i): V3 => { const a = -Math.PI / 2 + (i - 3.5) * 0.28; return [BX + Math.cos(a) * (R + 0.04), BY + Math.sin(a) * (R * 1.15 + 0.04), (i % 2 ? 0.12 : -0.12)]; });
      const nT = k.text('', 0.28, [-1.25, 0.7, 0.1]);
      return {
        update(p, t) {
          const n = Math.round(p * 20), q = Math.round(p * 24), up = bitsUp(p);
          for (let i = 0; i < 24; i++) {
            const a = i * 2.39996, z = 1 - 2 * ((i + 0.5) / 24), r = Math.sqrt(1 - z * z), x = Math.cos(a) * r, y = z, zz = Math.sin(a) * r;
            const on = i < q && zz > -0.2;
            minus.put(i, BX + x * (R + 0.01), BY + y * (R * 1.15 + 0.01), zz * (R + 0.01), on ? 1 : 0);
            const wx = -1.25 - 0.28 + (i % 6) * 0.11, wz = 0.1 - 0.2 + Math.floor(i / 6) * 0.13, ok = i < q;
            plusH.put(i, wx, 0.31, wz, ok ? 1 : 0);
          }
          minus.done(); plusH.done();
          for (let i = 0; i < N; i++) {
            const lifted = i < up, h = home[i]!, s2 = stick[i]!, w = lifted ? 1 : 0;
            const wob = !lifted && up < N && q > 0 ? Math.abs(Math.sin(t * 6 + i)) * 0.03 * p : 0;
            bits.put(i, lerp(h[0], s2[0], w), lerp(h[1], s2[1], w) + wob, lerp(h[2], s2[2], w), 1);
          }
          bits.done();
          nT.set(`${num(n)} বার ঘষা`);
        },
      };
    },
  },

  'বর্তনী': {
    ctl: 'খোলা তারের মাথা সরাও', ends: ['অনেক দূরে', 'ব্যাটারিতে লাগাও'], start: 0.3,
    say: (p) => p >= 0.93 ? 'তার + প্রান্তে লাগল: পথটা এখন পুরো বন্ধ। বিদ্যুৎ ঘুরে আসতে পারছে, বাল্ব জ্বলল!'
      : p > 0.75 ? 'তারের মাথা একদম কাছে, তবু একটুখানি ফাঁক। পথ বন্ধ না হলে বিদ্যুৎ এক পাও চলে না।'
      : 'তারের এক মাথা খোলা। বর্তনী অসম্পূর্ণ, তাই বিদ্যুৎ চলছে না, বাল্ব নেভা।',
    goals: [
      { ask: 'বাল্বটা জ্বালাও।', at: [0.93, 1], yes: 'বর্তনী পুরো বন্ধ হলেই বিদ্যুৎ ব্যাটারি থেকে বাল্ব হয়ে আবার ব্যাটারিতে ফেরে।' },
      { ask: 'তার প্রায় লেগে আছে, তবু বাল্ব নেভা: এমন জায়গা খুঁজে বের করো।', at: [0.76, 0.92], yes: 'অল্প ফাঁকও পথ ভেঙে দেয়। বিদ্যুতের জন্য পুরো বন্ধ পথ চাই।' },
    ],
    build(k) {
      board(k, 3.2, 2.2);
      const b = bulb(k, [0, 1.85, 0], 1.3);
      cell(k, [0, 0.45, 0], 1.0);
      const PATH: V3[] = [[-0.5, 0.45, 0], [-1.3, 0.45, 0], [-1.3, 1.85, 0], [-0.08, 1.85, 0], [0.08, 1.85, 0], [1.3, 1.85, 0], [1.3, 0.45, 0], [0.5, 0.45, 0], [-0.5, 0.45, 0]];
      wire(k, [[-0.5, 0.45, 0], [-1.3, 0.45, 0], [-1.3, 1.85, 0], [-0.1, 1.85, 0]]);
      wire(k, [[0.1, 1.85, 0], [1.3, 1.85, 0], [1.3, 1.1, 0]]);
      const loose = k.tube('#d9722e', [[1.3, 1.1, 0], [1.3, 0.6, 0]], 0.028);
      const tip = k.ball(metal('#e0b13c'), 0.05);
      const spark = k.ball(glow('#fff1a0', 0.8), 0.1);
      const fl = flow(k, PATH, 26);
      k.text('+', 0.34, [0.62, 0.8, 0.1], '#ffd24a');
      return {
        update(p, t) {
          const on = p >= 0.93;
          // the loose end swings from out in the air down to the + terminal
          const u = clamp(p / 0.93), end: V3 = on ? [0.5, 0.45, 0] : [lerp(2.0, 0.62, u), lerp(1.0, 0.5, u * u), 0.15 * (1 - u)];
          const mid: V3 = [lerp(1.6, 1.0, u), lerp(1.05, 0.9, u), 0.08];
          k.bend(loose, [[1.3, 1.1, 0], mid, end], 0.028);
          tip.position.set(...end); spark.position.set(...end); spark.visible = on && Math.sin(t * 20) > 0.3;
          b.set(on ? 1 : 0); fl.update(t, on ? 0.25 : 0);
        },
      };
    },
  },

  'শ্রেণি সংযোগ': {
    ctl: 'একই তারে কয়টা বাল্ব', ends: ['১টা', '৪টা'], start: 0.33, steps: 4, tap: 'একটা বাল্ব খুলে নাও',
    say: (p) => { const n = 1 + Math.round(p * 3); return n === 1 ? 'একটা বাল্ব, ব্যাটারির পুরো চাপ একাই পাচ্ছে। খুব উজ্জ্বল।'
      : `${num(n)}টা বাল্ব একের পর এক: একই বিদ্যুৎ সবকটার ভেতর দিয়ে যায়, চাপ ভাগ হয়ে যায়। প্রতিটা অনেক কম উজ্জ্বল।`; },
    goals: [
      { ask: 'বাল্বকে সবচেয়ে উজ্জ্বল করো।', at: [0, 0.1], yes: 'একটাই বাল্ব থাকলে ব্যাটারির পুরো চাপ সে একাই পায়।' },
      { ask: 'চারটা বাল্ব জুড়ে দেখো, আলো কতটা কমে।', at: [0.9, 1], yes: 'চার ভাগ চাপ, চার ভাগ কম বিদ্যুৎ: প্রতিটার আলো প্রায় ষোলো ভাগের এক ভাগ।' },
    ],
    build(k) {
      board(k, 3.4, 2.2);
      cell(k, [0, 0.45, 0], 1.0);
      const X = [-1.2, -0.4, 0.4, 1.2];
      const bulbs = X.map((x) => bulb(k, [x, 1.75, 0], 1.0));
      const topW = k.tube('#d9722e', [[-1.5, 1.75, 0], [1.5, 1.75, 0]], 0.028);
      wire(k, [[-0.5, 0.45, 0], [-1.5, 0.45, 0], [-1.5, 1.75, 0]]); wire(k, [[1.5, 1.75, 0], [1.5, 0.45, 0], [0.5, 0.45, 0]]);
      const gaps = X.map((x) => k.box('#2a3346', 0.3, 0.08, 0.08, [x, 1.75, 0]));
      const hole = k.text('খোলা!', 0.26, [0, 2.6, 0], '#ff9a8a');
      const fl = flow(k, [[-0.5, 0.45, 0.05], [-1.5, 0.45, 0.05], [-1.5, 1.75, 0.05], [1.5, 1.75, 0.05], [1.5, 0.45, 0.05], [0.5, 0.45, 0.05]], 24);
      let out = -1, prev = -1, lastN = 2;
      return {
        update(p, t) {
          const n = 1 + Math.round(p * 3);
          if (Math.abs(p - prev) > 0.03) { prev = p; out = -1; }
          void topW;
          bulbs.forEach((b, i) => { b.visible = i < n && i !== out; }); lastN = n;
          // with fewer bulbs the rest of the wire is just wire; bulbs sit at the first n spots
          gaps.forEach((g, i) => { g.visible = i === out; });
          const open = out >= 0 && out < n, br = open ? 0 : 1 / (n * n);
          bulbs.forEach((b) => b.set(br));
          hole.visible = open; if (open) hole.position.x = X[out]!;
          fl.update(t, open ? 0 : 0.3 / n);
        },
        poke() { out = out >= 0 ? -1 : Math.min(1, lastN - 1); },
      };
    },
  },

  'সমান্তরাল সংযোগ': {
    ctl: 'আলাদা পথে কয়টা বাল্ব', ends: ['১টা', '৪টা'], start: 0.33, steps: 4, tap: 'একটা বাল্ব খুলে নাও',
    say: (p) => { const n = 1 + Math.round(p * 3); return n === 1 ? 'একটা বাল্ব, নিজের পথে পুরো চাপ পাচ্ছে।'
      : `${num(n)}টা বাল্ব, প্রত্যেকটা নিজের আলাদা পথে পুরো চাপ পায়, তাই সবাই সমান উজ্জ্বল। ব্যাটারিকে ${num(n)} গুণ বিদ্যুৎ দিতে হচ্ছে।`; },
    goals: [
      { ask: 'চারটা বাল্ব জুড়েও প্রতিটার আলো কি কমে? দেখো।', at: [0.9, 1], yes: 'সমান্তরালে প্রতিটা বাল্ব পুরো চাপ পায়, তাই আলো একই থাকে। ঘরের বাতিগুলো এভাবেই জোড়া।' },
      { ask: 'ব্যাটারি থেকে সবচেয়ে কম বিদ্যুৎ টানো।', at: [0, 0.1], yes: 'একটা পথ মানে একটা বাল্বের বিদ্যুৎ। প্রতিটা নতুন পথ ব্যাটারি থেকে আরও বিদ্যুৎ টানে।' },
    ],
    build(k) {
      board(k, 3.4, 2.3);
      cell(k, [0, 0.4, 0], 1.0);
      const X = [-1.2, -0.4, 0.4, 1.2], TOP = 2.05, LOW = 1.05;
      wire(k, [[-0.5, 0.4, 0], [-1.55, 0.4, 0], [-1.55, TOP, 0], [1.55, TOP, 0], [1.55, 0.4, 0], [0.5, 0.4, 0]]);
      const rungs = X.map((x) => k.group(() => { wire(k, [[x - 0.12, TOP, 0], [x - 0.12, LOW + 0.45, 0]], '#d9722e', 0.022); wire(k, [[x + 0.12, TOP - 0.25, 0], [x + 0.12, LOW, 0], [x + 0.12, LOW - 0.3, 0]], '#d9722e', 0.022); }));
      const bulbs = X.map((x) => bulb(k, [x, LOW, 0], 0.95));
      const lowBus = k.tube('#d9722e', [[-1.55, LOW - 0.3, 0], [1.55, LOW - 0.3, 0]], 0.028);
      void lowBus;
      const meter = k.bar('#7fe3ff', 0.26, 1.2, [2.15, 0.2, 0], 'বিদ্যুৎ');
      const flows = X.map((x) => flow(k, [[x - 0.12, TOP, 0.05], [x - 0.12, LOW + 0.2, 0.05], [x + 0.12, LOW - 0.3, 0.05]], 6, '#7fe3ff', 0.04));
      const main = flow(k, [[0.5, 0.4, 0.05], [1.55, 0.4, 0.05], [1.55, TOP, 0.05], [-1.55, TOP, 0.05], [-1.55, 0.4, 0.05], [-0.5, 0.4, 0.05]], 24, '#7fe3ff', 0.045);
      let out = -1, prev = -1;
      return {
        update(p, t) {
          const n = 1 + Math.round(p * 3);
          if (Math.abs(p - prev) > 0.03) { prev = p; out = -1; }
          bulbs.forEach((b, i) => { b.visible = i < n && i !== out; b.set(1); });
          rungs.forEach((r, i) => { r.visible = i < n; });
          const lit = bulbs.filter((b, i) => i < n && i !== out).length;
          flows.forEach((f, i) => f.update(t, 0.35, i < n && i !== out));
          main.update(t, 0.12 * lit);
          meter.set(lit / 4);
        },
        poke() { out = out >= 0 ? -1 : 0; },
      };
    },
  },

  'পরিবাহী ও অন্তরক': {
    ctl: 'ফাঁকে কোন জিনিস বসাবে', ends: ['তামা', 'রাবার'], start: 0, steps: 6,
    say: (p) => ['তামার তার: খুব ভালো পরিবাহী। ইলেকট্রন সহজে চলে, বাল্ব পুরো জ্বলছে।',
      'লোহার পেরেক: ধাতু, তাই পরিবাহী। বাল্ব জ্বলছে।',
      'পেনসিলের সীস (গ্রাফাইট): ধাতু নয়, তবু কিছুটা বিদ্যুৎ চলে। বাল্ব মিটমিট করে জ্বলছে।',
      'শুকনো কাঠ: অন্তরক। বিদ্যুৎ চলছে না, বাল্ব নেভা।',
      'প্লাস্টিকের স্কেল: অন্তরক। তাই তারের বাইরের মোড়ক প্লাস্টিকের হয়।',
      'রাবার: খুব ভালো অন্তরক। বিদ্যুৎ একদম চলে না, তাই মিস্ত্রিরা রাবারের দস্তানা পরে।'][Math.round(p * 5)]!,
    goals: [
      { ask: 'পেনসিলের ভেতরের কালো সীস কি বিদ্যুৎ চালায়? পরখ করো।', at: [0.35, 0.45], yes: 'গ্রাফাইট ধাতু না হয়েও কিছুটা বিদ্যুৎ চালায়, তাই বাল্ব অল্প জ্বলে।' },
      { ask: 'এমন জিনিস খুঁজে বের করো যা বিদ্যুৎ চলতে দেয় না।', at: [0.55, 1], yes: 'কাঠ, প্লাস্টিক, রাবার অন্তরক: এদের ইলেকট্রন নড়তে পারে না।' },
    ],
    build(k) {
      board(k, 3.2, 2.2);
      cell(k, [0, 0.45, 0], 1.0);
      const b = bulb(k, [0, 1.85, 0], 1.3);
      wire(k, [[-0.5, 0.45, 0], [-1.3, 0.45, 0], [-1.3, 1.85, 0], [-0.1, 1.85, 0]]);
      wire(k, [[0.1, 1.85, 0], [1.3, 1.85, 0], [1.3, 1.4, 0]]); wire(k, [[1.3, 0.9, 0], [1.3, 0.45, 0], [0.5, 0.45, 0]]);
      for (const y of [1.4, 0.9]) k.box(metal('#e0b13c'), 0.16, 0.06, 0.1, [1.3, y, 0.02]);
      const things = [
        k.rod(metal('#c8733a'), 0.03, 0.62, [1.3, 1.15, 0.05]),
        k.group(() => { k.rod(metal('#8d96a6'), 0.03, 0.6, [0, 0, 0]); k.rod(metal('#8d96a6'), 0.07, 0.03, [0, 0.3, 0]); }, [1.3, 1.15, 0.05]),
        k.group(() => { k.rod('#e8c46a', 0.06, 0.6, [0, 0, 0], [0, Math.PI / 6, 0]); k.rod('#2a2a2a', 0.022, 0.66, [0, 0, 0]); }, [1.3, 1.15, 0.05]),
        k.box('#b07a45', 0.1, 0.64, 0.1, [1.3, 1.15, 0.05]),
        k.box(mat('#4fb3d9', { transparent: true, opacity: 0.85 }), 0.16, 0.66, 0.03, [1.3, 1.15, 0.05]),
        k.box('#f08aa0', 0.18, 0.64, 0.14, [1.3, 1.15, 0.05]),
      ];
      const name = k.text('', 0.3, [1.3, 2.55, 0]);
      const fl = flow(k, [[-0.5, 0.45, 0.05], [-1.3, 0.45, 0.05], [-1.3, 1.85, 0.05], [1.3, 1.85, 0.05], [1.3, 0.45, 0.05], [0.5, 0.45, 0.05]], 22);
      const BR = [1, 0.9, 0.3, 0, 0, 0];
      return {
        update(p, t) {
          const i = Math.round(p * 5);
          things.forEach((th, j) => { th.visible = j === i; });
          b.set(BR[i]! * (i === 2 ? 0.85 + 0.15 * Math.sin(t * 9) : 1)); fl.update(t, 0.3 * BR[i]!);
          name.set(['তামা', 'লোহা', 'পেনসিলের সীস', 'কাঠ', 'প্লাস্টিক', 'রাবার'][i]!);
        },
      };
    },
  },

  'ব্যাটারি': {
    ctl: 'কয়টা লেবু জোড়া', ends: ['একটাও না', '৪টা'], start: 0.5, steps: 5,
    say: (p) => { const n = Math.round(p * 4), V = 0.9 * n; return n === 0 ? 'লেবু নেই, তাই কোনো চাপ নেই। এলইডি নেভা।'
      : V < 2 ? `${num(n)}টা লেবু: লেবুর রসে তামা আর দস্তা মিলে রাসায়নিক বিক্রিয়ায় ${num(V, 1)} ভোল্ট। এলইডি জ্বালাতে প্রায় ২ ভোল্ট লাগে।`
      : `${num(n)}টা লেবু একের পর এক জুড়ে ${num(V, 1)} ভোল্ট: রাসায়নিক শক্তি বিদ্যুৎ হয়ে এলইডি জ্বালাল!`; },
    goals: [
      { ask: 'এলইডি জ্বালাতে সবচেয়ে কম কয়টা লেবু লাগে?', at: [0.7, 0.8], yes: 'তিনটা লেবুতে প্রায় ২.৭ ভোল্ট, এলইডি জ্বলার জন্য যথেষ্ট।' },
      { ask: 'একটা লেবু কত ভোল্ট দেয়, দেখো।', at: [0.2, 0.3], yes: 'একটা লেবু, একটা তামা আর একটা দস্তা: প্রায় ০.৯ ভোল্ট।' },
    ],
    build(k) {
      k.box('#56637c', 4.2, 0.08, 1.3, [0, -0.04, 0]);
      const X = [-1.5, -0.75, 0, 0.75];
      const lemons = X.map((x) => k.group(() => {
        k.ball(mat('#f4d03f', { roughness: 0.6 }), 0.3, [0, 0, 0]);
        k.box(metal('#c8733a'), 0.1, 0.4, 0.02, [-0.12, 0.28, 0]); k.box(metal('#9aa3b2'), 0.1, 0.4, 0.02, [0.12, 0.28, 0]);
      }, [x, 0.28, 0]));
      lemons.forEach((l) => l.scale.set(1.2, 0.95, 1));
      const links = X.slice(0, 3).map((x) => k.tube('#d9722e', [[x + 0.14, 0.75, 0], [x + 0.37, 0.95, 0], [x + 0.75 - 0.14, 0.75, 0]], 0.02));
      const LX = 1.75;
      const led = k.group(() => { k.rod(mat('#e5484d', { transparent: true, opacity: 0.75 }), 0.1, 0.16, [0, 0.28, 0]); k.ball(mat('#e5484d', { transparent: true, opacity: 0.75 }), 0.1, [0, 0.36, 0]); for (const dx of [-0.04, 0.04]) k.rod(metal('#c6cede'), 0.01, 0.3, [dx, 0.08, 0]); }, [LX, 0.5, 0]);
      const halo = k.ball(glow('#ff5e5e', 0.4), 0.3, [LX, 0.86, 0]);
      const wA = k.tube('#3a3f4a', [[0, 0, 0], [1, 0, 0]], 0.02), wB = k.tube('#3a3f4a', [[0, 0, 0], [1, 0, 0]], 0.02);
      const vT = k.text('', 0.3, [0, 1.75, 0]);
      const meter = k.group(() => { k.box('#f0b429', 0.8, 0.5, 0.1, [0, 0, 0]); k.box('#0f1a2a', 0.6, 0.25, 0.02, [0, 0.05, 0.06]); }, [0, 1.35, -0.2]);
      void meter; void led;
      return {
        update(p) {
          const n = Math.round(p * 4), V = 0.9 * n, on = V >= 2;
          lemons.forEach((l, i) => { l.visible = i < n; });
          links.forEach((l, i) => { l.visible = i < n - 1; });
          const first = X[0]! - 0.14, last = n ? X[n - 1]! + 0.14 : X[0]! + 0.14;
          k.bend(wA, [[first, 0.75, 0], [first - 0.2, 1.1, 0.2], [LX - 0.6, 1.2, 0.2], [LX - 0.04, 0.4, 0]], 0.02);
          k.bend(wB, [[last, 0.75, 0], [last + 0.25, 0.9, 0.25], [LX + 0.3, 0.6, 0.25], [LX + 0.04, 0.4, 0]], 0.02);
          wA.visible = wB.visible = n > 0;
          halo.visible = on; vT.set(`${num(V, 1)} ভোল্ট`);
        },
      };
    },
  },

  'সুইচ': {
    ctl: 'কোন সুইচ টেপা হলো', ends: ['শুরু', 'শেষ'], start: 0, steps: 4,
    say: (p) => ['অন্ধকার সিঁড়ি। দুই সুইচ দুই দিকে, পথ ভাঙা, বাতি নেভা।',
      'নিচের সুইচ টিপতেই পথ জোড়া লাগল, বাতি জ্বলল। এবার আলোয় সিঁড়ি বেয়ে ওঠা যায়।',
      'ওপরে উঠে ওপরের সুইচ টিপলে পথ আবার ভাঙল, বাতি নিভল। দুই জায়গা থেকেই একই বাতি!',
      'নিচে নেমে নিচের সুইচ টিপলে আবার পথ জুড়ল, বাতি জ্বলল।'][Math.round(p * 3)]!,
    goals: [
      { ask: 'সিঁড়ির নিচ থেকে বাতি জ্বালাও।', at: [0.25, 0.42], yes: 'নিচের সুইচ ঘুরিয়ে দুই তারের একটা দিয়ে পথ বন্ধ হলো।' },
      { ask: 'ওপরে উঠে, নিচে না নেমেই বাতি নেভাও।', at: [0.58, 0.75], yes: 'দুই-মুখী সুইচ: যেকোনো একটা টিপলেই পথ ভাঙে বা জোড়ে।' },
    ],
    build(k) {
      k.box('#56637c', 4.4, 0.08, 1.3, [0, -0.04, 0]);
      k.box('#3a4459', 4.2, 2.8, 0.06, [0, 1.4, -0.5]);
      for (let i = 0; i < 7; i++) k.box('#8a7a66', 0.42, 0.3 * (i + 1), 0.8, [-1.05 + i * 0.42, 0.15 * (i + 1), 0]);
      const SA: V3 = [-1.85, 1.0, -0.45], SB: V3 = [1.7, 2.6, -0.45], L: V3 = [0.2, 2.75, -0.45];
      const sw = (pos: V3) => { k.box('#f4f1e6', 0.3, 0.42, 0.06, pos); return k.box('#1d2433', 0.08, 0.2, 0.05, [pos[0], pos[1], pos[2] + 0.05]); };
      const la = sw(SA), lb = sw(SB);
      const lamp = bulb(k, [L[0], L[1] - 0.6, L[2] + 0.2], 1.0); lamp.rotation.z = Math.PI; lamp.position.y = L[1];
      wire(k, [[SA[0], SA[1] - 0.2, SA[2] + 0.02], [SA[0], 0.3, SA[2] + 0.02], [-2.05, 0.3, SA[2] + 0.02]], '#e5484d');
      k.text('বিদ্যুৎ', 0.22, [-1.85, 0.12, -0.3]);
      const T1 = k.tube('#d9722e', [[SA[0] - 0.08, SA[1] + 0.2, SA[2] + 0.02], [SA[0] - 0.08, 3.05, SA[2] + 0.02], [SB[0] - 0.08, 3.05, SA[2] + 0.02], [SB[0] - 0.08, SB[1] + 0.2, SA[2] + 0.02]], 0.022);
      const T2 = k.tube('#d9722e', [[SA[0] + 0.08, SA[1] + 0.2, SA[2] + 0.02], [SA[0] + 0.08, 2.95, SA[2] + 0.02], [SB[0] + 0.08, 2.95, SA[2] + 0.02], [SB[0] + 0.08, SB[1] + 0.2, SA[2] + 0.02]], 0.022);
      wire(k, [[SB[0], SB[1] - 0.2, SA[2] + 0.02], [SB[0], 2.2, SA[2] + 0.02], [L[0], 2.2, SA[2] + 0.02], [L[0], L[1] - 0.05, SA[2] + 0.02]]);
      const hot1 = glow('#ffd24a'), hot2 = glow('#ffd24a');
      const g1 = k.tube(hot1, [[SA[0] - 0.08, SA[1] + 0.2, SA[2] + 0.06], [SA[0] - 0.08, 3.05, SA[2] + 0.06], [SB[0] - 0.08, 3.05, SA[2] + 0.06], [SB[0] - 0.08, SB[1] + 0.2, SA[2] + 0.06]], 0.03);
      const g2 = k.tube(hot2, [[SA[0] + 0.08, SA[1] + 0.2, SA[2] + 0.06], [SA[0] + 0.08, 2.95, SA[2] + 0.06], [SB[0] + 0.08, 2.95, SA[2] + 0.06], [SB[0] + 0.08, SB[1] + 0.2, SA[2] + 0.06]], 0.03);
      void T1; void T2;
      const kid = k.person({ shirt: '#3f8fd0', scale: 0.6 }, [-1.5, 0, 0.3], 0.3);
      const STATES: [number, number][] = [[0, 1], [1, 1], [1, 0], [0, 0]];
      return {
        update(p) {
          const st = Math.round(p * 3), [a, b2] = STATES[st]!, on = a === b2;
          la.rotation.z = a ? 0.6 : -0.6; lb.rotation.z = b2 ? 0.6 : -0.6;
          lamp.set(on ? 1 : 0);
          g1.visible = on && a === 0; g2.visible = on && a === 1;
          const top = st === 2;
          kid.position.set(top ? 1.35 : -1.5, top ? 2.1 : 0, 0.15); kid.rotation.y = top ? -0.3 : 0.3;
          kid.arms(top ? 0.1 : 1.5, top ? 1.5 : 0.1); kid.mood(on ? 1 : -0.3);
        },
      };
    },
  },

  'চুম্বক': {
    ctl: 'চুম্বকের কাছে কী আনবে', ends: ['লোহার পেরেক', 'চুম্বকের উত্তর মুখ'], start: 0.5, steps: 5, tap: 'আবার ছেড়ে দাও',
    say: (p) => ['লোহার পেরেক ছুটে গিয়ে চুম্বকে লেগে গেল। লোহা চুম্বকে আকৃষ্ট হয়।',
      'তামার মুদ্রা: ধাতু হলেও নড়ল না। তামা চুম্বকে আকৃষ্ট হয় না।',
      'কাঠের টুকরো: কোনো টান নেই, যেমন ছিল তেমনই।',
      'আরেক চুম্বকের দক্ষিণ মেরু আনলে উত্তর মেরুর দিকে টেনে নিল। বিপরীত মেরু টানে।',
      'আরেক চুম্বকের উত্তর মেরু আনলে ঠেলে দূরে সরিয়ে দিল! একই মেরু ঠেলে।'][Math.round(p * 4)]!,
    goals: [
      { ask: 'কোনটা চুম্বকের কাছে এলে দূরে ছিটকে যায়?', at: [0.9, 1], yes: 'একই মেরু মুখোমুখি হলে ঠেলে সরিয়ে দেয়।' },
      { ask: 'কোন ধাতু চুম্বক টানে না?', at: [0.15, 0.35], yes: 'তামা ধাতু, তবু চুম্বকে আটকায় না। লোহা, নিকেল, কোবাল্টই আটকায়।' },
    ],
    build(k) {
      k.box('#56637c', 4.0, 0.08, 1.4, [0, -0.04, 0]);
      k.box('#8a5a32', 3.7, 0.1, 1.0, [0, 0.85, 0]); for (const x of [-1.7, 1.7]) for (const z of [-0.4, 0.4]) k.box('#6f4526', 0.08, 0.8, 0.08, [x, 0.4, z]);
      const root = k.group(); root.scale.setScalar(1.45); root.position.set(0.3, 0.9, 0); const keep = k.at; k.at = root;
      const MX = -1.1;
      k.box(mat('#e5484d'), 0.6, 0.3, 0.3, [MX + 0.3, 0.19, 0]); k.box(mat('#3f8fd0'), 0.6, 0.3, 0.3, [MX - 0.3, 0.19, 0]);
      k.text('উ', 0.26, [MX + 0.3, 0.19, 0.2]); k.text('দ', 0.26, [MX - 0.3, 0.19, 0.2]);
      const cart = k.group(() => { k.box('#6b7280', 0.5, 0.05, 0.36, [0, 0.07, 0]); for (const x of [-0.17, 0.17]) for (const z of [-0.15, 0.15]) k.rod('#1b1f29', 0.04, 0.03, [x, 0.04, z], [Math.PI / 2, 0, 0]); });
      const things = [
        k.group(() => { k.rod(metal('#8d96a6'), 0.025, 0.42, [0, 0.14, 0], [0, 0, Math.PI / 2]); k.rod(metal('#8d96a6'), 0.06, 0.02, [0.21, 0.14, 0], [0, 0, Math.PI / 2]); }),
        k.rod(metal('#c8733a'), 0.15, 0.04, [0, 0.12, 0]),
        k.box('#b07a45', 0.36, 0.18, 0.24, [0, 0.19, 0]),
        k.group(() => { k.box(mat('#3f8fd0'), 0.22, 0.2, 0.22, [-0.11, 0.2, 0]); k.box(mat('#e5484d'), 0.22, 0.2, 0.22, [0.11, 0.2, 0]); }),
        k.group(() => { k.box(mat('#e5484d'), 0.22, 0.2, 0.22, [-0.11, 0.2, 0]); k.box(mat('#3f8fd0'), 0.22, 0.2, 0.22, [0.11, 0.2, 0]); }),
      ];
      things.forEach((th) => cart.add(th));
      const pull = k.arrow('#ffd24a', [-1, 0, 0], [0, 0.6, 0], 0.04);
      const name = k.text('', 0.2, [0.6, 0.85, 0]);
      k.at = keep;
      let s = 0, prev = -1;
      return {
        update(p, _t, dt) {
          const i = Math.round(p * 4), START = 0.7;
          if (Math.abs(p - prev) > 0.03) { prev = p; s = 0.4; }
          s += dt; if (s > 3.5) s = 0;
          things.forEach((th, j) => { th.visible = j === i; });
          const dir = i === 0 || i === 3 ? -1 : i === 4 ? 1 : 0, go = ramp(s, 0.3, 0.9);
          const x = dir < 0 ? lerp(START, MX + 0.88, go * go) : dir > 0 ? lerp(START, 1.35, Math.sqrt(go)) : START;
          cart.position.x = x;
          pull.visible = dir !== 0; if (dir) { pull.position.set(x + (dir < 0 ? -0.1 : 0.1), 0.55, 0); pull.rotation.z = dir < 0 ? Math.PI : 0; pull.set(0.5); }
          name.set(['লোহা', 'তামা', 'কাঠ', 'দক্ষিণ মেরু', 'উত্তর মেরু'][i]!); name.position.x = x;
        },
        poke() { s = 0; },
      };
    },
  },

  'চৌম্বক ক্ষেত্র': {
    ctl: 'কম্পাস চুম্বকের পাশ দিয়ে সরাও', ends: ['উত্তর মেরুর পাশে', 'দক্ষিণ মেরুর পাশে'], start: 0,
    say: (p) => { const a = p * 180; return a < 35 ? 'উত্তর মেরুর কাছে কম্পাসের লাল মাথা চুম্বক থেকে দূরে মুখ করে আছে। ক্ষেত্ররেখা উত্তর মেরু থেকে বেরোয়।'
      : a > 145 && a < 215 ? 'দক্ষিণ মেরুর কাছে লাল মাথা সোজা চুম্বকের দিকে। ক্ষেত্ররেখা দক্ষিণ মেরুতে ঢোকে।'
      : 'চুম্বকের পাশে কাঁটা চুম্বকের সমান্তরাল, উত্তর থেকে দক্ষিণের দিকে। লোহার গুঁড়ো ঠিক এই রেখাগুলো আঁকে।'; },
    goals: [
      { ask: 'কম্পাসের লাল মাথা সোজা চুম্বকের দিকে তাক করাও।', at: [0.88, 1], yes: 'দক্ষিণ মেরুর কাছে ক্ষেত্ররেখা চুম্বকে ঢোকে, তাই লাল মাথা চুম্বকের দিকে।' },
      { ask: 'চুম্বকের পাশে, ঠিক মাঝখানে কাঁটা কোন দিকে থাকে?', at: [0.44, 0.56], yes: 'মাঝখানে ক্ষেত্ররেখা চুম্বকের সমান্তরাল, উত্তর মেরু থেকে দক্ষিণ মেরুর দিকে।' },
    ],
    eye: 55,
    build(k) {
      const NF = 260, Y = 0.1, PL = 0.55;
      k.box('#56637c', 4.2, 0.08, 3.0, [0, -0.04, 0]);
      k.box('#f4f1e6', 3.8, 0.02, 2.7, [0, 0.03, 0]);
      k.box(mat('#e5484d'), 0.6, 0.2, 0.32, [0.3, 0.14, 0]); k.box(mat('#3f8fd0'), 0.6, 0.2, 0.32, [-0.3, 0.14, 0]);
      k.text('উ', 0.26, [0.3, 0.45, 0]); k.text('দ', 0.26, [-0.3, 0.45, 0]);
      const field = (x: number, z: number): [number, number, number] => {
        const dxn = x - PL, dxs = x + PL, rn = Math.pow(dxn * dxn + z * z + 0.01, 1.5), rs = Math.pow(dxs * dxs + z * z + 0.01, 1.5);
        const bx = dxn / rn - dxs / rs, bz = z / rn - z / rs; return [bx, bz, Math.hypot(bx, bz)];
      };
      const fil = needles(k, NF, 0.11, '#3a3f4a');
      let j = 0;
      for (let i = 0; j < NF && i < 4000; i++) {
        const x = ((i * 0.6180339) % 1) * 3.6 - 1.8, z = ((i * 0.7548776) % 1) * 2.5 - 1.25;
        if (Math.abs(x) < 0.68 && Math.abs(z) < 0.22) continue;
        const [bx, bz, B] = field(x, z); if (B < 0.25 && (i % 3)) continue;
        fil.put(j++, x, 0.05, z, Math.atan2(bz, bx), 1);
      }
      for (; j < NF; j++) fil.put(j, 0, -1, 0, 0, 0.0001);
      fil.done();
      const comp = k.group(() => { k.rod(metal('#c6cede'), 0.46, 0.08, [0, 0, 0]); k.disc('#f4f1e6', 0.41, [0, 0.045, 0]); });
      const needle = k.group(() => { k.cone(mat('#e5484d', { emissive: '#e5484d', emissiveIntensity: 0.4 }), 0.12, 0.38, [0.19, 0, 0], [0, 0, -Math.PI / 2]); k.cone('#4a5263', 0.12, 0.38, [-0.19, 0, 0], [0, 0, Math.PI / 2]); });
      const line = k.tube(glow('#ffb000', 0.9), [[0, 0, 0], [1, 0, 0]], 0.022);
      const pathR = (a: number): [number, number] => [Math.cos(a) * 1.25, Math.sin(a) * 0.85];
      const ring = k.tube(glow('#ffd24a', 0.5), Array.from({ length: 41 }, (_, i): V3 => { const [x, z] = pathR(-i / 40 * Math.PI); return [x, 0.05, z]; }), 0.01);
      void ring;
      return {
        update(p) {
          const a = p * Math.PI, [x, z] = pathR(-a), [bx, bz] = field(x, z);
          comp.position.set(x, Y, z); needle.position.set(x, Y + 0.08, z); needle.rotation.y = -Math.atan2(bz, bx);
          // trace the field line through the compass both ways, stopping at a pole or the paper's edge
          const pts: V3[] = [];
          for (const dir of [-1, 1]) {
            let px = x, pz = z; const run: V3[] = [];
            for (let i = 0; i < 70; i++) { const [fx, fz, B] = field(px, pz); px += dir * fx / B * 0.06; pz += dir * fz / B * 0.06; if (Math.abs(px) > 1.85 || Math.abs(pz) > 1.3 || Math.hypot(px - PL, pz) < 0.08 || Math.hypot(px + PL, pz) < 0.08) break; run.push([px, 0.07, pz]); }
            if (dir < 0) pts.push(...run.reverse(), [x, 0.07, z]); else pts.push(...run);
          }
          line.visible = pts.length > 2; if (pts.length > 2) k.bend(line, pts, 0.045);
        },
      };
    },
  },

  'তড়িৎচুম্বক': {
    ctl: 'পেরেকে তারের কয় প্যাঁচ', ends: ['একটাও না', '৪০ প্যাঁচ'], start: 0.5, tap: 'বিদ্যুৎ কেটে দাও',
    say: (p) => { const N = Math.round(p * 40), c = clipsFor(N); return N === 0 ? 'শুধু পেরেক, কোনো প্যাঁচ নেই। পেরেক কোনো ক্লিপ টানে না।'
      : c === 0 ? `${num(N)} প্যাঁচে বিদ্যুৎ চলছে, কিন্তু চুম্বক এখনো দুর্বল। ক্লিপ উঠছে না।`
      : `${num(N)} প্যাঁচে বিদ্যুৎ চলায় পেরেক চুম্বক হয়ে গেছে, ${num(c)}টা ক্লিপ ঝুলছে। বেশি প্যাঁচ, বেশি জোর।`; },
    goals: [
      { ask: 'পাঁচটা ক্লিপই তুলে ফেলো।', at: [0.875, 1], yes: 'প্যাঁচ বাড়ালে তড়িৎচুম্বক আরও শক্তিশালী হয়।' },
      { ask: 'প্যাঁচ না থাকলে পেরেক কি চুম্বক? দেখো।', at: [0, 0.15], yes: 'তারের প্যাঁচে বিদ্যুৎ না চললে লোহার পেরেক সাধারণ পেরেকই।' },
    ],
    build(k) {
      const NY = 1.6, NX0 = -0.9, NX1 = 0.9;
      k.box('#56637c', 4.0, 0.08, 1.2, [0, -0.04, 0]);
      k.rod('#4a5263', 0.03, NY, [-1.5, NY / 2, 0]); k.box('#4a5263', 0.6, 0.05, 0.05, [-1.25, NY, 0]);
      k.rod(metal('#8d96a6'), 0.06, NX1 - NX0, [0, NY, 0], [0, 0, Math.PI / 2]); k.rod(metal('#8d96a6'), 0.12, 0.04, [NX0, NY, 0], [0, 0, Math.PI / 2]); k.cone(metal('#8d96a6'), 0.06, 0.15, [NX1 + 0.07, NY, 0], [0, 0, -Math.PI / 2]);
      const coil = k.tube('#d9722e', [[0, 0, 0], [1, 0, 0]], 0.022);
      cell(k, [0, 0.25, 0.25], 0.9);
      const leadA = k.tube('#d9722e', [[0, 0, 0], [1, 0, 0]], 0.022), leadB = k.tube('#d9722e', [[0, 0, 0], [1, 0, 0]], 0.022);
      const clips = k.swarm('#c6cede', 5, 0.06, 'box', { metalness: 0.8, roughness: 0.3 });
      const pile = Array.from({ length: 5 }, (_, i): V3 => [1.2 + (i % 3) * 0.18, 0.06, (i < 3 ? -0.15 : 0.15)]);
      const nT = k.text('', 0.28, [0, 2.15, 0]);
      let cut = false, drop = 1, prev = -1;
      return {
        update(p, _t, dt) {
          const N = Math.round(p * 40), on = !cut && N > 0;
          if (Math.abs(p - prev) > 0.03) { prev = p; cut = false; drop = 1; }
          drop = on ? Math.min(1, drop + dt * 3) : Math.max(0, drop - dt * 2);
          const turns = Math.max(0.5, N / 2), pts: V3[] = [], L0 = -0.75, L1 = 0.75;
          const steps = Math.max(8, Math.round(turns * 10));
          for (let i = 0; i <= steps; i++) { const u = i / steps, a = u * turns * TAU; pts.push([lerp(L0, L1, u), NY + Math.cos(a) * 0.085, Math.sin(a) * 0.085]); }
          coil.visible = N > 0; if (N > 0) k.bend(coil, pts, 0.02);
          leadA.visible = leadB.visible = N > 0;
          if (N > 0) { k.bend(leadA, [pts[0]!, [L0, NY - 0.5, 0.2], [-0.45, 0.25, 0.25]], 0.02); k.bend(leadB, [pts[pts.length - 1]!, [L1, NY - 0.5, 0.25], [cut ? 0.7 : 0.45, cut ? 0.6 : 0.25, 0.25]], 0.02); }
          const c = on ? clipsFor(N) : 0;
          for (let i = 0; i < 5; i++) {
            const hang: V3 = [NX1 + 0.12, NY - 0.12 - i * 0.14, 0], held = i < clipsFor(N) && N > 0, w = held ? drop : 0;
            const pp = pile[i]!; clips.put(i, lerp(pp[0], hang[0], w), lerp(pp[1], hang[1], w), lerp(pp[2], hang[2], w), 1);
          }
          clips.done(); void c;
          nT.set(cut ? 'বিদ্যুৎ বন্ধ' : `${num(N)} প্যাঁচ`);
        },
        poke() { cut = !cut; },
      };
    },
  },

  'মোটর': {
    ctl: 'কত ভোল্ট দেবে', ends: ['০', '৬ ভোল্ট'], start: 0.4,
    say: (p) => { const V = 6 * p; return V < 0.3 ? 'বিদ্যুৎ নেই, তাই কুণ্ডলী চুম্বক হয় না। কোনো টান-ঠেলা নেই, পাখা থেমে আছে।'
      : `${num(V, 1)} ভোল্ট: কুণ্ডলী তড়িৎচুম্বক হয়ে পাশের চুম্বকের টান-ঠেলায় ঘুরছে, মিনিটে প্রায় ${num(Math.round(V * 300))} পাক।`; },
    goals: [
      { ask: 'বিদ্যুৎ বন্ধ করলে মোটরের কী হয়? দেখো।', at: [0, 0.05], yes: 'বিদ্যুৎ না থাকলে কুণ্ডলী আর চুম্বক থাকে না, তাই ঘোরাও বন্ধ।' },
      { ask: 'পাখাকে সবচেয়ে জোরে ঘোরাও।', at: [0.9, 1], yes: 'বেশি বিদ্যুতে বেশি টান-ঠেলা, তাই মোটর দ্রুত ঘোরে।' },
    ],
    build(k) {
      const Y = 1.1;
      k.box('#56637c', 4.0, 0.08, 1.3, [0, -0.04, 0]);
      k.box(mat('#e5484d'), 0.35, 0.8, 0.6, [-0.75, Y, 0]); k.box(mat('#3f8fd0'), 0.35, 0.8, 0.6, [0.75, Y, 0]);
      k.text('উ', 0.26, [-0.75, Y + 0.6, 0.1]); k.text('দ', 0.26, [0.75, Y + 0.6, 0.1]);
      for (const x of [-0.75, 0.75]) k.box('#4a5263', 0.35, Y - 0.4, 0.4, [x, (Y - 0.4) / 2, 0]);
      k.rod(metal('#c6cede'), 0.03, 2.4, [0, Y, 0.4], [Math.PI / 2, 0, 0]);
      const rotor = k.group(() => {
        k.tube('#d9722e', rect(-0.45, -0.38, 0.45, 0.38).map(([x, y]) => [x, y, 0] as V3), 0.04);
        k.box(metal('#8d96a6'), 0.5, 0.5, 0.05, [0, 0, 0]);
      }, [0, Y, 0]);
      const comm = k.rod(metal('#c8733a'), 0.09, 0.16, [0, Y, 0.7], [Math.PI / 2, 0, 0]);
      for (const dy of [-0.12, 0.12]) k.box('#2a2a2a', 0.05, 0.12, 0.08, [0, Y + dy * 1.1, 0.7]);
      const fan = k.group(() => { k.rod('#f0b429', 0.08, 0.08, [0, 0, 0], [Math.PI / 2, 0, 0]); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; k.box(mat('#f0b429', { side: 2, transparent: true, opacity: 0.6 }), 0.12, 0.6, 0.02, [Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0], [0.3, 0, a - Math.PI / 2]); } }, [0, Y, 1.25]);
      cell(k, [-1.55, 0.25, 0.6], 0.8);
      wire(k, [[-1.15, 0.25, 0.6], [-0.4, 0.25, 0.7], [0, Y - 0.2, 0.7]]); wire(k, [[-1.95, 0.25, 0.6], [-2.0, 1.9, 0.6], [0, 1.9, 0.7], [0, Y + 0.2, 0.7]]);
      const air = k.swarm('#cfe9ff', 16, 0.03, 'ball', { transparent: true, opacity: 0.6 });
      const vT = k.text('', 0.3, [-1.55, 0.7, 0.6]);
      let ang = 0;
      return {
        update(p, t, dt) {
          const V = 6 * p, w = 2.6 * V;
          ang += w * Math.min(dt, 0.1);
          rotor.rotation.z = ang; fan.rotation.z = ang; void comm;
          for (let i = 0; i < 16; i++) { const q = (t * (0.3 + p) + i / 16) % 1, a = i * 2.4; air.put(i, Math.cos(a) * 0.3, Y + Math.sin(a) * 0.3, 1.35 + q * 1.0, V > 0.3 ? 1 - q : 0); }
          air.done();
          vT.set(`${num(V, 1)} ভোল্ট`);
        },
      };
    },
  },

  'বিদ্যুৎ নিরাপত্তা': {
    ctl: 'একই প্লাগে কয়টা যন্ত্র', ends: ['১টা', '৬টা'], start: 0, steps: 6, tap: 'নতুন ফিউজ লাগাও',
    say: (p) => { const n = 1 + Math.round(p * 5), I = 3 * n; return I <= 10 ? `${num(n)}টা যন্ত্র, তারে ${num(I)} অ্যাম্পিয়ার বিদ্যুৎ। ১০ অ্যাম্পিয়ারের ফিউজের ভেতরে, নিরাপদ।`
      : `${num(n)}টা যন্ত্রে ${num(I)} অ্যাম্পিয়ার! তার গরম হয়ে আগুন লাগতে পারত, তাই ফিউজের সরু তার গলে পথ কেটে দিল।`; },
    goals: [
      { ask: 'এত যন্ত্র জুড়ো যে ফিউজ নিজেই বিদ্যুৎ কেটে দেয়।', at: [0.55, 1], yes: '১০ অ্যাম্পিয়ারের বেশি হলেই ফিউজের তার গলে যায়, তাই তারে আগুন লাগে না।' },
      { ask: 'নিরাপদে সবচেয়ে বেশি কয়টা যন্ত্র চালানো যায়?', at: [0.35, 0.45], yes: 'তিনটায় ৯ অ্যাম্পিয়ার, ফিউজের সীমার ভেতরে। চারটায় ১২, তখন ফিউজ কাটে।' },
    ],
    build(k) {
      k.box('#56637c', 4.4, 0.08, 1.3, [0, -0.04, 0]);
      k.box('#3a4459', 4.2, 2.6, 0.06, [0, 1.3, -0.5]);
      const FX = -1.6, FY = 2.0;
      k.box('#f4f1e6', 0.5, 0.8, 0.15, [FX, FY, -0.4]);
      k.rod(glass('#e8f4ff', 0.4), 0.09, 0.5, [FX, FY, -0.25]);
      const fuseW = k.tube(glow('#c6cede'), [[FX, FY - 0.24, -0.25], [FX, FY + 0.24, -0.25]], 0.008), fuseL = k.tube(glow('#c6cede'), [[FX, FY + 0.06, -0.25], [FX, FY + 0.24, -0.25]], 0.008), fuseB = k.tube(glow('#c6cede'), [[FX, FY - 0.24, -0.25], [FX, FY - 0.06, -0.25]], 0.008);
      const spark = k.ball(glow('#fff1a0', 0.8), 0.12, [FX, FY, -0.2]);
      k.text('ফিউজ', 0.24, [FX, FY + 0.65, -0.35]);
      const cableM = mat('#3a3f4a', { emissive: '#ff3a0a', emissiveIntensity: 0 });
      k.tube(cableM, [[FX, FY - 0.4, -0.42], [FX, 0.35, -0.3], [-1.0, 0.2, 0], [-0.75, 0.15, 0.1]], 0.045);
      k.box('#f4f1e6', 1.9, 0.14, 0.34, [0.2, 0.1, 0.1]);
      const items = Array.from({ length: 6 }, (_, i) => {
        const x = -0.5 + i * 0.28;
        k.box('#1d2433', 0.06, 0.02, 0.1, [x, 0.18, 0.1]);
        return k.tube('#2a2f3a', [[x, 0.18, 0.1], [x, 0.5, 0.3], [x * 1.5 + 0.15, 0.6, 0.5]], 0.025);
      });
      const devs = Array.from({ length: 6 }, (_, i) => k.group(() => {
        const c = ['#e5484d', '#57b86a', '#f0b429', '#3f8fd0', '#b06ad9', '#e0884a'][i]!;
        k.box(mat(c), 0.4, 0.42, 0.26, [0, 0.21, 0]); k.box(glow('#fff1a0'), 0.2, 0.08, 0.02, [0, 0.3, 0.14]);
      }, [(-0.5 + i * 0.28) * 1.5 + 0.15, 0.62, 0.5]));
      const lights = devs.map((d) => d.children[1] as unknown as { visible: boolean });
      const aT = k.text('', 0.3, [0.4, 2.2, -0.3]);
      let blown = false, prev = -1, fresh = 0;
      return {
        update(p, t, dt) {
          const n = 1 + Math.round(p * 5), I = 3 * n;
          if (Math.abs(p - prev) > 0.03) { prev = p; blown = I > 10; }
          if (fresh > 0) { fresh -= dt; if (fresh <= 0 && I > 10) blown = true; }
          items.forEach((w, i) => { w.visible = i < n; }); devs.forEach((d, i) => { d.visible = i < n; });
          lights.forEach((l) => { l.visible = !blown; });
          fuseW.visible = !blown; fuseL.visible = fuseB.visible = blown; spark.visible = blown && Math.sin(t * 13) > 0.6;
          const heat = blown ? 0 : clamp((I - 3) / 9);
          cableM.emissiveIntensity = heat * 0.6;
          aT.set(blown ? 'ফিউজ কেটে গেছে' : `${num(I)} অ্যাম্পিয়ার`);
        },
        poke() { blown = false; fresh = 0.8; },
      };
    },
  },
};

/** Paper bits the balloon lifts after its rubs: none until enough charge, then up to all eight. */
const bitsUp = (p: number) => Math.floor(8 * clamp((p - 0.15) / 0.75) + 1e-6);
/** Clips an electromagnet of N turns on one cell holds: one more for every 7 turns, at most five. */
const clipsFor = (N: number) => Math.min(5, Math.floor(N / 7));

export default scenes;
