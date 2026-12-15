/** রাসায়নিক বিক্রিয়া: atoms rearranging, burning, rusting, living things, heat in and out, and a helper that is never used up. */
import { type CategoryScenes, clamp, lerp, ramp, pick, num, mat, metal, glass, glow, mixc, TAU } from './kit';
import type { V3, Kit } from './kit';
import { hr, link, beaker, flask, testTube, bubbles, thermometer, flame, burner, heatWaves, CPK, RAD, type Link } from './chemistry-parts';

/** A little energy hill: reactants on one shelf, products on the other, a ball that rolls between. */
function energyHill(k: Kit, pos: V3, down: boolean, c: string) {
  const hi = 1.0, lo = 0.25, y0 = down ? hi : lo, y1 = down ? lo : hi;
  const pts: V3[] = []; for (let i = 0; i <= 20; i++) { const u = i / 20, base = lerp(y0, y1, u * u * (3 - 2 * u)), bump = Math.sin(u * Math.PI) * 0.35; pts.push([pos[0] - 0.7 + u * 1.4, pos[1] + base + bump, pos[2]]); }
  k.box('#1d2433', 1.75, 1.75, 0.04, [pos[0], pos[1] + 0.75, pos[2] - 0.08]);
  k.tube(glow('#8fb4ff'), pts, 0.025);
  const ball = k.ball(glow(c), 0.08, pts[0]!);
  const arrow = k.arrow(c, down ? [0, 1, 0] : [0, -1, 0], [pos[0] + 0.55, pos[1] + (down ? lo + 0.1 : hi + 0.45), pos[2]], 0.04);
  return (u: number) => { const f = clamp(u) * 20, i = Math.floor(f), a = pts[Math.min(i, 20)]!, b = pts[Math.min(i + 1, 20)]!, g = f - i; ball.position.set(lerp(a[0], b[0], g), lerp(a[1], b[1], g) + 0.08, a[2] + 0.02); arrow.set(ramp(u, 0.85, 1) * 0.5); };
}

const scenes: CategoryScenes = {
  'বিক্রিয়া কী': {
    ctl: 'বিক্রিয়া কতদূর এগোল', ends: ['শুরু', 'শেষ'], start: 0,
    say: (p) => p < 0.15 ? 'মিথেন গ্যাস (এক কার্বন, চার হাইড্রোজেন) আর দুটো অক্সিজেন অণু। এখনো কিছু বদলায়নি।'
      : p < 0.6 ? 'পুরনো বাঁধন ভাঙছে, পরমাণুগুলো নতুন সঙ্গী খুঁজছে।'
      : p < 0.9 ? 'নতুন বাঁধন তৈরি হচ্ছে। একদম নতুন পদার্থ জন্মাচ্ছে!'
      : 'হয়ে গেল কার্বন-ডাই-অক্সাইড আর দুটো পানির অণু। গুনে দেখো: পরমাণু একটাও কমেনি, বাড়েওনি।',
    goals: [
      { ask: 'বিক্রিয়াটা শেষ করো। পরমাণু কি কমে গেল?', at: [0.9, 1], yes: 'না! বিক্রিয়ায় পরমাণু শুধু নতুন করে সাজে। আগে নয়টা, পরেও নয়টা।' },
      { ask: 'যখন পুরনো বাঁধন ভেঙেছে কিন্তু নতুনটা তৈরি হয়নি, সেখানে থামো।', at: [0.4, 0.6], yes: 'বিক্রিয়ার মাঝখানে বাঁধন ভাঙে আর গড়ে। তখন শক্তির আদান-প্রদান হয়।' },
    ],
    build(k) {
      const E = ['C', 'H', 'H', 'H', 'H', 'O', 'O', 'O', 'O'];
      const A: V3[] = [[-1.5, 1.5, 0], [-1.5, 2.0, 0], [-1.95, 1.3, 0.2], [-1.05, 1.3, 0.2], [-1.5, 1.25, -0.4], [-0.6, 2.05, 0], [-0.2, 2.05, 0], [-0.6, 1.0, 0], [-0.2, 1.0, 0]];
      const B: V3[] = [[1.3, 2.1, 0], [0.6, 0.8, 0], [1.2, 0.8, 0], [1.5, 0.8, 0], [2.1, 0.8, 0], [0.85, 2.1, 0], [0.9, 1.02, 0], [1.75, 2.1, 0], [1.8, 1.02, 0]];
      const balls = E.map((e) => k.ball(CPK[e]!, RAD[e]!, [0, 0, 0]));
      const bondA: [number, number][] = [[0, 1], [0, 2], [0, 3], [0, 4], [5, 6], [7, 8]], bondB: [number, number][] = [[0, 5], [0, 7], [6, 1], [6, 2], [8, 3], [8, 4]];
      const la: Link[] = bondA.map(() => link(k, '#cfd5e0', 0.04)), lb: Link[] = bondB.map(() => link(k, '#cfd5e0', 0.04));
      const fl = k.ball(glow('#ffb52e', 0.5), 0.5, [0.05, 1.5, -0.3]);
      const before = k.text('C১ H৪ O৪', 0.26, [-1.0, 0.45, 0.3], '#ffd9cf'), after = k.text('C১ H৪ O৪', 0.26, [1.35, 0.45, 0.3], '#bfe6ff');
      const P: V3[] = E.map(() => [0, 0, 0]);
      return {
        update(p, t) {
          const u = ramp(p, 0.1, 0.9), spread = Math.sin(u * Math.PI);
          for (let i = 0; i < 9; i++) {
            const a = A[i]!, b = B[i]!;
            P[i] = [lerp(a[0], b[0], u) + Math.sin(i * 2.3) * spread * 0.35, lerp(a[1], b[1], u) + Math.cos(i * 1.9) * spread * 0.45 + Math.sin(t * 3 + i) * 0.03 * spread, lerp(a[2], b[2], u)];
            balls[i]!.position.set(...P[i]!);
          }
          la.forEach((l, i) => { l.visible = u < 0.4; if (l.visible) l.join(P[bondA[i]![0]]!, P[bondA[i]![1]]!); });
          lb.forEach((l, i) => { l.visible = u > 0.6; if (l.visible) l.join(P[bondB[i]![0]]!, P[bondB[i]![1]]!); });
          fl.scale.setScalar(Math.max(0.001, spread * (1 + Math.sin(t * 13) * 0.1))); fl.visible = spread > 0.05;
          before.visible = true; after.visible = p > 0.9;
        },
      };
    },
  },

  'জ্বলন': {
    ctl: 'চুলায় বাতাস কতটা ঢুকছে', ends: ['প্রায় বন্ধ', 'পুরো খোলা'], start: 0.4, tap: 'ঢাকনা চাপাও',
    say: (p) => p < 0.3 ? 'বাতাস কম, অক্সিজেন কম। শিখা হলুদ আর কাঁপা, উপরে কালো কালি উড়ছে। পোড়া অসম্পূর্ণ।'
      : p < 0.7 ? 'বাতাস বাড়ছে। জ্বালানি, অক্সিজেন আর তাপ, তিনটাই আছে, তাই আগুন জ্বলছে।'
      : 'যথেষ্ট অক্সিজেন! শিখা নীল আর পরিষ্কার। গ্যাস পুরোপুরি পুড়ছে, কালি নেই।',
    goals: [
      { ask: 'রান্নার চুলার মতো পরিষ্কার নীল শিখা বানাও।', at: [0.75, 1], yes: 'পুরো অক্সিজেন পেলে জ্বালানি সম্পূর্ণ পোড়ে, শিখা নীল হয়।' },
      { ask: 'এবার কালি পড়া হলুদ শিখা বানাও।', at: [0, 0.2], yes: 'অক্সিজেন কম হলে পোড়া অসম্পূর্ণ হয়, কালো কালি তৈরি হয়।' },
    ],
    build(k) {
      k.box('#4a5570', 3.2, 0.1, 1.4, [0, -0.05, 0]);
      burner(k, [0, 0, 0], 1.3);
      const collar = k.group(() => { k.rod(metal('#c6cede'), 0.12, 0.2, [0, 0, 0]); }, [0, 0.33, 0]);
      const hole = k.box('#1a1d24', 0.08, 0.1, 0.02, [0, 0.33, 0.122]);
      const f = flame(k, [0, 1.1, 0], 1.6);
      const soot = k.swarm('#15131a', 24, 0.05, 'ball');
      const arrows = [-1, 1].map((s) => k.arrow('#8fd0ff', [-s, 0.2, 0], [s * 0.75, 0.33, 0.2], 0.04));
      const lid = k.group(() => { k.lathe(metal('#59657c'), [[0, 1.0], [0.25, 0.95], [0.35, 0.6], [0.36, 0], [0.33, 0]]); k.rod('#8c5a34', 0.04, 0.4, [0, 1.15, 0]); }, [0, 3.0, 0]);
      k.nofit(lid);
      const word = k.text('', 0.28, [1.3, 2.3, 0]);
      let cap = 0;
      return {
        update(p, t, dt) {
          cap = Math.max(0, cap - dt * 0.35); const down = ramp(cap, 0.1, 0.35);
          lid.position.y = lerp(3.4, 1.1, down); lid.visible = cap > 0.02;
          const out = down > 0.95 ? 1 : 0;
          f.set(out ? 0 : lerp(1.25, 0.8, p), p, t); collar.rotation.y = p * 3; hole.scale.x = Math.max(0.05, p);
          arrows.forEach((a) => a.set(0.15 + p * 0.45));
          for (let i = 0; i < 24; i++) { const u = (t * 0.5 + hr(i)) % 1; soot.put(i, Math.sin(i * 3 + t) * 0.25 * u, 2.0 + u * 1.0, Math.cos(i) * 0.15, out ? 0 : (1 - ramp(p, 0.15, 0.45)) * (1 - u)); }
          soot.done(); word.set(out ? 'অক্সিজেন নেই, আগুন নিভল' : p < 0.3 ? 'হলুদ শিখা' : p < 0.7 ? 'জ্বলছে' : 'নীল শিখা');
        },
        poke() { cap = 1; },
      };
    },
  },

  'মরিচা': {
    ctl: 'কত দিন কেটেছে', ends: ['আজ', 'এক সপ্তাহ'], start: 0, eye: 20,
    say: (p) => p < 0.1 ? 'তিনটা পেরেক: শুকনো বাতাসে, তেল-ঢাকা ফোটানো পানিতে, আর পানি ও বাতাস দুটোতেই।'
      : p < 0.6 ? 'শুধু ডানের পেরেকে লালচে-বাদামি দাগ পড়ছে। ওখানে পানি আর অক্সিজেন দুটোই আছে।'
      : 'এক সপ্তাহ পর ডানের পেরেক মরিচায় ঢাকা! বাকি দুটো চকচকে। মরিচা হতে পানি আর বাতাস দুটোই লাগে।',
    goals: [
      { ask: 'সময় এগিয়ে দেখো, কোন পেরেকে মরিচা ধরে?', at: [0.6, 1], yes: 'যেখানে পানি আর বাতাস দুটোই, শুধু সেখানেই মরিচা। নতুন পদার্থ: আয়রন অক্সাইড।' },
    ],
    build(k) {
      k.box('#8c5a34', 3.8, 0.12, 1.3, [0, -0.06, 0]);
      k.box('#6b4e31', 3.2, 0.1, 0.12, [0, 1.75, -0.34]); for (const x of [-1.75, 1.75]) k.box('#6b4e31', 0.1, 1.75, 0.12, [x, 0.875, -0.34]);
      const X = [-1.2, 0, 1.2];
      const tubes = X.map((x, i) => testTube(k, { r: 0.28, h: 1.8, pos: [x, 0.05, 0], liquid: i === 0 ? '#f4f6fb' : '#9fd6ff', level: i === 0 ? 0.12 : 0.55 }));
      tubes[0]!.m.opacity = 0.95;
      k.rod('#e8c95a', 0.25, 0.12, [0, 1.0, 0]);
      for (const x of [-1.2, 0]) k.taper('#c4573c', 0.24, 0.2, 0.25, [x, 1.9, 0]);
      const nails: { m: ReturnType<typeof mat> }[] = [];
      X.forEach((x) => { const m = metal('#b9c0cc', { roughness: 0.3 }); nails.push({ m }); k.group(() => { k.rod(m, 0.06, 1.1, [0, 0.55, 0]); k.rod(m, 0.13, 0.04, [0, 1.1, 0]); k.cone(m, 0.06, 0.14, [0, -0.05, 0], [Math.PI, 0, 0]); }, [x + 0.02, 0.2, 0]); });
      const rust = k.swarm('#c2561a', 40, 0.075, 'box');
      k.text('শুকনো বাতাস', 0.22, [-1.2, 2.35, 0]); k.text('শুধু পানি', 0.22, [0, 2.35, 0]); k.text('পানি + বাতাস', 0.22, [1.2, 2.35, 0]);
      return {
        update(p) {
          const r = ramp(p, 0.05, 0.85); nails[2]!.m.color.copy(mixc('#b9c0cc', '#8a3a16', r)); nails[2]!.m.roughness = lerp(0.3, 0.9, r); nails[2]!.m.metalness = lerp(0.8, 0.1, r);
          const n = Math.round(40 * r); for (let i = 0; i < 40; i++) rust.put(i, 1.22 + Math.cos(i * 2.4) * 0.07, 0.2 + hr(i) * 1.1, Math.sin(i * 2.4) * 0.07 + 0.02, i < n ? 0.8 + hr(i, 1) * 0.6 : 0);
          rust.done(); tubes[2]!.color(mixc('#9fd6ff', '#c98a4a', r * 0.8).getStyle());
        },
      };
    },
  },

  'সালোকসংশ্লেষণ': {
    ctl: 'গাছে কতটা আলো পড়ছে', ends: ['অন্ধকার', 'কড়া আলো'], start: 0.4,
    say: (p) => p < 0.08 ? 'অন্ধকারে পাতার ক্লোরোফিল কাজ করতে পারছে না। কোনো বুদবুদ নেই।'
      : p < 0.6 ? 'আলো পেয়ে পানির গাছটা খাবার বানাচ্ছে, আর ছোট ছোট অক্সিজেনের বুদবুদ ছাড়ছে।'
      : 'কড়া আলোয় বুদবুদের সারি! আলো যত বেশি, খাবার আর অক্সিজেন তত বেশি।',
    goals: [
      { ask: 'গাছটাকে সবচেয়ে বেশি অক্সিজেন বানাতে দাও।', at: [0.8, 1], yes: 'সালোকসংশ্লেষণ চলে আলোর শক্তিতে। বেশি আলো, বেশি অক্সিজেন।' },
      { ask: 'অন্ধকারে কি বুদবুদ ওঠে? দেখো।', at: [0, 0.06], yes: 'না। আলো ছাড়া গাছ খাবার বানাতে পারে না।' },
    ],
    build(k) {
      const b = beaker(k, { r: 0.85, h: 1.8, pos: [-0.3, 0, 0], liquid: '#6fb7e6', level: 0.85, opacity: 0.35 });
      const stem = k.tube('#3f8a3a', [[-0.3, 0.05, 0], [-0.25, 0.5, 0.05], [-0.32, 1.0, 0], [-0.28, 1.3, 0]], 0.03);
      const leafM = mat('#4caf50');
      for (let i = 0; i < 18; i++) { const y = 0.15 + i * 0.065, a = i * 2.1; const l = k.ball(leafM, 0.15, [-0.3 + Math.cos(a) * 0.1, y, Math.sin(a) * 0.1]); l.scale.set(1.3, 0.25, 0.5); l.rotation.y = a; l.rotation.z = 0.5; }
      k.group(() => { k.lathe(glass('#e8f4fb', 0.3), [[0.6, 0], [0.55, 0.05], [0.12, 0.55], [0.12, 0.8]]); }, [-0.3, 0.1, 0]);
      const tube = testTube(k, { r: 0.13, h: 0.85, pos: [-0.3, 1.82, 0], liquid: '#6fb7e6', level: 0.9 }); tube.rotation.z = Math.PI;
      const bub = bubbles(k, 26, 0.06, '#ffffff', 0.95);
      tube.m.opacity = 0.2;
      const lamp = k.group(() => { k.rod('#3b404c', 0.03, 2.4, [0, 1.2, 0]); k.cone('#3b404c', 0.35, 0.4, [0.3, 2.4, 0], [0, 0, -2.3]); }, [1.5, 0, 0]);
      const glowL = k.ball(glow('#fff2b0', 0.6), 0.17, [1.68, 2.25, 0]);
      const beam = k.cone(glow('#fff2b0', 0.12), 0.9, 1.8, [0.8, 1.55, 0], [0, 0, -2.2]); k.nofit(beam);
      const word = k.text('', 0.26, [-0.3, 2.95, 0]);
      void b; void stem; void lamp;
      return {
        update(p, t) {
          (glowL.material as { opacity: number }).opacity = 0.1 + p * 0.9; (beam.material as { opacity: number }).opacity = p * 0.18;
          const rate = ramp(p, 0.05, 1);
          bub.run(t, rate, -0.3, 0.12, 0.1, 0.04, 0.3, 1.75, 0.5 + p);
          tube.set(0.9 - ((t * 0.02 * rate) % 0.4)); word.set(`প্রতি মিনিটে ${num(Math.round(rate * 30))}টা বুদবুদ`);
        },
      };
    },
  },

  'শ্বসন': {
    ctl: 'কত জোরে ব্যায়াম করছ', ends: ['বিশ্রাম', 'জোরে দৌড়'], start: 0.4,
    say: (p) => p < 0.15 ? 'বিশ্রামেও কোষে শ্বসন চলে: খাবার আর অক্সিজেন থেকে শক্তি, বেরোয় কার্বন-ডাই-অক্সাইড।'
      : p < 0.6 ? 'হাঁটছ। পেশি বেশি শক্তি চায়, তাই শ্বাস একটু দ্রুত।'
      : 'জোরে দৌড়! কোষে শ্বসন অনেক দ্রুত, তাই হাঁপাতে হাঁপাতে বেশি অক্সিজেন নিচ্ছ, বেশি কার্বন-ডাই-অক্সাইড ছাড়ছ।',
    goals: [
      { ask: 'শরীরকে সবচেয়ে বেশি শক্তি বানাতে বাধ্য করো।', at: [0.8, 1], yes: 'যত পরিশ্রম, তত শ্বসন। তাই দৌড়ালে জোরে শ্বাস নিতে হয়।' },
      { ask: 'এবার বিশ্রাম নাও। শ্বাস কি থেমে যায়?', at: [0, 0.1], yes: 'না! বিশ্রামেও শরীরের প্রতিটা কোষে শ্বসন চলতেই থাকে।' },
    ],
    build(k) {
      k.box('#4a5570', 3.6, 0.1, 1.3, [0, -0.05, 0]);
      const kid = k.person({ shirt: '#e5484d' }, [-0.5, 0, 0], 0.5); kid.scale.setScalar(1.2);
      const heart = k.ball(mat('#ff4d6a', { emissive: '#ff2a4a', emissiveIntensity: 0.4 }), 0.1, [-0.5, 1.35, 0.3]);
      const co2 = k.swarm('#ffffff', 24, 0.05), o2 = k.swarm(CPK.O!, 16, 0.05);
      for (let i = 0; i < 24; i++) co2.tint(i, i % 3 === 1 ? CPK.C! : CPK.O!);
      const bar = k.bar('#ffd24a', 0.35, 1.8, [1.6, 0, 0], 'শক্তি');
      const word = k.text('', 0.26, [0.4, 2.55, 0]);
      return {
        update(p, t) {
          const pace = lerp(0.3, 3, p), bpm = Math.round(lerp(15, 45, p));
          kid.position.y = Math.abs(Math.sin(t * pace * 2)) * 0.08 * p; kid.arms(0.2 + Math.max(0, Math.sin(t * pace * 2)) * p * 1.2, 0.2 + Math.max(0, -Math.sin(t * pace * 2)) * p * 1.2);
          kid.mood(p > 0.85 ? -0.2 : 0.7); heart.scale.setScalar(1 + Math.max(0, Math.sin(t * lerp(6, 16, p))) * 0.3);
          const mx = -0.5 + 0.2, my = 1.45 + kid.position.y;
          for (let m = 0; m < 8; m++) { const u = (t * bpm / 30 + m / 8) % 1, x = mx + 0.2 + u * 1.3, y = my + Math.sin(m * 3) * 0.2 * u; co2.put(m * 3, x - 0.1, y, 0.3); co2.put(m * 3 + 1, x, y, 0.3); co2.put(m * 3 + 2, x + 0.1, y, 0.3); }
          co2.done();
          for (let m = 0; m < 8; m++) { const u = (t * bpm / 30 + m / 8 + 0.5) % 1, x = mx + 1.4 - u * 1.3, y = my + 0.35 + Math.cos(m * 3) * 0.2 * (1 - u); o2.put(m * 2, x - 0.05, y, 0.25); o2.put(m * 2 + 1, x + 0.05, y, 0.25); }
          o2.done(); bar.set(0.15 + p * 0.85); word.set(`মিনিটে ${num(bpm)} বার শ্বাস`);
        },
      };
    },
  },

  'বেকিং সোডা ও ভিনেগার': {
    ctl: 'কত চামচ বেকিং সোডা', ends: ['০', '৪'], start: 0.25, steps: 5,
    say: (p) => { const n = Math.round(p * 4); return n === 0 ? 'বোতলে শুধু ভিনেগার। বেলুনে কিছু নেই, তাই কিছুই হচ্ছে না।' : n < 3 ? `${num(n)} চামচ পড়তেই ফেনা! কার্বন-ডাই-অক্সাইড গ্যাস বেলুন ফোলাচ্ছে।` : n === 3 ? 'তিন চামচে সব ভিনেগার ঠিকঠাক খরচ হলো। বেলুন সবচেয়ে বড়।' : 'চার চামচেও বেলুন আর বড় হলো না! ভিনেগার ফুরিয়ে গেছে, বাড়তি সোডা তলায় পড়ে আছে।'; },
    goals: [
      { ask: 'বেলুন সবচেয়ে বড় করো, কিন্তু একটুও সোডা যেন বাড়তি না থাকে।', at: [0.7, 0.8], yes: 'অ্যাসিড আর ক্ষার মাপমতো মিললে পুরোটা বিক্রিয়া করে।' },
      { ask: 'আরও এক চামচ দিলে কি বেলুন আরও ফোলে?', at: [0.95, 1], yes: 'না। একটা জিনিস ফুরিয়ে গেলে বিক্রিয়া থেমে যায়।' },
    ],
    build(k) {
      k.box('#8c5a34', 3.2, 0.12, 1.3, [0, -0.06, 0]);
      const bottle = flask(k, { r: 0.6, h: 1.5, pos: [0, 0, 0], liquid: '#f2e8c9', fill: 0.35 });
      const foam = k.swarm('#ffffff', 50, 0.06, 'ball', { roughness: 0.9 });
      const balloon = k.ball(mat('#3fb0e0', { roughness: 0.35 }), 1, [0, 2, 0]);
      const neck = k.rod(mat('#3fb0e0'), 0.2, 0.25, [0, 1.58, 0]);
      const pile = k.lathe('#f4f6fb', [[0, 0.12], [0.3, 0.02], [0, 0.02]], [0, 0.02, 0]);
      const word = k.text('', 0.28, [1.35, 1.9, 0]);
      void bottle;
      return {
        update(p, t) {
          const n = Math.round(p * 4), gas = Math.min(n, 3) / 3, R = lerp(0.18, 0.75, Math.sqrt(gas));
          balloon.scale.set(R, R * 1.15, R); balloon.position.y = 1.65 + R * 1.05; neck.position.y = 1.6;
          for (let i = 0; i < 50; i++) { const a = hr(i) * TAU, r = Math.sqrt(hr(i, 1)) * 0.45, h = 0.3 + hr(i, 2) * (0.1 + gas * 0.5) + Math.sin(t * 4 + i) * 0.02; foam.put(i, Math.cos(a) * r * (1 - (h - 0.3) * 0.8), h, Math.sin(a) * r * (1 - (h - 0.3) * 0.8), n > 0 ? 1 : 0); }
          foam.done(); pile.visible = n === 4; word.set(`${num(n)} চামচ`);
        },
      };
    },
  },

  'প্রশমন': {
    ctl: 'কতটা ক্ষার ঢেলেছ', ends: ['একটুও না', 'অনেক'], start: 0.1,
    say: (p) => { const pH = 7 + 6 * Math.tanh((p - 0.5) * 14); return pH < 6 ? 'ফ্লাস্কে অ্যাসিড, সঙ্গে কয়েক ফোঁটা নির্দেশক। অ্যাসিডে সেটা বর্ণহীন।' : pH < 8.2 ? 'অ্যাসিড আর ক্ষার একে অপরকে বাতিল করছে। তৈরি হচ্ছে লবণ আর পানি।' : pH < 10.5 ? 'এক ফোঁটা বেশি, ব্যস! হালকা গোলাপি। অ্যাসিড পুরো প্রশমিত।' : 'অনেক বেশি ক্ষার, তাই গাঢ় গোলাপি। এখন দ্রবণটা ক্ষারীয়।'; },
    goals: [
      { ask: 'ঠিক যেখানে প্রথম হালকা গোলাপি হয়, সেখানে থামো।', at: [0.52, 0.58], yes: 'ওখানেই অ্যাসিড ফুরিয়েছে। অ্যাসিড আর ক্ষার মিলে লবণ আর পানি।' },
      { ask: 'এবার অনেক বেশি ক্ষার ঢালো। রং কেমন হয়?', at: [0.8, 1], yes: 'বাড়তি ক্ষারে দ্রবণ ক্ষারীয় হয়ে যায়, নির্দেশক গাঢ় গোলাপি।' },
    ],
    build(k) {
      k.box('#4a5570', 3.2, 0.1, 1.4, [0, -0.05, 0]);
      k.rod('#3b404c', 0.04, 2.7, [-1.0, 1.35, -0.2]); k.box('#3b404c', 0.8, 0.06, 0.5, [-1.0, 0.03, -0.2]); k.box(metal('#8b95a8'), 0.7, 0.06, 0.06, [-0.65, 2.0, -0.2]);
      const bur = k.group(() => { k.rod(glass('#e8f4fb', 0.35), 0.1, 1.6, [0, 0.8, 0]); k.taper(glass('#e8f4fb', 0.35), 0.1, 0.02, 0.25, [0, -0.12, 0]); k.box('#3b404c', 0.12, 0.05, 0.05, [0.12, 0.05, 0]); }, [-0.3, 1.65, -0.2]);
      const lev = k.rod(mat('#bfe0ff', { transparent: true, opacity: 0.7 }), 0.085, 1, [-0.3, 2.4, -0.2]);
      const f = flask(k, { r: 0.75, h: 1.25, pos: [-0.3, 0, 0], liquid: '#f4f6fb', fill: 0.4 }); f.m.opacity = 0.35;
      const drop = k.ball(mat('#bfe0ff'), 0.04, [-0.3, 1.4, -0.2]);
      const meter = k.tile('', 1.2, 0.55, [1.35, 1.6, 0], '#1d2433', '#9dffcb');
      const salt = k.text('লবণ + পানি', 0.28, [1.35, 0.95, 0], '#ffffff');
      void bur;
      return {
        update(p, t) {
          const pH = 7 + 6 * Math.tanh((p - 0.5) * 14), pink = ramp(pH, 8.2, 12);
          f.color(pink > 0 ? mixc('#fbe6f0', '#e0218a', pink).getStyle() : '#f4f6fb'); f.m.opacity = 0.35 + pink * 0.45;
          const L = 1.5 * (1 - p * 0.8); lev.scale.y = L; lev.position.y = 1.65 + 0.05 + L / 2;
          const u = (t * 1.5) % 1; drop.position.y = 1.4 - u * 0.8; drop.visible = p > 0.02;
          meter.set(`pH ${num(pH, 1)}`); salt.visible = p > 0.3;
        },
      };
    },
  },

  'তাপোৎপাদী': {
    ctl: 'বিক্রিয়া কতদূর এগোল', ends: ['শুরু', 'শেষ'], start: 0, tap: 'ঝাঁকাও',
    say: (p) => p < 0.1 ? 'হাত গরম রাখার প্যাকেট, ভেতরে লোহার গুঁড়া। ঝাঁকালেই বাতাসের অক্সিজেনের সঙ্গে বিক্রিয়া শুরু।'
      : p < 0.7 ? 'বিক্রিয়া চলছে, তাপ বেরিয়ে আসছে! প্যাকেট গরম হচ্ছে, হাত আরাম পাচ্ছে।'
      : 'শুরুর পদার্থের শক্তি বেশি ছিল, শেষেরটার কম। বাড়তি শক্তিটাই তাপ হয়ে বেরিয়ে গেল।',
    goals: [
      { ask: 'প্যাকেটটা সবচেয়ে গরম করো।', at: [0.6, 1], yes: 'তাপোৎপাদী বিক্রিয়া চারপাশে তাপ ছেড়ে দেয়।' },
    ],
    build(k) {
      const packM = mat('#e86a3a', { emissive: '#ff5a1a', emissiveIntensity: 0 });
      const pack = k.box(packM, 1.1, 0.8, 0.2, [-1.0, 1.0, 0]);
      for (const s of [-1, 1]) { const h = k.ball('#b98259', 0.32, [-1.0 + s * 0.62, 0.95, 0.05]); h.scale.set(0.8, 1.2, 0.6); }
      const waves = heatWaves(k, 4, -1.0, 1.5, 0.25, '#ff9a5c');
      const th = thermometer(k, [0.1, 0, 0.1], 1.8);
      const hill = energyHill(k, [1.4, 0.4, 0], true, '#ff9a5c');
      const word = k.text('', 0.3, [-1.0, 2.55, 0]);
      let shake = 0;
      return {
        update(p, t, dt) {
          shake = Math.max(0, shake - dt * 1.5); pack.position.x = -1.0 + Math.sin(t * 30) * 0.04 * shake;
          const heat = Math.sin(clamp(p) * Math.PI * 0.5); packM.emissiveIntensity = heat * 0.6; packM.color.copy(mixc('#c9b8a6', '#e86a3a', heat));
          waves(heat, t); th.set(0.3 + heat * 0.55); hill(p); word.set(`${num(Math.round(25 + heat * 30))}°সে`);
        },
        poke() { shake = 1; },
      };
    },
  },

  'তাপহারী': {
    ctl: 'ভেতরের গুঁড়ো কতটা গলেছে', ends: ['একটুও না', 'পুরোটা'], start: 0, tap: 'চাপ দাও',
    say: (p) => p < 0.1 ? 'ঠান্ডা প্যাকেট: ভেতরে পানির থলি আর একরকম গুঁড়ো। চাপ দিলে থলি ফেটে গুঁড়ো গলতে থাকে।'
      : p < 0.7 ? 'গুঁড়ো গলছে আর চারপাশ থেকে তাপ টেনে নিচ্ছে। প্যাকেট বরফের মতো ঠান্ডা!'
      : 'শেষের পদার্থের শক্তি বেশি। সেই শক্তিটা এসেছে চারপাশের তাপ থেকে, তাই চারপাশ ঠান্ডা।',
    goals: [
      { ask: 'প্যাকেটটাকে সবচেয়ে ঠান্ডা করো।', at: [0.6, 1], yes: 'তাপহারী বিক্রিয়া চারপাশ থেকে তাপ শুষে নেয়।' },
    ],
    build(k) {
      const packM = mat('#7fc8ff', { roughness: 0.3 });
      k.group(() => { k.box('#b98259', 1.6, 0.4, 0.5, [0, 0.2, 0]); }, [-1.0, 0, 0]);
      const pack = k.box(packM, 1.0, 0.2, 0.7, [-1.0, 0.5, 0]);
      const frost = k.swarm('#f4fbff', 40, 0.04, 'ball', { emissive: '#bfe6ff', emissiveIntensity: 0.5 });
      const flakes = k.swarm('#ffffff', 10, 0.06, 'box', { transparent: true, opacity: 0.9 });
      const th = thermometer(k, [0.1, 0, 0.1], 1.8, '#3f8fd0');
      const hill = energyHill(k, [1.4, 0.4, 0], false, '#7fc8ff');
      const word = k.text('', 0.3, [-1.0, 1.6, 0]);
      let squeeze = 0;
      return {
        update(p, t, dt) {
          squeeze = Math.max(0, squeeze - dt * 1.5); pack.scale.y = 1 - squeeze * 0.4;
          const cold = Math.sin(clamp(p) * Math.PI * 0.5); packM.color.copy(mixc('#c9d8e6', '#5fb2f0', cold));
          for (let i = 0; i < 40; i++) frost.put(i, -1.0 + (hr(i) - 0.5) * 0.95, 0.61, (hr(i, 1) - 0.5) * 0.65, hr(i, 2) < cold ? 0.6 + hr(i, 3) * 0.6 : 0);
          frost.done();
          for (let i = 0; i < 10; i++) { const u = (t * 0.3 + i / 10) % 1; flakes.put(i, -1.0 + Math.sin(i * 2 + t) * 0.6, 1.4 - u * 0.75, Math.cos(i * 3) * 0.3, cold > 0.3 ? cold : 0); }
          flakes.done(); th.set(0.55 - cold * 0.45); hill(p); word.set(`${num(Math.round(25 - cold * 23))}°সে`);
        },
        poke() { squeeze = 1; },
      };
    },
  },

  'প্রভাবক': {
    ctl: 'কতটা কাঁচা আলু দিলে', ends: ['একটুও না', 'অনেক'], start: 0.4, tap: 'আলু তুলে দেখো',
    say: (p) => p < 0.05 ? 'হাইড্রোজেন পারঅক্সাইড একা খুব ধীরে ভাঙে। প্রায় কোনো বুদবুদ নেই।'
      : p < 0.6 ? 'আলুর এনজাইম (প্রভাবক) বিক্রিয়াকে দ্রুত করছে! অক্সিজেনের বুদবুদে ফেনা উঠছে।'
      : 'অনেক আলু, অনেক এনজাইম, ফেনা উপচে পড়ছে! আলু তুলে দেখো: আলু নিজে একটুও খরচ হয়নি।',
    goals: [
      { ask: 'বিক্রিয়াটা সবচেয়ে দ্রুত করো।', at: [0.8, 1], yes: 'যত বেশি প্রভাবক, বিক্রিয়া তত দ্রুত। এনজাইম শরীরের প্রভাবক।' },
      { ask: 'আলু ছাড়া বিক্রিয়া কেমন চলে?', at: [0, 0.05], yes: 'প্রায় চলেই না। প্রভাবক না থাকলে অনেক বিক্রিয়া খুবই ধীর।' },
    ],
    build(k) {
      k.box('#4a5570', 3.2, 0.1, 1.4, [0, -0.05, 0]);
      const b = beaker(k, { r: 0.7, h: 1.4, pos: [-0.3, 0, 0], liquid: '#d6ecfa', level: 0.4, opacity: 0.35 });
      const pots = Array.from({ length: 5 }, (_, i) => k.box('#f0d896', 0.22, 0.18, 0.22, [-0.6 + (i % 3) * 0.28, 0.12 + Math.floor(i / 3) * 0.18, (i % 2) * 0.2 - 0.1], [0.2, i, 0.3]));
      const foam = k.swarm('#ffffff', 70, 0.07, 'ball', { roughness: 0.9 });
      const bub = bubbles(k, 30, 0.035);
      const word = k.text('', 0.26, [1.35, 2.0, 0]);
      let lift = 0;
      return {
        update(p, t, dt) {
          lift = Math.max(0, lift - dt * 0.4); const up = ramp(lift, 0.1, 0.4);
          const n = Math.ceil(p * 5);
          pots.forEach((m, i) => { m.visible = i < n; m.position.x = -0.6 + (i % 3) * 0.28 + up * 1.7; m.position.y = 0.12 + Math.floor(i / 3) * 0.18 + up * 0.0; });
          const rate = ramp(p, 0, 1) * (1 - up);
          bub.run(t, 0.1 + rate * 0.9, -0.3, 0, 0.5, 0.4, 0.15, 0.56, 1 + rate);
          const top = 0.6 + rate * 1.0;
          for (let i = 0; i < 70; i++) { const a = hr(i) * TAU, r = Math.sqrt(hr(i, 1)) * 0.62, h = 0.6 + hr(i, 2) * (top - 0.6) + Math.sin(t * 3 + i) * 0.02; foam.put(i, -0.3 + Math.cos(a) * r, h, Math.sin(a) * r, i < 70 * rate ? 1 : 0); }
          foam.done(); b.set(0.4); word.set(up > 0.5 ? 'আলু একই আছে!' : `আলু: ${num(n)} টুকরো`);
        },
        poke() { lift = 1; },
      };
    },
  },
};
export default scenes;
