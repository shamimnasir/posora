/** মানবদেহ: fourteen organs and systems, each built in its real shape and shown working. */
import { Color, type Mesh, type MeshStandardMaterial } from 'three';
import { type CategoryScenes, type V3, clamp, lerp, ramp, pick, num, mat, glass, glow, mixc, TAU } from './kit';
import { face, bunch, stickGeo, thermo } from './life-parts';

const fr = (v: number) => v - Math.floor(v);
const hash = (i: number, s = 1) => fr(Math.sin(i * 12.9898 * s + s * 4.1) * 43758.5453);
const BONE = '#efe6d2', SKIN = '#d8a07a', RED = '#d0303a', BLUE = '#4a6ad0';

const scenes: CategoryScenes = {
  'কঙ্কাল': {
    ctl: 'বয়স', ends: ['নবজাতক', 'পঁচিশ বছর'], start: 0.4,
    say: (p) => p < 0.12 ? 'নবজাতকের শরীরে প্রায় তিনশো হাড়! মাথার খুলির হাড়গুলো তখনো আলাদা, মাঝে নরম ফাঁক।'
      : p < 0.85 ? 'বড় হতে হতে কিছু হাড় জোড়া লেগে এক হয়ে যাচ্ছে: খুলির হাড়, কোমরের হাড়।'
      : 'পূর্ণবয়স্ক মানুষের শরীরে দুশো ছয়টা হাড়। কঙ্কাল শরীরকে খাড়া রাখে, মগজ-হৃৎপিণ্ড আগলে রাখে।',
    goals: [
      { ask: 'হাড়ের সংখ্যা দুশো ছয়ে নামাও।', at: [0.9, 1], yes: 'জোড়া লেগে লেগে প্রায় তিনশো হাড় থেকে বড় বয়সে দুশো ছয়টা হয়।' },
      { ask: 'সদ্য জন্মানো শিশুর কঙ্কাল দেখো।', at: [0, 0.06], yes: 'শিশুর খুলির নরম ফাঁক জন্মের সময় মাথাকে একটু চেপে বের হতে সাহায্য করে।' },
    ],
    build(k) {
      const B = mat(BONE, { roughness: 0.6 });
      const sk = k.group(() => {
        k.rod(B, 0.035, 0.95, [0, 1.55, 0]);
        for (let i = 0; i < 6; i++) k.ring(B, 0.24 - Math.abs(i - 2) * 0.02, 0.018, [0, 1.85 - i * 0.09, 0.0], [-Math.PI / 2, 0, 0]);
        k.ball(B, 0.2, [0, 1.12, 0]).scale.set(1.3, 0.6, 0.7);
        for (const s of [-1, 1]) {
          k.rod(B, 0.03, 0.55, [s * 0.32, 1.72, 0], [0, 0, s * 0.12]); k.rod(B, 0.025, 0.5, [s * 0.37, 1.2, 0], [0, 0, s * 0.05]);
          k.rod(B, 0.038, 0.62, [s * 0.13, 0.75, 0]); k.rod(B, 0.03, 0.6, [s * 0.13, 0.15 + 0.12, 0]);
          k.rod(B, 0.02, 0.28, [s * 0.15, 2.07, 0], [0, 0, s * 1.4]);
        }
      });
      const PL: [number, number][] = [[-1, 0.08], [1, 0.08], [-1, -0.06], [1, -0.06], [0, 0.16]];
      const plates = PL.map(([sx, dy]) => k.ball(B, 0.13, [sx * 0.1, 2.35 + dy, 0]));
      const jaw = k.ball(B, 0.1, [0, 2.15, 0.04]); jaw.scale.set(1, 0.5, 0.8);
      const soft = k.ball(mat('#e8a0a8', { emissive: '#a05060', emissiveIntensity: 0.3 }), 0.06, [0, 2.53, 0.06]);
      const sac = [0, 1, 2, 3, 4].map((i) => k.box(B, 0.12 - i * 0.015, 0.05, 0.06, [0, 1.06 - i * 0.065, 0.12]));
      const cnt = k.text('', 0.3, [1.3, 2.3, 0.3]);
      return (p) => {
        const age = p * 25, f = ramp(p, 0, 0.5), sacF = ramp(p, 0.55, 0.95);
        sk.scale.setScalar(lerp(0.55, 1, ramp(p, 0, 0.75))); sk.position.y = 0;
        const s = lerp(0.55, 1, ramp(p, 0, 0.75));
        plates.forEach((pl, i) => { const [sx, dy] = PL[i]!; pl.position.set(sx * lerp(0.13, 0.07, f) * s, (2.35 + dy * lerp(1.3, 0.6, f)) * s, 0); pl.scale.set(lerp(0.85, 1.15, f) * s, lerp(0.85, 1.1, f) * s, lerp(0.85, 1.1, f) * s); });
        jaw.position.set(0, 2.15 * s, 0.04); jaw.scale.set(s, 0.5 * s, 0.8 * s);
        soft.visible = f < 0.95; soft.position.set(0, 2.5 * s, 0.12); soft.scale.setScalar(Math.max(0.01, 1 - f));
        sac.forEach((b, i) => { b.position.set(0, (1.06 - i * lerp(0.08, 0.05, sacF)) * s, 0.12 * s); b.scale.setScalar(s); });
        const n = Math.round(lerp(300, 206, ramp(p, 0, 0.92)));
        cnt.set(`বয়স ${num(Math.round(age))} বছর, হাড় ${num(n)}টা`);
      };
    },
  },

  'পেশি': {
    ctl: 'কনুই কতটা ভাঁজ', ends: ['হাত সোজা', 'পুরো ভাঁজ'], start: 0.4,
    say: (p) => p < 0.12 ? 'হাত সোজা করতে পেছনের ট্রাইসেপস পেশি সংকুচিত হয়ে টানছে, সামনের বাইসেপস ঢিলে।'
      : p < 0.7 ? 'পেশি শুধু টানতে পারে, ঠেলতে পারে না। তাই হাড় নড়াতে জোড়ায় জোড়ায় কাজ করে।'
      : 'বাইসেপস ছোট আর মোটা হয়ে ফুলে উঠেছে, হাতের নিচের অংশ টেনে তুলছে। ট্রাইসেপস এখন ঢিলে।',
    goals: [
      { ask: 'বাইসেপস দিয়ে ভার পুরো ওপরে তোলো।', at: [0.85, 1], yes: 'সংকুচিত হলে পেশি ছোট আর মোটা হয়, টেন্ডন হাড়কে টানে।' },
      { ask: 'হাত একদম সোজা করো। কোন পেশি টানছে?', at: [0, 0.1], yes: 'হাত সোজা করে পেছনের ট্রাইসেপস। এক পেশি টানলে তার জোড়া ঢিলে হয়।' },
    ],
    build(k) {
      const B = mat(BONE);
      k.rod(B, 0.07, 1.3, [0, 1.65, 0]);
      k.ball(B, 0.11, [0, 2.32, 0]); k.ball(B, 0.1, [0, 1.0, 0]);
      const fore = k.group(() => { k.rod(B, 0.05, 1.15, [0.575, 0, 0.04], [0, 0, Math.PI / 2]); k.rod(B, 0.04, 1.1, [0.55, -0.04, -0.04], [0, 0, Math.PI / 2]); k.ball(SKIN, 0.13, [1.2, 0, 0]); }, [0, 1.0, 0]);
      const wt = k.group(() => { k.rod('#4a4a56', 0.025, 0.5, [0, 0, 0], [Math.PI / 2, 0, 0]); for (const z of [-1, 1]) k.rod('#2a2a36', 0.13, 0.08, [0, 0, z * 0.22], [Math.PI / 2, 0, 0]); });
      const BI = mat('#c8404a', { roughness: 0.5 }), TR = mat('#a8303a', { roughness: 0.5 });
      const bi = k.ball(BI, 0.2, [0, 0, 0]), tri = k.ball(TR, 0.17, [0, 0, 0]);
      const tenB = k.tube('#f0e8d8', [[0, 0, 0], [0, 0, 0], [0, 0, 0]], 0.02), tenT = k.tube('#f0e8d8', [[0, 0, 0], [0, 0, 0], [0, 0, 0]], 0.02);
      const lb = k.text('বাইসেপস', 0.22, [0, 0, 0.4], '#ffd0d0'), lt = k.text('ট্রাইসেপস', 0.22, [-0.75, 1.6, 0.4], '#ffd0d0');
      const st = k.text('', 0.24, [0.4, 2.75, 0.3]);
      return (p) => {
        const a = lerp(-0.25, 2.2, p); fore.rotation.z = a;
        const hx = Math.cos(a) * 1.2, hy = 1.0 + Math.sin(a) * 1.2; wt.position.set(hx, hy, 0);
        const ins: V3 = [Math.cos(a) * 0.3, 1.0 + Math.sin(a) * 0.3, 0.08];
        const len = Math.hypot(ins[0] - 0.08, ins[1] - 2.1), c = ramp(p, 0, 1);
        bi.position.set(0.14, lerp(1.55, 1.7, c), 0.1); bi.scale.set(lerp(0.7, 1.35, c), lerp(2.6, 1.7, c), lerp(0.7, 1.2, c));
        k.bend(tenB, [[0.12, bi.position.y - bi.scale.y * 0.18, 0.1], [lerp(0.12, ins[0], 0.5), lerp(bi.position.y - 0.35, ins[1], 0.5), 0.1], ins], 0.02);
        tri.position.set(-0.13, lerp(1.7, 1.6, c), -0.02); tri.scale.set(lerp(1.3, 0.8, c), lerp(2.2, 2.8, c), lerp(1.1, 0.8, c));
        k.bend(tenT, [[-0.12, 1.25, -0.02], [-0.13, 1.05, -0.02], [-Math.cos(a) * 0.12, 1.0 - Math.sin(a) * 0.12, 0]], 0.02);
        BI.emissive.set('#ff2030'); BI.emissiveIntensity = c * 0.5; TR.emissive.set('#ff2030'); TR.emissiveIntensity = (1 - ramp(p, 0, 0.3)) * 0.5;
        lb.position.set(0.75, 1.65, 0.4); void len; void lt;
        st.set(p < 0.15 ? 'ট্রাইসেপস টানছে' : 'বাইসেপস টানছে');
      };
    },
  },

  'হৃৎপিণ্ড': {
    ctl: 'কতটা দৌড়াচ্ছ', ends: ['বিশ্রাম', 'জোরে দৌড়'], start: 0.4,
    say: (p) => p < 0.2 ? 'বিশ্রামে হৃৎপিণ্ড মিনিটে সত্তরবারের মতো ধুকপুক করে। চার প্রকোষ্ঠের ভালভ রক্তকে একদিকেই যেতে দেয়।'
      : p < 0.7 ? 'ডান দিক নীল রক্ত ফুসফুসে পাঠায়, বাঁ দিক অক্সিজেনভরা লাল রক্ত সারা শরীরে।'
      : 'জোরে দৌড়ালে পেশির বেশি অক্সিজেন লাগে। হৃৎপিণ্ড মিনিটে দেড়শোবারের বেশি পাম্প করছে!',
    goals: [
      { ask: 'দৌড়িয়ে হৃৎস্পন্দন মিনিটে দেড়শো পার করো।', at: [0.85, 1], yes: 'পরিশ্রমে পেশিতে বেশি রক্ত পৌঁছাতে হৃৎপিণ্ড দ্রুত আর জোরে পাম্প করে।' },
      { ask: 'বিশ্রামে হৃৎস্পন্দন কত, দেখো।', at: [0, 0.12], yes: 'বিশ্রামে বড়দের হৃৎস্পন্দন মিনিটে মোটামুটি ষাট থেকে একশো।' },
    ],
    build(k) {
      const RA = k.ball(mat('#5a6ad8'), 0.38, [-0.4, 1.75, 0]), RV = k.ball(mat('#4a5ac8'), 0.5, [-0.3, 1.05, 0]);
      const LA = k.ball(mat('#e05058'), 0.36, [0.42, 1.8, -0.05]), LV = k.ball(mat('#d0303a'), 0.55, [0.32, 1.05, 0]);
      [RV, LV].forEach((v) => v.scale.set(0.9, 1.1, 0.7)); [RA, LA].forEach((v) => v.scale.set(1, 0.9, 0.7));
      k.box('#f0d8d8', 0.06, 1.0, 0.4, [0.02, 1.15, 0.1]);
      k.tube('#d0303a', [[0.2, 1.5, 0], [0.25, 2.4, 0], [0.7, 2.6, 0], [1.0, 2.2, 0]], 0.13);
      k.tube('#4a5ac8', [[-0.15, 1.5, 0.1], [-0.2, 2.3, 0.1], [-0.7, 2.45, 0.1]], 0.11);
      k.tube('#4a5ac8', [[-0.45, 2.1, 0], [-0.5, 2.8, 0]], 0.1);
      const valves = [[-0.35, 1.42], [0.38, 1.42]].map(([x, y]) => k.group(() => { for (const s of [-1, 1]) k.box('#f8f0e0', 0.16, 0.02, 0.2, [s * 0.08, 0, 0]); }, [x!, y!, 0.42]));
      const flow = k.swarm('#ffffff', 30, 0.045, 'ball');
      const run = k.person({ shirt: '#f0b429', scale: 0.7 }, [2.0, 0, 0.4], -0.6);
      const bpm = k.text('', 0.3, [-1.6, 2.6, 0.3]);
      k.text('ডান', 0.22, [-0.95, 1.0, 0.4], '#c8d0ff'); k.text('বাঁ', 0.22, [0.95, 1.0, 0.4], '#ffd0d0');
      let ph = 0;
      return (p, t, dt) => {
        const rate = lerp(70, 165, p); ph += dt * rate / 60;
        const beat = fr(ph), atr = Math.max(0, Math.sin(beat * TAU * 2) * (beat < 0.25 ? 1 : 0)), ven = beat > 0.25 && beat < 0.6 ? Math.sin((beat - 0.25) / 0.35 * Math.PI) : 0;
        const sa = 1 - atr * 0.12, sv = 1 - ven * 0.15;
        RA.scale.set(sa, 0.9 * sa, 0.7 * sa); LA.scale.set(sa, 0.9 * sa, 0.7 * sa); RV.scale.set(0.9 * sv, 1.1 * sv, 0.7 * sv); LV.scale.set(0.9 * sv, 1.1 * sv, 0.7 * sv);
        valves.forEach((v) => { v.children.forEach((c, i) => { c.rotation.z = (i ? -1 : 1) * (beat < 0.25 ? 1.2 : 0); }); });
        for (let i = 0; i < 30; i++) {
          const left = i % 2 === 1, u = fr(ph * 0.5 + i / 30), x0 = left ? 0.42 : -0.4;
          const y = u < 0.4 ? lerp(1.8, 1.05, u / 0.4) : lerp(1.05, 2.4, (u - 0.4) / 0.6), x = u < 0.4 ? x0 : lerp(x0 * 0.6, left ? 0.25 : -0.2, (u - 0.4) / 0.6);
          flow.put(i, x, y, 0.45, 1); flow.tint(i, left ? '#ff6a6a' : '#8a9aff');
        }
        flow.done();
        bpm.set(`মিনিটে ${num(Math.round(rate))} বার`);
        run.position.y = p > 0.3 ? Math.abs(Math.sin(t * lerp(3, 10, p))) * 0.08 : 0; run.arms(p > 0.3 ? 0.6 : 0); run.mood(p > 0.85 ? -0.2 : 0.5);
      };
    },
  },

  'রক্ত': {
    ctl: 'কেটে যাওয়ার পর কত মিনিট', ends: ['এইমাত্র', 'দশ মিনিট'], start: 0.25,
    say: (p) => p < 0.15 ? 'চামড়া কেটে রক্তনালি ছিঁড়ে গেছে, রক্ত বেরোচ্ছে।'
      : p < 0.45 ? 'ছোট্ট অণুচক্রিকারা ছুটে এসে কাটা জায়গায় জমাট বাঁধছে, ফুটো বন্ধ করছে।'
      : p < 0.75 ? 'সুতোর মতো জালে লোহিত কণিকা আটকে গেছে। রক্ত জমাট বেঁধে পড়া বন্ধ!'
      : 'জমাট রক্ত শুকিয়ে মামড়ি হলো। শ্বেত কণিকা জীবাণু খেয়ে ফেলছে, নিচে নতুন চামড়া গজাবে।',
    goals: [
      { ask: 'রক্ত পড়া পুরো বন্ধ করো।', at: [0.6, 1], yes: 'অণুচক্রিকা আর সুতোর মতো জাল মিলে রক্ত জমাট বাঁধে, ক্ষত বন্ধ হয়।' },
      { ask: 'কাটার ঠিক পরের মুহূর্তে যাও।', at: [0, 0.08], yes: 'কাটার পরপরই রক্তনালি সরু হয়ে রক্ত পড়া কমাতে শুরু করে।' },
    ],
    build(k) {
      k.box('#e8b090', 3.6, 0.35, 1.2, [0, 1.45, 0]);
      k.box('#d89878', 3.6, 0.6, 1.2, [0, 0.98, 0]);
      const gapL = k.box('#e8b090', 0.01, 0.4, 1.21, [0, 1.45, 0]); gapL.visible = false;
      const cutM = mat('#8a1a20');
      const cut = k.box(cutM, 0.3, 0.5, 1.22, [0, 1.35, 0]);
      k.rod('#c03040', 0.15, 3.6, [0, 0.85, 0], [0, 0, Math.PI / 2]);
      const rbc = k.swarm('#d0303a', 30, 0.06, 'ball'); const plt = k.swarm('#f2d060', 16, 0.03, 'ball', { emissive: '#c0a020', emissiveIntensity: 0.4 });
      const wbc = k.swarm('#f4f4f8', 4, 0.09, 'ball'); const germ = k.swarm('#6ac04a', 6, 0.04, 'box');
      const fib = bunch(k, stickGeo(0.006, 4), mat('#f8e8c0'), 20);
      const scab = k.box('#5a2a1a', 0.5, 0.08, 1.25, [0, 1.65, 0]);
      const tag = k.text('', 0.24, [1.3, 2.3, 0.4]);
      return (p, t) => {
        const plug = ramp(p, 0.12, 0.45), net = ramp(p, 0.35, 0.7), sc = ramp(p, 0.72, 0.9);
        for (let i = 0; i < 30; i++) {
          const u = fr(t * 0.4 + i / 30), out = i < 12 && p < 0.55;
          const x = out ? (hash(i) - 0.5) * 0.25 : lerp(-1.7, 1.7, u), y = out ? lerp(1.0, 1.0 + 1.0 * (1 - plug), u) : 0.85 + (hash(i, 2) - 0.5) * 0.1;
          const stuck = i >= 24 && net > 0.3; rbc.put(i, stuck ? (hash(i) - 0.5) * 0.25 : x, stuck ? 1.25 + (i - 24) * 0.05 : y, 0.6, out && plug > 0.95 ? 0 : 1);
        }
        rbc.done();
        for (let i = 0; i < 16; i++) { const v = ramp(plug, i / 16 * 0.8, i / 16 * 0.8 + 0.2); plt.put(i, lerp(lerp(-1.6, 1.6, hash(i, 3)), (hash(i) - 0.5) * 0.25, v), lerp(0.85, 1.1 + (i % 5) * 0.08, v), 0.62, 1); }
        plt.done();
        for (let i = 0; i < 20; i++) fib.put(i, (hash(i, 4) - 0.5) * 0.3, 1.1 + hash(i, 5) * 0.45, 0.62, 1, net > 0.05 ? 0.35 * net : 0.0001, 1, 0, 0, (hash(i, 6) - 0.5) * 3);
        fib.done();
        scab.visible = sc > 0.05; scab.scale.set(1, Math.max(0.1, sc), 1); cutM.color.copy(mixc('#8a1a20', '#6a2a1a', sc));
        const eat = ramp(p, 0.75, 1);
        for (let i = 0; i < 4; i++) wbc.put(i, -0.4 + i * 0.25, lerp(0.85, 1.55, eat), 0.62, p > 0.7 ? 1 : 0); wbc.done();
        for (let i = 0; i < 6; i++) germ.put(i, (hash(i, 7) - 0.5) * 0.9, 1.6 + Math.sin(t * 2 + i) * 0.02, 0.62, p > 0.7 && i / 6 > eat ? 1 : 0); germ.done();
        tag.set(p < 0.12 ? 'রক্ত পড়ছে' : p < 0.6 ? 'জমাট বাঁধছে' : 'রক্ত পড়া বন্ধ');
        void cut;
      };
    },
  },

  'ফুসফুস': {
    ctl: 'মধ্যচ্ছদা কতটা নিচে টানো', ends: ['ওপরে ঢিলে', 'অনেক নিচে'], start: 0.4,
    say: (p) => p < 0.12 ? 'মধ্যচ্ছদা ওপরে উঠে বুকের খাঁচা ছোট করেছে। বাতাস বেরিয়ে গেছে, ফুসফুস চুপসে আছে।'
      : p < 0.7 ? 'মধ্যচ্ছদা নিচে নামলে বুকের ভেতরে জায়গা বাড়ে, বাইরের বাতাস নিজে থেকেই ঢুকে পড়ে।'
      : 'লম্বা শ্বাস! ফুসফুস বাতাসে ভরা। ছোট ছোট বায়ুথলিতে অক্সিজেন রক্তে মিশছে।',
    goals: [
      { ask: 'লম্বা শ্বাস নাও, ফুসফুস পুরো ভরো।', at: [0.85, 1], yes: 'মধ্যচ্ছদা নামলে বুকের ভেতরের চাপ কমে, বাতাস ঢুকে ফুসফুস ফোলে।' },
      { ask: 'পুরো শ্বাস ছেড়ে দাও।', at: [0, 0.1], yes: 'মধ্যচ্ছদা ঢিলে হয়ে ওপরে উঠলে বাতাস ঠেলে বেরিয়ে যায়।' },
    ],
    build(k) {
      k.lathe(glass('#e6f4ff', 0.22), [[0.06, 2.6], [0.25, 2.55], [0.75, 2.1], [0.9, 1.2], [0.92, 0.55], [0.9, 0.55], [0.88, 1.2], [0.73, 2.08], [0.24, 2.52], [0.06, 2.57]]);
      k.tube('#e8e0d0', [[0, 3.0, 0], [0, 2.3, 0], [0, 2.0, 0]], 0.05);
      k.tube('#e8e0d0', [[0, 2.0, 0], [-0.3, 1.85, 0]], 0.035); k.tube('#e8e0d0', [[0, 2.0, 0], [0.3, 1.85, 0]], 0.035);
      const LM = mat('#f08a98', { roughness: 0.5 });
      const lungs = [-1, 1].map((s) => k.ball(LM, 0.35, [s * 0.38, 1.45, 0]));
      const dia = k.ball(mat('#c04a5a'), 0.9, [0, 0.55, 0]);
      const handle = k.group(() => { k.rod('#6a6a76', 0.03, 0.5, [0, -0.25, 0]); k.ball('#6a6a76', 0.08, [0, -0.52, 0]); });
      const air = k.swarm('#bfe6ff', 16, 0.04, 'ball', { emissive: '#4fb0ff', emissiveIntensity: 0.5 });
      k.text('মধ্যচ্ছদা', 0.22, [1.35, 0.4, 0.3], '#ffd0d8'); k.text('ফুসফুস', 0.22, [-1.35, 1.6, 0.3], '#ffd0d8');
      const tag = k.text('', 0.26, [0, 3.35, 0.3]);
      let last = 0.4, flowV = 0;
      return (p, t, dt) => {
        const dy = lerp(0.15, -0.35, p); dia.position.y = 0.55 + dy; dia.scale.set(1, lerp(0.22, 0.06, p), 1);
        handle.position.y = 0.55 + dy - 0.05;
        const inf = lerp(0.55, 1.35, p); lungs.forEach((l) => l.scale.set(inf * 0.85, inf * 1.2, inf * 0.8));
        flowV = lerp(flowV, (p - last) / Math.max(dt, 0.001), 0.2); last = p;
        for (let i = 0; i < 16; i++) { const u = fr(t * 0.6 + i / 16), down = p > 0.7; air.put(i, (hash(i) - 0.5) * 0.06, down ? lerp(3.1, 1.9, u) : lerp(1.9, 3.1, u), 0.05, p > 0.7 || p < 0.12 ? 1 : 0); }
        air.done();
        tag.set(p > 0.7 ? 'শ্বাস নেওয়া' : p < 0.12 ? 'শ্বাস ছাড়া' : 'আধা ভরা');
      };
    },
  },

  'পাচনতন্ত্র': {
    ctl: 'খাওয়ার পর কত ঘণ্টা', ends: ['প্রথম কামড়', 'এক দিন'], start: 0,
    say: (p) => p < 0.04 ? 'মুখে দাঁত খাবার চিবায়, লালা নরম করে। তারপর গিলে ফেলা।'
      : p < 0.1 ? 'খাদ্যনালির পেশি ঢেউয়ের মতো চেপে খাবার পাকস্থলীতে নামায়।'
      : p < 0.4 ? 'পাকস্থলী এসিড আর রস দিয়ে খাবার কয়েক ঘণ্টা ধরে মন্থন করে।'
      : p < 0.7 ? 'ক্ষুদ্রান্ত্রে খাবার ভেঙে পুষ্টি হয়। দেয়ালের লাখো আঙুলের মতো ভিলাই তা রক্তে শুষে নেয়।'
      : 'বৃহদান্ত্র বাকি পানি শুষে নেয়। না-হজম হওয়া অংশ মল হয়ে বেরিয়ে যায়।',
    goals: [
      { ask: 'খাবারকে সেখানে নাও, যেখানে পুষ্টি রক্তে শোষিত হয়।', at: [0.42, 0.68], yes: 'ক্ষুদ্রান্ত্রের ভিলাই পুষ্টি শুষে রক্তে পাঠায়।' },
      { ask: 'খাবার যেখানে এসিডে মন্থন হয়, সেখানে থামো।', at: [0.12, 0.38], yes: 'পাকস্থলীর এসিড জীবাণু মারে আর খাবার ভাঙতে শুরু করে।' },
    ],
    build(k) {
      const path: V3[] = [[0, 3.0, 0], [0, 2.4, 0], [0.05, 1.95, 0], [0.35, 1.7, 0], [0.4, 1.35, 0], [0.0, 1.2, 0], [-0.4, 1.05, 0], [0.4, 0.9, 0], [-0.4, 0.75, 0], [0.3, 0.6, 0], [0.8, 0.6, 0], [0.85, 1.4, 0], [-0.85, 1.45, 0], [-0.85, 0.5, 0], [-0.3, 0.25, 0], [-0.1, 0.05, 0]];
      k.ball(SKIN, 0.32, [0, 3.2, -0.1]).scale.set(1, 1.1, 0.9);
      k.tube('#e8a0a0', path.slice(0, 3), 0.06);
      const stom = k.ball(mat('#e07a80'), 0.35, [0.3, 1.6, 0]); stom.scale.set(1.2, 0.9, 0.6);
      k.tube('#f0b0a0', path.slice(4, 11), 0.06);
      k.tube('#c08070', path.slice(10, 16), 0.12);
      const vil = k.group(() => { k.disc('#f0c0b0', 0.42, [0, 0, 0], [0, 0, 0]); for (let i = 0; i < 9; i++) { k.rod('#f08a8a', 0.035, 0.25, [-0.32 + i * 0.08, -0.05, 0.02]); k.ball('#f08a8a', 0.04, [-0.32 + i * 0.08, 0.08, 0.02]); } }, [1.8, 1.0, 0.2]);
      k.text('ভিলাই', 0.22, [1.8, 1.55, 0.3], '#ffd0d0');
      const food = k.ball('#a07a40', 0.14, [0, 0, 0.1]);
      const nut = k.swarm('#ffd04a', 12, 0.025, 'ball', { emissive: '#ffb020', emissiveIntensity: 0.8 });
      const org = k.text('', 0.32, [-1.5, 2.8, 0.3], '#ffffff');
      const hrs = k.text('', 0.3, [-1.5, 2.4, 0.3], '#ffe7a0');
      const segT = [0, 0.04, 0.1, 0.4, 0.7, 1];
      const idx = [0, 2, 4, 10, 15];
      return (p, t) => {
        let a = 0; while (a < 4 && p > segT[a + 1]!) a++;
        const f = (p - segT[a]!) / (segT[a + 1]! - segT[a]!), i0 = idx[a]!, i1 = idx[Math.min(4, a + 1)]!;
        const pos = i0 === i1 ? i0 : lerp(i0, i1, a === 2 ? (f > 0.9 ? (f - 0.9) * 10 : 0) : f);
        const j = Math.min(path.length - 2, Math.floor(pos)), q = path[j]!, r = path[j + 1]!, g = pos - j;
        food.position.set(lerp(q[0], r[0], g) + (a === 2 ? Math.sin(t * 4) * 0.08 : 0), lerp(q[1], r[1], g), 0.12);
        food.scale.setScalar(lerp(1, 0.5, ramp(p, 0.1, 0.9)));
        org.set(['মুখ', 'খাদ্যনালি', 'পাকস্থলী', 'ক্ষুদ্রান্ত্র', 'বৃহদান্ত্র'][a]!);
        hrs.set(`${num(Math.round(p * 24))} ঘণ্টা`);
        for (let i = 0; i < 12; i++) { const u = fr(t * 0.6 + i / 12); nut.put(i, 1.8 + (i % 9 - 4) * 0.08, 0.95 + u * 0.4, 0.25, a === 3 ? 1 - u : 0); }
        nut.done(); vil.scale.setScalar(a === 3 ? 1.1 : 0.9);
      };
    },
  },

  'মস্তিষ্ক': {
    ctl: 'এখন কী করছ', ends: ['ভাবছি', 'ভারসাম্য রাখছি'], steps: 4, start: 0,
    say: (p) => pick(p, [
      'অঙ্ক কষছ, কথা বলছ, সিদ্ধান্ত নিচ্ছ: কপালের পেছনের সামনের অংশ এখন সবচেয়ে ব্যস্ত।',
      'ছবি দেখছ। চোখের বার্তা যায় মস্তিষ্কের একদম পেছনের অংশে, সেখানেই ছবি বোঝা হয়।',
      'গান শুনছ। কানের পাশের অংশে শব্দ বোঝা হয়।',
      'এক পায়ে দাঁড়িয়ে আছ! মাথার নিচে-পেছনের ছোট মস্তিষ্ক শরীরের ভারসাম্য সামলাচ্ছে।',
    ]),
    goals: [
      { ask: 'মস্তিষ্কের যে অংশ ছবি দেখে বোঝে, সেটা জ্বালাও।', at: [0.28, 0.4], yes: 'চোখ দেখে, কিন্তু ছবি চেনে মস্তিষ্কের পেছনের অংশ।' },
      { ask: 'ছোট মস্তিষ্ককে কাজে লাগাও।', at: [0.95, 1], yes: 'ছোট মস্তিষ্ক হাঁটা, দৌড়ানো, সাইকেল চালানোর ভারসাম্য রাখে।' },
    ],
    build(k) {
      k.ball(mat(SKIN, { transparent: true, opacity: 0.25, depthWrite: false }), 1.05, [0, 1.55, 0]).scale.set(1.1, 1.05, 0.95);
      const lobe = (c: string, pos: V3, s: V3) => { const m = mat(c, { roughness: 0.7 }); const b = k.ball(m, 0.5, pos); b.scale.set(...s); return m; };
      const M = [lobe('#e8a0a8', [0.42, 1.8, 0], [1.1, 1, 1]), lobe('#d8a0b8', [-0.55, 1.7, 0], [0.8, 0.9, 1]), lobe('#e0b0a0', [0.05, 1.32, 0.15], [1.2, 0.6, 0.95]), lobe('#c890a0', [-0.5, 1.05, 0], [0.6, 0.35, 0.8])];
      k.rod('#d8a0a0', 0.1, 0.5, [-0.15, 0.85, 0]);
      const eye = k.ball('#ffffff', 0.1, [0.95, 1.55, 0.35]), ear = k.ball(SKIN, 0.12, [0.0, 1.4, 0.95]);
      const glowB = k.swarm('#ffe08a', 20, 0.04, 'ball', { emissive: '#ffb020', emissiveIntensity: 1 });
      const names = ['চিন্তা আর কথা', 'দেখা', 'শোনা', 'ভারসাম্য'];
      const lab = k.text('', 0.3, [0, 2.95, 0.4], '#ffe7a0');
      const C: V3[] = [[0.6, 1.9, 0.4], [-0.75, 1.75, 0.4], [0.05, 1.32, 0.6], [-0.55, 1.0, 0.4]];
      return (p, t) => {
        const m = Math.round(p * 3);
        M.forEach((mm, i) => { mm.emissive.set('#ffb030'); mm.emissiveIntensity = i === m ? 0.55 + Math.sin(t * 5) * 0.15 : 0; });
        lab.set(names[m]!);
        for (let i = 0; i < 20; i++) { const c = C[m]!, a = i / 20 * TAU + t; glowB.put(i, c[0] + Math.cos(a) * 0.3 * hash(i), c[1] + Math.sin(a) * 0.25 * hash(i, 2), c[2], 1); }
        glowB.done();
        eye.scale.setScalar(m === 1 ? 1.3 : 1); ear.scale.setScalar(m === 2 ? 1.3 : 1);
      };
    },
  },

  'স্নায়ু': {
    ctl: 'হাত মোমবাতির কত কাছে', ends: ['দূরে', 'আগুন ছুঁই ছুঁই'], start: 0.3,
    say: (p) => p < 0.3 ? 'হাত দূরে, আঙুলের ত্বকের স্নায়ু শুধু হালকা উষ্ণতা টের পাচ্ছে।'
      : p < 0.75 ? 'গরম বাড়ছে। স্নায়ু বিদ্যুতের মতো বার্তা পাঠাচ্ছে সুষুম্নাকাণ্ডে।'
      : 'ভাবার আগেই হাত সরে গেল! সুষুম্নাকাণ্ড নিজেই পেশিকে হুকুম দেয়। এটাই প্রতিবর্ত ক্রিয়া, ব্যথা টের পাওয়ার আগেই।',
    goals: [
      { ask: 'হাত এত কাছে নাও, যাতে নিজে থেকেই ঝটকা দিয়ে সরে যায়।', at: [0.78, 1], yes: 'প্রতিবর্ত ক্রিয়ায় বার্তা মস্তিষ্ক পর্যন্ত না গিয়ে সুষুম্নাকাণ্ড থেকেই ফেরে, তাই এত দ্রুত।' },
      { ask: 'হাত দূরে রাখো, নিরাপদে।', at: [0, 0.2], yes: 'দূরে থাকলে স্নায়ুর বার্তা হালকা, কোনো বিপদ সংকেত নেই।' },
    ],
    build(k) {
      k.rod('#f4ecd8', 0.08, 0.5, [1.5, 0.25, 0]);
      const fl = k.cone(glow('#ffb020'), 0.07, 0.25, [1.5, 0.62, 0]);
      const arm = k.group(() => { k.rod(SKIN, 0.1, 1.4, [0.7, 0, 0], [0, 0, Math.PI / 2]); k.ball(SKIN, 0.14, [1.45, 0, 0]).scale.set(1.2, 0.6, 0.9); });
      const cord = k.rod('#f2c040', 0.09, 2.2, [-1.4, 1.3, 0]);
      k.text('সুষুম্নাকাণ্ড', 0.22, [-1.4, 2.65, 0.3], '#ffe7a0');
      const nIn = k.tube('#7fd8ff', [[0, 0, 0], [0, 0, 0], [0, 0, 0]], 0.02), nOut = k.tube('#ff8a8a', [[0, 0, 0], [0, 0, 0], [0, 0, 0]], 0.02);
      const toBrain = k.tube('#c8c8ff', [[-1.4, 1.3, 0.12], [-1.4, 2.3, 0.12], [-1.4, 3.0, 0.12]], 0.015);
      const sIn = k.swarm('#7fd8ff', 6, 0.05, 'ball', { emissive: '#3fb0ff', emissiveIntensity: 1 });
      const sOut = k.swarm('#ff8a8a', 6, 0.05, 'ball', { emissive: '#ff4040', emissiveIntensity: 1 });
      const ouch = k.text('', 0.28, [0.3, 2.4, 0.4], '#ffd0d0');
      return (p, t) => {
        const near = lerp(1.6, 0.7, p), jerk = p > 0.78;
        const y = jerk ? 1.2 + Math.abs(Math.sin(t * 2)) * 0.05 : near;
        arm.position.set(-0.1, y, 0); fl.scale.set(1, 1 + Math.sin(t * 12) * 0.1, 1);
        const hand: V3 = [1.35, y, 0.1], hi: V3 = [-1.4, 1.0, 0.1], ho: V3 = [-1.4, 0.8, 0.1];
        k.bend(nIn, [hand, [0.2, y + 0.05, 0.1], hi], 0.02); k.bend(nOut, [ho, [0.2, y - 0.08, 0.1], [0.5, y, 0.1]], 0.02);
        const heat = ramp(p, 0.2, 0.75);
        for (let i = 0; i < 6; i++) { const u = fr(t * lerp(0.3, 1.5, heat) + i / 6); sIn.put(i, lerp(hand[0], hi[0], u), lerp(hand[1], hi[1], u), 0.12, heat > 0.05 ? 0.6 + heat : 0); sOut.put(i, lerp(ho[0], 0.5, u), lerp(ho[1], y, u), 0.12, jerk ? 1.2 : 0); }
        sIn.done(); sOut.done();
        ouch.set(jerk ? 'উফ! এখন ব্যথা টের পেলাম' : ''); ouch.visible = jerk; void toBrain; void cord;
      };
    },
  },

  'চোখ': {
    ctl: 'চারপাশে কত আলো', ends: ['আবছা অন্ধকার', 'চোখধাঁধানো রোদ'], start: 0.45,
    say: (p) => p < 0.15 ? 'অন্ধকারে মণি বড় হয়ে গেছে, যাতে অল্প আলোও বেশি করে ভেতরে ঢোকে।'
      : p < 0.7 ? 'আলো লেন্স দিয়ে বেঁকে চোখের পেছনের পর্দায় পড়ে। ছবি সেখানে উল্টো হয়ে পড়ে, মস্তিষ্ক সোজা করে বোঝে।'
      : 'কড়া আলোয় মণি ছোট্ট বিন্দু! বেশি আলো ঢুকে পর্দার ক্ষতি যেন না করে।',
    goals: [
      { ask: 'মণিকে সবচেয়ে ছোট করো।', at: [0.85, 1], yes: 'কড়া আলোয় চোখের রঙিন অংশ আইরিস মণিকে ছোট করে দেয়।' },
      { ask: 'মণিকে সবচেয়ে বড় করো।', at: [0, 0.12], yes: 'অন্ধকারে মণি বড় হয়, তাই কিছুক্ষণ পর অন্ধকারেও দেখা যায়।' },
    ],
    build(k) {
      k.ball(mat('#f4f4f4', { roughness: 0.3 }), 0.8, [0, 1.4, 0]);
      const iris = k.disc('#5a7ab0', 0.34, [0.0, 1.4, 0.79], [0, 0, 0]);
      const pupil = k.disc('#0a0a10', 0.3, [0.0, 1.4, 0.8], [0, 0, 0]);
      k.ball(glass('#e8f4ff', 0.35), 0.28, [0, 1.4, 0.82]).scale.set(1, 1, 0.3);
      const side = k.group(() => {
        k.ring('#e8e8e8', 0.6, 0.03, [0, 0, 0], [0, 0, 0]);
        k.ball(glass('#cfe8ff', 0.6), 0.2, [0.5, 0, 0]).scale.set(0.45, 1, 1);
        k.ring('#e05a6a', 0.58, 0.035, [0, 0, 0], [0, 0, 0], Math.PI * 0.7).rotation.z = Math.PI * 0.65;
      }, [2.1, 1.4, 0]);
      const tree = k.group(() => { k.rod('#7a5232', 0.04, 0.4, [0, 0.2, 0]); k.ball('#3f9a4a', 0.18, [0, 0.5, 0]); }, [3.6, 1.35, 0]);
      const img = k.group(() => { k.rod('#7a5232', 0.02, 0.18, [0, -0.09, 0]); k.ball('#3f9a4a', 0.08, [0, -0.22, 0]); }, [1.55, 1.4, 0.05]);
      const rays = [0, 1].map(() => k.tube('#fff2a0', [[0, 0, 0], [0, 0, 0], [0, 0, 0]], 0.012));
      k.text('পর্দা', 0.22, [1.5, 2.2, 0.3], '#ffd0d0'); k.text('মণি', 0.22, [0, 2.4, 0.3], '#ffffff');
      const sunG = k.ball(glow('#ffe48a'), 0.3, [-1.6, 2.5, -0.5]);
      return (p) => {
        const r = lerp(0.3, 0.07, ramp(p, 0, 0.95)); pupil.scale.setScalar(r / 0.3); iris.scale.setScalar(1);
        sunG.scale.setScalar(lerp(0.3, 1.3, p));
        k.bend(rays[0]!, [[3.6, 1.85, 0], [2.6, 1.4, 0], [1.55, 1.0, 0.05]], 0.012);
        k.bend(rays[1]!, [[3.6, 1.35, 0], [2.6, 1.4, 0], [1.55, 1.42, 0.05]], 0.012);
        img.scale.setScalar(1); void tree; void side;
      };
    },
  },

  'কান': {
    ctl: 'শব্দ কত সরু', ends: ['মোটা গমগমে', 'সরু তীক্ষ্ণ'], start: 0.45,
    say: (p) => p < 0.25 ? 'মোটা শব্দের ঢেউ ধীরে কাঁপে। শামুকের মতো প্যাঁচানো কক্লিয়ার একদম ভেতরের দিক কাঁপছে।'
      : p < 0.7 ? 'কানের পর্দা কাঁপে, তিনটা ছোট্ট হাড় সেই কাঁপুনি কক্লিয়ায় পৌঁছায়।'
      : 'সরু শব্দে কক্লিয়ার মুখের কাছের অংশ কাঁপে। কোথায় কাঁপছে, তা দেখেই মস্তিষ্ক বোঝে শব্দ কত সরু।',
    goals: [
      { ask: 'কক্লিয়ার মুখের কাছের অংশ কাঁপাও।', at: [0.85, 1], yes: 'সরু শব্দ কক্লিয়ার গোড়ায়, মোটা শব্দ শেষ মাথায় সাড়া জাগায়।' },
      { ask: 'এবার কক্লিয়ার একদম ভেতরের শেষ মাথা কাঁপাও।', at: [0, 0.15], yes: 'মোটা গমগমে শব্দ কক্লিয়ার একদম ভেতরে গিয়ে কাঁপায়।' },
    ],
    build(k) {
      const src = k.group(() => { k.box('#3a3a46', 0.4, 0.6, 0.3, [0, 0, 0]); k.disc('#1a1a22', 0.15, [0, 0.05, 0.16], [0, 0, 0]); }, [-2.2, 1.4, 0]);
      const waves = Array.from({ length: 6 }, () => k.ring('#ffe08a', 0.2, 0.012, [0, 0, 0], [0, Math.PI / 2, 0]));
      const drum = k.disc('#f0c0a0', 0.22, [-0.6, 1.4, 0], [0, Math.PI / 2, 0]);
      const bones = [k.ball(BONE, 0.07, [-0.45, 1.45, 0]), k.ball(BONE, 0.06, [-0.32, 1.4, 0]), k.ball(BONE, 0.05, [-0.2, 1.38, 0])];
      const N = 24, pts: V3[] = [];
      for (let i = 0; i < N; i++) { const a = i / N * TAU * 1.4, r = lerp(0.6, 0.15, i / N); pts.push([0.6 + Math.cos(a + Math.PI) * r, 1.4 + Math.sin(a + Math.PI) * r, 0]); }
      k.tube('#f0d0b0', pts, 0.07);
      const hair = k.swarm('#ff7a4a', N, 0.06, 'ball', { emissive: '#ff4020', emissiveIntensity: 0.8 });
      k.text('কক্লিয়া', 0.22, [0.6, 2.3, 0.3], '#ffe7c0'); k.text('কানের পর্দা', 0.22, [-0.6, 0.85, 0.3], '#ffe7c0');
      const hz = k.text('', 0.26, [-2.2, 2.2, 0.3]);
      return (p, t) => {
        const f = lerp(1.5, 9, p);
        waves.forEach((w, i) => { const u = fr(t * 0.5 + i / 6); w.position.set(lerp(-2.0, -0.7, u), 1.4, 0); w.scale.setScalar(lerp(0.6, 1.6, u)); });
        drum.position.x = -0.6 + Math.sin(t * f) * 0.02; bones.forEach((b, i) => { b.position.y = [1.45, 1.4, 1.38][i]! + Math.sin(t * f + i) * 0.01; });
        const peak = lerp(N - 2, 1, p);
        for (let i = 0; i < N; i++) { const a = Math.exp(-((i - peak) ** 2) / 6), q = pts[i]!; hair.put(i, q[0], q[1], 0.08, a > 0.05 ? 0.4 + a * (0.8 + Math.sin(t * f * 2) * 0.3) : 0); }
        hair.done();
        hz.set(p < 0.3 ? 'মোটা শব্দ' : p > 0.7 ? 'সরু শব্দ' : 'মাঝারি শব্দ'); void src;
      };
    },
  },

  'জিভ': {
    ctl: 'নাক কতটা চেপে বন্ধ', ends: ['খোলা নাক', 'পুরো বন্ধ'], start: 0.3,
    say: (p) => p < 0.15 ? 'আম খাচ্ছ। জিভ টের পায় মিষ্টি, আর গন্ধের অণু মুখের পেছন দিয়ে নাকে যায়। দুটো মিলে আমের স্বাদ!'
      : p < 0.8 ? 'নাক চেপে ধরলে গন্ধ কম যায়। স্বাদ ফিকে হয়ে আসছে।'
      : 'নাক বন্ধ হলে জিভ শুধু মিষ্টিটুকু টের পায়, আমের আসল স্বাদ প্রায় হারিয়ে যায়। তাই সর্দিতে খাবার পানসে লাগে!',
    goals: [
      { ask: 'নাক পুরো বন্ধ করো। আমের স্বাদ কেমন লাগে?', at: [0.85, 1], yes: 'আমরা যাকে স্বাদ বলি, তার বড় অংশ আসলে নাকের গন্ধ।' },
      { ask: 'নাক খোলা রেখে পুরো স্বাদ নাও।', at: [0, 0.1], yes: 'জিভ চেনে মিষ্টি, টক, নোনতা, তেতো আর উমামি। বাকিটা গন্ধ।' },
    ],
    build(k) {
      k.ball(SKIN, 1.0, [0, 1.6, -0.2]).scale.set(1, 1.1, 0.9);
      face(k, [0, 1.6, -0.2], 1.0); k.ball('#7a2a2a', 0.3, [0.5, 1.06, 0.45]).scale.set(1.3, 0.55, 0.6);
      k.ball(SKIN, 0.16, [0.4, 1.5, 0.74]).scale.set(0.9, 1.3, 0.9);
      const tongue = k.ball('#e86a7a', 0.35, [0.55, 1.05, 0.55]); tongue.scale.set(1.3, 0.3, 0.8);
      const bud = k.swarm('#ffb0c0', 14, 0.03, 'ball');
      for (let i = 0; i < 14; i++) bud.put(i, 0.2 + (i % 7) * 0.1, 1.13, 0.45 + Math.floor(i / 7) * 0.15, 1); bud.done();
      const mango = k.ball('#f2b430', 0.16, [0.9, 1.15, 0.6]); mango.scale.set(1, 1.3, 0.9);
      const hand = k.group(() => { k.ball(SKIN, 0.13, [0, 0, 0]).scale.set(1.3, 0.8, 0.8); k.rod(SKIN, 0.08, 0.8, [0.4, -0.3, 0], [0, 0, 0.8]); }, [1.2, 1.75, 0.6]);
      const mol = k.swarm('#ffd04a', 16, 0.035, 'ball', { emissive: '#ffb020', emissiveIntensity: 0.8 });
      const bar1 = k.bar('#f2b430', 0.3, 1.4, [-1.6, 0.5, 0.4], ''), bar2 = k.bar('#f06a8a', 0.3, 1.4, [-2.1, 0.5, 0.4], '');
      k.text('গন্ধ', 0.22, [-1.6, 2.15, 0.4], '#ffe7a0'); k.text('মিষ্টি', 0.22, [-2.1, 2.15, 0.4], '#ffd0e0');
      return (p, t) => {
        hand.position.set(lerp(1.8, 0.62, ramp(p, 0, 0.6)), 1.5, 0.85); hand.visible = p > 0.03;
        const pass = 1 - ramp(p, 0.05, 0.9);
        for (let i = 0; i < 16; i++) { const u = fr(t * 0.4 + i / 16); mol.put(i, lerp(0.7, 0.75, u) - Math.sin(u * Math.PI) * 0.5, lerp(1.1, 1.7, u), lerp(0.5, 0.3, u), i / 16 < pass ? 1 : 0); }
        mol.done(); bar1.set(pass); bar2.set(0.85); void mango;
      };
    },
  },

  'ত্বক': {
    ctl: 'বাইরে কত গরম', ends: ['খুব ঠান্ডা', 'খুব গরম'], start: 0.5,
    say: (p) => p < 0.2 ? 'ঠান্ডায় লোমের গোড়ার পেশি টান দিয়ে লোম খাড়া করেছে: গায়ে কাঁটা! রক্তনালি সরু হয়ে তাপ ধরে রাখছে।'
      : p < 0.7 ? 'ত্বকের তিন স্তর: ওপরে বহিঃত্বক, নিচে অন্তঃত্বকে রক্তনালি, ঘামগ্রন্থি, লোমের গোড়া, আর তার নিচে চর্বি।'
      : 'গরমে রক্তনালি চওড়া হয়ে ত্বক লালচে, ঘামগ্রন্থি ঘাম বের করছে। ঘাম শুকিয়ে শরীর ঠান্ডা হয়।',
    goals: [
      { ask: 'ত্বককে ঘামতে দাও।', at: [0.82, 1], yes: 'ঘাম বাষ্প হতে তাপ লাগে, সেই তাপ ত্বক থেকে যায়, তাই শরীর ঠান্ডা হয়।' },
      { ask: 'গায়ে কাঁটা দেওয়াও।', at: [0, 0.15], yes: 'লোম খাড়া হলে ত্বকের ওপর বাতাসের পাতলা স্তর আটকে থাকে, একটু উষ্ণ রাখে।' },
    ],
    build(k) {
      const EP = mat('#e8b898'); k.box(EP, 3.6, 0.3, 1.0, [0, 2.0, 0]);
      k.box('#f0c8b0', 3.6, 1.0, 1.0, [0, 1.35, 0]); k.box('#f6e6a0', 3.6, 0.5, 1.0, [0, 0.6, 0]);
      const vessel = k.rod(mat(RED), 0.07, 3.6, [0, 1.15, 0.45], [0, 0, Math.PI / 2]);
      const hairs = [-1.0, 0.0, 1.0].map((x) => k.group(() => { k.ball('#c09070', 0.1, [0, 0, 0]).scale.set(0.8, 1.4, 0.8); k.rod('#3a2a1a', 0.02, 1.2, [0, 0.6, 0]); }, [x, 1.25, 0.5]));
      const glands = [-0.5, 0.5].map((x) => k.group(() => { k.ball('#a0c8e8', 0.12, [0, 0, 0]); k.tube('#a0c8e8', [[0, 0.1, 0], [0.05, 0.5, 0], [0, 0.9, 0]], 0.025); }, [x, 1.1, 0.5]));
      const sweat = k.swarm('#bfe6fb', 10, 0.05, 'drop', { transparent: true, opacity: 0.9 });
      const vap = k.swarm('#ffffff', 10, 0.04, 'ball', { transparent: true, opacity: 0.5 });
      k.text('বহিঃত্বক', 0.22, [-2.25, 2.0, 0.5], '#ffe0c0'); k.text('অন্তঃত্বক', 0.22, [-2.3, 1.35, 0.5], '#ffe0c0'); k.text('চর্বি', 0.22, [-2.2, 0.6, 0.5], '#fff0b0');
      const th = thermo(k, [2.2, 0.3, 0.3], 1.4);
      return (p, t) => {
        const cold = 1 - ramp(p, 0.05, 0.25), hot = ramp(p, 0.65, 0.9);
        hairs.forEach((h) => { h.rotation.z = lerp(1.1, 0, cold); });
        vessel.scale.set(lerp(0.5, 1.8, ramp(p, 0, 1)), 1, lerp(0.5, 1.8, ramp(p, 0, 1)));
        EP.color.copy(mixc(mixc('#d8b0a0', '#e8b898', ramp(p, 0, 0.4)), '#f0a088', hot));
        for (let i = 0; i < 10; i++) { const g = glands[i % 2]!, u = fr(t * 0.5 + i / 10); sweat.put(i, g.position.x + (i % 3 - 1) * 0.08, 2.18 + u * 0.15, 0.5, hot > 0.1 ? hot : 0); vap.put(i, g.position.x + (i % 3 - 1) * 0.1, 2.35 + u * 0.6, 0.5, hot > 0.3 ? (1 - u) : 0); }
        sweat.done(); vap.done(); th.set(p);
      };
    },
  },

  'দাঁত': {
    ctl: 'বয়স', ends: ['জন্ম', 'বিশ বছর'], start: 0,
    say: (p) => p < 0.03 ? 'জন্মের সময় মাড়িতে দাঁত দেখা যায় না, যদিও ভেতরে দাঁতের কুঁড়ি তৈরি।'
      : p < 0.27 ? 'ছয় মাস বয়স থেকে দুধদাঁত ওঠে। তিন বছরে বিশটা দুধদাঁত সম্পূর্ণ।'
      : p < 0.68 ? 'ছয় বছর থেকে দুধদাঁত পড়ে, নিচ থেকে বড় স্থায়ী দাঁত ঠেলে উঠছে।'
      : 'বড়দের স্থায়ী দাঁত বত্রিশটা, শেষের চারটা আক্কেলদাঁত ওঠে আঠারো বছরের পরে। এগুলো আর গজাবে না, যত্ন করো!',
    goals: [
      { ask: 'বিশটা দুধদাঁতই যে বয়সে মুখে, সেখানে যাও।', at: [0.15, 0.28], yes: 'তিন থেকে ছয় বছর বয়সে মুখে বিশটা দুধদাঁত থাকে।' },
      { ask: 'বত্রিশটা স্থায়ী দাঁত ওঠাও।', at: [0.92, 1], yes: 'আক্কেলদাঁতসহ বড়দের বত্রিশটা দাঁত। একবার পড়লে আর ওঠে না।' },
    ],
    build(k) {
      k.ball(mat('#e89098'), 1.3, [0, 0.9, -0.2]).scale.set(1.2, 0.25, 1);
      const teeth: Mesh[] = [];
      for (let i = 0; i < 16; i++) { const a = lerp(-1.35, 1.35, i / 15); teeth.push(k.box(mat('#f8f6ee', { roughness: 0.3 }), 0.17, 0.26, 0.17, [Math.sin(a) * 1.25, 1.15, Math.cos(a) * 0.95 - 0.2])); teeth[i]!.rotation.y = a; }
      const cnt = k.text('', 0.3, [0, 2.2, 0.4]), age = k.text('', 0.26, [0, 1.85, 0.4], '#ffe7a0');
      const W = new Color('#f8f6ee'), M = new Color('#fff4e0');
      return (p) => {
        const y = p * 20;
        const milk = y < 0.5 ? 0 : y < 3 ? Math.round(lerp(0, 20, (y - 0.5) / 2.5)) : y < 6 ? 20 : Math.max(0, Math.round(lerp(20, 0, (y - 6) / 6.5)));
        const perm = y < 6 ? 0 : y < 13 ? Math.round(lerp(4, 28, (y - 6) / 7)) : y < 17.5 ? 28 : Math.min(32, Math.round(lerp(28, 32, (y - 17.5) / 2)));
        const top = Math.round(milk / 2), topP = Math.round(perm / 2);
        teeth.forEach((tt, i) => {
          const mid = Math.abs(i - 7.5), rank = Math.floor(mid);
          const isPerm = perm > 0 && rank < topP / 2 + 0.01, isMilk = !isPerm && milk > 0 && rank < top / 2 + 0.01 && rank < 5;
          const s = isPerm ? (i === 0 || i === 15 ? (perm > 28 ? 1.05 : 0) : 1.1) : isMilk ? 0.75 : 0;
          tt.visible = s > 0; tt.scale.set(Math.max(0.01, s), Math.max(0.01, s), Math.max(0.01, s));
          (tt.material as MeshStandardMaterial).color.copy(isPerm ? W : M);
        });
        cnt.set(`দুধদাঁত ${num(milk)}টা, স্থায়ী দাঁত ${num(perm)}টা`); age.set(`বয়স ${num(Math.round(y))} বছর`);
      };
    },
  },

  'কিডনি': {
    ctl: 'সারাদিনে কত পানি খেলে', ends: ['খুব কম', 'অনেক'], start: 0.4,
    say: (p) => p < 0.2 ? 'পানি কম খেলে কিডনি শরীরের পানি ধরে রাখে। প্রস্রাব কম আর গাঢ় হলুদ।'
      : p < 0.7 ? 'কিডনি রক্ত ছেঁকে বর্জ্য আলাদা করে। দরকারি পানি আর লবণ রক্তে ফিরিয়ে দেয়।'
      : 'যথেষ্ট পানি খেলে বর্জ্য সহজে ধুয়ে যায়, প্রস্রাব হালকা রঙের। কিডনিও ভালো থাকে।',
    goals: [
      { ask: 'যথেষ্ট পানি খেয়ে প্রস্রাবের রং হালকা করো।', at: [0.75, 1], yes: 'হালকা হলুদ প্রস্রাব মানে শরীরে পানির অভাব নেই।' },
      { ask: 'পানি কম খেলে কী হয়, দেখো।', at: [0, 0.12], yes: 'গাঢ় প্রস্রাব হলো শরীরের সংকেত: আরও পানি দরকার।' },
    ],
    build(k) {
      const KM = mat('#a03a3a', { roughness: 0.6 });
      for (const s of [-1, 1]) { const kk = k.ball(KM, 0.45, [s * 0.8, 2.0, 0]); kk.scale.set(0.7, 1, 0.5); k.tube('#e8d8a0', [[s * 0.65, 1.7, 0.1], [s * 0.4, 1.1, 0.1], [s * 0.15, 0.75, 0.1]], 0.03); }
      k.tube(RED, [[-1.6, 2.3, -0.2], [-0.8, 2.05, -0.1]], 0.05); k.tube(RED, [[1.6, 2.3, -0.2], [0.8, 2.05, -0.1]], 0.05);
      const UM = mat('#f2c430', { transparent: true, opacity: 0.85 });
      k.lathe(glass('#f0e0e0', 0.3), [[0, 0.3], [0.32, 0.38], [0.4, 0.65], [0.3, 0.85], [0, 0.85]]);
      const urine = k.ball(UM, 0.3, [0, 0.55, 0]);
      const cup = k.group(() => { k.lathe(glass('#e6f4ff', 0.25), [[0, 0], [0.2, 0], [0.24, 0.5], [0.22, 0.5], [0.18, 0.02], [0, 0.02]]); }, [-2.0, 0, 0.3]);
      const glasses = Array.from({ length: 8 }, (_, i) => k.rod(mat('#7fc8ff', { transparent: true, opacity: 0.7 }), 0.08, 0.3, [1.7 + (i % 4) * 0.22, 0.15 + Math.floor(i / 4) * 0.35, 0.4]));
      const waste = k.swarm('#7a6a2a', 14, 0.03, 'ball');
      const tag = k.text('', 0.26, [1.95, 1.2, 0.4]);
      k.text('কিডনি', 0.22, [-1.6, 2.65, 0.3], '#ffd0d0'); k.text('মূত্রথলি', 0.22, [0.9, 0.55, 0.4], '#ffe7a0');
      return (p, t) => {
        const n = Math.round(lerp(2, 8, p)); glasses.forEach((g, i) => { g.visible = i < n; }); tag.set(`${num(n)} গ্লাস পানি`);
        UM.color.copy(mixc('#c8820a', '#f8f0a8', ramp(p, 0, 0.85)));
        urine.scale.set(lerp(0.6, 1.15, p), lerp(0.5, 1.05, p), lerp(0.6, 1.15, p));
        for (let i = 0; i < 14; i++) { const u = fr(t * 0.4 + i / 14), s = i % 2 ? 1 : -1; waste.put(i, lerp(s * 0.65, s * 0.1, u), lerp(1.7, 0.7, u), 0.15, 1); }
        waste.done(); void cup;
      };
    },
  },
};
export default scenes;
