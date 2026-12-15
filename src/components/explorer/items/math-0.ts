/** সংখ্যা: digits, counting, place value, even and odd, comparing, order, negatives and Roman numerals. */
import { type CategoryScenes, clamp, lerp, ramp, num, bn, mat, glow, glass, TAU } from './kit';
import { mangoes, many, kid, paint, write, sgn, slate } from './math-parts';
import { numberWords } from '../../../data/math';
import { BoxGeometry, CylinderGeometry, SphereGeometry } from 'three';

const ORD = ['প্রথম', 'দ্বিতীয়', 'তৃতীয়', 'চতুর্থ', 'পঞ্চম', 'ষষ্ঠ'];
const ORD_SHORT = ['১ম', '২য়', '৩য়', '৪র্থ', '৫ম', '৬ষ্ঠ'];

function roman(n: number): string {
  let s = ''; for (const [v, r] of [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']] as const) while (n >= v) { s += r; n -= v; }
  return s;
}
const RV: Record<string, number> = { I: 1, V: 5, X: 10 };
/** Each letter with its sign: a smaller letter before a bigger one is taken away. */
function romanParts(n: number) {
  const L = roman(n).split('');
  return L.map((c, i) => ({ c, v: RV[c]!, neg: i + 1 < L.length && RV[L[i + 1]!]! > RV[c]! }));
}

const scenes: CategoryScenes = {
  '০ ১ ২ ৩ ৪ ৫ ৬ ৭ ৮ ৯': {
    ctl: 'কোন অঙ্ক', ends: ['০', '৯'], start: 3 / 9, steps: 10, tap: 'আবার গোনো', eye: 34,
    say: (p) => {
      const n = Math.round(p * 9);
      return n === 0 ? '০ মানে একটাও আম নেই। শূন্যও একটা অঙ্ক!'
        : n === 9 ? '৯টা আম, ছকে মাত্র ১টা ঘর ফাঁকা। আর একটা হলে ১০, তখন দুটো অঙ্ক লাগে।'
        : `${bn(n)} মানে ${numberWords[n]}টা আম। দশ ঘরের ছকে ${bn(10 - n)}টা ঘর ফাঁকা।`;
    },
    goals: [
      { ask: 'কোন অঙ্কে একটাও আম থাকে না?', at: [0, 0.02], yes: '০ মানে কিছুই নেই, তবু এটাও একটা অঙ্ক।' },
      { ask: 'দশ ঘরের ছকে ঠিক একটা ঘর ফাঁকা রাখো।', at: [0.98, 1], yes: '৯-এর পরে নতুন অঙ্ক নেই। ১০ লিখতে ১ আর ০ দুটোই লাগে।' },
    ],
    build(k) {
      const digit = k.tile('৩', 1.0, 1.25, [-1.45, 0.66, 0.1], '#fdf6e3', '#c0473e', 0.16);
      k.box('#7a5534', 2.35, 0.1, 1.02, [0.75, 0.05, 0]);
      const cell = (i: number): [number, number] => [0.75 + ((i % 5) - 2) * 0.44, i < 5 ? -0.22 : 0.22];
      for (let i = 0; i < 10; i++) { const [x, z] = cell(i); k.box('#e9d3a8', 0.38, 0.04, 0.38, [x, 0.11, z]); }
      const ms = mangoes(k, 9);
      const word = k.text('তিন', 0.34, [0.75, 0.95, -0.35]);
      let s = 9, prev = -1, bounce = 0;
      return {
        update(p, t, dt) {
          const n = Math.round(p * 9);
          if (n !== prev) { prev = n; s = 0; digit.set(bn(n)); word.set(n ? numberWords[n]! : 'শূন্য'); }
          s += dt; bounce = Math.max(0, bounce - dt * 0.8);
          for (let i = 0; i < 9; i++) {
            const [x, z] = cell(i), a = ramp(s, i * 0.06, i * 0.06 + 0.14) * (i < n ? 1 : 0);
            const hop = Math.max(0, Math.sin(t * 9 - i * 0.7)) * 0.12 * bounce;
            ms.put(i, x, 0.13 + 0.2 * a + hop, z, 0.42 * a, 0.3);
          }
          ms.done();
        },
        poke() { s = 0; bounce = 1; },
      };
    },
  },

  'গণনা ১\u2013১০০': {
    ctl: 'কত পর্যন্ত গুনলে', ends: ['১', '১০০'], start: 12 / 99, steps: 100, tap: 'এক এক করে গোনো',
    say: (p) => {
      const n = Math.round(p * 99) + 1, d = Math.floor(n / 10), u = n % 10;
      if (n === 100) return 'দশটা পুরো সারি, মানে দশটা দশক: একশো!';
      if (n < 10) return `${bn(n)}: এখনো একটা সারিও ভরেনি।`;
      return u === 0 ? `${bn(n)}: ঠিক ${bn(d)}টা পুরো সারি, একটাও বাড়তি পুঁতি নেই।` : `${bn(n)}: ${bn(d)}টা পুরো সারি (দশক) আর ${bn(u)}টা পুঁতি।`;
    },
    goals: [
      { ask: 'ঠিক অর্ধেক পুঁতি বাঁ দিকে সরাও।', at: [0.49, 0.5], yes: '১০০-এর অর্ধেক ৫০: পাঁচটা পুরো সারি।' },
      { ask: 'একশোতে পৌঁছাও। কয়টা পুরো সারি হলো?', at: [0.995, 1], yes: 'দশটা দশ মিলে একশো।' },
    ],
    build(k) {
      const wood = '#8a5a34';
      for (const x of [-1.75, 1.75]) k.box(wood, 0.14, 2.35, 0.2, [x, 1.17, 0]);
      k.box(wood, 3.64, 0.14, 0.24, [0, 2.3, 0]); k.box(wood, 3.64, 0.14, 0.24, [0, 0.07, 0]);
      for (let r = 0; r < 10; r++) k.rod('#c9ccd6', 0.012, 3.4, [0, 2.0 - r * 0.2, 0], [0, 0, Math.PI / 2]);
      const beads = k.swarm('#ffffff', 100, 0.085);
      const xs = new Array(100).fill(1.5);
      const tag = k.tile('১৩', 0.9, 0.5, [-0.55, 2.75, 0], '#fdf6e3', '#c0473e'), word = k.text('তেরো', 0.3, [0.75, 2.75, 0]);
      let s = 99, prevN = -1;
      return {
        update(p, _t, dt) {
          const n = Math.round(p * 99) + 1; s += dt;
          if (n !== prevN) { prevN = n; s = 99; }
          const m = Math.min(n, 1 + Math.floor(s * 40));
          tag.set(bn(m)); word.set(numberWords[m]!);
          for (let i = 0; i < 100; i++) {
            const r = Math.floor(i / 10), j = i % 10, on = i < m;
            const want = on ? -1.55 + j * 0.18 : 1.55 - (9 - j) * 0.18;
            xs[i] += (want - xs[i]) * Math.min(1, dt * 9 || 1);
            beads.put(i, xs[i], 2.0 - r * 0.2, 0, 1);
            beads.tint(i, on ? (r % 2 ? '#f0b429' : '#e5484d') : '#c3c8d4');
          }
          beads.done();
        },
        poke() { s = 0; },
      };
    },
  },

  'স্থানীয় মান': {
    ctl: '৫ কোন ঘরে বসবে', ends: ['একক', 'শতক'], start: 0, steps: 3, eye: 20,
    say: (p) => [
      '৫ বসেছে এককের ঘরে। মান মাত্র ৫: পাঁচটা ছোট ঘনক।',
      'একই ৫ দশকের ঘরে বসলে মান ৫০: পাঁচটা দশের লাঠি। ডানে একটা ০ বসেছে।',
      'শতকের ঘরে সেই ৫-এর মান ৫০০: পাঁচটা একশোর পাত! প্রতি ঘর বাঁয়ে গেলে দশ গুণ।',
    ][Math.round(p * 2)]!,
    goals: [
      { ask: 'অঙ্ক না বদলে ৫-কে পঞ্চাশ বানাও।', at: [0.5, 0.5], yes: 'দশকের ঘরে ৫ মানে পাঁচটা দশ, মানে ৫০।' },
      { ask: 'এবার সেই ৫ দিয়েই পাঁচশো বানাও।', at: [1, 1], yes: 'শতকের ঘরে বসলে ৫-এর মান ৫০০।' },
    ],
    build(k) {
      const X = [-1.15, 0.35, 1.3], names = ['শতক', 'দশক', 'একক'], U = 0.13;
      X.forEach((x, i) => { k.tile(names[i]!, 0.9, 0.36, [x, 2.75, 0.2], '#22304a', '#ffffff', 0.06); k.box('#3a4560', i ? 0.8 : 1.6, 0.03, 1.0, [x, 0.015, 0]); });
      const digits = X.map((x) => k.tile('', 0.7, 0.7, [x, 2.15, 0.2], '#fdf6e3', '#c0473e'));
      const value = k.text('মান ৫', 0.34, [0.1, 3.25, 0.2], '#ffd24a');
      const cubes = k.swarm('#ffffff', 500, U * 0.45, 'box');
      let prev = -1, s = 9;
      return (p, _t, dt) => {
        const place = Math.round(p * 2); // 0 একক, 1 দশক, 2 শতক
        if (place !== prev) { prev = place; s = 0; digits.forEach((d, i) => d.set(2 - i === place ? '৫' : 2 - i < place ? '০' : '')); value.set(`মান ${bn(5 * 10 ** place)}`); }
        s += dt; const a = ramp(s, 0, 0.35);
        for (let i = 0; i < 500; i++) {
          let x = X[2 - place]!, y = 0.1, z = 0, show = false, col = '#3f8fd0';
          if (place === 0 && i < 5) { show = true; y = 0.08 + i * U; }
          else if (place === 1 && i < 50) { show = true; const j = Math.floor(i / 10); x += (j - 2) * U * 1.15; y = 0.08 + (i % 10) * U; col = '#2fa08c'; }
          else if (place === 2) { show = true; const f = Math.floor(i / 100), c = i % 100; x += ((c % 10) - 4.5) * U + f * 0.06 - 0.12; y = 0.08 + Math.floor(c / 10) * U + f * 0.06; z = 0.3 - f * 0.17; col = f % 2 ? '#e9873a' : '#f0a24a'; }
          cubes.put(i, x, y, z, show ? a * 1.0 : 0); cubes.tint(i, col);
        }
        cubes.done();
      };
    },
  },

  'জোড় ও বিজোড়': {
    ctl: 'কয়টা মার্বেল', ends: ['০', '২০'], start: 0.35, steps: 21, eye: 42, tap: 'জোড়া বাঁধো',
    say: (p) => {
      const n = Math.round(p * 20);
      if (n === 0) return '০টা মার্বেল: কেউ একা নেই। তাই ০-ও জোড়!';
      return n % 2 ? `${bn(n)}টা মার্বেল: ${bn((n - 1) / 2)} জোড়া হলো, ১টা একা রইল। ${bn(n)} বিজোড়।` : `${bn(n)}টা মার্বেল: ${bn(n / 2)} জোড়া, কেউ একা নেই। ${bn(n)} জোড়।`;
    },
    goals: [
      { ask: 'শূন্য জোড় না বিজোড়? শূন্যে গিয়ে দেখো।', at: [0, 0.01], yes: 'জোড়া বাঁধতে গিয়ে কেউ একা থাকে না, তাই ০ জোড়।' },
      { ask: '২০-এর মধ্যে সবচেয়ে বড় বিজোড় সংখ্যা বানাও।', at: [0.94, 0.96], yes: '১৯-এর শেষ অঙ্ক ৯, তাই বিজোড়। ২০ আবার জোড়।' },
    ],
    build(k) {
      k.box('#6f4526', 3.9, 0.08, 1.0, [0, 0.04, 0]);
      const dishes = many(k, new CylinderGeometry(0.19, 0.17, 0.05, 24), '#e9d3a8', 10);
      const ms = k.swarm('#ffffff', 20, 0.11, 'ball', { roughness: 0.15 });
      const lone = k.ring(glow('#ff6b5e'), 0.2, 0.025, [0, 0.1, 0]);
      const tag = k.tile('৭', 0.9, 0.7, [-0.5, 0.45, -0.75], '#fdf6e3', '#c0473e'), kind = k.text('বিজোড়', 0.38, [0.6, 0.5, -0.75], '#ffb0a6');
      const C = ['#3f8fd0', '#e5484d', '#2fa08c', '#f0b429', '#8a5cd6'];
      let s = 9, prev = -1;
      return {
        update(p, t, dt) {
          const n = Math.round(p * 20); if (n !== prev) { prev = n; s = 0; tag.set(bn(n)); kind.set(n % 2 ? 'বিজোড়' : 'জোড়'); }
          s += dt; const pairs = Math.floor(n / 2), a = ramp(s, 0, 0.5);
          for (let j = 0; j < 10; j++) dishes.put(j, -1.62 + j * 0.36, 0.105, 0, j < pairs ? 1 : 0);
          dishes.done();
          for (let i = 0; i < 20; i++) {
            const j = Math.floor(i / 2), x = -1.62 + j * 0.36, alone = n % 2 === 1 && i === n - 1;
            const z = alone ? 0 : (i % 2 ? 0.09 : -0.09) * lerp(2.2, 1, a);
            ms.put(i, x, 0.22 + (alone ? Math.abs(Math.sin(t * 4)) * 0.06 : 0), z, i < n ? 1 : 0); ms.tint(i, alone ? '#ff6b5e' : C[j % 5]!);
          }
          ms.done();
          lone.visible = n % 2 === 1; lone.position.x = -1.62 + Math.floor(n / 2) * 0.36; lone.scale.setScalar(1 + Math.sin(t * 5) * 0.08);
                  },
        poke() { s = 0; },
      };
    },
  },

  'বড়-ছোট তুলনা': {
    ctl: 'ডান ঝুড়িতে কয়টা আম', ends: ['১', '১২'], start: 2 / 11, steps: 12,
    say: (p) => {
      const n = Math.round(p * 11) + 1;
      return n < 6 ? `৬ > ${bn(n)}: বাঁ দিকে বেশি আম, তাই পাল্লা বাঁয়ে নামে। চিহ্নের খোলা মুখ বড়টার দিকে।`
        : n === 6 ? '৬ = ৬: দুই পাশে সমান আম, পাল্লা একদম সোজা।'
        : `৬ < ${bn(n)}: এবার ডানে বেশি, পাল্লা ডানে নামে। খোলা মুখ ঘুরে গেল ডানে।`;
    },
    goals: [
      { ask: 'পাল্লা একদম সোজা করো। কোন চিহ্ন বসে?', at: [0.45, 0.46], yes: 'সমান হলে বসে =, কেউ বড় না, কেউ ছোট না।' },
      { ask: 'চিহ্নের খোলা মুখটা ডান দিকে ঘোরাও।', at: [0.54, 1], yes: 'খোলা মুখ সবসময় বড় সংখ্যার দিকে থাকে।' },
    ],
    build(k) {
      k.box('#5b6a86', 1.0, 0.1, 0.6, [0, 0.05, -0.3]); k.rod('#8c96aa', 0.05, 1.65, [0, 0.9, -0.3]);
      const beam = k.group(() => { k.box('#c9a36a', 3.0, 0.08, 0.08); k.ball('#8c96aa', 0.07); }, [0, 1.72, -0.3]);
      const pan = () => k.group(() => {
        k.lathe('#b9c3d6', [[0, 0], [0.45, 0.02], [0.55, 0.12], [0.53, 0.13], [0.43, 0.04], [0, 0.03]]);
        for (const a of [0, 2.1, 4.2]) k.rod('#8c96aa', 0.008, 0.62, [Math.cos(a) * 0.2, 0.42, Math.sin(a) * 0.2], [Math.sin(a) * 0.33, 0, -Math.cos(a) * 0.33]);
      });
      const pans = [pan(), pan()];
      const ms = mangoes(k, 18);
      const slot = (i: number): [number, number, number] => i < 7 ? (i ? [Math.cos(i * 1.047) * 0.2, 0, Math.sin(i * 1.047) * 0.2] : [0, 0, 0]) : [Math.cos(i * 1.257) * 0.11, 0.17, Math.sin(i * 1.257) * 0.11];
      const lt = k.tile('৬', 0.5, 0.5, [-1.4, 0.3, 0.55], '#fdf6e3', '#1d2433'), rt = k.tile('৩', 0.5, 0.5, [1.4, 0.3, 0.55], '#fdf6e3', '#1d2433');
      const sign = k.group(() => { k.box(mat('#57e4a0', { emissive: '#1f9a5c', emissiveIntensity: 0.4 }), 0.5, 0.09, 0.1, [0.17, 0.12, 0], [0, 0, -0.45]); k.box(mat('#57e4a0', { emissive: '#1f9a5c', emissiveIntensity: 0.4 }), 0.5, 0.09, 0.1, [0.17, -0.12, 0], [0, 0, 0.45]); }, [0, 0.4, 0.55]);
      const eq = k.group(() => { k.box('#ffd24a', 0.45, 0.08, 0.1, [0, 0.08, 0]); k.box('#ffd24a', 0.45, 0.08, 0.1, [0, -0.08, 0]); }, [0, 0.4, 0.55]);
      let th = 0;
      return (p, _t, dt) => {
        const n = Math.round(p * 11) + 1; rt.set(bn(n));
        const want = clamp((n - 6) * 0.05, -0.28, 0.28); th += (want - th) * Math.min(1, dt * 5 || 1);
        beam.rotation.z = -th;
        pans.forEach((g, i) => { const s = i ? 1 : -1; g.position.set(s * 1.4 * Math.cos(th), 1.72 - s * 1.4 * Math.sin(th) - 0.82, -0.3); });
        for (let i = 0; i < 18; i++) {
          const left = i < 6, j = left ? i : i - 6, g = pans[left ? 0 : 1]!, [x, y, z] = slot(j), show = left || j < n;
          ms.put(i, g.position.x + x * 1.25, g.position.y + 0.2 + y * 1.3, g.position.z + z * 1.25, show ? 0.28 : 0, j * 0.9);
        }
        ms.done();
        sign.visible = n !== 6; eq.visible = n === 6; sign.rotation.y = n > 6 ? Math.PI : 0;
      };
    },
  },

  'ক্রমবাচক': {
    ctl: 'লাইনের কোন জন', ends: ['সামনে', 'পেছনে'], start: 0, steps: 6, tap: 'হাত নাড়ো',
    say: (p) => {
      const i = Math.round(p * 5);
      return i === 0 ? 'প্রথম জন সবার আগে, তার আগে কেউ নেই। সে-ই আগে ঝালমুড়ি পাবে!'
        : i === 5 ? 'ষষ্ঠ জন সবার শেষে। লাইনে মোট ৬ জন, আর সে ৬ষ্ঠ।'
        : `${ORD[i]} জন (${ORD_SHORT[i]}): তার আগে আছে ${bn(i)} জন। কয়জন আর কততম আলাদা প্রশ্ন।`;
    },
    goals: [
      { ask: 'লাইনের একদম শেষে যে, সে কততম?', at: [0.99, 1], yes: '৬ জনের লাইনে শেষ জন ষষ্ঠ।' },
      { ask: 'যার সামনে ঠিক দুজন আছে, তাকে খোঁজো।', at: [0.39, 0.41], yes: 'দুজনের পরে যে, সে তৃতীয়।' },
    ],
    build(k) {
      const cart = k.group(() => {
        k.box('#c0473e', 0.75, 0.42, 0.55, [0, 0.55, 0]); k.box('#f4d58a', 0.8, 0.05, 0.6, [0, 0.78, 0]);
        for (const x of [-0.25, 0.25]) k.ring('#20242e', 0.18, 0.04, [x, 0.2, 0.3], [0, 0, 0]);
        k.rod('#8c96aa', 0.025, 0.9, [0, 1.2, -0.1]); k.cone('#f0b429', 0.6, 0.3, [0, 1.7, -0.1]);
        k.lathe('#f3efe2', [[0, 0], [0.12, 0], [0.09, 0.22], [0, 0.22]], [0.15, 0.8, 0]);
      }, [-2.0, 0, 0]);
      void cart;
      const C = ['#3f8fd0', '#e5484d', '#2fa08c', '#f0b429', '#8a5cd6', '#e9873a'];
      const kids = C.map((c, i) => kid(k, c, [-1.25 + i * 0.52, 0, 0], 0.56, { long: i % 2 === 1 }));
      kids.forEach((g) => { g.rotation.y = -0.45; });
      const spots = many(k, new CylinderGeometry(0.22, 0.22, 0.02, 28), '#ffffff', 6);
      const tag = k.text('১ম', 0.3, [0, 1.2, 0], '#ffd24a');
      let wave = 0;
      return {
        update(p, t, dt) {
          const sel = Math.round(p * 5); wave = Math.max(0, wave - dt * 0.6);
          kids.forEach((g, i) => {
            const me = i === sel; g.wave(me ? 1.6 + Math.sin(t * 8) * 0.25 * (wave > 0 ? 1 : 0.3) : 0.05); g.position.y = me ? Math.abs(Math.sin(t * 4)) * 0.04 : 0;
            spots.put(i, g.position.x, 0.01, 0, i <= sel ? 1 : 0); spots.tint(i, me ? '#57e4a0' : '#8fb7e6');
          });
          spots.done();
          tag.set(ORD_SHORT[sel]!); tag.position.x = -1.25 + sel * 0.52;
        },
        poke() { wave = 1.5; },
      };
    },
  },

  'ঋণাত্মক সংখ্যা': {
    ctl: 'ব্যাঙ কোন ধাপে', ends: ['−৫', '+৫'], start: 0.7, steps: 11, tap: 'লাফ দাও',
    say: (p) => {
      const v = Math.round(p * 10) - 5;
      return v < 0 ? `ব্যাঙ পানির ${bn(-v)} ধাপ নিচে: ${sgn(v)}। শূন্যের নিচে মানেই ঋণাত্মক।`
        : v === 0 ? 'ঠিক পানির উপরতলে: শূন্য। এটা ধনাত্মকও না, ঋণাত্মকও না।'
        : `ব্যাঙ পানির ${bn(v)} ধাপ উপরে: +${bn(v)}।`;
    },
    goals: [
      { ask: '−৩ আর −৫-এর মধ্যে যেটা বড়, সেই ধাপে ব্যাঙ বসাও।', at: [0.19, 0.21], yes: '−৩ শূন্যের বেশি কাছে, তাই −৩ > −৫।' },
      { ask: 'এমন ধাপে রাখো যা ধনাত্মকও না, ঋণাত্মকও না।', at: [0.49, 0.51], yes: 'শূন্য ঠিক মাঝখানে, দুই দলের সীমানা।' },
    ],
    build(k) {
      const S = 0.22, Y0 = 1.2;
      k.box(mat('#3f9fd8', { transparent: true, opacity: 0.55, roughness: 0.1 }), 2.6, Y0, 1.0, [0.3, Y0 / 2, 0]);
      k.box(glow('#a9defa', 0.85), 2.62, 0.02, 1.02, [0.3, Y0, 0]);
      k.box('#6b8a45', 0.9, 0.12, 1.0, [1.8, Y0 - 0.06, 0]);
      for (const x of [-0.45, -0.05]) k.rod('#8a5a34', 0.03, 2.5, [x, 1.22, 0.3]);
      for (let v = -5; v <= 5; v++) k.box(v === 0 ? '#ffd24a' : '#a87a4c', 0.44, 0.035, 0.05, [-0.25, Y0 + v * S, 0.3]);
      k.box('#f3e6c8', 0.56, 2.62, 0.04, [-0.85, Y0, 0.54]);
      paint(k, 0.5, 2.6, (g, W, H) => {
        for (let v = -5; v <= 5; v++) write(g, sgn(v), W / 2, H / 2 - (v * S / 2.6) * H, 190, v < 0 ? '#c0392b' : v ? '#1f5fa8' : '#1d2433');
      }, [-0.85, Y0, 0.565]);
      const frog = k.group(() => {
        k.ball('#4caf50', 0.17, [0, 0.13, 0]).scale.set(1.2, 0.85, 1);
        for (const x of [-0.08, 0.08]) { k.ball('#4caf50', 0.06, [x, 0.27, 0.07]); k.ball('#15131a', 0.03, [x, 0.29, 0.12]); }
        for (const x of [-0.17, 0.17]) k.ball('#3d8c40', 0.07, [x, 0.04, 0.05]).scale.set(1.3, 0.5, 1.6);
      });
      const bub = k.swarm('#e6f7ff', 8, 0.03, 'ball', { transparent: true, opacity: 0.8 });
      const tag = k.text('+২', 0.3, [0.6, 2, 0.3], '#ffffff');
      let y = Y0 + 2 * S, hop = 0;
      return {
        update(p, t, dt) {
          const v = Math.round(p * 10) - 5, want = Y0 + v * S + 0.02;
          y += (want - y) * Math.min(1, dt * 6 || 1); hop = Math.max(0, hop - dt * 2);
          frog.position.set(0.05, y + Math.sin(hop * Math.PI) * 0.4, 0.3);
          tag.set(v > 0 ? `+${bn(v)}` : sgn(v)); tag.position.set(0.6, y + 0.2, 0.3);
          for (let i = 0; i < 8; i++) { const u = (t * 0.5 + i / 8) % 1; bub.put(i, 0.05 + Math.sin(i * 7) * 0.12, y + 0.2 + u * (Y0 - y - 0.2), 0.3, y < Y0 - 0.1 ? 1 - u : 0); }
          bub.done();
        },
        poke() { hop = 1; },
      };
    },
  },

  'রোমান সংখ্যা': {
    ctl: 'কোন সংখ্যা', ends: ['১', '২০'], start: 2 / 19, steps: 20,
    say: (p) => {
      const n = Math.round(p * 19) + 1, parts = romanParts(n), R = roman(n);
      if (n === 1) return 'I = ১। একটা কাঠি মানে এক।';
      const expr = parts.map((q, i) => (i ? (q.neg ? ' − ' : ' + ') : q.neg ? '−' : '') + bn(q.v)).join('');
      const sub = parts.some((q) => q.neg);
      return `${R}: ${expr} = ${bn(n)}।${sub ? ' ছোট অক্ষর বড়টার আগে বসলে বিয়োগ।' : ' সব অক্ষর যোগ হয়।'}`;
    },
    goals: [
      { ask: '১০-এর ঠিক আগের সংখ্যাটা রোমানে কীভাবে লেখে?', at: [0.41, 0.43], yes: 'IX: X থেকে I বাদ, ১০ − ১ = ৯।' },
      { ask: 'এবার অক্ষর দুটো উল্টাও: XI কত?', at: [0.52, 0.54], yes: 'ছোট I বড়টার পরে বসলে যোগ: ১০ + ১ = ১১।' },
    ],
    build(k) {
      k.box('#2b3550', 4.1, 2.45, 0.06, [0, 1.22, -0.2]);
      const stick = (rz: number, dx = 0) => k.group(() => { k.rod('#f1deb2', 0.032, 0.72, [0, 0, 0]); k.ball('#d8432f', 0.05, [0, 0.37, 0]).scale.set(1, 1.3, 1); }, [dx, 0, 0]).rotation.z = rz;
      const make = (c: string) => k.group(() => {
        if (c === 'I') stick(0);
        else if (c === 'V') { k.group(() => stick(0), [-0.14, 0, 0]).rotation.z = -0.38; k.group(() => stick(0), [0.14, 0, 0]).rotation.z = 0.38; }
        else { stick(0.6); stick(-0.6); }
      });
      const pool: Record<string, ReturnType<typeof make>[]> = { I: [make('I'), make('I'), make('I')], V: [make('V')], X: [make('X'), make('X')] };
      const tags = Array.from({ length: 5 }, () => paint(k, 0.64, 0.34, () => {}, [0, 0.3, 0]));
      const top = slate(k, 'III = ৩', 2.0, 0.45, [0, 2.1, 0], '#ffd24a');
      let prev = -1;
      return (p) => {
        const n = Math.round(p * 19) + 1; if (n === prev) return; prev = n;
        const parts = romanParts(n), L = parts.length, used: Record<string, number> = { I: 0, V: 0, X: 0 };
        Object.values(pool).flat().forEach((g) => { g.visible = false; });
        tags.forEach((t) => { t.visible = false; });
        parts.forEach((q, i) => {
          const x = (i - (L - 1) / 2) * 0.78, g = pool[q.c]![used[q.c]!++]!;
          g.visible = true; g.position.set(x, 1.05, 0); g.scale.setScalar(1.25);
          const t = tags[i]!; t.visible = true; t.position.set(x, 0.35, 0);
          t.draw((c, W, H) => { c.fillStyle = q.neg ? '#e5484d' : '#2fa08c'; c.beginPath(); c.roundRect(4, 4, W - 8, H - 8, H * 0.3); c.fill(); write(c, (q.neg ? '−' : '+') + bn(q.v), W / 2, H / 2 + 4, H * 0.62, '#ffffff'); });
        });
        top.set(`${roman(n)} = ${bn(n)}`);
      };
    },
  },
};
export default scenes;
