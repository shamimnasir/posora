/** গ্যালাক্সি ও মহাবিশ্ব: our galaxy and its neighbour, clouds where stars are born, and the universe from its first second to its first photograph of a black hole. */
import { type CategoryScenes, type V3, clamp, lerp, ramp, num, bn, glow, mixc, step, TAU } from './kit';
import { lift, fade, paint, body, star, starfield, puff, halo, dots, rng, flat } from './space-parts';
import { CanvasTexture, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, Vector3, Quaternion, type Color, type Texture } from 'three';

const Y = new Vector3(0, 1, 0), tA = new Vector3(), tB = new Vector3();
function span3(o: { position: Vector3; quaternion: Quaternion; scale: Vector3 }, a: V3, b: V3) {
  tA.set(...a); tB.set(...b); const d = tB.clone().sub(tA), l = d.length();
  o.position.copy(tA).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(Y, d.normalize()); o.scale.set(1, Math.max(0.001, l), 1);
}
/** Piecewise straight line through knots: used to give each era of the universe room on the slider. */
const knot = (p: number, P: number[], L: number[]) => { let i = 0; while (i < P.length - 2 && p > P[i + 1]!) i++; return lerp(L[i]!, L[i + 1]!, clamp((p - P[i]!) / (P[i + 1]! - P[i]!))); };

/** A spiral galaxy as points: returns local positions and colours. */
function spiral(n: number, seed: number, arms = 2, R = 1.5, twist = 3.2) {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const t = Math.pow(r(), 0.75), a = (i % arms) * TAU / arms + t * twist + (r() - 0.5) * 0.55, d = 0.08 + t * R;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, z: (r() - 0.5) * 0.06 * (1.2 - t), d, a, c: t < 0.2 ? '#ffe2b0' : r() < 0.45 ? '#bcd4ff' : '#ffffff', s: 0.6 + r() * 0.8 };
  });
}

/* the universe's clock: slider to log10(seconds since the start) */
const BB_P = [0, 0.15, 0.35, 0.55, 0.7, 0.85, 1], BB_L = [0, 2, 3.5, 13, 14, 16.3, 17.64];
const scaleOf = (t: number) => t > 1.6e12 ? Math.pow(t / 4.35e17, 2 / 3) : 2.38e-4 * Math.sqrt(t / 1.6e12);
const when = (t: number) => {
  const y = t / 3.156e7;
  if (t < 60) return `${num(t)} সেকেন্ড`;
  if (t < 3600) return `${num(t / 60)} মিনিট`;
  if (y < 1) return `${num(t / 86400)} দিন`;
  if (y < 1e5) return `${num(y)} বছর`;
  if (y < 1e7) return `${num(y / 1e5)} লাখ বছর`;
  return `${num(y / 1e7)} কোটি বছর`;
};
const kelvin = (T: number) => T >= 1e7 ? `${num(T / 1e7)} কোটি°` : T >= 1e5 ? `${num(T / 1e5)} লাখ°` : T >= 1e3 ? `${num(T / 1e3)} হাজার°` : `${num(T - 273)}°`;

/* the black hole photograph: one picture per number of dishes, painted once */
function ehtFaces(): Texture[] {
  return Array.from({ length: 8 }, (_, i) => {
    const n = i + 1, S = 256, c = document.createElement('canvas'); c.width = S; c.height = S; const g = c.getContext('2d')!;
    g.fillStyle = '#000000'; g.fillRect(0, 0, S, S);
    const blur = [60, 34, 22, 15, 10, 7, 5, 3.5][i]!;
    g.filter = `blur(${blur}px)`;
    if (n === 1) { g.fillStyle = '#ff9a3a'; g.beginPath(); g.arc(S / 2, S / 2, 55, 0, TAU); g.fill(); }
    else {
      const grd = g.createLinearGradient(0, S, S, 0); grd.addColorStop(0, '#ffd27a'); grd.addColorStop(0.5, '#ff8a2a'); grd.addColorStop(1, '#a8340f');
      g.strokeStyle = grd; g.lineWidth = 26; g.beginPath(); g.arc(S / 2, S / 2, 62, 0, TAU); g.stroke();
      g.strokeStyle = 'rgba(255,230,160,0.9)'; g.lineWidth = 12; g.beginPath(); g.arc(S / 2, S / 2, 62, Math.PI * 0.45, Math.PI * 1.05); g.stroke();
    }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
  });
}

const scenes: CategoryScenes = {
  'আকাশগঙ্গা': {
    ctl: 'কত কোটি বছর আগে', ends: ['২৩ কোটি বছর আগে', 'আজ'], start: 0,
    say: (p) => {
      const ago = (1 - p) * 23;
      return ago > 21.5 ? '২৩ কোটি বছর আগে সূর্য ঠিক এই জায়গায় ছিল। পৃথিবীতে তখন সবে ডাইনোসর আসছে।'
        : ago > 7.5 ? `${num(ago)} কোটি বছর আগে: সূর্য গ্যালাক্সির কেন্দ্রকে ঘিরে ছুটছে। পৃথিবীতে ডাইনোসরদের রাজত্ব।`
        : ago > 5.5 ? 'প্রায় সাড়ে ছয় কোটি বছর আগে: বিশাল পাথর আছড়ে পড়ল, ডাইনোসর হারিয়ে গেল।'
        : ago > 0.6 ? `${num(ago, 1)} কোটি বছর আগে: সূর্য প্রায় এক পাক ঘুরে এসেছে।`
        : 'আজ: এক পাক পুরো! গোটা গ্যালাক্সি একবার ঘুরতে সূর্যের লাগে প্রায় ২৩ কোটি বছর।';
    },
    goals: [
      { ask: 'ডাইনোসর যখন হারিয়ে গেল, সূর্য তখন গ্যালাক্সির কোথায় ছিল?', at: [0.67, 0.77], yes: 'সাড়ে ছয় কোটি বছর আগে, তখনো আজকের জায়গার অনেকটা পেছনে।' },
      { ask: 'সূর্যকে এক পাক পুরো ঘুরিয়ে আজকের জায়গায় আনো।', at: [0.95, 1], yes: 'সূর্য সেকেন্ডে প্রায় ২৩০ কিলোমিটার ছোটে, তবু এক পাকে লাগে ২৩ কোটি বছর।' },
    ],
    build(k) {
      lift(k); starfield(k, 120, 9, 4, -2.6, 1.3, 51);
      const G = k.group(undefined, [-0.2, 1.3, 0]); G.rotation.x = -0.75; k.at = G;
      const pts = spiral(520, 52, 2, 1.85, 3.4), d = dots(k, pts.length, 0.03, '#ffffff');
      pts.forEach((q, i) => { d.put(i, q.x, q.y, q.z, q.s); d.tint(i, q.c); }); d.done();
      puff(k, '#ffe2b0', 1.6, [0, 0, 0], 0.9, true, false); k.ball(glow('#fff0cc'), 0.14, [0, 0, 0]);
      const Rs = 0.98; halo(k, '#ffd24a', Rs - 0.012, Rs + 0.012, [0, 0, 0.01], 0.75);
      const now: V3 = [Math.cos(-0.5) * Rs, Math.sin(-0.5) * Rs, 0.02];
      k.ball(glow('#57e4a0'), 0.07, now);
      const sun = k.ball(glow('#ffd24a'), 0.1, now);
      k.at = G.parent!;
      const yw = k.text('', 0.32, [0, 2.95, 0], '#ffe9a8');
      const here = k.text('আজ এখানে', 0.26, [0, 0, 0], '#9dffcb');
      const nw = new Vector3();
      return (p) => {
        // The galaxy turns anticlockwise seen from its north; the sun ends at today's place.
        const a = -0.5 - (1 - p) * TAU; sun.position.set(Math.cos(a) * Rs, Math.sin(a) * Rs, 0.03);
        const ago = (1 - p) * 23; yw.set(ago < 0.3 ? 'আজ' : `${num(ago, ago < 10 ? 1 : 0)} কোটি বছর আগে`);
        G.localToWorld(nw.set(...now)); G.parent!.worldToLocal(nw); here.position.set(nw.x + 0.1, nw.y - 0.32, nw.z + 0.2);
      };
    },
  },

  'অ্যান্ড্রোমিডা': {
    ctl: 'কত কোটি বছর পরে', ends: ['আজ', '১০০০ কোটি বছর'], start: 0,
    say: (p) => {
      const y = p * 1000;
      return p < 0.05 ? 'আজ: অ্যান্ড্রোমিডা ২৫ লাখ আলোকবর্ষ দূরে, আর ধীরে ধীরে আমাদের দিকে এগিয়ে আসছে।'
        : p < 0.42 ? `${num(y)} কোটি বছর পরে: দুই গ্যালাক্সি একে অন্যকে টানছে, কাছে আসছে।`
        : p < 0.7 ? 'হয়তো এমনই হবে: দুই গ্যালাক্সি ছুঁয়ে গেল, তারার লম্বা লেজ ছিটকে বেরোল।'
        : p < 0.88 ? 'টানে আবার ফিরে আসছে, ঘুরপাক খেয়ে মিশে যাচ্ছে।'
        : 'মিশে একটা বড় গোল গ্যালাক্সি! তারারা এত দূরে দূরে যে দুটি তারার ধাক্কা প্রায় লাগেই না।';
    },
    goals: [
      { ask: 'দুই গ্যালাক্সির প্রথম ছোঁয়া দেখো।', at: [0.45, 0.62], yes: 'টানে তারারা লম্বা লেজের মতো ছিটকে যায়, কিন্তু তারায় তারায় ঠোকাঠুকি হয় না।' },
      { ask: 'শেষে কী থাকে? সময় শেষ পর্যন্ত চালাও।', at: [0.9, 1], yes: 'হয়তো দুটি মিলে একটা বড় গ্যালাক্সি হবে। এমন হওয়ার সম্ভাবনা প্রায় অর্ধেক।' },
    ],
    build(k) {
      lift(k); starfield(k, 120, 9, 4, -2.6, 1.3, 53);
      const C: V3 = [0, 1.35, 0];
      const A = spiral(220, 54, 2, 0.9, 3.0), B = spiral(280, 55, 2, 1.15, 3.0);
      const all = [...A.map((q) => ({ ...q, g: 0 })), ...B.map((q) => ({ ...q, g: 1 }))];
      const d = dots(k, all.length, 0.028, '#ffffff'), r = rng(56);
      const merged = all.map(() => { const a = r() * TAU, z = r() * 2 - 1, q = Math.sqrt(1 - z * z), rr = Math.pow(r(), 1.3) * 1.5; return [Math.cos(a) * q * rr * 1.25, z * rr * 0.85, Math.sin(a) * q * rr * 0.6] as const; });
      all.forEach((q, i) => d.tint(i, q.g ? (q.c === '#ffffff' ? '#ffe6f0' : q.c) : q.c));
      const coreA = puff(k, '#ffe2b0', 0.8, [0, 0, 0], 0.8, true, false), coreB = puff(k, '#ffd9c0', 1.0, [0, 0, 0], 0.8, true, false);
      const la = k.text('আকাশগঙ্গা', 0.26, [0, 0, 0], '#bcd4ff'), lb = k.text('অ্যান্ড্রোমিডা', 0.26, [0, 0, 0], '#ffd9c0');
      const yw = k.text('', 0.32, [0, 3.0, 0], '#ffe9a8');
      const tiltA = 0.55, tiltB = 0.8;
      return (p) => {
        const app = ramp(p, 0, 0.5), out = ramp(p, 0.5, 0.65) * (1 - ramp(p, 0.65, 0.85)), mix = ramp(p, 0.62, 0.95);
        const sep = lerp(2.7, 0.35, app) + out * 0.9;
        const ca: V3 = [C[0] - sep / 2, C[1] - 0.15 + app * 0.15, 0], cb: V3 = [C[0] + sep / 2, C[1] + 0.15 - app * 0.15, 0];
        const tide = ramp(p, 0.42, 0.7) * (1 - mix);
        all.forEach((q, i) => {
          const c = q.g ? cb : ca, tl = q.g ? tiltB : tiltA, sp = q.g ? -1 : 1;
          const a = q.a + p * 3 * sp / (0.4 + q.d), x = Math.cos(a) * q.d, y0 = Math.sin(a) * q.d;
          let px = c[0] + x + (q.g ? 1 : -1) * tide * q.d * q.d * 1.2, py = c[1] + y0 * Math.cos(tl), pz = y0 * Math.sin(tl) + q.z;
          const m = merged[i]!; px = lerp(px, C[0] + m[0], mix); py = lerp(py, C[1] + m[1], mix); pz = lerp(pz, m[2], mix);
          d.put(i, px, py, pz, q.s);
        });
        d.done();
        coreA.position.set(lerp(ca[0], C[0], mix), lerp(ca[1], C[1], mix), 0); coreB.position.set(lerp(cb[0], C[0], mix), lerp(cb[1], C[1], mix), 0);
        fade(coreA, 0.8 * (1 - mix * 0.5)); coreB.scale.setScalar(1 + mix * 0.6);
        la.position.set(ca[0], ca[1] - 0.95, 0.3); lb.position.set(cb[0], cb[1] + 1.05, 0.3); la.visible = lb.visible = mix < 0.3;
        yw.set(p < 0.02 ? 'আজ' : `${num(p * 1000)} কোটি বছর পরে`);
      };
    },
  },

  'নীহারিকা': {
    ctl: 'ভেতরের তারাদের আলো', ends: ['নেই', 'ঝলমলে'], start: 0.5,
    say: (p) => p < 0.12 ? 'ভেতরে আলো নেই। কালো মেঘটা পেছনের তারার আলো আটকে ছায়ার মতো দাঁড়িয়ে আছে।'
      : p < 0.6 ? 'মেঘের ভেতরে নতুন তারারা জ্বলে উঠছে। তাদের আলোয় গ্যাস একটু একটু জ্বলছে।'
      : p < 0.85 ? 'গরম তরুণ তারাদের আলোয় গ্যাস নিজেই আলো দিচ্ছে, লালচে গোলাপি।'
      : 'ঝলমলে রঙিন নীহারিকা! এই মেঘেই আরও নতুন তারা জন্মাবে।',
    goals: [
      { ask: 'ভেতরের আলো নিভিয়ে দাও। মেঘ কেমন দেখায়?', at: [0, 0.12], yes: 'কালো নীহারিকা: পেছনের তারার আলো আটকে ছায়ার মতো দেখায়।' },
      { ask: 'ভেতরের তারাদের পুরো জ্বালাও।', at: [0.86, 1], yes: 'তরুণ গরম তারার আলো গ্যাসকে জ্বালিয়ে তোলে, তাই নীহারিকা রঙিন।' },
    ],
    build(k) {
      lift(k);
      // A rich band of stars behind, so a dark cloud has something to hide.
      const back = dots(k, 420, 0.02, '#ffffff'), rb = rng(57);
      for (let i = 0; i < 420; i++) { const x = (rb() - 0.5) * 6.2, y = 1.3 + (rb() - 0.5) * 3.2 * (0.4 + rb() * 0.6); back.put(i, x, y, -1.2, 0.6 + Math.pow(rb(), 3) * 2); back.tint(i, rb() < 0.2 ? '#ffd9a8' : '#e6ecff'); }
      back.done(); k.disc(flat('#1a2350'), 3.2, [0, 1.3, -1.35], [0, 0, 0]).scale.set(1, 0.5, 1);
      const r = rng(58), C: V3 = [0, 1.3, 0];
      const clouds = Array.from({ length: 34 }, (_, i) => {
        const a = r() * TAU, d = Math.sqrt(r()) * 1.25, x = C[0] + Math.cos(a) * d * 1.5, y = C[1] + Math.sin(a) * d * 0.9;
        const s = puff(k, '#20141c', 1.0 + r() * 0.9, [x, y, -0.4 + i * 0.012], 0.9, true, false);
        return { s, hue: r() < 0.6 ? '#ff6fa8' : r() < 0.5 ? '#ff9a6a' : '#6fd0ff' };
      });
      const young = ([[-0.4, 0.15], [0.35, -0.1], [0.1, 0.4], [-0.1, -0.3], [0.65, 0.25]] as const).map(([x, y]) => star(k, 0.05, [C[0] + x, C[1] + y, 0.2], { kind: null, color: '#dff0ff', halo: '#bfe0ff', haloSize: 8 }));
      const word = k.text('', 0.3, [0, 3.0, 0], '#ffe9a8');
      return (p) => {
        clouds.forEach(({ s, hue }) => { paint(s, `#${mixc('#20141c', hue, ramp(p, 0.05, 0.9)).getHexString()}`); fade(s, 0.92 - ramp(p, 0.6, 1) * 0.25); });
        young.forEach((y) => { y.ball.scale.setScalar(ramp(p, 0.02, 0.3) * 1.6 + 0.001); fade(y.halo, ramp(p, 0.05, 0.6)); y.halo.scale.setScalar(0.1 + p * 0.6); });
        word.set(p < 0.12 ? 'কালো নীহারিকা' : p < 0.85 ? 'তারা জ্বলছে' : 'উজ্জ্বল নীহারিকা');
      };
    },
  },

  'বিগ ব্যাং': {
    ctl: 'শুরুর পর কত সময়', ends: ['১ সেকেন্ড', 'আজ'], start: 0,
    say: (p) => {
      const L = knot(p, BB_P, BB_L);
      return L < 2.2 ? 'শুরুর প্রথম মুহূর্ত: সব জায়গা অতি গরম, অতি ঘন। কোনো কেন্দ্র নেই, সব জায়গাই একসঙ্গে বড় হচ্ছে।'
        : L < 3.1 ? 'প্রথম কয়েক মিনিট: কণারা জুড়ে তৈরি হলো হাইড্রোজেন আর হিলিয়াম।'
        : L < 13.08 ? 'মহাবিশ্ব তখনো গরম কুয়াশার মতো। আলো বেশি দূর যেতে পারে না, বারবার ধাক্কা খায়।'
        : L < 15.4 ? 'প্রায় ৩ লাখ ৮০ হাজার বছরে কুয়াশা কাটল, আলো ছাড়া পেল। সেই আলোর ক্ষীণ রেশ আজও মাপা যায়।'
        : L < 17.4 ? 'প্রথম তারা আর গ্যালাক্সিরা জ্বলে উঠল। ফাঁকা জায়গা বেড়েই চলেছে।'
        : 'আজ, ১৩৮০ কোটি বছর পরে: জায়গা এখনো বাড়ছে, গ্যালাক্সিরা একে অন্যের থেকে দূরে সরছে।';
    },
    goals: [
      { ask: 'হাইড্রোজেন আর হিলিয়াম কখন তৈরি হলো? সেই সময়ে থামো।', at: [0.19, 0.29], yes: 'প্রথম কয়েক মিনিটেই! মহাবিশ্বের প্রায় সব হাইড্রোজেন আর হিলিয়াম তখনকার।' },
      { ask: 'কুয়াশা কেটে আলো ছাড়া পেল, এমন সময় খোঁজো।', at: [0.565, 0.68], yes: 'প্রায় ৩ লাখ ৮০ হাজার বছর পরে। সেই আলোই আজ পটভূমি বিকিরণ।' },
    ],
    build(k) {
      lift(k);
      const C: V3 = [0, 1.35, 0];
      const bg = flat('#ffffff'); k.nofit(k.mesh(new PlaneGeometry(9, 7), bg, [C[0], C[1], -1.6]));
      const n = 5, N = n * n * n, lat = dots(k, N, 0.06, '#ffffff');
      const home = Math.floor(N / 2);
      const nb = [home + 1, home - n, home + n * n].map((j) => k.rod(glow('#57e4a0', 0.8), 0.015, 1));
      const word = k.text('', 0.32, [0, 2.75, 0], '#ffe9a8'), tw = k.text('', 0.3, [0, -0.05, 0], '#ffd0a0');
      const at = (j: number, s: number): V3 => { const i = j % n, jj = Math.floor(j / n) % n, kk = Math.floor(j / (n * n)); return [C[0] + (i - 2) * s + (kk - 2) * s * 0.33, C[1] + (jj - 2) * s * 0.62 + (kk - 2) * s * 0.2, (kk - 2) * s * 0.5]; };
      return (p) => {
        const L = knot(p, BB_P, BB_L), t = Math.pow(10, L), a = scaleOf(t), T = 2.725 / a;
        const s = lerp(0.2, 0.6, ramp(p, 0, 1) ** 0.8);
        const nuc = ramp(L, 2.0, 3.1), stars = ramp(L, 15.4, 16.6);
        for (let j = 0; j < N; j++) {
          const q = at(j, s); lat.put(j, q[0], q[1], q[2], j === home ? 1.4 : stars > 0 && j % 3 === 0 ? 1.2 : 0.8);
          lat.tint(j, j === home ? '#57e4a0' : stars > 0.5 && j % 3 === 0 ? '#fff0c0' : nuc > 0.5 ? (j % 4 ? '#bcd4ff' : '#ffd0a0') : '#ffffff');
        }
        lat.done();
        const h = at(home, s); [home + 1, home - n, home + n * n].forEach((j, i) => span3(nb[i]!, h, at(j, s)));
        // The glow of the whole sky: white hot, then orange, then dark when the light escapes.
        const fog = 1 - ramp(L, 12.9, 13.3);
        const col = T > 6000 ? mixc('#fff6e0', '#ffb070', ramp(Math.log10(T), 6, 3.8)) : mixc('#ff8a3a', '#0b1228', ramp(L, 13.0, 14.5));
        bg.color.copy(col as unknown as Color); bg.opacity = 1; void fog;
        word.set(when(t)); tw.set(kelvin(T));
      };
    },
  },

  'মহাবিশ্বের প্রসারণ': {
    ctl: 'বেলুন কতটা ফুলল', ends: ['শুরু', 'দ্বিগুণ'], start: 0.1, tap: 'অন্য ফোঁটায় বসো',
    say: (p) => p < 0.15 ? 'বেলুনের গায়ে ফোঁটাগুলো গ্যালাক্সি। ফোলালে তারা নিজেরা নড়ে না, মাঝের জায়গা বাড়ে।'
      : p < 0.85 ? `বেলুন ${num(1 + p, 1)} গুণ। দেখো, যে ফোঁটা যত দূরে, সে তত বেশি সরেছে।`
      : 'দ্বিগুণ! প্রতিটি দূরত্বই দ্বিগুণ, তাই দূরের ফোঁটা সবচেয়ে বেশি পথ সরেছে। কোনো ফোঁটাই কেন্দ্র নয়।',
    goals: [
      { ask: 'বেলুন দেড় গুণ ফোলাও। কোন ফোঁটা সবচেয়ে বেশি সরল?', at: [0.45, 0.6], yes: 'সবচেয়ে দূরেরটা। যে যত দূরে, সে তত দ্রুত সরে।' },
      { ask: 'বেলুন দ্বিগুণ করো, তারপর অন্য ফোঁটায় বসে দেখো।', at: [0.92, 1], yes: 'যেখানেই বসো, মনে হবে সবাই তোমার কাছ থেকেই দূরে সরছে।' },
    ],
    build(k) {
      lift(k); starfield(k, 100, 9, 4, -2.6, 1.3, 59);
      const C: V3 = [-0.55, 1.25, 0], R0 = 0.78;
      const skin = k.ball(flat('#c0405a', 0.85), 1, C); k.ball(glow('#ffffff', 0.18), 1, [C[0] - 0.3, C[1] + 0.3, 0.3]).visible = false;
      const r = rng(60);
      const spots: Vector3[] = [new Vector3(0, 0.15, 1), new Vector3(0.38, 0.32, 0.87), new Vector3(-0.55, -0.1, 0.83), new Vector3(0.55, -0.55, 0.62)];
      while (spots.length < 26) { const v = new Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1); if (v.length() > 0.3) spots.push(v.normalize()); }
      spots.forEach((v) => v.normalize());
      const gals = spots.map((_, i) => k.ball(glow(i < 4 ? '#fff0cc' : '#ffe6f0'), i < 4 ? 0.075 : 0.06));
      const links = [0, 1, 2].map(() => k.rod(glow('#57e4a0', 0.9), 0.02, 1));
      const bars = ['#9dffcb', '#ffd24a', '#ff9c6a'].map((c, i) => k.bar(c, 0.22, 1.6, [1.55 + i * 0.42, 0.35, 0]));
      k.text('কতটা সরল', 0.26, [1.97, 0.05, 0.2], '#c9d4ff');
      const ring = halo(k, '#57e4a0', 0.11, 0.15, [0, 0, 0], 0.95);
      let home = 0;
      const S = new Vector3();
      return {
        update(p) {
          const R = R0 * (1 + p); skin.scale.setScalar(R);
          spots.forEach((v, i) => gals[i]!.position.set(C[0] + v.x * R * 1.01, C[1] + v.y * R * 1.01, v.z * R * 1.01));
          const h = spots[home]!, others = [0, 1, 2, 3].filter((i) => i !== home).sort((a, b) => spots[a]!.angleTo(h) - spots[b]!.angleTo(h));
          others.forEach((j, i) => {
            span3(links[i]!, gals[home]!.position.toArray() as V3, gals[j]!.position.toArray() as V3);
            const ang = spots[j]!.angleTo(h); bars[i]!.set(ang * R0 * p / 1.4);
          });
          ring.position.copy(gals[home]!.position); ring.position.z += 0.05; void S;
        },
        poke() { home = (home + 1) % 4; },
      };
    },
  },

  'ডার্ক ম্যাটার': {
    ctl: 'অদৃশ্য ভর কতটা', ends: ['একটুও না', 'পুরোটা'], start: 0.5,
    say: (p) => p < 0.12 ? 'শুধু দেখা যাওয়া পদার্থ: বাইরের তারারা এত জোরে ঘুরছে যে টান ধরে রাখতে পারছে না, ছিটকে যাচ্ছে!'
      : p < 0.85 ? 'অদৃশ্য ভর বাড়ছে, টানও বাড়ছে। বাইরের তারারা একটু একটু করে ধরা পড়ছে।'
      : 'এতটা অদৃশ্য ভর থাকলে তবেই মাপা গতিতে ঘুরেও তারারা গ্যালাক্সিতে থাকে। এটাই ডার্ক ম্যাটার।',
    goals: [
      { ask: 'অদৃশ্য ভর সরিয়ে দাও। বাইরের তারাদের কী হলো?', at: [0, 0.12], yes: 'দেখা যাওয়া পদার্থের টান যথেষ্ট নয়, বাইরের দ্রুত তারারা ছিটকে যায়।' },
      { ask: 'কতটা অদৃশ্য ভর লাগলে তারারা ধরা থাকে? খুঁজে বের করো।', at: [0.88, 1], yes: 'দেখা যাওয়া পদার্থের কয়েক গুণ! মহাবিশ্বে ডার্ক ম্যাটার চেনা পদার্থের প্রায় পাঁচ গুণ।' },
    ],
    build(k) {
      lift(k); starfield(k, 100, 9, 4, -2.6, 1.3, 61);
      const G = k.group(undefined, [-0.9, 1.3, 0]); G.rotation.x = -0.45; k.at = G;
      const pts = spiral(360, 62, 2, 1.0, 3.0), d = dots(k, pts.length, 0.03, '#ffffff');
      pts.forEach((q, i) => d.tint(i, q.c));
      puff(k, '#ffe2b0', 0.9, [0, 0, 0], 0.9, true, false);
      const haloM = flat('#8a5ad8', 0.3); const hb = k.ball(haloM, 1, [0, 0, 0]);
      k.at = G.parent!;
      // The speed graph: what is measured, and what the seen matter alone could hold.
      const O: V3 = [0.55, 0.35, 0], W = 2.3, H = 1.8;
      k.box('#8a94a8', W, 0.025, 0.025, [O[0] + W / 2, O[1], 0]); k.box('#8a94a8', 0.025, H, 0.025, [O[0], O[1] + H / 2, 0]);
      const meas = dots(k, 9, 0.045, '#ffffff');
      for (let i = 0; i < 9; i++) { const rr = 0.3 + i * 0.21; meas.put(i, O[0] + rr / 2.0 * W, O[1] + 1.0 * H * 0.7, 0.02, 1); } meas.done();
      const curve = k.tube(glow('#ffd24a'), [[O[0], O[1], 0], [O[0] + 1, O[1] + 0.5, 0]], 0.025);
      k.text('মাপা গতি', 0.28, [O[0] + W * 0.7, O[1] + H * 0.92, 0], '#ffffff'); k.text('টানে যতটা ধরে', 0.28, [O[0] + W * 0.55, O[1] - 0.25, 0], '#ffd24a');
      const vv = (r: number, dm: number) => Math.sqrt(0.775 * r / (r * r + 0.15) + dm * 0.7 * r * r / (r * r + 1.0));
      return (p, t) => {
        const dm = p;
        pts.forEach((q, i) => {
          const rr = q.d * 2, need = vv(rr, dm), fling = 1 + 1.6 * Math.max(0, 1 - need * need) * ramp(rr, 0.4, 2);
          const a = q.a + t * 0.25 / (0.3 + q.d);
          d.put(i, Math.cos(a) * q.d * fling, Math.sin(a) * q.d * fling, q.z, q.s * (fling > 1.6 ? 0.8 : 1));
        });
        d.done(); hb.scale.setScalar(0.3 + dm * 1.0); haloM.opacity = 0.08 + dm * 0.22;
        const c: V3[] = []; for (let i = 0; i <= 24; i++) { const rr = 0.05 + i * 2.0 / 24; c.push([O[0] + rr / 2.0 * W, O[1] + vv(rr, dm) * H * 0.7, 0.02]); }
        k.bend(curve, c, 0.025);
      };
    },
  },

  'কৃষ্ণগহ্বরের ছবি': {
    ctl: 'কয়টা দূরবীন জুড়লে', ends: ['১টা', '৮টা'], start: 0.4, steps: 8,
    say: (p) => {
      const n = step(p, 8) + 1;
      return n === 1 ? 'মাত্র একটা দূরবীন: ছবিটা ঝাপসা একটা কমলা ছোপ, কিছুই বোঝা যায় না।'
        : n < 5 ? `${bn(String(n))}টা দূরবীন একসঙ্গে: দূরবীনগুলো যত দূরে দূরে, ছবি তত স্পষ্ট। একটা বলয় ফুটে উঠছে।`
        : n < 8 ? `${bn(String(n))}টা দূরবীন: পৃথিবীর এ মাথা থেকে ও মাথা, প্রায় পৃথিবীর সমান চওড়া এক দূরবীন।`
        : 'আটটা দূরবীন, ২০১৯ সালের সেই ছবি: গরম গ্যাসের কমলা বলয়, মাঝে কৃষ্ণগহ্বরের কালো ছায়া।';
    },
    goals: [
      { ask: 'মাত্র একটা দূরবীনে ছবি কেমন আসে?', at: [0, 0.125], yes: 'একটা দূরবীন যথেষ্ট বড় নয়। এত দূরের এত ছোট জিনিস তাতে ঝাপসা দেখায়।' },
      { ask: 'সব আটটা দূরবীন জুড়ে ছবি তোলো।', at: [0.875, 1], yes: 'নানা দেশের আটটা দূরবীন মিলে পৃথিবীর সমান চওড়া একটা দূরবীন হলো।' },
    ],
    build(k) {
      lift(k); starfield(k, 100, 9, 4, -2.6, 1.3, 63);
      const E: V3 = [-1.25, 1.3, 0], Re = 0.95;
      const lamp = k.group(undefined, [-4, 3, 8]);
      const spin = k.group(undefined, E); k.at = spin;
      const earth = body(k, 'earth', Re, [0, 0, 0], { night: 0.45 });
      // Eight dishes spread over the side of the globe that faces the black hole.
      const sites: [number, number][] = [[20, -0.9], [20, -0.75], [32, -0.6], [19, -0.35], [-23, -0.15], [-23, -0.05], [37, 0.35], [-90, 0.2]];
      const pos = sites.map(([lat, lon]) => { const la = lat * Math.PI / 180; return new Vector3(Math.cos(la) * Math.sin(lon), Math.sin(la), Math.cos(la) * Math.cos(lon)).multiplyScalar(Re * 1.02); });
      const dishes = pos.map((v) => k.ball(glow('#ffd24a'), 0.07, v.toArray() as V3));
      const links = Array.from({ length: 7 }, () => k.rod(glow('#ffd24a', 0.75), 0.014, 1));
      k.at = spin.parent!;
      const faces = ehtFaces();
      const imgM = new MeshBasicMaterial({ map: faces[0]!, toneMapped: false });
      const I: V3 = [1.35, 1.35, 0];
      k.box('#2a3350', 1.75, 1.75, 0.06, [I[0], I[1], -0.05]);
      k.mesh(new PlaneGeometry(1.6, 1.6), imgM, [I[0], I[1], 0]);
      k.text('তোলা ছবি', 0.28, [I[0], I[1] + 1.12, 0], '#c9d4ff');
      const cnt = k.text('', 0.3, [E[0], E[1] + 1.4, 0], '#ffe9a8');
      return (p, t) => {
        const n = step(p, 8) + 1;
        earth.m.litBy(lamp); spin.rotation.y = Math.sin(t * 0.3) * 0.15;
        dishes.forEach((d, i) => { d.visible = i < n; });
        links.forEach((l, i) => { l.visible = i + 1 < n; if (i + 1 < n) span3(l, pos[i]!.toArray() as V3, pos[i + 1]!.toArray() as V3); });
        imgM.map = faces[n - 1]!; cnt.set(`${bn(String(n))}টা দূরবীন`);
      };
    },
  },
};
export default scenes;
void num; void fade;
