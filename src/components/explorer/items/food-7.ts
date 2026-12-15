/** নিরাপদ খাবার ও অভ্যাস: eight everyday safety habits, each shown as germs, time and heat. */
import { type CategoryScenes, type Kit, type V3, clamp, lerp, ramp, pick, num, mat, glass, glow, mixc, TAU } from './kit';
import { COL, table, plate, pot, burner, steam, cup, thermometer, germs, fly, clock, discPt } from './food-parts';

/** A cupped hand: palm plus four fingers and a thumb. */
function hand(k: Kit, pos: V3, side: 1 | -1) {
  return k.group(() => {
    const skin = '#c98f63';
    k.ball(skin, 0.2, [0, 0, 0]).scale.set(1, 1.15, 0.45);
    for (let i = 0; i < 4; i++) k.rod(skin, 0.045, 0.28, [-0.12 + i * 0.08, 0.32, 0]);
    k.rod(skin, 0.05, 0.22, [side * 0.2, 0.05, 0], [0, 0, side * -0.9]);
    k.rod(skin, 0.11, 0.35, [0, -0.35, 0]);
  }, pos);
}
/** A rectangular packet with a printed date tile. */
function packet(k: Kit, pos: V3, col: string, w: number, h: number, label: string) {
  return k.group(() => {
    k.box(col, w, h, 0.3, [0, h / 2, 0]);
    k.text(label, 0.24, [0, h + 0.18, 0.16], '#ffffff');
  }, pos);
}

const scenes: CategoryScenes = {
  'হাত ধোয়া': {
    ctl: 'কত সেকেন্ড সাবান ঘষলে', ends: ['শূন্য', 'ত্রিশ সেকেন্ড'], start: 0,
    say: (p) => { const s = Math.round(p * 30);
      return s === 0 ? 'হাতে অদৃশ্য জীবাণু! এখানে বড় করে দেখানো হলো।'
        : s < 10 ? `${num(s)} সেকেন্ড: শুধু পানি ছোঁয়ালে বা অল্প ঘষলে বেশির ভাগ জীবাণু রয়ে যায়।`
        : s < 20 ? `${num(s)} সেকেন্ড: সাবানের অণু জীবাণুর চর্বির আবরণ ভাঙছে। আরেকটু!`
        : `${num(s)} সেকেন্ড! আঙুলের ফাঁক, নখ, হাতের পিঠ সব ঘষা হলো। পানিতে ধুলেই হাত পরিষ্কার।`; },
    goals: [
      { ask: 'যথেষ্ট সময় ধরে হাত ঘষো।', at: [0.66, 1], yes: 'কমপক্ষে বিশ সেকেন্ড সাবান দিয়ে ঘষলে সাবান জীবাণু ভাঙার সময় পায়।' },
      { ask: 'তাড়াহুড়ো করে ধুলে কী থাকে, দেখো।', at: [0.1, 0.3], yes: 'অল্প সময়ে ধুলে অনেক জীবাণু হাতেই থেকে যায়।' },
    ],
    build(k) {
      k.box('#e8eef4', 2.6, 0.12, 1.3, [0, -0.06, 0]);
      k.lathe('#f4f7fa', [[0, 0], [0.7, 0], [0.75, 0.05], [0.7, 0.05], [0, 0.03]], [0, 0, 0]);
      k.tube('#c9ced8', [[0, 0, -0.6], [0, 1.9, -0.6], [0, 2.0, -0.4], [0, 1.9, -0.25]], 0.05);
      const water = k.rod(mat('#8fd0ff', { transparent: true, opacity: 0.6 }), 0.035, 1.0, [0, 1.35, -0.25]);
      const L = hand(k, [-0.25, 1.0, 0.1], -1), Rh = hand(k, [0.25, 1.0, 0.1], 1);
      L.rotation.z = -0.25; Rh.rotation.z = 0.25;
      const foam = k.swarm('#ffffff', 30, 0.06, 'ball', { transparent: true, opacity: 0.9 });
      const g = germs(k, 40, '#7ad04a', 0.04);
      k.box('#ff9ac8', 0.35, 0.12, 0.22, [0.9, 0.06, 0.3]);
      const tl = k.text('', 0.32, [1.15, 1.7, 0], '#fff1c9');
      return (p, t) => {
        const s = p * 30, rub = s > 0.5 && s < 29.5 ? 1 : 0;
        L.position.x = -0.22 + Math.sin(t * 8) * 0.04 * rub; Rh.position.x = 0.22 - Math.sin(t * 8) * 0.04 * rub;
        const left = Math.round(40 * Math.exp(-s / 6.5));
        g.update(t, left, [0, 1.1, 0.18], [0.75, 0.7, 0.1]);
        for (let i = 0; i < 30; i++) { const [x, z] = discPt(i, 30, 0.3); foam.put(i, x * 1.2, 1.0 + z * 1.4, 0.2, ramp(s, 1, 8) * (s > 29 ? 0 : 1)); } foam.done();
        water.visible = s > 29 || s < 0.5;
        tl.set(`${num(Math.round(s))} সেকেন্ড`);
      };
    },
  },

  'পানি ফোটানো': {
    ctl: 'কত মিনিট চুলায়', ends: ['এইমাত্র', 'দশ মিনিট'], start: 0,
    say: (p) => { const m = Math.round(p * 10);
      return m < 3 ? `${num(m)} মিনিট: পানি গরম হচ্ছে, জীবাণু এখনো বেঁচে।`
        : m < 6 ? `${num(m)} মিনিট: গরম পানি, কিন্তু ফোটেনি। শুধু গরম করলেই সব জীবাণু মরে না!`
        : m < 8 ? `${num(m)} মিনিট: টগবগ করে ফুটছে! আরও কিছুক্ষণ ফোটাতে হবে।`
        : `${num(m)} মিনিট: অন্তত এক-দুই মিনিট ফুটে জীবাণু মরে গেছে। ঠান্ডা করে ঢেকে রাখো।`; },
    goals: [
      { ask: 'পানি নিরাপদ করো: ফুটে ওঠার পর আরও কিছুক্ষণ চুলায় রাখো।', at: [0.8, 1], yes: 'পুরোপুরি ফুটিয়ে এক-দুই মিনিট রাখলে বেশির ভাগ জীবাণু মারা যায়।' },
      { ask: 'গরম হয়েছে কিন্তু ফোটেনি, এমন সময় খোঁজো।', at: [0.3, 0.55], yes: 'শুধু গরম করা যথেষ্ট নয়, পুরো ফুটতে দিতে হয়।' },
    ],
    build(k) {
      const b = burner(k, [-0.4, 0, 0], 0.5);
      const pt = pot(k, 0.6, 0.35, [-0.4, 0.18, 0], '#c9ced8', COL.water); pt.level(0.85);
      const g = germs(k, 30, '#7ad04a', 0.04);
      const bub = k.swarm('#ffffff', 24, 0.04, 'ball', { transparent: true, opacity: 0.8 });
      const st = steam(k, 14);
      const th = thermometer(k, [0.75, 0.05, 0.2], 1.4), tl = k.text('', 0.28, [0.75, 1.75, 0.2], '#ffd0a0');
      const ck = clock(k, [1.4, 1.2, -0.2], 0.3);
      return (p, t) => {
        const m = p * 10; b.set(0.8, t);
        const c = Math.min(100, 28 + m * 12.5); th.set(c / 110); tl.set(`${num(Math.round(c))}°`);
        const boil = ramp(m, 5.6, 6.2), dead = ramp(m, 6.2, 8);
        g.update(t, Math.round(30 * (1 - dead)), [-0.4, 0.5, 0], [0.9, 0.06, 0.8]);
        g.swarm.mesh.visible = dead < 1;
        for (let i = 0; i < 24; i++) { const u = (t * 1.5 + i / 24) % 1, [x, z] = discPt(i, 24, 0.45); bub.put(i, -0.4 + x, 0.47 + Math.abs(Math.sin(t * 7 + i)) * 0.05, z, boil * (1 - u * 0.3)); } bub.done();
        st.update(t, ramp(m, 3, 6), -0.4, 0.6, 0, 0.35, 0.8);
        ck.set(m / 5);
      };
    },
  },

  'মেয়াদ দেখা': {
    ctl: 'আজকের তারিখ', ends: ['মেয়াদের অনেক আগে', 'মেয়াদের অনেক পরে'], start: 0.1, steps: 21,
    say: (p) => { const d = Math.round((p - 0.5) * 20);
      return d < 0 ? `মেয়াদ শেষ হতে আরও ${num(-d)} দিন বাকি। দুধ আর বিস্কুট দুটোই ঠিক আছে।`
        : d === 0 ? 'আজই মেয়াদের শেষ দিন! তারিখটা সবসময় প্যাকেটে দেখে নাও।'
        : d < 6 ? `মেয়াদ পেরিয়েছে ${num(d)} দিন। দুধে জীবাণু বাড়ছে, প্যাকেট ফুলে উঠছে। এটা আর খাওয়া যাবে না।`
        : `মেয়াদ পেরিয়েছে ${num(d)} দিন। দুধ নষ্ট। শুকনো বিস্কুট শুধু নরম হয়েছে, কিন্তু মেয়াদ পেরোলে না খাওয়াই নিরাপদ।`; },
    goals: [
      { ask: 'দুধ খাওয়ার শেষ নিরাপদ দিনে যাও।', at: [0.5, 0.5], yes: 'প্যাকেটের তারিখের পরে দুধের মতো তাড়াতাড়ি নষ্ট হওয়া খাবার খাওয়া যাবে না।' },
      { ask: 'মেয়াদ পেরোলে দুধের কী হয়, দেখো।', at: [0.75, 1], yes: 'মেয়াদের পরে জীবাণু বাড়ে। শুকনো খাবার দেরিতে নষ্ট হয়, তরল খাবার দ্রুত।' },
    ],
    build(k) {
      table(k, 3.2, 1.4);
      const milk = k.group(() => { k.box('#f4f7fb', 0.6, 0.9, 0.4, [0, 0.45, 0]); k.box('#5aa9ff', 0.6, 0.25, 0.41, [0, 0.6, 0]); k.shape('#f4f7fb', [[-0.3, 0], [0.3, 0], [0, 0.2]], 0.4, [0, 0.9, -0.2]); }, [-0.7, 0, 0.1]);
      k.text('দুধ', 0.24, [-0.7, -0.2, 0.5], '#ffffff');
      const bisc = packet(k, [0.35, 0, 0.1], '#e0a83a', 0.7, 0.45, 'বিস্কুট');
      void bisc;
      const g = germs(k, 30, '#7ad04a', 0.035);
      const date = k.tile('', 1.5, 0.45, [0, 1.65, 0], '#ffffff', '#1a2440');
      return (p, t) => {
        const d = (p - 0.5) * 20, bad = ramp(d, 0.5, 6);
        milk.scale.set(1 + bad * 0.15, 1 + bad * 0.05, 1 + bad * 0.35);
        g.update(t, Math.round(bad * 30), [-0.7, 0.55, 0.1], [0.7, 0.9, 0.6]);
        const n = Math.round(d); date.set(n === 0 ? 'আজ শেষ দিন' : n < 0 ? `বাকি ${num(-n)} দিন` : `পেরিয়েছে ${num(n)} দিন`);
      };
    },
  },

  'ফরমালিন': {
    ctl: 'বাজারে কত দিন', ends: ['আজ ধরা', 'পাঁচ দিন'], start: 0,
    say: (p) => { const d = Math.round(p * 5);
      return d === 0 ? 'দুটো একই রকম তাজা মাছ। একটায় গোপনে ফরমালিন দেওয়া হয়েছে। কোনটা?'
        : d < 3 ? `${num(d)} দিন: সাধারণ মাছ নরম আর ম্লান হচ্ছে, মাছি বসছে। অন্যটা একই রকম চকচকে!`
        : `${num(d)} দিন! স্বাভাবিক মাছ পচে গেছে, কিন্তু একটা এখনো "তাজা"। এত দিন না পচাটাই সন্দেহের লক্ষণ।`; },
    goals: [
      { ask: 'কোন মাছে ফরমালিন, বোঝার মতো সময় পর্যন্ত অপেক্ষা করো।', at: [0.55, 1], yes: 'মাছ স্বাভাবিকভাবে পচে। অস্বাভাবিকভাবে অনেক দিন তাজা দেখালে সতর্ক হতে হবে।' },
      { ask: 'প্রথম দিনে কি চোখে দেখে আলাদা করা যায়? দেখো।', at: [0, 0.1], yes: 'না! তাই বিশ্বস্ত জায়গা থেকে কেনা আর অভিযানের মতো সরকারি তদারকি জরুরি।' },
    ],
    build(k) {
      k.box('#6b4a2e', 3.4, 0.12, 1.3, [0, -0.06, 0]);
      const leafPlate = (x: number) => k.disc('#3f8a3a', 0.6, [x, 0.01, 0.1]);
      leafPlate(-0.8); leafPlate(0.8);
      const f1 = k.model('fishSmall', 1.0, [-0.8, 0.05, 0.1], Math.PI / 2);
      k.model('fishSmall', 1.0, [0.8, 0.05, 0.1], Math.PI / 2);
      const dull = k.disc(mat('#7a6a40', { transparent: true, opacity: 0 }), 0.55, [-0.8, 0.2, 0.1]);
      const flies = [0, 1, 2, 3].map(() => fly(k, [0, 0, 0], 1.0));
      const smell = k.swarm('#b8c86a', 12, 0.04, 'ball', { transparent: true, opacity: 0.8 });
      const sh = k.swarm('#ffffff', 6, 0.03, 'ball', { emissive: '#ffffff', emissiveIntensity: 1 });
      k.text('মাছ ক', 0.26, [-0.8, 1.25, 0.1], '#fff1c9'); k.text('মাছ খ', 0.26, [0.8, 1.25, 0.1], '#fff1c9');
      const tag = k.text('', 0.3, [0, 1.65, 0], '#fff1c9');
      return (p, t) => {
        const d = p * 5, rot = ramp(d, 0.3, 4);
        (dull.material as ReturnType<typeof mat>).opacity = rot * 0.55;
        f1.scale.y = 1 - rot * 0.15;
        flies.forEach((f, i) => { f.visible = rot > 0.2 + i * 0.15; const a = t * (1.5 + i * 0.3) + i * 2; f.position.set(-0.8 + Math.cos(a) * 0.4, 0.35 + Math.abs(Math.sin(a * 1.7)) * 0.3, 0.1 + Math.sin(a) * 0.25); });
        for (let i = 0; i < 12; i++) { const u = (t * 0.4 + i / 12) % 1; smell.put(i, -0.8 + Math.sin(i * 2 + u * 5) * 0.2, 0.3 + u * 0.7, 0.1, rot * (1 - u)); } smell.done();
        for (let i = 0; i < 6; i++) sh.put(i, 0.55 + i * 0.1, 0.22, 0.15, Math.abs(Math.sin(t * 2 + i)) * 1.0); sh.done();
        tag.set(Math.round(d) === 0 ? 'আজ ধরা' : `${num(Math.round(d))} দিন পর`);
      };
    },
  },

  'রাস্তার খাবার': {
    ctl: 'কোন দোকান', ends: ['খোলা, ঠান্ডা', 'ঢাকা, গরম'], start: 0, steps: 4,
    say: (p) => pick(p, [
      'খাবার খোলা, অনেকক্ষণ আগের বানানো। ধুলা উড়ে পড়ছে, মাছি বসছে।',
      'খোলা, তবে এইমাত্র গরম গরম ভাজা। তাপে জীবাণু কম, কিন্তু ধুলা পড়ছে।',
      'কাচের বাক্সে ঢাকা, তবে ঠান্ডা আর পুরনো। ধুলা-মাছি নেই, জীবাণু কিছু আছে।',
      'ঢাকা আর গরম গরম পরিবেশন: সবচেয়ে কম জীবাণু। এমন দোকান বেছে নাও!',
    ]),
    goals: [
      { ask: 'সবচেয়ে নিরাপদ দোকানটা খুঁজে বের করো।', at: [0.9, 1], yes: 'ঢাকা আর গরম খাবারে ধুলা, মাছি আর জীবাণুর ঝুঁকি কম।' },
    ],
    build(k) {
      k.box('#8a6a48', 2.6, 0.9, 1.0, [0, 0.45, 0]);
      k.box('#c9a06a', 2.7, 0.06, 1.1, [0, 0.92, 0]);
      for (const x of [-1.3, 1.3]) k.rod('#6b4a2e', 0.04, 1.5, [x, 1.65, -0.4]);
      k.box('#e5484d', 2.9, 0.06, 1.2, [0, 2.4, -0.2]);
      const tray = k.disc('#c9ced8', 0.55, [-0.2, 0.96, 0.05]);
      void tray;
      const food = k.swarm('#d8902a', 14, 0.09, 'ball');
      const glassBox = k.box(glass('#eaf6ff', 0.25), 1.3, 0.5, 0.9, [-0.2, 1.2, 0.05]);
      const pan = k.group(() => { burner(k, [0, 0, 0], 0.25).set(0.8, 0); k.lathe(mat('#2b2f38', { metalness: 0.5, side: 2 }), [[0, 0], [0.3, 0.02], [0.4, 0.15], [0.38, 0.15], [0.28, 0.05], [0, 0.04]], [0, 0.18, 0]); }, [0.85, 0.95, 0]);
      const st = steam(k, 10);
      const dust = k.swarm('#c9b490', 24, 0.025);
      const flies = [0, 1].map(() => fly(k, [0, 0, 0], 1.0));
      const g = germs(k, 30, '#7ad04a', 0.035);
      return (p, t) => {
        const s = Math.round(p * 3), covered = s >= 2, hot = s === 1 || s === 3;
        glassBox.visible = covered; pan.visible = hot;
        for (let i = 0; i < 14; i++) { const [x, z] = discPt(i, 14, 0.4); food.put(i, -0.2 + x, 1.02, 0.05 + z, 1); food.tint(i, hot ? '#e8a030' : '#a8782a'); } food.done();
        st.update(t, hot ? 1 : 0, -0.2, 1.1, 0.05, 0.3, 0.7);
        for (let i = 0; i < 24; i++) { const u = (t * 0.3 + i / 24) % 1; dust.put(i, lerp(-1.6, 0.2, u) + Math.sin(i) * 0.2, 1.6 - u * 0.6 + Math.sin(i * 3) * 0.1, 0.05 + Math.cos(i) * 0.3, covered ? 0 : 1); } dust.done();
        flies.forEach((f, i) => { f.visible = !covered && !hot; const a = t * 2 + i * 3; f.position.set(-0.2 + Math.cos(a) * 0.35, 1.2 + Math.abs(Math.sin(a * 2)) * 0.2, 0.05 + Math.sin(a) * 0.3); });
        g.update(t, [30, 12, 9, 2][s]!, [-0.2, 1.15, 0.05], [1.0, 0.3, 0.7]);
      };
    },
  },

  'খাবার ঢেকে রাখা': {
    ctl: 'ঢাকনা কতটা খোলা', ends: ['পুরো ঢাকা', 'পুরো খোলা'], start: 1,
    say: (p) => p < 0.08 ? 'ঢাকনা বন্ধ: মাছি আর ধুলা খাবার ছুঁতে পারছে না।'
      : p < 0.5 ? 'একটু ফাঁক রইল, আর মাছি সেই ফাঁক খুঁজে নিল!'
      : 'খোলা খাবারে মাছি বসছে। মাছি নোংরা জায়গা থেকে জীবাণু পায়ে করে নিয়ে আসে।',
    goals: [
      { ask: 'মাছি আর ধুলা থেকে খাবার রক্ষা করো।', at: [0, 0.06], yes: 'ঢেকে রাখা সবচেয়ে সহজ উপায়। পুরনো দিনে জালের মিট সেফও ব্যবহার হতো।' },
    ],
    build(k) {
      table(k, 3.0, 1.4);
      plate(k, 0.6, [-0.2, 0, 0.1]);
      const rice = k.swarm('#f4f1e6', 30, 0.06);
      for (let i = 0; i < 30; i++) { const [x, z] = discPt(i, 30, 0.38); rice.put(i, -0.2 + x, 0.08 + (0.38 - Math.hypot(x, z)) * 0.4, 0.1 + z, 1); } rice.done();
      const lid = k.group(() => { k.lathe(mat('#c9ced8', { metalness: 0.5, roughness: 0.3, side: 2 }), [[0, 0.35], [0.3, 0.3], [0.58, 0.08], [0.64, 0], [0.62, 0], [0.56, 0.07], [0.28, 0.28], [0, 0.33]], [0.62, 0, 0]); k.ball('#3a3f4a', 0.06, [0.62, 0.38, 0]); }, [-0.82, 0.02, 0.1]);
      const flies = [0, 1, 2, 3, 4].map(() => fly(k, [0, 0, 0], 1.1));
      const g = germs(k, 24, '#7ad04a', 0.035);
      return (p, t) => {
        lid.rotation.z = p * 1.9;
        flies.forEach((f, i) => {
          const land = i < Math.round(p * 5), a = t * (1.2 + i * 0.2) + i * 2;
          if (land) f.position.set(-0.2 + Math.cos(i * 1.3) * 0.25, 0.2 + Math.abs(Math.sin(t * 6 + i)) * 0.03, 0.1 + Math.sin(i * 1.3) * 0.2);
          else f.position.set(0.9 + Math.cos(a) * 0.35, 0.9 + Math.sin(a * 1.5) * 0.25, 0.1 + Math.sin(a) * 0.3);
        });
        g.update(t, Math.round(p * 24), [-0.2, 0.22, 0.1], [0.7, 0.1, 0.6]);
      };
    },
  },

  'দাঁত ব্রাশ': {
    ctl: 'দিনে কয়বার ব্রাশ', ends: ['একবারও না', 'দুইবার'], start: 0, steps: 3,
    say: (p) => pick(p, [
      'ব্রাশ নেই: খাবারের কণা খেয়ে ব্যাকটেরিয়া অ্যাসিড বানাচ্ছে, এনামেলে গর্ত হচ্ছে!',
      'দিনে একবার: ব্যাকটেরিয়া অনেক কম, তবু রাতে লালা কম থাকায় আবার বাড়ে।',
      'সকালে আর রাতে ঘুমানোর আগে: দাঁত পরিষ্কার, এনামেল সুরক্ষিত!',
    ]),
    goals: [
      { ask: 'দাঁতকে পুরো সুরক্ষিত রাখো।', at: [0.9, 1], yes: 'দিনে অন্তত দুইবার, বিশেষ করে ঘুমানোর আগে ব্রাশ করা জরুরি।' },
      { ask: 'একবারও ব্রাশ না করলে কী হয়, দেখো।', at: [0, 0.1], yes: 'এনামেল একবার ক্ষয় হলে হাড়ের মতো নিজে নিজে সারে না।' },
    ],
    build(k) {
      const enamel = mat('#f8f6ee', { roughness: 0.25 });
      k.group(() => {
        k.ball(enamel, 0.55, [0, 1.1, 0]).scale.set(1, 0.75, 0.85);
        for (const s of [-1, 1]) k.taper(enamel, 0.08, 0.22, 0.9, [s * 0.22, 0.45, 0], [0, 0, s * 0.12]);
        k.box('#e89aa8', 1.6, 0.75, 0.9, [0, 0.42, 0]);
      }, [-0.4, 0, 0]);
      const hole = k.ball('#3a2a1a', 0.12, [-0.4, 1.45, 0.25]);
      const plaque = k.swarm('#e8d870', 26, 0.05, 'ball', { roughness: 0.9 });
      const g = germs(k, 30, '#7ad04a', 0.035);
      const brush = k.group(() => { k.box('#5aa9ff', 1.0, 0.08, 0.1, [0, 0, 0]); k.box('#ffffff', 0.28, 0.12, 0.1, [-0.36, 0.1, 0]); }, [0.75, 1.3, 0.2]);
      const sunM = k.ball(glow('#ffd34a'), 0.15, [1.1, 2.0, -0.2]), moon = k.ball(glow('#e8ecff'), 0.13, [1.45, 2.0, -0.2]);
      return (p, t) => {
        const s = Math.round(p * 2);
        hole.scale.setScalar([1.4, 0.5, 0.01][s]!);
        g.update(t, [30, 10, 2][s]!, [-0.4, 1.2, 0.1], [1.2, 0.6, 0.6]);
        for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI, r = 0.55; plaque.put(i, -0.4 + Math.cos(a) * r * 0.95, 0.85 + Math.sin(a) * 0.12 + (i % 2) * 0.05, 0.4 - Math.abs(Math.cos(a)) * 0.1, [1, 0.4, 0][s]!); } plaque.done();
        brush.visible = s > 0; brush.position.x = 0.75 + Math.sin(t * 6) * 0.08;
        sunM.visible = s >= 1; moon.visible = s >= 2;
      };
    },
  },

  'চিনি ও লবণ কমানো': {
    ctl: 'কত সপ্তাহ ধরে কম চিনির অভ্যাস', ends: ['শুরু', 'আট সপ্তাহ'], start: 0,
    say: (p) => { const w = Math.round(p * 8);
      return w === 0 ? 'চায়ে তিন চামচ চিনি না দিলে মিষ্টি লাগে না। জিভ বেশি চিনিতে অভ্যস্ত।'
        : w < 4 ? `${num(w)} সপ্তাহ ধরে একটু একটু কম চিনি। জিভের স্বাদ-কোরক মানিয়ে নিচ্ছে।`
        : w < 7 ? `${num(w)} সপ্তাহ: এখন দুই চামচেই আগের মতো মিষ্টি লাগছে!`
        : `${num(w)} সপ্তাহ পর এক চামচেই যথেষ্ট মিষ্টি। লবণের বেলাতেও জিভ একইভাবে মানিয়ে নেয়।`; },
    goals: [
      { ask: 'জিভকে এমনভাবে অভ্যস্ত করো যাতে এক চামচেই মিষ্টি লাগে।', at: [0.85, 1], yes: 'ধীরে ধীরে কমালে স্বাদ-কোরক কম চিনি-লবণেই সন্তুষ্ট হতে শেখে।' },
      { ask: 'মাঝপথে কয় চামচ লাগছে, দেখো।', at: [0.45, 0.75], yes: 'হঠাৎ নয়, একটু একটু করে কমানোই সহজ।' },
    ],
    build(k) {
      table(k, 3.0, 1.4);
      const tea = cup(k, [-0.55, 0, 0.1], 0.7, 0.3, '#b8742a'); tea.set(0.8);
      k.ring('#f4f1ea', 0.12, 0.03, [-0.2, 0.4, 0.1], [0, Math.PI / 2, 0]);
      const spoons = [0, 1, 2].map((i) => k.group(() => { k.rod('#c9ced8', 0.02, 0.5, [0, 0.25, 0], [0, 0, 0.3]); k.ball('#c9ced8', 0.08, [-0.08, 0.02, 0]).scale.y = 0.4; k.ball('#ffffff', 0.06, [-0.08, 0.05, 0]); }, [0.35 + i * 0.32, 0.05, 0.3]));
      const tongue = mat('#e88a96');
      k.ball(tongue, 0.35, [0.9, 1.2, -0.1]).scale.set(1, 0.35, 0.7);
      const buds = k.swarm('#ffd0d8', 18, 0.04, 'ball', { emissive: '#ff8aa0', emissiveIntensity: 0.2 });
      const sens = k.bar('#ff8ab0', 0.24, 1.0, [-1.35, 0, -0.3], 'স্বাদ বোঝা');
      const tag = k.text('', 0.28, [-0.55, 1.25, 0.1], '#fff1c9');
      return (p, t) => {
        const w = p * 8, need = w < 3.5 ? 3 : w < 6.5 ? 2 : 1;
        spoons.forEach((s, i) => { s.visible = i < need; });
        const g = ramp(w, 0, 8);
        for (let i = 0; i < 18; i++) { const [x, z] = discPt(i, 18, 0.28); buds.put(i, 0.9 + x * 1.0, 1.32, -0.1 + z * 0.7, 0.6 + g * 0.9 + Math.sin(t * 3 + i) * 0.05); buds.tint(i, mixc('#ffd0d8', '#ff7aa0', g)); } buds.done();
        sens.set(0.25 + g * 0.7);
        tag.set(`${num(need)} চামচ`);
      };
    },
  },
};
export default scenes;
