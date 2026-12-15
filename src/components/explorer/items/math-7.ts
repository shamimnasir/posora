/** তথ্য ও লেখচিত্র: picture graph, bar chart, pie chart, line graph, mean, median, chance and a class survey, all drawn from counted things. */
import { type CategoryScenes, clamp, lerp, ramp, bn, num, mat, glow, glass, TAU, type V3 } from './kit';
import { many, mangoGeo, MANGO, paint, write, slate, stick, poly } from './math-parts';
import { BoxGeometry, SphereGeometry, DoubleSide, type MeshStandardMaterial } from 'three';

const PDAYS: [string, number][] = [['রবি', 20], ['সোম', 12], ['মঙ্গল', 8], ['শুক্র', 0]];
const OVERS = [4, 8, 6, 12];
const PIE = [{ n: 'ঘুম', c: '#3f63c9' }, { n: 'স্কুল', c: '#e5484d' }, { n: 'খেলা', c: '#2fa08c' }, { n: 'পড়া', c: '#f0b429' }, { n: 'অন্য কাজ', c: '#9aa4b8' }];
const pieHours = (s: number) => [s, 6, 2, 2, 24 - s - 10];
const pct = (h: number) => { const v = h / 24 * 100; return Number.isInteger(v) ? `${bn(v)}%` : `প্রায় ${bn(Math.round(v))}%`; };
const BASK = [4, 7, 5, 8];
const MED = [3, 7, 9, 12];
const SURVEY = 'LLLAAJALAAJLAAJLALAJALAAJLAJAL';
const FRUIT: Record<string, { n: string; c: string }> = { A: { n: 'আম', c: '#f2b233' }, J: { n: 'কাঁঠাল', c: '#7cb342' }, L: { n: 'লিচু', c: '#e5484d' } };
const tally = (n: number) => { const t: Record<string, number> = { A: 0, J: 0, L: 0 }; for (const ch of SURVEY.slice(0, n)) t[ch]!++; return t; };

const scenes: CategoryScenes = {
  'ছবি-লেখচিত্র': {
    ctl: 'শুক্রবার কয়টা আম', ends: ['০', '৩২'], start: 2 / 16, steps: 17, eye: 10,
    say: (p) => {
      const f = Math.round(p * 16) * 2, icons = f / 4;
      return `শুক্রবার ${bn(f)}টা আম: ${f % 4 ? `${bn(Math.floor(icons))}টা পুরো ছবি আর একটা অর্ধেক` : `${bn(icons)}টা ছবি`}, কারণ ১টা ছবি = ৪টা আম। রবিবার ২০টা, তাই ৫টা ছবি।`;
    },
    goals: [
      { ask: 'শুক্রবারে সোমবারের সমান আম পাড়ো।', at: [0.37, 0.38], yes: 'দুই দিনেই ৩টা ছবি: ৩ × ৪ = ১২টা আম।' },
      { ask: 'শুক্রবারে রবিবারের চেয়ে ২টা বেশি আম।', at: [0.68, 0.69], yes: '২০ + ২ = ২২: সাড়ে পাঁচটা ছবি।' },
    ],
    build(k) {
      const DX = 0.4, X0 = -0.75, Y = (r: number) => 2.0 - r * 0.55;
      k.box('#fdf6e3', 4.3, 2.75, 0.05, [0.35, 1.3, -0.25]);
      paint(k, 1.0, 2.2, (g, W, H) => { PDAYS.forEach(([d], r) => write(g, `${d}বার`, W / 2, (r + 0.5) * H / 4, W * 0.2, '#1d2433')); }, [-1.35, 1.18, -0.21], [0, 0, 0], 256);
      for (let r = 1; r < 4; r++) k.box('#d5dbe5', 4.2, 0.012, 0.01, [0.35, Y(r) + 0.275, -0.21]);
      const icons = many(k, mangoGeo(), mat(MANGO), 40);
      k.tile('১টা ছবি = ৪টা আম', 1.9, 0.32, [0.6, 2.85, -0.2], '#22304a', '#ffd24a', 0.05);
      const tag = k.text('', 0.26, [2.25, Y(3), 0], '#ffd24a');
      let shown = 4;
      return (p, _t, dt) => {
        const f = Math.round(p * 16) * 2; shown += (f - shown) * Math.min(1, dt * 6 || 1);
        let n = 0;
        PDAYS.forEach(([, v], r) => {
          const val = r === 3 ? f : v, whole = Math.floor(val / 4), half = val % 4 >= 2;
          for (let i = 0; i < 9; i++, n++) {
            const on = i < whole || (i === whole && half), s = i === whole && half ? 0.5 : 1;
            icons.putS(n, X0 + i * DX - (s < 1 ? 0.06 : 0), Y(r), 0, (on ? 0.36 : 0) * s, on ? 0.36 : 0, on ? 0.36 : 0, 0, 0, 0);
          }
        });
        for (; n < 40; n++) icons.put(n, X0, Y(0), 0, 0);
        icons.done(); tag.set(`${bn(f)}টা`);
      };
    },
  },

  'দণ্ডচিত্র': {
    ctl: '৫ম ওভারে কত রান', ends: ['০', '২০'], start: 0.1, steps: 21, eye: 10,
    say: (p) => {
      const x = Math.round(p * 20), tot = 30 + x, top = Math.max(12, x);
      return `৪ + ৮ + ৬ + ১২ + ${bn(x)} = মোট ${bn(tot)} রান। ${x > 12 ? `${bn(x)} রানের দণ্ডটাই সবচেয়ে উঁচু!` : x === 12 ? '৪র্থ আর ৫ম ওভার সমান উঁচু।' : `সবচেয়ে উঁচু দণ্ড ৪র্থ ওভার, ${bn(top)} রান।`}`;
    },
    goals: [
      { ask: 'পুরো ইনিংসে মোট ৩৬ রান করো।', at: [0.29, 0.31], yes: '৩০ + ৬ = ৩৬ রান।' },
      { ask: '৫ম ওভারের দণ্ড সবচেয়ে উঁচু করো।', at: [0.65, 1], yes: '১২-এর চেয়ে বেশি হলেই ৫ম ওভার সবার ওপরে।' },
    ],
    build(k) {
      const U = 0.11, X0 = -1.3, DX = 0.62;
      paint(k, 3.8, 2.6, (g, W, H) => {
        const y = (v: number) => H - (0.25 + v * U) / 2.6 * H;
        g.strokeStyle = '#c9d1de'; g.lineWidth = 2;
        for (let v = 0; v <= 20; v += 2) { g.beginPath(); g.moveTo(W * 0.1, y(v)); g.lineTo(W, y(v)); g.stroke(); write(g, bn(v), W * 0.05, y(v), H * 0.065, '#1d2433'); }
        for (let i = 0; i < 5; i++) write(g, bn(i + 1), (X0 + i * DX + 1.9) / 3.8 * W, H * 0.955, H * 0.07, '#1d2433');
      }, [0, 1.3, -0.3], [0, 0, 0], 1024);
      k.box('#fdf6e3', 3.9, 2.7, 0.04, [0, 1.3, -0.33]);
      const bars = [0, 1, 2, 3, 4].map((i) => k.box(i === 4 ? '#e5484d' : '#3f8fd0', 0.4, 1, 0.3, [X0 + i * DX, 0, 0]));
      k.text('ওভার', 0.24, [1.6, -0.15, 0.2], '#ffffff');
      const tot = slate(k, '', 1.8, 0.38, [-0.7, 2.95, -0.2], '#ffd24a');
      let shown = 2;
      return (p, _t, dt) => {
        const x = Math.round(p * 20); shown += (x - shown) * Math.min(1, dt * 6 || 1); if (Math.abs(shown - x) < 0.01) shown = x;
        bars.forEach((b, i) => { const v = i < 4 ? OVERS[i]! : shown, h = Math.max(0.001, v * U); b.scale.y = h; b.position.y = 0.25 + h / 2; b.visible = v > 0.01; });
        tot.set(`মোট ${bn(30 + x)} রান`);
      };
    },
  },

  'পাইচার্ট': {
    ctl: 'ঘুম কত ঘণ্টা', ends: ['৬', '১২'], start: 0.5, steps: 7, eye: 12,
    say: (p) => {
      const s = 6 + Math.round(p * 6), h = pieHours(s);
      return `২৪ ঘণ্টার দিনে ঘুম ${bn(s)} ঘণ্টা = ${pct(s)}। স্কুল ৬ (২৫%), খেলা ২, পড়া ২, বাকি কাজ ${bn(h[4]!)} ঘণ্টা। সব মিলে ১০০%।`;
    },
    goals: [
      { ask: 'ঘুম যেন দিনের ঠিক তিন ভাগের এক ভাগ হয়।', at: [0.33, 0.34], yes: '২৪ ÷ ৩ = ৮ ঘণ্টা।' },
      { ask: 'এবার ঘুম পুরো দিনের অর্ধেক।', at: [0.99, 1], yes: '১২ ঘণ্টা = ২৪-এর অর্ধেক = ৫০%।' },
    ],
    build(k) {
      const R = 1.1, C: V3 = [-0.7, 1.35, 0];
      const wedges = Array.from({ length: 24 }, (_, i) => {
        const a0 = Math.PI / 2 - i * TAU / 24, a1 = Math.PI / 2 - (i + 1) * TAU / 24, pts: [number, number][] = [[0, 0]];
        for (let j = 0; j <= 6; j++) { const a = lerp(a0, a1, j / 6); pts.push([Math.cos(a) * R, Math.sin(a) * R]); }
        return k.shape('#ffffff', pts, 0.15, C);
      });
      const ticks = many(k, new BoxGeometry(0.01, R, 0.01), glow('#ffffff', 0.5), 24);
      for (let i = 0; i < 24; i++) { const a = Math.PI / 2 - i * TAU / 24; ticks.putS(i, C[0] + Math.cos(a) * R / 2, C[1] + Math.sin(a) * R / 2, 0.16, 1, 1, 1, 0, a - Math.PI / 2, 0); }
      ticks.done();
      const legend = PIE.map((q, i) => k.tile('', 1.6, 0.34, [1.25, 2.2 - i * 0.42, 0], q.c, '#ffffff', 0.05));
      return (p) => {
        const s = 6 + Math.round(p * 6), h = pieHours(s); let at = 0;
        h.forEach((n, j) => { for (let i = 0; i < n; i++) ((wedges[at + i]!.material) as MeshStandardMaterial).color.set(PIE[j]!.c); at += n; legend[j]!.set(`${PIE[j]!.n} ${bn(n)} ঘ, ${pct(n)}`); });
      };
    },
  },

  'রেখাচিত্র': {
    ctl: 'রোজ কত বাড়ে', ends: ['০ সেমি', '৩ সেমি'], start: 0.5, steps: 7, eye: 8,
    say: (p) => {
      const r = Math.round(p * 6) / 2, end = 2 + 6 * r;
      return r === 0 ? 'গাছটা একদম বাড়ছে না: রেখাটা শুয়ে থাকা সোজা দাগ।'
        : `রোজ ${num(r, r % 1 ? 1 : 0)} সেমি করে বাড়ে। ২ সেমি থেকে ৬ দিনে ${num(end, end % 1 ? 1 : 0)} সেমি। যত দ্রুত বাড়ে, রেখা তত খাড়া।`;
    },
    goals: [
      { ask: '৬ দিন পরে চারাটা যেন ১৪ সেমি উঁচু হয়।', at: [0.66, 0.67], yes: 'রোজ ২ সেমি: ২ + ৬ × ২ = ১৪।' },
      { ask: 'রেখাটা একদম সমান, শোয়ানো করো।', at: [0, 0.01], yes: 'বৃদ্ধি ০ হলে উচ্চতা বদলায় না: সমান রেখা।' },
    ],
    build(k) {
      const X0 = -1.7, DX = 0.42, U = 0.11, Y0 = 0.3, X = (d: number) => X0 + d * DX, Y = (h: number) => Y0 + h * U;
      paint(k, 3.0, 2.5, (g, W, H) => {
        const px = (d: number) => (X(d) - (X0 - 0.25)) / 3.0 * W, py = (h: number) => H - (Y(h) - 0.1) / 2.5 * H;
        g.strokeStyle = '#d5dbe5'; g.lineWidth = 2;
        for (let h = 0; h <= 20; h += 2) { g.beginPath(); g.moveTo(px(0), py(h)); g.lineTo(px(6), py(h)); g.stroke(); write(g, bn(h), px(0) - W * 0.045, py(h), H * 0.04, '#1d2433'); }
        for (let d = 0; d <= 6; d++) { g.beginPath(); g.moveTo(px(d), py(0)); g.lineTo(px(d), py(20)); g.stroke(); write(g, bn(d), px(d), py(0) + H * 0.045, H * 0.045, '#1d2433'); }
        write(g, 'দিন', px(6) + W * 0.02, py(0) + H * 0.045, H * 0.04, '#1d2433');
      }, [X0 - 0.25 + 1.5, 0.1 + 1.25, -0.2], [0, 0, 0], 1024);
      k.box('#fdf6e3', 3.1, 2.6, 0.04, [X0 + 1.25, 1.35, -0.23]);
      const dots = Array.from({ length: 7 }, () => k.ball('#e5484d', 0.06));
      const segs = Array.from({ length: 6 }, () => stick(k, '#e5484d', 0.025));
      const P: V3 = [1.6, 0, 0];
      k.taper('#c96f3b', 0.3, 0.22, 0.35, [P[0], 0.175, 0]);
      const stem = k.rod('#4f9a3a', 0.035, 1, [P[0], 0, 0]);
      const leaves = [k.ball('#6cc04a', 0.12), k.ball('#6cc04a', 0.12)];
      leaves.forEach((l) => l.scale.set(1.4, 0.4, 0.8));
      const tag = k.text('', 0.26, [P[0], 2.3, 0], '#ffd24a');
      let shown = 1.5, s = 0;
      return (p, _t, dt) => {
        const r = Math.round(p * 6) / 2; shown += (r - shown) * Math.min(1, dt * 5 || 1); s += dt;
        const d = Math.min(6, (s * 3) % 9);
        for (let i = 0; i < 7; i++) dots[i]!.position.set(X(i), Y(2 + shown * i), 0.02);
        for (let i = 0; i < 6; i++) segs[i]!.between([X(i), Y(2 + shown * i), 0.02], [X(i + 1), Y(2 + shown * (i + 1)), 0.02]);
        const h = (2 + shown * d) * U; stem.scale.y = h; stem.position.y = 0.35 + h / 2;
        leaves[0]!.position.set(P[0] + 0.12, 0.35 + h * 0.7, 0); leaves[1]!.position.set(P[0] - 0.12, 0.35 + h * 0.85, 0);
        tag.set(`দিন ${bn(Math.floor(d))}: ${num(2 + r * Math.floor(d), (r * Math.floor(d)) % 1 ? 1 : 0)} সেমি`); tag.position.y = 0.6 + h;
      };
    },
  },

  'গড়': {
    ctl: '৫ম ঝুড়িতে কয়টা আম', ends: ['০', '১৬'], start: 0.125, steps: 17, eye: 16,
    say: (p) => {
      const x = Math.round(p * 16), m = (24 + x) / 5;
      return `(৪ + ৭ + ৫ + ৮ + ${bn(x)}) ÷ ৫ = ${bn(24 + x)} ÷ ৫ = ${num(m, m % 1 ? 1 : 0)}। গড় মানে সবাইকে সমান করে ভাগ করে দিলে একেকজন যতটা পায়।`;
    },
    goals: [
      { ask: 'এমন করো যাতে গড় ঠিক ৬ হয়।', at: [0.37, 0.38], yes: '৪ + ৭ + ৫ + ৮ + ৬ = ৩০, ৩০ ÷ ৫ = ৬।' },
      { ask: 'এবার গড় ৮।', at: [0.99, 1], yes: '৪০ ÷ ৫ = ৮। একটা ঝুড়ি অনেক ভরলে গড় ওপরে ওঠে।' },
    ],
    build(k) {
      const S = 0.2, X0 = -1.4, DX = 0.7;
      const icons = many(k, mangoGeo(), mat(MANGO), 40);
      for (let i = 0; i < 5; i++) k.lathe('#c08a4a', [[0, 0], [0.26, 0], [0.32, 0.12], [0.33, 0.13]], [X0 + i * DX, 0, 0]);
      const level = k.box(glow('#57e4a0', 0.7), 3.6, 0.02, 0.6, [0, 0, 0]);
      const tag = k.text('', 0.28, [1.9, 0, 0], '#57e4a0');
      const sum = slate(k, '', 2.4, 0.4, [-0.3, 2.4, -0.4], '#ffd24a');
      let shown = 5;
      return (p, _t, dt) => {
        const x = Math.round(p * 16), m = (24 + x) / 5; shown += (m - shown) * Math.min(1, dt * 5 || 1);
        let n = 0;
        [...BASK, x].forEach((v, b) => { for (let i = 0; i < 16 && n < 40; i++) { if (b < 4 && i >= v) break; icons.put(n, X0 + b * DX + (i % 2 ? 0.08 : -0.08), 0.12 + S / 2 + i * S * 0.55, (i % 2 ? 0.04 : -0.04), i < v ? S * 1.4 : 0, i); n++; } });
        for (; n < 40; n++) icons.put(n, X0, 0.2, 0, 0);
        icons.done();
        const y = 0.12 + S / 2 + (shown - 0.5) * S * 0.55 + S * 0.35; level.position.y = y; tag.position.y = y; tag.set(`গড় ${num(m, m % 1 ? 1 : 0)}`);
        sum.set(`${bn(24 + x)} ÷ ৫ = ${num(m, m % 1 ? 1 : 0)}`);
      };
    },
  },

  'মধ্যক': {
    ctl: 'শেষ জনের বয়স', ends: ['০', '৬০'], start: 20 / 60, steps: 61, eye: 8,
    say: (p) => {
      const x = Math.round(p * 60), v = [...MED, x].sort((a, b) => a - b), med = v[2]!, mean = (31 + x) / 5;
      return `সাজালে ${v.map(bn).join(', ')}। মাঝেরটা, মধ্যক ${bn(med)}। গড় ${num(mean, mean % 1 ? 1 : 0)}। ${x > 40 ? 'একজন খুব বড় হলে গড় অনেক বাড়ে, মধ্যক প্রায় নড়ে না।' : 'মধ্যক হলো ঠিক মাঝখানের মান।'}`;
    },
    goals: [
      { ask: 'শেষ জনকে দাদু বানাও: গড় যেন ১৫ ছাড়ায়। মধ্যক কত থাকল?', at: [0.75, 1], yes: 'গড় লাফিয়ে বাড়ল, কিন্তু মধ্যক ৯-ই রইল।' },
      { ask: 'এবার মধ্যক ৯-এর কম করো।', at: [0, 0.133], yes: 'শেষ জন ৯-এর ছোট হলে মাঝের মান ৯-এর কম হয়।' },
    ],
    build(k) {
      const U = 0.045, DX = 0.6, X0 = -1.5;
      const bars = [0, 1, 2, 3, 4].map((i) => k.box(i === 4 ? '#e5484d' : '#3f8fd0', 0.42, 1, 0.3));
      const tags = [0, 1, 2, 3, 4].map(() => k.tile('', 0.42, 0.3, [0, 0, 0.2], '#fdf6e3', '#1d2433', 0.04));
      const mid = k.ring(glow('#ffd24a'), 0.32, 0.025, [0, 0.02, 0]);
      const meanL = k.box(glow('#57e4a0', 0.8), 3.2, 0.02, 0.4, [0, 0, 0]);
      const meanT = k.text('', 0.26, [1.8, 0, 0], '#57e4a0');
      const medT = k.text('মধ্যক', 0.26, [X0 + 2 * DX, -0.15, 0.4], '#ffd24a');
      void medT;
      const xs = [0, 1, 2, 3, 4].map((i) => X0 + i * DX), cur = [...xs];
      return (p, _t, dt) => {
        const x = Math.round(p * 60), vals = [...MED, x], order = vals.map((v, i) => [v, i] as [number, number]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        order.forEach(([v, i], rank) => {
          cur[i] = lerp(cur[i]!, xs[rank]!, Math.min(1, dt * 6 || 1));
          const h = Math.max(0.02, v * U); bars[i]!.scale.y = h; bars[i]!.position.set(cur[i]!, 0.25 + h / 2, 0);
          tags[i]!.set(bn(v)); tags[i]!.position.set(cur[i]!, 0.1, 0.2);
        });
        mid.position.set(xs[2]!, 0.02, 0);
        const m = (31 + x) / 5; meanL.position.y = 0.25 + m * U; meanT.position.y = 0.25 + m * U; meanT.set(`গড় ${num(m, m % 1 ? 1 : 0)}`);
      };
    },
  },

  'সম্ভাবনা': {
    ctl: 'কয়টা লাল মার্বেল', ends: ['০', '১০'], start: 0.3, steps: 11, eye: 14,
    say: (p) => {
      const r = Math.round(p * 10);
      return r === 0 ? 'লাল নেই: লাল তোলা অসম্ভব, সম্ভাবনা ০।' : r === 10 ? 'সবগুলোই লাল: লাল তোলা নিশ্চিত, সম্ভাবনা ১।'
        : `১০টার ${bn(r)}টা লাল: চোখ বুজে তুললে লাল আসার সম্ভাবনা ${bn(r)}/১০। ${r === 5 ? 'লাল আর নীল সমান সমান!' : r > 5 ? 'নীলের চেয়ে লাল বেশি সম্ভব।' : 'লালের চেয়ে নীল বেশি সম্ভব।'}`;
    },
    goals: [
      { ask: 'লাল আর নীল তোলার সম্ভাবনা সমান করো।', at: [0.49, 0.51], yes: '৫টা লাল, ৫টা নীল: সম্ভাবনা ৫/১০ = অর্ধেক।' },
      { ask: 'লাল তোলা যেন নিশ্চিত হয়।', at: [0.99, 1], yes: 'সব লাল হলে লাল আসবেই: সম্ভাবনা ১।' },
    ],
    build(k) {
      const J: V3 = [-1.0, 0, 0];
      k.lathe(glass('#d8ecf6', 0.25), [[0, 0], [0.55, 0], [0.62, 0.3], [0.62, 0.9], [0.4, 1.1], [0.4, 1.25]], J);
      const marbles = many(k, new SphereGeometry(0.13, 18, 14), mat('#ffffff', { roughness: 0.2 }), 10);
      const POS: V3[] = Array.from({ length: 10 }, (_, i) => [J[0] + ((i % 4) - 1.5) * 0.27, 0.14 + Math.floor(i / 4) * 0.25, ((i * 7) % 3 - 1) * 0.15]);
      const ORDER = [3, 8, 0, 5, 9, 1, 6, 2, 7, 4];
      paint(k, 2.0, 0.6, (g, W, H) => {
        const grd = g.createLinearGradient(0, 0, W, 0); grd.addColorStop(0, '#3f8fd0'); grd.addColorStop(1, '#e5484d');
        g.fillStyle = grd; g.fillRect(W * 0.05, H * 0.1, W * 0.9, H * 0.3);
        write(g, 'অসম্ভব', W * 0.1, H * 0.7, H * 0.2, '#ffffff'); write(g, 'সমান সমান', W * 0.5, H * 0.7, H * 0.2, '#ffffff'); write(g, 'নিশ্চিত', W * 0.9, H * 0.7, H * 0.2, '#ffffff');
      }, [0.9, 1.9, 0], [0, 0, 0], 512);
      const pointer = k.cone('#ffd24a', 0.07, 0.16, [0, 2.17, 0.02], [Math.PI, 0, 0]);
      const drawn = k.ball(mat('#ffffff', { roughness: 0.2 }), 0.16);
      const frac = k.tile('', 1.0, 0.5, [0.9, 1.0, 0], '#fdf6e3', '#1d2433', 0.08);
      let s = 0, prev = -1;
      return (p, _t, dt) => {
        const r = Math.round(p * 10); if (r !== prev) { prev = r; frac.set(`${bn(r)}/১০`); } s += dt;
        for (let i = 0; i < 10; i++) { const [x, y, z] = POS[i]!; marbles.put(i, x, y, z, 1); marbles.tint(i, i < r ? '#e5484d' : '#3f8fd0'); }
        marbles.done();
        pointer.position.x = lerp(0.0, 1.8, r / 10);
        const u = (s % 1.6) / 1.6, pick = ORDER[Math.floor(s / 1.6) % 10]!, [x, y, z] = POS[pick]!;
        drawn.position.set(lerp(x, 0.0, ramp(u, 0.2, 0.7)), y + Math.sin(ramp(u, 0, 0.7) * Math.PI) * 1.2 + ramp(u, 0.2, 0.7) * 0.5, z);
        ((drawn.material) as MeshStandardMaterial).color.set(pick < r ? '#e5484d' : '#3f8fd0');
      };
    },
  },

  'জরিপ করা': {
    ctl: 'কতজনকে জিজ্ঞেস করলে', ends: ['১', '৩০'], start: 0, steps: 30, eye: 30,
    say: (p) => {
      const n = Math.round(p * 29) + 1, t = tally(n), best = (['A', 'J', 'L'] as const).reduce((a, b) => t[b]! > t[a]! ? b : a);
      return `${bn(n)} জনের উত্তর: আম ${bn(t.A!)}, কাঁঠাল ${bn(t.J!)}, লিচু ${bn(t.L!)}। ${n < 10 ? 'অল্প কয়েকজনকে জিজ্ঞেস করলে ফল ভুল দিকে যেতে পারে!' : `এখন এগিয়ে ${FRUIT[best]!.n}।`}`;
    },
    goals: [
      { ask: 'মাত্র ৩ জনকে জিজ্ঞেস করলে কোন ফল জেতে?', at: [0.068, 0.07], yes: 'প্রথম ৩ জনই লিচু বলেছে, কিন্তু পুরো ক্লাসের পছন্দ তা নয়।' },
      { ask: 'পুরো ক্লাসের ৩০ জনকে জিজ্ঞেস করো। আসলে কোনটা প্রিয়?', at: [0.99, 1], yes: 'আম ১৪, লিচু ১০, কাঁঠাল ৬। বেশি মানুষকে জিজ্ঞেস করলে উত্তর ঠিক হয়।' },
    ],
    build(k) {
      const heads = many(k, new SphereGeometry(0.12, 16, 12), mat('#ffffff'), 30);
      const bodies = many(k, new BoxGeometry(0.2, 0.22, 0.14), mat('#ffffff'), 30);
      const bars = (['A', 'J', 'L'] as const).map((f, i) => ({ f, b: k.box(FRUIT[f]!.c, 0.45, 1, 0.35, [0.9 + i * 0.6, 0, 0.2]), t: k.tile('', 0.55, 0.3, [0.9 + i * 0.6, 0.15, 0.6], '#fdf6e3', '#1d2433', 0.04) }));
      k.tile('আম', 0.5, 0.25, [0.9, 0.15, 1.0], FRUIT.A!.c, '#1d2433', 0.03); k.tile('কাঁঠাল', 0.55, 0.25, [1.5, 0.15, 1.0], FRUIT.J!.c, '#1d2433', 0.03); k.tile('লিচু', 0.5, 0.25, [2.1, 0.15, 1.0], FRUIT.L!.c, '#ffffff', 0.03);
      const U = 0.13;
      return (p) => {
        const n = Math.round(p * 29) + 1, t = tally(n);
        for (let i = 0; i < 30; i++) {
          const c = i % 6, r = Math.floor(i / 6), x = -2.2 + c * 0.42, z = -0.9 + r * 0.45, asked = i < n, col = asked ? FRUIT[SURVEY[i]!]!.c : '#9aa4b8';
          heads.put(i, x, 0.42, z, 1); heads.tint(i, asked ? '#d9a77a' : '#b9a38c');
          bodies.put(i, x, 0.18, z, 1); bodies.tint(i, col);
        }
        heads.done(); bodies.done();
        bars.forEach(({ f, b, t: tg }) => { const h = Math.max(0.001, t[f]! * U); b.scale.y = h; b.position.y = 0.3 + h / 2; b.visible = t[f]! > 0; tg.set(bn(t[f]!)); });
      };
    },
  },
};
void clamp; void poly; void DoubleSide;
export default scenes;
