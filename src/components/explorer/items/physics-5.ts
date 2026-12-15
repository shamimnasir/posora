/** তাপ: eight experiments on heat, temperature, the three ways heat moves, change of state, expansion and insulation. */
import { type CategoryScenes, type V3, clamp, lerp, ramp, num, mat, metal, glass, glow, TAU } from './kit';
import { Color } from 'three';
import { flame, thermo } from './physics-parts';

const scenes: CategoryScenes = {
  'তাপ ও তাপমাত্রা': {
    ctl: 'বড় পাত্রে কয় কাপ গরম পানি', ends: ['১ কাপ', '৫ কাপ'], start: 0.5, steps: 5, tap: 'আবার বরফ দাও',
    say: (p) => { const n = 1 + Math.round(p * 4); return n === 1 ? 'দুই পাত্রেই এক কাপ করে ৮০° পানি। তাপমাত্রা সমান, তাপও সমান: দুটোই একটা করে বরফ গলায়।'
      : `দুটোই ৮০°, তাপমাত্রা এক। কিন্তু ${num(n)} কাপ পানিতে তাপ ${num(n)} গুণ, তাই ${num(n)}টা বরফ গলিয়ে দেয়।`; },
    goals: [
      { ask: 'দুটো পাত্রের তাপমাত্রা সমান। কোনটায় তাপ সবচেয়ে বেশি করতে পারো?', at: [0.9, 1], yes: 'পাঁচ কাপ পানিতে পাঁচ গুণ তাপ, তাই পাঁচটা বরফ গলে। তাপমাত্রা তবুও ৮০°।' },
      { ask: 'দুই পাত্রের তাপ সমান করো।', at: [0, 0.1], yes: 'একই পরিমাণ পানি, একই তাপমাত্রা: তাহলে তাপও সমান।' },
    ],
    build(k) {
      const LX = -1.3, RX = 0.75;
      k.box('#56637c', 4.0, 0.08, 1.4, [0, -0.04, 0]);
      k.lathe(glass('#dbeaf5', 0.3), [[0.22, 0], [0.26, 0.55], [0.25, 0.55], [0.21, 0.02], [0, 0.02]], [LX, 0, 0]);
      k.lathe(glass('#dbeaf5', 0.3), [[0.62, 0], [0.66, 0.9], [0.65, 0.9], [0.61, 0.02], [0, 0.02]], [RX, 0, 0]);
      const waterM = mat('#ff9a5a', { transparent: true, opacity: 0.7, emissive: '#ff6a2a', emissiveIntensity: 0.25 });
      const wl = k.rod(waterM, 0.2, 1, [LX, 0, 0]), wr = k.rod(waterM, 0.6, 1, [RX, 0, 0]);
      wl.scale.y = 0.16; wl.position.y = 0.1;
      const ice = k.swarm('#e8f6ff', 6, 0.08, 'box', { transparent: true, opacity: 0.85, roughness: 0.1 });
      const tL = thermo(k, [LX + 0.45, 0, 0.3], 1.3), tR = thermo(k, [RX + 0.85, 0, 0.3], 1.3);
      const lT = k.text('', 0.26, [LX, 1.85, 0]), rT = k.text('', 0.26, [RX, 1.85, 0]);
      const bl = k.bar('#ff7a3a', 0.24, 0.9, [-2.05, 0.15, 0], 'তাপ'), br = k.bar('#ff7a3a', 0.24, 0.9, [1.95, 0.15, 0], 'তাপ');
      let s = 0, prev = -1;
      return {
        update(p, _t, dt) {
          const n = 1 + Math.round(p * 4);
          if (Math.abs(p - prev) > 0.03) { prev = p; s = 1.2; }
          s += dt; if (s > 4.5) s = 0;
          const melt = ramp(s, 0.6, 2.6), drop = ramp(s, 0.1, 0.6);
          const hr = 0.03 + 0.8 * n / 5; wr.scale.y = hr; wr.position.y = 0.02 + hr / 2;
          const T = 80 * (1 - melt);
          for (let i = 0; i < 6; i++) {
            const left = i === 0, on = left || i <= n, sz = on ? Math.max(0.0001, 1 - melt) : 0;
            const x = left ? LX : RX + ((i - 1) % 3 - 1) * 0.25, z = left ? 0 : (i > 3 ? 0.2 : -0.1);
            const top = left ? 0.36 : 0.05 + hr;
            ice.put(i, x, lerp(1.4, top, drop), z, sz);
          }
          ice.done();
          tL.set((T + 5) / 100); tR.set((T + 5) / 100);
          lT.set(`১ কাপ, ${num(Math.round(T))}°`); rT.set(`${num(n)} কাপ, ${num(Math.round(T))}°`);
          bl.set(0.2); br.set(0.2 * n);
        },
        poke() { s = 0; },
      };
    },
  },

  'পরিবহন': {
    ctl: 'কোন রড আগুনে ধরবে', ends: ['তামা', 'কাঠ'], start: 0.67, steps: 4, tap: 'নতুন মোম লাগাও',
    say: (p) => ['তামার রড: তাপ কণা থেকে কণায় দ্রুত ছুটে যায়, সব মোম একে একে গলে পড়ে। তামা খুব ভালো পরিবাহী।',
      'লোহার রড: তাপ যায়, তবে তামার চেয়ে ধীরে। অর্ধেকের মতো মোম গলল।',
      'কাচের রড: আগুনের পাশের অংশ গরম, কিন্তু তাপ প্রায় এগোয়ই না। কাচ খারাপ পরিবাহী।',
      'কাঠের রড: অন্য প্রান্ত একদম ঠান্ডা থাকে। তাই কড়াইয়ের হাতল কাঠ বা প্লাস্টিকের হয়।'][Math.round(p * 3)]!,
    goals: [
      { ask: 'কড়াইয়ের হাতলের জন্য কোনটা সবচেয়ে ভালো, যাতে হাত না পোড়ে?', at: [0.9, 1], yes: 'কাঠ তাপ প্রায় চলতেই দেয় না, তাই হাতল ঠান্ডা থাকে।' },
      { ask: 'কোন রডে তাপ সবচেয়ে দ্রুত অন্য মাথায় পৌঁছায়?', at: [0, 0.1], yes: 'ধাতুর মধ্যে তামা খুব ভালো পরিবাহী, তাই সব মোম সবার আগে গলে।' },
    ],
    build(k) {
      const X0 = -1.3, X1 = 1.5, Y = 1.0, N = 14, BEADS = 6;
      // how far heat creeps in 8 s, as a share of the rod: square root of each material's thermal diffusivity, copper = 1.
      const REACH = [1.15, 0.53, 0.07, 0.035];
      const COL = ['#c8733a', '#8d96a6', '#cfe6f2', '#a0703c'];
      k.box('#56637c', 4.0, 0.08, 1.1, [0, -0.04, 0]);
      for (const x of [-0.2, X1 - 0.1]) { k.rod('#4a5263', 0.03, Y - 0.05, [x, (Y - 0.05) / 2, 0]); k.box('#4a5263', 0.12, 0.08, 0.12, [x, Y - 0.06, 0]); }
      const fire = flame(k, [X0 + 0.1, 0.25, 0], 1.6); k.rod('#3a3f4a', 0.25, 0.25, [X0 + 0.1, 0.12, 0]);
      const RED = new Color('#ff4a1a');
      const segM = Array.from({ length: N }, () => mat('#c8733a'));
      const segs = segM.map((m, i) => k.rod(m, 0.06, (X1 - X0) / N + 0.003, [X0 + (i + 0.5) * (X1 - X0) / N, Y, 0], [0, 0, Math.PI / 2]));
      void segs;
      const wax = k.swarm('#fff3c4', BEADS, 0.07, 'ball', { roughness: 0.6 });
      const bx = Array.from({ length: BEADS }, (_, i) => X0 + (0.25 + 0.72 * (i + 1) / BEADS) * (X1 - X0));
      const name = k.text('', 0.3, [0.1, 1.6, 0]);
      let s = 0, prev = -1;
      return {
        update(p, t, dt) {
          const m = Math.round(p * 3);
          if (Math.abs(p - prev) > 0.03) { prev = p; s = 3.5; }
          s += dt; if (s > 10) s = 0;
          const tt = Math.min(s, 8), reach = REACH[m]! * Math.sqrt(tt / 8);
          fire.set(1, t);
          segM.forEach((mm, i) => { const u = (i + 0.5) / N, h = clamp(Math.exp(-((u / Math.max(0.02, reach)) ** 2)) * 1.1); mm.color.set(COL[m]!).lerp(RED, h * 0.75); mm.emissive.set('#ff3a0a'); mm.emissiveIntensity = h * 0.45; });
          for (let i = 0; i < BEADS; i++) {
            const u = (bx[i]! - X0) / (X1 - X0), hit = Math.exp(-((u / Math.max(0.02, reach)) ** 2)) > 0.45;
            let fallT = 0; if (hit) { const tHit = 8 * (u / REACH[m]! / 0.894) ** 2; fallT = Math.max(0, tt - tHit) + (s > 8 ? s - 8 : 0); }
            const y = hit ? Math.max(0.07, Y - 0.08 - 4.9 * fallT * fallT) : Y - 0.11;
            wax.put(i, bx[i]!, y, 0, hit && y <= 0.071 ? 0.7 : 1);
          }
          wax.done();
          name.set(['তামা', 'লোহা', 'কাচ', 'কাঠ'][m]!);
        },
        poke() { s = 0; },
      };
    },
  },

  'পরিচলন': {
    ctl: 'চুলার আগুন কতটা', ends: ['বন্ধ', 'খুব বেশি'], start: 0,
    say: (p) => p < 0.08 ? 'চুলা বন্ধ। পানি স্থির, কাগজের কুচি যেখানে আছে সেখানেই ভাসছে।'
      : p < 0.75 ? 'নিচের পানি গরম হয়ে হালকা হলো, মাঝখান দিয়ে ওপরে উঠছে। ওপরের ঠান্ডা পানি পাশ দিয়ে নামছে।'
      : 'খুব জোর আগুন: পানি জোরে ঘুরছে, ফুটছেও। ঘুরতে ঘুরতেই সব পানি গরম হয়ে যায়।',
    goals: [
      { ask: 'পাত্রের পানিকে নিজে নিজে ঘুরতে শুরু করাও।', at: [0.15, 1], yes: 'নিচে তাপ দিলেই গরম পানি ওঠে, ঠান্ডা পানি নামে: এটাই পরিচলন স্রোত।' },
      { ask: 'স্রোত সবচেয়ে জোরে ঘোরাও।', at: [0.85, 1], yes: 'বেশি তাপে গরম আর ঠান্ডা পানির তফাত বাড়ে, স্রোতও দ্রুত হয়।' },
    ],
    build(k) {
      const R = 0.95, H = 1.4, B = 0.45, N = 70;
      k.box('#56637c', 3.6, 0.08, 1.4, [0, -0.04, 0]);
      k.rod('#3a3f4a', 0.55, 0.3, [0, 0.15, 0]);
      const fire = flame(k, [0, 0.3, 0], 1.0), fire2 = flame(k, [-0.25, 0.3, 0.05], 0.8), fire3 = flame(k, [0.25, 0.3, -0.05], 0.8);
      k.lathe(glass('#dbeaf5', 0.22), [[R + 0.04, B], [R + 0.04, B + H], [R, B + H], [R, B + 0.03], [0, B + 0.03]], [0, 0, 0]);
      k.rod(mat('#6fb6e8', { transparent: true, opacity: 0.22, depthWrite: false }), R - 0.02, H - 0.15, [0, B + 0.03 + (H - 0.15) / 2, 0]);
      const bits = k.swarm('#ffffff', N, 0.035, 'ball', { emissive: '#ffffff', emissiveIntensity: 0.3 });
      const bub = k.swarm('#e6f6ff', 16, 0.04, 'ball', { transparent: true, opacity: 0.8 });
      const up = k.arrow('#ff6a3a', [0, 1, 0], [0, B + 0.25, 0.4], 0.05), dl = k.arrow('#5aa9ff', [0, -1, 0], [-R + 0.25, B + H - 0.4, 0.4], 0.05), dr = k.arrow('#5aa9ff', [0, -1, 0], [R - 0.25, B + H - 0.4, 0.4], 0.05);
      const phase = Array.from({ length: N }, (_, i) => (i * 0.6180339) % 1), lane = Array.from({ length: N }, (_, i) => 0.35 + ((i * 7) % 10) / 10 * 0.55);
      let run = 0;
      return {
        update(p, t, dt) {
          const v = p < 0.08 ? 0 : 0.08 + 0.42 * p;
          run += dt * v;
          fire.set(p * 1.2, t); fire2.set(p, t + 1); fire3.set(p, t + 2);
          for (let i = 0; i < N; i++) {
            const side = i % 2 ? 1 : -1, a = (phase[i]! + run) * TAU, rr = lane[i]!;
            // an oval loop in each half: up the middle, out along the top, down the wall, back along the bottom
            const cx = side * 0.47, cy = B + H / 2 - 0.05, x = cx - side * Math.cos(a) * 0.42 * rr, y = cy + Math.sin(a) * 0.52 * rr;
            bits.put(i, x, y, ((i * 13) % 7) / 7 * 0.6 - 0.3, 1);
            const hot = Math.cos(a) > 0 ? 1 : 0; void hot;
          }
          bits.done();
          const boil = ramp(p, 0.75, 1);
          for (let i = 0; i < 16; i++) { const q = (t * 0.8 + i / 16) % 1; bub.put(i, Math.sin(i * 2.3) * 0.6, B + 0.1 + q * (H - 0.3), Math.cos(i * 1.7) * 0.4, boil > 0 ? boil * (0.5 + q) : 0); }
          bub.done();
          const vis = v > 0; up.visible = dl.visible = dr.visible = vis;
          if (vis) { const L = 0.35 + 0.5 * p; up.set(L); dl.set(L); dr.set(L); }
        },
      };
    },
  },

  'বিকিরণ': {
    ctl: 'আগুন থেকে কত দূরে', ends: ['অনেক দূরে', 'খুব কাছে'], start: 0.1,
    say: (p) => { const d = lerp(3, 0.5, p), b = 30 + 10 / (d * d), w = 30 + 2.1 / (d * d); return `আগুন থেকে ${num(d, 1)} মিটার: কালো ক্যান ${num(Math.round(b))}°, সাদা ক্যান ${num(Math.round(w))}°। কিছু না ছুঁয়েই তাপ পৌঁছাচ্ছে।`; },
    goals: [
      { ask: 'কালো ক্যানকে ৫০° গরম করো।', at: [0.917, 1], yes: 'কাছে গেলে বিকিরণ অনেক বেশি পৌঁছায়, আর কালো রং প্রায় সবটা শুষে নেয়।' },
      { ask: '১ মিটারের তুলনায় দ্বিগুণ দূরত্বে গেলে তাপ কতটা কমে? সেখানে নাও।', at: [0.36, 0.44], yes: '২ মিটারে বিকিরণ ছড়িয়ে চার গুণ জায়গায় পড়ে, তাই তাপ মাত্র চার ভাগের এক ভাগ।' },
    ],
    build(k) {
      const FX = -1.7;
      k.box('#56637c', 4.4, 0.08, 1.3, [0.1, -0.04, 0]);
      for (let i = 0; i < 5; i++) k.rod('#6f4526', 0.05, 0.6, [FX + Math.cos(i * 1.26) * 0.12, 0.1, Math.sin(i * 1.26) * 0.12], [Math.PI / 2, i * 1.26, Math.PI / 2.4]);
      const f1 = flame(k, [FX, 0.12, 0], 2.0), f2 = flame(k, [FX + 0.12, 0.12, 0.08], 1.3), f3 = flame(k, [FX - 0.1, 0.12, -0.06], 1.4);
      const fireGlow = k.ball(glow('#ff8a3a', 0.18), 0.6, [FX, 0.6, 0]);
      const rays = Array.from({ length: 5 }, (_, i) => k.tube(glow('#ff9a4a', 0.75), [[0, 0, 0], [1, 0, 0]], 0.014));
      const cans = k.group(() => {
        k.rod(mat('#1b1d22', { roughness: 0.6 }), 0.2, 0.55, [0, 0.28, -0.32]); k.rod(mat('#f5f6f8', { roughness: 0.4 }), 0.2, 0.55, [0, 0.28, 0.32]);
      });
      const tb = thermo(k, [0, 0.55, -0.32], 0.9), tw = thermo(k, [0, 0.55, 0.32], 0.9);
      const bT = k.text('', 0.26, [0, 2.0, -0.32]), wT = k.text('', 0.26, [0, 1.7, 0.4], '#1d2433', 'rgba(245,246,248,0.92)');
      const dT = k.text('', 0.26, [0, 0.25, 0.75]);
      return {
        update(p, t) {
          const d = lerp(3, 0.5, p), x = FX + 0.35 + d * 1.15, I = 1 / (d * d), b = 30 + 10 * I, w = 30 + 2.1 * I;
          cans.position.x = x; tb.g.position.x = x - 0.02; tw.g.position.x = x - 0.02;
          tb.set((b - 20) / 40); tw.set((w - 20) / 40);
          bT.set(`কালো ${num(Math.round(b))}°`); wT.set(`সাদা ${num(Math.round(w))}°`); bT.position.x = x - 0.4; wT.position.x = x + 0.5;
          dT.set(`${num(d, 1)} মি`); dT.position.x = (FX + x) / 2;
          f1.set(1, t); f2.set(0.8, t + 1); f3.set(0.8, t + 2); fireGlow.scale.setScalar(1 + Math.sin(t * 5) * 0.05);
          rays.forEach((r, i) => { const y = 0.3 + i * 0.13, z = (i - 2) * 0.16, pts: V3[] = []; for (let j = 0; j <= 14; j++) { const u = j / 14, xx = lerp(FX + 0.3, x - 0.22, u); pts.push([xx, y + Math.sin(u * 22 - t * 8 + i) * 0.04, z]); } k.bend(r, pts, 0.014 + 0.01 * clamp(I / 4)); });
        },
      };
    },
  },

  'অবস্থার পরিবর্তন': {
    ctl: 'কতখানি তাপ দেওয়া হলো', ends: ['একটুও না', 'অনেক'], start: 0,
    say: (p) => { const st = stateAt(p * QT); return st.phase === 0 ? `শক্ত বরফ, ${num(Math.round(st.T))}°। তাপ পেয়ে বরফের তাপমাত্রা বাড়ছে।`
      : st.phase === 1 ? 'বরফ গলছে! তাপ দিচ্ছ, কিন্তু তাপমাত্রা আটকে আছে ০°। তাপ খরচ হচ্ছে কঠিনকে তরল বানাতে।'
      : st.phase === 2 ? `সব বরফ গলে পানি, এখন ${num(Math.round(st.T))}°। তাপ দিলে পানির তাপমাত্রা বাড়ছে।`
      : st.phase === 3 ? 'পানি ফুটছে, বাষ্প হয়ে উড়ছে। এত তাপ দিচ্ছ, তবু তাপমাত্রা আটকে আছে ১০০°।'
      : `সব পানি বাষ্প হয়ে গেছে। এখন বাষ্প আরও গরম হচ্ছে, ${num(Math.round(st.T))}°।`; },
    goals: [
      { ask: 'তাপ দিচ্ছ অথচ বরফের তাপমাত্রা বাড়ছে না। এমন মুহূর্ত খুঁজে বের করো।', at: [0.0136, 0.1216], yes: 'গলার সময় পুরো তাপ যায় বরফ ভাঙতে, তাই তাপমাত্রা ০° থেকে নড়ে না।' },
      { ask: 'ফুটন্ত পানিতে আরও তাপ দিলে কি তাপমাত্রা বাড়ে? দেখো।', at: [0.3, 0.95], yes: 'ফোটার সময় তাপমাত্রা ১০০° এ থেমে থাকে, সব তাপ যায় পানিকে বাষ্প বানাতে।' },
    ],
    build(k) {
      const PX = -1.35, GX0 = -0.25, GX1 = 2.0, GY0 = 0.35, GY1 = 2.15;
      const gx = (q: number) => lerp(GX0, GX1, q / QT), gy = (T: number) => lerp(GY0, GY1, (T + 20) / 140);
      k.box('#56637c', 4.4, 0.08, 1.2, [0.2, -0.04, 0]);
      k.rod('#3a3f4a', 0.4, 0.25, [PX, 0.12, 0]);
      const fire = flame(k, [PX, 0.25, 0], 1.0);
      k.lathe(glass('#dbeaf5', 0.28), [[0.5, 0.35], [0.52, 1.25], [0.5, 1.25], [0.48, 0.37], [0, 0.37]], [PX, 0, 0]);
      const water = k.rod(mat('#6fb6e8', { transparent: true, opacity: 0.7 }), 0.47, 1, [PX, 0, 0]);
      const ice = k.box(mat('#eaf7ff', { transparent: true, opacity: 0.85, roughness: 0.1 }), 0.55, 0.42, 0.55, [PX, 0.6, 0]);
      const bub = k.swarm('#ffffff', 14, 0.035, 'ball', { transparent: true, opacity: 0.8 });
      const steam = k.swarm('#e6eef7', 14, 0.09, 'ball', { transparent: true, opacity: 0.45 });
      k.box('#0f1a2a', GX1 - GX0 + 0.3, GY1 - GY0 + 0.3, 0.05, [(GX0 + GX1) / 2, (GY0 + GY1) / 2, -0.35]);
      k.tube('#8a94a8', [[GX0, GY0, -0.3], [GX1 + 0.05, GY0, -0.3]], 0.012); k.tube('#8a94a8', [[GX0, GY0, -0.3], [GX0, GY1, -0.3]], 0.012);
      for (const T of [0, 100]) k.tube('#3a4560', [[GX0, gy(T), -0.31], [GX1, gy(T), -0.31]], 0.008);
      k.text('০°', 0.22, [GX0 - 0.25, gy(0), -0.3]); k.text('১০০°', 0.22, [GX0 - 0.3, gy(100), -0.3]);
      k.tube(glow('#ffd24a'), CURVE.map(([q, T]) => [gx(q), gy(T), -0.29] as V3), 0.02);
      const dot = k.ball(glow('#ffffff'), 0.06), state = k.text('', 0.3, [(GX0 + GX1) / 2, GY1 + 0.45, -0.3]);
      return {
        update(p, t) {
          const st = stateAt(p * QT);
          fire.set(p < 0.002 ? 0 : 1, t);
          dot.position.set(gx(p * QT), gy(st.T), -0.25);
          const iceLeft = st.phase === 0 ? 1 : st.phase === 1 ? 1 - st.f : 0, liq = st.phase === 0 ? 0 : st.phase === 1 ? st.f : st.phase === 2 ? 1 : st.phase === 3 ? 1 - st.f : 0;
          ice.visible = iceLeft > 0.01; ice.scale.setScalar(Math.max(0.05, Math.cbrt(iceLeft))); ice.position.y = 0.37 + 0.21 * Math.cbrt(iceLeft) + 0.25 * liq;
          const wh = 0.6 * liq; water.visible = wh > 0.005; water.scale.y = Math.max(0.001, wh); water.position.y = 0.37 + wh / 2;
          const boiling = st.phase === 3 ? 1 : st.phase === 2 ? ramp(st.T, 85, 100) * 0.4 : 0;
          for (let i = 0; i < 14; i++) { const q = (t * 1.2 + i / 14) % 1; bub.put(i, PX + Math.sin(i * 2.1) * 0.3, 0.4 + q * Math.max(0.02, wh - 0.05), Math.cos(i * 1.3) * 0.25, boiling * (0.5 + q * 0.6)); }
          bub.done();
          const vap = st.phase === 3 ? 0.4 + 0.6 * st.f : st.phase === 4 ? 1 : st.phase === 2 ? ramp(st.T, 60, 100) * 0.3 : 0;
          for (let i = 0; i < 14; i++) { const q = (t * 0.35 + i / 14) % 1; steam.put(i, PX + Math.sin(i * 1.9 + q * 3) * (0.2 + q * 0.4), 1.25 + q * 1.3, Math.cos(i) * 0.2, vap * (0.6 + q)); }
          steam.done();
          state.set(['বরফ গরম হচ্ছে', 'বরফ গলছে, ০°', 'পানি গরম হচ্ছে', 'পানি ফুটছে, ১০০°', 'বাষ্প গরম হচ্ছে'][st.phase]!);
        },
      };
    },
  },

  'তাপীয় প্রসারণ': {
    ctl: 'রোদে রেললাইনের তাপমাত্রা', ends: ['১০°', '৫০°'], start: 0.5,
    say: (p) => { const T = 10 + 40 * p, g = gapMM(T); return T < 20 ? `ঠান্ডা সকাল, ${num(Math.round(T))}°। লোহার বার একটু ছোট, তাই জোড়ার ফাঁক বড়: প্রায় ${num(g, 1)} মিমি।`
      : `${num(Math.round(T))}° রোদে ১৩ মিটার লম্বা বার প্রায় ${num((7 - g), 1)} মিমি বেড়েছে, ফাঁক কমে ${num(g, 1)} মিমি। ফাঁক না রাখা লাইনটা বেঁকে যাচ্ছে।`; },
    goals: [
      { ask: 'রেলের জোড়ার ফাঁক প্রায় বন্ধ করে দাও।', at: [0.875, 1], yes: 'খুব গরমে লোহা প্রসারিত হয়ে ফাঁক প্রায় ভরে দেয়। ফাঁক না থাকলে লাইন বেঁকে যেত।' },
      { ask: 'কোন সময়ে জোড়ার ফাঁক সবচেয়ে বড় থাকে?', at: [0, 0.1], yes: 'ঠান্ডায় লোহা সংকুচিত হয়, তাই ফাঁক সবচেয়ে বড়।' },
    ],
    build(k) {
      k.box('#7a6a55', 4.4, 0.08, 2.0, [0, -0.04, 0]);
      const railM = metal('#9aa3b2');
      const track = (z: number) => { for (let i = 0; i < 10; i++) k.box('#5a3d26', 0.12, 0.06, 0.7, [-1.9 + i * 0.42, 0.03, z]); };
      track(-0.5); track(0.6);
      const L1 = [-0.18, 0.18].map((dz) => k.box(railM, 1, 0.09, 0.07, [0, 0.1, -0.5 + dz])), L2 = [-0.18, 0.18].map((dz) => k.box(railM, 1, 0.09, 0.07, [0, 0.1, -0.5 + dz]));
      const bent = [-0.18, 0.18].map((dz) => k.tube(railM, [[-2, 0.1, 0.6 + dz], [2, 0.1, 0.6 + dz]], 0.045));
      k.text('ফাঁক নেই', 0.24, [1.55, 0.45, 0.95]);
      const mag = k.group(() => { k.annulus('#e0b13c', 0.52, 0.58, [0, 0, 0], [0, 0, 0]); k.disc(mat('#0f1a2a'), 0.52, [0, 0, -0.01], [0, 0, 0]); }, [0, 1.55, -0.5]);
      const mA = k.box(railM, 0.5, 0.3, 0.05, [0, 1.55, -0.47]), mB = k.box(railM, 0.5, 0.3, 0.05, [0, 1.55, -0.47]);
      k.tube('#e0b13c', [[0, 1.0, -0.5], [0, 0.25, -0.5]], 0.012);
      const gT = k.text('', 0.26, [0, 2.3, -0.5]);
      const sun = k.ball(glow('#ffd24a'), 0.22, [-1.7, 2.3, -0.6]), halo = k.ball(glow('#ffd24a', 0.25), 0.36, [-1.7, 2.3, -0.6]);
      const tm = thermo(k, [1.55, 0.05, -0.9], 1.3);
      const tT = k.text('', 0.26, [1.55, 1.75, -0.9]);
      return {
        update(p) {
          const T = 10 + 40 * p, g = gapMM(T), gu = g * 0.012;
          L1.forEach((r) => { r.scale.x = 1.95 - gu / 2; r.position.x = -(1.95 + gu / 2) / 2; });
          L2.forEach((r) => { r.scale.x = 1.95 - gu / 2; r.position.x = (1.95 + gu / 2) / 2; });
          const G = g * 0.06; mA.position.x = -0.25 - G / 2; mB.position.x = 0.25 + G / 2;
          const amp = 0.3 * p;
          bent.forEach((b, i) => { const dz = i ? 0.18 : -0.18, pts: V3[] = []; for (let j = 0; j <= 20; j++) { const u = j / 20, x = lerp(-2, 2, u), bump = amp * Math.exp(-(((u - 0.5) / 0.14) ** 2)); pts.push([x, 0.1, 0.6 + dz - bump]); } k.bend(b, pts, 0.045); });
          gT.set(`ফাঁক ${num(g, 1)} মিমি`); void mag;
          sun.scale.setScalar(0.7 + 0.6 * p); halo.scale.setScalar(0.7 + 0.9 * p);
          tm.set((T - 0) / 55); tT.set(`${num(Math.round(T))}°`);
        },
      };
    },
  },

  'তাপ নিরোধক': {
    ctl: 'চায়ের কাপে কী মোড়ানো', ends: ['কিছু না', 'ফ্লাস্ক'], start: 0.33, steps: 4, tap: 'আবার গরম চা ঢালো',
    say: (p) => { const i = Math.round(p * 3), T = 25 + 55 * Math.exp(-60 / TAU_MIN[i]!); return [`খালি স্টিলের কাপ: তাপ সহজে বেরিয়ে যায়। এক ঘণ্টায় চা নেমে এল ${num(Math.round(T))}° তে, ঘরের সমান।`,
      `পাতলা কাপড়ে মোড়ানো: একটু ধীরে ঠান্ডা হয়, এক ঘণ্টা পরে ${num(Math.round(T))}°।`,
      `পশমের মোটা মোড়ক: ফাঁকে আটকে থাকা বাতাস তাপ আটকায়। এক ঘণ্টা পরেও ${num(Math.round(T))}°।`,
      `ফ্লাস্ক: দুই দেয়ালের মাঝে বায়ুশূন্য ফাঁক, তাপ প্রায় বেরোতেই পারে না। এক ঘণ্টা পরেও ${num(Math.round(T))}°!`][i]!; },
    goals: [
      { ask: 'এক ঘণ্টা পরেও চা ৬০° এর বেশি গরম রাখো।', at: [0.9, 1], yes: 'বায়ুশূন্য ফাঁক দিয়ে তাপ পরিবহন বা পরিচলনে যেতে পারে না, তাই ফ্লাস্কে চা গরম থাকে।' },
      { ask: 'কোন কাপে চা সবচেয়ে তাড়াতাড়ি ঠান্ডা হয়?', at: [0, 0.1], yes: 'ধাতু ভালো পরিবাহী, কোনো মোড়ক না থাকলে তাপ দ্রুত বাতাসে চলে যায়।' },
    ],
    build(k) {
      k.box('#56637c', 3.6, 0.08, 1.3, [0, -0.04, 0]);
      const cupM = metal('#c6cede');
      const cup = k.lathe(cupM, [[0.32, 0], [0.36, 0.85], [0.34, 0.85], [0.3, 0.03], [0, 0.03]], [-0.5, 0, 0]);
      const tea = k.rod(mat('#a0592a', { emissive: '#7a3a10', emissiveIntensity: 0.2 }), 0.32, 0.05, [-0.5, 0.75, 0]);
      const cloth = k.lathe(mat('#e9d4a8', { roughness: 1 }), [[0.38, 0.05], [0.4, 0.4], [0.39, 0.72]], [-0.5, 0, 0], { side: 2 });
      const wool = k.group(() => { k.lathe(mat('#c0392b', { roughness: 1 }), [[0.45, 0.02], [0.5, 0.25], [0.48, 0.5], [0.5, 0.78]], [0, 0, 0], { side: 2 }); for (let i = 0; i < 5; i++) k.ring('#e8a090', 0.47 + i * 0.006, 0.025, [0, 0.12 + i * 0.15, 0]); }, [-0.5, 0, 0]);
      const flask = k.group(() => { k.rod(mat('#2b6cb0', { roughness: 0.4 }), 0.5, 1.15, [0, 0.58, 0]); k.rod(metal('#dfe5ee'), 0.36, 0.08, [0, 1.19, 0]); k.rod('#1b2a44', 0.3, 0.22, [0, 1.32, 0]); }, [-0.5, 0, 0]);
      const steam = k.swarm('#ffffff', 12, 0.06, 'ball', { transparent: true, opacity: 0.4 });
      const tm = thermo(k, [0.6, 0, 0.1], 1.5), tT = k.text('', 0.3, [0.6, 1.95, 0.1]);
      const clock = k.group(() => { k.disc('#f4ead2', 0.38, [0, 0, 0], [0, 0, 0]); k.ring('#3a4459', 0.38, 0.03, [0, 0, 0.01], [0, 0, 0]); }, [1.5, 1.2, 0]);
      const hand = k.box('#1d2433', 0.03, 0.3, 0.02, [1.5, 1.2, 0.04]);
      const cT = k.text('', 0.26, [1.5, 0.55, 0]);
      let s = 0, prev = -1;
      return {
        update(p, t, dt) {
          const i = Math.round(p * 3);
          if (Math.abs(p - prev) > 0.03) { prev = p; s = 4.2; }
          s += dt; if (s > 7.5) s = 0;
          const min = 60 * Math.min(1, s / 5), T = 25 + 55 * Math.exp(-min / TAU_MIN[i]!);
          cup.visible = tea.visible = i < 3; cloth.visible = i === 1; wool.visible = i === 2; flask.visible = i === 3;
          const hot = (T - 25) / 55;
          for (let j = 0; j < 12; j++) { const q = (t * 0.4 + j / 12) % 1; steam.put(j, -0.5 + Math.sin(j * 2 + q * 4) * 0.12, (i === 3 ? 1.45 : 0.85) + q * 0.9, Math.cos(j) * 0.1, i === 3 ? 0 : hot * (0.6 + q)); }
          steam.done();
          tm.set((T - 15) / 75); tT.set(`${num(Math.round(T))}°`);
          hand.rotation.z = -min / 60 * TAU; hand.position.set(1.5 + Math.sin(min / 60 * TAU) * 0.13, 1.2 + Math.cos(min / 60 * TAU) * 0.13, 0.04); void clock;
          cT.set(`${num(Math.round(min))} মিনিট`);
        },
        poke() { s = 0; },
      };
    },
  },

  'থার্মোমিটার': {
    ctl: 'শরীরের তাপমাত্রা', ends: ['৩৫°', '৪২°'], start: 0.8,
    say: (p) => { const C = 35 + 7 * p, F = C * 9 / 5 + 32; return C < 36.2 ? `${num(C, 1)}° সেলসিয়াস (${num(F, 1)}° ফা)। শরীর বেশি ঠান্ডা, গরম কাপড় দরকার।`
      : C < 37.6 ? `${num(C, 1)}° সেলসিয়াস (${num(F, 1)}° ফা)। এটাই সুস্থ শরীরের স্বাভাবিক তাপমাত্রা।`
      : C < 39.6 ? `${num(C, 1)}° সেলসিয়াস (${num(F, 1)}° ফা)। জ্বর! গরমে তরল প্রসারিত হয়ে ওপরে উঠেছে।`
      : `${num(C, 1)}° সেলসিয়াস (${num(F, 1)}° ফা)। খুব বেশি জ্বর, এখনই ডাক্তার দেখাতে হবে।`; },
    goals: [
      { ask: 'সুস্থ মানুষের তাপমাত্রা ৯৮.৬° ফারেনহাইট। সেলসিয়াসে সেটা কোথায়?', at: [0.229, 0.343], yes: '৯৮.৬° ফারেনহাইট মানে ৩৭° সেলসিয়াস: শরীরের স্বাভাবিক তাপমাত্রা।' },
      { ask: 'থার্মোমিটারে জ্বর দেখাচ্ছে ১০২° ফারেনহাইট। সেলসিয়াসে কত? সেখানে নাও।', at: [0.52, 0.59], yes: '১০২° ফারেনহাইট প্রায় ৩৯° সেলসিয়াস: জ্বর।' },
    ],
    build(k) {
      const X0 = -1.3, X1 = 1.9, Y = 1.35, xc = (C: number) => lerp(X0 + 0.25, X1 - 0.15, (C - 34.5) / 8);
      k.box('#56637c', 4.0, 0.08, 1.2, [0, -0.04, 0]);
      for (const x of [-1.2, 1.3]) { k.rod('#4a5263', 0.03, Y - 0.15, [x, (Y - 0.15) / 2, -0.1]); }
      k.box(mat('#f4f7fb', { transparent: true, opacity: 0.55 }), X1 - X0, 0.36, 0.2, [(X0 + X1) / 2, Y, -0.05]);
      k.ball('#c0c8d6', 0.24, [X0 - 0.05, Y, -0.05]);
      const fill = k.rod(mat('#e5484d', { emissive: '#e5484d', emissiveIntensity: 0.3 }), 0.12, 1, [0, Y, 0], [0, 0, Math.PI / 2]);
      k.ball(mat('#e5484d', { emissive: '#e5484d', emissiveIntensity: 0.3 }), 0.19, [X0 - 0.05, Y, 0.04]);
      for (let C = 35; C <= 42; C++) { k.box('#1d2433', 0.015, 0.1, 0.01, [xc(C), Y - 0.12, 0.06]); k.text(num(C), 0.22, [xc(C), Y - 0.45, 0.06], C === 37 ? '#9dffcb' : '#ffffff'); }
      for (let F = 96; F <= 106; F += 2) { const C = (F - 32) * 5 / 9; k.box('#1d2433', 0.015, 0.1, 0.01, [xc(C), Y + 0.12, 0.06]); k.text(num(F), 0.22, [xc(C), Y + 0.45, 0.06], '#ffd59a'); }
      k.text('সেলসিয়াস', 0.24, [X0 - 0.75, Y - 0.45, 0.06]); k.text('ফারেনহাইট', 0.24, [X0 - 0.75, Y + 0.45, 0.06], '#ffd59a');
      const mark = k.box(glow('#ffffff'), 0.05, 0.62, 0.02, [0, Y, 0.15]);
      const kid = k.person({ shirt: '#57b86a', scale: 0.7 }, [2.45, 0, 0.3], -0.4);
      const sweat = k.swarm('#9ad7ff', 3, 0.03, 'drop');
      return {
        update(p, t) {
          const C = 35 + 7 * p, xe = xc(C), x0 = X0 - 0.05, L = xe - x0;
          fill.scale.y = L; fill.position.x = x0 + L / 2; mark.position.x = xe;
          kid.mood(C < 36.2 ? -0.3 : C < 37.6 ? 1 : C < 39.6 ? -0.5 : -1);
          for (let i = 0; i < 3; i++) { const q = (t * 0.6 + i / 3) % 1; sweat.put(i, 2.45 + (i - 1) * 0.12, 1.12 - q * 0.25, 0.5, C > 38 ? 1 : 0); } sweat.done();
        },
      };
    },
  },
};

/** 1 kg of ice from -20 °C: heat in kJ at the corners of the heating curve. */
const CURVE: [number, number][] = [[0, -20], [42, 0], [376, 0], [794, 100], [3051, 100], [3091, 120]];
const QT = 3091;
function stateAt(q: number): { phase: number; T: number; f: number } {
  for (let i = 0; i < CURVE.length - 1; i++) {
    const [a, Ta] = CURVE[i]!, [b, Tb] = CURVE[i + 1]!;
    if (q <= b || i === CURVE.length - 2) { const f = clamp((q - a) / (b - a)); return { phase: i, T: lerp(Ta, Tb, f), f }; }
  }
  return { phase: 4, T: 120, f: 1 };
}
/** The joint gap of 13 m steel rails laid with 7 mm at 10 °C. */
const gapMM = (T: number) => Math.max(0.2, 7 - 13000 * 1.2e-5 * (T - 10));
/** Cooling time constants in minutes for bare steel, cloth, wool and a vacuum flask. */
const TAU_MIN = [10, 25, 60, 400];

export default scenes;
