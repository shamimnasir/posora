/** খাবার কোথা থেকে আসে: from field, water and animal to the plate. */
import { CylinderGeometry } from 'three';
import { type CategoryScenes, type Kit, type V3, clamp, lerp, ramp, pick, num, mat, glass, glow, mixc, TAU } from './kit';
import { COL, table, plate, pot, burner, steam, thermometer, germs, sun, leaf, grains, school, discPt, heap } from './food-parts';

/** A hen sitting, facing +x, about 0.7 long. */
function hen(k: Kit, pos: V3 = [0, 0, 0], col = '#c8743a') {
  return k.group(() => {
    k.ball(col, 0.3, [0, 0.3, 0]).scale.set(1.25, 0.95, 0.9);
    k.ball(col, 0.15, [0.3, 0.58, 0]);
    k.cone('#f0b429', 0.045, 0.12, [0.46, 0.58, 0], [0, 0, -Math.PI / 2]);
    k.shape('#d8312a', [[0, 0], [0.04, 0.08], [0.08, 0.02], [0.12, 0.09], [0.16, 0]], 0.03, [0.22, 0.68, 0]);
    k.ball('#d8312a', 0.035, [0.4, 0.49, 0]);
    for (const z of [-1, 1]) k.ball('#15131a', 0.022, [0.38, 0.62, z * 0.09]);
    k.shape('#7a3f1c', [[0, 0], [-0.25, 0.3], [-0.12, 0.05], [-0.3, 0.15], [-0.05, -0.05]], 0.12, [-0.3, 0.35, 0]);
    for (const z of [-1, 1]) k.ball(mixc(col, '#5a2a10', 0.35), 0.18, [-0.02, 0.3, z * 0.2]).scale.set(1.3, 0.7, 0.4);
  }, pos);
}
/** A sugarcane stalk with joints, standing up. */
function cane(k: Kit, pos: V3, h = 1.6, tilt = 0) {
  return k.group((g) => {
    g.rotation.z = tilt;
    const n = Math.round(h / 0.22);
    for (let i = 0; i < n; i++) { k.rod(i % 2 ? '#8fae4a' : '#9bb855', 0.06, 0.2, [0, 0.1 + i * 0.22, 0]); k.rod('#6b7f2e', 0.068, 0.025, [0, 0.21 + i * 0.22, 0]); }
    for (let i = 0; i < 3; i++) leaf(k, COL.leaf, 0.6, 0.08, [0, h - 0.1, 0], [0, i, (i - 1) * 0.7]);
  }, pos);
}

/** A farm hen lays most days but not all: in the egg scene the fifth day is her day off. */
const laid = (day: number): number => (day < 5 ? day : day - 1);

const scenes: CategoryScenes = {
  'ধান → চাল → ভাত': {
    ctl: 'কোন ধাপে আছ', ends: ['খেতে ধান', 'থালায় ভাত'], start: 0, steps: 4,
    say: (p) => pick(p, [
      'খেতে ধান পেকে সোনালি হয়েছে। একটা শীষেই কয়েকশো দানা থাকতে পারে!',
      'ধান কেটে মাড়াই করা হলো। খড় থেকে দানা আলাদা হলো, কিন্তু প্রতিটা দানার গায়ে শক্ত খোসা।',
      'ঢেঁকিতে বা মিলে খোসা ছাড়ানো হলো। ভেতরের সাদা দানাটাই চাল।',
      'চাল পানিতে সেদ্ধ হতেই পানি টেনে ফুলে নরম হলো। এই হলো ভাত!',
    ]),
    goals: [
      { ask: 'ধান থেকে চাল পেতে কোন ধাপ পর্যন্ত যেতে হবে?', at: [0.6, 0.7], yes: 'ধানের শক্ত খোসা ছাড়ালেই চাল বেরোয়। একে বলে ধান ভাঙানো।' },
      { ask: 'এবার চাল থেকে ভাত বানাও।', at: [0.9, 1], yes: 'রান্নায় চাল পানি শুষে বড় আর নরম হয়।' },
    ],
    build(k) {
      k.box(COL.soil, 3.6, 0.1, 1.4, [0, -0.05, 0]);
      const plant = k.model('paddyPlant', 2.0, [-0.6, 0, 0]);
      const straw = k.group(() => { for (let i = 0; i < 14; i++) k.rod('#d9b45a', 0.015, 0.9, [Math.sin(i) * 0.12, 0.3, Math.cos(i * 1.7) * 0.08], [0, 0, 1.25 + Math.sin(i * 3) * 0.12]); }, [-1.15, 0, 0.2]);
      const dish = plate(k, 0.65, [0.55, 0, 0.1], '#c99a5c');
      const g = grains(k, 46, '#ffffff', 0.1, 0.04);
      const husk = grains(k, 24, '#a9772c', 0.07, 0.012);
      const cook = pot(k, 0.45, 0.4, [1.6, 0, -0.1], '#8b95a8', '#f2efe6'); cook.level(0.85);
      const st = steam(k, 10);
      const dhenki = k.group(() => { k.box('#7a4f2c', 1.3, 0.1, 0.12, [0, 0.35, 0], [0, 0, -0.2]); k.box('#6b4524', 0.12, 0.35, 0.12, [-0.1, 0.17, 0]); k.rod('#5a3a1c', 0.06, 0.3, [0.58, 0.32, 0]); }, [-1.05, 0, -0.35]);
      const tag = k.text('', 0.3, [0.55, 1.35, 0], '#fff1c9');
      const NAMES = ['ধান', 'ধান', 'চাল', 'ভাত'];
      return (p, t) => {
        const s = Math.round(p * 3);
        plant.visible = s === 0; dish.visible = s > 0; straw.visible = s === 1; dhenki.visible = s === 2; cook.visible = s === 3;
        tag.set(s === 0 ? 'ধান গাছ' : NAMES[s]!);
        for (let i = 0; i < 46; i++) {
          const [x, z] = discPt(i, 46, 0.48), y = 0.1 + (1 - Math.hypot(x, z) / 0.5) * 0.12 * ((i * 7) % 4 / 4 + 0.6);
          const sc = s === 3 ? 1.35 : s === 2 ? 0.8 : 1;
          g.put(i, 0.55 + x, y, 0.1 + z, s === 0 ? 0 : sc, i * 1.3, s === 3 ? 0.85 : 1);
          g.tint(i, s >= 2 ? (s === 3 ? '#fbf9f2' : '#f1ece0') : mixc('#d9a840', '#c48a2e', (i % 3) / 3));
        }
        g.done();
        for (let i = 0; i < 24; i++) { const [x, z] = discPt(i, 24, 0.3); husk.put(i, -0.25 + x, 0.04, 0.6 + z, s === 2 ? 1 : 0, i); } husk.done();
        st.update(t, s === 3 ? 1 : 0, 1.6, 0.5, -0.1, 0.25, 0.9);
      };
    },
  },

  'গম → আটা → রুটি': {
    ctl: 'কাজ কতদূর এগোল', ends: ['গমের দানা', 'গরম রুটি'], start: 0.05,
    say: (p) => p < 0.42 ? 'জাঁতা ঘুরছে। শক্ত গমের দানা দুই পাথরের মাঝে পিষে গুঁড়ো হচ্ছে।'
      : p < 0.58 ? 'সব দানা পিষে মিহি আটা! এই আটা দিয়েই রুটি, পরোটা, বিস্কুট হয়।'
      : p < 0.82 ? 'আটায় পানি দিয়ে মাখা হচ্ছে। গ্লুটেন নামের আমিষ টানটান জাল বানাচ্ছে, তাই খামির টানলে ছেঁড়ে না।'
      : 'বেলে তাওয়ায় সেঁকা হলো। ভেতরের পানি ভাপ হয়ে রুটি ফুলে উঠল!',
    goals: [
      { ask: 'সব গম পিষে মিহি আটা বানাও।', at: [0.42, 0.56], yes: 'গমের দানা গুঁড়ো করলে আটা হয়।' },
      { ask: 'এবার আটা মেখে সেঁকে রুটি ফোলাও।', at: [0.88, 1], yes: 'আটার গ্লুটেনের জালে ভাপ আটকে যায়, তাই রুটি ফোলে।' },
    ],
    build(k) {
      table(k, 3.6, 1.4);
      const stalks = k.group(() => { for (let i = 0; i < 5; i++) k.group(() => { k.rod('#d9b45a', 0.015, 1.0, [0, 0.5, 0]); k.ball('#d2a04a', 0.06, [0, 1.08, 0]).scale.set(1, 2.4, 1); for (let j = 0; j < 6; j++) k.rod('#e0c070', 0.004, 0.18, [0, 1.15 + j * 0.03, 0], [0, 0, 0.3]); }, [(i - 2) * 0.08, 0, 0]).rotation.z = (i - 2) * 0.12; }, [-1.5, 0, -0.2]);
      void stalks;
      k.rod('#8b8578', 0.45, 0.16, [-0.45, 0.08, 0]);
      const upper = k.group(() => { k.rod('#a39d90', 0.44, 0.14, [0, 0, 0]); k.rod('#6b4524', 0.035, 0.35, [0.3, 0.22, 0]); k.ring('#7a7466', 0.07, 0.025, [0, 0.08, 0]); }, [-0.45, 0.25, 0]);
      const seeds = k.swarm('#c9933e', 22, 0.035); const flour = k.cone(mat('#f4ecd8', { roughness: 1 }), 0.42, 0.35, [0.7, 0.17, 0]);
      const dough = k.ball('#efe2c4', 0.28, [0.7, 0.2, 0]);
      const tawa = k.group(() => { k.rod('#2b2f38', 0.5, 0.04, [0, 0.02, 0]); }, [0.75, 0, 0.15]);
      const roti = k.ball('#e2bf86', 0.42, [0.75, 0.05, 0.15]);
      const spots = k.swarm('#9b6a35', 8, 0.05);
      return (p, t) => {
        const grind = ramp(p, 0.05, 0.45), knead = ramp(p, 0.55, 0.75), bake = ramp(p, 0.82, 0.97);
        upper.rotation.y = grind < 1 && grind > 0 ? t * 2.5 : 0;
        for (let i = 0; i < 22; i++) { const [x, z] = discPt(i, 22, 0.2); seeds.put(i, -0.45 + x, 0.36 + ((i % 3) * 0.02), z, i / 22 >= grind ? 1 : 0); } seeds.done();
        const fl = grind * (1 - knead);
        flour.visible = fl > 0.02; flour.scale.set(lerp(0.3, 1, fl), Math.max(0.01, fl), lerp(0.3, 1, fl)); flour.position.y = 0.175 * fl;
        dough.visible = knead > 0.02 && bake < 0.05; dough.scale.set(lerp(0.3, 1, knead) * (1 + Math.sin(t * 3) * 0.05 * (1 - ramp(p, 0.74, 0.76))), lerp(0.3, 0.75, knead), lerp(0.3, 1, knead));
        tawa.visible = roti.visible = bake > 0.01; roti.scale.set(1, lerp(0.05, 0.32, bake) * (1 + Math.sin(t * 2) * 0.05 * bake), 1); roti.position.y = 0.05 + 0.01;
        for (let i = 0; i < 8; i++) spots.put(i, 0.75 + Math.cos(i * 2.3) * 0.25, 0.06 + lerp(0.02, 0.13, bake), 0.15 + Math.sin(i * 1.7) * 0.22, bake > 0.5 ? 1 : 0); spots.done();
      };
    },
  },

  'আখ → চিনি': {
    ctl: 'রস কতক্ষণ জ্বাল দিলে', ends: ['এইমাত্র', 'অনেকক্ষণ'], start: 0.05,
    say: (p) => p < 0.3 ? 'আখ মাড়াই করে পাওয়া পাতলা মিষ্টি রস। এর বেশির ভাগই পানি।'
      : p < 0.7 ? 'ফুটতে ফুটতে পানি ভাপ হয়ে উড়ছে। রস ঘন আর বাদামি হচ্ছে।'
      : p < 0.88 ? 'পানি প্রায় নেই, রস আঠালো। এখন ঠান্ডা করলেই জমে যাবে।'
      : 'জমে গুড় হলো! আরও পরিশোধন করে অমেধ্য সরালে সাদা দানাদার চিনি হয়।',
    goals: [
      { ask: 'রস থেকে পানি উড়িয়ে গুড় বানাও।', at: [0.88, 1], yes: 'ফুটিয়ে পানি বাষ্প করলে রস ঘন হয়ে গুড় হয়।' },
      { ask: 'রস অর্ধেকটা কমে ঘন হলো কখন?', at: [0.4, 0.62], yes: 'যত পানি উড়ে যায়, রস তত ঘন আর মিষ্টি হয়।' },
    ],
    build(k) {
      k.box('#6b5a48', 3.6, 0.1, 1.4, [0, -0.05, 0]);
      for (let i = 0; i < 4; i++) cane(k, [-1.55 + i * 0.13, 0, -0.35 + (i % 2) * 0.15], 1.7, (i - 1.5) * 0.08);
      const b = burner(k, [0.1, 0, 0], 0.5);
      const pan = k.lathe(mat('#3a3f4a', { metalness: 0.5, roughness: 0.4, side: 2 }), [[0, 0], [0.4, 0.02], [0.7, 0.2], [0.78, 0.35], [0.75, 0.36], [0.66, 0.22], [0.38, 0.05], [0, 0.05]], [0.1, 0.22, 0]);
      void pan;
      const juice = mat('#c9d36a', { roughness: 0.2 });
      const surf = k.mesh(new CylinderGeometry(1, 0.6, 0.04, 40), juice, [0.1, 0.5, 0]);
      const st = steam(k, 20, '#f2f6fa', 0.12);
      const gur = k.group(() => { for (let i = 0; i < 3; i++) k.taper('#8a4a1a', 0.16, 0.2, 0.18, [i * 0.42, 0.09, 0]); }, [1.1, 0, 0.45]);
      const cup2 = k.lathe(glass('#e6f3e0', 0.3), [[0, 0], [0.16, 0], [0.18, 0.4], [0.17, 0.4], [0.15, 0.02], [0, 0.02]], [-0.95, 0, 0.45]);
      void cup2; k.rod(mat('#c9d36a', { transparent: true, opacity: 0.85 }), 0.15, 0.3, [-0.95, 0.17, 0.45]);
      return (p, t) => {
        b.set(p > 0.88 ? 0.1 : 0.9, t);
        const lvl = lerp(0.36, 0.08, ramp(p, 0, 0.85)); surf.position.y = 0.22 + lvl * 0.95; const r = lerp(0.42, 0.76, lvl / 0.36); surf.scale.set(r, 1, r);
        juice.color.set(p < 0.5 ? mixc('#c9d36a', '#c98a3a', p * 2) : mixc('#c98a3a', '#7a3a12', (p - 0.5) * 2));
        st.update(t, p > 0.88 ? 0.1 : lerp(0.3, 1, ramp(p, 0, 0.5)), 0.1, 0.65, 0, 0.45, 1.1);
        gur.visible = p > 0.88; gur.scale.setScalar(ramp(p, 0.88, 0.95));
      };
    },
  },

  'দুধ': {
    ctl: 'দুধ কত গরম করলে', ends: ['৩০°সে', '১০০°সে'], start: 0.1,
    say: (p) => { const T = 30 + p * 70;
      return T < 55 ? 'কুসুম গরম দুধে জীবাণু মরে না, বরং আরামে বাড়ে!'
        : T < 72 ? 'জীবাণু কমছে, তবে সব এখনো মরেনি।'
        : T < 95 ? 'প্রায় ৭২ ডিগ্রিতে কিছুক্ষণ রেখে দ্রুত ঠান্ডা করলে ক্ষতিকর জীবাণু মরে। একেই বলে পাস্তুরিত করা।'
        : 'ফুটন্ত দুধেও জীবাণু মরে। চোখ রাখো, ফেনা উঠে উপচে না পড়ে!'; },
    goals: [
      { ask: 'দুধ না ফুটিয়েই ক্ষতিকর জীবাণু মারো।', at: [0.6, 0.86], yes: 'পাস্তুরিত করায় জীবাণু মরে, কিন্তু দুধের পুষ্টি প্রায় অক্ষুণ্ণ থাকে।' },
      { ask: 'এবার দুধ ফুটিয়ে ফেনা ওঠাও।', at: [0.95, 1], yes: 'দুধ ফুটলে ফেনা দ্রুত ফুলে ওঠে, তাই চুলায় চোখ রাখতে হয়।' },
    ],
    build(k) {
      const b = burner(k, [0, 0, 0], 0.45);
      const pt = pot(k, 0.5, 0.55, [0, 0.18, 0], '#b8c0cc', COL.milk); pt.level(0.75);
      const foam = k.swarm('#ffffff', 24, 0.08, 'ball', { roughness: 1 });
      const g = germs(k, 18, COL.germ, 0.055);
      const th = thermometer(k, [1.0, 0, 0], 1.5);
      const deg = k.text('', 0.3, [1.0, 1.95, 0], '#ffd0c4');
      const glassM = k.group(() => { k.lathe(glass('#e6f3fb', 0.25), [[0, 0], [0.16, 0], [0.18, 0.5], [0.17, 0.5], [0.15, 0.02], [0, 0.02]]); k.rod(COL.milk, 0.15, 0.4, [0, 0.22, 0]); }, [-1.05, 0, 0.2]);
      void glassM;
      return (p, t) => {
        const T = 30 + p * 70; b.set(0.3 + p * 0.7, t); th.set(T / 105); deg.set(`${num(Math.round(T))}°সে`);
        const alive = T < 55 ? 18 : T < 72 ? lerp(18, 3, (T - 55) / 17) : 0;
        g.update(t, alive, [0, 0.62, 0], [0.7, 0.04, 0.7]);
        const boil = ramp(T, 95, 100);
        for (let i = 0; i < 24; i++) { const [x, z] = discPt(i, 24, 0.48); foam.put(i, x, 0.62 + boil * (0.12 + Math.sin(t * 6 + i) * 0.04), z, boil > 0.05 ? 1 + Math.sin(t * 5 + i) * 0.2 : 0); } foam.done();
      };
    },
  },

  'ডিম': {
    ctl: 'কত দিন পেরোল', ends: ['এক দিন', 'সাত দিন'], start: 0, steps: 7, tap: 'একটা ডিম ভাঙো',
    say: (p) => { const d = Math.round(p * 6) + 1;
      return d === 5 ? 'আজ ডিম নেই! একটা ডিম তৈরি হতে এক দিনের একটু বেশি লাগে, তাই মাঝে মাঝে এক দিন বাদ যায়।'
        : d < 7 ? `${num(d)} দিনে ঝুড়িতে ${num(laid(d))}টা ডিম। ভালো খাবার আর পরিবেশ পেলে খামারের মুরগি বেশির ভাগ দিনই একটা ডিম পাড়ে।`
        : 'এক সপ্তাহে ছয়টা! দেশি মুরগি পাড়ে অনেক কম। ডিমে বাচ্চা হওয়ার সব পুষ্টি থাকে, তাই এটা এত পুষ্টিকর।'; },
    goals: [
      { ask: 'তিন দিনে ঝুড়িতে কয়টা ডিম জমবে?', at: [0.3, 0.36], yes: 'পরপর তিন দিন একটা করে, তাই তিনটা।' },
      { ask: 'এক সপ্তাহের ডিম জমাও।', at: [1, 1], yes: 'খামারের এক মুরগি সপ্তাহে পাঁচ-ছয়টা। বাজারের বেশির ভাগ ডিম থেকে কখনো বাচ্চা ফোটে না।' },
    ],
    build(k) {
      k.box('#b99a62', 3.4, 0.08, 1.3, [0, -0.04, 0]);
      k.ring('#a07a3a', 0.4, 0.12, [-0.9, 0.1, 0]); k.disc('#c9a96b', 0.4, [-0.9, 0.06, 0]);
      const h = hen(k, [-0.95, 0.1, 0]);
      k.lathe('#a9783e', [[0, 0], [0.42, 0], [0.55, 0.3], [0.52, 0.3], [0.4, 0.04], [0, 0.04]], [0.75, 0, 0.1]);
      const eggs = Array.from({ length: 7 }, (_, i) => { const [x, z] = discPt(i, 7, 0.26); const e = k.ball('#f4ead8', 0.12, [0.75 + x, 0.16 + (i > 4 ? 0.1 : 0), 0.1 + z]); e.scale.set(0.8, 1, 0.8); return e; });
      const days = Array.from({ length: 7 }, (_, i) => k.tile(num(i + 1), 0.3, 0.3, [-1.2 + i * 0.4, 1.55, -0.4], '#24304a', '#ffffff', 0.05));
      const cracked = k.group(() => { k.ball('#ffffff', 0.32, [0, 0, 0]).scale.set(1, 0.08, 0.8); k.ball('#ffb21e', 0.12, [0, 0.03, 0]).scale.y = 0.6; }, [0.75, 0.75, 0.6]);
      let crack = 0;
      return {
        update(p, t, dt) {
          const d = Math.round(p * 6) + 1; crack = Math.max(0, crack - dt * 0.4);
          eggs.forEach((e, i) => { e.visible = i < laid(d); });
          days.forEach((g, i) => { g.scale.setScalar(i === 4 ? 0.55 : i < d ? 1 : 0.7); g.position.y = 1.55 + (i === d - 1 ? 0.08 + Math.sin(t * 3) * 0.03 : 0); });
          h.position.y = 0.1 + Math.abs(Math.sin(t * 1.6)) * 0.03; h.rotation.y = Math.sin(t * 0.7) * 0.2;
          cracked.visible = crack > 0;
        },
        poke() { crack = 1; },
      };
    },
  },

  'মাছ ধরা': {
    ctl: 'ডিম ছাড়ার মৌসুমে কত মাছ ধরলে', ends: ['জাল বন্ধ', 'সব ধরলাম'], start: 0.8,
    say: (p) => p < 0.15 ? 'মা মাছেরা নিরাপদে ডিম ছাড়ল। পরের বছর নদী ছোট মাছে ভরে গেল!'
      : p < 0.6 ? 'কিছু মা মাছ ধরা পড়ল। পরের বছর মাছ একটু কম।'
      : 'ডিম ছাড়ার আগেই বেশির ভাগ মা মাছ ধরা হলো। এখন নৌকায় মাছ বেশি, কিন্তু পরের বছর নদী প্রায় ফাঁকা।',
    goals: [
      { ask: 'পরের বছরের জন্য নদী মাছে ভরে রাখো।', at: [0, 0.12], yes: 'প্রজনন মৌসুমে মাছ ধরা বন্ধ থাকলে মা মাছ ডিম ছাড়তে পারে, মাছ টিকে থাকে।' },
      { ask: 'এ বছর অল্প ধরো, কিন্তু একেবারে বন্ধ না করে।', at: [0.2, 0.45], yes: 'যত বেশি মা মাছ বাঁচে, পরের বছর তত বেশি মাছ।' },
    ],
    build(k) {
      k.box(mat('#2f7fb8', { transparent: true, opacity: 0.75, roughness: 0.15 }), 3.6, 0.9, 1.4, [0, 0.45, 0]);
      k.box('#6b8f4a', 3.6, 0.1, 0.25, [0, 0.95, -0.82]);
      const boat = k.group(() => {
        k.shape('#8a5a2c', [[-0.7, 0.2], [0.7, 0.2], [0.55, 0], [-0.55, 0]], 0.5);
        k.box('#6b4524', 1.2, 0.04, 0.42, [0, 0.05, 0]);
      }, [-0.6, 0.92, 0.1]);
      const caught = Array.from({ length: 3 }, (_, i) => k.model('fishSmall', 0.42, [-0.95 + i * 0.32, 1.14, 0.1], Math.PI / 2 + i * 0.3));
      const net = k.tube(mat('#d9d4c4', { transparent: true, opacity: 0.6 }), [[-0.05, 1.1, 0.1], [0.3, 0.85, 0.2], [0.6, 0.6, 0.1], [0.9, 0.85, 0]], 0.02);
      const N = 30, sc = school(k, N, '#a8bccc');
      k.text('পরের বছর নদীতে', 0.24, [0.95, 1.75, 0], '#cfeaff');
      const cnt = k.text('', 0.28, [0.95, 1.42, 0], '#ffffff');
      return (p, t) => {
        const n = Math.round(lerp(30, 3, p)); cnt.set(`${num(n)}টা মাছ`);
        caught.forEach((m, i) => { m.visible = p > 0.1 + i * 0.3; });
        net.visible = p > 0.1; boat.position.y = 0.92 + Math.sin(t * 1.5) * 0.02;
        for (let i = 0; i < N; i++) {
          const sp = 0.3 + (i % 5) * 0.06, u = (t * sp * 0.25 + i * 0.137) % 1, dir = i % 2 ? 1 : -1;
          sc.put(i, dir * lerp(-1.6, 1.6, u), 0.2 + (i % 6) * 0.1, -0.5 + ((i * 7) % 10) / 10, dir > 0 ? 0 : Math.PI, i < n ? 0.9 + (i % 3) * 0.15 : 0);
        }
        sc.done();
      };
    },
  },

  'সবজি খেত': {
    ctl: 'কতটা সেচ দিলে', ends: ['একদম না', 'জলাবদ্ধ'], start: 0.05,
    say: (p) => p < 0.25 ? 'পানি নেই, মাটি ফেটে গেছে। গাছ নেতিয়ে পড়েছে, ফল ধরছে না।'
      : p < 0.7 ? 'পরিমাণমতো সেচে গাছ সতেজ, বেগুনে ভরে গেছে।'
      : 'বেশি পানিতে খেত ডুবে গেছে। শিকড় দম পাচ্ছে না, পাতা হলুদ হচ্ছে।',
    goals: [
      { ask: 'গাছগুলোকে সবচেয়ে সতেজ রাখো।', at: [0.38, 0.65], yes: 'মাটির পুষ্টি, সেচ আর পোকা থেকে রক্ষা: এই তিনটে ঠিক থাকলে ফলন ভালো।' },
      { ask: 'বেশি পানি দিলে কী হয়, দেখো।', at: [0.88, 1], yes: 'পানি জমে থাকলে শিকড় বাতাস পায় না, ফসল নষ্ট হতে পারে।' },
    ],
    build(k) {
      const soil = mat('#8a6a48'); k.box(soil, 3.6, 0.2, 1.5, [0, -0.1, 0]);
      const cracks = k.swarm('#4a3420', 30, 0.05, 'box');
      const pud = k.box(mat('#4a8fc8', { transparent: true, opacity: 0.7, roughness: 0.1 }), 3.5, 0.06, 1.45, [0, 0.03, 0]);
      const leafM = mat(COL.leaf, { side: 2 });
      const plants = Array.from({ length: 6 }, (_, i) => {
        const x = -1.25 + (i % 3) * 1.05 + (i > 2 ? 0.4 : 0), z = i > 2 ? 0.35 : -0.3;
        const lv: ReturnType<typeof k.group>[] = [], fr: ReturnType<typeof k.ball>[] = [];
        const g = k.group(() => {
          k.rod('#5a7a2e', 0.03, 0.7, [0, 0.35, 0]);
          for (let j = 0; j < 4; j++) lv.push(k.group(() => leaf(k, leafM as unknown as string, 0.42, 0.24, [0, 0, 0], [0, 0, 0]), [0, 0.3 + j * 0.12, 0]));
          for (let j = 0; j < 2; j++) { const f = k.ball('#5b2a6e', 0.08, [(j ? 0.12 : -0.12), 0.4, 0.08]); f.scale.set(0.8, 1.5, 0.8); fr.push(f); }
        }, [x, 0, z]);
        return { g, lv, fr };
      });
      const can = k.group(() => { k.taper('#3f8fd0', 0.18, 0.2, 0.35, [0, 0.17, 0]); k.rod('#3f8fd0', 0.025, 0.5, [0.3, 0.35, 0], [0, 0, -1.0]); }, [1.55, 1.2, 0.2]);
      const flow = k.swarm('#7ec8f5', 10, 0.035, 'drop');
      return (p, t) => {
        const dry = 1 - ramp(p, 0.1, 0.35), wet = ramp(p, 0.72, 0.95), health = (1 - dry) * (1 - wet * 0.8);
        soil.color.set(mixc('#a8875c', '#5a4028', ramp(p, 0.1, 0.5)));
        for (let i = 0; i < 30; i++) cracks.put(i, Math.sin(i * 12.9) * 1.7, 0.005, Math.cos(i * 7.7) * 0.7, dry * (0.6 + (i % 4) * 0.3)); cracks.done();
        pud.visible = wet > 0.02; pud.scale.y = wet;
        leafM.color.set(mixc(mixc('#b5a24a', COL.leaf, 1 - dry), '#d9c34a', wet));
        plants.forEach(({ g, lv, fr }, i) => {
          g.scale.setScalar(lerp(0.75, 1.15, health));
          lv.forEach((l, j) => { l.rotation.set(0, j * 1.6 + i, (j % 2 ? 1 : -1) * lerp(2.3, 1.0, health)); });
          fr.forEach((f) => { f.visible = health > 0.55; });
        });
        can.rotation.z = lerp(0, 0.5, ramp(p, 0, 0.2));
        for (let i = 0; i < 10; i++) { const u = (t * 1.5 + i / 10) % 1; flow.put(i, 1.15 - u * 0.15, 1.25 - u * 1.1, 0.2, p > 0.05 ? 0.6 + p : 0); } flow.done();
      };
    },
  },

  'মধু': {
    ctl: 'চাকে কত দিন রাখল', ends: ['এইমাত্র', 'অনেক দিন'], start: 0,
    say: (p) => p < 0.25 ? 'মৌমাছি ফুলের পাতলা মিষ্টি রস এনে চাকের ছোট ছোট কুঠুরিতে রাখছে।'
      : p < 0.8 ? 'মৌমাছিরা ডানা নেড়ে হাওয়া দিচ্ছে। রস থেকে পানি উড়ে যাচ্ছে, রস ঘন হচ্ছে।'
      : 'ঘন সোনালি মধু! মৌমাছি মোম দিয়ে কুঠুরি ঢেকে দিল। পানি এত কম যে জীবাণু বাঁচতে পারে না।',
    goals: [
      { ask: 'পাতলা রস ঘন করে মধু বানাও, কুঠুরিতে মোমের ঢাকনা দাও।', at: [0.82, 1], yes: 'পানি উড়িয়ে ঘন করা রসই মধু। তাই সঠিকভাবে রাখলে মধু বছরের পর বছর ভালো থাকে।' },
      { ask: 'যখন রস থেকে পানি উড়ছে, সেই সময়টা ধরো।', at: [0.3, 0.75], yes: 'মৌমাছিরা ডানা নেড়ে বাতাস চালায়, তাতেই পানি উড়ে যায়।' },
    ],
    build(k) {
      const cells: { fill: ReturnType<typeof k.mesh>; cap: ReturnType<typeof k.mesh> }[] = [];
      const honey = mat('#f2d96a', { transparent: true, opacity: 0.85, roughness: 0.15 });
      const capM = mat('#f6e3a1', { roughness: 0.8 });
      const hexR = 0.2, frame = k.group(() => {
        k.box('#8a5a2c', 2.6, 2.0, 0.1, [0, 1.15, -0.2]);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
          const x = (c - 2) * hexR * 1.8 + (r % 2 ? hexR * 0.9 : 0), y = 0.55 + r * hexR * 1.56;
          k.mesh(new CylinderGeometry(hexR, hexR, 0.25, 6, 1, true), mat('#c98f2a', { side: 2 }), [x, y, -0.05], [Math.PI / 2, 0, 0]);
          k.mesh(new CylinderGeometry(hexR, hexR, 0.02, 6), mat('#4a2e12'), [x, y, -0.17], [Math.PI / 2, 0, 0]);
          const fill = k.mesh(new CylinderGeometry(hexR * 0.92, hexR * 0.92, 0.2, 6), honey, [x, y, -0.07], [Math.PI / 2, 0, 0]);
          const cap = k.mesh(new CylinderGeometry(hexR * 0.95, hexR * 0.95, 0.02, 6), capM, [x, y, 0.08], [Math.PI / 2, 0, 0]);
          cells.push({ fill, cap });
        }
      });
      void frame;
      const bee = k.model('beeSpecimen', 0.85, [1.15, 1.2, 0.5], -0.6);
      const st = steam(k, 12, '#f4f8fb', 0.06, 0.5);
      return (p, t) => {
        honey.color.set(mixc('#f4ec9a', '#d99a1e', ramp(p, 0.1, 0.85))); honey.opacity = lerp(0.55, 0.95, p);
        cells.forEach(({ fill, cap }, i) => { const f = clamp(ramp(p, 0, 0.25) * (0.6 + (i % 3) * 0.2)); fill.scale.y = Math.max(0.02, lerp(f, 0.8, ramp(p, 0.3, 0.8))); fill.position.z = -0.17 + fill.scale.y * 0.1; cap.visible = p > 0.8 + (i % 5) * 0.03; });
        bee.position.set(1.15 + Math.sin(t * 1.3) * 0.15, 1.2 + Math.sin(t * 2.1) * 0.12, 0.5);
        st.update(t, p > 0.25 && p < 0.85 ? 0.9 : 0, 0, 1.2, 0.2, 0.8, 0.8);
      };
    },
  },

  'তেল': {
    ctl: 'ঘানি কত পাক ঘুরল', ends: ['শুরু', 'অনেক পাক'], start: 0.05,
    say: (p) => p < 0.3 ? 'সরিষার বীজ ঘানিতে চাপ খাচ্ছে। বীজের ভেতরে জমা আছে স্নেহ।'
      : p < 0.75 ? 'চাপে চাপে বীজ ফেটে তেল বেরিয়ে নালা দিয়ে বোতলে যাচ্ছে।'
      : 'বোতল ভরল সরিষার তেলে! পড়ে রইল শুকনো খৈল, যা গরুর খাবার হয়।',
    goals: [
      { ask: 'বোতলটা তেলে ভরে ফেলো।', at: [0.85, 1], yes: 'বীজ চেপে তেল বের করাকে বলে নিষ্কাশন। আগে ঘানিতেই করা হতো।' },
      { ask: 'অর্ধেক বীজ পেষা হলে বোতল কতটা ভরে?', at: [0.4, 0.6], yes: 'যত বীজ পেষা হয়, তত তেল বেরোয়। বীজের জমা স্নেহই এই তেল।' },
    ],
    build(k) {
      k.box('#9a7a52', 3.6, 0.1, 1.5, [0, -0.05, 0]);
      k.model('mustard', 0.7, [-1.45, 0, 0.3]);
      const mortar = k.lathe('#7a4f2c', [[0, 0], [0.5, 0], [0.55, 0.9], [0.4, 0.9], [0.32, 0.3], [0, 0.3]], [0, 0, 0]);
      void mortar;
      const pestle = k.group(() => { k.taper('#5a3a1c', 0.08, 0.12, 1.6, [0, 0.8, 0]); k.rod('#6b4524', 0.05, 1.6, [0.75, 1.35, 0], [0, 0, 1.25]); }, [0, 0.35, 0]);
      const seeds = k.swarm('#c49a2a', 30, 0.04);
      k.box('#6b4524', 0.5, 0.04, 0.08, [0.75, 0.42, 0.2], [0, 0, -0.4]);
      const oil = mat(COL.oil, { transparent: true, opacity: 0.85, roughness: 0.1 });
      k.lathe(glass('#f0f6e0', 0.28), [[0, 0], [0.2, 0], [0.22, 0.6], [0.1, 0.75], [0.08, 0.9], [0.06, 0.9], [0.08, 0.75], [0.2, 0.6], [0.18, 0.02], [0, 0.02]], [1.25, 0, 0.25]);
      const fill = k.rod(oil, 0.19, 1, [1.25, 0, 0.25]);
      const drip = k.swarm(COL.oil, 5, 0.035, 'drop');
      const cake = k.swarm('#6b4a2a', 16, 0.08, 'box');
      return (p, t) => {
        pestle.rotation.y = t * 1.2 * (p > 0.02 ? 1 : 0);
        for (let i = 0; i < 30; i++) { const [x, z] = discPt(i, 30, 0.36); seeds.put(i, x, 0.85 - (i % 4) * 0.04, z, i / 30 >= p ? 1 : 0); } seeds.done();
        const h = Math.max(0.01, p * 0.55); fill.scale.y = h; fill.position.y = 0.02 + h / 2;
        for (let i = 0; i < 5; i++) { const u = (t * 1.5 + i / 5) % 1; drip.put(i, lerp(0.55, 1.15, u), lerp(0.5, 0.75, Math.sin(u * Math.PI) * 0.3) - u * 0.1, 0.22, p > 0.03 && p < 0.99 ? 1 : 0); } drip.done();
        for (let i = 0; i < 16; i++) { const [x, z] = discPt(i, 16, 0.3); cake.put(i, -0.75 + x, 0.07 + (i % 3) * 0.04, 0.5 + z, i / 16 < p ? 1 : 0); } cake.done();
      };
    },
  },

  'লবণ': {
    ctl: 'রোদে কত দিন রাখলে', ends: ['প্রথম দিন', 'অনেক দিন'], start: 0.05,
    say: (p) => p < 0.3 ? 'উপকূলের মাঠে সমুদ্রের লোনা পানি ঢুকিয়ে আটকে রাখা হয়েছে।'
      : p < 0.85 ? 'রোদে পানি বাষ্প হয়ে উড়ছে। পানি কমছে, লবণ জমছে।'
      : 'পানি সব উড়ে গেল। পড়ে রইল সাদা লবণের স্তর! এবার তুলে পরিষ্কার করা হবে।',
    goals: [
      { ask: 'সব পানি উড়িয়ে সাদা লবণ বের করো।', at: [0.88, 1], yes: 'রোদের তাপে পানি বাষ্প হয়, লবণ উড়তে পারে না, তাই পড়ে থাকে।' },
      { ask: 'মাঠে অর্ধেক পানি, অর্ধেক লবণ: কখন?', at: [0.4, 0.62], yes: 'যত পানি ওড়ে, তত বেশি লবণ ভেসে ওঠে আর জমে।' },
    ],
    build(k) {
      k.box(mat('#2f7fb8', { roughness: 0.2 }), 3.8, 0.12, 0.6, [0, -0.02, -1.0]);
      k.box('#9a8a6a', 3.8, 0.1, 1.6, [0, -0.05, 0.1]);
      const water: ReturnType<typeof k.box>[] = [];
      for (let i = 0; i < 3; i++) {
        const x = -1.2 + i * 1.2;
        for (const dx of [-0.53, 0.53]) k.box('#7a6a4a', 0.06, 0.16, 1.3, [x + dx, 0.08, 0.1]);
        for (const dz of [-0.62, 0.62]) k.box('#7a6a4a', 1.1, 0.16, 0.06, [x, 0.08, 0.1 + dz]);
        water.push(k.box(mat('#5ab0e0', { transparent: true, opacity: 0.8, roughness: 0.1 }), 1.0, 0.12, 1.18, [x, 0.06, 0.1]));
      }
      const salt = k.swarm('#ffffff', 90, 0.05, 'box', { roughness: 0.9 });
      const s = sun(k, [1.3, 2.3, -0.8], 0.32);
      const st = steam(k, 16, '#eef6fb', 0.07, 0.4);
      void s;
      return (p, t) => {
        const w = 1 - ramp(p, 0.05, 0.88);
        water.forEach((m) => { m.scale.y = Math.max(0.02, w); m.position.y = 0.002 + 0.06 * w; m.visible = w > 0.01; });
        for (let i = 0; i < 90; i++) { const b = i % 3, [x, z] = discPt(Math.floor(i / 3), 30, 0.5); salt.put(i, -1.2 + b * 1.2 + x * 0.95, 0.03 + w * 0.1, 0.1 + z * 1.1, ramp(p, 0.15 + (i % 7) * 0.07, 0.6 + (i % 7) * 0.05) * (0.7 + (i % 3) * 0.25)); } salt.done();
        st.update(t, w > 0.02 ? 0.8 : 0, 0, 0.3, 0.1, 1.3, 1);
      };
    },
  },
};
export default scenes;
