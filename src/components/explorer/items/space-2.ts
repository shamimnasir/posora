/** তারা ও তারামণ্ডল: how stars are born, grow old and end, and how to find our way among them. */
import { type CategoryScenes, type V3, clamp, lerp, ramp, num, bn, glow, mixc, TAU } from './kit';
import { lift, fade, paint, body, star, starfield, orbit, puff, thermo, halo, dots, rng, flat } from './space-parts';
import { RingGeometry, MeshBasicMaterial, Vector3, Quaternion, type Color } from 'three';

const deg = Math.PI / 180;
/** A temperature in degrees, in words a child can read. */
const hot = (c: number) => c < 1000 ? `${c < 0 ? '-' : ''}${bn(String(Math.abs(Math.round(c))))}°`
  : c < 1e5 ? `${num(c / 1000)} হাজার°` : c < 9.9e6 ? `${num(c / 1e5)} লাখ°` : `${num(c / 1e7, 1)} কোটি°`;
/** A weight in grams, in the word that fits. */
const heavy = (g: number) => g < 1000 ? `${num(g)} গ্রাম` : g < 1e6 ? `${num(g / 1000, g < 1e4 ? 1 : 0)} কেজি` : `${num(g / 1e6, 1)} টন`;
/** A span of seconds, in the word that fits. */
const span = (t: number) => {
  if (t < 60) return `${num(t, t < 10 ? 1 : 0)} সেকেন্ড`;
  if (t < 3600) return `${num(t / 60)} মিনিট`;
  if (t < 86400) return `${num(t / 3600, 1)} ঘণ্টা`;
  const y = t / 3.156e7;
  if (y < 1) return `${num(t / 86400)} দিন`;
  if (y < 1e5) return `${num(y, y < 10 ? 1 : 0)} বছর`;
  return `${num(y / 1e5, 1)} লাখ বছর`;
};
/** A thin rod from a to b, kept as one mesh and moved, never rebuilt. */
const Y = new Vector3(0, 1, 0), tA = new Vector3(), tB = new Vector3();
function span3(o: { position: Vector3; quaternion: Quaternion; scale: Vector3 }, a: V3, b: V3) {
  tA.set(...a); tB.set(...b); const d = tB.clone().sub(tA), l = d.length();
  o.position.copy(tA).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(Y, d.normalize()); o.scale.set(1, Math.max(0.001, l), 1);
}

/* ---------- black hole light paths: d2u/dphi2 = -u + 1.5 u^2, with the event horizon at u = 1 ---------- */
const U0 = 1 / 9;
function trace(b: number): { pts: [number, number][]; caught: boolean } {
  const f = (u: number) => -u + 1.5 * u * u;
  const phi0 = Math.PI - Math.asin(Math.min(1, b * U0));
  let u = U0, w = Math.sqrt(Math.max(0, 1 / (b * b) - U0 * U0 + U0 * U0 * U0)), s = 0;
  const pts: [number, number][] = [[Math.cos(phi0) / u, Math.sin(phi0) / u]];
  const h = 0.01; let caught = false;
  for (let i = 0; i < 3000; i++) {
    const k1u = w, k1w = f(u), k2u = w + h / 2 * k1w, k2w = f(u + h / 2 * k1u), k3u = w + h / 2 * k2w, k3w = f(u + h / 2 * k2u), k4u = w + h * k3w, k4w = f(u + h * k3u);
    u += h / 6 * (k1u + 2 * k2u + 2 * k3u + k4u); w += h / 6 * (k1w + 2 * k2w + 2 * k3w + k4w); s += h;
    if (u >= 1) { caught = true; const a = phi0 - s; pts.push([Math.cos(a), Math.sin(a)]); break; }
    if (u <= U0 * 0.98) break;
    if (i % 3 === 0) { const a = phi0 - s; pts.push([Math.cos(a) / u, Math.sin(a) / u]); }
  }
  return { pts, caught };
}
const bOf = (p: number) => p < 0.75 ? 2.598 + 3.4 * (1 - p / 0.75) ** 2 : 2.598 - (p - 0.75) * 4;

/* ---------- the sky ---------- */
// Orion: right ascension (hours), declination (degrees), distance (light years).
const ORION: { ra: number; de: number; d: number; c: string; r: number }[] = [
  { ra: 5.919, de: 7.41, d: 550, c: '#ff9a5a', r: 0.11 },   // আর্দ্রা
  { ra: 5.418, de: 6.35, d: 250, c: '#cfe0ff', r: 0.08 },   // বেলাট্রিক্স
  { ra: 5.242, de: -8.2, d: 860, c: '#bcd4ff', r: 0.11 },   // রাইজেল
  { ra: 5.796, de: -9.67, d: 650, c: '#cfe0ff', r: 0.07 },  // সাইফ
  { ra: 5.679, de: -1.94, d: 1260, c: '#dbe7ff', r: 0.075 }, // কোমরবন্ধ: আলনিটাক
  { ra: 5.604, de: -1.2, d: 2000, c: '#dbe7ff', r: 0.075 },  // আলনিলাম
  { ra: 5.533, de: -0.3, d: 1200, c: '#dbe7ff', r: 0.075 },  // মিন্টাকা
  { ra: 5.585, de: 9.93, d: 1100, c: '#dbe7ff', r: 0.055 },  // মাথা
];
const ORION_LINES: [number, number][] = [[0, 1], [0, 4], [1, 6], [4, 3], [6, 2], [4, 5], [5, 6], [7, 0], [7, 1]];
// The Big Dipper and the pole star: right ascension (hours), declination (degrees).
const DIPPER: [number, number][] = [[11.062, 61.75], [11.031, 56.38], [11.897, 53.69], [12.257, 57.03], [12.9, 55.96], [13.399, 54.93], [13.792, 49.31]];
const POLARIS: [number, number] = [2.53, 89.26];
const polar = ([ra, de]: [number, number], s: number): [number, number] => { const r = (90 - de) * s, a = ra * 15 * deg; return [r * Math.cos(a), r * Math.sin(a)]; };

// The constellations behind the sun through the year (IAU borders), from the day of the year each one starts.
const ZODIAC: [number, string][] = [[19, 'মকর'], [46, 'কুম্ভ'], [69, 'মীন'], [107, 'মেষ'], [132, 'বৃষ'], [171, 'মিথুন'], [200, 'কর্কট'], [221, 'সিংহ'], [258, 'কন্যা'], [302, 'তুলা'], [326, 'বৃশ্চিক'], [332, 'সর্পধারী'], [350, 'ধনু']];
const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const dateOf = (d: number) => { let m = 0, x = Math.floor(clamp(d, 0, 364)); while (x >= DAYS[m]!) { x -= DAYS[m]!; m++; } return `${bn(String(x + 1))} ${MONTHS[m]}`; };
const signOf = (d: number) => { let i = ZODIAC.length - 1; for (let j = 0; j < ZODIAC.length; j++) if (d >= ZODIAC[j]![0]) i = j; return d < ZODIAC[0]![0] ? ZODIAC.length - 1 : i; };
const sunLong = (d: number) => (280.46 + 0.98565 * d) * deg;

const scenes: CategoryScenes = {
  'তারার জন্ম': {
    ctl: 'মেঘ কতটা চেপে বসল', ends: ['ছড়ানো মেঘ', 'তারা জ্বলল'], start: 0,
    say: (p) => {
      const s = ramp(p, 0, 0.85), T = 10 * Math.pow(10, 6 * s) - 273;
      return p < 0.15 ? 'ঠান্ডা অন্ধকার গ্যাস আর ধুলোর মেঘ, প্রায় -২৬০°। নিজের টানে ধীরে ধীরে জড়ো হচ্ছে।'
        : p < 0.86 ? `মেঘ যত চেপে বসছে, ভেতরটা তত গরম: এখন ${hot(T)}। তবু এখনো জ্বলেনি।`
        : 'এক কোটি ডিগ্রি! হাইড্রোজেন জুড়ে হিলিয়াম হচ্ছে, তারারা জ্বলে উঠল। একই মেঘে কয়েকটি ভাই-বোন তারা।';
    },
    goals: [
      { ask: 'ভেতরটা লাখ ডিগ্রির বেশি গরম, অথচ তারা জ্বলেনি। এমন সময় খোঁজো।', at: [0.55, 0.84], yes: 'শুধু গরম হলেই চলে না। এক কোটি ডিগ্রি না হলে হাইড্রোজেন জোড়া লাগে না।' },
      { ask: 'মেঘ চেপে চেপে তারা জ্বালাও!', at: [0.87, 1], yes: 'হাইড্রোজেন জুড়ে হিলিয়াম হলো, এই ফিউশনই তারার আলো আর তাপ।' },
    ],
    build(k) {
      lift(k); starfield(k, 120, 9, 4, -2.6, 1.3, 31);
      const C: V3 = [-0.4, 1.3, 0];
      const centres: V3[] = [[0, 0, 0], [-1.5, 0.7, -0.2], [1.3, -0.6, 0.1]];
      const sizes = [0.3, 0.2, 0.16];
      const N = 300, gas = dots(k, N, 0.034, '#ffffff'), r = rng(41);
      const g = Array.from({ length: N }, (_, i) => {
        const a = r() * TAU, z = r() * 2 - 1, d = Math.cbrt(r()) * 2.1, q = Math.sqrt(1 - z * z);
        const c = r() < 0.6 ? 0 : r() < 0.6 ? 1 : 2, a2 = r() * TAU, d2 = Math.sqrt(r()) * (c ? 0.45 : 0.7);
        gas.tint(i, r() < 0.5 ? '#b07ad8' : r() < 0.5 ? '#e07ab0' : '#7a6ac8');
        return { x: Math.cos(a) * q * d * 1.3, y: z * d * 0.8, zz: Math.sin(a) * q * d * 0.5, c, ox: Math.cos(a2) * d2, oy: Math.sin(a2) * d2 };
      });
      const cores = centres.map((c, i) => star(k, sizes[i]!, [C[0] + c[0], C[1] + c[1], c[2]], { kind: null, color: '#5a1a10', halo: '#ffd9a0', haloSize: 5 }));
      const th = thermo(k, [2.25, 0.25, 0], 2.0); const word = k.text('', 0.28, [2.25, 2.65, 0], '#ffe9a8');
      return (p) => {
        const s = ramp(p, 0, 0.85), on = ramp(p, 0.85, 0.93), T = 10 * Math.pow(10, 6 * s);
        g.forEach((q, i) => {
          const c = centres[q.c]!, tight = 1 - 0.5 * s;
          gas.put(i, C[0] + lerp(q.x, c[0] + q.ox * tight, s), C[1] + lerp(q.y, c[1] + q.oy * tight, s), lerp(q.zz, c[2], s), 1 - 0.3 * s - 0.3 * on);
        });
        gas.done();
        cores.forEach((o, i) => {
          o.ball.scale.setScalar(lerp(0.1, 1, s));
          o.m.color.copy(on > 0 ? mixc('#ffb070', '#fff4d6', on) : mixc('#3a0e0a', '#c0502a', s) as unknown as Color);
          fade(o.halo, on * 0.9 * (i ? 0.7 : 1));
        });
        th.set(Math.log10(T) / 7, on > 0 ? '#ffe9a8' : '#ff5a4a'); word.set(hot(T - 273));
      };
    },
  },

  'লাল দানব': {
    ctl: 'কত কোটি বছর পরে', ends: ['এখন', '৭৬০ কোটি বছর'], start: 0.1,
    say: (p) => {
      const r = rOf(p);
      return p < 0.5 ? 'সূর্য এখন মাঝবয়সী, কেন্দ্রে হাইড্রোজেন জ্বলছে। শত শত কোটি বছর প্রায় একই রকম থাকবে।'
        : r < 0.624 ? 'কেন্দ্রের হাইড্রোজেন ফুরিয়ে আসছে। সূর্য ফুলছে, গা ঠান্ডা হয়ে লালচে হচ্ছে।'
        : r < 1.152 ? 'লাল দানব সূর্য বুধকে গিলে ফেলল! শুক্র এখনো বাইরে।'
        : 'বুধ আর শুক্র দুটোই সূর্যের ভেতরে। পৃথিবী বাঁচবে কি না, বিজ্ঞানীরা এখনো নিশ্চিত নন।';
    },
    goals: [
      { ask: 'সূর্য বুধকে গিলেছে, কিন্তু শুক্র এখনো টিকে আছে, এমন সময় খোঁজো।', at: [0.82, 0.91], yes: 'বুধ সবচেয়ে কাছে, তাই ফুলে ওঠা সূর্য প্রথমে তাকেই গিলে ফেলে।' },
      { ask: 'এবার শুক্রকেও গিলে ফেলো।', at: [0.93, 1], yes: 'সূর্য তখন এখনকার চেয়ে কয়েকশো গুণ চওড়া, শুক্রের কক্ষপথ ছাড়িয়ে যায়।' },
    ],
    build(k) {
      lift(k); starfield(k, 120, 9, 4, -2.6, 1.3, 32);
      const dia = k.group(undefined, [0, 1.05, 0]); dia.rotation.x = 0.5; k.at = dia;
      const AU = 2.0, sun = star(k, 1, [0, 0, 0], { halo: '#ffb347', haloSize: 2.4 });
      k.disc(flat('#2a3a7a', 0.5), 2.3, [0, -0.01, 0]);
      const ps = ([['mercury', 0.39, 0.1, 1.6], ['venus', 0.72, 0.14, 1.17], ['earth', 1.0, 0.14, 1]] as const).map(([f, a, rr, w], i) => {
        orbit(k, a * AU, [0, 0, 0], '#9fb0e0', 0.6, undefined, 0.02);
        const b = body(k, f, rr, [a * AU, 0, 0], { night: 0.3 }); return { b, a: a * AU, w, ph: i * 2.1 };
      });
      const pop = puff(k, '#ffd9a0', 0.6, [0, 0, 0], 0);
      const earthWord = k.text('পৃথিবী', 0.28, [0, 0, 0], '#bfe0ff');
      k.at = k.at.parent!;
      const yrs = k.text('', 0.32, [0, 2.6, 0], '#ffe9a8');
      let gone = [false, false, false];
      return (p, t) => {
        const r = rOf(p) * 1.25; sun.ball.scale.setScalar(r); sun.halo.scale.setScalar(r * 2.4 + 0.3);
        const red = ramp(p, 0.5, 0.92); sun.m.color.copy(mixc('#ffffff', '#ff5a32', red) as unknown as Color);
        const now = [false, false, false];
        ps.forEach((q, i) => {
          const a = q.ph + t * 0.35 * q.w; q.b.position.set(Math.cos(a) * q.a, 0, -Math.sin(a) * q.a); q.b.m.litBy(sun);
          now[i] = r > q.a; q.b.visible = !now[i];
          if (now[i] && !gone[i]) { pop.position.copy(q.b.position); fade(pop, 0.9); }
        });
        gone = now; fade(pop, Math.max(0, (pop.material as unknown as { opacity: number }).opacity - 0.02));
        const e = ps[2]!.b.position; earthWord.position.set(e.x, 0.38, e.z);
        const y = p < 0.55 ? p / 0.55 * 500 : 500 + (p - 0.55) / 0.45 * 260;
        yrs.set(p < 0.02 ? 'এখন' : `${num(y)} কোটি বছর পরে`);
      };
    },
  },

  'শ্বেত বামন': {
    ctl: 'তারার মাঝখান কতটা চুপসাল', ends: ['সূর্যের মাপ', 'পৃথিবীর মাপ'], start: 0,
    say: (p) => {
      const g = 7 * Math.pow(109, 3 * p);
      return p < 0.1 ? 'তারার গ্যাস ছেড়ে দেওয়ার পর মাঝখানটা পড়ে আছে, এখনো সূর্যের মতো বড়। এক চা-চামচের ওজন কয়েক গ্রাম।'
        : p < 0.92 ? `একই পদার্থ চেপে ছোট হচ্ছে। এক চা-চামচের ওজন এখন ${heavy(g)}।`
        : `পৃথিবীর সমান শ্বেত বামন! ভেতরে প্রায় গোটা সূর্যের পদার্থ। এক চা-চামচের ওজন ${heavy(g)}।`;
    },
    goals: [
      { ask: 'এক চামচের ওজন এক কেজি ছাড়াক, কিন্তু এক টনে না পৌঁছাক।', at: [0.4, 0.8], yes: 'পদার্থ একই, শুধু জায়গা কমছে। তাই এক চামচে ঠাসা হচ্ছে আরও বেশি।' },
      { ask: 'তারাটাকে পৃথিবীর মাপে চেপে আনো।', at: [0.93, 1], yes: 'শ্বেত বামন পৃথিবীর মতো ছোট, অথচ এক চা-চামচের ওজন কয়েক টন।' },
    ],
    build(k) {
      lift(k); starfield(k, 120, 9, 4, -2.6, 1.3, 33);
      const C: V3 = [-0.85, 1.3, 0];
      const neb = halo(k, '#6fd8c8', 0.9, 1.0, C, 0.6);
      const wd = star(k, 1, C, { kind: null, color: '#ffb070', halo: '#cfe0ff', haloSize: 2.2 });
      const lamp = k.group(undefined, [-6, 3, 6]);
      const earth = body(k, 'earth', 0.09, [0.55, 1.3, 0.3], { night: 0.3 }); earth.m.litBy(lamp);
      const ew = k.text('পৃথিবী', 0.28, [0.55, 1.62, 0.3], '#bfe0ff');
      // The teaspoon on a scale.
      const S: V3 = [1.85, 0.55, 0];
      k.box('#5a6478', 0.9, 0.12, 0.5, [S[0], S[1], 0]); k.box('#8a94a8', 0.7, 0.04, 0.4, [S[0], S[1] + 0.08, 0]);
      const spoon = k.ball(glow('#dfe6f0'), 0.12, [S[0] - 0.1, S[1] + 0.16, 0]); spoon.scale.set(1.3, 0.35, 0.9);
      k.rod('#dfe6f0', 0.018, 0.5, [S[0] + 0.2, S[1] + 0.2, 0], [0, 0, 1.3]);
      const fill = k.ball(glow('#ffffff'), 0.07, [S[0] - 0.1, S[1] + 0.19, 0]); fill.scale.set(1.3, 0.35, 0.9);
      const bar = k.bar('#ffd24a', 0.2, 1.5, [S[0] + 0.62, S[1] + 0.1, 0]);
      const w = k.text('', 0.3, [S[0], S[1] + 1.95, 0], '#ffe9a8');
      k.text('এক চামচ', 0.28, [S[0], S[1] - 0.25, 0], '#c9d4ff');
      void ew;
      return (p) => {
        const r = 1.1 * Math.pow(0.09 / 1.1, p); wd.ball.scale.setScalar(r); wd.halo.scale.setScalar(r * 2.2 + 0.15);
        wd.m.color.copy(mixc('#ffb070', '#eaf2ff', ramp(p, 0, 0.7)) as unknown as Color);
        const ring = 1.15 + p * 0.9; neb.scale.setScalar(ring); fade(neb, 0.65 * ramp(p, 0.02, 0.3));
        const g = 7 * Math.pow(109, 3 * p); bar.set(Math.log10(g) / 7); w.set(heavy(g));
        fill.material.color.copy(mixc('#ffffff', '#ffe08a', p) as unknown as Color);
      };
    },
  },

  'সুপারনোভা': {
    ctl: 'বিস্ফোরণের পর কত দিন', ends: ['আগে', '৩০০ দিন'], start: 0,
    say: (p) => {
      const d = dayOf(p), L = snL(d);
      return d < 0 ? 'গ্যালাক্সির এক কোণে একটা বিশাল তারা, জীবনের একেবারে শেষে। আলাদা করে চোখেই পড়ে না।'
        : L > 1 ? `${num(d)} দিন: এক তারা গোটা গ্যালাক্সির সব তারার চেয়েও উজ্জ্বল!`
        : L > 0.15 ? `${num(d)} দিন: আলো কমে আসছে। ছিটকে পড়া গ্যাস ছড়িয়ে যাচ্ছে, তাতে নতুন বানানো মৌল।`
        : `${num(d)} দিন: তারাটি প্রায় মিলিয়ে গেছে। তার লোহা, সোনা ছড়িয়ে পড়ছে, একদিন নতুন তারা আর গ্রহ হবে।`;
    },
    goals: [
      { ask: 'তারাটিকে গোটা গ্যালাক্সির চেয়ে উজ্জ্বল করো।', at: [0.075, 0.16], yes: 'বিস্ফোরণের কয়েক সপ্তাহ একটা তারা কোটি কোটি তারার চেয়েও বেশি আলো দেয়।' },
      { ask: 'মাস কয়েক পরে কী থাকে? তারাটি ম্লান হয়ে আসুক।', at: [0.62, 1], yes: 'আলো নিভে যায়, কিন্তু ছড়িয়ে পড়া গ্যাসে থেকে যায় নতুন মৌল। আমাদের রক্তের লোহাও এভাবে এসেছে।' },
    ],
    build(k) {
      lift(k); starfield(k, 120, 9, 4, -2.6, 1.3, 34);
      const G = k.group(undefined, [-0.55, 1.3, 0]); G.rotation.x = 0.55; k.at = G;
      const N = 420, gal = dots(k, N, 0.03, '#ffffff'), r = rng(44);
      for (let i = 0; i < N; i++) {
        const arm = i % 2, t = Math.pow(r(), 0.7), a = arm * Math.PI + t * 3.4 + (r() - 0.5) * 0.5, d = 0.15 + t * 1.5;
        gal.put(i, Math.cos(a) * d, Math.sin(a) * d, (r() - 0.5) * 0.08, 0.6 + r() * 0.8); gal.tint(i, t < 0.25 ? '#ffe2b0' : r() < 0.5 ? '#bcd4ff' : '#ffffff');
      }
      gal.done(); puff(k, '#ffe2b0', 1.2, [0, 0, 0], 0.7, true, false);
      const P: V3 = [1.0, 0.55, 0.05];
      const sn = star(k, 0.05, P, { kind: null, color: '#ffffff', halo: '#ffe9c0', haloSize: 4 });
      const shell = dots(k, 60, 0.03, '#ffffff'), rs = rng(45);
      const dirs = Array.from({ length: 60 }, (_, i) => { const a = rs() * TAU, z = rs() * 2 - 1, q = Math.sqrt(1 - z * z); shell.tint(i, ['#ffd24a', '#c8d0dc', '#ff8a6a'][i % 3]!); return [Math.cos(a) * q, Math.sin(a) * q, z] as const; });
      k.at = k.at.parent!;
      const gb = k.bar('#bcd4ff', 0.26, 1.7, [1.55, 0.3, 0]), sb = k.bar('#ffe9a8', 0.26, 1.7, [2.45, 0.3, 0]);
      k.text('গ্যালাক্সি', 0.28, [1.5, 0.0, 0.2], '#bcd4ff'); k.text('তারা', 0.28, [2.5, 0.0, 0.2], '#ffe9a8');
      const dw = k.text('', 0.3, [0.2, 2.75, 0], '#ffe9a8');
      return (p) => {
        const d = dayOf(p), L = snL(d);
        gb.set(1 / 1.45); sb.set(L / 1.45);
        sn.ball.scale.setScalar(d < 0 ? 0.6 : 1 + Math.sqrt(L) * 2.2); sn.halo.scale.setScalar(d < 0 ? 0.1 : 0.2 + Math.sqrt(L) * 1.6); fade(sn.halo, d < 0 ? 0.3 : 0.95);
        const R = d < 0 ? 0 : 0.08 + Math.pow(d / 300, 0.7) * 0.55;
        dirs.forEach(([x, y, z], i) => shell.put(i, P[0] + x * R, P[1] + y * R, P[2] + z * R * 0.5, d < 2 ? 0 : 1)); shell.done();
        dw.set(d < 0 ? 'বিস্ফোরণের আগে' : `${num(d)} দিন পর`);
      };
    },
  },

  'নিউট্রন তারা': {
    ctl: 'কেন্দ্র কতটা চুপসাল', ends: ['পৃথিবীর মাপ', '২০ কিমি'], start: 0,
    say: (p) => {
      const R = rad(p), s = spins(R);
      return p < 0.04 ? 'বিশাল তারার কেন্দ্র, প্রায় পৃথিবীর মাপের। দশ মিনিটে একবার ঘুরছে।'
        : p < 0.9 ? `কেন্দ্র চুপসে ${num(R)} কিমি, ঘুরছে ${turn(s)}। নর্তকী হাত গুটালে যেমন জোরে ঘোরে!`
        : 'মাত্র ২০ কিমি, একটা শহরের সমান! সেকেন্ডে প্রায় একশো পাক। আলোর দুই ঝলক বাতিঘরের মতো ঘুরছে: পালসার।';
    },
    goals: [
      { ask: 'তারাটা মিনিটে এক পাকের বেশি, কিন্তু সেকেন্ডে এক পাকের কম ঘুরুক।', at: [0.2, 0.5], yes: 'ছোট হলে ঘোরা বাড়ে: মাপ অর্ধেক হলে ঘোরা চার গুণ।' },
      { ask: 'কেন্দ্রটাকে একটা শহরের মাপে চেপে আনো।', at: [0.9, 1], yes: 'এত চাপে ইলেকট্রন আর প্রোটন মিশে নিউট্রন হয়ে যায়। তাই নাম নিউট্রন তারা।' },
    ],
    build(k) {
      lift(k); starfield(k, 120, 9, 4, -2.6, 1.3, 35);
      const C: V3 = [-0.5, 1.35, 0];
      const tilt = k.group(undefined, C); tilt.rotation.z = 0.25; k.at = tilt;
      const spin = k.group(); k.at = spin;
      const ns = star(k, 1, [0, 0, 0], { kind: 'whiteDwarf', color: '#d6e4ff', halo: '#9fc0ff', haloSize: 2.2 });
      const beam = k.group(); beam.rotation.z = 0.45; k.at = beam;
      const bm = glow('#bfe0ff', 0.65);
      k.cone(bm, 0.3, 2.0, [0, 1.25, 0], [Math.PI, 0, 0]); k.cone(bm, 0.3, 2.0, [0, -1.25, 0]);
      k.at = tilt; k.rod(glow('#e6ecff', 0.5), 0.01, 2.6, [0, 0, 0]);
      k.at = tilt.parent!;
      // The city, for size.
      const city = k.group(undefined, [1.55, 0.75, 0]); k.at = city; const rr = rng(46);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const h = 0.08 + rr() * 0.3; k.box(i === 2 && j === 2 ? '#f0b429' : '#8a9ab8', 0.13, h, 0.13, [(i - 2) * 0.16, h / 2, (j - 2) * 0.16]); }
      k.text('শহর: ২০ কিমি', 0.28, [0, -0.3, 0.5], '#c9d4ff');
      k.at = city.parent!;
      const blip = k.ball(glow('#ffffff'), 0.08, [1.55, 2.4, 0]); k.text('সংকেত', 0.28, [1.55, 2.1, 0], '#c9d4ff');
      const sw = k.text('', 0.32, [-0.5, 3.0, 0], '#ffe9a8');
      let ang = 0;
      return (p, _t, dt) => {
        const R = rad(p), s = spins(R), shown = Math.min(1.2, s * 60 / 60 * 0.5 + (s > 1 ? 1 : 0));
        const nr = 0.38 * Math.pow(R / 20, 0.2); ns.ball.scale.setScalar(nr); ns.halo.scale.setScalar(nr * 2.4);
        ang += dt * TAU * Math.max(0.03, shown); spin.rotation.y = ang;
        const on = ramp(p, 0.6, 0.85); beam.visible = on > 0.02; bm.opacity = 0.55 * on;
        const facing = Math.cos(ang); paint(blip, on > 0.02 && facing > 0.9 ? '#ffffff' : '#2e3346');
        city.visible = p > 0.85;
        sw.set(turn(s));
      };
    },
  },

  'কৃষ্ণগহ্বর': {
    ctl: 'আলো কত কাছ দিয়ে যায়', ends: ['দূর দিয়ে', 'একদম কাছে'], start: 0,
    say: (p) => {
      const b = bOf(p);
      return b > 4 ? 'আলো কৃষ্ণগহ্বরের পাশ দিয়ে গেল, টানে একটু বেঁকে গেল।'
        : b > 3.1 ? 'আরও কাছে: আলো অনেকটা বেঁকে গেল, তবু বেরিয়ে এল।'
        : b >= 2.598 ? 'একদম কিনারা ঘেঁষে! আলো গহ্বরকে ঘিরে ঘুরে তবেই বেরোল।'
        : 'ঘটনা-দিগন্ত পেরিয়ে গেল। এখান থেকে আলোও আর কোনোদিন বেরোবে না, তাই কৃষ্ণগহ্বর কালো।';
    },
    goals: [
      { ask: 'আলোকে কৃষ্ণগহ্বরের চারপাশে ঘুরিয়ে তবে বের করে আনো।', at: [0.55, 0.72], yes: 'কিনারার খুব কাছে টান এত বেশি যে আলোর পথও ঘুরে যায়।' },
      { ask: 'এবার আলোকে এমনভাবে পাঠাও যেন আর না ফেরে।', at: [0.78, 1], yes: 'ঘটনা-দিগন্তের ভেতরে ঢুকলে আলোরও ফেরার পথ নেই।' },
    ],
    build(k) {
      lift(k); starfield(k, 120, 9, 4, -2.6, 1.3, 36);
      const S = 0.36, C: V3 = [0.55, 1.3, 0];
      const toW = ([x, y]: [number, number]): V3 => [C[0] + x * S, C[1] + y * S, 0];
      const keep = (q: [number, number][]) => { const out: [number, number][] = []; for (const v of q) { out.push(v); if (out.length > 3 && (Math.abs(v[0]) > 9 || Math.abs(v[1]) > 9)) break; } return out; };
      for (const b of [8, 4.2]) k.tube(flat('#ffd24a', 0.6), keep(trace(b).pts).map(toW), 0.034);
      const rayM = flat('#ffe066');
      const ray = k.tube(rayM, keep(trace(bOf(0)).pts).map(toW), 0.06);
      k.ball(flat('#000000'), S, C);
      halo(k, '#ff8a3a', S * 1.02, S * 1.3, [C[0], C[1], 0.02], 0.9);
      halo(k, '#ffd9a0', 1.5 * S - 0.006, 1.5 * S + 0.006, [C[0], C[1], 0.01], 0.35);
      const src = k.ball(glow('#ffe066'), 0.11, [C[0] - 9 * S, C[1], 0]); const sw = k.text('আলো', 0.28, [C[0] - 9 * S, C[1] - 0.4, 0], '#ffe9a8');
      const photon = k.ball(glow('#ffffff'), 0.06, C);
      const word = k.text('ঘটনা-দিগন্ত', 0.28, [C[0], C[1] - 0.7, 0], '#ff9c6a');
      let last = -1, pts: V3[] = [];
      return (p, t) => {
        const b = bOf(p);
        if (Math.abs(p - last) > 1e-4) {
          last = p; const tr = trace(b); pts = keep(tr.pts).map(toW); k.bend(ray, pts, 0.06); src.position.set(pts[0]![0] - 0.08, pts[0]![1], 0); sw.position.set(pts[0]![0], pts[0]![1] + 0.35, 0);
          rayM.color.set(tr.caught ? '#ff8a6a' : '#ffe066');
        }
        const i = Math.floor(((t * 0.35) % 1) * (pts.length - 1)); const q = pts[i] ?? C; photon.position.set(q[0], q[1], q[2] + 0.04);
        // Every ray starts at the lamp's height: it moves with b.
        void word;
      };
    },
  },

  'ধ্রুবতারা': {
    ctl: 'রাতের কত ঘণ্টা পেরোল', ends: ['সন্ধ্যা', '১২ ঘণ্টা পরে'], start: 0,
    say: (p) => {
      const h = p * 12;
      return p < 0.05 ? 'সন্ধ্যার উত্তর আকাশ। মাঝখানের তারাটা ধ্রুবতারা।'
        : p < 0.9 ? `${num(h)} ঘণ্টা: সব তারা ধ্রুবতারাকে ঘিরে ঘুরছে, ঘড়ির কাঁটার উল্টো দিকে। ধ্রুবতারা প্রায় নড়েইনি।`
        : 'সারা রাত পেরোল। তারাদের পথ আধখানা বৃত্ত, অথচ ধ্রুবতারা ঠিক উত্তরে, সেই একই জায়গায়।';
    },
    goals: [
      { ask: 'ছয় ঘণ্টা পার করো। তারারা কতটা ঘুরল?', at: [0.46, 0.54], yes: 'চার ভাগের এক পাক। পৃথিবী একদিনে একবার ঘোরে, তাই তারারাও একদিনে এক পাক ঘুরে আসে।' },
      { ask: 'সারা রাত পেরোলে ধ্রুবতারা কোথায়?', at: [0.92, 1], yes: 'প্রায় একই জায়গায়! পৃথিবীর অক্ষ ঠিক তার দিকে তাক করা।' },
    ],
    build(k) {
      lift(k);
      const P: V3 = [0, 1.75, 0], s = 0.05;
      // Ground and the horizon to the north.
      k.box(flat('#12241a'), 4.2, 0.5, 0.2, [0, -0.05, 0.2]);
      for (const x of [-1.9, -1.4, 1.5, 1.95]) { k.rod('#2a1e14', 0.03, 0.3, [x, 0.3, 0.25]); k.ball('#1e3a24', 0.2, [x, 0.55, 0.25]); }
      k.text('উত্তর', 0.28, [0, 0.0, 0.4], '#c9d4ff');
      const r = rng(47), stars: { r: number; a: number; z: number }[] = [];
      for (let i = 0; i < 30; i++) stars.push({ r: (4 + Math.sqrt(r()) * 34) * s, a: r() * TAU, z: 0.5 + r() * 0.8 });
      DIPPER.forEach((d) => { const [x, y] = polar(d, s); stars.push({ r: Math.hypot(x, y), a: Math.atan2(y, x) - 0.6, z: 1.3 }); });
      const M = 12, trail = dots(k, stars.length * M, 0.026, '#ffffff');
      stars.forEach((_, i) => { for (let j = 0; j < M; j++) trail.tint(i * M + j, j === M - 1 ? '#ffffff' : '#9fb3e8'); });
      const pol = k.ball(glow('#fff6d6'), 0.075, P); halo(k, '#fff6d6', 0.1, 0.12, [P[0], P[1], 0.01], 0.6);
      k.text('ধ্রুবতারা', 0.26, [P[0] + 0.62, P[1] + 0.12, 0], '#fff6d6');
      const clk = k.text('', 0.3, [0, 3.35, 0], '#ffe9a8');
      return (p) => {
        const sweep = p * 12 / 24 * TAU;
        stars.forEach((q, i) => {
          for (let j = 0; j < M; j++) {
            const f = j / (M - 1), a = q.a + sweep * f, x = P[0] + Math.cos(a) * q.r, y = P[1] + Math.sin(a) * q.r;
            trail.put(i * M + j, x, y, 0, y < 0.3 ? 0 : (j === M - 1 ? q.z : sweep > 0.02 ? 0.55 : 0));
          }
        });
        trail.done(); pol.position.set(P[0] + Math.cos(sweep) * 0.03, P[1] + Math.sin(sweep) * 0.03, 0);
        clk.set(`${num(p * 12)} ঘণ্টা`);
      };
    },
  },

  'কালপুরুষ': {
    ctl: 'পাশ থেকে কতটা দেখো', ends: ['পৃথিবী থেকে', 'পুরো পাশ থেকে'], start: 0,
    say: (p) => p < 0.1 ? 'পৃথিবী থেকে দেখা কালপুরুষ: চার কোণে চার উজ্জ্বল তারা, মাঝে কোমরবন্ধের তিন তারা।'
      : p < 0.75 ? 'ঘুরে দেখলে বোঝা যায়: তারাগুলো আসলে একই দূরত্বে নয়, কেউ কাছে, কেউ অনেক দূরে।'
      : 'পাশ থেকে দেখো: কোমরবন্ধের মাঝের তারা প্রায় ২০০০ আলোকবর্ষ দূরে, আর আর্দ্রা মাত্র ৫৫০। কেবল আমাদের চোখে এক সারি।',
    goals: [
      { ask: 'পাশে ঘুরে দেখো, কোমরবন্ধের তিন তারা কি সত্যিই পাশাপাশি?', at: [0.8, 1], yes: 'না! মাঝের তারাটা অন্য দুটির চেয়ে অনেক দূরে। পৃথিবী থেকে দেখার কোণেই শুধু এক সারি।' },
      { ask: 'সবচেয়ে কাছের তারাটা খুঁজতে আধাআধি ঘোরাও।', at: [0.4, 0.65], yes: 'কাঁধের তারা বেলাট্রিক্স, মাত্র ২৫০ আলোকবর্ষ দূরে, সবার চেয়ে এগিয়ে।' },
    ],
    build(k) {
      lift(k); starfield(k, 140, 9, 4, -3.2, 1.3, 37);
      const G = k.group(undefined, [0, 1.35, -0.3]); k.at = G;
      const sc = 0.2, pos: V3[] = ORION.map((o) => [-(o.ra - 5.6) * 15 * Math.cos(o.de * deg) * sc, o.de * sc - 0.05, -(o.d - 1000) * 0.0019]);
      ORION.forEach((o, i) => { k.ball(glow(o.c), o.r * 2.5, pos[i]); puff(k, o.c, o.r * 8, pos[i]!, 0.5); });
      const lm = glow('#7f9fe0', 0.6);
      for (const [a, b] of ORION_LINES) { const m = k.rod(lm, 0.032, 1, [0, 0, 0]); span3(m, pos[a]!, pos[b]!); }
      k.ball(glow('#b07ad8', 0.7), 0.12, [-(5.588 - 5.6) * 15 * sc, -5.39 * sc - 0.05, -(1344 - 1000) * 0.0019]);
      const neb = puff(k, '#ff7ab8', 0.75, [-(5.588 - 5.6) * 15 * sc, -5.39 * sc - 0.05, -(1344 - 1000) * 0.0019], 0.8, true, false); void neb;
      const earth = body(k, 'earth', 0.22, [0, -2.3, 2.2], { night: 0.4 }); const lamp = k.group(undefined, [-5, 3, 8]);
      const ew = k.text('পৃথিবী এদিকে', 0.28, [0, -2.65, 2.2], '#bfe0ff');
      const w1 = k.text('', 0.28, [pos[0]![0] - 0.15, pos[0]![1] + 0.35, pos[0]![2]], '#ffc7a0');
      const w2 = k.text('', 0.28, [pos[1]![0] + 0.1, pos[1]![1] - 0.4, pos[1]![2]], '#cfe0ff');
      const w3 = k.text('', 0.28, [pos[5]![0], pos[5]![1] - 0.38, pos[5]![2]], '#dbe7ff');
      return (p) => {
        G.rotation.y = -p * 90 * deg; earth.m.litBy(lamp); void ew;
        const far = p > 0.3;
        w1.set(far ? 'আর্দ্রা: ৫৫০' : 'আর্দ্রা'); w2.set(far ? 'বেলাট্রিক্স: ২৫০' : ''); w3.set(far ? 'মাঝের তারা: ২০০০' : 'কোমরবন্ধ');
      };
    },
  },

  'সপ্তর্ষিমণ্ডল': {
    ctl: 'রেখা কত গুণ টানবে', ends: ['শুরু', 'ছয় গুণ'], start: 0, tap: 'চোখ পরীক্ষা',
    say: (p) => {
      const m = p * 6;
      return m < 0.2 ? 'বাটির শেষ দুই তারা থেকে একটা রেখা টানো। দুই তারার দূরত্বটাই মাপকাঠি।'
        : m < 4.9 ? `দুই তারার দূরত্বের ${num(m, 1)} গুণ টানা হলো। ধ্রুবতারা আরও সামনে।`
        : m < 5.7 ? 'ধ্রুবতারা! বাটির মুখের দুই তারার দূরত্বের প্রায় পাঁচ গুণ দূরে। ওদিকেই উত্তর।'
        : 'রেখা ধ্রুবতারা পেরিয়ে গেছে। একটু ফিরে এসো।';
    },
    goals: [
      { ask: 'দুই তারার দূরত্বের দুই-তিন গুণ টানো। ধ্রুবতারা কি এসেছে?', at: [0.3, 0.52], yes: 'এখনো আসেনি। ধ্রুবতারা আরও দূরে, তবে রেখা ঠিক তার দিকেই যাচ্ছে।' },
      { ask: 'রেখা টেনে ধ্রুবতারায় পৌঁছাও।', at: [0.83, 0.93], yes: 'বাটির মুখের দুই তারা বরাবর প্রায় পাঁচ গুণ গেলেই ধ্রুবতারা, মানে উত্তর দিক।' },
    ],
    build(k) {
      lift(k); starfield(k, 140, 9, 4, -2.6, 1.3, 38);
      const s = 0.072, O: V3 = [1.45, 0.75, 0];
      const at = (d: [number, number]): V3 => { const [x, y] = polar(d, s); return [O[0] + x, O[1] + y, 0]; };
      const st = DIPPER.map(at), pol = at(POLARIS);
      st.forEach((q) => k.ball(glow('#eef3ff'), 0.09, q));
      const lm = glow('#7f9fe0', 0.6);
      [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]].forEach(([a, b]) => span3(k.rod(lm, 0.02, 1), st[a!]!, st[b!]!));
      const polB = k.ball(glow('#fff6d6'), 0.11, pol); const polRing = halo(k, '#ffd24a', 0.2, 0.27, [pol[0], pol[1], 0.02], 0.95); const pw = k.text('ধ্রুবতারা', 0.28, [pol[0], pol[1] + 0.35, 0], '#fff6d6');
      // The pointer line from the lip of the bowl.
      const d = new Vector3(...st[0]!).sub(new Vector3(...st[1]!)), seg = d.length(); d.normalize();
      const line = k.rod(glow('#ffd24a'), 0.04, 1);
      const ticks = Array.from({ length: 6 }, (_, i) => k.ball(glow('#ffd24a'), 0.075, [st[0]![0] + d.x * seg * (i + 1), st[0]![1] + d.y * seg * (i + 1), 0]));
      span3(k.rod(glow('#ffd24a', 0.9), 0.03, 1), st[1]!, st[0]!);
      const times = k.text('', 0.34, [-1.0, 3.0, 0], '#ffe9a8');
      // The eye test: Mizar and its faint partner.
      const mz = st[5]!; const zoom = k.group(undefined, [mz[0] - 0.2, mz[1] - 0.95, 0.2]); k.at = zoom;
      k.disc(flat('#0a1130'), 0.42, [0, 0, -0.01], [0, 0, 0]); halo(k, '#6f80c8', 0.42, 0.46, [0, 0, 0], 0.9);
      k.ball(glow('#eef3ff'), 0.08, [-0.1, 0.02, 0.02]); k.ball(glow('#c9d4ff'), 0.04, [0.17, 0.1, 0.02]);
      k.text('বশিষ্ঠ আর অরুন্ধতী', 0.28, [0, -0.6, 0], '#c9d4ff');
      k.at = zoom.parent!;
      let eye = 0;
      return {
        update(p, _t, dt) {
          const m = p * 6, end: V3 = [st[0]![0] + d.x * seg * m, st[0]![1] + d.y * seg * m, 0];
          span3(line, st[0]!, end); line.visible = m > 0.05;
          ticks.forEach((t, i) => { t.visible = m >= i + 1 - 0.02; });
          const hit = Math.abs(m - 5.3) < 0.4; polB.scale.setScalar(hit ? 1.6 : 1); polRing.visible = hit; void pw;
          times.set(`${num(m, 1)} গুণ`);
          eye = Math.max(0, eye - dt * 0.2); zoom.visible = eye > 0; zoom.scale.setScalar(Math.min(1, eye * 4));
        },
        poke() { eye = 1; },
      };
    },
  },

  '১২টি রাশি-তারামণ্ডল': {
    ctl: 'বছরের কোন দিন', ends: ['১ জানুয়ারি', '৩১ ডিসেম্বর'], start: 0,
    say: (p) => {
      const d = p * 364, i = signOf(d), n = ZODIAC[i]![1];
      return n === 'সর্পধারী' ? `${dateOf(d)}: সূর্য সর্পধারীর সামনে! পুরনো বারো রাশির হিসাবে এর নাম নেই, অথচ সূর্য এর সামনে দিয়েও যায়।`
        : i % 3 === 0 ? `${dateOf(d)}: পৃথিবী থেকে দেখলে সূর্য এখন ${n} তারামণ্ডলের সামনে। এটা কেবল দেখার দিক, ভাগ্যের কিছু নয়।`
        : `${dateOf(d)}: পৃথিবী ঘুরছে, তাই সূর্যের পেছনের তারামণ্ডল বদলায়। এখন ${n}।`;
    },
    goals: [
      { ask: 'সূর্যকে মীন তারামণ্ডলের সামনে আনো।', at: [0.19, 0.29], yes: 'মার্চ থেকে এপ্রিলের মাঝামাঝি পর্যন্ত সূর্য মীন তারামণ্ডলের সামনে থাকে।' },
      { ask: 'এবার কন্যা তারামণ্ডলের সামনে।', at: [0.71, 0.83], yes: 'কন্যা সবচেয়ে চওড়া, সূর্য দেড় মাস তার সামনে থাকে। সব ঘর সমান নয়।' },
    ],
    build(k) {
      lift(k); starfield(k, 120, 9, 4, -2.6, 1.3, 39);
      const dia = k.group(undefined, [0, 1.15, 0]); dia.rotation.x = -(Math.PI / 2 - 0.6); k.at = dia;
      const R = 2.15, E = 1.15;
      const arcs = ZODIAC.map(([d0], i) => {
        const d1 = ZODIAC[(i + 1) % ZODIAC.length]![0] + (i === ZODIAC.length - 1 ? 365 : 0);
        const a0 = sunLong(d0), a1 = sunLong(d1);
        const m = new MeshBasicMaterial({ color: (i % 2 ? '#3a4a8a' : '#4f62a8') as unknown as Color, side: 2, toneMapped: false });
        return { m, mesh: k.mesh(new RingGeometry(R - 0.16, R + 0.16, 24, 1, a0 + 0.012, a1 - a0 - 0.024), m), mid: (a0 + a1) / 2 };
      });
      orbit(k, E, [0, 0, 0], '#8090c0', 0.5, [0, 0, 0]);
      const sun = star(k, 0.28, [0, 0, 0.05], { halo: '#ffb347', haloSize: 3 });
      const earth = body(k, 'earth', 0.14, [E, 0, 0], { night: 0.3 }); earth.rotation.x = Math.PI / 2;
      const sight = k.rod(glow('#ffd24a', 0.8), 0.018, 1);
      const name = k.text('', 0.36, [0, 0, 0.3], '#ffe9a8');
      k.at = dia.parent!;
      const date = k.text('', 0.34, [0, 2.95, 0], '#c9d4ff');
      return (p) => {
        const d = p * 364, ls = sunLong(d), ea = ls + Math.PI, ex = Math.cos(ea) * E, ey = Math.sin(ea) * E;
        earth.position.set(ex, ey, 0); earth.m.litBy(sun);
        const tip: V3 = [Math.cos(ls) * (R - 0.18), Math.sin(ls) * (R - 0.18), 0.02];
        span3(sight, [ex, ey, 0.02], tip);
        const i = signOf(d);
        arcs.forEach((a, j) => a.m.color.set(j === i ? '#ffd24a' : j % 2 ? '#3a4a8a' : '#4f62a8'));
        const mid = arcs[i]!.mid; name.position.set(Math.cos(mid) * (R + 0.42), Math.sin(mid) * (R + 0.42), 0.3); name.set(ZODIAC[i]![1]);
        date.set(dateOf(d));
      };
    },
  },

  'আলোকবর্ষ': {
    ctl: 'আলো কত সময় ধরে চলল', ends: ['১ সেকেন্ড', '২৫ লাখ বছর'], start: 0,
    say: (p) => {
      const t = Math.pow(10, p * 13.9), y = t / 3.156e7;
      return t < 1.3 ? `আলো ${span(t)} ধরে চলেছে। চাঁদে পৌঁছাতে লাগে সোয়া এক সেকেন্ড।`
        : t < 499 ? `আলো ${span(t)} ধরে চলেছে, পেরিয়েছে চাঁদ। এখনো সূর্যে পৌঁছায়নি।`
        : y < 1 ? `আলো ${span(t)} ধরে চলেছে। সূর্যের আলো আমাদের কাছে আসে ৮ মিনিটে।`
        : y < 4.24 ? `${span(t)}: এক বছরে আলো যতটা যায়, সেটাই এক আলোকবর্ষ, প্রায় সাড়ে নয় লাখ কোটি কিলোমিটার।`
        : y < 2e6 ? `${span(t)}: আলো নিকটতম তারা পেরিয়েছে। ওই তারাকে আমরা দেখি চার বছর আগের চেহারায়।`
        : 'পঁচিশ লাখ বছর! অ্যান্ড্রোমিডা থেকে আজ যে আলো আসে, সে রওনা দিয়েছিল তখন।';
    },
    goals: [
      { ask: 'আলোর ঝলক সূর্য পেরোক, কিন্তু প্লুটোতে না পৌঁছাক।', at: [0.2, 0.3], yes: 'সূর্য ৮ মিনিট আলো-দূরে, প্লুটো প্রায় সাড়ে পাঁচ ঘণ্টা।' },
      { ask: 'নিকটতম তারা পর্যন্ত আলো পৌঁছাতে কত সময় লাগে? সেখানে থামো।', at: [0.59, 0.66], yes: 'চার বছরের একটু বেশি। নিকটতম তারা প্রায় সোয়া চার আলোকবর্ষ দূরে।' },
    ],
    build(k) {
      lift(k); starfield(k, 120, 9, 4, -2.6, 1.3, 40);
      const y0 = 1.15, X = (p: number) => -2.4 + 4.8 * p;
      k.box(flat('#24305a'), 4.9, 0.06, 0.06, [0, y0, 0]);
      const fill = k.box(glow('#ffe066'), 1, 0.07, 0.07, [0, y0, 0.01]);
      const lamp = k.group(undefined, [-6, 3, 6]);
      const earth = body(k, 'earth', 0.16, [X(0), y0, 0], { night: 0.3 }); earth.m.litBy(lamp);
      const moon = body(k, 'moon', 0.05, [X(0.0082) + 0.14, y0 + 0.2, 0], { night: 0.3 }); moon.m.litBy(lamp);
      star(k, 0.13, [X(0.194), y0, 0], { halo: '#ffb347', haloSize: 3 });
      body(k, 'pluto', 0.06, [X(0.309), y0, 0], { night: 0.3 }).m.litBy(lamp);
      star(k, 0.08, [X(0.585), y0, 0], { kind: null, color: '#ff8a6a', halo: '#ff8a6a', haloSize: 3 });
      puff(k, '#ffe2b0', 0.7, [X(0.851), y0, 0], 0.8, true, false);
      const andro = k.group(undefined, [X(1) - 0.1, y0, 0]); andro.rotation.set(1.2, 0, 0.5); k.at = andro;
      const ad = dots(k, 80, 0.022, '#dfe6ff'), ra = rng(48);
      for (let i = 0; i < 80; i++) { const a = ra() * TAU, d = Math.sqrt(ra()) * 0.4; ad.put(i, Math.cos(a) * d, Math.sin(a) * d, 0, 1); } ad.done();
      k.at = andro.parent!;
      k.text('সূর্য', 0.26, [X(0.194), y0 + 0.42, 0], '#ffe9a8'); k.text('নিকটতম তারা', 0.26, [X(0.585), y0 - 0.42, 0], '#ffc7b0'); k.text('অ্যান্ড্রোমিডা', 0.26, [X(1) - 0.2, y0 + 0.55, 0], '#dfe6ff');
      const pulse = k.ball(glow('#ffffff'), 0.08, [0, y0, 0.03]);
      const time = k.text('', 0.32, [0, 2.45, 0], '#ffe9a8'), km = k.text('', 0.28, [0, 0.35, 0], '#c9d4ff');
      return (p) => {
        const x = X(p), t = Math.pow(10, p * 13.9); pulse.position.x = x;
        fill.scale.x = Math.max(0.001, x - X(0)); fill.position.x = (x + X(0)) / 2;
        time.set(span(t)); const kmv = t * 299792;
        km.set(kmv < 1e15 ? `${bn(Math.round(kmv).toLocaleString('en-IN'))} কিমি` : `${num(kmv / 9.46e12, 1)} আলোকবর্ষ`);
      };
    },
  },
};
export default scenes;

/* helpers used by more than one place above */
function rOf(p: number) { return p < 0.55 ? lerp(0.12, 0.16, p / 0.55) : Math.min(1.36, 0.16 * Math.exp(5.32 * (p - 0.55))); }
function dayOf(p: number) { return -10 + 310 * p; }
function snL(d: number) { return d < 0 ? 0.0004 : d < 18 ? 1.45 * Math.exp(-(((d - 18) / 12) ** 2)) : 1.45 * Math.exp(-(d - 18) / 70); }
function rad(p: number) { return 5000 * Math.pow(0.004, Math.min(1, p / 0.9)); }
function spins(R: number) { return 1 / (600 * (R / 5000) ** 2); }
function turn(s: number) { return s < 1 / 60 ? `${num(1 / s / 60)} মিনিটে এক পাক` : s < 1 ? `মিনিটে ${num(s * 60)} পাক` : `সেকেন্ডে ${num(s)} পাক`; }
