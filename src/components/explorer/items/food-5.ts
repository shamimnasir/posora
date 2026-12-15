/** মশলার জগৎ: eleven spices, each with the experiment that shows what makes it special. */
import { type CategoryScenes, type Kit, type V3, clamp, lerp, ramp, pick, num, mat, glass, glow, mixc, TAU } from './kit';
import { COL, table, plate, bowl, pot, burner, steam, cup, leaf, grains, discPt, heap } from './food-parts';

/** Wavy aroma wisps rising from a point: a swarm of small glowing beads. */
function aroma(k: Kit, n: number, col: string) {
  const s = k.swarm(col, n, 0.035, 'ball', { emissive: col, emissiveIntensity: 0.6, transparent: true, opacity: 0.85 });
  return {
    update(t: number, amount: number, x: number, y: number, z: number, spread = 0.3, height = 0.9) {
      for (let i = 0; i < n; i++) {
        const u = (t * 0.35 + i / n) % 1, side = ((i * 7) % n) / n - 0.5;
        s.put(i, x + side * spread + Math.sin(u * 6 + i) * 0.08, y + u * height, z + Math.cos(i * 2.3) * spread * 0.3, i < amount * n ? (1 - u) * 1.2 : 0);
      }
      s.done();
    },
  };
}
/** A small iron pan for tempering. */
function pan(k: Kit, pos: V3, r = 0.45) {
  return k.group(() => {
    k.lathe(mat('#2b2f38', { metalness: 0.5, roughness: 0.4, side: 2 }), [[0, 0], [r * 0.7, 0], [r, 0.12], [r * 0.96, 0.13], [r * 0.66, 0.03], [0, 0.03]]);
    k.rod('#3a2a1a', 0.035, 0.6, [r + 0.28, 0.1, 0], [0, 0, Math.PI / 2]);
  }, pos);
}

const scenes: CategoryScenes = {
  'আদা': {
    ctl: 'ভেজা মাটিতে কত সপ্তাহ', ends: ['আজ পোঁতা', 'আট সপ্তাহ'], start: 0,
    say: (p) => { const w = Math.round(p * 8);
      return w === 0 ? 'এক টুকরো আদা মাটিতে পোঁতা হলো। এটা শিকড় নয়, মাটির নিচের কাণ্ড!'
        : w < 3 ? `${num(w)} সপ্তাহ: আদার গাঁটের কুঁড়ি থেকে সাদা-গোলাপি অঙ্কুর বেরোচ্ছে।`
        : w < 6 ? `${num(w)} সপ্তাহ: অঙ্কুর মাটি ফুঁড়ে সবুজ পাতা হয়েছে, নিচে নতুন শিকড়।`
        : `${num(w)} সপ্তাহে নতুন আদা গাছ! একটা টুকরো থেকেই পুরো গাছ।`; },
    goals: [
      { ask: 'গাঁট থেকে প্রথম অঙ্কুর বের হোক।', at: [0.12, 0.35], yes: 'আদার গাঁটগুলো আসলে কুঁড়ি, সেখান থেকেই অঙ্কুর গজায়। এটা কাণ্ডের বৈশিষ্ট্য।' },
      { ask: 'মাটির ওপরে পুরো গাছ গজাও।', at: [0.7, 1], yes: 'চাষিরা আদার টুকরো পুঁতেই নতুন আদা চাষ করেন, বীজ লাগে না।' },
    ],
    build(k) {
      k.box(mat('#6b4a2e', { transparent: true, opacity: 0.55, depthWrite: false }), 2.4, 0.9, 0.9, [-0.3, -0.45, 0]);
      k.box('#5a3f28', 2.4, 0.04, 0.9, [-0.3, 0.0, 0]);
      const skin = '#c9a46a';
      k.group(() => {
        k.ball(skin, 0.16, [0, 0, 0]).scale.set(1.6, 0.8, 0.9);
        k.ball(skin, 0.11, [0.3, 0.05, 0.02]).scale.set(1.3, 0.8, 0.9);
        k.ball(skin, 0.1, [-0.28, 0.04, -0.02]).scale.set(1.2, 0.8, 0.9);
        for (let i = 0; i < 4; i++) k.ring('#9a7a48', 0.12, 0.012, [-0.2 + i * 0.15, 0, 0], [0, Math.PI / 2, 0]);
      }, [-0.3, -0.5, 0.2]);
      const buds: V3[] = [[-0.55, -0.42, 0.2], [-0.25, -0.4, 0.2], [0.0, -0.42, 0.22]];
      const shoots = buds.map((b) => ({ b, t: k.tube('#e8c0b0', [b, [b[0], b[1] + 0.2, b[2]], [b[0], b[1] + 0.4, b[2]]], 0.03) }));
      const lv = k.swarm('#4f9a3a', 24, 0.11, 'ball');
      const roots = k.swarm('#efe2c8', 20, 0.015, 'box');
      k.model('gingerRoot', 0.9, [1.25, 0, 0.2]);
      k.text('এক টুকরো আদা', 0.22, [1.25, -0.2, 0.6], '#fff1c9');
      const tag = k.text('', 0.3, [-0.3, 2.0, 0], '#fff1c9');
      return (p, t) => {
        const w = p * 8, sh = ramp(w, 0.8, 7);
        shoots.forEach(({ b, t: tb }, i) => {
          const h = sh * (1.5 - i * 0.25) + 0.001, top = b[1] + h;
          k.bend(tb, [b, [b[0] + 0.02, b[1] + h * 0.5, b[2]], [b[0] + Math.sin(t + i) * 0.02, top, b[2]]], 0.03);
          tb.visible = sh > 0.01;
        });
        (shoots[0]!.t.material as ReturnType<typeof mat>).color.set(mixc('#e8c0b0', '#4f9a3a', ramp(w, 2, 4)));
        for (let i = 0; i < 24; i++) { const s = shoots[i % 3]!, h = sh * (1.5 - (i % 3) * 0.25), f = (Math.floor(i / 3) + 1) / 8; lv.put(i, s.b[0] + (i % 2 ? 0.1 : -0.1), s.b[1] + h * (0.35 + f * 0.65), s.b[2], ramp(w, 3, 6) * 1.0); } lv.done();
        lv.mesh.scale.set(1, 1, 1);
        for (let i = 0; i < 20; i++) roots.put(i, -0.7 + (i % 10) * 0.08, -0.62 - ramp(w, 2, 7) * 0.12 * (1 + (i % 3)), 0.2, ramp(w, 2, 5) * 1.0); roots.done();
        tag.set(Math.round(w) === 0 ? 'আজ পোঁতা' : `${num(Math.round(w))} সপ্তাহ`);
      };
    },
  },

  'হলুদ': {
    ctl: 'কতটা হলুদ গুঁড়া', ends: ['একটুও না', 'অনেকটা'], start: 0,
    say: (p) => p < 0.08 ? 'সাদা কাপড় আর পরিষ্কার পানি। এখনো হলুদ দেওয়া হয়নি।'
      : p < 0.4 ? 'এক চিমটি হলুদেই পানি সোনালি! কারকিউমিন নামের রঞ্জকটা খুব শক্তিশালী।'
      : p < 0.8 ? 'কাপড় হলুদ হয়ে গেছে। পুরনো দিনে এভাবেই কাপড় রং করা হতো।'
      : 'গাঢ় হলুদ! এই দাগ কাপড় থেকে সহজে ওঠে না।',
    goals: [
      { ask: 'সাদা কাপড়কে গাঢ় হলুদ রং করো।', at: [0.75, 1], yes: 'হলুদের কারকিউমিন কাপড়ের সুতায় শক্ত করে লেগে যায়, তাই দাগ ওঠানো কঠিন।' },
      { ask: 'মাত্র এক চিমটি দিলে কী হয়, দেখো।', at: [0.1, 0.3], yes: 'অল্প হলুদেই অনেকটা রং, তাই রান্নায় সামান্যই লাগে।' },
    ],
    build(k) {
      table(k, 3.2, 1.4);
      const water = mat('#d8ecf6', { transparent: true, opacity: 0.75, roughness: 0.05 });
      k.lathe(glass('#e8f4fa', 0.25), [[0, 0], [0.5, 0], [0.55, 0.4], [0.52, 0.4], [0.47, 0.03], [0, 0.03]], [-0.6, 0, 0.1]);
      k.rod(water, 0.5, 0.32, [-0.6, 0.18, 0.1]);
      const cloth = mat('#f7f4ea', { side: 2, roughness: 0.95 });
      const c = k.plane(cloth, 0.6, 0.75, [-0.6, 0.55, 0.12]); c.rotation.x = -0.2;
      k.rod('#8a6a3a', 0.02, 1.0, [-0.6, 0.95, 0.1], [0, 0, Math.PI / 2]);
      for (const s of [-1, 1]) k.rod('#8a6a3a', 0.02, 0.95, [-0.6 + s * 0.5, 0.48, 0.1]);
      const pile = k.swarm('#e8a817', 30, 0.05);
      k.model('turmericRootScan', 0.55, [0.95, 0, 0.1]);
      k.text('হলুদের কাণ্ড', 0.22, [0.95, -0.2, 0.5], '#fff1c9');
      const dust = k.swarm('#ffc21a', 16, 0.025, 'ball', { emissive: '#ffb000', emissiveIntensity: 0.4 });
      return (p, t) => {
        const d = ramp(p, 0.03, 0.9);
        water.color.set(mixc('#d8ecf6', '#f0a400', Math.sqrt(d)));
        cloth.color.set(mixc('#f7f4ea', '#f2b000', d));
        heap(pile, 30, Math.round(30 * (1 - d)) + 2, [0.35, 0.02, 0.5], 0.18, 0.12);
        for (let i = 0; i < 16; i++) { const u = (t * 0.6 + i / 16) % 1; dust.put(i, lerp(0.3, -0.5, u), 0.5 + Math.sin(u * Math.PI) * 0.3, 0.3, p > 0.05 && p < 0.97 ? 1 - u * 0.5 : 0); } dust.done();
      };
    },
  },

  'জিরা': {
    ctl: 'তেল কতটা গরম', ends: ['ঠান্ডা', 'খুব বেশি গরম'], start: 0,
    say: (p) => p < 0.25 ? 'ঠান্ডা তেলে জিরা চুপচাপ পড়ে আছে। কোনো গন্ধ নেই।'
      : p < 0.7 ? 'ছ্যাঁৎ! গরম তেলে জিরা নাচছে, ফুটছে। এটাই ফোঁড়ন, সুগন্ধ ছড়িয়ে পড়ছে।'
      : p < 0.88 ? 'জিরা গাঢ় বাদামি হচ্ছে। এখনই বাকি রান্না দিতে হবে!'
      : 'বেশি গরম! জিরা পুড়ে কালো, ধোঁয়া আর তেতো গন্ধ।',
    goals: [
      { ask: 'ঠিক ফোঁড়ন দাও: জিরা নাচবে, সুগন্ধ ছড়াবে।', at: [0.3, 0.7], yes: 'গরম তেলে জিরার ভেতরের সুগন্ধি তেল বেরিয়ে তেলে মেশে, তাই ঘ্রাণ ছড়ায়।' },
      { ask: 'বেশি গরমে কী হয়, দেখো।', at: [0.9, 1], yes: 'পুড়ে গেলে জিরা তেতো হয়। তাই ফোঁড়ন দিতে হয় মাপমতো আঁচে।' },
    ],
    build(k) {
      const b = burner(k, [-0.4, 0, 0], 0.45);
      pan(k, [-0.4, 0.2, 0], 0.55);
      const oil = mat(COL.oil, { transparent: true, opacity: 0.8, roughness: 0.05 }); k.disc(oil, 0.42, [-0.4, 0.25, 0]);
      const N = 40, seeds = grains(k, N, '#ffffff', 0.06, 0.018);
      const smoke = steam(k, 12);
      const ar = aroma(k, 16, '#ffe08a');
      k.model('cumin', 0.55, [1.1, 0, 0.2]);
      const th = k.bar('#ff7a4a', 0.24, 1.2, [0.55, 0, -0.35], 'তাপ');
      return (p, t) => {
        b.set(p, t); th.set(p);
        const jump = ramp(p, 0.3, 0.5) * (1 - ramp(p, 0.85, 1) * 0.6), burn = ramp(p, 0.65, 0.95);
        for (let i = 0; i < N; i++) { const [x, z] = discPt(i, N, 0.36); seeds.put(i, -0.4 + x, 0.27 + Math.abs(Math.sin(t * 9 + i * 1.7)) * 0.08 * jump, z, 1, i * 0.7 + jump * Math.sin(t * 7 + i)); seeds.tint(i, mixc('#b08a52', '#1e140c', burn)); } seeds.done();
        oil.color.set(mixc(COL.oil, '#5a3a18', burn));
        ar.update(t, ramp(p, 0.3, 0.45) * (1 - ramp(p, 0.85, 0.95)), -0.4, 0.35, 0, 0.45, 1.0);
        smoke.update(t, ramp(p, 0.85, 1), -0.4, 0.35, 0, 0.35, 1.0);
      };
    },
  },

  'ধনে': {
    ctl: 'ধনে পাতা কখন দিলে', ends: ['রান্নার শুরুতে', 'নামানোর পর'], start: 0,
    say: (p) => p < 0.35 ? 'শুরুতেই পাতা দিলে অনেকক্ষণ ফুটে কালচে হয়ে গেল, তাজা গন্ধ উড়ে গেছে।'
      : p < 0.75 ? 'মাঝামাঝি দিলে পাতা খানিকটা নেতিয়ে গেছে।'
      : 'নামানোর পর ওপরে ছড়ানো: সবুজ, তাজা আর সুগন্ধি! আর ধনে বীজের গুঁড়া দেওয়া হয় রান্নার শুরুতেই।',
    goals: [
      { ask: 'পাতা সবচেয়ে সবুজ আর সুগন্ধি রাখো।', at: [0.8, 1], yes: 'ধনে পাতার তাজা গন্ধ তাপে দ্রুত উড়ে যায়, তাই শেষে ছড়ানো হয়।' },
      { ask: 'শুরুতে দিলে পাতার কী হয়, দেখো।', at: [0, 0.2], yes: 'বীজ আর পাতা একই গাছের, কিন্তু তেল আলাদা বলে স্বাদও আলাদা।' },
    ],
    build(k) {
      const b = burner(k, [-0.5, 0, 0], 0.5);
      const pt = pot(k, 0.6, 0.3, [-0.5, 0.18, 0], '#8b95a8', '#c9762a'); pt.level(0.9);
      const fresh = k.bar('#7aff6a', 0.26, 1.2, [0.35, 0, -0.35], 'সুগন্ধ');
      const lm = mat('#3fae3a', { side: 2 });
      const N = 14, lvs = Array.from({ length: N }, (_, i) => { const [x, z] = discPt(i, N, 0.45); return k.group(() => leaf(k, lm as unknown as string, 0.26, 0.2, [0, 0, 0], [-Math.PI / 2, 0, i])); });
      const ar = aroma(k, 14, '#b8ff9a');
      const st = steam(k, 8);
      k.model('coriander', 0.8, [1.15, 0, 0.1]);
      k.text('ধনে বীজ', 0.22, [1.15, -0.2, 0.5], '#fff1c9');
      return (p, t) => {
        b.set(0.6, t);
        const cook = 1 - p, wilt = ramp(cook, 0.15, 0.8);
        lm.color.set(mixc('#3fae3a', '#3a4a22', wilt));
        lvs.forEach((g, i) => { const [x, z] = discPt(i, N, 0.45); g.position.set(-0.5 + x, 0.18 + 0.05 + 0.9 * 0.24 + 0.03, z); g.scale.setScalar(lerp(1.3, 0.55, wilt)); });
        ar.update(t, 1 - wilt, -0.5, 0.5, 0, 0.4, 0.9); fresh.set(0.05 + (1 - wilt) * 0.9);
        st.update(t, 0.5, -0.5, 0.5, 0, 0.3, 0.6);
      };
    },
  },

  'মরিচ': {
    ctl: 'কয়টা মরিচ', ends: ['একটাও না', 'পাঁচটা'], start: 0, steps: 6,
    say: (p) => { const n = Math.round(p * 5);
      return n === 0 ? 'মরিচ ছাড়া খাবার। জিভ শান্ত।'
        : n < 3 ? `${num(n)}টা মরিচ: ক্যাপসাইসিন জিভের তাপ-অনুভূতির স্নায়ুকে জাগিয়ে দিল। ঝাল!`
        : `${num(n)}টা মরিচ! মুখে আগুনের অনুভূতি, কিন্তু আসল থার্মোমিটার দেখো: খাবারের তাপমাত্রা একই।`; },
    goals: [
      { ask: 'মুখের "আগুন" মিটার সবচেয়ে ওপরে তোলো। আসল তাপমাত্রা কি বদলাল?', at: [0.9, 1], yes: 'না! ঝাল আসলে তাপ নয়, ক্যাপসাইসিন তাপ-স্নায়ুকে ধোঁকা দেয়, তাই মস্তিষ্ক গরম ভাবে।' },
      { ask: 'একটু ঝাল, বেশি নয়: কয়টা মরিচ?', at: [0.15, 0.25], yes: 'একটা মরিচেই স্নায়ু সাড়া দেয়। যত বেশি ক্যাপসাইসিন, তত বেশি ঝাল লাগে।' },
    ],
    build(k) {
      table(k, 3.2, 1.4);
      plate(k, 0.5, [-0.5, 0, 0.2]);
      const chillies = Array.from({ length: 5 }, (_, i) => k.model('redChilliScan', 0.32, [-1.3 + i * 0.2, 0.0, 0.62], 0.3 * i));
      const kid = k.person({ shirt: '#5aa9ff', scale: 1.1 }, [-0.5, 0, -0.45]);
      const flame = k.cone(glow('#ff6a2a', 0.9), 0.12, 0.35, [-0.5, 1.15, -0.1]);
      const feel = k.bar('#ff4a2a', 0.26, 1.3, [0.45, 0, -0.2], 'ঝাল');
      const real = k.bar('#5aa9ff', 0.26, 1.3, [1.35, 0, -0.2], 'আসল তাপ');
      return (p, t) => {
        const n = Math.round(p * 5);
        chillies.forEach((c, i) => { c.visible = i >= n; });
        feel.set(0.03 + n * 0.19); real.set(0.35);
        flame.visible = n > 0; flame.scale.setScalar(0.4 + n * 0.25 + Math.sin(t * 10) * 0.05);
        kid.mood(n === 0 ? 0.6 : n < 3 ? 0.1 : -0.5); kid.arms(n >= 3 ? 1.2 + Math.sin(t * 8) * 0.3 : 0, n >= 3 ? 1.2 + Math.cos(t * 8) * 0.3 : 0);
      };
    },
  },

  'এলাচ': {
    ctl: 'এলাচের খোসা কতটা খোলো', ends: ['বন্ধ', 'পুরো খোলা'], start: 0,
    say: (p) => p < 0.15 ? 'সবুজ, তিন-শিরা খোসার ছোট্ট এলাচ। গন্ধ হালকা।'
      : p < 0.7 ? 'খোসা ফাটতেই ভেতরে কালচে বীজ দেখা যাচ্ছে, তীব্র মিষ্টি ঘ্রাণ ছড়াচ্ছে!'
      : 'পুরো খোলা: ভেতরে অনেকগুলো ছোট কালো বীজ। সুগন্ধি তেল এখানেই।',
    goals: [
      { ask: 'খোসা খুলে ভেতরের বীজগুলো বের করো।', at: [0.75, 1], yes: 'এলাচের সুগন্ধ বীজেই সবচেয়ে বেশি। খোসা খুললেই ঘ্রাণ ছড়ায়।' },
    ],
    build(k) {
      table(k, 3.0, 1.3);
      const pod = mat('#8fbf5a', { side: 2, roughness: 0.7 });
      const halves = [0, 1, 2].map((i) => k.group(() => {
        k.ball(pod, 0.35, [0, 0, 0.12]).scale.set(0.45, 1, 0.35);
      }, [-0.5, 0.75, 0]));
      const seeds = k.swarm('#2a1e16', 16, 0.06, 'ball', { roughness: 0.6 });
      k.cone('#8fbf5a', 0.05, 0.12, [-0.5, 1.15, 0]);
      const ar = aroma(k, 14, '#d8ffb0');
      k.model('cardamomBowl', 0.8, [1.0, 0, 0.1]);
      return (p, t) => {
        const o = ramp(p, 0.1, 0.9);
        halves.forEach((g, i) => { g.rotation.y = i * TAU / 3; g.rotation.z = 0; const a = i * TAU / 3; g.position.set(-0.5 + Math.sin(a) * o * 0.35, 0.75, Math.cos(a) * o * 0.35); g.rotation.x = o * 0.5; });
        for (let i = 0; i < 16; i++) { const y = 0.75 + (i / 16 - 0.5) * 0.55, a = i * 2.4; seeds.put(i, -0.5 + Math.cos(a) * 0.06 * (1 + o), y, Math.sin(a) * 0.06 * (1 + o), o > 0.05 ? 1 : 0); } seeds.done();
        ar.update(t, 0.15 + o * 0.85, -0.5, 1.0, 0, 0.3, 0.8);
      };
    },
  },

  'দারুচিনি': {
    ctl: 'ছাল কত দিন শুকাল', ends: ['এইমাত্র ছাড়ানো', 'শুকনো'], start: 0,
    say: (p) => p < 0.2 ? 'দারুচিনি গাছের ভেতরের ছাল ছাড়ানো হলো। এখনো চ্যাপ্টা আর হালকা রঙের।'
      : p < 0.7 ? 'রোদে শুকাতে শুকাতে ছাল নিজে থেকেই গুটিয়ে যাচ্ছে।'
      : 'শুকিয়ে কুণ্ডলী পাকানো বাদামি দারুচিনি! ভেতরের প্রাকৃতিক তেলেই এর সুগন্ধ।',
    goals: [
      { ask: 'ছাল শুকিয়ে গোল কাঠির মতো দারুচিনি বানাও।', at: [0.8, 1], yes: 'শুকানোর সময় ছালের ভেতরের দিক বেশি কুঁচকায়, তাই এটা পাকিয়ে নলের মতো হয়ে যায়।' },
    ],
    build(k) {
      table(k, 3.0, 1.4);
      const bark = mat('#d8a070', { side: 2, roughness: 0.85 });
      const N = 16, strips = Array.from({ length: N }, () => k.box(bark, 0.085, 0.03, 1.1));
      const sn = k.ball(glow('#ffd34a'), 0.2, [-1.25, 1.65, -0.4]);
      void sn;
      k.model('cinnamonStickScan', 1.0, [1.05, 0, 0.2], Math.PI / 2);
      k.text('তৈরি দারুচিনি', 0.22, [1.0, -0.2, 0.6], '#fff1c9');
      return (p) => {
        const c = ramp(p, 0.1, 0.95), arc = lerp(0.12, 1.85, c) * Math.PI, R = 1.3 / arc;
        bark.color.set(mixc('#d8a070', '#8a4a22', c));
        strips.forEach((s, i) => {
          const a = (i / (N - 1) - 0.5) * arc;
          s.position.set(-0.4 + Math.sin(a) * R, 0.04 + R - Math.cos(a) * R, 0.1);
          s.rotation.set(0, 0, a);
        });
      };
    },
  },

  'তেজপাতা': {
    ctl: 'কত মিনিট রান্না হলো', ends: ['এইমাত্র দিলে', 'অনেকক্ষণ'], start: 0,
    say: (p) => p < 0.15 ? 'ঝোলে গোটা তেজপাতা ফেলা হলো। সুগন্ধ এখনো পাতার ভেতরেই আটকে।'
      : p < 0.7 ? 'ধীরে ধীরে সুগন্ধ ঝোলের মধ্যে ছড়িয়ে পড়ছে।'
      : 'পুরো ঝোলে সুগন্ধ! এবার খাওয়ার আগে পাতাটা তুলে ফেলো, তেজপাতা চিবিয়ে খাওয়া হয় না।',
    goals: [
      { ask: 'সুগন্ধ পুরো ঝোলে ছড়িয়ে দাও।', at: [0.8, 1], yes: 'তেজপাতার সুগন্ধ ধীরে ছড়ায়, তাই লম্বা সময়ের রান্নায় এর প্রভাব বেশি।' },
      { ask: 'সুগন্ধ যখন অর্ধেক পথ ছড়িয়েছে, তখন থামো।', at: [0.35, 0.6], yes: 'ঘ্রাণের কণা গরম ঝোলে ঘুরে ঘুরে সবখানে পৌঁছায়।' },
    ],
    build(k) {
      const b = burner(k, [-0.3, 0, 0], 0.55);
      k.lathe(glass('#e8f4fa', 0.2), [[0, 0], [0.7, 0], [0.72, 0.7], [0.68, 0.7], [0.66, 0.04], [0, 0.04]], [-0.3, 0.18, 0]);
      const broth = mat('#c9a05a', { transparent: true, opacity: 0.55, roughness: 0.1 }); k.rod(broth, 0.66, 0.55, [-0.3, 0.5, 0]);
      const lf = k.model('bayLeaf', 0.45, [-0.3, 0.55, 0.0]);
      const N = 60, mol = k.swarm('#7affb0', N, 0.03, 'ball', { emissive: '#3fe08a', emissiveIntensity: 0.7 });
      k.model('bayLeaf', 0.45, [1.05, 0, 0.3], 0.5);
      k.text('শুকনো তেজপাতা', 0.22, [1.05, -0.2, 0.6], '#fff1c9');
      return (p, t) => {
        b.set(0.5, t); lf.rotation.y = Math.sin(t * 0.6) * 0.3; lf.position.y = 0.55 + Math.sin(t * 1.3) * 0.03;
        const r = lerp(0.08, 0.62, ramp(p, 0, 0.85));
        for (let i = 0; i < N; i++) {
          const f = Math.sqrt(((i * 37) % N) / N), a = i * 2.39996 + t * 0.4, rr = f * r;
          mol.put(i, -0.3 + Math.cos(a) * rr, 0.3 + (((i * 13) % N) / N) * 0.42 + Math.sin(t + i) * 0.02, Math.sin(a) * rr * 0.6, 1);
        }
        mol.done();
        broth.color.set(mixc('#c9a05a', '#9a7a3a', p));
      };
    },
  },

  'সরিষা': {
    ctl: 'পানি দিয়ে কতটা বাটলে', ends: ['গোটা দানা', 'মিহি বাটা'], start: 0,
    say: (p) => p < 0.15 ? 'গোটা সরিষা দানা। মুখে দিলে তেমন ঝাঁঝ নেই!'
      : p < 0.6 ? 'শিল-পাটায় পানি দিয়ে বাটা হচ্ছে। দানা ভাঙতেই ভেতরের দুটো রাসায়নিক মিশছে।'
      : 'মিহি সরিষা বাটা, নাকে লাগার মতো ঝাঁঝ! এই ঝাঁঝ আসলে গাছের পোকা তাড়ানোর অস্ত্র।',
    goals: [
      { ask: 'ঝাঁঝ সবচেয়ে বেশি করো।', at: [0.85, 1], yes: 'দানা ভাঙলে আর পানি পেলে ভেতরের রাসায়নিক বিক্রিয়ায় ঝাঁঝ তৈরি হয়। গোটা দানায় তা হয় না।' },
      { ask: 'গোটা দানায় কি ঝাঁঝ আছে? দেখো।', at: [0, 0.1], yes: 'প্রায় নেই। ঝাঁঝ তৈরি হয় বাটার পরে, পানি লাগলে।' },
    ],
    build(k) {
      table(k, 3.2, 1.4);
      k.box('#8a8f96', 1.5, 0.12, 0.8, [-0.45, 0.06, 0.1]);
      const roller = k.rod('#6f747c', 0.1, 0.9, [-0.45, 0.22, 0.1], [Math.PI / 2, 0, 0]);
      const N = 40, seeds = k.swarm('#c9962a', N, 0.035);
      const paste = k.ball(mat('#d8b23a', { roughness: 0.8 }), 0.35, [-0.45, 0.12, 0.1]);
      const jhanj = k.bar('#ffd24a', 0.26, 1.3, [0.55, 0, -0.2], 'ঝাঁঝ');
      k.model('mustard', 0.7, [1.2, 0, 0.2]);
      const waves = k.swarm('#fff27a', 12, 0.03, 'ball', { emissive: '#ffe04a', emissiveIntensity: 0.7 });
      return (p, t) => {
        const g = ramp(p, 0.05, 0.85);
        for (let i = 0; i < N; i++) { const [x, z] = discPt(i, N, 0.5); seeds.put(i, -0.45 + x * 1.3, 0.15, 0.1 + z * 0.7, (1 - g) * 1.0); } seeds.done();
        paste.scale.set(lerp(0.1, 1.5, g), lerp(0.05, 0.2, g), lerp(0.1, 0.9, g)); paste.visible = g > 0.03;
        roller.position.x = -0.45 + (g > 0.02 && g < 0.98 ? Math.sin(t * 3) * 0.4 : 0);
        const j = ramp(p, 0.15, 0.95); jhanj.set(0.03 + j * 0.95);
        for (let i = 0; i < 12; i++) { const u = (t * 0.5 + i / 12) % 1; waves.put(i, -0.45 + Math.sin(i * 2.1) * 0.4, 0.25 + u * 0.9, 0.1 + Math.cos(i) * 0.2, j * (1 - u) * 1.3); } waves.done();
      };
    },
  },

  'মেথি': {
    ctl: 'পানিতে কত ঘণ্টা ভিজল', ends: ['শুকনো', 'সারা রাত'], start: 0,
    say: (p) => p < 0.12 ? 'শক্ত, ছোট্ট হলদে-বাদামি মেথি দানা। স্বাদে তেতো।'
      : p < 0.6 ? 'পানি শুষে দানা ফুলছে, চারপাশে পিচ্ছিল আবরণ জমছে।'
      : 'সারা রাত ভিজে দানা অনেক বড়, গায়ে স্বচ্ছ জেলির মতো আবরণ!',
    goals: [
      { ask: 'মেথির পিচ্ছিল জেলির আবরণ পুরোটা ফোটাও।', at: [0.8, 1], yes: 'মেথির খোসায় এমন আঁশ আছে যা পানি পেলে ফুলে জেলি হয়।' },
      { ask: 'আবরণ সবে তৈরি হচ্ছে, কখন?', at: [0.2, 0.5], yes: 'যত বেশি সময় ভিজবে, দানা তত বেশি পানি শুষে ফুলবে।' },
    ],
    build(k) {
      table(k, 3.0, 1.3);
      const w = cup(k, [-0.5, 0, 0.1], 1.1, 0.45); w.set(0.75);
      const N = 12, seeds: { s: ReturnType<typeof k.box>; gel: ReturnType<typeof k.ball> }[] = [];
      const gm = mat('#eaffc8', { transparent: true, opacity: 0.5, roughness: 0.05, emissive: '#c8f08a', emissiveIntensity: 0.25 });
      for (let i = 0; i < N; i++) { const s = k.box('#c9a040', 0.11, 0.08, 0.08, [0, 0, 0]); const gel = k.ball(gm, 0.09, [0, 0, 0]); seeds.push({ s, gel }); }
      k.model('fenugreek', 0.6, [1.0, 0, 0.2]);
      k.text('শুকনো মেথি', 0.22, [1.0, -0.2, 0.6], '#fff1c9');
      const tag = k.text('', 0.28, [-0.5, 1.45, 0.1], '#fff1c9');
      return (p, t) => {
        const sw = ramp(p, 0.05, 0.9);
        seeds.forEach(({ s, gel }, i) => {
          const [x, z] = discPt(i, N, 0.28), y = 0.12 + (i % 3) * 0.12 + sw * 0.05;
          s.position.set(-0.5 + x, y, 0.1 + z); s.scale.setScalar(1 + sw * 0.9); s.rotation.y = i;
          gel.position.copy(s.position); gel.scale.setScalar(0.6 + sw * 1.6); gel.visible = sw > 0.05;
        });
        tag.set(p < 0.05 ? 'শুকনো' : `${num(Math.round(p * 10))} ঘণ্টা`);
        void t;
      };
    },
  },

  'গরম মশলা': {
    ctl: 'কতক্ষণ গুঁড়া করলে', ends: ['গোটা মশলা', 'মিহি গুঁড়া'], start: 0,
    say: (p) => p < 0.15 ? 'এলাচ, দারুচিনি, লবঙ্গ, জিরা: আলাদা আলাদা গোটা মশলা।'
      : p < 0.7 ? 'হামানদিস্তায় গুঁড়া হচ্ছে, সব রং আর গন্ধ একসাথে মিশে যাচ্ছে।'
      : 'মিহি গরম মশলা! "গরম" মানে ঝাল নয়, এটা পুরনো একটা ধারণা থেকে আসা নাম। রান্নার শেষে ছিটানো হয়।',
    goals: [
      { ask: 'সব মশলা মিশিয়ে মিহি গরম মশলা বানাও।', at: [0.85, 1], yes: 'একাধিক মশলা একসাথে গুঁড়া করলে আলাদা স্বাদ মিলে নতুন একটা স্বাদ হয়।' },
    ],
    build(k) {
      table(k, 3.2, 1.4);
      k.lathe(mat('#8a8f96', { metalness: 0.6, roughness: 0.35 }), [[0, 0], [0.45, 0], [0.55, 0.25], [0.5, 0.25], [0.4, 0.06], [0, 0.06]], [-0.45, 0, 0.1]);
      const pestle = k.rod(mat('#8a8f96', { metalness: 0.6, roughness: 0.35 }), 0.06, 0.9, [-0.45, 0.7, 0.1], [0, 0, 0.2]);
      const KINDS = ['#8fbf5a', '#8a4a22', '#3a2214', '#b08a52'];
      const N = 40, bits = k.swarm('#ffffff', N, 0.06, 'box');
      for (let i = 0; i < N; i++) bits.tint(i, KINDS[i % 4]!);
      const powder = k.ball(mat('#7a4a2a', { roughness: 1 }), 0.42, [-0.45, 0.16, 0.1]);
      k.model('garamMasala', 0.9, [1.0, 0, 0.2]);
      k.text('গরম মশলা', 0.22, [1.0, -0.2, 0.7], '#fff1c9');
      const ar = aroma(k, 12, '#ffd08a');
      return (p, t) => {
        const g = ramp(p, 0.05, 0.9);
        for (let i = 0; i < N; i++) { const [x, z] = discPt(i, N, 0.3); bits.put(i, -0.45 + x * 1.1, 0.28 + ((i * 7) % 4) * 0.05, 0.1 + z, (1 - g) * (i % 4 === 1 ? 1.6 : 1.0)); bits.tint(i, mixc(KINDS[i % 4]!, '#7a4a2a', g)); } bits.done();
        powder.scale.set(1, lerp(0.05, 0.6, g), 1); powder.visible = g > 0.04;
        pestle.position.y = 0.7 + (g > 0.02 && g < 0.98 ? Math.abs(Math.sin(t * 4)) * 0.2 : 0.1);
        ar.update(t, g, -0.45, 0.5, 0.1, 0.3, 0.8);
      };
    },
  },
};
export default scenes;
