/** বীজগণিতের হাতেখড়ি: an unknown in a bag, balancing an equation, a matchstick formula, two number machines, a fare line and squares with roots. */
import { type CategoryScenes, clamp, lerp, ramp, bn, mat, glow, metal, type V3, type Group } from './kit';
import { many, mangoGeo, MANGO, paint, write, slate, stick } from './math-parts';
import { BoxGeometry, SphereGeometry } from 'three';
import type { Kit } from './kit';

/** A pan balance: returns the beam group and the two pan groups (things go inside the pans). */
function balance(k: Kit, W = 1.5) {
  k.box('#5b6a86', 0.8, 0.08, 0.5, [0, 0.04, 0]);
  k.rod(metal('#8c96aa'), 0.05, 1.5, [0, 0.8, 0]);
  const beam = k.group(() => { k.box(metal('#c6cede'), 2 * W + 0.1, 0.06, 0.08, [0, 0, 0]); k.cone(metal('#8c96aa'), 0.08, 0.16, [0, -0.08, 0]); }, [0, 1.55, 0]);
  const pan = () => k.group(() => {
    for (const a of [0, 2.1, 4.2]) k.rod('#8c96aa', 0.006, 0.55, [Math.cos(a) * 0.25, 0.28, Math.sin(a) * 0.25], [Math.sin(a) * 0.43, 0, -Math.cos(a) * 0.43]);
    k.lathe(metal('#d5dbe5'), [[0, 0], [0.55, 0], [0.6, 0.08]], [0, -0.04, 0]);
  });
  const L = pan(), R = pan();
  const set = (tilt: number) => {
    beam.rotation.z = tilt;
    L.position.set(-W * Math.cos(tilt), 1.55 - W * Math.sin(tilt) - 0.55, 0);
    R.position.set(W * Math.cos(tilt), 1.55 + W * Math.sin(tilt) - 0.55, 0);
  };
  set(0);
  return { beam, L, R, set };
}
/** A cloth bag standing on y = 0 with a label on it. */
function bag(k: Kit, pos: V3): Group & { set(t: string): void } {
  let tag!: Group & { set(t: string): void };
  const g = k.group(() => {
    k.lathe('#b5835a', [[0, 0], [0.2, 0], [0.24, 0.15], [0.2, 0.32], [0.08, 0.38], [0.1, 0.44], [0, 0.44]], [0, 0, 0]);
    k.ring('#6b4426', 0.08, 0.015, [0, 0.38, 0]);
    tag = k.tile('?', 0.24, 0.2, [0, 0.17, 0.23], '#fdf6e3', '#1d2433', 0.02);
  }, pos) as Group & { set(t: string): void };
  g.set = (t) => tag.set(t);
  return g;
}
/** A small pile layout: index i of n on a pan of radius ~0.45. */
const pile = (i: number): [number, number, number] => {
  const ring = i < 6 ? 0 : 1, j = ring ? i - 6 : i, n = ring ? 6 : 6;
  const a = j / n * Math.PI * 2 + ring * 0.5, r = ring ? 0.12 : 0.32;
  return [Math.cos(a) * r, 0.1 + ring * 0.16, Math.sin(a) * r];
};

const scenes: CategoryScenes = {
  'অজানা রাশি': {
    ctl: 'থলেতে কয়টা আম ধরবে', ends: ['০', '১০'], start: 0.1, steps: 11, eye: 14,
    say: (p) => {
      const g = Math.round(p * 10), l = g + 3;
      return l === 8 ? 'থলেতে ৫টা! ৫ + ৩ = ৮, পাল্লা সমান। থলের অজানা সংখ্যাটাকে বলি x, তাই x = ৫।'
        : `থলেতে ${bn(g)} ধরলে বাঁ দিকে ${bn(g)} + ৩ = ${bn(l)}, ডানে ৮। ${l < 8 ? 'বাঁ দিক হালকা, আরও বেশি ধরো।' : 'বাঁ দিক ভারী, কম ধরো।'}`;
    },
    goals: [
      { ask: 'থলেতে কয়টা আম থাকলে পাল্লা সমান হয়?', at: [0.49, 0.51], yes: 'x + ৩ = ৮, তাই x = ৫।' },
      { ask: 'বাঁ দিক ঠিক ২টা আমে ভারী করো।', at: [0.69, 0.71], yes: '৭ + ৩ = ১০, ডানের ৮-এর চেয়ে ২ বেশি।' },
    ],
    build(k) {
      const b = balance(k);
      const left = many(k, mangoGeo(), mat(MANGO), 3), right = many(k, mangoGeo(), mat(MANGO), 8);
      for (let i = 0; i < 3; i++) { const [x, y, z] = pile(i + 1); left.put(i, x + 0.15, y, z + 0.05, 0.24); }
      left.done(); b.L.add(left.mesh);
      for (let i = 0; i < 8; i++) { const [x, y, z] = pile(i); right.put(i, x, y, z, 0.24); }
      right.done(); b.R.add(right.mesh);
      const sack = bag(k, [0, 0, 0]); b.L.add(sack); sack.position.set(-0.2, 0.02, -0.05);
      const eq = slate(k, '', 2.0, 0.42, [0, 2.4, 0], '#ffd24a');
      let tilt = 0, prev = -1;
      return (p, _t, dt) => {
        const g = Math.round(p * 10); if (g !== prev) { prev = g; sack.set(bn(g)); eq.set(`${bn(g)} + ৩ ${g + 3 === 8 ? '=' : g + 3 < 8 ? '<' : '>'} ৮`); }
        const want = clamp((8 - (g + 3)) * 0.04, -0.28, 0.28); tilt += (want - tilt) * Math.min(1, dt * 4 || 1); b.set(-tilt);
      };
    },
  },

  'সরল সমীকরণ': {
    ctl: 'কোন ধাপ', ends: ['শুরু', 'উত্তর'], start: 0, steps: 3, eye: 14,
    say: (p) => [
      'দুটো একই থলে আর ১টা আম = ৭টা আম। পাল্লা সমান: ২x + ১ = ৭।',
      'দুই পাশ থেকেই ১টা করে আম সরালাম। পাল্লা এখনও সমান: ২x = ৬।',
      'দুই পাশকে ২ ভাগ করলাম: একটা থলে = ৩টা আম। x = ৩। মিলিয়ে দেখো: ২ × ৩ + ১ = ৭।',
    ][Math.round(p * 2)]!,
    goals: [
      { ask: 'দুই পাশ থেকে সমান জিনিস সরাও, পাল্লা যেন না হেলে।', at: [0.49, 0.51], yes: 'দুই পাশে একই কাজ করলে সমীকরণ সমানই থাকে।' },
      { ask: 'এবার একটা থলেতে কয়টা আম আছে বের করো।', at: [0.99, 1], yes: '২x = ৬, তাই x = ৬ ÷ ২ = ৩।' },
    ],
    build(k) {
      const b = balance(k);
      const left = many(k, mangoGeo(), mat(MANGO), 1), right = many(k, mangoGeo(), mat(MANGO), 7);
      b.L.add(left.mesh); b.R.add(right.mesh);
      const bags = [bag(k, [0, 0, 0]), bag(k, [0, 0, 0])]; bags.forEach((s, i) => { b.L.add(s); s.position.set(-0.22 + i * 0.36, 0.02, -0.05); s.set('x'); });
      const eq = slate(k, '', 2.0, 0.42, [0, 2.4, 0], '#ffd24a');
      let shown = 0, prev = -1;
      return (p, _t, dt) => {
        const st = Math.round(p * 2); if (st !== prev) { prev = st; eq.set(['২x + ১ = ৭', '২x = ৬', 'x = ৩'][st]!); }
        shown += (st - shown) * Math.min(1, dt * 4 || 1); if (Math.abs(shown - st) < 0.01) shown = st;
        const gone1 = clamp(shown), gone2 = clamp(shown - 1);
        { const [x, y, z] = pile(5); left.put(0, x + 0.15, y + gone1 * 1.2, z + 0.1, 0.24 * (1 - gone1)); left.done(); }
        for (let i = 0; i < 7; i++) {
          const [x, y, z] = pile(i), out = i === 6 ? gone1 : i >= 3 ? gone2 : 0;
          right.put(i, x, y + out * 1.2, z, 0.24 * (1 - out));
        }
        right.done();
        bags[1]!.scale.setScalar(Math.max(0.001, 1 - gone2)); bags[1]!.position.y = 0.02 + gone2 * 1.2;
        b.set(0);
      };
    },
  },

  'সূত্র': {
    ctl: 'কয়টা ঘর', ends: ['১', '৮'], start: 0, steps: 8, eye: 30,
    say: (p) => {
      const n = Math.round(p * 7) + 1;
      return `${bn(n)}টা ঘরে কাঠি ${bn(3 * n + 1)}টা। প্রথম কাঠিটা (লাল) ছাড়া প্রতি নতুন ঘরে ৩টা করে কাঠি: কাঠি = ৩ × ঘর + ১।`;
    },
    goals: [
      { ask: 'ঠিক ১০টা কাঠি দিয়ে কয়টা ঘর হয়?', at: [0.28, 0.29], yes: '৩ × ৩ + ১ = ১০, তাই ৩টা ঘর।' },
      { ask: '২২টা কাঠি লাগে কয়টা ঘরে?', at: [0.85, 0.86], yes: '৩ × ৭ + ১ = ২২, তাই ৭টা ঘর।' },
    ],
    build(k) {
      const L = 0.5, X0 = -2.0;
      const sticks = many(k, new BoxGeometry(0.05, L * 0.92, 0.05), mat('#ffffff'), 25);
      const heads = many(k, new SphereGeometry(0.05, 10, 8), mat('#ffffff'), 25);
      const eq = slate(k, '', 2.8, 0.42, [0, 1.0, -0.3], '#ffd24a');
      let s = 9, prev = -1;
      return (p, _t, dt) => {
        const n = Math.round(p * 7) + 1; if (n !== prev) { prev = n; s = 0; eq.set(`৩ × ${bn(n)} + ১ = ${bn(3 * n + 1)}টা কাঠি`); } s += dt;
        for (let i = 0; i < 25; i++) {
          let x: number, y: number, rz: number;
          if (i === 0) { x = X0; y = L / 2; rz = 0; } else {
            const sq = Math.floor((i - 1) / 3), j = (i - 1) % 3;
            if (j === 0) { x = X0 + sq * L + L / 2; y = L; rz = Math.PI / 2; } else if (j === 1) { x = X0 + sq * L + L / 2; y = 0; rz = Math.PI / 2; } else { x = X0 + (sq + 1) * L; y = L / 2; rz = 0; }
          }
          const sq = i === 0 ? -1 : Math.floor((i - 1) / 3), on = i < 3 * n + 1, newest = sq === n - 1, u = newest ? ramp(s, 0, 0.4) : 1, lift = (1 - u) * 0.4;
          const yy = y + 0.05 + lift;
          sticks.putS(i, x, yy, 0, on ? 1 : 0, on ? 1 : 0, on ? 1 : 0, 0, rz, Math.PI / 2 * 0);
          sticks.tint(i, i === 0 ? '#e5484d' : sq % 2 ? '#e9c9a0' : '#d4a373');
          const hx = rz ? x + L * 0.47 : x, hy = rz ? yy : yy + L * 0.47;
          heads.put(i, hx, hy, 0, on ? 1 : 0); heads.tint(i, i === 0 ? '#e5484d' : '#c0473e');
        }
        sticks.done(); heads.done();
      };
    },
  },

  'চলক': {
    ctl: 'ঢোকানো সংখ্যা x', ends: ['০', '১০'], start: 0.1, steps: 11, eye: 26,
    say: (p) => {
      const x = Math.round(p * 10), a = x + 2, b = 2 * x;
      return `x = ${bn(x)}। যন্ত্র ক: x + ২ = ${bn(a)}। যন্ত্র খ: ২ × x = ${bn(b)}। x বদলালে দুটো উত্তরই বদলায়, তাই x একটা চলক।${a === b ? ' দুটো সমান!' : ''}`;
    },
    goals: [
      { ask: 'যন্ত্র ক থেকে যেন ৭ বেরোয়।', at: [0.49, 0.51], yes: 'x + ২ = ৭, তাই x = ৫।' },
      { ask: 'দুই যন্ত্র থেকে একই সংখ্যা বের করো।', at: [0.19, 0.21], yes: 'x = ২ হলে ২ + ২ = ৪, আর ২ × ২ = ৪।' },
    ],
    build(k) {
      const MX = [-1.0, 1.0];
      const inp = k.tile('', 0.7, 0.45, [0, 2.45, 0], '#fdf6e3', '#1d2433', 0.08);
      k.text('x', 0.3, [-0.55, 2.45, 0], '#ffd24a');
      MX.forEach((x, i) => {
        k.box(i ? '#8a5cd6' : '#2fa08c', 1.2, 0.8, 0.8, [x, 1.4, 0]);
        k.cone(i ? '#8a5cd6' : '#2fa08c', 0.3, 0.35, [x, 1.95, 0], [Math.PI, 0, 0]);
        k.tile(i ? '২ × x' : 'x + ২', 0.9, 0.36, [x, 1.4, 0.41], '#fdf6e3', '#1d2433', 0.03);
        k.box('#3b3f48', 0.5, 0.3, 0.5, [x, 0.85, 0]);
        stick(k, '#d5dbe5', 0.02).between([0, 2.2, 0], [x, 2.15, 0]);
      });
      const outs = MX.map((x) => k.tile('', 0.6, 0.4, [x, 0.85, 0.3], '#ffd24a', '#1d2433', 0.08));
      const cubes = many(k, new BoxGeometry(0.15, 0.15, 0.15), mat('#ffffff'), 40);
      let prev = -1, s = 9;
      return (p, t, dt) => {
        const x = Math.round(p * 10); if (x !== prev) { prev = x; s = 0; inp.set(bn(x)); outs[0]!.set(bn(x + 2)); outs[1]!.set(bn(2 * x)); } s += dt;
        const u = ramp(s, 0, 0.6);
        for (let i = 0; i < 40; i++) {
          const m = i < 20 ? 0 : 1, j = i % 20, cnt = m ? 2 * x : x + 2, on = j < cnt;
          const extra = m === 0 ? j >= x : j >= x, col = j % 5, row = Math.floor(j / 5);
          cubes.put(i, MX[m]! + (col - 2) * 0.18, 0.08, 0.7 + row * 0.18, on ? u : 0);
          cubes.tint(i, extra ? (m ? '#b58cf0' : '#57e4a0') : '#ffd24a');
        }
        cubes.done(); void t;
      };
    },
  },

  'লেখচিত্রে সরলরেখা': {
    ctl: 'প্রতি কিমি ভাড়া', ends: ['০ টাকা', '১০ টাকা'], start: 0.3, steps: 11, eye: 8,
    say: (p) => {
      const m = Math.round(p * 10);
      return m === 0 ? 'প্রতি কিমি ০ টাকা: যত দূরেই যাও ভাড়া ২০। রেখাটা শুয়ে থাকে।'
        : `ভাড়া = ২০ + ${bn(m)} × কিমি। ৫ কিমিতে ২০ + ${bn(5 * m)} = ${bn(20 + 5 * m)} টাকা। প্রতি কিমির দাম যত বেশি, রেখা তত খাড়া।`;
    },
    goals: [
      { ask: '৫ কিমি যেতে যেন ঠিক ৫০ টাকা লাগে।', at: [0.59, 0.61], yes: '২০ + ৬ × ৫ = ৫০। প্রতি কিমি ৬ টাকা।' },
      { ask: 'দূরত্ব যাই হোক ভাড়া এক থাকুক।', at: [0, 0.01], yes: 'প্রতি কিমি ০ হলে রেখা সমান, ভাড়া সবসময় ২০।' },
    ],
    build(k) {
      const X0 = -1.6, DX = 0.55, U = 0.028, Y0 = 0.45, X = (d: number) => X0 + d * DX, Y = (f: number) => Y0 + f * U;
      k.box('#fdf6e3', 3.6, 2.75, 0.04, [X0 + 1.35, 1.5, -0.23]);
      paint(k, 3.5, 2.65, (g, W, H) => {
        const px = (d: number) => (X(d) - (X0 + 1.35 - 1.75)) / 3.5 * W, py = (f: number) => H - (Y(f) - (1.5 - 1.325)) / 2.65 * H;
        g.strokeStyle = '#d5dbe5'; g.lineWidth = 2;
        for (let f = 0; f <= 80; f += 10) { g.beginPath(); g.moveTo(px(0), py(f)); g.lineTo(px(5), py(f)); g.stroke(); write(g, bn(f), px(0) - W * 0.05, py(f), H * 0.05, '#1d2433'); }
        for (let d = 0; d <= 5; d++) { g.beginPath(); g.moveTo(px(d), py(0)); g.lineTo(px(d), py(80)); g.stroke(); write(g, bn(d), px(d), py(0) + H * 0.05, H * 0.055, '#1d2433'); }
        write(g, 'কিমি', px(5) + W * 0.06, py(0) + H * 0.05, H * 0.045, '#1d2433'); write(g, 'টাকা', px(0) - W * 0.02, py(80) - H * 0.04, H * 0.045, '#1d2433');
      }, [X0 + 1.35, 1.5, -0.2], [0, 0, 0], 1024);
      const dots = Array.from({ length: 6 }, () => k.ball('#e5484d', 0.055));
      const line = stick(k, '#e5484d', 0.022);
      const rick = k.group(() => {
        for (const x of [-0.12, 0.12]) k.ring('#1d2433', 0.08, 0.015, [x, 0.08, 0], [0, 0, 0]);
        k.box('#2fa08c', 0.22, 0.1, 0.12, [0.05, 0.2, 0]); k.box('#e5484d', 0.04, 0.2, 0.14, [-0.06, 0.3, 0]);
        k.lathe('#f0b429', [[0, 0], [0.1, 0.0], [0.11, 0.1]], [0.05, 0.25, 0], {}).rotation.z = Math.PI / 2;
      }, [0, Y0 - 0.28, 0.1]);
      const tag = k.text('', 0.24, [0, 0, 0.1], '#ffd24a');
      const rule = slate(k, '', 2.4, 0.4, [X0 + 1.35, 3.15, -0.2], '#ffd24a');
      let shown = 3, s = 0;
      return (p, _t, dt) => {
        const m = Math.round(p * 10); shown += (m - shown) * Math.min(1, dt * 5 || 1); if (Math.abs(shown - m) < 0.01) shown = m; s += dt;
        for (let d = 0; d <= 5; d++) dots[d]!.position.set(X(d), Y(20 + shown * d), 0.02);
        line.between([X(0), Y(20), 0.02], [X(5), Y(20 + shown * 5), 0.02]);
        const d = Math.min(5, Math.floor((s * 1.2) % 7));
        rick.position.x = X(d); tag.position.set(X(d), Y(20 + shown * d) + 0.25, 0.1); tag.set(`${bn(20 + m * d)} ৳`);
        rule.set(`ভাড়া = ২০ + ${bn(m)} × কিমি`);
      };
    },
  },

  'ঘাত ও মূল': {
    ctl: 'বর্গের পাশে কয়টা টাইল', ends: ['১', '১০'], start: 0.1, steps: 10, eye: 50,
    say: (p) => {
      const n = Math.round(p * 9) + 1;
      return `${bn(n)}² = ${bn(n)} × ${bn(n)} = ${bn(n * n)}টা টাইল। উল্টো দিকে: ${bn(n * n)}-এর বর্গমূল ${bn(n)}, কারণ বর্গের প্রতি পাশে ${bn(n)}টা।`;
    },
    goals: [
      { ask: '৪৯টা টাইলে একটা পুরো বর্গ বানাও। প্রতি পাশে কয়টা?', at: [0.66, 0.67], yes: '৭ × ৭ = ৪৯, তাই ৪৯-এর বর্গমূল ৭।' },
      { ask: 'এবার ১০-এর বর্গ বানাও।', at: [0.99, 1], yes: '১০² = ১০০টা টাইল।' },
    ],
    build(k) {
      const S = 0.3;
      const tiles = many(k, new BoxGeometry(S * 0.92, 0.06, S * 0.92), mat('#ffffff'), 100);
      const side = k.text('', 0.3, [0, 0.1, 0], '#8fd0ff');
      const eq = slate(k, '', 2.2, 0.42, [0, 0.25, -1.9], '#ffd24a');
      let shown = 2, prev = -1;
      return (p, _t, dt) => {
        const n = Math.round(p * 9) + 1; if (n !== prev) { prev = n; eq.set(`${bn(n)}² = ${bn(n * n)}`); side.set(`${bn(n)}টা`); }
        shown += (n - shown) * Math.min(1, dt * 5 || 1);
        const o = -1.5;
        for (let i = 0; i < 100; i++) {
          const r = Math.floor(i / 10), c = i % 10, on = r < n && c < n, ring = Math.max(r, c), grow = clamp(shown - ring);
          tiles.put(i, o + (c + 0.5) * S, 0.03, o + (r + 0.5) * S, on ? Math.max(0.001, grow) : 0);
          tiles.tint(i, ring % 2 ? '#3f8fd0' : '#8fd0ff');
        }
        tiles.done();
        side.position.set(o + n * S / 2, 0.1, o + n * S + 0.3);
      };
    },
  },
};
void lerp; void glow;
export default scenes;
