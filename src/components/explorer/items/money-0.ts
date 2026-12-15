/** টাকা কী, কোথা থেকে এলো: from swapping rice for fish to numbers on a phone. */
import { type CategoryScenes, clamp, lerp, ramp, pick, num, mat, glow, mixc, TAU } from './kit';
import { coin, coins, note, stall, face, sack, fish, bubble, marks, bank, phone, tk, big, GOLD, SILVER } from './money-parts';

const scenes: CategoryScenes = {
  'বিনিময় প্রথা': {
    ctl: 'মাছওয়ালা কী চায়', ends: ['চাল', 'জুতা'], start: 0.5, steps: 3, tap: 'আবার চেষ্টা করো',
    say: (p) => pick(p, [
      'চাষির চাই মাছ, মাছওয়ালার চাই চাল। দুজনের চাওয়া মিলে গেল, তাই সরাসরি বদল হলো!',
      'মাছওয়ালার চাই কাপড়, কিন্তু চাষির কাছে শুধু চাল। চাওয়া মিলল না, বিনিময়ও হলো না।',
      'মাছওয়ালার চাই জুতা। চাষির চাল তার কোনো কাজে লাগবে না। এই ঝামেলা মেটাতেই টাকা এলো।',
    ]),
    goals: [
      { ask: 'কোন চাওয়া হলে চাল আর মাছ বদল হবে?', at: [0, 0.1], yes: 'দুজনেরই অন্যের জিনিস দরকার হলে তবেই বিনিময় হয়।' },
      { ask: 'এবার দেখাও, কখন চাষি মাছ পায় না।', at: [0.45, 1], yes: 'চাওয়া না মিললে বিনিময় আটকে যায়। টাকা থাকলে চাষি চাল বেচে সেই টাকায় মাছ কিনত।' },
    ],
    build(k) {
      k.box('#c9b48a', 3.8, 0.08, 1.4, [0, -0.04, 0]);
      const a = k.person({ shirt: '#5b9c4a' }, [-1.2, 0, 0], 0.35), b = k.person({ shirt: '#3f8fd0' }, [1.2, 0, 0], -0.35);
      const rice = sack(k, [-0.7, 0, 0.3], '#e6d3a3', 0.9), f = fish(k, [0.7, 0.32, 0.3]); k.box('#8a6a48', 0.6, 0.3, 0.4, [0.7, 0.15, 0.3]);
      bubble(k, [-1.45, 2.3, 0], () => { fish(k, [0.05, 0, 0], '#8fb7c9', 0.85); });
      const wants: ReturnType<typeof k.group>[] = [];
      const bub = bubble(k, [1.45, 2.3, 0], () => {
        wants.push(k.group(() => { sack(k, [0, -0.25, 0], '#e6d3a3', 0.8); }));
        wants.push(k.group(() => { k.box('#d0457a', 0.5, 0.14, 0.34, [0, -0.06, 0]); k.box('#f0b429', 0.5, 0.14, 0.34, [0, 0.09, 0]); }));
        wants.push(k.group(() => { for (const x of [-0.13, 0.13]) { k.box('#6b3e26', 0.16, 0.1, 0.36, [x, -0.05, 0]); k.box('#6b3e26', 0.16, 0.16, 0.12, [x, 0.06, -0.1]); } }));
      });
      void bub;
      const m = marks(k, [0, 1.25, 0.2], 0.8);
      let s = 0;
      return {
        update(p, t, dt) {
          const i = Math.round(p * 2); s += dt; const ok = i === 0;
          wants.forEach((w, j) => { w.visible = j === i; });
          const u = ok ? ramp((s % 4), 0.4, 2.2) : 0;
          rice.position.set(lerp(-0.7, 0.75, u), u > 0 && u < 1 ? Math.sin(u * Math.PI) * 0.5 : 0, 0.3 + u * 0.15);
          f.position.set(lerp(0.7, -0.75, u), 0.32 + (u > 0 && u < 1 ? Math.sin(u * Math.PI) * 0.6 : u >= 1 ? -0.25 : 0), 0.3);
          a.mood(ok ? 0.9 : -0.5); b.mood(ok ? 0.9 : -0.5); a.arms(ok ? 0.5 + u * 0.8 : 0.15); b.arms(ok ? 0.5 + u * 0.8 : 0.15);
          m.yes.visible = ok; m.no.visible = !ok; m.no.rotation.z = Math.sin(t * 3) * 0.08;
        },
        poke() { s = 0; },
      };
    },
  },

  'কড়ি ও ধাতুর মুদ্রা': {
    ctl: 'কত দিন রেখে দিলে', ends: ['আজ', 'দুই মাস'], start: 0,
    say: (p) => { const d = Math.round(p * 60); return d === 0 ? 'আজ তিনটাই তাজা: একটা মাছ, কয়েকটা কড়ি আর ধাতুর মুদ্রা।' : d < 4 ? `${num(d)} দিন গেল। মাছ এখনই নরম হয়ে আসছে, কড়ি আর মুদ্রা একই।` : d < 40 ? `${num(d)} দিন! মাছ নষ্ট, ওটা দিয়ে আর কিছু কেনা যাবে না। কড়ি আর মুদ্রা ঠিক আগের মতো।` : `${num(d)} দিন পরেও কড়ি আর মুদ্রা নষ্ট হয়নি। টেকসই বলেই মানুষ এগুলোকে টাকা বানাল।`; },
    goals: [
      { ask: 'কত দিন পর মাছ দিয়ে আর দাম দেওয়া যায় না?', at: [0.07, 0.4], yes: 'মাছ, দুধ, ফল দ্রুত নষ্ট হয়। তাই এগুলো দিয়ে দাম জমিয়ে রাখা যায় না।' },
      { ask: 'অনেক দিন পরেও কোনগুলো ঠিক থাকে দেখো।', at: [0.9, 1], yes: 'কড়ি আর ধাতু সহজে নষ্ট হয় না, ভাঙেও না। এমন জিনিসই ভালো টাকা।' },
    ],
    build(k) {
      k.box('#8c5a34', 3.7, 0.12, 1.3, [0, 0.66, 0]); for (const x of [-1.6, 1.6]) k.box('#6f4526', 0.12, 0.62, 1.0, [x, 0.31, 0]);
      for (const x of [-1.15, 0, 1.15]) k.rod('#f4f6fb', 0.5, 0.05, [x, 0.75, 0]);
      const f = fish(k, [-1.15, 0.88, 0.05], '#8fb7c9', 1.25);
      const shells = k.swarm('#f6ecd6', 7, 0.1); for (let i = 0; i < 7; i++) shells.put(i, Math.cos(i * 0.9) * 0.27 * (i ? 1 : 0), 0.84, Math.sin(i * 0.9) * 0.2 * (i ? 1 : 0), 1); shells.mesh.scale.set(1, 0.55, 1.4); shells.done();
      shells.mesh.position.y = 0.38;
      const c = coins(k, 6, 0.17, GOLD); for (let i = 0; i < 6; i++) c.put(i, 1.15 + (i % 3 - 1) * 0.3, 0.8 + Math.floor(i / 3) * 0.045, (Math.floor(i / 3) - 0.5) * 0.18, 1); c.tint(1, SILVER); c.tint(3, SILVER); c.tint(5, SILVER); c.done();
      const badF = k.text('নষ্ট', 0.3, [-1.15, 1.55, 0], '#ffd0c8'), okC = k.text('একই রকম', 0.26, [0.6, 1.45, 0], '#c9ffd9');
      const day = k.tile('', 1.0, 0.42, [0, 2.1, 0], '#fdf6e3', '#1d2433', 0.06);
      const stink = k.swarm('#9aa86a', 8, 0.04);
      return (p, t) => {
        const d = Math.round(p * 60), rot = ramp(d, 1, 6);
        (f.body.material as ReturnType<typeof mat>).color.copy(mixc('#8fb7c9', '#7d8a55', rot)); f.scale.set(1.25 - rot * 0.12, 1.25 - rot * 0.35, 1.25);
        f.rotation.z = rot * 0.1; badF.visible = d >= 4; okC.visible = d >= 4;
        for (let i = 0; i < 8; i++) { const u = (t * 0.4 + i / 8) % 1; stink.put(i, -1.15 + Math.sin(i * 2.3 + t) * 0.25, 1.0 + u * 0.5, 0.1, d >= 4 ? (1 - u) : 0); } stink.done();
        day.set(`দিন ${num(d)}`);
      };
    },
  },

  'কাগজের নোট': {
    ctl: 'কত টাকা নিয়ে যাবে', ends: ['অল্প', '২০০০ টাকা'], start: 0.1,
    say: (p) => { const a = Math.round(p * 20) * 100; return a === 0 ? 'হাতে কিছু নেই, বওয়ার কষ্টও নেই।' : a <= 500 ? `${tk(a)}: পাঁচ টাকার কয়েনে লাগে ${num(a / 5)}টা, একশো টাকার নোটে মাত্র ${num(a / 100)}টা।` : `${tk(a)} কয়েনে বইতে হলে ${num(a / 5)}টা, ভারী বস্তা! নোটে মাত্র ${num(a / 100)}টা, পকেটেই ধরে।`; },
    goals: [
      { ask: 'এমন অঙ্ক নাও যাতে কয়েন লাগে ২০০টা। নোট কয়টা লাগে?', at: [0.475, 0.525], yes: 'হাজার টাকা: ২০০টা কয়েন, কিন্তু মাত্র ১০টা নোট। নোট অনেক হালকা।' },
      { ask: 'সবচেয়ে বেশি টাকা নাও। কে বেশি কষ্টে আছে?', at: [0.95, 1], yes: 'কয়েনের বস্তা ভারী, তাই বেশি টাকা বইতে মানুষ কাগজের নোট বানাল।' },
    ],
    build(k) {
      k.box('#b9a27a', 3.8, 0.08, 1.3, [0, -0.04, 0]);
      const a = k.person({ shirt: '#c0563b' }, [-0.95, 0, 0]), b = k.person({ shirt: '#3f8fd0' }, [0.95, 0, 0]);
      const bag = k.group(() => { const s = k.lathe('#a9844e', [[0, 0], [0.3, 0.02], [0.36, 0.3], [0.3, 0.55], [0.12, 0.62], [0.16, 0.7], [0, 0.68]]); void s; }, [-0.55, 0, 0.35]);
      const spill = coins(k, 14, 0.09, SILVER);
      const stack: ReturnType<typeof note>[] = []; for (let i = 0; i < 20; i++) stack.push(note(k, '১০০', [0, 0, 0], '#5f9e6e', 0.5, 0.25, [-Math.PI / 2, 0, 0]));
      const la = k.text('', 0.26, [-0.95, 2.05, 0], '#ffe2b0'), lb = k.text('', 0.26, [0.95, 2.05, 0], '#c9ffd9');
      return (p, t) => {
        const amt = Math.round(p * 20) * 100, nc = amt / 5, nn = amt / 100, load = Math.cbrt(nc / 400);
        bag.visible = amt > 0; bag.scale.setScalar(0.3 + load * 1.2); bag.position.x = -0.95 + 0.35 + load * 0.25;
        for (let i = 0; i < 14; i++) spill.put(i, -0.4 + load * 0.3 + Math.cos(i * 2.1) * 0.25, 0.02, 0.6 + Math.sin(i * 1.7) * 0.15, i < nc / 25 ? 1 : 0); spill.done();
        a.mood(lerp(0.6, -0.9, load)); a.rotation.x = load * 0.28; a.arms(lerp(0.1, 0.45, load)); a.position.y = 0;
        b.mood(0.8); b.arms(0.1, amt > 0 ? 0.75 : 0.1);
        stack.forEach((s, i) => { s.visible = i < nn; s.position.set(1.45, 0.8 + i * 0.028, 0.15); s.rotation.set(-Math.PI / 2, 0, 0.1 * Math.sin(i)); });
        la.set(amt ? `কয়েন ${num(nc)}টা` : 'কয়েন'); lb.set(amt ? `নোট ${num(nn)}টা` : 'নোট');
        void t;
      };
    },
  },

  'টাকা ও পয়সা': {
    ctl: 'কত পয়সা জমালে', ends: ['৫০ পয়সা', '৫০০ পয়সা'], start: 0.1, steps: 11,
    say: (p) => { const n = Math.round(p * 10), ps = n * 50, t = Math.floor(ps / 100), r = ps % 100; return ps === 0 ? 'হাতে একটাও পয়সা নেই।' : t === 0 ? `${num(ps)} পয়সা। এখনো এক টাকা হয়নি, একশো পয়সা লাগে।` : `${num(ps)} পয়সা = ${num(t)} টাকা${r ? ` ${num(r)} পয়সা` : ''}। প্রতি একশো পয়সায় এক টাকা।`; },
    goals: [
      { ask: 'ঠিক দুই টাকা হতে কত পয়সা লাগে?', at: [0.39, 0.41], yes: '২০০ পয়সা = ২ টাকা। একশো পয়সায় এক টাকা।' },
      { ask: 'এবার বানাও ৪ টাকা ৫০ পয়সা।', at: [0.89, 0.91], yes: '৪৫০ পয়সা: চারটা পুরো টাকা আর ৫০ পয়সা বাকি।' },
    ],
    build(k) {
      k.box('#6b4a2a', 4, 0.1, 1.2, [0, -0.05, 0]);
      const slots: { taka: ReturnType<typeof coin>; a: ReturnType<typeof coin>; b: ReturnType<typeof coin> }[] = [];
      for (let i = 0; i < 5; i++) {
        const x = -1.6 + i * 0.8; k.box('#8a6a48', 0.7, 0.06, 0.6, [x, 0.03, 0]);
        slots.push({ a: coin(k, [x - 0.17, 0.2, 0.1], 0.15, SILVER, '৫০'), b: coin(k, [x + 0.17, 0.2, 0.1], 0.15, SILVER, '৫০'), taka: coin(k, [x, 0.95, 0], 0.28, GOLD, '১') });
      }
      const sum = k.text('', 0.32, [0, 1.75, 0]); k.text('পয়সা', 0.24, [-2.35, 0.25, 0], '#dfe6f2'); k.text('টাকা', 0.24, [-2.35, 0.95, 0], '#ffe08a');
      return (p, t) => {
        const n = Math.round(p * 10), ps = n * 50, tt = Math.floor(ps / 100), r = ps % 100;
        slots.forEach((s, i) => { s.a.visible = n > i * 2; s.b.visible = n > i * 2 + 1; const full = n >= i * 2 + 2; s.taka.visible = full; s.taka.rotation.y = full ? Math.sin(t * 1.5 + i) * 0.3 : 0; });
        sum.set(ps ? `${num(ps)} পয়সা = ${num(tt)} টাকা${r ? ` ${num(r)} পয়সা` : ''}` : '০ পয়সা');
      };
    },
  },

  'নোট কে ছাপে': {
    ctl: 'কয়টা ছাপাখানা ছাপায়', ends: ['শুধু একটা', 'পাঁচটা'], start: 0, steps: 5, tap: 'ছাপাও',
    say: (p) => { const n = Math.round(p * 4) + 1; return n === 1 ? 'শুধু কেন্দ্রীয় ব্যাংক নোট ছাপায়। বাজারে চাল যতটা, টাকাও ততটা। এক কেজি চাল ৳৫০।' : `${num(n)}টা ছাপাখানা! চাল একই আছে, কিন্তু টাকা ${num(n)} গুণ। তাই এক কেজি চালের দামও ${num(n)} গুণ, ${tk(50 * n)}।`; },
    goals: [
      { ask: 'চালের দাম তিন গুণ হয়ে যায় কখন?', at: [0.45, 0.55], yes: 'জিনিস একই রেখে টাকা তিন গুণ ছাপালে প্রতিটা টাকার দাম কমে, জিনিসের দাম বাড়ে।' },
      { ask: 'দাম ঠিক রাখতে কে কে টাকা ছাপাবে?', at: [0, 0.05], yes: 'শুধু কেন্দ্রীয় ব্যাংক, তাও যতটা দরকার ততটা। নইলে টাকার মূল্য পড়ে যায়।' },
    ],
    build(k) {
      k.box('#5b6a86', 4.2, 0.1, 1.6, [0, -0.05, 0]);
      const press: ReturnType<typeof k.group>[] = [], rollers: ReturnType<typeof k.rod>[] = [];
      for (let i = 0; i < 5; i++) press.push(k.group(() => {
        k.box(i ? '#7b8396' : '#2f6f5e', 0.55, 0.5, 0.55, [0, 0.25, 0]); rollers.push(k.rod('#c6cede', 0.08, 0.5, [0, 0.6, 0], [0, 0, Math.PI / 2]));
        if (!i) k.disc(mat(GOLD), 0.12, [0, 0.27, 0.28], [0, 0, 0]);
      }, [-1.65 + (i % 3) * 0.62, 0, i < 3 ? -0.35 : 0.4]));
      k.text('কেন্দ্রীয় ব্যাংক', 0.22, [-1.65, 1.05, -0.35], '#c9ffd9');
      const pile: ReturnType<typeof k.box>[] = []; for (let i = 0; i < 15; i++) pile.push(k.box(i % 2 ? '#5f9e6e' : '#4f8a5e', 0.6, 0.06, 0.32, [0.35, 0.04 + i * 0.065, 0.1], [0, i * 0.3, 0]));
      const flying = note(k, '', [0, 0, 0], '#5f9e6e', 0.4, 0.2);
      for (const [x, z] of [[1.25, -0.2], [1.7, -0.2], [1.48, 0.3]] as const) { const s = k.group(() => { k.lathe('#e6d3a3', [[0, 0], [0.22, 0.02], [0.25, 0.25], [0.2, 0.45], [0, 0.5]]); }, [x, 0, z]); void s; }
      const price = k.tile('', 1.4, 0.66, [1.48, 1.35, 0.1], '#fff4c2', '#5a2a10', 0.06);
      let kick = 0;
      return {
        update(p, t, dt) {
          const n = Math.round(p * 4) + 1; kick = Math.max(0, kick - dt);
          press.forEach((g, i) => { g.visible = i < n; rollers[i]!.position.y = 0.6 + Math.abs(Math.sin(t * (4 + kick * 6) + i)) * 0.08; });
          pile.forEach((b, i) => { b.visible = i < n * 3; });
          const u = (t * 0.8) % 1, src = press[Math.floor(t * 0.8) % n]!.position; flying.position.set(lerp(src.x, 0.35, u), 0.7 + Math.sin(u * Math.PI) * 0.7, lerp(src.z, 0.1, u)); flying.rotation.y = u * TAU;
          price.set(`এক কেজি চাল\n${tk(50 * n)}`);
        },
        poke() { kick = 1.2; },
      };
    },
  },

  'বাংলাদেশ ব্যাংক': {
    ctl: 'সুদের হার', ends: ['কম', 'বেশি'], start: 0.3,
    say: (p) => p < 0.3 ? 'সুদ কম, তাই ঋণ নেওয়া সহজ। অনেক টাকা বাজারে ছুটছে, দাম বাড়ার চাপও বেশি।' : p < 0.65 ? 'মাঝারি সুদ। টাকা বাজারে যাচ্ছে, ব্যাংকেও জমছে। দাম মোটামুটি স্থির।' : 'সুদ বেশি, তাই মানুষ ব্যাংকে টাকা রাখছে, ঋণ কম নিচ্ছে। বাজারে টাকা কমল, দাম বাড়া থামল।',
    goals: [
      { ask: 'বাজারে দাম খুব দ্রুত বাড়ছে। বাংলাদেশ ব্যাংক কী করবে?', at: [0.7, 1], yes: 'সুদের হার বাড়ালে বাজারে টাকার স্রোত কমে, তাই দাম বাড়ার গতিও কমে।' },
      { ask: 'ব্যবসায়ীরা টাকার অভাবে কাজ বাড়াতে পারছে না। এবার?', at: [0, 0.25], yes: 'সুদ কমালে ব্যবসায়ীরা সহজে টাকা পায়। তবে বেশি কমালে দাম বাড়তে পারে।' },
    ],
    build(k) {
      k.box('#7c8a5a', 4.4, 0.1, 1.6, [0, -0.05, 0]);
      bank(k, [-1.15, 0, -0.1], 1.8); k.text('বাংলাদেশ ব্যাংক', 0.24, [-1.15, 2.3, 0], '#ffffff');
      stall(k, [1.3, 0, -0.1], 1.4, '#f0b429');
      for (let i = 0; i < 3; i++) sack(k, [0.9 + i * 0.4, 0.85, -0.1], i === 1 ? '#d99a4a' : '#e6d3a3', 0.6);
      const flow = coins(k, 18, 0.1, GOLD);
      const heat = k.bar('#ff6b5e', 0.28, 1.4, [2.35, 0, 0.2], ''); k.text('দাম বাড়ার চাপ', 0.22, [2.35, 1.7, 0.2], '#ffc0ae');
      const dir = k.arrow('#ffd24a', [1, 0, 0], [-0.3, 0.45, 0.6], 0.05); k.text('ঋণ হয়ে বাজারে', 0.22, [0.35, 0.05, 0.9], '#ffe08a'); k.text('সঞ্চয় হয়ে ব্যাংকে', 0.22, [0.35, 1.65, 0.6], '#dfe6f2');
      return (p, t) => {
        const out = lerp(1, 0.15, p), into = lerp(0.1, 1, p);
        for (let i = 0; i < 18; i++) {
          const toMarket = i < 9, u = (t * 0.45 + (i % 9) / 9) % 1, on = toMarket ? (i % 9) / 9 < out : (i % 9) / 9 < into;
          const x = toMarket ? lerp(-0.3, 1.0, u) : lerp(1.0, -0.3, u), y = (toMarket ? 0.25 : 1.1) + Math.sin(u * Math.PI) * 0.3;
          flow.put(i, x, y, 0.6, on ? 1 : 0, false); flow.tint(i, toMarket ? GOLD : SILVER);
        }
        flow.done(); heat.set(lerp(0.95, 0.15, p)); dir.set(lerp(1.2, 0.3, p));
      };
    },
  },

  'টাকা কেন মূল্যবান': {
    ctl: 'কতজন দোকানি নোটটা নেয়', ends: ['কেউ না', 'সবাই'], start: 0.5, steps: 7,
    say: (p) => { const n = Math.round(p * 6); return n === 0 ? 'কেউ বিশ্বাস করে না, তাই নোটটা শুধু এক টুকরো কাগজ। কিছুই কেনা যায় না।' : n < 6 ? `${num(n)}জন দোকানি নোটটায় বিশ্বাস করে, তাই ওদের কাছেই কেনা যায়।` : 'সবাই জানে অন্যরাও নেবে। এই বিশ্বাসেই কাগজটা দামি টাকা।'; },
    goals: [
      { ask: 'নোটটাকে স্রেফ একটা কাগজ বানিয়ে দাও।', at: [0, 0.05], yes: 'কাগজের নিজের দাম সামান্য। কেউ না নিলে এর মূল্য শূন্য।' },
      { ask: 'নোটটা দিয়ে যেকোনো দোকানে কেনা যাক।', at: [0.95, 1], yes: 'সবাই বিশ্বাস করে বলেই টাকা মূল্যবান। এই বিশ্বাস রক্ষা করে সরকার ও কেন্দ্রীয় ব্যাংক।' },
    ],
    build(k) {
      k.disc('#c9b48a', 1.95, [0, 0.005, 0]);
      const keepers: ReturnType<typeof face>[] = [], ms: ReturnType<typeof marks>[] = [];
      const cols = ['#e5484d', '#3f8fd0', '#f0b429', '#8a5cd6', '#2fa08c', '#d0457a'];
      for (let i = 0; i < 6; i++) {
        const a = Math.PI * (0.08 + i * 0.168), x = -Math.cos(a) * 1.6, z = -Math.sin(a) * 0.9 + 0.2;
        keepers.push(face(k, [x, 0, z], cols[i]!, '#c48d62', '#2a1d18', 1.25)); k.box('#9a6a3c', 0.6, 0.42, 0.3, [x, 0.21, z + 0.38]);
        ms.push(marks(k, [x, 1.35, z], 0.55));
      }
      k.rod('#e8e2d2', 0.3, 0.35, [0, 0.175, 0.85]);
      const n1 = note(k, '১০০', [0, 0.75, 0.85], '#5f9e6e', 0.9, 0.44);
      const val = k.text('', 0.26, [0, 0.1, 1.5], '#ffe08a');
      return (p, t) => {
        const n = Math.round(p * 6);
        keepers.forEach((f, i) => { const yes = i < n; f.mood(yes ? 0.9 : -0.6); ms[i]!.yes.visible = yes; ms[i]!.no.visible = !yes; f.rotation.y = yes ? 0 : Math.sin(t * 2 + i) * 0.3; });
        n1.rotation.y = Math.sin(t * 1.2) * 0.35; val.set(n ? `${num(n)} দোকানে চলে` : 'শুধু কাগজ');
      };
    },
  },

  'বিদেশি মুদ্রা': {
    ctl: 'কোন দেশের দোকানে', ends: ['বাংলাদেশ', 'ভারত'], start: 0, steps: 3,
    say: (p) => pick(p, [
      'বাংলাদেশের দোকানে টাকা চলে। টাকা আমাদের নিজের মুদ্রা।',
      'আমেরিকার দোকানে টাকা চলে না, লাগে ডলার। তাই আগে টাকা বদলে ডলার নিতে হয়।',
      'ভারতের দোকানে লাগে রুপি। ওদের কাছে আমাদের টাকা বিদেশি মুদ্রা।',
    ]),
    goals: [
      { ask: 'ডলার দিয়ে কেনাকাটা হবে কোন দোকানে?', at: [0.45, 0.55], yes: 'ডলার আমেরিকার মুদ্রা। সেখানে কিনতে ডলারই লাগে।' },
      { ask: 'রুপি কোন দেশের টাকা? সেই দোকানে যাও।', at: [0.95, 1], yes: 'রুপি ভারতের মুদ্রা। প্রতিটা দেশের নিজের টাকা আছে।' },
    ],
    build(k) {
      k.box('#b9a27a', 4.2, 0.08, 1.8, [0, -0.04, 0]);
      const C = ['#5f9e6e', '#7b9a7a', '#8a6fb0'], S = ['৳ টাকা', '$ ডলার', '₹ রুপি'], N = ['বাংলাদেশ', 'আমেরিকা', 'ভারত'];
      for (let i = 0; i < 3; i++) { const x = -1.35 + i * 1.35; stall(k, [x, 0, -0.4], 1.15, ['#2fa08c', '#3f6fd0', '#e08a2a'][i]); k.tile(S[i]!, 0.95, 0.36, [x, 2.0, -0.05], '#fdf6e3', '#1d2433', 0.05); k.text(N[i]!, 0.24, [x, 1.3, 0.1]); }
      const who = k.person({ shirt: '#c0563b', scale: 0.8 }, [0, 0, 0.75]);
      const notes = C.map((c, i) => note(k, ['৳', '$', '₹'][i]!, [0, 0, 0], c, 0.46, 0.24));
      let x = -1.35;
      return (p, t, dt) => {
        const i = Math.round(p * 2), tx = -1.35 + i * 1.35; x += (tx - x) * Math.min(1, dt * 3 || 1);
        who.position.x = x; who.mood(Math.abs(x - tx) < 0.1 ? 0.9 : 0.3); who.arms(0.1, 0.85); who.position.y = Math.abs(x - tx) > 0.05 ? Math.abs(Math.sin(t * 9)) * 0.04 : 0;
        notes.forEach((n, j) => { n.visible = j === i; n.position.set(x + 0.42, 0.85, 0.95); n.rotation.z = Math.sin(t * 2) * 0.08; });
      };
    },
  },

  'বিনিময় হার': {
    ctl: 'এক ডলারে কত টাকা', ends: ['১০০ টাকা', '১৩০ টাকা'], start: 0.5, steps: 7,
    say: (p) => { const r = 100 + Math.round(p * 6) * 5; return `এক ডলার = ${num(r)} টাকা। তাই ১০০ ডলার বদলালে পাবে ${big(r * 100)} টাকা।` + (r === 100 ? ' হার সবচেয়ে কম।' : r >= 125 ? ' হারে সামান্য বদলেও বড় অঙ্কে অনেক তফাত!' : ''); },
    goals: [
      { ask: '১০০ ডলারে ঠিক ১২,০০০ টাকা পাবে কখন?', at: [0.6, 0.7], yes: 'এক ডলার ১২০ টাকা হলে ১০০ ডলার = ১২০ × ১০০ = ১২,০০০ টাকা।' },
      { ask: 'বিদেশ থেকে আসা ডলারে সবচেয়ে কম টাকা পাবে কখন?', at: [0, 0.05], yes: 'হার যত কম, একই ডলারে তত কম টাকা মেলে।' },
    ],
    build(k) {
      k.box('#5b6a86', 4, 0.1, 1.3, [0, -0.05, 0]);
      k.box('#e8e2d2', 0.9, 0.7, 0.8, [-1.3, 0.35, 0]); const d = note(k, '$১', [-1.3, 1.0, 0], '#7b9a7a', 0.8, 0.4); d.rotation.x = -0.2;
      k.text('=', 0.5, [-0.45, 0.9, 0.3], '#ffd24a', null);
      const st: ReturnType<typeof note>[] = []; for (let i = 0; i < 13; i++) st.push(note(k, '১০', [0, 0, 0], '#5f9e6e', 0.62, 0.3, [-Math.PI / 2, 0, 0]));
      k.box('#e8e2d2', 1.1, 0.12, 0.8, [0.7, 0.06, 0]);
      const cnt = k.text('', 0.26, [0.7, 1.65, 0], '#c9ffd9'), top = k.tile('', 2.6, 0.42, [0, 2.2, -0.2], '#fdf6e3', '#1d2433', 0.06);
      const f = face(k, [1.75, 0, 0.1], '#c0563b');
      return (p, t) => {
        const r = 100 + Math.round(p * 6) * 5, n = Math.round(r / 10);
        st.forEach((s, i) => { s.visible = i < n; s.position.set(0.7 + Math.sin(i * 1.3) * 0.05, 0.16 + i * 0.09, 0.05); s.rotation.z = Math.sin(i * 2.1) * 0.15; });
        cnt.set(`${num(n)}টা দশ টাকার নোট`); cnt.position.y = 0.45 + n * 0.09; top.set(`১ ডলার = ${num(r)} টাকা`); f.mood(lerp(-0.2, 1, (r - 100) / 30)); f.rotation.y = Math.sin(t) * 0.15;
      };
    },
  },

  'ডিজিটাল টাকা': {
    ctl: 'কত টাকা পাঠাবে', ends: ['কিছু না', '২০০০ টাকা'], start: 0, tap: 'পাঠাও',
    say: (p) => { const a = Math.min(20, Math.floor(p * 21)) * 100; return a === 0 ? 'মায়ের ফোনে ৳২,০০০। এ টাকা কাগজ নয়, শুধু একটা সংখ্যা। পিন গোপন রাখলে নিরাপদ।' : a < 2000 ? `${tk(a)} পাঠানো হলো। কোনো নোট হাতবদল হয়নি, দুই ফোনে শুধু সংখ্যা বদলাল।` : 'সব টাকা চলে গেল! মায়ের হিসাবে এখন শূন্য। চোখে কিছু দেখা না গেলেও টাকা সত্যি গেছে।'; },
    goals: [
      { ask: 'তোমার ফোনে ঠিক ৳৫০০ পাঠাও।', at: [0.239, 0.285], yes: 'মায়ের ২০০০ থেকে ৫০০ কমে ১৫০০, তোমার শূন্য থেকে ৫০০। মোট টাকা একই।' },
      { ask: 'মায়ের হিসাব একদম খালি হয়ে যায় কখন?', at: [0.955, 1], yes: 'সব ২০০০ পাঠালে মায়ের সংখ্যা শূন্য। ডিজিটাল টাকা এক হিসাব থেকে আরেক হিসাবে যায়।' },
    ],
    build(k) {
      k.box('#5b6a86', 4, 0.1, 1.2, [0, -0.05, 0]);
      const a = phone(k, [-1.25, 0.75, 0], '#222a38', '#e9f4ff', 1.15), b = phone(k, [1.25, 0.75, 0], '#3a2238', '#fff0f4', 1.15);
      k.text('মা', 0.26, [-1.25, 1.65, 0]); k.text('তুমি', 0.26, [1.25, 1.65, 0]);
      const dots = k.swarm('#57e4a0', 12, 0.06, 'ball', { emissive: '#2fd080', emissiveIntensity: 0.9 });
      let kick = 0;
      return {
        update(p, t, dt) {
          const amt = Math.min(20, Math.floor(p * 21)) * 100; kick = Math.max(0, kick - dt);
          a.screen.set(`বাকি\n৳${big(2000 - amt)}`); b.screen.set(`পেলে\n৳${big(amt)}`);
          for (let i = 0; i < 12; i++) { const u = (t * (0.6 + kick) + i / 12) % 1; dots.put(i, lerp(-0.85, 0.85, u), 0.9 + Math.sin(u * Math.PI) * 0.7, 0, amt > 0 ? 0.6 + Math.sin(u * Math.PI) * 0.6 : 0); } dots.done();
        },
        poke() { kick = 1.5; },
      };
    },
  },
};
export default scenes;
