/** ভগ্নাংশ ও দশমিক: halves, thirds, equal fractions, comparing, adding, decimals, percent and ratio. */
import { type CategoryScenes, clamp, lerp, ramp, bn, mat, glow, glass, metal, TAU } from './kit';
import { many, kid, slate, paint, write, mangoes, MANGO } from './math-parts';
import { BoxGeometry, CylinderGeometry } from 'three';

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const frac = (a: number, b: number) => `${bn(a)}/${bn(b)}`;
/** Share of a circle of radius 1 lying left of x = c. */
const leftShare = (c: number) => (Math.PI - Math.acos(c) + c * Math.sqrt(1 - c * c)) / Math.PI;
/** Flat wedge outline for k.shape laid flat with rot [-PI/2, 0, 0]: angle a in the floor plane maps to (cos a, 0, -sin a). */
const wedge = (r: number, a0: number, a1: number, n = 14): [number, number][] => {
  const pts: [number, number][] = [[0, 0]]; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); pts.push([Math.cos(a) * r, Math.sin(a) * r]); } return pts;
};
const FLAT: [number, number, number] = [-Math.PI / 2, 0, 0];

const scenes: CategoryScenes = {
  'অর্ধেক': {
    ctl: 'ছুরি কোথায় চালাবে', ends: ['বাঁ কিনারে', 'ডান কিনারে'], start: 0.2, eye: 40,
    say: (p) => {
      const c = lerp(-0.85, 0.85, p);
      if (Math.abs(c) < 0.051) return 'ঠিক মাঝ দিয়ে কাটলে দুই টুকরো সমান। প্রতিটা পুরো পরোটার ১/২, মানে অর্ধেক।';
      const f = leftShare(c), big = f > 0.5 ? 'বাঁয়ের' : 'ডানের';
      return Math.abs(f - 0.5) < 0.12 ? `প্রায় সমান, কিন্তু ${big} টুকরো একটু বড়। অসমান ভাগ অর্ধেক নয়।` : `${big} টুকরো অনেক বড়! দুই ভাগ সমান না হলে কোনোটাই অর্ধেক নয়।`;
    },
    goals: [
      { ask: 'দুই ভাই যেন ঠিক সমান পায়, এমনভাবে কাটো।', at: [0.47, 0.53], yes: 'সমান দুই ভাগের প্রতিটা ১/২। দুটো অর্ধেক মিলে আবার পুরো।' },
      { ask: 'এবার বাঁয়ের ভাই যেন অর্ধেকের বেশি পায়।', at: [0.6, 1], yes: 'কাটার দাগ ডানে সরলে বাঁয়ের টুকরো অর্ধেকের চেয়ে বড়।' },
    ],
    build(k) {
      const R = 1.0, N = 64, W = 2 * R / N;
      k.rod('#d9c3a0', 1.2, 0.06, [0, 0.03, 0.2]);
      const strips = many(k, new BoxGeometry(W * 1.02, 0.06, 1), '#e2a44c', N);
      for (let i = 0; i < N; i++) strips.tint(i, i % 7 === 3 ? '#c9853a' : '#e8ad57');
      const knife = k.group(() => { k.box(metal('#d5dbe5'), 0.04, 0.04, 1.5, [0, 0, 0]); k.box('#3b2a20', 0.06, 0.08, 0.5, [0, 0, -1.0]); }, [0, 0.35, 0.2]);
      const A = kid(k, '#3f8fd0', [-1.0, 0, -1.2], 0.75), B = kid(k, '#e5484d', [1.0, 0, -1.2], 0.75);
      const la = k.text('', 0.28, [-1.0, 1.4, -1.2], '#ffd24a'), lb = k.text('', 0.28, [1.0, 1.4, -1.2], '#ffd24a');
      return (p, t) => {
        let c = lerp(-0.85, 0.85, p); if (Math.abs(c) < 0.051) c = 0;
        const f = leftShare(c), gap = 0.18;
        for (let i = 0; i < N; i++) {
          const x = -R + (i + 0.5) * W, d = 2 * Math.sqrt(Math.max(0, R * R - x * x));
          strips.putS(i, x + (x < c ? -gap : gap), 0.1, 0.2, 1, 1, Math.max(0.001, d));
        }
        strips.done();
        knife.position.x = c; knife.position.y = 0.35 + Math.abs(Math.sin(t * 2)) * 0.05;
        const eq = c === 0;
        A.happy(eq ? 1 : f > 0.5 ? 0.6 : -0.8); B.happy(eq ? 1 : f < 0.5 ? 0.6 : -0.8);
        A.wave(eq ? 1.4 : 0.1); B.wave(eq ? 1.4 : 0.1);
        la.set(eq ? '১/২' : f > 0.5 ? 'বেশি' : 'কম'); lb.set(eq ? '১/২' : f < 0.5 ? 'বেশি' : 'কম');
      };
    },
  },

  'এক-তৃতীয়াংশ': {
    ctl: 'কেক কয় ভাগে কাটবে', ends: ['২ ভাগ', '৬ ভাগ'], start: 0, steps: 5, eye: 38,
    say: (p) => {
      const n = Math.round(p * 4) + 2;
      return n === 3 ? 'তিন বন্ধু, তিন সমান টুকরো: প্রত্যেকে পায় ১/৩। তিনটা ১/৩ মিলে আবার পুরো কেক।'
        : n === 2 ? '২ ভাগে কাটলে প্রতিটা ১/২, ১/৩-এর চেয়ে বড়। কিন্তু তিনজনকে দেবে কীভাবে?'
        : `${bn(n)} ভাগে কাটলে প্রতিটা ১/${bn(n)}। হর বড় হলে টুকরো ছোট: ১/${bn(n)} < ১/৩।`;
    },
    goals: [
      { ask: 'তিন বন্ধু সমান পাবে। কেক কয় ভাগে কাটবে?', at: [0.24, 0.26], yes: 'তিন সমান ভাগের প্রতিটা এক-তৃতীয়াংশ, ১/৩।' },
      { ask: 'এমন ভাগ করো যার এক টুকরো ১/৩-এর চেয়ে ছোট, কিন্তু যত বড় সম্ভব।', at: [0.49, 0.51], yes: '১/৪ হলো ১/৩-এর ঠিক পরের ছোট টুকরো।' },
    ],
    build(k) {
      const R = 0.85, sets: { g: ReturnType<typeof k.group>; pieces: ReturnType<typeof k.group>[] }[] = [];
      for (let n = 2; n <= 6; n++) {
        const pieces: ReturnType<typeof k.group>[] = [];
        const g = k.group(() => {
          for (let i = 0; i < n; i++) {
            const m = -Math.PI / 2 + i * TAU / n, a0 = m - TAU / n / 2 + 0.01, a1 = m + TAU / n / 2 - 0.01;
            pieces.push(k.group((pg) => {
              k.shape('#b5703a', wedge(R, a0, a1), 0.28, [0, 0.14, 0], FLAT);
              k.shape('#fbe9d2', wedge(R * 0.99, a0, a1), 0.06, [0, 0.31, 0], FLAT);
              pg.userData.m = m;
            }));
          }
        });
        sets.push({ g, pieces });
      }
      k.shape(glass('#9fe8c0', 0.35), wedge(R, -Math.PI / 2 - TAU / 6, -Math.PI / 2 + TAU / 6), 0.3, [1.85, 0.16, 0.3], FLAT);
      k.text('১/৩', 0.3, [1.85, 0.75, 0.3], '#9fe8c0');
      const C = ['#3f8fd0', '#e5484d', '#2fa08c'];
      const kids = C.map((c, i) => kid(k, c, [(i - 1) * 0.9, 0, -1.25], 0.7, { long: i === 1 }));
      const tag = k.text('১/২', 0.32, [0, 0.9, 1.1], '#ffd24a');
      return (p, t) => {
        const n = Math.round(p * 4) + 2;
        sets.forEach((s, j) => {
          s.g.visible = j === n - 2;
          s.pieces.forEach((pg, i) => { const m = pg.userData.m as number, d = i === 0 ? 0.35 : 0.06; pg.position.set(Math.cos(m) * d, 0, -Math.sin(m) * d); });
        });
        tag.set(`১/${bn(n)}`);
        kids.forEach((g) => { g.happy(n === 3 ? 1 : 0); g.wave(n === 3 ? 1.3 + Math.sin(t * 6) * 0.15 : 0.1); });
      };
    },
  },

  'সমতুল ভগ্নাংশ': {
    ctl: '১২ টুকরোর কয়টা নেবে', ends: ['০', '১২'], start: 2 / 12, steps: 13,
    say: (p) => {
      const n = Math.round(p * 12), g = gcd(n, 12);
      if (n === 6) return '৬/১২ = ১/২: হলুদ অংশ উপরের অর্ধেকের ঠিক সমান! লব আর হর দুটোকেই ৬ দিয়ে ভাগ করলে ১/২।';
      if (n === 8) return '৮/১২ = ২/৩: লব আর হর দুটোকেই ৪ দিয়ে ভাগ করলে ২/৩। মান একই।';
      if (n === 0 || n === 12) return n ? '১২/১২ = ১: পুরো চকলেট!' : '০/১২: কিছুই নাওনি।';
      return g > 1 ? `${frac(n, 12)} = ${frac(n / g, 12 / g)}। দেখতে আলাদা, কিন্তু একই পরিমাণ।` : `${frac(n, 12)}: একে আর ছোট করে লেখা যায় না।`;
    },
    goals: [
      { ask: '১২ টুকরোর কয়টা নিলে উপরের ১/২-এর ঠিক সমান হয়?', at: [0.49, 0.51], yes: '৬/১২ = ১/২, কারণ ১ × ৬ = ৬ আর ২ × ৬ = ১২।' },
      { ask: 'এবার মাঝের ২/৩-এর সমান করো।', at: [0.66, 0.67], yes: '৮/১২ = ২/৩, কারণ ২ × ৪ = ৮ আর ৩ × ৪ = ১২।' },
    ],
    build(k) {
      const L = 3.0, X0 = -1.1, rows = [{ n: 2, on: 1, y: 2.0 }, { n: 3, on: 2, y: 1.3 }, { n: 12, on: 0, y: 0.6 }];
      const bars = many(k, new BoxGeometry(1, 0.42, 0.18), '#ffffff', 17);
      const labels = rows.map((r, i) => k.tile(i === 0 ? '১/২' : i === 1 ? '২/৩' : '২/১২', 0.62, 0.42, [-1.95, r.y, 0], '#fdf6e3', '#1d2433'));
      const half = k.box(glow('#57e4a0', 0.8), 0.025, 2.0, 0.22, [X0 + L / 2, 1.3, 0]), two = k.box(glow('#ffd24a', 0.8), 0.025, 1.3, 0.22, [X0 + L * 2 / 3, 0.95, 0]);
      return (p) => {
        const n = Math.round(p * 12); labels[2]!.set(frac(n, 12));
        let i = 0;
        rows.forEach((r, ri) => {
          const w = L / r.n, on = ri === 2 ? n : r.on;
          for (let j = 0; j < r.n; j++) { bars.putS(i, X0 + (j + 0.5) * w, r.y, 0, w - 0.035, 1, 1); bars.tint(i, j < on ? (ri === 2 ? '#f0b429' : '#6b3a22') : '#e9dcc4'); i++; }
        });
        bars.done();
        half.scale.x = n === 6 ? 3 : 1; two.scale.x = n === 8 ? 3 : 1;
      };
    },
  },

  'তুলনা': {
    ctl: 'ডান গ্লাসে কত শরবত', ends: ['০/৫', '৫/৫'], start: 0.8, steps: 6,
    say: (p) => {
      const n = Math.round(p * 5);
      if (n === 0) return 'ডান গ্লাস খালি: ০/৫। তাই ১/৩ বড়।';
      const big = 3 * n > 5;
      return `১/৩ = ৫/১৫ আর ${frac(n, 5)} = ${frac(3 * n, 15)}। হর সমান করলে সহজ: ${big ? 'ডানেরটা বড়।' : 'বাঁয়েরটা বড়।'}`;
    },
    goals: [
      { ask: '১/৩-এর চেয়ে বেশি, কিন্তু যত কম সম্ভব শরবত দাও ডান গ্লাসে।', at: [0.39, 0.41], yes: '২/৫ = ৬/১৫, আর ১/৩ = ৫/১৫। তাই ২/৫ একটু বড়।' },
      { ask: 'এবার ডানে ১/৩-এর চেয়ে কম দাও, কিন্তু খালি রেখো না।', at: [0.19, 0.21], yes: '১/৫ = ৩/১৫, যা ৫/১৫-এর চেয়ে ছোট।' },
    ],
    build(k) {
      const H = 1.5, gl = (x: number, marks: number) => {
        k.lathe(glass('#d8ecf6', 0.25), [[0, 0], [0.42, 0], [0.46, H + 0.05], [0.44, H + 0.05], [0.4, 0.03], [0, 0.03]], [x, 0, 0]);
        for (let i = 1; i < marks; i++) k.ring(glow('#ffffff', 0.6), 0.445, 0.006, [x, 0.03 + i * H / marks, 0]);
        return k.rod(mat('#f39a4a', { transparent: true, opacity: 0.85 }), 0.4, 1, [x, 0, 0]);
      };
      const left = gl(-1.15, 3), right = gl(1.15, 5);
      left.scale.y = H / 3; left.position.y = 0.03 + H / 6;
      paint(k, 0.5, H, (g, W, Hh) => { g.fillStyle = '#22304a'; g.fillRect(W * 0.35, 0, W * 0.3, Hh); g.fillStyle = '#ffffff'; for (let i = 0; i <= 15; i++) g.fillRect(W * (i % 5 ? 0.38 : 0.3), Hh - i * Hh / 15 - 2, W * (i % 5 ? 0.24 : 0.4), 4); }, [0, 0.03 + H / 2, 0]);
      k.tile('১/৩', 0.6, 0.36, [-1.15, 1.95, 0], '#fdf6e3', '#1d2433'); const rt = k.tile('২/৫', 0.6, 0.36, [1.15, 1.95, 0], '#fdf6e3', '#1d2433');
      const sm = mat('#57e4a0', { emissive: '#1f9a5c', emissiveIntensity: 0.4 });
      const sign = k.group(() => { k.box(sm, 0.34, 0.07, 0.08, [0.12, 0.08, 0], [0, 0, -0.45]); k.box(sm, 0.34, 0.07, 0.08, [0.12, -0.08, 0], [0, 0, 0.45]); }, [0, 1.95, 0.1]);
      let lv = 0.8;
      return (p, _t, dt) => {
        const n = Math.round(p * 5); rt.set(frac(n, 5));
        lv += (n / 5 - lv) * Math.min(1, dt * 6 || 1);
        right.scale.y = Math.max(0.001, lv * H); right.position.y = 0.03 + lv * H / 2; right.visible = lv > 0.005;
        sign.rotation.y = 3 * n > 5 ? Math.PI : 0;
      };
    },
  },

  'যোগ-বিয়োগ': {
    ctl: 'কয়টা চার ভাগের এক ভাগ', ends: ['২টা সরাও', '২টা যোগ'], start: 0.5, steps: 5, eye: 36,
    say: (p) => {
      const d = Math.round(p * 4) - 2, r = 2 + d;
      if (d === 0) return '২/৪ পিৎজা প্লেটে। ডানে টানলে যোগ, বাঁয়ে টানলে বিয়োগ।';
      const s = `২/৪ ${d > 0 ? '+' : '−'} ${frac(Math.abs(d), 4)} = ${frac(r, 4)}`;
      return r === 4 ? `${s} = ১। পুরো পিৎজা! হর একই থাকে, শুধু লব যোগ হয়।` : r === 0 ? `${s} = ০। প্লেট খালি।` : `${s}। হর ৪ একই থাকে, শুধু লব ${d > 0 ? 'যোগ' : 'বিয়োগ'} হয়।`;
    },
    goals: [
      { ask: 'প্লেটটা পুরো ভরাও। কত যোগ করতে হলো?', at: [0.99, 1], yes: '২/৪ + ২/৪ = ৪/৪ = ১।' },
      { ask: 'এবার প্লেট একদম খালি করো।', at: [0, 0.01], yes: '২/৪ − ২/৪ = ০/৪ = ০।' },
    ],
    build(k) {
      k.rod('#e9eef6', 1.15, 0.05, [0, 0.025, 0]);
      const R = 0.95, pieces = [0, 1, 2, 3].map((i) => k.group(() => {
        const a0 = Math.PI / 2 + i * Math.PI / 2 + 0.02, a1 = a0 + Math.PI / 2 - 0.04;
        k.shape('#e8b04a', wedge(R, a0, a1), 0.08, [0, 0.09, 0], FLAT);
        k.shape('#d8432f', wedge(R * 0.88, a0 + 0.03, a1 - 0.03), 0.04, [0, 0.13, 0], FLAT);
        for (let j = 0; j < 3; j++) { const a = lerp(a0, a1, (j + 0.7) / 3.4), r = 0.35 + j * 0.17; k.ball('#7a2e1d', 0.06, [Math.cos(a) * r, 0.16, -Math.sin(a) * r]).scale.y = 0.4; }
      }));
      const sum = slate(k, '২/৪ + ০ = ২/৪', 3.0, 0.62, [0, 0.45, -1.35], '#ffd24a');
      let s = 9, prev = -9;
      return (p, _t, dt) => {
        const d = Math.round(p * 4) - 2; if (d !== prev) { prev = d; s = 0; const r = 2 + d; sum.set(d === 0 ? '২/৪' : `২/৪ ${d > 0 ? '+' : '−'} ${frac(Math.abs(d), 4)} = ${frac(r, 4)}${r === 4 ? ' = ১' : ''}`); }
        s += dt; const a = ramp(s, 0.1, 0.6);
        pieces.forEach((g, i) => {
          const m = Math.PI * 0.75 + i * Math.PI / 2, base = i < 2;
          let out = 0, side = 0;
          if (base && d < 0 && i >= 2 + d) { out = a; side = -1; }
          if (!base && d > 0 && i < 2 + d) { out = 1 - a; side = 1; }
          if (!base && !(d > 0 && i < 2 + d)) { out = 1; side = 1; }
          g.visible = out < 0.99;
          g.position.set(Math.cos(m) * 0.05 + side * out * 2.0, out * 0.4, -Math.sin(m) * 0.05 + out * 0.3);
        });
      };
    },
  },

  'দশমিক': {
    ctl: 'কত ঘর রং করবে', ends: ['০.০০', '১.০০'], start: 0.1, steps: 21,
    say: (p) => {
      const n = Math.round(p * 20) * 5, d = bn((n / 100).toFixed(2));
      if (n === 50) return '০.৫০ = ৫০/১০০ = ১/২। ঠিক অর্ধেক!';
      if (n === 25) return '০.২৫ = ২৫/১০০ = ১/৪। চার ভাগের এক ভাগ।';
      if (n === 100) return '১.০০: একশো ঘরই ভরা, মানে পুরো ১।';
      if (n === 0) return '০.০০: একটা ঘরও রং হয়নি।';
      return `${d} মানে ${bn(Math.floor(n / 10))}টা পুরো কলাম (দশমাংশ) আর ${bn(n % 10)}টা ঘর (শতাংশ): ${bn(n)}/১০০।`;
    },
    goals: [
      { ask: 'ঠিক অর্ধেক ঘর রং করো। দশমিকে কী লেখা হয়?', at: [0.49, 0.51], yes: '০.৫ = ৫/১০ = ১/২।' },
      { ask: 'এবার চার ভাগের এক ভাগ রং করো।', at: [0.24, 0.26], yes: '১/৪ = ২৫/১০০ = ০.২৫।' },
    ],
    build(k) {
      const S = 0.19, X0 = -1.65, Y0 = 0.15;
      k.box('#22304a', 10 * S + 0.1, 10 * S + 0.1, 0.06, [X0 + 5 * S - S / 2, Y0 + 5 * S - S / 2, -0.06]);
      const cells = many(k, new BoxGeometry(S * 0.9, S * 0.9, 0.06), '#ffffff', 100);
      const big = slate(k, '০.১০', 1.4, 0.6, [1.35, 1.45, 0], '#ffd24a'), small = k.tile('১০/১০০', 1.2, 0.45, [1.35, 0.75, 0], '#fdf6e3', '#1d2433');
      return (p) => {
        const n = Math.round(p * 20) * 5;
        for (let i = 0; i < 100; i++) { const col = Math.floor(i / 10), row = i % 10, on = i < n; cells.put(i, X0 + col * S, Y0 + (9 - row) * S, 0, 1); cells.tint(i, on ? (col % 2 ? '#e9873a' : '#f0a24a') : '#e9dcc4'); }
        cells.done(); big.set(bn((n / 100).toFixed(2))); small.set(`${bn(n)}/১০০`);
      };
    },
  },

  'শতকরা': {
    ctl: 'কয়টা আম পাকা', ends: ['০', '২০'], start: 0.1, steps: 21, eye: 22,
    say: (p) => {
      const n = Math.round(p * 20), pc = n * 5;
      return pc === 50 ? '২০টার ১০টা পাকা: ১০/২০ = ৫০/১০০ = ৫০%। মানে অর্ধেক।'
        : `২০টার ${bn(n)}টা পাকা: ${frac(n, 20)} = ${bn(pc)}/১০০ = ${bn(pc)}%। প্রতিটা আম ১০০ ঘরের ৫টা ঘর।`;
    },
    goals: [
      { ask: '২০টা আমের ২৫% পাকাও।', at: [0.24, 0.26], yes: '২৫% = ২৫/১০০ = ১/৪, আর ২০-এর ১/৪ হলো ৫।' },
      { ask: 'এবার ৭৫% পাকাও।', at: [0.74, 0.76], yes: '৭৫% = ৩/৪, ২০-এর ৩/৪ = ১৫।' },
    ],
    build(k) {
      k.box('#8a5a34', 1.95, 0.12, 1.55, [-1.05, 0.06, 0]);
      const ms = mangoes(k, 20);
      const S = 0.15, X0 = 0.45, Y0 = 0.2;
      k.box('#22304a', 10 * S + 0.08, 10 * S + 0.08, 0.05, [X0 + 4.5 * S, Y0 + 4.5 * S, -0.05]);
      const cells = many(k, new BoxGeometry(S * 0.88, S * 0.88, 0.05), '#ffffff', 100);
      const big = slate(k, '১০%', 1.1, 0.48, [X0 + 4.5 * S, 2.0, 0], '#ffd24a');
      return (p, t) => {
        const n = Math.round(p * 20);
        for (let i = 0; i < 20; i++) { ms.put(i, -1.75 + (i % 5) * 0.35, 0.3, -0.55 + Math.floor(i / 5) * 0.37, 0.36, i); ms.tint(i, i < n ? (i % 2 ? MANGO : '#e9a22c') : '#7cb342'); }
        ms.done();
        for (let i = 0; i < 100; i++) { const col = i % 10, row = Math.floor(i / 10), on = i < n * 5; cells.put(i, X0 + col * S, Y0 + (9 - row) * S, 0, on && Math.floor(i / 5) === n - 1 ? 1 + Math.sin(t * 6) * 0.06 : 1); cells.tint(i, on ? (Math.floor(i / 5) % 2 ? '#f0b429' : '#e9a22c') : '#e9dcc4'); }
        cells.done(); big.set(`${bn(n * 5)}%`);
      };
    },
  },

  'অনুপাত': {
    ctl: 'কয় কাপ পানি দেবে', ends: ['০', '১০'], start: 0.2, steps: 11, eye: 32,
    say: (p) => {
      const w = Math.round(p * 10), g = gcd(4, w) || 4;
      if (w === 0) return 'পানি ছাড়া চাল সেদ্ধ হয় না!';
      const r = `চাল : পানি = ৪ : ${bn(w)}${g > 1 ? ` = ${bn(4 / g)} : ${bn(w / g)}` : ''}`;
      return w === 6 ? `${r}। ঠিক ২ : ৩, ভাত ঝরঝরে হলো!` : w < 6 ? `${r}। পানি কম, চাল শক্ত থেকে যাবে।` : `${r}। পানি বেশি, ভাত গলে যাবে।`;
    },
    goals: [
      { ask: '৪ কাপ চাল। চাল : পানি = ২ : ৩ মেনে ভাত রাঁধো।', at: [0.59, 0.61], yes: '২ : ৩ = ৪ : ৬। চাল দ্বিগুণ, তাই পানিও দ্বিগুণ।' },
      { ask: 'এবার এমন পানি দাও যাতে অনুপাত ১ : ১ হয়।', at: [0.39, 0.41], yes: '৪ : ৪ = ১ : ১, দুটো সমান।' },
    ],
    build(k) {
      const cup = (x: number, z: number) => k.lathe(mat('#f3f6fb', { side: 2 }), [[0, 0], [0.13, 0], [0.16, 0.26], [0.145, 0.26], [0.12, 0.02], [0, 0.02]], [x, 0, z]);
      for (let i = 0; i < 4; i++) { cup(-1.6 + i * 0.36, -0.6); k.ball('#fffaf0', 0.14, [-1.6 + i * 0.36, 0.26, -0.6]).scale.y = 0.55; }
      k.text('চাল', 0.26, [-1.06, 0.62, -0.6], '#ffffff');
      for (let i = 0; i < 10; i++) cup(-1.85 + (i % 5) * 0.36, 0.1 + Math.floor(i / 5) * 0.4);
      const water = many(k, new CylinderGeometry(0.135, 0.12, 0.2, 18), mat('#4aa8e0', { transparent: true, opacity: 0.85 }), 10);
      k.lathe(metal('#8b95a8'), [[0, 0], [0.62, 0], [0.66, 0.7], [0.72, 0.74], [0.7, 0.76], [0.6, 0.05], [0, 0.05]], [0.95, 0, 0]);
      const rice = k.rod('#fffaf0', 0.6, 0.06, [0.95, 0.3, 0]), wet = k.rod(mat('#4aa8e0', { transparent: true, opacity: 0.7 }), 0.6, 0.04, [0.95, 0.3, 0]);
      const steam = k.swarm('#ffffff', 16, 0.07, 'ball', { transparent: true, opacity: 0.6 }), drip = k.swarm('#4aa8e0', 8, 0.05, 'drop');
      const tag = k.text('৪ : ২', 0.32, [0.95, 1.5, 0], '#ffd24a');
      return (p, t) => {
        const w = Math.round(p * 10);
        for (let i = 0; i < 10; i++) water.put(i, -1.85 + (i % 5) * 0.36, 0.13, 0.1 + Math.floor(i / 5) * 0.4, i < w ? 1 : 0);
        water.done();
        rice.position.y = lerp(0.25, 0.42, clamp(w / 6)); rice.material.color.set(w === 6 ? '#ffffff' : w < 6 ? '#e8dcbf' : '#dfe8ee');
        wet.visible = w > 6; wet.position.y = Math.min(0.78, 0.45 + (w - 6) * 0.09);
        for (let i = 0; i < 16; i++) { const u = (t * 0.5 + i / 16) % 1; steam.put(i, 0.95 + Math.sin(i * 3.1 + t) * 0.3 * u, 0.8 + u * 0.9, Math.cos(i * 2.3) * 0.25 * u, w === 6 ? (1 - u) * 1.4 : w > 0 && w < 6 ? 0 : (1 - u) * 0.5 * (w > 6 ? 1 : 0)); }
        steam.done();
        for (let i = 0; i < 8; i++) { const u = (t * 0.8 + i / 8) % 1; drip.put(i, 0.95 + (i % 2 ? 0.7 : -0.7), 0.75 - u * 0.7, (i % 4 - 1.5) * 0.15, w >= 9 ? 1 : 0); }
        drip.done();
        const g = gcd(4, w) || 4; tag.set(w ? `৪ : ${bn(w)}${g > 1 ? ` = ${bn(4 / g)} : ${bn(w / g)}` : ''}` : '৪ : ০');
      };
    },
  },
};
export default scenes;
