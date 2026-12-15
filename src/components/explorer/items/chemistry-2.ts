/** পর্যায় সারণি: one experiment for each element, about the thing that element is known for. */
import { type CategoryScenes, clamp, lerp, ramp, pick, num, mat, metal, glass, glow, mixc, TAU } from './kit';
import { hr, atom, link, beaker, bubbles, thermometer, elTile, bulb, packBalls, CPK, type Link } from './chemistry-parts';
import type { V3 } from './kit';

const tri = (x: number) => { const u = ((x % 2) + 2) % 2; return u < 1 ? u : 2 - u; };

/** Graphite: three flat honeycomb sheets. Diamond: the same atoms in a tetrahedral network. */
function carbonPoints() {
  const b = 0.3, g: V3[] = [];
  for (let l = 0; l < 3; l++) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) for (const [bx, bz] of [[0, 0], [0, b]] as const) {
    const x = i * Math.sqrt(3) * b + j * Math.sqrt(3) / 2 * b + (l % 2) * Math.sqrt(3) / 2 * b, z = j * 1.5 * b + bz;
    g.push([x - 0.95, 0.75 + l * 0.7, z - 0.4]);
  }
  const a = 0.7, base: V3[] = [[0, 0, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 0.5, 0]], d: V3[] = [];
  for (let cx = 0; cx < 3; cx++) for (let cy = 0; cy < 3; cy++) for (let cz = 0; cz < 2; cz++) for (const [x, y, z] of base) for (const o of [0, 0.25]) d.push([(cx + x + o) * a, (cy + y + o) * a, (cz + z + o) * a]);
  const c = d.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]] as V3, [0, 0, 0] as V3).map((v) => v / d.length) as V3;
  const dia = d.map((p) => [p[0] - c[0], p[1] - c[1] + 1.45, p[2] - c[2]] as V3).sort((p, q) => Math.hypot(p[0], p[1] - 1.45, p[2]) - Math.hypot(q[0], q[1] - 1.45, q[2])).slice(0, g.length);
  const key = (p: V3) => p[1] * 10 + p[0] + p[2] * 0.1;
  g.sort((p, q) => key(p) - key(q)); dia.sort((p, q) => key(p) - key(q));
  const pairs = (pts: V3[], len: number) => { const out: [number, number][] = []; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const dd = Math.hypot(pts[i]![0] - pts[j]![0], pts[i]![1] - pts[j]![1], pts[i]![2] - pts[j]![2]); if (Math.abs(dd - len) < 0.03) out.push([i, j]); } return out; };
  return { g, dia, gb: pairs(g, b), db: pairs(dia, a * Math.sqrt(3) / 4) };
}

/** Row and column of every element in the usual table, with the two long rows set underneath. */
function cellOf(z: number): [number, number] {
  if (z === 1) return [1, 1]; if (z === 2) return [1, 18];
  const rows: [number, number, number][] = [[3, 4, 2], [11, 12, 3], [55, 56, 6], [87, 88, 7]];
  for (const [a, b, r] of rows) if (z >= a && z <= b) return [r, z - a + 1];
  if (z >= 5 && z <= 10) return [2, z + 8]; if (z >= 13 && z <= 18) return [3, z]; if (z >= 19 && z <= 36) return [4, z - 18]; if (z >= 37 && z <= 54) return [5, z - 36];
  if (z >= 57 && z <= 71) return [9, z - 54]; if (z >= 72 && z <= 86) return [6, z - 68]; if (z >= 89 && z <= 103) return [10, z - 86]; return [7, z - 100];
}
const NONMETAL = new Set([1, 2, 6, 7, 8, 9, 10, 15, 16, 17, 18, 34, 35, 36, 53, 54, 86]);
const METALLOID = new Set([5, 14, 32, 33, 51, 52]);

const scenes: CategoryScenes = {
  'হাইড্রোজেন': {
    ctl: 'বেলুনে কতটা হাইড্রোজেন', ends: ['খালি', 'ভরা'], start: 0.05,
    say: (p) => p < 0.2 ? 'হাইড্রোজেন সবচেয়ে হালকা মৌল: এক প্রোটন, এক ইলেকট্রন। বেলুনে এখনো খুব অল্প।'
      : p < 0.5 ? 'বেলুন ফুলছে, উপরে টানছে। কিন্তু ঝুড়ির ওজন এখনো বেশি।'
      : 'বাতাসের চেয়ে অনেক হালকা গ্যাস বেলুনকে ঝুড়িসহ তুলে নিল! তবে হাইড্রোজেন সহজে জ্বলে, তাই খেলার বেলুনে দেওয়া হয় না।',
    goals: [
      { ask: 'ঝুড়িটা মাটি থেকে তোলো।', at: [0.55, 1], yes: 'হাইড্রোজেন বাতাসের চেয়ে অনেক হালকা, তাই অনেকটা ভরলে বেলুন ভাসে।' },
      { ask: 'বেলুন ফুলেছে, কিন্তু ঝুড়ি এখনো মাটিতে। এমন জায়গা খোঁজো।', at: [0.22, 0.45], yes: 'উপরের টান ঝুড়ির ওজনের চেয়ে কম হলে ঝুড়ি ওঠে না।' },
    ],
    build(k) {
      k.box('#6f9a4c', 3, 0.1, 1.4, [0, -0.05, 0]);
      const balloon = k.ball(mat('#ff8fb0', { roughness: 0.3, transparent: true, opacity: 0.92 }), 1, [0, 2, 0]);
      const knot = k.cone('#ff8fb0', 0.06, 0.1, [0, 1, 0], [Math.PI, 0, 0]);
      const basket = k.group(() => { k.lathe('#b5803f', [[0, 0], [0.4, 0], [0.48, 0.42], [0.5, 0.45]]); k.box('#e5484d', 0.3, 0.3, 0.3, [0, 0.35, 0]); });
      const str = link(k, '#e8e8ee', 0.012);
      const h = atom(k, { maxN: 1, maxE: 1, s: 0.9, nr: 0.12, rings: 1, pos: [-1.3, 2.1, 0] }); h.set(1, 0, 1);
      elTile(k, 'H', 1, [1.3, 0.45, 0.3]);
      const up = k.arrow('#57e4a0', [0, 1, 0], [0.9, 1.5, 0], 0.05), down = k.arrow('#ff7a5c', [0, -1, 0], [0.9, 1.3, 0], 0.05);
      return {
        update(p, t) {
          const r = lerp(0.15, 0.8, Math.sqrt(p)), lift = p, w = 0.45, rise = Math.max(0, lift - w) * 1.6;
          const by = rise + Math.sin(t * 1.3) * 0.03 * (rise > 0 ? 1 : 0);
          basket.position.set(0, by, 0); const top = by + 0.45 + 0.7;
          balloon.scale.setScalar(r); balloon.position.set(Math.sin(t * 0.9) * 0.05, top + r, 0); knot.position.set(balloon.position.x, top + 0.04, 0);
          str.join([0, by + 0.45, 0], [balloon.position.x, top, 0]); h.tick(t);
          up.set(0.2 + lift * 0.9); down.set(0.2 + w * 0.9); up.position.y = top + 0.2; down.position.y = by + 0.2;
        },
      };
    },
  },

  'হিলিয়াম': {
    ctl: 'কোন পরমাণু অক্সিজেনের কাছে যাবে', ends: ['হাইড্রোজেন', 'হিলিয়াম'], start: 0, steps: 2, tap: 'আবার পাঠাও',
    say: (p) => p < 0.5 ? 'হাইড্রোজেনের খোলসে জায়গা খালি, তাই সে অক্সিজেনের সঙ্গে জোড়া লাগে। পানি হয়!'
      : 'হিলিয়ামের দুটো ইলেকট্রনে খোলস একদম ভরা। তাই সে কারও সঙ্গে জোড়া লাগে না, ধাক্কা খেয়ে ফিরে যায়।',
    goals: [
      { ask: 'কোন পরমাণু অক্সিজেনের সঙ্গে জোড়া লাগতে চায় না?', at: [0.9, 1], yes: 'হিলিয়ামের খোলস ভরা, তাই সে প্রায় কিছুর সঙ্গেই বিক্রিয়া করে না।' },
    ],
    build(k) {
      const o = atom(k, { maxN: 16, maxE: 8, s: 0.75, nr: 0.08, rings: 2, pos: [0.2, 1.4, 0], tilt: 0.1 }); o.set(8, 8, 8);
      const L = atom(k, { maxN: 2, maxE: 2, s: 0.6, nr: 0.09, rings: 1, tilt: 0.1 }), R = atom(k, { maxN: 2, maxE: 2, s: 0.6, nr: 0.09, rings: 1, tilt: 0.1 });
      const bL = link(k, glow('#ffd24a', 0.8), 0.04), bR = link(k, glow('#ffd24a', 0.8), 0.04);
      const tagO = k.text('অক্সিজেন', 0.24, [0.2, 0.3, 0.3]), tag = k.text('', 0.26, [0.2, 2.75, 0], '#7fe3f0');
      const balloon = k.group(() => { k.ball(mat('#7fe3f0', { roughness: 0.3 }), 0.32, [0, 0.4, 0]); k.tube('#e8e8ee', [[0, 0.06, 0], [0.05, -0.4, 0], [-0.03, -0.8, 0]], 0.01); }, [-1.9, 2.2, -0.3]);
      void tagO;
      let s = 0;
      return {
        update(p, t, dt) {
          s += dt; const he = p > 0.5, cyc = s % 4.5, u = clamp(cyc / 1.6);
          L.set(he ? 2 : 1, he ? 2 : 0, he ? 2 : 1); R.set(he ? 2 : 1, he ? 2 : 0, he ? 2 : 1); L.tick(t); R.tick(t); o.tick(t, 0.6);
          tag.set(he ? 'হিলিয়াম' : 'হাইড্রোজেন'); balloon.visible = he; balloon.position.y = 2.2 + Math.sin(t) * 0.05;
          const dock = 1.15, far = 2.1;
          let d = lerp(far, dock, u);
          if (he && cyc > 1.6) d = dock + Math.min(far - dock, (cyc - 1.6) * 1.2);
          const ay = 1.4 - 0.35;
          L.position.set(0.2 - d, ay, 0); R.position.set(0.2 + d, ay, 0);
          const stuck = !he && cyc > 1.6; bL.visible = bR.visible = stuck;
          if (stuck) { bL.join([L.position.x + 0.3, ay, 0.05], [0.2 - 0.55, 1.4, 0.05]); bR.join([R.position.x - 0.3, ay, 0.05], [0.2 + 0.55, 1.4, 0.05]); }
        },
        poke() { s = 0; },
      };
    },
  },

  'কার্বন': {
    ctl: 'মাটির কত গভীরে আছে', ends: ['মাটির উপরে', 'অনেক গভীরে'], start: 0,
    say: (p) => p < 0.3 ? 'গ্রাফাইট: কার্বন পরমাণু চ্যাপ্টা স্তরে সাজানো। স্তরগুলো সহজে পিছলে যায়, তাই পেন্সিলের শিস নরম।'
      : p < 0.7 ? 'গভীরে প্রচণ্ড চাপ আর তাপ। সেই একই কার্বন পরমাণুগুলো নতুন করে সাজছে।'
      : 'হীরা! প্রতিটা কার্বন চারদিকে চারটা কার্বনকে শক্ত করে ধরে আছে। তাই হীরা সবচেয়ে শক্ত।',
    goals: [
      { ask: 'পেন্সিলের শিস থেকে হীরা বানাও। কোথায় নিতে হবে?', at: [0.8, 1], yes: 'মাটির অনেক গভীরের চাপ আর তাপে কার্বন হীরার মতো করে সাজে।' },
      { ask: 'এবার যে সাজানোয় স্তর সহজে পিছলে যায়, সেটা দেখাও।', at: [0, 0.15], yes: 'গ্রাফাইটের স্তরগুলো আলগা, তাই কাগজে ঘষলে দাগ পড়ে।' },
    ],
    eye: 30,
    build(k) {
      const { g, dia, gb, db } = carbonPoints();
      const balls = k.swarm('#55606f', g.length, 0.1, 'ball', { roughness: 0.35, metalness: 0.2 });
      const bonds: Link[] = Array.from({ length: 64 }, () => link(k, '#9aa6ba', 0.025));
      const pencil = k.group(() => { k.rod('#f0b429', 0.12, 1.3, [0, 0, 0], [0, 0, Math.PI / 2]); k.cone('#f0d3a0', 0.12, 0.3, [-0.8, 0, 0], [0, 0, Math.PI / 2]); k.cone('#3b404c', 0.04, 0.1, [-0.92, 0, 0], [0, 0, Math.PI / 2]); }, [1.9, 0.3, 0.3]);
      const gem = k.group(() => { k.cone(mat('#d8f3ff', { roughness: 0.02, metalness: 0.1, transparent: true, opacity: 0.85 }), 0.32, 0.4, [0, 0.2, 0], [Math.PI, 0, 0]); k.taper(mat('#eefaff', { roughness: 0.02, transparent: true, opacity: 0.85 }), 0.2, 0.32, 0.14, [0, 0.47, 0]); }, [1.9, 0.0, 0.3]);
      const word = k.text('', 0.3, [0, 3.05, 0]);
      const P: V3[] = g.map(() => [0, 0, 0]);
      return {
        update(p, t) {
          const u = ramp(p, 0.25, 0.75);
          for (let i = 0; i < g.length; i++) {
            const a = g[i]!, b = dia[i]!, sw = Math.sin(u * Math.PI) * 0.25;
            P[i] = [lerp(a[0], b[0], u) + Math.sin(i * 3.1) * sw, lerp(a[1], b[1], u) + Math.cos(i * 1.7) * sw, lerp(a[2], b[2], u)];
            balls.put(i, ...P[i]!);
          }
          balls.done();
          const list = u < 0.5 ? gb : db, fade = Math.abs(u - 0.5) * 2;
          bonds.forEach((l, i) => { const pr = list[i]; if (!pr || fade < 0.3) { l.visible = false; return; } l.join(P[pr[0]]!, P[pr[1]]!); });
          pencil.visible = p < 0.5; gem.visible = p >= 0.5; gem.rotation.y = t * 0.8;
          word.set(p < 0.3 ? 'গ্রাফাইট' : p < 0.7 ? 'চাপ আর তাপ' : 'হীরা');
        },
      };
    },
  },

  'নাইট্রোজেন': {
    ctl: 'বাতাস কত ঠান্ডা করছ', ends: ['ঘরের তাপ', '-২০০°সে'], start: 0.1,
    say: (p) => {
      const T = p < 0.6 ? lerp(20, -170, p / 0.6) : lerp(-170, -200, (p - 0.6) / 0.4);
      return T > -183 ? 'বাতাসের ১০০টা অণুর ৭৮টাই নাইট্রোজেন (নীল জোড়া), ২১টা অক্সিজেন (লাল)।'
        : T > -196 ? 'অক্সিজেন তরল হয়ে তলায় জমল! নাইট্রোজেন তখনো গ্যাস হয়ে ছুটছে।'
        : 'মাইনাস ১৯৬ ডিগ্রির নিচে নাইট্রোজেনও তরল। এত ঠান্ডা যে ফুল ডোবালে কাচের মতো ভেঙে যায়।';
    },
    goals: [
      { ask: 'শুধু অক্সিজেনকে তরল করো, নাইট্রোজেন যেন গ্যাসই থাকে।', at: [0.78, 0.94], yes: 'অক্সিজেন মাইনাস ১৮৩ ডিগ্রিতে তরল হয়, নাইট্রোজেনের লাগে আরও ঠান্ডা।' },
      { ask: 'এবার নাইট্রোজেনকেও তরল করো।', at: [0.95, 1], yes: 'মাইনাস ১৯৬ ডিগ্রির নিচে নাইট্রোজেন তরল হয়ে যায়।' },
    ],
    build(k) {
      k.box(glass('#d8ecf6', 0.12), 2.6, 2.4, 1.4, [-0.4, 1.25, 0]); k.box('#4a5570', 2.7, 0.08, 1.5, [-0.4, 0.0, 0]);
      const mols = k.swarm('#ffffff', 200, 0.065, 'ball', { roughness: 0.35 });
      for (let i = 0; i < 200; i++) mols.tint(i, i < 156 ? CPK.N! : i < 198 ? CPK.O! : '#c9a0ff');
      const pool = k.box(mat('#bfe0ff', { transparent: true, opacity: 0.5 }), 2.5, 1, 1.3, [-0.4, 0.1, 0]);
      const th = thermometer(k, [1.55, 0, 0.2], 2.0, '#3f8fd0');
      const word = k.text('', 0.3, [1.55, 2.35, 0.2]);
      elTile(k, 'N', 7, [-2.1, 2.2, 0.2], '#f6efe0', 0.5);
      return {
        update(p, t) {
          const T = p < 0.6 ? lerp(20, -170, p / 0.6) : lerp(-170, -200, (p - 0.6) / 0.4);
          const oLiq = T <= -183, nLiq = T <= -196, sp = Math.sqrt((T + 273) / 293);
          th.set(clamp((T + 210) / 240)); word.set(`${num(Math.round(T))}°সে`);
          let pile = 0;
          for (let m = 0; m < 100; m++) {
            const isN = m < 78, isO = m >= 78 && m < 99, liq = (isN && nLiq) || (isO && oLiq) || (m === 99 && T <= -186);
            let x: number, y: number, z: number, rot: number;
            if (liq) { const q = pile++; x = -1.55 + (q % 14) * 0.17; y = 0.12 + Math.floor(q / 70) * 0.14; z = -0.5 + (Math.floor(q / 14) % 5) * 0.25; rot = q; }
            else { x = -1.55 + tri(t * 0.25 * sp * (0.5 + hr(m)) + hr(m, 1) * 2) * 2.3; y = 0.2 + tri(t * 0.2 * sp * (0.5 + hr(m, 2)) + hr(m, 3) * 2) * 2.1; z = -0.55 + tri(t * 0.22 * sp + hr(m, 4) * 2) * 1.1; rot = t * 2 * sp + m; }
            if (m < 99) { const c = Math.cos(rot) * 0.06, s = Math.sin(rot) * 0.06; const i0 = isN ? m * 2 : 156 + (m - 78) * 2; mols.put(i0, x - c, y - s * 0.5, z - s); mols.put(i0 + 1, x + c, y + s * 0.5, z + s); }
            else { mols.put(198, x, y + (liq ? 0.14 : 0), z, 1.3); mols.put(199, 0, 0, 0, 0); }
          }
          mols.done();
          const h = (oLiq ? 0.12 : 0) + (nLiq ? 0.28 : 0); pool.visible = h > 0; pool.scale.y = Math.max(0.01, h); pool.position.y = 0.05 + h / 2;
        },
      };
    },
  },

  'অক্সিজেন': {
    ctl: 'জারে অক্সিজেন কত ভাগ', ends: ['খুব কম', 'প্রায় পুরোটা'], start: 0.17,
    say: (p) => { const pc = Math.round(lerp(5, 100, p)); return pc < 15 ? `অক্সিজেন মাত্র ${num(pc)} ভাগ। কাঠির আগুন নিভে গেল, শুধু ধোঁয়া।` : pc < 35 ? `${num(pc)} ভাগ অক্সিজেন, প্রায় সাধারণ বাতাসের মতো (২১ ভাগ)। কাঠির মাথা শুধু লাল হয়ে জ্বলছে।` : `${num(pc)} ভাগ অক্সিজেন! নিভু নিভু কাঠি দপ করে জ্বলে উঠল। অক্সিজেন জ্বলতে সাহায্য করে।`; },
    goals: [
      { ask: 'নিভু নিভু কাঠিটা দপ করে জ্বালাও।', at: [0.4, 1], yes: 'বেশি অক্সিজেনে জ্বলন অনেক জোরে হয়। ল্যাবে অক্সিজেন চেনা হয় এভাবেই।' },
      { ask: 'এবার আগুনটা পুরো নিভিয়ে দাও।', at: [0, 0.1], yes: 'অক্সিজেন ছাড়া কিছুই জ্বলে না।' },
    ],
    build(k) {
      k.box('#8c5a34', 3.6, 0.12, 1.4, [0, -0.06, 0]);
      k.lathe(glass('#dbeefa', 0.2), [[0, 0.01], [0.7, 0.01], [0.72, 0.05], [0.72, 1.9], [0.6, 2.05], [0.3, 2.1], [0.3, 2.25], [0.36, 2.28]], [-0.3, 0, 0]);
      const stick = k.rod('#c79a5e', 0.035, 1.7, [-0.3, 1.25, 0], [0, 0, 0.15]);
      const tipM = mat('#ff5a2a', { emissive: '#ff3a1a', emissiveIntensity: 0.5 });
      const tip = k.ball(tipM, 0.06, [-0.42, 0.42, 0]);
      const fl = k.group(() => { k.cone(glow('#ffb52e', 0.85), 0.12, 0.45, [0, 0.22, 0]); k.cone(glow('#fff2b0', 0.9), 0.06, 0.25, [0, 0.13, 0.02]); }, [-0.42, 0.42, 0]);
      const smoke = k.swarm('#9aa3ad', 12, 0.07, 'ball', { transparent: true, opacity: 0.5 });
      const gas = k.swarm('#ffffff', 40, 0.06, 'ball');
      const word = k.text('', 0.3, [-0.3, 2.65, 0]);
      elTile(k, 'O', 8, [1.4, 0.7, 0.2]);
      void stick;
      return {
        update(p, t) {
          const pc = lerp(5, 100, p), on = pc >= 15, big = ramp(pc, 30, 70);
          fl.visible = on && pc > 32; fl.scale.set(0.5 + big * 1.1, 0.4 + big * 1.6 + Math.sin(t * 20) * 0.05, 0.5 + big * 1.1);
          tipM.emissiveIntensity = on ? 0.6 + Math.sin(t * 5) * 0.2 + big : 0; tipM.color.set(on ? '#ff5a2a' : '#2a2430');
          for (let i = 0; i < 12; i++) { const u = (t * 0.4 + i / 12) % 1; smoke.put(i, -0.42 + Math.sin(i + t) * 0.1 * u, 0.5 + u * 1.2, 0, on ? 0 : 1 - u); } smoke.done();
          const nO = Math.round(40 * pc / 100);
          for (let i = 0; i < 40; i++) { gas.put(i, -0.3 + (tri(t * 0.2 * (0.5 + hr(i)) + hr(i, 1) * 2) - 0.5) * 1.2, 0.3 + tri(t * 0.17 + hr(i, 2) * 2) * 1.6, (tri(t * 0.19 + hr(i, 3) * 2) - 0.5) * 1.1); gas.tint(i, i < nO ? CPK.O! : CPK.N!); }
          gas.done(); word.set(`অক্সিজেন ${num(Math.round(pc))}%`);
        },
      };
    },
  },

  'সোডিয়াম': {
    ctl: 'সোডিয়ামের টুকরো কোথায় রাখছ', ends: ['তেলে', 'পানিতে'], start: 0.5, steps: 3,
    say: (p) => pick(p, [
      'কেরোসিন তেলে ডোবানো সোডিয়াম ঝকঝকে রুপালি থাকে। তেল বাতাস আর পানি থেকে আড়াল করে।',
      'খোলা বাতাসে রাখতেই চকচকে গা ঘোলাটে হয়ে গেল। বাতাসের সঙ্গেই বিক্রিয়া করছে!',
      'পানিতে পড়েই ছুটোছুটি আর বুদবুদ! খুব জোরে বিক্রিয়া, তাই এটা শুধু ল্যাবে শিক্ষকের সামনে হয়।',
    ]),
    goals: [
      { ask: 'সোডিয়ামকে নিরাপদে রাখার জায়গা কোনটা?', at: [0, 0.05], yes: 'তেলে ডোবালে বাতাস বা পানি ছুঁতে পারে না, তাই সোডিয়াম ঠিক থাকে।' },
      { ask: 'কোথায় সবচেয়ে জোরে বিক্রিয়া করে?', at: [0.95, 1], yes: 'পানির সঙ্গে সোডিয়াম খুব জোরে বিক্রিয়া করে হাইড্রোজেন গ্যাস ছাড়ে।' },
    ],
    build(k) {
      k.box('#4a5570', 3.6, 0.1, 1.4, [0, -0.05, 0]);
      const b = beaker(k, { r: 0.85, h: 1.3, pos: [-0.3, 0, 0], liquid: '#e8c95a', level: 0.6, opacity: 0.45 });
      const dish = k.lathe('#e9edf4', [[0, 0.02], [0.7, 0.02], [0.75, 0.1], [0.78, 0.12]], [-0.3, 0, 0]);
      const naM = mat('#d9dde6', { metalness: 0.75, roughness: 0.2 });
      const na = k.box(naM, 0.34, 0.22, 0.3, [-0.3, 0.3, 0]);
      const bub = bubbles(k, 30, 0.04); const puff = k.swarm('#f4f6fb', 10, 0.09, 'ball', { transparent: true, opacity: 0.5 });
      elTile(k, 'Na', 11, [1.5, 0.65, 0.2]);
      const word = k.text('', 0.3, [-0.3, 1.85, 0]);
      return {
        update(p, t) {
          const i = Math.round(p * 2);
          b.visible = i !== 1; dish.visible = i === 1; b.color(i === 0 ? '#e8c95a' : '#6fb7e6'); b.set(i === 0 ? 0.6 : 0.5);
          naM.color.set(i === 1 ? '#a9adb5' : '#d9dde6'); naM.metalness = i === 1 ? 0.2 : 0.75; naM.roughness = i === 1 ? 0.8 : 0.2;
          word.set(['তেলে', 'বাতাসে', 'পানিতে'][i]!);
          if (i === 0) { na.position.set(-0.3, 0.12, 0); na.scale.setScalar(1); na.rotation.y = 0.3; }
          else if (i === 1) { na.position.set(-0.3, 0.13, 0); na.scale.setScalar(1); }
          else { const sz = 0.55 + 0.25 * (1 - (t % 6) / 6); na.scale.set(sz, sz, sz); na.position.set(-0.3 + Math.sin(t * 2.3) * 0.5, 0.66, Math.cos(t * 3.1) * 0.4); na.rotation.y = t * 4; }
          bub.run(t, i === 2 ? 1 : 0, na.position.x, na.position.z, 0.12, 0.1, 0.62, 0.95, 1.4);
          for (let j = 0; j < 10; j++) { const u = (t * 0.6 + j / 10) % 1; puff.put(j, na.position.x + Math.sin(j) * 0.2 * u, 0.75 + u * 0.8, na.position.z, i === 2 ? 1 - u : 0); } puff.done();
        },
      };
    },
  },

  'ম্যাগনেসিয়াম': {
    ctl: 'ফিতাটা কতক্ষণ জ্বলেছে', ends: ['শুরু', 'শেষ'], start: 0,
    say: (p) => p < 0.06 ? 'চকচকে ম্যাগনেসিয়ামের ফিতা, চিমটায় ধরা। মাথায় আগুন ছোঁয়ানো হলো।'
      : p < 0.9 ? 'চোখ ধাঁধানো সাদা আলো! ম্যাগনেসিয়াম বাতাসের অক্সিজেনের সঙ্গে জ্বলছে। সরাসরি তাকাতে নেই।'
      : 'ফিতা শেষ। পড়ে রইল সাদা গুঁড়ো, ম্যাগনেসিয়াম অক্সাইড, একদম নতুন একটা পদার্থ।',
    goals: [
      { ask: 'সবচেয়ে উজ্জ্বল আলোর সময়টা ধরো।', at: [0.15, 0.85], yes: 'পুড়ছে যতক্ষণ, ততক্ষণ তীব্র সাদা আলো। পুরনো ক্যামেরার ফ্ল্যাশ এভাবেই জ্বলত।' },
      { ask: 'পুরো ফিতাটা পুড়িয়ে ফেলো। কী রয়ে গেল?', at: [0.92, 1], yes: 'ধাতু অক্সিজেনের সঙ্গে মিলে সাদা ছাই হয়ে গেছে।' },
    ],
    build(k) {
      k.box('#2a3048', 3.2, 0.1, 1.4, [0, -0.05, 0]);
      k.group(() => { k.box(metal('#8b95a8'), 1.6, 0.07, 0.07, [-0.8, 0, 0.05], [0, 0, 0.06]); k.box(metal('#8b95a8'), 1.6, 0.07, 0.07, [-0.8, 0, -0.05], [0, 0, -0.06]); }, [-0.05, 0.75, 0]);
      const rib = k.box(metal('#dfe3ea', { roughness: 0.15 }), 0.14, 1, 0.03, [0, 0.75, 0]);
      const ash = k.swarm('#f4f6fb', 36, 0.06, 'box');
      const star = k.ball(glow('#ffffff'), 0.22, [0, 1, 0]);
      const halo = k.ball(glow('#dfeaff', 0.55), 0.7, [0, 1, 0]); halo.renderOrder = 3;
      const halo2 = k.ball(glow('#9fc0ff', 0.25), 1.2, [0, 1, 0]); halo2.renderOrder = 2;
      k.nofit(halo); k.nofit(halo2);
      k.lathe('#59657c', [[0, 0.02], [0.65, 0.02], [0.7, 0.1]], [0.05, 0, 0]);
      elTile(k, 'Mg', 12, [1.3, 0.6, 0.3]);
      const word = k.text('', 0.3, [-0.9, 2.1, 0]);
      return {
        update(p, t) {
          const left = 1 - ramp(p, 0.05, 0.92), L = 1.6 * left + 0.001, burning = p > 0.05 && p < 0.92;
          rib.scale.y = L; rib.position.y = 0.75 + L / 2; rib.visible = left > 0.01;
          const tipY = 0.75 + L; star.position.y = halo.position.y = halo2.position.y = tipY;
          const fl = burning ? 1 + Math.sin(t * 31) * 0.15 + Math.sin(t * 17) * 0.1 : 0;
          star.scale.setScalar(Math.max(0.001, fl)); halo.scale.setScalar(Math.max(0.001, fl)); halo2.scale.setScalar(Math.max(0.001, fl));
          star.visible = halo.visible = halo2.visible = burning;
          const n = Math.round(36 * ramp(p, 0.05, 0.95));
          for (let i = 0; i < 36; i++) ash.put(i, 0.05 + (hr(i) - 0.5) * 0.7, 0.07 + hr(i, 1) * 0.12 * (i / 36), (hr(i, 2) - 0.5) * 0.5, i < n ? 0.7 + hr(i, 3) * 0.6 : 0);
          ash.done(); word.set(p < 0.05 ? 'ম্যাগনেসিয়াম ফিতা' : burning ? 'সাদা আলো!' : 'সাদা ছাই');
        },
      };
    },
  },

  'অ্যালুমিনিয়াম': {
    ctl: 'দশটা ক্যানের কটা পুরনো থেকে', ends: ['একটাও না', 'সবগুলো'], start: 0, steps: 11,
    say: (p) => { const n = Math.round(p * 10); return n === 0 ? 'দশটা ক্যানই নতুন খনিজ থেকে। খাঁটি অ্যালুমিনিয়াম বের করতে প্রচুর বিদ্যুৎ লাগে।' : n < 10 ? `${num(n)}টা ক্যান পুরনো ক্যান গলিয়ে। প্রতিটায় প্রায় ৯৫% বিদ্যুৎ বাঁচল।` : 'দশটাই রিসাইকেল! বিদ্যুতের বার প্রায় খালি। তাই পুরনো ক্যান ফেলে না দিয়ে জমাও।'; },
    goals: [
      { ask: 'সবচেয়ে কম বিদ্যুতে দশটা ক্যান বানাও।', at: [0.95, 1], yes: 'পুরনো অ্যালুমিনিয়াম গলাতে খনিজ থেকে বানানোর মাত্র প্রায় বিশ ভাগের এক ভাগ বিদ্যুৎ লাগে।' },
      { ask: 'বিদ্যুৎ খরচ প্রায় অর্ধেকে নামাও।', at: [0.45, 0.55], yes: 'অর্ধেক ক্যান রিসাইকেল করলেই প্রায় অর্ধেক বিদ্যুৎ বাঁচে।' },
    ],
    build(k) {
      k.box('#4a5570', 4.2, 0.1, 1.5, [0, -0.05, 0]);
      const cans = Array.from({ length: 10 }, (_, i) => k.group(() => { k.rod(metal('#c9d0dc', { roughness: 0.25 }), 0.13, 0.42, [0, 0.21, 0]); k.rod('#e5484d', 0.135, 0.16, [0, 0.22, 0]); }, [-2.0 + (i % 5) * 0.3, 0.05, i < 5 ? -0.25 : 0.25]));
      const tags = cans.map((c) => k.ball(glow('#57e4a0'), 0.06, [c.position.x, 0.62, c.position.z + 0.1]));
      const rocks = Array.from({ length: 10 }, (_, i) => k.ico(mat('#b5513a', { roughness: 0.9 }), 0.12 + hr(i) * 0.05, [-0.45 + (i % 4) * 0.2, 0.12 + Math.floor(i / 4) * 0.16, 0.2 - Math.floor(i / 4) * 0.12]));
      const crushed = Array.from({ length: 10 }, (_, i) => k.box(metal('#aeb6c4'), 0.22, 0.08, 0.22, [0.55 + (i % 3) * 0.24, 0.05 + Math.floor(i / 3) * 0.09, 0], [0.2, i, 0.1]));
      const bar = k.bar('#ffd24a', 0.42, 2.1, [1.85, 0, 0], 'বিদ্যুৎ');
      k.text('খনিজ', 0.24, [-0.15, 0.85, 0.2], '#ffc0ae'); k.text('পুরনো', 0.24, [0.8, 0.85, 0], '#c9d2e2');
      elTile(k, 'Al', 13, [-1.4, 1.3, 0]);
      return {
        update(p, t) {
          const n = Math.round(p * 10); tags.forEach((m, i) => { m.visible = i < n; });
          rocks.forEach((r, i) => { r.visible = i < 10 - n; }); crushed.forEach((c, i) => { c.visible = i < n; });
          bar.set((10 - 0.95 * n) / 10 + Math.sin(t * 3) * 0.005);
        },
      };
    },
  },

  'সিলিকন': {
    ctl: 'সিলিকনে কতটা আলো পড়ছে', ends: ['অন্ধকার', 'কড়া রোদ'], start: 0.3,
    say: (p) => p < 0.1 ? 'অন্ধকারে সিলিকনের ইলেকট্রন সব বাঁধনে আটকা। বিদ্যুৎ প্রায় চলে না।'
      : p < 0.55 ? 'আলো পেয়ে কিছু ইলেকট্রন ছাড়া পাচ্ছে, অল্প বিদ্যুৎ চলছে। সিলিকন অর্ধপরিবাহী: কখনো চালায়, কখনো না।'
      : 'কড়া আলোয় অনেক ইলেকট্রন ছুটছে, বাল্ব জ্বলছে! সোলার প্যানেল আর কম্পিউটার চিপ এই সিলিকনেই তৈরি।',
    goals: [
      { ask: 'বাল্বটা উজ্জ্বল করে জ্বালাও।', at: [0.65, 1], yes: 'আলোর শক্তি ইলেকট্রনকে বাঁধন থেকে ছাড়িয়ে দেয়, তাতেই বিদ্যুৎ চলে।' },
      { ask: 'অন্ধকারে সিলিকন কি বিদ্যুৎ চালায়?', at: [0, 0.08], yes: 'প্রায় না! এই "কখনো হ্যাঁ, কখনো না" গুণটাই চিপের সুইচ বানায়।' },
    ],
    build(k) {
      const pts: [number, number][] = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) pts.push([-1.6 + c * 0.6, 0.7 + r * 0.6]);
      k.box(mat('#4a5570'), 3.2, 1.9, 0.12, [-0.4, 1.3, -0.2]);
      pts.forEach(([x, y]) => k.ball(CPK.Si!, 0.17, [x, y, 0]));
      for (const [x, y] of pts) { if (x < 0.7) link(k, '#cfd5e0', 0.03, [x, y, 0], [x + 0.6, y, 0]); if (y < 1.8) link(k, '#cfd5e0', 0.03, [x, y, 0], [x, y + 0.6, 0]); }
      const els = k.swarm('#ffe66b', 22, 0.05, 'ball', { emissive: '#ffcf2a', emissiveIntensity: 0.9 });
      const sun = k.ball(glow('#ffd24a'), 0.3, [-2.3, 2.75, 0.3]); const rays = Array.from({ length: 4 }, (_, i) => link(k, glow('#ffe27a', 0.5), 0.03, [-2.1, 2.55 - i * 0.05, 0.3], [-1.6 + i * 0.6, 1.95, 0.1]));
      k.tube('#d98a4e', [[1.0, 1.3, 0], [1.45, 1.3, 0], [1.6, 0.6, 0]], 0.03); k.tube('#d98a4e', [[-1.9, 1.3, 0], [-2.2, 1.0, 0], [-1.0, 0.2, 0.3], [1.6, 0.2, 0.3], [1.75, 0.4, 0]], 0.03);
      const b = bulb(k, [1.65, 0.4, 0], 1.2);
      elTile(k, 'Si', 14, [1.65, 2.3, 0]);
      return {
        update(p, t) {
          sun.scale.setScalar(Math.max(0.05, p * 1.2)); rays.forEach((r, i) => { r.visible = p > 0.1 + i * 0.15; });
          b.set(ramp(p, 0.2, 0.9));
          const free = Math.round(22 * ramp(p, 0.08, 0.95));
          for (let i = 0; i < 22; i++) {
            if (i < free) { const u = (t * (0.3 + p * 0.5) + hr(i)) % 1; els.put(i, -1.7 + u * 2.7, 0.7 + Math.floor(hr(i, 1) * 3) * 0.6 + 0.3 + Math.sin(t * 5 + i) * 0.04, 0.1); }
            else { const [x, y] = pts[i % 15]!; els.put(i, x + 0.3, y + (i >= 15 ? 0.3 : 0), 0.08); }
          }
          els.done();
        },
      };
    },
  },

  'ক্লোরিন': {
    ctl: 'পানিতে কতটুকু ক্লোরিন', ends: ['একটুও না', 'অনেক বেশি'], start: 0.05,
    say: (p) => p < 0.15 ? 'ক্লোরিন নেই। সুইমিং পুলের পানিতে জীবাণু বেড়েই চলেছে।'
      : p < 0.4 ? 'অল্প ক্লোরিন দিতেই জীবাণু মরতে শুরু করল।'
      : p < 0.72 ? 'ঠিক পরিমাণ! জীবাণু নেই, সাঁতার নিরাপদ। হালকা একটা গন্ধ আছে, এই যা।'
      : 'বেশি হয়ে গেছে! ক্লোরিন বিষাক্ত, বেশি হলে চোখ জ্বালা করে। মাপমতোই দিতে হয়।',
    goals: [
      { ask: 'জীবাণু মারো, কিন্তু সাঁতারুর চোখ যেন না জ্বলে।', at: [0.4, 0.72], yes: 'অল্প ক্লোরিন জীবাণু মারে। ঠিক মাপটাই দরকার।' },
      { ask: 'বেশি দিলে কী হয়, দেখো।', at: [0.82, 1], yes: 'ক্লোরিন আসলে বিষাক্ত গ্যাস। বেশি হলে মানুষেরও ক্ষতি।' },
    ],
    build(k) {
      k.box('#d9dde3', 4, 0.9, 1.9, [0, 0.45, 0]);
      const waterM = mat('#3fb0e0', { transparent: true, opacity: 0.55 }); k.box(waterM, 3.7, 0.05, 1.6, [0, 0.88, 0]);
      const swim = k.person({ shirt: '#f0b429', scale: 0.8 }, [0.9, 0.3, 0]);
      const germs = k.swarm('#57c84a', 30, 0.08, 'ball', { emissive: '#2a8a1f', emissiveIntensity: 0.4 });
      const bottle = k.group(() => { k.rod('#f2f5fa', 0.2, 0.5, [0, 0.25, 0]); k.rod('#5fd35a', 0.12, 0.12, [0, 0.56, 0]); }, [-1.5, 0.9, -0.5]);
      const drops = k.swarm('#c8f07a', 6, 0.05, 'drop');
      elTile(k, 'Cl', 17, [-1.5, 1.95, -0.5]);
      return {
        update(p, t) {
          const kill = ramp(p, 0.1, 0.42); waterM.color.copy(mixc('#3fb0e0', '#9ed89a', ramp(p, 0.65, 1)));
          for (let i = 0; i < 30; i++) { const dead = hr(i, 7) < kill; germs.put(i, -1.6 + hr(i) * 3.2 + Math.sin(t * 2 + i) * 0.08, 0.9 + Math.sin(t * 3 + i * 2) * 0.03, -0.7 + hr(i, 1) * 1.4, dead ? 0 : 1 + Math.sin(t * 6 + i) * 0.15); }
          germs.done();
          swim.mood(p > 0.75 ? -0.8 : p > 0.4 ? 0.9 : 0); swim.arms(p > 0.75 ? 1.9 : 1, p > 0.75 ? 1.9 : 1);
          bottle.rotation.z = -0.4 - p * 0.6;
          for (let i = 0; i < 6; i++) { const u = (t * 1.2 + i / 6) % 1; drops.put(i, -1.25, 1.45 - u * 0.55, -0.5, p > 0.05 ? 1 : 0); } drops.done();
        },
      };
    },
  },

  'লোহা': {
    ctl: 'লোহায় কতটা কার্বন মেশালে', ends: ['একটুও না', 'অনেক'], start: 0,
    say: (p) => p < 0.08 ? 'খাঁটি লোহা তুলনায় নরম। মাঝখানে ভার ঝোলাতেই রড বেঁকে গেল।'
      : p < 0.68 ? 'সামান্য কার্বনের পরমাণু লোহার ফাঁকে বসে পরমাণুদের পিছলাতে দিচ্ছে না। এটাই ইস্পাত, শক্ত আর মজবুত!'
      : 'অনেক বেশি কার্বনে লোহা খুব শক্ত, কিন্তু ভঙ্গুর। বাঁকে না, হঠাৎ ভেঙে যায়!',
    goals: [
      { ask: 'এমন লোহা বানাও যা প্রায় বাঁকে না, আবার ভাঙেও না।', at: [0.2, 0.62], yes: 'অল্প কার্বনেই ইস্পাত। দালান আর ব্রিজে তাই ইস্পাত লাগে।' },
      { ask: 'এত কার্বন দাও যে রড ভেঙে যায়।', at: [0.75, 1], yes: 'বেশি কার্বনের লোহা ভঙ্গুর। শক্ত হলেই সব সময় ভালো নয়।' },
    ],
    build(k) {
      k.box('#4a5570', 4, 0.1, 1.4, [0, -0.05, 0]);
      for (const x of [-1.35, 1.35]) k.box('#8b95a8', 0.35, 1.1, 0.6, [x, 0.55, 0]);
      const rodM = metal('#9aa3b2', { roughness: 0.35 });
      const halves = [-1, 1].map((s) => k.group(() => { k.box(rodM, 1.6, 0.14, 0.2, [s * 0.8, 0, 0]); }, [0, 1.17, 0]));
      const weight = k.group(() => { k.box('#3b404c', 0.42, 0.42, 0.42, [0, -0.7, 0]); k.rod('#c6cede', 0.015, 0.5, [0, -0.25, 0]); }, [0, 1.17, 0]);
      const fe = k.swarm('#b9c0cc', 20, 0.12, 'ball', { metalness: 0.6, roughness: 0.3 }), c = k.swarm('#1a1d24', 10, 0.075);
      k.box('#1d2433', 1.6, 1.25, 0.04, [0, 2.45, -0.15]);
      const name = k.text('', 0.3, [0, 3.3, 0]);
      elTile(k, 'Fe', 26, [-1.75, 2.35, 0]);
      return {
        update(p, t) {
          const brittle = p > 0.7, sag = brittle ? 0 : lerp(0.5, 0.05, ramp(p, 0, 0.3)), snap = brittle ? ramp((t % 4) / 4, 0.02, 0.12) : 0;
          halves.forEach((h, i) => {
            const s = i ? 1 : -1;
            if (!brittle) { h.position.set(0, 1.17, 0); h.rotation.z = s * Math.atan(sag / 1.35); return; }
            // a snapped half swings down about its support
            const th = s * snap * 1.0, px = s * 1.35; h.rotation.z = th; h.position.set(px - Math.cos(th) * px, 1.17 - Math.sin(th) * px, 0);
          });
          weight.position.y = lerp(1.17 - sag, 0.83, snap); weight.rotation.z = snap * 0.3; name.set(p < 0.08 ? 'খাঁটি লোহা' : p < 0.68 ? 'ইস্পাত' : 'ঢালাই লোহা');
          for (let i = 0; i < 20; i++) fe.put(i, -0.6 + (i % 5) * 0.3, 2.0 + Math.floor(i / 5) * 0.28 + Math.sin(t * 8 + i) * 0.01, -0.1);
          fe.done();
          const nc = Math.round(10 * p);
          for (let i = 0; i < 10; i++) c.put(i, -0.45 + (i % 4) * 0.3, 2.14 + Math.floor(i / 4) * 0.28, 0.06, i < nc ? 1 : 0);
          c.done();
        },
      };
    },
  },

  'তামা': {
    ctl: 'কত বছর বাতাস আর বৃষ্টিতে', ends: ['নতুন', 'ত্রিশ বছর'], start: 0.1,
    say: (p) => { const y = Math.round(p * 30); return y < 2 ? 'নতুন তামা লালচে-বাদামি আর চকচকে।' : y < 10 ? `${num(y)} বছর পর তামা কালচে বাদামি। বাতাসের সঙ্গে ধীরে বিক্রিয়া চলছে।` : `${num(y)} বছর পর গায়ে সবুজ আস্তরণ! এটা তামার ধীর জারণের ফল, নিচের তামাকে ঢেকে রাখে।`; },
    goals: [
      { ask: 'তামার গায়ে সবুজ আস্তরণ পড়ুক।', at: [0.6, 1], yes: 'অনেক বছর বাতাস-বৃষ্টিতে তামা সবুজাভ হয়ে যায়। বিখ্যাত তামার মূর্তিও এভাবে সবুজ হয়েছে।' },
      { ask: 'একদম নতুন চকচকে তামা দেখাও।', at: [0, 0.05], yes: 'বিক্রিয়ার আগে তামা লালচে-বাদামি।' },
    ],
    build(k) {
      k.box('#6f9a4c', 4, 0.1, 1.5, [0, -0.05, 0]);
      const cu = mat('#d98a4e', { metalness: 0.7, roughness: 0.3 });
      k.lathe(cu, [[0, 0.02], [0.35, 0.02], [0.55, 0.3], [0.6, 0.6], [0.45, 0.95], [0.2, 1.1], [0.2, 1.3], [0.32, 1.38]], [-1.05, 0, 0]);
      k.group(() => { k.box('#d9cdb8', 1.2, 0.9, 1.0, [0, 0.45, 0]); k.lathe(cu, [[0.64, 0], [0.6, 0.2], [0.5, 0.4], [0.3, 0.56], [0.05, 0.64], [0, 0.66]], [0, 0.9, 0]); k.rod(cu, 0.03, 0.35, [0, 1.7, 0]); }, [0.75, 0, -0.1]);
      const coin = k.rod(cu, 0.22, 0.05, [-0.1, 0.03, 0.55]);
      const rain = k.swarm('#9fd6ff', 24, 0.03, 'drop', { transparent: true, opacity: 0.7 });
      const word = k.text('', 0.3, [0, 2.25, 0]);
      elTile(k, 'Cu', 29, [1.9, 0.5, 0.4], '#f6efe0', 0.5);
      void coin;
      return {
        update(p, t) {
          const y = p * 30; cu.color.copy(y < 8 ? mixc('#d98a4e', '#6b3f28', y / 8) : mixc('#6b3f28', '#5fbfa0', ramp(y, 8, 22)));
          cu.metalness = lerp(0.7, 0.05, ramp(y, 2, 20)); cu.roughness = lerp(0.3, 0.85, ramp(y, 2, 20));
          word.set(`${num(Math.round(y))} বছর`);
          for (let i = 0; i < 24; i++) { const u = (t * 1.3 + hr(i)) % 1; rain.put(i, -1.9 + hr(i, 1) * 3.6, 2.6 - u * 2.5, -0.6 + hr(i, 2) * 1.2, p > 0.03 ? 1 : 0); } rain.done();
        },
      };
    },
  },

  'দস্তা': {
    ctl: 'কত বছর বৃষ্টি পড়েছে', ends: ['নতুন', 'বিশ বছর'], start: 0.05,
    say: (p) => p < 0.1 ? 'দুটো টিনের পাতেই আঁচড়। বাঁয়েরটা খালি লোহা, ডানেরটায় দস্তার প্রলেপ।'
      : p < 0.6 ? 'খালি লোহায় মরিচা ছড়াচ্ছে। ডানে আঁচড়ের পাশের দস্তা নিজে ক্ষয় হয়ে লোহাকে বাঁচাচ্ছে।'
      : 'বিশ বছরেও প্রলেপ দেওয়া টিনে মরিচা নেই, শুধু দস্তা ঘোলাটে। এটাই গ্যালভানাইজেশন।',
    goals: [
      { ask: 'অনেক বছর পার করো। কোন টিনটা টিকে থাকে?', at: [0.7, 1], yes: 'দস্তা লোহার চেয়ে আগে বিক্রিয়া করে, তাই আঁচড় পড়লেও লোহা বাঁচে।' },
    ],
    build(k) {
      k.box('#6f9a4c', 4, 0.1, 1.5, [0, -0.05, 0]);
      const mk = (x: number, c: string) => { const m = mat(c, { metalness: 0.6, roughness: 0.35 }); k.group(() => { for (let i = 0; i < 6; i++) k.rod(m, 0.13, 1.5, [-0.55 + i * 0.22, 1.1, 0], [0, 0, 0]).scale.set(1, 1, 0.4); }, [x, 0, 0]); return m; };
      const ironM = mk(-1.0, '#8b95a8'), znM = mk(1.0, '#c9d3df');
      const rust = k.swarm('#a04a1c', 60, 0.06, 'box'), white = k.swarm('#eef1f5', 30, 0.05, 'box');
      for (const x of [-1, 1]) k.box('#2a2f3a', 0.04, 1.0, 0.05, [x, 1.1, 0.07], [0, 0, 0.35]);
      const rain = k.swarm('#9fd6ff', 24, 0.03, 'drop', { transparent: true, opacity: 0.7 });
      k.text('খালি লোহা', 0.24, [-1, 2.15, 0]); k.text('দস্তার প্রলেপ', 0.24, [1, 2.15, 0]);
      elTile(k, 'Zn', 30, [0, 2.35, 0], '#f6efe0', 0.5);
      return {
        update(p, t) {
          ironM.color.copy(mixc('#8b95a8', '#7a3a1a', ramp(p, 0.3, 1))); znM.color.copy(mixc('#c9d3df', '#a9b0ba', p));
          const nr = Math.round(60 * ramp(p, 0.08, 0.9));
          for (let i = 0; i < 60; i++) { const a = hr(i) * 2 - 1; rust.put(i, -1 + a * 0.35 * (0.3 + p) + (hr(i, 1) - 0.5) * 0.2, 1.1 + a * 0.5 + (hr(i, 2) - 0.5) * 0.3 * p, 0.07, i < nr ? 1 : 0); }
          rust.done();
          const nw = Math.round(30 * ramp(p, 0.1, 0.8));
          for (let i = 0; i < 30; i++) { const a = hr(i, 3) * 2 - 1; white.put(i, 1 + a * 0.35 + (hr(i, 4) < 0.5 ? -0.08 : 0.08), 1.1 + a * 0.5, 0.07, i < nw ? 1 : 0); }
          white.done();
          for (let i = 0; i < 24; i++) { const u = (t * 1.3 + hr(i)) % 1; rain.put(i, -1.9 + hr(i, 1) * 3.8, 2.6 - u * 2.5, 0.3, 1); } rain.done();
        },
      };
    },
  },

  'রুপা': {
    ctl: 'তারটা কী দিয়ে বানানো', ends: ['লোহা', 'রুপা'], start: 0, steps: 4,
    say: (p) => pick(p, [
      'লোহার তার বিদ্যুৎ চালায়, কিন্তু ভালো না। বাল্ব টিমটিম করছে।',
      'অ্যালুমিনিয়াম লোহার চেয়ে অনেক ভালো চালায়। বাল্ব বেশ জ্বলছে।',
      'তামা খুব ভালো পরিবাহী। ঘরের বিদ্যুতের তার তামারই।',
      'রুপা সব মৌলের মধ্যে সবচেয়ে ভালো পরিবাহী! তবে দামি বলে শুধু সূক্ষ্ম যন্ত্রে লাগে।',
    ]),
    goals: [
      { ask: 'কোন তারে বাল্ব সবচেয়ে উজ্জ্বল?', at: [0.95, 1], yes: 'রুপার ভেতর দিয়ে ইলেকট্রন সবচেয়ে সহজে চলে।' },
      { ask: 'রুপার প্রায় সমান ভালো, কিন্তু অনেক সস্তা। কোনটা?', at: [0.6, 0.7], yes: 'তামা প্রায় রুপার মতো চালায়, দামে অনেক কম। তাই তার বানাতে তামাই চলে।' },
    ],
    build(k) {
      k.box('#4a5570', 4, 0.1, 1.4, [0, -0.05, 0]);
      const batt = k.group(() => { k.rod('#2a2f3a', 0.25, 0.9, [0, 0.45, 0]); k.rod('#f0b429', 0.255, 0.3, [0, 0.75, 0]); k.rod(metal('#c6cede'), 0.08, 0.08, [0, 0.94, 0]); }, [-1.6, 0, 0]);
      const wireM = metal('#8b95a8');
      const path: V3[] = [[-1.6, 0.98, 0], [-1.6, 1.6, 0], [-0.8, 1.9, 0], [0.4, 1.9, 0], [1.4, 1.6, 0], [1.4, 1.1, 0]];
      k.tube(wireM, path, 0.05); k.tube(wireM, [[1.4, 0.35, 0], [1.4, 0.15, 0.2], [-1.3, 0.15, 0.2], [-1.6, 0.1, 0]], 0.05);
      const coil = k.tube(wireM, Array.from({ length: 40 }, (_, i) => [-0.6 + i * 0.03, 1.9 + Math.sin(i * 0.8) * 0.15, Math.cos(i * 0.8) * 0.15] as V3), 0.04);
      const b = bulb(k, [1.4, 0.3, 0], 1.3);
      const els = k.swarm('#ffe66b', 16, 0.04, 'ball', { emissive: '#ffcf2a', emissiveIntensity: 1 });
      const name = k.text('', 0.3, [-0.15, 2.5, 0]);
      const C = [10, 38, 60, 63], COL = ['#8b95a8', '#c9d0dc', '#d98a4e', '#eef1f6'], N = ['লোহা', 'অ্যালুমিনিয়াম', 'তামা', 'রুপা'];
      elTile(k, 'Ag', 47, [-0.1, 0.65, 0.2]);
      void batt; void coil;
      return {
        update(p, t) {
          const i = Math.round(p * 3), g = C[i]! / 63; wireM.color.set(COL[i]!); b.set(0.1 + g * 0.9); name.set(N[i]!);
          for (let j = 0; j < 16; j++) { const u = (t * g * 0.5 + j / 16) % 1, s = u * (path.length - 1), a = Math.floor(s), f = s - a, A = path[a]!, B = path[Math.min(a + 1, path.length - 1)]!; els.put(j, lerp(A[0], B[0], f), lerp(A[1], B[1], f), 0.06); }
          els.done();
        },
      };
    },
  },

  'সোনা': {
    ctl: 'কতবার হাতুড়ি পেটালে', ends: ['একবারও না', 'হাজারবার'], start: 0, tap: 'হাতুড়ি মারো',
    say: (p) => p < 0.08 ? 'একটা ছোট্ট সোনার মুদ্রা। সোনা খুবই নরম আর নমনীয়।'
      : p < 0.6 ? 'যত পেটাও, সোনা ততই পাতলা আর চওড়া হয়। ভাঙে না, ফাটেও না।'
      : 'এত পাতলা যে আলো একটু একটু গলে যায়! একটা মুদ্রা থেকেই এক বর্গমিটারের বেশি পাত হয়।',
    goals: [
      { ask: 'মুদ্রাটা পিটিয়ে এক বর্গমিটারের চৌকোনা ছাড়িয়ে যাও।', at: [0.85, 1], yes: 'সোনা এত নমনীয় যে অতি পাতলা পাত হয়ে বিশাল জায়গা ঢেকে ফেলে।' },
    ],
    eye: 42,
    build(k) {
      k.box('#3b404c', 4.2, 0.1, 2.4, [0, -0.05, 0]);
      const sq = k.group(() => { for (const [x, z, r] of [[0, -1.05, 0], [0, 1.05, 0], [-1.05, 0, 1], [1.05, 0, 1]] as const) k.box(glow('#57e4a0', 0.8), 2.1, 0.012, 0.03, [x, 0.01, z], [0, r * Math.PI / 2, 0]); });
      const au = mat('#e7b731', { metalness: 0.85, roughness: 0.22, transparent: true, opacity: 1 });
      const leaf = k.rod(au, 1, 1, [0, 0.03, 0]);
      const ham = k.group(() => { k.box('#59657c', 0.5, 0.3, 0.3, [0, 0, 0]); k.rod('#8c5a34', 0.05, 1.2, [0.5, 0.0, 0], [0, 0, Math.PI / 2]); }, [0, 1.3, 0.2]);
      k.text('১ বর্গমিটার', 0.24, [0, 0.35, 1.25], '#9dffcb');
      elTile(k, 'Au', 79, [1.75, 0.45, -0.9]);
      void sq;
      let hit = 0;
      return {
        update(p, t, dt) {
          hit = Math.max(0, hit - dt * 3); const swing = Math.max(hit, p > 0.02 && p < 0.99 ? Math.max(0, Math.sin(t * 5)) * 0.6 : 0);
          const r = lerp(0.25, 1.35, Math.pow(p, 0.8)), th = 0.06 * Math.pow(0.25 / r, 2);
          leaf.scale.set(r, Math.max(0.004, th), r); leaf.position.y = Math.max(0.004, th) / 2 + 0.005;
          au.opacity = lerp(1, 0.8, ramp(p, 0.7, 1));
          ham.position.y = 0.25 + swing * 1.1; ham.position.x = Math.min(r * 0.6, 0.8);
        },
        poke() { hit = 1; },
      };
    },
  },

  'পারদ': {
    ctl: 'তাপমাত্রা', ends: ['-৬০°সে', '৬০°সে'], start: 0.65,
    say: (p) => { const T = Math.round(lerp(-60, 60, p)); return T < -39 ? `${num(T)}°সে: এত ঠান্ডায় পারদ জমে কঠিন। ফোঁটাগুলো আর গড়ায় না।` : T < 10 ? `${num(T)}°সে: পারদ তরল, ফোঁটাগুলো গোল হয়ে গড়াচ্ছে। একমাত্র ধাতু যা ঘরের তাপে তরল।` : `${num(T)}°সে: গরমে পারদ ফুলে থার্মোমিটারের নল বেয়ে উঠছে। তবে পারদ বিষাক্ত, ভাঙা থার্মোমিটার ছোঁবে না।`; },
    goals: [
      { ask: 'পারদকে জমিয়ে কঠিন করো।', at: [0, 0.15], yes: 'পারদ জমে প্রায় মাইনাস ৩৯ ডিগ্রিতে। তার উপরে সব সময় তরল।' },
      { ask: 'থার্মোমিটারের পারদ অনেক উঁচুতে তোলো।', at: [0.85, 1], yes: 'তাপে পারদ প্রসারিত হয়, তাই নলে উপরে ওঠে।' },
    ],
    build(k) {
      k.box('#8c5a34', 4, 0.12, 1.4, [0, -0.06, 0]);
      const hgM = mat('#d6dbe4', { metalness: 0.95, roughness: 0.08 });
      k.lathe('#e9edf4', [[0, 0.02], [0.8, 0.02], [0.88, 0.12], [0.9, 0.14]], [-0.8, 0, 0]);
      const beads = Array.from({ length: 7 }, (_, i) => k.ball(hgM, 0.08 + hr(i) * 0.08, [-0.8, 0.12, 0]));
      const tube = k.group(() => { k.box('#2a3350', 0.45, 2.4, 0.06, [0, 1.25, -0.08]); for (let i = 0; i <= 12; i++) k.box('#c9d2e2', i % 6 ? 0.08 : 0.16, 0.014, 0.01, [0.12, 0.35 + i * 0.16, -0.045]); k.rod(glass('#e8f4fb', 0.35), 0.06, 2.2, [0, 1.25, 0]); k.ball(hgM, 0.13, [0, 0.15, 0]); }, [1.2, 0, 0]);
      const col = k.rod(mat('#e8ecf2', { metalness: 0.9, roughness: 0.1, emissive: '#7f8899', emissiveIntensity: 0.4 }), 0.04, 1, [1.2, 0.5, 0]);
      const word = k.text('', 0.3, [1.2, 2.75, 0]);
      elTile(k, 'Hg', 80, [0.25, 1.6, -0.3]);
      void tube;
      return {
        update(p, t) {
          const T = lerp(-60, 60, p), solid = T < -39;
          hgM.roughness = solid ? 0.55 : 0.08; word.set(`${num(Math.round(T))}°সে`);
          beads.forEach((b, i) => { const a = i * 0.9 + (solid ? 0 : t * (0.6 + hr(i) * 0.6)), r = 0.25 + hr(i, 1) * 0.4; b.position.set(-0.8 + Math.cos(a) * r, 0.03 + b.scale.y * 0, Math.sin(a) * r); b.position.y = (0.08 + hr(i) * 0.08) * (solid ? 0.9 : 0.75); b.scale.y = solid ? 0.95 : 0.7; });
          const L = 0.25 + clamp((T + 60) / 120) * 1.8; col.scale.y = L; col.position.y = 0.2 + L / 2;
        },
      };
    },
  },

  'সিসা': {
    ctl: 'সিসার পাত কত পুরু', ends: ['কোনো পাত নেই', 'মোটা পাত'], start: 0,
    say: (p) => p < 0.05 ? 'পাত নেই। এক্স-রের অদৃশ্য রশ্মি সোজা পেছনের পর্দায় গিয়ে পড়ছে।'
      : p < 0.5 ? 'পাতলা সিসার পাতেই অনেক রশ্মি আটকে গেল। সিসা খুব ঘন, ভারী ধাতু।'
      : 'মোটা সিসা প্রায় সব রশ্মি আটকে দিল। তাই এক্স-রের সময় শরীর ঢাকতে সিসার অ্যাপ্রন পরানো হয়।',
    goals: [
      { ask: 'প্রায় সব এক্স-রে রশ্মি আটকাও।', at: [0.6, 1], yes: 'সিসার ঘন পরমাণু ক্ষতিকর রশ্মি শুষে নেয়।' },
    ],
    build(k) {
      k.box('#4a5570', 4.4, 0.1, 1.4, [0, -0.05, 0]);
      k.group(() => { k.box('#59657c', 0.7, 0.7, 0.7, [0, 0.35, 0]); k.cone('#3b404c', 0.25, 0.4, [0.5, 0.5, 0], [0, 0, -Math.PI / 2]); }, [-1.9, 0.8, 0]);
      k.rod('#59657c', 0.12, 0.8, [-1.9, 0.4, 0]);
      const sheet = k.box(mat('#6f7a8c', { metalness: 0.5, roughness: 0.5 }), 1, 1.6, 1.1, [0, 1.3, 0]);
      const screen = k.box(mat('#1d2433'), 0.08, 1.6, 1.1, [1.85, 1.3, 0]);
      const hits = k.swarm('#9dffcb', 40, 0.04, 'ball', { emissive: '#57e4a0', emissiveIntensity: 1 });
      const rays = k.swarm('#c9a0ff', 40, 0.045, 'ball', { emissive: '#9a6bff', emissiveIntensity: 1 });
      const word = k.text('', 0.28, [0.9, 2.45, 0]);
      elTile(k, 'Pb', 82, [0, 0.45, 0.75]);
      void screen;
      return {
        update(p, t) {
          const th = lerp(0.001, 0.4, p), pass = Math.exp(-p * 4.5);
          sheet.scale.x = th; sheet.visible = p > 0.01;
          let got = 0;
          for (let i = 0; i < 40; i++) {
            const u = (t * 0.6 + hr(i)) % 1, y = 1.3 + (hr(i, 1) - 0.5) * 1.3, z = (hr(i, 2) - 0.5) * 0.9, goes = hr(i, 3) < pass;
            const x = -1.3 + u * 3.1, stop = !goes && x > -th / 2;
            rays.put(i, stop ? -th / 2 - 0.02 : x, y, z, stop ? (u < 0.5 ? 1 : 0) : (x < 1.8 ? 1 : 0));
            if (goes) got++; hits.put(i, 1.8, y, z, goes ? 0.9 : 0);
          }
          rays.done(); hits.done(); word.set(`পর্দায় পৌঁছাল ${num(Math.round(pass * 100))}%`); void got;
        },
      };
    },
  },

  'ইউরেনিয়াম': {
    ctl: 'নিয়ন্ত্রণ দণ্ড কতটা তোলা', ends: ['পুরো ঢোকানো', 'অনেকটা তোলা'], start: 0.3,
    say: (p) => p < 0.1 ? 'দণ্ডগুলো নিউট্রন শুষে নিচ্ছে। ইউরেনিয়ামের পরমাণু প্রায় ভাঙছেই না, চুল্লি ঠান্ডা।'
      : p < 0.5 ? 'কিছু নিউট্রন ছাড়া পেল। ইউরেনিয়ামের পরমাণু ভেঙে তাপ দিচ্ছে, পানি গরম হচ্ছে।'
      : 'অনেক পরমাণু ভাঙছে, প্রচুর তাপ! বাষ্প টারবাইন ঘুরিয়ে বিদ্যুৎ বানাচ্ছে। দণ্ড দিয়েই এটা নিয়ন্ত্রণে রাখা হয়।',
    goals: [
      { ask: 'বাল্বটা জ্বালাও।', at: [0.5, 1], yes: 'পরমাণু ভাঙার তাপে পানি বাষ্প হয়, বাষ্প থেকে বিদ্যুৎ।' },
      { ask: 'এবার চুল্লি প্রায় থামিয়ে দাও।', at: [0, 0.08], yes: 'নিয়ন্ত্রণ দণ্ড নিউট্রন শুষে নেয়, তাই পরমাণু ভাঙা থেমে যায়।' },
    ],
    build(k) {
      k.box('#4a5570', 4.2, 0.1, 1.4, [0, -0.05, 0]);
      k.lathe(glass('#d8ecf6', 0.2), [[0, 0.02], [0.95, 0.02], [0.95, 1.9], [1.0, 1.95]], [-0.8, 0, 0]);
      const water = k.rod(mat('#3f9fd8', { transparent: true, opacity: 0.45 }), 0.92, 1.5, [-0.8, 0.78, 0]);
      for (let i = 0; i < 4; i++) k.rod('#6fbf5a', 0.09, 1.2, [-1.3 + i * 0.33, 0.7, 0.2]);
      const rods = Array.from({ length: 3 }, (_, i) => k.rod('#2a2f3a', 0.07, 1.3, [-1.14 + i * 0.33, 0.75, 0.2]));
      const flashes = k.swarm('#fff2b0', 20, 0.08, 'ball', { emissive: '#ffd24a', emissiveIntensity: 1.5 });
      const steam = k.swarm('#ffffff', 14, 0.1, 'ball', { transparent: true, opacity: 0.5 });
      k.tube('#8b95a8', [[-0.8, 1.95, 0], [-0.8, 2.3, 0], [0.6, 2.3, 0], [0.9, 1.7, 0]], 0.06);
      const turb = k.group(() => { for (let i = 0; i < 6; i++) k.box('#c6cede', 0.55, 0.08, 0.04, [0, 0, 0], [0, 0, i * Math.PI / 6]); }, [0.9, 1.4, 0.1]);
      k.rod('#59657c', 0.32, 0.2, [0.9, 1.4, -0.05], [Math.PI / 2, 0, 0]);
      k.tube('#d98a4e', [[0.9, 1.1, 0], [1.3, 0.5, 0], [1.75, 0.3, 0]], 0.03);
      const b = bulb(k, [1.75, 0.05, 0], 1.1);
      elTile(k, 'U', 92, [1.75, 2.2, 0]);
      return {
        update(p, t) {
          rods.forEach((r) => { r.position.y = 0.75 + p * 1.2; });
          const rate = ramp(p, 0.05, 0.9);
          for (let i = 0; i < 20; i++) { const u = (t * 2 + hr(i) * 3) % 1, on = hr(i, 1) < rate; flashes.put(i, -1.3 + (i % 4) * 0.33 + 0.08, 0.2 + hr(i, 2) * 1.1, 0.25, on && u < 0.35 ? (0.35 - u) * 4 : 0); }
          flashes.done();
          for (let i = 0; i < 14; i++) { const u = (t * 0.5 + i / 14) % 1; steam.put(i, -0.8 + Math.sin(i * 2) * 0.4, 1.55 + u * 0.5, 0, rate > 0.3 ? (1 - u) * rate : 0); } steam.done();
          turb.rotation.z -= rate * 0.15; b.set(ramp(p, 0.3, 0.9)); (water.material as { color: { set(c: string): void } }).color.set(rate > 0.5 ? '#6fb7e6' : '#3f9fd8');
        },
      };
    },
  },

  '… ১১৮টি মৌল': {
    ctl: 'সারণির কোন অংশ দেখছ', ends: ['ধাতু', 'ল্যাবে তৈরি'], start: 0, steps: 4,
    say: (p) => pick(p, [
      'বেশির ভাগ মৌলই ধাতু: লোহা, সোনা, তামা। এরা সারণির বাঁ দিক আর মাঝখান জুড়ে।',
      'অধাতুরা ডান দিকে: অক্সিজেন, ক্লোরিন, নাইট্রোজেন। আর বাঁয়ের কোণে হাইড্রোজেন।',
      'মাঝের সীমানায় কয়েকটা মৌলের দুই রকম গুণই আছে, যেমন সিলিকন।',
      'শেষের প্রায় ২৪টা মৌল প্রকৃতিতে নেই। বিজ্ঞানীরা বিশাল যন্ত্রে বানিয়েছেন, কিছু টেকে এক সেকেন্ডেরও কম।',
    ]),
    goals: [
      { ask: 'অধাতুগুলো সারণির কোন দিকে থাকে, খোঁজো।', at: [0.3, 0.37], yes: 'অধাতুরা মূলত ডান দিকে। একই কলামের মৌলের স্বভাবও কাছাকাছি।' },
      { ask: 'যে মৌলগুলো প্রকৃতিতে পাওয়া যায় না, সেগুলো দেখাও।', at: [0.95, 1], yes: 'এগুলো ল্যাবে তৈরি, খুব অস্থির।' },
    ],
    eye: 16,
    build(k) {
      const W = 0.21, cells = k.swarm('#ffffff', 118, W * 0.44, 'box', { roughness: 0.5 });
      const pos: V3[] = []; for (let z = 1; z <= 118; z++) { const [r, c] = cellOf(z); pos.push([-1.8 + (c - 1) * W, 2.9 - (r - 1) * W - (r > 7 ? 0.12 : 0), 0]); }
      const word = k.text('', 0.32, [0, 0.4, 0.2]);
      return {
        update(p, t) {
          const i = Math.round(p * 3);
          for (let z = 1; z <= 118; z++) {
            const kind = z >= 95 ? 3 : METALLOID.has(z) ? 2 : NONMETAL.has(z) ? 1 : 0, on = kind === i, P = pos[z - 1]!;
            cells.put(z - 1, P[0], P[1], on ? 0.12 + Math.sin(t * 3 + z) * 0.02 : 0, on ? 1.05 : 0.9);
            cells.tint(z - 1, on ? ['#f0b429', '#57e4a0', '#7fc8ff', '#ff8fb0'][i]! : '#3b4660');
          }
          cells.done(); word.set(['ধাতু', 'অধাতু', 'মাঝামাঝি', 'ল্যাবে তৈরি'][i]!);
        },
      };
    },
  },
};
export default scenes;
