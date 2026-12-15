/** মিশ্রণ ও পৃথকীকরণ: dissolving, and the ways to pull a mixture apart again. */
import { type CategoryScenes, clamp, lerp, ramp, step, num, mat, metal, glass, glow, mixc, TAU } from './kit';
import type { V3 } from './kit';
import { hr, beaker, flask, bubbles, burner, flame, thermometer } from './chemistry-parts';

/** Sugar solubility in grams per 100 g of water, by temperature. */
const SOL: [number, number][] = [[0, 179], [20, 204], [40, 238], [60, 287], [80, 362], [100, 487]];
const sol = (T: number) => { for (let i = 1; i < SOL.length; i++) { const [a, sa] = SOL[i - 1]!, [b, sb] = SOL[i]!; if (T <= b) return lerp(sa, sb, (T - a) / (b - a)); } return 487; };

const scenes: CategoryScenes = {
  'দ্রবণ': {
    ctl: 'কতক্ষণ নাড়লে', ends: ['একটুও না', 'অনেকক্ষণ'], start: 0, tap: 'চামচ ঘোরাও',
    say: (p) => p < 0.1 ? 'পানিতে চিনি ঢালা হলো। দানাগুলো তলায়, ওপরের পানি এখনো মিষ্টি নয়।'
      : p < 0.8 ? 'নাড়তেই চিনির দানা ভেঙে অণুগুলো পানির অণুর ফাঁকে ফাঁকে ছড়িয়ে পড়ছে।'
      : 'চিনি আর দেখা যায় না! পুরো পানিতে সমানভাবে মিশে গেছে। ওপর-নিচ সব জায়গা সমান মিষ্টি। এটাই দ্রবণ।',
    goals: [
      { ask: 'চিনি পুরোপুরি গুলে দাও।', at: [0.85, 1], yes: 'দ্রবণে দ্রব সব জায়গায় সমানভাবে ছড়িয়ে থাকে, আলাদা করে দেখা যায় না।' },
    ],
    build(k) {
      k.box('#8c5a34', 3.4, 0.12, 1.4, [0, -0.06, 0]);
      const b = beaker(k, { r: 0.8, h: 1.7, pos: [-0.45, 0, 0], liquid: '#d6ecfa', level: 0.8, opacity: 0.3 });
      const grains = k.swarm('#ffffff', 60, 0.05, 'box', { roughness: 0.4 });
      const mols = k.swarm('#fff3c4', 70, 0.028, 'ball', { emissive: '#ffe07a', emissiveIntensity: 0.3 });
      const spoon = k.group(() => { k.rod(metal('#c6cede'), 0.03, 1.6, [0, 0.8, 0]); const h = k.ball(metal('#c6cede'), 0.12, [0, 0, 0]); h.scale.set(1, 0.4, 0.7); }, [-0.45, 0.25, 0]);
      const top = k.bar('#ffd24a', 0.3, 0.8, [1.05, 0.9, 0], 'ওপরে'), bot = k.bar('#ffd24a', 0.3, 0.8, [1.6, 0.0, 0], 'নিচে');
      k.text('কত মিষ্টি', 0.24, [1.35, 2.0, 0]);
      let spin = 0;
      return {
        update(p, t, dt) {
          spin = Math.max(0, spin - dt * 0.5);
          const d = ramp(p, 0.02, 0.85), sp = t * (1.5 + 4 * ramp(spin, 0, 0.3)) * (p > 0.02 || spin > 0 ? 1 : 0);
          spoon.position.set(-0.45 + Math.cos(sp) * 0.4, 0.25, Math.sin(sp) * 0.3);
          for (let i = 0; i < 60; i++) { const a = hr(i) * TAU, r = Math.sqrt(hr(i, 1)) * 0.6; grains.put(i, -0.45 + Math.cos(a) * r, 0.05 + hr(i, 2) * 0.12, Math.sin(a) * r, i < 60 * (1 - d) ? 1 : 0); }
          grains.done();
          for (let i = 0; i < 70; i++) { const a = hr(i, 3) * TAU + t * 0.2, r = Math.sqrt(hr(i, 4)) * 0.72, yMax = lerp(0.35, 1.3, d); mols.put(i, -0.45 + Math.cos(a) * r, 0.08 + hr(i, 5) * yMax, Math.sin(a) * r, i < 70 * d ? 1 : 0); }
          mols.done(); top.set(0.05 + 0.75 * d); bot.set(lerp(0.9, 0.8, d)); b.set(0.8);
        },
        poke() { spin = 1; },
      };
    },
  },

  'দ্রব ও দ্রাবক': {
    ctl: 'পানিতে কী মেশালে', ends: ['চিনি', 'তেল'], start: 0, steps: 4,
    say: (p) => ['চিনি (দ্রব) পানিতে (দ্রাবক) গুলে স্বচ্ছ দ্রবণ হলো। পানি দ্রাবক কারণ ও-ই গুলিয়ে নেয়।', 'লবণ (দ্রব) পানিতে (দ্রাবক) গুলে গেল। লবণ-পানিও একটা দ্রবণ।', 'বালি পানিতে গোলে না, তলায় জমে থাকে। তাই এটা দ্রব নয়, দ্রবণও হলো না।', 'তেল পানিতে গোলে না, ওপরে ভাসে। পানি সব কিছুর দ্রাবক নয়।'][step(p, 4)]!,
    goals: [
      { ask: 'এমন কিছু খোঁজো যা পানিতে গোলে না।', at: [0.6, 1], yes: 'বালি আর তেল পানিতে দ্রবীভূত হয় না, তাই দ্রবণ হয় না।' },
      { ask: 'লবণকে দ্রব বানিয়ে দেখো।', at: [0.25, 0.45], yes: 'লবণ দ্রব, পানি দ্রাবক। দুজনে মিলে লবণ-পানি দ্রবণ।' },
    ],
    build(k) {
      k.box('#8c5a34', 3.6, 0.12, 1.4, [0, -0.06, 0]);
      const b = beaker(k, { r: 0.85, h: 1.6, pos: [-0.2, 0, 0], liquid: '#d6ecfa', level: 0.7, opacity: 0.3 });
      const sand = k.swarm('#d9b679', 70, 0.05, 'ball', { roughness: 1 });
      const dots = k.swarm('#ffffff', 60, 0.035, 'ball', { emissive: '#ffffff', emissiveIntensity: 0.2 });
      const oil = k.rod(mat('#f2c94c', { transparent: true, opacity: 0.85 }), 0.8, 0.25, [-0.2, 1.25, 0]);
      const jar = k.group(() => { k.rod(glass('#e8f4fb', 0.35), 0.3, 0.7, [0, 0.35, 0]); }, [1.45, 0, 0]);
      const fill = k.rod(mat('#ffffff'), 0.27, 0.4, [1.45, 0.22, 0]);
      const solute = k.text('', 0.28, [1.45, 1.05, 0], '#ffe08a'); k.text('দ্রাবক: পানি', 0.26, [-0.2, 2.0, 0], '#9fd6ff');
      void jar;
      const C = ['#ffffff', '#f4f6fb', '#d9b679', '#f2c94c'], N = ['দ্রব: চিনি', 'দ্রব: লবণ', 'বালি', 'তেল'];
      return {
        update(p, t) {
          const s = step(p, 4);
          for (let i = 0; i < 60; i++) { const a = hr(i) * TAU + t * 0.2, r = Math.sqrt(hr(i, 1)) * 0.75; dots.put(i, -0.2 + Math.cos(a) * r, 0.08 + hr(i, 2) * 1.0, Math.sin(a) * r, s < 2 ? 1 : 0); }
          dots.done();
          for (let i = 0; i < 70; i++) { const a = hr(i, 3) * TAU, r = Math.sqrt(hr(i, 4)) * 0.75; sand.put(i, -0.2 + Math.cos(a) * r, 0.05 + hr(i, 5) * 0.14, Math.sin(a) * r, s === 2 ? 1 : 0); }
          sand.done(); oil.visible = s === 3; b.set(s === 3 ? 0.62 : 0.7);
          (fill.material as { color: { set(c: string): void } }).color.set(C[s]!); solute.set(N[s]!);
        },
      };
    },
  },

  'দ্রবণীয়তা': {
    ctl: 'পানির তাপমাত্রা', ends: ['২০°সে', '৮০°সে'], start: 0,
    say: (p) => { const T = 20 + 60 * p, S = sol(T); return S < 300 ? `${num(Math.round(T))}°সে-এ ১০০ গ্রাম পানিতে বড়জোর ${num(Math.round(S))} গ্রাম চিনি গোলে। বাকিটা তলায় জমে আছে।` : `${num(Math.round(T))}°সে-এ ${num(Math.round(S))} গ্রাম পর্যন্ত গোলে, তাই ৩০০ গ্রাম চিনির সবটাই গুলে গেছে!`; },
    goals: [
      { ask: '৩০০ গ্রাম চিনির সবটা গুলিয়ে ফেলো।', at: [0.75, 1], yes: 'গরম পানিতে চিনির দ্রবণীয়তা বেশি, তাই বেশি চিনি গোলে।' },
    ],
    build(k) {
      k.box('#4a5570', 3.6, 0.1, 1.4, [0, -0.05, 0]);
      const b = beaker(k, { r: 0.8, h: 1.5, pos: [-0.6, 0.0, 0], liquid: '#d6ecfa', level: 0.7, opacity: 0.35 });
      const pile = k.lathe('#ffffff', [[0, 0.5], [0.75, 0.02], [0, 0.02]], [-0.6, 0.02, 0]);
      const th = thermometer(k, [0.55, 0, 0.1], 1.7);
      const bar = k.bar('#ffd24a', 0.38, 1.6, [1.5, 0, 0], 'গুলতে পারে');
      const line = k.box('#ff7a7a', 0.6, 0.03, 0.03, [1.5, 1.6 * 300 / 400, 0.15]);
      k.text('৩০০ গ্রাম ঢালা', 0.22, [1.5, 1.6 * 300 / 400 + 0.18, 0.15], '#ffb0b0');
      void line;
      return {
        update(p, t) {
          const T = 20 + 60 * p, S = sol(T), left = clamp((300 - S) / 100);
          pile.scale.set(Math.max(0.01, Math.sqrt(left)), Math.max(0.01, left), Math.max(0.01, Math.sqrt(left))); pile.visible = left > 0.01;
          b.color(mixc('#d6ecfa', '#fbf3dc', clamp(S / 300)).getStyle());
          th.set(T / 100); bar.set(S / 400);
        },
      };
    },
  },

  'ছাঁকন': {
    ctl: 'কতটা চা ঢাললে', ends: ['একটুও না', 'পুরোটা'], start: 0,
    say: (p) => p < 0.08 ? 'কেটলিতে চা-পাতা মেশানো চা। কাপের ওপরে ছাঁকনি রাখা।'
      : p < 0.85 ? 'তরল চা ছাঁকনির ছোট ফুটো দিয়ে কাপে নামছে, কিন্তু বড় চা-পাতা আটকে যাচ্ছে।'
      : 'কাপে শুধু তরল চা, সব পাতা ছাঁকনিতে! না-গোলা কঠিন জিনিস এভাবেই আলাদা হয়।',
    goals: [
      { ask: 'সবটুকু চা ছেঁকে কাপে নাও।', at: [0.85, 1], yes: 'ছাঁকনির ফুটোর চেয়ে বড় কণা আটকে যায়, তরল বেরিয়ে যায়। এটাই ছাঁকন।' },
    ],
    build(k) {
      k.box('#8c5a34', 3.6, 0.12, 1.4, [0, -0.06, 0]);
      const cupT = mat('#8a4b1e', { transparent: true, opacity: 0.9 });
      k.lathe(mat('#f4f6fb', { roughness: 0.3 }), [[0, 0.01], [0.38, 0.01], [0.5, 0.75], [0.52, 0.77], [0.47, 0.77], [0.36, 0.06], [0, 0.06]], [0.55, 0, 0]);
      const tea = k.rod(cupT, 0.44, 1, [0.55, 0.06, 0]);
      const strainer = k.group(() => { k.lathe(metal('#aeb6c4', { roughness: 0.5 }), [[0, 0], [0.36, 0.18], [0.38, 0.2]]); k.ring(metal('#aeb6c4'), 0.38, 0.02, [0, 0.2, 0]); k.box(metal('#aeb6c4'), 0.6, 0.03, 0.05, [0.62, 0.2, 0]); }, [0.55, 0.85, 0]);
      const leaves = k.swarm('#3e5a24', 40, 0.06, 'box', { roughness: 0.9 });
      const pot = k.group(() => { k.lathe(mat('#d9574a', { roughness: 0.35 }), [[0, 0], [0.42, 0.02], [0.5, 0.35], [0.42, 0.7], [0.22, 0.78], [0, 0.8]]); k.tube(mat('#d9574a'), [[0.45, 0.3, 0], [0.7, 0.55, 0], [0.82, 0.78, 0]], 0.06); k.ball('#1d2433', 0.06, [0, 0.85, 0]); }, [-0.68, 1.55, 0]);
      const stream = k.rod(mat('#8a4b1e', { transparent: true, opacity: 0.85 }), 0.03, 1, [0.1, 1.5, 0]);
      const drip = k.rod(mat('#8a4b1e', { transparent: true, opacity: 0.85 }), 0.025, 0.35, [0.55, 0.7, 0]);
      return {
        update(p, t) {
          const pouring = p > 0.03 && p < 0.97; pot.rotation.z = pouring ? -0.75 : -0.2;
          const spout: V3 = [-0.68 + Math.cos(-0.75) * 0.82 - Math.sin(-0.75) * 0.78, 1.55 + Math.sin(-0.75) * 0.82 + Math.cos(-0.75) * 0.78, 0];
          const top = spout[1], bottom = 1.0; stream.visible = pouring; stream.scale.y = Math.max(0.01, top - bottom); stream.position.set(spout[0], (top + bottom) / 2, 0);
          drip.visible = pouring; tea.scale.y = Math.max(0.01, 0.62 * p); tea.position.y = 0.06 + tea.scale.y / 2; tea.visible = p > 0.02;
          const n = Math.round(40 * p); for (let i = 0; i < 40; i++) { const a = hr(i) * TAU, r = Math.sqrt(hr(i, 1)) * 0.28; leaves.put(i, 0.55 + Math.cos(a) * r, 0.88 + r * 0.45 + hr(i, 2) * 0.05 * (i / 40), Math.sin(a) * r, i < n ? 1 : 0); }
          leaves.done(); void strainer; void t;
        },
      };
    },
  },

  'বাষ্পীভবন': {
    ctl: 'কত দিন রোদে শুকাল', ends: ['০', '১০'], start: 0,
    eye: 34,
    say: (p) => p < 0.1 ? 'উপকূলের লবণ-মাঠে সমুদ্রের পানি আটকানো হলো। লবণ পানিতে গুলে আছে, দেখা যায় না।'
      : p < 0.75 ? 'রোদে পানি বাষ্প হয়ে উড়ে যাচ্ছে, কিন্তু লবণ উড়তে পারে না। পানি কমছে, লবণ থেকে যাচ্ছে।'
      : 'পানি সব উড়ে গেছে, মাঠে সাদা লবণের দানা! কক্সবাজারের লবণ-চাষিরা এভাবেই লবণ বানান।',
    goals: [
      { ask: 'পানি শুকিয়ে লবণ বের করো।', at: [0.85, 1], yes: 'বাষ্পীভবনে তরলটা উড়ে যায়, গোলা কঠিন পদার্থ পড়ে থাকে।' },
    ],
    build(k) {
      k.box('#c9a96e', 3.6, 0.1, 2.2, [0, -0.05, 0]);
      const beds = [-0.9, 0.9].map((x) => { k.box('#8a6a48', 1.6, 0.12, 1.8, [x, 0.06, 0]); k.box('#5a4630', 1.5, 0.04, 1.7, [x, 0.13, 0]); return x; });
      const waterM = mat('#4aa3d8', { transparent: true, opacity: 0.7, roughness: 0.1 });
      const water = beds.map((x) => k.box(waterM, 1.5, 0.1, 1.7, [x, 0.2, 0]));
      const salt = k.swarm('#ffffff', 90, 0.06, 'box', { roughness: 0.3, emissive: '#ffffff', emissiveIntensity: 0.15 });
      const vapor = k.swarm('#dff3ff', 20, 0.07, 'ball', { transparent: true, opacity: 0.6 });
      const sun = k.ball(glow('#ffd24a'), 0.3, [1.5, 2.2, -0.8]);
      const word = k.text('', 0.3, [-0.9, 1.6, 0]);
      void sun;
      return {
        update(p, t) {
          const w = 1 - ramp(p, 0.05, 0.85);
          water.forEach((m) => { m.scale.y = Math.max(0.02, w); m.position.y = 0.15 + 0.05 * w; m.visible = w > 0.02; });
          waterM.color.copy(mixc('#7a8fa0', '#4aa3d8', w));
          const sN = Math.round(90 * ramp(p, 0.45, 0.95));
          for (let i = 0; i < 90; i++) salt.put(i, (i % 2 ? 0.9 : -0.9) + (hr(i) - 0.5) * 1.4, 0.16 + hr(i, 1) * 0.04, (hr(i, 2) - 0.5) * 1.6, i < sN ? 0.6 + hr(i, 3) * 0.8 : 0);
          salt.done();
          for (let i = 0; i < 20; i++) { const u = (t * 0.35 + i / 20) % 1; vapor.put(i, (i % 2 ? 0.9 : -0.9) + (hr(i, 4) - 0.5) * 1.2, 0.3 + u * 1.3, (hr(i, 5) - 0.5) * 1.2, w > 0.03 && p > 0.02 ? (1 - u) : 0); }
          vapor.done(); word.set(`${num(Math.round(p * 10))} দিন`);
        },
      };
    },
  },

  'পাতন': {
    ctl: 'কতক্ষণ ফোটালে', ends: ['শুরু', 'অনেকক্ষণ'], start: 0,
    say: (p) => p < 0.15 ? 'বাঁয়ের ফ্লাস্কে লবণ-পানি গরম হচ্ছে। এখনো ১০০°সে হয়নি, বাষ্প নেই।'
      : p < 0.7 ? 'পানি ফুটছে! বাষ্প নল দিয়ে যাচ্ছে, ঠান্ডা পানির খোলে ঠান্ডা হয়ে আবার ফোঁটা ফোঁটা পানি।'
      : 'ডানের বিকারে বিশুদ্ধ পানি, লবণ একটুও নেই! লবণ রয়ে গেছে বাঁয়ের ফ্লাস্কেই। এটাই পাতন।',
    goals: [
      { ask: 'ডানের বিকারে অনেকটা বিশুদ্ধ পানি জমাও।', at: [0.7, 1], yes: 'পাতনে বাষ্প আলাদা হয়ে ঠান্ডা হয়ে বিশুদ্ধ তরল হয়, গোলা লবণ পেছনে থাকে।' },
    ],
    build(k) {
      k.box('#4a5570', 3.8, 0.1, 1.4, [0, -0.05, 0]);
      burner(k, [-1.3, 0, 0], 0.8);
      const fl = flame(k, [-1.3, 0.62, 0], 0.8);
      const f = flask(k, { r: 0.45, h: 1.0, pos: [-1.3, 0.85, 0], liquid: '#9fd6ff', fill: 0.55 });
      const saltDots = k.swarm('#ffffff', 24, 0.03);
      const cond = k.group(() => { k.rod(glass('#cfe8f7', 0.35), 0.13, 1.7, [0, 0, 0]); k.rod(glass('#e8f4fb', 0.4), 0.05, 1.9, [0, 0, 0]); }, [0.05, 1.45, 0]);
      cond.rotation.z = Math.PI / 2 - 0.36;
      k.tube(glass('#e8f4fb', 0.4), [[-1.3, 1.85, 0], [-1.3, 2.0, 0], [-0.78, 1.77, 0]], 0.05);
      const vap = k.swarm('#ffffff', 14, 0.045, 'ball', { transparent: true, opacity: 0.8 });
      const drop = k.ball(mat('#9fd6ff'), 0.05, [0.9, 1.0, 0]);
      const b = beaker(k, { r: 0.42, h: 0.9, pos: [1.05, 0, 0], liquid: '#bfe6ff', level: 0, opacity: 0.6 });
      const t1 = k.text('লবণ-পানি', 0.22, [-1.3, 2.3, 0], '#ffffff'); const t2 = k.text('', 0.24, [1.05, 1.15, 0], '#bfe6ff');
      void t1;
      return {
        update(p, t) {
          const boil = ramp(p, 0.1, 0.2), moved = ramp(p, 0.15, 1);
          fl.set(1, 1, t); f.set(0.55 * (1 - moved * 0.7)); b.set(moved * 0.7);
          for (let i = 0; i < 24; i++) { const a = hr(i) * TAU, r = Math.sqrt(hr(i, 1)) * 0.3; saltDots.put(i, -1.3 + Math.cos(a) * r, 0.9 + hr(i, 2) * 0.35 * (1 - moved * 0.7), Math.sin(a) * r, 1); }
          saltDots.done();
          for (let i = 0; i < 14; i++) { const u = (t * 0.6 + i / 14) % 1; const x = u < 0.3 ? -1.3 : lerp(-1.3, 0.85, (u - 0.3) / 0.7), y = u < 0.3 ? lerp(1.3, 1.95, u / 0.3) : lerp(1.9, 1.15, (u - 0.3) / 0.7); vap.put(i, x, y, 0.03, boil * (u < 0.55 ? 1 : 0.6)); }
          vap.done();
          const du = (t * 1.3) % 1; drop.position.y = 1.0 - du * 0.5; drop.visible = boil > 0.5;
          t2.set(moved > 0.1 ? 'বিশুদ্ধ পানি' : '');
        },
      };
    },
  },

  'চুম্বক পৃথকীকরণ': {
    ctl: 'চুম্বক কত কাছে', ends: ['দূরে', 'একদম কাছে'], start: 0,
    say: (p) => p < 0.25 ? 'থালায় বালি আর লোহার গুঁড়া মেশানো। চুম্বক এখনো অনেক দূরে।'
      : p < 0.8 ? 'চুম্বক কাছে আসতেই লোহার গুঁড়া লাফিয়ে উঠে চুম্বকে লেগে যাচ্ছে!'
      : 'সব লোহার গুঁড়া চুম্বকে, থালায় শুধু বালি। বালি চুম্বকে আকৃষ্ট হয় না।',
    goals: [
      { ask: 'বালি থেকে সব লোহা আলাদা করো।', at: [0.85, 1], yes: 'চুম্বক শুধু লোহার মতো চৌম্বক পদার্থ টানে। তাই মিশ্রণ সহজে আলাদা হয়।' },
    ],
    build(k) {
      k.box('#4a5570', 3.2, 0.1, 1.4, [0, -0.05, 0]);
      k.lathe(mat('#f4f6fb'), [[0, 0.02], [1.0, 0.02], [1.15, 0.15], [1.2, 0.16]], [0, 0, 0]);
      const sand = k.swarm('#d9b679', 90, 0.045, 'ball', { roughness: 1 });
      const iron = k.swarm('#2a2d34', 60, 0.055, 'box', { metalness: 0.6, roughness: 0.4 });
      const mag = k.group(() => {
        k.ring(mat('#d93a3a'), 0.35, 0.11, [0, 0.35, 0], [0, 0, 0], Math.PI);
        k.rod(mat('#d93a3a'), 0.11, 0.35, [-0.35, 0.17, 0]); k.rod(mat('#d93a3a'), 0.11, 0.35, [0.35, 0.17, 0]);
        k.rod(metal('#c6cede'), 0.115, 0.12, [-0.35, -0.04, 0]); k.rod(metal('#c6cede'), 0.115, 0.12, [0.35, -0.04, 0]);
      }, [0, 2.3, 0]);
      mag.scale.setScalar(1.4);
      for (let i = 0; i < 90; i++) { const a = hr(i) * TAU, r = Math.sqrt(hr(i, 1)) * 0.95; sand.put(i, Math.cos(a) * r, 0.06 + hr(i, 2) * 0.06, Math.sin(a) * r * 0.9, 1); }
      sand.done();
      return {
        update(p, t) {
          const y = lerp(2.4, 0.95, p); mag.position.y = y;
          for (let i = 0; i < 60; i++) {
            const a = hr(i, 3) * TAU, r = Math.sqrt(hr(i, 4)) * 0.95, x0 = Math.cos(a) * r, z0 = Math.sin(a) * r * 0.9;
            const need = 0.25 + hr(i, 5) * 0.55 + r * 0.1, on = ramp(p, need, need + 0.06);
            const tip = i % 2 ? 0.49 : -0.49, tx = tip + (hr(i, 6) - 0.5) * 0.22, ty = y - 0.18 - hr(i, 7) * 0.14;
            iron.put(i, lerp(x0, tx, on), lerp(0.09, ty, on) + Math.sin(t * 9 + i) * 0.01 * on, lerp(z0, (hr(i, 8) - 0.5) * 0.2, on), 1);
          }
          iron.done();
        },
      };
    },
  },

  'ক্রোমাটোগ্রাফি': {
    ctl: 'কত মিনিট কেটেছে', ends: ['০', '২০'], start: 0,
    say: (p) => p < 0.1 ? 'ফিল্টার কাগজে কালো মার্কারের একটা ফোঁটা। কাগজের নিচের প্রান্ত পানিতে ডোবানো।'
      : p < 0.6 ? 'পানি কাগজ বেয়ে উঠছে আর কালির রংগুলোকে সঙ্গে টেনে নিচ্ছে। কেউ জোরে ছোটে, কেউ ধীরে।'
      : 'কালো কালির ভেতরে লুকিয়ে ছিল নীল, লাল আর হলুদ! প্রতিটা রং আলাদা উচ্চতায় থেমেছে।',
    goals: [
      { ask: 'কালো কালির ভেতরের সব রং আলাদা করো।', at: [0.7, 1], yes: 'কাগজে যে রং কম আটকায় সে বেশি দূর ওঠে। তাই মিশ্রিত রং আলাদা হয়ে যায়।' },
    ],
    build(k) {
      k.box('#4a5570', 3.0, 0.1, 1.4, [0, -0.05, 0]);
      const b = beaker(k, { r: 0.65, h: 2.6, pos: [0, 0, 0], liquid: '#cfe8f7', level: 0.1, opacity: 0.4 });
      k.rod('#8c5a34', 0.04, 1.8, [0, 2.65, 0.0], [0, 0, Math.PI / 2]);
      const paper = k.box('#fbfaf5', 0.75, 2.4, 0.02, [0, 1.42, 0]); void paper;
      const wet = k.box(mat('#dbe9f3'), 0.75, 1, 0.022, [0, 0.3, 0]);
      k.box('#a9b0bb', 0.75, 0.01, 0.025, [0, 0.55, 0]);
      const spots = ['#2a2a2a', '#ffd23a', '#e6337a', '#2f5fd0'].map((c) => { const s = k.ball(mat(c, { roughness: 1 }), 0.13, [0, 0.55, 0.02]); s.scale.set(1.4, 0.7, 0.15); return s; });
      const word = k.text('', 0.3, [1.3, 2.3, 0]);
      return {
        update(p) {
          const front = lerp(0.3, 2.45, ramp(p, 0.02, 0.95));
          wet.scale.y = front - 0.22; wet.position.y = 0.22 + (front - 0.22) / 2;
          const sp = [0, 0.85, 0.55, 0.3], go = clamp((front - 0.55) / 1.9);
          spots.forEach((s, i) => { if (i === 0) { s.visible = go < 0.15; return; } s.position.y = 0.55 + go * 1.85 * sp[i]!; s.scale.set(1.4, 0.7 + go * 0.5, 0.15); (s.material as { opacity: number; transparent: boolean }).transparent = true; (s.material as { opacity: number }).opacity = ramp(go, 0.02, 0.15); });
          word.set(`${num(Math.round(p * 20))} মিনিট`); b.set(0.1);
        },
      };
    },
  },

  'ঘন-হালকা স্তর': {
    ctl: 'কতক্ষণ রেখে দিলে', ends: ['এইমাত্র ঝাঁকানো', 'অনেকক্ষণ'], start: 0, tap: 'আবার ঝাঁকাও',
    say: (p) => p < 0.15 ? 'মধু, পানি আর তেল একসাথে ঝাঁকানো। সব ঘোলা আর মিশে আছে।'
      : p < 0.75 ? 'ধীরে ধীরে ভারী মধু নিচে নামছে, হালকা তেল ওপরে ভেসে উঠছে।'
      : 'তিনটা স্তর! সবচেয়ে ঘন মধু নিচে, মাঝে পানি, সবচেয়ে হালকা তেল ওপরে।',
    goals: [
      { ask: 'তরলগুলোকে স্তরে স্তরে আলাদা হতে দাও।', at: [0.8, 1], yes: 'ঘন তরল নিচে নামে, হালকা তরল ওপরে ভাসে। তাই নিজে থেকেই স্তর হয়।' },
    ],
    build(k) {
      k.box('#4a5570', 3.2, 0.1, 1.4, [0, -0.05, 0]);
      const jar = k.group(() => { k.lathe(glass('#e8f4fb', 0.25), [[0, 0.01], [0.65, 0.01], [0.68, 0.05], [0.68, 2.0], [0.72, 2.04]]); }, [-0.4, 0, 0]);
      const C = ['#d9901c', '#4aa3d8', '#f2d24c'], Y: [number, number][] = [[0.03, 0.6], [0.6, 1.2], [1.2, 1.75]];
      const layers = C.map((c) => k.rod(mat(c, { transparent: true, opacity: 0.75, depthWrite: false }), 0.64, 1, [-0.4, 0, 0]));
      const murk = k.rod(mat('#b99a5c', { transparent: true, opacity: 0.85, depthWrite: false }), 0.64, 1.72, [-0.4, 0.89, 0]);
      const blobs = k.swarm('#ffffff', 60, 0.08, 'ball', { transparent: true, opacity: 0.85 });
      for (let i = 0; i < 60; i++) blobs.tint(i, C[i % 3]!);
      const names = ['মধু', 'পানি', 'তেল'].map((n, i) => k.text(n, 0.26, [0.75, (Y[i]![0] + Y[i]![1]) / 2, 0], C[i]!));
      let shake = 0;
      void jar;
      return {
        update(p, t, dt) {
          shake = Math.max(0, shake - dt * 0.5);
          const s = Math.max(ramp(p, 0.05, 0.8), 0) * (1 - ramp(shake, 0.2, 0.6));
          layers.forEach((m, i) => { const [a, b2] = Y[i]!, mid = (a + b2) / 2, h = (b2 - a) * s; m.scale.y = Math.max(0.01, h); m.position.y = mid; m.visible = s > 0.05; });
          (murk.material as { opacity: number }).opacity = 0.85 * (1 - s);
          for (let i = 0; i < 60; i++) { const L = i % 3, [a, b2] = Y[L]!, a0 = hr(i) * TAU + t * (1 - s), r = Math.sqrt(hr(i, 1)) * 0.55, y0 = 0.1 + hr(i, 2) * 1.6, y1 = a + 0.05 + hr(i, 3) * (b2 - a - 0.1); blobs.put(i, -0.4 + Math.cos(a0) * r, lerp(y0, y1, s), Math.sin(a0) * r, (1 - s) * (0.7 + hr(i, 4) * 0.6)); }
          blobs.done(); names.forEach((n) => { n.visible = s > 0.7; });
          jarShake(t);
        },
        poke() { shake = 1; },
      };
      function jarShake(t: number) { const j = jar as unknown as { rotation: { z: number } }; j.rotation.z = Math.sin(t * 25) * 0.06 * ramp(shake, 0.6, 1); }
    },
  },
};
export default scenes;
