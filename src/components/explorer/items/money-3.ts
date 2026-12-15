/** সঞ্চয় ও লক্ষ্য: putting some money aside, and what it lets you do later. */
import { type CategoryScenes, lerp, num, mat, TAU } from './kit';
import { coins, note, face, bank, jar, bicycle, tk, big, GOLD, SILVER } from './money-parts';

const scenes: CategoryScenes = {
  'কেন জমাতে হয়': {
    ctl: 'প্রতি মাসে কত জমাও', ends: ['কিছুই না', '৳২,০০০'], start: 0.1, steps: 11,
    say: (p) => { const s = Math.round(p * 10) * 200, j = s * 6, b = Math.max(0, 6000 - j); return b === 0 ? `মাসে ${tk(s)} করে ছয় মাসে জমল ৳${big(j)}। হঠাৎ ৳৬,০০০ চিকিৎসা খরচ, জমা থেকেই মিটল!` : `ছয় মাসে জমা মাত্র ৳${big(j)}। ৳৬,০০০ চিকিৎসা খরচের বাকি ৳${big(b)} ধার করতে হলো, পরে সুদসহ শোধ।`; },
    goals: [
      { ask: 'ছয় মাস পর হঠাৎ ৳৬,০০০ খরচ। ধার ছাড়া মেটাতে মাসে কত জমাবে?', at: [0.5, 1], yes: 'মাসে ১,০০০ × ৬ = ৬,০০০। আগে জমালে বিপদে ধার করতে হয় না।' },
      { ask: 'একদম না জমালে কত ধার করতে হয় দেখো।', at: [0, 0.05], yes: 'পুরো ৬,০০০ ধার, তার উপর সুদ। সঞ্চয় হলো বিপদের দিনের ভরসা।' },
    ],
    build(k) {
      k.box('#6b4a2a', 4, 0.1, 1.4, [0, -0.05, 0]);
      jar(k, [-1.4, 0, 0], 0.48, 1.25); const fill = k.rod(GOLD, 0.42, 1, [-1.4, 0, 0]); k.text('জমা', 0.26, [-1.4, 1.65, 0], '#ffe08a');
      const bill = k.tile('চিকিৎসা\n৳৬,০০০', 1.0, 0.7, [0.1, 2.05, -0.2], '#ffffff', '#c0392b', 0.05);
      void bill; const debt = coins(k, 30, 0.15, '#e5735a'); const dl = k.text('', 0.26, [1.45, 1.8, 0], '#ffc0ae');
      const who = k.person({ shirt: '#3f8fd0', scale: 0.8 }, [0.1, 0, 0.3]);
      return (p, t) => {
        const s = Math.round(p * 10) * 200, j = s * 6, b = Math.max(0, 6000 - j), h = Math.max(0.02, Math.min(j, 6000) / 6000 * 1.15);
        fill.scale.y = h; fill.position.y = h / 2 + 0.03;
        const n = Math.round(b / 200); for (let i = 0; i < 30; i++) debt.put(i, 1.45 + (i % 2) * 0.32 - 0.16, 0.05 + Math.floor(i / 2) * 0.05, 0, i < n ? 1 : 0); debt.done();
        dl.set(b ? `ধার ৳${big(b)}` : 'ধার নেই'); dl.position.y = 0.4 + Math.ceil(n / 2) * 0.05 + 0.3;
        who.mood(b === 0 ? 0.9 : b > 3000 ? -0.9 : -0.3); who.arms(b === 0 ? 0.3 + Math.abs(Math.sin(t * 2)) * 0.2 : 0.1);
      };
    },
  },

  'মাটির ব্যাংক': {
    ctl: 'কত দিন রোজ ৫ টাকা', ends: ['শুরু', '১০০ দিন'], start: 0.1,
    say: (p) => { const d = Math.round(p * 20) * 5; return d === 0 ? 'নতুন মাটির ব্যাংক, ভেতরে কিছু নেই।' : d < 100 ? `${num(d)} দিনে ${num(d)}টা কয়েন, মোট ${tk(d * 5)}। মাটির ব্যাংকে কোনো সুদ নেই, যা রাখো তাই।` : '১০০ দিনে ৳৫০০! তবে পড়ে ভাঙলে বা হারালে সব শেষ, তাই বড় হলে ব্যাংকে রাখা নিরাপদ।'; },
    goals: [
      { ask: 'রোজ ৫ টাকায় ৳২৫০ জমতে কত দিন?', at: [0.475, 0.525], yes: '৫০ দিন × ৫ টাকা = ২৫০। রোজকার অল্প জমা মাস পেরোলে বড় হয়।' },
      { ask: 'ব্যাংকে ৪০০ টাকার বেশি জমাও।', at: [0.83, 1], yes: '৮০ দিনের বেশি লাগল। মাটির ব্যাংক সঞ্চয়ের প্রথম অভ্যাস গড়ে দেয়।' },
    ],
    build(k) {
      k.box('#8c5a34', 3.2, 0.1, 1.4, [0, -0.05, 0]);
      const pot = k.lathe(mat('#c8693c', { transparent: true, opacity: 0.5, roughness: 0.8 }), [[0, 0.05], [0.4, 0.06], [0.7, 0.45], [0.72, 0.8], [0.55, 1.2], [0.22, 1.42], [0.18, 1.5], [0, 1.5]], [0, 0, 0]);
      void pot; k.box('#3a2418', 0.3, 0.04, 0.08, [0, 1.5, 0]);
      const c = coins(k, 100, 0.11, SILVER); const drop = k.group(() => { k.rod(mat(SILVER, { metalness: 0.4 }), 0.11, 0.03, [0, 0, 0], [Math.PI / 2, 0, 0]); });
      const total = k.tile('', 1.1, 0.45, [1.35, 1.25, 0], '#fff4c2', '#5a2a10', 0.05); k.tile('সুদ ৳০', 0.9, 0.35, [1.35, 0.6, 0], '#f0f0f0', '#555', 0.04);
      const kid = face(k, [-1.3, 0, 0.2], '#f0b429', '#c48d62', '#2a1d18', 1.2);
      return (p, t) => {
        const d = Math.round(p * 20) * 5;
        for (let i = 0; i < 100; i++) { const layer = Math.floor(i / 9), a = (i % 9) / 9 * TAU + layer, r = 0.2 + (i % 3) * 0.13; c.put(i, Math.cos(a) * r, 0.1 + layer * 0.07, Math.sin(a) * r * 0.8, i < d ? 1 : 0); } c.done();
        const u = (t * 0.7) % 1; drop.position.set(0, 2.1 - u * 0.75, 0); drop.visible = u < 0.95; total.set(tk(d * 5)); kid.mood(lerp(0.3, 1, p));
      };
    },
  },

  'সঞ্চয়ী হিসাব': {
    ctl: 'কত বছর রেখে দিলে', ends: ['আজ', 'পাঁচ বছর'], start: 0, steps: 6,
    say: (p) => { const y = Math.round(p * 5), b = Math.round(1000 * Math.pow(1.05, y)); return y === 0 ? 'দুই জায়গাতেই ৳১,০০০ রাখলে: মাটির ব্যাংক আর ব্যাংকের সঞ্চয়ী হিসাব। ধরো সুদ বছরে ৫%।' : `${num(y)} বছর পর মাটির ব্যাংকে সেই ৳১,০০০, সঞ্চয়ী হিসাবে প্রায় ৳${big(b)}। সুদ অল্প, কিন্তু টাকা নিরাপদ আর একটু বাড়ে।`; },
    goals: [
      { ask: 'সঞ্চয়ী হিসাবের টাকা ৳১,১০০ ছাড়ায় কত বছরে?', at: [0.3, 1], yes: 'দুই বছরে প্রায় ১,১০৩। মাটির ব্যাংকের টাকা কিন্তু একটুও বাড়েনি।' },
      { ask: 'শুরুর দিনে দুটোতে কত ছিল দেখো।', at: [0, 0.09], yes: 'শুরুতে দুটোই ১,০০০। তফাত তৈরি করে সময় আর সুদ।' },
    ],
    build(k) {
      k.box('#7c8a5a', 4.2, 0.1, 1.6, [0, -0.05, 0]);
      k.lathe('#c8693c', [[0, 0.05], [0.3, 0.06], [0.5, 0.35], [0.52, 0.6], [0.4, 0.9], [0.15, 1.05], [0, 1.08]], [-1.45, 0, 0.1]); k.box('#3a2418', 0.22, 0.03, 0.06, [-1.45, 1.08, 0.1]);
      const potT = k.tile('৳১,০০০', 1.0, 0.4, [-1.45, 1.55, 0.1], '#fdf6e3', '#1d2433', 0.05); void potT;
      bank(k, [0.95, 0, -0.35], 1.7); const book = k.tile('', 1.2, 0.5, [0.95, 2.35, 0], '#d5f5dd', '#1d2433', 0.06);
      const grow = coins(k, 30, 0.2, GOLD), potC = coins(k, 10, 0.2, SILVER); for (let i = 0; i < 10; i++) potC.put(i, -0.75, 0.06 + i * 0.06, 0.45, 1); potC.done();
      const yrs = [0, 1, 2, 3, 4].map((i) => k.tile(`${num(i + 1)}`, 0.3, 0.3, [-2.1 + i * 0.36, 2.2, 0], '#e8e2d2', '#1d2433', 0.04)); k.text('বছর', 0.22, [-1.4, 2.6, 0]); k.text('মাটির ব্যাংক', 0.24, [-1.45, -0.05, 0.8]); k.text('সঞ্চয়ী হিসাব', 0.24, [0.95, -0.05, 0.8]);
      const lock = k.group(() => { k.box('#d9b45a', 0.3, 0.24, 0.1, [0, 0, 0]); k.ring('#d9b45a', 0.1, 0.025, [0, 0.14, 0], [0, 0, 0], Math.PI); }, [1.75, 0.6, 0.45]);
      return (p, t) => {
        const y = Math.round(p * 5), b = 1000 * Math.pow(1.05, y), extra = Math.round((b - 1000) / 25);
        book.set(`৳${big(b)}`); const nb = Math.round(b / 100); for (let i = 0; i < 30; i++) { grow.put(i, 0.2, 0.06 + i * 0.06, 0.6, i < nb ? 1 : 0); grow.tint(i, i >= 10 ? '#57e4a0' : GOLD); } grow.done();
        yrs.forEach((x, i) => { ((x.children[0] as unknown) as { material: ReturnType<typeof mat> }).material.color.set(i < y ? '#57c07a' : '#e8e2d2'); }); void extra;
        lock.rotation.y = Math.sin(t) * 0.3;
      };
    },
  },

  'ছোট লক্ষ্য': {
    ctl: 'সপ্তাহে কত জমাবে', ends: ['৳২৫', '৳১৫০'], start: 0.4, steps: 6,
    say: (p) => { const s = 25 * (Math.round(p * 5) + 1), w = Math.ceil(300 / s); return `লক্ষ্য: ৳৩০০ দিয়ে একটা গল্পের বই। সপ্তাহে ${tk(s)} করে জমালে লাগবে ${num(w)} সপ্তাহ।` + (w <= 3 ? ' ছোট লক্ষ্য, তাড়াতাড়ি পূরণ!' : ''); },
    goals: [
      { ask: 'ঠিক তিন সপ্তাহে, প্রতি সপ্তাহে সমান টাকা জমিয়ে বই কেনো।', at: [0.55, 0.65], yes: '৩০০ ÷ ৩ = ১০০। নির্দিষ্ট আর মাপা লক্ষ্য পূরণ করা সহজ।' },
      { ask: 'সবচেয়ে কম জমালে কত সপ্তাহ লাগে?', at: [0, 0.05], yes: '২৫ টাকা করে ১২ সপ্তাহ। কম জমালেও লক্ষ্য পূরণ হয়, শুধু সময় বেশি লাগে।' },
    ],
    build(k) {
      k.box('#5b6a86', 4.2, 0.1, 1.3, [0, -0.05, 0]);
      const weeks = coins(k, 12 * 6, 0.11, GOLD); for (let i = 0; i < 12; i++) k.box('#7b8396', 0.27, 0.03, 0.3, [-2.0 + i * 0.3, 0.015, 0]);
      const book = k.group(() => { k.box('#3f8fd0', 0.6, 0.8, 0.12, [0, 0.4, 0]); k.box('#f4f1df', 0.56, 0.76, 0.1, [0.03, 0.4, 0]); k.box('#f0b429', 0.4, 0.12, 0.01, [0, 0.55, 0.065]); }, [0, 0, -0.1]);
      const flag = k.text('', 0.26, [0, 1.25, 0], '#c9ffd9'); const kid = face(k, [-2.5, 0, 0.3], '#d0457a', '#c48d62', '#2a1d18', 1.1);
      return (p, t) => {
        const s = 25 * (Math.round(p * 5) + 1), w = Math.ceil(300 / s), per = s / 25;
        for (let i = 0; i < 12; i++) for (let c = 0; c < 6; c++) weeks.put(i * 6 + c, -2.0 + i * 0.3, 0.05 + c * 0.04, 0, i < w && c < per ? 1 : 0); weeks.done();
        const x = -2.0 + (w - 1) * 0.3; book.position.x = x + 0.0; book.position.y = 0.05 + per * 0.04 + 0.02; book.rotation.y = Math.sin(t * 1.5) * 0.3; flag.position.x = x; flag.position.y = book.position.y + 1.1; flag.set(`${num(w)} সপ্তাহ`);
        kid.mood(w <= 3 ? 1 : w <= 6 ? 0.5 : 0.1);
      };
    },
  },

  'বড় লক্ষ্য': {
    ctl: 'মাসে কত জমাবে', ends: ['৳২০০', '৳২,০০০'], start: 0, steps: 10,
    say: (p) => { const s = 200 * (Math.round(p * 9) + 1), m = Math.ceil(8000 / s); return `৳৮,০০০-এর সাইকেল। মাসে ${tk(s)} করে জমালে লাগবে ${num(m)} মাস` + (m >= 12 ? `, মানে ${num(Math.floor(m / 12))} বছরের বেশি।` : '।') + (m > 20 ? ' ধৈর্য লাগবে!' : ''); },
    goals: [
      { ask: 'দশ মাসে সাইকেল কিনতে মাসে কত জমাতে হবে?', at: [0.3, 0.37], yes: '৮,০০০ ÷ ১০ = ৮০০। বড় লক্ষ্যে প্রতি মাসের অংশটা হিসাব করে নাও।' },
      { ask: 'মাত্র চার মাসে পৌঁছাতে চাইলে?', at: [0.95, 1], yes: '৮,০০০ ÷ ৪ = ২,০০০। বেশি জমালে পথ ছোট হয়।' },
    ],
    build(k) {
      k.box('#7c8a5a', 4.4, 0.08, 2.2, [0, -0.04, 0]);
      const stones = k.swarm('#d9cfb8', 40, 0.1, 'ball'); stones.mesh.scale.y = 0.3;
      bicycle(k, [1.7, 0, -0.7], '#e5484d', 1.1); k.text('৳৮,০০০', 0.26, [1.7, 1.35, -0.7], '#ffe08a');
      const kid = k.person({ shirt: '#2fa08c', scale: 0.7 }, [-1.9, 0, 0.8]); const lab = k.text('', 0.3, [0, 2.1, 0]); const pile = coins(k, 10, 0.22, GOLD); const per = k.text('', 0.26, [-1.9, 0, -0.6], '#ffe08a');
      const path = (u: number): [number, number] => [lerp(-1.8, 1.2, u) + Math.sin(u * TAU * 1.5) * 0.15, lerp(0.85, -0.6, u) + Math.sin(u * TAU) * 0.45];
      return (p, t) => {
        const s = 200 * (Math.round(p * 9) + 1), m = Math.ceil(8000 / s);
        for (let i = 0; i < 40; i++) { const [x, z] = path(Math.min(1, i / Math.max(1, m - 1))); stones.put(i, x, 0.03 / 0.3, z, i < m ? 1.3 : 0); } stones.done();
        const u = ((t * 0.12) % 1), [x, z] = path(u); kid.position.set(x, Math.abs(Math.sin(t * 7)) * 0.03, z); kid.rotation.y = 1.2; kid.mood(0.7);
        lab.set(`${num(m)} মাস`); for (let i = 0; i < 10; i++) pile.put(i, -1.9, 0.06 + i * 0.13, -0.6, i < s / 200 ? 1 : 0); pile.done(); per.set(`মাসে ${tk(s)}`); per.position.y = 0.4 + (s / 200) * 0.13;
      };
    },
  },

  'জরুরি তহবিল': {
    ctl: 'তহবিলে কয় মাসের খরচ', ends: ['শূন্য', 'ছয় মাস'], start: 0, steps: 7,
    say: (p) => { const f = Math.round(p * 6), c = Math.min(f, 4); return f === 0 ? 'বাবার কাজ চার মাস বন্ধ, অথচ জরুরি তহবিল শূন্য! প্রতি মাসের ৳১০,০০০ জোগাড় করাই কঠিন।' : c < 4 ? `তহবিলে ${num(f)} মাসের খরচ। ${num(c)} মাস চলল, বাকি ${num(4 - c)} মাস আবার টানাটানি।` : `তহবিলে ${num(f)} মাসের খরচ। চার মাস আয় বন্ধ থাকলেও সংসার চলল নিশ্চিন্তে।`; },
    goals: [
      { ask: 'আয় চার মাস বন্ধ। ধার ছাড়া চলতে কয় মাসের তহবিল লাগবে?', at: [0.62, 1], yes: 'চার মাস × ১০,০০০ = ৪০,০০০। জরুরি তহবিল ঠিক এমন দিনের জন্য।' },
      { ask: 'বিশেষজ্ঞরা যে সবচেয়ে কম তহবিল রাখতে বলেন, সেটা বানাও।', at: [0.45, 0.55], yes: 'অন্তত তিন মাসের খরচ, পারলে ছয় মাসের। এটা শখের কেনাকাটায় খরচ করা যায় না।' },
    ],
    build(k) {
      k.box('#5b6a86', 4.2, 0.1, 1.5, [0, -0.05, 0]);
      k.box('#c0392b', 1.4, 1.2, 0.9, [-1.3, 0.6, -0.1]); k.box('#ffffff', 0.12, 0.45, 0.02, [-1.3, 0.85, 0.36]); k.box('#ffffff', 0.45, 0.12, 0.02, [-1.3, 0.85, 0.36]); k.text('জরুরি', 0.26, [-1.3, 0.35, 0.4], '#ffffff', null);
      const stacks = [0, 1, 2, 3, 4, 5].map((i) => note(k, '১০,০০০', [-1.75 + (i % 3) * 0.45, 1.3 + Math.floor(i / 3) * 0.32, 0], '#5f9e6e', 0.42, 0.22));
      const months = [0, 1, 2, 3].map((i) => k.tile(`মাস ${num(i + 1)}`, 0.62, 0.45, [0.15 + i * 0.68, 1.6, 0], '#ffffff', '#1d2433', 0.06));
      const fam = [0, 1, 2].map((i) => face(k, [0.55 + i * 0.6, 0, 0.3], ['#3f8fd0', '#d0457a', '#f0b429'][i]!, '#c48d62', '#2a1d18', 1.1));
      return (p, t) => {
        const f = Math.round(p * 6), c = Math.min(f, 4);
        stacks.forEach((s, i) => { s.visible = i < f; s.rotation.z = Math.sin(t + i) * 0.05; });
        months.forEach((m, i) => { ((m.children[0] as unknown) as { material: ReturnType<typeof mat> }).material.color.set(i < c ? '#57c07a' : '#e5735a'); });
        fam.forEach((x) => x.mood(c >= 4 ? 0.8 : c >= 2 ? -0.2 : -0.9));
      };
    },
  },

  'বিলম্বিত তৃপ্তি': {
    ctl: 'কত দিন আইসক্রিম না কিনে', ends: ['আজই খাই', 'দশ দিন'], start: 0,
    say: (p) => { const d = Math.round(p * 10); return d === 0 ? 'রোজ ৳২০ দিয়ে আইসক্রিম। মজা পাঁচ মিনিটের, জমা থাকে শূন্য।' : d < 10 ? `${num(d)} দিন লোভ সামলে জমল ${tk(d * 20)}। ফুটবলের ৳২০০ পর্যন্ত আর ${num(10 - d)} দিন!` : 'দশ দিন অপেক্ষার পর ৳২০০, নতুন ফুটবল! অনেক দিন ধরে খেলা যাবে।'; },
    goals: [
      { ask: '৳২০০-এর ফুটবল কিনতে কত দিন আইসক্রিম বাদ?', at: [0.95, 1], yes: 'দশ দিন × ২০ = ২০০। ছোট লোভ সামলালে বড় জিনিস পাওয়া যায়।' },
      { ask: 'এবার ঠিক অর্ধেক পথে থামো।', at: [0.45, 0.55], yes: 'পাঁচ দিনে ১০০। অপেক্ষা কঠিন, কিন্তু লক্ষ্য দেখা গেলে সহজ হয়।' },
    ],
    build(k) {
      k.box('#6b4a2a', 3.6, 0.1, 1.4, [0, -0.05, 0]);
      const kid = k.person({ shirt: '#f0b429', scale: 0.85 }, [-0.2, 0, 0.2]);
      const cone = k.group(() => { k.cone('#d9a55c', 0.1, 0.3, [0, -0.15, 0], [Math.PI, 0, 0]); k.ball('#ff9ec7', 0.11, [0, 0.02, 0]); });
      const box = jar(k, [-1.3, 0, 0], 0.36, 0.9); void box; const fill = k.rod(GOLD, 0.31, 1, [-1.3, 0, 0]);
      const ball = k.group(() => { k.ball('#f4f6fb', 0.35); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.ball('#22304a', 0.1, [Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0.18]); } }, [1.3, 0.35, 0]);
      const bar = k.tile('', 1.1, 0.4, [1.3, 1.25, 0], '#fff4c2', '#5a2a10', 0.05);
      return (p, t) => {
        const d = Math.round(p * 10), got = d >= 10;
        const h = Math.max(0.02, d / 10 * 0.8); fill.scale.y = h; fill.position.y = h / 2 + 0.03;
        cone.visible = d === 0; cone.position.set(kid.position.x + 0.2, 0.95 + Math.sin(t * 3) * 0.03, 0.45); kid.arms(0.1, d === 0 ? 1 : 0.1);
        ball.scale.setScalar(got ? 1 : 0.6); ball.position.y = got ? 0.35 + Math.abs(Math.sin(t * 4)) * 0.3 : 0.21; ball.rotation.z = got ? -t * 2 : 0;
        kid.mood(got ? 1 : d === 0 ? 0.7 : 0.2 + d * 0.05); bar.set(`${tk(d * 20)} / ৳২০০`);
      };
    },
  },

  'প্রতিদিন অল্প': {
    ctl: 'রোজ ৫ টাকা, কত দিন', ends: ['দশ দিন', 'এক বছর'], start: 0, steps: 5,
    say: (p) => { const i = Math.round(p * 4), d = [10, 30, 100, 180, 365][i]!; return `${['দশ দিনে', 'এক মাসে (৩০ দিন)', '১০০ দিনে', 'ছয় মাসে (১৮০ দিন)', 'এক বছরে (৩৬৫ দিন)'][i]} রোজ ৫ টাকা করে জমে ৳${big(d * 5)}।` + (i === 4 ? ' ছোট অভ্যাস, বড় ফল!' : ''); },
    goals: [
      { ask: 'রোজ ৫ টাকায় দেড়শো টাকা হয় কবে?', at: [0.2, 0.3], yes: '৩০ দিন × ৫ = ১৫০। প্রতিদিনের অল্প জমা কষ্ট মনে হয় না।' },
      { ask: 'পুরো এক বছরে কত জমে?', at: [0.95, 1], yes: '৩৬৫ × ৫ = ১,৮২৫ টাকা। নিয়মিততার শক্তি অনেক বড়।' },
    ],
    eye: 30,
    build(k) {
      k.box('#f4f1df', 4.2, 0.06, 2.4, [0, -0.03, 0]);
      const days = k.swarm('#57c07a', 365, 0.045, 'box');
      const total = k.tile('', 1.8, 0.5, [0, 0.9, -1.35], '#fff4c2', '#5a2a10', 0.08);
      const pile = coins(k, 40, 0.16, GOLD);
      return (p, t) => {
        const i = Math.round(p * 4), d = [10, 30, 100, 180, 365][i]!;
        for (let j = 0; j < 365; j++) { const c = j % 26, r = Math.floor(j / 26); days.put(j, -1.95 + c * 0.11, 0.05, -1.0 + r * 0.15, j < d ? 1 : 0.35); days.tint(j, j < d ? (j === d - 1 ? '#f0b429' : '#57c07a') : '#cfd4dc'); } days.done();
        const n = Math.min(40, Math.ceil(d * 5 / 50)); for (let j = 0; j < 40; j++) pile.put(j, 1.55 + ((j % 4) % 2) * 0.32 - 0.16, 0.05 + Math.floor(j / 4) * 0.045, (Math.floor((j % 4) / 2)) * 0.32 - 0.16, j < n ? 1 : 0); pile.done();
        total.set(`${num(d)} দিন = ৳${big(d * 5)}`); total.rotation.y = Math.sin(t) * 0.04;
      };
    },
  },

  'লক্ষ্য ভাগ করা': {
    ctl: 'কয় মাস জমালে', ends: ['শুরু', 'আট মাস'], start: 0, steps: 9,
    say: (p) => { const m = Math.round(p * 8); return m === 0 ? '৳৮,০০০-এর সাইকেল অনেক বড় মনে হয়। ভাগ করো: মাসে ৳১,০০০ করে আট ধাপ।' : m < 8 ? `${num(m)}টা ধাপ রং হলো: ৳${big(m * 1000)} জমেছে। বাকি মাত্র ${num(8 - m)} ধাপ!` : 'আটটা ধাপই পূর্ণ, ৳৮,০০০! সাইকেল এখন তোমার।'; },
    goals: [
      { ask: 'অর্ধেক পথ পেরোলে কত জমল?', at: [0.45, 0.55], yes: 'চার ধাপ × ১,০০০ = ৪,০০০। প্রতিটা ধাপ পূর্ণ হলে অগ্রগতি চোখে দেখা যায়।' },
      { ask: 'সাইকেল কখন হাতে আসে?', at: [0.95, 1], yes: 'আট মাসে আটটা ধাপ। বড় লক্ষ্য ছোট ভাগে সহজ।' },
    ],
    build(k) {
      k.box('#5b6a86', 4, 0.1, 1.3, [0, -0.05, 0]);
      k.rod(mat('#f4f6fb', { transparent: true, opacity: 0.35 }), 0.28, 2.6, [-0.6, 1.4, 0]); k.ball('#e5484d', 0.4, [-0.6, 0.15, 0]);
      const seg = Array.from({ length: 8 }, (_, i) => k.rod('#e5484d', 0.24, 0.3, [-0.6, 0.4 + i * 0.32 + 0.15, 0]));
      for (let i = 0; i <= 8; i++) { k.box('#1d2433', 0.7, 0.025, 0.04, [-0.6, 0.4 + i * 0.32, 0.27]); if (i) k.text(`৳${big(i * 1000)}`, 0.22, [-1.55, 0.4 + i * 0.32 - 0.16 + 0.16, 0.2], '#dfe6f2'); }
      const bike = bicycle(k, [0.9, 0, 0.1], '#3f8fd0', 1.3); const kid = face(k, [1.9, 0, 0.4], '#2fa08c', '#c48d62', '#2a1d18', 1.1);
      return (p, t) => {
        const m = Math.round(p * 8);
        seg.forEach((s, i) => { s.visible = i < m; s.scale.setScalar(i === m - 1 ? 1 + Math.sin(t * 4) * 0.04 : 1); });
        bike.position.y = m >= 8 ? Math.abs(Math.sin(t * 3)) * 0.06 : 0; bike.rotation.y = m >= 8 ? Math.sin(t) * 0.3 : 0; bike.visible = true;
        kid.mood(m >= 8 ? 1 : 0.2 + m * 0.08);
      };
    },
  },
};
export default scenes;
