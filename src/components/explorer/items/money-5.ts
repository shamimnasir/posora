/** সুদ, ঋণ ও ঝুঁকি: how interest grows, what borrowing costs, and the ways people guard against loss. */
import { type CategoryScenes, clamp, lerp, ramp, pick, num, mat, TAU } from './kit';
import { coins, note, face, bank, jar, marks, house, tk, big, GOLD, SILVER } from './money-parts';

const scenes: CategoryScenes = {
  'সরল সুদ': {
    ctl: 'কত বছর রাখলে', ends: ['শুরু', 'দশ বছর'], start: 0, steps: 11,
    say: (p) => { const y = Math.round(p * 10); return y === 0 ? '৳১,০০০ রাখলে, বছরে ১০% সরল সুদ। এখনো সুদ যোগ হয়নি।' : `${num(y)} বছরে প্রতি বছর ঠিক ৳১০০ করে সুদ: মোট সুদ ৳${big(y * 100)}, হাতে ৳${big(1000 + y * 100)}।`; },
    goals: [
      { ask: '৳১,০০০ দ্বিগুণ হয়ে ৳২,০০০ হতে কত বছর?', at: [0.95, 1], yes: 'প্রতি বছর ১০০ করে, দশ বছরে ১,০০০ সুদ। সরল সুদে ধাপগুলো সমান।' },
      { ask: 'তিন বছরে মোট সুদ কত?', at: [0.25, 0.35], yes: '৩ × ১০০ = ৩০০। সুদ হয় শুধু মূল ১,০০০ টাকার উপর।' },
    ],
    build(k) {
      k.box('#5b6a86', 4.4, 0.1, 1.3, [0, -0.05, 0]);
      const base = coins(k, 11 * 10, 0.13, SILVER), top = coins(k, 11 * 10, 0.13, '#57c07a');
      for (let c = 0; c <= 10; c++) k.text(num(c), 0.22, [-1.9 + c * 0.38, -0.02, 0.55]);
      k.text('বছর', 0.22, [-2.35, 0.25, 0.4]); const tot = k.text('', 0.3, [0, 2.4, 0], '#ffe08a'); k.text('মূল', 0.22, [-2.35, 0.75, 0], '#dfe6f2');
      return (p, t) => {
        const y = Math.round(p * 10);
        for (let c = 0; c <= 10; c++) for (let i = 0; i < 10; i++) { const on = c <= y; base.put(c * 10 + i, -1.9 + c * 0.38, 0.05 + i * 0.06, 0, on ? 1 : 0); top.put(c * 10 + i, -1.9 + c * 0.38, 0.65 + i * 0.06, 0, on && i < c ? 1 : 0); }
        base.done(); top.done(); tot.set(`৳${big(1000 + y * 100)}`); tot.position.set(-1.9 + y * 0.38, 0.95 + y * 0.06 + 0.3 + Math.sin(t * 2) * 0.02, 0);
      };
    },
  },

  'চক্রবৃদ্ধি সুদ': {
    ctl: 'কত বছর রাখলে', ends: ['শুরু', 'ত্রিশ বছর'], start: 0.5,
    say: (p) => { const y = Math.round(p * 30), c = 1000 * Math.pow(1.1, y), s = 1000 + 100 * y; return y === 0 ? 'দুইভাবেই ৳১,০০০ রাখলে, বছরে ১০%। নীল সরল, সবুজ চক্রবৃদ্ধি।' : `${num(y)} বছরে সরল সুদে ৳${big(s)}, চক্রবৃদ্ধিতে ৳${big(c)}।` + (y < 6 ? ' শুরুতে তফাত সামান্য।' : y > 18 ? ' সুদের উপরও সুদ, তাই লাফিয়ে বাড়ছে!' : ''); },
    goals: [
      { ask: 'চক্রবৃদ্ধি কবে সরল সুদের দ্বিগুণ ছাড়ায়?', at: [0.62, 1], yes: 'প্রায় ১৯ বছরে। প্রতি বছরের সুদ পরের বছর মূলের সাথে যোগ হয়ে আবার সুদ আনে।' },
      { ask: 'প্রথম দুই-তিন বছরে দুটোর তফাত দেখো।', at: [0.02, 0.1], yes: 'দুই বছরে মাত্র ১০ টাকা তফাত! চক্রবৃদ্ধির জোর দেখা যায় অনেক বছর পরে।' },
    ],
    build(k) {
      k.box('#5b6a86', 4.6, 0.1, 1.3, [0, -0.05, 0]);
      const S = 2.6 / 17449, B = Array.from({ length: 16 }, (_, i) => [k.box('#3f8fd0', 0.12, 1, 0.3, [-2.1 + i * 0.28, 0, -0.1]), k.box('#57c07a', 0.12, 1, 0.3, [-2.0 + i * 0.28, 0, 0.1])] as const);
      const ts = k.text('', 0.24, [0, 0, 0], '#bfe0ff'), tc = k.text('', 0.26, [0, 0, 0], '#c9ffd9');
      for (const y of [0, 10, 20, 30]) k.text(`${num(y)}`, 0.22, [-2.05 + (y / 2) * 0.28, -0.05, 0.55]);
      return (p) => {
        const y = Math.round(p * 30);
        B.forEach(([s, c], i) => { const yr = i * 2, on = yr <= y; const hs = on ? (1000 + 100 * yr) * S : 0.001, hc = on ? 1000 * Math.pow(1.1, yr) * S : 0.001; s.scale.y = hs; s.position.y = hs / 2; c.scale.y = hc; c.position.y = hc / 2; });
        const x = -2.05 + Math.floor(y / 2) * 0.28, c = 1000 * Math.pow(1.1, y), s = 1000 + 100 * y;
        tc.set(`৳${big(c)}`); tc.position.set(clamp(x, -1.6, 1.6), c * S + 0.3, 0.2); ts.set(`৳${big(s)}`); ts.position.set(clamp(x, -1.6, 1.6) - 0.35, s * S + 0.3, -0.1); ts.visible = c * S - s * S > 0.4;
      };
    },
  },

  'ঋণ কী': {
    ctl: 'বছরে সুদের হার', ends: ['সুদ নেই', '২০%'], start: 0.75, steps: 5,
    say: (p) => { const r = Math.round(p * 4) * 5; return r === 0 ? 'আত্মীয়ের কাছে সুদ ছাড়া ধার: আজ ৳১০,০০০ পেলে, এক বছর পর ঠিক ৳১০,০০০ ফেরত।' : `আজ ৳১০,০০০ ধার, ${num(r)}% সুদে এক বছর পর ফেরত দিতে হবে ৳${big(10000 * (1 + r / 100))}। নেওয়ার আগে ভাবো, শোধ করতে পারবে তো?`; },
    goals: [
      { ask: '১০% সুদে এক বছর পর কত ফেরত দিতে হবে?', at: [0.45, 0.55], yes: '১০,০০০ + ১০% = ১১,০০০। ঋণ মানে পরে বেশি টাকা ফেরত দেওয়ার প্রতিশ্রুতি।' },
      { ask: 'কোন ধারে ঠিক যতটা নিলে ততটাই ফেরত?', at: [0, 0.05], yes: 'সুদ না থাকলে। তবু ধার মানে প্রতিশ্রুতি, সময়মতো ফেরত দিতেই হবে।' },
    ],
    build(k) {
      k.box('#5b6a86', 4.4, 0.1, 1.3, [0, -0.05, 0]);
      const now = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => note(k, '১০০০', [-1.4, 0.06 + i * 0.03, 0.1], '#c08a3a', 0.7, 0.34, [-Math.PI / 2, 0, 0.1 * Math.sin(i)]));
      void now; const later = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => note(k, '১০০০', [1.4, 0.06 + i * 0.03, 0.1], i < 10 ? '#c08a3a' : '#e5735a', 0.7, 0.34, [-Math.PI / 2, 0, 0.1 * Math.sin(i * 2)]));
      const intr = k.swarm('#e5484d', 20, 0.15, 'box'); intr.mesh.scale.set(2, 0.22, 1); k.text('লাল নোট = ৳১০০', 0.2, [2.25, -0.1, 0.6], '#ffc0ae'); const it = k.text('', 0.26, [2.25, 0.3, 0.55], '#ffc0ae');
      k.text('আজ পেলে', 0.26, [-1.4, 1.2, 0], '#c9ffd9'); k.text('এক বছর পর দেবে', 0.26, [1.4, 1.8, 0], '#ffc0ae');
      const arrow = k.arrow('#ffd24a', [1, 0, 0], [-0.55, 0.6, 0], 0.06); arrow.set(1.1); const cal = k.tile('১২ মাস', 0.8, 0.4, [0, 1.05, 0], '#fdf6e3', '#1d2433', 0.05);
      void cal; const sum = k.text('', 0.28, [1.4, 1.45, 0], '#ffe08a');
      return (p, t) => {
        const r = Math.round(p * 4) * 5, ex = r * 100, h = ex / 1000 * 0.03 * 3;
        later.forEach((n, i) => { n.visible = i < 10; }); void h; for (let i = 0; i < 20; i++) intr.put(i, 2.25 / 2, (0.04 + i * 0.075) / 0.22, 0.1, i < r ? 1 : 0); intr.done(); it.set(r ? `সুদ ৳${big(ex)}` : 'সুদ ৳০'); it.position.y = 0.3 + r * 0.075;
        sum.set(`৳${big(10000 + ex)}`); sum.position.y = 1.45; arrow.position.y = 0.6 + Math.sin(t * 2) * 0.03;
      };
    },
  },

  'কিস্তি': {
    ctl: 'কয় কিস্তিতে শোধ', ends: ['একবারে', '১২ মাসে'], start: 0.67, steps: 4,
    say: (p) => { const i = Math.round(p * 3), n = [1, 3, 6, 12][i]!, T = [120000, 123600, 127200, 132000][i]!; return n === 1 ? 'মোটরসাইকেলের দাম ৳১,২০,০০০, একবারে দিলে এটুকুই।' : `${num(n)} কিস্তিতে মাসে ৳${big(T / n)}। ধরো বাড়তি চার্জসহ মোট ৳${big(T)}, একবারে কেনার চেয়ে ৳${big(T - 120000)} বেশি।`; },
    goals: [
      { ask: 'মাসে ঠিক ৳১১,০০০ কিস্তি কোনটায়?', at: [0.95, 1], yes: '১২ মাসে মোট ১,৩২,০০০ ÷ ১২ = ১১,০০০। কিস্তি ছোট, কিন্তু মোট দাম বেশি।' },
      { ask: 'মোট সবচেয়ে কম টাকা লাগে কোনভাবে?', at: [0, 0.05], yes: 'একবারে দিলে বাড়তি চার্জ নেই। কিস্তির আগে দেখো, প্রতি মাসে দেওয়ার মতো আয় আছে তো?' },
    ],
    build(k) {
      k.box('#5b6a86', 4.4, 0.1, 1.5, [0, -0.05, 0]);
      const bike = k.group(() => { for (const x of [-0.5, 0.5]) k.ring('#1b1f29', 0.26, 0.07, [x, 0.3, 0], [0, 0, 0]); k.shape('#e5484d', [[-0.5, 0.35], [0.45, 0.35], [0.55, 0.6], [0.2, 0.75], [-0.3, 0.7], [-0.6, 0.55]], 0.32); k.box('#2a2430', 0.5, 0.08, 0.3, [-0.15, 0.78, 0]); k.rod('#c6cede', 0.025, 0.5, [0.45, 0.9, 0], [Math.PI / 2, 0, 0]); }, [-1.55, 0, -0.1]);
      void bike; const months = coins(k, 12 * 12, 0.12, GOLD);
      const tot = k.tile('', 1.6, 0.45, [-1.55, 1.6, -0.1], '#fdf6e3', '#1d2433', 0.05), per = k.text('', 0.26, [0.75, 2.15, 0], '#ffe08a');
      const cash = k.box('#3f8fd0', 0.25, 1, 0.25, [2.0, 0, -0.4]), extra = k.box('#e5735a', 0.25, 1, 0.25, [2.0, 0, -0.4]);
      return (p) => {
        const i = Math.round(p * 3), n = [1, 3, 6, 12][i]!, T = [120000, 123600, 127200, 132000][i]!, h = Math.round(T / n / 3000);
        for (let m = 0; m < 12; m++) for (let c = 0; c < 12; c++) months.put(m * 12 + c, -0.35 + (m % 6) * 0.42, 0.05 + c * 0.042, m < 6 ? -0.25 : 0.35, m < n && c < Math.min(12, h) ? 1 : 0); months.done();
        tot.set(`মোট ৳${big(T)}`); per.set(n === 1 ? `একবারে ৳${big(T)}` : `মাসে ৳${big(T / n)}`);
        const S = 1.6 / 132000; cash.scale.y = 120000 * S; cash.position.y = 120000 * S / 2; const e = Math.max(0.001, (T - 120000) * S * 4); extra.scale.y = e; extra.position.y = 120000 * S + e / 2;
      };
    },
  },

  'ঋণের বিপদ': {
    ctl: 'কয় মাস কিস্তি বাকি পড়ল', ends: ['একদিনও না', 'ছয় মাস'], start: 0.33, steps: 7,
    say: (p) => { const m = Math.round(p * 6), d = 10000 * Math.pow(1.05, m); return m === 0 ? 'ঋণ ৳১০,০০০, কিস্তি সময়মতো। দেনা বাড়ছে না।' : m < 5 ? `${num(m)} মাস দেরি, ধরো মাসে ৫% জরিমানা। দেনা বেড়ে ৳${big(d)}।` : `${num(m)} মাস দেরিতে দেনা ৳${big(d)}। পুরোনোটা শোধে নতুন ধার? সেটাই ঋণের ফাঁদ।`; },
    goals: [
      { ask: 'দেনা ৳১২,০০০ ছাড়িয়ে যায় কত মাস দেরিতে?', at: [0.62, 1], yes: 'চার মাসে প্রায় ১২,১৫৫। জরিমানার উপর জরিমানা, দেনা দ্রুত বাড়ে।' },
      { ask: 'দেনা যেন একটুও না বাড়ে।', at: [0, 0.05], yes: 'সময়মতো কিস্তি দিলে জরিমানা নেই। আর "চাই" মেটাতে ঋণ নয়।' },
    ],
    build(k) {
      k.box('#5b6a86', 4, 0.1, 1.4, [0, -0.05, 0]);
      const who = k.person({ shirt: '#3f8fd0', scale: 0.9 }, [-1.2, 0, 0.1]);
      const rope = k.tube('#8a7a5a', [[-1.0, 0.7, 0.1], [-0.4, 0.4, 0.15], [0.3, 0.3, 0.1]], 0.025); void rope;
      const stone = k.ico(mat('#8b4a4a', { roughness: 0.9 }), 0.5, [0.6, 0.5, 0.1], 1);
      const tag = k.text('', 0.3, [0.6, 1.6, 0.1], '#ffc0ae');
      const trap = k.group(() => { k.tile('নতুন ধার', 0.9, 0.36, [0, 0, 0], '#ffd6d0', '#7a1f1f', 0.05); k.arrow('#e5735a', [-1, 0, 0], [-0.5, 0, 0], 0.04).set(0.4); }, [1.6, 0.6, 0.3]);
      return (p, t) => {
        const m = Math.round(p * 6), d = 10000 * Math.pow(1.05, m), s = 0.6 + (d - 10000) / 10000 * 2.2;
        stone.scale.setScalar(s); stone.position.y = 0.5 * s; stone.position.x = 0.4 + 0.5 * s;
        tag.set(`দেনা ৳${big(d)}`); tag.position.set(stone.position.x, stone.position.y * 2 + 0.35, 0.1);
        who.mood(lerp(0.4, -1, m / 6)); who.rotation.z = m * 0.03; who.arms(m > 3 ? 1.1 : 0.4);
        trap.visible = m >= 5; trap.position.x = 0.6 + s * 0.9 + 0.6; trap.rotation.z = Math.sin(t * 3) * 0.05;
      };
    },
  },

  'ক্ষুদ্রঋণ': {
    ctl: 'কয় মাস পেরোল', ends: ['শুরু', '১২ মাস'], start: 0, steps: 13,
    say: (p) => { const m = Math.round(p * 12); return m === 0 ? 'রহিমা কঠিন জামানত ছাড়াই ৳১০,০০০ ক্ষুদ্রঋণে দশটা মুরগি কিনলেন। ধরো মাসে ৳১,০০০ কিস্তি, এক বছরে।' : m < 12 ? `${num(m)} মাস: ডিম বেচে মাসে ৳২,০০০। কিস্তি ৳১,০০০ দিয়ে বাকিটা জমছে। দেনা বাকি ৳${big(12000 - m * 1000)}।` : 'বারো মাসে ঋণ পুরো শোধ! মুরগিগুলো এখন রহিমার, জমেছে ৳১২,০০০। নিজের আয়ের পথ তৈরি।'; },
    goals: [
      { ask: 'ঋণ পুরো শোধ হয় কখন?', at: [0.95, 1], yes: 'বারো কিস্তি শেষে। ঋণে কেনা মুরগিই আয় এনে কিস্তি শোধ করেছে।' },
      { ask: 'অর্ধেক কিস্তি শোধ হলো কবে?', at: [0.47, 0.53], yes: 'ছয় মাসে ছয় কিস্তি। নিয়মিত শোধ করাই ক্ষুদ্রঋণের মূল শর্ত।' },
    ],
    build(k) {
      k.box('#9aa87a', 4.4, 0.08, 1.8, [0, -0.04, 0]);
      house(k, [-1.8, 0, -0.5], '#f1d9a8', '#7a5034', 1.0); const her = face(k, [-1.1, 0, 0.3], '#d0457a', '#c48d62', '#2a1d18', 1.25);
      const hens = Array.from({ length: 10 }, (_, i) => k.group(() => { k.ball('#f4f1df', 0.13).scale.set(1.2, 1, 0.9); k.ball('#f4f1df', 0.08, [0.13, 0.1, 0]); k.cone('#e5484d', 0.03, 0.06, [0.14, 0.2, 0]); k.cone('#f0b429', 0.025, 0.06, [0.22, 0.1, 0], [0, 0, -Math.PI / 2]); }, [-0.4 + (i % 5) * 0.4, 0.15, -0.4 + Math.floor(i / 5) * 0.4]));
      const eggs = k.swarm('#f6ecd6', 20, 0.06); eggs.mesh.scale.y = 1.3;
      const debt = k.box('#e5735a', 0.4, 1, 0.4, [1.6, 0, 0.2]); k.text('দেনা', 0.24, [1.6, -0.12, 0.6], '#ffc0ae');
      jar(k, [2.15, 0, 0.2], 0.24, 0.8); const sv = k.rod(GOLD, 0.2, 1, [2.15, 0, 0.2]); k.text('জমা', 0.24, [2.2, -0.12, 0.6], '#ffe08a');
      return (p, t) => {
        const m = Math.round(p * 12), left = 12000 - m * 1000, h = left / 12000 * 1.4, sh = m / 12 * 0.7 + 0.01;
        debt.scale.y = Math.max(0.001, h); debt.position.y = h / 2; debt.visible = left > 0; sv.scale.y = sh; sv.position.y = sh / 2 + 0.03;
        hens.forEach((g, i) => { g.rotation.y = Math.sin(t * 2 + i) * 0.5; g.position.y = 0.15 + Math.abs(Math.sin(t * 3 + i * 1.7)) * 0.02; });
        for (let i = 0; i < 20; i++) eggs.put(i, -0.4 + (i % 10) * 0.16, 0.06 / 1.3, 0.5 + Math.floor(i / 10) * 0.12, i < Math.min(20, m * 2) ? 1 : 0); eggs.done();
        her.mood(m === 0 ? 0.3 : m >= 12 ? 1 : 0.7);
      };
    },
  },

  'বিমা': {
    ctl: 'কতজন কৃষক চাঁদা দেয়', ends: ['একজন', 'দশজন'], start: 0.5, steps: 10,
    say: (p) => { const n = Math.round(p * 9) + 1, pool = n * 500, paid = Math.min(pool, 5000); return `${num(n)}জন ৳৫০০ করে দিলে তহবিল ৳${big(pool)}। বন্যায় একজনের ৳৫,০০০ ক্ষতি, তহবিল দিল ৳${big(paid)}।` + (paid >= 5000 ? ' পুরো ক্ষতি পূরণ!' : ''); },
    goals: [
      { ask: 'বন্যায় একজনের ৳৫,০০০ ক্ষতি। পুরোটা পূরণ হতে কয়জনের চাঁদা লাগবে?', at: [0.95, 1], yes: '১০ × ৫০০ = ৫,০০০। অনেকের ছোট চাঁদা একজনের বড় ক্ষতি সামলায়।' },
      { ask: 'মাত্র দুজন চাঁদা দিলে কতটা পূরণ হয়?', at: [0.08, 0.14], yes: 'মাত্র ১,০০০। যত বেশি মানুষ ঝুঁকি ভাগ করে, বিমা তত শক্ত।' },
    ],
    build(k) {
      k.box('#9aa87a', 4.6, 0.08, 2.2, [0, -0.04, 0]);
      const farmers = Array.from({ length: 10 }, (_, i) => face(k, [-2.0 + (i % 5) * 0.45 + (i > 4 ? 0.22 : 0), 0, -0.75 + Math.floor(i / 5) * 0.4], ['#3f8fd0', '#d0457a', '#f0b429', '#8a5cd6', '#2fa08c'][i % 5]!, '#b47a52', '#2a1d18', 0.7));
      k.lathe('#8a6a48', [[0, 0], [0.4, 0], [0.45, 0.5], [0.3, 0.6], [0, 0.6]], [0.3, 0, 0]); k.text('তহবিল', 0.24, [0.3, 0.85, 0], '#ffe08a'); const pool = k.text('', 0.26, [0.3, 1.2, 0], '#ffffff');
      const field = k.group(() => { k.box('#6a8f3a', 1.3, 0.06, 1.0, [0, 0.03, 0]); for (let i = 0; i < 12; i++) k.cone('#8dbf4a', 0.05, 0.35, [-0.5 + (i % 4) * 0.33, 0.2, -0.35 + Math.floor(i / 4) * 0.35]); }, [1.65, 0, -0.3]);
      void field; k.box(mat('#4a90d0', { transparent: true, opacity: 0.6 }), 1.35, 0.25, 1.05, [1.65, 0.13, -0.3]);
      const hit = face(k, [1.65, 0, 0.55], '#e08a2a', '#b47a52', '#2a1d18', 1.0); const flow = coins(k, 20, 0.08, GOLD);
      const pay = coins(k, 10, 0.13, GOLD); const got = k.text('', 0.26, [1.65, 1.35, 0.55], '#c9ffd9');
      return (p, t) => {
        const n = Math.round(p * 9) + 1, paid = Math.min(n * 500, 5000);
        farmers.forEach((f, i) => { f.visible = i < n; f.mood(0.6); });
        for (let i = 0; i < 20; i++) { const j = i % 10, u = (t * 0.5 + Math.floor(i / 10) * 0.5) % 1, f = farmers[j]!.position; flow.put(i, lerp(f.x, 0.3, u), 0.7 + Math.sin(u * Math.PI) * 0.3, lerp(f.z, 0, u), j < n ? 1 : 0, false); } flow.done();
        for (let i = 0; i < 10; i++) pay.put(i, 1.25 + (i % 2) * 0.3, 0.05 + Math.floor(i / 2) * 0.05, 0.85, i < paid / 500 ? 1 : 0); pay.done();
        pool.set(`৳${big(n * 500)}`); got.set(`পেল ৳${big(paid)}`); hit.mood(paid >= 5000 ? 0.8 : paid >= 2500 ? -0.1 : -0.8);
      };
    },
  },

  'ঝুঁকি': {
    ctl: 'ডিম কয়টা ঝুড়িতে ভাগ', ends: ['একটায় সব', 'চারটায়'], start: 0.33, steps: 4, tap: 'আবার হাঁটো',
    say: (p) => { const n = Math.round(p * 3) + 1, lost = 12 / n; return n === 1 ? 'বারোটা ডিম এক ঝুড়িতে। ঝুড়িটা পড়ল, সব ডিম ভাঙল!' : `${num(n)}টা ঝুড়িতে ভাগ। একটা পড়ল, ভাঙল ${num(lost)}টা, বাঁচল ${num(12 - lost)}টা। সব ডিম এক ঝুড়িতে রেখো না!`; },
    goals: [
      { ask: 'একটা ঝুড়ি পড়লেও যেন ৯টা ডিম বাঁচে।', at: [0.95, 1], yes: 'চার ঝুড়িতে ৩টা করে। ভাগ করে রাখলে এক জায়গার ক্ষতি সব নষ্ট করে না।' },
      { ask: 'সব এক ঝুড়িতে রাখলে কী হয় দেখো।', at: [0, 0.05], yes: 'এক জায়গায় সব থাকলে একটা দুর্ঘটনাতেই সব শেষ। টাকার বেলাতেও তাই।' },
    ],
    build(k) {
      k.box('#b9a27a', 4.4, 0.08, 1.6, [0, -0.04, 0]);
      const baskets = [0, 1, 2, 3].map((i) => k.group(() => { k.lathe('#b5833f', [[0, 0], [0.32, 0], [0.4, 0.3], [0.37, 0.31], [0.29, 0.04], [0, 0.04]]); k.ring('#8a5e2a', 0.25, 0.02, [0, 0.45, 0], [0, 0, 0], Math.PI); }, [-1.5 + i * 1.0, 0, 0]));
      const eggs = k.swarm('#f6ecd6', 12, 0.08); eggs.mesh.scale.y = 1.25; const broken = k.swarm('#f0b429', 12, 0.07); broken.mesh.scale.y = 0.25;
      const lostT = k.text('', 0.3, [0, 2.0, 0], '#ffc0ae'); let s = 0;
      return {
        update(p, t, dt) {
          const n = Math.round(p * 3) + 1, per = 12 / n; s += dt; const u = ramp(s % 4, 1, 1.6);
          baskets.forEach((b, i) => { b.visible = i < n; b.position.x = n === 1 ? 0 : -1.5 + i * (3 / (n - 1)); b.rotation.z = i === 0 ? -u * 1.4 : 0; b.position.y = i === 0 ? u * 0.15 : 0; });
          for (let e = 0; e < 12; e++) {
            const bi = Math.floor(e / per), j = e % per, b = baskets[bi]!, a = j / per * TAU, r = per > 1 ? 0.17 : 0;
            const inFirst = bi === 0, x = b.position.x + Math.cos(a) * r, z = Math.sin(a) * r * 0.8, y = 0.2 + (j > 5 ? 0.12 : 0);
            eggs.put(e, inFirst ? x + u * 0.6 : x, (inFirst ? y * (1 - u) + 0.05 * u : y) / 1.25, z, inFirst && u >= 1 ? 0 : 1);
            broken.put(e, x + 0.6 + Math.cos(a) * 0.1, 0.02 / 0.25, z, inFirst && u >= 1 ? 1.4 : 0);
          }
          eggs.done(); broken.done(); lostT.set(u >= 1 ? `ভাঙল ${num(per)}টা` : ''); lostT.visible = u >= 1;
        },
        poke() { s = 0; },
      };
    },
  },

  'জামানত': {
    ctl: 'জামানত হিসেবে কী দিলে', ends: ['কিছু না', 'জমির দলিল'], start: 0.5, steps: 3,
    say: (p) => pick(p, [
      'জামানত নেই। ব্যাংকের ঝুঁকি বেশি, তাই সুদ বেশি চায়, অনেক সময় ঋণই দেয় না।',
      'সোনার গয়না জামানত। শোধ না করলে ব্যাংক গয়না রেখে দেবে। ঝুঁকি কম বলে সুদও কম।',
      'জমির দলিল জামানত। শোধ না হওয়া পর্যন্ত জমিতে ব্যাংকের দাবি থাকে। সুদ সবচেয়ে কম, কিন্তু না শোধ করলে জমি হারাবে।',
    ]),
    goals: [
      { ask: 'কোন জামানতে ব্যাংক সবচেয়ে কম সুদ চায়?', at: [0.9, 1], yes: 'দামি জামানত মানে ব্যাংকের ঝুঁকি কম, তাই সুদ কম। কিন্তু ঝুঁকিটা এখন তোমার জমির।' },
      { ask: 'জামানত ছাড়া গেলে কী হয়?', at: [0, 0.1], yes: 'ব্যাংক নিশ্চয়তা পায় না, তাই সুদ বেশি বা ঋণ নাকচ। ক্ষুদ্রঋণে এর বদলে দলের দায়বদ্ধতা থাকে।' },
    ],
    build(k) {
      k.box('#5b6a86', 4.4, 0.1, 1.6, [0, -0.05, 0]);
      bank(k, [1.3, 0, -0.4], 1.6);
      const who = k.person({ shirt: '#2fa08c', scale: 0.85 }, [-1.7, 0, 0.2], 0.4);
      const items = [
        k.group(() => { k.text('?', 0.5, [0, 0.3, 0], '#ffffff', null); }),
        k.group(() => { k.ring(mat(GOLD, { metalness: 0.6, roughness: 0.25 }), 0.22, 0.05, [0, 0.25, 0], [0, 0, 0]); k.ring(mat(GOLD, { metalness: 0.6, roughness: 0.25 }), 0.12, 0.035, [0.25, 0.12, 0], [0.3, 0, 0]); }),
        k.group(() => { k.box('#f4f1df', 0.6, 0.45, 0.03, [0, 0.25, 0]); k.box('#6a8f3a', 0.42, 0.18, 0.035, [0, 0.2, 0]); k.disc(mat('#c0392b'), 0.06, [0.2, 0.38, 0.02], [0, 0, 0]); }),
      ];
      const chain = k.tube('#9aa3b5', [[-0.65, 1.0, 0.3], [0.0, 1.25, 0.3], [0.6, 1.0, 0.3]], 0.025);
      k.text('সুদ', 0.24, [-0.1, 2.35, 0], '#ffe08a'); const gauge = k.box('#e5735a', 1.2, 0.2, 0.1, [0, 2.0, 0]); k.box('#2a3040', 1.3, 0.26, 0.08, [-0.1, 2.0, -0.02]);
      const m = marks(k, [1.3, 2.4, 0.2], 0.55);
      return (p, t) => {
        const i = Math.round(p * 2), rate = [1, 0.6, 0.35][i]!;
        items.forEach((g, j) => { g.visible = j === i; g.position.set(-0.7, 0.85, 0.3); g.rotation.y = Math.sin(t * 1.5) * 0.3; });
        chain.visible = i > 0; gauge.scale.x = rate; gauge.position.x = -0.1 - 0.6 + 0.6 * rate; ((gauge.material as unknown) as { color: { set(c: string): void } }).color.set(i === 0 ? '#e5735a' : i === 1 ? '#f0b429' : '#57c07a');
        m.yes.visible = i > 0; m.no.visible = i === 0; who.mood(i === 0 ? -0.5 : 0.5); who.arms(0.1, i ? 0.9 : 0.2);
      };
    },
  },
};
export default scenes;
