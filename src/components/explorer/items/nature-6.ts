/** পরিবেশ রক্ষা: what we put into air, water and land, and what changes when we do it differently. */
import { SphereGeometry } from 'three';
import { type CategoryScenes, clamp, lerp, ramp, num, mat, glass, glow, mixc, TAU } from './kit';
import { COL, rnd, slab, tree, cloud, rain, house, sun, thermo, boat, bird, clumps, pawn, haze, waterMat, fish, hill } from './nature-parts';

const scenes: CategoryScenes = {
  'বায়ুদূষণ': {
    ctl: 'কত ধোঁয়া ছাড়ছে', ends: ['খুব কম', 'অনেক'], start: 0.4,
    say: (p) => p < 0.2 ? 'অল্প গাড়ি, কারখানায় ছাঁকনি। বাতাস পরিষ্কার, দূরের দালানও ঝকঝকে দেখা যায়।'
      : p < 0.65 ? 'গাড়ির ধোঁয়া আর কারখানার কালো ধোঁয়ায় বাতাস ঘোলা হচ্ছে। দূরের দালান ঝাপসা।'
      : 'বাতাসে ক্ষুদ্র কণা এত বেশি যে শ্বাস নিলে ফুসফুসে ঢোকে। বাইরে গেলে মাস্ক পরো, বেশি ধোঁয়া ছাড়া বন্ধ করাই আসল সমাধান।',
    goals: [
      { ask: 'বাতাস এমন করো যে বাইরে মাস্ক লাগে।', at: [0.75, 1], yes: 'গাড়ি আর কারখানার ধোঁয়ার কণা বাতাসে জমে দূষণ বাড়ায়।' },
      { ask: 'দূরের দালান পর্যন্ত ঝকঝকে, এমন বাতাস বানাও।', at: [0, 0.15], yes: 'ধোঁয়া কমালে বাতাস পরিষ্কার থাকে।' },
    ],
    build(k) {
      slab(k, 3.8, 1.6, [0, 0, 0], '#8a9098', '#6b7078');
      k.box('#3b3f4a', 3.8, 0.01, 0.5, [0, 0.005, 0.35]);
      const towers = [[-1.5, -0.55, 1.2], [-0.9, -0.6, 0.8], [0.6, -0.6, 1.4], [1.3, -0.55, 0.9]].map(([x, z, h]) => k.box(mat('#c9cfd9'), 0.42, h!, 0.35, [x!, h! / 2, z!]));
      const fac = k.group(() => { k.box('#a08a7a', 0.7, 0.45, 0.4, [0, 0.225, 0]); k.rod('#7a6a5a', 0.06, 0.9, [0.2, 0.7, 0]); }, [-0.2, 0, -0.5]); void fac;
      const smoke = k.swarm('#3a3a40', 26, 0.09, 'ball', { transparent: true, opacity: 0.7 });
      const cars = Array.from({ length: 8 }, (_, i) => k.box(['#e5484d', '#3f8fd0', '#f2c230', '#2fa08c'][i % 4]!, 0.3, 0.14, 0.16, [0, 0.08, 0.25 + (i % 2) * 0.2]));
      const fumes = k.swarm('#6a6a70', 24, 0.04, 'ball', { transparent: true, opacity: 0.6 });
      const smog = haze(k, 40, [-1.8, 1.8], [0.3, 1.6], [-0.7, 0.2], '#9a8a70', 0.42, 0.55);
      const kid = k.person({ shirt: '#f2c230', scale: 0.45 }, [0.9, 0, 0.7]); const mask = k.box('#ffffff', 0.1, 0.06, 0.03, [0.9, 0.39, 0.79]);
      const aqi = k.bar('#5fb03a', 0.24, 1.2, [1.75, 0, 0.6], 'বাতাস'); const aqiM = aqi.children[1] as unknown as { material: { color: { copy(c: unknown): void } } };
      sun(k, [-1.3, 2.1, -0.8], 0.22);
      return (p, t) => {
        const n = Math.round(1 + p * 7);
        cars.forEach((c, i) => { c.visible = i < n; const dir = i % 2 ? -1 : 1; c.position.x = ((t * 0.3 * dir + i * 0.5) % 3.6 + 3.6) % 3.6 - 1.8; });
        for (let i = 0; i < 26; i++) { const u = (t * 0.25 + rnd(i)) % 1; smoke.put(i, 0 + u * 0.8, 1.2 + u * 0.9, -0.5 + (rnd(i, 2) - 0.5) * 0.3, rnd(i, 3) < p ? 0.6 + u : 0); }
        smoke.done();
        for (let i = 0; i < 24; i++) { const c = cars[i % 8]!, u = (t * 0.8 + rnd(i)) % 1; fumes.put(i, c.position.x - (i % 2 ? -1 : 1) * (0.2 + u * 0.3), 0.08 + u * 0.15, c.position.z, (i % 8) < n && p > 0.1 ? (1 - u) * 1.2 : 0); }
        fumes.done(); smog(t, ramp(p, 0.15, 1));
        towers.forEach((tw) => { (tw.material as unknown as { color: { copy(c: unknown): void } }).color.copy(mixc('#c9cfd9', '#8a8270', ramp(p, 0.3, 1))); });
        aqi.set(0.1 + p * 0.9); aqiM.material.color.copy(mixc(p < 0.5 ? '#5fb03a' : '#f2a23a', p < 0.5 ? '#f2c230' : '#c0392b', p < 0.5 ? p * 2 : (p - 0.5) * 2));
        mask.visible = p > 0.7; kid.mood(0.8 - p * 1.2);
      };
    },
  },

  'পানিদূষণ': {
    ctl: 'কারখানার বর্জ্য কত', ends: ['একটুও না', 'অনেক'], start: 0.35, eye: 32,
    say: (p) => p < 0.12 ? 'কারখানা বর্জ্য পরিশোধন করে ফেলছে। নদীর পানি পরিষ্কার, মাছেরা খুশি, শিশুরা ঘাটে।'
      : p < 0.6 ? 'রং আর রাসায়নিক মেশানো বর্জ্য সরাসরি নদীতে পড়ছে। পানি ঘোলা, অক্সিজেন কমছে।'
      : 'নদী কালো আর দুর্গন্ধ! পানিতে অক্সিজেন এত কম যে মাছেরা এখান থেকে সরে গেছে। এই পানিতে গোসল করা বিপদ।',
    goals: [
      { ask: 'বর্জ্য বাড়িয়ে দেখো মাছের কী হয়।', at: [0.75, 1], yes: 'বর্জ্য পানির অক্সিজেন কমায়, মাছ আর জলজ প্রাণী তখন টিকতে পারে না।' },
      { ask: 'নদী আবার পরিষ্কার করো।', at: [0, 0.1], yes: 'বর্জ্য পরিশোধন করে ফেললে নদী ধীরে ধীরে আবার সুস্থ হয়।' },
    ],
    build(k) {
      slab(k, 3.8, 0.7, [0, 0, -0.85], '#7aa04e'); slab(k, 3.8, 0.5, [0, 0, 0.95], '#7aa04e');
      k.box('#6d5a44', 3.8, 0.1, 1.2, [0, -0.3, 0.05]);
      const riverM = waterMat('#3f9fd8', 0.85); k.box(riverM, 3.8, 0.24, 1.2, [0, -0.13, 0.05]);
      const fac = k.group(() => { k.box('#a08a7a', 0.9, 0.5, 0.45, [0, 0.25, 0]); k.rod('#7a6a5a', 0.06, 0.6, [0.3, 0.75, 0]); k.rod('#5a5a62', 0.06, 0.4, [0, 0.05, 0.4], [Math.PI / 2, 0, 0]); }, [-1.1, 0, -0.95]); void fac;
      const plant = k.group(() => { k.rod('#8fbfcf', 0.18, 0.25, [0, 0.125, 0]); k.rod('#8fbfcf', 0.14, 0.2, [0.4, 0.1, 0]); }, [-0.2, 0, -0.95]);
      const outflow = k.swarm('#4a3a5a', 30, 0.04, 'ball');
      const fishes = Array.from({ length: 6 }, (_, i) => fish(k, [0, -0.08, 0], 0.9, ['#c9d4de', '#ffb35c'][i % 2]!));
      const kids = [k.person({ shirt: '#e5484d', scale: 0.42 }, [1.0, 0, 0.85]), k.person({ shirt: '#3f8fd0', scale: 0.4 }, [1.3, 0, 0.9])];
      const o2 = k.bar('#7fc4ff', 0.22, 1.0, [1.7, 0, -0.85], 'অক্সিজেন');
      house(k, [0.9, 0, -0.95], 0.4); tree(k, [1.35, 0, -1.0], 0.5);
      return (p, t) => {
        riverM.color.copy(mixc('#3f9fd8', '#3a3040', ramp(p, 0.05, 0.9))); riverM.opacity = 0.85 + p * 0.1;
        plant.visible = p < 0.1;
        for (let i = 0; i < 30; i++) { const u = (t * 0.5 + rnd(i)) % 1; outflow.put(i, -1.1 + u * (0.3 + rnd(i, 2) * 1.8), 0.0 - u * 0.05, -0.55 + u * (rnd(i, 3) * 0.8), p > 0.1 ? (1 - u * 0.6) * (0.6 + p) : 0); }
        outflow.done(); o2.set(1 - ramp(p, 0.05, 0.95) * 0.9);
        const stay = 1 - ramp(p, 0.4, 0.9);
        fishes.forEach((f, i) => { const a = t * 0.3 + i * 1.1, leave = rnd(i, 4) > stay; f.position.set(leave ? 2.6 : Math.cos(a) * 1.4, -0.1, 0.05 + Math.sin(a * 1.3) * 0.35); f.rotation.y = -Math.sin(a) > 0 ? 0 : Math.PI; f.visible = !leave; });
        kids.forEach((kd, i) => { kd.mood(p < 0.3 ? 1 : -0.4); kd.arms(p < 0.3 ? 1.5 : 0.1); kd.position.y = p < 0.3 ? Math.abs(Math.sin(t * 3 + i)) * 0.03 : 0; });
      };
    },
  },

  'শব্দদূষণ': {
    ctl: 'কতজন হর্ন বাজাচ্ছে', ends: ['কেউ না', 'সবাই'], start: 0.4,
    say: (p) => { const db = Math.round(lerp(45, 110, p)); return db < 60 ? `প্রায় ${num(db)} ডেসিবেল: শান্ত রাস্তা। হাসপাতাল আর স্কুলের পাশের নীরব এলাকা এমনই থাকার কথা।` : db < 85 ? `প্রায় ${num(db)} ডেসিবেল। স্বাভাবিক কথা প্রায় ৬০, এর চেয়ে জোরে শব্দে ক্লাসে পড়া শোনা যায় না।` : `প্রায় ${num(db)} ডেসিবেল! এত শব্দ রোজ শুনলে কানের ক্ষতি হয়, ঘুমও হয় না। অকারণে হর্ন নয়।`; },
    goals: [
      { ask: 'এত শব্দ করো যে বাচ্চাটা কান চেপে ধরে।', at: [0.7, 1], yes: 'অনেক হর্ন একসাথে শব্দকে ক্ষতিকর মাত্রায় তোলে।' },
      { ask: 'স্কুলের পাশের রাস্তা নীরব করো।', at: [0, 0.18], yes: 'হর্ন না বাজালে রাস্তাও শান্ত থাকে।' },
    ],
    build(k) {
      slab(k, 3.8, 1.6, [0, 0, 0], '#8a9098', '#6b7078'); k.box('#3b3f4a', 3.8, 0.01, 0.6, [0, 0.005, 0.35]);
      const school = k.group(() => { k.box('#e9d9b5', 1.3, 0.6, 0.45, [0, 0.3, 0]); for (let i = 0; i < 4; i++) k.box('#4a6a9a', 0.18, 0.18, 0.02, [-0.45 + i * 0.3, 0.35, 0.23]); k.box('#e5484d', 1.35, 0.06, 0.5, [0, 0.62, 0]); }, [-0.6, 0, -0.5]); void school;
      k.tile('নীরব এলাকা', 0.8, 0.24, [0.6, 0.8, -0.3], '#ffffff', '#c0392b', 0.04); k.rod('#9aa4b4', 0.02, 0.7, [0.6, 0.35, -0.3]);
      const cars = Array.from({ length: 6 }, (_, i) => k.box(['#e5484d', '#3f8fd0', '#f2c230'][i % 3]!, 0.32, 0.15, 0.18, [-1.5 + i * 0.6, 0.08, 0.3 + (i % 2) * 0.15]));
      const rings = Array.from({ length: 6 }, () => k.nofit(k.ring(glow('#ffd84a', 0.7), 0.15, 0.012, [0, 0.2, 0], [0, 0, 0])));
      const kid = k.person({ shirt: '#2fa08c', scale: 0.5 }, [1.3, 0, -0.1]);
      const meter = k.text('', 0.3, [1.5, 1.2, 0.2]);
      return (p, t) => {
        const n = Math.round(p * 6), db = Math.round(lerp(45, 110, p));
        cars.forEach((c, i) => { c.position.x = ((t * 0.25 + i * 0.6) % 3.6) - 1.8; });
        rings.forEach((r, i) => { const on = i < n, u = (t * 1.5 + i * 0.3) % 1; r.visible = on; r.position.set(cars[i]!.position.x, 0.2, cars[i]!.position.z); r.scale.setScalar(0.5 + u * 3); (r.material as unknown as { opacity: number }).opacity = 0.8 * (1 - u); });
        const loud = db > 85; kid.arms(loud ? 2.6 : 0.15, loud ? 2.6 : 0.15); kid.mood(loud ? -0.8 : 0.8);
        meter.set(`${num(db)} ডেসিবেল`);
      };
    },
  },

  'প্লাস্টিক': {
    ctl: 'কত বছর পার হলো', ends: ['আজ ফেলা', '৪০০ বছর'], start: 0,
    say: (p) => { const y = Math.round(400 * p * p); return y < 1 ? 'সৈকতে কেউ একটা কলার খোসা আর একটা প্লাস্টিক বোতল ফেলে গেল।' : y < 30 ? `${num(y)} বছর: কলার খোসা কবেই মাটিতে মিশে গেছে। বোতল প্রায় আগের মতোই।` : y < 300 ? `${num(y)} বছর: বোতল রোদে-ঢেউয়ে ভেঙে টুকরো হচ্ছে, কিন্তু মিলিয়ে যাচ্ছে না।` : `${num(y)} বছর: বোতল ভেঙে অসংখ্য মাইক্রোপ্লাস্টিক কণা। মাছ আর কচ্ছপ খাবার ভেবে এগুলো খেয়ে ফেলে।`; },
    goals: [
      { ask: 'শত শত বছর পরে বোতলটার কী হলো? দেখো।', at: [0.85, 1], yes: 'প্লাস্টিক পচে মাটিতে মেশে না, শুধু ছোট থেকে আরও ছোট টুকরো হয়।' },
      { ask: 'খোসা মিলিয়ে গেছে কিন্তু বোতল অটুট, এমন সময় খোঁজো।', at: [0.06, 0.25], yes: 'কলার খোসা কয়েক সপ্তাহে পচে যায়, বোতল থাকে শত শত বছর।' },
    ],
    build(k) {
      slab(k, 2.8, 0.9, [0, 0, 0.3], '#ecd9a6', '#d8c08a');
      k.box(waterMat(COL.sea, 0.85), 2.8, 0.25, 0.8, [0, -0.13, -0.55]);
      const peel = k.group(() => { for (let i = 0; i < 3; i++) k.box('#f2d24a', 0.25, 0.02, 0.07, [0, 0.02, 0], [0, i * 1.0, 0]); }, [-0.7, 0, 0.35]); peel.scale.setScalar(2);
      const bottle = k.group(() => { k.lathe(glass('#8fd0f0', 0.6), [[0, 0], [0.09, 0], [0.09, 0.3], [0.04, 0.38], [0.035, 0.45], [0, 0.45]]); k.rod('#3f8fd0', 0.04, 0.05, [0, 0.47, 0]); }, [0.5, 0.02, 0.35]);
      bottle.rotation.z = Math.PI / 2; bottle.position.x = 0.9;
      const bits = k.swarm('#8fd0f0', 60, 0.03, 'box'); for (let i = 0; i < 60; i++) bits.tint(i, ['#8fd0f0', '#3f8fd0', '#e9edf2'][i % 3]!);
      const turtle = k.model('greenSeaTurtle', 0.6, [-1.0, -0.05, -0.55], 0.5);
      const fishes = [fish(k, [0.4, -0.1, -0.6], 0.9, '#ffb35c'), fish(k, [1.0, -0.1, -0.7], 0.8, '#c9d4de')];
      const tag = k.text('', 0.26, [0, 1.0, 0.3]);
      return (p, t) => {
        const y = 400 * p * p; const pe = 1 - clamp(y / 0.4); peel.scale.setScalar(Math.max(0.01, pe) * 2); peel.visible = pe > 0.02;
        (peel.children[0] as unknown as { material: { color: { copy(c: unknown): void } } }).material.color.copy(mixc('#f2d24a', '#3a2a1a', 1 - pe));
        const frag = ramp(y, 30, 350); bottle.scale.setScalar(Math.max(0.01, 1 - frag) * 1.8); bottle.visible = frag < 0.98;
        for (let i = 0; i < 60; i++) { const r = frag * (0.2 + rnd(i) * 1.3), a = rnd(i, 2) * TAU, sea = i % 3 === 0; bits.put(i, sea ? -1.2 + rnd(i, 3) * 2.4 + Math.sin(t * 0.5 + i) * 0.05 : 0.9 + Math.cos(a) * r * 0.6, sea ? -0.05 : 0.02, sea ? -0.8 + rnd(i, 4) * 0.45 : 0.35 + Math.sin(a) * r * 0.4, rnd(i, 5) < frag ? 1 : 0); }
        bits.done(); turtle.position.x = -1.0 + Math.sin(t * 0.2) * 0.2;
        fishes.forEach((f, i) => { f.position.x = Math.sin(t * 0.4 + i * 2) * 1.0; f.rotation.y = Math.cos(t * 0.4 + i * 2) > 0 ? 0 : Math.PI; });
        tag.set(`${num(Math.round(y))} বছর`);
      };
    },
  },

  'রিসাইক্লিং': {
    ctl: 'কত কাগজ রিসাইকেল হলো', ends: ['একটুও না', 'সব'], start: 0.3,
    say: (p) => p < 0.1 ? 'পুরোনো কাগজ সব ময়লার স্তূপে যাচ্ছে। নতুন কাগজ বানাতে বনের গাছ কাটতে হচ্ছে।'
      : p < 0.7 ? 'পুরোনো খাতা-পত্রিকা আলাদা ঝুড়িতে যাচ্ছে, কারখানায় গলিয়ে নতুন কাগজ হচ্ছে। কম গাছ কাটা পড়ছে।'
      : 'প্রায় সব কাগজ রিসাইকেল! নতুন কাগজের জন্য গাছ কাটা প্রায় লাগছে না, বন অক্ষত।',
    goals: [
      { ask: 'বনের সবচেয়ে বেশি গাছ বাঁচাও।', at: [0.85, 1], yes: 'পুরোনো কাগজ থেকে নতুন কাগজ বানালে গাছ কাটার দরকার কমে।' },
      { ask: 'কাগজ সব ফেলে দিলে বনের কী হয়? দেখো।', at: [0, 0.1], yes: 'রিসাইকেল না করলে প্রতিটা নতুন কাগজের জন্য গাছ লাগে।' },
    ],
    build(k) {
      slab(k, 3.8, 1.6, [0, 0, 0], '#9aa55a');
      const bin = k.group(() => { k.lathe(mat('#2fa08c'), [[0, 0], [0.2, 0], [0.24, 0.45], [0.22, 0.45], [0.18, 0.02], [0, 0.02]]); k.text('কাগজ', 0.22, [0, 0.62, 0]); }, [-1.4, 0, 0.35]); void bin;
      const dump = k.cone(mat('#8a7a6a', { flatShading: true }), 0.4, 0.35, [-1.4, 0, -0.45]);
      const mill = k.group(() => { k.box('#c9cfd9', 0.6, 0.45, 0.45, [0, 0.225, 0]); k.rod('#9aa4b4', 0.05, 0.4, [0.15, 0.6, 0]); }, [-0.4, 0, 0.3]); void mill;
      const belt = k.box('#4a5568', 1.0, 0.03, 0.14, [-0.95, 0.15, 0.35]);
      void belt; const sheets = k.swarm('#f6f6f2', 10, 0.05, 'box');
      const stack = k.box('#f6f6f2', 0.3, 1, 0.22, [0.15, 0, 0.35]);
      const spots: [number, number][] = []; for (let i = 0; i < 10; i++) spots.push([0.6 + (i % 5) * 0.28, -0.55 + Math.floor(i / 5) * 0.45]);
      const trees = spots.map(([x, z]) => tree(k, [x, 0, z], 0.7, '#2f7a35'));
      const stumps = spots.map(([x, z]) => k.rod('#8a6a4a', 0.06, 0.08, [x, 0.04, z]));
      const saw = k.text('', 0.24, [1.2, 1.15, -0.2]);
      return (p, t) => {
        for (let i = 0; i < 10; i++) { const u = (t * 0.3 + i / 10) % 1; sheets.put(i, -1.4 + u * 1.0, 0.2, 0.35, i < Math.round(p * 10) ? 1 : 0); }
        sheets.done(); dump.scale.setScalar(Math.max(0.05, 1 - p));
        const cut = Math.round((1 - p) * 8);
        trees.forEach((tr, i) => { const gone = ((i * 3) % 10) < cut; tr.visible = !gone; stumps[i]!.visible = gone; });
        stack.scale.y = 0.3; stack.position.y = 0.15; saw.set(`${num(10 - cut)}টা গাছ বাঁচল`);
      };
    },
  },

  'জলবায়ু পরিবর্তন': {
    ctl: 'বাতাসে কত গ্রিনহাউস গ্যাস', ends: ['আগের মতো', 'অনেক বেশি'], start: 0.2,
    say: (p) => p < 0.15 ? 'গ্যাস আগের মতো: পাহাড়ে হিমবাহ, মাঠে সবুজ ধান, নদীর পানি মিঠা।'
      : p < 0.6 ? 'গ্যাস বাড়ায় পৃথিবী গরম হচ্ছে। হিমবাহ গলছে, তাপপ্রবাহ বাড়ছে, উপকূলে লোনা পানি ঢুকছে।'
      : 'অনেক বেশি গ্যাসে গড় তাপ কয়েক ডিগ্রি বাড়ল। ধানক্ষেতে লবণ, বড় ঝড়ের ঝুঁকি। তাই গ্যাস কমানোই সবচেয়ে জরুরি কাজ।',
    goals: [
      { ask: 'গ্যাস বাড়িয়ে দেখো উপকূলের ধানের কী হয়।', at: [0.8, 1], yes: 'গরম বাড়লে সাগর ফুলে ওঠে আর লোনা পানি মাঠে ঢুকে ধান নষ্ট করে।' },
      { ask: 'হিমবাহ আর সবুজ মাঠ আগের মতো ফিরিয়ে দাও।', at: [0, 0.1], yes: 'গ্যাস কম থাকলে পৃথিবীর তাপ স্থির থাকে।' },
    ],
    build(k) {
      slab(k, 3.8, 1.6, [0, 0, 0], '#86b15a');
      hill(k, [-1.0, 0, -0.55], 0.7, 1.3, '#8b8f99'); hill(k, [-0.2, 0, -0.65], 0.55, 1.0, '#8b8f99');
      const ice = [k.cone(mat('#f4f9ff'), 0.42, 0.62, [-1.0, 0.98, -0.55]), k.cone(mat('#f4f9ff'), 0.32, 0.45, [-0.2, 0.78, -0.65])];
      const field = clumps(k, 50, [-0.3, 1.7], [-0.1, 0.7], 0, COL.paddy, 0.05);
      const salt = k.swarm('#f6f6f2', 40, 0.03, 'box');
      k.box(waterMat(COL.sea, 0.85), 3.8, 0.2, 0.3, [0, -0.08, 0.95]);
      house(k, [1.3, 0, -0.4], 0.45);
      const farmer = k.person({ shirt: '#e8e2cf', scale: 0.45 }, [0.6, 0, 0.3]);
      const th = thermo(k, [-1.6, 0, 0.45], 1.1); const temp = k.text('', 0.24, [-1.6, 1.45, 0.45]);
      const sunG = sun(k, [1.4, 2.0, -0.6], 0.22);
      const gas = haze(k, 30, [-1.8, 1.8], [1.4, 2.2], [-0.8, 0.2], '#a89a7a', 0.3, 0.3);
      return (p, t) => {
        ice.forEach((c, i) => { const s = Math.max(0.05, 1 - p * (0.9 + i * 0.1)); c.scale.setScalar(s); c.position.y = (i ? 0.78 : 0.98) + (1 - s) * (i ? 0.2 : 0.28); });
        field.m.color.copy(mixc('#4fb03a', '#c9b84a', ramp(p, 0.35, 1)));
        for (let i = 0; i < 40; i++) salt.put(i, -0.3 + rnd(i) * 2, 0.02, 0.1 + rnd(i, 2) * 0.6, rnd(i, 3) < ramp(p, 0.4, 1) ? 1 : 0);
        salt.done(); th.set(0.35 + p * 0.55); temp.set(`+${num(Math.round(p * 30) / 10)}°`);
        sunG.scale.setScalar(0.9 + p * 0.4); gas(t, p); farmer.mood(0.8 - p * 1.4); farmer.arms(p > 0.6 ? 0.8 : 0.1);
      };
    },
  },

  'গ্রিনহাউস প্রভাব': {
    ctl: 'বাতাসে কত কার্বন-ডাই-অক্সাইড', ends: ['একদম নেই', 'অনেক বেশি'], start: 0.85,
    say: (p) => { const c = Math.round(lerp(-18, 30, p)); return c < 0 ? `গ্রিনহাউস গ্যাস না থাকলে তাপ সব মহাকাশে পালায়। পৃথিবীর গড় তাপ হতো প্রায় ${num(c)} ডিগ্রি, সব বরফ!` : c < 20 ? `গ্যাস একটু তাপ আটকে রাখে, কম্বলের মতো। গড় তাপ প্রায় ${num(c)} ডিগ্রি, জীবনের জন্য ঠিকঠাক।` : `গ্যাস বেশি হলে কম্বল মোটা হয়, বেশি তাপ আটকে যায়। গড় তাপ প্রায় ${num(c)} ডিগ্রি, পৃথিবী অতিরিক্ত গরম।`; },
    goals: [
      { ask: 'জীবনের জন্য ঠিকঠাক গরম পৃথিবী বানাও।', at: [0.6, 0.72], yes: 'স্বাভাবিক গ্রিনহাউস প্রভাব পৃথিবীকে গড়ে প্রায় ১৫ ডিগ্রি রাখে।' },
      { ask: 'গ্যাস একদম না থাকলে কী হয়? দেখো।', at: [0, 0.08], yes: 'আটকে রাখার কিছু না থাকলে সব তাপ পালায়, পৃথিবী জমে বরফ।' },
    ],
    build(k) {
      const earthM = mat('#3f86c6'); const earth = k.mesh(new SphereGeometry(0.75, 40, 28), earthM, [0, 0.9, 0]); void earth;
      const land = k.swarm('#5fb03a', 16, 0.18, 'ball'); for (let i = 0; i < 16; i++) { const a = rnd(i) * TAU, b = (rnd(i, 2) - 0.5) * 2.2; land.put(i, Math.cos(a) * Math.cos(b) * 0.68, 0.9 + Math.sin(b) * 0.68, Math.sin(a) * Math.cos(b) * 0.68, 0.8); }
      land.done(); const landM = land.mesh.material as unknown as { color: { copy(c: unknown): void } };
      const airM = mat('#ffb35c', { transparent: true, opacity: 0.1, depthWrite: false }); k.mesh(new SphereGeometry(1.0, 40, 28), airM, [0, 0.9, 0]);
      sun(k, [-1.7, 1.9, 0], 0.3);
      const inA = [0, 1, 2].map((i) => k.arrow('#ffe08a', [1, -0.35, 0], [-1.45, 1.75 - i * 0.25, 0.3], 0.04));
      const outA = [0, 1, 2].map((i) => k.arrow('#ff6a4a', [0.6, 1, 0], [0.3 + i * 0.2, 1.6, 0.4], 0.035));
      const backA = [0, 1, 2].map((i) => k.arrow('#ff6a4a', [-0.4, -1, 0], [0.55 + i * 0.2, 1.95, 0.4], 0.035));
      const temp = k.text('', 0.3, [1.3, 0.3, 0.5]);
      return (p, t) => {
        const c = lerp(-18, 30, p), cold = ramp(c, 5, -15), hot = ramp(c, 18, 30);
        earthM.color.copy(mixc(mixc('#3f86c6', '#eef4fa', cold), '#4a6a8a', hot)); landM.color.copy(mixc(mixc('#5fb03a', '#ffffff', cold), '#c9a05a', hot));
        airM.opacity = 0.04 + p * 0.4;
        inA.forEach((a, i) => a.set(0.55 + Math.sin(t * 3 + i) * 0.03));
        outA.forEach((a, i) => a.set(lerp(0.9, 0.25, p) + Math.sin(t * 3 + i) * 0.03));
        backA.forEach((a, i) => { a.set(p * 0.5 + Math.sin(t * 3 + i) * 0.02); });
        temp.set(`${num(Math.round(c))}°`);
      };
    },
  },

  'সমুদ্রপৃষ্ঠের উচ্চতা': {
    ctl: 'সাগর কতটা উঁচু হলো', ends: ['এখন', '১ মিটার বেশি'], start: 0.2, eye: 8,
    say: (p) => p < 0.15 ? 'উপকূলের গ্রাম বেড়িবাঁধের পেছনে নিরাপদ। মাঠে মিঠা পানির ধান।'
      : p < 0.6 ? 'বরফ গলা পানি আর গরমে সাগরের পানি ফুলে ওঠায় সাগর উঁচু হচ্ছে। জোয়ারের পানি বাঁধের কাছে।'
      : 'সাগর বাঁধ প্রায় ছুঁয়েছে, লোনা পানি চুইয়ে মাঠে। মানুষ ভিটা উঁচু করছে, বাঁধ মজবুত করছে, ম্যানগ্রোভ লাগাচ্ছে।',
    goals: [
      { ask: 'সাগরের পানি বাঁধের মাথা প্রায় ছুঁয়ে ফেলুক।', at: [0.85, 1], yes: 'সাগর উঁচু হলে নিচু উপকূল আর বাঁধ সবচেয়ে বেশি ঝুঁকিতে পড়ে।' },
      { ask: 'বরফ যখন অক্ষত, সাগর তখন কোথায়? দেখো।', at: [0, 0.08], yes: 'মেরুর বরফ গললে আর পানি গরম হয়ে ফুললে সাগর উঁচু হয়।' },
    ],
    build(k) {
      k.box('#8b5a33', 3.8, 0.4, 1.2, [0, -0.2, 0]);
      const sea = k.box(waterMat(COL.sea, 0.85), 1.6, 1, 1.2, [-1.1, 0, 0]);
      k.shape('#7a8a5a', [[-0.35, 0], [0.35, 0], [0.1, 0.55], [-0.1, 0.55]], 1.2, [-0.15, 0, -0.6]);
      slab(k, 1.6, 1.2, [1.1, 0.0, 0], '#7aa04e', COL.soil, 0.02);
      const field = clumps(k, 30, [0.4, 1.8], [-0.5, 0.5], 0, COL.paddy, 0.045);
      k.box('#8a6a45', 0.5, 0.25, 0.4, [1.4, 0.125, -0.25]); const h = house(k, [1.4, 0.25, -0.25], 0.4); void h;
      const raised = k.box('#8a6a45', 0.45, 1, 0.35, [0.8, 0, 0.3]);
      const mangroves = [0, 1, 2].map((i) => tree(k, [-0.6 + i * 0.15, 0.18, -0.3 + i * 0.3], 0.35, '#3f6f3a'));
      const ice = k.group(() => { k.box(mat('#f4f9ff'), 0.6, 0.35, 0.5, [0, 0.17, 0]); k.box(mat('#e0ecf8'), 0.3, 0.25, 0.3, [0.1, 0.45, 0]); }, [-1.5, 0, -0.3]);
      const salt = k.swarm('#f6f6f2', 30, 0.025, 'box');
      const people = [pawn(k, [1.0, 0.02, 0.45], 0.7, '#e5484d'), pawn(k, [1.15, 0.02, 0.5], 0.6, '#f2c230')];
      const tag = k.text('', 0.24, [-1.1, 1.0, 0.4]);
      return (p, t) => {
        const top = lerp(0.12, 0.5, p); sea.scale.y = top + 0.4; sea.position.y = -0.4 + (top + 0.4) / 2;
        ice.scale.setScalar(Math.max(0.05, 1 - p * 0.9)); ice.position.y = top - 0.15;
        field.m.color.copy(mixc('#4fb03a', '#c9b84a', ramp(p, 0.5, 1)));
        for (let i = 0; i < 30; i++) salt.put(i, 0.4 + rnd(i) * 1.4, 0.03, -0.5 + rnd(i, 2), rnd(i, 3) < ramp(p, 0.55, 1) ? 1 : 0);
        salt.done();
        const r = ramp(p, 0.55, 0.9); raised.scale.y = Math.max(0.01, r * 0.25); raised.position.y = r * 0.125; raised.visible = r > 0.02;
        mangroves.forEach((m, i) => { m.visible = p > 0.6 + i * 0.1; });
        people.forEach((q, i) => { q.position.y = 0.02 + (p > 0.6 ? Math.abs(Math.sin(t * 3 + i)) * 0.02 : 0); });
        tag.set(`+${num(Math.round(p * 100))} সেমি`);
      };
    },
  },

  'গাছ লাগানো': {
    ctl: 'কতগুলো গাছ লাগালাম', ends: ['একটাও না', 'সারি সারি'], start: 0.2,
    say: (p) => p < 0.12 ? 'ন্যাড়া পাড়ে বৃষ্টি পড়লে মাটি ধুয়ে নদীতে যায়, পাড় ভাঙে। রোদে ছায়াও নেই।'
      : p < 0.65 ? 'চারা বড় হচ্ছে। শিকড় মাটি আঁকড়ে ধরছে, তাই কম মাটি ধুয়ে যাচ্ছে।'
      : 'সারি সারি দেশি গাছ: শিকড়ে পাড় শক্ত, ঘোলা পানি কম, ঠান্ডা ছায়া, পাখির বাসা। গাছ বাতাসের কার্বনও ধরে রাখে।',
    goals: [
      { ask: 'এত গাছ লাগাও যে পাড়ের মাটি আর ধুয়ে না যায়।', at: [0.8, 1], yes: 'গাছের শিকড় মাটি ধরে রাখে, পাতা বৃষ্টির ধাক্কা কমায়।' },
      { ask: 'ন্যাড়া পাড়ে বৃষ্টির পরে কী হয়? দেখো।', at: [0, 0.08], yes: 'গাছ না থাকলে বৃষ্টি মাটি কেটে নদীতে নিয়ে যায়।' },
    ],
    build(k) {
      k.box('#8b5a33', 3.8, 0.35, 1.6, [0, -0.2, 0]);
      k.shape('#86b15a', [[-1.9, 0], [0.2, 0], [0.7, -0.25], [-1.9, -0.25]], 1.6, [0, 0.25, -0.8]);
      const river = waterMat('#4f95c2', 0.9); k.box(river, 1.2, 0.12, 1.6, [1.3, 0.0, 0]);
      const mud = k.swarm('#8a6a45', 40, 0.03, 'ball');
      const spots: [number, number][] = []; for (let i = 0; i < 10; i++) spots.push([-1.6 + (i % 5) * 0.4, -0.45 + Math.floor(i / 5) * 0.6]);
      const trees = spots.map(([x, z]) => tree(k, [x, 0.25, z], 0.75));
      const birds = [0, 1, 2].map(() => bird(k, [0, 0, 0], 0.7));
      const kid = k.person({ shirt: '#f2c230', scale: 0.45 }, [-0.1, 0.25, 0.3]);
      const shade = k.disc(mat('#3a5a2a', { transparent: true, opacity: 0.4 }), 0.6, [-0.8, 0.255, 0.1]);
      const cl = cloud(k, [0.2, 2.0, -0.3], 0.8, '#8b93a1'); void cl; const drops = rain(k, 70, [-1.8, 1.8], [-0.7, 0.7], 1.85, 0.3);
      return (p, t) => {
        const n = Math.round(p * 10);
        trees.forEach((tr, i) => { const s = clamp(p * 10 - i, 0, 1); tr.visible = s > 0.02; tr.scale.setScalar(Math.max(0.01, 0.4 + s * 0.6) * 0.75); });
        const ero = 1 - ramp(p, 0.05, 0.85);
        for (let i = 0; i < 40; i++) { const u = (t * 0.4 + rnd(i)) % 1; mud.put(i, 0.2 + u * 1.5, 0.2 - u * 0.35, -0.7 + rnd(i, 2) * 1.4, rnd(i, 3) < ero ? 1 - u * 0.5 : 0); }
        mud.done(); river.color.copy(mixc('#4f95c2', '#9a7a4a', ero * 0.85));
        birds.forEach((b, i) => { b.visible = n > 5 + i; b.position.set(-1.6 + i * 0.6 + Math.sin(t + i) * 0.1, 1.2 + Math.sin(t * 2 + i) * 0.05, -0.3); });
        shade.visible = n > 3; shade.scale.setScalar(0.5 + p); kid.mood(0.2 + p * 0.8); kid.arms(n > 6 ? 1.6 : 0.3);
        drops(t, 0.7, 0.1, 3.2);
      };
    },
  },

  'পানি বাঁচানো': {
    ctl: 'দাঁত মাজার সময় কল খোলা', ends: ['বন্ধ রাখি', 'পুরো সময় খোলা'], start: 0.5,
    say: (p) => { const l = Math.round(lerp(0.5, 12, p)); return p < 0.08 ? 'কল বন্ধ রেখে এক মগ পানিতে দাঁত মাজা: মাত্র আধা লিটারের মতো খরচ!' : `দুই মিনিট দাঁত মাজায় কল খোলা থাকলে প্রায় ${num(l)} লিটার পানি ড্রেনে চলে যায়। এই পানি পরিশোধন করতে অনেক খরচ।`; },
    goals: [
      { ask: 'এক মগ পানিতেই দাঁত মাজো।', at: [0, 0.07], yes: 'কল বন্ধ রাখলে প্রতিবার দশ লিটারেরও বেশি পানি বাঁচে।' },
      { ask: 'পুরো সময় কল খোলা রাখলে কত বোতল পানি নষ্ট হয়? দেখো।', at: [0.88, 1], yes: 'এক মিনিট কল খোলা থাকলে প্রায় ছয় লিটার পানি বেরিয়ে যায়।' },
    ],
    build(k) {
      k.box('#e9edf2', 3.2, 0.9, 0.8, [0, 0.45, -0.2]); k.box('#f6f8fb', 3.3, 0.06, 0.9, [0, 0.93, -0.15]);
      k.lathe(mat('#f6f8fb'), [[0, -0.1], [0.3, -0.1], [0.36, 0.05], [0.34, 0.05], [0.28, -0.07], [0, -0.07]], [-0.5, 0.96, -0.1]);
      k.rod('#c9cfd9', 0.035, 0.3, [-0.5, 1.12, -0.42]); k.rod('#c9cfd9', 0.03, 0.22, [-0.5, 1.26, -0.32], [Math.PI / 2, 0, 0]);
      const handle = k.box('#4a8fd0', 0.12, 0.03, 0.04, [-0.5, 1.3, -0.42]);
      const stream = k.rod(mat('#8fd0f0', { transparent: true, opacity: 0.8 }), 0.018, 0.3, [-0.5, 1.07, -0.22]);
      const mug = k.lathe(mat('#e5484d'), [[0, 0], [0.07, 0], [0.07, 0.16], [0.06, 0.16], [0.06, 0.01], [0, 0.01]], [-0.05, 0.96, 0.05]);
      void mug; k.person({ shirt: '#3f8fd0', scale: 0.62 }, [-1.25, 0, 0.2], Math.PI / 2);
      const brush = k.box('#2fa08c', 0.18, 0.03, 0.03, [-1.05, 0.98, 0.2]);
      const bottles = Array.from({ length: 12 }, (_, i) => k.group(() => { k.rod(glass('#8fd0f0', 0.5), 0.05, 0.24, [0, 0.12, 0]); k.rod('#3f8fd0', 0.025, 0.04, [0, 0.26, 0]); }, [0.35 + (i % 6) * 0.17, 0.96, -0.3 + Math.floor(i / 6) * 0.22]));
      const tag = k.text('', 0.26, [0.8, 1.6, 0]);
      return (p, t) => {
        const on = p > 0.07; stream.visible = on; stream.scale.x = stream.scale.z = 0.6 + p * 0.8; handle.rotation.y = on ? 0.9 : 0;
        const l = lerp(0.5, 12, p); bottles.forEach((b, i) => { b.visible = i < Math.round(l) && on; });
        brush.position.x = -1.05 + Math.sin(t * 8) * 0.02; tag.set(`${num(Math.round(l * 10) / 10)} লিটার`);
      };
    },
  },
};
export default scenes;
void boat; void glow;
