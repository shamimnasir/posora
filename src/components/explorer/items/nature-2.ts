/** পানিচক্র ও নদী: the water cycle and the rivers of Bangladesh, each with its own cause. */
import { CatmullRomCurve3, Color, Vector3 } from 'three';
import { type CategoryScenes, clamp, lerp, ramp, num, mat, glass, glow, mixc, TAU } from './kit';
import { COL, rnd, slab, tree, cloud, rain, house, sun, thermo, boat, clumps, pawn, terrain, sea, waterMat, hill, cow } from './nature-parts';

const C = (h: string) => new Color(h);
const SAND = C('#e2cb92'), GRASS = C('#6aa84f'), FIELD = C('#86b84e'), MUD = C('#8a6a45'), BED = C('#7d6a52'), DEEP = C('#5b4a38'), SNOW = C('#f4f7fb'), ROCK = C('#8b8f99');
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

const scenes: CategoryScenes = {
  'বাষ্পীভবন': {
    ctl: 'রোদ কত গরম', ends: ['ঠান্ডা দিন', 'তপ্ত দুপুর'], start: 0.4,
    say: (p) => p < 0.25 ? 'রোদ কম, তাই পানি খুব ধীরে বাষ্প হচ্ছে। ভেজা কাপড় শুকাতে অনেক দেরি।'
      : p < 0.7 ? 'রোদের তাপে সাগর আর কাপড়ের পানি অদৃশ্য বাষ্প হয়ে বাতাসে উঠছে।'
      : 'তপ্ত রোদে বাষ্পীভবন সবচেয়ে দ্রুত! সাগর থেকে সবচেয়ে বেশি পানি ওঠে, কারণ পৃথিবীর বেশির ভাগই সাগর।',
    goals: [
      { ask: 'সাগর থেকে সবচেয়ে বেশি বাষ্প ওড়াও।', at: [0.8, 1], yes: 'তাপমাত্রা যত বেশি, পানির কণা তত তাড়াতাড়ি বাতাসে ছুটে যায়।' },
      { ask: 'ভেজা কাপড় শুকাতে সবচেয়ে বেশি দেরি হয় কখন?', at: [0, 0.15], yes: 'কম তাপে পানি ধীরে বাষ্প হয়, তাই কাপড়ও ধীরে শুকায়।' },
    ],
    build(k) {
      const water = sea(k, 2.0, 1.4, [-0.9, 0, 0], COL.sea, 0.9, 20); k.box(COL.sea, 2.0, 0.25, 1.4, [-0.9, -0.14, 0]);
      slab(k, 1.6, 1.4, [0.9, 0.06, 0], '#86b15a');
      for (const x of [0.35, 1.45]) k.rod('#6b4428', 0.025, 0.9, [x, 0.5, -0.1]);
      k.box('#e9edf2', 1.1, 0.008, 0.008, [0.9, 0.92, -0.1]);
      const clothes = [0, 1, 2].map((i) => k.box(mat(['#3f8fd0', '#e5484d', '#f2c230'][i]!), 0.26, 0.34, 0.02, [0.55 + i * 0.35, 0.74, -0.1]));
      const drips = k.swarm('#9fd3ff', 9, 0.02, 'drop');
      const vap = k.swarm('#dff1ff', 80, 0.035, 'ball', { transparent: true, opacity: 0.7 });
      const sunG = sun(k, [-1.2, 2.2, -0.5], 0.25); const th = thermo(k, [1.6, 0.06, 0.45], 0.9);
      const cl = cloud(k, [-0.6, 2.0, -0.2], 0.8);
      let dry = 0;
      return (p, t, dt) => {
        const rate = 0.08 + p * p * 1.1;
        water.wave(t, 0.02, 0.5, 1.4); sunG.scale.setScalar(0.8 + p * 0.5); th.set(0.25 + p * 0.65);
        for (let i = 0; i < 80; i++) { const fromSea = i < 64, u = (t * (0.15 + p * 0.5) + rnd(i)) % 1; const on = rnd(i, 3) < 0.1 + p * 0.9;
          vap.put(i, fromSea ? -1.8 + rnd(i, 2) * 1.8 : 0.55 + (i % 3) * 0.35 + (rnd(i, 4) - 0.5) * 0.2, (fromSea ? 0.05 : 0.8) + u * 1.6, (rnd(i, 5) - 0.5) * 1.1, on ? (1 - u) * 1.2 : 0); }
        vap.done();
        dry = (dry + (dt || 0) * rate * 0.25) % 1.15; const d = clamp(dry);
        clothes.forEach((c, i) => { c.material.color.copy(mixc(['#1f4f86', '#8a1f22', '#9a7a10'][i]!, ['#5fa8ec', '#ff6b6b', '#ffd84a'][i]!, d)); });
        for (let i = 0; i < 9; i++) { const u = (t * 1.5 + i / 3) % 1; drips.put(i, 0.55 + (i % 3) * 0.35, 0.55 - u * 0.45, -0.1, d < 0.6 ? 1 : 0); }
        drips.done(); cl.scale.setScalar(Math.max(0.01, ramp(p, 0.4, 1) * 0.9)); cl.visible = p > 0.42;
      };
    },
  },

  'ঘনীভবন': {
    ctl: 'বাতাস কত উঁচুতে উঠল', ends: ['মাটির কাছে', 'অনেক উঁচুতে'], start: 0.15,
    say: (p) => p < 0.45 ? 'গরম ভেজা বাতাস উপরে উঠছে। যত উপরে, তত ঠান্ডা। বাষ্প এখনো অদৃশ্য।'
      : p < 0.6 ? 'এখানে বাতাস এত ঠান্ডা যে বাষ্প আর ধরে রাখতে পারছে না। ধুলোর কণার গায়ে ফোঁটা জমছে!'
      : 'কোটি কোটি ছোট ফোঁটা মিলে মেঘ তৈরি হলো। বাষ্প থেকে তরল ফোঁটা: এটাই ঘনীভবন।',
    goals: [
      { ask: 'বাতাসের বাষ্পকে মেঘের ফোঁটায় বদলাও।', at: [0.62, 1], yes: 'উপরে উঠলে বাতাস ঠান্ডা হয়। ঠান্ডা বাতাস কম বাষ্প ধরে, বাকিটা ফোঁটা হয়ে যায়।' },
      { ask: 'ঠিক যে উচ্চতায় প্রথম ফোঁটা জমে, সেখানে থামো।', at: [0.46, 0.58], yes: 'এই উচ্চতা থেকেই মেঘের তলা শুরু হয়, তাই মেঘের নিচটা প্রায় সমান দেখায়।' },
    ],
    build(k) {
      slab(k, 3.2, 1.2, [0, 0, 0], '#7dab55');
      k.disc(mat('#3f9fd8', { roughness: 0.1 }), 0.5, [-0.2, 0.045, 0.1]);
      tree(k, [1.1, 0, -0.3], 0.7); house(k, [-1.1, 0, -0.3], 0.5);
      k.rod('#d9dee8', 0.02, 3, [-1.5, 1.5, 0]); for (let i = 1; i <= 5; i++) k.box('#d9dee8', 0.12, 0.02, 0.02, [-1.45, i * 0.55, 0]);
      const base = k.box(glow('#bfe6ff', 0.35), 2.6, 0.01, 0.9, [0.1, 1.65, 0]);
      const bub = k.ball(glass('#ffffff', 0.18), 0.42, [-0.2, 0.6, 0.1]);
      const vapor = k.swarm('#ffd2a0', 26, 0.02, 'ball'), drops = k.swarm('#e9f4ff', 26, 0.03, 'ball');
      const dust = k.swarm('#8a6a45', 26, 0.012, 'box');
      const cl = cloud(k, [0.1, 2.25, 0], 1.0);
      const tag = k.text('', 0.24, [0.55, 0.6, 0.1]);
      return (p, t) => {
        const y = lerp(0.5, 2.6, p), cond = ramp(p, 0.47, 0.62);
        bub.position.y = y; tag.position.y = y + 0.1; tag.set(`${num(Math.round(30 - p * 22))}°`);
        for (let i = 0; i < 26; i++) {
          const a = rnd(i) * TAU, r = rnd(i, 2) * 0.3, x = -0.2 + Math.cos(a) * r + Math.sin(t * 2 + i) * 0.02, z = 0.1 + Math.sin(a) * r, yy = y + (rnd(i, 3) - 0.5) * 0.5;
          vapor.put(i, x, yy, z, 1 - cond); drops.put(i, x, yy, z, cond * 1.1); dust.put(i, x + 0.01, yy, z + 0.02, 1);
        }
        vapor.done(); drops.done(); dust.done(); base.visible = p > 0.4;
        cl.scale.setScalar(Math.max(0.01, ramp(p, 0.6, 1) * 1.1)); cl.visible = p > 0.6; bub.visible = p < 0.85;
      };
    },
  },

  'বৃষ্টিপাত': {
    ctl: 'মেঘের নিচের বাতাস কত গরম', ends: ['বরফ-ঠান্ডা', 'গরম'], start: 0.45,
    say: (p) => p < 0.3 ? 'বাতাস বরফ-ঠান্ডা, তাই মেঘের পানি তুষার হয়ে ধীরে ধীরে ভেসে পড়ছে। মাঠ সাদা!'
      : p < 0.55 ? 'অর্ধেক গলা বরফ আর বৃষ্টি মিশে পড়ছে।'
      : 'গরম বাতাসে সব বরফ গলে বৃষ্টি। বাংলাদেশে মেঘের পানি প্রায় সবসময় বৃষ্টি হয়েই নামে।',
    goals: [
      { ask: 'বাংলাদেশের মতো গরম দেশে মেঘ থেকে কী পড়ে? দেখাও।', at: [0.7, 1], yes: 'নিচের বাতাস গরম, তাই পথেই বরফ গলে বৃষ্টি হয়ে যায়।' },
      { ask: 'মাঠ সাদা তুষারে ঢেকে দাও।', at: [0, 0.18], yes: 'নিচ পর্যন্ত বাতাস বরফ-ঠান্ডা হলে বরফ আর গলে না, তুষার হয়ে জমে।' },
    ],
    build(k) {
      const g = slab(k, 3.4, 1.3, [0, 0, 0]);
      const snowCap = k.box(mat('#f4f7fb'), 3.42, 0.06, 1.32, [0, 0.03, 0]);
      tree(k, [-1.1, 0, -0.3], 0.8); house(k, [0.9, 0, -0.3], 0.6); const kid = k.person({ shirt: '#e5484d', scale: 0.5 }, [0.1, 0, 0.3]);
      const pud = k.disc(mat('#5aa6e0', { roughness: 0.05 }), 0.4, [-0.6, 0.012, 0.35]);
      const cl = cloud(k, [0, 2.3, -0.1], 1.6, '#8b93a1');
      const flakes = k.swarm('#ffffff', 70, 0.03, 'box', { roughness: 0.8 }), drops = rain(k, 110, [-1.5, 1.5], [-0.6, 0.6], 2.0, 0.05);
      void cl;
      return (p, t) => {
        const snow = 1 - ramp(p, 0.25, 0.6), wet = ramp(p, 0.3, 0.7);
        for (let i = 0; i < 70; i++) { const u = (t * 0.25 + rnd(i)) % 1; flakes.put(i, -1.5 + rnd(i, 2) * 3 + Math.sin(t * 2 + i) * 0.08, 2.0 - u * 1.95, (rnd(i, 3) - 0.5) * 1.2, rnd(i, 4) < snow ? 1 : 0); }
        flakes.done(); drops(t, wet, 0, 3.4);
        snowCap.visible = snow > 0.5; snowCap.scale.y = Math.max(0.01, snow); g.color.copy(mixc('#dfe6ea', '#6aa84f', p));
        pud.scale.setScalar(Math.max(0.01, wet)); pud.visible = wet > 0.05; kid.mood(0.8); kid.arms(snow > 0.5 ? 1.6 : 0.2);
      };
    },
  },

  'ভূগর্ভস্থ পানি': {
    ctl: 'কত পানি তুলছি', ends: ['অল্প', 'অনেক বেশি'], start: 0.3, eye: 6,
    say: (p) => p < 0.4 ? 'যতটা তুলছি, বৃষ্টির পানি চুইয়ে প্রায় ততটা ফিরছে। পানির স্তর ঠিক আছে, নলকূপে পানি আসছে।'
      : p < 0.75 ? 'তোলা বাড়ছে, ফেরা কম। মাটির নিচের পানির স্তর নেমে যাচ্ছে।'
      : 'এত বেশি তোলা হচ্ছে যে পানির স্তর নলকূপের পাইপের নিচে নেমে গেছে। আর পানি উঠছে না!',
    goals: [
      { ask: 'কখন নলকূপে আর পানি ওঠে না? দেখো।', at: [0.8, 1], yes: 'পানির স্তর পাইপের মুখের নিচে নামলে চাপলেও পানি আসে না।' },
      { ask: 'এবার এমন সাবধানে তোলো যেন নলকূপে পানি থাকে।', at: [0, 0.4], yes: 'বৃষ্টি যতটা ভরায় তার বেশি না তুললে পানির স্তর টিকে থাকে।' },
    ],
    build(k) {
      const W = 3.4, D = 0.9;
      k.box('#7aa04e', W, 0.12, D, [0, -0.06, 0]);
      k.box('#8b5a33', W, 0.5, D, [0, -0.37, 0]);
      const sandM = mat('#d8c08a'); k.box(sandM, W, 1.1, D, [0, -1.17, 0]);
      k.box('#6f6a72', W, 0.3, D, [0, -1.87, 0]);
      const wt = k.box(waterMat('#2f8fd0', 0.75), W - 0.01, 1, D + 0.01, [0, -1.17, 0]);
      const grains = k.swarm('#b89a62', 70, 0.03, 'ball'); for (let i = 0; i < 70; i++) grains.put(i, -1.65 + rnd(i) * 3.3, -1.7 + rnd(i, 2) * 1.05, D / 2 + 0.01, 1); grains.done();
      k.rod(metal(), 0.03, 1.5, [-0.6, -0.65, 0.2]); k.group(() => { k.rod('#2d6f9a', 0.06, 0.6, [0, 0.3, 0]); k.box('#2d6f9a', 0.06, 0.06, 0.25, [0, 0.55, 0.12]); k.box('#2d6f9a', 0.4, 0.04, 0.04, [0.2, 0.62, 0], [0, 0, 0.2]); }, [-0.6, 0, 0.2]);
      const spout = k.swarm('#9fd3ff', 8, 0.025, 'drop');
      const kid = k.person({ shirt: '#f2c230', scale: 0.45 }, [-0.25, 0, 0.25], -0.8);
      const pumps = [0.6, 1.3].map((x) => k.group(() => { k.box('#c9cfd9', 0.35, 0.28, 0.3, [0, 0.14, 0]); k.rod('#4a5568', 0.035, 2.0, [0, -0.9, 0]); }, [x, 0, -0.1]));
      const cl = cloud(k, [-1.2, 1.4, -0.2], 0.6); const drops = rain(k, 40, [-1.6, -0.8], [-0.3, 0.3], 1.25, 0.05);
      const seep = k.swarm('#7fc4ff', 20, 0.025, 'ball');
      k.text('মাটির নিচের পানি', 0.22, [1.0, -1.05, 0.5], '#bfe6ff');
      return (p, t) => {
        const top = lerp(-0.68, -1.6, ramp(p, 0.3, 1)); const h = top + 1.72; wt.scale.y = Math.max(0.01, h); wt.position.y = -1.72 + h / 2;
        const flowing = top > -1.38;
        for (let i = 0; i < 8; i++) { const u = (t * 2 + i / 8) % 1; spout.put(i, -0.6, 0.5 - u * 0.4, 0.45, flowing ? 1 : 0); }
        spout.done(); kid.arms(0.2, 1.0 + Math.sin(t * 5) * 0.3); kid.mood(flowing ? 0.8 : -0.5);
        pumps.forEach((g, i) => { g.visible = p > 0.35 + i * 0.25; });
        drops(t, 0.8, 0, 2.5); void cl;
        for (let i = 0; i < 20; i++) { const u = (t * 0.4 + rnd(i)) % 1; seep.put(i, -1.6 + rnd(i, 2) * 0.8, -0.1 - u * (0.6 + (top + 0.68) * -1 * 0.1 + 0.4), 0.47, 1 - u); }
        seep.done();
      };
    },
  },

  'পদ্মা': {
    ctl: 'এক ফোঁটা পানি কত দূর গেল', ends: ['ভারতে', 'সাগরে'], start: 0, eye: 50,
    say: (p) => p < 0.21 ? 'ভারতে এই নদীর নাম গঙ্গা। হিমালয় থেকে নেমে পুবে বইছে।'
      : p < 0.48 ? 'বাংলাদেশে ঢুকেই গঙ্গার নাম হলো পদ্মা! প্রচুর পলি বয়ে আনে, তাই চর জাগে আবার ভাঙে।'
      : p < 0.77 ? 'গোয়ালন্দের কাছে যমুনা এসে মিশল, নাম তবু পদ্মা। এই পথেই পদ্মা সেতু।'
      : p < 0.96 ? 'চাঁদপুরের কাছে পদ্মা মিশল মেঘনায়। এবার নাম মেঘনা।'
      : 'মেঘনা হয়ে ফোঁটাটা পৌঁছাল বঙ্গোপসাগরে!',
    goals: [
      { ask: 'কোথায় গঙ্গার নাম বদলে পদ্মা হয়?', at: [0.2, 0.3], yes: 'গঙ্গা ভারত থেকে বাংলাদেশে ঢুকেই পদ্মা নাম পায়।' },
      { ask: 'পদ্মা যেখানে মেঘনায় মিশল, সেখানে থামো।', at: [0.74, 0.82], yes: 'চাঁদপুরের কাছে পদ্মা মেঘনায় মেশে, তারপর মেঘনা নামে সাগরে যায়।' },
    ],
    build(k) {
      slab(k, 3.8, 2.2, [0, 0, -0.2], '#86b15a');
      k.box(waterMat(COL.sea, 0.95), 3.8, 0.2, 0.5, [0, -0.08, 1.15]);
      const india = k.box(mat('#c8b98a'), 0.85, 0.02, 2.2, [-1.475, 0.01, -0.2]); void india;
      for (let i = 0; i < 9; i++) k.box('#e5484d', 0.03, 0.03, 0.12, [-1.05, 0.03, -1.2 + i * 0.24]);
      const wm = mat('#3f9fd8', { roughness: 0.15 });
      const P = (pts: [number, number][], r: number) => k.tube(wm, pts.map(([x, z]) => [x, 0.0, z] as [number, number, number]), r);
      const main: [number, number][] = [[-1.9, -0.4], [-1.4, -0.35], [-1.0, -0.3], [-0.5, -0.25], [0, -0.2], [0.45, 0.05], [0.9, 0.35], [0.95, 0.8], [1.0, 1.0]];
      P(main.slice(0, 5), 0.05); P(main.slice(4, 7), 0.07); P(main.slice(6), 0.09);
      P([[-0.2, -1.3], [0.05, -0.8], [-0.05, -0.45], [0, -0.2]], 0.06);
      P([[1.7, -1.25], [1.4, -0.6], [1.0, -0.1], [0.9, 0.35]], 0.05);
      k.box('#d9dee8', 0.05, 0.08, 0.5, [0.3, 0.07, -0.02], [0, -0.55, 0]);
      const curve = new CatmullRomCurve3(main.map(([x, z]) => new Vector3(x, 0.1, z)));
      const drop = k.ball(glow('#ffffff'), 0.07); const halo = k.ball(glow('#bfe6ff', 0.35), 0.13);
      const name = k.text('', 0.28, [0, 0.5, 0], '#ffffff');
      k.text('ভারত', 0.24, [-1.5, 0.35, -1.0], '#ffe9b0'); k.text('বাংলাদেশ', 0.24, [0.4, 0.35, -1.0], '#d6ffcf');
      return (p, t) => {
        const q = curve.getPointAt(clamp(p, 0, 1)); drop.position.copy(q); halo.position.copy(q); halo.scale.setScalar(1 + Math.sin(t * 4) * 0.15);
        name.position.set(q.x, 0.55, q.z); name.set(p < 0.21 ? 'গঙ্গা' : p < 0.77 ? 'পদ্মা' : p < 0.96 ? 'মেঘনা' : 'বঙ্গোপসাগর');
      };
    },
  },

  'মেঘনা': {
    ctl: 'ভাটার পর কত ঘণ্টা গেল', ends: ['ভাটা', '১৮ ঘণ্টা পরে'], start: 0.1,
    say: (p) => { const h = p * 18.6, lv = -Math.cos(h / 12.42 * TAU); return lv > 0.6 ? 'জোয়ার! সাগরের পানি মোহনা দিয়ে মেঘনায় ঢুকে নদী ভরিয়ে দিয়েছে, নৌকা উঁচুতে।' : lv < -0.6 ? 'ভাটা! পানি সাগরে নেমে গেছে, পাড়ের কাদা-চর বেরিয়ে পড়েছে।' : lv > 0 ? 'পানি ফুলছে বা নামছে। মেঘনার মোহনায় দিনে দুবার জোয়ার, দুবার ভাটা।' : 'জোয়ার-ভাটার মাঝামাঝি। সাগরের কাছে বলে মেঘনায় এই ওঠানামা খুব বেশি।'; },
    goals: [
      { ask: 'নৌকাগুলো সবচেয়ে উঁচুতে ভাসুক: জোয়ার খোঁজো।', at: [0.28, 0.39], yes: 'ভাটার প্রায় ছয় ঘণ্টা পরে জোয়ার আসে, সাগরের পানি মোহনা দিয়ে ঢোকে।' },
      { ask: 'পরের জোয়ারটা খোঁজো। কত ঘণ্টা পরে এল?', at: [0.92, 1], yes: 'প্রায় সাড়ে বারো ঘণ্টা পরপর জোয়ার আসে, তাই দিনে দুবার।' },
    ],
    build(k) {
      slab(k, 1.3, 2.2, [-1.25, 0.12, -0.1], '#7dab55'); slab(k, 1.3, 2.2, [1.25, 0.12, -0.1], '#7dab55');
      k.box('#6d5a44', 1.2, 0.3, 2.2, [0, -0.43, -0.1]);
      k.box('#9a7d58', 0.32, 0.12, 2.2, [-0.44, -0.12, -0.1]); k.box('#9a7d58', 0.32, 0.12, 2.2, [0.44, -0.12, -0.1]);
      const w = k.box(waterMat('#3f8fd0', 0.82), 1.2, 1, 2.2, [0, 0, -0.1]);
      k.group(() => { k.box('#f4f4f4', 0.07, 0.5, 0.04, [0, 0, 0]); for (let i = 0; i < 4; i++) k.box(i % 2 ? '#e5484d' : '#1b1d24', 0.075, 0.12, 0.045, [0, -0.18 + i * 0.12, 0]); }, [0.56, -0.05, 0.75]);
      const boats = [boat(k, [-0.1, 0, -0.5], 0.45), boat(k, [0.15, 0, 0.35], 0.4, '#5a3a22', false)];
      house(k, [-1.3, 0.12, -0.6], 0.45); house(k, [1.4, 0.12, -0.5], 0.45); tree(k, [-1.6, 0.12, 0.3], 0.6); tree(k, [1.1, 0.12, 0.4], 0.55);
      const clock = k.text('', 0.26, [0, 1.1, -0.6]);
      const fish = k.swarm('#c9d4de', 5, 0.045, 'ball');
      return (p, t) => {
        const h = p * 18.6, lv = -Math.cos(h / 12.42 * TAU), top = lerp(-0.26, 0.09, (lv + 1) / 2);
        w.scale.y = top + 0.3; w.position.y = -0.3 + (top + 0.3) / 2;
        boats.forEach((b, i) => { b.position.y = top + Math.sin(t * 1.3 + i) * 0.01; b.rotation.y = Math.sin(t * 0.3 + i) * 0.1; });
        for (let i = 0; i < 5; i++) fish.put(i, Math.sin(t * 0.6 + i * 1.3) * 0.3, top - 0.08, -0.8 + i * 0.35, 1);
        fish.done();
        clock.set(`${num(Math.round(h))} ঘণ্টা`);
      };
    },
  },

  'যমুনা': {
    ctl: 'নদীতে কত পানি', ends: ['শুকনো মৌসুম', 'ভরা বর্ষা'], start: 0.6, eye: 34,
    say: (p) => p < 0.3 ? 'শুকনো মৌসুমে যমুনা অনেকগুলো সরু ধারায় ভাগ হয়। মাঝে মাঝে বালুর চর জেগে উঠেছে।'
      : p < 0.7 ? 'পানি বাড়ছে, চরগুলো ডুবছে। যমুনা আসলে ব্রহ্মপুত্রেরই বাংলাদেশের অংশের নাম।'
      : 'ভরা বর্ষায় যমুনা এত চওড়া যে এক পাড় থেকে অন্য পাড় ভালো দেখা যায় না! উপরে লম্বা যমুনা সেতু।',
    goals: [
      { ask: 'নদীর বুকে বালুর চরগুলো জাগিয়ে তোলো।', at: [0, 0.25], yes: 'পানি কমলে উঁচু বালুর ঢিবিগুলো চর হয়ে বেরিয়ে আসে।' },
      { ask: 'নদী এত চওড়া হোক যে সব চর ডুবে যায়।', at: [0.85, 1], yes: 'বর্ষায় উজানের বিপুল পানি এসে যমুনাকে বিশাল করে তোলে।' },
    ],
    build(k) {
      const T = terrain(k, 3.8, 2.4, 40, 26, [0, 0, 0]);
      T.shape((x, z) => { const bank = smooth(1.25, 1.7, Math.abs(x)); const bars = (Math.sin(x * 4.1 + z * 2.3) * 0.5 + Math.sin(x * 7.3 - z * 3.1 + 1) * 0.35 + Math.sin(z * 5.2 + x) * 0.25) * 0.05; return -0.12 + bars + bank * 0.3; },
        (x, z, y, c) => { c.copy(y > 0.12 ? GRASS : y > 0.06 ? FIELD : SAND); if (y < -0.12) c.lerp(BED, 0.5); });
      k.box('#8b5a33', 3.8, 0.35, 2.4, [0, -0.36, 0]);
      const w = k.box(waterMat('#4a8fc0', 0.82), 3.0, 1, 2.4, [0, 0, 0]);
      const bridge = k.group(() => { k.box('#d9dee8', 3.4, 0.06, 0.14, [0, 0.42, 0]); k.box('#b3bac6', 3.4, 0.05, 0.1, [0, 0.36, 0.17]); for (let i = 0; i < 9; i++) k.rod('#c9cfd9', 0.035, 0.6, [-1.6 + i * 0.4, 0.12, 0.05]); }, [0, 0, -0.55]);
      void bridge; const train = k.box('#2fa08c', 0.5, 0.06, 0.08, [0, 0.42, -0.38]);
      house(k, [-1.6, 0.18, 0.7], 0.3); house(k, [1.65, 0.18, 0.6], 0.3); tree(k, [-1.6, 0.18, -0.1], 0.4); tree(k, [1.65, 0.18, 0.1], 0.4);
      const b = boat(k, [0.2, 0, 0.6], 0.35);
      return (p, t) => {
        const lv = lerp(-0.14, 0.16, p * p); w.scale.y = lv + 0.3; w.position.y = -0.3 + (lv + 0.3) / 2; w.scale.x = lerp(0.95, 1.2, ramp(p, 0.6, 1));
        b.position.y = lv; b.position.x = Math.sin(t * 0.3) * 0.8;
        train.position.x = ((t * 0.5) % 4) - 2; train.visible = Math.abs(train.position.x) < 1.6;
      };
    },
  },

  'ব্রহ্মপুত্র': {
    ctl: 'হিমালয়ে কত বরফ গলছে', ends: ['শীতে অল্প', 'গরমে অনেক'], start: 0.2,
    say: (p) => p < 0.2 ? 'শীতে হিমালয়ের বরফ জমে থাকে, ব্রহ্মপুত্রে পানি কম।'
      : p < 0.65 ? 'গরমে তিব্বতের বরফ গলছে। গলা পানি নেমে ব্রহ্মপুত্র হয়ে বাংলাদেশের দিকে আসছে।'
      : 'অনেক বরফ গলছে, নদী ফুলে উঠেছে! বাংলাদেশে ঢুকে এর বড় ধারার নাম যমুনা, পুরোনো সরু ধারাটা এখনো ব্রহ্মপুত্র।',
    goals: [
      { ask: 'বরফ গলা পানিতে নদী সবচেয়ে ভরিয়ে তোলো।', at: [0.8, 1], yes: 'গরমে হিমালয়ের বরফ গলে নদীতে বাড়তি পানি আসে।' },
      { ask: 'বরফ জমে থাকুক, নদী সরু হোক।', at: [0, 0.12], yes: 'ঠান্ডায় বরফ গলে না, তাই নদীতে পানিও কম আসে।' },
    ],
    build(k) {
      slab(k, 3.8, 2.0, [0, 0, 0], '#86b15a');
      const peaks = [[-1.3, -0.6, 0.6, 1.5], [-0.6, -0.75, 0.55, 1.25], [0.1, -0.8, 0.5, 1.05], [-1.7, -0.1, 0.35, 0.9]] as const;
      const caps = peaks.map(([x, z, r, h]) => { hill(k, [x, 0, z], r, h, '#7c7f86'); const c = k.cone(mat('#f6f9ff'), r * 0.45, h * 0.42, [x, h * 0.79, z]); return c; });
      const wm = mat('#3f9fd8', { roughness: 0.15 });
      const river = k.tube(wm, [[-1.0, 0.05, -0.3], [-0.4, 0.03, -0.1], [0.3, 0.02, 0.05], [0.8, 0.02, 0.35], [1.2, 0.02, 0.8]], 0.05);
      const old = k.tube(wm, [[0.8, 0.02, 0.35], [1.4, 0.02, 0.2], [1.8, 0.02, 0.1]], 0.025); void old;
      for (let i = 0; i < 8; i++) k.box('#e5484d', 0.03, 0.03, 0.12, [0.55 + i * 0.02, 0.04, -0.95 + i * 0.25], [0, 0.2, 0]);
      const melt = k.swarm('#bfe6ff', 40, 0.03, 'ball');
      k.text('তিব্বত', 0.24, [-1.0, 1.75, -0.7], '#e6eaf2'); k.text('যমুনা', 0.22, [1.35, 0.3, 0.8], '#bfe6ff'); k.text('বাংলাদেশ', 0.24, [1.2, 0.55, -0.3], '#d6ffcf');
      const sunG = sun(k, [1.5, 2.0, -0.8], 0.22);
      const path = new CatmullRomCurve3([[-1.0, 0.08, -0.3], [-0.4, 0.06, -0.1], [0.3, 0.05, 0.05], [0.8, 0.05, 0.35], [1.2, 0.05, 0.8]].map(([x, y, z]) => new Vector3(x, y, z)));
      return (p, t) => {
        caps.forEach((c) => { const s = Math.max(0.25, 1 - p * 0.7); c.scale.set(s, s, s); });
        river.scale.set(1, 1 + p * 1.4, 1); river.position.y = 0;
        for (let i = 0; i < 40; i++) { const u = (t * (0.1 + p * 0.25) + rnd(i)) % 1, q = path.getPointAt(u); melt.put(i, q.x, q.y + 0.03, q.z, p < 0.1 ? 0 : 0.6 + p); }
        melt.done(); sunG.scale.setScalar(0.7 + p * 0.6);
      };
    },
  },

  'চর': {
    ctl: 'নদীর স্রোত কত ধীর', ends: ['খুব জোরে', 'খুব ধীরে'], start: 0.2,
    say: (p) => p < 0.2 ? 'স্রোত খুব জোরে। পলি পানিতে ভেসেই চলে যাচ্ছে, তলায় থিতাতে পারছে না।'
      : p < 0.6 ? 'স্রোত ধীর হতেই পলি তলায় জমছে। নদীর মাঝে একটা ঢিবি উঁচু হচ্ছে।'
      : 'পলি জমে জমে নতুন চর জেগে উঠেছে! উর্বর মাটিতে কৃষক ঘর বেঁধে ফসল ফলাচ্ছেন।',
    goals: [
      { ask: 'নদীর মাঝখানে নতুন চর জাগাও।', at: [0.7, 1], yes: 'স্রোত ধীর হলে ভারী পলি আর ভেসে থাকতে পারে না, তলায় জমে চর হয়।' },
      { ask: 'এমন স্রোত দাও যাতে পলি থিতাতেই না পারে।', at: [0, 0.12], yes: 'জোরালো স্রোত পলিকে ঠেলে নিয়ে যায়।' },
    ],
    build(k) {
      const T = terrain(k, 3.8, 1.8, 38, 18, [0, 0, 0]);
      k.box('#8b5a33', 3.8, 0.4, 1.8, [0, -0.45, 0]);
      const w = k.box(waterMat('#4a8fc0', 0.5), 3.0, 0.3, 1.8, [0, -0.15, 0]);
      const silt = k.swarm('#c79a5a', 80, 0.03, 'ball');
      const crop = clumps(k, 24, [-0.5, 0.5], [-0.3, 0.3], 0.1, '#6fbf3a', 0.04, false);
      const hut = house(k, [0.15, 0.1, -0.05], 0.32); const farmer = pawn(k, [-0.3, 0.1, 0.2], 0.8, '#e8e2cf');
      k.box('#6aa84f', 0.4, 0.3, 1.8, [-1.7, 0.0, 0]); k.box('#6aa84f', 0.4, 0.3, 1.8, [1.7, 0.0, 0]); tree(k, [-1.7, 0.15, -0.4], 0.5); tree(k, [1.7, 0.15, 0.3], 0.5);
      const arrows = [-0.5, 0.4].map((z) => k.arrow('#bfe6ff', [1, 0, 0], [-1.3, 0.1, z], 0.04));
      let lastH = -1;
      return (p, t) => {
        const H = ramp(p, 0.15, 0.85);
        if (Math.abs(H - lastH) > 0.004) { lastH = H; T.shape((x, z) => -0.3 + H * 0.42 * Math.exp(-(x * x) / 0.5 - (z * z) / 0.35), (x, z, y, c) => { c.copy(y > 0.06 ? FIELD : SAND); if (y < -0.1) c.copy(BED); }); }
        const speed = lerp(2.2, 0.25, p);
        for (let i = 0; i < 80; i++) { const u = (t * speed * 0.25 + rnd(i)) % 1, settle = rnd(i, 2) < p ? ramp(u, 0.3, 0.7) : 0; silt.put(i, -1.4 + u * 2.8, lerp(-0.03 - rnd(i, 3) * 0.15, -0.2, settle), (rnd(i, 4) - 0.5) * 1.6, 1); }
        silt.done(); arrows.forEach((a) => a.set(speed * 0.55));
        const land = H > 0.75; crop.set(land ? 1 : 0); hut.visible = H > 0.9; farmer.visible = H > 0.85; void w;
      };
    },
  },

  'বদ্বীপ': {
    ctl: 'কত হাজার বছর ধরে পলি জমছে', ends: ['শুরু', 'অনেক হাজার বছর'], start: 0.1, eye: 52,
    say: (p) => p < 0.15 ? 'নদী সবে সাগরে পৌঁছেছে। মোহনায় স্রোত থেমে যায়, পলি জমতে শুরু করে।'
      : p < 0.6 ? 'পলি জমে নতুন মাটি জাগছে, নদী কয়েকটা শাখায় ভাগ হয়ে ছড়িয়ে পড়ছে।'
      : 'হাজার হাজার বছরে ত্রিভুজের মতো বদ্বীপ! বাংলাদেশের বেশির ভাগই গঙ্গা-ব্রহ্মপুত্র-মেঘনার এমন বিশাল বদ্বীপ।',
    goals: [
      { ask: 'ত্রিভুজের মতো বড় বদ্বীপ গড়ে তোলো।', at: [0.75, 1], yes: 'মোহনায় পলি জমে জমে ভূমি সাগরের দিকে এগোয়, শাখা নদী তাকে ত্রিভুজ বানায়।' },
      { ask: 'নদী সবে সাগরে পলি ফেলতে শুরু করেছে, সেই সময়টা দেখো।', at: [0, 0.08], yes: 'শুরুতে মোহনায় শুধু পলির ঘোলা পানি দেখা যায়।' },
    ],
    build(k) {
      const T = terrain(k, 3.6, 2.6, 44, 32, [0, 0, 0]);
      k.box('#8b5a33', 3.6, 0.3, 2.6, [0, -0.3, 0]);
      const water = k.box(waterMat(COL.sea, 0.85), 3.6, 0.14, 2.6, [0, -0.08, 0]);
      house(k, [-1.2, 0.06, -1.0], 0.35); tree(k, [1.2, 0.06, -1.0], 0.4); const bt = boat(k, [0.9, -0.01, 0.9], 0.35); void water; void bt; const crops = clumps(k, 40, [-0.9, 0.9], [0.0, 0.8], 0.05, '#6fbf3a', 0.04, false);
      const plume = k.swarm('#a8855a', 40, 0.04, 'ball', { transparent: true, opacity: 0.6 });
      let last = -1;
      return (p, t) => {
        const g = ramp(p, 0, 1);
        if (Math.abs(g - last) > 0.004) {
          last = g; const reach = -0.7 + g * 1.7;
          T.shape((x, z) => {
            const land = z < -0.7 ? 1 : z < reach ? clamp(1 - Math.abs(x) / (0.15 + (z + 0.7) * 0.85) ) : 0;
            const ch = [-0.5, 0, 0.5].reduce((m, c) => Math.min(m, Math.abs(x - c * (z + 0.7) * 0.9)), 9), chan = z > -0.7 ? smooth(0.06, 0.0, ch) * smooth(-0.75, -0.6, z) : smooth(0.12, 0.0, Math.abs(x));
            return -0.2 + (land > 0 ? 0.26 * Math.min(1, land * 3) : 0) - chan * 0.2;
          }, (x, z, y, c) => { c.copy(y > 0.03 ? FIELD : y > -0.02 ? MUD : SAND); if (y > 0.03 && z > -0.7) c.lerp(GRASS, 0.3); });
        }
        for (let i = 0; i < 40; i++) { const u = (t * 0.2 + rnd(i)) % 1, a = (rnd(i, 2) - 0.5) * 1.4; plume.put(i, Math.sin(a) * u * 0.6, -0.0, -0.7 + g * 1.7 + u * 0.4, (1 - u) * 1.2); }
        plume.done(); crops.set(g > 0.55 ? 1 : 0, Math.round(ramp(g, 0.55, 1) * 40));
      };
    },
  },

  'নদীভাঙন': {
    ctl: 'বর্ষার স্রোত কত জোরে', ends: ['শান্ত', 'প্রবল'], start: 0.2, eye: 40,
    say: (p) => p < 0.25 ? 'স্রোত শান্ত। বাঁকের দুই পাড়ই মোটামুটি স্থির।'
      : p < 0.6 ? 'বাঁকের বাইরের দিকে স্রোত সবচেয়ে জোরে ধাক্কা দেয়, পাড়ের মাটি ধসে পড়ছে। ভেতরের দিকে বালু জমছে।'
      : 'প্রবল স্রোতে বাইরের পাড় অনেকটা ভেঙে গেছে। পরিবারটা আগেভাগেই ঘর সরিয়ে নিরাপদ জায়গায় গেছে।',
    goals: [
      { ask: 'বাঁকের কোন দিক ভাঙে? স্রোত প্রবল করে দেখো।', at: [0.7, 1], yes: 'বাঁকের বাইরের দিকে স্রোত সবচেয়ে জোরালো, তাই সেখানেই ভাঙন।' },
      { ask: 'ভেতরের দিকে বালুর চর জমুক, কিন্তু ঘর এখনো আগের জায়গায়।', at: [0.3, 0.48], yes: 'নদী এক পাড় ভাঙে, অন্য পাড়ে গড়ে। দুটো একসাথে চলে।' },
    ],
    build(k) {
      const T = terrain(k, 3.6, 2.4, 48, 32, [0, 0, 0]);
      k.box('#8b5a33', 3.6, 0.35, 2.4, [0, -0.4, 0]);
      k.box(waterMat('#4f8fbf', 0.85), 3.58, 0.2, 2.38, [0, -0.15, 0]);
      const home = house(k, [0, 0.12, -0.95], 0.4); const fam = [pawn(k, [0.3, 0.12, -0.85], 0.7, '#e5484d'), pawn(k, [0.45, 0.12, -0.85], 0.55, '#f2c230')];
      const trees = [tree(k, [-0.65, 0.12, -0.9], 0.45), tree(k, [0.6, 0.12, -0.75], 0.45)];
      tree(k, [-1.4, 0.12, 0.9], 0.45); house(k, [1.3, 0.12, 0.95], 0.35);
      const flow = k.swarm('#e6f4ff', 44, 0.025, 'ball');
      const crumbs = k.swarm('#8a6a45', 16, 0.03, 'box');
      const W = 0.6, zc = (x: number, e: number) => 0.35 - (0.6 + e * 0.3) * Math.exp(-x * x / 0.7);
      let last = -1, E = 0;
      return (p, t) => {
        const e = ramp(p, 0.15, 1); E = e;
        if (Math.abs(e - last) > 0.004) {
          last = e; const bar = e * 0.28 * 1;
          T.shape((x, z) => { const d = z - zc(x, e), inner = bar * Math.exp(-x * x / 0.7); return d > -W / 2 && d < W / 2 - inner ? -0.22 : d >= W / 2 - inner && d < W / 2 ? 0.02 : 0.12; },
            (x, z, y, c) => { c.copy(y > 0.05 ? GRASS : y > -0.1 ? SAND : BED); });
          const moved = e > 0.5; home.position.set(moved ? -1.3 : 0, 0.12, moved ? -1.0 : -0.95);
          fam.forEach((f, i) => f.position.set(moved ? -0.95 + i * 0.15 : 0.3 + i * 0.15, 0.12, moved ? -0.85 : -0.85));
          trees[1]!.visible = e < 0.75;
        }
        for (let i = 0; i < 44; i++) { const u = (t * (0.08 + p * 0.3) + rnd(i)) % 1, x = -1.75 + u * 3.5, off = (rnd(i, 2) - 0.5) * W * 0.7; flow.put(i, x, -0.04, zc(x, E) + off, 1); }
        flow.done();
        const edge = zc(0, E) - W / 2;
        for (let i = 0; i < 16; i++) { const u = (t * 0.7 + rnd(i)) % 1; crumbs.put(i, (rnd(i, 3) - 0.5) * 0.9, 0.1 - u * 0.25, edge + 0.03 + u * 0.05, p > 0.3 ? 1 - u : 0); }
        crumbs.done();
      };
    },
  },

  'বন্যা': {
    ctl: 'উজানে কত বৃষ্টি', ends: ['স্বাভাবিক', 'অতিবৃষ্টি'], start: 0.2, eye: 10,
    say: (p) => p < 0.35 ? 'নদীর পানি পাড়ের ভেতরেই আছে। মাঠে ধান, পথঘাট শুকনো।'
      : p < 0.55 ? 'উজানের বৃষ্টি আর পাহাড়ের পানি একসাথে নামছে। নদী প্রায় পাড় ছুঁই ছুঁই!'
      : p < 0.85 ? 'নদী তার ধারণক্ষমতার বেশি পানি পেয়ে পাড় ছাপিয়ে নিচু মাঠে ঢুকেছে: বন্যা।'
      : 'বড় বন্যা। উঁচু ভিটের ঘর এখনো শুকনো। পানি নামলে মাঠে নতুন পলি থেকে যাবে।',
    goals: [
      { ask: 'নদীর পানি পাড় ছাপিয়ে মাঠে উঠে আসুক।', at: [0.6, 1], yes: 'নদী যত পানি বইতে পারে তার বেশি এলে পাড় উপচে পড়ে।' },
      { ask: 'উপচে পড়ার ঠিক আগের মুহূর্তটা খোঁজো।', at: [0.42, 0.55], yes: 'পাড়ের উচ্চতাই ঠিক করে নদী কতটা পানি ধরে রাখতে পারবে।' },
    ],
    build(k) {
      const T = terrain(k, 3.8, 1.4, 60, 6, [0, 0, 0]);
      T.shape((x) => { const ax = Math.abs(x); return ax < 0.45 ? -0.35 + (ax / 0.45) * 0.05 : ax < 0.6 ? lerp(-0.3, 0.12, (ax - 0.45) / 0.15) : ax < 0.7 ? 0.12 : 0.02; }, (x, z, y, c) => { c.copy(y > 0.06 ? GRASS : y > -0.1 ? FIELD : BED); });
      k.box('#8b5a33', 3.8, 0.4, 1.4, [0, -0.55, 0]);
      for (const x of [-1.5, 1.4]) { k.box('#9a7a4c', 0.7, 0.32, 0.6, [x, 0.16, -0.2]); house(k, [x, 0.32, -0.2], 0.45); }
      const field = clumps(k, 40, [-1.9, -0.8], [-0.6, 0.6], 0.02, COL.paddy, 0.04); const field2 = clumps(k, 40, [0.8, 1.9], [-0.6, 0.6], 0.02, COL.paddy, 0.04); void field; void field2;
      const w = k.box(waterMat('#6f9fb8', 0.82), 3.79, 1, 1.39, [0, 0, 0]);
      const cl = cloud(k, [-1.3, 1.9, -0.3], 0.9, '#59616f'); void cl; const drops = rain(k, 70, [-1.9, -0.6], [-0.5, 0.5], 1.75, 0.05);
      const inflow = k.arrow('#bfe6ff', [1, -0.35, 0], [-1.85, 1.2, -0.3], 0.05);
      const cowG = cow(k, [1.5, 0.32, 0.15], 0.4);
      return (p, t) => {
        const lv = lerp(-0.25, 0.27, ramp(p, 0, 1)); w.scale.y = lv + 0.36; w.position.y = -0.36 + (lv + 0.36) / 2;
        w.scale.x = lv > 0.12 ? 1 : lv > 0.02 ? 0.37 + (lv - 0.02) * 6.3 : 0.37;
        drops(t, 0.2 + p * 0.8, 0, 3.4); inflow.set(0.3 + p * 0.8); cowG.position.y = 0.32 + Math.abs(Math.sin(t * 2)) * 0.005;
      };
    },
  },
};
export default scenes;
function metal() { return mat('#9aa4b4', { metalness: 0.6, roughness: 0.35 }); }
