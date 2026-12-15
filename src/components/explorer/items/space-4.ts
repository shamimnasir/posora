/** মহাকাশ অভিযান: getting up there, staying there, looking out from there and living there. */
import { type CategoryScenes, type V3, clamp, lerp, ramp, num, bn, glow, mat, step, mixc, TAU } from './kit';
import { lift, fade, paint, body, star, starfield, puff, thermo, halo, dots, rng, flat, orbit } from './space-parts';
import { CircleGeometry, Vector3, Quaternion, type Color } from 'three';

const Y = new Vector3(0, 1, 0), tA = new Vector3(), tB = new Vector3();
function span3(o: { position: Vector3; quaternion: Quaternion; scale: Vector3 }, a: V3, b: V3) {
  tA.set(...a); tB.set(...b); const d = tB.clone().sub(tA), l = d.length();
  o.position.copy(tA).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(Y, d.normalize()); o.scale.set(1, Math.max(0.001, l), 1);
}
const deg = Math.PI / 180;
const GM = 398600, RE = 6371;
/** Rocket: speed gained from burning a share f of the starting weight (exhaust 3.5 km/s). */
const dv = (f: number) => 3.5 * Math.log(1 / (1 - f));
const fuel = (p: number) => 0.5 + 0.45 * p;
/** Newton's cannon: the path of a ball fired sideways at speed v km/s from 300 km up, in Earth radii. */
function cannon(v: number) {
  let x = 0, y = (RE + 300) / RE, vx = v / RE, vy = 0; const pts: [number, number][] = [[x, y]]; const h = 4;
  const g = (px: number, py: number) => { const r = Math.hypot(px, py), a = GM / (RE ** 3) / (r * r * r); return [-a * px, -a * py]; };
  let hit = false;
  for (let i = 0; i < 6000; i++) {
    const [ax, ay] = g(x, y); vx += ax * h * 0.5; vy += ay * h * 0.5; x += vx * h; y += vy * h; const [bx, by] = g(x, y); vx += bx * h * 0.5; vy += by * h * 0.5;
    if (i % 12 === 0) pts.push([x, y]);
    if (Math.hypot(x, y) < 1) { hit = true; const r = Math.hypot(x, y); pts.push([x / r, y / r]); break; }
    if (Math.hypot(x, y) > 2.45) break;
    if (i > 50 && Math.abs(Math.atan2(x, y)) < 0.02 && x > -0.5 && y > 0) break;
  }
  return { pts, hit };
}
const vOf = (p: number) => 2 + 10 * p;
/** Height above the ground for the telescope, km. */
const hOf = (p: number) => p < 0.6 ? p / 0.6 * 10 : 10 + (p - 0.6) / 0.4 * 530;
const altOf = (p: number) => 400 + 39600 * p;
const period = (h: number) => TAU * Math.sqrt((RE + h) ** 3 / GM) / 3600;
const hours = (x: number) => x < 1 ? `${num(x * 60)} মিনিট` : `${num(x, x < 10 ? 1 : 0)} ঘণ্টা`;
const FOOD = ['থালায় ভাত', 'প্যাকেটের খাবার', 'লবণের গুঁড়ো', 'পানিতে গোলা লবণ'];

const scenes: CategoryScenes = {
  'রকেট': {
    ctl: 'ওজনের কত ভাগ জ্বালানি', ends: ['অর্ধেক', '৯৫ ভাগ'], start: 0.4,
    say: (p) => {
      const f = fuel(p), v = dv(f);
      return v < 8 ? `${num(f * 100)} ভাগ জ্বালানি: রকেট উঠবে সেকেন্ডে ${num(v, 1)} কিমি বেগে। এতে কক্ষপথ হয় না, আবার পড়ে আসবে।`
        : `${num(f * 100)} ভাগ জ্বালানি: সেকেন্ডে ${num(v, 1)} কিমি! এবার কক্ষপথে পৌঁছানো যায়। তাই রকেটের প্রায় পুরোটাই জ্বালানি।`;
    },
    goals: [
      { ask: 'অর্ধেক ওজন জ্বালানি হলে রকেট কত বেগ পায়?', at: [0, 0.12], yes: 'মাত্র সেকেন্ডে আড়াই কিলোমিটারের মতো। কক্ষপথের জন্য লাগে প্রায় ৮।' },
      { ask: 'রকেটকে কক্ষপথে পৌঁছাও: সেকেন্ডে ৮ কিমি।', at: [0.89, 1], yes: 'ওজনের প্রায় ৯০ ভাগ জ্বালানি হলে তবেই সেকেন্ডে ৮ কিলোমিটার ওঠে।' },
    ],
    build(k) {
      lift(k); starfield(k, 100, 8, 4, -2.6, 1.3, 71);
      // The rocket, cut open: orange is fuel, white on top is everything else.
      const R: V3 = [-1.25, 0.3, 0], H = 2.4;
      const shell = k.group(undefined, R); k.at = shell;
      k.rod(flat('#dfe6f0', 0.25), 0.3, H, [0, H / 2, 0]);
      const fuelBox = k.rod('#ff9a3a', 0.27, 1, [0, 0, 0]); const pay = k.rod('#f2f4f8', 0.27, 1, [0, 0, 0]);
      k.cone('#d0d6e0', 0.3, 0.5, [0, H + 0.25, 0]);
      for (const s of [-1, 1]) k.box('#8a94a8', 0.06, 0.4, 0.3, [s * 0.32, 0.2, 0]);
      const flame = k.cone(glow('#ffd27a'), 0.24, 0.9, [0, -0.45, 0], [Math.PI, 0, 0]);
      k.at = shell.parent!;
      const gas = dots(k, 40, 0.05, '#ffb070'); const rg = rng(72); const seeds = Array.from({ length: 40 }, () => [rg() - 0.5, rg()] as const);
      k.arrow('#57e4a0', [0, 1, 0], [R[0] + 0.55, R[1] + 1.0, 0], 0.04).set(0.9);
      k.arrow('#ff8a6a', [0, -1, 0], [R[0] + 0.55, R[1] - 0.1, 0], 0.04).set(0.7);
      k.text('জ্বালানি', 0.28, [R[0] - 0.75, R[1] + 0.6, 0], '#ffb070');
      // Where that speed takes it.
      const E: V3 = [1.15, 0.55, 0], Re = 0.95;
      const lamp = k.group(undefined, [-4, 4, 6]);
      const earth = body(k, 'earth', Re, E, { night: 0.45 }); earth.m.litBy(lamp);
      halo(k, '#9fb0e0', Re * 1.3 - 0.012, Re * 1.3 + 0.012, [E[0], E[1], 0.02], 0.7);
      const path = k.tube(glow('#ffd24a'), [[E[0], E[1] + Re, 0.05], [E[0], E[1] + Re + 0.1, 0.05]], 0.03);
      const dot = k.ball(glow('#ffffff'), 0.06);
      const sp = k.text('', 0.3, [0.4, 3.25, 0], '#ffe9a8');
      let last = -1, pts: V3[] = [];
      return (p, t) => {
        const f = fuel(p), v = dv(f);
        fuelBox.scale.y = f * H; fuelBox.position.y = f * H / 2; pay.scale.y = (1 - f) * H; pay.position.y = f * H + (1 - f) * H / 2;
        flame.scale.set(1, 0.8 + Math.sin(t * 20) * 0.1, 1);
        seeds.forEach(([x, u], i) => { const q = (u + t * 1.2) % 1; gas.put(i, R[0] + x * (0.2 + q * 0.6), R[1] - 0.8 - q * 1.0, 0, 1 - q * 0.6); }); gas.done();
        if (Math.abs(p - last) > 1e-4) {
          last = p; pts = [];
          const k2 = Math.min(1, (v / 8) ** 2);
          if (v >= 8) for (let i = 0; i <= 60; i++) { const a = Math.PI / 2 - i / 60 * TAU, r = i < 10 ? Re + (Re * 0.3) * (i / 10) : Re * 1.3; pts.push([E[0] + Math.cos(a) * r, E[1] + Math.sin(a) * r, 0.05]); }
          else for (let i = 0; i <= 30; i++) { const s = i / 30, a = Math.PI / 2 - s * 1.6 * k2, r = Re + Math.sin(s * Math.PI) * Re * 0.32 * k2 + 0.01; pts.push([E[0] + Math.cos(a) * r, E[1] + Math.sin(a) * r, 0.05]); }
          k.bend(path, pts, 0.03);
        }
        const q = pts[Math.floor(((t * 0.3) % 1) * (pts.length - 1))] ?? pts[0]!; dot.position.set(q[0], q[1], 0.08);
        sp.set(`সেকেন্ডে ${num(v, 1)} কিমি`);
      };
    },
  },

  'কৃত্রিম উপগ্রহ': {
    ctl: 'পাশের দিকে কত জোরে ছুড়বে', ends: ['সেকেন্ডে ২ কিমি', '১২ কিমি'], start: 0.3,
    say: (p) => {
      const v = vOf(p);
      return v < 7.8 ? `সেকেন্ডে ${num(v, 1)} কিমি: বল পড়ছে, পৃথিবীর বাঁক তার সঙ্গে তাল রাখতে পারছে না। মাটিতে পড়ল।`
        : v < 11 ? `সেকেন্ডে ${num(v, 1)} কিমি: বল পড়ছেই, কিন্তু পৃথিবীর বাঁকও সমান তালে সরে যায়। কখনো মাটি ছোঁয় না: উপগ্রহ!`
        : `সেকেন্ডে ${num(v, 1)} কিমি: এত জোরে যে পৃথিবীর টান আর ফেরাতে পারে না। সে চিরদিনের মতো চলে গেল।`;
    },
    goals: [
      { ask: 'এত জোরে ছোড়ো যেন বল পৃথিবী ঘুরে আবার ফিরে আসে।', at: [0.6, 0.7], yes: 'সেকেন্ডে প্রায় ৮ কিলোমিটারে বল পড়তে পড়তেই পৃথিবীকে ঘিরে ঘোরে।' },
      { ask: 'এবার এত জোরে ছোড়ো যে আর কোনোদিন ফিরবে না।', at: [0.92, 1], yes: 'সেকেন্ডে ১১ কিলোমিটারের বেশি হলে পৃথিবীর টান কাটিয়ে বেরিয়ে যায়।' },
    ],
    build(k) {
      lift(k); starfield(k, 100, 8, 4, -2.6, 1.3, 73);
      const E: V3 = [-0.3, 1.0, 0], Re = 1.0;
      const lamp = k.group(undefined, [-4, 4, 6]);
      const earth = body(k, 'earth', Re, E, { night: 0.45 }); earth.m.litBy(lamp);
      const top: V3 = [E[0], E[1] + Re * (RE + 300) / RE, 0.05];
      k.cone('#7a6a5a', 0.16, 0.14, [E[0], E[1] + Re + 0.02, 0.05]);
      k.rod('#3a4256', 0.035, 0.22, [top[0] + 0.08, top[1], 0.05], [0, 0, Math.PI / 2]);
      const pathM = glow('#ffd24a'); const path = k.tube(pathM, [top, [top[0] + 0.1, top[1], 0.05]], 0.03);
      const ball = k.ball(glow('#ffffff'), 0.06);
      const sp = k.text('', 0.3, [0, 3.35, 0], '#ffe9a8');
      let last = -1, pts: V3[] = [];
      return (p, t) => {
        const v = vOf(p);
        if (Math.abs(p - last) > 1e-4) {
          last = p; const c = cannon(v); pts = c.pts.map(([x, y]) => [E[0] + x * Re, E[1] + y * Re, 0.05] as V3);
          k.bend(path, pts, 0.03); pathM.color.set(c.hit ? '#ff8a6a' : v > 11 ? '#bfe0ff' : '#ffd24a');
        }
        const q = pts[Math.floor(((t * 0.25) % 1) * (pts.length - 1))] ?? top; ball.position.set(q[0], q[1], 0.09);
        sp.set(`সেকেন্ডে ${num(v, 1)} কিমি`);
      };
    },
  },

  'মহাকাশ স্টেশন': {
    ctl: 'কত ঘণ্টা পেরোল', ends: ['শুরু', '২৪ ঘণ্টা'], start: 0,
    say: (p) => {
      const h = p * 24, n = Math.floor(h * 60 / 92.9 + 0.25);
      return h < 1.6 ? `${hours(h)}: স্টেশন ৪০০ কিমি ওপরে, দেড় ঘণ্টায় একবার পৃথিবী ঘুরে আসে।`
        : h < 23 ? `${hours(h)} পেরোল, এর মধ্যেই ${bn(String(n))}টা সূর্যোদয়! প্রতিবার ঘুরে রোদের দিকে এলেই সূর্য ওঠে।`
        : `পুরো এক দিন: ${bn(String(n))}টা সূর্যোদয় আর ততগুলো সূর্যাস্ত। নভোচারীরা ঘড়ি দেখে ঘুমান।`;
    },
    goals: [
      { ask: '১২ ঘণ্টা পেরোক। স্টেশনে কয়টা সূর্যোদয় হলো?', at: [0.46, 0.54], yes: 'প্রায় আটটা! দেড় ঘণ্টায় এক পাক, প্রতি পাকে একটা সূর্যোদয়।' },
      { ask: 'পুরো এক দিন চালাও।', at: [0.92, 1], yes: 'দিনে প্রায় ষোলো বার পৃথিবী ঘোরে, তাই ষোলোটা সূর্যোদয়।' },
    ],
    build(k) {
      lift(k); starfield(k, 100, 8, 4, -2.6, 1.3, 74);
      const E: V3 = [0.2, 1.2, 0], Re = 1.15, Ri = Re * 1.14;
      const sun = star(k, 0.3, [-2.1, 2.3, 0], { halo: '#ffb347', haloSize: 3 });
      const earth = body(k, 'earth', Re, E, { night: 0.2 }); earth.m.litBy(sun);
      halo(k, '#9fb0e0', Ri - 0.01, Ri + 0.01, [E[0], E[1], 0], 0.6);
      const iss = k.group(); k.at = iss;
      k.box(mat('#d9dde4'), 0.36, 0.05, 0.05); for (const s of [-1, 1]) k.box(glow('#3a5aa8'), 0.1, 0.22, 0.01, [s * 0.2, 0, 0]);
      k.at = iss.parent!;
      const flash = puff(k, '#ffd27a', 0.6, [0, 0, 0], 0);
      const cnt = k.text('', 0.32, [0.2, 3.0, 0], '#ffe9a8');
      const sd = new Vector3(), tmp = new Vector3();
      return (p) => {
        const h = p * 24, a = Math.PI * 0.5 + h * 60 / 92.9 * TAU;
        iss.position.set(E[0] + Math.cos(a) * Ri, E[1] + Math.sin(a) * Ri, 0.05); iss.rotation.z = a;
        sun.getWorldPosition(sd); iss.getWorldPosition(tmp); earth.getWorldPosition(tA);
        const toSun = sd.clone().sub(tA).normalize(), rel = tmp.clone().sub(tA);
        const lit = rel.dot(toSun) > 0 || rel.clone().sub(toSun.clone().multiplyScalar(rel.dot(toSun))).length() > Re * 1.0;
        iss.children.forEach((c) => paint(c as unknown as { material: unknown }, lit ? (c === iss.children[0] ? '#d9dde4' : '#3a5aa8') : '#2a2f3a'));
        // A sunrise: just coming out of the shadow.
        const rise = Math.cos(a - Math.atan2(toSun.y, toSun.x) + Math.PI / 2);
        flash.position.copy(iss.position); fade(flash, lit && rise > 0.85 ? (rise - 0.85) * 5 : 0);
        cnt.set(`সূর্যোদয়: ${bn(String(Math.floor(h * 60 / 92.9 + 0.25)))}টা`);
      };
    },
  },

  'মঙ্গলযান রোভার': {
    ctl: 'মঙ্গল এখন কত দূরে', ends: ['সবচেয়ে কাছে', 'সবচেয়ে দূরে'], start: 0.5,
    say: (p) => {
      const d = 3 + 19 * p;
      return p < 0.1 ? `মঙ্গল সবচেয়ে কাছে: সংকেত যেতে ${num(d)} মিনিট। "থামো" পৌঁছানোর আগেই রোভার কিছুটা এগিয়ে গেছে।`
        : p < 0.9 ? `সংকেত যেতে ${num(d)} মিনিট। এর মধ্যে রোভার চলতেই থাকে, তাই দূর থেকে হাতে চালানো যায় না।`
        : `সংকেত যেতে ${num(d)} মিনিট! "থামো" পৌঁছানোর আগেই রোভার পাথরে উঠে গেল। তাই রোভার নিজেই পথ দেখে চলে।`;
    },
    goals: [
      { ask: 'মঙ্গল যখন সবচেয়ে কাছে, সংকেত যেতে কত মিনিট?', at: [0, 0.1], yes: 'তিন মিনিটের মতো। আলোর গতিতে গেলেও এতটা সময় লাগে।' },
      { ask: 'মঙ্গল সবচেয়ে দূরে থাকলে "থামো" বললে কী হয়?', at: [0.9, 1], yes: 'বিশ মিনিটের বেশি দেরি! তাই বিজ্ঞানীরা আগেই নির্দেশের তালিকা পাঠান, রোভার নিজে পথ বাছে।' },
    ],
    build(k) {
      lift(k); starfield(k, 100, 8, 4, -2.6, 1.6, 75);
      const lamp = k.group(undefined, [-4, 4, 6]);
      const e = body(k, 'earth', 0.28, [-1.8, 2.75, 0], { night: 0.4 }), m = body(k, 'mars', 0.22, [1.8, 2.75, 0], { night: 0.4 }); e.m.litBy(lamp); m.m.litBy(lamp);
      k.box(flat('#3a4a7a', 0.7), 3.1, 0.02, 0.02, [0, 2.75, 0]);
      const sig = k.ball(glow('#9dffcb'), 0.07, [0, 2.75, 0.03]);
      const late = k.text('', 0.3, [0, 3.2, 0], '#9dffcb');
      // The ground on Mars, the rover, and the rock ahead.
      k.box(mat('#b5653a'), 4.2, 0.2, 1.0, [0, 0.4, 0]);
      const rock = k.ico(mat('#7a3f25'), 0.3, [1.15, 0.6, 0], 0); rock.scale.set(1.2, 0.9, 1);
      const sent = k.box(glow('#9dffcb', 0.8), 0.03, 0.7, 0.03, [-1.2, 0.85, 0.3]); k.text('থামো বলা হলো', 0.26, [-1.2, 1.4, 0.3], '#9dffcb');
      const rover = k.group(); k.at = rover;
      k.box(mat('#e9e4da'), 0.5, 0.14, 0.32, [0, 0.22, 0]); k.box(mat('#8a94a8'), 0.05, 0.3, 0.05, [0.15, 0.44, 0]); k.box(mat('#3a4256'), 0.14, 0.08, 0.08, [0.15, 0.62, 0]);
      for (const x of [-0.2, 0, 0.2]) for (const z of [-0.18, 0.18]) k.rod(mat('#3a3a3a'), 0.065, 0.06, [x, 0.07, z], [Math.PI / 2, 0, 0]);
      k.at = rover.parent!;
      void sent;
      return (p, t) => {
        const d = 3 + 19 * p, x = -1.2 + d * 0.11, up = ramp(x, 0.75, 1.0);
        rover.position.set(Math.min(x, 1.05), 0.5 + up * 0.32, 0); rover.rotation.z = up * 0.45;
        sig.position.x = -1.5 + ((t / (2 + d * 0.12)) % 1) * 3.0;
        late.set(`সংকেত যেতে ${num(d)} মিনিট`);
      };
    },
  },

  'হাবল': {
    ctl: 'দূরবীন কত ওপরে', ends: ['মাটিতে', 'বাতাসের ওপরে'], start: 0,
    say: (p) => {
      const h = hOf(p), air = Math.exp(-h / 8);
      return p < 0.05 ? 'মাটি থেকে: মাথার ওপরের পুরো বাতাস কাঁপছে, তাই তারারা মিটমিট করে, ছবি ঝাপসা।'
        : h < 12 ? `${num(h, 1)} কিমি উঁচুতে: মাথার ওপরে বাতাস এখন ${num(air * 100)} ভাগ। ছবি একটু স্পষ্ট।`
        : `${num(h)} কিমি ওপরে, বাতাসের বাইরে! কোনো কাঁপুনি নেই, তারারা ঝকঝকে বিন্দু। হাবল ঠিক এখানেই।`;
    },
    goals: [
      { ask: 'দূরবীনকে উঁচু পাহাড়ের চূড়ায় নাও। ছবি কতটা ভালো হলো?', at: [0.2, 0.45], yes: 'একটু ভালো, কারণ অর্ধেকের মতো বাতাস নিচে পড়ে রইল। তবু পুরো নয়।' },
      { ask: 'দূরবীনকে বাতাসের একদম বাইরে নিয়ে যাও।', at: [0.92, 1], yes: 'বাতাসের কাঁপুনি নেই, তাই হাবলের ছবি এত স্পষ্ট।' },
    ],
    build(k) {
      lift(k); starfield(k, 80, 8, 4, -2.6, 1.6, 76);
      // The air, thinning upward, and the telescope rising through it.
      const L: V3 = [-1.25, 0, 0];
      const layers = [0.85, 0.6, 0.38, 0.2, 0.08].map((o, i) => k.box(flat('#5a8ad8', o * 0.8), 1.5, 0.5, 0.3, [L[0], 0.45 + i * 0.5, -0.2]));
      k.box(mat('#4a5a3a'), 1.6, 0.2, 0.5, [L[0], 0.1, 0]);
      const tel = k.group(); k.at = tel;
      k.rod(mat('#cfd4dc'), 0.11, 0.42, [0, 0, 0]); k.box(glow('#3a5aa8'), 0.4, 0.12, 0.01, [0, 0.02, 0]);
      k.at = tel.parent!;
      void layers;
      // The picture it takes.
      const I: V3 = [1.05, 1.5, 0];
      k.box('#05070f', 2.2, 2.2, 0.05, [I[0], I[1], -0.05]);
      k.box(flat('#6f80c8'), 2.3, 0.04, 0.04, [I[0], I[1] + 1.12, 0]); k.box(flat('#6f80c8'), 2.3, 0.04, 0.04, [I[0], I[1] - 1.12, 0]);
      const r = rng(77), N = 14;
      const S = Array.from({ length: N }, () => ({ x: I[0] + (r() - 0.5) * 1.9, y: I[1] + (r() - 0.5) * 1.9, b: 0.6 + r() * 0.8, ph: r() * TAU, c: r() < 0.3 ? '#ffd9a8' : '#e6ecff' }));
      const cores = dots(k, N, 0.03, '#ffffff'); S.forEach((s, i) => cores.tint(i, s.c));
      const blurs = S.map((s) => puff(k, s.c, 0.5, [s.x, s.y, 0.02], 0.6, true));
      k.text('ছবি', 0.28, [I[0], I[1] + 1.35, 0], '#c9d4ff');
      const hw = k.text('', 0.3, [L[0], 3.25, 0], '#ffe9a8');
      return (p, t) => {
        const h = hOf(p), air = Math.exp(-h / 8);
        tel.position.set(L[0], 0.35 + p * 2.6, 0.1);
        S.forEach((s, i) => {
          const j = air * 0.06, x = s.x + Math.sin(t * 9 + s.ph) * j, y = s.y + Math.cos(t * 7 + s.ph * 2) * j;
          cores.put(i, x, y, 0.03, s.b * (1 - air * 0.5) * (1 + 0.4 * air * Math.sin(t * 13 + s.ph)));
          blurs[i]!.position.set(x, y, 0.02); blurs[i]!.scale.setScalar(0.08 + air * 0.5); fade(blurs[i]!, 0.25 + air * 0.4);
        });
        cores.done();
        hw.set(h < 12 ? `${num(h, 1)} কিমি` : `${num(h)} কিমি`);
      };
    },
  },

  'জেমস ওয়েব': {
    ctl: 'কোন আলোয় দেখবে', ends: ['চোখের আলো', 'অবলোহিত'], start: 0.4,
    say: (p) => p < 0.15 ? 'চোখে দেখা আলোয়: ধুলোর মেঘ সব আটকে দিয়েছে। ভেতরে কী আছে কিছুই বোঝা যায় না।'
      : p < 0.85 ? 'আলোর রং যত লালের ওপারে যায়, ধুলো তত স্বচ্ছ হয়। ভেতরের তারারা উঁকি দিচ্ছে।'
      : 'অবলোহিত আলোয় ধুলো প্রায় স্বচ্ছ! ভেতরে নতুন জন্মানো তারারা। চোখে এ আলো দেখা যায় না, তাই ছবিতে রং বসানো হয়।',
    goals: [
      { ask: 'চোখে দেখা আলোয় মেঘটা কেমন?', at: [0, 0.15], yes: 'ধুলো চোখের আলো আটকে দেয়। হাবলও বেশিরভাগ এই আলোতেই দেখে।' },
      { ask: 'অবলোহিত আলোয় ধুলোর ভেতরে তাকাও।', at: [0.86, 1], yes: 'অবলোহিত আলো ধুলো ভেদ করে আসে, তাই ওয়েব লুকানো তারা দেখতে পায়।' },
    ],
    build(k) {
      lift(k); starfield(k, 80, 8, 4, -2.6, 1.6, 78);
      // The telescope: gold mirror over a five-layer sunshade.
      const T = k.group(undefined, [-1.35, 0.9, 0]); T.rotation.set(0.2, 0.5, 0); k.at = T;
      for (let i = 0; i < 5; i++) k.box(flat(i % 2 ? '#c9b8e0' : '#e6d6f0', 0.9), 1.5 - i * 0.08, 0.02, 0.9 - i * 0.05, [0, -0.35 + i * 0.07, 0]);
      const hex = [[0, 0], [0.22, 0.13], [-0.22, 0.13], [0.22, -0.13], [-0.22, -0.13], [0, 0.26], [0, -0.26], [0.44, 0], [-0.44, 0]];
      const mir = k.group(undefined, [0, 0.45, -0.1]); mir.rotation.x = -0.3; k.at = mir;
      hex.forEach(([x, y]) => k.mesh(new CircleGeometry(0.125, 6), mat('#d9a441', { metalness: 0.7, roughness: 0.25 }), [x!, y!, 0], [0, 0, Math.PI / 6]));
      k.at = T.parent!;
      // The cloud and what hides inside it.
      const C: V3 = [1.0, 1.6, 0];
      const inner = ([[-0.3, 0.2], [0.25, -0.1], [0.05, 0.35], [-0.1, -0.35], [0.4, 0.3]] as const).map(([x, y]) => star(k, 0.07, [C[0] + x, C[1] + y, 0], { kind: null, color: '#ffe0b0', halo: '#ffb070', haloSize: 4 }));
      const r = rng(79);
      const dust = Array.from({ length: 22 }, () => { const a = r() * TAU, d = Math.sqrt(r()) * 0.75; return puff(k, '#3a2418', 0.7 + r() * 0.5, [C[0] + Math.cos(a) * d, C[1] + Math.sin(a) * d * 0.9, 0.2 + r() * 0.1], 0.95, true, false); });
      const band = k.text('', 0.3, [C[0], C[1] + 1.35, 0], '#ffe9a8');
      return (p) => {
        const see = ramp(p, 0.1, 0.9);
        dust.forEach((d) => { fade(d, 0.95 * (1 - see * 0.85)); paint(d, `#${mixc('#3a2418', '#7a3a2a', see).getHexString()}`); });
        inner.forEach((s) => { s.m.color.copy(mixc('#ffe0b0', '#ff9a5a', see) as unknown as Color); fade(s.halo, 0.3 + see * 0.6); });
        band.set(p < 0.15 ? 'চোখের আলো' : p < 0.85 ? 'লালের ওপারে' : 'অবলোহিত');
      };
    },
  },

  'নভোচারীর পোশাক': {
    ctl: 'রোদে না ছায়ায়', ends: ['কড়া রোদ', 'গভীর ছায়া'], start: 0.5,
    say: (p) => {
      const T = 121 - 278 * p;
      return p < 0.12 ? `রোদে বাইরে ${num(T)}°, পানি ফোটার চেয়েও গরম! পোশাকের ভেতরে ঠান্ডা পানির নল শরীর ঠান্ডা রাখছে।`
        : p > 0.88 ? `ছায়ায় বাইরে ${num(T)}°! পোশাকের স্তরগুলো ভেতরের তাপ ধরে রাখছে।`
        : `বাইরে ${num(T)}°, অথচ পোশাকের ভেতরে প্রায় ২১°, ঘরের মতো আরাম।`;
    },
    goals: [
      { ask: 'নভোচারীকে কড়া রোদে নাও। বাইরে কত গরম?', at: [0, 0.12], yes: 'একশো ডিগ্রির বেশি! পোশাকে ঠান্ডা পানি বইয়ে শরীর ঠান্ডা রাখা হয়।' },
      { ask: 'এবার গভীর ছায়ায়।', at: [0.88, 1], yes: 'মাইনাস দেড়শো ডিগ্রি! তবু ভেতরে আরাম, কারণ পোশাক নিজেই একটা ছোট মহাকাশযান।' },
    ],
    build(k) {
      lift(k); starfield(k, 80, 8, 4, -2.6, 1.6, 80);
      const sun = star(k, 0.26, [-2.0, 2.9, 0], { halo: '#ffb347', haloSize: 3 });
      const shade = k.box(flat('#05070f', 0.85), 2.6, 3.6, 0.05, [0, 1.6, -0.6]);
      // A spacewalker holding a rail.
      k.box(mat('#9aa4b8'), 3.0, 0.08, 0.08, [0, 0.35, -0.2]);
      const A = k.group(undefined, [0, 0.45, 0]); k.at = A;
      const man = k.person({ shirt: '#eef0f4', lower: '#e2e6ee', skin: '#eef0f4', hair: '#eef0f4', scale: 1.05 }); man.arms(0.8, 0.2);
      k.ball(mat('#d9a441', { metalness: 0.6, roughness: 0.25 }), 0.2, [0, 1.36, 0.06]);
      k.box(mat('#cfd4dc'), 0.4, 0.5, 0.2, [0, 0.95, -0.22]);
      const tubes = [-0.12, 0, 0.12].map((x) => k.box(glow('#6fd0ff', 0.8), 0.025, 0.5, 0.02, [x, 0.92, 0.17]));
      k.at = A.parent!;
      const out = thermo(k, [-1.35, 0.3, 0.2], 2.1), inn = thermo(k, [1.35, 0.3, 0.2], 2.1);
      const ow = k.text('', 0.3, [-1.35, 2.85, 0.2], '#ffe9a8'), iw = k.text('ভেতরে ২১°', 0.3, [1.35, 2.85, 0.2], '#9dffcb');
      k.text('বাইরে', 0.28, [-1.35, 0.0, 0.3], '#c9d4ff'); k.text('ভেতরে', 0.28, [1.35, 0.0, 0.3], '#c9d4ff');
      void iw;
      return (p) => {
        const T = 121 - 278 * p, v = (T + 160) / 290;
        out.set(v, T > 21 ? '#ff5a4a' : '#5aa8ff'); inn.set((21 + 160) / 290, '#57e4a0');
        fade(shade, 0.9 * ramp(p, 0.2, 0.8)); sun.visible = p < 0.8; fade(sun.halo, 0.85 * (1 - ramp(p, 0.2, 0.8)));
        tubes.forEach((t) => { t.visible = p < 0.6; });
        ow.set(`বাইরে ${T < 0 ? '-' : ''}${bn(String(Math.abs(Math.round(T))))}°`);
      };
    },
  },

  'বাংলাদেশ স্যাটেলাইট-১': {
    ctl: 'উপগ্রহ কত ওপরে', ends: ['৪০০ কিমি', '৪০ হাজার কিমি'], start: 0.4,
    say: (p) => {
      const h = altOf(p), T = period(h);
      return Math.abs(T - 24) < 1.4 ? `প্রায় ${num(h / 1000)} হাজার কিমি: এক দিনে এক পাক, ঠিক পৃথিবীর সঙ্গে সঙ্গে! আকাশে স্থির, ছাদের ডিশ একদিকে তাক করলেই চলে।`
        : T < 24 ? `${num(h)} কিমি উঁচুতে ${hours(T)}য় এক পাক, পৃথিবীর চেয়ে জোরে। আকাশ পেরিয়ে চলে যায়, ডিশকে ঘুরতে হয়।`
        : `${num(h)} কিমি উঁচুতে এক পাকে ${hours(T)}, পৃথিবীর চেয়ে ধীরে। আকাশে পিছিয়ে পড়ে।`;
    },
    goals: [
      { ask: 'উপগ্রহকে এমন উচ্চতায় নাও যাতে আকাশে স্থির থাকে।', at: [0.86, 0.93], yes: 'প্রায় ৩৬ হাজার কিলোমিটারে এক পাকে ঠিক এক দিন। বাংলাদেশ স্যাটেলাইট-১ সেখানেই।' },
      { ask: 'এবার একদম নিচে নামাও। কত তাড়াতাড়ি ঘোরে?', at: [0, 0.08], yes: 'নিচে টান বেশি, তাই কয়েক ঘণ্টায় এক পাক। মহাকাশ স্টেশন দেড় ঘণ্টায় ঘোরে।' },
    ],
    build(k) {
      lift(k); starfield(k, 80, 8, 4, -2.6, 1.6, 81);
      const G = k.group(undefined, [0, 1.35, 0]); G.rotation.x = 0.35; k.at = G;
      const lamp = k.group(undefined, [-6, 4, 8]);
      const spin = k.group(); k.at = spin;
      const Re = 0.8, earth = body(k, 'earth', Re, [0, 0, 0], { night: 0.45 });
      const bd = (lon: number, lat = 23.7): V3 => { const la = lat * deg, lo = lon * deg; return [Math.cos(la) * Math.sin(lo) * Re, Math.sin(la) * Re, Math.cos(la) * Math.cos(lo) * Re]; };
      const home = bd(90); k.ball(glow('#57e4a0'), 0.06, home);
      k.at = G;
      const ring = orbit(k, 1, [0, 0, 0], '#9fb0e0', 0.6, [-Math.PI / 2, 0, 0], 0.012);
      const sat = k.group(); k.at = sat; k.box(mat('#d9a441', { metalness: 0.6, roughness: 0.3 }), 0.14, 0.14, 0.14); for (const s of [-1, 1]) k.box(glow('#3a5aa8'), 0.3, 0.02, 0.12, [s * 0.24, 0, 0]);
      k.at = G;
      const dish = k.rod(glow('#57e4a0', 0.8), 0.012, 1);
      k.at = G.parent!;
      const tw = k.text('', 0.34, [0, 3.2, 0], '#ffe9a8'), hw = k.text('', 0.32, [0, -0.35, 0], '#c9d4ff');
      const hp = new Vector3();
      return (p, t) => {
        const h = altOf(p), T = period(h), rd = Re * Math.pow(1 + h / RE, 0.45);
        earth.m.litBy(lamp); ring.scale.setScalar(rd);
        const spinA = t * TAU / 10; spin.rotation.y = spinA;
        const sa = spinA * (24 / T) + 29.1 * deg; sat.position.set(Math.sin(sa) * rd, 0, Math.cos(sa) * rd); sat.rotation.y = sa;
        hp.set(...home).applyAxisAngle(Y, spinA); span3(dish, hp.toArray() as V3, sat.position.toArray() as V3);
        tw.set(`এক পাকে ${hours(T)}`); hw.set(`${num(h)} কিমি ওপরে`);
      };
    },
  },

  'মহাকাশে খাওয়া-ঘুম': {
    ctl: 'কোনটা নিয়ে যাবে', ends: ['থালায় ভাত', 'গোলা লবণ'], start: 0, steps: 4,
    say: (p) => [
      'থালায় ভাত: থালা থেকে ভাতের দানা ভেসে উঠে চারপাশে ছড়িয়ে যাচ্ছে! কিছুই নিচে পড়ে না।',
      'প্যাকেটের খাবার: মুখ বন্ধ, কিছু ভাসে না। পানি মিশিয়ে চুষে খাওয়া যায়।',
      'লবণের গুঁড়ো: দানাগুলো ভেসে গিয়ে চোখে আর যন্ত্রের ফাঁকে ঢুকবে। বিপদ!',
      'পানিতে গোলা লবণ: এক ফোঁটা দিলেই খাবারে লেগে থাকে, কিছু ভাসে না।',
    ][step(p, 4)]!,
    goals: [
      { ask: 'কোন খাবার ভেসে যায় না? সেটা বেছে নাও।', at: [0.25, 0.5], yes: 'প্যাকেটের খাবার। মুখ বন্ধ, তাই কিছু ভেসে যায় না।' },
      { ask: 'খাবারে লবণ দেবে কীভাবে, যাতে ভেসে না যায়?', at: [0.75, 1], yes: 'পানিতে গুলে। ফোঁটা খাবারে লেগে থাকে, গুঁড়োর মতো ভেসে বেড়ায় না।' },
    ],
    build(k) {
      lift(k);
      // Inside the station: a padded wall, a sleeping bag strapped to it, an astronaut floating.
      k.box(mat('#d9dde4'), 4.2, 3.2, 0.1, [0, 1.6, -0.6]);
      for (let i = 0; i < 4; i++) k.box(mat('#bfc6d2'), 0.9, 0.5, 0.06, [-1.5 + i * 1.0, 2.85, -0.52]);
      const bag = k.group(undefined, [-1.5, 1.4, -0.4]); k.at = bag;
      k.box(mat('#3a5aa8'), 0.6, 1.5, 0.25); k.ball(mat('#b98259'), 0.15, [0, 0.85, 0.05]);
      for (const y of [-0.3, 0.3]) k.box(mat('#f0b429'), 0.66, 0.06, 0.28, [0, y, 0]);
      k.at = bag.parent!; k.text('বেল্ট বাঁধা ঘুম', 0.28, [-1.5, 2.4, 0.2], '#3a4256', 'rgba(255,255,255,0.85)');
      const floater = k.group(undefined, [0.3, 0.9, 0]); k.at = floater;
      const man = k.person({ shirt: '#2f6fb0', scale: 0.85 }); man.arms(0.7, 0.4); man.mood(0.7);
      k.at = floater.parent!;
      // The four things.
      const P: V3 = [1.35, 1.6, 0.2];
      const plate = k.group(undefined, P); k.at = plate; k.rod(mat('#f2f4f8'), 0.32, 0.03); k.at = plate.parent!;
      const packet = k.group(undefined, P); k.at = packet; k.box(mat('#c0563a'), 0.4, 0.55, 0.08); k.box(mat('#e9d7b8'), 0.3, 0.15, 0.09, [0, 0.05, 0]); k.rod(mat('#f2f4f8'), 0.03, 0.2, [0, 0.36, 0]); k.at = packet.parent!;
      const shaker = k.group(undefined, P); k.at = shaker; k.rod(mat('#f2f4f8'), 0.1, 0.32); k.ball(mat('#8a94a8'), 0.1, [0, 0.17, 0]); k.at = shaker.parent!;
      const bottle = k.group(undefined, P); k.at = bottle; k.rod(mat('#9fd8ff', { transparent: true, opacity: 0.7 }), 0.1, 0.34); k.cone(mat('#f2f4f8'), 0.06, 0.1, [0, 0.22, 0]); k.at = bottle.parent!;
      const things = [plate, packet, shaker, bottle];
      const bits = dots(k, 40, 0.035, '#ffffff'); const r = rng(82);
      const dirs = Array.from({ length: 40 }, () => { const a = r() * TAU, z = r() * 2 - 1, q = Math.sqrt(1 - z * z); return [Math.cos(a) * q, Math.sin(a) * q * 0.8 + 0.2, z * 0.4, 0.5 + r()] as const; });
      const drop = k.ball(glow('#9fd8ff'), 0.06);
      const word = k.text('', 0.3, [P[0], P[1] + 1.25, 0.2], '#3a4256', 'rgba(255,255,255,0.85)');
      let cur = -1, since = 0;
      return (p, t, dt) => {
        const c = step(p, 4); if (c !== cur) { cur = c; since = 0; } since += dt;
        things.forEach((g, i) => { g.visible = i === c; });
        floater.position.y = 0.9 + Math.sin(t * 0.8) * 0.08; floater.rotation.z = Math.sin(t * 0.5) * 0.08;
        const go = (since % 6) / 6;
        dirs.forEach(([x, y, z, s], i) => {
          const live = c === 0 || c === 2, R = 0.05 + go * 1.1 * s;
          bits.put(i, P[0] + x * R, P[1] + 0.05 + y * R, P[2] + z * R, live ? 1 : 0);
          bits.tint(i, c === 0 ? '#fbf6e8' : '#e6ecff');
        });
        bits.done();
        drop.visible = c === 3; drop.position.set(P[0], P[1] + 0.32 + Math.sin(t * 2) * 0.01, P[2]);
        word.set(FOOD[c]!);
      };
    },
  },
};
export default scenes;
void clamp; void lerp; void bn;
