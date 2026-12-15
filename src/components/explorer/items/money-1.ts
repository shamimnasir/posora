/** আয় ও উপার্জন: where money comes from, and why it comes in different shapes. */
import { type CategoryScenes, clamp, lerp, pick, num, mat, glow, TAU } from './kit';
import { coin, coins, stall, face, bank, sack, big, GOLD, SILVER } from './money-parts';

const scenes: CategoryScenes = {
  'আয় কী': {
    ctl: 'আয়ের কয়টা উৎস', ends: ['একটা', 'তিনটা'], start: 0, steps: 3,
    say: (p) => pick(p, [
      'শুধু চাকরির বেতন: মাসে ৳২০,০০০। এটাই এখন পরিবারের পুরো আয়।',
      'সন্ধ্যায় ছোট দোকানও চলে: বেতন ৳২০,০০০ আর দোকানের লাভ ৳৮,০০০। মোট ৳২৮,০০০।',
      'জমানো টাকার সুদও আসে ৳৫০০। তিন উৎস মিলে মোট আয় ৳২৮,৫০০।',
    ]),
    goals: [
      { ask: 'বেতন, দোকান আর সুদ মিলিয়ে মোট আয় কত?', at: [0.95, 1], yes: '২০,০০০ + ৮,০০০ + ৫০০ = ২৮,৫০০। সব উৎস যোগ করেই মোট আয়।' },
      { ask: 'এবার দেখো, দোকান বন্ধ হলে আয় কত থাকে।', at: [0, 0.05], yes: 'একটা উৎস থাকলে সেটাই সব। একাধিক উৎস থাকলে আয় বেশি নিরাপদ।' },
    ],
    build(k) {
      k.box('#7c8a5a', 4.4, 0.1, 2.2, [0, -0.05, 0]);
      const src = [
        k.group(() => { k.box('#b8c2d4', 1.0, 1.4, 0.7, [0, 0.7, 0]); for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) k.box('#5a7aa8', 0.26, 0.24, 0.02, [-0.2 + c * 0.4, 0.4 + r * 0.38, 0.36]); k.text('চাকরি', 0.24, [0, 1.65, 0]); }, [-1.6, 0, -0.5]),
        k.group(() => { stall(k, [0, 0, 0], 1.1, '#e5484d'); k.text('দোকান', 0.24, [0, 2.75, 0]); }, [1.6, 0, -0.5]),
        k.group(() => { bank(k, [0, 0, 0], 1.1); k.text('সুদ', 0.24, [0, 2.2, 0]); }, [0, 0, -0.75]),
      ];
      k.lathe('#8a5cd6', [[0, 0], [0.24, 0.02], [0.29, 0.22], [0.25, 0.4], [0.12, 0.45], [0.17, 0.5], [0, 0.49]], [0, 0, 0.75]);
      const total = k.tile('', 1.9, 0.42, [0, 2.75, -0.2], '#fdf6e3', '#1d2433', 0.05);
      const flow = coins(k, 18, 0.1, GOLD);
      const from: [number, number, number][] = [[-1.6, 0.9, -0.1], [1.6, 0.9, -0.1], [0, 1.6, -0.3]];
      return (p, t) => {
        const n = Math.round(p * 2) + 1;
        src.forEach((g, i) => { g.visible = i < n; });
        for (let i = 0; i < 18; i++) { const s = i % 3, u = (t * 0.5 + Math.floor(i / 3) / 6) % 1, f = from[s]!; flow.put(i, lerp(f[0], 0, u), lerp(f[1], 0.5, u) + Math.sin(u * Math.PI) * 0.5, lerp(f[2], 0.75, u), s < n ? (s === 2 ? 0.6 : 1) : 0, false); }
        flow.done(); total.set(`মোট ৳${big([20000, 28000, 28500][n - 1]!)}`);
      };
    },
  },

  'চাকরি': {
    ctl: 'কত মাস পেরোল', ends: ['প্রথম মাস', 'ছয় মাস'], start: 0, steps: 6,
    say: (p) => { const m = Math.round(p * 5) + 1, B = [4000, 26000, 9000, 0, 31000, 12000], b = B.slice(0, m).reduce((a, x) => a + x, 0); return `${num(m)} মাসে চাকরিতে ৳${big(15000 * m)}, প্রতি মাসে সমান। ব্যবসায় ৳${big(b)}, কখনো বেশি, কখনো শূন্য।`; },
    goals: [
      { ask: 'কোন মাসে ব্যবসায় একটা টাকাও আসেনি?', at: [0.55, 0.65], yes: 'চতুর্থ মাসে ব্যবসা শূন্য, তবু চাকরির বেতন ঠিকই এলো। চাকরিতে ঝুঁকি কম।' },
      { ask: 'কোন মাসে ব্যবসা চাকরির দ্বিগুণের বেশি দিল?', at: [0.75, 0.85], yes: 'পঞ্চম মাসে ৳৩১,০০০। ব্যবসায় বেশি আয়ের সুযোগ আছে, চাকরির বেতনের একটা সীমা থাকে।' },
    ],
    build(k) {
      k.box('#5b6a86', 4.2, 0.1, 1.4, [0, -0.05, 0]);
      const B = [4000, 26000, 9000, 0, 31000, 12000], S = 0.00006;
      const job = B.map((_, i) => k.box('#3f8fd0', 0.22, 1, 0.4, [-1.85 + i * 0.28, 0, 0]));
      const biz = B.map((_, i) => k.box('#f0b429', 0.22, 1, 0.4, [0.45 + i * 0.28, 0, 0]));
      k.text('চাকরি', 0.26, [-1.15, -0.2, 0.5]); k.text('ব্যবসা', 0.26, [1.15, -0.2, 0.5]);
      const fj = face(k, [-2.3, 0, 0.3], '#3f8fd0', '#c48d62', '#2a1d18', 1.1), fb = face(k, [2.3, 0, 0.3], '#f0b429', '#c48d62', '#2a1d18', 1.1);
      const tj = k.text('', 0.24, [-1.15, 2.1, 0], '#bfe0ff'), tb = k.text('', 0.24, [1.15, 2.1, 0], '#ffe08a');
      return (p, t) => {
        const m = Math.round(p * 5) + 1;
        job.forEach((b, i) => { const h = i < m ? 15000 * S : 0.001; b.scale.y = Math.max(0.001, h); b.position.y = h / 2; });
        biz.forEach((b, i) => { const h = i < m ? Math.max(0.03, B[i]! * S) : 0.001; b.scale.y = h; b.position.y = h / 2; (b.material as ReturnType<typeof mat>).color.set(i === m - 1 ? '#ffd24a' : '#d99a2a'); });
        const last = B[m - 1]!; fj.mood(0.6); fb.mood(last >= 15000 ? 1 : last === 0 ? -1 : -0.3); fb.position.y = last >= 25000 ? Math.abs(Math.sin(t * 6)) * 0.08 : 0;
        tj.set(`৳${big(15000 * m)}`); tb.set(`৳${big(B.slice(0, m).reduce((a, x) => a + x, 0))}`);
      };
    },
  },

  'ব্যবসা': {
    ctl: 'আজকের দিন কেমন', ends: ['বৃষ্টি', 'মেলা'], start: 0, steps: 4,
    say: (p) => { const i = Math.round(p * 3), n = [3, 10, 20, 40][i]!, g = n * 20 - 200; return `${['বৃষ্টি', 'মেঘলা দিন', 'রোদ', 'মেলার দিন'][i]}: ${num(n)} ঠোঙা ঝালমুড়ি বিক্রি, খরচ ৳২০০। ` + (g < 0 ? `ক্ষতি ৳${num(-g)}, নিজের পকেট থেকে।` : g === 0 ? 'লাভও নেই, ক্ষতিও নেই।' : `লাভ ৳${num(g)}, পুরোটাই নিজের।`); },
    goals: [
      { ask: 'কোন দিনে লাভও নেই, ক্ষতিও নেই?', at: [0.3, 0.37], yes: '১০ ঠোঙা × ২০ টাকা = ২০০, খরচও ২০০। বিক্রি খরচের সমান হলে লাভ শূন্য।' },
      { ask: 'কোন দিনে সবচেয়ে বেশি লাভ?', at: [0.95, 1], yes: 'খরচ একই, ক্রেতা বেশি। ব্যবসার লাভ-ক্ষতি দুটোই মালিকের।' },
    ],
    build(k) {
      k.box('#b9a27a', 4.2, 0.08, 2, [0, -0.04, 0]);
      stall(k, [0, 0, -0.3], 1.6, '#2fa08c');
      const owner = k.person({ shirt: '#c0563b', scale: 0.85 }, [0, 0, -0.75]);
      k.lathe('#e8e2d2', [[0, 0], [0.22, 0], [0.28, 0.3], [0, 0.3]], [-0.45, 0.85, -0.3]); k.cone('#f0d080', 0.25, 0.25, [-0.45, 1.25, -0.3]);
      const till = coins(k, 30, 0.08, GOLD);
      const buyers: ReturnType<typeof face>[] = [];
      for (let i = 0; i < 8; i++) buyers.push(face(k, [-1.7 + (i % 4) * 1.13 - (i > 3 ? 0.55 : 0), 0, 0.55 + (i > 3 ? 0.5 : 0)], ['#e5484d', '#3f8fd0', '#f0b429', '#8a5cd6'][i % 4], '#c48d62', '#2a1d18', 0.9));
      const rain = k.swarm('#9ad4ff', 40, 0.03, 'drop'); const sun = k.ball(glow('#ffd24a'), 0.3, [1.7, 2.6, -0.5]);
      const cloud = k.group(() => { for (let i = 0; i < 4; i++) k.ball('#9aa3b5', 0.32, [i * 0.4 - 0.6, Math.sin(i) * 0.08, 0]); }, [-0.6, 2.75, -0.5]);
      const flags = k.group(() => { for (let i = 0; i < 9; i++) k.cone(['#e5484d', '#f0b429', '#3f8fd0'][i % 3]!, 0.08, 0.18, [-1.8 + i * 0.45, 2.75 - Math.sin(i / 8 * Math.PI) * 0.15, 0.3], [Math.PI, 0, 0]); }, [0, 0, 0]);
      const word = k.text('', 0.3, [0, 3.2, 0]);
      return (p, t) => {
        const i = Math.round(p * 3), n = [3, 10, 20, 40][i]!, g = n * 20 - 200, show = Math.ceil(n / 5);
        buyers.forEach((b, j) => { b.visible = j < show; b.mood(i === 0 ? -0.2 : 0.8); b.rotation.y = Math.sin(t + j) * 0.2; });
        for (let j = 0; j < 30; j++) till.put(j, 0.5 + (j % 3) * 0.17, 0.88 + Math.floor(j / 3) * 0.03, -0.3, j < n * 0.75 ? 1 : 0); till.done();
        for (let j = 0; j < 40; j++) { const u = (t * 1.3 + j / 40) % 1; rain.put(j, Math.sin(j * 7.3) * 2, 2.6 - u * 2.6, Math.cos(j * 3.1) * 0.9, i === 0 ? 1 : 0); } rain.done();
        sun.visible = i >= 2; cloud.visible = i <= 1; flags.visible = i === 3;
        owner.mood(g < 0 ? -0.8 : g === 0 ? 0 : 1); owner.arms(g > 0 ? 0.4 + Math.abs(Math.sin(t * 3)) * 0.3 : 0.1);
        word.set(g < 0 ? `ক্ষতি ৳${num(-g)}` : g === 0 ? 'লাভ ৳০' : `লাভ ৳${num(g)}`);
      };
    },
  },

  'ফ্রিল্যান্সিং': {
    ctl: 'এ মাসে কয়টা কাজ পেলে', ends: ['একটাও না', 'পাঁচটা'], start: 0.6, steps: 6,
    say: (p) => { const n = Math.round(p * 5), inc = n * 8000, d = inc - 20000; return n === 0 ? 'এ মাসে কোনো কাজ আসেনি! সংসারের ৳২০,০০০ জমানো টাকা থেকেই চালাতে হবে।' : d < 0 ? `${num(n)}টা কাজে আয় ৳${big(inc)}। খরচের চেয়ে কম, তাই জমা থেকে ৳${big(-d)} তুলতে হলো।` : `${num(n)}টা কাজে আয় ৳${big(inc)}। খরচ মিটিয়ে ৳${big(d)} জমল খারাপ মাসের জন্য।`; },
    goals: [
      { ask: 'খারাপ মাসেও চলতে পারবে তো? কাজ একদম না এলে কী হয় দেখো।', at: [0, 0.05], yes: 'ফ্রিল্যান্সিংয়ে আয় প্রতি মাসে সমান নয়। তাই ভালো মাসে জমিয়ে রাখা খুব জরুরি।' },
      { ask: 'কয়টা কাজ পেলে খরচ মিটিয়েও কিছু জমবে?', at: [0.75, 1], yes: '৩টা কাজে ২৪,০০০, খরচ ২০,০০০। বাড়তি টাকা জমা হয়ে পরের খারাপ মাস সামলায়।' },
    ],
    build(k) {
      k.box('#8c5a34', 2.2, 0.08, 1.0, [-0.6, 0.78, 0]); for (const x of [-1.6, 0.4]) k.box('#6f4526', 0.08, 0.78, 0.9, [x, 0.39, 0]);
      k.box('#2a3040', 0.9, 0.04, 0.6, [-0.6, 0.84, 0.1]); k.box('#2a3040', 0.9, 0.58, 0.04, [-0.6, 1.13, -0.2], [-0.25, 0, 0]);
      const scr = k.tile('', 0.8, 0.5, [-0.6, 1.14, -0.13], '#e9f4ff', '#18324a', 0.01); scr.rotation.x = -0.25;
      const globe = k.group(() => { k.ball('#3f8fd0', 0.5); for (let i = 0; i < 5; i++) k.ball('#5fb36a', 0.18, [Math.cos(i * 1.3) * 0.38, Math.sin(i * 2.1) * 0.3, Math.sin(i * 1.3) * 0.3]); }, [-1.6, 2.4, -0.4]);
      const jobs = k.swarm('#ffd24a', 5, 0.11, 'box');
      const jar = k.group(() => { k.lathe(mat('#d7f0ff', { transparent: true, opacity: 0.3 }), [[0, 0], [0.38, 0], [0.4, 0.9], [0.3, 1.0], [0, 1.0]]); }, [1.5, 0, 0]);
      void jar; const fill = k.rod(GOLD, 0.34, 1, [1.5, 0, 0]); k.text('জমা', 0.26, [1.5, 1.3, 0], '#ffe08a');
      const need = k.text('খরচ ৳২০,০০০', 0.24, [0.4, 2.0, 0], '#ffc0ae');
      return (p, t) => {
        const n = Math.round(p * 5), d = n * 8000 - 20000, h = clamp(0.5 + d / 40000, 0.03, 0.95);
        fill.scale.y = h; fill.position.y = h / 2 + 0.02; scr.set(n ? `৳${big(n * 8000)}` : 'কাজ নেই'); globe.rotation.y = t * 0.4;
        for (let i = 0; i < 5; i++) { const u = (t * 0.5 + i / 5) % 1; jobs.put(i, lerp(-1.6, -0.6, u), lerp(2.1, 1.3, u), lerp(-0.2, -0.1, u), i < n ? 1 : 0); } jobs.done();
        need.position.y = 2.0 + Math.sin(t * 2) * 0.02;
      };
    },
  },

  'দৈনিক মজুরি': {
    ctl: 'সপ্তাহে কয় দিন বৃষ্টি', ends: ['একদিনও না', 'সাত দিন'], start: 0, steps: 8,
    say: (p) => { const r = Math.round(p * 7), w = 7 - r; return r === 0 ? 'সাত দিনই কাজ! রোজ ৳৬০০ করে, সপ্তাহে ৳৪,২০০।' : w > 0 ? `${num(r)} দিন বৃষ্টিতে কাজ বন্ধ। ${num(w)} দিনের মজুরি মাত্র ৳${big(w * 600)}। কাজ নেই তো মজুরিও নেই।` : 'পুরো সপ্তাহ বৃষ্টি, একটা টাকাও আয় হলো না। এজন্যই অল্প হলেও জমানো দরকার।'; },
    goals: [
      { ask: 'এ সপ্তাহে আয় ৳৩,০০০। কয় দিন বৃষ্টি হয়েছিল?', at: [0.27, 0.3], yes: '৫ দিন কাজ × ৬০০ = ৩,০০০। বাকি ২ দিন বৃষ্টি, সেদিনের মজুরি নেই।' },
      { ask: 'কোন সপ্তাহে আয় পুরো শূন্য?', at: [0.95, 1], yes: 'দৈনিক মজুরিতে যেদিন কাজ নেই সেদিন আয়ও নেই। তাই সঞ্চয় বিশেষ জরুরি।' },
    ],
    build(k) {
      k.box('#b08a5a', 4.2, 0.08, 1.6, [0, -0.04, 0]);
      const wall = k.group(() => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) k.box(r % 2 ? '#b5513a' : '#c4573c', 0.32, 0.15, 0.22, [c * 0.34 + (r % 2) * 0.17, 0.08 + r * 0.16, 0]); }, [0.6, 0, -0.5]);
      void wall; const man = k.person({ shirt: '#e08a2a', scale: 0.9 }, [-0.3, 0, 0]); const hat = k.lathe('#f0b429', [[0, 0], [0.26, 0], [0.24, 0.05], [0.2, 0.18], [0, 0.2]], [0, 0, 0]);
      const brick = k.box('#c4573c', 0.3, 0.14, 0.2);
      const days: { tile: ReturnType<typeof k.tile>; c: ReturnType<typeof coin>; drop: ReturnType<typeof k.group> }[] = [];
      const names = ['শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র'];
      for (let i = 0; i < 7; i++) {
        const x = -1.95 + i * 0.65;
        days.push({ tile: k.tile(names[i]!, 0.56, 0.3, [x, 2.0, 0], '#fdf6e3', '#1d2433', 0.05), c: coin(k, [x, 2.45, 0], 0.17, GOLD), drop: k.group(() => { k.ball('#8b95a8', 0.14, [-0.08, 0, 0]); k.ball('#8b95a8', 0.17, [0.08, 0.04, 0]); k.cone('#6fb3ff', 0.04, 0.12, [0, -0.2, 0], [Math.PI, 0, 0]); }, [x, 2.48, 0]) });
      }
      const sum = k.text('', 0.3, [0, 2.95, 0], '#ffe08a'); const rain = k.swarm('#9ad4ff', 30, 0.03, 'drop');
      return (p, t) => {
        const r = Math.round(p * 7), w = 7 - r, workToday = w > 0;
        days.forEach((d, i) => { const rained = i >= w; d.c.visible = !rained; d.drop.visible = rained; d.c.rotation.y = Math.sin(t * 2 + i) * 0.4; });
        sum.set(`সপ্তাহে ৳${big(w * 600)}`);
        const u = (t * 0.5) % 1; man.position.x = workToday ? lerp(-1.2, 0.2, Math.sin(u * TAU) * 0.5 + 0.5) : -0.8; man.rotation.y = workToday ? (Math.cos(u * TAU) > 0 ? 1.2 : -1.2) : 0;
        man.mood(workToday ? 0.6 : -0.7); man.arms(workToday ? 1.0 : 0.1); hat.position.set(man.position.x, 1.36, 0); brick.visible = workToday; brick.position.set(man.position.x + 0.05, 1.2 * 0.9 + 0.05, 0.25);
        for (let i = 0; i < 30; i++) { const v = (t * 1.2 + i / 30) % 1; rain.put(i, Math.sin(i * 7.3) * 1.9, 1.75 - v * 1.7, Math.cos(i * 3.1) * 0.7, r === 7 || (!workToday) ? 1 : 0); } rain.done();
      };
    },
  },

  'মাসিক বেতন': {
    ctl: 'মাসে কয় দিন ছুটি', ends: ['একদিনও না', 'আট দিন'], start: 0, steps: 9,
    say: (p) => { const h = Math.round(p * 8); return h === 0 ? 'পুরো মাস কাজ। মাস শেষে বেতন ৳২০,০০০।' : h < 5 ? `${num(h)} দিন ঈদের বা সাপ্তাহিক ছুটি। বেতন তবুও একই ৳২০,০০০।` : `${num(h)} দিন ছুটি, তবু মাসের বেতন ঠিক ৳২০,০০০। কত আসবে আগেই জানা, তাই বাজেট করা সহজ।`; },
    goals: [
      { ask: 'ছুটি অনেক বাড়াও। বেতনের খামে কি টাকা কমে?', at: [0.6, 1], yes: 'মাসিক বেতন কাজের দিনের হিসাবে নয়, মাসের হিসাবে আসে। পরিমাণ আগেই ঠিক করা।' },
      { ask: 'এবার দেখাও ছুটি ছাড়া পুরো মাস কাজ।', at: [0, 0.05], yes: 'ছুটি থাক বা না থাক, বেতন একই। এজন্য মাসের খরচের পরিকল্পনা আগেভাগে করা যায়।' },
    ],
    build(k) {
      k.box('#e8e2d2', 2.5, 1.9, 0.08, [-0.6, 1.2, -0.2]); k.box('#c0563b', 2.5, 0.3, 0.1, [-0.6, 2.2, -0.19]); k.text('এই মাস', 0.24, [-0.6, 2.2, -0.1], '#ffffff', null);
      const cells: ReturnType<typeof k.box>[] = []; const order = [6, 13, 20, 27, 3, 17, 10, 24];
      for (let i = 0; i < 30; i++) cells.push(k.box('#ffffff', 0.3, 0.26, 0.04, [-1.65 + (i % 7) * 0.35, 1.9 - Math.floor(i / 7) * 0.33, -0.14]));
      const env = k.group(() => { k.box('#f2e6c4', 1.1, 0.7, 0.05); k.shape('#e2d2a6', [[-0.55, 0.35], [0.55, 0.35], [0, 0.0]], 0.06, [0, 0, 0.02]); }, [1.45, 1.35, 0]);
      const amt = k.tile('৳২০,০০০', 1.0, 0.34, [1.45, 0.75, 0.05], '#fff4c2', '#5a2a10', 0.05);
      void amt; const who = face(k, [1.45, 0, 0.3], '#3f8fd0', '#c48d62', '#2a1d18', 0.85);
      k.text('বেতন', 0.24, [1.45, 1.9, 0], '#ffe08a');
      return (p, t) => {
        const h = Math.round(p * 8);
        cells.forEach((c, i) => { const off = order.indexOf(i); (c.material as ReturnType<typeof mat>).color.set(off >= 0 && off < h ? '#57c07a' : '#ffffff'); });
        env.rotation.y = Math.sin(t * 1.2) * 0.2; who.mood(0.8);
      };
    },
  },

  'লাভ': {
    ctl: 'কত টাকায় বেচবে', ends: ['৪০ টাকা', '৯০ টাকা'], start: 0.1, steps: 11,
    say: (p) => { const s = 40 + Math.round(p * 10) * 5, g = s - 50; return g > 0 ? `কেনা ৳৫০, বেচা ৳${num(s)}। লাভ ৳${num(g)}।` + (g >= 30 ? ' তবে বেশি দাম দেখে ক্রেতা অন্য দোকানে চলে যেতে পারে।' : '') : g === 0 ? 'কেনা ৳৫০, বেচা ৳৫০। লাভ শূন্য, খাটুনিই সার।' : `কেনা ৳৫০, বেচা ৳${num(s)}। লাভ নয়, ৳${num(-g)} ক্ষতি!`; },
    goals: [
      { ask: '৫০ টাকায় কেনা বল বেচে ঠিক ২০ টাকা লাভ করো।', at: [0.55, 0.65], yes: 'বেচা দাম ৭০ − কেনা দাম ৫০ = ২০ টাকা লাভ।' },
      { ask: 'এমন দাম রাখো যাতে লাভও নেই, ক্ষতিও নেই।', at: [0.15, 0.25], yes: 'বেচা দাম কেনা দামের সমান হলে লাভ শূন্য।' },
    ],
    build(k) {
      k.box('#9a6a3c', 3.6, 0.8, 1.0, [0, 0.4, 0]); k.box('#b9874f', 3.7, 0.06, 1.1, [0, 0.83, 0]);
      const ball = k.group(() => { k.ball('#e5484d', 0.3); k.ring('#ffffff', 0.3, 0.03, [0, 0, 0], [0.3, 0, 0]); }, [0, 1.16, 0]);
      const cost = coins(k, 18, 0.2, SILVER), sell = coins(k, 18, 0.2, GOLD);
      k.text('কেনা ৳৫০', 0.26, [-1.2, 0.5, 0.6]); const ts = k.text('', 0.26, [1.2, 0.5, 0.6]);
      const gap = k.box(glow('#57e4a0', 0.5), 0.5, 1, 0.5, [1.2, 0, 0]); const word = k.text('', 0.3, [0, 2.6, 0]);
      return (p, t) => {
        const s = 40 + Math.round(p * 10) * 5, g = s - 50, nc = 10, ns = s / 5;
        for (let i = 0; i < 18; i++) { cost.put(i, -1.2, 0.9 + i * 0.1, 0, i < nc ? 1 : 0); sell.put(i, 1.2, 0.9 + i * 0.1, 0, i < ns ? 1 : 0); sell.tint(i, i >= nc ? '#57e4a0' : GOLD); } cost.done(); sell.done();
        const top = 0.9 + nc * 0.1 - 0.05, hi = 0.9 + ns * 0.1 - 0.05; gap.visible = g !== 0; gap.position.y = (top + hi) / 2; gap.scale.y = Math.abs(hi - top) + 0.02;
        (gap.material as unknown as ReturnType<typeof glow>).color.set(g > 0 ? '#57e4a0' : '#ff6b5e');
        ts.set(`বেচা ৳${num(s)}`); word.set(g > 0 ? `লাভ ৳${num(g)}` : g === 0 ? 'লাভ ৳০' : `ক্ষতি ৳${num(-g)}`); ball.rotation.y = t;
      };
    },
  },

  'পেশা পরিচিতি': {
    ctl: 'কোন পেশা', ends: ['শিক্ষক', 'শিল্পী'], start: 0, steps: 5,
    say: (p) => pick(p, [
      'শিক্ষক পড়ান, তাই বাকি সব পেশার মানুষ তৈরি হয় তাঁর ক্লাস থেকেই।',
      'ডাক্তার অসুখ সারান আর সুস্থ থাকার পরামর্শ দেন।',
      'কৃষক ধান, সবজি ফলান। তিনি না থাকলে আমাদের খাবারই থাকত না।',
      'প্রকৌশলী সেতু, দালান, রাস্তা নকশা করেন যাতে সেগুলো মজবুত হয়।',
      'শিল্পী ছবি আঁকেন, গান গান। জীবনকে সুন্দর করাও একটা জরুরি কাজ।',
    ]),
    goals: [
      { ask: 'আমাদের খাবার ফলান কে? তাঁকে খুঁজে বের করো।', at: [0.45, 0.55], yes: 'কৃষক ধান ফলান। প্রতিটা পেশা সমাজের একটা দরকার মেটায়।' },
      { ask: 'নদীর উপর সেতু নকশা করেন কে?', at: [0.7, 0.8], yes: 'প্রকৌশলী। এক পেশার মানুষ দিয়ে সমাজের সব কাজ হয় না।' },
    ],
    build(k) {
      k.box('#cbb68e', 4, 0.08, 1.6, [0, -0.04, 0]);
      const who = k.person({ shirt: '#3f8fd0' }, [-0.9, 0, 0.2]);
      const sets = [
        k.group(() => { k.box('#2f4a3a', 1.6, 1.0, 0.06, [0, 1.4, -0.3]); k.box('#8a6a48', 1.7, 0.08, 0.1, [0, 0.88, -0.28]); k.text('ক খ গ', 0.3, [0, 1.5, -0.2], '#ffffff', null); k.text('১ + ২ = ৩', 0.24, [0, 1.15, -0.2], '#ffffff', null); }, [0.7, 0, 0]),
        k.group(() => { k.box('#f4f6fb', 1.3, 0.55, 0.6, [0, 0.28, -0.1]); k.box('#e5484d', 0.12, 0.4, 0.03, [0, 0.33, 0.21]); k.box('#e5484d', 0.4, 0.12, 0.03, [0, 0.33, 0.21]); for (let i = 0; i < 3; i++) k.lathe(['#57c07a', '#f0b429', '#8fb7ff'][i]!, [[0, 0], [0.08, 0], [0.08, 0.22], [0.04, 0.26], [0, 0.26]], [-0.4 + i * 0.4, 0.56, -0.1]); }, [0.7, 0, 0]),
        k.group(() => { k.box('#6a8f3a', 1.8, 0.06, 1.2, [0, 0.03, -0.2]); for (let i = 0; i < 18; i++) k.cone('#8dbf4a', 0.06, 0.5, [-0.75 + (i % 6) * 0.3, 0.3, -0.6 + Math.floor(i / 6) * 0.35]); }, [0.7, 0, 0]),
        k.group(() => { k.box('#3f8fd0', 2.0, 0.1, 0.5, [0, 0.03, -0.1]); k.box('#9aa3b5', 2.0, 0.08, 0.4, [0, 0.75, -0.1]); for (const x of [-0.7, 0, 0.7]) k.box('#9aa3b5', 0.12, 0.7, 0.3, [x, 0.38, -0.1]); for (let i = 0; i < 5; i++) k.rod('#c6cede', 0.02, 0.45, [-0.8 + i * 0.4, 1.0, -0.1]); k.box('#c6cede', 1.7, 0.03, 0.03, [0, 1.22, -0.1]); }, [0.7, 0, 0]),
        k.group(() => { k.rod('#8a6a48', 0.03, 1.5, [-0.25, 0.75, -0.2], [0.15, 0, 0.2]); k.rod('#8a6a48', 0.03, 1.5, [0.25, 0.75, -0.2], [0.15, 0, -0.2]); k.box('#ffffff', 1.0, 0.8, 0.04, [0, 1.2, -0.05]); k.ball('#f0b429', 0.16, [0.2, 1.4, 0]); k.box('#5fb36a', 0.9, 0.2, 0.02, [0, 0.9, -0.02]); k.box('#3f8fd0', 0.9, 0.22, 0.02, [0, 1.06, -0.025]); }, [0.7, 0, 0]),
      ];
      const props = [
        k.rod('#f4f6fb', 0.02, 0.4, [0, 0, 0], [0, 0, 0.8]),
        k.ring('#2a3040', 0.12, 0.02, [0, 0, 0], [0, 0, 0]),
        k.group(() => { k.rod('#8a6a48', 0.025, 0.7, [0, 0, 0]); k.box('#c6cede', 0.25, 0.08, 0.04, [0.1, 0.33, 0]); }),
        k.lathe('#f0b429', [[0, 0], [0.27, 0], [0.25, 0.05], [0.2, 0.2], [0, 0.22]]),
        k.group(() => { k.rod('#8a6a48', 0.015, 0.4, [0, 0, 0], [0, 0, 0.5]); k.ball('#e5484d', 0.03, [-0.1, 0.18, 0]); }),
      ];
      const shirts = ['#3f8fd0', '#f4f6fb', '#6a8f3a', '#e08a2a', '#8a5cd6'];
      const name = k.text('', 0.3, [-0.9, 2.05, 0.2]);
      const shirtM = (who.children[4] as unknown as { material: ReturnType<typeof mat> }).material;
      return (p, t) => {
        const i = Math.round(p * 4);
        sets.forEach((g, j) => { g.visible = j === i; }); props.forEach((g, j) => { g.visible = j === i; });
        const pr = props[i]!; if (i === 3) pr.position.set(-0.9, 1.5, 0.2); else if (i === 1) pr.position.set(-0.9, 0.95, 0.27); else pr.position.set(-0.68, 0.55 + Math.sin(t * 3) * 0.03, 0.3);
        who.arms(i === 1 || i === 3 ? 0.1 : 0.2, i === 1 || i === 3 ? 0.1 : 0.7); who.mood(0.8);
        shirtM.color.set(shirts[i]!);
        name.set(['শিক্ষক', 'ডাক্তার', 'কৃষক', 'প্রকৌশলী', 'শিল্পী'][i]!);
      };
    },
  },

  'দক্ষতা ও আয়ের সম্পর্ক': {
    ctl: 'কত বছর শিখেছে', ends: ['নতুন', 'দশ বছর'], start: 0,
    say: (p) => { const y = Math.round(p * 10), n = 2 + Math.floor(y * 0.6), q = y < 3 ? 120 : y < 7 ? 160 : 200; return y === 0 ? `নতুন দর্জি দিনে ${num(n)}টা জামা সেলাই করে, জামা প্রতি ৳${num(q)}। দিনে ৳${num(n * q)}।` : `${num(y)} বছরের অভ্যাসে দিনে ${num(n)}টা জামা, কাজও সুন্দর বলে জামা প্রতি ৳${num(q)}। দিনে ৳${big(n * q)}।`; },
    goals: [
      { ask: 'দিনের আয় নতুনের তিন গুণ ছাড়াক। কত বছর শিখতে হবে?', at: [0.6, 1], yes: 'দক্ষ হলে কাজ দ্রুত হয়, মানও ভালো হয়। দুটো মিলে আয় অনেক বাড়ে।' },
      { ask: 'একদম নতুন দর্জির দিনের আয় দেখো।', at: [0, 0.049], yes: 'শুরুতে সবাই ধীর। শেখা আর অনুশীলনে সময় দিলে সেটাই পরে আয় হয়ে ফেরে।' },
    ],
    build(k) {
      k.box('#8c5a34', 1.8, 0.08, 0.9, [-0.6, 0.78, 0]); for (const x of [-1.4, 0.2]) k.box('#6f4526', 0.08, 0.78, 0.8, [x, 0.39, 0]);
      const mach = k.group(() => { k.box('#2a3040', 0.7, 0.12, 0.3, [0, 0.06, 0]); k.box('#2a3040', 0.12, 0.4, 0.3, [0.25, 0.3, 0]); k.box('#2a3040', 0.6, 0.12, 0.25, [0, 0.5, 0]); }, [-0.8, 0.82, -0.1]);
      const needle = k.rod('#c6cede', 0.015, 0.18, [-1.05, 1.15, -0.1]);
      const who = k.person({ shirt: '#d0457a', long: true, scale: 0.9 }, [-1.85, 0, 0.1], Math.PI / 2.4);
      const shirts = k.swarm('#8fb7ff', 9, 0.16, 'box'); shirts.mesh.scale.set(1.6, 0.25, 1.2);
      const books = k.swarm('#e08a2a', 10, 0.1, 'box'); books.mesh.scale.set(0.6, 2, 1.4);
      const cash = coins(k, 18, 0.15, GOLD); const word = k.text('', 0.3, [0.4, 2.3, 0]);
      k.text('জামা', 0.24, [1.2, 0.0, 0.6]); k.text('আয়', 0.24, [2.0, 0.0, 0.6]);
      return (p, t) => {
        const y = Math.round(p * 10), n = 2 + Math.floor(y * 0.6), q = y < 3 ? 120 : y < 7 ? 160 : 200, sp = 4 + y * 1.5;
        needle.position.y = 1.15 + Math.sin(t * sp) * 0.04; mach.rotation.y = 0;
        for (let i = 0; i < 9; i++) shirts.put(i, 1.2 / 1.6, (0.08 + i * 0.09) / 0.25, 0.1, i < n ? 1 : 0); shirts.done();
        for (let i = 0; i < 10; i++) books.put(i, (-1.35 + i * 0.13) / 0.6, (0.95) / 2, 0.25 / 1.4, i < y ? 1 : 0); books.done();
        const nc = Math.round(n * q / 120); for (let i = 0; i < 18; i++) cash.put(i, 2.0, 0.05 + i * 0.045, 0.1, i < nc ? 1 : 0); cash.done();
        word.set(`দিনে ৳${big(n * q)}`); who.mood(lerp(0.2, 1, p)); who.arms(0.9);
      };
    },
  },

  'শ্রমের মর্যাদা': {
    ctl: 'কার কাজ এক সপ্তাহ বন্ধ', ends: ['কারও না', 'শিক্ষক'], start: 0, steps: 5,
    say: (p) => pick(p, [
      'সবাই কাজ করছেন: রাস্তা পরিষ্কার, মাঠে ধান, নতুন ঘর, ক্লাসে পড়া। সবার কাজ মিলেই শহর চলে।',
      'পরিচ্ছন্নতাকর্মী না এলে ময়লা জমে, রোগ ছড়ায়। তাঁর কাজ কোনো অংশে ছোট নয়।',
      'কৃষক মাঠে না গেলে বাজারে চাল-সবজি ফুরিয়ে যায়।',
      'নির্মাণ শ্রমিক না থাকলে ঘরের দেয়াল আধখানা পড়ে থাকে।',
      'শিক্ষক না থাকলে ক্লাস ফাঁকা। প্রতিটা সৎ কাজই সমান সম্মানের।',
    ]),
    goals: [
      { ask: 'কার কাজ বন্ধ হলে রাস্তায় ময়লা জমে?', at: [0.2, 0.3], yes: 'পরিচ্ছন্নতাকর্মী। তিনি না থাকলে ডাক্তারকেও বেশি রোগী দেখতে হতো।' },
      { ask: 'কার কাজ থামলে আমাদের খাবারে টান পড়ে?', at: [0.45, 0.55], yes: 'কৃষক। কোনো কাজ ছোট নয়, সবাই সবার উপর নির্ভর করে।' },
    ],
    build(k) {
      k.box('#9aa87a', 4.4, 0.08, 2.2, [0, -0.04, 0]); k.box('#7b8396', 4.4, 0.02, 0.5, [0, 0.01, 0.75]);
      const W = [
        { x: -1.65, z: 0.6, c: '#2fa08c' }, { x: -0.55, z: -0.4, c: '#6a8f3a' }, { x: 0.55, z: -0.4, c: '#e08a2a' }, { x: 1.65, z: 0.4, c: '#8a5cd6' },
      ];
      const ppl = W.map((w) => face(k, [w.x, 0, w.z], w.c, '#c48d62', '#2a1d18', 1.1));
      const broom = k.group(() => { k.rod('#8a6a48', 0.02, 0.8, [0, 0.4, 0], [0, 0, 0.4]); k.box('#d9b45a', 0.25, 0.1, 0.08, [-0.17, 0.03, 0]); }, [-1.35, 0, 0.75]);
      const trash = k.swarm('#8a7a5a', 14, 0.07, 'box');
      const field = k.group(() => { for (let i = 0; i < 8; i++) k.cone('#8dbf4a', 0.05, 0.45, [-0.3 + (i % 4) * 0.2, 0.22, -0.9 + Math.floor(i / 4) * 0.25]); }, [-0.55, 0, 0]);
      const rice = sack(k, [-0.1, 0, -0.1], '#e6d3a3', 0.55);
      const wallB: ReturnType<typeof k.box>[] = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) wallB.push(k.box('#c4573c', 0.24, 0.13, 0.18, [0.75 + c * 0.26 + (r % 2) * 0.1, 0.07 + r * 0.14, -0.9]));
      const board = k.group(() => { k.box('#2f4a3a', 0.9, 0.6, 0.05, [0, 1.25, 0]); k.text('অ আ', 0.24, [0, 1.25, 0.05], '#ffffff', null); for (let i = 0; i < 3; i++) face(k, [-0.4 + i * 0.4, 0, 0.55], '#f0b429', '#c48d62', '#2a1d18', 0.6); }, [1.65, 0, -0.3]);
      void broom; void board;
      const off = k.text('বন্ধ', 0.26, [0, 1.6, 0], '#ffc0ae');
      return (p, t) => {
        const i = Math.round(p * 4);
        ppl.forEach((f, j) => { const gone = j === i - 1; f.visible = !gone; f.mood(i === 0 ? 0.9 : -0.3); f.position.y = i === 0 ? Math.abs(Math.sin(t * 3 + j)) * 0.03 : 0; });
        for (let j = 0; j < 14; j++) trash.put(j, -2 + (j % 7) * 0.6, 0.05, 0.6 + Math.floor(j / 7) * 0.25, i === 1 ? 1 : 0); trash.done();
        field.scale.y = i === 2 ? 0.15 : 1; rice.visible = i !== 2;
        wallB.forEach((b, j) => { b.visible = i === 3 ? j < 6 : true; });
        broom.visible = i !== 1; off.visible = i > 0; if (i > 0) off.position.set(W[i - 1]!.x, 1.35, W[i - 1]!.z);
      };
    },
  },
};
export default scenes;
