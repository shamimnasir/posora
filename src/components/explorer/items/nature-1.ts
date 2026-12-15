/** ছয় ঋতু ও বারো মাস: every season and every month has its own small country scene and its own cause. */
import { Vector3 } from 'three';
import { type CategoryScenes, clamp, lerp, ramp, band, num, mat, glass, glow, mixc, TAU } from './kit';
import { COL, rnd, slab, tree, cloud, rain, house, cow, sun, thermo, palm, boat, bird, clumps, pawn, haze, pot, waterMat } from './nature-parts';

const UP = new Vector3(0, 1, 0);
const hourName = (h: number) => {
  const H = Math.floor(h), w = H < 6 ? 'ভোর' : H < 12 ? 'সকাল' : H < 15 ? 'দুপুর' : H < 17.5 ? 'বিকেল' : 'সন্ধ্যা';
  return `${w} ${num(H > 12 ? H - 12 : H)}টা`;
};

const scenes: CategoryScenes = {
  'গ্রীষ্ম': {
    ctl: 'সূর্যের আলো কত খাড়া', ends: ['হেলানো', 'মাথার উপরে'], start: 0.2,
    say: (p) => p < 0.3 ? 'আলো হেলে পড়ছে, তাই একই আলো অনেক বড় জায়গায় ছড়িয়ে যায়। মাটি কম গরম হয়।'
      : p < 0.7 ? 'আলো খাড়া হচ্ছে, ছোট জায়গায় বেশি তাপ জমছে। আমগুলো পাকতে শুরু করেছে।'
      : 'গ্রীষ্মে সূর্য প্রায় মাথার উপরে! আলো খাড়া, দিন লম্বা, তাপ সবচেয়ে বেশি। পুকুরে ডুব দেওয়ার সময়।',
    goals: [
      { ask: 'গ্রীষ্মের দুপুরের মতো সবচেয়ে গরম করো।', at: [0.85, 1], yes: 'খাড়া আলো ছোট জায়গায় সব তাপ ঢালে, তাই মাটি সবচেয়ে গরম হয়।' },
      { ask: 'একই আলো সবচেয়ে বড় জায়গায় ছড়িয়ে দাও।', at: [0, 0.12], yes: 'হেলানো আলো চওড়া জায়গায় ছড়িয়ে পাতলা হয়ে যায়। তাই শীতে তাপ কম।' },
    ],
    build(k) {
      const ground = slab(k, 3.8, 1.4, [0, 0, 0], '#8fb85a');
      const rig = k.group(() => { k.box(glow('#ffe58a', 0.2), 0.5, 2.2, 0.5, [0, 1.1, 0]); sun(k, [0, 2.35, 0], 0.26); }, [0.1, 0, 0]);
      const patchM = mat('#ffcf6a', { emissive: '#ff8a2a', emissiveIntensity: 0.2 }); const patch = k.disc(patchM, 0.25, [0.1, 0.045, 0]);
      const th = thermo(k, [1.75, 0, -0.45], 1.2);
      const pond = k.disc(mat('#3f9fd8', { roughness: 0.1 }), 0.45, [1.25, 0.045, 0.15]);
      void pond; const kid = k.person({ shirt: '#e5484d', scale: 0.34 }, [1.25, -0.28, 0.15]);
      const tr = tree(k, [-1.05, 0, -0.35], 1.15);
      const mangoes = k.swarm('#6fae3a', 8, 0.05, 'ball'); for (let i = 0; i < 8; i++) mangoes.put(i, -1.05 + Math.cos(i * 2.3) * 0.32, 0.62 + rnd(i) * 0.25, -0.35 + Math.sin(i * 2.3) * 0.3 + 0.12, 1);
      mangoes.done(); void tr;
      return (p, t) => {
        const a = lerp(25, 88, p) * Math.PI / 180;
        rig.rotation.z = Math.PI / 2 - a; patch.scale.set(1 / Math.sin(a), 1, 1);
        patchM.color.copy(mixc('#f3e3a8', '#ff9a3c', p)); patchM.emissiveIntensity = 0.1 + p * 0.5;
        ground.color.copy(mixc('#8fb85a', '#c2b860', p * 0.7)); th.set(0.3 + p * 0.65);
        (mangoes.mesh.material as unknown as { color: { copy(c: unknown): void } }).color.copy(mixc('#6fae3a', '#f2b233', ramp(p, 0.3, 0.9)));
        kid.visible = p > 0.65; kid.position.y = -0.3 + Math.sin(t * 2) * 0.02; kid.arms(1.7); kid.mood(1);
      };
    },
  },

  'বর্ষা': {
    ctl: 'সাগর থেকে আসা মৌসুমি বায়ু', ends: ['থেমে আছে', 'প্রবল'], start: 0.1,
    say: (p) => p < 0.15 ? 'সাগরের দিক থেকে বাতাস নেই। আকাশ খোলা, নদীতে পানি কম।'
      : p < 0.55 ? 'দক্ষিণ-পশ্চিমের ভেজা বাতাস সাগরের বাষ্প বয়ে আনছে। ডাঙার উপরে মেঘ জমছে।'
      : 'মৌসুমি বায়ুর মেঘে ঝমঝম বৃষ্টি! নদী ভরে উঠেছে, ধানক্ষেত সবুজ, কদম ফুটেছে।',
    goals: [
      { ask: 'মাঠ আর নদী ভরিয়ে দেওয়া বর্ষা নামাও।', at: [0.75, 1], yes: 'সাগরের বাষ্পভরা বাতাস ডাঙায় এসে মেঘ হয়ে ঝরে, এটাই বর্ষা।' },
      { ask: 'বাতাস প্রায় থামাও। মেঘ কি আর আসে?', at: [0, 0.1], yes: 'বাষ্প বয়ে আনার বাতাস না থাকলে ডাঙায় মেঘ জমে না।' },
    ],
    build(k) {
      k.box(waterMat(COL.sea, 0.85), 1.4, 0.2, 1.6, [-1.3, -0.08, 0]);
      k.box(COL.sand, 0.3, 0.12, 1.6, [-0.47, -0.05, 0]);
      slab(k, 2.3, 1.6, [0.75, 0, 0], '#78a854');
      const river = k.box(waterMat(COL.water, 0.9), 1, 0.04, 1.62, [0.55, 0.02, 0]);
      const field = clumps(k, 40, [0.9, 1.8], [-0.1, 0.7], 0, COL.paddy, 0.045);
      k.model('kodom', 1.25, [1.35, 0, -0.45]);
      house(k, [-0.1, 0, -0.5], 0.45);
      const winds = [0.3, 0.7, 1.1].map((y) => k.arrow('#bfe6ff', [1, 0, 0.3], [-1.9, y, 0.2], 0.04));
      const vap = k.swarm('#d8ecff', 50, 0.035, 'ball', { transparent: true, opacity: 0.75 });
      const cls = [cloud(k, [0, 2, -0.1], 0.8), cloud(k, [0.9, 2.15, 0.1], 0.9), cloud(k, [1.5, 1.95, -0.3], 0.7)];
      const drops = rain(k, 130, [-0.3, 1.9], [-0.7, 0.7], 1.9, 0.05);
      return (p, t) => {
        winds.forEach((a, i) => a.set(0.2 + p * (1.2 + i * 0.1)));
        for (let i = 0; i < 50; i++) { const u = (t * (0.15 + p * 0.5) + rnd(i)) % 1; vap.put(i, -1.9 + u * (1.4 + p * 2.6), 0.05 + u * 1.8, (rnd(i, 2) - 0.5) * 1.4, p < 0.05 ? 0 : (0.6 + rnd(i, 3) * 0.6)); }
        vap.done();
        const c = ramp(p, 0.1, 0.6); cls.forEach((g, i) => { g.scale.setScalar(Math.max(0.01, c * (0.7 + i * 0.1))); g.visible = c > 0.02; g.m.color.copy(mixc('#f4f7fb', '#59616f', ramp(p, 0.4, 0.9))); g.position.x = [0, 0.9, 1.5][i]! + Math.sin(t * 0.4 + i) * 0.1; });
        drops(t, ramp(p, 0.5, 1), -0.2, 3.5);
        river.scale.x = 0.22 + ramp(p, 0.45, 1) * 0.45;
        field.m.color.copy(mixc('#b9b45a', '#4fb03a', ramp(p, 0.3, 0.9))); field.set(0.6 + ramp(p, 0.3, 1) * 0.6);
      };
    },
  },

  'শরৎ': {
    ctl: 'বর্ষা শেষে কত দিন গেল', ends: ['বর্ষার শেষ', 'শরতের মাঝ'], start: 0.35,
    say: (p) => p < 0.2 ? 'বর্ষা সবে শেষ। আকাশে এখনো ধূসর বৃষ্টির মেঘ, কাশবন সবুজ।'
      : p < 0.65 ? 'বৃষ্টি কমছে, মেঘ সাদা হচ্ছে। নদীর ধারে কাশফুলের সাদা মাথা বেরোচ্ছে।'
      : 'শরৎ! ঝকঝকে আকাশে সাদা পেঁজা মেঘ ভাসে, নদীর পাড় সাদা কাশফুলে ভরা।',
    goals: [
      { ask: 'মাঠভরা কাশফুল আর সাদা মেঘের শরৎ আনো।', at: [0.75, 1], yes: 'বৃষ্টি কমে বাতাস পরিষ্কার হলে আকাশ নীল আর মেঘ সাদা দেখায়। তখনই কাশ ফোটে।' },
      { ask: 'কখন আকাশে এখনো বৃষ্টির ধূসর মেঘ?', at: [0, 0.15], yes: 'শরতের শুরুতে বর্ষার শেষ মেঘগুলো তখনো থেকে যায়।' },
    ],
    build(k) {
      slab(k, 3.6, 1.0, [0, 0, -0.35], '#7cae55');
      k.box(waterMat('#3a8fd0', 0.92), 3.6, 0.2, 0.7, [0, -0.12, 0.5]); k.box(COL.mud, 3.6, 0.1, 0.7, [0, -0.27, 0.5]);
      const b = boat(k, [0.6, -0.03, 0.55], 0.55);
      const stemM = mat('#a9b86a');
      const N = 22, plume = k.swarm('#ffffff', N * 2, 0.05, 'drop', { roughness: 1 });
      const pos: [number, number, number][] = [];
      for (let i = 0; i < N; i++) { const x = -1.7 + rnd(i) * 3.0, z = -0.15 + rnd(i, 2) * 0.25, h = 0.55 + rnd(i, 3) * 0.35; pos.push([x, h, z]); k.rod(stemM, 0.008, h, [x, h / 2, z]); }
      tree(k, [-1.4, 0, -0.65], 0.8, '#3f8f3a');
      const grey = [cloud(k, [-0.6, 2.0, -0.5], 1.0, '#7c8594'), cloud(k, [0.7, 2.1, -0.4], 1.1, '#7c8594')];
      const white = [cloud(k, [-1.1, 2.2, -0.5], 0.55), cloud(k, [0.2, 2.35, -0.6], 0.5), cloud(k, [1.3, 2.1, -0.4], 0.6)];
      const drops = rain(k, 60, [-1.2, 1.4], [-0.6, 0.4], 1.8, 0.05);
      return (p, t) => {
        const bloom = ramp(p, 0.2, 0.85);
        for (let i = 0; i < N * 2; i++) { const q = pos[i % N]!, sway = Math.sin(t * 1.5 + i) * 0.03; plume.put(i, q[0] + sway + (i >= N ? 0.03 : 0), q[1] + 0.06 + (i >= N ? 0.06 : 0), q[2], bloom * (0.9 + rnd(i, 5) * 0.4)); }
        plume.done(); stemM.color.copy(mixc('#5f9a45', '#c9c28a', bloom));
        grey.forEach((g, i) => { g.scale.setScalar(Math.max(0.01, (1 - ramp(p, 0.05, 0.55)) * (1 + i * 0.1))); g.visible = p < 0.55; });
        white.forEach((g, i) => { g.scale.setScalar(Math.max(0.01, ramp(p, 0.3, 0.8) * (0.5 + i * 0.05))); g.position.x = [-1.1, 0.2, 1.3][i]! + Math.sin(t * 0.25 + i) * 0.2; });
        drops(t, 1 - ramp(p, 0, 0.3), 0, 3); b.position.x = 0.6 + Math.sin(t * 0.3) * 0.5;
      };
    },
  },

  'হেমন্ত': {
    ctl: 'হেমন্তের দিনের সময়', ends: ['ভোর', 'সন্ধ্যা'], start: 0.05,
    say: (p) => { const h = 6 + p * 12; return h < 9 ? `${hourName(h)}। হালকা শীতের আমেজ, ধানের শিষে শিশির। গায়ে পাতলা চাদর।` : h < 15.5 ? `${hourName(h)}। রোদ মিষ্টি, বেশ আরাম। চাদর লাগছে না, পাকা ধান ঝলমল করছে।` : `${hourName(h)}। রোদ পড়তেই আবার হালকা শীত। চাদরটা আবার গায়ে।`; },
    goals: [
      { ask: 'হেমন্তের যে সময়টায় চাদর লাগে না, সেটা খোঁজো।', at: [0.3, 0.75], yes: 'হেমন্তের দুপুর এখনো আরামের, শীত থাকে শুধু সকাল-সন্ধ্যায়।' },
      { ask: 'সন্ধ্যার হালকা শীতটা খোঁজো।', at: [0.88, 1], yes: 'রোদ পড়লেই মাটি তাপ হারায়, তাই হেমন্তের সন্ধ্যা ঠান্ডা।' },
    ],
    build(k) {
      slab(k, 3.6, 1.4, [0, 0, 0], '#b8a24a');
      const field = clumps(k, 70, [-1.7, 1.7], [-0.65, 0.05], 0, COL.gold, 0.045); field.set(1.2);
      const who = k.person({ shirt: '#3f8fd0', scale: 0.62 }, [-0.2, 0, 0.35]);
      const shawl = k.group(() => { k.ring('#b13a5a', 0.16, 0.06, [0, 0, 0]); k.box('#b13a5a', 0.3, 0.32, 0.05, [0, -0.17, 0.11]); }, [-0.2, 0.6, 0.35]);
      const th = thermo(k, [1.6, 0, 0.35], 1.0);
      const mist = haze(k, 26, [-1.8, 1.8], [0.05, 0.3], [-0.7, 0.2], '#eef1f5', 0.3, 0.3);
      const sunG = sun(k, [0, 2, -0.8], 0.22);
      house(k, [1.1, 0, -0.45], 0.45);
      return (p, t) => {
        const h = 6 + p * 12, warm = band(h, 10, 15, 1.5);
        sunG.position.set(lerp(-1.9, 1.9, p), 0.4 + Math.sin(p * Math.PI) * 1.8, -0.8);
        shawl.visible = warm < 0.5; who.mood(0.6 + warm * 0.3); who.arms(warm < 0.5 ? 0.5 : 0.15);
        th.set(0.3 + warm * 0.4); mist(t, 1 - ramp(h, 6.5, 9.5));
      };
    },
  },

  'শীত': {
    ctl: 'রাত কত ঠান্ডা', ends: ['২০ ডিগ্রি', '৮ ডিগ্রি'], start: 0.2,
    say: (p) => p < 0.15 ? 'হালকা শীতের রাত। খেজুর গাছের হাঁড়িতে রস খুব ধীরে জমছে।'
      : p < 0.6 ? 'রাত যত ঠান্ডা, খেজুরের রস তত ভালো ঝরে। ভোরে কুয়াশা জমছে।'
      : 'কনকনে শীতের রাত! হাঁড়ি রসে ভরে উঠেছে, ঘন কুয়াশা। সকালে গুড় আর পিঠা হবে।',
    goals: [
      { ask: 'হাঁড়ি রসে ভরে উঠুক। কেমন রাত লাগবে?', at: [0.75, 1], yes: 'শীতের ঠান্ডা রাতেই খেজুর গাছ থেকে রস সবচেয়ে ভালো ঝরে।' },
      { ask: 'কুয়াশা ছাড়া হালকা শীতের রাত বানাও।', at: [0, 0.12], yes: 'রাত কম ঠান্ডা হলে বাষ্প জমে কুয়াশা হয় না।' },
    ],
    build(k) {
      slab(k, 3.4, 1.4, [0, 0, 0], '#6d8f55');
      palm(k, [-0.6, 0, -0.1], 1.45, 0.02, 0.45); k.rod('#7a5a3a', 0.07, 1.5, [-0.59, 0.75, -0.1]);
      pot(k, [-0.58, 1.12, 0.0], 1.05);
      const drip = k.swarm('#f6e6b4', 4, 0.022, 'drop');
      const jar = k.lathe(glass('#ffffff', 0.3), [[0, 0], [0.18, 0], [0.18, 0.5], [0.17, 0.5], [0.17, 0.02], [0, 0.02]], [0.35, 0, 0.35]); void jar;
      const juice = k.rod(mat('#d9a441', { transparent: true, opacity: 0.85 }), 0.16, 1, [0.35, 0, 0.35]);
      const who = k.person({ shirt: '#5b6a86', scale: 0.6 }, [1.05, 0, 0.2]);
      k.group(() => { k.ring('#7a4a8a', 0.16, 0.065, [0, 0, 0]); k.box('#7a4a8a', 0.36, 0.38, 0.06, [0, -0.2, 0.11]); }, [1.05, 0.6, 0.2]);
      house(k, [0.9, 0, -0.45], 0.5);
      const fog = haze(k, 30, [-1.7, 1.7], [0.05, 0.55], [-0.7, 0.6], '#eef1f5', 0.36, 0.24);
      k.ball(glow('#fff3c8'), 0.14, [1.4, 2.1, -0.6]);
      return (p, t) => {
        const rate = 0.25 + p * 1.6;
        for (let i = 0; i < 4; i++) { const u = (t * rate + i / 4) % 1; drip.put(i, -0.58, 1.62 - u * 0.16, 0.04, 1); }
        drip.done();
        const f = 0.08 + ramp(p, 0.1, 1) * 0.88; juice.scale.y = f * 0.46; juice.position.y = 0.02 + f * 0.23;
        fog(t, ramp(p, 0.2, 0.9)); who.mood(0.6 - p * 0.3); who.arms(0.45);
      };
    },
  },

  'বসন্ত': {
    ctl: 'শীত বিদায়ের পর কত দিন', ends: ['শীতের শেষ', 'বসন্তের মাঝ'], start: 0.3,
    say: (p) => p < 0.15 ? 'শীতের শেষ। শিমুল গাছ পাতা ঝরিয়ে ন্যাড়া, চারপাশ শুকনো।'
      : p < 0.6 ? 'ঋতুরাজ বসন্ত আসছে! ন্যাড়া ডালে লাল শিমুল ফুটছে, কোকিল ডাকছে।'
      : 'বসন্তের মাঝ! গাছভরা লাল ফুল, নতুন কচি পাতা। না গরম, না ঠান্ডা, সবচেয়ে আরামের সময়।',
    goals: [
      { ask: 'শিমুল গাছটা লাল ফুলে ভরিয়ে দাও।', at: [0.7, 1], yes: 'বসন্তে শিমুল আর পলাশের লাল ফুল পাতা গজানোর আগেই ফোটে।' },
      { ask: 'শীতের শেষের ন্যাড়া গাছটা খোঁজো।', at: [0, 0.12], yes: 'শীতে অনেক গাছ পাতা ঝরায়, বসন্তে আবার নতুন পাতা আর ফুল আসে।' },
    ],
    build(k) {
      const g = slab(k, 3.4, 1.4, [0, 0, 0], '#a7a466');
      const bark = '#7b5a44', tips: [number, number, number][] = [];
      k.taper(bark, 0.07, 0.13, 1.7, [-0.3, 0.85, -0.2]);
      for (let tier = 0; tier < 3; tier++) for (let j = 0; j < 3; j++) {
        const y = 0.9 + tier * 0.33, a = j / 3 * TAU + tier, L = 0.65 - tier * 0.15;
        k.rod(bark, 0.025, L, [-0.3 + Math.cos(a) * L / 2, y + 0.06, -0.2 + Math.sin(a) * L / 2], [Math.sin(a) * 1.35, 0, -Math.cos(a) * 1.35]);
        for (let q = 0; q < 6; q++) { const u = 0.35 + q * 0.12; tips.push([-0.3 + Math.cos(a) * L * u, y + 0.06 + u * 0.12 + 0.04, -0.2 + Math.sin(a) * L * u]); }
      }
      const flowers = k.swarm('#e23b2e', tips.length, 0.05, 'ball', { emissive: '#7a1008', emissiveIntensity: 0.25 });
      const leaves = k.swarm('#8fd14f', tips.length, 0.045, 'box');
      const kokil = k.group(() => { k.ball('#1b1d24', 0.07).scale.set(1.4, 1, 1); k.ball('#1b1d24', 0.045, [0.09, 0.04, 0]); k.ball('#d22', 0.012, [0.12, 0.05, 0.03]); k.box('#1b1d24', 0.14, 0.03, 0.05, [-0.13, -0.01, 0], [0, 0, 0.3]); }, [0.25, 1.32, -0.2]);
      const coo = k.text('কুহু!', 0.24, [0.6, 1.62, -0.1], '#ffe08a');
      const kid = k.person({ shirt: '#f2c230', long: true, scale: 0.55 }, [0.95, 0, 0.35]);
      return (p, t) => {
        const fl = ramp(p, 0.12, 0.6), lf = ramp(p, 0.55, 1);
        for (let i = 0; i < tips.length; i++) { const q = tips[i]!; flowers.put(i, q[0], q[1], q[2], rnd(i) < fl ? 0.8 + rnd(i, 2) * 0.5 : 0); leaves.put(i, q[0] + 0.04, q[1] - 0.03, q[2] + 0.03, rnd(i, 3) < lf ? 0.9 : 0); }
        flowers.done(); leaves.done();
        g.color.copy(mixc('#a7a466', '#6fae4a', ramp(p, 0.3, 1)));
        kokil.visible = p > 0.15; coo.visible = p > 0.15 && (t % 2.4) < 1.2; kokil.rotation.z = Math.sin(t * 3) * 0.05;
        kid.mood(0.4 + p * 0.6); kid.arms(0.1 + fl * 0.9, 0.1);
      };
    },
  },

  'বৈশাখ': {
    ctl: 'পহেলা বৈশাখের দিন কতটা গড়াল', ends: ['ভোর', 'বিকেল'], start: 0.4,
    say: (p) => p < 0.15 ? 'নতুন বছরের প্রথম ভোর! বটগাছের নিচে গান গেয়ে নতুন বছরকে স্বাগত জানানো হচ্ছে।'
      : p < 0.6 ? 'বৈশাখী মেলা জমছে: নাগরদোলা ঘুরছে, মাটির খেলনা, বাঁশি আর মুড়ি-মুড়কির দোকান।'
      : 'মেলা জমজমাট! বাংলা বছরের প্রথম মাস বৈশাখ, এই দিনেই নতুন বছর শুরু হয়।',
    goals: [
      { ask: 'নতুন বছরের প্রথম গানটা কখন হয়?', at: [0, 0.12], yes: 'পহেলা বৈশাখের ভোরে গানে গানে নতুন বছরকে বরণ করা হয়।' },
      { ask: 'মেলা সবচেয়ে জমজমাট করো।', at: [0.8, 1], yes: 'দিন গড়ালে দূর-দূরান্ত থেকে মানুষ মেলায় আসে।' },
    ],
    build(k) {
      slab(k, 3.8, 1.6, [0, 0, 0], '#9cbf5f');
      k.group(() => { k.taper('#7a5f48', 0.16, 0.24, 1.0, [0, 0.5, 0]); for (const [x, y, z, r] of [[0, 1.2, 0, 0.5], [0.45, 1.05, 0.05, 0.38], [-0.45, 1.08, -0.05, 0.4], [0.1, 1.45, -0.1, 0.36]] as const) k.ico(mat('#2f7a35', { flatShading: true }), r, [x, y, z], 1); for (let i = 0; i < 7; i++) k.rod('#8a6f56', 0.012, 0.75, [-0.6 + i * 0.2, 0.42, 0.15 + rnd(i) * 0.15]); }, [-1.35, 0, -0.35]);
      const singers = [0, 1, 2].map((i) => pawn(k, [-1.4 + i * 0.25, 0, 0.25], 0.8, i % 2 ? '#e5484d' : '#ffffff'));
      const stall = (x: number, c: string) => k.group(() => { k.box('#c79a63', 0.55, 0.3, 0.35, [0, 0.15, 0]); for (const sx of [-0.25, 0.25]) k.rod('#6b4428', 0.015, 0.6, [sx, 0.3, -0.15]); k.box(c, 0.65, 0.04, 0.45, [0, 0.62, 0], [0.25, 0, 0]); k.ball('#ffd24a', 0.05, [-0.1, 0.36, 0.1]); k.ball('#e5484d', 0.05, [0.1, 0.36, 0.1]); }, [x, 0, -0.45]);
      stall(0.0, '#e5484d'); stall(0.75, '#f2c230');
      const wheel = k.group(() => { k.ring('#d9dee8', 0.55, 0.025, [0, 0, 0], [0, 0, 0]); for (let i = 0; i < 6; i++) k.box('#d9dee8', 0.02, 1.1, 0.02, [0, 0, 0], [0, 0, i / 6 * Math.PI]); }, [1.45, 0.85, -0.55]);
      for (const s of [-1, 1]) k.rod('#8a94a6', 0.03, 0.95, [1.45 + s * 0.25, 0.42, -0.55], [0, 0, s * 0.28]);
      const cars = [0, 1, 2, 3, 4, 5].map((i) => k.box(['#e5484d', '#3f8fd0', '#f2c230'][i % 3]!, 0.16, 0.12, 0.14, [0, 0, -0.45]));
      const crowd = Array.from({ length: 14 }, (_, i) => pawn(k, [-0.6 + rnd(i) * 2.4, 0, -0.05 + rnd(i, 2) * 0.7], 0.75, ['#e5484d', '#ffffff', '#f2c230', '#2fa08c'][i % 4]!));
      const balloons = k.swarm('#ff6b8a', 6, 0.06, 'ball');
      k.tile('শুভ নববর্ষ', 0.9, 0.26, [0.35, 1.05, -0.5], '#e5484d', '#ffffff', 0.04);
      return (p, t, dt) => {
        void dt;
        singers.forEach((s) => { s.visible = p < 0.3; s.position.y = Math.sin(t * 3) * 0.01; });
        const n = Math.round(ramp(p, 0.1, 0.95) * 14); crowd.forEach((c, i) => { c.visible = i < n; c.position.y = Math.abs(Math.sin(t * 4 + i)) * 0.03; });
        const spin = ramp(p, 0.15, 0.4); wheel.rotation.z = t * 0.6 * spin;
        cars.forEach((c, i) => { const a = wheel.rotation.z + i / 6 * TAU; c.position.set(1.45 + Math.cos(a) * 0.55, 0.85 + Math.sin(a) * 0.55 - 0.08, -0.45); });
        for (let i = 0; i < 6; i++) balloons.put(i, -0.5 + i * 0.35, 1.0 + Math.sin(t * 1.5 + i) * 0.05, 0.4, i < n / 2 ? 1 : 0);
        balloons.done();
      };
    },
  },

  'জ্যৈষ্ঠ': {
    ctl: 'কত গরম পড়ছে', ends: ['হালকা গরম', 'তীব্র গরম'], start: 0.2,
    say: (p) => p < 0.25 ? 'গরম কম, তাই আম-কাঁঠাল এখনো সবুজ আর কাঁচা।'
      : p < 0.7 ? 'জ্যৈষ্ঠের গরমে ফল তাড়াতাড়ি পাকছে। আম হলুদ হচ্ছে, লিচু লাল।'
      : 'তীব্র গরমে সব ফল পেকে টসটসে! ঝুড়ি ভরা আম, কাঁঠাল, লিচু। তাই জ্যৈষ্ঠকে বলে মধুমাস।',
    goals: [
      { ask: 'মধুমাসের সব ফল পাকিয়ে ঝুড়ি ভরাও।', at: [0.8, 1], yes: 'তাপমাত্রা যত বেশি, ফল তত দ্রুত পাকে।' },
      { ask: 'আমগুলো কাঁচা থাকুক, তাপ কমাও।', at: [0, 0.12], yes: 'কম তাপে পাকার কাজ ধীরে চলে।' },
    ],
    build(k) {
      slab(k, 3.4, 1.4, [0, 0, 0], '#8fb05a');
      tree(k, [-0.75, 0, -0.2], 1.7, '#2f7d32');
      const N = 12, at: [number, number, number][] = [];
      for (let i = 0; i < N; i++) { const a = i / N * TAU; at.push([-0.75 + Math.cos(a) * 0.62, 0.78 + rnd(i) * 0.3, -0.2 + Math.sin(a) * 0.3 + 0.38]); }
      const mango = k.swarm('#6fae3a', N, 0.085, 'ball');
      const jack = [k.ico('#6f9a3a', 0.16, [-0.62, 0.45, -0.05], 1), k.ico('#6f9a3a', 0.13, [-0.88, 0.6, -0.08], 1)];
      jack.forEach((j) => j.scale.set(0.8, 1.2, 0.8));
      const lychee = k.swarm('#8fbf4a', 9, 0.04, 'ball'); for (let i = 0; i < 9; i++) lychee.put(i, 0.55 + (i % 3) * 0.07, 0.42 - Math.floor(i / 3) * 0.06, 0.25, 1); lychee.done();
      k.box('#6b4428', 0.03, 0.4, 0.03, [0.62, 0.55, 0.25]);
      k.lathe('#a0783c', [[0, 0], [0.3, 0], [0.38, 0.25], [0.36, 0.25], [0.28, 0.02], [0, 0.02]], [0.55, 0, 0.35]);
      const basket = k.swarm('#f2b233', 14, 0.06, 'ball');
      const sunG = sun(k, [1.3, 2.1, -0.5], 0.24); const th = thermo(k, [1.45, 0, 0.1], 1.0);
      const kid = k.person({ shirt: '#2fa08c', scale: 0.5 }, [1.05, 0, 0.4]);
      return (p, t) => {
        const r = ramp(p, 0.2, 0.85);
        for (let i = 0; i < N; i++) { const q = at[i]!, fallen = i < 5 && r > 0.6 + i * 0.07; mango.put(i, q[0], q[1] + Math.sin(t + i) * 0.01, q[2], fallen ? 0 : 1); mango.tint(i, mixc('#6fae3a', '#f2a823', clamp(r * 1.2 - rnd(i) * 0.2))); }
        mango.done(); jack.forEach((j) => (j.material as unknown as { color: { copy(c: unknown): void } }).color.copy(mixc('#6f9a3a', '#c9b13a', r)));
        (lychee.mesh.material as unknown as { color: { copy(c: unknown): void } }).color.copy(mixc('#8fbf4a', '#d8332e', r));
        for (let i = 0; i < 14; i++) basket.put(i, 0.55 + Math.cos(i * 2.4) * 0.15 * (i % 3) / 2, 0.1 + Math.floor(i / 5) * 0.06, 0.35 + Math.sin(i * 2.4) * 0.12, i < r * 14 ? 1 : 0);
        basket.done(); sunG.scale.setScalar(0.8 + p * 0.5); th.set(0.4 + p * 0.55); kid.mood(r > 0.6 ? 1 : 0.3); kid.arms(r > 0.6 ? 1.6 : 0.1);
      };
    },
  },

  'আষাঢ়': {
    ctl: 'জমিতে কত বৃষ্টির পানি', ends: ['শুকনো', 'পানি জমেছে'], start: 0.3,
    say: (p) => p < 0.2 ? 'বর্ষা নামেনি, জমি শুকনো আর ফাটা। ধানের চারা রোপণ করা যাচ্ছে না।'
      : p < 0.6 ? 'আষাঢ়ের প্রথম বৃষ্টিতে জমিতে পানি জমছে। কৃষক চারা রোপণ শুরু করেছেন।'
      : 'জমি পানিতে ভরা! সারি সারি ধানের চারা রোপণ হয়ে গেছে। আকাশ কালো মেঘে ঢাকা।',
    goals: [
      { ask: 'পুরো জমিতে চারা রোপণ করার মতো পানি জমাও।', at: [0.75, 1], yes: 'ধানের চারা কাদা-পানিতে ভালো বাড়ে, তাই আষাঢ়ের বৃষ্টিতেই রোপণ শুরু হয়।' },
      { ask: 'শুকনো জমি: চারা লাগানো যায় কি? দেখো।', at: [0, 0.15], yes: 'পানি না জমলে চারার শিকড় বসে না, তাই কৃষক বৃষ্টির অপেক্ষা করেন।' },
    ],
    build(k) {
      const soil = slab(k, 3.6, 1.6, [0, 0, 0], '#9a7a4c', COL.soil);
      for (const x of [-1.8, 0, 1.8]) k.box('#7aa04e', 0.1, 0.1, 1.6, [x, 0.05, 0]); for (const z of [-0.8, 0, 0.8]) k.box('#7aa04e', 3.6, 0.1, 0.1, [0, 0.05, z]);
      const w = k.box(waterMat('#6aa6c9', 0.7), 3.5, 1, 1.5, [0, 0, 0]);
      const seed = clumps(k, 60, [-1.7, 1.7], [-0.7, 0.7], 0, '#5fbf3a', 0.06);
      const farmer = k.person({ shirt: '#e8e2cf', lower: '#3c5a8a', scale: 0.55 }, [0.6, 0, 0.35]); farmer.rotation.x = 0.8;
      k.group(() => { for (let i = 0; i < 6; i++) k.cone('#5fbf3a', 0.03, 0.14, [rnd(i) * 0.1, 0.07, rnd(i, 2) * 0.1]); }, [1.0, 0.05, 0.55]);
      const sky = [cloud(k, [-0.8, 2.1, -0.3], 1.0, '#4d5563'), cloud(k, [0.8, 2.2, -0.2], 1.1, '#4d5563')];
      const drops = rain(k, 110, [-1.7, 1.7], [-0.7, 0.7], 1.9, 0.05);
      return (p, t) => {
        const lv = ramp(p, 0.15, 0.7); w.scale.y = Math.max(0.001, lv * 0.09); w.position.y = 0.0 + lv * 0.045; w.visible = lv > 0.02;
        soil.color.copy(mixc('#b49563', '#5e4630', ramp(p, 0.1, 0.5)));
        const n = Math.round(ramp(p, 0.25, 0.9) * 60); seed.set(0.9, n);
        farmer.position.x = lerp(1.4, -1.3, ramp(p, 0.25, 0.9)); farmer.position.y = Math.sin(t * 3) * 0.01; farmer.arms(1.0 + Math.sin(t * 3) * 0.3, 0.7);
        sky.forEach((c, i) => { c.scale.setScalar(Math.max(0.01, 0.5 + p * 0.6)); c.position.x = (i ? 0.8 : -0.8) + Math.sin(t * 0.3 + i) * 0.1; });
        drops(t, ramp(p, 0.1, 0.6), 0, 3.2);
      };
    },
  },

  'শ্রাবণ': {
    ctl: 'শ্রাবণে কত বৃষ্টি', ends: ['কম', 'অবিরাম'], start: 0.3, tap: 'বাইচ শুরু',
    say: (p) => p < 0.2 ? 'বৃষ্টি কম, নদীতে পানি নিচে। ঘাটের সব সিঁড়ি বেরিয়ে আছে।'
      : p < 0.65 ? 'অবিরাম বৃষ্টিতে নদী ফুলছে। ঘাটের সিঁড়ি একটা একটা করে ডুবছে।'
      : 'নদী টইটম্বুর! গভীর পানিতে লম্বা নৌকা নিয়ে শুরু হলো নৌকাবাইচ।',
    goals: [
      { ask: 'নৌকাবাইচ শুরু করার মতো নদী ভরাও।', at: [0.7, 1], yes: 'শ্রাবণে সবচেয়ে বেশি বৃষ্টি, নদীতে তখন পানিও সবচেয়ে বেশি।' },
      { ask: 'ঘাটের সব সিঁড়ি পানির উপরে বের করে আনো।', at: [0, 0.12], yes: 'বৃষ্টি কম হলে নদীর পানি নেমে যায়।' },
    ],
    build(k) {
      slab(k, 3.8, 0.8, [0, 0, -0.75], '#6fa64c');
      k.box(COL.mud, 3.8, 0.12, 1.4, [0, -0.93, 0.35]);
      for (let i = 0; i < 6; i++) k.box('#b9a58a', 0.9, 0.08, 0.2, [-1.1, -0.04 - i * 0.08, -0.25 + i * 0.16]);
      const river = k.box(waterMat(COL.water, 0.82), 3.8, 1, 1.4, [0, 0, 0.35]);
      const fans = [0, 1, 2, 3].map((i) => pawn(k, [-0.3 + i * 0.5, 0, -0.75], 0.8, ['#e5484d', '#f2c230', '#ffffff', '#3f8fd0'][i]!));
      const racer = (z: number, c: string) => { const g = k.group(() => { k.shape(c, [[-0.75, 0.1], [-0.6, 0], [0.6, 0], [0.75, 0.12], [0.6, 0.06], [-0.6, 0.06]], 0.16); for (let i = 0; i < 6; i++) pawn(k, [-0.45 + i * 0.18, 0.04, 0], 0.4, '#ffffff'); }, [0, 0, z]); return g; };
      const boats = [racer(0.2, '#c0392b'), racer(0.65, '#2c6fbf')];
      const drops = rain(k, 110, [-1.8, 1.8], [-0.9, 1.0], 2.0, -0.3);
      let s = 0;
      return {
        update(p, t, dt) {
          const lv = lerp(-0.5, -0.04, ramp(p, 0, 0.85)); river.scale.y = lv + 0.85; river.position.y = -0.85 + (lv + 0.85) / 2;
          drops(t, 0.15 + p * 0.85, 0, 3.4);
          const go = ramp(p, 0.65, 0.75); s += dt * go;
          boats.forEach((b, i) => { b.visible = go > 0.01; b.position.y = lv; b.position.x = ((s * (0.45 + i * 0.06) + i * 0.4) % 2.6) - 1.3; b.children.slice(1).forEach((r, j) => { r.rotation.z = Math.sin(t * 8 + j) * 0.25; }); });
          fans.forEach((f, i) => { f.position.y = go > 0 ? Math.abs(Math.sin(t * 5 + i)) * 0.05 : 0; });
        },
        poke() { s = 0; },
      };
    },
  },

  'ভাদ্র': {
    ctl: 'বাতাসে কত জলীয় বাষ্প', ends: ['শুকনো', 'ভাপসা ভেজা'], start: 0.4,
    say: (p) => p < 0.2 ? 'বাতাস শুকনো। গায়ের ঘাম তাড়াতাড়ি বাষ্প হয়ে শরীর জুড়ায়।'
      : p < 0.65 ? 'বাতাসে বাষ্প বাড়ছে, ঘাম আর সহজে শুকাচ্ছে না। গরম বেশি লাগছে।'
      : 'থার্মোমিটার একই, তবু ভাপসা গরম! ঘাম গায়েই জমে থাকে। একেই বলে ভাদুরে গরম।',
    goals: [
      { ask: 'থার্মোমিটার না বদলে সবচেয়ে অস্বস্তির গরম বানাও।', at: [0.8, 1], yes: 'বাতাস ভেজা থাকলে ঘাম শুকায় না, শরীর ঠান্ডা হতে পারে না।' },
      { ask: 'ঘাম তাড়াতাড়ি শুকায়, এমন বাতাস দাও।', at: [0, 0.15], yes: 'শুকনো বাতাস ঘামের পানি তাড়াতাড়ি টেনে নেয়, তাতেই শরীর জুড়ায়।' },
    ],
    build(k) {
      slab(k, 3.4, 1.4, [0, 0, 0], '#7fae52');
      k.model('talPalm', 1.7, [1.05, 0, -0.35]);
      const fruit = k.swarm('#2a2320', 4, 0.075, 'ball'); for (let i = 0; i < 4; i++) fruit.put(i, 0.8 + i * 0.16, 0.07, 0.15 + rnd(i) * 0.15, 1); fruit.done();
      const who = k.person({ shirt: '#f0f0f0', scale: 0.7 }, [-0.45, 0, 0.2]);
      const sweat = k.swarm('#bfe6ff', 18, 0.025, 'ball', { roughness: 0.05 });
      const vap = k.swarm('#e6f4ff', 20, 0.03, 'ball', { transparent: true, opacity: 0.6 });
      const th = thermo(k, [-1.5, 0, 0.1], 1.1); th.set(0.72); k.text('৩২°', 0.26, [-1.5, 1.45, 0.1], '#ffd2c2');
      const feel = k.bar('#ff7a5c', 0.28, 1.3, [0.25, 0, 0.35], 'যেমন লাগে');
      const hz = haze(k, 30, [-1.7, 1.7], [0.2, 1.5], [-0.6, 0.2], '#e9f1f7', 0.25, 0.1);
      return (p, t) => {
        for (let i = 0; i < 18; i++) { const a = rnd(i) * TAU, y = 0.55 + rnd(i, 2) * 0.5; sweat.put(i, -0.45 + Math.cos(a) * 0.16, y + (i < 6 ? 0.42 : 0), 0.2 + Math.abs(Math.sin(a)) * 0.13 + 0.03, rnd(i, 3) < 0.15 + p * 0.85 ? 1 : 0); }
        sweat.done();
        for (let i = 0; i < 20; i++) { const u = (t * 0.6 + rnd(i)) % 1; vap.put(i, -0.45 + (rnd(i, 4) - 0.5) * 0.5, 0.7 + u * 1.1, 0.25, (1 - p) * (1 - u) * 1.3); }
        vap.done(); feel.set(0.45 + p * 0.5); hz(t, p); who.mood(0.7 - p * 1.3); who.arms(p > 0.6 ? 0.6 : 0.1);
      };
    },
  },

  'আশ্বিন': {
    ctl: 'বাতাসে বাষ্প আর ধুলো', ends: ['অনেক', 'খুব কম'], start: 0.2,
    say: (p) => p < 0.25 ? 'বাতাস বাষ্প আর ধুলোয় ঘোলা। রাতের আকাশে হাতে গোনা কয়েকটা তারা।'
      : p < 0.7 ? 'বাতাস পরিষ্কার হচ্ছে, একে একে আরও তারা ফুটে উঠছে।'
      : 'আশ্বিনের রাত! বাতাসে বাষ্প কম, আকাশ ঝকঝকে, তাই অগুনতি তারা দেখা যায়।',
    goals: [
      { ask: 'সবচেয়ে বেশি তারা দেখা যায় এমন আকাশ বানাও।', at: [0.8, 1], yes: 'বাতাসে বাষ্প আর ধুলো কম থাকলে দূরের ক্ষীণ তারার আলোও চোখে পৌঁছায়।' },
      { ask: 'বর্ষার মতো ঘোলা আকাশ ফিরিয়ে আনো।', at: [0, 0.12], yes: 'ভেজা ঘোলা বাতাস তারার আলো আটকে দেয়।' },
    ],
    eye: 8,
    build(k) {
      slab(k, 3.6, 1.2, [0, 0, -0.2], '#2f4a35', '#3b2a1e');
      k.box(waterMat('#1d3a5a', 0.9), 3.6, 0.2, 0.6, [0, -0.12, 0.6]);
      const stemM = mat('#7d8a62'); const plume = k.swarm('#e9eef5', 16, 0.05, 'drop');
      for (let i = 0; i < 16; i++) { const x = -1.6 + rnd(i) * 3.2, h = 0.5 + rnd(i, 2) * 0.3, z = -0.1 + rnd(i, 3) * 0.2; k.rod(stemM, 0.008, h, [x, h / 2, z]); plume.put(i, x, h + 0.06, z, 1); }
      plume.done();
      const kid = k.person({ shirt: '#3f8fd0', scale: 0.55 }, [-0.4, 0, 0.1]); kid.head.rotation.x = -0.5; kid.arms(0.1, 2.0);
      const stars = k.swarm('#ffffff', 90, 0.022, 'ball'); stars.mesh.material = glow('#ffffff');
      k.ball(glow('#fff3c8'), 0.16, [1.3, 2.3, -0.7]);
      const hz = haze(k, 44, [-1.8, 1.8], [0.9, 2.5], [-0.9, -0.6], '#8a8f9c', 0.3, 0.2);
      return (p, t) => {
        const clear = ramp(p, 0.05, 1);
        for (let i = 0; i < 90; i++) { const bright = rnd(i, 4); const on = bright > 1 - (0.12 + clear * 0.88); stars.put(i, -1.8 + rnd(i, 5) * 3.6, 0.95 + rnd(i, 6) * 1.6, -0.85, on ? (0.5 + bright) * (0.75 + 0.25 * Math.sin(t * 3 + i)) : 0); }
        stars.done(); hz(t, 1 - clear);
      };
    },
  },

  'কার্তিক': {
    ctl: 'কার্তিকের কোন দিন', ends: ['মাসের শুরু', 'মাসের শেষ'], start: 0.1,
    say: (p) => { const m = Math.round(lerp(11 * 60 + 36, 11 * 60 + 3, p)); return `ঢাকায় দিন প্রায় ${num(Math.floor(m / 60))} ঘণ্টা ${num(m % 60)} মিনিট। সূর্যের পথ নিচু হচ্ছে, রাত লম্বা হচ্ছে, ধান পাকছে।`; },
    goals: [
      { ask: 'কার্তিকের সবচেয়ে ছোট দিনটা খোঁজো।', at: [0.9, 1], yes: 'কার্তিকে উত্তর গোলার্ধে রোদ রোজ একটু কম সময় পড়ে, তাই দিন ছোট হতে থাকে।' },
      { ask: 'মাসের প্রথম দিনে দিন কত লম্বা ছিল?', at: [0, 0.06], yes: 'মাসের শুরুতে দিন একটু বড়, শেষে ছোট। রাত ক্রমে লম্বা হয়।' },
    ],
    build(k) {
      slab(k, 3.6, 1.2, [0, 0, 0], '#7da552');
      const field = clumps(k, 50, [-1.7, 0.4], [-0.5, 0.5], 0, '#8fbf3a', 0.045);
      house(k, [1.0, 0, -0.2], 0.55); tree(k, [1.5, 0, 0.2], 0.6);
      const arc = k.tube(glow('#ffe08a', 0.55), [[-1.7, 0, -0.6], [0, 2, -0.6], [1.7, 0, -0.6]], 0.015);
      const sunB = sun(k, [0, 2, -0.6], 0.18);
      const dayBar = k.box(glow('#ffd24a'), 1, 0.12, 0.05, [0, 2.55, 0]), nightBar = k.box(glow('#33406b'), 1, 0.12, 0.05, [0, 2.55, 0]);
      k.text('দিন', 0.22, [-0.9, 2.78, 0], '#ffe08a'); k.text('রাত', 0.22, [0.9, 2.78, 0], '#b9c3ff');
      let s = 0;
      return (p, t, dt) => {
        const hours = lerp(11.6, 11.05, p), half = lerp(1.75, 1.55, p), top = lerp(2.0, 1.75, p), W = 3;
        const pts: [number, number, number][] = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([lerp(-half, half, u), Math.sin(u * Math.PI) * top, -0.6]); }
        k.bend(arc, pts, 0.015);
        s = (s + (dt || 0) * 0.25) % 1; sunB.position.set(lerp(-half, half, s), Math.sin(s * Math.PI) * top, -0.6);
        const dw = W * hours / 24; dayBar.scale.x = dw; dayBar.position.x = -W / 2 + dw / 2; nightBar.scale.x = W - dw; nightBar.position.x = -W / 2 + dw + (W - dw) / 2;
        field.m.color.copy(mixc('#8fbf3a', '#c9b13a', ramp(p, 0.3, 1)));
        void t;
      };
    },
  },

  'অগ্রহায়ণ': {
    ctl: 'কত ধান কাটা হলো', ends: ['একটুও না', 'সব'], start: 0.1,
    say: (p) => p < 0.2 ? 'আমন ধান পেকে সোনালি। কাস্তে হাতে কৃষক মাঠে নামলেন।'
      : p < 0.75 ? 'ধান কাটা চলছে, আঁটি বেঁধে উঠানে আনা হচ্ছে। গোলা ভরছে।'
      : 'গোলা ভরা নতুন ধান! নতুন চালের পিঠা-পায়েসে নবান্ন উৎসব।',
    goals: [
      { ask: 'গোলা ভরে নবান্ন উৎসব শুরু করো।', at: [0.9, 1], yes: 'অগ্রহায়ণে আমন ধান ঘরে ওঠে, নতুন চালেই নবান্ন হয়।' },
      { ask: 'গোলা আধাআধি ভরাও।', at: [0.42, 0.62], yes: 'যতটুকু ধান কাটা হয়, ততটুকুই গোলায় ওঠে।' },
    ],
    build(k) {
      slab(k, 3.8, 1.4, [0, 0, 0], '#a89a4e');
      const field = clumps(k, 72, [-1.8, 0.3], [-0.6, 0.6], 0, COL.gold, 0.05);
      clumps(k, 72, [-1.8, 0.3], [-0.6, 0.6], 0, '#8a7a3a', 0.018);
      const farmer = k.person({ shirt: '#e8e2cf', lower: '#3c5a8a', scale: 0.55 }, [0, 0, 0.3]); farmer.rotation.x = 0.4;
      const gola = k.group(() => { k.lathe(mat('#b99560', { transparent: true, opacity: 0.55, depthWrite: false }), [[0.32, 0], [0.36, 0.6], [0.34, 0.6], [0.3, 0.02], [0, 0.02]]); k.cone('#c9a15a', 0.5, 0.35, [0, 0.95, 0]); k.rod('#6b4428', 0.02, 0.3, [0, 0.72, 0]); }, [1.2, 0.05, -0.2]);
      void gola; const grain = k.rod(COL.gold, 0.29, 1, [1.2, 0.05, -0.2]);
      const sheaves = k.swarm('#d9b33a', 10, 0.06, 'box');
      const feast = k.group(() => { k.disc(mat('#e9edf2'), 0.28, [0, 0.03, 0]); for (let i = 0; i < 6; i++) k.ball('#f5deb3', 0.06, [Math.cos(i) * 0.15, 0.08, Math.sin(i) * 0.15]).scale.y = 0.6; pawn(k, [-0.4, 0, 0], 0.9, '#e5484d'); pawn(k, [0.4, 0, -0.1], 0.9, '#3f8fd0'); }, [0.9, 0, 0.45]);
      return (p, t) => {
        const cut = ramp(p, 0.05, 0.85), n = Math.round(72 * (1 - cut));
        field.set(1.2, n);
        farmer.position.x = lerp(-1.6, 0.35, cut); farmer.arms(0.9 + Math.sin(t * 5) * 0.4, 0.5);
        const f = Math.max(0.02, cut); grain.scale.y = f * 0.55; grain.position.y = 0.06 + f * 0.275;
        for (let i = 0; i < 10; i++) sheaves.put(i, 0.55 + (i % 5) * 0.09, 0.06 + Math.floor(i / 5) * 0.1, -0.55, i < cut * 12 ? 1 : 0);
        sheaves.done(); feast.visible = p > 0.85;
      };
    },
  },

  'পৌষ': {
    ctl: 'বাতাস কত জোরে বইছে', ends: ['একদম থেমে', 'জোরালো'], start: 0.1,
    say: (p) => p < 0.15 ? 'বাতাস নেই, ঘুড়ি ছাদেই পড়ে আছে। পৌষে দিন সবচেয়ে ছোট, তাড়াতাড়ি ওড়াতে হবে!'
      : p < 0.6 ? 'হালকা বাতাসে ঘুড়ি দুলতে দুলতে উঠছে। বাতাস ঘুড়ির নিচে ঠেলা দেয়।'
      : 'জোরালো বাতাসে সব ঘুড়ি আকাশে! পৌষ সংক্রান্তিতে ছাদে ছাদে ঘুড়ির উৎসব।',
    goals: [
      { ask: 'সব ঘুড়ি আকাশের অনেক উপরে তোলো।', at: [0.65, 1], yes: 'বাতাস ঘুড়ির তলায় ঠেলা দিয়ে উপরে তোলে। বাতাস যত জোরালো, ঘুড়ি তত উঁচুতে।' },
      { ask: 'বাতাস না থাকলে ঘুড়ির কী হয়? দেখো।', at: [0, 0.06], yes: 'ঠেলার বাতাস না পেলে ঘুড়ি আর ভেসে থাকতে পারে না।' },
    ],
    build(k) {
      const roofs = [[-1.2, 0.9, 1.0], [0.1, 0.7, 1.1], [1.3, 1.05, 0.9]] as const;
      roofs.forEach(([x, h, w], i) => { k.box(['#d8c3a5', '#c9a98a', '#e2d2b5'][i]!, w, h, 1.0, [x, h / 2, 0]); k.box('#b89b7a', w, 0.1, 0.06, [x, h + 0.05, 0.47]); for (let j = 0; j < 2; j++) k.box('#4a5a7a', 0.16, 0.2, 0.02, [x - 0.2 + j * 0.4, h * 0.5, 0.51]); });
      const flyers = [k.person({ shirt: '#e5484d', scale: 0.4 }, [-1.2, 0.9, 0.1]), k.person({ shirt: '#2fa08c', scale: 0.4 }, [1.3, 1.05, 0.1])];
      const third = pawn(k, [0.1, 0.7, 0.1], 1.0, '#f2c230');
      const hands: [number, number, number][] = [[-1.05, 1.42, 0.1], [1.45, 1.57, 0.1], [0.18, 1.08, 0.1]];
      const cols = ['#e5484d', '#3f8fd0', '#f2c230'];
      const kites = cols.map((c) => k.group(() => { k.shape(c, [[0, 0.22], [0.15, 0], [0, -0.22], [-0.15, 0]], 0.015); k.box('#ffffff', 0.004, 0.44, 0.02); k.tube(c, [[0, -0.22, 0], [0.04, -0.35, 0], [-0.03, -0.5, 0]], 0.008); }));
      const strings = cols.map(() => k.rod('#f2f2f2', 0.004, 1, [0, 0, 0]));
      const a = new Vector3(), b = new Vector3(), d = new Vector3();
      return (p, t) => {
        const lift = ramp(p, 0.05, 0.9);
        kites.forEach((kt, i) => {
          const h = hands[i]!, ang = 0.2 + lift * 0.9 + Math.sin(t * 1.7 + i) * 0.08 * (0.3 + lift), L = 0.3 + lift * (1.6 + i * 0.25);
          const x = h[0] - Math.cos(ang) * L * (i === 1 ? 1 : -1) * 0.6, y = p < 0.05 ? [0.92, 1.07, 0.72][i]! : h[1] + Math.sin(ang) * L;
          kt.position.set(x, y, -0.3 - i * 0.1); kt.rotation.z = p < 0.05 ? Math.PI / 2.2 : Math.sin(t * 2.3 + i) * 0.2 * (0.4 + lift);
          a.set(...h); b.copy(kt.position); d.subVectors(b, a); const s = strings[i]!; s.position.copy(a).addScaledVector(d, 0.5); s.scale.y = d.length(); s.quaternion.setFromUnitVectors(UP, d.normalize()); s.visible = p >= 0.05;
        });
        flyers.forEach((f, i) => { f.arms(0.2, p < 0.05 ? 0.2 : 1.4); f.mood(lift > 0.5 ? 1 : 0.2); void i; }); third.position.y = 0.7 + (lift > 0.5 ? Math.abs(Math.sin(t * 5)) * 0.04 : 0);
      };
    },
  },

  'মাঘ': {
    ctl: 'সবচেয়ে ছোট দিনের পর কত সপ্তাহ', ends: ['পৌষের মাঝ', 'ফাল্গুন'], start: 0,
    say: (p) => {
      const w = p * 8, gain = 0.45 + 0.09 * w;
      return w < 0.5 ? 'সবচেয়ে ছোট দিন পেরোল, কিন্তু শীত এখনো বাড়ছে! দিনে যত তাপ আসে, রাতে হারায় তার বেশি।'
        : gain < 0.76 ? 'দিন একটু বড় হচ্ছে, তবু হারানো তাপ বেশি। তাই মাটি আর বাতাস আরও ঠান্ডা হচ্ছে।'
        : gain < 0.86 ? 'মাঘের শীত বাঘের গায়! পাওয়া আর হারানো তাপ এখন প্রায় সমান: এটাই সবচেয়ে ঠান্ডা সময়।'
        : 'এবার দিনের রোদে পাওয়া তাপ হারানো তাপকে ছাড়িয়ে গেল। শীত বিদায় নিচ্ছে, ফাল্গুন আসছে।';
    },
    goals: [
      { ask: 'মাঘের সবচেয়ে কনকনে শীতের সময়টা খোঁজো।', at: [0.42, 0.58], yes: 'যতক্ষণ হারানো তাপ বেশি, ততক্ষণ ঠান্ডা বাড়ে। দুটো সমান হলেই শীত সবচেয়ে বেশি।' },
      { ask: 'যখন পাওয়া তাপ হারানো তাপকে ছাড়ায়, সেই সময়টা দেখো।', at: [0.85, 1], yes: 'পাওয়া তাপ বেশি হলে মাটি আবার গরম হতে থাকে।' },
    ],
    build(k) {
      slab(k, 3.4, 1.4, [0, 0, 0], '#5f7a4c', COL.soilDark);
      house(k, [-1.0, 0, -0.35], 0.6);
      k.group(() => { for (let i = 0; i < 3; i++) k.rod('#5a3a22', 0.04, 0.5, [0, 0.04, 0], [Math.PI / 2, i * 1.05, 0]); }, [0.1, 0, 0.25]);
      const flame = k.cone(glow('#ff9a3c'), 0.2, 0.55, [0.1, 0.3, 0.25]); const flame2 = k.cone(glow('#ffe08a'), 0.1, 0.3, [0.1, 0.2, 0.3]);
      const p1 = k.person({ shirt: '#7a4a8a', scale: 0.5 }, [-0.4, 0, 0.3], 0.9), p2 = k.person({ shirt: '#5b6a86', scale: 0.45 }, [0.55, 0, 0.45], -1);
      const fog = haze(k, 26, [-1.6, 1.0], [0.05, 0.5], [-0.6, 0.5], '#dfe5ec', 0.3, 0.2);
      const gain = k.bar('#ffd24a', 0.26, 1.3, [1.05, 0, 0.1], 'পাওয়া'), loss = k.bar('#6fb8ff', 0.26, 1.3, [1.65, 0, 0.1], 'হারানো'); k.text('তাপ', 0.24, [1.35, 1.55, 0.1]);
      const th = thermo(k, [-1.55, 0, 0.25], 1.1, '#7fc4ff');
      const coldest = k.text('সবচেয়ে ঠান্ডা', 0.24, [-1.55, 1.5, 0.25], '#bfe6ff');
      return (p, t) => {
        const w = p * 8, g = 0.45 + 0.09 * w, L = 0.8, sum = 0.35 * w - 0.045 * w * w, T = 1 - clamp(sum / 0.7);
        gain.set(g / 1.3); loss.set(L / 1.3); th.set(0.15 + T * 0.6); coldest.visible = Math.abs(g - L) < 0.06;
        const big = 0.6 + (1 - T) * 0.8; flame.scale.set(big, big * (1 + Math.sin(t * 9) * 0.08), big); flame2.scale.setScalar(big);
        fog(t, 0.3 + (1 - T) * 0.7); p1.arms(1.0, 1.0); p2.arms(1.0, 1.0); p1.mood(0.2); p2.mood(0.4);
      };
    },
  },

  'ফাল্গুন': {
    ctl: 'প্রভাতফেরিতে কত মানুষ এল', ends: ['ভোর হয়নি', 'অনেক মানুষ'], start: 0.1,
    say: (p) => p < 0.15 ? 'ফাল্গুনের ভোর। শীত বিদায় নিচ্ছে, গাছে নতুন পাতা আর পলাশের রং।'
      : p < 0.6 ? 'খালি পায়ে প্রভাতফেরি আসছে। একুশে ফেব্রুয়ারি সাধারণত ফাল্গুনেই পড়ে।'
      : 'শহীদ মিনারের বেদি ফুলে ভরে গেছে। ভাষা শহীদদের স্মরণ, আর চারপাশে বসন্তের রং।',
    goals: [
      { ask: 'শহীদ মিনারের বেদি ফুলে ভরিয়ে দাও।', at: [0.8, 1], yes: 'মাতৃভাষা দিবসে ভাষা শহীদদের সম্মানে মানুষ ফুল দেয়।' },
      { ask: 'প্রভাতফেরি যখন সবে পৌঁছাচ্ছে, সেই সময়টা খোঁজো।', at: [0.2, 0.42], yes: 'ভোর থেকে মানুষ সারি বেঁধে খালি পায়ে আসে।' },
    ],
    build(k) {
      slab(k, 3.6, 1.6, [0, 0, 0], '#8fb55a');
      k.box('#e9e4da', 2.2, 0.12, 0.8, [0, 0.06, -0.35]); k.box('#e9e4da', 1.8, 0.1, 0.6, [0, 0.17, -0.4]);
      k.disc(glow('#d62828'), 0.55, [0, 1.05, -0.72], [0, 0, 0]);
      const frame = (x: number, h: number, w: number, bend = 0) => k.group((g) => {
        for (const s of [-1, 1]) k.box('#f4f4f4', 0.05, h, 0.05, [s * w / 2, h / 2, 0]);
        k.box('#f4f4f4', w, 0.05, 0.05, [0, h, 0]); for (let i = 1; i < 4; i++) k.box('#f4f4f4', 0.015, h, 0.015, [-w / 2 + i * w / 4, h / 2, 0]);
        g.rotation.x = bend;
      }, [x, 0.22, -0.45]);
      frame(0, 1.15, 0.5); const top = frame(0, 0.4, 0.5, 0.9); top.position.y = 1.35; top.position.z = -0.45;
      frame(-0.45, 0.9, 0.3); frame(0.45, 0.9, 0.3); frame(-0.8, 0.75, 0.25); frame(0.8, 0.75, 0.25);
      const flowers = k.swarm('#ffffff', 60, 0.045, 'ball');
      for (let i = 0; i < 60; i++) flowers.tint(i, ['#e23b2e', '#f2c230', '#ffffff', '#ff7aa2'][i % 4]!);
      const walkers = Array.from({ length: 10 }, (_, i) => pawn(k, [0, 0, 0], 0.8, i % 2 ? '#ffffff' : '#1b1d24'));
      tree(k, [-1.5, 0, -0.3], 0.8, '#e8632a'); tree(k, [1.5, 0, -0.3], 0.8, '#e8632a');
      return (p, t) => {
        const n = ramp(p, 0.1, 0.95);
        for (let i = 0; i < 60; i++) flowers.put(i, -0.8 + rnd(i) * 1.6, 0.25 + rnd(i, 2) * 0.12 * n, -0.1 + rnd(i, 3) * 0.2, rnd(i, 4) < n ? 1 : 0);
        flowers.done();
        walkers.forEach((w, i) => { const u = ((t * 0.12 + i / 10) % 1); const on = i < Math.round(n * 10) && p > 0.15; w.visible = on; w.position.set(lerp(1.7, -1.6, u), Math.abs(Math.sin(t * 5 + i)) * 0.02, 0.55); });
      };
    },
  },

  'চৈত্র': {
    ctl: 'চৈত্রের কত দিন রোদ', ends: ['মাসের শুরু', 'চৈত্রসংক্রান্তি'], start: 0.1, tap: 'জলকেলি করো',
    say: (p) => p < 0.25 ? 'চৈত্রের শুরু। বসন্তের শেষ, রোদ চড়ছে। পুকুরে এখনো পানি আছে।'
      : p < 0.7 ? 'রোজ চড়া রোদে পুকুরের পানি বাষ্প হয়ে কমছে, মাটি শুকিয়ে ফাটতে শুরু করেছে।'
      : 'চৈত্রসংক্রান্তি, বছরের শেষ দিন! মাটি ফাটা, পুকুর প্রায় শুকনো। কাল থেকে বৈশাখের নতুন বছর।',
    goals: [
      { ask: 'রোদে পুকুর প্রায় শুকিয়ে মাটি ফাটিয়ে দাও।', at: [0.8, 1], yes: 'চৈত্রে বৃষ্টি কম, রোদ চড়া। পানি বাষ্প হয়, তাই মাটি ফাটে।' },
      { ask: 'পুকুর যখন আধা ভরা, সেই সময়টা খোঁজো।', at: [0.35, 0.55], yes: 'দিনে দিনে রোদ পানি টেনে নিচ্ছে, তাই পুকুর ধীরে ধীরে নামে।' },
    ],
    build(k) {
      const ground = slab(k, 3.6, 1.6, [0, 0, 0], '#8fae55');
      k.lathe(COL.mud, [[0, -0.28], [0.75, -0.26], [0.95, 0.0], [0.97, 0.0]], [0.4, 0.04, 0.1]);
      const water = k.disc(mat('#3f9fd8', { roughness: 0.1 }), 0.9, [0.4, 0.03, 0.1]);
      const cracks = k.swarm('#4a3220', 60, 0.05, 'box');
      tree(k, [-1.3, 0, -0.4], 0.8, '#6c8f3a'); house(k, [-0.6, 0, -0.5], 0.5);
      const sunG = sun(k, [1.2, 2.1, -0.6], 0.25);
      const kids = [pawn(k, [0.0, 0, 0.6], 0.9, '#e5484d'), pawn(k, [0.85, 0, 0.75], 0.9, '#2fa08c')];
      const splash = k.swarm('#9fd3ff', 30, 0.03, 'ball');
      let s = 9;
      return {
        update(p, t, dt) {
          const dry = ramp(p, 0, 1); water.scale.setScalar(Math.max(0.05, 1 - dry * 0.82)); water.position.y = 0.03 - dry * 0.22;
          ground.color.copy(mixc('#8fae55', '#c7a865', ramp(p, 0.3, 1))); sunG.scale.setScalar(0.9 + p * 0.4);
          for (let i = 0; i < 60; i++) { const a = rnd(i) * TAU, r = 0.25 + rnd(i, 2) * 0.6; cracks.put(i, 0.4 + Math.cos(a) * r, 0.03 - dry * 0.08, 0.1 + Math.sin(a) * r * 0.7, rnd(i, 3) < ramp(p, 0.4, 1) && r < 0.2 + dry * 0.75 ? 1 : 0); }
          cracks.mesh.visible = p > 0.4; cracks.done();
          s += dt; for (let i = 0; i < 30; i++) { const u = clamp(s / 1.2), a = rnd(i, 5) * Math.PI; splash.put(i, (i % 2 ? 0.85 : 0) + Math.cos(a) * u * 0.5, 0.3 + Math.sin(a) * u * 0.6 - u * u * 0.4, 0.65, u < 1 ? 1 : 0); }
          splash.done(); kids.forEach((kd, i) => { kd.position.y = s < 1.2 ? Math.abs(Math.sin(s * 8 + i)) * 0.05 : 0; });
          void t;
        },
        poke() { s = 0; },
      };
    },
  },
};
export default scenes;
