/** ঔষধি ও মশলা গাছ: nine herbs and spices, each doing the thing that makes it useful. */
import { type Group } from 'three';
import { type CategoryScenes, type V3, clamp, lerp, ramp, num, mat, glass, glow, mixc, TAU } from './kit';
import { face, LEAF, LEAF_D, LEAF_L, BARK, SOIL, SOIL_D, WATER, soil, pot, leaf, leafPts, bunch, boxGeo, stickGeo, thermo, noShadow, sun, tree } from './life-parts';

const fr = (v: number) => v - Math.floor(v);
const hash = (i: number, s = 1) => fr(Math.sin(i * 12.9898 * s + s * 4.1) * 43758.5453);

const scenes: CategoryScenes = {
  'তুলসী': {
    ctl: 'পাতা কতটা চটকানো', ends: ['গোটা পাতা', 'ভালো করে চটকানো'], start: 0.35,
    say: (p) => p < 0.12 ? 'গোটা পাতায় সুগন্ধি তেল ছোট ছোট থলিতে বন্ধ। কাছে গেলেও গন্ধ প্রায় নেই।'
      : p < 0.7 ? 'পাতা চটকালে থলি ফেটে তেল বাতাসে মিশছে। গন্ধ ধীরে ধীরে নাকের দিকে যাচ্ছে।'
      : 'তীব্র ঝাঁঝালো গন্ধ নাকে পৌঁছেছে! সর্দি-কাশিতে তুলসী পাতার রস খাওয়ার চল অনেক পুরনো।',
    goals: [
      { ask: 'তুলসীর গন্ধ নাক পর্যন্ত পৌঁছাও।', at: [0.75, 1], yes: 'পাতা ভাঙলে তেলের থলি ফাটে, তেলের অণু বাতাসে ভেসে নাকে পৌঁছায়।' },
      { ask: 'পাতা গোটা রাখো। গন্ধ কি আসে?', at: [0, 0.1], yes: 'গোটা পাতায় তেল থলিতে আটকা থাকে, তাই গন্ধ কম।' },
    ],
    build(k) {
      const m = k.model('tulsiSpecimen', 1.8, [-1.4, 0, -0.2]);
      const kid = k.person({ shirt: '#f0b429', scale: 0.9 }, [1.5, 0, 0.2], -0.5);
      const hand = k.group(() => {
        k.ball('#c68a5a', 0.13, [0, 0, 0]).scale.set(1.2, 0.8, 0.9);
        k.shape(LEAF, leafPts(0.3, 0.12), 0.02, [-0.05, 0.08, 0.05], [0, 0, -1.2], true);
      }, [-0.3, 1.1, 0.4]);
      const bubs = k.swarm('#7fe0c0', 26, 0.03, 'ball', { emissive: '#3fc090', emissiveIntensity: 0.7 });
      const oil = k.swarm('#d8f07a', 10, 0.04, 'ball', { emissive: '#a0c030', emissiveIntensity: 0.6 });
      const nose = k.text('', 0.26, [1.5, 2.0, 0.4], '#c8ffe0');
      return (p, t) => {
        const c = ramp(p, 0.05, 1);
        hand.rotation.z = Math.sin(t * 6) * 0.15 * c; hand.scale.set(1, lerp(1, 0.75, c), 1);
        for (let i = 0; i < 10; i++) oil.put(i, -0.35 + (hash(i) - 0.5) * 0.25, 1.1 + (hash(i, 2) - 0.5) * 0.15, 0.5, c > 0.1 ? 1 : 0.6);
        oil.done();
        const reach = ramp(p, 0.1, 0.75);
        let at = 0;
        for (let i = 0; i < 26; i++) {
          const u = fr(t * 0.25 + i / 26), on = i / 26 < c, d = u * lerp(0.4, 1.05, reach);
          const x = lerp(-0.3, 1.45, d), y = lerp(1.15, 1.35, d) + Math.sin(u * 9 + i) * 0.12;
          if (on && d > 0.95) at++;
          bubs.put(i, x, y, 0.4 + Math.cos(i) * 0.1, on ? 1 - u * 0.3 : 0);
        }
        bubs.done();
        nose.set(reach > 0.95 ? 'গন্ধ পাচ্ছি!' : ''); nose.visible = reach > 0.95;
        kid.mood(reach > 0.95 ? 1 : 0); void at; void m;
      };
    },
  },

  'নিম': {
    ctl: 'নিমপাতার রস কতটা ছিটানো', ends: ['একটুও না', 'অনেক'], start: 0.4,
    say: (p) => p < 0.15 ? 'বেগুনগাছে পোকা পাতা খেয়ে ঝাঁঝরা করছে।'
      : p < 0.7 ? 'নিমপাতার তেতো রসের গন্ধ-স্বাদ পোকারা সহ্য করতে পারে না। ওরা খাওয়া কমিয়ে সরে যাচ্ছে।'
      : 'পোকা চলে গেছে, নতুন পাতা অক্ষত! কৃষকেরা নিমের রস প্রাকৃতিক কীটনাশক হিসেবে ব্যবহার করেন।',
    goals: [
      { ask: 'বেগুনগাছ থেকে সব পোকা তাড়াও।', at: [0.8, 1], yes: 'নিমের তেতো উপাদান পোকার খাওয়া আর বাড়া বন্ধ করে দেয়।' },
      { ask: 'নিম ছাড়া পোকারা কী করে, দেখো।', at: [0, 0.1], yes: 'কিছু না দিলে পোকা পাতা খেয়ে গাছ দুর্বল করে দেয়।' },
    ],
    build(k) {
      tree(k, [-1.6, 0, -0.6], 2.6, '#3a7a34');
      for (let i = 0; i < 4; i++) k.group(() => { k.rod('#5a7a3a', 0.008, 0.6, [0, 0, 0], [0, 0, Math.PI / 2]); for (let j = 0; j < 9; j++) k.shape('#3f8a3a', leafPts(0.13, 0.035), 0.01, [(j - 4) * 0.065, 0, 0.01], [0, 0, (j % 2 ? 1 : -1) * 0.7 + Math.PI], true); }, [-1.6 + (i - 1.5) * 0.45, 1.25 + (i % 2) * 0.25, 0.55]).rotation.z = (i - 1.5) * 0.3;
      k.text('নিমের পাতা', 0.22, [-1.6, 1.0, 0.8], '#d8f0c0');
      k.text('নিমগাছ', 0.24, [-1.6, 0.25, 0.6], '#d8f0c0');
      pot(k, [0.7, 0, 0.2], 0.45, 0.38);
      k.rod(LEAF_D, 0.035, 0.9, [0.7, 0.9, 0.2]);
      const LM = [0, 1, 2, 3, 4, 5].map(() => mat(LEAF));
      const leaves: Group[] = [];
      for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; leaves.push(k.group(() => { k.shape(LM[i]!, leafPts(0.42, 0.18), 0.025, [0, 0, 0], [0, 0, 0], true); }, [0.7, 0.65 + i * 0.13, 0.25])); leaves[i]!.rotation.z = s * (1.1 - i * 0.07); }
      k.ball('#5a2a6a', 0.09, [0.85, 0.75, 0.3]).scale.set(0.7, 1.4, 0.7);
      const holes = k.swarm('#2a1a14', 18, 0.03);
      const bugs = k.swarm('#c0e040', 14, 0.055, 'ball', { emissive: '#406010', emissiveIntensity: 0.3 });
      const spray = k.group(() => { k.rod('#2f7a4a', 0.09, 0.35, [0, 0, 0]); k.rod('#e8eef6', 0.03, 0.15, [0, 0.25, 0]); k.box('#e8eef6', 0.12, 0.04, 0.04, [0.06, 0.32, 0]); }, [1.8, 1.05, 0.3]);
      const mist = k.swarm('#a8e0a0', 24, 0.03, 'ball', { transparent: true, opacity: 0.6 });
      const pts: V3[] = Array.from({ length: 14 }, (_, i) => { const L = leaves[i % 6]!, s = i % 12 < 6 ? 0.1 : 0.22; return [0.7 + Math.cos(L.rotation.z + Math.PI / 2) * -s * 0 + (i % 2 ? 0.15 : -0.15) * (1 + (i % 3) * 0.3), 0.7 + (i % 6) * 0.13 + 0.05, 0.3]; });
      return (p, t) => {
        const s = ramp(p, 0.05, 0.8);
        for (let i = 0; i < 14; i++) { const q = pts[i]!, gone = i / 14 < s, away = gone ? ramp(p, 0.05 + i / 14 * 0.75, 0.15 + i / 14 * 0.75) : 0; bugs.put(i, q[0] + away * (i % 2 ? 1.6 : -1.2) + Math.sin(t * 3 + i) * 0.01, q[1] + away * 1.2, q[2], away >= 1 ? 0 : 1); }
        bugs.done();
        for (let i = 0; i < 18; i++) { const q = pts[i % 14]!; holes.put(i, q[0] + 0.05 * (i % 2 ? 1 : -1), q[1] - 0.04, q[2] - 0.01, i / 18 < 1 - s * 0.85 ? 1 : 0); }
        holes.done();
        LM.forEach((m) => m.color.copy(mixc('#9aa040', LEAF, s)));
        spray.rotation.z = 0.5;
        for (let i = 0; i < 24; i++) { const u = fr(t * 0.9 + i / 24); mist.put(i, lerp(1.7, 0.9, u), 1.35 - u * 0.4 + (hash(i) - 0.5) * u * 0.6, 0.3 + (hash(i, 2) - 0.5) * 0.3, i / 24 < p ? 1 + u : 0); }
        mist.done();
      };
    },
  },

  'অ্যালোভেরা': {
    ctl: 'কত দিন পানি দেওয়া হয়নি', ends: ['আজই দেওয়া', 'দুই মাস'], start: 0.3,
    say: (p) => p < 0.15 ? 'দুটো গাছই তাজা। বাঁয়ে অ্যালোভেরা, ডানে পাতলা পাতার একটা সাধারণ গাছ।'
      : p < 0.5 ? 'পানি নেই। পাতলা পাতার গাছ নেতিয়ে পড়ছে, কিন্তু অ্যালোভেরা এখনো টানটান।'
      : 'অ্যালোভেরার মোটা পাতার ভেতরের জেলিতে পানি জমা থাকে, তাই দুই মাসেও সে টিকে আছে!',
    goals: [
      { ask: 'দুটো গাছেরই পানি বন্ধ রাখো, দেখো কে টিকে থাকে।', at: [0.6, 1], yes: 'মোটা রসালো পাতায় জমা পানি দিয়ে অ্যালোভেরা খরা পার করে।' },
      { ask: 'দুটো গাছকেই তাজা অবস্থায় ফিরিয়ে আনো।', at: [0, 0.1], yes: 'পানি পেলে দুটো গাছই সতেজ থাকে।' },
    ],
    build(k) {
      const aloe = k.model('aloeVeraScan', 1.6, [-1.3, 0, 0]);
      pot(k, [1.2, 0, 0], 0.5, 0.4);
      const stem = k.group(() => { k.rod(LEAF_D, 0.03, 0.8, [0, 0.4, 0]); }, [1.2, 0.5, 0]);
      const LM = mat(LEAF_L);
      const lv = [0, 1, 2, 3, 4, 5].map((i) => k.group(() => { k.shape(LM, leafPts(0.38, 0.11), 0.015, [0, 0, 0], [0, 0, 0], true); }, [1.2, 0.65 + i * 0.12, 0.03]));
      const cut = k.group(() => {
        k.ball('#5a8a4a', 0.3, [0, 0, -0.02]).scale.set(1.3, 0.55, 0.2);
        k.ball(glass('#e8f8e0', 0.85), 0.26, [0, 0, 0.02]).scale.set(1.25, 0.48, 0.2);
      }, [-1.3, 1.9, 0.3]);
      const gel = cut.children[1]!;
      k.text('পাতার ভেতরে পানি-জেলি', 0.22, [-1.3, 2.35, 0.3], '#e0ffd0');
      const sunG = sun(k, [0, 3.0, -0.8], 0.3);
      const tag = k.text('', 0.26, [0, 0.25, 0.8]);
      return (p) => {
        noShadow(aloe);
        const d = Math.round(p * 60); tag.set(`${num(d)} দিন`);
        const wilt = ramp(p, 0.08, 0.45);
        stem.rotation.z = -wilt * 0.6;
        lv.forEach((l, i) => { const s = i % 2 ? 1 : -1; l.rotation.z = s * lerp(1.1 - i * 0.07, 2.6, wilt); l.position.x = 1.2 + Math.sin(-wilt * 0.6) * (i * 0.12); });
        LM.color.copy(mixc(LEAF_L, '#a89a50', ramp(p, 0.2, 0.6)));
        gel.scale.set(1.25, lerp(0.48, 0.34, p), 0.2); void sunG;
      };
    },
  },

  'আদা': {
    ctl: 'আদা লাগানোর পর কত সপ্তাহ', ends: ['আজ', 'চার মাস'], start: 0.3,
    say: (p) => p < 0.15 ? 'আদার এক টুকরো মাটিতে পোঁতা হলো। এর গায়ের ছোট গিঁটগুলো আসলে কুঁড়ি।'
      : p < 0.55 ? 'গিঁট থেকে ওপরে সবুজ কাণ্ড, নিচে সরু শিকড় বেরোচ্ছে। আদা তাই মূল নয়, মাটির নিচের কাণ্ড!'
      : 'পাতাওয়ালা নতুন গাছ উঠেছে, আর মাটির নিচে নতুন আদার আঙুল তৈরি হচ্ছে।',
    goals: [
      { ask: 'আদার গিঁট থেকে মাটির ওপরে পাতা ওঠাও।', at: [0.55, 1], yes: 'মাটির নিচের কাণ্ডের কুঁড়ি থেকে নতুন গাছ হয়, বীজ লাগে না।' },
      { ask: 'যেদিন আদা পোঁতা হলো, সেদিনে ফিরে যাও।', at: [0, 0.1], yes: 'শুরুতে শুধু একটা টুকরো, কিন্তু তাতে কুঁড়ি তৈরি থাকে।' },
    ],
    build(k) {
      const top = 1.1, s = soil(k, 3.2, top, 0.9), z = s.front;
      const g = k.group(() => { k.model('gingerRoot', 0.95, [0, 0, 0]); }, [0.48, 0.45, z + 0.12]);
      g.rotation.z = Math.PI / 2;
      const buds = [-0.3, 0.05, 0.3].map((x) => k.ball('#e8c070', 0.05, [x, 0.62, z + 0.05]));
      const shoots = [-0.3, 0.05, 0.3].map((x, i) => k.group(() => { k.rod(LEAF_D, 0.025, 1, [0, 0.5, 0]); for (let j = 0; j < 5; j++) k.shape(LEAF, leafPts(0.4, 0.07), 0.01, [0, 0.4 + j * 0.13, 0.02], [0, 0, (j % 2 ? 1 : -1) * 0.8], true); }, [x, 0.62, z + 0.05 - i * 0.01]));
      const roots = bunch(k, stickGeo(0.008, 5), mat('#e8dcc0'), 14);
      const fingers = [-0.45, 0.45, 0.62].map((x) => k.ball('#d8b070', 0.09, [x, 0.38, z + 0.02]));
      k.text('কুঁড়ি', 0.22, [-0.95, 0.95, z + 0.1], '#ffe0a0');
      const tag = k.text('', 0.26, [1.1, 2.8, 0.3]);
      return (p, t) => {
        tag.set(`${num(Math.round(p * 16))} সপ্তাহ`);
        const sh = ramp(p, 0.1, 0.7);
        shoots.forEach((g2, i) => { const v = Math.max(0.001, sh * (1 - i * 0.15)); g2.scale.set(1, v * 1.5, 1); g2.visible = sh > 0.01; g2.rotation.z = Math.sin(t * 0.7 + i) * 0.03; });
        buds.forEach((b) => b.scale.setScalar(lerp(1, 0.5, sh)));
        const rl = ramp(p, 0.08, 0.5);
        for (let i = 0; i < 14; i++) { const x = -0.45 + (i / 13) * 0.9, a = (hash(i) - 0.5) * 0.8; roots.put(i, x, 0.3, z + 0.03, 1, Math.max(0.001, rl * (0.2 + hash(i, 2) * 0.12)), 1, 0, 0, Math.PI + a); }
        roots.done();
        fingers.forEach((f, i) => { const v = ramp(p, 0.55 + i * 0.1, 0.85 + i * 0.05); f.visible = v > 0.01; f.scale.set(Math.max(0.01, v) * 1.6, Math.max(0.01, v), Math.max(0.01, v)); });
      };
    },
  },

  'হলুদ': {
    ctl: 'হলুদ-গোলা পানিতে কী মেশাও', ends: ['লেবুর রস', 'সাবান পানি'], start: 0.5,
    say: (p) => p < 0.4 ? 'লেবুর টক রসে হলুদ-গোলা পানি উজ্জ্বল হলুদই থাকে।'
      : p < 0.62 ? 'শুধু পানিতে হলুদ গোলানো। রং হলুদ। এবার সাবান বা লেবু মেশাও।'
      : 'সাবানে হলুদ লাল হয়ে গেল! ক্ষার পেলে হলুদের রং বদলায়। তাই কাপড়ের হলুদ দাগে সাবান দিলে লাল হয়।',
    goals: [
      { ask: 'হলুদ পানিকে লাল বানাও।', at: [0.85, 1], yes: 'হলুদের কারকিউমিন ক্ষার পেলে লালচে হয়। হলুদ তাই ঘরে বানানো নির্দেশক।' },
      { ask: 'লেবুর রস মেশাও। রং কি বদলায়?', at: [0, 0.15], yes: 'অম্লে হলুদ হলুদই থাকে। রং বদলায় শুধু ক্ষারে।' },
    ],
    build(k) {
      k.model('turmericRootScan', 0.7, [-1.7, 0, 0.3]);
      k.text('কাঁচা হলুদ', 0.22, [-1.7, 0.7, 0.5], '#ffe7a0');
      k.lathe(glass('#e6f4ff', 0.2), [[0, 0], [0.42, 0], [0.45, 1.1], [0.42, 1.1], [0.4, 0.03], [0, 0.03]]);
      const LM = mat('#f2c020', { transparent: true, opacity: 0.85, roughness: 0.2 });
      k.rod(LM, 0.39, 0.8, [0, 0.43, 0]);
      const lemon = k.group(() => { k.ball('#f2e040', 0.22, [0, 0, 0]).scale.set(1.3, 1, 1); k.ball('#f8f0a0', 0.19, [0.2, 0, 0]).scale.set(0.2, 0.9, 0.9); }, [-0.75, 1.6, 0]);
      const soapB = k.group(() => { k.rod('#7ac0e8', 0.14, 0.45, [0, 0, 0]); k.rod('#f0f4f8', 0.04, 0.12, [0, 0.28, 0]); }, [0.75, 1.6, 0]);
      const drops = k.swarm('#ffffff', 10, 0.035, 'drop');
      const swirl = k.swarm('#ffffff', 16, 0.03, 'ball', { transparent: true, opacity: 0.7 });
      const strip = k.group(() => { k.box('#f4f0e6', 0.5, 0.7, 0.02, [0, 0, 0]); }, [1.8, 0.75, 0]);
      const stain = k.ball(mat('#f2c020'), 0.12, [1.8, 0.75, 0.02]); stain.scale.set(1, 1, 0.08);
      return (p, t) => {
        const base = ramp(p, 0.62, 0.9), acid = 1 - ramp(p, 0, 0.4);
        const col = mixc('#f2c020', '#b8282a', base);
        LM.color.copy(acid > 0.01 ? mixc('#f2c020', '#f6dc30', acid) : col); (stain.material as typeof LM).color.copy(col);
        lemon.visible = p < 0.4; soapB.visible = p > 0.62; lemon.rotation.z = -0.6; soapB.rotation.z = 0.6;
        const fromX = p < 0.5 ? -0.55 : 0.55, on = p < 0.4 || p > 0.62;
        for (let i = 0; i < 10; i++) { const u = fr(t * 0.9 + i / 10); drops.put(i, fromX * (1 - u), 1.45 - u * 0.6, 0, on ? 1 : 0); drops.tint(i, p < 0.5 ? '#f6e86a' : '#cfe8ff'); }
        drops.done();
        for (let i = 0; i < 16; i++) { const a = t * 2 + i / 16 * TAU; swirl.put(i, Math.cos(a) * 0.25, 0.5 + (i % 4) * 0.12, Math.sin(a) * 0.25, on ? 0.8 : 0); }
        swirl.done(); void strip;
      };
    },
  },

  'দারুচিনি': {
    ctl: 'ছাল কত দিন রোদে শুকানো', ends: ['আজ তোলা', 'দশ দিন'], start: 0.35,
    say: (p) => p < 0.15 ? 'দারুচিনি গাছের ডাল থেকে ভেতরের নরম ছাল ছাড়িয়ে তোলা হলো। এখন ছাল চ্যাপ্টা, ভেজা।'
      : p < 0.7 ? 'রোদে শুকাতে শুকাতে ছালের ভেতরের দিক বেশি সংকুচিত হয়, তাই ছাল নিজে নিজে গুটিয়ে যাচ্ছে।'
      : 'পুরো গুটিয়ে কাঠির মতো দারুচিনি! এটা আসলে গাছের ছাল, তাই এত সুগন্ধি আর মিষ্টি ঝাঁঝ।',
    goals: [
      { ask: 'ছাল শুকিয়ে পুরো গুটিয়ে কাঠি বানাও।', at: [0.85, 1], yes: 'শুকনো দারুচিনির কাঠি আসলে গোল করে গুটানো গাছের ছাল।' },
      { ask: 'সদ্য তোলা ছালটা দেখো।', at: [0, 0.1], yes: 'তাজা ছাল চ্যাপ্টা আর হালকা রঙের। শুকালে বাদামি হয় আর গুটিয়ে যায়।' },
    ],
    build(k) {
      k.taper(BARK, 0.13, 0.16, 2.2, [-1.8, 1.1, -0.2]);
      k.box('#c89a60', 0.14, 0.5, 0.05, [-1.8, 0.9, -0.06]);
      k.ball('#2f6a34', 0.6, [-1.8, 2.4, -0.2]).scale.set(1, 0.7, 0.8);
      k.text('দারুচিনি গাছ', 0.22, [-1.8, 0.2, 0.4], '#d8f0c0');
      k.box('#b8a070', 2.0, 0.05, 1.0, [0.2, 0.025, 0.1]);
      const BM = mat('#c89a60', { roughness: 0.8 });
      const strip = bunch(k, boxGeo(), BM, 16);
      const stick = k.model('cinnamonStickScan', 1.0, [1.75, 0, 0.6], 0.3);
      k.text('বাজারের দারুচিনি', 0.22, [1.75, 0.5, 0.8], '#ffe0c0');
      const sunG = sun(k, [0.2, 2.9, -0.8], 0.32);
      const tag = k.text('', 0.26, [0.2, 1.9, 0.4]);
      const N = 16, L = 1.5, seg = L / N;
      return (p) => {
        tag.set(`${num(Math.round(p * 10))} দিন`);
        BM.color.copy(mixc('#d8b080', '#7a3a1a', ramp(p, 0, 0.8)));
        const th = lerp(0.0001, 3.3 * Math.PI, ramp(p, 0.08, 0.95)), R = L / th;
        for (let i = 0; i < N; i++) {
          const a = (i + 0.5) / N * th - th / 2;
          const x = th < 0.01 ? (i + 0.5 - N / 2) * seg : Math.sin(a) * R, y = th < 0.01 ? 0 : R - Math.cos(a) * R;
          strip.put(i, 0.2 + x, 0.08 + y, 0.1, seg * 1.05, 0.025, 0.55, 0, 0, a);
        }
        strip.done(); void sunG; void stick;
      };
    },
  },

  'এলাচ': {
    ctl: 'ফুল ফোটার পর কত মাস', ends: ['ফুল', 'শুকনো এলাচ'], start: 0,
    say: (p) => p < 0.25 ? 'এলাচগাছের ফুল ফোটে গাছের গোড়ায়, মাটির কাছাকাছি লতানো ডাঁটায়।'
      : p < 0.65 ? 'ফুল থেকে সবুজ ছোট ফল হলো। এই ফলগুলোই এলাচ।'
      : 'শুকনো এলাচ চিরে দেখো: ভেতরে তিনটা খোপ, তাতে ছোট কালো সুগন্ধি বীজ।',
    goals: [
      { ask: 'এলাচ চিরে ভেতরের খোপ দেখো।', at: [0.8, 1], yes: 'এলাচের খোসার ভেতরে তিন খোপে কালো বীজ। গন্ধ আসে এই বীজ থেকেই।' },
      { ask: 'এলাচগাছের ফুল কোথায় ফোটে, দেখো।', at: [0.1, 0.25], yes: 'এলাচের ফুল ফোটে গোড়ার কাছে, তাই ফল তুলতে নিচু হয়ে খুঁজতে হয়।' },
    ],
    build(k) {
      const plant = k.model('cardamom', 2.2, [-0.8, 0, -0.3]);
      const FM = mat('#f4f0f6');
      const runner = k.tube('#6a8a3a', [[-0.8, 0.05, 0], [-0.2, 0.05, 0.5], [0.4, 0.06, 0.7]], 0.02);
      const flowers = k.swarm('#f4f0f6', 8, 0.05, 'ball', { emissive: '#a050a0', emissiveIntensity: 0.15 });
      const pods = k.swarm('#7aa040', 8, 0.045, 'ball');
      const big = k.group(() => {
        for (let i = 0; i < 3; i++) k.group((g) => { g.rotation.z = i / 3 * TAU; k.ball('#9aa860', 0.34, [0, 0.2, 0]).scale.set(0.7, 0.55, 0.35); k.ball('#f0ead0', 0.27, [0, 0.2, 0.06]).scale.set(0.65, 0.5, 0.3); for (let j = 0; j < 4; j++) k.ball('#2a1e16', 0.055, [(j % 2 - 0.5) * 0.12, 0.14 + Math.floor(j / 2) * 0.12, 0.14]); });
        k.ball('#e8e0c0', 0.05, [0, 0, 0.1]);
      }, [1.45, 1.4, 0.2]);
      const lab = k.text('তিনটা খোপ, কালো বীজ', 0.22, [1.45, 2.15, 0.3], '#ffe7c0');
      const fl = k.text('ফুল', 0.22, [0.1, 0.45, 0.9], '#ffe0ff');
      return (p, t) => {
        noShadow(plant);
        const st = ramp(p, 0.25, 0.6);
        for (let i = 0; i < 8; i++) { const u = (i + 0.5) / 8, x = lerp(-0.6, 0.4, u), z = lerp(0.2, 0.7, u); flowers.put(i, x, 0.12, z, p < 0.4 ? 1 - st : 0); pods.put(i, x, 0.1, z, p > 0.25 ? lerp(0.4, 1, st) : 0); pods.tint(i, mixc('#7aa040', '#b0a868', ramp(p, 0.6, 0.85))); }
        flowers.done(); pods.done();
        const o = ramp(p, 0.72, 0.9); big.visible = lab.visible = o > 0.01; big.scale.setScalar(Math.max(0.01, o)); big.rotation.y = Math.sin(t * 0.5) * 0.2;
        fl.visible = p < 0.3; void FM; void runner;
      };
    },
  },

  'পুদিনা': {
    ctl: 'কয়টা পুদিনা পাতা চিবাও', ends: ['একটাও না', 'অনেকগুলো'], start: 0.3,
    say: (p) => p < 0.1 ? 'মুখের তাপমাত্রা স্বাভাবিক, কোনো ঠান্ডা অনুভূতি নেই।'
      : p < 0.65 ? 'পুদিনার মেন্থল জিভের ঠান্ডা-টের-পাওয়া স্নায়ুকে জাগিয়ে দেয়। মস্তিষ্কে বার্তা যায়: ঠান্ডা!'
      : 'মুখ বরফের মতো ঠান্ডা লাগছে, অথচ থার্মোমিটার বলছে তাপমাত্রা একটুও কমেনি! এটা স্নায়ুর ধোঁকা।',
    goals: [
      { ask: 'সবচেয়ে ঠান্ডা অনুভূতি তৈরি করো, তারপর থার্মোমিটার দেখো।', at: [0.8, 1], yes: 'মেন্থল ঠান্ডার স্নায়ুকে চালু করে, কিন্তু মুখ আসলে ঠান্ডা হয় না।' },
      { ask: 'পুদিনা ছাড়া মুখের অবস্থা দেখো।', at: [0, 0.08], yes: 'পুদিনা না খেলে ঠান্ডার স্নায়ু চুপ থাকে।' },
    ],
    build(k) {
      k.model('mintLeavesSpecimen', 1.0, [-1.8, 0, 0.3]);
      const head = k.group(() => {
        k.ball('#d8a070', 0.85, [0, 0, 0]).scale.set(1, 1.1, 0.9);
        k.ball('#7a2a2a', 0.3, [0.32, -0.42, 0.52]).scale.set(1.2, 0.6, 0.6);
        k.ball('#e86a7a', 0.24, [0.34, -0.5, 0.6]).scale.set(1.2, 0.3, 0.6); k.ball('#cf9560', 0.12, [0.26, -0.1, 0.8]).scale.set(0.8, 1.1, 0.8);
        face(k, [0, 0, -0.06], 0.85);
      }, [0.1, 1.5, 0]);
      const nerve = k.tube('#f2d060', [[0.6, 1.15, 0.45], [0.4, 1.6, 0.4], [0.05, 1.95, 0.3]], 0.03);
      const sig = k.swarm('#7fd8ff', 10, 0.05, 'ball', { emissive: '#3fb0ff', emissiveIntensity: 1 });
      const ice = k.swarm('#dff6ff', 12, 0.05, 'box', { transparent: true, opacity: 0.8 });
      const th = thermo(k, [1.6, 0.3, 0.2], 1.3);
      const tt = k.text('মুখের তাপমাত্রা ৩৭°', 0.22, [1.6, 1.95, 0.3], '#ffd0d0');
      const brain = k.text('', 0.26, [0.1, 2.75, 0.3], '#bfe6ff');
      const leaves = k.swarm('#5ab04a', 8, 0.05, 'ball');
      return (p, t) => {
        const c = ramp(p, 0.05, 0.85);
        for (let i = 0; i < 8; i++) leaves.put(i, 0.55 + (hash(i) - 0.5) * 0.25, 1.12, 0.5, i / 8 < p ? 1 : 0);
        leaves.done();
        for (let i = 0; i < 10; i++) { const u = fr(t * lerp(0.2, 1.2, c) + i / 10), q = u < 0.5 ? [lerp(0.6, 0.4, u * 2), lerp(1.15, 1.6, u * 2)] : [lerp(0.4, 0.05, u * 2 - 1), lerp(1.6, 1.95, u * 2 - 1)]; sig.put(i, q[0]!, q[1]!, 0.42, i / 10 < c ? 1 : 0); }
        sig.done();
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.3; ice.put(i, 0.55 + Math.cos(a) * 0.45, 1.1 + Math.sin(a) * 0.25, 0.55, c > 0.3 ? c * 0.9 : 0); }
        ice.done();
        th.set(0.62); brain.set(c > 0.15 ? 'ঠান্ডা লাগছে!' : ''); brain.visible = c > 0.15; void nerve; void tt;
      };
    },
  },

  'থানকুনি': {
    ctl: 'মাটি কতটা ভেজা', ends: ['শুকনো', 'স্যাঁতসেঁতে'], start: 0.4,
    say: (p) => p < 0.15 ? 'শুকনো মাটিতে থানকুনি কষ্টে আছে। পাতা কম, লতা প্রায় ছড়ায় না।'
      : p < 0.65 ? 'থানকুনির লতা মাটির ওপর দিয়ে এগোয়। প্রতিটা গিঁটে শিকড় নামে আর নতুন পাতা গজায়।'
      : 'ভেজা ছায়া-মাটি থানকুনির খুব পছন্দ! লতায় লতায় নতুন চারা, পুরো জায়গা ছেয়ে গেছে।',
    goals: [
      { ask: 'থানকুনিকে চারদিকে ছড়িয়ে দাও।', at: [0.8, 1], yes: 'ভেজা মাটিতে থানকুনির লতা দ্রুত এগোয়, প্রতি গিঁটে নতুন গাছ।' },
      { ask: 'মাটি শুকিয়ে দাও। থানকুনি কি ছড়ায়?', at: [0, 0.12], yes: 'থানকুনি ভেজা জায়গার গাছ। শুকনো মাটিতে সে ছড়াতে পারে না।' },
    ],
    build(k) {
      const ground = k.box(SOIL, 4.2, 0.12, 2.0, [0, 0.06, 0]);
      const GM = ground.material;
      k.model('thanakuni', 1.3, [0, 0.12, 0]);
      const runners = [0, 1, 2, 3, 4, 5].map(() => k.mesh(stickGeo(0.012, 5), '#b07a5a'));
      const plants = k.swarm(LEAF, 30, 0.15, 'ball', { flatShading: true });
      const roots = k.swarm('#e8dcc0', 30, 0.02, 'ball');
      const drops = k.swarm(WATER, 16, 0.04, 'ball', { emissive: '#1f6fae', emissiveIntensity: 0.3 });
      const A = [0.2, 1.1, 2.1, 3.2, 4.2, 5.3];
      return (p, t) => {
        GM.color.copy(mixc('#b8935e', '#3e2a18', p));
        const L = lerp(0.15, 1.9, p);
        runners.forEach((r, i) => { const a = A[i]!; r.position.set(0, 0.13, 0); r.rotation.set(0, -a, Math.PI / 2); r.scale.set(1, L * (i % 2 ? 0.75 : 1), 1); });
        for (let i = 0; i < 30; i++) {
          const r = i % 6, n = Math.floor(i / 6) + 1, a = A[r]!, d = n * 0.36, on = d < L * (r % 2 ? 0.75 : 1);
          const x = Math.cos(a) * d, z = Math.sin(a) * d * 0.5;
          plants.put(i, x, 0.2, z, on ? lerp(0.5, 1, p) : 0); plants.tint(i, mixc('#9a9a40', LEAF, p));
          roots.put(i, x, 0.1, z + 0.06, on ? 1 : 0);
        }
        plants.done(); roots.done();
        for (let i = 0; i < 16; i++) drops.put(i, (hash(i) - 0.5) * 4, 0.14, (hash(i, 2) - 0.5) * 1.8, i / 16 < p ? 0.7 + Math.sin(t * 2 + i) * 0.1 : 0);
        drops.done();
      };
    },
  },
};
export default scenes;
