/** জ্যামিতি: points, lines, angles, shapes, solids, area, perimeter and volume, each one seen being made. */
import { type CategoryScenes, clamp, lerp, ramp, bn, mat, glow, glass, metal, TAU, type V3 } from './kit';
import { many, slate, paint, write, stick, poly, fan, kid } from './math-parts';
import { BoxGeometry, CylinderGeometry, SphereGeometry, CircleGeometry, DoubleSide, MeshStandardMaterial } from 'three';

const deg = (r: number) => r * 180 / Math.PI;
const board = (k: Parameters<CategoryScenes[string]['build']>[0], w: number, h: number, y0 = 0.05) => k.box('#22304a', w, h, 0.05, [0, y0 + h / 2, -0.08]);
const chalk = (c: string) => mat(c, { emissive: c, emissiveIntensity: 0.35 });
const POLY = ['ত্রিভুজ', 'চতুর্ভুজ', 'পঞ্চভুজ', 'ষড়ভুজ', 'সপ্তভুজ', 'অষ্টভুজ', 'নবভুজ', 'দশভুজ'];

const scenes: CategoryScenes = {
  'বিন্দু': {
    ctl: 'কয়টা বিন্দু', ends: ['১', '৫'], start: 0, steps: 5,
    say: (p) => [
      'একটা বিন্দু শুধু একটা জায়গা দেখায়। এর কোনো দৈর্ঘ্য নেই, চওড়াও নেই।',
      'দুটো বিন্দু জুড়লে একটা রেখাংশ হয়।',
      'তিনটা বিন্দু (এক সরলরেখায় নয়) জুড়লে ত্রিভুজ: ৩টা রেখাংশ।',
      '৪টা বিন্দু, প্রতি জোড়া জুড়লে ৬টা রেখাংশ।',
      '৫টা বিন্দু, প্রতি জোড়া জুড়লে ১০টা রেখাংশ! সব আকৃতি শুরু হয় বিন্দু দিয়ে।',
    ][Math.round(p * 4)]!,
    goals: [
      { ask: 'একটা ত্রিভুজ বানাতে কমপক্ষে কয়টা বিন্দু লাগে?', at: [0.49, 0.51], yes: 'তিনটা বিন্দু জুড়লেই তিন বাহুর ত্রিভুজ।' },
      { ask: 'ঠিক ৬টা রেখাংশ টানা যায় কয়টা বিন্দুতে?', at: [0.74, 0.76], yes: '৪টা বিন্দুর প্রতি জোড়া: ৩ + ২ + ১ = ৬।' },
    ],
    build(k) {
      board(k, 3.8, 2.5);
      const P: [number, number][] = [[-1.2, 0.55], [1.15, 0.75], [0.0, 2.2], [-1.45, 1.75], [1.35, 1.95]];
      const dots = P.map(([x, y]) => k.ball(chalk('#ff6b5e'), 0.075, [x, y, 0]));
      const lines: { s: ReturnType<typeof stick>; a: number; b: number }[] = [];
      for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) { const s = stick(k, chalk('#ffffff'), 0.018); s.between([P[a]![0], P[a]![1], 0], [P[b]![0], P[b]![1], 0]); lines.push({ s, a, b }); }
      const tri = poly(k, mat('#57e4a0', { transparent: true, opacity: 0.35, side: DoubleSide }), 3); tri.set([P[0]!, P[1]!, P[2]!], -0.02);
      const pencil = k.group(() => { k.rod('#f0b429', 0.06, 0.9, [0, 0.55, 0]); k.cone('#e9c9a0', 0.06, 0.14, [0, 0.07, 0], [Math.PI, 0, 0]); k.cone('#333', 0.02, 0.04, [0, 0.02, 0], [Math.PI, 0, 0]); }, [0, 0, 0.1]);
      pencil.rotation.z = -0.5;
      const count = slate(k, '১টা বিন্দু', 1.9, 0.42, [0, 2.85, 0], '#ffd24a');
      let s = 9, prev = -1;
      return (p, _t, dt) => {
        const n = Math.round(p * 4) + 1; if (n !== prev) { prev = n; s = 0; count.set(`${bn(n)}টা বিন্দু, ${bn(n * (n - 1) / 2)}টা রেখাংশ`); }
        s += dt;
        dots.forEach((d, i) => { d.visible = i < n; d.scale.setScalar(i === n - 1 ? ramp(s, 0, 0.3) : 1); });
        lines.forEach((l) => { l.s.visible = l.b < n; l.s.scale.x = l.s.scale.z = l.b === n - 1 ? ramp(s, 0.3, 0.7) : 1; });
        tri.visible = n === 3;
        const [x, y] = P[n - 1]!; pencil.position.set(x + 0.02, y - 0.0, 0.12);
      };
    },
  },

  'রেখা': {
    ctl: 'দ্বিতীয় রেখার হেলানো', ends: ['খুব হেলানো', 'একদম সোজা'], start: 0.1,
    say: (p) => {
      const th = p > 0.95 ? 0 : 50 * (1 - p), x = th ? -1.3 + 1.2 / Math.tan(th * Math.PI / 180) : Infinity;
      return th === 0 ? 'এবার রেখা দুটো সমান্তরাল: যত দূরেই যাক, কখনো মিলবে না। রেললাইনের মতো।'
        : x > 1.9 ? 'মিলনবিন্দু বোর্ডের বাইরে চলে গেছে। কিন্তু রেখা তো দুই দিকেই চলতে থাকে, দূরে গিয়ে মিলবেই।'
        : 'রেখা দুটো এক বিন্দুতে ছেদ করেছে। হেলানো কমালে মিলনবিন্দু দূরে সরে যায়।';
    },
    goals: [
      { ask: 'এমনভাবে ঘোরাও যাতে রেখা দুটো কখনোই না মেলে।', at: [0.951, 1], yes: 'যে দুই রেখা কখনো মেলে না, তারা সমান্তরাল।' },
      { ask: 'এবার রেখা দুটো যেন লাল পতাকার কাছে মেলে।', at: [0.12, 0.17], yes: 'হেলানো বদলালেই ছেদবিন্দু সরে যায়।' },
    ],
    build(k) {
      board(k, 4.2, 2.5);
      const Y = 0.8, P: V3 = [-1.3, 2.0, 0];
      const A = stick(k, chalk('#8fd0ff'), 0.03); A.between([-1.95, Y, 0], [1.95, Y, 0]);
      for (const s of [-1, 1]) k.cone(chalk('#8fd0ff'), 0.07, 0.18, [s * 2.0, Y, 0], [0, 0, -s * Math.PI / 2]);
      const B = stick(k, chalk('#ffd24a'), 0.03), tips = [k.cone(chalk('#ffd24a'), 0.07, 0.18), k.cone(chalk('#ffd24a'), 0.07, 0.18)];
      k.ball(chalk('#ffd24a'), 0.06, P);
      k.group(() => { k.rod('#e8e8ee', 0.015, 0.5, [0, 0.25, 0]); k.shape('#ff6b5e', [[0, 0.5], [0.25, 0.42], [0, 0.33]], 0.02); }, [0, Y, 0.05]);
      const hit = k.ball(glow('#57e4a0'), 0.09), far = k.text('দূরে মিলবে', 0.26, [1.5, 1.35, 0.1], '#57e4a0');
      return (p, t) => {
        const th = p > 0.95 ? 0 : (50 * (1 - p)) * Math.PI / 180, d: V3 = [Math.cos(th), -Math.sin(th), 0];
        const a: V3 = [P[0] - d[0] * 0.65, P[1] - d[1] * 0.65, 0], b: V3 = [P[0] + d[0] * 2.4, P[1] + d[1] * 2.4, 0];
        B.between(a, b);
        tips[0]!.position.set(...a); tips[0]!.quaternion.copy(B.quaternion); tips[0]!.rotateZ(Math.PI);
        tips[1]!.position.set(...b); tips[1]!.quaternion.copy(B.quaternion);
        const x = th ? P[0] + (P[1] - Y) / Math.tan(th) : 99;
        hit.visible = x < 1.9; hit.position.set(x, Y, 0.03); hit.scale.setScalar(1 + Math.sin(t * 6) * 0.15);
        far.visible = th > 0 && x >= 1.9;
      };
    },
  },

  'কোণ': {
    ctl: 'বাহু কতটা খুলবে', ends: ['০°', '৩৬০°'], start: 0.125, steps: 25,
    say: (p) => {
      const a = Math.round(p * 24) * 15;
      return a === 0 ? '০°: দুই বাহু একসাথে, কোনো ফাঁক নেই।'
        : a < 90 ? `${bn(a)}°: সমকোণের চেয়ে ছোট, তাই সূক্ষ্মকোণ।`
        : a === 90 ? '৯০°: সমকোণ! খাতার কোনা বা দেয়াল আর মেঝের কোণ।'
        : a < 180 ? `${bn(a)}°: সমকোণের চেয়ে বড়, সরলকোণের চেয়ে ছোট, তাই স্থূলকোণ।`
        : a === 180 ? '১৮০°: দুই বাহু এক সোজা রেখায়। এটা সরলকোণ।'
        : a < 360 ? `${bn(a)}°: সরলকোণের চেয়ে বড়, প্রবৃদ্ধ কোণ।`
        : '৩৬০°: পুরো এক পাক! ঘড়ির কাঁটা একবার ঘুরে আসে ঠিক এতটা।';
    },
    goals: [
      { ask: 'ঠিক খাতার কোনার মতো একটা সমকোণ বানাও।', at: [0.24, 0.26], yes: 'সমকোণ মানে ৯০°, পূর্ণ পাকের চার ভাগের এক ভাগ।' },
      { ask: 'বাহু দুটো খুলে একটা সোজা লাঠির মতো করো।', at: [0.49, 0.51], yes: 'সরলরেখায় কোণ ১৮০°, দুটো সমকোণের সমান।' },
    ],
    build(k) {
      board(k, 3.6, 2.6);
      const O: [number, number] = [0, 1.3], L = 1.1;
      const sector = fan(k, mat('#57e4a0', { transparent: true, opacity: 0.55, side: DoubleSide }), 48);
      const A = stick(k, metal('#d5dbe5'), 0.045), B = stick(k, metal('#ffd24a'), 0.045);
      A.between([O[0], O[1], 0.04], [O[0] + L, O[1], 0.04]); k.ball(metal('#8c96aa'), 0.08, [O[0], O[1], 0.05]);
      const sq = k.box(chalk('#ffd24a'), 0.22, 0.22, 0.01, [0.11, 1.41, 0.02]);
      const tag = k.text('৪৫°', 0.32, [1.1, 2.3, 0.1], '#ffd24a');
      const C = (a: number) => a < 90 ? '#57e4a0' : a === 90 ? '#ffd24a' : a < 180 ? '#f0a24a' : a === 180 ? '#8fd0ff' : a < 360 ? '#b58cf0' : '#ff6b5e';
      let cur = 45;
      return (p, _t, dt) => {
        const want = Math.round(p * 24) * 15; cur += (want - cur) * Math.min(1, dt * 8 || 1); if (Math.abs(cur - want) < 0.3) cur = want;
        const r = cur * Math.PI / 180;
        B.between([O[0], O[1], 0.05], [O[0] + Math.cos(r) * L, O[1] + Math.sin(r) * L, 0.05]);
        sector.set(O[0], O[1], 0.75, 0, Math.max(0.001, r), 0.01); (sector.material as MeshStandardMaterial).color.set(C(want));
        sq.visible = want === 90;
        tag.set(`${bn(want)}°`);
      };
    },
  },

  'ত্রিভুজ': {
    ctl: 'চূড়াটা কোথায়', ends: ['বাঁয়ে', 'ডানে'], start: 0.05,
    say: (p) => {
      const t = triAngles(p), s = `${bn(t.a)}° + ${bn(t.b)}° + ${bn(t.c)}° = ১৮০°।`;
      return t.kind === 'eq' ? `${s} তিন কোণ সমান, তাই তিন বাহুও সমান: সমবাহু ত্রিভুজ।`
        : t.kind === 'right' ? `${s} একটা কোণ সমকোণ: সমকোণী ত্রিভুজ।`
        : `${s} আকার যেমনই হোক, তিন কোণ পাশাপাশি বসালে একটা সরলরেখা হয়।`;
    },
    goals: [
      { ask: 'তিনটা কোণ সমান করো। প্রতিটা কত ডিগ্রি হলো?', at: [0.47, 0.53], yes: '১৮০ ÷ ৩ = ৬০। তিন কোণই ৬০°।' },
      { ask: 'এবার ডান দিকের কোণটা সমকোণ বানাও।', at: [0.797, 0.845], yes: 'একটা কোণ ৯০° হলে বাকি দুটো মিলে ৯০°।' },
    ],
    build(k) {
      board(k, 4.3, 2.4);
      const fill = poly(k, mat('#3a4f78', { side: DoubleSide }), 3), E = [stick(k, chalk('#ffffff'), 0.025), stick(k, chalk('#ffffff'), 0.025), stick(k, chalk('#ffffff'), 0.025)];
      const col = ['#ff6b5e', '#57e4a0', '#ffd24a'];
      const at = col.map((c) => fan(k, mat(c, { side: DoubleSide }), 20)), torn = col.map((c) => fan(k, mat(c, { side: DoubleSide }), 20));
      const base = stick(k, chalk('#ffffff'), 0.02); base.between([0.55, 0.5, 0], [2.05, 0.5, 0]);
      const sum = slate(k, '', 2.6, 0.42, [0, 2.75, 0], '#ffd24a');
      return (p) => {
        const t = triAngles(p), A: [number, number] = [-1.9, 0.5], B: [number, number] = [-0.1, 0.5], C: [number, number] = [t.cx, 0.5 + 1.8 * Math.sqrt(3) / 2];
        fill.set([A, B, C], 0.0);
        E[0]!.between([A[0], A[1], 0.02], [B[0], B[1], 0.02]); E[1]!.between([B[0], B[1], 0.02], [C[0], C[1], 0.02]); E[2]!.between([C[0], C[1], 0.02], [A[0], A[1], 0.02]);
        const ang = (P: number[], Q: number[]) => Math.atan2(Q[1]! - P[1]!, Q[0]! - P[0]!);
        const aA = ang(A, B), aA2 = ang(A, C), aB = ang(B, C), aB2 = ang(B, A), aC = ang(C, A), aC2 = ang(C, B);
        at[0]!.set(A[0], A[1], 0.32, aA, aA2, 0.03); at[1]!.set(B[0], B[1], 0.32, aB, aB2 < aB ? aB2 + TAU : aB2, 0.03);
        at[2]!.set(C[0], C[1], 0.32, aC, aC2 >= aC ? aC2 : aC2 + TAU, 0.03);
        const ra = (t.ra), rb = t.rb, Q: [number, number] = [1.3, 0.5];
        torn[0]!.set(Q[0], Q[1], 0.62, Math.PI - ra, Math.PI, 0.01);
        torn[2]!.set(Q[0], Q[1], 0.62, rb, Math.PI - ra, 0.01);
        torn[1]!.set(Q[0], Q[1], 0.62, 0, rb, 0.01);
        sum.set(`${bn(t.a)}° + ${bn(t.b)}° + ${bn(t.c)}° = ১৮০°`);
      };
    },
  },

  'চতুর্ভুজ': {
    ctl: 'কোন চতুর্ভুজ', ends: ['বর্গ', 'ঘুড়ি'], start: 0, steps: 6,
    say: (p) => {
      const i = Math.round(p * 5), q = QUADS[i]!, a = quadAngles(q.pts);
      return `${q.name}: ${q.say} কোণগুলো ${a.map(bn).join(' + ')} = ৩৬০°।`;
    },
    goals: [
      { ask: 'চার বাহু সমান, কিন্তু একটা কোণও সমকোণ নয়। কোনটা?', at: [0.39, 0.41], yes: 'রম্বসের চার বাহু সমান, কিন্তু কোণ হেলানো।' },
      { ask: 'চার কোণই সমকোণ, কিন্তু চার বাহু সমান নয়।', at: [0.19, 0.21], yes: 'আয়তের বিপরীত বাহু সমান, সব কোণ ৯০°।' },
    ],
    build(k) {
      board(k, 3.6, 2.4);
      const t1 = poly(k, mat('#3f8fd0', { side: DoubleSide }), 3), t2 = poly(k, mat('#2fa08c', { side: DoubleSide }), 3);
      const E = [0, 1, 2, 3].map(() => stick(k, chalk('#ffffff'), 0.035)), diag = stick(k, chalk('#ffd24a'), 0.015);
      const sq = [0, 1, 2, 3].map(() => k.box(chalk('#ffd24a'), 0.16, 0.16, 0.01));
      const name = slate(k, 'বর্গ', 1.4, 0.42, [0, 2.75, 0], '#ffd24a');
      const cur: [number, number][] = QUADS[0]!.pts.map((v) => [...v] as [number, number]);
      let prev = -1;
      return (p, _t, dt) => {
        const i = Math.round(p * 5), q = QUADS[i]!; if (i !== prev) { prev = i; name.set(q.name); }
        cur.forEach((v, j) => { v[0] += (q.pts[j]![0] - v[0]) * Math.min(1, dt * 7 || 1); v[1] += (q.pts[j]![1] - v[1]) * Math.min(1, dt * 7 || 1); });
        t1.set([cur[0]!, cur[1]!, cur[2]!]); t2.set([cur[0]!, cur[2]!, cur[3]!]);
        const lens = cur.map((v, j) => Math.hypot(cur[(j + 1) % 4]![0] - v[0], cur[(j + 1) % 4]![1] - v[1]));
        E.forEach((e, j) => {
          const a = cur[j]!, b = cur[(j + 1) % 4]!; e.between([a[0], a[1], 0.03], [b[0], b[1], 0.03]);
          const same = lens.filter((L) => Math.abs(L - lens[j]!) < 0.03).length;
          (e.material as MeshStandardMaterial).color.set(same === 4 ? '#ffd24a' : same >= 2 ? (Math.abs(lens[j]! - Math.max(...lens)) < 0.03 ? '#ff8f86' : '#8fd0ff') : '#ffffff');
        });
        diag.between([cur[0]![0], cur[0]![1], 0.035], [cur[2]![0], cur[2]![1], 0.035]);
        const angs = quadAngles(cur);
        sq.forEach((b, j) => {
          const v = cur[j]!, n1 = cur[(j + 1) % 4]!, n0 = cur[(j + 3) % 4]!; b.visible = angs[j] === 90;
          const u1 = [n1[0] - v[0], n1[1] - v[1]], u0 = [n0[0] - v[0], n0[1] - v[1]], l1 = Math.hypot(u1[0]!, u1[1]!), l0 = Math.hypot(u0[0]!, u0[1]!);
          b.position.set(v[0] + (u1[0]! / l1 + u0[0]! / l0) * 0.09, v[1] + (u1[1]! / l1 + u0[1]! / l0) * 0.09, 0.02);
        });
      };
    },
  },

  'বৃত্ত': {
    ctl: 'চাকা কত বড়', ends: ['ছোট', 'বড়'], start: 0.5, tap: 'আবার গড়াও', eye: 26,
    say: (p) => {
      const r = lerp(0.25, 0.6, p), d = r * 20, c = Math.PI * d;
      return `ব্যাস ${bn(d.toFixed(1))} সেমি, এক পাকে পথ ${bn(c.toFixed(1))} সেমি। পরিধি ÷ ব্যাস = ৩.১৪${p < 0.2 ? ', ছোট চাকাতেও!' : p > 0.8 ? ', বড় চাকাতেও!' : ', এটাই π।'}`;
    },
    goals: [
      { ask: 'সবচেয়ে বড় চাকা নাও। পরিধিতে কয়টা ব্যাস আঁটে?', at: [0.9, 1], yes: 'তিনটা ব্যাস আর একটু বেশি: প্রায় ৩.১৪ গুণ।' },
      { ask: 'এবার সবচেয়ে ছোট চাকা। সংখ্যাটা কি বদলাল?', at: [0, 0.1], yes: 'না! সব বৃত্তে পরিধি ÷ ব্যাস = π, প্রায় ৩.১৪।' },
    ],
    build(k) {
      const X0 = -2.0;
      k.box('#5b6a86', 4.3, 0.06, 0.7, [0.1, 0.03, 0]);
      const track = k.box(chalk('#ffd24a'), 1, 0.012, 0.08, [0, 0.066, 0.15]);
      const wheel = k.group(() => {
        k.ring('#2b3550', 1, 0.07, [0, 0, 0], [0, 0, 0]); k.rod(metal('#c6cede'), 0.08, 0.16, [0, 0, 0], [Math.PI / 2, 0, 0]);
        for (let i = 0; i < 8; i++) k.box(metal('#c6cede'), 0.02, 1, 0.02, [0, 0, 0], [0, 0, i * Math.PI / 8]);
        k.ball(chalk('#ff6b5e'), 0.1, [0, -1, 0.06]);
      });
      const dia = [0, 1, 2].map((i) => k.box(i % 2 ? '#3f8fd0' : '#8fd0ff', 1, 0.05, 0.12, [0, 0.09, 0.5])), bit = k.box('#ff6b5e', 1, 0.05, 0.12, [0, 0.09, 0.5]);
      const dline = stick(k, chalk('#3f8fd0'), 0.02);
      const ratio = slate(k, 'পরিধি ÷ ব্যাস = ৩.১৪', 2.6, 0.42, [0, 2.0, -0.5], '#ffd24a');
      void ratio;
      let s = 0;
      return {
        update(p, _t, dt) {
          const r = lerp(0.25, 0.6, p), C = TAU * r; s += dt;
          const u = ramp(s % 4.2, 0.3, 3.3), dist = u * C;
          wheel.scale.set(r, r, 1); wheel.position.set(X0 + dist, r + 0.07, 0.15); wheel.rotation.z = -dist / r;
          track.scale.x = Math.max(0.001, dist); track.position.x = X0 + dist / 2;
          dia.forEach((b, i) => { b.scale.x = 2 * r - 0.02; b.position.x = X0 + 2 * r * i + r; });
          bit.scale.x = (Math.PI - 3) * 2 * r; bit.position.x = X0 + 6 * r + bit.scale.x / 2;
          const a = wheel.rotation.z; dline.between([wheel.position.x - Math.cos(a) * r, wheel.position.y - Math.sin(a) * r, 0.22], [wheel.position.x + Math.cos(a) * r, wheel.position.y + Math.sin(a) * r, 0.22]);
        },
        poke() { s = 0; },
      };
    },
  },

  'বহুভুজ': {
    ctl: 'কয়টা বাহু', ends: ['৩', '১০'], start: 0, steps: 8,
    say: (p) => {
      const n = Math.round(p * 7) + 3;
      return `${bn(n)} বাহু: ${POLY[n - 3]}। এক কোণা থেকে ভাগ করলে ${bn(n - 2)}টা ত্রিভুজ, মোট কোণ ${bn(n - 2)} × ১৮০° = ${bn((n - 2) * 180)}°।`;
    },
    goals: [
      { ask: 'মৌচাকের প্রতিটা ঘরের আকারটা বানাও।', at: [0.42, 0.44], yes: 'মৌচাকের ঘর ষড়ভুজ: ৬ বাহু, ভেতরে ৪টা ত্রিভুজ।' },
      { ask: 'এক কোণা থেকে ভাগ করলে ঠিক ৬টা ত্রিভুজ হয় কোনটায়?', at: [0.71, 0.72], yes: 'বাহু থেকে ২ বাদ: ৮ − ২ = ৬। অষ্টভুজ।' },
    ],
    build(k) {
      board(k, 3.6, 2.6);
      const T = Array.from({ length: 8 }, (_, i) => poly(k, mat(i % 2 ? '#3f8fd0' : '#2fa08c', { side: DoubleSide }), 3));
      const E = Array.from({ length: 10 }, () => stick(k, chalk('#ffffff'), 0.03)), D = Array.from({ length: 7 }, () => stick(k, chalk('#ffd24a'), 0.014));
      const name = slate(k, 'ত্রিভুজ', 1.6, 0.42, [0, 2.95, 0], '#ffd24a');
      const tag = k.text('', 0.28, [1.35, 0.35, 0.1], '#ffd24a');
      return (p) => {
        const n = Math.round(p * 7) + 3, R = 1.05, c: [number, number] = [0, 1.35];
        const v = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + Math.PI / n + i * TAU / n; return [c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R] as [number, number]; });
        T.forEach((t, i) => { t.visible = i < n - 2; if (i < n - 2) t.set([v[0]!, v[i + 1]!, v[i + 2]!]); });
        E.forEach((e, i) => { e.visible = i < n; if (i < n) e.between([...v[i]!, 0.02] as V3, [...v[(i + 1) % n]!, 0.02] as V3); });
        D.forEach((d, i) => { d.visible = i < n - 3; if (i < n - 3) d.between([...v[0]!, 0.03] as V3, [...v[i + 2]!, 0.03] as V3); });
        name.set(POLY[n - 3]!); tag.set(`${bn(n - 2)}টা ত্রিভুজ`);
      };
    },
  },

  'প্রতিসাম্য': {
    ctl: 'কোন আকৃতি', ends: ['আয়ত', 'বৃত্ত'], start: 0, steps: 5,
    say: (p) => [
      'আয়ত: লম্বালম্বি আর আড়াআড়ি, দুটো প্রতিসাম্য রেখা। ভাঁজ করলে দুই পাশ মিলে যায়।',
      'সমবাহু ত্রিভুজ: প্রতিটা কোণা থেকে উল্টো বাহুর মাঝ বরাবর, তিনটা প্রতিসাম্য রেখা।',
      'বর্গ: দুটো মাঝ বরাবর আর দুটো কোনাকুনি, মোট চারটা প্রতিসাম্য রেখা।',
      'পাঁচকোনা তারা: প্রতিটা কোণা দিয়ে একটা করে, পাঁচটা প্রতিসাম্য রেখা।',
      'বৃত্ত: যেকোনো ব্যাস বরাবর ভাঁজ করলেই মিলে যায়। প্রতিসাম্য রেখা অসংখ্য!',
    ][Math.round(p * 4)]!,
    goals: [
      { ask: 'চারটা প্রতিসাম্য রেখা আছে কোন আকৃতিতে?', at: [0.49, 0.51], yes: 'বর্গের দুটো মাঝ বরাবর, দুটো কোনাকুনি।' },
      { ask: 'কোনটাকে যেকোনো দিকে ভাঁজ করলেও দুই পাশ মেলে?', at: [0.99, 1], yes: 'বৃত্তের প্রতিটা ব্যাসই প্রতিসাম্য রেখা।' },
    ],
    build(k) {
      board(k, 3.4, 2.6);
      const C: [number, number] = [0, 1.35], kinds = SYM.map((sh) => {
        const half = sh.half();
        const g = k.group((gg) => {
          k.shape('#3f8fd0', sh.full(), 0.04, [0, 0, 0]);
          const fold = k.group(() => { k.shape(mat('#ffd24a', { transparent: true, opacity: 0.85 }), half, 0.03, [0, 0, -0.045]); });
          const lines = sh.lines.map((a) => { const l = k.box(glow('#ffffff', 0.9), 2.6, 0.025, 0.01, [0, 0, 0.07], [0, 0, a]); return l; });
          gg.userData.fold = fold; gg.userData.lines = lines;
        }, [C[0], C[1], 0]);
        return g;
      });
      const count = k.text('', 0.3, [1.35, 2.55, 0.1], '#ffd24a');
      return (p, t) => {
        const i = Math.round(p * 4);
        kinds.forEach((g, j) => { g.visible = j === i; });
        const g = kinds[i]!, u = (t % 3) / 3, f = ramp(u, 0.15, 0.5) * (1 - ramp(u, 0.75, 0.98));
        (g.userData.fold as ReturnType<typeof k.group>).rotation.y = -f * Math.PI;
        (g.userData.lines as ReturnType<typeof k.box>[]).forEach((l, j) => { l.scale.y = j === 0 ? 2 : 1; });
        count.set(i === 4 ? 'অসংখ্য রেখা' : `${bn(SYM[i]!.lines.length)}টা রেখা`);
      };
    },
  },

  'ঘনক': {
    ctl: 'বাক্সটা কতটা খুলবে', ends: ['বন্ধ', 'পুরো খোলা'], start: 0.5, eye: 38,
    say: (p) => p < 0.05 ? 'বন্ধ ঘনক: ৬টা তল, ১২টা ধার, ৮টা কোণা। সবুজ বিন্দুগুলো গোনো!'
      : p > 0.95 ? 'পুরো খোলা: ছয়টা সমান বর্গ। এই নকশা ভাঁজ করলেই আবার ঘনক।'
      : 'ঘনকের প্রতিটা তল একই মাপের বর্গ। খুলতে থাকো, ছয়টাই দেখা যাবে।',
    goals: [
      { ask: 'বাক্সটা পুরো খুলে ছয়টা বর্গ পাশাপাশি বিছাও।', at: [0.951, 1], yes: 'ঘনকের ৬টা তল, প্রতিটা সমান বর্গ।' },
      { ask: 'এবার পুরো বন্ধ করো। কয়টা কোণা দেখা যায়?', at: [0, 0.049], yes: 'ঘনকের ৮টা কোণা (শীর্ষবিন্দু), ১২টা ধার।' },
    ],
    build(k) {
      const S = 0.9, T = 0.03, cols = ['#e5484d', '#3f8fd0', '#2fa08c', '#f0b429', '#8a5cd6', '#e9873a'];
      const pip = (n: number) => (g: CanvasRenderingContext2D, W: number, H: number) => {
        const P: Record<number, [number, number][]> = { 1: [[0.5, 0.5]], 2: [[0.28, 0.28], [0.72, 0.72]], 3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]], 4: [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]], 5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]], 6: [[0.28, 0.22], [0.72, 0.22], [0.28, 0.5], [0.72, 0.5], [0.28, 0.78], [0.72, 0.78]] };
        g.fillStyle = '#ffffff'; for (const [x, y] of P[n]!) { g.beginPath(); g.arc(x * W, y * H, W * 0.09, 0, TAU); g.fill(); }
      };
      const face = (n: number, dims: V3, pos: V3, prot: V3) => {
        k.box(cols[n - 1]!, ...dims, pos);
        const off = 0.02, nrm: V3 = dims[0] < 0.05 ? [1, 0, 0] : dims[1] < 0.05 ? [0, 1, 0] : [0, 0, 1];
        for (const s of [-1, 1]) paint(k, S * 0.9, S * 0.9, pip(n), [pos[0] + nrm[0] * s * off, pos[1] + nrm[1] * s * off, pos[2] + nrm[2] * s * off], prot, 128);
      };
      face(1, [S, T, S], [0, T / 2, 0], [-Math.PI / 2, 0, 0]);
      const front = k.group(() => face(2, [S, S, T], [0, S / 2, 0], [0, 0, 0]), [0, 0, S / 2]);
      const right = k.group(() => face(3, [T, S, S], [0, S / 2, 0], [0, Math.PI / 2, 0]), [S / 2, 0, 0]);
      const left = k.group(() => face(4, [T, S, S], [0, S / 2, 0], [0, Math.PI / 2, 0]), [-S / 2, 0, 0]);
      let top!: ReturnType<typeof k.group>;
      const back = k.group(() => { face(5, [S, S, T], [0, S / 2, 0], [0, 0, 0]); top = k.group(() => face(6, [S, T, S], [0, 0, S / 2], [-Math.PI / 2, 0, 0]), [0, S, 0]); }, [0, 0, -S / 2]);
      const corners: ReturnType<typeof k.ball>[] = [];
      for (const x of [-1, 1]) for (const y of [0, 1]) for (const z of [-1, 1]) corners.push(k.ball(glow('#57e4a0'), 0.06, [x * S / 2, y * S, z * S / 2]));
      const tag = k.text('৮ কোণা', 0.3, [0, 1.45, 0], '#57e4a0');
      return (p, t) => {
        const a = (p < 0.05 ? 0 : p > 0.95 ? 1 : (p - 0.05) / 0.9) * Math.PI / 2;
        front.rotation.x = a; back.rotation.x = -a; right.rotation.z = -a; left.rotation.z = a; top.rotation.x = -a;
        const shut = p < 0.05; corners.forEach((c) => { c.visible = shut; c.scale.setScalar(1 + Math.sin(t * 5) * 0.15); }); tag.visible = shut;
      };
    },
  },

  'গোলক': {
    ctl: 'অর্ধবৃত্ত কতটা ঘুরল', ends: ['শুরু', 'পুরো এক পাক'], start: 0.1, eye: 20,
    say: (p) => p > 0.95 ? 'পুরো এক পাক: গোলক তৈরি! কেন্দ্র থেকে পৃষ্ঠের সব বিন্দু সমান দূরে।'
      : Math.abs(p - 0.475) < 0.026 ? 'অর্ধেক পাক: অর্ধেক গোলক, ঠিক একটা বাটির মতো।'
      : p < 0.1 ? 'একটা অর্ধবৃত্ত, ব্যাস বরাবর খাড়া দাঁড়িয়ে। এবার ঘোরাও।'
      : 'অর্ধবৃত্ত ঘুরতে ঘুরতে পেছনে একটা গোল খোলস রেখে যাচ্ছে।',
    goals: [
      { ask: 'অর্ধবৃত্তকে পুরো এক পাক ঘুরিয়ে গোলক বানাও।', at: [0.951, 1], yes: 'বৃত্ত ২ডি-র গোল, গোলক ৩ডি-র গোল।' },
      { ask: 'অর্ধেক পাক ঘোরালে কী তৈরি হয়?', at: [0.45, 0.5], yes: 'অর্ধেক পাকে অর্ধগোলক: বাটি বা গম্বুজের আকার।' },
    ],
    build(k) {
      const R = 0.95, Y = 1.1;
      k.rod(metal('#8c96aa'), 0.025, 2.6, [0, Y, 0]); k.rod('#5b6a86', 0.5, 0.06, [0, 0.03, 0]);
      const wedges = Array.from({ length: 24 }, (_, i) => k.mesh(new SphereGeometry(R, 3, 18, Math.PI + i * TAU / 24, TAU / 24), mat(i % 2 ? '#f0a24a' : '#e9873a', { side: DoubleSide }), [0, Y, 0]));
      const half = k.mesh(new CircleGeometry(R, 40, -Math.PI / 2, Math.PI), mat('#3f8fd0', { side: DoubleSide, transparent: true, opacity: 0.9 }), [0, Y, 0]);
      const radii = Array.from({ length: 6 }, (_, i) => { const s = stick(k, chalk('#ffd24a'), 0.015); const a = i * TAU / 6, e = (i % 3 - 1) * 0.6; s.between([0, Y, 0], [Math.cos(a) * Math.cos(e) * R, Y + Math.sin(e) * R, -Math.sin(a) * Math.cos(e) * R]); return s; });
      return (p) => {
        const phi = p > 0.95 ? TAU : Math.abs(p - 0.475) < 0.026 ? Math.PI : clamp(p / 0.95) * TAU; half.rotation.y = phi;
        wedges.forEach((w, i) => { w.visible = (i + 1) * TAU / 24 <= phi + 1e-6 || (i * TAU / 24 < phi); });
        radii.forEach((r) => { r.visible = p > 0.95; });
      };
    },
  },

  'সিলিন্ডার': {
    ctl: 'কয়টা কয়েন সাজাবে', ends: ['১', '২০'], start: 2 / 19, steps: 20,
    say: (p) => {
      const n = Math.round(p * 19) + 1;
      return n === 12 ? '১২টা কয়েন: ক্যানের সমান উঁচু। ভূমি একই, উচ্চতা একই, তাই আয়তনও সমান।'
        : `${bn(n)}টা একই কয়েন: গোল ভূমি × উচ্চতা = সিলিন্ডার। আয়তন ১টা কয়েনের ${bn(n)} গুণ।`;
    },
    goals: [
      { ask: 'কয়েনের সিলিন্ডারকে ক্যানের সমান উঁচু করো।', at: [0.57, 0.59], yes: 'একই ভূমি, একই উচ্চতা: একই আয়তন।' },
      { ask: 'এবার ক্যানের ঠিক অর্ধেক উঁচু করো।', at: [0.255, 0.27], yes: 'উচ্চতা অর্ধেক হলে আয়তনও অর্ধেক: ৬টা কয়েন।' },
    ],
    build(k) {
      const R = 0.5, T = 0.08;
      const coins = many(k, new CylinderGeometry(R, R, T * 0.92, 40), metal('#c9ccd3', { roughness: 0.35 }), 20);
      k.rod(mat('#c0473e'), R, T * 12, [1.3, T * 6, 0]); k.rod(metal('#d5dbe5'), R * 0.98, 0.02, [1.3, T * 12 + 0.01, 0]);
      paint(k, 0.9, 0.5, (g, W, H) => { write(g, 'ক্যান', W / 2, H / 2, H * 0.5, '#ffffff'); }, [1.3, T * 6, R + 0.01]);
      const base = k.ring(glow('#57e4a0'), R + 0.02, 0.02, [-0.5, 0.01, 0]);
      void base;
      const hArrow = stick(k, chalk('#ffd24a'), 0.02), lvl = k.box(glow('#ffffff', 0.5), 3.0, 0.01, 0.01, [0.4, T * 12, -0.55]);
      void lvl;
      const tag = k.text('৩টা', 0.3, [-1.4, 1, 0], '#ffd24a');
      return (p, t) => {
        const n = Math.round(p * 19) + 1;
        for (let i = 0; i < 20; i++) coins.put(i, -0.5 + Math.sin(i * 2.1) * 0.012, T / 2 + i * T, Math.cos(i * 1.7) * 0.012, i < n ? 1 : 0, i * 0.7);
        coins.done();
        hArrow.between([-1.15, 0, 0], [-1.15, n * T, 0]); tag.set(`${bn(n)}টা`); tag.position.y = n * T / 2 + 0.1; void t;
      };
    },
  },

  'ক্ষেত্রফল': {
    ctl: 'ঘর কত মিটার লম্বা', ends: ['১', '৮'], start: 1 / 7, steps: 8, eye: 52, tap: 'কোনাকুনি কাটো',
    say: (p) => {
      const L = Math.round(p * 7) + 1;
      return L === 5 ? '৫ মিটার × ৩ মিটার = ১৫ বর্গমিটার। ১৫টা এক মিটারের টাইল।'
        : `${bn(L)} × ৩ = ${bn(3 * L)} বর্গমিটার। দৈর্ঘ্য × প্রস্থ = ক্ষেত্রফল, প্রতিটা টাইল ১ বর্গমিটার।`;
    },
    goals: [
      { ask: '৫ মিটার লম্বা, ৩ মিটার চওড়া ঘরে কয়টা টাইল লাগে?', at: [0.56, 0.58], yes: '৫ × ৩ = ১৫ বর্গমিটার।' },
      { ask: 'হাতে ২৪টা টাইল। ঘর কত লম্বা হলে সব ঠিক বসে যাবে?', at: [0.99, 1], yes: '৮ × ৩ = ২৪, তাই ৮ মিটার।' },
    ],
    build(k) {
      const S = 0.42, X0 = -1.68, Z0 = -0.63;
      const tiles = many(k, new BoxGeometry(S * 0.94, 0.05, S * 0.94), '#ffffff', 24);
      const walls = [k.box('#8c96aa', 1, 0.3, 0.05), k.box('#8c96aa', 1, 0.3, 0.05), k.box('#8c96aa', 0.05, 0.3, 3 * S + 0.05)];
      const diag = stick(k, chalk('#ff6b5e'), 0.02);
      const sum = slate(k, '২ × ৩ = ৬', 1.6, 0.42, [0, 0.21, -1.25], '#ffd24a');
      const W = k.text('৩ মি', 0.26, [X0 - 0.45, 0.1, 0], '#8fd0ff'), Lt = k.text('২ মি', 0.26, [0, 0.1, 0.95], '#8fd0ff');
      void W;
      let s = 9, prev = -1, cut = 0;
      return {
        update(p, _t, dt) {
          const L = Math.round(p * 7) + 1; if (L !== prev) { prev = L; s = 0; }
          s += dt; cut = Math.max(0, cut - dt);
          sum.set(cut > 0 ? `ত্রিভুজ = ${bn(3 * L)} ÷ ২ = ${bn(1.5 * L)}` : `${bn(L)} × ৩ = ${bn(3 * L)}`);
          for (let i = 0; i < 24; i++) {
            const c = Math.floor(i / 3), r = i % 3, on = c < L, a = on ? ramp(s, i * 0.03, i * 0.03 + 0.2) : 0;
            const x = X0 + (c + 0.5) * S, z = Z0 + (r + 0.5) * S;
            const below = (c + 0.5) / L > 1 - (r + 0.5) / 3;
            tiles.put(i, x, 0.03 + (1 - a) * 0.4, z, on ? 1 : 0); tiles.tint(i, cut > 0 && !below ? '#6b7a95' : (c + r) % 2 ? '#e9c9a0' : '#d4a373');
          }
          tiles.done();
          walls[0]!.scale.x = L * S; walls[0]!.position.set(X0 + L * S / 2, 0.15, Z0 - 0.03); walls[1]!.scale.x = L * S; walls[1]!.position.set(X0 + L * S / 2, 0.15, Z0 + 3 * S + 0.03);
          walls[2]!.position.set(X0 + L * S + 0.03, 0.15, Z0 + 1.5 * S);
          diag.between([X0, 0.07, Z0 + 3 * S], [X0 + L * S, 0.07, Z0]); diag.visible = cut > 0;
          Lt.set(`${bn(L)} মি`); Lt.position.set(X0 + L * S / 2, 0.1, Z0 + 3 * S + 0.3);
        },
        poke() { cut = 3; },
      };
    },
  },

  'পরিসীমা': {
    ctl: '১২টা টাইল কীভাবে সাজাবে', ends: ['১ × ১২', '৩ × ৪'], start: 0.5, steps: 3, eye: 48,
    say: (p) => {
      const [w, l] = SHAPES12[Math.round(p * 2)]!, P = 2 * (w + l);
      return `${bn(w)} × ${bn(l)}: ক্ষেত্রফল ১২, কিন্তু চারপাশে বেড়া ২ × (${bn(w)} + ${bn(l)}) = ${bn(P)} মিটার।${w === 3 ? ' সবচেয়ে কম!' : w === 1 ? ' সবচেয়ে বেশি!' : ''}`;
    },
    goals: [
      { ask: 'একই ১২টা টাইল। কোন আকারে সবচেয়ে কম বেড়া লাগে?', at: [0.99, 1], yes: 'বর্গের কাছাকাছি আকারে পরিসীমা সবচেয়ে কম: ১৪ মিটার।' },
      { ask: 'এবার সবচেয়ে বেশি বেড়া লাগে এমন আকার বানাও।', at: [0, 0.01], yes: 'লম্বা সরু আকারে পরিসীমা সবচেয়ে বেশি: ২৬ মিটার।' },
    ],
    build(k) {
      const S = 0.3;
      const tiles = many(k, new BoxGeometry(S * 0.94, 0.04, S * 0.94), '#ffffff', 12);
      const posts = many(k, new CylinderGeometry(0.022, 0.022, 0.22, 8), '#8a5a34', 26);
      const rails = [0, 1, 2, 3].map(() => k.box('#c08a4a', 1, 0.03, 0.03));
      const ant = k.group(() => { k.ball('#20242e', 0.05, [0, 0.05, 0]); k.ball('#20242e', 0.04, [0.07, 0.05, 0]); k.ball('#20242e', 0.045, [-0.08, 0.05, 0]); });
      const sum = slate(k, '', 3.4, 0.5, [0, 0.25, -1.3], '#ffd24a');
      return (p, t) => {
        const [w, l] = SHAPES12[Math.round(p * 2)]!, W = l * S, D = w * S, x0 = -W / 2, z0 = -D / 2;
        for (let i = 0; i < 12; i++) { const c = i % l, r = Math.floor(i / l); tiles.put(i, x0 + (c + 0.5) * S, 0.02, z0 + (r + 0.5) * S, 1); tiles.tint(i, (c + r) % 2 ? '#9cc84a' : '#7cb342'); }
        tiles.done();
        const per = 2 * (w + l), pt = (u: number): [number, number] => { u = ((u % per) + per) % per; if (u < l) return [x0 + u * S, z0 + D]; u -= l; if (u < w) return [x0 + W, z0 + D - u * S]; u -= w; if (u < l) return [x0 + W - u * S, z0]; u -= l; return [x0, z0 + u * S]; };
        for (let i = 0; i < 26; i++) { const [x, z] = pt(i); posts.put(i, x, 0.11, z, i < per ? 1 : 0); }
        posts.done();
        const e: [number, number, number, number][] = [[x0, z0, W, 0], [x0, z0 + D, W, 0], [x0, z0, 0, D], [x0 + W, z0, 0, D]];
        rails.forEach((r, i) => { const [x, z, a, b] = e[i]!; r.scale.set(Math.max(0.03, a) / 1, 1, 1); r.position.set(x + a / 2, 0.17, z + b / 2); r.rotation.y = b ? Math.PI / 2 : 0; r.scale.x = Math.max(a, b); });
        const u = (t * 1.6) % per, [ax, az] = pt(u), [bx, bz] = pt(u + 0.1); ant.position.set(ax, 0.02, az); ant.rotation.y = -Math.atan2(bz - az, bx - ax);
        sum.set(`পরিসীমা ${bn(per)} মিটার, ক্ষেত্রফল ১২`);
      };
    },
  },

  'আয়তন': {
    ctl: 'কয় তলা ঘনক', ends: ['০', '৫'], start: 0.2, steps: 6, eye: 24,
    say: (p) => {
      const h = Math.round(p * 5);
      return h === 0 ? 'উচ্চতা ০: কাগজের মতো পাতলা। ক্ষেত্রফল আছে, কিন্তু আয়তন প্রায় শূন্য!'
        : `৪ × ৩ × ${bn(h)} = ${bn(12 * h)}টা ঘনক। প্রতি তলায় ১২টা, তাই আয়তন = দৈর্ঘ্য × প্রস্থ × উচ্চতা।`;
    },
    goals: [
      { ask: '৩৬টা ঘনক ধরে, এমন বাক্স বানাও।', at: [0.59, 0.61], yes: '৪ × ৩ × ৩ = ৩৬।' },
      { ask: 'কাগজের মতো পাতলা হলে আয়তন কত?', at: [0, 0.01], yes: 'উচ্চতা না থাকলে ভেতরে কিছু ধরে না: আয়তন ০।' },
    ],
    build(k) {
      const S = 0.36;
      k.box(glass('#cfe0f2', 0.12), 4 * S + 0.06, 5 * S + 0.04, 3 * S + 0.06, [0, 5 * S / 2 + 0.02, 0]);
      const sheet = k.box('#fdf6e3', 4 * S, 0.01, 3 * S, [0, 0.01, 0]);
      const cubes = many(k, new BoxGeometry(S * 0.93, S * 0.93, S * 0.93), '#ffffff', 60);
      const sum = slate(k, '৪ × ৩ × ১ = ১২', 2.0, 0.42, [0, 2.3, 0], '#ffd24a');
      let s = 9, prev = -1;
      return (p, _t, dt) => {
        const h = Math.round(p * 5); if (h !== prev) { prev = h; s = 0; sum.set(h ? `৪ × ৩ × ${bn(h)} = ${bn(12 * h)}` : '৪ × ৩ × ০ = ০'); }
        s += dt;
        for (let i = 0; i < 60; i++) {
          const lay = Math.floor(i / 12), j = i % 12, c = j % 4, r = Math.floor(j / 4), on = lay < h, a = on ? ramp(s, j * 0.02 + (lay === h - 1 ? 0 : -1), j * 0.02 + 0.25) : 0;
          cubes.put(i, (c - 1.5) * S, (lay + 0.5) * S + 0.02 + (1 - a) * 0.6, (r - 1) * S, on ? 1 : 0); cubes.tint(i, lay % 2 ? '#3f8fd0' : '#8fd0ff');
        }
        cubes.done(); sheet.visible = h === 0;
      };
    },
  },
};

/* ---------- helpers for the shapes above ---------- */
function triAngles(p: number) {
  let cx = lerp(-2.4, 0.4, p); let kind = '';
  if (Math.abs(cx + 1.0) < 0.085) { cx = -1.0; kind = 'eq'; }
  if (Math.abs(cx + 0.1) < 0.07) { cx = -0.1; kind = 'right'; }
  if (Math.abs(cx + 1.9) < 0.04) { cx = -1.9; kind = 'right'; }
  const h = 1.8 * Math.sqrt(3) / 2, ra = Math.atan2(h, cx + 1.9), rb = Math.atan2(h, -0.1 - cx);
  const a = Math.round(deg(ra)), b = Math.round(deg(rb));
  return { cx, kind, ra, rb, a, b, c: 180 - a - b };
}
const QUADS: { name: string; say: string; pts: [number, number][] }[] = [
  { name: 'বর্গ', say: 'চার বাহু সমান, চার কোণ সমকোণ।', pts: [[-0.8, 0.45], [0.8, 0.45], [0.8, 2.05], [-0.8, 2.05]] },
  { name: 'আয়ত', say: 'বিপরীত বাহু সমান, চার কোণ সমকোণ।', pts: [[-1.25, 0.6], [1.25, 0.6], [1.25, 1.9], [-1.25, 1.9]] },
  { name: 'রম্বস', say: 'চার বাহু সমান, কিন্তু কোণ হেলানো।', pts: [[-1.2, 0.55], [0.4, 0.55], [1.2, 0.55 + 0.8 * Math.sqrt(3)], [-0.4, 0.55 + 0.8 * Math.sqrt(3)]] },
  { name: 'সামান্তরিক', say: 'বিপরীত বাহু সমান আর সমান্তরাল।', pts: [[-1.35, 0.6], [0.85, 0.6], [1.35, 1.9], [-0.85, 1.9]] },
  { name: 'ট্রাপিজিয়াম', say: 'শুধু এক জোড়া বাহু সমান্তরাল।', pts: [[-1.35, 0.6], [1.35, 0.6], [0.65, 1.9], [-0.65, 1.9]] },
  { name: 'ঘুড়ি', say: 'পাশাপাশি দুই জোড়া বাহু সমান।', pts: [[0, 0.35], [0.85, 1.45], [0, 2.2], [-0.85, 1.45]] },
];
function quadAngles(pts: [number, number][]): number[] {
  const raw = pts.map((v, j) => {
    const a = pts[(j + 3) % 4]!, b = pts[(j + 1) % 4]!, u = [a[0] - v[0], a[1] - v[1]], w = [b[0] - v[0], b[1] - v[1]];
    return deg(Math.acos(clamp((u[0]! * w[0]! + u[1]! * w[1]!) / (Math.hypot(u[0]!, u[1]!) * Math.hypot(w[0]!, w[1]!)), -1, 1)));
  });
  const r = raw.slice(0, 3).map(Math.round); return [...r, 360 - r[0]! - r[1]! - r[2]!];
}
const SHAPES12: [number, number][] = [[1, 12], [2, 6], [3, 4]];
const star = (R: number, r: number) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q] as [number, number]; });
const SYM: { full(): [number, number][]; half(): [number, number][]; lines: number[] }[] = [
  { full: () => [[-1.1, -0.65], [1.1, -0.65], [1.1, 0.65], [-1.1, 0.65]], half: () => [[0, -0.65], [-1.1, -0.65], [-1.1, 0.65], [0, 0.65]].map(([x, y]) => [-x!, y!] as [number, number]), lines: [Math.PI / 2, 0] },
  { full: () => [[-1, -0.577], [1, -0.577], [0, 1.155]], half: () => [[0, -0.577], [1, -0.577], [0, 1.155]], lines: [Math.PI / 2, Math.PI / 6, -Math.PI / 6] },
  { full: () => [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]], half: () => [[0, -0.8], [0.8, -0.8], [0.8, 0.8], [0, 0.8]], lines: [Math.PI / 2, 0, Math.PI / 4, -Math.PI / 4] },
  { full: () => star(1.1, 0.45), half: () => { const s = star(1.1, 0.45); return [[0, 1.1], ...s.slice(6, 10).reverse(), [0, -0.45]] as [number, number][]; }, lines: [0, 1, 2, 3, 4].map((i) => Math.PI / 2 + i * Math.PI / 5) },
  { full: () => Array.from({ length: 48 }, (_, i) => [Math.cos(i * TAU / 48) * 0.95, Math.sin(i * TAU / 48) * 0.95] as [number, number]), half: () => Array.from({ length: 25 }, (_, i) => [Math.cos(-Math.PI / 2 + i * Math.PI / 24) * 0.95, Math.sin(-Math.PI / 2 + i * Math.PI / 24) * 0.95] as [number, number]), lines: Array.from({ length: 12 }, (_, i) => i * Math.PI / 12) },
];
export default scenes;
