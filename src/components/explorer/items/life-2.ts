/** জীবনচক্র ও বংশবিস্তার: nine experiments, from a seed waking to a cutting taking root. */
import { Color, Vector3, type Group, type Mesh } from 'three';
import { type CategoryScenes, type V3, clamp, lerp, ramp, pick, num, mat, glass, glow, mixc, TAU } from './kit';
import { LEAF, LEAF_D, LEAF_L, BARK, BARK_D, SOIL, WATER, SAND, soil, pot, leaf, leafPts, crown, flower, bee, flap, bird, bunch, hexGeo, stickGeo } from './life-parts';

const Z = new Vector3(0, 0, 1);
const fr = (v: number) => v - Math.floor(v);
const hash = (i: number, s = 1) => fr(Math.sin(i * 12.9898 * s + s * 4.1) * 43758.5453);

const scenes: CategoryScenes = {
  'বীজ': {
    ctl: 'বোনার পর কত দিন', ends: ['আজ বোনা', 'কয়েক সপ্তাহ'], start: 0.3,
    say: (p) => p < 0.2 ? 'মটরের বীজ মাটিতে। ভেতরের দুটো মোটা বীজপত্রে জমানো খাবার, ভ্রূণ এখন জাগছে।'
      : p < 0.55 ? 'শিকড় আর কাণ্ড বের হলো। এখনো পাতা নেই, তাই চারা বীজের জমানো খাবার খেয়ে বাড়ছে।'
      : p < 0.85 ? 'নিজের সবুজ পাতা খুলেছে! এবার পাতা আলো থেকে খাবার বানাতে শুরু করেছে।'
      : 'বীজের খাবার প্রায় শেষ, বীজপত্র কুঁচকে গেছে। চারা এখন নিজের পাতার খাবারে চলে।',
    goals: [
      { ask: 'চারার নিজের পাতা খুলেছে, কিন্তু বীজে এখনো খাবার আছে: সেই সময়টা খোঁজো।', at: [0.56, 0.8], yes: 'কিছুদিন দুই দিক থেকেই খাবার আসে: বীজের ভাণ্ডার আর নতুন পাতা।' },
      { ask: 'বীজের খাবার যখন পুরোটাই জমা, সেই দিনে ফিরে যাও।', at: [0, 0.08], yes: 'ভ্রূণ জাগার আগে বীজপত্রে সব খাবার অটুট থাকে।' },
    ],
    build(k) {
      const top = 1.2, s = soil(k, 3.2, top, 0.7), z = s.front;
      const seedY = 0.8;
      const coat = k.ball('#9a7a3a', 0.24, [0, seedY, z - 0.05]); coat.scale.set(1.1, 0.95, 0.5);
      const cots = [-1, 1].map((sd) => k.ball('#e8d88a', 0.2, [sd * 0.1, seedY, z + 0.04]));
      const root = k.taper('#f2e6c0', 0.035, 0.008, 1, [0, 0, z + 0.06]);
      const lats = [-1, 1, -1, 1].map((sd, i) => k.group(() => { k.tube('#f2e6c0', [[0, 0, 0], [sd * 0.15, -0.05, 0], [sd * 0.3, -0.15, 0]], 0.012); }, [0, seedY - 0.25 - i * 0.12, z + 0.06]));
      const stem = k.group(() => { k.rod(LEAF_D, 0.03, 1, [0, 0.5, 0]); }, [0, seedY + 0.1, z + 0.05]);
      const leaves = k.group(() => { leaf(k, LEAF, 0.4, [0, 0, 0], [0, 0, -0.9]); leaf(k, LEAF, 0.4, [0, 0, 0], [0, 0, 0.9]); leaf(k, LEAF_L, 0.3, [0, 0, 0.01], [0, 0, 0]); });
      const food = k.swarm('#ffb84a', 10, 0.035, 'ball', { emissive: '#ff9a20', emissiveIntensity: 0.7 });
      const made = k.swarm('#c8f05a', 10, 0.035, 'ball', { emissive: '#7ad020', emissiveIntensity: 0.7 });
      const sunG = k.group(() => { k.ball(glow('#ffd54a'), 0.28); k.ball(glow('#ffe9a0', 0.35), 0.42); }, [-1.4, 2.6, -0.3]);
      const b1 = k.bar('#f2b84a', 0.28, 1.2, [2.0, top + 0.08, 0], ''), b2 = k.bar('#7ad04a', 0.28, 1.2, [2.5, top + 0.08, 0], '');
      k.text('বীজের খাবার', 0.22, [1.75, top + 1.55, 0.1], '#ffd59a'); k.text('পাতার খাবার', 0.22, [2.7, top + 1.85, 0.1], '#c8f09a');
      k.text('বীজপত্র', 0.22, [-0.95, seedY, z + 0.1], '#fff2b0');
      const C0 = new Color('#e8d88a'), C1 = new Color('#8a7a4a');
      return (p, t) => {
        const used = ramp(p, 0.12, 0.92), cs = lerp(1, 0.45, used);
        cots.forEach((c, i) => { c.scale.set(cs * 0.95, cs, cs * 0.6); c.position.x = (i ? 1 : -1) * 0.1 * cs; (c.material as Mesh['material'] & { color: Color }).color.copy(C0).lerp(C1, used); });
        coat.visible = p < 0.35; coat.scale.set(1.1, 0.95, 0.5);
        const rl = lerp(0.001, 0.7, ramp(p, 0.06, 0.5)); root.scale.y = rl; root.position.y = seedY - 0.15 - rl / 2;
        lats.forEach((g, i) => { g.visible = rl > 0.3 + i * 0.1; });
        const sh = lerp(0.001, 1.3, ramp(p, 0.15, 0.7)); stem.scale.y = sh;
        const bend = (1 - ramp(p, 0.3, 0.55)) * 0.6; stem.rotation.z = bend * Math.sin(t * 0.0);
        const lo = ramp(p, 0.5, 0.72); leaves.position.set(0, seedY + 0.1 + sh, z + 0.06); leaves.scale.setScalar(Math.max(0.001, lerp(0.25, 1.2, lo))); leaves.rotation.z = bend;
        sunG.visible = p > 0.45; sunG.scale.setScalar(lerp(0.4, 1, ramp(p, 0.45, 0.7)));
        b1.set(1 - used); b2.set(ramp(p, 0.55, 1) * 0.9);
        for (let i = 0; i < 10; i++) {
          const u = fr(t * 0.4 + i / 10), up = i % 2 === 0;
          food.put(i, 0, up ? lerp(seedY, seedY + 0.1 + sh, u) : lerp(seedY, seedY - rl, u), z + 0.08, p < 0.85 && (up ? sh > 0.05 : rl > 0.05) ? 0.9 * (1 - used * 0.7) : 0);
          made.put(i, 0, lerp(seedY + 0.1 + sh, seedY - rl * 0.5, u), z + 0.1, lo > 0.5 ? 0.9 : 0);
        }
        food.done(); made.done();
      };
    },
  },

  'অঙ্কুরোদ্গম': {
    ctl: 'বীজে কতটা পানি দিলে', ends: ['একদম শুকনো', 'ডুবিয়ে দেওয়া'], start: 0.05,
    say: (p) => p < 0.15 ? 'শুকনো বীজ ঘুমিয়ে আছে। পানি না পেলে সে জাগে না।'
      : p < 0.38 ? 'পানি শুষে বীজ ফুলে উঠছে, খোসা নরম হয়ে ফাটছে।'
      : p < 0.72 ? 'পানি, উষ্ণতা আর বাতাস সবই আছে! আগে শিকড় নিচে নামল, তারপর কাণ্ড উঠল।'
      : 'বীজ পুরো ডুবে গেছে। পানির নিচে বাতাসের অক্সিজেন পায় না, তাই অঙ্কুর থেমে গেল।',
    goals: [
      { ask: 'বীজ থেকে অঙ্কুর বের করো।', at: [0.4, 0.7], yes: 'ভেজা কিন্তু বাতাস পাওয়া বীজই অঙ্কুরিত হয়: পানি, উষ্ণতা আর অক্সিজেন তিনটাই লাগে।' },
      { ask: 'পানি বেশি হলে কী হয়? বীজটা ডুবিয়ে দাও।', at: [0.9, 1], yes: 'ডুবে থাকা বীজ অক্সিজেন পায় না। তাই বেশি পানিতেও বীজ পচে যেতে পারে।' },
    ],
    build(k) {
      k.lathe(glass('#e6f4ff', 0.22), [[0, 0], [0.85, 0], [0.88, 1.5], [0.84, 1.5], [0.82, 0.04], [0, 0.04]]);
      k.rod('#f4f0e6', 0.8, 0.25, [0, 0.16, 0]);
      const w = k.rod(mat(WATER, { transparent: true, opacity: 0.4, depthWrite: false }), 0.8, 1, [0, 0.5, 0]);
      const seed = k.group(() => { k.ball('#b88a4a', 0.2, [0, 0, 0]).scale.set(1.3, 0.9, 0.9); k.ball('#d8b070', 0.06, [0.18, 0.05, 0.12]); }, [0, 0.42, 0]);
      const root = k.taper('#fff2d0', 0.035, 0.01, 1, [0, 0, 0.05]);
      const shoot = k.group(() => { k.rod(LEAF_L, 0.03, 1, [0, 0.5, 0]); }, [0.05, 0.5, 0.05]);
      const tipL = k.group(() => { leaf(k, LEAF, 0.22, [0, 0, 0], [0, 0, -0.8]); leaf(k, LEAF, 0.22, [0, 0, 0], [0, 0, 0.8]); });
      const air = k.swarm('#a8e6ff', 14, 0.045, 'ball', { emissive: '#4ab8f0', emissiveIntensity: 0.4 });
      const air2 = k.text('বাতাস', 0.22, [1.25, 1.35, 0.2], '#bff0ff'), wt = k.text('পানি', 0.22, [1.25, 0.35, 0.2], '#bfe6fb');
      const dropper = k.group(() => { k.taper('#e8eef6', 0.05, 0.02, 0.5, [0, 0.25, 0]); k.ball('#e5484d', 0.1, [0, 0.55, 0]); }, [0.5, 1.7, 0]);
      return (p, t) => {
        const lvl = lerp(0.001, 1.25, ramp(p, 0.08, 1)); w.scale.y = lvl; w.position.y = 0.28 + lvl / 2; w.visible = p > 0.08;
        const swell = ramp(p, 0.12, 0.35); seed.scale.set(lerp(0.85, 1.25, swell), lerp(0.7, 1.2, swell), lerp(0.85, 1.25, swell));
        const good = ramp(p, 0.3, 0.45) * (1 - ramp(p, 0.72, 0.86) * 0.92);
        const rl = Math.max(0.001, good * 0.42); root.scale.y = rl; root.position.y = 0.36 - rl / 2;
        const sh = Math.max(0.001, ramp(good, 0.35, 1) * 0.75); shoot.scale.y = sh; tipL.position.set(0.05, 0.5 + sh, 0.06); tipL.scale.setScalar(Math.max(0.001, ramp(good, 0.6, 1)));
        const under = 0.28 + lvl > 0.62;
        for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * 0.5, r = 0.45 + Math.sin(i * 3 + t) * 0.08; air.put(i, Math.cos(a) * r, 0.8 + Math.sin(a * 2) * 0.2 + (under ? 1.0 : 0), Math.sin(a) * r * 0.6, p > 0.1 ? 0.9 : 0.6); }
        air.done(); air2.position.y = under ? 2.3 : 1.35; wt.visible = p > 0.12;
        dropper.position.y = 1.75 + Math.sin(t * 3) * 0.03;
      };
    },
  },

  'চারা': {
    ctl: 'চারা কতটা আলো পায়', ends: ['অন্ধকার ঘর', 'খোলা রোদ'], start: 0.4,
    say: (p) => p < 0.25 ? 'অন্ধকারে চারা আলো খুঁজে লম্বা হয়ে ছোটে। কাণ্ড সরু, ফ্যাকাশে হলুদ, সহজে নুয়ে পড়ে।'
      : p < 0.65 ? 'আলো কম। চারা সবুজ হচ্ছে, তবু লম্বাটে আর দুর্বল।'
      : 'পুরো রোদে চারা খাটো, মোটা আর গাঢ় সবুজ। বীজপত্রের ওপরে আসল পাতা মেলেছে।',
    goals: [
      { ask: 'শক্ত, খাটো আর গাঢ় সবুজ চারা বানাও।', at: [0.75, 1], yes: 'যথেষ্ট আলো পেলে চারা খাবার বানায়, তাই মোটা আর শক্ত হয়।' },
      { ask: 'অন্ধকারে রাখলে চারা কেমন হয়, দেখো।', at: [0, 0.15], yes: 'অন্ধকারে চারা আলোর খোঁজে শুধু লম্বা হয়, কিন্তু সবুজ হয় না, দুর্বল থাকে।' },
    ],
    build(k) {
      const back = k.nofit(k.plane('#2a2f44', 6, 4, [0, 1.6, -1.4]));
      pot(k, [0, 0, 0], 0.55, 0.42);
      const SM = mat(LEAF_D), LM = mat(LEAF), CM = mat('#9acb5a');
      const stem = k.mesh(stickGeo(0.045, 10), SM, [0, 0.52, 0]);
      const top = k.group(() => {
        for (const sd of [-1, 1]) { const c = k.ball(CM, 0.13, [sd * 0.16, 0.02, 0]); c.scale.set(1.2, 0.45, 0.8); }
      });
      const real = k.group(() => { k.shape(LM, leafPts(0.42, 0.14), 0.025, [0, 0, 0.02], [0, 0, -0.7], true); k.shape(LM, leafPts(0.42, 0.14), 0.025, [0, 0, 0.02], [0, 0, 0.7], true); for (let i = 0; i < 4; i++) k.box('#5a9a3a', 0.02, 0.03, 0.02, [Math.sin(i) * 0.1, 0.1 + i * 0.07, 0.03]); });
      const lampG = k.group(() => { k.cone('#59657c', 0.32, 0.25, [0, 0.12, 0]); k.ball(glow('#fff2b0'), 0.14, [0, -0.02, 0]); }, [0, 2.75, 0]);
      const beam = k.cone(mat('#fff2b0', { transparent: true, opacity: 0.12, depthWrite: false }), 0.9, 2.2, [0, 1.62, 0], [0, 0, 0]);
      k.text('বীজপত্র', 0.22, [-0.9, 1.3, 0.2], '#e0f0a0'); const tl = k.text('আসল পাতা', 0.22, [0.95, 1.55, 0.2], '#c8f0a0');
      const pale = new Color('#e8de8a'), grn = new Color(LEAF_D), lg = new Color(LEAF), lp = new Color('#d8d07a');
      return (p, t) => {
        (back.material as Mesh['material'] & { color: Color }).color.copy(mixc('#151826', '#8fc4e6', p));
        const h = lerp(1.65, 0.55, p), r = lerp(0.45, 1.25, p);
        stem.scale.set(r, h, r); stem.rotation.z = (1 - p) * 0.12 * Math.sin(t * 0.8);
        SM.color.copy(pale).lerp(grn, ramp(p, 0.1, 0.7)); CM.color.copy(lp).lerp(lg, ramp(p, 0.1, 0.7)); LM.color.copy(lp).lerp(lg, ramp(p, 0.2, 0.8));
        const tipX = -Math.sin(stem.rotation.z) * h; top.position.set(tipX, 0.52 + h, 0); top.scale.setScalar(lerp(0.7, 1.1, p));
        const rl = ramp(p, 0.3, 0.85); real.position.set(tipX, 0.55 + h, 0); real.scale.setScalar(Math.max(0.001, rl * 1.1)); tl.visible = rl > 0.3; tl.position.y = 0.75 + h;
        (lampG.children[1] as Mesh).scale.setScalar(lerp(0.2, 1.4, p)); beam.scale.setScalar(Math.max(0.01, p)); beam.position.y = 2.7 - 1.1 * Math.max(0.01, p);
      };
    },
  },

  'পূর্ণ গাছ': {
    ctl: 'আমগাছের বয়স', ends: ['চারা', 'বারো বছর'], start: 0.05,
    say: (p) => p < 0.15 ? 'ছোট্ট আমের চারা। এখন শুধু পাতা বানিয়ে বড় হওয়ার সময়।'
      : p < 0.45 ? 'গাছ লম্বা হচ্ছে, ডালপালা ছড়াচ্ছে। কিন্তু এখনো ফুল-ফল ধরার মতো পূর্ণ হয়নি।'
      : 'এখন পূর্ণ গাছ! প্রতি বছর মুকুল আসে, আম ধরে, আর আমের আঁটি থেকে আবার নতুন চারা হতে পারে।',
    goals: [
      { ask: 'গাছ এখন ফল দিতে পারে, এমন বয়সে নিয়ে যাও।', at: [0.5, 1], yes: 'পূর্ণ গাছের মূল, কাণ্ড, পাতা পুরো তৈরি, তাই সে ফুল আর ফল ধরাতে পারে।' },
      { ask: 'গাছ বড় হচ্ছে, কিন্তু এখনো ফুল আসেনি: সেই বয়সটা খোঁজো।', at: [0.18, 0.42], yes: 'আমগাছের ফল ধরতে কয়েক বছর লেগে যায়। ততদিন সে শুধু বাড়ে।' },
    ],
    build(k) {
      k.disc('#6a9a4a', 2.4, [0, 0.005, 0]);
      const trunk = k.taper(BARK, 0.6, 1, 1, [0, 0.5, 0]);
      const arms = [-1, 1].map((sd) => k.group(() => { k.rod(BARK, 0.5, 1, [0, 0.5, 0]); }));
      const cr = k.group(() => { crown(k, '#2f7a3a', 1, [0, 0, 0], 8, 0.7); });
      const fruits = k.swarm('#c8c040', 16, 0.08, 'ball');
      const muk = k.swarm('#f6e6a0', 10, 0.06, 'ball', { emissive: '#a08a30', emissiveIntensity: 0.2 });
      const kid = k.person({ shirt: '#f0b429', scale: 0.8 }, [1.45, 0, 0.4]);
      const tag = k.text('', 0.28, [0, 0, 0.3]);
      const spots = Array.from({ length: 16 }, (_, i) => { const a = hash(i) * TAU; return [Math.cos(a) * 0.85, -0.25 - hash(i, 2) * 0.35, 0.3 + Math.sin(a) * 0.5] as V3; });
      return (p, t) => {
        const age = p * 12, s = lerp(0.18, 1.35, ramp(p, 0, 0.75)), h = s * 1.5, r = 0.05 + s * 0.11;
        trunk.scale.set(r, h, r); trunk.position.y = h / 2;
        arms.forEach((a, i) => { a.position.set(0, h * 0.75, 0); a.rotation.z = (i ? -1 : 1) * 0.75; a.scale.set(r * 0.6, h * 0.45, r * 0.6); });
        cr.position.y = h + s * 0.35; cr.scale.setScalar(s);
        const fr2 = ramp(p, 0.45, 0.9), mk = ramp(p, 0.42, 0.6);
        for (let i = 0; i < 16; i++) { const [x, y, z] = spots[i]!; fruits.put(i, x * s, cr.position.y + y * s + Math.sin(t * 1.5 + i) * 0.01, z * s, i / 16 < fr2 ? 1.2 * s * 0.8 : 0); }
        fruits.done();
        for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; muk.put(i, Math.cos(a) * 0.7 * s, cr.position.y + 0.45 * s + Math.sin(i * 2) * 0.1, Math.sin(a) * 0.45 * s + 0.2, mk > 0.01 ? s * 0.9 : 0); }
        muk.done();
        tag.set(`বয়স ${num(Math.round(age))} বছর`); tag.position.set(-1.6, 0.35, 0.3);
      };
    },
  },

  'পরাগায়ন': {
    ctl: 'কতগুলো মৌমাছি আসছে', ends: ['একটাও না', 'অনেক'], start: 0.1,
    say: (p) => { const m = Math.round(p * 6); return m === 0 ? 'কোনো পরাগবাহক নেই। পরাগ এক ফুল থেকে আরেক ফুলে যাচ্ছে না, তাই ফুল শুকিয়ে ঝরে যাবে।' : m < 6 ? `মৌমাছি ${num(m)}টা ফুলে পরাগ পৌঁছে দিল। সেই ফুলগুলোতেই শুধু ফল ধরছে।` : 'সব ফুলে পরাগ পৌঁছেছে, ছয়টাতেই ফল ধরছে! পরাগায়ন ছাড়া বীজও হয় না, ফলও না।'; },
    goals: [
      { ask: 'ছয়টা ফুলের সবগুলোতে ফল ধরাও।', at: [0.92, 1], yes: 'প্রতিটা ফুলে পরাগ পৌঁছাতে হয়। বেশি পরাগবাহক মানে বেশি ফসল।' },
      { ask: 'এবার ঠিক অর্ধেক ফুলে ফল ধরাও।', at: [0.43, 0.57], yes: 'পরাগবাহক কম থাকলে অনেক ফুল পরাগ পায় না, ফসলও কমে যায়।' },
    ],
    build(k) {
      k.box('#6a4a2e', 5, 0.1, 1.1, [0, 0.05, 0]);
      const X = [-2.0, -1.2, -0.4, 0.4, 1.2, 2.0];
      const heads: Group[] = [], fruit: Mesh[] = [];
      const PM = X.map(() => mat('#f2c230'));
      X.forEach((x, i) => {
        k.rod(LEAF_D, 0.03, 0.9, [x, 0.5, 0]); leaf(k, LEAF, 0.35, [x, 0.4, 0.02], [0, 0, i % 2 ? 1 : -1]);
        heads.push(k.group(() => { for (let j = 0; j < 5; j++) k.group((g) => { g.rotation.y = j / 5 * TAU; k.shape(PM[i]!, leafPts(0.3, 0.12), 0.02, [0, 0, 0.04], [-1.15, 0, 0], true); }); k.ball('#e07a10', 0.06, [0, 0.03, 0]); }, [x, 0.97, 0]));
        heads[i]!.rotation.x = 0.7;
        fruit.push(k.ball('#5f9e3a', 0.14, [x, 0.86, 0.1]));
      });
      const bees = [0, 1, 2, 3, 4].map(() => bee(k, [0, 1.6, 0.3], 1.1));
      const pollen = k.swarm('#f2c230', 15, 0.025);
      const Y = new Color('#f2c230'), D = new Color('#7a5a2a');
      return (p, t) => {
        const m = Math.round(p * 6), nb = Math.min(5, Math.ceil(p * 5));
        heads.forEach((h, i) => {
          const ok = i < m;
          PM[i]!.color.copy(ok ? Y : D); h.scale.setScalar(ok ? 0.8 : 0.75); h.rotation.x = ok ? 0.7 : 1.6;
          fruit[i]!.visible = ok; fruit[i]!.scale.setScalar(ok ? 1 + Math.sin(t * 2 + i) * 0.03 : 0.001);
        });
        bees.forEach((b, j) => {
          b.visible = j < nb;
          const span = Math.max(1, m), u = fr(t * 0.18 + j * 0.37), seg = u * span, a = Math.floor(seg) % span, f = seg - Math.floor(seg);
          const xa = X[a]!, xb = X[(a + 1) % span]!, x = lerp(xa, xb, ramp(f, 0.3, 1)), hop = Math.sin(ramp(f, 0.3, 1) * Math.PI) * 0.45;
          b.position.set(x, 1.15 + hop + j * 0.05, 0.25 + j * 0.06); b.rotation.y = xb >= xa ? 0 : Math.PI; flap(b, t + j);
        });
        for (let i = 0; i < 15; i++) { const b = bees[i % 5]!; pollen.put(i, b.position.x + Math.sin(i * 7) * 0.06, b.position.y - 0.08 - (i % 3) * 0.03, b.position.z, b.visible ? 1 : 0); }
        pollen.done();
      };
    },
  },

  'মৌমাছি': {
    ctl: 'ফুল চাক থেকে কত দূরে', ends: ['কাছে', 'অনেক দূরে'], start: 0.45, eye: 8,
    say: (p) => p < 0.2 ? 'ফুল খুব কাছে, তাই নাচের সোজা দৌড়টা ছোট্ট। অন্যরা বুঝে নেয়: কাছেই খাবার!'
      : p < 0.65 ? 'নাচে সোজা দৌড়ের সময় মৌমাছি পেট দোলায়। দৌড় যত লম্বা, ফুল তত দূরে।'
      : 'অনেক দূরের ফুল! সোজা দৌড় লম্বা। আর দৌড়ের দিক বলে দেয় সূর্যের তুলনায় ফুল কোন দিকে।',
    goals: [
      { ask: 'নাচের সোজা দৌড়টা সবচেয়ে লম্বা করো।', at: [0.85, 1], yes: 'ফুল যত দূরে, মৌমাছি তত বেশি সময় ধরে পেট দুলিয়ে সোজা দৌড়ায়।' },
      { ask: 'এবার কাছের ফুলের খবর দাও। নাচ কেমন ছোট হয়?', at: [0, 0.15], yes: 'কাছের ফুলের জন্য দৌড় ছোট। এভাবে কথা না বলেই মৌমাছিরা খবর দেয়।' },
    ],
    build(k) {
      const comb = k.group(() => {
        k.box('#c8902a', 2.3, 2.1, 0.08, [0, 0, -0.06]);
        const cells = bunch(k, hexGeo(0.105, 0.06), mat('#f0c24a', { roughness: 0.4 }), 120);
        let n = 0; for (let r = 0; r < 10; r++) for (let c = 0; c < 12; c++) { if (n >= 120) break; const x = -1.05 + c * 0.182 + (r % 2 ? 0.091 : 0), y = -0.95 + r * 0.21; if (Math.abs(x) < 1.1 && Math.abs(y) < 1.0) cells.put(n++, x, y, 0, 1); } cells.done();
      }, [-0.85, 1.25, 0]);
      const dancer = bee(k, [0, 0, 0], 1.25);
      const watch = [[-1.6, 1.9, 2.4], [0.0, 0.6, -2.2], [-1.7, 0.5, 0.6]].map(([x, y, r]) => { const b = bee(k, [x!, y!, 0.12], 1.0); b.rotation.z = r!; return b; });
      const dir = k.arrow('#ffffff', [0, 1, 0], [0, 0, 0.18], 0.025);
      const trail = k.swarm('#fff6c8', 16, 0.022, 'ball', { emissive: '#ffe08a', emissiveIntensity: 0.6 });
      const map = k.group(() => {
        k.box('#cfe8b8', 1.5, 2.1, 0.06, [0, 0, -0.04]);
        k.ball(glow('#ffd54a'), 0.13, [0, 0.88, 0.03]);
        k.box('#c8902a', 0.2, 0.16, 0.06, [0, -0.85, 0.03]);
        k.box(mat('#ffffff', { transparent: true, opacity: 0.6 }), 0.012, 1.7, 0.01, [0, 0, 0.02]);
      }, [1.35, 1.25, 0]);
      const patch = k.group(() => { for (let i = 0; i < 5; i++) k.ball(['#e5484d', '#f2c230', '#f06aa0'][i % 3]!, 0.06, [Math.sin(i * 2.4) * 0.1, Math.cos(i * 2.4) * 0.08, 0.04]); });
      const line = k.swarm('#5a7a3a', 10, 0.02);
      k.text('সূর্যের দিক', 0.22, [1.35, 2.55, 0.1], '#fff2b0'); k.text('চাক', 0.22, [1.35, 0.1, 0.1], '#ffe0a0');
      const ang = 0.6, dx = Math.sin(ang), dy = Math.cos(ang);
      return (p, t) => {
        const run = lerp(0.12, 0.85, p), T = 1.0 + run * 2.4, c = Math.floor(t / T), u = (t / T) - c, side = c % 2 ? 1 : -1;
        const sx = -0.85 - dx * run / 2, sy = 1.15 - dy * run / 2;
        let x: number, y: number, rot: number;
        if (u < 0.5) { const f = u / 0.5, w = Math.sin(f * 60) * 0.035; x = sx + dx * run * f + dy * w; y = sy + dy * run * f - dx * w; rot = Math.atan2(dy, dx); }
        else { const f = (u - 0.5) / 0.5, a = Math.PI * f, cx = sx + dx * run / 2, cy = sy + dy * run / 2, rr = run / 2 + 0.05; x = cx + dx * rr * Math.cos(a) + side * dy * rr * Math.sin(a) * 1.1; y = cy + dy * rr * Math.cos(a) - side * dx * rr * Math.sin(a) * 1.1; rot = Math.atan2(dy, dx) + Math.PI + side * (Math.PI / 2 - a); }
        dancer.position.set(x, y, 0.14); dancer.rotation.set(0, 0, rot); dancer.rotation.x = u < 0.5 ? Math.sin(t * 50) * 0.3 : 0; flap(dancer, t, 25);
        watch.forEach((b, i) => { b.rotation.y = Math.sin(t + i) * 0.1; });
        dir.position.set(sx, sy, 0.18); dir.quaternion.setFromAxisAngle(Z, -ang); dir.set(run);
        for (let i = 0; i < 16; i++) { const f = i / 15; trail.put(i, sx + dx * run * f, sy + dy * run * f, 0.16, 0.8); }
        trail.done();
        const d = lerp(0.25, 1.55, p), hx = 1.35, hy = 0.4;
        patch.position.set(hx + dx * d * 0.85, hy + dy * d, 0.02);
        for (let i = 0; i < 10; i++) { const f = (i + 0.5) / 10; line.put(i, hx + dx * d * 0.85 * f, hy + dy * d * f, 0.03, 1); }
        line.done();
      };
    },
  },

  'প্রজাপতি': {
    ctl: 'ডিম পাড়ার পর কত দিন', ends: ['ডিম', 'প্রজাপতি'], start: 0.05,
    say: (p) => p < 0.14 ? 'পাতার ওপর ছোট্ট ডিম। কয়েক দিন পর এখান থেকে শুঁয়োপোকা বের হবে।'
      : p < 0.52 ? 'শুঁয়োপোকা শুধু খায় আর বাড়ে! পাতা খেয়ে খেয়ে অনেক বড় হচ্ছে।'
      : p < 0.8 ? 'মূককীটের খোলসের ভেতরে শুঁয়োপোকার শরীর ভেঙে নতুন করে প্রজাপতি তৈরি হচ্ছে।'
      : 'খোলস ফেটে ডানা মেলে প্রজাপতি বের হলো! এবার সে ফুলের মধু খায়, পরাগ ছড়ায়।',
    goals: [
      { ask: 'শুঁয়োপোকাকে মূককীট বানাও।', at: [0.55, 0.76], yes: 'যথেষ্ট খেয়ে বড় হলে শুঁয়োপোকা খোলস বানিয়ে মূককীট হয়।' },
      { ask: 'এবার মূককীট থেকে প্রজাপতি বের করো।', at: [0.86, 1], yes: 'ডিম, শুঁয়োপোকা, মূককীট, প্রজাপতি: চার ধাপে চেহারা পুরো বদলে যায়। একে বলে রূপান্তর।' },
    ],
    build(k) {
      k.tube(BARK, [[-2, 2.5, -0.1], [-0.5, 2.35, -0.1], [1.2, 2.45, -0.1], [2.0, 2.7, -0.1]], 0.05);
      const LM = mat(LEAF);
      const big = k.group(() => { k.shape(LM, leafPts(1.8, 0.5), 0.04, [0, 0, 0], [0, 0, 0], true); }, [-0.4, 2.35, 0]);
      big.rotation.set(-1.1, 0, Math.PI / 2 + 0.15);
      const eggs = k.swarm('#f4ecc0', 5, 0.045);
      const cat = k.group(() => { for (let i = 0; i < 9; i++) k.ball(i === 8 ? '#2a3a1a' : i % 2 ? '#7cc040' : '#5aa030', 0.07, [i * 0.09, 0, 0]); for (let i = 0; i < 8; i++) k.rod('#1a1a1a', 0.008, 0.06, [i * 0.09, 0.07, 0]); });
      const pupa = k.group(() => { k.rod('#6a4a2a', 0.01, 0.12, [0, -0.06, 0]); k.ball('#8ac050', 0.13, [0, -0.32, 0]).scale.set(0.75, 1.6, 0.75); k.ball('#f2c230', 0.02, [0.05, -0.2, 0.09]); }, [0.9, 2.42, 0]);
      const wing: [number, number][] = [[0, 0], [0.42, 0.32], [0.55, 0.12], [0.45, -0.1], [0.22, -0.35], [0, -0.1]];
      const wings: Group[] = [];
      const fly = k.group(() => {
        k.ball('#2a1d12', 0.04, [0, 0, 0]).scale.set(0.8, 3.5, 0.8);
        for (const sd of [-1, 1]) wings.push(k.group(() => { k.shape('#f07a20', wing.map(([x, y]) => [sd * x, y] as [number, number]), 0.015, [0, 0, 0], [0, 0, 0], true); k.shape('#20202a', wing.map(([x, y]) => [sd * x * 0.35 + sd * 0.38, y * 0.3 + 0.12] as [number, number]), 0.02, [0, 0, 0.01], [0, 0, 0], true); }));
      });
      const fl = flower(k, [1.6, 0.9, 0.2], '#e5484d', '#f2c230', 0.3); k.rod(LEAF_D, 0.03, 0.9, [1.6, 0.45, 0.2]);
      fl.rotation.x = 0.5;
      const tag = k.text('', 0.3, [-0.4, 0.6, 0.3]);
      return (p, t) => {
        const st = p < 0.14 ? 0 : p < 0.52 ? 1 : p < 0.8 ? 2 : 3;
        tag.set(['ডিম', 'শুঁয়োপোকা', 'মূককীট', 'প্রজাপতি'][st]!);
        for (let i = 0; i < 5; i++) eggs.put(i, -0.1 + i * 0.07, 2.4 + Math.sin(i) * 0.03, 0.35 - (i % 2) * 0.06, st === 0 ? 1 : 0);
        eggs.done();
        const g = ramp(p, 0.14, 0.5); cat.visible = st === 1; cat.scale.setScalar(lerp(0.5, 2.0, g));
        cat.position.set(lerp(-0.2, -1.4, g) + Math.sin(t * 2) * 0.03, 2.42, lerp(0.35, 0.5, g)); cat.children.forEach((c, i) => { if (i < 9) c.position.y = Math.max(0, Math.sin(t * 6 - i * 0.7)) * 0.03; });
        big.scale.set(lerp(1, 0.7, ramp(p, 0.15, 0.55)), 1, 1);
        pupa.visible = st === 2; pupa.scale.setScalar(1.3); pupa.rotation.z = Math.sin(t * 1.3) * 0.05;
        fly.visible = st === 3;
        const e = ramp(p, 0.8, 0.9), u = fr(t * 0.15);
        fly.position.set(lerp(0.9, 1.6 + Math.cos(u * TAU) * 0.6, e), lerp(2.0, 1.55 + Math.sin(u * TAU * 2) * 0.25, e), 0.4);
        wings.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * (e < 1 ? lerp(1.3, 0, e) : Math.abs(Math.sin(t * 9)) * 1.1); });
      };
    },
  },

  'বীজ ছড়ানো': {
    ctl: 'বীজ কীভাবে ছড়ায়', ends: ['বাতাস', 'পাখি'], start: 1, steps: 3,
    say: (p) => pick(p, [
      'শিমুলের হালকা তুলায় বীজ। বাতাস তাকে উড়িয়ে মা গাছ থেকে অনেক দূরে নিয়ে যায়।',
      'নারকেল পানিতে ভাসে। ঢেউ তাকে দূরের সৈকতে পৌঁছে দেয়, সেখানে নতুন গাছ জন্মায়।',
      'পাখি মিষ্টি ফল খেয়ে উড়ে যায়। দূরে গিয়ে বীজ ফেলে, সেখান থেকে নতুন চারা ওঠে।',
    ]),
    goals: [
      { ask: 'নারকেল কীভাবে দূরের দ্বীপে পৌঁছায়?', at: [0.45, 0.55], yes: 'নারকেলের ছোবড়ায় বাতাস ভরা, তাই সে ভেসে ভেসে সাগর পাড়ি দেয়।' },
      { ask: 'শিমুলের হালকা তুলা কে বয়ে নেয়?', at: [0, 0.05], yes: 'হালকা আঁশওয়ালা বীজ বাতাসে ওড়ে, তাই অনেক দূরে যায়।' },
    ],
    build(k) {
      const land = k.box('#7aa04a', 5, 0.1, 1.2, [0, 0.05, 0]);
      const sea = k.box(mat(WATER, { transparent: true, opacity: 0.75 }), 3.4, 0.12, 1.25, [0.75, 0.07, 0]);
      const isle = k.group(() => { k.ball(SAND, 0.5, [0, -0.25, 0]).scale.set(1.2, 0.6, 1); }, [2.2, 0.1, 0]);
      const simul = k.group(() => { k.taper('#8a6a4a', 0.08, 0.13, 1.8, [0, 0.9, 0]); for (const sd of [-1, 1]) k.rod('#8a6a4a', 0.04, 0.8, [sd * 0.3, 1.6, 0], [0, 0, -sd * 0.9]); for (let i = 0; i < 4; i++) k.ball('#7a5a3a', 0.08, [Math.sin(i * 1.7) * 0.6, 1.9 + (i % 2) * 0.15, 0.1]).scale.set(1.6, 0.8, 0.8); }, [-1.9, 0, 0]);
      const palm = k.group(() => { k.tube('#a08060', [[0, 0, 0], [0.1, 0.9, 0], [0.3, 1.8, 0]], 0.08); for (let i = 0; i < 7; i++) k.group((g) => { g.rotation.y = i / 7 * TAU; k.shape(LEAF_D, leafPts(0.9, 0.12), 0.02, [0, 0, 0], [-1.9, 0, 0], true); }, [0.3, 1.8, 0]); k.ball('#7a8a3a', 0.1, [0.35, 1.7, 0.1]); }, [-1.9, 0.1, 0]);
      const berry = k.group(() => { tree(k); }, [-1.9, 0, 0]);
      function tree(kk: typeof k) { kk.taper(BARK, 0.07, 0.11, 1.3, [0, 0.65, 0]); crown(kk, LEAF, 0.55, [0, 1.5, 0], 6); for (let i = 0; i < 8; i++) kk.ball('#d0303a', 0.06, [Math.sin(i * 2) * 0.45, 1.35 + Math.cos(i * 3) * 0.2, 0.35]); }
      const fluff = k.swarm('#ffffff', 10, 0.08, 'ball', { transparent: true, opacity: 0.9 });
      const coco = k.group(() => { k.ball('#7a6a3a', 0.16, [0, 0, 0]).scale.set(1, 0.85, 0.9); });
      const bd = bird(k, [0, 0, 0], '#3a4a6a', '#d8dce8', '#f2b02a', 1.1);
      const carried = k.ball('#d0303a', 0.06, [0, 0, 0]);
      const sprouts = [0.6, 1.3, 2.0, 2.3].map((x) => k.group(() => { k.rod(LEAF_D, 0.02, 0.25, [0, 0.12, 0]); leaf(k, LEAF_L, 0.16, [0, 0.24, 0], [0, 0, -0.8]); leaf(k, LEAF_L, 0.16, [0, 0.24, 0], [0, 0, 0.8]); }, [x, 0.1, 0.2]));
      const wind = [0, 1].map((i) => k.arrow('#dfeaf6', [1, 0, 0], [-1.0, 2.3 + i * 0.4, 0.4], 0.03));
      return (p, t) => {
        const m = Math.round(p * 2);
        simul.visible = m === 0; palm.visible = m === 1; berry.visible = m === 2; sea.visible = isle.visible = m === 1; land.scale.x = m === 1 ? 0.3 : 1; land.position.x = m === 1 ? -1.75 : 0;
        wind.forEach((w, i) => { w.set(m === 0 ? 0.8 : 0); w.position.x = -1.2 + fr(t * 0.5 + i * 0.5) * 0.5; });
        for (let i = 0; i < 10; i++) { const u = fr(t * 0.12 + i / 10), x = lerp(-1.9, 2.3, u), y = 1.9 + Math.sin(u * Math.PI) * 0.5 - u * 1.6 + Math.sin(t * 2 + i) * 0.08; fluff.put(i, x, Math.max(0.15, y), (hash(i) - 0.5) * 0.6, m === 0 ? 1 : 0); }
        fluff.done();
        const cu = fr(t * 0.13); coco.visible = m === 1; coco.position.set(lerp(-1.4, 1.75, cu), 0.17 + Math.sin(t * 3) * 0.03, 0.1); coco.rotation.z = -cu * 6;
        const bu = fr(t * 0.16); bd.visible = carried.visible = m === 2;
        bd.position.set(lerp(-1.6, 2.4, bu), 1.6 + Math.sin(bu * Math.PI) * 0.6, 0.3); bd.rotation.z = Math.sin(t * 10) * 0.08;
        carried.position.set(bd.position.x + 0.35, bu > 0.75 ? lerp(bd.position.y + 0.3, 0.15, ramp(bu, 0.75, 0.9)) : bd.position.y + 0.32, 0.3);
        sprouts.forEach((s, i) => { s.visible = m === 0 ? i < 3 : m === 1 ? i === 3 : i === 2; });
      };
    },
  },

  'কলম করা': {
    ctl: 'ডাল লাগানোর পর কত সপ্তাহ', ends: ['আজ কাটা', 'কয়েক মাস'], start: 0.05,
    say: (p) => p < 0.15 ? 'মা গোলাপগাছ থেকে কাটা একটা ডাল মাটিতে পোঁতা হলো। এখনো শিকড় নেই।'
      : p < 0.45 ? 'মাটির নিচে ডালের গিঁট থেকে নতুন শিকড় গজাচ্ছে।'
      : p < 0.85 ? 'শিকড় পানি টানছে, ওপরে নতুন পাতা। ডালটা এখন আলাদা একটা গাছ।'
      : 'নতুন গাছে ফুল এল, মা গাছের মতো হুবহু একই লাল! কলমের গাছ মায়ের মতোই হয়।',
    goals: [
      { ask: 'ডালে শিকড় গজিয়েছে, কিন্তু ফুল এখনো আসেনি: সেই সময়টা খোঁজো।', at: [0.35, 0.65], yes: 'বীজ ছাড়াই শুধু একটা ডাল থেকে শিকড় আর নতুন গাছ হয়।' },
      { ask: 'নতুন গাছে ফুল ফোটাও। রং কি মায়ের মতো?', at: [0.86, 1], yes: 'কলমের গাছ মা গাছের হুবহু প্রতিরূপ, তাই একই রঙের ফুল আর একই স্বাদের ফল দেয়।' },
    ],
    build(k) {
      const rose = (x: number, y: number, s: number) => (() => { const rose0 = k.group(() => { for (let i = 0; i < 6; i++) k.group((g) => { g.rotation.y = i / 6 * TAU; k.shape('#d0243a', leafPts(0.16, 0.08), 0.02, [0, 0, 0.02], [-0.6 - (i % 2) * 0.3, 0, 0], true); }); k.ball('#a01a2a', 0.06, [0, 0.03, 0]); }, [x, y, 0.1]); rose0.scale.setScalar(s); return rose0; })();
      pot(k, [-1.5, 0, 0], 0.55, 0.45);
      k.tube(BARK_D, [[-1.5, 0.5, 0], [-1.55, 1.0, 0], [-1.45, 1.7, 0]], 0.035); k.tube(BARK_D, [[-1.52, 0.9, 0], [-1.9, 1.3, 0], [-2.0, 1.6, 0]], 0.03); k.tube(BARK_D, [[-1.5, 1.1, 0], [-1.1, 1.45, 0], [-1.05, 1.75, 0]], 0.03);
      for (const [x, y, r] of [[-1.7, 1.2, 0.9], [-1.3, 1.3, -0.9], [-1.5, 1.5, 0.7], [-1.9, 1.45, -0.6], [-1.1, 1.6, 0.6]] as const) leaf(k, LEAF_D, 0.28, [x, y, 0.04], [0, 0, r]);
      rose(-1.45, 1.75, 1.6); rose(-2.0, 1.65, 1.3); rose(-1.05, 1.8, 1.3);
      k.text('মা গাছ', 0.24, [-1.5, 2.25, 0.1], '#ffd0d8');
      k.lathe(glass('#e6f4ff', 0.25), [[0, 0], [0.45, 0], [0.5, 0.9], [0.46, 0.9], [0.42, 0.03], [0, 0.03]], [1.2, 0, 0]);
      k.rod(SOIL, 0.4, 0.8, [1.2, 0.42, -0.02]);
      k.tube(BARK_D, [[1.2, 0.25, 0.42], [1.22, 0.9, 0.42], [1.18, 1.55, 0.42]], 0.035);
      k.box('#e8d6b0', 0.08, 0.04, 0.08, [1.2, 0.25, 0], [0, 0, 0.6]);
      const roots = [-1, 1, -1, 1, 0].map((sd, i) => k.group(() => { k.tube('#f2e6c0', [[0, 0, 0], [sd * 0.12, -0.08, 0], [sd * 0.3, -0.2 - (i % 2) * 0.05, 0]], 0.014); }, [1.2, 0.5 - i * 0.07, 0.44]));
      const nl = [[1.2, 1.05, -0.9], [1.22, 1.25, 0.9], [1.2, 1.45, -0.7]].map(([x, y, r]) => leaf(k, LEAF, 0.3, [x!, y!, 0.46], [0, 0, r!]));
      const bloom = rose(1.18, 1.6, 1.5); bloom.position.z = 0.45;
      k.text('কলম', 0.24, [1.2, 2.25, 0.1], '#ffd0d8');
      return (p, t) => {
        roots.forEach((g, i) => { const v = ramp(p, 0.12 + i * 0.05, 0.4 + i * 0.05); g.visible = v > 0.01; g.scale.setScalar(Math.max(0.001, v)); });
        nl.forEach((l, i) => { const v = ramp(p, 0.4 + i * 0.1, 0.6 + i * 0.1); l.visible = v > 0.01; l.scale.setScalar(Math.max(0.001, v)); });
        const b = ramp(p, 0.84, 0.95); bloom.visible = b > 0.01; bloom.scale.setScalar(Math.max(0.001, b * 1.5)); bloom.rotation.y = Math.sin(t * 0.8) * 0.1;
      };
    },
  },
};
export default scenes;
