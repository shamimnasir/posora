/** ভূমিরূপ ও পৃথিবী: landforms and the inside of the Earth, each with the cause that makes it. */
import { Color, SphereGeometry, DoubleSide, type Mesh } from 'three';
import { type CategoryScenes, clamp, lerp, ramp, pick, num, mat, glass, glow, mixc, TAU } from './kit';
import { COL, rnd, slab, tree, cloud, rain, house, sun, boat, pawn, terrain, sea, waterMat, palm } from './nature-parts';

const C = (h: string) => new Color(h);
const SAND = C('#e6cf94'), GRASS = C('#6aa84f'), ROCK = C('#8b8f99'), SNOW = C('#f4f7fb'), DRY = C('#c9b273');

const scenes: CategoryScenes = {
  'পাহাড়': {
    ctl: 'প্লেট কতটা ধাক্কা দিল', ends: ['শুরু', 'লাখো বছর পরে'], start: 0.3,
    say: (p) => p < 0.15 ? 'মাটির নিচে পাথরের স্তরগুলো সমান করে বিছানো। দুই পাশ থেকে প্লেট চাপ দিতে শুরু করেছে।'
      : p < 0.6 ? 'দুই দিকের চাপে স্তরগুলো কাগজের মতো ভাঁজ হয়ে উপরে উঠছে।'
      : 'লাখো বছরের ধাক্কায় ভাঁজ হয়ে উঁচু পাহাড়! হিমালয় এখনো প্রতি বছর একটু একটু উঁচু হচ্ছে।',
    goals: [
      { ask: 'চূড়ায় বরফ জমে এমন উঁচু পাহাড় বানাও।', at: [0.8, 1], yes: 'প্লেটের ধাক্কা যত দিন চলে, ভাঁজ তত উঁচু হয়।' },
      { ask: 'ধাক্কার আগের সমান স্তরগুলো দেখো।', at: [0, 0.1], yes: 'চাপ না থাকলে পাথরের স্তর যেমন জমেছিল তেমনই সমান থাকে।' },
    ],
    build(k) {
      const N = 15, cols = ['#6aa84f', '#c98b5a', '#e0c08a', '#a06a4a', '#7a6a62'], th = [0.06, 0.14, 0.14, 0.14, 0.16];
      const slices: Mesh[][] = [];
      for (let i = 0; i < N; i++) { const row: Mesh[] = []; for (let j = 0; j < 5; j++) row.push(k.box(mat(cols[j]!, { flatShading: true }), 1, th[j]!, 1.1, [0, 0, 0])); slices.push(row); }
      const snow = k.cone(mat('#f6f9ff'), 0.28, 0.22, [0, 0, 0]);
      const arrows = [k.arrow('#ffb35c', [1, 0, 0], [-2.2, 0.0, 0.7], 0.06), k.arrow('#ffb35c', [-1, 0, 0], [2.2, 0.0, 0.7], 0.06)];
      const hiker = pawn(k, [0, 0, 0], 0.7, '#e5484d');
      return (p, t) => {
        const f = ramp(p, 0, 1), W = lerp(3.6, 2.6, f), dx = W / N, H = f * 1.3;
        const h = (x: number) => H * Math.exp(-(x * x) / 0.45);
        for (let i = 0; i < N; i++) {
          const x = -W / 2 + dx * (i + 0.5), y0 = h(x), slope = (h(x + 0.01) - h(x - 0.01)) / 0.02, a = Math.atan(slope);
          let y = y0; for (let j = 0; j < 5; j++) { const m = slices[i]![j]!; y -= th[j]! / 2; m.position.set(x, y, 0); m.scale.x = dx / Math.cos(a) + 0.01; m.rotation.z = a; y -= th[j]! / 2; }
        }
        snow.visible = H > 0.95; snow.position.y = H - 0.08; snow.scale.setScalar(clamp((H - 0.9) * 2.5, 0.01, 1));
        arrows.forEach((a, i) => { a.position.x = (i ? 1 : -1) * (W / 2 + 0.25); a.set(0.3 + Math.sin(t * 3) * 0.04); });
        hiker.position.set(-0.55, h(-0.55) + 0.01, 0.35);
      };
    },
  },

  'সমভূমি': {
    ctl: 'জমি কতটা ঢালু', ends: ['একদম সমতল', 'খাড়া ঢাল'], start: 0.45,
    say: (p) => p < 0.12 ? 'সমতল জমিতে সেচের পানি সবখানে সমানভাবে ছড়িয়ে পড়ে, পুরো মাঠ সবুজ।'
      : p < 0.55 ? 'জমি একটু ঢালু হতেই পানি নিচের দিকে গড়িয়ে যাচ্ছে, উপরের দিকের ফসল শুকাচ্ছে।'
      : 'খাড়া ঢালে পানি থামেই না, নিচে জমে যায়। চাষ কঠিন। বাংলাদেশের বেশির ভাগ জমি পলিতে গড়া সমভূমি।',
    goals: [
      { ask: 'পুরো মাঠে পানি সমান ছড়াক, এমন জমি বানাও।', at: [0, 0.1], yes: 'সমভূমিতে পানি সব দিকে সমান যায়, তাই চাষের জন্য সবচেয়ে ভালো।' },
      { ask: 'যে ঢালে উপরের ফসল পানি পায় না, সেটা দেখো।', at: [0.75, 1], yes: 'ঢাল বেশি হলে পানি নিচে গড়িয়ে যায়, উপরের মাটি শুকিয়ে থাকে।' },
    ],
    build(k) {
      const N = 48, pos: [number, number][] = [];
      let crops = null as unknown as ReturnType<typeof k.swarm>;
      const land = k.group(() => { slab(k, 3.4, 1.4, [0, 0, 0], '#9a8a55'); crops = k.swarm('#5fb03a', N, 0.05, 'drop'); }, [0, 0.4, 0]);
      for (let i = 0; i < N; i++) { const x = -1.5 + (i % 12) * 0.27, z = -0.5 + Math.floor(i / 12) * 0.33; pos.push([x, z]); crops.put(i, x, 0.08, z, 1); }
      crops.done();
      const water = k.box(waterMat('#3f9fd8', 0.75), 1, 0.03, 1.3, [0, 0, 0]);
      const tractor = k.group(() => { k.box('#e5484d', 0.3, 0.16, 0.2, [0, 0.15, 0]); k.box('#e5484d', 0.12, 0.14, 0.18, [-0.08, 0.3, 0]); k.rod('#1b1f29', 0.1, 0.06, [-0.1, 0.1, 0.12], [Math.PI / 2, 0, 0]); k.rod('#1b1f29', 0.06, 0.06, [0.12, 0.06, 0.12], [Math.PI / 2, 0, 0]); }, [0, 0, 0]);
      const farmer = k.person({ shirt: '#e8e2cf', scale: 0.4 }, [0, 0, 0]);
      return (p, t) => {
        const a = p * 0.4; land.rotation.z = a;
        const wet = 1 - ramp(p, 0.02, 0.6), w = lerp(0.4, 3.3, wet), left = -1.65;
        water.scale.x = w; const cx = left + w / 2; water.position.set(cx * Math.cos(a), 0.4 + cx * Math.sin(a) + 0.02 + (1 - wet) * 0.03, 0); water.rotation.z = a * wet;
        for (let i = 0; i < N; i++) crops.tint(i, pos[i]![0] < left + w ? '#4fb03a' : '#c9b860');
        tractor.visible = p < 0.25; const tx = Math.sin(t * 0.4) * 1.2; tractor.position.set(tx, 0.4 + 0.01, 0.75);
        farmer.position.set(1.2 * Math.cos(a), 0.4 + 1.2 * Math.sin(a), 0.7); farmer.rotation.z = a; farmer.mood(wet > 0.5 ? 0.9 : -0.3);
      };
    },
  },

  'মরুভূমি': {
    ctl: 'বছরে কত বৃষ্টি', ends: ['প্রায় নেই', 'অনেক'], start: 0.7,
    say: (p) => { const mm = Math.round(25 * Math.pow(80, p) / 5) * 5; return mm < 250 ? `বছরে মাত্র ${num(mm)} মিলিমিটার বৃষ্টি: এটা মরুভূমি! বালিয়াড়ি, ক্যাকটাস আর উট।` : mm < 900 ? `বছরে ${num(mm)} মিলিমিটার বৃষ্টি। ঘাস জন্মাচ্ছে, তবে বড় বন হওয়ার মতো পানি নেই।` : `বছরে ${num(mm)} মিলিমিটার বৃষ্টি। সবুজ বন আর ফসলের মাঠ, বাংলাদেশের মতো।`; },
    goals: [
      { ask: 'বৃষ্টি কমিয়ে মরুভূমি বানাও।', at: [0, 0.5], yes: 'বছরে ২৫০ মিলিমিটারের কম বৃষ্টি হলেই মরুভূমি, গরম হোক বা ঠান্ডা।' },
      { ask: 'বাংলাদেশের মতো বৃষ্টি দাও।', at: [0.92, 1], yes: 'বাংলাদেশে বছরে প্রায় ২০০০ মিলিমিটারের বেশি বৃষ্টি হয়, তাই এত সবুজ।' },
    ],
    build(k) {
      const T = terrain(k, 3.6, 1.6, 40, 18, [0, 0, 0]); k.box('#b08a5a', 3.6, 0.3, 1.6, [0, -0.2, 0]);
      const cacti = [[-1.1, 0.3], [0.6, -0.4], [1.3, 0.4]].map(([x, z]) => k.group(() => { const g = '#4f8a3c'; k.rod(g, 0.06, 0.5, [0, 0.25, 0]); k.rod(g, 0.04, 0.2, [0.1, 0.3, 0]); k.rod(g, 0.04, 0.16, [-0.1, 0.24, 0]); k.rod(g, 0.04, 0.1, [0.16, 0.36, 0], [0, 0, 1.57]); }, [x!, 0.1, z!]));
      const camel = k.group(() => { const c = '#c8975a'; k.box(c, 0.5, 0.22, 0.2, [0, 0.45, 0]); k.ball(c, 0.12, [0, 0.6, 0]); for (const x of [-0.18, 0.18]) for (const z of [-0.06, 0.06]) k.rod(c, 0.03, 0.36, [x, 0.18, z]); k.rod(c, 0.05, 0.3, [0.3, 0.6, 0], [0, 0, -0.6]); k.box(c, 0.16, 0.08, 0.08, [0.42, 0.76, 0]); }, [-0.3, 0.08, 0.45]);
      const trees = [[-1.4, -0.4], [-0.6, -0.5], [0.2, -0.45], [1.0, -0.5], [1.5, 0.1], [-1.5, 0.35]].map(([x, z]) => tree(k, [x!, 0.05, z!], 0.6));
      const grass = k.swarm('#7cbf4a', 60, 0.04, 'drop'); for (let i = 0; i < 60; i++) grass.put(i, -1.7 + rnd(i) * 3.4, 0.06, -0.7 + rnd(i, 2) * 1.4, 1);
      grass.done();
      const sunG = sun(k, [1.4, 2.0, -0.6], 0.25);
      const cl = cloud(k, [-0.4, 1.9, -0.3], 0.9, '#8b93a1'); const drops = rain(k, 80, [-1.2, 0.5], [-0.5, 0.5], 1.75, 0.05);
      const gauge = k.text('', 0.26, [0, 1.35, 0.4]);
      let last = -1;
      return (p, t) => {
        const wet = ramp(p, 0.4, 0.95);
        if (Math.abs(p - last) > 0.004) { last = p; const amp = 0.18 * (1 - wet) + 0.02; T.shape((x, z) => amp * (Math.sin(x * 3 + z * 1.2) * 0.5 + 0.5) * (Math.sin(z * 2.1 + 1) * 0.3 + 0.7) + 0.02, (x, z, y, c) => { c.copy(SAND).lerp(DRY, ramp(p, 0.3, 0.6)).lerp(GRASS, wet); }); }
        cacti.forEach((c) => { c.visible = p < 0.55; }); camel.visible = p < 0.55; camel.position.x = -0.3 + Math.sin(t * 0.3) * 0.4;
        trees.forEach((tr, i) => { const s = ramp(p, 0.6 + i * 0.05, 0.75 + i * 0.05); tr.visible = s > 0.02; tr.scale.setScalar(Math.max(0.01, s) * 0.6); });
        grass.mesh.visible = p > 0.35; grass.mesh.scale.setScalar(1);
        sunG.scale.setScalar(1.2 - wet * 0.4); cl.visible = p > 0.3; cl.scale.setScalar(Math.max(0.01, ramp(p, 0.3, 1)));
        drops(t, ramp(p, 0.4, 1), 0, 3.2);
        gauge.set(`${num(Math.round(25 * Math.pow(80, p) / 5) * 5)} মিমি`);
      };
    },
  },

  'সাগর': {
    ctl: 'রোদে কত দিন শুকাল', ends: ['আজ পানি ঢালা', 'অনেক দিন'], start: 0.05,
    say: (p) => p < 0.25 ? 'কক্সবাজারের উপকূলে লবণচাষিরা সাগরের পানি ঘেরা মাঠে ঢেলে রাখেন। সাগরের পানি লবণাক্ত।'
      : p < 0.7 ? 'রোদে পানি বাষ্প হয়ে উড়ে যাচ্ছে, কিন্তু লবণ উড়তে পারে না। তাই সাদা লবণ জমছে।'
      : 'পানি শুকিয়ে শুধু সাদা লবণ! একই কারণে সাগর লবণাক্ত: পানি বাষ্প হয়, লবণ থেকে যায়।',
    goals: [
      { ask: 'মাঠের সব পানি শুকিয়ে লবণের স্তূপ বানাও।', at: [0.85, 1], yes: 'পানি বাষ্প হয়ে যায়, কিন্তু লবণ পড়ে থাকে।' },
      { ask: 'অর্ধেক পানি যখন উড়ে গেছে, সেই সময়টা খোঁজো।', at: [0.4, 0.6], yes: 'রোদ যত দিন থাকে, পানি তত কমে আর লবণ তত ঘন হয়।' },
    ],
    build(k) {
      const s = sea(k, 3.8, 0.9, [0, 0, -0.85], COL.sea, 0.92, 24); k.box(COL.sea, 3.8, 0.25, 0.9, [0, -0.14, -0.85]);
      slab(k, 3.8, 1.5, [0, 0.04, 0.35], '#a3906a', COL.soil, 0.34);
      const pans = [-1.25, 0, 1.25].map((x) => { k.box('#7a6448', 1.15, 0.06, 0.08, [x, 0.07, -0.18]); k.box('#7a6448', 1.15, 0.06, 0.08, [x, 0.07, 0.88]); k.box('#7a6448', 0.08, 0.06, 1.1, [x - 0.57, 0.07, 0.35]); k.box('#7a6448', 0.08, 0.06, 1.1, [x + 0.57, 0.07, 0.35]); return x; });
      const water = pans.map((x) => k.box(waterMat('#5aa8d8', 0.8), 1.05, 1, 1.0, [x, 0.045, 0.35]));
      const salt = k.swarm('#ffffff', 90, 0.025, 'box', { roughness: 0.6 });
      const heaps = [-1.25, 0, 1.25].map((x) => k.cone(mat('#f6f8fb', { flatShading: true }), 0.2, 0.25, [x + 0.35, 0.05, 0.6]));
      const worker = k.person({ shirt: '#3f8fd0', scale: 0.45 }, [-0.3, 0.04, 0.55]);
      const vap = k.swarm('#e6f4ff', 30, 0.03, 'ball', { transparent: true, opacity: 0.6 });
      sun(k, [1.5, 2.0, -1.0], 0.25); const pct = k.text('লবণ', 0.24, [1.25, 0.6, 0.35]);
      return (p, t) => {
        s.wave(t, 0.02, 0.6, 1.2);
        const left = 1 - ramp(p, 0, 0.85);
        water.forEach((w) => { w.scale.y = Math.max(0.002, left * 0.05); w.visible = left > 0.02; });
        const sh = ramp(p, 0.2, 1);
        for (let i = 0; i < 90; i++) { const pi = i % 3; salt.put(i, (pi - 1) * 1.25 + (rnd(i) - 0.5) * 1.0, 0.05, 0.35 + (rnd(i, 2) - 0.5) * 0.9, rnd(i, 3) < sh ? 0.6 + rnd(i, 4) * 0.6 : 0); }
        salt.done();
        heaps.forEach((h) => { const v = ramp(p, 0.75, 1); h.visible = v > 0.02; h.scale.setScalar(Math.max(0.01, v)); });
        worker.position.x = -0.3 + Math.sin(t * 0.5) * 0.25; worker.arms(0.8 + Math.sin(t * 3) * 0.3, 0.8);
        for (let i = 0; i < 30; i++) { const u = (t * 0.4 + rnd(i)) % 1; vap.put(i, -1.7 + rnd(i, 5) * 3.4, 0.1 + u * 1.2, 0.35 + (rnd(i, 6) - 0.5) * 0.9, left > 0.05 ? (1 - u) : 0); }
        vap.done(); pct.visible = p > 0.5;
      };
    },
  },

  'দ্বীপ': {
    ctl: 'সাগরের পানির উচ্চতা', ends: ['অনেক নিচে', 'অনেক উঁচুতে'], start: 0.05, eye: 30,
    say: (p) => { const lv = lerp(-0.1, 0.75, p); return lv < 0.05 ? 'পানি নিচে, সব পাহাড় মিলে একটাই বড় ভূমি। হেঁটেই এক পাহাড় থেকে আরেকটায় যাওয়া যায়।' : lv < 0.3 ? 'পানি উঠে নিচু জমি ঢেকে দিল। এখন প্রতিটা উঁচু জায়গার চারদিকে পানি: একেকটা দ্বীপ!' : lv < 0.6 ? 'ছোট দ্বীপগুলো ডুবে গেছে। শুধু উঁচুগুলো দ্বীপ হয়ে টিকে আছে, যেতে হবে নৌকায়।' : 'শুধু সবচেয়ে উঁচু চূড়াটা একটা ছোট্ট দ্বীপ হয়ে জেগে আছে।'; },
    goals: [
      { ask: 'চারদিকে পানি ঘেরা অনেকগুলো দ্বীপ বানাও।', at: [0.2, 0.4], yes: 'দ্বীপ মানে চারদিকে পানি ঘেরা ভূমি। নিচু জমি ডুবলেই উঁচু জায়গাগুলো দ্বীপ হয়।' },
      { ask: 'শুধু একটা ছোট্ট দ্বীপ বাকি রাখো।', at: [0.85, 1], yes: 'সবচেয়ে উঁচু চূড়াটাই সবার শেষে ডোবে।' },
    ],
    build(k) {
      const peaks = [[-0.9, -0.2, 0.9, 0.5], [0.6, -0.3, 0.6, 0.42], [0.2, 0.45, 0.45, 0.35], [-1.3, 0.5, 0.3, 0.3]] as const;
      const T = terrain(k, 3.6, 1.9, 48, 26, [0, 0, 0]);
      T.shape((x, z) => 0.04 + Math.max(...peaks.map(([px, pz, h, r]) => h * Math.exp(-((x - px) ** 2 + (z - pz) ** 2) / (r * r)))),
        (x, z, y, c) => { c.copy(y < 0.08 ? SAND : y < 0.55 ? GRASS : ROCK); if (y > 0.8) c.copy(SNOW); });
      k.box('#8b5a33', 3.6, 0.3, 1.9, [0, -0.15, 0]);
      const w = k.box(waterMat(COL.sea, 0.82), 3.6, 1, 1.9, [0, 0, 0]);
      const palms = peaks.map(([px, pz, h]) => palm(k, [px + 0.12, h * 0.75, pz + 0.12], 0.4));
      const tags = peaks.map(([px, pz, h]) => k.text('দ্বীপ', 0.22, [px, h + 0.3, pz]));
      const bt = boat(k, [0, 0, 0], 0.4);
      return (p, t) => {
        const lv = lerp(-0.1, 0.75, p); w.scale.y = lv + 0.3; w.position.y = -0.3 + (lv + 0.3) / 2;
        peaks.forEach(([, , h], i) => { const isl = lv > 0.05 && lv < h - 0.02; tags[i]!.visible = isl; palms[i]!.visible = lv < h * 0.75; });
        bt.visible = lv > 0.05; bt.position.set(-0.2 + Math.sin(t * 0.4) * 0.5, lv, 0.1 + Math.cos(t * 0.4) * 0.3); bt.rotation.y = -t * 0.4;
      };
    },
  },

  'হ্রদ': {
    ctl: 'কত বছর পার হলো', ends: ['শুরু', 'শত বছর পরে'], start: 0.05, eye: 40,
    say: (p) => p < 0.3 ? 'নদী একটা বড় বাঁক নিয়ে ঘুরে যাচ্ছে। বাঁকের বাইরের পাড় ক্ষয়ে যাচ্ছে।'
      : p < 0.62 ? 'বছরে বছরে বাঁকের দুই মুখ কাছাকাছি চলে আসছে, মাঝের গলাটা সরু হচ্ছে।'
      : 'বন্যায় নদী গলাটা কেটে সোজা পথ ধরল। পুরোনো বাঁক আলাদা হয়ে গেল: চারদিকে মাটি ঘেরা হ্রদ, যাকে আমরা বাঁওড় বলি।',
    goals: [
      { ask: 'নদীর বাঁক কেটে আলাদা একটা হ্রদ বানাও।', at: [0.7, 1], yes: 'বাঁকের দুই মুখ মিলে গেলে নদী সোজা চলে, পুরোনো বাঁকটা হ্রদ হয়ে থাকে।' },
      { ask: 'বাঁকের গলা যখন খুব সরু, সেই সময়টা খোঁজো।', at: [0.4, 0.62], yes: 'বাঁকের বাইরের পাড় ক্ষয়ে দুই মুখ কাছে আসে।' },
    ],
    build(k) {
      slab(k, 3.8, 2.4, [0, 0, 0], '#7dab55');
      const wm = mat('#3f9fd8', { roughness: 0.15 });
      const loop = (a: number): [number, number, number][] => [[-1.9, 0.02, -0.6], [-1.2, 0.02, -0.55], [-0.6 - a, 0.02, -0.45], [-0.75 - a * 0.3, 0.02, 0.1], [-0.4, 0.02, 0.75], [0.4, 0.02, 0.75], [0.75 + a * 0.3, 0.02, 0.1], [0.6 + a, 0.02, -0.45], [1.2, 0.02, -0.55], [1.9, 0.02, -0.6]];
      const straight: [number, number, number][] = [[-1.9, 0.02, -0.6], [-1.0, 0.02, -0.52], [0, 0.02, -0.48], [1.0, 0.02, -0.52], [1.9, 0.02, -0.6]];
      const river = k.tube(wm, loop(0.4), 0.13); river.scale.y = 0.25;
      const lake = k.tube(mat('#2f86c6', { roughness: 0.1 }), [[-0.45, 0.02, -0.32], [-0.75, 0.02, 0.1], [-0.4, 0.02, 0.75], [0.4, 0.02, 0.75], [0.75, 0.02, 0.1], [0.45, 0.02, -0.32]], 0.13); lake.scale.y = 0.25;
      const plugs = [-0.45, 0.45].map((x) => k.ball(mat('#d9c08a'), 0.15, [x, 0.0, -0.36]));
      plugs.forEach((m) => m.scale.set(1, 0.25, 1));
      const ducks = k.swarm('#ffffff', 4, 0.04, 'ball');
      const fisher = k.person({ shirt: '#2fa08c', scale: 0.4 }, [0, 0, 0.98]); house(k, [1.3, 0, 0.6], 0.4); tree(k, [-1.3, 0, 0.7], 0.55); tree(k, [0, 0, 0.1], 0.6);
      const tag = k.text('বাঁওড়', 0.24, [0, 0.45, 0.85]);
      let last = -1;
      return (p, t) => {
        const cut = p > 0.66, a = lerp(0.4, 0.06, ramp(p, 0, 0.62));
        const key = cut ? 2 : a; if (key !== last) { last = key; k.bend(river, cut ? straight : loop(a), 0.13); }
        river.scale.y = 0.25; lake.visible = cut; plugs.forEach((m) => { m.visible = cut; });
        for (let i = 0; i < 4; i++) { const u = t * 0.1 + i / 4; ducks.put(i, Math.cos(u * TAU) * 0.55 * 0.3 + (i - 1.5) * 0.25, 0.04, 0.75, cut ? 1 : 0); }
        ducks.done(); tag.visible = cut; fisher.arms(0.2, 1.2); fisher.visible = cut;
      };
    },
  },

  'আগ্নেয়গিরি': {
    ctl: 'নিচে ম্যাগমার চাপ', ends: ['কম', 'অনেক বেশি'], start: 0.1,
    say: (p) => p < 0.3 ? 'মাটির গভীরে গলিত পাথর, ম্যাগমা, জমে আছে। চাপ কম, পাহাড় শান্ত।'
      : p < 0.72 ? 'চাপ বাড়ছে, ম্যাগমা সরু পথ দিয়ে উপরে উঠছে। চূড়া থেকে ধোঁয়া বেরোচ্ছে।'
      : 'চাপ আর আটকানো যাচ্ছে না: অগ্ন্যুৎপাত! বাইরে আসা ম্যাগমাকে বলে লাভা। মানুষ নিরাপদ দূর থেকে দেখছে।',
    goals: [
      { ask: 'চাপ বাড়িয়ে লাভা বের করে আনো।', at: [0.75, 1], yes: 'নিচের চাপ বেশি হলে ম্যাগমা দুর্বল পথ দিয়ে বাইরে বেরিয়ে আসে।' },
      { ask: 'ম্যাগমা উঠছে কিন্তু এখনো বের হয়নি, এমন সময় খোঁজো।', at: [0.35, 0.68], yes: 'বিজ্ঞানীরা এই সময়ের ধোঁয়া আর কাঁপুনি দেখে আগেভাগে সাবধান করেন।' },
    ],
    build(k) {
      slab(k, 3.8, 1.6, [0, 0, 0], '#6f8a4a');
      k.lathe(mat('#7a6656', { transparent: true, opacity: 0.72, depthWrite: false, flatShading: true }), [[0, 1.4], [0.18, 1.42], [0.22, 1.36], [1.3, 0.0], [0, 0]], [0, 0, -0.1]);
      const chamber = k.ball(glow('#ff5a1f'), 0.35, [0, -0.05, -0.1]); chamber.scale.set(1.4, 0.5, 1);
      const pipe = k.rod(glow('#ff7a2a'), 0.06, 1, [0, 0, -0.1]);
      const lava = k.swarm('#ff8a2a', 50, 0.045, 'ball', { emissive: '#ff4a10', emissiveIntensity: 1 });
      const ash = k.swarm('#5a5a62', 24, 0.16, 'ball', { transparent: true, opacity: 0.85 });
      const smoke = k.swarm('#cfd3da', 8, 0.08, 'ball', { transparent: true, opacity: 0.7 });
      const flows = [0, 1, 2].map((i) => { const a0 = -0.5 + i * 0.5, pts: [number, number, number][] = []; for (let j = 0; j <= 8; j++) { const u = j / 8, r = 0.22 + u * 1.06, a = a0 + Math.sin(u * 5 + i) * 0.12; pts.push([Math.sin(a) * r, 1.4 * (1 - (r - 0.2) / 1.1) + 0.03, -0.1 + Math.cos(a) * r]); } return k.tube(glow('#ff6a1a'), pts, 0.055); });
      const gauge = k.bar('#ff5a1f', 0.24, 1.0, [-1.6, 0, 0.45], 'চাপ');
      const watchers = [pawn(k, [1.45, 0, 0.55], 0.8, '#f2c230'), pawn(k, [1.65, 0, 0.45], 0.7, '#3f8fd0')];
      void watchers; house(k, [1.6, 0, -0.4], 0.35);
      return (p, t) => {
        gauge.set(p); const rise = ramp(p, 0.25, 0.72), erupt = ramp(p, 0.72, 0.9);
        const top = lerp(0.1, 1.38, rise); pipe.scale.y = top; pipe.position.y = top / 2; chamber.scale.set(1.4 + p * 0.3, 0.5 + p * 0.15, 1 + p * 0.2);
        for (let i = 0; i < 50; i++) { const u = (t * 0.8 + rnd(i)) % 1, a = rnd(i, 2) * TAU, r = rnd(i, 3) * 0.5; lava.put(i, Math.cos(a) * r * u, 1.4 + u * (1.2 - u) * 1.6 * erupt, -0.1 + Math.sin(a) * r * u, erupt > 0.02 ? 1 : 0); }
        lava.done();
        for (let i = 0; i < 24; i++) { const u = (t * 0.15 + rnd(i)) % 1; ash.put(i, (rnd(i, 4) - 0.5) * 0.4 + u * 0.6, 1.6 + u * 1.0, -0.1 + (rnd(i, 5) - 0.5) * 0.4, erupt * (0.6 + u)); }
        ash.done();
        for (let i = 0; i < 8; i++) { const u = (t * 0.3 + i / 8) % 1; smoke.put(i, u * 0.2, 1.45 + u * 0.6, -0.1, rise > 0.3 && erupt < 0.1 ? 1 - u * 0.5 : 0); }
        smoke.done();
        flows.forEach((f, i) => { f.visible = erupt > 0.3 + i * 0.2; });
      };
    },
  },

  'ভূমিকম্প': {
    ctl: 'ফাটলে কত চাপ জমল', ends: ['শুরু', 'আর ধরে রাখা যায় না'], start: 0.1,
    say: (p) => p < 0.3 ? 'মাটির নিচের ফাটলের দুই পাশে দুটো প্লেট উল্টো দিকে ঠেলছে, কিন্তু ঘষায় আটকে আছে।'
      : p < 0.8 ? 'চাপ জমছে, রাস্তাটা বেঁকে যাচ্ছে। কিন্তু প্লেট এখনো আটকে, তাই কিছু টের পাওয়া যায় না।'
      : 'হঠাৎ প্লেট পিছলে গেল, জমা চাপ ছাড়া পেল: ভূমিকম্প! মজবুত নকশার বাড়িটা দুলছে কিন্তু দাঁড়িয়ে আছে।',
    goals: [
      { ask: 'জমা চাপ ছেড়ে দিয়ে ভূমিকম্প ঘটাও।', at: [0.82, 1], yes: 'চাপ ঘষার চেয়ে বেশি হলে প্লেট হঠাৎ পিছলে যায়, সেই ঝাঁকুনিই ভূমিকম্প।' },
      { ask: 'রাস্তা বেঁকেছে কিন্তু এখনো ভাঙেনি, এমন চাপ খোঁজো।', at: [0.5, 0.78], yes: 'ভূমিকম্পের আগে বহু বছর ধরে চাপ নিঃশব্দে জমে।' },
    ],
    build(k) {
      const back = k.group(() => slab(k, 3.4, 0.8, [0, 0, 0], '#7dab55'), [0, 0, -0.42]);
      const front = k.group(() => slab(k, 3.4, 0.8, [0, 0, 0], '#7dab55'), [0, 0, 0.42]);
      k.box(glow('#ff8a3c', 0.7), 3.4, 0.31, 0.03, [0, -0.15, 0]);
      const road = k.tube('#3b3f4a', [[0, 0.02, -0.8], [0, 0.02, 0.8]], 0.08); road.scale.y = 0.3;
      const bldg = k.group(() => { k.box('#d9cbb5', 0.5, 0.9, 0.4, [0, 0.45, 0]); for (let i = 0; i < 3; i++) k.box('#4a5a7a', 0.36, 0.1, 0.02, [0, 0.2 + i * 0.28, 0.21]); k.box('#8a6a4a', 0.04, 0.95, 0.02, [-0.18, 0.46, 0.215], [0, 0, 0.5]); k.box('#8a6a4a', 0.04, 0.95, 0.02, [0.18, 0.46, 0.215], [0, 0, -0.5]); }, [-0.95, 0, 0.0]);
      back.add(bldg); bldg.position.set(-0.95, 0, 0);
      const people = [pawn(k, [0.9, 0, 0], 0.8, '#e5484d'), pawn(k, [1.1, 0, 0.05], 0.6, '#f2c230')]; people.forEach((q) => front.add(q));
      const drum = k.group(() => { k.box('#e9edf2', 0.8, 0.4, 0.05, [0, 0.2, 0]); }, [1.3, 0.62, -0.55]);
      void drum; const trace = k.tube(glow('#e5484d'), [[0.95, 0.82, -0.52], [1.65, 0.82, -0.52]], 0.01);
      const arrows = [k.arrow('#ffb35c', [-1, 0, 0], [1.55, 0.35, -0.42], 0.05), k.arrow('#ffb35c', [1, 0, 0], [-1.55, 0.35, 0.42], 0.05)];
      const tag = k.text('ফাটল', 0.22, [-1.5, 0.35, 0.0]);
      return (p, t) => {
        const slip = p >= 0.8, strain = slip ? 0 : p / 0.8, off = slip ? 0.35 : 0;
        back.position.x = -off / 2; front.position.x = off / 2;
        const shakeOn = slip && (t % 4) < 2.2, sh = shakeOn ? Math.sin(t * 40) * 0.025 : 0;
        back.position.z = -0.42 + sh; front.position.z = 0.42 - sh; bldg.rotation.z = shakeOn ? Math.sin(t * 25) * 0.05 : 0;
        const pts: [number, number, number][] = []; for (let i = 0; i <= 10; i++) { const z = -0.8 + i * 0.16, s = Math.tanh(z * 4); pts.push([slip ? (z < 0 ? -off / 2 : off / 2) : s * strain * 0.25, 0.02, z]); }
        k.bend(road, pts, 0.08); road.scale.y = 0.3;
        const tr: [number, number, number][] = []; for (let i = 0; i <= 24; i++) { const u = i / 24; tr.push([0.95 + u * 0.7, 0.82 + (shakeOn ? Math.sin(u * 60 + t * 20) * 0.15 * Math.sin(u * Math.PI) : Math.sin(u * 40 + t * 5) * 0.004), -0.52]); }
        k.bend(trace, tr, 0.01);
        arrows.forEach((a) => a.set(slip ? 0.15 : 0.2 + strain * 0.5)); people.forEach((q, i) => { q.position.y = shakeOn ? Math.abs(Math.sin(t * 30 + i)) * 0.02 : 0; }); void tag;
      };
    },
  },

  'টেকটোনিক প্লেট': {
    ctl: 'প্লেট দুটো কীভাবে চলে', ends: ['মুখোমুখি', 'পাশাপাশি'], start: 0.5, steps: 3,
    say: (p) => pick(p, [
      'মুখোমুখি ধাক্কা: দুই প্লেট চেপে ভূত্বক ভাঁজ হয়ে উঠছে। হিমালয় এভাবেই তৈরি।',
      'দূরে সরে যাওয়া: ফাঁক দিয়ে নিচের গরম পাথর উঠে নতুন ভূত্বক বানায়। সাগরের তলায় এমন হয়।',
      'পাশাপাশি ঘষা: প্লেট দুটো একে অপরের গা ঘেঁষে উল্টো দিকে চলে। আটকে গিয়ে হঠাৎ ছুটলে ভূমিকম্প হয়।',
    ]),
    goals: [
      { ask: 'যেভাবে পাহাড় তৈরি হয়, প্লেট দুটোকে সেভাবে চালাও।', at: [0, 0.1], yes: 'দুই প্লেট মুখোমুখি ধাক্কা দিলে ভূত্বক ভাঁজ হয়ে পাহাড় ওঠে। প্লেট সরে বছরে মাত্র কয়েক সেন্টিমিটার, নখ বাড়ার মতো।' },
      { ask: 'যেভাবে প্লেট আটকে গিয়ে ভূমিকম্প বেশি হয়, সেটা দেখাও।', at: [0.9, 1], yes: 'পাশাপাশি ঘষা প্লেট আটকে থেকে হঠাৎ ছুটে যায়, তাই সেখানে ভূমিকম্প বেশি।' },
    ],
    build(k) {
      k.box(mat('#ff8a3c', { emissive: '#ff5a10', emissiveIntensity: 0.4 }), 3.6, 0.5, 1.4, [0, -0.55, 0]);
      const L = k.group(() => { k.box('#7d8a6a', 1.6, 0.3, 1.4, [0, 0, 0]); k.box('#6aa84f', 1.6, 0.04, 1.4, [0, 0.17, 0]); tree(k, [-0.5, 0.19, 0.2], 0.35); }, [-0.85, -0.15, 0]);
      const R = k.group(() => { k.box('#8a7d6a', 1.6, 0.3, 1.4, [0, 0, 0]); k.box('#7dab55', 1.6, 0.04, 1.4, [0, 0.17, 0]); house(k, [0.4, 0.19, -0.2], 0.3); }, [0.85, -0.15, 0]);
      const mountain = k.group(() => { k.cone(mat('#8b7d6a', { flatShading: true }), 0.45, 0.8, [0, 0.4, -0.2]); k.cone(mat('#7a6d5a', { flatShading: true }), 0.38, 0.6, [0, 0.3, 0.35]); k.cone(mat('#f6f9ff'), 0.13, 0.22, [0, 0.69, -0.2]); }, [0, 0.02, 0]);
      const magma = k.swarm('#ffb35c', 26, 0.05, 'ball', { emissive: '#ff6a10', emissiveIntensity: 1 });
      const fence = k.group(() => { for (let i = 0; i < 6; i++) k.rod('#e9edf2', 0.015, 0.16, [-0.6 + i * 0.24, 0.1, 0]); k.box('#e9edf2', 1.25, 0.02, 0.02, [0, 0.15, 0]); }, [0, 0.02, 0.4]);
      const A = '#ffe08a', sets = [
        [k.arrow(A, [1, 0, 0], [-1.75, 0.4, 0.5], 0.06), k.arrow(A, [-1, 0, 0], [1.75, 0.4, 0.5], 0.06)],
        [k.arrow(A, [-1, 0, 0], [-0.55, 0.4, 0.5], 0.06), k.arrow(A, [1, 0, 0], [0.55, 0.4, 0.5], 0.06)],
        [k.arrow(A, [0, 0, 1], [-0.45, 0.4, -0.3], 0.06), k.arrow(A, [0, 0, -1], [0.45, 0.4, 0.3], 0.06)],
      ];
      return (p, t) => {
        const m = Math.round(p * 2), w = Math.sin(t * 1.2) * 0.03;
        mountain.visible = m === 0; fence.visible = m === 2;
        if (m === 0) { L.position.set(-0.85 + w, -0.15, 0); R.position.set(0.85 - w, -0.15, 0); }
        if (m === 1) { L.position.set(-1.0 - w, -0.15, 0); R.position.set(1.0 + w, -0.15, 0); }
        if (m === 2) { L.position.set(-0.81, -0.15, -w * 3); R.position.set(0.81, -0.15, w * 3); }
        sets.forEach((st, i) => st.forEach((a) => { a.set(0.45 + Math.sin(t * 3) * 0.05); a.visible = i === m; }));
        for (let i = 0; i < 26; i++) { const u = (t * 0.4 + rnd(i)) % 1; magma.put(i, (rnd(i, 2) - 0.5) * 0.3, -0.5 + u * 0.55, (rnd(i, 3) - 0.5) * 1.2, m === 1 ? 1 - u * 0.5 : 0); }
        magma.done();
        if (m === 2) fence.children.forEach((c, i) => { c.position.z = i < 3 ? -w * 3 : w * 3; });
      };
    },
  },

  'মাটির স্তর': {
    ctl: 'কত গভীরে খুঁড়লাম', ends: ['উপরে', 'অনেক গভীরে'], start: 0.3, eye: 6,
    say: (p) => pick(((d) => d < 0.35 ? 0 : d < 0.9 ? 0.34 : d < 1.4 ? 0.67 : 1)(lerp(0.1, 1.85, p)), [
      'উপরের মাটি: কালচে, নরম, পচা পাতা মেশানো। সবচেয়ে উর্বর, কেঁচো আর শিকড় এখানেই থাকে।',
      'নিচের মাটি: রং হালকা, শক্ত, কাদা আর বালু বেশি। গাছের লম্বা শিকড় এখানে পৌঁছায়।',
      'ভাঙা পাথরের স্তর: পাথর ক্ষয়ে টুকরো হচ্ছে। হাজার বছরে এরাই মাটি হবে।',
      'শক্ত পাথর! এর নিচে আর খোঁড়া যায় না। উপরের সব মাটি এই পাথর ক্ষয়েই তৈরি।',
    ]),
    goals: [
      { ask: 'একদম নিচের শক্ত পাথর পর্যন্ত খোঁড়ো।', at: [0.8, 1], yes: 'সব মাটির নিচে থাকে শক্ত পাথর, মাটি তৈরি হয় এটা ক্ষয়ে।' },
      { ask: 'কোথায় সবচেয়ে উর্বর মাটি? সেখানে থামো।', at: [0, 0.12], yes: 'উপরের স্তরে পচা পাতা আর জীবের কাজ মিশে মাটি উর্বর হয়।' },
    ],
    build(k) {
      const layers: [string, number][] = [['#3d2a1c', 0.35], ['#9a6a3f', 0.55], ['#a89a86', 0.5], ['#5e6068', 0.5]];
      let y = 0; layers.forEach(([c, h]) => { k.box(mat(c, { flatShading: true }), 3.2, h, 1.0, [0, y - h / 2, 0]); y -= h; });
      k.box('#6aa84f', 3.2, 0.05, 1.0, [0, 0.025, 0]);
      const rocks = k.swarm('#c9c2b5', 26, 0.06, 'box', { flatShading: true }); for (let i = 0; i < 26; i++) rocks.put(i, -1.5 + rnd(i) * 3, -0.95 - rnd(i, 2) * 0.45, 0.48, 0.6 + rnd(i, 3) * 0.7); rocks.done();
      const crumbs = k.swarm('#2a1d14', 30, 0.025, 'ball'); for (let i = 0; i < 30; i++) crumbs.put(i, -1.5 + rnd(i, 4) * 3, -0.05 - rnd(i, 5) * 0.28, 0.5, 1); crumbs.done();
      for (let i = 0; i < 3; i++) { const x = -1.1 + i * 0.25; k.tube('#e9d9b0', [[x, 0, 0.5], [x + 0.08, -0.2, 0.5], [x - 0.05, -0.45, 0.5], [x + 0.04, -0.7, 0.5]], 0.012); }
      tree(k, [-1.0, 0.05, 0.0], 0.7);
      const worm = k.tube('#d47a7a', [[0.6, -0.15, 0.51], [0.7, -0.12, 0.51], [0.8, -0.17, 0.51], [0.9, -0.14, 0.51]], 0.018);
      const hole = k.box(mat('#1a120c'), 0.4, 1, 0.02, [0.6, 0, 0.505]);
      const digger = k.person({ shirt: '#f2c230', scale: 0.5 }, [1.05, 0.05, 0.2]);
      const marker = k.arrow('#ffe08a', [-1, 0, 0], [1.75, 0, 0.5], 0.05);
      const depth = k.text('', 0.22, [1.75, 0, 0.55]);
      return (p, t) => {
        const d = lerp(0.1, 1.85, p); hole.scale.y = d; hole.position.y = -d / 2 + 0.03;
        marker.position.y = -d + 0.05; marker.set(0.4); depth.position.set(2.05, -d + 0.2, 0.55); depth.set(d < 0.5 ? `${num(Math.round(d * 20) * 10)} সেন্টিমিটার` : `${num(Math.round(d * 2))} মিটার`);
        digger.arms(0.8 + Math.sin(t * 4) * 0.4, 0.8); worm.position.x = Math.sin(t * 0.6) * 0.1;
      };
    },
  },

  'পৃথিবীর অভ্যন্তর': {
    ctl: 'কত গভীরে যাচ্ছি', ends: ['ভূত্বক', 'কেন্দ্র'], start: 0.15,
    say: (p) => { const km = Math.round(p * 6371 / 10) * 10, L = km < 40 ? 'ভূত্বক: পাতলা শক্ত খোসা, আমরা এর উপরে থাকি।' : km < 2900 ? 'ম্যান্টল: গরম পাথর, প্রায় শক্ত, কিন্তু খুব ধীরে চলে।' : km < 5150 ? 'বাইরের কেন্দ্র: গলিত তরল লোহা-নিকেল। এর নড়াচড়াই চুম্বক ক্ষেত্র বানায়।' : 'ভেতরের কেন্দ্র: প্রচণ্ড চাপে শক্ত লোহার গোলক, সূর্যের গায়ের মতো গরম।'; return `${num(km)} কিলোমিটার নিচে। ${L}`; },
    goals: [
      { ask: 'পৃথিবীর একদম মাঝের শক্ত লোহার গোলকে পৌঁছাও।', at: [0.82, 1], yes: 'প্রায় ৫১৫০ কিলোমিটার নিচ থেকে ভেতরের কেন্দ্র শুরু, চাপে লোহা সেখানে শক্ত।' },
      { ask: 'যেখানে লোহা গলে তরল হয়ে আছে, সেখানে থামো।', at: [0.5, 0.78], yes: 'বাইরের কেন্দ্র তরল লোহা-নিকেল, এর স্রোত কম্পাসের কাঁটা ঘোরায়।' },
    ],
    build(k) {
      const cut = (r: number, c: string, o = {}) => k.mesh(new SphereGeometry(r, 48, 32, Math.PI * 0.5, Math.PI * 1.5), mat(c, { side: DoubleSide, ...o }));
      const R = 1.2;
      cut(R, '#3f86c6'); cut(R * 0.985, '#8b6a4a'); cut(R * 0.95, '#e0662a', { emissive: '#a03a10', emissiveIntensity: 0.3 });
      cut(R * 0.546, '#ffb02a', { emissive: '#ff7a10', emissiveIntensity: 0.5 }); cut(R * 0.19, '#fff0a0', { emissive: '#ffd040', emissiveIntensity: 0.8 });
      const probe = k.ball(glow('#ffffff'), 0.06); const halo = k.ball(glow('#ffffff', 0.3), 0.11);
      const label = k.text('', 0.22, [0, 0, 0]);
      const drill = k.rod(glow('#ffffff', 0.6), 0.012, 1, [0, 0, 0]);
      return (p, t) => {
        const r = R * (1 - p), dir = [-0.6, 0.5, 0.62], n = Math.hypot(...dir), x = dir[0]! / n * r, y = dir[1]! / n * r, z = dir[2]! / n * r;
        probe.position.set(x, y, z); halo.position.set(x, y, z); halo.scale.setScalar(1 + Math.sin(t * 4) * 0.2);
        const L = R - r; drill.scale.y = Math.max(0.001, L); drill.position.set(dir[0]! / n * (r + L / 2), dir[1]! / n * (r + L / 2), dir[2]! / n * (r + L / 2));
        drill.lookAt(0, 0, 0); drill.rotateX(Math.PI / 2);
        const km = p * 6371; label.position.set(x - 0.2, y + 0.3, z + 0.3); label.set(km < 40 ? 'ভূত্বক' : km < 2900 ? 'ম্যান্টল' : km < 5150 ? 'বাইরের কেন্দ্র' : 'ভেতরের কেন্দ্র');
      };
    },
  },
};
export default scenes;
void cloud; void rain; void TAU; void glass; void mixc; void num;
