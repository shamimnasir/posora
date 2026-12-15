/** আলো: eleven experiments, every ray computed: straight lines, equal angles, Snell's law, the mirror and lens formulas. */
import { MeshBasicMaterial, AdditiveBlending, CylinderGeometry, Color } from 'three';
import { type CategoryScenes, type V3, clamp, lerp, pick, num, mat, metal, glass, glow, mixc, TAU } from './kit';
import { beam, bulb } from './physics-parts';

const D = Math.PI / 180;
const circle = (r: number, n = 18, cx = 0, cy = 0): [number, number][] => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * TAU) * r, cy + Math.sin(i / n * TAU) * r]);
const TREE: [number, number][] = [[-0.05, 0], [0.05, 0], [0.05, 0.18], [0.24, 0.18], [0.1, 0.4], [0.18, 0.4], [0, 0.72], [-0.18, 0.4], [-0.1, 0.4], [-0.24, 0.18], [-0.05, 0.18]];

const scenes: CategoryScenes = {
  'সরলরেখায় চলা': {
    ctl: 'মাঝের কার্ড কত উঁচু', ends: ['নিচে', 'উপরে'], start: 0.1, tap: 'বাতি নিভিয়ে জ্বালো',
    say: (p) => { const dy = Math.abs(p - 0.5) * 1.2; return dy < 0.05 ? 'তিনটে ছিদ্র এক সরলরেখায়! আলো সোজা চলে পর্দায় পৌঁছাল।'
      : dy < 0.18 ? 'প্রায় হয়ে এসেছে! মাঝের ছিদ্র রেখা থেকে সামান্য সরে আছে, আলো আটকে যাচ্ছে।'
      : 'মাঝের ছিদ্র সরলরেখা থেকে সরে গেছে। আলো বেঁকে ঢুকতে পারে না, কার্ডেই আটকে যায়।'; },
    goals: [
      { ask: 'আলো যেন শেষের পর্দা পর্যন্ত পৌঁছায়।', at: [0.46, 0.54], yes: 'তিনটে ছিদ্র এক সরলরেখায় এলে তবেই আলো পার হয়, কারণ আলো বাঁকে না।' },
      { ask: 'মাঝের কার্ড একদম নিচে নামাও। আলো কোথায় থামে?', at: [0, 0.08], yes: 'আলো সোজা গিয়ে মাঝের কার্ডে ধাক্কা খায়, ঘুরে ছিদ্র খুঁজে নিতে পারে না।' },
    ],
    build(k) {
      const Y = 1.1, hole = circle(0.08, 16, 0, 0);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let g2: any = null;
      const g = k.group(() => {
        k.box('#56637c', 4.2, 0.08, 1.2, [0, -0.04, 0]);
        k.rod('#4a5263', 0.04, Y - 0.15, [-1.9, (Y - 0.15) / 2, 0]); const lamp = bulb(k, [-1.9, Y - 0.2, 0], 0.9); lamp.set(1); lamp.rotation.z = -Math.PI / 2; lamp.position.set(-2.05, Y, 0);
        const card = (x: number) => k.group(() => { k.shape('#e9e2d0', [[-0.45, -0.55], [0.45, -0.55], [0.45, 0.55], [-0.45, 0.55]], 0.04, [0, 0, 0], [0, Math.PI / 2, 0], false, hole); }, [x, Y, 0]);
        for (const x of [-1.0, 1.0]) { card(x); k.box('#6f5a44', 0.06, Y - 0.55, 0.06, [x, (Y - 0.55) / 2, 0]); }
        const mid = card(0); const stick = k.box('#6f5a44', 0.06, 1, 0.06, [0, 0, 0]);
        k.box('#f4f6fb', 0.04, 1.4, 1.1, [1.95, 1.0, 0]); const spot = k.disc(glow('#fff1a0'), 0.1, [1.92, Y, 0], [0, -Math.PI / 2, 0]);
        const b1 = beam(k, '#ffe9a0', 0.04, 0.85), b2 = beam(k, '#ffe9a0', 0.04, 0.85), stopSpot = k.disc(glow('#fff1a0'), 0.09, [-0.03, Y, 0], [0, -Math.PI / 2, 0]);
        g2 = { mid, stick, spot, b1, b2, stopSpot };
      });
      g.rotation.y = 0.62;
      let off = 0;
      return {
        update(p, _t, dt) {
          off = Math.max(0, off - dt); const on = off <= 0;
          const dy = (p - 0.5) * 1.2, through = Math.abs(dy) < 0.06 && on;
          g2.mid.position.y = Y + dy; g2.stick.scale.y = Math.max(0.05, Y + dy - 0.55); g2.stick.position.y = (Y + dy - 0.55) / 2;
          g2.b1.put([-1.9, Y, 0], [-0.03, Y, 0]); g2.b1.visible = on;
          g2.b2.put([0.03, Y, 0], [1.92, Y, 0]); g2.b2.visible = through;
          g2.spot.visible = through; g2.stopSpot.visible = on && !through; g2.stopSpot.position.y = Y;
        },
        poke() { off = 0.6; },
      };
    },
  },

  'ছায়া': {
    ctl: 'গাছটা বাতি থেকে কত দূরে', ends: ['বাতির কাছে', 'দেয়ালের কাছে'], start: 0.5,
    say: (p) => { const f = 3.4 / (lerp(-0.7, 1.2, p) + 1.8); return f > 2.6 ? `গাছ বাতির খুব কাছে, তাই অনেকটা আলো আটকায়। ছায়া ${num(f, 1)} গুণ বড়!`
      : f > 1.6 ? `আলো সোজা চলে, গাছের পেছনে পৌঁছায় না। ছায়া এখন গাছের ${num(f, 1)} গুণ।`
      : 'গাছ বাতি থেকে দূরে, দেয়ালের কাছে। ছায়া প্রায় গাছের সমান মাপের।'; },
    goals: [
      { ask: 'ছায়াটাকে সবচেয়ে বড় করো।', at: [0, 0.08], yes: 'জিনিস আলোর যত কাছে, তত বেশি আলো আটকায়, ছায়া তত বড়।' },
      { ask: 'এবার ছায়া যেন গাছের প্রায় সমান হয়।', at: [0.9, 1], yes: 'আলো থেকে দূরে আর দেয়ালের কাছে গেলে ছায়া প্রায় আসল মাপের হয়।' },
    ],
    build(k) {
      const Y = 1.15, Lx = -1.8, Wx = 1.6;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const parts: Record<string, any> = {};
      const g = k.group(() => {
        k.box('#56637c', 4.0, 0.08, 1.3, [0, -0.04, 0]);
        k.rod('#4a5263', 0.04, Y, [Lx, Y / 2, 0]); const lamp = bulb(k, [Lx, Y - 0.25, 0], 0.8); lamp.set(1);
        k.box('#f1ece0', 0.05, 2.6, 1.3, [Wx + 0.03, 1.3, 0]);
        parts.shadow = k.group(() => { k.shape(mat('#2a2f3a'), TREE.map(([x, y]) => [x, y - 0.36]), 0.01, [0, 0, 0], [0, Math.PI / 2, 0]); }, [Wx - 0.012, Y, 0]);
        parts.tree = k.group(() => { k.shape('#4caf50', TREE.map(([x, y]) => [x, y - 0.36]), 0.05, [0, 0, 0], [0, Math.PI / 2, 0]); }, [0, Y, 0]);
        parts.stand = k.box('#6f5a44', 0.06, Y - 0.36, 0.06, [0, (Y - 0.36) / 2, 0]);
        parts.rays = [0, 1, 2, 3].map(() => beam(k, '#ffe9a0', 0.012, 0.6));
      });
      g.rotation.y = 0.55;
      const txt = k.text('', 0.3, [0.3, 2.9, 0], '#ffe28a');
      return {
        update(p) {
          const xo = lerp(-0.7, 1.2, p), f = (Wx - Lx) / (xo - Lx);
          parts.tree.position.x = xo; parts.stand.position.x = xo; parts.shadow.scale.set(1, f, f);
          const top = Y + 0.36, bot = Y - 0.36 + 0.0;
          const tz = 0, rays = parts.rays as ReturnType<typeof beam>[];
          rays[0]!.put([Lx, Y, 0], [Wx, Y + (top - Y) * f, tz]); rays[1]!.put([Lx, Y, 0], [Wx, Y + (bot - Y) * f, tz]);
          rays[2]!.put([Lx, Y, 0], [Wx, Y + 0.0, 0.24 * f]); rays[3]!.put([Lx, Y, 0], [Wx, Y, -0.24 * f]);
          rays.forEach((r) => { r.visible = true; });
          txt.set(`ছায়া ${num(f, 1)} গুণ`);
        },
      };
    },
  },

  'প্রতিফলন': {
    ctl: 'আলো কোন কোণে পড়ছে', ends: ['সোজা নিচে', 'খুব তেরছা'], start: 0.25,
    say: (p) => { const i = Math.round(lerp(0, 75, p)); return i < 4 ? 'আলো আয়নায় লম্বভাবে পড়ছে, তাই ঠিক একই পথে ফিরে যাচ্ছে।'
      : `আলো পড়ল ${num(i)}° কোণে, ফিরেও গেল ঠিক ${num(i)}° কোণে। আপতন কোণ = প্রতিফলন কোণ।`; },
    goals: [
      { ask: 'প্রতিফলিত আলো যেন তারাটায় গিয়ে লাগে।', at: [0.627, 0.707], yes: 'তারাটা ৫০° কোণে, তাই আলো ফেলতে হবে ঠিক ৫০° কোণে।' },
      { ask: 'আলো যেন যেখান থেকে এসেছে, ঠিক সেখানেই ফিরে যায়।', at: [0, 0.05], yes: 'আয়নার উপর লম্বভাবে পড়লে প্রতিফলিত আলো একই পথে ফেরে।' },
    ],
    build(k) {
      const R = 1.9, Y0 = 0.14;
      k.box('#56637c', 4.4, 0.08, 1.2, [0, -0.04, 0]);
      k.box(metal('#dfe8f2', { roughness: 0.05 }), 2.6, 0.06, 0.9, [0, 0.07, 0]); k.box('#3a4459', 2.7, 0.04, 1.0, [0, 0.02, 0]);
      for (let i = 0; i < 9; i++) k.box(glow('#9aa7c0', 0.8), 0.015, 0.12, 0.015, [0, Y0 + 0.1 + i * 0.22, 0]);
      const laser = k.group(() => { k.rod('#3a4459', 0.08, 0.5, [0, 0, 0], [0, 0, Math.PI / 2]); k.rod('#e5484d', 0.05, 0.06, [-0.28, 0, 0], [0, 0, Math.PI / 2]); });
      const bIn = beam(k, '#ff4a4a', 0.025), bOut = beam(k, '#ff4a4a', 0.025);
      const TA = 50 * D, starPos: V3 = [Math.sin(TA) * R, Y0 + Math.cos(TA) * R, 0];
      const starM = mat('#ffd24a', { emissive: '#ffb020', emissiveIntensity: 0.1 });
      const star = k.shape(starM, Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU + Math.PI / 2, r = i % 2 ? 0.09 : 0.22; return [Math.cos(a) * r, Math.sin(a) * r] as [number, number]; }), 0.06, starPos);
      const tI = k.text('', 0.28, [-1.3, 2.4, 0], '#ffb0b0'), tR = k.text('', 0.28, [1.3, 2.4, 0], '#ffb0b0');
      return {
        update(p, t) {
          const i = lerp(0, 75, p) * D, src: V3 = [-Math.sin(i) * R, Y0 + Math.cos(i) * R, 0], out: V3 = [Math.sin(i) * R * 1.15, Y0 + Math.cos(i) * R * 1.15, 0];
          laser.position.set(src[0] - Math.sin(i) * 0.25, src[1] + Math.cos(i) * 0.25, 0);
          laser.rotation.z = Math.atan2(Y0 - src[1], 0 - src[0]) + Math.PI;
          bIn.put(src, [0, Y0, 0]); bOut.put([0, Y0, 0], out);
          const hit = Math.abs(i / D - 50) <= 3; starM.emissiveIntensity = hit ? 1.4 + Math.sin(t * 8) * 0.3 : 0.1; star.rotation.z = hit ? t * 2 : 0;
          tI.set(`${num(i / D)}°`); tR.set(`${num(i / D)}°`);
          tI.position.set(-Math.sin(i / 2) * 0.9 - 0.25, Y0 + Math.cos(i / 2) * 0.9 + 0.2, 0.2); tR.position.set(Math.sin(i / 2) * 0.9 + 0.25, Y0 + Math.cos(i / 2) * 0.9 + 0.2, 0.2);
        },
      };
    },
  },

  'সমতল আয়না': {
    ctl: 'আয়না থেকে কত দূরে দাঁড়াও', ends: ['খুব কাছে', 'অনেক দূরে'], start: 0.1, eye: 30,
    say: (p) => { const d = lerp(0.3, 2, p); return `তুমি আয়না থেকে ${num(d, 1)} মিটার সামনে, প্রতিবিম্ব ঠিক ${num(d, 1)} মিটার পেছনে। ডান হাত তুললে ও তোলে বাম হাত!`; },
    goals: [
      { ask: 'আয়না থেকে ১ মিটার দূরে দাঁড়াও। প্রতিবিম্ব কত দূরে?', at: [0.382, 0.441], yes: 'আয়নার যতটা সামনে তুমি, প্রতিবিম্ব ততটাই পেছনে: ১ মিটার।' },
      { ask: 'প্রতিবিম্বকে তোমার থেকে ৪ মিটার দূরে পাঠাও।', at: [0.95, 1], yes: 'তুমি সামনে ২ মিটার, প্রতিবিম্ব পেছনে ২ মিটার: মোট ৪ মিটার।' },
    ],
    build(k) {
      const S = 0.8;
      k.box('#56637c', 3.0, 0.06, 3.6, [0, -0.03, 0]);
      for (let i = -4; i <= 4; i++) if (i) k.box('#93a3bd', 2.6, 0.012, 0.025, [0, 0.005, i * 0.5 * S]);
      k.box(glass('#bfe6ff', 0.22), 2.6, 1.9, 0.04, [0, 0.95, 0]); k.box('#8a6a48', 2.7, 0.08, 0.1, [0, 1.92, 0]); k.box('#8a6a48', 2.7, 0.08, 0.1, [0, 0.02, 0]);
      const kid = k.person({ shirt: '#e5484d', scale: S }, [0, 0, 1], Math.PI);
      const img = k.person({ shirt: '#e5484d', scale: S }, [0, 0, -1]);
      img.traverse((o) => { const m = (o as { material?: { transparent: boolean; opacity: number } }).material; if (m) { m.transparent = true; m.opacity = 0.78; } });
      kid.arms(1.9, 0.1); img.arms(0.1, 1.9);
      const t1 = k.text('', 0.26, [0.9, 0.2, 0]), t2 = k.text('', 0.26, [0.9, 0.2, 0], '#bfe6ff');
      const m1 = k.box(glow('#57e4a0'), 0.04, 0.02, 1, [0.55, 0.02, 0]), m2 = k.box(glow('#5aa9ff'), 0.04, 0.02, 1, [-0.55, 0.02, 0]);
      return {
        update(p, t) {
          const d = lerp(0.3, 2, p), z = d * S;
          kid.position.z = z; img.position.z = -z; const wave = 1.75 + Math.sin(t * 3) * 0.15; kid.arms(wave, 0.1); img.arms(0.1, wave);
          t1.set(`${num(d, 1)} মি`); t1.position.set(0.95, 0.25, z / 2); t2.set(`${num(d, 1)} মি`); t2.position.set(-0.95, 0.25, -z / 2);
          m1.scale.z = z; m1.position.z = z / 2; m2.scale.z = z; m2.position.z = -z / 2;
        },
      };
    },
  },

  'গোলীয় আয়না': {
    ctl: 'মোমবাতি আয়না থেকে কত দূরে', ends: ['খুব কাছে', 'অনেক দূরে'], start: 0.85,
    say: (p) => { const u = lerp(0.25, 2.8, p), f = 0.65; return u < f - 0.05 ? 'মোমবাতি ফোকাসের ভেতরে: প্রতিবিম্ব সোজা আর বড়, আয়নার পেছনে। দাড়ি কামানোর আয়না এমনই।'
      : u < f + 0.1 ? 'মোমবাতি প্রায় ফোকাসে: ফেরা রশ্মিগুলো প্রায় সমান্তরাল, প্রতিবিম্ব বহু দূরে চলে যায়।'
      : u < 2 * f - 0.08 ? 'প্রতিবিম্ব উল্টো আর বড়, আয়নার সামনে।'
      : u < 2 * f + 0.08 ? 'দ্বিগুণ ফোকাস দূরত্বে: প্রতিবিম্ব উল্টো, কিন্তু ঠিক সমান মাপের।'
      : 'দূরের মোমবাতির প্রতিবিম্ব উল্টো আর ছোট, ফোকাসের কাছে।'; },
    goals: [
      { ask: 'উল্টো কিন্তু ঠিক সমান মাপের প্রতিবিম্ব বানাও।', at: [0.38, 0.443], yes: 'ফোকাস দূরত্বের দ্বিগুণ দূরে রাখলে প্রতিবিম্বও ঠিক ততটা দূরে, সমান মাপে।' },
      { ask: 'দাড়ি কামানোর আয়নার মতো সোজা আর বড় প্রতিবিম্ব বানাও।', at: [0, 0.137], yes: 'অবতল আয়নার ফোকাসের ভেতরে রাখলে প্রতিবিম্ব সোজা আর বড় হয়।' },
    ],
    build(k) {
      const MX = 1.4, Y = 1.15, f = 0.65, R = 2 * f, h = 0.5;
      /** A ray from a along d, cut where it meets the floor or the edge of the picture. */
      const cut = (a: V3, dx: number, dy: number): V3 => { let s2 = 4.5; if (dy < 0) s2 = Math.min(s2, (a[1] - 0.03) / -dy); if (dy > 0) s2 = Math.min(s2, (2.6 - a[1]) / dy); if (dx < 0) s2 = Math.min(s2, (a[0] + 2.3) / -dx); return [a[0] + dx * s2, a[1] + dy * s2, 0]; };
      k.box('#56637c', 4.6, 0.08, 1.0, [-0.1, -0.04, 0]);
      k.box(glow('#5a6a88'), 4.4, 0.012, 0.012, [-0.1, Y, 0]);
      const arc: V3[] = []; for (let i = 0; i <= 24; i++) { const a = lerp(-34, 34, i / 24) * D; arc.push([MX - R + Math.cos(a) * R, Y + Math.sin(a) * R, 0]); }
      k.tube(metal('#e6eef8', { roughness: 0.05 }), arc, 0.05); k.tube('#3a4459', arc.map(([x, y]) => [x + 0.07, y, 0] as V3), 0.04);
      k.box('#4a5263', 0.08, Y - 0.1, 0.08, [MX + 0.1, (Y - 0.1) / 2, 0]);
      k.ball(glow('#ffd24a'), 0.05, [MX - f, Y, 0]); k.text('ফোকাস', 0.22, [MX - f, Y - 0.3, 0.1], '#ffe28a');
      const obj = k.group(() => { k.rod('#f4ead2', 0.06, h - 0.1, [0, (h - 0.1) / 2, 0]); k.cone(glow('#ffb52e'), 0.06, 0.12, [0, h - 0.04, 0]); });
      const im = k.group(() => { k.rod(mat('#f4ead2', { transparent: true, opacity: 0.7 }), 0.06, h - 0.1, [0, (h - 0.1) / 2, 0]); k.cone(glow('#ffb52e', 0.7), 0.06, 0.12, [0, h - 0.04, 0]); });
      const r1a = beam(k, '#ffe08a', 0.016), r1b = beam(k, '#ffe08a', 0.016), r2a = beam(k, '#9ad7ff', 0.016), r2b = beam(k, '#9ad7ff', 0.016);
      const e1 = beam(k, '#ffe08a', 0.01, 0.35), e2 = beam(k, '#9ad7ff', 0.01, 0.35);
      [r1b, r2b, e1, e2].forEach((b) => k.nofit(b));
      const tag = k.text('', 0.3, [0, 2.15, 0]);
      return {
        update(p) {
          const u = lerp(0.25, 2.8, p), v = u * f / (u - f), m = -v / u, xo = MX - u, xi = MX - v;
          obj.position.set(xo, Y, 0);
          const tip = Y + h, yh = tip - Y, xHit = MX - R + Math.sqrt(R * R - yh * yh);
          r1a.put([xo, tip, 0], [xHit, tip, 0]);
          // Reflected ray 1 goes through the focus; ray 2 bounces off the pole symmetrically.
          const d1x = (MX - f) - xHit, d1y = Y - tip, L1 = Math.hypot(d1x, d1y);
          r1b.put([xHit, tip, 0], cut([xHit, tip, 0], d1x / L1, d1y / L1));
          const d2x = xo - MX, d2y = -(tip - Y), L2 = Math.hypot(d2x, d2y);
          r2a.put([xo, tip, 0], [MX, Y, 0]); r2b.put([MX, Y, 0], cut([MX, Y, 0], d2x / L2, d2y / L2));
          const virt = v < 0, show = Math.abs(v) < 3.2 && Math.abs(m) < 4.5;
          e1.visible = e2.visible = virt && show;
          if (virt && show) { e1.put([xHit, tip, 0], [xi, Y + m * h, 0]); e2.put([MX, Y, 0], [xi, Y + m * h, 0]); }
          im.visible = show; im.position.set(xi, Y, 0); im.scale.set(1, m, 1);
          tag.set(!show ? 'প্রতিবিম্ব বহু দূরে' : virt ? 'সোজা, বড়' : Math.abs(m) > 1.05 ? 'উল্টো, বড়' : Math.abs(m) < 0.95 ? 'উল্টো, ছোট' : 'উল্টো, সমান');
          tag.position.x = show ? clamp(xi, -1.6, 1.8) : 0;
        },
      };
    },
  },

  'প্রতিসরণ': {
    ctl: 'আলো কিসের ভেতরে ঢুকছে', ends: ['বাতাস', 'হীরা'], start: 0.34, steps: 4,
    say: (p) => pick(p, ['বাতাস থেকে বাতাসে: মাধ্যম বদলায়নি, তাই আলো একটুও বাঁকেনি।', 'পানিতে ঢুকে আলো ধীর হলো আর লম্বের দিকে বেঁকে গেল। গ্লাসে চামচ তাই বাঁকা দেখায়।', 'কাচ পানির চেয়ে ঘন, আলো আরও ধীর, বাঁকও আরও বেশি।', 'হীরার ভেতরে আলো সবচেয়ে ধীর, তাই সবচেয়ে বেশি বাঁকে। এজন্যই হীরা এত ঝলমল করে।']),
    goals: [
      { ask: 'আলো যেন একটুও না বাঁকে।', at: [0, 0.05], yes: 'একই মাধ্যমে থাকলে আলোর বেগ বদলায় না, তাই দিকও বদলায় না।' },
      { ask: 'আলোকে সবচেয়ে বেশি বাঁকাও।', at: [0.95, 1], yes: 'মাধ্যম যত ঘন, আলো তত ধীর হয়, তত বেশি বাঁকে।' },
    ],
    build(k) {
      const Y = 1.2, inc = 50 * D, N = [1, 1.33, 1.5, 2.42], C = ['#ffffff', '#3f9fd8', '#bfe9f0', '#f4fbff'], OP = [0.02, 0.5, 0.35, 0.55];
      k.box('#56637c', 3.8, 0.08, 1.2, [0, -0.04, 0]);
      const M = mat('#3f9fd8', { transparent: true, opacity: 0.5, roughness: 0.05, depthWrite: false });
      k.box(M, 3.4, Y, 1.0, [0, Y / 2, 0]); const edge = k.box(glow('#cfe6ff', 0.8), 3.42, 0.015, 1.02, [0, Y, 0]);
      for (let i = 0; i < 12; i++) k.box(glow('#9aa7c0', 0.8), 0.015, 0.1, 0.015, [0, 0.1 + i * 0.22, 0.5]);
      const torch = k.group(() => { k.rod('#3a4459', 0.08, 0.5, [0, 0, 0], [0, 0, Math.PI / 2]); k.rod('#ffd24a', 0.05, 0.05, [0.27, 0, 0], [0, 0, Math.PI / 2]); });
      const src: V3 = [-Math.sin(inc) * 1.7, Y + Math.cos(inc) * 1.7, 0.5]; torch.position.set(src[0] - Math.sin(inc) * 0.25, src[1] + Math.cos(inc) * 0.25, 0.5); torch.rotation.z = Math.atan2(Y - src[1], -src[0]);
      const bIn = beam(k, '#ffd24a', 0.025), bOut = beam(k, '#ffd24a', 0.025), ghost = beam(k, '#ffffff', 0.01, 0.3);
      bIn.put(src, [0, Y, 0.5]); ghost.put([0, Y, 0.5], [Math.tan(inc) * Y, 0.02, 0.5]);
      const pulses = k.swarm('#fff6c0', 10, 0.05, 'ball', { emissive: '#ffd24a', emissiveIntensity: 1 });
      const name = k.text('', 0.32, [-1.1, 0.4, 0.6]), ang = k.text('', 0.28, [0.75, 0.75, 0.6], '#ffe28a');
      k.text('৫০°', 0.28, [-0.55, Y + 0.85, 0.6], '#ffe28a');
      return {
        update(p, t) {
          const i = Math.round(p * 3), n = N[i]!, r = Math.asin(Math.sin(inc) / n);
          M.color.set(C[i]!); M.opacity = OP[i]!; edge.visible = i > 0;
          const end: V3 = [Math.tan(r) * Y, 0.02, 0.5]; bOut.put([0, Y, 0.5], end); ghost.visible = i > 0;
          name.set(['বাতাস', 'পানি', 'কাচ', 'হীরা'][i]!); ang.set(`${num(r / D)}°`);
          const l1 = 1.7, l2 = Y / Math.cos(r);
          // Light pulses run at speed 1 in air and 1/n inside: they bunch up where light is slow.
          for (let j = 0; j < 10; j++) {
            const dIn = ((t * 0.9 + j * 0.35) % 3.5);
            let x: number, y: number;
            if (dIn < l1) { const f = dIn / l1; x = lerp(src[0], 0, f); y = lerp(src[1], Y, f); }
            else { const s = (dIn - l1) / n; if (s > l2) { pulses.put(j, 0, 0, 0, 0); continue; } x = Math.sin(r) * s; y = Y - Math.cos(r) * s; }
            pulses.put(j, x, y, 0.5, 1);
          }
          pulses.done();
        },
      };
    },
  },

  'লেন্স': {
    ctl: 'কাগজ লেন্স থেকে কত নিচে', ends: ['খুব কাছে', 'অনেক নিচে'], start: 0.05,
    say: (p) => { const x = lerp(0.25, 2.2, p); return Math.abs(x - 1) < 0.1 ? 'ঠিক ফোকাসে! সব আলো এক বিন্দুতে জড়ো, এত গরম যে কাগজ পুড়তে শুরু করেছে।'
      : x < 1 ? 'উত্তল লেন্স রোদকে জড়ো করছে, কিন্তু কাগজ ফোকাসের আগে। দাগটা এখনও বড়।'
      : x > 1.92 ? 'লেন্স থেকে ফোকাসের দ্বিগুণ দূরে, ছড়ানো দাগ আবার লেন্সের সমান বড়।'
      : 'রশ্মিগুলো ফোকাসে মিলে আবার ছড়িয়ে পড়ছে, দাগ বড় হচ্ছে, গরমও কমছে।'; },
    goals: [
      { ask: 'রোদ দিয়ে কাগজে আগুন ধরাও।', at: [0.333, 0.436], yes: 'ফোকাসে সব রশ্মি এক বিন্দুতে মেলে, তাই সেখানে সবচেয়ে গরম।' },
      { ask: 'আলোর দাগ যেন লেন্সের সমান বড় হয়।', at: [0.87, 1], yes: 'ফোকাস পেরিয়ে রশ্মি ছড়ায়, দ্বিগুণ দূরে দাগ আবার লেন্সের মাপ।' },
    ],
    build(k) {
      const LY = 2.35, f = 1.0, A = 0.55;
      k.box('#56637c', 2.8, 0.08, 1.4, [0, -0.04, 0]);
      k.box('#6f5a44', 0.08, LY + 0.1, 0.08, [-1.0, (LY + 0.1) / 2, -0.4]); k.box('#6f5a44', 1.0, 0.06, 0.08, [-0.5, LY, -0.4]);
      const lens = k.ball(glass('#cfefff', 0.45), 1, [0, LY, 0]); lens.scale.set(A + 0.05, 0.12, A + 0.05); k.ring(metal('#8b95a8'), A + 0.06, 0.03, [0, LY, 0]);
      const sun = k.ball(glow('#ffd34d'), 0.22, [0, 3.45, 0]); void sun;
      const xs = [-0.45, -0.22, 0, 0.22, 0.45];
      const above = xs.map(() => beam(k, '#ffe9a0', 0.014, 0.8)), below = xs.map(() => beam(k, '#ffe9a0', 0.014, 0.8));
      xs.forEach((x, i) => above[i]!.put([x, 3.25, 0], [x, LY, 0]));
      const books = k.group(() => { ['#3f8fd0', '#e5484d', '#57b86a', '#f0b429'].forEach((c, i) => k.box(c, 0.9, 0.25, 0.7, [0, 0.125 + i * 0.25, 0])); });
      const paper = k.box('#f6f3ea', 1.4, 0.02, 1.0); const char = k.disc(mat('#2a1d14'), 0.1, [0, 0, 0]);
      const spotM = new MeshBasicMaterial({ color: '#fff1a0', transparent: true, opacity: 0.6, toneMapped: false, depthWrite: false });
      const spot = k.disc(spotM, 1, [0, 0, 0]);
      const smoke = k.swarm('#8f939c', 14, 0.07, 'ball', { transparent: true, opacity: 0.6 });
      const tag = k.text('', 0.28, [1.0, 1.3, 0], '#ffe28a');
      let burn = 0;
      return {
        update(p, t, dt) {
          const x = lerp(0.25, 2.2, p), py = LY - x, r = Math.max(0.025, A * Math.abs(1 - x / f)), hot = Math.abs(x - f) < 0.1;
          const n = (py - 0.04) / 1.0; books.scale.set(1, Math.max(0.02, n), 1); paper.position.y = py; spot.position.y = py + 0.013; char.position.y = py + 0.012;
          spot.scale.set(r, r, 1); spotM.opacity = clamp(0.25 + 0.02 / (r * r) * 0.3, 0.25, 1);
          xs.forEach((x0, i) => { const fx = 0, fy = LY - f, dx = fx - x0, dy = fy - LY, s = (py - LY) / dy; below[i]!.put([x0, LY, 0], [x0 + dx * s, py, 0]); });
          burn = hot ? Math.min(1, burn + dt * 0.5) : Math.max(0, burn - dt * 2); char.scale.setScalar(Math.max(0.01, burn * 1.5)); char.visible = burn > 0.02;
          for (let i = 0; i < 14; i++) { const u = (t * 0.5 + i / 14) % 1; smoke.put(i, Math.sin(i * 2 + t) * 0.1 * u, py + 0.05 + u * 0.9, 0.05, hot ? (0.4 + u) * Math.min(1, burn * 3) : 0); } smoke.done();
          tag.set(hot ? 'ফোকাস!' : `দাগ ${num(r * 2 * 10)} সেমি`); tag.position.y = py + 0.35;
        },
      };
    },
  },

  'রংধনু': {
    ctl: 'সূর্য কত উঁচুতে', ends: ['দিগন্তের কাছে', 'মাথার উপরে'], start: 0.4,
    say: (p) => { const e = lerp(5, 60, p); return e < 15 ? 'সূর্য নিচু, বিকেলের মতো। পেছনে সূর্য, সামনে বৃষ্টি: উঁচু আর বড় রংধনু!'
      : e < 42 ? 'সূর্য উঠছে, রংধনু নামছে। ফোঁটায় আলো বেঁকে সাত রঙে ভাগ হয়: লাল বাইরে, বেগুনি ভেতরে।'
      : 'সূর্য অনেক উঁচুতে। রংধনু দিগন্তের নিচে নেমে গেছে, দেখাই যায় না।'; },
    goals: [
      { ask: 'রংধনুটা পুরো মিলিয়ে দাও।', at: [0.7, 1], yes: 'সূর্য প্রায় ৪২° এর বেশি উঁচুতে উঠলে রংধনু দিগন্তের নিচে চলে যায়। দুপুরে তাই দেখা যায় না।' },
      { ask: 'সবচেয়ে উঁচু রংধনু দেখাও।', at: [0, 0.1], yes: 'সূর্য যত নিচু, রংধনু তত উঁচু। তাই বিকেলে বড় রংধনু দেখা যায়।' },
    ],
    build(k) {
      const CX = 0.7, RV = 1.65, RR = 2.1, COLS = ['#8b3dff', '#3a4bff', '#1fa2ff', '#27c45a', '#ffe22e', '#ff9a1f', '#ff2a2a'];
      k.box('#5f8f4a', 4.6, 0.08, 1.4, [0, -0.04, 0]);
      const bows = COLS.map((c) => k.swarm(c, 64, 0.06, 'ball', { emissive: c, emissiveIntensity: 0.8 }));
      const cloud = k.group(() => { for (let i = 0; i < 6; i++) k.ball('#7d8697', 0.32 + (i % 2) * 0.08, [i * 0.33 - 0.8, Math.sin(i * 1.7) * 0.08, -0.6]); }, [CX + 0.2, 2.75, 0]);
      void cloud;
      const rain = k.swarm('#a9d4ff', 40, 0.02, 'drop');
      const kid = k.person({ shirt: '#3f8fd0', scale: 0.7 }, [-1.55, 0, 0.3], Math.PI / 2 + 0.5);
      void kid;
      const sun = k.ball(glow('#ffd34d'), 0.24); const halo = k.ball(glow('#ffb52e', 0.3), 0.36);
      const sunT = k.text('সূর্য', 0.26, [-2.05, 0.3, 0.3], '#ffe28a');
      return {
        update(p, t) {
          const e = lerp(5, 60, p), cy = 0.05 - (RR + 0.06) * (e / 42) + 0.0;
          sun.position.set(-2.05, 0.35 + 2.6 * Math.sin(e * D) / Math.sin(60 * D) * 0.9, -0.3); halo.position.copy(sun.position); sunT.position.set(-2.05, sun.position.y + 0.42, 0);
          bows.forEach((s, ci) => {
            const r = lerp(RV, RR, ci / 6);
            for (let i = 0; i < 64; i++) { const a = lerp(0.03, Math.PI - 0.03, i / 63), x = CX + Math.cos(a) * r, y = cy + Math.sin(a) * r; s.put(i, x, y, -0.3, y > 0.05 ? 1 : 0); }
            s.done();
          });
          for (let i = 0; i < 40; i++) { const u = (t * 0.8 + i / 40) % 1; rain.put(i, CX - 0.9 + (i % 10) * 0.25 + Math.sin(i) * 0.05, 2.5 - u * 2.4, -0.45 + (i % 3) * 0.1, 1); } rain.done();
        },
      };
    },
  },

  'রঙের মিশ্রণ': {
    ctl: 'কোন আলোগুলো জ্বালাবে', ends: ['লাল + সবুজ', 'তিনটেই'], start: 0.34, steps: 4,
    say: (p) => pick(p, ['লাল আর সবুজ আলো মিশে হলুদ! আলো মেশালে রং আরও উজ্জ্বল হয়।', 'সবুজ আর নীল আলো মিশে আকাশি রং।', 'লাল আর নীল আলো মিশে গোলাপি-বেগুনি রং।', 'লাল, সবুজ আর নীল একসাথে: সাদা আলো! ফোনের পর্দা এভাবেই সব রং বানায়।']),
    goals: [
      { ask: 'দুটো আলো মিশিয়ে হলুদ বানাও।', at: [0, 0.05], yes: 'লাল আলো আর সবুজ আলো একসাথে চোখে পড়লে আমরা হলুদ দেখি।' },
      { ask: 'এবার সাদা আলো বানাও।', at: [0.95, 1], yes: 'লাল, সবুজ আর নীল তিনটে প্রাথমিক আলো মিলে সাদা।' },
    ],
    build(k) {
      const WZ = -0.6, C: V3[] = [[-0.42, 1.75, WZ + 0.02], [0.42, 1.75, WZ + 0.03], [0, 1.03, WZ + 0.04]], COL = ['#ff0000', '#00ff00', '#0000ff'];
      k.box('#56637c', 3.6, 0.08, 2.0, [0, -0.04, 0.2]);
      k.box('#0d0f14', 3.2, 2.6, 0.06, [0, 1.35, WZ - 0.04]);
      const mats = COL.map((c) => new MeshBasicMaterial({ color: c, transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false }));
      const discs = C.map((c, i) => k.disc(mats[i]!, 0.68, c, [0, 0, 0]));
      const torches = C.map((c, i) => k.group(() => { k.rod('#3a4459', 0.09, 0.45, [0, 0, 0], [Math.PI / 2, 0, 0]); k.disc(glow(COL[i]!), 0.07, [0, 0, -0.23], [0, Math.PI, 0]); }, [(i - 1) * 0.9, 0.35, 1.0]));
      torches.forEach((g, i) => { g.lookAt(C[i]![0], C[i]![1], C[i]![2]); g.rotateY(Math.PI); });
      const cones = C.map((c, i) => { const m = new MeshBasicMaterial({ color: COL[i]!, transparent: true, opacity: 0.08, blending: AdditiveBlending, depthWrite: false, toneMapped: false }); const b = k.mesh(new CylinderGeometry(0.68, 0.06, 1, 20, 1, true), m); const a = torches[i]!.position, dx = c[0] - a.x, dy = c[1] - a.y, dz = c[2] - a.z, L = Math.hypot(dx, dy, dz); b.position.set(a.x + dx / 2, a.y + dy / 2, a.z + dz / 2); b.scale.y = L; b.lookAt(c[0], c[1], c[2]); b.rotateX(Math.PI / 2); return b; });
      const name = k.text('', 0.32, [0, 2.95, WZ]);
      const ON = [[1, 1, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1]], NAMES = ['হলুদ', 'আকাশি', 'গোলাপি-বেগুনি', 'সাদা'];
      return {
        update(p) {
          const i = Math.round(p * 3), on = ON[i]!;
          discs.forEach((d, j) => { d.visible = !!on[j]; }); cones.forEach((d, j) => { d.visible = !!on[j]; });
          torches.forEach((g, j) => { g.children[1]!.visible = !!on[j]; });
          name.set(NAMES[i]!);
        },
      };
    },
  },

  'চোখ কীভাবে দেখে': {
    ctl: 'চারপাশে কত আলো', ends: ['আবছা অন্ধকার', 'কড়া রোদ'], start: 0.5,
    say: (p) => p < 0.3 ? 'আবছা আলোয় মণি বড় হয়ে যায়, যাতে বেশি আলো ঢোকে। লেন্স রেটিনায় উল্টো ছবি ফেলে।'
      : p < 0.7 ? 'লেন্স গাছের আলো বাঁকিয়ে রেটিনায় উল্টো ছবি বানায়। মস্তিষ্ক সেটা সোজা করে দেখায়।'
      : 'কড়া আলোয় মণি ছোট হয়ে যায়, যাতে চোখে বেশি আলো না ঢোকে।',
    goals: [
      { ask: 'চোখের মণি সবচেয়ে ছোট করো।', at: [0.9, 1], yes: 'বেশি আলোয় মণি ছোট হয়ে চোখকে রক্ষা করে।' },
      { ask: 'মণি সবচেয়ে বড় হয় কখন? দেখাও।', at: [0, 0.1], yes: 'কম আলোয় মণি বড় হয়, যাতে যতটা পারা যায় আলো ঢোকে।' },
    ],
    build(k) {
      const EX = 0.9, EY = 1.3, ER = 0.95, TX = -1.75;
      k.box('#3d4a63', 4.4, 0.08, 1.0, [-0.3, -0.04, 0]);
      k.annulus('#f4f1ea', ER - 0.06, ER, [EX, EY, 0]); k.disc(mat('#fbe9e4', { transparent: true, opacity: 0.35, side: 2 }), ER - 0.06, [EX, EY, -0.02], [0, 0, 0]);
      const ret: V3[] = []; for (let i = 0; i <= 16; i++) { const a = lerp(-55, 55, i / 16) * D; ret.push([EX + Math.cos(a) * (ER - 0.1), EY + Math.sin(a) * (ER - 0.1), 0.02]); }
      k.tube('#e5484d', ret, 0.04);
      k.tube('#f0b429', [[EX + ER - 0.05, EY - 0.1, 0], [EX + ER + 0.35, EY - 0.35, 0], [EX + ER + 0.55, EY - 0.9, 0]], 0.06);
      const LX = EX - ER + 0.3;
      const lens = k.ball(glass('#d6f1ff', 0.6), 0.28, [LX, EY, 0.02]); lens.scale.set(0.45, 1, 0.6);
      const irisM = mat('#5b3a22');
      const irisT = k.box(irisM, 0.06, 0.5, 0.3, [LX - 0.2, 0, 0.03]), irisB = k.box(irisM, 0.06, 0.5, 0.3, [LX - 0.2, 0, 0.03]);
      const tree = k.shape('#4caf50', TREE, 0.08, [TX, EY - 0.36, 0]); tree.scale.setScalar(1);
      const treeM = tree.material as unknown as { emissive: Color; emissiveIntensity: number };
      const imgT = k.shape(mat('#7fe08a', { emissive: '#4caf50', emissiveIntensity: 0.8 }), TREE, 0.02, [EX + ER - 0.14, EY + 0.26, 0.03]); imgT.scale.set(0.5, -0.72, 1); imgT.rotation.z = 0;
      const lamp = k.ball(glow('#ffd34d'), 0.2, [TX - 0.25, 2.55, 0]);
      const rays = Array.from({ length: 12 }, (_, i) => beam(k, i % 2 ? '#9dffcb' : '#ffe9a0', 0.012, 0.85));
      k.text('মণি', 0.24, [LX - 0.35, EY + 1.15, 0.1]); k.text('লেন্স', 0.24, [LX + 0.15, EY - 0.62, 0.1]); k.text('রেটিনা', 0.24, [EX + 0.65, EY + 1.05, 0.1]); k.text('মস্তিষ্কে', 0.24, [EX + ER + 0.6, EY - 1.15, 0.1], '#ffd59a');
      return {
        update(p) {
          const pupil = lerp(0.36, 0.09, p);
          irisT.position.y = EY + pupil / 2 + 0.25; irisB.position.y = EY - pupil / 2 - 0.25;
          lamp.scale.setScalar(0.4 + p * 1.0); treeM.emissive?.set('#4caf50'); treeM.emissiveIntensity = p * 0.5;
          const top: V3 = [TX, EY + 0.36, 0.03], bot: V3 = [TX, EY - 0.36 + 0.02, 0.03], iTop: V3 = [EX + ER - 0.12, EY - 0.26, 0.03], iBot: V3 = [EX + ER - 0.12, EY + 0.25, 0.03];
          [-1, 0, 1].forEach((s, j) => {
            const a: V3 = [LX, EY + s * pupil / 2, 0.03];
            rays[j * 4]!.put(top, a); rays[j * 4 + 1]!.put(a, iTop); rays[j * 4 + 2]!.put(bot, a); rays[j * 4 + 3]!.put(a, iBot);
          });
        },
      };
    },
  },

  'বর্ণান্ধতা': {
    ctl: 'লাল-সবুজ চেনার কোষ', ends: ['পুরো কাজ করে', 'একদম না'], start: 0,
    say: (p) => p < 0.2 ? 'স্বাভাবিক চোখে লাল বিন্দুর সংখ্যাটা সবুজের মাঝে স্পষ্ট পড়া যায়।'
      : p < 0.7 ? 'লাল-সবুজ চেনার কোষ দুর্বল হলে দুটো রং কাছাকাছি লাগে। সংখ্যা ঝাপসা হয়ে আসে।'
      : 'লাল-সবুজ বর্ণান্ধ চোখে সংখ্যাটা প্রায় হারিয়ে যায়। ট্রাফিক বাতিতে তাই লাল সবসময় উপরে।',
    goals: [
      { ask: 'বর্ণান্ধ চোখে দেখো, যাতে সংখ্যাটা লুকিয়ে যায়।', at: [0.9, 1], yes: 'লাল আর সবুজ একই রকম দেখালে লাল বিন্দুর সংখ্যা আলাদা করা যায় না।' },
      { ask: 'আবার স্বাভাবিক চোখে সংখ্যাটা পড়ো।', at: [0, 0.1], yes: 'স্বাভাবিক চোখে লাল-সবুজের পার্থক্য স্পষ্ট, তাই সংখ্যাটা দেখা যায়।' },
    ],
    build(k) {
      const PX = -0.55, PY = 1.35, PR = 1.15, N = 300;
      k.box('#56637c', 4.0, 0.08, 1.0, [0, -0.04, 0]);
      k.disc('#f4f1ea', PR + 0.08, [PX, PY, -0.05], [0, 0, 0]); k.box('#8a6a48', 0.08, PY - 0.2, 0.08, [PX, (PY - 0.2) / 2, -0.1]);
      const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!;
      g.fillStyle = '#000'; g.font = 'bold 58px "Noto Sans Bengali", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('৫', 32, 36);
      const px = g.getImageData(0, 0, 64, 64).data;
      const dots = k.swarm('#ffffff', N, 0.06);
      const normal: Color[] = [], blind: Color[] = [];
      const REDS = ['#d9534f', '#e8743b', '#e2603a', '#cf4a3c'], GREENS = ['#7ab55c', '#8fbf5a', '#6aa84f', '#9cc76a'];
      for (let i = 0, placed = 0; i < N; i++) {
        const a = i * 2.39996, r = Math.sqrt((i + 0.5) / N) * PR * 0.96, x = Math.cos(a) * r, y = Math.sin(a) * r;
        const s = 0.75 + ((i * 7919) % 100) / 200;
        const u = Math.floor((x / PR * 0.5 + 0.5) * 63), v = Math.floor((0.5 - y / PR * 0.5) * 63), inside = px[(v * 64 + u) * 4 + 3]! > 100;
        const light = ((i * 104729) % 100) / 100;
        normal.push(new Color(inside ? REDS[i % 4]! : GREENS[i % 4]!));
        blind.push(new Color().setHSL(0.14, 0.38, 0.5 + (light - 0.5) * 0.16));
        dots.put(placed, PX + x, PY + y, 0, s); placed++;
      }
      dots.done();
      const pole = k.group(() => { k.box('#2b2f38', 0.5, 1.4, 0.34, [0, 0, 0]); k.box('#4a5263', 0.08, 1.2, 0.08, [0, -1.25, 0]); }, [1.55, 1.9, 0]);
      void pole;
      const lights = ['#ff2a2a', '#ffc21a', '#22d35a'].map((col, i) => k.ball(mat(col, { emissive: col, emissiveIntensity: 0.9 }), 0.16, [1.55, 2.35 - i * 0.45, 0.18]));
      const blindL = ['#8f7f3a', '#c9b44a', '#c8c19a'];
      let prev = -1;
      return {
        update(p) {
          if (Math.abs(p - prev) < 0.004) return; prev = p;
          const tmp = new Color();
          for (let i = 0; i < N; i++) { tmp.copy(normal[i]!).lerp(blind[i]!, p); dots.tint(i, tmp); }
          lights.forEach((l, i) => { const m = l.material as unknown as { color: Color; emissive: Color }; const c = mixc(['#ff2a2a', '#ffc21a', '#22d35a'][i]!, blindL[i]!, p); m.color.copy(c); m.emissive.copy(c); });
        },
      };
    },
  },
};
export default scenes;
