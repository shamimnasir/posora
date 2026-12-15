/** রান্নার বিজ্ঞান: eight kitchen experiments about heat, water, microbes and time. */
import { type CategoryScenes, type Kit, type V3, clamp, lerp, ramp, pick, num, mat, glass, glow, mixc, TAU } from './kit';
import { COL, table, plate, pot, burner, steam, thermometer, germs, grains, discPt, heap } from './food-parts';

/** A tray of potato sticks; tint(c) colours them all. */
function fries(k: Kit, n: number, pos: V3, spread = 0.35) {
  const s = k.swarm('#ffffff', n, 0.05, 'box');
  return {
    put(lift: number, c: Parameters<typeof s.tint>[1], t = 0) {
      for (let i = 0; i < n; i++) { const [x, z] = discPt(i, n, spread); s.put(i, pos[0] + x, pos[1] + lift + Math.sin(t * 3 + i) * 0.01, pos[2] + z, 1); s.tint(i, c); }
      s.done();
    },
    s,
  };
}

const scenes: CategoryScenes = {
  'সেদ্ধ': {
    ctl: 'কত উঁচু পাহাড়ে রান্না', ends: ['সমুদ্রের ধারে', 'এভারেস্টের চূড়া'], start: 0,
    say: (p) => { const h = Math.round(p * 8848 / 100) * 100, b = Math.round(100 - p * 8848 / 300);
      return p < 0.05 ? 'সমুদ্রের ধারে পানি ফোটে ১০০ ডিগ্রিতে। ভাত সেদ্ধ হতে সময় স্বাভাবিক।'
        : p < 0.95 ? `প্রায় ${num(h)} মিটার উঁচুতে বাতাসের চাপ কম, পানি ফুটছে মাত্র ${num(b)} ডিগ্রিতে। রান্নায় সময় বেশি!`
        : `এভারেস্টের চূড়ায় পানি ফোটে প্রায় ${num(b)} ডিগ্রিতে। ফুটছে, কিন্তু ততটা গরম নয়, তাই ভাত সহজে সেদ্ধ হয় না।`; },
    goals: [
      { ask: 'যেখানে পানি প্রায় ৯০ ডিগ্রিতে ফোটে, সেখানে পাহাড়ে ওঠো।', at: [0.28, 0.37], yes: 'প্রায় তিন হাজার মিটার উঁচুতে পানি ৯০ ডিগ্রির কাছেই ফুটে যায়।' },
      { ask: 'সবচেয়ে উঁচুতে গিয়ে দেখো রান্নার সময় কত বাড়ে।', at: [0.95, 1], yes: 'চাপ কম হলে পানি কম তাপে ফোটে। খাবার কম গরম পানিতে থাকে বলে সেদ্ধ হতে বেশি সময় লাগে।' },
    ],
    build(k) {
      k.cone('#7a8a9a', 1.2, 2.4, [0.5, 1.2, -0.7]);
      k.cone('#f4f7fb', 0.34, 0.7, [0.5, 2.06, -0.7]);
      k.box('#3a8fb0', 3.6, 0.06, 1.0, [0, 0.0, 0.1]);
      const g = k.group(() => {
        burner(k, [0, 0, 0], 0.22).set(0.8, 0);
        const pt = pot(k, 0.25, 0.25, [0, 0.12, 0], '#8b95a8', COL.water); pt.level(0.8);
      });
      const st = steam(k, 8);
      const th = thermometer(k, [-1.35, 0.1, 0.3], 1.4);
      const tLab = k.text('', 0.3, [-1.35, 1.75, 0.3], '#ffd0a0');
      const time = k.bar('#ffd24a', 0.24, 1.2, [1.45, 0, 0.3], 'রান্নার সময়');
      return (p, t) => {
        const y = 0.03 + p * 2.15, r = 1.2 * (1 - y / 2.4) + 0.12, x = p < 0.02 ? -0.95 : 0.5 - r * 0.75, z = p < 0.02 ? 0.2 : -0.7 + r * 0.66;
        g.position.set(x, y, z);
        st.update(t, 0.7, x, y + 0.45, z, 0.15, 0.4);
        const b = 100 - p * 8848 / 300; th.set(ramp(b, 0, 110)); tLab.set(`${num(Math.round(b))}°`);
        time.set(clamp(0.2 * Math.pow(2, (100 - b) / 10)));
      };
    },
  },

  'ভাজা': {
    ctl: 'কতক্ষণ চুলায়', ends: ['এইমাত্র', 'অনেকক্ষণ'], start: 0,
    say: (p) => p < 0.25 ? 'একই আলু: এক পাত্রে পানি, অন্যটায় তেল। দুটোই গরম হচ্ছে।'
      : p < 0.5 ? 'পানি ১০০ ডিগ্রিতে পৌঁছে ফুটছে, আর এর বেশি গরম হচ্ছে না।'
      : p < 0.9 ? 'তেল উঠে যাচ্ছে আরও ওপরে! তেলের আলু সোনালি হচ্ছে, পানির আলু ফ্যাকাশে নরম।'
      : 'তেল প্রায় ১৮০ ডিগ্রি: আলুর গায়ে ম্যাইলার্ড বিক্রিয়ায় সোনালি-বাদামি মুচমুচে আবরণ!',
    goals: [
      { ask: 'পানির পাত্র কি ১০০ ডিগ্রির বেশি হয়? সময় বাড়িয়ে দেখো।', at: [0.6, 1], yes: 'না! ফুটন্ত পানি ১০০ ডিগ্রিতেই আটকে থাকে। তেল অনেক বেশি গরম হতে পারে।' },
      { ask: 'তেলের আলু সোনালি মুচমুচে করো।', at: [0.85, 1], yes: 'বেশি তাপে আলুর গায়ের চিনি আর আমিষ মিলে বাদামি রং ও মজার গন্ধ তৈরি করে।' },
    ],
    build(k) {
      const b1 = burner(k, [-0.75, 0, 0], 0.42), b2 = burner(k, [0.75, 0, 0], 0.42);
      const pw = pot(k, 0.5, 0.35, [-0.75, 0.18, 0], '#8b95a8', COL.water); pw.level(0.8);
      const po = pot(k, 0.5, 0.35, [0.75, 0.18, 0], '#3a3f4a', COL.oil); po.level(0.8); po.liq.transparent = true; po.liq.opacity = 0.75;
      const fw = fries(k, 10, [-0.75, 0.5, 0], 0.3), fo = fries(k, 10, [0.75, 0.5, 0], 0.3);
      const st = steam(k, 10), bub = k.swarm('#fff4c0', 16, 0.03, 'ball', { transparent: true, opacity: 0.8 });
      const t1 = thermometer(k, [-1.45, 0.1, 0.2], 1.3), t2 = thermometer(k, [1.45, 0.1, 0.2], 1.3);
      const l1 = k.text('', 0.28, [-1.45, 1.6, 0.2], '#cfeaff'), l2 = k.text('', 0.28, [1.45, 1.6, 0.2], '#ffd9a8');
      k.text('পানি', 0.26, [-0.75, -0.25, 0.6], '#cfeaff'); k.text('তেল', 0.26, [0.75, -0.25, 0.6], '#ffd9a8');
      return (p, t) => {
        b1.set(0.8, t); b2.set(0.8, t);
        const tw = Math.min(100, 30 + p * 200), to = 30 + p * 155;
        t1.set(tw / 200); t2.set(to / 200); l1.set(`${num(Math.round(tw))}°`); l2.set(`${num(Math.round(to))}°`);
        st.update(t, ramp(tw, 90, 100), -0.75, 0.6, 0, 0.3, 0.7);
        for (let i = 0; i < 16; i++) { const [x, z] = discPt(i, 16, 0.4); bub.put(i, 0.75 + x, 0.48 + Math.abs(Math.sin(t * 8 + i)) * 0.04, z, ramp(to, 120, 160) * 0.9); } bub.done();
        fw.put(0, mixc('#f2dc9a', '#ece2c0', p), t);
        fo.put(0, mixc('#f2dc9a', '#c9802a', ramp(to, 140, 185)), t);
      };
    },
  },

  'বাষ্পে রান্না': {
    ctl: 'কত মিনিট রান্না', ends: ['শুরু', 'অনেকক্ষণ'], start: 0,
    say: (p) => p < 0.15 ? 'একই রকম সবজি: বাঁ পাশে পানিতে ডোবানো, ডান পাশে পানির ওপরে ঝাঁঝরিতে।'
      : p < 0.7 ? 'পানিতে ডোবানো সবজি থেকে কিছু ভিটামিন পানিতে গুলে বেরিয়ে যাচ্ছে।'
      : 'সেদ্ধর পানি রঙিন, ভিটামিন অনেকটা পানিতে! বাষ্পের সবজিতে বেশির ভাগ রয়ে গেছে। তাই সেদ্ধর পানি স্যুপে কাজে লাগানো ভালো।',
    goals: [
      { ask: 'দুই পদ্ধতিতে ভিটামিন কতটা রইল, পাশাপাশি তুলনা করো।', at: [0.7, 1], yes: 'বাষ্পে রান্নায় সবজি পানি ছোঁয় না, তাই পানিতে গোলা ভিটামিন কম হারায়।' },
    ],
    build(k) {
      const b1 = burner(k, [-0.8, 0, 0], 0.42), b2 = burner(k, [0.8, 0, 0], 0.42);
      const pw = pot(k, 0.5, 0.45, [-0.8, 0.18, 0], '#8b95a8', COL.water); pw.level(0.85);
      const ps = pot(k, 0.5, 0.45, [0.8, 0.18, 0], '#8b95a8', COL.water); ps.level(0.3);
      k.disc(mat('#c9ced8', { metalness: 0.5, side: 2 }), 0.48, [0.8, 0.45, 0]);
      for (let i = 0; i < 12; i++) { const [x, z] = discPt(i, 12, 0.4); k.disc('#5a606a', 0.025, [0.8 + x, 0.452, z]); }
      const veg = (x: number, y: number) => { for (let i = 0; i < 7; i++) { const [dx, dz] = discPt(i, 7, 0.3); if (i % 2) k.taper('#f08a2a', 0.05, 0.06, 0.12, [x + dx, y, dz]); else { k.ball('#3f9a3a', 0.09, [x + dx, y + 0.05, dz]); k.rod('#7fbf5a', 0.03, 0.08, [x + dx, y - 0.03, dz]); } } };
      veg(-0.8, 0.45); veg(0.8, 0.52);
      const vit = k.swarm('#ffd24a', 30, 0.035, 'ball', { emissive: '#ffb000', emissiveIntensity: 0.6 });
      const st1 = steam(k, 8), st2 = steam(k, 8);
      const v1 = k.bar('#ffd24a', 0.36, 1.3, [-1.65, 0, 0.3], 'ভিটামিন'), v2 = k.bar('#ffd24a', 0.36, 1.3, [1.65, 0, 0.3], 'ভিটামিন');
      k.text('পানিতে', 0.26, [-0.8, 1.35, 0], '#cfeaff'); k.text('বাষ্পে', 0.26, [0.8, 1.35, 0], '#cfeaff');
      return (p, t) => {
        b1.set(0.7, t); b2.set(0.7, t);
        const lost = ramp(p, 0.05, 1) * 0.5, lostS = ramp(p, 0.05, 1) * 0.08;
        pw.liq.color.set(mixc(COL.water, '#d8c020', lost * 2));
        for (let i = 0; i < 30; i++) { const [x, z] = discPt(i, 30, 0.42), f = i / 30; const out = f < lost * 2; vit.put(i, -0.8 + x * (out ? 1 : 0.6), out ? 0.58 : 0.6 + (i % 3) * 0.04, z * (out ? 1 : 0.6) + (out ? 0 : 0), out ? 1.3 : 0.9); } vit.done();
        v1.set(1 - lost); v2.set(1 - lostS);
        st1.update(t, 0.6, -0.8, 0.7, 0, 0.3, 0.6); st2.update(t, 0.9, 0.8, 0.7, 0, 0.3, 0.6);
      };
    },
  },

  'খামির ফোলা': {
    ctl: 'ময়দা কোথায় রাখলে কত গরম', ends: ['ফ্রিজে', 'খুব গরম চুলার পাশে'], start: 0.1,
    say: (p) => { const c = Math.round(4 + p * 66);
      return c < 18 ? `${num(c)} ডিগ্রি: ঠান্ডায় খামির প্রায় ঘুমিয়ে, ময়দা ফুলছে খুব ধীরে।`
        : c < 45 ? `${num(c)} ডিগ্রি, কুসুম গরম: খামির চিনি খেয়ে গ্যাস বানাচ্ছে, ময়দা ফুলে উঠছে!`
        : c < 55 ? `${num(c)} ডিগ্রি: বেশি গরমে খামির কষ্টে আছে, ফোলা কমে আসছে।`
        : `${num(c)} ডিগ্রি: এত গরমে জীবন্ত খামির মরে গেছে। ময়দা আর ফুলবে না।`; },
    goals: [
      { ask: 'ময়দাকে সবচেয়ে বেশি ফোলাও।', at: [0.4, 0.55], yes: 'খামির একটা জীবন্ত ছত্রাক। কুসুম গরমে সবচেয়ে সক্রিয়, তাই ময়দা উষ্ণ জায়গায় রাখা হয়।' },
      { ask: 'এত গরম করো যে খামির আর কাজ করে না।', at: [0.8, 1], yes: 'বেশি তাপে খামির মরে যায়। তাই গরম পানি নয়, কুসুম গরম পানি দিয়ে মাখতে হয়।' },
    ],
    build(k) {
      table(k, 3.2, 1.4);
      k.lathe('#e0d8c8', [[0, 0], [0.3, 0], [0.62, 0.38], [0.6, 0.4], [0.28, 0.04], [0, 0.04]], [-0.45, 0, 0.1]);
      const dough = k.ball(mat('#f4e6c8', { roughness: 0.9 }), 0.4, [-0.45, 0.2, 0.1]);
      const holes = k.swarm('#d8c8a0', 20, 0.04);
      const cells = k.swarm('#c9e88a', 10, 0.07, 'ball', { emissive: '#9ad04a', emissiveIntensity: 0.3 });
      const co2 = k.swarm('#ffffff', 14, 0.03, 'ball', { transparent: true, opacity: 0.7 });
      const th = thermometer(k, [0.75, 0.05, 0.2], 1.3);
      const tl = k.text('', 0.28, [0.75, 1.6, 0.2], '#ffd0a0');
      k.text('খামির', 0.22, [1.3, 1.05, 0.2], '#d8ff9a');
      return (p, t) => {
        const c = 4 + p * 66, act = c < 55 ? Math.exp(-Math.pow((c - 37) / 14, 2)) : 0;
        const rise = 0.25 + act * 0.85; dough.scale.set(1 + rise * 0.3, rise, 1 + rise * 0.3); dough.position.y = 0.06 + rise * 0.3;
        for (let i = 0; i < 20; i++) { const [x, z] = discPt(i, 20, 0.35); holes.put(i, -0.45 + x * (1 + rise * 0.3), 0.06 + rise * 0.55, 0.1 + z * 0.5 + 0.18, act * 1.2); } holes.done();
        for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; cells.put(i, 1.3 + Math.cos(a) * 0.2, 0.65 + Math.sin(a) * 0.2, 0.2, (i < 4 + act * 6 ? 1 : 0) * (c >= 55 ? 0.8 : 1)); cells.tint(i, c >= 55 ? '#8a8a7a' : '#ffffff'); } cells.done();
        for (let i = 0; i < 14; i++) { const u = (t * (0.2 + act) + i / 14) % 1; co2.put(i, 1.3 + Math.sin(i * 2) * 0.25, 0.65 + u * 0.6, 0.2, act * (1 - u) * 1.5); } co2.done();
        th.set(c / 80); tl.set(`${num(Math.round(c))}°`);
      };
    },
  },

  'দই জমা': {
    ctl: 'উষ্ণ জায়গায় কত ঘণ্টা', ends: ['এইমাত্র', 'আট ঘণ্টা'], start: 0,
    say: (p) => { const h = Math.round(p * 8);
      return h === 0 ? 'কুসুম গরম দুধে এক চামচ পুরনো দই মেশানো হলো। দুধ এখনো তরল।'
        : h < 4 ? `${num(h)} ঘণ্টা: দইয়ের ব্যাকটেরিয়া বেড়ে চলেছে, দুধের চিনি ভেঙে অ্যাসিড বানাচ্ছে।`
        : h < 7 ? `${num(h)} ঘণ্টা: অ্যাসিডে দুধের আমিষ জমাট বাঁধছে, দুধ ঘন হচ্ছে।`
        : `${num(h)} ঘণ্টায় দই জমে গেছে! চামচ ঢোকালেও দাঁড়িয়ে থাকে।`; },
    goals: [
      { ask: 'দই পুরো জমিয়ে ফেলো।', at: [0.85, 1], yes: 'উপকারী ব্যাকটেরিয়ার বানানো অ্যাসিড দুধের আমিষকে জমাট বাঁধিয়ে দই বানায়।' },
      { ask: 'ব্যাকটেরিয়া অনেক বেড়েছে কিন্তু দই এখনো জমেনি, এমন সময় খোঁজো।', at: [0.25, 0.5], yes: 'প্রথমে ব্যাকটেরিয়া বাড়ে, তারপর যথেষ্ট অ্যাসিড জমলে দুধ জমে।' },
    ],
    build(k) {
      table(k, 3.0, 1.4);
      k.lathe('#a8582e', [[0, 0], [0.38, 0], [0.62, 0.32], [0.6, 0.5], [0.56, 0.5], [0.56, 0.33], [0.35, 0.05], [0, 0.05]], [-0.45, 0, 0.1]);
      const milk = mat('#f6f2e6', { roughness: 0.3 });
      const top = k.disc(milk, 0.55, [-0.45, 0.45, 0.1]);
      const spoon = k.group(() => { k.rod('#c9ced8', 0.025, 0.7, [0, 0.35, 0]); k.ball('#c9ced8', 0.07, [0, 0, 0]).scale.y = 0.5; }, [-0.45, 0.45, 0.1]);
      const bac = germs(k, 40, '#5aa9ff', 0.03);
      const acid = k.bar('#9aff6a', 0.26, 1.2, [0.7, 0, -0.2], 'অ্যাসিড');
      k.ball('#f0f0f0', 0.0001, [0, 0, 0]);
      const tag = k.text('', 0.28, [-0.45, 1.5, 0.1], '#fff1c9');
      return (p, t) => {
        const h = p * 8, grow = clamp(Math.pow(2, h * 0.9) / Math.pow(2, 7.2)), set = ramp(h, 4, 7);
        bac.update(t, Math.round(4 + grow * 36), [-0.45, 0.75, 0.1], [1.0, 0.5, 0.9]);
        acid.set(0.03 + ramp(h, 0.5, 7) * 0.9);
        milk.color.set(mixc('#f6f2e6', '#fffdf6', set)); milk.roughness = lerp(0.1, 0.9, set);
        top.position.y = 0.45 + (1 - set) * Math.sin(t * 3) * 0.008;
        const tilt = (1 - set) * 0.9; spoon.rotation.z = tilt; spoon.position.y = 0.45 - set * 0.15;
        tag.set(Math.round(h) === 0 ? 'এইমাত্র' : `${num(Math.round(h))} ঘণ্টা`);
      };
    },
  },

  'ক্যারামেল': {
    ctl: 'চিনি কতটা গরম', ends: ['কম গরম', 'খুব বেশি'], start: 0,
    say: (p) => { const c = Math.round(100 + p * 110);
      return c < 160 ? `${num(c)} ডিগ্রি: চিনির দানা এখনো সাদা, গলতে শুরু করেনি।`
        : c < 172 ? `${num(c)} ডিগ্রি: চিনি গলে স্বচ্ছ তরল, হালকা সোনালি হচ্ছে।`
        : c < 190 ? `${num(c)} ডিগ্রি: চিনির অণু ভেঙে নতুন যৌগ, রং অ্যাম্বার বাদামি! এটাই ক্যারামেল।`
        : `${num(c)} ডিগ্রি: বেশি গরম! চিনি পুড়ে কালো, ধোঁয়া আর তেতো স্বাদ।`; },
    goals: [
      { ask: 'সুন্দর বাদামি ক্যারামেল বানাও, পোড়াবে না।', at: [0.66, 0.8], yes: 'ঠিক তাপে চিনি ভেঙে বাদামি রং আর ক্যারামেলের গন্ধ তৈরি হয়।' },
      { ask: 'বেশি তাপে কী হয়, দেখো।', at: [0.92, 1], yes: 'একটু বেশি তাপেই চিনি পুড়ে তেতো হয়ে যায়। তাই ক্যারামেলে তাপ নিয়ন্ত্রণ সবচেয়ে জরুরি।' },
    ],
    build(k) {
      const b = burner(k, [-0.35, 0, 0], 0.5);
      k.lathe(mat('#c9ced8', { metalness: 0.6, roughness: 0.3, side: 2 }), [[0, 0], [0.55, 0], [0.62, 0.16], [0.58, 0.16], [0.52, 0.03], [0, 0.03]], [-0.35, 0.32, 0]);
      k.rod('#3a2a1a', 0.035, 0.6, [0.55, 0.42, 0], [0, 0, Math.PI / 2]);
      const N = 40, crystals = k.swarm('#ffffff', N, 0.05, 'box', { roughness: 0.3 });
      const melt = mat('#f8f0d8', { transparent: true, opacity: 0.8, roughness: 0.05 });
      const pool = k.disc(melt, 0.5, [-0.35, 0.365, 0]);
      const smoke = steam(k, 12);
      const th = thermometer(k, [1.1, 0.05, 0.2], 1.4), tl = k.text('', 0.28, [1.1, 1.7, 0.2], '#ffd0a0');
      return (p, t) => {
        const c = 100 + p * 110; b.set(0.3 + p * 0.4, t);
        const m = ramp(c, 150, 162);
        for (let i = 0; i < N; i++) { const [x, z] = discPt(i, N, 0.45); crystals.put(i, -0.35 + x, 0.39, z, (1 - m) * 1); } crystals.done();
        pool.visible = m > 0.02; pool.scale.setScalar(0.3 + m * 0.7);
        melt.color.set(c < 172 ? mixc('#f8f0d8', '#e8b04a', ramp(c, 160, 172)) : c < 190 ? mixc('#e8b04a', '#9a4a14', ramp(c, 172, 190)) : mixc('#9a4a14', '#1a0c06', ramp(c, 190, 205)));
        melt.opacity = lerp(0.6, 1, ramp(c, 160, 190)); melt.emissive.copy(melt.color).multiplyScalar(0.3);
        smoke.update(t, ramp(c, 188, 205), -0.35, 0.45, 0, 0.35, 1.0);
        th.set(c / 220); tl.set(`${num(Math.round(c))}°`);
      };
    },
  },

  'আচার সংরক্ষণ': {
    ctl: 'আচারে কী কী দিলে', ends: ['কিছুই না', 'লবণ, তেল, টক'], start: 0, steps: 4,
    say: (p) => pick(p, [
      'শুধু কাঁচা আমের টুকরো, কিছুই দেওয়া হয়নি। এক মাস পর: ছত্রাক আর জীবাণুতে ভরা!',
      'লবণ দিলে টুকরোর ভেতরের পানি বেরিয়ে আসে। জীবাণু অনেক কমল।',
      'লবণের সাথে তেল দিলে টুকরো বাতাস থেকে ঢাকা পড়ে। জীবাণু আরও কম।',
      'লবণ, তেল আর টক: অ্যাসিডে জীবাণু প্রায় বাড়তেই পারে না। আচার মাসের পর মাস ভালো!',
    ]),
    goals: [
      { ask: 'এক মাস পরও একদম ভালো আচার বানাও।', at: [0.9, 1], yes: 'লবণ পানি টেনে নেয়, তেল বাতাস আটকায়, টক অ্যাসিড জীবাণু ঠেকায়। তিনটে মিলে আচার টেকে।' },
      { ask: 'কিছু না দিলে কী হয়, দেখো।', at: [0, 0.1], yes: 'ভেজা, খোলা খাবারে জীবাণু আর ছত্রাক দ্রুত বাড়ে।' },
    ],
    build(k) {
      table(k, 3.0, 1.4);
      k.lathe(glass('#eaf4ea', 0.28), [[0, 0], [0.45, 0], [0.5, 0.1], [0.5, 0.95], [0.35, 1.1], [0.35, 1.2], [0.33, 1.2], [0.33, 1.1], [0.48, 0.95], [0.48, 0.1], [0, 0.02]], [-0.4, 0, 0.1]);
      const N = 12, mango = k.swarm('#ffffff', N, 0.11, 'box');
      const oil = mat('#e0a820', { transparent: true, opacity: 0.55, roughness: 0.05 });
      const oilM = k.rod(oil, 0.46, 0.8, [-0.4, 0.45, 0.1]);
      const mold = k.swarm('#c8d8c0', 26, 0.06, 'ball', { roughness: 1 });
      const bac = germs(k, 36, '#e0483a', 0.03);
      const salt = k.swarm('#ffffff', 20, 0.025, 'box');
      k.model('polyLime', 0.35, [0.75, 0, 0.45]);
      const icons = [k.text('লবণ', 0.24, [0.65, 1.15, 0], '#ffffff'), k.text('তেল', 0.24, [0.65, 0.85, 0], '#ffd24a'), k.text('টক', 0.24, [0.65, 0.55, 0], '#b6ff6a')];
      k.text('এক মাস পর', 0.26, [-0.4, 1.6, 0.1], '#fff1c9');
      return (p, t) => {
        const s = Math.round(p * 3);
        for (let i = 0; i < N; i++) { const [x, z] = discPt(i, N, 0.3); mango.put(i, -0.4 + x, 0.15 + Math.floor(i / 4) * 0.2, 0.1 + z, 1); mango.tint(i, s === 0 ? '#a8a050' : s === 3 ? '#d8a030' : '#c9b03a'); } mango.done();
        oilM.visible = s >= 2;
        for (let i = 0; i < 26; i++) { const [x, z] = discPt(i, 26, 0.38); mold.put(i, -0.4 + x, 0.72 + Math.sin(i) * 0.05, 0.1 + z, s === 0 ? 1 : 0); } mold.done();
        for (let i = 0; i < 20; i++) { const [x, z] = discPt(i, 20, 0.38); salt.put(i, -0.4 + x, 0.12 + (i % 5) * 0.12, 0.1 + z, s >= 1 ? 1 : 0); } salt.done();
        bac.update(t, [36, 14, 6, 1][s]!, [-0.4, 0.5, 0.1], [0.75, 0.8, 0.75]);
        icons.forEach((l, i) => { l.visible = s > i; });
      };
    },
  },

  'হিমায়িত রাখা': {
    ctl: 'কোথায় রাখলে', ends: ['ঘরে, ৩০°', 'ফ্রিজার'], start: 0,
    say: (p) => { const c = Math.round(30 - p * 48);
      return c > 15 ? `ঘরের ${num(c)} ডিগ্রিতে এক দিন: জীবাণু দ্রুত দ্বিগুণ, তিনগুণ হচ্ছে। মাছ নষ্ট হতে শুরু করেছে।`
        : c > 0 ? `ফ্রিজের ${num(c)} ডিগ্রি ঠান্ডায় জীবাণু খুব ধীরে বাড়ে। মাছ কয়েক দিন ভালো থাকে।`
        : `হিমাঙ্কের ${num(-c)} ডিগ্রি নিচে: মাছের পানি বরফ হয়ে গেছে, জীবাণু প্রায় থেমে আছে।`; },
    goals: [
      { ask: 'মাছকে বরফ করে জীবাণুর বাড়া থামিয়ে দাও।', at: [0.75, 1], yes: 'বরফ হলে জীবাণুর কাজে লাগার মতো তরল পানি থাকে না। তবে জীবাণু মরে না, শুধু ঘুমিয়ে থাকে!' },
      { ask: 'ফ্রিজের ঠান্ডায় রাখো, বরফ নয়।', at: [0.47, 0.6], yes: 'ফ্রিজের চার-পাঁচ ডিগ্রিতে জীবাণু বাড়ে খুব ধীরে, তাই খাবার কয়েক দিন ভালো থাকে।' },
    ],
    build(k) {
      table(k, 3.2, 1.4);
      plate(k, 0.65, [-0.45, 0, 0.1], '#dfe8f0');
      k.model('fishSmall', 0.95, [-0.45, 0.06, 0.1], Math.PI / 2);
      const ice = k.swarm('#dff4ff', 30, 0.08, 'box', { transparent: true, opacity: 0.8, emissive: '#a8dcff', emissiveIntensity: 0.3 });
      const bac = germs(k, 40, '#e0483a', 0.03);
      const frost = k.box(mat('#cfe8ff', { transparent: true, opacity: 0.0 }), 1.6, 0.9, 1.1, [-0.45, 0.45, 0.1]);
      const th = thermometer(k, [0.95, 0.05, 0.2], 1.4), tl = k.text('', 0.28, [0.95, 1.7, 0.2], '#cfeaff');
      return (p, t) => {
        const c = 30 - p * 48, rate = c > 0 ? Math.pow(2, (c - 30) / 7) : 0.02;
        bac.update(t, Math.round(2 + rate * 38), [-0.45, 0.35, 0.1], [1.1, 0.4, 0.8]);
        for (let i = 0; i < 30; i++) { const [x, z] = discPt(i, 30, 0.5); ice.put(i, -0.45 + x, 0.16 + (i % 3) * 0.05, 0.1 + z * 0.5, c < 0 ? 1 : 0); } ice.done();
        (frost.material as ReturnType<typeof mat>).opacity = c < 10 ? lerp(0.06, 0.22, ramp(-c, -10, 18)) : 0;
        th.set((c + 20) / 55); tl.set(c < 0 ? `হিমাঙ্কের ${num(Math.round(-c))}° নিচে` : `${num(Math.round(c))}°`);
      };
    },
  },
};
export default scenes;
