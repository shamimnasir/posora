/** বাংলাদেশের প্রাণী: twelve animals of Bangladesh, each in the situation that shows how it lives. */
import { MeshStandardMaterial, type Group } from 'three';
import { type CategoryScenes, type Kit, type V3, clamp, lerp, ramp, num, mat, glass, glow, mixc, TAU } from './kit';
import { LEAF, LEAF_D, BARK, SAND, WATER, MUD, bunch, bladeGeo, stickGeo, hexGeo, crown, tree, fish, water, noShadow, sun } from './life-parts';

const fr = (v: number) => v - Math.floor(v);
const hash = (i: number, s = 1) => fr(Math.sin(i * 12.9898 * s + s * 4.1) * 43758.5453);
const HIDE = () => new MeshStandardMaterial({ visible: false });

/** A spotted deer facing +x, about 1 long. */
function deer(k: Kit, pos: V3) {
  return k.group(() => {
    k.ball('#b8763a', 0.25, [0, 0.62, 0]).scale.set(1.6, 0.9, 0.8);
    k.ball('#b8763a', 0.12, [0.42, 0.95, 0]).scale.set(1.3, 0.9, 0.8);
    k.rod('#b8763a', 0.06, 0.32, [0.33, 0.78, 0], [0, 0, -0.7]);
    for (const [x, z] of [[0.25, 0.1], [0.25, -0.1], [-0.25, 0.1], [-0.25, -0.1]] as const) k.rod('#8a5a2a', 0.03, 0.5, [x, 0.27, z]);
    for (const z of [-1, 1]) k.tube('#d8c8a0', [[0.4, 1.02, z * 0.04], [0.38, 1.2, z * 0.1], [0.3, 1.32, z * 0.15]], 0.012);
    for (let i = 0; i < 6; i++) k.ball('#f4ead8', 0.03, [-0.25 + i * 0.1, 0.72, 0.18]);
  }, pos);
}

/** A hilsa: silver, deep-bodied, facing +x. */
function hilsa(k: Kit, pos: V3, len = 0.6) {
  return k.group(() => {
    k.ball('#d8e0ea', len * 0.5, [0, 0, 0]).scale.set(1, 0.42, 0.14);
    k.ball('#8a9ab8', len * 0.45, [0, len * 0.07, 0]).scale.set(1, 0.2, 0.12);
    k.shape('#9aa8c0', [[0, 0], [-len * 0.3, len * 0.2], [-len * 0.22, 0], [-len * 0.3, -len * 0.2]], 0.01, [-len * 0.45, 0, 0]);
    k.ball('#4a5a7a', len * 0.04, [len * 0.12, len * 0.05, len * 0.06]);
    k.ball('#14161c', len * 0.03, [len * 0.38, len * 0.04, len * 0.06]);
  }, pos);
}

const scenes: CategoryScenes = {
  'রয়েল বেঙ্গল টাইগার': {
    ctl: 'ঘাসবন কতটা ঘন আর উঁচু', ends: ['খোলা মাঠ', 'ঘন হোগলাবন'], start: 0.4,
    say: (p) => p < 0.25 ? 'খোলা মাঠে বাঘকে দূর থেকেই দেখা যায়। হরিণ টের পেয়ে দৌড়ে পালাচ্ছে।'
      : p < 0.7 ? 'হলুদ ঘাসের ফাঁকে বাঘের কালো ডোরা ঘাসের ছায়ার মতো মিশে যায়।'
      : 'ঘন ঘাসবনে বাঘ প্রায় অদৃশ্য! ডোরা বাঘের দেহের রেখা ভেঙে দেয়, হরিণ টেরই পায় না।',
    goals: [
      { ask: 'বাঘকে এমনভাবে লুকাও, যাতে হরিণ টের না পায়।', at: [0.8, 1], yes: 'ডোরাকাটা গা ঘাস-নলখাগড়ার আলো-ছায়ায় মিশে যায়, শিকারের একদম কাছে যাওয়া যায়।' },
      { ask: 'খোলা মাঠে হরিণ কী করে, দেখো।', at: [0, 0.15], yes: 'লুকানোর জায়গা না থাকলে শিকার আগেই টের পেয়ে পালায়।' },
    ],
    build(k) {
      k.box('#a89a5a', 4.6, 0.06, 2.0, [0, 0.03, 0]);
      const tiger = k.group(() => { k.model('runningTiger', 1.9, [0, 0, 0], Math.PI / 2); }, [-1.3, 0.06, 0.1]);
      const d = deer(k, [1.4, 0.06, 0.1]);
      const GM = mat('#c8a848');
      const grass = bunch(k, bladeGeo(), GM, 140);
      const alarm = k.text('', 0.26, [1.4, 1.75, 0.3], '#ffd0d0');
      return (p, t) => {
        const H = lerp(0.15, 1.35, p);
        for (let i = 0; i < 140; i++) { const x = -2.2 + (i % 20) * 0.23 + hash(i) * 0.1, z = -0.85 + Math.floor(i / 20) * 0.28 + hash(i, 2) * 0.1; const on = i / 140 < lerp(0.25, 1, p); grass.put(i, x, 0.05, z, 2.2, on ? H * (0.75 + hash(i, 3) * 0.4) : 0.0001, 2.2, Math.sin(t * 1.2 + x) * 0.06, 0, (hash(i, 4) - 0.5) * 0.3); grass.tint(i, hash(i, 5) > 0.5 ? '#c8a848' : '#9a8a40'); }
        grass.done();
        const seen = p < 0.55, u = fr(t * 0.12);
        tiger.position.x = lerp(-1.6, seen ? -0.6 : 0.6, ramp(u, 0, 0.8));
        d.position.x = seen ? 1.4 + ramp(u, 0.3, 0.8) * 0.9 : 1.4; d.rotation.y = seen && u > 0.3 ? Math.PI * 0 : 0;
        d.children[1]!.rotation.z = seen ? 0.3 : Math.sin(t) * 0.1 - 0.4;
        alarm.set(seen ? 'বাঘ দেখেছি, পালাও!' : 'কিছু টের পাচ্ছি না'); void GM;
      };
    },
  },

  'ইলিশ': {
    ctl: 'ডিম ছাড়ার মৌসুমে কত দিন মাছ ধরা বন্ধ', ends: ['একদিনও না', 'বাইশ দিন'], start: 0.4,
    say: (p) => p < 0.2 ? 'ডিম পাড়তে সাগর থেকে নদীতে আসা মা ইলিশ জালে ধরা পড়ছে। পরের বছর ইলিশ কমে যাবে।'
      : p < 0.85 ? 'কিছু দিন মাছ ধরা বন্ধ। যত বেশি মা ইলিশ ডিম ছাড়তে পারে, তত বেশি জাটকা জন্মায়।'
      : 'পুরো মৌসুম মাছ ধরা বন্ধ! মা ইলিশ নিরাপদে ডিম ছাড়ল, পরের বছর নদী ইলিশে ভরা।',
    goals: [
      { ask: 'পরের বছরের জন্য সবচেয়ে বেশি ইলিশ বাঁচাও।', at: [0.9, 1], yes: 'ডিম ছাড়ার মৌসুমে মাছ ধরা বন্ধ রাখলে প্রতিটা মা ইলিশ লাখ লাখ ডিম ছাড়তে পারে।' },
      { ask: 'মাছ ধরা একদিনও বন্ধ না রাখলে কী হয়, দেখো।', at: [0, 0.08], yes: 'মা ইলিশ ধরা পড়লে ডিম আর হয় না, পরের বছর ইলিশ কমে।' },
    ],
    build(k) {
      k.box('#6a5a40', 4.6, 0.08, 1.6, [0, 0.04, 0]);
      water(k, 4.6, 1.3, 1.6, [0, 0.08, 0], '#5a8aa0', 0.4);
      const fishes = Array.from({ length: 6 }, (_, i) => hilsa(k, [0, 0, 0], 0.55));
      const net = k.group(() => { for (let i = 0; i < 6; i++) k.rod('#e8e0c0', 0.008, 1.2, [0, 0.6, -0.6 + i * 0.24]); for (let j = 0; j < 6; j++) k.rod('#e8e0c0', 0.008, 1.45, [0, 0.12 + j * 0.2, 0.0], [Math.PI / 2, 0, 0]); }, [0.3, 0.1, 0]);
      const boat = k.group(() => { k.box('#6a4a2a', 1.0, 0.14, 0.34, [0, 0, 0]); k.person({ shirt: '#e8e0d0', scale: 0.5 }, [0, 0.07, 0]); }, [0.3, 1.45, 0.3]);
      const eggs = k.swarm('#ffd08a', 40, 0.02, 'ball', { emissive: '#c07020', emissiveIntensity: 0.4 });
      const next = k.bar('#c8d4e4', 0.4, 1.6, [2.0, 1.6, 0.4], '');
      k.text('পরের বছরের ইলিশ', 0.22, [2.0, 3.45, 0.4], '#d8e4f0');
      const tag = k.text('', 0.26, [-1.4, 1.95, 0.4]);
      return (p, t) => {
        const days = Math.round(p * 22); tag.set(`বন্ধ ${num(days)} দিন`);
        const caught = Math.round((1 - p) * 4);
        net.visible = boat.visible = p < 0.95;
        fishes.forEach((f, i) => {
          const u = fr(t * 0.08 + i / 6), x = lerp(-2.0, 1.6, u), inNet = i < caught && x > 0.15;
          f.position.set(inNet ? 0.3 + Math.sin(t * 6 + i) * 0.03 : x, inNet ? 0.35 + i * 0.12 : 0.35 + (i % 3) * 0.3, inNet ? 0 : -0.3 + (i % 2) * 0.6); f.rotation.z = inNet ? Math.sin(t * 8 + i) * 0.4 : 0;
        });
        for (let i = 0; i < 40; i++) { const f = fishes[i % 6]!, free = (i % 6) >= caught || f.position.x < 0.15; eggs.put(i, f.position.x - 0.3 - (i / 6) * 0.06, f.position.y - 0.05 + Math.sin(i) * 0.05, f.position.z, free && p > 0.05 ? 1 : 0); }
        eggs.done();
        next.set(lerp(0.15, 1, p * p)); boat.position.y = 1.45 + Math.sin(t * 1.5) * 0.02;
      };
    },
  },

  'দোয়েল': {
    ctl: 'দোয়েল কত জোরে গান গায়', ends: ['চুপ', 'গলা ছেড়ে'], start: 0.4,
    say: (p) => p < 0.12 ? 'দোয়েল চুপ করে আছে। পাশের এলাকার আরেকটা পুরুষ দোয়েল এই গাছের দিকে চলে আসছে।'
      : p < 0.7 ? 'লেজ খাড়া করে শিস দিচ্ছে দোয়েল। গানটা আসলে ঘোষণা: এই এলাকা আমার!'
      : 'গলা ছেড়ে গানে গানে পুরো এলাকা জানান দিচ্ছে। অন্য দোয়েল সীমানার বাইরেই থেমে গেছে।',
    goals: [
      { ask: 'গান দিয়ে অন্য দোয়েলকে নিজের এলাকার বাইরে রাখো।', at: [0.8, 1], yes: 'পুরুষ দোয়েল গান গেয়ে নিজের এলাকা দখলে রাখে। দোয়েল আমাদের জাতীয় পাখি।' },
      { ask: 'দোয়েল চুপ করলে কী হয়, দেখো।', at: [0, 0.1], yes: 'গান থামলে অন্য পাখি ভাবে এলাকা খালি, ঢুকে পড়ে।' },
    ],
    build(k) {
      const robin = (pos: V3) => k.group(() => {
        k.ball('#18181e', 0.16, [0, 0.16, 0]).scale.set(1.35, 0.95, 0.9);
        k.ball('#f4f4f4', 0.12, [0.06, 0.1, 0]).scale.set(1.2, 0.75, 0.85);
        k.ball('#18181e', 0.1, [0.2, 0.28, 0]);
        k.cone('#111', 0.03, 0.11, [0.33, 0.27, 0], [0, 0, -Math.PI / 2]);
        for (const z of [-1, 1]) { k.box('#f4f4f4', 0.16, 0.04, 0.02, [-0.02, 0.2, z * 0.14]); k.ball('#111', 0.016, [0.26, 0.31, z * 0.07]); }
        k.group((g) => { g.rotation.z = 1.1; k.box('#18181e', 0.32, 0.05, 0.08, [-0.16, 0, 0]); k.box('#f4f4f4', 0.3, 0.051, 0.03, [-0.16, 0, 0.05]); }, [-0.16, 0.18, 0]);
        for (const z of [-1, 1]) k.rod('#3a3a3a', 0.012, 0.12, [0.02, 0.04, z * 0.05]);
      }, pos);
      const tr = tree(k, [-1.0, 0, -0.2], 2.0, '#3a7a3a');
      const me = robin([-0.75, 1.28, 0.35]); me.scale.setScalar(2.4);
      const other = robin([0, 0, 0]); other.scale.setScalar(2.2);
      const ring = k.annulus('#ffe08a', 0.97, 1, [-1.0, 0.04, 0], [-Math.PI / 2, 0, 0]);
      const notes = k.swarm('#ffe08a', 16, 0.05, 'ball', { emissive: '#ffb020', emissiveIntensity: 0.8 });
      k.text('দোয়েলের এলাকা', 0.22, [-1.0, 0.3, 1.4], '#ffe7a0');
      void tr;
      return (p, t) => {
        const R = lerp(0.3, 2.0, p); ring.scale.set(R, R, 1); ring.visible = p > 0.05;
        me.children[0]!.rotation.z = 0; me.rotation.z = p > 0.1 ? Math.sin(t * 6) * 0.05 : 0;
        for (let i = 0; i < 16; i++) { const u = fr(t * 0.5 + i / 16), a = i * 2.4; notes.put(i, -0.2 + Math.cos(a) * u * R * 0.8, 1.9 + u * 0.6, 0.3 + Math.sin(a) * u * 0.5, p > 0.08 && i / 16 < p ? 1 - u : 0); }
        notes.done();
        const stop = -1.0 + R + 0.35, x = Math.max(stop, 2.1 - fr(t * 0.1) * 3.5);
        other.position.set(Math.min(2.1, x), 0.06 + Math.abs(Math.sin(t * 3)) * 0.1, 0.5);
        other.rotation.y = Math.PI;
      };
    },
  },

  'হাতি': {
    ctl: 'দিনের কত ঘণ্টা পেরোল', ends: ['ভোর', 'পরের ভোর'], start: 0.1,
    say: (p) => p < 0.3 ? 'হাতি শুঁড় দিয়ে ঘাস-লতা ছিঁড়ে মুখে পুরছে। দিনের বেশিরভাগ সময় সে খেয়েই কাটায়।'
      : p < 0.85 ? 'পেট ভরাতে একটা বড় হাতির দিনে প্রায় দেড়শো কেজি খাবার লাগে, তাই সে প্রায় সারা দিন খায়।'
      : 'এক দিনে খাবারের স্তূপটা দেখো! শুঁড় একসাথে নাক, হাত আর পানি তোলার পাইপ।',
    goals: [
      { ask: 'হাতিকে পুরো এক দিন খেতে দাও, কত কেজি হলো দেখো।', at: [0.92, 1], yes: 'বড় হাতি দিনে প্রায় দেড়শো কেজি খাবার খায়, আর প্রায় ষোলো-আঠারো ঘণ্টা খাওয়াতেই কাটে।' },
      { ask: 'অর্ধেক দিনে কত খেল, দেখো।', at: [0.46, 0.56], yes: 'অর্ধেক দিনেই প্রায় পঁচাত্তর কেজি! এত বড় শরীর চালাতে অনেক খাবার লাগে।' },
    ],
    build(k) {
      const E = mat('#8a8a90', { roughness: 0.9 });
      const el = k.group(() => {
        k.ball(E, 0.7, [0, 1.35, 0]).scale.set(1.35, 1, 0.95);
        k.ball(E, 0.42, [0.85, 1.6, 0]);
        for (const z of [-1, 1]) { k.ball(E, 0.4, [0.7, 1.65, z * 0.38]).scale.set(0.3, 1, 0.9); k.ball('#111', 0.04, [1.1, 1.75, z * 0.2]); }
        for (const [x, z] of [[0.5, 0.35], [0.5, -0.35], [-0.5, 0.35], [-0.5, -0.35]] as const) k.rod(E, 0.18, 1.0, [x, 0.5, z]);
        k.cone('#f4f0e6', 0.05, 0.35, [1.1, 1.3, 0.18], [0, 0, -2.2]); k.cone('#f4f0e6', 0.05, 0.35, [1.1, 1.3, -0.18], [0, 0, -2.2]);
        k.cone(E, 0.06, 0.3, [-0.95, 1.2, 0], [0, 0, 2.2]);
      }, [-0.6, 0, 0]);
      const trunk = k.tube(E, [[0.4, 1.45, 0], [0.55, 1.0, 0.1], [0.5, 0.5, 0.2], [0.6, 0.1, 0.25]], 0.1);
      const pile = k.swarm('#5a8a3a', 40, 0.12, 'ball', { flatShading: true });
      const fodder = bunch(k, bladeGeo(), mat('#6a9a3a'), 30);
      for (let i = 0; i < 30; i++) fodder.put(i, 0.6 + (hash(i) - 0.5) * 1.4, 0.0, 0.7 + (hash(i, 2) - 0.5) * 0.6, 3, 0.4 + hash(i, 3) * 0.2, 3); fodder.done();
      const kg = k.text('', 0.3, [1.6, 2.3, 0.3]);
      const kid = k.person({ shirt: '#f0b429', scale: 0.8 }, [2.1, 0, 0.6]);
      const sunG = sun(k, [0, 3.2, -1], 0.3);
      const pts: V3[] = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]];
      return (p, t) => {
        const eaten = Math.round(p * 150); kg.set(`খাওয়া হলো ${num(eaten)} কেজি`);
        const c = Math.sin(t * 1.5), up = Math.max(0, c);
        pts[0] = [0.25, 1.45, 0]; pts[1] = [lerp(0.5, 0.55, up), lerp(1.0, 1.3, up), 0.1]; pts[2] = [lerp(0.55, 0.4, up), lerp(0.5, 1.2, up), lerp(0.2, 0.3, up)]; pts[3] = [lerp(0.7, 0.35, up), lerp(0.1, 1.15, up), lerp(0.35, 0.3, up)];
        k.bend(trunk, pts, 0.1);
        for (let i = 0; i < 40; i++) { const row = Math.floor(i / 10), j = i % 10; pile.put(i, 1.3 + (j - 4.5) * 0.14 + (row % 2) * 0.07, 0.1 + row * 0.16, -0.5 + (hash(i) - 0.5) * 0.2, i / 40 < p ? 1 : 0); }
        pile.done();
        const a = p * TAU - Math.PI / 2; sunG.position.set(-Math.cos(a) * 2.5, 1.5 + Math.sin(a) * 1.8, -1); sunG.visible = Math.sin(a) > -0.3;
        void el; void kid;
      };
    },
  },

  'শুশুক': {
    ctl: 'মাছ কত দূরে', ends: ['কাছে', 'অনেক দূরে'], start: 0.5,
    say: (p) => p < 0.25 ? 'ঘোলা নদীতে শুশুক প্রায় কিছুই দেখে না। ক্লিক শব্দ ছুড়ছে, কাছের মাছ থেকে প্রতিধ্বনি সঙ্গে সঙ্গে ফিরছে।'
      : p < 0.7 ? 'শব্দ মাছে ধাক্কা খেয়ে ফিরে আসে। কতক্ষণে ফেরে, তা শুনেই শুশুক বোঝে মাছ কত দূরে।'
      : 'মাছ অনেক দূরে, প্রতিধ্বনি ফিরতে দেরি হচ্ছে। চোখ নয়, কান দিয়েই শুশুক শিকার খোঁজে।',
    goals: [
      { ask: 'মাছ সরিয়ে দূরে নাও, প্রতিধ্বনি কখন ফেরে দেখো।', at: [0.85, 1], yes: 'দূরের জিনিস থেকে প্রতিধ্বনি ফিরতে বেশি সময় লাগে। একেই বলে প্রতিধ্বনি দিয়ে দেখা।' },
      { ask: 'মাছটা শুশুকের একদম কাছে আনো।', at: [0, 0.14], yes: 'কাছের মাছ থেকে প্রতিধ্বনি প্রায় সঙ্গে সঙ্গে ফেরে।' },
    ],
    build(k) {
      k.box(MUD, 4.6, 0.08, 1.4, [0, 0.04, 0]);
      water(k, 4.6, 1.6, 1.4, [0, 0.08, 0], '#8a7a5a', 0.6);
      const D = mat('#a8a0a8');
      const dol = k.group(() => {
        k.ball(D, 0.3, [0, 0, 0]).scale.set(2.2, 0.8, 0.8);
        k.ball(D, 0.2, [0.55, 0.05, 0]);
        k.rod(D, 0.035, 0.55, [0.95, 0.0, 0], [0, 0, Math.PI / 2]);
        k.shape(D, [[0, 0], [-0.25, 0.2], [-0.25, -0.2]], 0.03, [-0.7, 0, 0], [Math.PI / 2, 0, 0]);
        k.shape(D, [[0, 0], [0.15, -0.2], [0.25, 0]], 0.03, [0.1, -0.18, 0.15], [0.4, 0, 0]);
      }, [-1.3, 0.8, 0.1]);
      const skel = k.model('gangesDolphinSkeleton', 1.8, [1.4, 1.75, -0.5]);
      k.text('শুশুকের কঙ্কাল: লম্বা সরু ঠোঁট', 0.22, [1.2, 2.55, -0.2], '#f0e8d8');
      const f = fish(k, [0, 0.8, 0.1], 0.45, '#c0c8d0', '#6a7a8a');
      const out = Array.from({ length: 3 }, () => k.ring('#ffe08a', 0.1, 0.012, [0, 0, 0], [0, Math.PI / 2, 0]));
      const back = Array.from({ length: 3 }, () => k.ring('#7fd8ff', 0.1, 0.012, [0, 0, 0], [0, Math.PI / 2, 0]));
      const tm = k.text('', 0.26, [0, 2.0, 0.4]);
      return (p, t) => {
        noShadow(skel);
        const fx = lerp(-0.6, 1.9, p), sx = -0.3, d = fx - sx, T = 0.4 + d * 0.9, u = fr(t / T);
        f.position.x = fx; f.position.y = 0.8 + Math.sin(t) * 0.05;
        out.forEach((r, i) => { const v = fr(u * 2 + i * 0.1); const go = u < 0.5; r.visible = go; r.position.set(sx + (u / 0.5) * d - i * 0.1, 0.8, 0.1); r.scale.setScalar(0.5 + (u / 0.5) * 2); void v; });
        back.forEach((r, i) => { const go = u >= 0.5; r.visible = go; r.position.set(fx - ((u - 0.5) / 0.5) * d + i * 0.1, 0.8, 0.1); r.scale.setScalar(0.5 + ((u - 0.5) / 0.5) * 2); });
        tm.set(`প্রতিধ্বনি ফেরে ${p < 0.3 ? 'সঙ্গে সঙ্গে' : p < 0.7 ? 'একটু পরে' : 'অনেক পরে'}`);
        dol.rotation.z = Math.sin(t * 1.2) * 0.04;
      };
    },
  },

  'কুমির': {
    ctl: 'কুমির কতটা ডুবে আছে', ends: ['ডাঙায়', 'পুরো ডুবে'], start: 0.2,
    say: (p) => p < 0.3 ? 'কুমির ডাঙায় রোদ পোহাচ্ছে। শরীর গরম করে তারপর পানিতে নামবে।'
      : p < 0.86 ? 'শরীর ডুবে আছে, শুধু চোখ আর নাক মাথার ওপরে জেগে। কুমির দেখে, শ্বাস নেয়, অথচ প্রায় অদৃশ্য।'
      : 'পুরো ডুবে গেলে কুমির নাক বন্ধ করে দম আটকে রাখে, অনেকক্ষণ পানির নিচে থাকতে পারে।',
    goals: [
      { ask: 'কুমিরকে এমনভাবে ডোবাও, যাতে শুধু চোখ আর নাক জেগে থাকে।', at: [0.6, 0.84], yes: 'চোখ আর নাক মাথার একদম ওপরে, তাই প্রায় পুরো শরীর লুকিয়েও কুমির দেখতে আর শ্বাস নিতে পারে।' },
      { ask: 'কুমিরকে পুরো ডুবিয়ে দাও।', at: [0.92, 1], yes: 'নোনা পানির কুমির সুন্দরবনের নদী-খালে থাকে, পানির নিচে লম্বা সময় দম রাখতে পারে।' },
    ],
    build(k) {
      k.box(MUD, 4.4, 0.06, 1.6, [0, 0.03, 0]);
      const croc = k.model('saltwaterCrocodileScan', 2.6, [0, 0.06, 0], Math.PI / 2);
      const w = water(k, 4.4, 1, 1.6, [0, 0.06, 0], '#5a7a6a', 0.75);
      const eye = k.text('চোখ আর নাক', 0.24, [0.6, 0.9, 0.5], '#ffe7a0');
      const sunG = sun(k, [-1.8, 2.6, -0.8], 0.3);
      return (p, t) => {
        noShadow(croc);
        const lv = lerp(0.001, 0.48, ramp(p, 0.2, 1)); w.set(lv); w.surf.position.y += Math.sin(t) * 0.005;
        eye.visible = p > 0.6 && p < 0.86; sunG.visible = p < 0.3;
      };
    },
  },

  'মাছরাঙা': {
    ctl: 'মাছ কত গভীরে', ends: ['পানির ঠিক নিচে', 'অনেক গভীরে'], start: 0.5,
    say: (p) => p < 0.2 ? 'মাছ প্রায় পানির ওপরে। মাছরাঙা ডাল থেকে সোজা নিচে ঝাঁপ দিল।'
      : p < 0.7 ? 'পানি আলো বাঁকায়, তাই মাছকে যতটা গভীরে দেখায়, আসলে সে তার চেয়েও নিচে।'
      : 'গভীরের মাছ দেখায় অনেক ওপরে। মাছরাঙা ওপর থেকে সোজা ঝাঁপ দেয়, তাই মাছ একই সোজা লাইনে থাকে, আর তাক ফসকায় না।',
    goals: [
      { ask: 'মাছকে গভীরে নামাও। দেখা-মাছ আর আসল মাছের ফারাক দেখো।', at: [0.8, 1], yes: 'পানিতে জিনিসকে আসলের প্রায় চার ভাগের তিন ভাগ গভীরে দেখায়।' },
      { ask: 'মাছকে পানির ঠিক নিচে আনো।', at: [0, 0.15], yes: 'অগভীর মাছের বেলায় দেখা আর আসল জায়গা প্রায় এক।' },
    ],
    build(k) {
      k.box(MUD, 3.6, 0.08, 1.2, [0.3, 0.04, 0]);
      water(k, 3.6, 1.5, 1.2, [0.3, 0.08, 0], '#3a7aa0', 0.4);
      k.tube(BARK, [[-1.6, 0, -0.3], [-1.5, 1.8, -0.2], [-1.3, 2.6, -0.1]], 0.06); k.tube(BARK, [[-1.45, 2.3, -0.1], [-0.6, 2.45, 0], [0.0, 2.5, 0]], 0.035);
      const kf = k.group(() => {
        k.ball('#1a6ab8', 0.14, [0, 0.14, 0]).scale.set(1.3, 0.95, 0.9);
        k.ball('#7a3a1a', 0.11, [0.17, 0.27, 0]);
        k.ball('#f4f4f4', 0.07, [0.15, 0.17, 0.04]);
        k.cone('#d02a20', 0.035, 0.22, [0.37, 0.25, 0], [0, 0, -Math.PI / 2]);
        k.shape('#2a8ad8', [[0, 0], [-0.25, 0.04], [-0.25, -0.04]], 0.04, [-0.16, 0.12, 0]);
        for (const z of [-1, 1]) k.ball('#111', 0.016, [0.23, 0.3, z * 0.07]);
      }, [0, 2.5, 0]);
      const real = fish(k, [0, 0, 0.1], 0.45, '#d0a040', '#a07020');
      const seenF = fish(k, [0, 0, 0.12], 0.45, '#d0a040', '#a07020');
      seenF.traverse((o) => { const m = (o as { material?: MeshStandardMaterial }).material; if (m) { const c = m.clone(); c.transparent = true; c.opacity = 0.35; (o as { material?: MeshStandardMaterial }).material = c; } });
      const line = k.swarm('#ffffff', 12, 0.015, 'ball');
      k.text('যেখানে দেখায়', 0.22, [1.3, 1.4, 0.3], '#ffffff'); const tr = k.text('আসল মাছ', 0.22, [1.2, 0, 0.3], '#ffe0a0');
      return (p, t) => {
        const top = 1.58, D = lerp(0.12, 1.35, p), ap = D * 0.75;
        real.position.set(0, top - D, 0.1); seenF.position.set(0, top - ap, 0.12); tr.position.y = top - D;
        const u = fr(t * 0.2), dive = ramp(u, 0.5, 0.8), back = ramp(u, 0.85, 1);
        kf.position.set(0, lerp(2.5, top - D + 0.2, dive) * (1 - back) + 2.5 * back, 0.1); kf.rotation.z = dive > 0 && back < 1 ? -Math.PI / 2 : 0;
        for (let i = 0; i < 12; i++) line.put(i, 0, lerp(2.4, top - D, i / 11), 0.1, 1);
        line.done();
      };
    },
  },

  'চিতা বিড়াল': {
    ctl: 'দিনের কোন সময়', ends: ['দুপুর', 'গভীর রাত'], start: 0.3,
    say: (p) => p < 0.35 ? 'দিনের বেলা চিতা বিড়াল গাছের ফোকর বা ঝোপে লুকিয়ে ঘুমায়।'
      : p < 0.7 ? 'সন্ধ্যা নামছে। চিতা বিড়াল জেগে উঠে শিকারে বের হচ্ছে।'
      : 'অন্ধকারেও তার চোখ জ্বলজ্বল করছে! চোখের পেছনের আয়নার মতো স্তর অল্প আলোকেও কাজে লাগায়, তাই রাতে ইঁদুর ধরে।',
    goals: [
      { ask: 'চিতা বিড়ালকে শিকারে পাঠাও।', at: [0.75, 1], yes: 'চিতা বিড়াল নিশাচর: রাতে ইঁদুর, পাখি, ব্যাঙ শিকার করে।' },
      { ask: 'যে সময়ে সে ঘুমায়, সেখানে যাও।', at: [0, 0.25], yes: 'দিনে সে লুকিয়ে বিশ্রাম নেয়, তাই চিতা বিড়াল সহজে চোখে পড়ে না।' },
    ],
    build(k) {
      const GR = mat('#5a7a3a');
      k.box(GR, 4.4, 0.06, 1.6, [0, 0.03, 0]);
      const cat = k.group(() => { k.model('leopardCat', 1.3, [0, 0, 0]); }, [-0.6, 0.06, 0]);
      k.text('তুলনার মডেল: পোষা বেঙ্গল বিড়াল', 0.22, [-0.6, -0.25, 0.6], '#ffe0c0');
      const eyes = [-1, 1].map((s) => k.ball(glow('#c8ff6a'), 0.04, [-0.6 + s * 0.09, 1.08, 0.4]));
      const mouse = k.group(() => { k.ball('#8a8078', 0.08, [0, 0.07, 0]).scale.set(1.5, 0.9, 0.9); k.ball('#8a8078', 0.05, [0.12, 0.09, 0]); k.tube('#c8a0a0', [[-0.12, 0.05, 0], [-0.25, 0.08, 0], [-0.35, 0.04, 0]], 0.008); }, [1.4, 0.06, 0.5]);
      const moon = k.nofit(k.ball(glow('#eef2ff'), 0.22, [1.6, 2.8, -1.2]));
      const sunG = sun(k, [-1.6, 2.8, -1.2], 0.3);
      const zz = k.text('', 0.26, [-0.6, 1.75, 0.4], '#ffffff');
      return (p, t) => {
        noShadow(cat);
        GR.color.copy(mixc('#7aa04a', '#1e2e24', ramp(p, 0.3, 0.75)));
        const night = ramp(p, 0.55, 0.8);
        eyes.forEach((e) => { e.visible = night > 0.2; e.scale.setScalar(lerp(0.6, 1.3, night)); });
        moon.visible = p > 0.5; sunG.visible = p < 0.45;
        const hunt = ramp(p, 0.6, 0.9);
        cat.position.x = lerp(-0.6, 0.6, hunt) + Math.sin(t * 2) * 0.02 * hunt;
        eyes.forEach((e, i) => { e.position.x = cat.position.x + (i ? 0.09 : -0.09); });
        mouse.position.x = 1.4 + Math.sin(t * 1.5) * 0.3;
        zz.set(p < 0.3 ? 'ঘুমাচ্ছে' : p > 0.7 ? 'শিকার খুঁজছে' : 'জেগে উঠছে');
      };
    },
  },

  'বানর': {
    ctl: 'দুই গাছের মাঝের ফাঁক', ends: ['খুব কাছে', 'অনেক দূরে'], start: 0.2,
    say: (p) => p < 0.3 ? 'গাছ পাশাপাশি। বানর এক ডাল থেকে আরেক ডালে অনায়াসে চলে যাচ্ছে।'
      : p < 0.68 ? 'ফাঁক বাড়ছে, তবু শক্ত পেছনের পায়ে ধাক্কা দিয়ে লম্বা লাফ, হাত দিয়ে ডাল আঁকড়ে ধরছে।'
      : 'এত দূরে লাফ দেওয়া বিপদ। বানর গাছ থেকে নেমে মাটি দিয়ে হেঁটে যাচ্ছে।',
    goals: [
      { ask: 'সবচেয়ে চওড়া যে ফাঁক বানর এখনো লাফিয়ে পার হয়, সেটা খোঁজো।', at: [0.5, 0.67], yes: 'বানরের পেছনের পা শক্ত আর হাতের আঙুল ডাল আঁকড়ে ধরতে পারে, তাই বড় লাফ দেয়।' },
      { ask: 'ফাঁক এত বড় করো, যাতে বানর নিচে নেমে হাঁটে।', at: [0.8, 1], yes: 'বানর বুঝে লাফ দেয়। অসম্ভব দূরত্বে সে নেমে হাঁটা পথ ধরে।' },
    ],
    build(k) {
      k.box('#6a8a4a', 5, 0.06, 1.4, [0, 0.03, 0]);
      const L = k.group(() => { k.taper(BARK, 0.1, 0.15, 2.4, [0, 1.2, 0]); k.tube(BARK, [[0, 2.0, 0], [0.5, 2.1, 0.1], [0.9, 2.15, 0.1]], 0.05); crown(k, '#2f6a34', 0.7, [0.1, 2.6, -0.1], 6, 0.6); });
      const R = k.group(() => { k.taper(BARK, 0.1, 0.15, 2.4, [0, 1.2, 0]); k.tube(BARK, [[0, 2.0, 0], [-0.5, 2.1, 0.1], [-0.9, 2.15, 0.1]], 0.05); crown(k, '#2f6a34', 0.7, [-0.1, 2.6, -0.1], 6, 0.6); });
      const M = mat('#b08a60');
      const mk = k.group(() => {
        k.ball(M, 0.17, [0, 0.2, 0]).scale.set(1.2, 1, 0.9);
        k.ball(M, 0.12, [0.17, 0.38, 0]); k.ball('#e8a898', 0.07, [0.26, 0.36, 0]).scale.set(0.6, 1, 1);
        for (const z of [-1, 1]) { k.ball('#111', 0.015, [0.28, 0.4, z * 0.04]); k.ball('#e0a090', 0.035, [0.14, 0.42, z * 0.11]); }
        for (const [x, z] of [[0.1, 0.08], [0.1, -0.08], [-0.1, 0.08], [-0.1, -0.08]] as const) k.rod(M, 0.03, 0.22, [x, 0.06, z]);
        k.tube(M, [[-0.18, 0.18, 0], [-0.3, 0.3, 0], [-0.35, 0.4, 0]], 0.02);
      });
      const tag = k.text('', 0.26, [0, 3.2, 0.3]);
      return (p, t) => {
        const gap = lerp(0.3, 2.8, p), jump = gap <= 1.9;
        L.position.set(-gap / 2 - 0.9, 0, 0); R.position.set(gap / 2 + 0.9, 0, 0);
        const ax = -gap / 2 - 0.1, bx = gap / 2 + 0.1, u = fr(t * 0.18);
        let x: number, y: number;
        if (jump) { const f = ramp(u, 0.3, 0.6); x = lerp(ax, bx, f); y = 2.2 + Math.sin(f * Math.PI) * lerp(0.2, 0.7, gap / 1.9); if (u > 0.6) x = lerp(bx, bx + 0.1, ramp(u, 0.6, 1)); }
        else { const f = ramp(u, 0.1, 0.9); const s1 = ramp(f, 0, 0.25), s2 = ramp(f, 0.25, 0.75), s3 = ramp(f, 0.75, 1); x = lerp(ax - 0.75, bx + 0.75, s2); y = lerp(2.2, 0.06, s1) + lerp(0, 2.14, s3); if (f < 0.25) x = ax - 0.75 + 0.0; }
        mk.position.set(x, y, 0.25); mk.rotation.z = jump && u > 0.3 && u < 0.6 ? -0.4 : 0;
        tag.set(jump ? 'লাফ!' : 'নেমে হাঁটা');
      };
    },
  },

  'শকুন': {
    ctl: 'রোদে মাটি কতটা গরম', ends: ['ভোরের ঠান্ডা', 'দুপুরের রোদ'], start: 0.35,
    say: (p) => p < 0.15 ? 'ভোরে বাতাস ঠান্ডা, ওপরে ওঠার গরম হাওয়া নেই। ভারী শকুন মাটিতে বসে অপেক্ষা করছে।'
      : p < 0.65 ? 'রোদে মাটি গরম হলে গরম বাতাস কুণ্ডলী হয়ে ওপরে ওঠে। শকুন ডানা না নেড়ে তাতে ভেসে উঠছে।'
      : 'গরম হাওয়ায় চক্কর দিয়ে শকুন অনেক উঁচুতে! সেখান থেকে বহু দূরের মরা প্রাণী দেখতে পায়।',
    goals: [
      { ask: 'শকুনকে সবচেয়ে উঁচুতে ভাসিয়ে তোলো।', at: [0.8, 1], yes: 'শকুন গরম বাতাসের স্তম্ভে চক্কর দিয়ে ওঠে, প্রায় ডানা না নেড়েই।' },
      { ask: 'যে সময় শকুন উড়তে পারে না, সেখানে যাও।', at: [0, 0.12], yes: 'গরম হাওয়া না উঠলে বড় ডানার শকুনের উড়তে অনেক কষ্ট।' },
    ],
    build(k) {
      k.box('#b8a070', 4.6, 0.06, 1.8, [0, 0.03, 0]);
      const v = k.model('vulture', 1.3, [-1.5, 0.06, 0.3]);
      k.text('গ্রিফন শকুন', 0.22, [-1.5, 1.55, 0.5], '#ffe0c0');
      const air = k.swarm('#ffb060', 30, 0.04, 'ball', { transparent: true, opacity: 0.55, emissive: '#ff8020', emissiveIntensity: 0.4 });
      const fly = k.group(() => { k.ball('#4a3a2a', 0.1, [0, 0, 0]).scale.set(1.8, 0.6, 0.8); k.shape('#3a2a1a', [[0, 0], [0.15, 0.7], [-0.1, 0.75], [-0.2, 0]], 0.02, [0, 0, 0], [-Math.PI / 2, 0, 0]); k.shape('#3a2a1a', [[0, 0], [0.15, -0.7], [-0.1, -0.75], [-0.2, 0]], 0.02, [0, 0, 0], [-Math.PI / 2, 0, 0]); k.ball('#e8d8c0', 0.05, [0.2, 0.02, 0]); });
      const carcass = k.ball('#7a5a4a', 0.2, [1.8, 0.1, 0.4]); carcass.scale.set(1.6, 0.6, 0.9);
      const sunG = sun(k, [1.8, 3.2, -1], 0.35);
      const hm = k.text('', 0.24, [0.4, 3.3, 0.3]);
      return (p, t) => {
        noShadow(v);
        const heat = ramp(p, 0.1, 1);
        for (let i = 0; i < 30; i++) { const u = fr(t * 0.3 + i / 30), a = u * 12 + i; air.put(i, 0.4 + Math.cos(a) * 0.4 * (0.5 + u), 0.1 + u * 3.2 * heat, Math.sin(a) * 0.3, heat > 0.05 ? 1 - u * 0.5 : 0); }
        air.done();
        const H = lerp(0.06, 3.0, heat), a2 = t * 0.6;
        fly.visible = heat > 0.08; fly.position.set(0.4 + Math.cos(a2) * 0.6, H, Math.sin(a2) * 0.4); fly.rotation.set(0, -a2, 0.25);
        sunG.scale.setScalar(lerp(0.3, 1.3, p));
        hm.set(heat > 0.08 ? `উচ্চতা প্রায় ${num(Math.round(H * 300))} মিটার` : 'মাটিতে বসে আছে');
        carcass.visible = true;
      };
    },
  },

  'কচ্ছপ': {
    ctl: 'সৈকতে কত বাতির আলো', ends: ['অন্ধকার রাত', 'উজ্জ্বল বাতি'], start: 0.5,
    say: (p) => p < 0.15 ? 'অন্ধকার সৈকতে বাচ্চা কচ্ছপেরা সাগরের ওপর চাঁদের আলোর দিকে ছুটছে, সবাই পানিতে পৌঁছাল।'
      : p < 0.6 ? 'পেছনের বাতি জ্বলছে। কিছু বাচ্চা ভুল করে সেই আলোর দিকে যাচ্ছে।'
      : 'উজ্জ্বল বাতিতে বেশিরভাগ বাচ্চা ভুল পথে, সাগর থেকে দূরে চলে যাচ্ছে। তাই ডিম পাড়ার সৈকতে বাতি নেভানো রাখা জরুরি।',
    goals: [
      { ask: 'সব বাচ্চা কচ্ছপকে সাগরে পৌঁছে দাও।', at: [0, 0.12], yes: 'ডিম ফুটে বাচ্চারা সবচেয়ে উজ্জ্বল দিকে যায়। অন্ধকার সৈকতে সেটা সাগরের দিক।' },
      { ask: 'সৈকতে বাতি জ্বালালে কী হয়, দেখো।', at: [0.8, 1], yes: 'কৃত্রিম আলো বাচ্চাদের বিভ্রান্ত করে। সেন্টমার্টিনের মতো সৈকতে তাই রাতে আলো কম রাখতে হয়।' },
    ],
    build(k) {
      k.box(SAND, 2.6, 0.1, 2.2, [-1.0, 0.05, 0]);
      k.box(mat('#1a3a6a', { roughness: 0.2 }), 2.2, 0.06, 2.2, [1.4, 0.03, 0]);
      const moonR = k.swarm('#eef2ff', 10, 0.05, 'ball', { emissive: '#eef2ff', emissiveIntensity: 0.8 });
      const moon = k.nofit(k.ball(glow('#eef2ff'), 0.25, [2.0, 2.6, -1.6]));
      const mom = k.model('greenSeaTurtle', 1.3, [-1.5, 0.1, -0.5], Math.PI / 2);
      const lamp = k.group(() => { k.rod('#5a5a66', 0.04, 1.6, [0, 0.8, 0]); k.ball(glow('#ffd88a'), 0.15, [0, 1.65, 0]); }, [-2.2, 0.1, 0.6]);
      const halo = k.ball(glow('#ffd88a', 0.25), 0.5, [-2.2, 1.75, 0.6]);
      const babies = Array.from({ length: 8 }, () => k.group(() => { k.ball('#3a3a2a', 0.07, [0, 0.04, 0]).scale.set(1.2, 0.5, 1); k.ball('#3a3a2a', 0.03, [0.09, 0.05, 0]); for (const z of [-1, 1]) k.box('#2a2a1e', 0.03, 0.01, 0.06, [0.04, 0.03, z * 0.07]); }));
      const nest = k.ball('#c8b080', 0.25, [-1.0, 0.08, 0.2]); nest.scale.set(1, 0.3, 1);
      const cnt = k.text('', 0.32, [0.2, 1.3, 0.6]);
      return (p, t) => {
        noShadow(mom);
        const lost = Math.round(lerp(0, 7, ramp(p, 0.12, 0.95)));
        lamp.visible = halo.visible = p > 0.1; halo.scale.setScalar(Math.max(0.1, p * 1.6));
        babies.forEach((b, i) => {
          const u = fr(t * 0.12 + i * 0.11), wrong = i < lost;
          const tx = wrong ? -2.0 : 1.0, tz = wrong ? 0.6 : (i - 4) * 0.2;
          b.scale.setScalar(1.8); b.position.set(lerp(-1.0, tx, u) + (i % 2) * 0.05, 0.1, lerp(0.2, tz, u) + Math.sin(t * 8 + i) * 0.01);
          b.rotation.y = Math.atan2(-(tz - 0.2), tx + 1.0);
          b.visible = !(u > 0.95 && !wrong);
        });
        for (let i = 0; i < 10; i++) moonR.put(i, 1.4 + (i - 5) * 0.12 + Math.sin(t + i) * 0.03, 0.07, -0.6 + (i % 3) * 0.05, 1);
        moonR.done(); void moon;
        cnt.set(`সাগরে গেল ${num(8 - lost)}টা, ভুল পথে ${num(lost)}টা`);
      };
    },
  },

  'মধুমক্ষিকা': {
    ctl: 'ফুলের রস চাকে রাখার পর কত দিন', ends: ['আজ আনা রস', 'পাকা মধু'], start: 0.4,
    say: (p) => p < 0.2 ? 'মৌমাছি ফুলের পাতলা রস এনে চাকের খোপে রাখছে। এতে পানি অনেক বেশি।'
      : p < 0.8 ? 'মৌমাছিরা ডানা দিয়ে বাতাস করে পানি শুকাচ্ছে, রস ঘন হয়ে মধু হচ্ছে।'
      : 'মধু পেকে গেছে! মৌমাছিরা মোম দিয়ে খোপের মুখ বন্ধ করে দিয়েছে। এই মধু বহু দিন নষ্ট হয় না।',
    goals: [
      { ask: 'রস শুকিয়ে পাকা মধু বানাও, খোপে মোমের ঢাকনা দাও।', at: [0.85, 1], yes: 'পানি কমে মধু ঘন হলে মৌমাছি মোমের ঢাকনা দিয়ে খোপ বন্ধ করে।' },
      { ask: 'সদ্য আনা পাতলা রস দেখো।', at: [0, 0.12], yes: 'ফুলের রসে পানি অনেক বেশি, মধুতে অনেক কম।' },
    ],
    build(k) {
      k.box('#c8902a', 2.6, 2.0, 0.08, [-0.4, 1.3, -0.08]);
      const cells = bunch(k, hexGeo(0.13, 0.08), mat('#f0c24a', { roughness: 0.4 }), 60);
      const honey = bunch(k, hexGeo(0.11, 0.02), mat('#f2a020', { transparent: true, opacity: 0.85, roughness: 0.1 }), 60);
      const caps = bunch(k, hexGeo(0.115, 0.02), mat('#f8e8b0', { roughness: 0.8 }), 60);
      const pos: [number, number][] = [];
      for (let r = 0; r < 7; r++) for (let c = 0; c < 9; c++) { if (pos.length >= 60) break; pos.push([-1.5 + c * 0.25 + (r % 2 ? 0.125 : 0), 0.55 + r * 0.22]); }
      pos.forEach(([x, y], i) => cells.put(i, x, y, 0, 1)); cells.done();
      const bees = [0, 1, 2].map((i) => { const g = k.group(() => { k.model('beeSpecimen', 0.6, [0, 0, 0]); }); return g; });
      const wind = k.swarm('#ffffff', 16, 0.025, 'ball', { transparent: true, opacity: 0.6 });
      const bar = k.bar('#7fc8ff', 0.4, 1.6, [1.6, 0.4, 0.3], '');
      k.text('পানি', 0.24, [1.6, 2.25, 0.3], '#bfe6ff');
      const pct = k.text('', 0.26, [1.6, 2.6, 0.3], '#ffffff');
      return (p, t) => {
        const fillN = Math.round(lerp(12, 60, ramp(p, 0, 0.4)));
        const w = lerp(80, 18, ramp(p, 0.05, 0.85)); bar.set(w / 100); pct.set(`${num(Math.round(w))}%`);
        const capN = Math.round(60 * ramp(p, 0.8, 1));
        (honey.mesh.material as MeshStandardMaterial).color.copy(mixc('#f8e8a0', '#d88010', ramp(p, 0.05, 0.85)));
        pos.forEach(([x, y], i) => { honey.put(i, x, y, 0.035, i < fillN ? 1 : 0); caps.put(i, x, y, 0.06, i < capN ? 1 : 0); });
        honey.done(); caps.done();
        bees.forEach((b, i) => { b.position.set(-1.2 + i * 0.7, 2.25 + Math.sin(t * 2 + i) * 0.04, 0.35); });
        for (let i = 0; i < 16; i++) { const u = fr(t * 0.8 + i / 16), b = bees[i % 3]!; wind.put(i, b.position.x - u * 0.6, b.position.y - 0.1 - u * 0.5, 0.35, p > 0.15 && p < 0.85 ? 1 - u : 0); }
        wind.done();
      };
    },
  },
};
export default scenes;
