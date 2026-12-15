/** বাজার ও অর্থনীতি: prices, trade and the big industries of Bangladesh, each as a small working model. */
import { type CategoryScenes, lerp, pick, num, mat, glow } from './kit';
import { coins, face, stall, marks, house, factory, boat, lorry, sack, tree, big, GOLD } from './money-parts';
import { crowd as mob } from './money-parts';

const SHIRTS = ['#e5484d', '#3f8fd0', '#8a5cd6', '#d0457a', '#e08a2a', '#2fa08c', '#f0b429'];
const tomato = (n: number) => Math.round(30 + 50 / n);

const scenes: CategoryScenes = {
  'বাজার কীভাবে চলে': {
    ctl: 'হাটে কয়জন টমেটো বেচে', ends: ['একজন', 'আটজন'], start: 0, steps: 8,
    say: (p) => { const n = 1 + Math.round(p * 7), P = tomato(n), b = Math.round(20 - P / 5); return n === 1 ? `একজনই বিক্রেতা, তাই সে দাম হাঁকল কেজি ৳${num(P)}। কিনল মাত্র ${num(b)}জন।` : `${num(n)}জন বিক্রেতা, সবাই ক্রেতা টানতে চায়। দাম নামল ৳${num(P)}, কিনল ${num(b)}জন।`; },
    goals: [
      { ask: 'টমেটোর দাম কেজি ৳৪০-এর নিচে নামাও।', at: [0.7, 1], yes: 'অনেক বিক্রেতা মানে প্রতিযোগিতা। কেউ কাউকে আদেশ দেয়নি, তবু দাম ঠিক হয়ে গেল।' },
      { ask: 'একজন বিক্রেতা থাকলে কী হয়?', at: [0, 0.07], yes: 'প্রতিযোগী না থাকলে বিক্রেতা বেশি দাম চাইতে পারে, আর কম মানুষ কিনতে পারে।' },
    ],
    build(k) {
      k.box('#b9a27a', 5.0, 0.08, 2.0, [0, -0.04, 0]);
      const stalls = Array.from({ length: 8 }, (_, i) => k.box('#9a6a3c', 0.5, 0.5, 0.4, [-2.1 + i * 0.6, 0.25, -0.6]));
      const toms = k.swarm('#e5484d', 40, 0.07); const sellers = mob(k, 8, 0.6), buyers = mob(k, 14, 0.65);
      const tag = k.tile('', 1.6, 0.42, [0, 1.6, -0.6], '#fff4c2', '#5a2a10', 0.05);
      return (p, t) => {
        const n = 1 + Math.round(p * 7), P = tomato(n), b = Math.round(20 - P / 5);
        stalls.forEach((s, i) => { s.visible = i < n; sellers.put(i, s.position.x, -0.95, i < n, '#2fa08c'); }); sellers.done();
        for (let j = 0; j < 40; j++) { const st = Math.floor(j / 5), q = j % 5; toms.put(j, -2.1 + st * 0.6 - 0.15 + (q % 3) * 0.15, 0.55, -0.6 + (q > 2 ? 0.08 : -0.05), st < n ? 1 : 0); } toms.done();
        for (let i = 0; i < 14; i++) { const got = i < b; buyers.put(i, -2.1 + (i % 7) * 0.7, 0.15 + Math.floor(i / 7) * 0.45, true, got ? SHIRTS[i % 7]! : '#59606e', got ? Math.abs(Math.sin(t * 3 + i)) * 0.05 : 0); } buyers.done();
        tag.set(`টমেটো কেজি ৳${num(P)}`);
      };
    },
  },

  'দাম কেন বাড়ে': {
    ctl: 'ডিজেলের দাম লিটারে', ends: ['৳১০০', '৳২০০'], start: 0, steps: 11,
    say: (p) => { const d = 100 + Math.round(p * 10) * 10, c = d / 10; return `ডিজেল ৳${num(d)}: এক ট্রিপে ১০০ লিটার, ১,০০০ কেজি মাল। কেজিপ্রতি ভাড়া ৳${num(c)}।` + (d > 100 ? ` তাই পেঁয়াজ, আলু, চাল সবই কেজিতে ৳${num(c - 10)} বেড়েছে।` : ' এটাই এখনকার দাম।'); },
    goals: [
      { ask: 'পেঁয়াজ কেজি ৳৫৫ হলো ডিজেল কত হলে?', at: [0.47, 0.53], yes: 'ডিজেল ১৫০: ভাড়া কেজিতে ১৫। চাহিদা একটুও বাড়েনি, তবু দাম বাড়ল।' },
      { ask: 'সব জিনিস যেন শুরুর চেয়ে কেজিতে ৳১০ বেশি হয়।', at: [0.95, 1], yes: 'এক জ্বালানির দাম বাড়লে বয়ে আনা সব জিনিসেই সেটা ছড়িয়ে পড়ে।' },
    ],
    build(k) {
      k.box('#5b6a86', 5.0, 0.08, 1.8, [0, -0.04, 0]); k.box('#3a4560', 5.0, 0.02, 0.5, [0, 0.01, 0.55]);
      const pump = k.group(() => { k.box('#e5484d', 0.4, 0.9, 0.3, [0, 0.45, 0]); k.box('#f4f6fb', 0.3, 0.2, 0.02, [0, 0.7, 0.16]); k.tube('#1b1f29', [[0.2, 0.6, 0], [0.4, 0.4, 0.1], [0.5, 0.1, 0.2]], 0.02); }, [-2.1, 0, -0.4]);
      void pump; const fuel = k.tile('', 1.0, 0.34, [-2.1, 1.25, -0.3], '#fdf6e3', '#7a1f1f', 0.04);
      const truck = lorry(k, [-0.6, 0, 0.5], '#3f8fd0', '#c99a5b'); truck.scale.setScalar(0.8);
      stall(k, [1.6, 0, -0.5], 1.6, '#e08a2a');
      const goods = [['পেঁয়াজ', 40, '#b5513a'], ['আলু', 25, '#c9a066'], ['চাল', 55, '#f4f1df']] as const;
      goods.forEach(([, , c], i) => { for (let j = 0; j < 4; j++) k.ball(c, 0.08, [1.1 + i * 0.5 + (j % 2) * 0.12, 0.88, -0.45 + (j > 1 ? 0.1 : 0)]); });
      const tags = goods.map((g, i) => k.tile('', 0.9, 0.3, [1.1 + i * 0.5, 1.4 + (i % 2) * 0.38, -0.3], '#fff4c2', '#5a2a10', 0.03));
      const meter = k.box('#ff6b5e', 0.2, 1, 0.2, [-1.6, 0, -0.4]); const fare = coins(k, 20, 0.09, GOLD); const extra = coins(k, 60, 0.13, '#e5484d');
      return (p, t) => {
        const d = 100 + Math.round(p * 10) * 10, c = d / 10;
        const mh = (d - 60) / 140 * 1.6; meter.scale.y = mh; meter.position.y = mh / 2;
        for (let i = 0; i < 20; i++) fare.put(i, 0.6 + (i % 2) * 0.2, 0.05 + Math.floor(i / 2) * 0.06, 0.95, i < c ? 1 : 0); fare.done();
        for (let j = 0; j < 60; j++) { const g = Math.floor(j / 20), q = j % 20; extra.put(j, 1.1 + g * 0.5, 0.06 + q * 0.07, 0.25, q < (c - 10) * 2 ? 1 : 0); } extra.done();
        fuel.set(`ডিজেল ৳${num(d)}`); truck.position.x = lerp(-1.6, 0.4, (t * 0.25) % 1); truck.wheels.forEach((w) => { w.rotation.z = -t * 4; });
        tags.forEach((tg, i) => tg.set(`${goods[i]![0]} ৳${num(goods[i]![1] + c)}`));
      };
    },
  },

  'মূল্যস্ফীতি': {
    ctl: 'কত বছর পরে', ends: ['আজ', '১০ বছর'], start: 0, steps: 11,
    say: (p) => { const y = Math.round(p * 10), e = 10 * Math.pow(1.08, y), n = Math.floor(500 / e); return y === 0 ? 'আজ ডিম ৳১০ করে। হাতের ৳৫০০-তে ৫০টা ডিম।' : `ধরো বছরে ৮% মূল্যস্ফীতি। ${num(y)} বছর পরে ডিম ৳${num(Math.round(e * 10) / 10)}, একই ৳৫০০-তে মাত্র ${num(n)}টা।`; },
    goals: [
      { ask: 'একই টাকায় ডিম অর্ধেকের কম হয় কখন?', at: [0.95, 1], yes: 'দশ বছরে দাম দ্বিগুণের বেশি, ৫০০ টাকায় ২৩টা। টাকা একই, কেনার ক্ষমতা কমল।' },
      { ask: 'প্রথম কবে ৪০টারও কম ডিম পাবে?', at: [0.27, 0.33], yes: 'তিন বছরেই। প্রতি বছরের অল্প অল্প বৃদ্ধি জমে বড় হয়।' },
    ],
    build(k) {
      k.box('#6b4a2a', 4.6, 0.1, 1.6, [0, -0.05, 0]);
      const eggs = k.swarm('#f6ecd6', 50, 0.09); eggs.mesh.scale.y = 1.3;
      const note = k.tile('৳৫০০', 1.0, 0.5, [-1.6, 1.6, 0], '#a7c6a0', '#1d3a22', 0.03);
      const price = k.tile('', 1.3, 0.4, [1.3, 1.6, 0], '#fff4c2', '#5a2a10', 0.04); const cnt = k.text('', 0.3, [0, 2.3, 0], '#ffe08a');
      k.arrow('#ffd24a', [1, 0, 0], [-1.0, 1.6, 0], 0.04).set(1.4);
      return (p, t) => {
        const y = Math.round(p * 10), e = 10 * Math.pow(1.08, y), n = Math.floor(500 / e);
        for (let i = 0; i < 50; i++) eggs.put(i, -2.0 + (i % 10) * 0.44, (0.12 + Math.floor(i / 10) * 0.0) / 1.3, -0.6 + Math.floor(i / 10) * 0.3, i < n ? 1 : 0);
        eggs.done(); price.set(`ডিম ৳${num(Math.round(e * 10) / 10)}`); cnt.set(`${num(n)}টা ডিম`); note.rotation.z = Math.sin(t * 1.5) * 0.05;
      };
    },
  },

  'আমদানি': {
    ctl: 'মাসে কয় জাহাজ আমদানি', ends: ['একটাও না', '১০টা'], start: 0.3, steps: 11,
    say: (p) => { const n = Math.round(p * 10), r = 60 + 12 * (6 - n); return `রপ্তানি আনে মাসে ৬ থলি বিদেশি মুদ্রা, আমদানিতে যায় ${num(n)} থলি। বছর শেষে রিজার্ভ ${num(r)} থলি।` + (n === 0 ? ' কিন্তু তেল, যন্ত্র কিছুই এলো না!' : n > 6 ? ' রিজার্ভ কমছে!' : ''); },
    goals: [
      { ask: 'আমদানি আর রপ্তানি সমান করো, রিজার্ভ যেন একই থাকে।', at: [0.57, 0.63], yes: 'মাসে ৬ আসে, ৬ যায়। তেল আর যন্ত্রও এলো, রিজার্ভও ঠিক থাকল।' },
      { ask: 'রিজার্ভ ১২ থলিতে নেমে যায় কখন?', at: [0.95, 1], yes: 'মাসে ১০ জাহাজ আনলে বছরে ৪৮ থলি বেশি খরচ। তাই আমদানি-রপ্তানির ভারসাম্য দরকার।' },
    ],
    build(k) {
      k.plane(mat('#2f6f9a'), 5.2, 2.2, [0, 0.01, 0], [-Math.PI / 2, 0, 0]);
      k.box('#8c8f99', 1.5, 0.3, 2.2, [-1.9, 0.15, 0]);
      const ship = boat(k, [0.6, 0.05, 0.2], '#c0563b'); ship.scale.setScalar(1.3);
      const box = k.swarm('#ffffff', 10, 0.13, 'box'); box.mesh.scale.set(1.6, 1, 1);
      const L = ['তেল', 'যন্ত্র', 'কাঁচামাল']; const lab = L.map((s, i) => k.text(s, 0.22, [0.2 + i * 0.5, 1.4, 0.2], '#dfe6f2'));
      const tank = k.lathe(mat('#bfe0ff', { transparent: true, opacity: 0.35 }), [[0, 0], [0.4, 0], [0.4, 1.6], [0, 1.6]], [-1.9, 0.3, -0.4]); void tank;
      const lvl = k.rod(GOLD, 0.37, 1, [-1.9, 0.3, -0.4]); const rt = k.text('', 0.26, [-1.9, 2.3, -0.4], '#ffe08a'); k.text('রিজার্ভ', 0.22, [-1.9, 2.0, -0.4], '#dfe6f2');
      return (p, t) => {
        const n = Math.round(p * 10), r = 60 + 12 * (6 - n), h = Math.max(0.02, r / 132 * 1.55);
        for (let i = 0; i < 10; i++) { box.put(i, (0.0 + (i % 5) * 0.3) / 1.6, 0.5 + Math.floor(i / 5) * 0.26, 0.2, i < n ? 1 : 0); box.tint(i, SHIRTS[i % 7]!); } box.done();
        lab.forEach((l, i) => { l.visible = n > i * 3; }); ship.position.x = 0.6 + Math.sin(t * 0.8) * 0.1; ship.rotation.z = Math.sin(t * 1.3) * 0.03;
        lvl.scale.y = h; lvl.position.y = 0.3 + h / 2; rt.set(`${num(r)} থলি`);
      };
    },
  },

  'রপ্তানি': {
    ctl: 'কয় কার্টন জামা রপ্তানি', ends: ['একটাও না', '১০ কার্টন'], start: 0.2, steps: 11,
    say: (p) => { const n = Math.round(p * 10), d = n * 3000; return n === 0 ? 'কিছু রপ্তানি নেই, বিদেশি মুদ্রাও আসছে না। জ্বালানি আমদানির ১৫,০০০ ডলার মেটাবে কে?' : `${num(n)} কার্টনে ${num(n)} হাজার জামা, ধরো একেকটা ৩ ডলার: আয় ${big(d)} ডলার।` + (d >= 15000 ? ' জ্বালানি আমদানির বিল মিটে গেল!' : ` বিল মেটাতে আরও ${big(15000 - d)} ডলার চাই।`); },
    goals: [
      { ask: 'রপ্তানি আয়ে ১৫,০০০ ডলারের জ্বালানি বিল মেটাও।', at: [0.47, 1], yes: 'রপ্তানির বিদেশি মুদ্রা দিয়েই দেশ তেল, যন্ত্র কেনে।' },
      { ask: 'বিলের ঠিক দ্বিগুণ আয় করো।', at: [0.95, 1], yes: 'দশ কার্টনে ৩০,০০০ ডলার। বাড়তিটা রিজার্ভে জমে।' },
    ],
    build(k) {
      k.box('#8c8f99', 2.2, 0.3, 2.0, [-1.5, 0.15, 0]); k.plane(mat('#2f6f9a'), 3.2, 2.0, [1.2, 0.01, 0], [-Math.PI / 2, 0, 0]);
      factory(k, [-1.7, 0.3, -0.5], '#b8c2d4', 1.3);
      const ship = boat(k, [1.3, 0.05, 0.2], '#3f6fd0'); ship.scale.setScalar(1.2);
      const cart = k.swarm('#c99a5b', 10, 0.14, 'box');
      const bill = k.tile('জ্বালানির বিল ১৫,০০০ ডলার', 2.2, 0.36, [0.3, 2.45, -0.4], '#ffd6d0', '#7a1f1f', 0.04);
      const bar = k.box('#57c07a', 0.3, 1, 0.3, [2.5, 0, -0.5]), line = k.box(glow('#ff6b5e', 0.8), 0.6, 0.03, 0.4, [2.5, 0.9, -0.5]); void bill; void line;
      const earned = k.text('', 0.26, [2.5, 2.0, -0.5], '#c9ffd9'); const m = marks(k, [1.9, 2.0, -0.4], 0.4);
      return (p, t) => {
        const n = Math.round(p * 10), d = n * 3000, h = Math.max(0.02, d / 15000 * 0.9);
        for (let i = 0; i < 10; i++) cart.put(i, 0.9 + (i % 5) * 0.28, 0.48 + Math.floor(i / 5) * 0.28, 0.2, i < n ? 1 : 0); cart.done();
        bar.scale.y = h; bar.position.y = h / 2; earned.set(`${big(d)} ডলার`); earned.position.y = h + 0.3; m.yes.visible = d >= 15000; m.no.visible = d < 15000;
        ship.position.y = 0.05 + Math.sin(t * 1.4) * 0.02;
      };
    },
  },

  'কর ও ভ্যাট': {
    ctl: 'কয়টা পরিবার কর দেয়', ends: ['কেউ না', '১০টা'], start: 0.2, steps: 11,
    say: (p) => { const n = Math.round(p * 10), s = n * 10000; return n === 0 ? 'কেউ কর দেয় না। সরকারের তহবিল খালি: বাতি, স্কুল, ক্লিনিক, রাস্তা কিছুই হবে না।' : `${num(n)}টা পরিবার বছরে ধরো ৳১০,০০০ করে: তহবিলে ৳${big(s)}। ` + (s >= 100000 ? 'বাতি, বেঞ্চ, ওষুধ, রাস্তা সব হলো!' : s >= 70000 ? 'ক্লিনিকে ওষুধ এলো।' : s >= 40000 ? 'স্কুলে বেঞ্চ এলো।' : s >= 20000 ? 'রাস্তায় বাতি জ্বলল।' : 'এখনো কিছু কেনার মতো হয়নি।'); },
    goals: [
      { ask: 'পাড়ার সব কাজ (রাস্তা পর্যন্ত) করার মতো কর জমাও।', at: [0.95, 1], yes: 'সবার কর মিলে সবার জন্য রাস্তা, স্কুল, হাসপাতাল। দোকানের দামে যে ভ্যাট থাকে, সেটাও এখানে যায়।' },
      { ask: 'স্কুলে বেঞ্চ হলো, কিন্তু ক্লিনিকের ওষুধ এখনো না।', at: [0.37, 0.63], yes: 'যত কম মানুষ কর দেয়, তত কম কাজ হয়।' },
    ],
    build(k) {
      k.box('#9aa87a', 5.0, 0.08, 2.2, [0, -0.04, 0]);
      const fam = Array.from({ length: 10 }, (_, i) => house(k, [-2.2 + (i % 5) * 0.5, 0, -0.75 + Math.floor(i / 5) * 0.55], SHIRTS[i % 7]!, '#7a5034', 0.35));
      const chest = k.box('#8a6a48', 0.6, 0.45, 0.45, [0, 0.23, -0.2]); k.text('তহবিল', 0.22, [0, 0.75, -0.2], '#ffe08a'); void chest;
      const flow = coins(k, 10, 0.07, GOLD);
      const lamps = [0, 1, 2].map((i) => k.group(() => { k.rod('#2a3040', 0.03, 1.2, [0, 0.6, 0]); k.ball(glow('#ffd24a'), 0.09, [0, 1.25, 0]); }, [0.7 + i * 0.5, 0, 0.85]));
      const school = k.group(() => { k.box('#e8d2a8', 0.9, 0.5, 0.5, [0, 0.25, 0]); k.text('স্কুল', 0.2, [0, 0.75, 0]); }, [1.0, 0, -0.7]);
      const bench = k.box('#8c5a34', 0.5, 0.12, 0.2, [1.0, 0.06, -0.3]);
      const clinic = k.group(() => { k.box('#f4f6fb', 0.6, 0.5, 0.5, [0, 0.25, 0]); k.box('#e5484d', 0.2, 0.06, 0.02, [0, 0.32, 0.26]); k.box('#e5484d', 0.06, 0.2, 0.02, [0, 0.32, 0.26]); }, [2.0, 0, -0.7]);
      const meds = k.box('#57c07a', 0.3, 0.15, 0.2, [2.0, 0.08, -0.3]);
      const road = k.box('#3a4048', 5.0, 0.02, 0.35, [0, 0.01, 0.35]), holes = [0, 1, 2, 3].map((i) => k.disc(mat('#6b4a2a'), 0.12, [-1.6 + i * 1.1, 0.025, 0.35], [-Math.PI / 2, 0, 0]));
      void road; void school; void clinic;
      return (p, t) => {
        const n = Math.round(p * 10), s = n * 10000;
        fam.forEach((h, i) => { h.scale.setScalar(i < n ? 1 : 0.85); h.position.y = 0; });
        for (let i = 0; i < 10; i++) { const h = fam[i]!.position, u = (t * 0.5 + i * 0.1) % 1; flow.put(i, lerp(h.x, 0, u), 0.5 + Math.sin(u * Math.PI) * 0.4, lerp(h.z, -0.2, u), i < n ? 1 : 0, false); } flow.done();
        lamps.forEach((l) => { l.visible = s >= 20000; }); bench.visible = s >= 40000; meds.visible = s >= 70000; holes.forEach((h) => { h.visible = s < 100000; });
      };
    },
  },

  'রেমিট্যান্স': {
    ctl: 'প্রবাসে কত মাস', ends: ['শুরু', '১২ মাস'], start: 0, steps: 13,
    say: (p) => { const m = Math.round(p * 12), s = 40000 * m + (m >= 4 ? 20000 : 0); return m === 0 ? 'করিম বিদেশে কাজ নিলেন। ধরো প্রতি মাসে বাড়িতে ৳৪০,০০০ পাঠাবেন।' : m === 4 ? `চতুর্থ মাসে ঈদ! উৎসবের জন্য এ মাসে পাঠালেন ৳৬০,০০০। মোট ৳${big(s)}।` : `${num(m)} মাসে বাড়িতে এলো ৳${big(s)}।` + (m >= 10 ? ' নতুন টিনের চাল, নলকূপ, পড়ার খরচ। দেশের রিজার্ভও বাড়ল।' : ' পরিবারের খরচ চলছে, সাথে দেশে আসছে বিদেশি মুদ্রা।'); },
    goals: [
      { ask: 'ঈদের মাসে কত বেশি পাঠালেন দেখো।', at: [0.31, 0.36], yes: 'ঈদের আগে প্রবাসীরা বাড়তি টাকা পাঠান, তাই সে মাসে রেমিট্যান্স বাড়ে।' },
      { ask: 'বছরে মোট ৳৫,০০,০০০ পৌঁছাও।', at: [0.96, 1], yes: '১২ × ৪০,০০০ + ঈদের ২০,০০০ = ৫,০০,০০০। লাখো প্রবাসীর এমন টাকা দেশের বড় শক্তি।' },
    ],
    build(k) {
      k.box('#c9b48a', 1.6, 0.08, 1.4, [-1.9, -0.04, 0]); k.box('#9aa87a', 1.8, 0.08, 1.6, [1.6, -0.04, 0]); k.plane(mat('#2f6f9a'), 1.6, 1.4, [-0.2, 0.0, 0], [-Math.PI / 2, 0, 0]);
      const him = k.person({ shirt: '#3f8fd0', scale: 0.75 }, [-1.9, 0, 0.1]); k.box('#9aa3b5', 0.8, 1.4, 0.5, [-2.1, 0.7, -0.4]); k.text('প্রবাস', 0.22, [-1.9, 1.9, 0], '#dfe6f2');
      const home = house(k, [1.4, 0, -0.3], '#f1d9a8', '#7a5034', 1.0); const roof = k.box('#b8c2d4', 1.2, 0.06, 1.0, [1.4, 1.1, -0.3]);
      const well = k.group(() => { k.rod('#3f8fd0', 0.04, 0.5, [0, 0.25, 0]); k.box('#3f8fd0', 0.3, 0.04, 0.04, [0.12, 0.5, 0]); }, [2.2, 0, 0.4]);
      const fam = face(k, [1.0, 0, 0.5], '#d0457a', '#c48d62', '#2a1d18', 0.9);
      const fly = coins(k, 6, 0.08, GOLD); const tot = k.text('', 0.28, [0, 2.3, 0], '#ffe08a');
      const jar = k.rod(mat('#bfe0ff', { transparent: true, opacity: 0.35 }), 0.25, 0.9, [-0.2, 0.45, -0.5]); const lv = k.rod(GOLD, 0.22, 1, [-0.2, 0, -0.5]); k.text('দেশের রিজার্ভ', 0.2, [-0.2, 1.15, -0.5], '#dfe6f2'); void jar;
      return (p, t) => {
        const m = Math.round(p * 12), s = 40000 * m + (m >= 4 ? 20000 : 0), h = Math.max(0.02, s / 500000 * 0.85);
        for (let i = 0; i < 6; i++) { const u = (t * 0.45 + i / 6) % 1; fly.put(i, lerp(-1.7, 1.2, u), 0.9 + Math.sin(u * Math.PI) * 0.8, 0.1, m > 0 ? (m === 4 && i % 2 ? 1.4 : 1) : 0, false); } fly.done();
        tot.set(`বাড়িতে এলো ৳${big(s)}`); lv.scale.y = h; lv.position.y = h / 2 + 0.01; roof.visible = m >= 10; well.visible = m >= 7; fam.mood(m === 0 ? 0 : 0.9); him.arms(0.6 + Math.sin(t * 4) * 0.1); void home;
      };
    },
  },

  'পোশাক শিল্প': {
    ctl: 'জামাটা কোন ধাপে', ends: ['কাপড়', 'জাহাজে'], start: 0, steps: 5,
    say: (p) => pick(p, [
      'এক টুকরো কাপড়, ধরো দাম ৳১৫০। এখনো এটা শুধু কাপড়।',
      'কাটিং: মাপমতো কাটা হলো। কাজের দাম যোগ হয়ে এখন ৳১৭০।',
      'সেলাই: দক্ষ হাতে জোড়া লাগল, এখন এটা জামা! দাম ৳২৬০, সবচেয়ে বড় লাফ।',
      'ইস্ত্রি আর প্যাকিং: ভাঁজ করে কার্টনে, এখন ৳৩০০।',
      'জাহাজে বিদেশে: ধরো ৩ ডলারে, প্রায় ৳৩৬০। কাপড় থেকে প্রতিটা ধাপে কর্মীদের কাজ দাম বাড়াল।',
    ]),
    goals: [
      { ask: 'জামাটাকে জাহাজে তুলে দাও।', at: [0.9, 1], yes: 'লাখো কর্মীর হাতে প্রতিটা ধাপ পেরিয়ে জামা যায় বিদেশে, আসে বিদেশি মুদ্রা।' },
      { ask: 'কোন ধাপে দাম সবচেয়ে বেশি বাড়ে?', at: [0.4, 0.6], yes: 'সেলাইয়ে ৯০ টাকা যোগ হয়। দক্ষ শ্রমই সবচেয়ে বেশি মূল্য যোগ করে।' },
    ],
    build(k) {
      k.box('#6b7488', 5.0, 0.08, 1.6, [0, -0.04, 0]); k.box('#3a4048', 4.4, 0.06, 0.4, [-0.3, 0.6, -0.2]);
      const X = [-2.1, -1.1, -0.1, 0.9, 2.0], L = ['কাপড়', 'কাটিং', 'সেলাই', 'প্যাকিং', 'জাহাজ'];
      L.forEach((l, i) => k.text(l, 0.22, [X[i]!, 0.2, 0.6], '#dfe6f2'));
      const crew = [0, 1, 2, 3].map((i) => k.person({ shirt: SHIRTS[(i + 3) % 7]!, scale: 0.7 }, [X[i]!, 0, -0.7]));
      k.box('#2a3040', 0.4, 0.25, 0.2, [X[2]!, 0.75, -0.2]); boat(k, [X[4]!, 0, -0.1], '#3f6fd0').scale.setScalar(0.7);
      const cloth = k.box('#3f6fd0', 0.5, 0.04, 0.35, [0, 0.66, -0.2]), shirt = k.group(() => { k.box('#3f6fd0', 0.36, 0.42, 0.05, [0, 0.21, 0]); k.box('#3f6fd0', 0.6, 0.12, 0.05, [0, 0.36, 0]); }, [0, 0.64, -0.2]);
      const ctn = k.box('#c99a5b', 0.45, 0.3, 0.35, [0, 0.78, -0.2]); const tag = k.tile('', 0.9, 0.34, [0, 1.6, 0], '#fff4c2', '#5a2a10', 0.04);
      return (p, t) => {
        const s = Math.round(p * 4), x = X[s]!, V = [150, 170, 260, 300, 360];
        cloth.visible = s < 2; cloth.scale.x = s === 1 ? 0.7 : 1; shirt.visible = s === 2; ctn.visible = s >= 3;
        [cloth, shirt, ctn].forEach((o) => { o.position.x = x; }); ctn.position.y = s === 4 ? 0.62 : 0.78;
        tag.set(`৳${num(V[s]!)}`); tag.position.x = x; crew.forEach((c, i) => { c.mood(i === s ? 0.9 : 0.3); c.arms(i === s ? 0.8 + Math.sin(t * 6) * 0.15 : 0.2); });
      };
    },
  },

  'কৃষি': {
    ctl: 'কোন কোন প্রযুক্তি', ends: ['পুরোনো বীজ', 'সব মিলিয়ে'], start: 0, steps: 4,
    say: (p) => pick(p, [
      'পুরোনো বীজ, বৃষ্টির ভরসায় চাষ। ধরো এক বিঘায় ৯ মণ ধান।',
      'উন্নত বীজ: একই জমিতে ১৪ মণ!',
      'উন্নত বীজ আর সেচ: শুকনো দিনেও পানি পায়, ১৮ মণ।',
      'বীজ, সেচ আর মাপমতো সার: ২১ মণ। একই জমিতে দ্বিগুণের বেশি ধান।',
    ]),
    goals: [
      { ask: 'একই জমিতে সবচেয়ে বেশি ধান ফলাও।', at: [0.9, 1], yes: 'জমি বাড়েনি, প্রযুক্তি বেড়েছে। এভাবেই ধানে দেশ অনেকটা স্বয়ংসম্পূর্ণ।' },
      { ask: 'শুধু উন্নত বীজে কত মণ বাড়ে দেখো।', at: [0.25, 0.42], yes: '৯ থেকে ১৪, পাঁচ মণ বেশি। একটা ভালো সিদ্ধান্তেই বড় তফাত।' },
    ],
    build(k) {
      k.box('#7a5a3a', 3.0, 0.12, 1.8, [-0.6, 0.0, 0]);
      const rice = k.swarm('#7fbf4a', 90, 0.03, 'box');
      const canal = k.box(mat('#4a90d0', { transparent: true, opacity: 0.75 }), 3.0, 0.05, 0.15, [-0.6, 0.08, 0.95]);
      const pump = k.group(() => { k.box('#3f8fd0', 0.25, 0.25, 0.25, [0, 0.12, 0]); k.rod('#9aa3b5', 0.03, 0.5, [0.2, 0.2, 0], [0, 0, Math.PI / 2]); }, [-2.3, 0, 0.95]);
      const fert = sack(k, [-2.4, 0, -0.6], '#e6d3a3', 0.6);
      const bags = Array.from({ length: 21 }, (_, i) => sack(k, [1.4 + (i % 4) * 0.32, Math.floor(i / 8) * 0.0, -0.75 + Math.floor((i % 8) / 4) * 0.35 + Math.floor(i / 8) * 0.0], '#e6d3a3', 0.45));
      bags.forEach((b, i) => { b.position.set(1.3 + (i % 4) * 0.3, Math.floor(i / 8) * 0.32, -0.7 + Math.floor((i % 8) / 4) * 0.4); });
      const cnt = k.text('', 0.3, [1.75, 1.6, 0], '#ffe08a');
      return (p, t) => {
        const s = Math.round(p * 3), y = [9, 14, 18, 21][s]!, h = y / 21;
        for (let i = 0; i < 90; i++) { const x = -1.9 + (i % 15) * 0.185, z = -0.7 + Math.floor(i / 15) * 0.28, g = 0.4 + h * 0.8 + Math.sin(i * 7.1) * 0.05; rice.put(i, x, (0.06 + g * 0.25) / 1, z, 1); rice.tint(i, s === 0 ? '#a8b860' : '#6fbf3a'); }
        rice.done();
        canal.visible = s >= 2; pump.visible = s >= 2; fert.visible = s >= 3; bags.forEach((b, i) => { b.visible = i < y; });
        cnt.set(`${num(y)} মণ`); void t;
      };
    },
  },

  'ওষুধ শিল্প': {
    ctl: 'দেশে বানানো ওষুধের ভাগ', ends: ['প্রায় কিছুই না', 'প্রায় সব'], start: 0.1,
    say: (p) => { const s = Math.round(p * 20); return `মহামারিতে বিদেশি জাহাজ বন্ধ। ২০ রকম ওষুধের ${num(s)}টা দেশে বানানো, তাকে রইল ${num(s)}টা।` + (s <= 2 ? ' আগে প্রায় সব আমদানি হতো, তখন এমনই বিপদ।' : s >= 19 ? ' দেশের কারখানা চালু, বাড়তিটা রপ্তানিও হয়!' : ''); },
    goals: [
      { ask: 'জাহাজ বন্ধ, তবু ফার্মেসির তাক যেন প্রায় ভরা থাকে।', at: [0.93, 1], yes: 'দেশেই প্রায় সব ওষুধ তৈরি হলে বিপদের দিনেও রোগী ওষুধ পায়।' },
      { ask: 'সব ওষুধ আমদানি-নির্ভর হলে কী হয়?', at: [0, 0.05], yes: 'জাহাজ বন্ধ মানে তাক খালি। নিজের শিল্প থাকলে অন্যের ওপর নির্ভরতা কমে।' },
    ],
    build(k) {
      k.box('#f4f6fb', 2.8, 2.2, 0.1, [-0.7, 1.1, -0.5]); for (let r = 0; r < 4; r++) k.box('#c9ced8', 2.8, 0.05, 0.45, [-0.7, 0.35 + r * 0.5, -0.3]);
      const box = k.swarm('#ffffff', 20, 0.1, 'box'); box.mesh.scale.set(1.6, 2, 1.2);
      k.text('ফার্মেসি', 0.26, [-0.7, 2.5, -0.4], '#dfe6f2');
      const ship = boat(k, [1.6, 0, 0.3], '#7b8396'); ship.scale.setScalar(0.9); const m = marks(k, [1.6, 1.1, 0.3], 0.5); m.yes.visible = false;
      k.text('জাহাজ বন্ধ', 0.22, [1.6, 0.2, 0.9], '#ffc0ae'); const fac = factory(k, [1.8, 0, -1.1], '#b8c2d4', 1.0); void fac;
      const cnt = k.text('', 0.28, [-0.7, 2.85, -0.4], '#ffe08a'); const exp = k.group(() => { k.box('#57c07a', 0.3, 0.2, 0.25); k.text('রপ্তানি', 0.18, [0, 0.3, 0], '#c9ffd9'); }, [2.4, 0.5, -0.3]);
      return (p, t) => {
        const s = Math.round(p * 20);
        for (let i = 0; i < 20; i++) { const local = i < s; box.put(i, (-1.85 + (i % 5) * 0.55) / 1.6, (0.48 + Math.floor(i / 5) * 0.5) / 2, -0.3 / 1.2, local ? 1 : 0); box.tint(i, SHIRTS[i % 7]!); } box.done();
        cnt.set(`তাকে আছে ${num(s)}/${num(20)}`); exp.visible = s >= 19; exp.position.x = 2.4 + Math.sin(t) * 0.05; m.no.visible = true; void glow;
      };
    },
  },
};
export default scenes;
