/** বাংলাদেশের প্রকৃতি: nine Bangladesh places, each shown with the cause that shapes it. */
import { Color } from 'three';
import { type CategoryScenes, clamp, lerp, ramp, num, mat, glow, mixc, TAU } from './kit';
import { COL, rnd, slab, tree, cloud, rain, house, sun, boat, pawn, terrain, sea, waterMat, palm, bird, clumps } from './nature-parts';

const C = (h: string) => new Color(h);
const SAND = C('#e6cf94'), GRASS = C('#6aa84f'), FOREST = C('#3f7d3a'), RED = C('#b5583a'), MUD = C('#7a6448'), JHUM = C('#c9a35a');
const MONTHS = ['বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন', 'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন', 'চৈত্র'];
const HAOR = [0.15, 0.5, 0.9, 1, 1, 0.85, 0.5, 0.15, 0, 0, 0, 0];

const scenes: CategoryScenes = {
  'সুন্দরবন': {
    ctl: 'জোয়ার-ভাটা', ends: ['ভাটা', 'জোয়ার'], start: 0.5,
    say: (p) => p < 0.25 ? 'ভাটায় কাদা বেরিয়ে পড়েছে। সুন্দরী গাছের চারপাশে কাঠির মতো শ্বাসমূল উঁকি দিচ্ছে, এরা বাতাস থেকে অক্সিজেন নেয়।'
      : p < 0.7 ? 'জোয়ারের লবণাক্ত পানি বনে ঢুকছে। গাছগুলো দিনে দুবার এই লোনা পানিতে ভেজে, তবু বেঁচে থাকে।'
      : 'ভরা জোয়ারে বনের মাটি ডুবে গেছে, শুধু শ্বাসমূলের মাথা জেগে আছে। লোনা পানির কুমির ভেসে বেড়ায়।',
    goals: [
      { ask: 'জোয়ার এনে বনের মাটি ডুবিয়ে দাও।', at: [0.8, 1], yes: 'জোয়ারে সাগরের লোনা পানি নদী বেয়ে বনে ঢোকে, ম্যানগ্রোভ এতেই অভ্যস্ত।' },
      { ask: 'ভাটায় শ্বাসমূলগুলো পুরো দেখো।', at: [0, 0.15], yes: 'কাদায় অক্সিজেন কম, তাই শিকড় মাটি ফুঁড়ে উপরে উঠে শ্বাস নেয়।' },
    ],
    build(k) {
      slab(k, 3.6, 1.8, [0, 0, 0], '#6f5a40', COL.soilDark);
      k.model('sundari', 1.55, [-0.9, 0, -0.35]); tree(k, [0.5, 0, -0.5], 1.0, '#3f6f3a'); k.model('golpata', 0.9, [1.35, 0, 0.1]);
      const roots = k.swarm('#5e4a36', 90, 0.022, 'drop');
      for (let i = 0; i < 90; i++) { const a = rnd(i) * TAU, r = 0.25 + rnd(i, 2) * 0.55, c = i % 2 ? [-0.9, -0.35] : [0.5, -0.5]; roots.put(i, c[0]! + Math.cos(a) * r, 0.035, c[1]! + Math.sin(a) * r * 0.8 + 0.15, 1.3 + rnd(i, 3) * 0.8); }
      roots.done();
      const w = k.box(waterMat('#5a8f9a', 0.8), 3.58, 1, 1.78, [0, 0, 0]);
      const croc = k.model('saltwaterCrocodileScan', 0.75, [0.1, 0, 0.55], 0.4);
      const crabs = k.swarm('#d0502f', 6, 0.035, 'ball'); const b = boat(k, [-0.4, 0, 0.6], 0.4);
      const tag = k.text('শ্বাসমূল', 0.22, [-0.25, 0.45, 0.35]);
      return (p, t) => {
        const lv = lerp(-0.05, 0.13, p); w.scale.y = lv + 0.3; w.position.y = -0.3 + (lv + 0.3) / 2;
        croc.visible = p > 0.65; croc.position.y = lv - 0.04; croc.position.x = 0.1 + Math.sin(t * 0.2) * 0.3;
        for (let i = 0; i < 6; i++) crabs.put(i, -1.5 + i * 0.5 + Math.sin(t + i) * 0.05, 0.035, 0.7, p < 0.3 ? 1 : 0);
        crabs.done(); b.visible = p > 0.4; b.position.y = lv; tag.visible = p < 0.45;
      };
    },
  },

  'কক্সবাজার': {
    ctl: 'সাগরের বাতাস কত জোরে', ends: ['শান্ত', 'ঝোড়ো'], start: 0.5,
    say: (p) => p < 0.33 ? 'শান্ত সাগর, ছোট ঢেউ। সবুজ পতাকা: লাইফগার্ডের কাছাকাছি নামা যায়। প্রায় ১২০ কিলোমিটার লম্বা বালুর সৈকত!'
      : p < 0.7 ? 'বাতাস বাড়ছে, ঢেউ বড় হচ্ছে। হলুদ পতাকা: সাবধান, হাঁটুপানির বেশি নয়।'
      : 'ঝোড়ো বাতাসে উঁচু ঢেউ, টান সাগরের দিকে। লাল পতাকা: আজ পানিতে নামা নিষেধ, সবাই বালুতে নিরাপদ।',
    goals: [
      { ask: 'যেদিন লাল পতাকা ওড়ে, সেই সাগর বানাও।', at: [0.75, 1], yes: 'জোরালো বাতাস বড় ঢেউ আর সাগরমুখী টান তৈরি করে, তাই লাল পতাকায় নামা নিষেধ।' },
      { ask: 'নিরাপদে পা ভেজানো যায়, এমন দিন খোঁজো।', at: [0, 0.3], yes: 'শান্ত বাতাসে ঢেউ ছোট, সবুজ পতাকা মানে নামা যায়।' },
    ],
    build(k) {
      const s = sea(k, 3.8, 1.0, [0, 0, -0.75], COL.sea, 0.9, 40); k.box(COL.sea, 3.8, 0.25, 1.0, [0, -0.14, -0.75]);
      slab(k, 3.8, 1.1, [0, 0.0, 0.3], '#ecd9a6', '#d8c08a', 0.3);
      const crests = [0, 1, 2].map(() => k.box(mat('#ffffff', { transparent: true, opacity: 0.85 }), 3.6, 0.03, 0.06, [0, 0.03, 0]));
      const pole = k.rod('#d9dee8', 0.02, 1.0, [1.3, 0.5, 0.2]); void pole; const flagM = mat('#2fbf5a'); const flag = k.box(flagM, 0.36, 0.22, 0.01, [1.49, 0.88, 0.2]);
      const tower = k.group(() => { for (const x of [-0.12, 0.12]) for (const z of [-0.12, 0.12]) k.rod('#c79a63', 0.02, 0.6, [x, 0.3, z]); k.box('#e5484d', 0.34, 0.06, 0.34, [0, 0.62, 0]); }, [1.0, 0, 0.45]);
      void tower; pawn(k, [1.0, 0.65, 0.45], 0.7, '#e5484d');
      const umb = [-1.3, -0.5].map((x, i) => k.group(() => { k.rod('#e9edf2', 0.012, 0.45, [0, 0.22, 0]); k.cone(['#e5484d', '#3f8fd0'][i]!, 0.26, 0.12, [0, 0.47, 0]); }, [x, 0, 0.5]));
      void umb; const swimmers = [pawn(k, [-0.6, 0, -0.35], 0.7, '#f2c230'), pawn(k, [0.1, 0, -0.3], 0.6, '#2fa08c')];
      const walkers = [pawn(k, [-0.9, 0, 0.25], 0.8, '#f2c230'), pawn(k, [0.3, 0, 0.35], 0.7, '#2fa08c')];
      const cl = cloud(k, [-0.8, 1.7, -1.0], 0.8, '#9aa3b2');
      return (p, t) => {
        const amp = 0.01 + p * 0.07; s.wave(t, amp, 0.45, 1 + p * 1.5);
        crests.forEach((c, i) => { const u = (t * (0.15 + p * 0.25) + i / 3) % 1; c.position.set(0, 0.02 + amp, -1.2 + u * 0.95); c.scale.y = 0.5 + p * 4; (c.material as unknown as { opacity: number }).opacity = 0.3 + p * 0.6 * (1 - u * 0.5); });
        flagM.color.copy(mixc(p < 0.33 ? '#2fbf5a' : p < 0.7 ? '#f2c230' : '#e5484d', p < 0.33 ? '#2fbf5a' : p < 0.7 ? '#f2c230' : '#e5484d', 0));
        flag.rotation.y = Math.sin(t * (2 + p * 8)) * (0.1 + p * 0.4);
        const safe = p < 0.33; swimmers.forEach((sw, i) => { sw.visible = p < 0.7; sw.position.z = safe ? -0.35 + i * 0.05 : -0.05; sw.position.y = safe ? -0.06 + Math.sin(t * 2 + i) * 0.02 : 0; });
        walkers.forEach((w, i) => { w.visible = p >= 0.7; w.position.x = (i ? 0.3 : -0.9) + Math.sin(t * 0.4 + i) * 0.2; });
        cl.m.color.copy(mixc('#f4f7fb', '#59616f', p)); cl.scale.setScalar(0.6 + p * 0.6);
      };
    },
  },

  'সেন্ট মার্টিন': {
    ctl: 'দিনে কত পর্যটক', ends: ['অল্প', 'অনেক বেশি'], start: 0.45,
    say: (p) => p < 0.25 ? 'অল্প মানুষ, স্বচ্ছ পানি। দ্বীপ ঘিরে রঙিন প্রবাল, মাছ আর কচ্ছপের ঘর।'
      : p < 0.65 ? 'পর্যটক বাড়ছে। নৌকার নোঙর, পায়ের চাপ আর ফেলে দেওয়া প্লাস্টিকে প্রবাল ভাঙছে।'
      : 'অতিরিক্ত ভিড়ে প্রবাল মরে ধূসর হয়ে যাচ্ছে, মাছ কমে গেছে। এটাই বাংলাদেশের একমাত্র প্রবাল দ্বীপ, তাই একে বাঁচাতে হবে।',
    goals: [
      { ask: 'প্রবাল সবচেয়ে রঙিন আর মাছে ভরা রাখো।', at: [0, 0.2], yes: 'ভিড় কম থাকলে প্রবাল অক্ষত থাকে, মাছ আর কচ্ছপ ফিরে আসে।' },
      { ask: 'কতজন এলে প্রবাল ধূসর হয়ে যায়? দেখো।', at: [0.8, 1], yes: 'নোঙর, পা আর ময়লা প্রবালের মতো জীবন্ত প্রাণীকে মেরে ফেলে।' },
    ],
    build(k) {
      k.box(waterMat('#2fb5c8', 0.7), 3.8, 0.3, 2.0, [0, -0.15, 0]);
      k.box('#e8dcb5', 3.8, 0.06, 2.0, [0, -0.33, 0]);
      k.lathe(mat('#ecd9a6'), [[0, 0.05], [0.55, 0.05], [0.8, 0], [0.95, -0.3], [0, -0.3]], [0.2, 0, -0.2]);
      palm(k, [0.0, 0.05, -0.3], 0.6); palm(k, [0.45, 0.05, -0.1], 0.55); house(k, [0.25, 0.05, -0.5], 0.3);
      const N = 40, coral = k.swarm('#ff7a8a', N, 0.07, 'ball', { roughness: 0.7 }), cols = ['#ff7a8a', '#ffb35c', '#b77aff', '#4fd1c5', '#ffd84a'];
      const pos: [number, number, number][] = []; for (let i = 0; i < N; i++) { const a = rnd(i) * TAU, r = 1.0 + rnd(i, 2) * 0.35; pos.push([0.2 + Math.cos(a) * r * 1.3, -0.27, -0.2 + Math.sin(a) * r * 0.6]); }
      const fish = k.swarm('#ffd84a', 16, 0.035, 'ball');
      const trash = k.swarm('#e9edf2', 20, 0.03, 'box');
      k.model('greenSeaTurtle', 0.45, [-1.2, -0.2, 0.55], 0.6);
      const boats = [boat(k, [-1.3, 0, -0.6], 0.4), boat(k, [1.4, 0, 0.3], 0.4), boat(k, [-0.6, 0, 0.75], 0.4)];
      const crowd = Array.from({ length: 8 }, (_, i) => pawn(k, [-0.3 + (i % 4) * 0.2, 0.05, 0.15 + Math.floor(i / 4) * 0.15], 0.55, ['#e5484d', '#3f8fd0', '#f2c230', '#2fa08c'][i % 4]!));
      return (p, t) => {
        const dead = ramp(p, 0.35, 0.95);
        for (let i = 0; i < N; i++) { const q = pos[i]!; coral.put(i, q[0], q[1], q[2], rnd(i, 3) < 1 - dead * 0.4 ? 0.7 + rnd(i, 4) * 0.6 : 0.3); coral.tint(i, mixc(cols[i % 5]!, '#9a9a96', dead)); }
        coral.done();
        for (let i = 0; i < 16; i++) { const a = t * 0.4 + i / 16 * TAU; fish.put(i, 0.2 + Math.cos(a) * 1.5, -0.18, -0.2 + Math.sin(a) * 0.75, rnd(i, 5) < 1 - dead ? 1 : 0); }
        fish.done();
        for (let i = 0; i < 20; i++) trash.put(i, -1.6 + rnd(i, 6) * 3.4, -0.02, -0.9 + rnd(i, 7) * 1.8, rnd(i, 8) < ramp(p, 0.3, 1) ? 1 : 0);
        trash.done();
        boats.forEach((b, i) => { b.visible = p > i * 0.3; b.position.y = Math.sin(t + i) * 0.01; });
        crowd.forEach((c, i) => { c.visible = i < 1 + p * 7.5; });
      };
    },
  },

  'হাওর': {
    ctl: 'বছরের কোন মাস', ends: ['বৈশাখ', 'চৈত্র'], start: 8 / 11, steps: 12,
    say: (p) => { const i = Math.round(p * 11), m = MONTHS[i]!, lv = HAOR[i]!; return lv > 0.8 ? `${m}: হাওর এখন সাগরের মতো বিশাল জলাভূমি! গ্রামগুলো উঁচু ভিটায় দ্বীপের মতো ভাসে, চলাচল নৌকায়।` : lv > 0.3 ? `${m}: পানি ${i < 6 ? 'বাড়ছে' : 'নামছে'}। মাঠ ডুবছে বা জাগছে, হিজল গাছ পানিতে দাঁড়িয়ে।` : i === 0 || i === 11 ? `${m}: বোরো ধান পেকে সোনালি। আগাম বন্যার আগেই কৃষকেরা তাড়াতাড়ি ধান কাটছেন।` : `${m}: পানি শুকিয়ে বিশাল মাঠ। বোরো ধান সবুজ হচ্ছে, ${i === 8 || i === 9 ? 'সাইবেরিয়া থেকে পরিযায়ী পাখি এসেছে।' : 'বিলে অল্প পানি।'}`; },
    goals: [
      { ask: 'গ্রামগুলো যখন দ্বীপের মতো ভাসে, সেই মাস খোঁজো।', at: [0.17, 0.38], yes: 'বর্ষায় পাহাড়ি ঢল আর বৃষ্টির পানিতে হাওর বিশাল জলাভূমি হয়ে যায়।' },
      { ask: 'বোরো ধান কাটার মাস খোঁজো।', at: [0, 0.04], yes: 'শুকনো মৌসুমে বোনা বোরো ধান বৈশাখে কাটা হয়, বর্ষার পানি আসার আগেই।' },
    ],
    build(k) {
      slab(k, 3.8, 2.0, [0, 0, 0], '#8fae55', COL.soil, 0.3);
      const field = clumps(k, 90, [-1.8, 1.8], [-0.9, 0.9], 0, COL.paddy, 0.045);
      const mound = (x: number, z: number) => { k.lathe(mat('#8a6a45'), [[0, 0.3], [0.45, 0.3], [0.6, 0], [0, 0]], [x, 0, z]); k.lathe(mat('#6aa84f'), [[0, 0.31], [0.44, 0.31], [0.45, 0.3], [0, 0.3]], [x, 0, z]); house(k, [x - 0.12, 0.31, z], 0.3); house(k, [x + 0.2, 0.31, z + 0.1], 0.25); tree(k, [x + 0.1, 0.31, z - 0.2], 0.35); };
      mound(-1.1, -0.4); mound(1.0, 0.25);
      k.model('hijol', 0.9, [0.1, 0, -0.55]);
      const w = k.box(waterMat('#4f95c2', 0.82), 3.78, 1, 1.98, [0, 0, 0]);
      const boats = [boat(k, [-0.2, 0, 0.5], 0.4), boat(k, [0.6, 0, -0.35], 0.35, '#5a3a22', false)];
      const birds = Array.from({ length: 6 }, (_, i) => bird(k, [-1 + i * 0.35, 1.2 + rnd(i) * 0.4, -0.3], 0.6));
      const farmer = k.person({ shirt: '#e8e2cf', scale: 0.4 }, [0.2, 0, 0.4]);
      const tag = k.text('', 0.28, [0, 1.6, 0]);
      return (p, t) => {
        const i = Math.round(clamp(p) * 11), lv = HAOR[i]!, top = lerp(-0.05, 0.27, lv);
        w.scale.y = top + 0.3; w.position.y = -0.3 + (top + 0.3) / 2; w.visible = lv > 0.02;
        const grow = [1, 0, 0, 0, 0, 0, 0, 0.1, 0.4, 0.7, 0.9, 1][i]!; field.set(0.3 + grow * 0.9, Math.round(90 * (lv < 0.3 ? 1 : 0)));
        field.m.color.copy(mixc('#5fb03a', '#e0b43a', i === 0 || i === 11 ? 1 : i === 10 ? 0.4 : 0));
        boats.forEach((b, j) => { b.visible = lv > 0.4; b.position.y = top; b.position.x = (j ? 0.6 : -0.2) + Math.sin(t * 0.3 + j) * 0.3; });
        birds.forEach((b, j) => { b.visible = i >= 7 && i <= 10; b.position.x = -1 + j * 0.35 + Math.sin(t * 0.5 + j) * 0.1; b.position.y = 1.2 + Math.sin(t * 2 + j) * 0.05; });
        farmer.visible = lv < 0.3; farmer.arms(i === 0 || i === 11 ? 1 + Math.sin(t * 4) * 0.3 : 0.2, 0.5);
        tag.set(MONTHS[i]!);
      };
    },
  },

  'চা বাগান': {
    ctl: 'জমি কতটা পাহাড়ি', ends: ['একদম সমতল', 'উঁচু টিলা'], start: 0.15, eye: 26,
    say: (p) => p < 0.2 ? 'সমতল জমিতে বৃষ্টির পানি জমে থাকে। চা গাছের শিকড় পানিতে ডুবে হলুদ হয়ে যাচ্ছে।'
      : p < 0.6 ? 'জমি ঢালু হতে বৃষ্টির পানি গড়িয়ে নেমে যাচ্ছে, চা গাছ সবুজ হচ্ছে।'
      : 'সিলেটের মতো টিলার ঢাল: প্রচুর বৃষ্টি, কিন্তু পানি জমে না। চা গাছ ঘন সবুজ, শ্রমিকেরা দুটি পাতা একটি কুঁড়ি তুলছেন।',
    goals: [
      { ask: 'চা গাছ সবচেয়ে সবুজ হয়, এমন জমি বানাও।', at: [0.6, 1], yes: 'চা গাছ বৃষ্টি ভালোবাসে, কিন্তু গোড়ায় পানি জমা সইতে পারে না। ঢালে পানি সরে যায়।' },
      { ask: 'যেখানে পানি জমে চা গাছ হলুদ হয়, সেটা দেখো।', at: [0, 0.1], yes: 'সমতলে পানি দাঁড়িয়ে থাকে, শিকড় শ্বাস নিতে পারে না।' },
    ],
    build(k) {
      const T = terrain(k, 3.6, 2.0, 40, 24, [0, 0, 0]); k.box('#8b5a33', 3.6, 0.3, 2.0, [0, -0.15, 0]);
      const N = 70, bush = k.swarm('#3f8f3a', N, 0.085, 'ball', { roughness: 0.9 }), spots: [number, number][] = [];
      for (let i = 0; i < N; i++) { const row = i % 7, col = Math.floor(i / 7); const a = (col / 10) * Math.PI * 1.6 - 0.8 * Math.PI, r = 0.25 + row * 0.13; spots.push([Math.sin(a) * r * 1.9, Math.cos(a) * r * 1.1 * -1 + 0.1]); }
      const shade = [[-1.2, 0.6], [1.3, 0.5], [0.0, -0.6]].map(([x, z]) => tree(k, [x!, 0, z!], 0.6, '#5a9a4a'));
      const pools = k.swarm('#5aa6e0', 10, 0.18, 'ball', { roughness: 0.05 });
      const pickers = [pawn(k, [0, 0, 0], 0.7, '#e5484d'), pawn(k, [0, 0, 0], 0.7, '#f2c230')];
      const cl = cloud(k, [-0.4, 2.0, -0.4], 0.9, '#8b93a1'); void cl; const drops = rain(k, 90, [-1.5, 1.2], [-0.7, 0.7], 1.9, 0.1);
      let last = -1; const H = (x: number, z: number, s: number) => s * 1.1 * Math.exp(-(x * x) / 1.1 - (z * z) / 0.6);
      return (p, t) => {
        const s = ramp(p, 0, 1);
        if (Math.abs(s - last) > 0.004) {
          last = s; T.shape((x, z) => H(x, z, s), (x, z, y, c) => { c.copy(GRASS).lerp(C('#6b8a3a'), 0.3); });
          for (let i = 0; i < N; i++) { const [x, z] = spots[i]!; bush.put(i, x, H(x, z, s) + 0.05, z, 1); bush.tint(i, mixc('#c9b84a', '#2f8a3a', ramp(p, 0.1, 0.55) * (0.8 + rnd(i) * 0.2))); }
          bush.done();
          shade.forEach((tr, i) => { const [x, z] = [[-1.2, 0.6], [1.3, 0.5], [0.0, -0.6]][i]!; tr.position.y = H(x!, z!, s); });
          for (let i = 0; i < 10; i++) pools.put(i, -1.4 + rnd(i, 3) * 2.8, 0.01, -0.8 + rnd(i, 4) * 1.6, p < 0.25 ? (1 - p * 4) * (0.8 + rnd(i, 5) * 0.5) : 0);
          pools.done(); pools.mesh.scale.y = 0.06;
        }
        pickers.forEach((pk, i) => { const x = i ? 0.35 : -0.4, z = i ? 0.55 : 0.6; pk.position.set(x, H(x, z, s), z); pk.position.y += Math.abs(Math.sin(t * 3 + i)) * 0.01; });
        drops(t, 0.8, 0, 3.2);
      };
    },
  },

  'পার্বত্য চট্টগ্রাম': {
    ctl: 'কাপ্তাই বাঁধে কত পানি জমল', ends: ['বাঁধের আগে', 'ভরা হ্রদ'], start: 0.3, eye: 30,
    say: (p) => p < 0.12 ? 'বাঁধের আগে উপত্যকা দিয়ে কর্ণফুলী নদী বয়ে যাচ্ছে। চারপাশে বনঢাকা পাহাড়, ঢালে ঝুম চাষ।'
      : p < 0.65 ? 'বাঁধে আটকে পানি জমছে, উপত্যকা ভরে উঠছে। পাহাড়ের চূড়াগুলো দ্বীপের মতো জাগছে।'
      : 'তৈরি হলো কাপ্তাই হ্রদ, দেশের সবচেয়ে বড় কৃত্রিম হ্রদ। জমা পানি টারবাইন ঘুরিয়ে বিদ্যুৎ বানায়।',
    goals: [
      { ask: 'হ্রদ ভরিয়ে বিদ্যুৎকেন্দ্রের সব বাতি জ্বালাও।', at: [0.8, 1], yes: 'বাঁধের পেছনে যত বেশি পানি জমে, পড়ন্ত পানি তত জোরে টারবাইন ঘোরায়।' },
      { ask: 'বাঁধের আগের নদী-উপত্যকা দেখো।', at: [0, 0.1], yes: 'বাঁধ হওয়ার আগে এখানে ছিল নদী, গ্রাম আর চাষের জমি।' },
    ],
    build(k) {
      const T = terrain(k, 3.6, 2.2, 46, 28, [0, 0, -0.1]);
      const hills = [[-1.2, -0.6, 0.8, 0.5], [-0.2, -0.75, 0.95, 0.5], [1.1, -0.5, 0.75, 0.45], [-1.3, 0.55, 0.55, 0.4], [0.5, 0.2, 0.5, 0.3], [1.35, 0.6, 0.6, 0.4], [-0.5, 0.1, 0.42, 0.28]] as const;
      const Hf = (x: number, z: number) => 0.0 + hills.reduce((m, [hx, hz, h, r]) => Math.max(m, h * Math.exp(-((x - hx) ** 2 + (z - hz) ** 2) / (r * r))), 0);
      T.shape(Hf, (x, z, y, c) => { c.copy(y < 0.08 ? GRASS : FOREST); if (y > 0.15 && Math.sin(x * 9) * Math.cos(z * 7) > 0.6) c.copy(JHUM); });
      k.box('#8b5a33', 3.6, 0.35, 2.2, [0, -0.18, -0.1]);
      const river = k.tube(mat('#3f9fd8', { roughness: 0.15 }), [[-1.8, 0.01, 0.05], [-0.9, 0.01, -0.2], [0, 0.01, -0.15], [0.9, 0.01, 0.15], [1.8, 0.01, 0.95]], 0.07); river.scale.y = 0.3;
      const dam = k.box('#c9cfd9', 0.12, 0.5, 0.9, [1.75, 0.25, 0.7]);
      void dam; const power = k.group(() => { k.box('#e9edf2', 0.35, 0.25, 0.3, [0, 0.125, 0]); }, [1.95, 0, 0.3]);
      void power; const bulbs = [0, 1, 2, 3].map((i) => k.ball(glow('#ffe08a'), 0.05, [1.6 + (i % 2) * 0.2, 0.7 + Math.floor(i / 2) * 0.16, 1.0]));
      const w = k.box(waterMat('#3f86b8', 0.82), 3.5, 1, 2.1, [-0.05, 0, -0.1]);
      const huts = [[-1.2, -0.6], [-0.2, -0.75], [1.1, -0.5]].map(([x, z]) => k.group(() => { for (const dx of [-0.08, 0.08]) for (const dz of [-0.06, 0.06]) k.rod('#6b4428', 0.012, 0.12, [dx, 0.06, dz]); k.box('#c9a15a', 0.22, 0.1, 0.16, [0, 0.17, 0]); k.cone('#a08050', 0.18, 0.1, [0, 0.27, 0], ); }, [x!, Hf(x!, z!) - 0.02, z! + 0.15]));
      void huts; const b = boat(k, [0, 0, 0.3], 0.35);
      return (p, t) => {
        const lv = lerp(-0.02, 0.34, p); w.scale.y = lv + 0.35; w.position.y = -0.35 + (lv + 0.35) / 2; w.visible = p > 0.03;
        bulbs.forEach((bb, i) => { bb.visible = p > 0.3 + i * 0.15; });
        b.visible = p > 0.3; b.position.set(Math.sin(t * 0.3) * 0.5, lv, 0.35);
      };
    },
  },

  'মধুপুর বন': {
    ctl: 'বন্যার পানি কত উঁচু', ends: ['শুকনো', 'বড় বন্যা'], start: 0.3, eye: 18,
    say: (p) => p < 0.2 ? 'চারপাশে নিচু পলিমাটির ধানক্ষেত, মাঝে একটু উঁচু লাল মাটির গড়। সেখানে শাল গাছের বন।'
      : p < 0.65 ? 'বন্যার পানি নিচু মাঠে ঢুকছে। কিন্তু উঁচু লাল মাটির গড় পানির উপরে।'
      : 'বড় বন্যাতেও শালবন শুকনো! মধুপুরের লাল মাটি আশপাশের পলিমাটির চেয়ে অনেক পুরোনো আর উঁচু।',
    goals: [
      { ask: 'বড় বন্যা আনো। কোন মাটি শুকনো থাকে?', at: [0.75, 1], yes: 'মধুপুরের গড় চারপাশের পলিমাটির সমতল থেকে উঁচু, তাই সাধারণ বন্যায় ডোবে না।' },
      { ask: 'শুকনো মৌসুমের ধানক্ষেত দেখো।', at: [0, 0.12], yes: 'নিচু পলিমাটির মাঠ বর্ষায় ডোবে, শুকনো মৌসুমে চাষ হয়।' },
    ],
    build(k) {
      slab(k, 3.8, 1.8, [0, 0, 0], '#8fbf55', COL.soil, 0.3);
      const field = clumps(k, 50, [-1.8, 1.8], [0.3, 0.85], 0, COL.paddy, 0.045); void field;
      k.box(mat('#b5583a', { flatShading: true }), 2.2, 0.32, 1.0, [-0.2, 0.16, -0.35]); k.box('#7da552', 2.2, 0.03, 1.0, [-0.2, 0.335, -0.35]);
      for (let i = 0; i < 7; i++) { const x = -1.15 + i * 0.32, z = -0.55 + (i % 2) * 0.35; k.taper('#6b4a32', 0.025, 0.04, 0.7, [x, 0.35 + 0.35, z]); k.ico(mat('#2f6a32', { flatShading: true }), 0.18, [x, 0.35 + 0.78, z], 0); }
      k.box('#9a7a4c', 0.55, 0.22, 0.45, [1.35, 0.11, -0.4]); house(k, [1.35, 0.22, -0.4], 0.35);
      const garo = k.group(() => { k.box('#c9a15a', 0.3, 0.16, 0.22, [0, 0.08, 0]); k.box('#8a6a3a', 0.36, 0.04, 0.28, [0, 0.18, 0], [0, 0, 0]); }, [-0.9, 0.35, -0.1]); void garo;
      const fam = pawn(k, [-0.6, 0.35, -0.05], 0.7, '#e5484d'); void fam;
      const w = k.box(waterMat('#6f9fb8', 0.82), 3.78, 1, 1.78, [0, 0, 0]);
      const cow1 = pawn(k, [0.6, 0, 0.55], 0.7, '#2fa08c');
      return (p, t) => {
        const lv = lerp(-0.05, 0.27, p); w.scale.y = lv + 0.3; w.position.y = -0.3 + (lv + 0.3) / 2; w.visible = lv > 0.005;
        cow1.position.set(p > 0.4 ? 0.3 : 0.6, p > 0.4 ? 0.35 : 0, p > 0.4 ? -0.15 : 0.55); cow1.position.y += Math.abs(Math.sin(t * 2)) * 0.005;
      };
    },
  },

  'পদ্মা সেতু অঞ্চল': {
    ctl: 'খুঁটি কত গভীরে পোঁতা', ends: ['অগভীর', 'অনেক গভীর'], start: 0.35, eye: 6,
    say: (p) => { const m = Math.round(lerp(20, 125, p) / 5) * 5; return m < 100 ? `খুঁটি ${num(m)} মিটার গভীরে, কিন্তু এখানে তলার নরম পলি অনেক পুরু। প্রবল স্রোত চারপাশের পলি ধুয়ে নিলে খুঁটি নড়ে যাবে, তাই সেতু খোলা যাবে না।` : `খুঁটি প্রায় ${num(m)} মিটার গভীরে শক্ত স্তরে পৌঁছেছে। স্রোত পলি সরালেও সেতু অটল: উপরে গাড়ি, নিচে ট্রেন।`; },
    goals: [
      { ask: 'সেতু চালু করার মতো গভীরে খুঁটি পোঁতো।', at: [0.78, 1], yes: 'পদ্মার তলায় পলি এত গভীর যে খুঁটি প্রায় ১২০ মিটার নিচে নামাতে হয়েছে।' },
      { ask: 'অগভীর খুঁটির চারপাশে স্রোত কী করে, দেখো।', at: [0, 0.15], yes: 'স্রোত খুঁটির গোড়ার পলি কেটে গর্ত করে, অগভীর খুঁটি তাতে আলগা হয়ে যায়।' },
    ],
    build(k) {
      k.box(waterMat('#7aa6c4', 0.75), 3.6, 0.5, 0.8, [0, 0.0, 0]);
      k.box(mat('#b8a07a'), 3.6, 1.2, 0.8, [0, -0.85, 0]);
      k.box(mat('#6f6a72'), 3.6, 0.35, 0.8, [0, -1.62, 0]);
      for (let i = 0; i < 30; i++) k.ball('#9a8460', 0.025, [-1.7 + rnd(i) * 3.4, -0.3 - rnd(i, 2) * 1.1, 0.41]);
      const piers = [-1.0, 0.0, 1.0].map((x) => { const g = k.group(() => { k.box('#c9cfd9', 0.16, 0.75, 0.2, [0, 0.12, 0]); }, [x, 0, 0]); const pile = k.rod(mat('#5a6478'), 0.06, 1, [x, 0, 0.42]); return { g, pile, x }; });
      const deck = k.group(() => { k.box('#d9dee8', 3.4, 0.05, 0.45, [0, 0.56, 0]); k.box('#e5484d', 3.4, 0.04, 0.3, [0, 0.82, 0]); for (let i = 0; i < 9; i++) k.box('#e5484d', 0.03, 0.26, 0.03, [-1.6 + i * 0.4, 0.69, 0.2], [0, 0, i % 2 ? 0.6 : -0.6]); }, [0, 0, 0]);
      const car = k.box('#3f8fd0', 0.22, 0.08, 0.12, [0, 0.88, 0]); const train = k.box('#2fa08c', 0.6, 0.08, 0.12, [0, 0.62, 0]);
      const sign = k.text('বন্ধ', 0.24, [0, 1.2, 0.2], '#ffd2c2');
      const scour = [-1.0, 0.0, 1.0].map((x) => k.cone(mat('#7aa6c4', { transparent: true, opacity: 0.8 }), 0.28, 0.25, [x, -0.32, 0.25], [Math.PI, 0, 0]));
      const flow = k.swarm('#e6f4ff', 30, 0.022, 'ball');
      const depthTag = k.text('', 0.22, [1.55, -1.0, 0.5]);
      return (p, t) => {
        const L = lerp(0.35, 1.7, p), safe = p >= 0.77;
        piers.forEach(({ pile, x }) => { pile.scale.y = L; pile.position.set(x, -0.25 - L / 2 + 0.12, 0.42); });
        const tilt = safe ? 0 : (1 - p) * 0.06; piers[1]!.g.rotation.z = tilt; deck.rotation.z = tilt * 0.3;
        scour.forEach((s) => { s.scale.setScalar(0.6 + 0.4 * (1 + Math.sin(t)) * 0.5); });
        car.visible = safe; train.visible = safe; car.position.x = ((t * 0.5) % 3.2) - 1.6; train.position.x = 1.6 - ((t * 0.35) % 3.2);
        sign.visible = !safe;
        for (let i = 0; i < 30; i++) { const u = (t * 0.5 + rnd(i)) % 1; flow.put(i, -1.8 + u * 3.6, -0.15 + rnd(i, 3) * 0.35, (rnd(i, 4) - 0.5) * 0.7, 1); }
        flow.done(); depthTag.set(`${num(Math.round(lerp(20, 125, p) / 5) * 5)} মিটার`); depthTag.position.y = -0.25 - L + 0.12;
      };
    },
  },

  'লালমাই পাহাড়': {
    ctl: 'কতটা মাটি সরানো হলো', ends: ['খনন শুরু', 'পুরো খনন'], start: 0.1, eye: 30,
    say: (p) => p < 0.2 ? 'কুমিল্লার সমতল মাঠের মাঝে লাল মাটির নিচু টিলা: লালমাই। প্রত্নতত্ত্ববিদেরা সাবধানে মাটি সরাচ্ছেন।'
      : p < 0.7 ? 'মাটির নিচ থেকে বেরিয়ে আসছে ইটের দেয়াল আর পোড়ামাটির ফলক!'
      : 'পুরো বৌদ্ধ বিহার বেরিয়ে এল: মাঝে মন্দির, চারপাশে ভিক্ষুদের ছোট ছোট ঘর। হাজার বছরেরও বেশি পুরোনো।',
    goals: [
      { ask: 'মাটির নিচের পুরো বিহারটা খুঁড়ে বের করো।', at: [0.85, 1], yes: 'লালমাই-ময়নামতির টিলায় প্রাচীন বৌদ্ধ বিহারের ধ্বংসাবশেষ পাওয়া গেছে।' },
      { ask: 'প্রথম ইটের দেয়াল যখন দেখা দিল, সেখানে থামো।', at: [0.25, 0.5], yes: 'প্রত্নতত্ত্ববিদ মাটির স্তর ধীরে ধীরে সরান, যাতে কিছু ভাঙে না।' },
    ],
    build(k) {
      const T = terrain(k, 3.8, 2.0, 40, 22, [0, 0, 0]);
      T.shape((x, z) => 0.38 * Math.exp(-(x * x) / 1.6 - (z * z) / 0.5), (x, z, y, c) => { c.copy(y > 0.12 ? RED : GRASS); if (y > 0.3) c.lerp(C('#c46a44'), 0.4); });
      k.box('#8b5a33', 3.8, 0.3, 2.0, [0, -0.15, 0]);
      const field = clumps(k, 30, [-1.8, -1.1], [-0.9, 0.9], 0, COL.paddy, 0.04); void field; const f2 = clumps(k, 30, [1.1, 1.8], [-0.9, 0.9], 0, COL.paddy, 0.04); void f2;
      const brick = mat('#b5553a', { flatShading: true });
      const walls: { m: ReturnType<typeof k.box>; h: number; y: number; at: number }[] = [];
      const top = 0.36, S = 1.1;
      for (const [x, z, w, d] of [[0, -S / 2, S, 0.08], [0, S / 2, S, 0.08], [-S / 2, 0, 0.08, S], [S / 2, 0, 0.08, S]] as const) { walls.push({ m: k.box(brick, w, 1, d, [x, 0, z * 0.6]), h: 0.14, y: top - 0.06, at: 0.25 }); }
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, x = Math.cos(a) * 0.43, z = Math.sin(a) * 0.43 * 0.6; walls.push({ m: k.box(brick, 0.12, 1, 0.1, [x, 0, z]), h: 0.1, y: top - 0.06, at: 0.4 + i * 0.03 }); }
      walls.push({ m: k.box(brick, 0.32, 1, 0.22, [0, 0, 0]), h: 0.28, y: top - 0.06, at: 0.6 }); walls.push({ m: k.box(brick, 0.5, 1, 0.1, [0, 0, 0]), h: 0.18, y: top - 0.06, at: 0.65 });
      walls.forEach((w) => { w.m.scale.set(1, 0.001, 1); }); walls.forEach((w) => { w.m.scale.x = w.m.scale.x; });
      const dig = k.box(mat('#8a3e28'), 1.3, 0.02, 0.8, [0, top - 0.03, 0]);
      const crew = [k.person({ shirt: '#f2c230', scale: 0.38 }, [-0.75, top, 0.5]), k.person({ shirt: '#3f8fd0', scale: 0.38 }, [0.75, top, 0.45])];
      crew.forEach((c) => { c.rotation.x = 0.4; });
      const finds = k.swarm('#d98a5a', 10, 0.035, 'box');
      const tag = k.text('বৌদ্ধ বিহার', 0.24, [0, 1.0, 0]);
      return (p, t) => {
        walls.forEach((w) => { const s = ramp(p, w.at - 0.1, w.at + 0.25); w.m.scale.y = Math.max(0.001, s * w.h); w.m.position.y = w.y + s * w.h / 2; w.m.visible = s > 0.01; });
        dig.scale.set(0.2 + ramp(p, 0, 0.6) * 0.8, 1, 0.2 + ramp(p, 0, 0.6) * 0.8);
        crew.forEach((c, i) => { c.arms(0.9 + Math.sin(t * 4 + i) * 0.3, 0.9); });
        for (let i = 0; i < 10; i++) finds.put(i, -0.5 + rnd(i) * 1.0, top + 0.02, -0.3 + rnd(i, 2) * 0.6, rnd(i, 3) < ramp(p, 0.3, 0.9) ? 1 : 0);
        finds.done(); tag.visible = p > 0.8;
      };
    },
  },
};
export default scenes;
void sun; void slab; void SAND; void MUD;
