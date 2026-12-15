/** চাঁদ ও চন্দ্রকলা: phases drawn from the real sun-earth-moon geometry, tides, eclipses, the landing and the craters. */
import { type CategoryScenes, type Kit, type V3, clamp, lerp, ramp, num, bn, glow, mat, glass, TAU } from './kit';
import { lift, fade, paint, body, star, starfield, orbit, puff, sunlit, flat, dots, rng, halo } from './space-parts';
import { CircleGeometry, RingGeometry, SphereGeometry, Vector3, type BufferAttribute, type MeshBasicMaterial } from 'three';

const MONTH = 29.53;
const lit = (e: number) => (1 - Math.cos(e)) / 2;

/**
 * The phase rig. On the left, the orbit seen from above the north pole: the
 * sun's light comes from the left, the moon goes round anticlockwise and
 * always shows the earth the same face. On the right, a window on the sky:
 * the same moon as someone in Bangladesh sees it, lit from where the sun
 * really is, so the phase is worked out, not drawn.
 */
function rig(k: Kit, D: V3, W: V3, o: { Rm?: number; big?: number; win?: boolean } = {}) {
  const Rm = o.Rm ?? 1.1, big = o.big ?? 0.62;
  const sunFar = k.group(undefined, [D[0] - 60, D[1], D[2]]);
  star(k, 0.2, [D[0] - Rm - 0.75, D[1] + 0.9, 0], { halo: '#ffb347', haloSize: 4 });
  const rays = [-0.6, 0, 0.6].map((dy) => k.arrow('#ffd24a', [1, 0, 0], [D[0] - Rm - 0.7, D[1] + dy, 0], 0.028));
  rays.forEach((r) => r.set(0.38));
  orbit(k, Rm, D, '#8090c0', 0.5, [0, 0, 0]);
  const eg = k.group(undefined, D); const keep = k.at; k.at = eg;
  const earth = body(k, 'earth', 0.34, [0, 0, 0], { night: 0.2 }); earth.rotation.x = Math.PI / 2;
  k.at = keep;
  const mg = k.group(undefined, D); k.at = mg;
  const moon = body(k, 'moon', 0.15, [Rm, 0, 0], { night: 0.07 }); moon.rotation.set(Math.PI / 2, 0, Math.PI / 2);
  k.at = keep;
  // The window on the sky.
  const win = k.group(undefined, W); k.at = win;
  if (o.win !== false) { k.disc(flat('#0a1130'), big * 1.55, [0, 0, -0.3], [0, 0, 0]); halo(k, '#6f80c8', big * 1.55, big * 1.6, [0, 0, -0.29], 0.8); }
  const sky = dots(k, 40, 0.012, '#ffffff'); const r = rng(5);
  const sp = Array.from({ length: 40 }, () => { const a = r() * TAU, d = Math.sqrt(r()) * big * 1.45; return [Math.cos(a) * d, Math.sin(a) * d, r()] as const; });
  const bigMoon = body(k, 'moon', big, [0, 0, 0], { night: 0.035 }); bigMoon.rotation.y = -Math.PI / 2;
  const lamp = k.group();
  k.at = keep;
  return {
    eg, mg, moon, earth, win, bigMoon, lamp, sunFar,
    /** e: angle from the sun to the moon as seen from earth, 0 at new moon, growing every day. */
    set(e: number, spin = 0) {
      mg.rotation.z = Math.PI + e; eg.rotation.z = spin;
      earth.m.litBy(sunFar); moon.m.litBy(sunFar);
      lamp.position.set(Math.sin(e) * 60, 0, -Math.cos(e) * 60); bigMoon.m.litBy(lamp);
      // Fewer stars show when the moon is bright.
      const show = 1 - lit(e) * 0.8;
      sp.forEach(([x, y, w], i) => sky.put(i, x, y, -0.25, w < show ? 0.6 + w : 0)); sky.done();
    },
  };
}

const scenes: CategoryScenes = {
  'অমাবস্যা': {
    ctl: 'অমাবস্যা থেকে কত দিন', ends: ['৪ দিন আগে', '৪ দিন পরে'], start: 0.1,
    say: (p) => {
      const d = (p - 0.5) * 8;
      return Math.abs(d) < 0.6 ? 'অমাবস্যা: চাঁদ সূর্য আর পৃথিবীর মাঝে। আলো পড়ছে ওপাশে, আমাদের দিকটা অন্ধকার। আকাশে তারার মেলা!'
        : d < 0 ? `অমাবস্যার ${num(-d)} দিন আগে: ভোরের আকাশে সরু চাঁদ, বাঁ দিকে আলো। চাঁদ সূর্যের দিকে সরছে।`
        : `অমাবস্যার ${num(d)} দিন পরে: সন্ধ্যার পশ্চিম আকাশে নতুন সরু চাঁদ, ডান দিকে আলো।`;
    },
    goals: [
      { ask: 'চাঁদ আকাশে আছে, অথচ একটুও দেখা যায় না। কখন?', at: [0.44, 0.56], yes: 'চাঁদের আলোকিত পিঠ তখন সূর্যের দিকে, আমাদের দিকে অন্ধকার পিঠ।' },
      { ask: 'অমাবস্যার পর প্রথম সরু চাঁদ ফেরাও।', at: [0.62, 1], yes: 'চাঁদ এগিয়ে গেলে আলোকিত পিঠের একটা সরু ফালি আবার আমাদের দিকে ফেরে।' },
    ],
    build(k) {
      lift(k); starfield(k, 110, 9, 4, -2.6, 1.2, 21);
      const R = rig(k, [-0.75, 1.2, 0], [1.85, 1.2, 0]);
      k.text('পৃথিবী থেকে দেখা', 0.27, [1.85, 2.35, 0], '#c9d4ff');
      return (p) => { R.set((p - 0.5) * 8 / MONTH * TAU); };
    },
  },

  'প্রথমার্ধ': {
    ctl: 'সন্ধ্যা থেকে কয়টা বাজে', ends: ['সন্ধ্যা ৬টা', 'রাত ১২টা'], start: 0.5,
    say: (p) => {
      const h = 6 + p * 6;
      return p < 0.12 ? 'সন্ধ্যা ৬টা: সূর্য সবে ডুবেছে, অর্ধেক চাঁদ প্রায় মাথার ওপরে। ডান দিকটা আলো, যেদিকে সূর্য গেছে।'
        : p < 0.88 ? `রাত ${num(Math.floor(h))}টা: পৃথিবী ঘুরছে, তাই চাঁদ পশ্চিমে হেলে পড়ছে। আকৃতি কিন্তু একই অর্ধেক।`
        : 'মাঝরাত: প্রথমার্ধের চাঁদ পশ্চিম আকাশে ডুবে যাচ্ছে।';
    },
    goals: [
      { ask: 'অর্ধেক চাঁদ মাথার ওপরে, কখন?', at: [0, 0.12], yes: 'প্রথমার্ধে চাঁদ সূর্যের থেকে চার ভাগের এক পাক এগিয়ে, তাই সূর্য ডুবলেই সে মাথার ওপরে।' },
      { ask: 'এবার চাঁদকে পশ্চিমে ডুবিয়ে দাও।', at: [0.9, 1], yes: 'প্রথমার্ধের চাঁদ মাঝরাতে ডোবে।' },
    ],
    build(k) {
      lift(k); starfield(k, 110, 9, 4, -2.6, 1.2, 22);
      const D: V3 = [-0.85, 1.15, 0], W: V3 = [1.6, 1.15, 0];
      const R = rig(k, D, W, { win: false, big: 0.32 });
      // The observer on the spinning earth, and the line from them to the moon.
      const keep = k.at; k.at = R.eg;
      const who = k.group(undefined, [0, 0, 0]); k.at = who; k.box(glow('#57e4a0'), 0.05, 0.16, 0.05, [0.36, 0, 0.02]); k.box(glow('#57e4a0'), 0.03, 0.5, 0.02, [0.32, 0, 0.01]);
      k.at = keep;
      // A sky seen from Bangladesh: south ahead, west on the right.
      const skyM = flat('#1c2f6a'); k.mesh(new CircleGeometry(1.2, 48, 0, Math.PI), skyM, [W[0], W[1] - 0.75, -0.35]);
      k.box('#2c4a2a', 2.5, 0.08, 0.3, [W[0], W[1] - 0.77, -0.2]);
      k.box('#e9d7b8', 0.16, 0.14, 0.1, [W[0] - 0.4, W[1] - 0.66, -0.1]); k.cone('#c0563a', 0.14, 0.1, [W[0] - 0.4, W[1] - 0.54, -0.1]);
      k.text('পশ্চিম', 0.28, [W[0] + 1.05, W[1] - 1.0, 0], '#c9d4ff'); k.text('পুব', 0.28, [W[0] - 1.05, W[1] - 1.0, 0], '#c9d4ff');
      const clock = k.text('', 0.28, [W[0], W[1] + 0.9, 0], '#ffe9a8');
      return (p) => {
        const h = p * 6, spin = Math.PI * 1.5 + h / 24 * TAU;
        R.set(Math.PI / 2, 0); who.rotation.z = spin;
        // From overhead at six to the western horizon at midnight.
        const a = Math.PI / 2 - h / 6 * (Math.PI / 2) * 0.98;
        R.win.position.set(W[0] + Math.cos(a) * 1.05, W[1] - 0.75 + Math.sin(a) * 1.05, 0);
        paint({ material: skyM }, `#${[0x1c, 0x2f, 0x6a].map((c) => Math.round(c * (1 - p * 0.55)).toString(16).padStart(2, '0')).join('')}`);
        clock.set(`রাত ${bn(String(Math.floor(6 + h)))}টা`.replace('রাত ৬টা', 'সন্ধ্যা ৬টা').replace('রাত ১২টা', 'রাত ১২টা'));
      };
    },
  },

  'পূর্ণিমা': {
    ctl: 'পূর্ণিমার কত কাছে', ends: ['অর্ধেক চাঁদ', 'পূর্ণিমা'], start: 0.1,
    say: (p) => {
      const e = Math.PI / 2 * (1 + p), a = 180 - e * 180 / Math.PI, I = Math.pow(10, -0.4 * (0.026 * a + 4e-9 * a ** 4)) / 0.0912;
      return p > 0.95 ? 'পূর্ণিমা! পৃথিবী মাঝখানে, চাঁদের পুরো আলোকিত পিঠ আমাদের দিকে। আলো অর্ধেক চাঁদের প্রায় দশ গুণ।'
        : p < 0.12 ? 'অর্ধেক চাঁদ। আলো পাশ থেকে পড়ছে, গর্তগুলোর লম্বা ছায়ায় অনেকটা আলো হারিয়ে যায়।'
        : `চাঁদ ফুলে উঠছে। এখন আলো অর্ধেক চাঁদের ${num(I, 1)} গুণ, শেষের দিকে হঠাৎ অনেক বাড়ে।`;
    },
    goals: [
      { ask: 'চাঁদ প্রায় পুরো গোল দেখায়, অথচ আলো পূর্ণিমার অর্ধেকও নয়। এমন রাত খোঁজো।', at: [0.5, 0.68], yes: 'পূর্ণিমার ঠিক আগেও গর্তের ছায়া থাকে। ছায়া মিলিয়ে গেলে তবেই আলো ঝলমল করে।' },
      { ask: 'মাঠে এত আলো চাই যে নিজের ছায়া দেখা যায়।', at: [0.95, 1], yes: 'পূর্ণিমায় চাঁদের আলো অর্ধেক চাঁদের প্রায় দশ গুণ।' },
    ],
    build(k) {
      lift(k); starfield(k, 110, 9, 4, -2.6, 1.2, 23);
      const R = rig(k, [-0.95, 1.3, 0], [1.5, 1.75, 0], { big: 0.45 });
      const ground = flat('#16261a'); k.box(ground, 2.3, 0.08, 0.6, [1.5, 0.2, 0]);
      const kid = k.person({ shirt: '#f0b429', scale: 0.35 }, [1.2, 0.24, 0]);
      const shadow = k.mesh(new CircleGeometry(0.22, 24), flat('#000000', 0.6), [1.3, 0.25, 0.05], [-Math.PI / 2, 0, 0]);
      k.box('#d9c9a8', 0.22, 0.2, 0.14, [1.95, 0.34, 0]); k.cone('#8a3a2a', 0.18, 0.14, [1.95, 0.51, 0]);
      const bar = k.bar('#ffe58a', 0.18, 1.3, [2.55, 0.2, 0], ''); k.text('আলো', 0.28, [2.55, 0, 0], '#ffe9a8');
      return (p) => {
        const e = Math.PI / 2 * (1 + p), a = 180 - e * 180 / Math.PI, I = Math.pow(10, -0.4 * (0.026 * a + 4e-9 * a ** 4));
        R.set(e); bar.set(I);
        const g = clamp(I); paint({ material: ground }, `rgb(${Math.round(22 + g * 60)},${Math.round(38 + g * 80)},${Math.round(26 + g * 50)})`);
        fade(shadow, ramp(I, 0.4, 0.95) * 0.7); kid.mood(0.2 + g * 0.8);
      };
    },
  },

  'শেষার্ধ': {
    ctl: 'চান্দ্রমাসের কত দিন', ends: ['অমাবস্যা', 'পরের অমাবস্যা'], start: 0.5,
    say: (p) => {
      const d = p * MONTH;
      return d < 1 || d > 28.5 ? 'অমাবস্যা: চাঁদ দেখা যায় না।'
        : Math.abs(d - 7.4) < 1.2 ? 'প্রথমার্ধ: ডান দিকে আলো। চাঁদ বাড়ছে।'
        : Math.abs(d - 14.8) < 1.2 ? 'পূর্ণিমা: পুরো গোল।'
        : Math.abs(d - 22.1) < 1.2 ? 'শেষার্ধ: বাঁ দিকে আলো। চাঁদ কমছে, মাঝরাতে ওঠে, সকালেও আকাশে থাকে।'
        : d < 14.8 ? `${num(d)} দিন: আলো ডান দিক থেকে বাড়ছে।` : `${num(d)} দিন: আলো ডান দিক থেকে কমছে, বাঁ দিকে সরে যাচ্ছে।`;
    },
    goals: [
      { ask: 'শেষার্ধ খোঁজো: অর্ধেক চাঁদ, বাঁ দিকে আলো।', at: [0.71, 0.79], yes: 'পূর্ণিমার পর আলো কমতে কমতে বাঁ দিকের অর্ধেকটা থাকে। এটাই শেষার্ধ।' },
      { ask: 'এবার তার উল্টোটা: ডান দিকে আলো, অর্ধেক চাঁদ।', at: [0.21, 0.29], yes: 'প্রথমার্ধে আলো ডানে, শেষার্ধে বাঁয়ে। তা দেখেই বলা যায় চাঁদ বাড়ছে না কমছে।' },
    ],
    build(k) {
      lift(k); starfield(k, 110, 9, 4, -2.6, 1.4, 24);
      const R = rig(k, [-0.95, 1.55, 0], [1.55, 1.55, 0], { big: 0.5 });
      // The same face always looks at us: a little flag on the near side.
      const keep = k.at; k.at = R.mg; k.ball(glow('#ff6b5e'), 0.035, [1.0 - 0.13, 0, 0.03]); k.at = keep;
      const strip = Array.from({ length: 8 }, (_, i) => {
        const x = -1.9 + i * 0.54, m = body(k, 'moon', 0.17, [x, 0.25, 0], { night: 0.06 }); m.rotation.y = -Math.PI / 2;
        const l = k.group(undefined, [x, 0.25, 0]); const e = i / 8 * TAU; l.position.set(x + Math.sin(e) * 40, 0.25, -Math.cos(e) * 40);
        return { m, l };
      });
      const ring = halo(k, '#ffd24a', 0.22, 0.26, [0, 0.25, 0.02], 0.95);
      const day = k.text('', 0.26, [-0.95, 2.85, 0], '#ffe9a8');
      return (p) => {
        const e = p * TAU; R.set(e);
        strip.forEach(({ m, l }) => m.m.litBy(l));
        const i = Math.round(p * 8) % 8; ring.position.x = -1.9 + i * 0.54;
        day.set(`${num(Math.min(29.5, p * MONTH), 1)} দিন`);
      };
    },
  },

  'জোয়ার-ভাটা': {
    ctl: 'অমাবস্যার পর কত দিন', ends: ['অমাবস্যা', 'পরের অমাবস্যা'], start: 0.1, tap: 'ঘড়ি জোরে চালাও',
    say: (p) => {
      const c = Math.abs(Math.cos(p * TAU));
      return c > 0.9 ? 'চাঁদ, পৃথিবী আর সূর্য এক সারিতে। দুজনের টান মিলে জোয়ার সবচেয়ে উঁচু, ভাটা সবচেয়ে নিচু: ভরা কটাল।'
        : c < 0.3 ? 'চাঁদ আর সূর্য আড়াআড়ি টানছে, একজনের ফোলা অন্যজন কিছুটা কাটিয়ে দেয়। জোয়ার ছোট: মরা কটাল।'
        : 'চাঁদ পানি টানে, দুই পাশে দুটো ফোলা। পৃথিবী ঘুরলে প্রতিটি তীরে দিনে দুবার জোয়ার আসে।';
    },
    goals: [
      { ask: 'পূর্ণিমার দিনে জোয়ার কত বড়, দেখো।', at: [0.44, 0.56], yes: 'চাঁদ আর সূর্যের টান এক সারিতে পড়লে জোয়ার সবচেয়ে বড়, একে বলে ভরা কটাল।' },
      { ask: 'শেষার্ধের দিনে জোয়ার কেমন? খুঁজে দেখো।', at: [0.7, 0.8], yes: 'আধখানা চাঁদের দিনে দুই টান আড়াআড়ি, তাই জোয়ার সবচেয়ে ছোট।' },
    ],
    build(k) {
      lift(k); starfield(k, 110, 9, 4, -2.6, 1.2, 25);
      const D: V3 = [-0.7, 1.25, 0], Re = 0.55, Rm = 1.25;
      const sunFar = k.group(undefined, [D[0] - 60, D[1], 0]);
      star(k, 0.2, [D[0] - 1.6, D[1] + 1.0, 0], { halo: '#ffb347', haloSize: 4 });
      [-0.5, 0, 0.5].forEach((dy) => k.arrow('#ffd24a', [1, 0, 0], [D[0] - 1.6, D[1] + dy, 0], 0.028).set(0.35));
      orbit(k, Rm, D, '#8090c0', 0.45, [0, 0, 0]);
      const water = k.mesh(new CircleGeometry(1, 96), flat('#3f8fe0', 0.85), [D[0], D[1], -0.02]);
      const pos = water.geometry.getAttribute('position') as BufferAttribute;
      const eg = k.group(undefined, D); const keep = k.at; k.at = eg;
      const earth = body(k, 'earth', Re, [0, 0, 0], { night: 0.15 }); earth.rotation.x = Math.PI / 2;
      const spot = k.ball(glow('#57e4a0'), 0.05, [Re, 0, 0.02]);
      k.at = keep;
      const mg = k.group(undefined, D); k.at = mg; const moon = body(k, 'moon', 0.16, [Rm, 0, 0], { night: 0.08 }); k.at = keep;
      // The shore at the green dot: a gauge and a mangrove whose roots go under twice a day.
      const G: V3 = [1.95, 0.35, 0];
      k.box('#6e5a3e', 1.0, 0.1, 0.5, [G[0], G[1] - 0.05, 0]);
      k.box('#d9dee8', 0.05, 1.7, 0.05, [G[0] + 0.38, G[1] + 0.85, 0.1]);
      for (let i = 0; i <= 8; i++) k.box('#3a4256', 0.12, 0.015, 0.06, [G[0] + 0.38, G[1] + 0.2 + i * 0.18, 0.12]);
      const sea = k.box(flat('#3f8fe0', 0.7), 1.0, 1, 0.45, [G[0], G[1], 0]);
      k.rod('#6b4a2a', 0.04, 1.0, [G[0] - 0.15, G[1] + 0.6, -0.1]); k.ball('#2f7a3a', 0.3, [G[0] - 0.15, G[1] + 1.15, -0.1]).scale.set(1.2, 0.8, 1);
      for (let i = 0; i < 5; i++) k.rod('#7a5a38', 0.015, 0.28, [G[0] - 0.4 + i * 0.12, G[1] + 0.14, 0.05]);
      const hiMark = k.box(glow('#ffd24a'), 0.3, 0.02, 0.02, [G[0] + 0.38, 0, 0.16]), loMark = k.box(glow('#ff8a6a'), 0.3, 0.02, 0.02, [G[0] + 0.38, 0, 0.16]);
      k.text('তীর', 0.28, [G[0], G[1] - 0.3, 0], '#c9d4ff');
      let clock = 0, fast = 0;
      return {
        update(p, t, dt) {
          fast = Math.max(0, fast - dt * 0.3); clock += dt * (1 + fast * 4);
          const th = Math.PI + p * TAU, Am = 0.13, As = 0.06;
          mg.rotation.z = th; moon.m.litBy(sunFar); earth.m.litBy(sunFar);
          const h = (f: number) => Am * Math.cos(2 * (f - th)) + As * Math.cos(2 * (f - Math.PI));
          for (let i = 1; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), f = Math.atan2(y, x), r = Re + 0.05 + h(f); pos.setXY(i, Math.cos(f) * r, Math.sin(f) * r); }
          pos.needsUpdate = true; water.geometry.computeBoundingBox(); water.geometry.computeBoundingSphere();
          const spin = clock * TAU / 6; eg.rotation.z = spin; void spot;
          const lev = h(spin), amp = Math.hypot(Am + As * Math.cos(2 * (Math.PI - th)), As * Math.sin(2 * (Math.PI - th)));
          const y0 = G[1] + 0.85, sc = 3.2; sea.scale.y = Math.max(0.05, y0 + lev * sc - G[1]); sea.position.y = G[1] + sea.scale.y / 2;
          hiMark.position.y = y0 + amp * sc; loMark.position.y = y0 - amp * sc;
        },
        poke() { fast = 1; },
      };
    },
  },

  'সূর্যগ্রহণ': {
    ctl: 'চাঁদ পৃথিবী থেকে কত দূরে', ends: ['সবচেয়ে কাছে', 'সবচেয়ে দূরে'], start: 0.75,
    say: (p) => {
      const d = lerp(356500, 406700, p), r = 3474 / (d - 6371) / 0.00931;
      return r > 1.005 ? `চাঁদ ${bn(String(Math.round(d / 1000)))} হাজার কিমি দূরে, আকাশে সূর্যের চেয়ে একটু বড়। পুরো ঢেকে দিল: দিনেই আঁধার, চারপাশে করোনা!`
        : r > 0.99 ? 'চাঁদ আর সূর্য আকাশে প্রায় ঠিক সমান। ঢাকা পড়ল কোনোমতে, অল্প কয়েক মুহূর্তের জন্য।'
        : `চাঁদ ${bn(String(Math.round(d / 1000)))} হাজার কিমি দূরে, তাই একটু ছোট দেখায়। চারপাশে আগুনের আংটি থেকে যায়।`;
    },
    goals: [
      { ask: 'পুরো সূর্য ঢেকে দিনের বেলা রাত নামাও।', at: [0, 0.4], yes: 'সূর্য চাঁদের প্রায় ৪০০ গুণ বড়, আবার প্রায় ৪০০ গুণ দূরে। চাঁদ কাছে এলে একটু বড় দেখায়, পুরো ঢেকে দেয়।' },
      { ask: 'এবার এমন গ্রহণ করো যাতে সূর্যের আংটি থেকে যায়।', at: [0.6, 1], yes: 'দূরে থাকলে চাঁদ সূর্যের চেয়ে ছোট দেখায়, পুরোটা ঢাকতে পারে না।' },
    ],
    build(k) {
      lift(k);
      const S: V3 = [0, 1.7, 0], Rs = 0.85;
      const skyM = flat('#3d6fb8'); k.disc(skyM, 1.45, [S[0], S[1], -0.4], [0, 0, 0]);
      const stars = dots(k, 24, 0.015, '#ffffff'); const r0 = rng(9);
      for (let i = 0; i < 24; i++) { const a = r0() * TAU, d = 1.0 + r0() * 0.4; stars.put(i, S[0] + Math.cos(a) * d, S[1] + Math.sin(a) * d, -0.35, 1); } stars.done();
      const corona = puff(k, '#e8f0ff', Rs * 3.6, [S[0], S[1], -0.2], 0, true);
      const sun = star(k, Rs, S, { halo: '#ffcf70', haloSize: 1.6 });
      const moonM = flat('#0e1220'); const moon = k.mesh(new CircleGeometry(1, 64), moonM, [S[0], S[1], 0.9]);
      k.text('খালি চোখে নয়!', 0.28, [S[0] + 1.35, S[1] + 1.15, 0], '#ff9c8a');
      // Underneath: earth, moon and the tip of the moon's shadow.
      const y = 0.15, E0 = -1.7, sc = 3.6 / 400000;
      const earth = body(k, 'earth', 0.22, [E0, y, 0], { night: 0.2 }); const sunFar = k.group(undefined, [80, y, 0]);
      const m2 = body(k, 'moon', 0.08, [0, y, 0], { night: 0.1 });
      const coneM = flat('#000000', 0.55); const cone = k.cone(coneM, 0.08, 1, [0, y, 0], [0, 0, Math.PI / 2]);
      k.arrow('#ffd24a', [-1, 0, 0], [2.3, y, 0], 0.03).set(0.4);
      const dist = k.text('', 0.28, [0, y + 0.35, 0], '#c9d4ff');
      let s = 0;
      return (p, _t, dt) => {
        s = (s + dt) % 7;
        const d = lerp(356500, 406700, p), ratio = 3474 / (d - 6371) / 0.00931;
        const slide = s < 2 ? 1 - s / 2 : s < 5 ? 0 : -(s - 5) / 2, off = slide * Rs * 2.3;
        moon.scale.setScalar(Rs * ratio); moon.position.x = S[0] + off;
        const cover = Math.abs(off) < 0.02 && ratio > 1;
        fade(corona, cover ? 0.75 : 0); fade(sun.halo, cover ? 0 : 0.85);
        paint({ material: skyM }, cover ? '#0b1230' : Math.abs(off) < Rs ? '#2a4c88' : '#3d6fb8'); stars.mesh.visible = cover;
        const surf = E0 + 0.22, mx = surf + (d - 6371) * sc * 0.9; m2.position.x = mx; earth.m.litBy(sunFar); m2.m.litBy(sunFar);
        const L = 373100 * sc * 0.9; cone.scale.set(1, L, 1); cone.position.x = mx - L / 2;
        dist.set(`${bn(String(Math.round(d / 1000)))} হাজার কিমি`); dist.position.x = (surf + mx) / 2;
      };
    },
  },

  'চন্দ্রগ্রহণ': {
    ctl: 'গ্রহণের কতক্ষণ পেরোল', ends: ['শুরুর আগে', 'শেষের পরে'], start: 0.05,
    say: (p) => {
      const y = Math.abs(p - 0.5) * 1.9;
      return y > 0.45 ? 'পূর্ণিমার চাঁদ এখনো পৃথিবীর ছায়ার বাইরে। ঝলমলে সাদা।'
        : y > 0.2 ? 'চাঁদ পৃথিবীর ছায়ায় ঢুকছে, যেন কেউ গোল কামড় দিয়েছে।'
        : 'পুরো ছায়ায়ও চাঁদ কালো নয়, তামাটে লাল! পৃথিবীর বাতাস লাল আলো বাঁকিয়ে চাঁদে ফেলছে।';
    },
    goals: [
      { ask: 'চাঁদ পুরো তামাটে লাল হয়ে গেছে, এমন সময় খোঁজো।', at: [0.42, 0.58], yes: 'পৃথিবীর বাতাস নীল আলো ছড়িয়ে দেয়, লাল আলো বেঁকে ছায়ার ভেতরে পৌঁছায়।' },
      { ask: 'চাঁদের অর্ধেকটা ছায়ায়, এমন সময় খোঁজো।', at: [0.3, 0.38], yes: 'পৃথিবীর ছায়াটা গোল। চাঁদ তার কিনারা দিয়ে ঢুকছে।' },
    ],
    build(k) {
      lift(k); starfield(k, 110, 9, 4, -2.6, 1.2, 26);
      const y = 0.95, E: V3 = [-0.55, y, 0];
      const sun = star(k, 0.35, [-2.25, y, 0], { halo: '#ffb347', haloSize: 3 });
      const earth = body(k, 'earth', 0.3, E, { night: 0.12 });
      k.mesh(new RingGeometry(0.3, 0.335, 48), flat('#8fc4ff', 0.5), E);
      const umbra = k.box(flat('#000000', 0.35), 1.8, 0.6, 0.02, [E[0] + 0.9, y, -0.05]);
      void umbra;
      const bend = [-1, 1].map((s) => k.tube(flat('#ff6a4a', 0.6), [[E[0] - 0.4, y + s * 0.34, 0.05], [E[0], y + s * 0.34, 0.05], [E[0] + 0.9, y + s * 0.12, 0.05], [E[0] + 1.75, y + s * 0.02, 0.05]], 0.01));
      const MX = 1.25, moon = body(k, 'moon', 0.11, [MX, y, 0], { night: 0.06 }); moon.rotation.y = -Math.PI / 2;
      k.tube(flat('#8090c0', 0.45), [[MX, y - 1.0, 0], [MX, y + 1.0, 0]], 0.006);
      // The sky view: the same moon, big.
      const B: V3 = [1.0, 2.55, 0], big = 0.5;
      const bigM = body(k, 'moon', big, B, { night: 0.05 }); bigM.rotation.y = -Math.PI / 2;
      const bl = k.group(undefined, [B[0], B[1], 60]), occ = k.group();
      k.text('আকাশে', 0.28, [B[0] - 0.95, B[1] + 0.45, 0], '#c9d4ff');
      return (p) => {
        const my = (p - 0.5) * 1.9; moon.position.y = y + my;
        earth.m.litBy(sun); moon.m.litBy(sun); moon.m.shadow(earth, 0.3, '#8a2a12');
        occ.position.set(B[0], B[1] + my * big / 0.11, 3); bigM.m.litBy(bl); bigM.m.shadow(occ, 0.3 * big / 0.11, '#8a2a12');
        const tot = 1 - ramp(Math.abs(my), 0.15, 0.3); bend.forEach((b) => fade(b, tot * 0.7));
      };
    },
  },

  'চাঁদে অবতরণ': {
    ctl: 'কত বছর পেরোল', ends: ['১৯৬৯', 'লাখ বছর পরে'], start: 0, tap: 'লাফ দাও',
    say: (p) => {
      const Y = Math.pow(10, p * 5) - 1;
      return Y < 0.05 ? '১৯৬৯: চাঁদের ধুলোয় আর পৃথিবীর মাঠে, দুই জায়গাতেই টাটকা পায়ের ছাপ।'
        : Y < 3 ? 'পৃথিবীতে বৃষ্টি আর বাতাস ছাপটা মুছে দিচ্ছে। চাঁদে বাতাসও নেই, বৃষ্টিও নেই।'
        : Y < 200 ? `${bn(String(Math.round(1969 + Y)))}: পৃথিবীর ছাপ কবেই মুছে গেছে, কিন্তু চাঁদের ছাপ যেমন ছিল তেমনই!`
        : 'লাখ বছর পরেও চাঁদের ছাপ প্রায় একই রকম থাকবে। মুছে দেওয়ার মতো কিছুই সেখানে নেই।';
    },
    goals: [
      { ask: 'আমাদের এই সময় পর্যন্ত চালাও। চাঁদের ছাপ কেমন আছে?', at: [0.31, 0.39], yes: '১৯৬৯ সালের অ্যাপোলো-১১ এর পায়ের ছাপ আজও চাঁদে রয়ে গেছে।' },
      { ask: 'লাখ বছর পরেও কি ছাপ থাকবে? শেষ পর্যন্ত চালিয়ে দেখো।', at: [0.92, 1], yes: 'চাঁদে বাতাস নেই, পানি নেই, তাই কিছুই ছাপ মোছে না।' },
    ],
    build(k) {
      lift(k); starfield(k, 120, 9, 3, -2.6, 2.2, 27);
      // The moon, on the left.
      k.box(mat('#8e8d88'), 2.3, 0.14, 1.3, [-1.2, -0.07, 0]);
      for (const [x, z, r] of [[-1.9, -0.35, 0.2], [-0.5, 0.35, 0.14], [-1.6, 0.4, 0.1]] as const) { k.disc('#6f6e6a', r, [x, 0.003, z]); k.ring('#a5a49e', r, 0.025, [x, 0.01, z]); }
      const lander = k.group(() => {
        k.box(metal(), 0.5, 0.28, 0.5, [0, 0.42, 0]); k.box('#c9c9c9', 0.36, 0.3, 0.36, [0, 0.72, 0]);
        for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) { k.rod('#9a9a9a', 0.015, 0.45, [x * 0.3, 0.2, z * 0.3], [z * 0.35, 0, -x * 0.35]); k.disc('#bdbdbd', 0.05, [x * 0.38, 0.01, z * 0.38]); }
      }, [-1.85, 0, -0.25]);
      void lander;
      const astro = k.group(() => { const a = k.person({ shirt: '#eef0f4', lower: '#dfe3ea', skin: '#eef0f4', hair: '#eef0f4', scale: 0.62 }); a.mood(0.6); k.ball(mat('#d9a441', { metalness: 0.6, roughness: 0.25 }), 0.17, [0, 0.8, 0.04]); k.box('#cfd4dc', 0.26, 0.3, 0.14, [0, 0.55, -0.16]); }, [-0.9, 0, 0.1]);
      const printsM = flat('#55544f'); const pE = flat('#6e4a2c');
      for (let i = 0; i < 5; i++) k.box(printsM, 0.08, 0.01, 0.15, [-0.75 + i * 0.13, 0.008, 0.35 + (i % 2) * 0.12]);
      // The earth, on the right: a muddy field with rain and wind.
      k.box(mat('#6b8a3e'), 2.0, 0.14, 1.3, [1.3, -0.07, 0]);
      for (let i = 0; i < 6; i++) k.box(pE, 0.08, 0.01, 0.15, [0.6 + i * 0.22, 0.008, 0.2 + (i % 2) * 0.12]);
      k.box('#e9d7b8', 0.3, 0.26, 0.24, [1.85, 0.13, -0.35]); k.cone('#c0563a', 0.26, 0.18, [1.85, 0.35, -0.35]);
      const rain = k.swarm('#9ad4ff', 40, 0.012, 'drop'); const rr = rng(8); const drops = Array.from({ length: 40 }, () => [0.35 + rr() * 1.9, rr(), -0.5 + rr()] as const);
      const earthDot = body(k, 'earth', 0.22, [-1.0, 2.1, -0.4], { night: 0.15 }); const lampE = k.group(undefined, [-20, 5, 10]);
      k.text('চাঁদ', 0.28, [-1.2, -0.3, 0.7], '#e6e6e6'); k.text('পৃথিবী', 0.28, [1.3, -0.3, 0.7], '#bfe0ff');
      const year = k.text('', 0.28, [0.2, 1.7, 0], '#ffe9a8');
      let hop = 0;
      return {
        update(p, t, dt) {
          hop = Math.max(0, hop - dt * 0.45);
          const Y = Math.pow(10, p * 5) - 1, gone = ramp(Math.log10(Y + 1), 0.05, 0.9);
          pE.opacity = 1 - gone; pE.transparent = true;
          const wet = 1 - gone < 0.02 ? 0.3 : 1;
          drops.forEach(([x, u, z], i) => { const f = (u + t * 0.9 * wet) % 1; rain.put(i, x, 1.4 - f * 1.4, z, Y > 0.05 && Y < 3 ? 1 : 0.6); }); rain.done();
          const hh = Math.sin(hop * Math.PI) * 0.45; astro.position.y = hh * (hop > 0 ? 1 : 0);
          earthDot.m.litBy(lampE); earthDot.rotation.y = t * 0.2;
          year.set(Y < 200 ? `${bn(String(Math.round(1969 + Y)))} সাল` : Y < 1000 ? `${bn(String(Math.round(Y / 10) * 10))} বছর পরে` : `${bn(String(Math.round(Y / 1000)))} হাজার বছর পরে`);
        },
        poke() { hop = 1; },
      };
    },
  },

  'চাঁদের গর্ত': {
    ctl: 'কত কোটি বছর আগে', ends: ['৪৫০ কোটি বছর আগে', 'আজ'], start: 0, tap: 'পাথর ছোড়ো',
    say: (p) => p < 0.1 ? '৪৫০ কোটি বছর আগে: চাঁদ সবে জন্মেছে, গা তখনো মসৃণ আর গরম।'
      : p < 0.45 ? 'সৌরজগৎ জুড়ে পাথরের বৃষ্টি! বিশাল বিশাল পাথর আছড়ে পড়ে বিরাট গর্ত বানাচ্ছে।'
      : p < 0.7 ? 'ভেতর থেকে লাভা উঠে বড় গর্তগুলো ভরিয়ে দিল। জমে গিয়ে তৈরি হলো কালো সমতল, যাদের নাম সাগর।'
      : 'আজ: পাথর এখনো মাঝে মাঝে পড়ে। বাতাস আর বৃষ্টি নেই, তাই প্রতিটি দাগ থেকে যায়।',
    goals: [
      { ask: 'সবচেয়ে বড় গর্তগুলো কবে তৈরি হলো? সেই সময়টা খোঁজো।', at: [0.12, 0.42], yes: 'প্রায় ৪০০ কোটি বছর আগে পাথরের বৃষ্টিতে বড় অববাহিকাগুলো তৈরি হয়।' },
      { ask: 'চাঁদের কালো সাগরগুলো তৈরি হলো, এমন সময় খোঁজো।', at: [0.5, 0.72], yes: 'এগুলো পানির সাগর নয়: পুরনো লাভায় ভরা সমতল।' },
    ],
    build(k) {
      lift(k); starfield(k, 120, 9, 4, -2.6, 1.2, 28);
      const C: V3 = [0, 1.25, 0], R = 1.15;
      const lamp = k.group(undefined, [-8, 6, 10]);
      const moonM = sunlit({ color: '#b9b8b2', night: 0.18 }); k.mesh(new SphereGeometry(R, 64, 40), moonM as unknown as MeshBasicMaterial, C);
      const ms: ReturnType<typeof sunlit>[] = [moonM];
      const z = new Vector3(0, 0, 1);
      const r = rng(31);
      type Mark = { g: ReturnType<typeof k.group>; at: number; kind: 'basin' | 'sea' | 'small' | 'pool' };
      const marks: Mark[] = [];
      const place = (n: Vector3, size: number, kind: Mark['kind'], at: number) => {
        const g = k.group(undefined, C); g.quaternion.setFromUnitVectors(z, n.normalize());
        const keep = k.at; k.at = g;
        // Patches are caps of the sphere itself, so they hug the curve.
        const cap = (m: ReturnType<typeof sunlit>, rr: number, a0: number, a1: number) => { ms.push(m); k.mesh(new SphereGeometry(rr, 28, 3, 0, TAU, a0, a1 - a0), m as unknown as MeshBasicMaterial, [0, 0, 0], [Math.PI / 2, 0, 0]); };
        const ang = Math.asin(Math.min(0.9, size / R));
        if (kind === 'sea') cap(sunlit({ color: '#4d4e53', night: 0.18 }), R * 1.006, 0, ang);
        else {
          cap(sunlit({ color: kind === 'basin' ? '#8d8c86' : '#7d7c77', night: 0.18 }), R * 1.003, 0, ang);
          cap(sunlit({ color: '#e4e3dc', night: 0.18 }), R * 1.004, ang, ang * 1.25);
        }
        k.at = keep; marks.push({ g, at, kind });
      };
      const dir = () => new Vector3((r() - 0.5) * 1.7, (r() - 0.5) * 1.5, 0.55 + r() * 0.6);
      const basins = [new Vector3(-0.35, 0.35, 0.85), new Vector3(0.3, 0.15, 0.9), new Vector3(-0.1, -0.3, 0.9), new Vector3(0.45, 0.5, 0.75)];
      basins.forEach((n, i) => place(n.clone(), [0.34, 0.28, 0.24, 0.2][i]!, 'basin', 0.14 + i * 0.07));
      basins.forEach((n, i) => place(n.clone(), [0.33, 0.27, 0.23, 0.19][i]! * 1.02, 'sea', 0.5 + i * 0.04));
      for (let i = 0; i < 16; i++) place(dir(), 0.05 + r() * 0.1, 'small', 0.08 + r() * 0.35);
      for (let i = 0; i < 12; i++) place(dir(), 0.03 + r() * 0.06, 'small', 0.66 + r() * 0.32);
      const pool = Array.from({ length: 6 }, () => { place(dir(), 0.06 + r() * 0.05, 'pool', 2); const m = marks[marks.length - 1]!; m.g.visible = false; return m; });
      const rock = k.ico(mat('#6b5e52'), 0.06, [0, 0, 0], 1); const flash = puff(k, '#ffd9a0', 0.6, [0, 0, 0], 0, true);
      const age = k.text('', 0.26, [0, 2.75, 0], '#ffe9a8');
      let thrown = -1, fly = 0, next = 0;
      return {
        update(p, t, dt) {
          ms.forEach((m) => m.litBy(lamp));
          marks.forEach((m) => { if (m.kind !== 'pool') m.g.visible = p >= m.at; });
          if (fly > 0) {
            fly = Math.max(0, fly - dt * 1.6); const tgt = pool[thrown]!.g, n = new Vector3(0, 0, 1).applyQuaternion(tgt.quaternion);
            const d = 1 + fly * 2.2; rock.position.set(C[0] + n.x * R * d + fly * 1.5, C[1] + n.y * R * d + fly * 1.2, n.z * R * d); rock.visible = fly > 0.02;
            if (fly <= 0.02) { tgt.visible = true; flash.position.set(C[0] + n.x * R, C[1] + n.y * R, n.z * R + 0.05); fade(flash, 0.9); }
          } else { rock.visible = false; fade(flash, Math.max(0, (flash.material as unknown as { opacity: number }).opacity - dt * 1.5)); }
          const ago = Math.round((1 - p) * 450); age.set(ago < 5 ? 'আজ' : `${bn(String(ago))} কোটি বছর আগে`);
          void t;
        },
        poke() { thrown = next; next = (next + 1) % pool.length; pool[thrown]!.g.visible = false; fly = 1; },
      };
    },
  },
};
export default scenes;

function metal() { return mat('#d9a441', { metalness: 0.7, roughness: 0.3 }); }
void glass; void clamp; void num;
