/** খরচ ও বাজেট: needs and wants, the notebook, the plan, and where money leaks. */
import { type CategoryScenes, clamp, pick, num, mat, glow, TAU } from './kit';
import { coins, stall, face, house, sack, balance, tk, big, GOLD, SILVER } from './money-parts';

const scenes: CategoryScenes = {
  'চাই বনাম দরকার': {
    ctl: 'হাতে কত টাকা', ends: ['অল্প', '৮০০ টাকা'], start: 0.1,
    say: (p) => { const a = Math.min(800, Math.floor(p * 17) * 50); return a < 200 ? `${tk(a)} দিয়ে চালও হয় না। আগে দরকারগুলো, খেলনার কথা পরে।` : a < 450 ? `${tk(a)}: চাল, ওষুধ, খাতা আগে। সব দরকার মেটেনি, তাই চকলেট-খেলনা বাদ।` : a < 800 ? `${tk(a)}: সব দরকার মিটল ৳৪৫০-এ। বাকি টাকায় একটা ছোট চাওয়া।` : '৳৮০০: দরকার মিটিয়ে চকলেট আর খেলনা গাড়িও হলো।'; },
    goals: [
      { ask: 'কত টাকা হলে চাল, ওষুধ আর খাতা তিনটাই কেনা যায়?', at: [0.53, 0.585], yes: '২০০ + ১৫০ + ১০০ = ৪৫০। আগে দরকার মেটালে টাকা ঠিক জায়গায় যায়।' },
      { ask: 'খেলনা গাড়িও কেনা যায় কখন?', at: [0.945, 1], yes: 'দরকার মিটিয়ে যা বাঁচে, তা দিয়েই চাওয়া। ৪৫০ + ৫০ + ৩০০ = ৮০০।' },
    ],
    build(k) {
      k.box('#9a6a3c', 3.9, 0.08, 0.7, [0, 1.15, -0.4]); k.box('#9a6a3c', 3.9, 0.08, 0.7, [0, 0.05, -0.4]); for (const x of [-1.95, 1.95]) k.box('#7a5034', 0.08, 1.2, 0.7, [x, 0.6, -0.4]);
      const P = [200, 150, 100, 50, 300], N = ['চাল', 'ওষুধ', 'খাতা', 'চকলেট', 'খেলনা'], need = [true, true, true, false, false];
      const things = [
        k.group(() => { sack(k, [0, 0, 0], '#e6d3a3', 0.75); }),
        k.group(() => { k.box('#f4f6fb', 0.36, 0.26, 0.2, [0, 0.13, 0]); k.box('#e5484d', 0.06, 0.18, 0.01, [0, 0.13, 0.105]); k.box('#e5484d', 0.18, 0.06, 0.01, [0, 0.13, 0.105]); }),
        k.group(() => { k.box('#3f8fd0', 0.36, 0.06, 0.48, [0, 0.03, 0]); k.box('#f0b429', 0.34, 0.06, 0.46, [0, 0.09, 0]); }),
        k.group(() => { k.box('#6b3e26', 0.4, 0.07, 0.2, [0, 0.04, 0]); k.box('#f0d080', 0.12, 0.08, 0.21, [0.16, 0.04, 0]); }),
        k.group(() => { k.box('#e5484d', 0.6, 0.2, 0.32, [0, 0.2, 0]); k.box('#bfe6ff', 0.3, 0.14, 0.3, [-0.02, 0.36, 0]); for (const x of [-0.18, 0.18]) for (const z of [-0.17, 0.17]) k.rod('#1b1f29', 0.08, 0.05, [x, 0.08, z], [Math.PI / 2, 0, 0]); }),
      ];
      const home: [number, number][] = [[-1.35, 1.19], [-0.45, 1.19], [0.45, 1.19], [1.35, 1.19], [0, 0.09]];
      const tags = P.map((v, i) => k.tile(`${N[i]} ৳${num(v)}`, 0.8, 0.24, [0, 0, 0], need[i] ? '#d5f5dd' : '#ffd6e6', '#1d2433', 0.03));
      k.lathe('#c99a5b', [[0, 0], [0.95, 0], [1.05, 0.12], [1.0, 0.14], [0.9, 0.05], [0, 0.05]], [0, 0, 1.0]); k.text('কেনা হলো', 0.22, [0, -0.05, 2.0], '#c9ffd9');
      const left = k.text('', 0.28, [0, 2.0, -0.4], '#ffe08a');
      const slots: [number, number, number][] = [[-0.6, 0.06, 0.85], [-0.1, 0.06, 1.25], [0.25, 0.06, 0.8], [0.55, 0.06, 1.3], [0.55, 0.06, 0.75]];
      return (p, t) => {
        const a = Math.min(800, Math.floor(p * 17) * 50); let left$ = a; const got = P.map((v) => { if (v <= left$) { left$ -= v; return true; } return false; });
        // A want is bought only after every need, so the order of P is the order of buying.
        if (!got[0] || !got[1] || !got[2]) { got[3] = false; got[4] = false; left$ = a - P.slice(0, 3).filter((_, i) => got[i]).reduce((s, v) => s + v, 0); }
        things.forEach((g, i) => { const h = home[i]!, s = slots[i]!; if (got[i]) g.position.set(s[0], s[1], s[2]); else g.position.set(h[0], h[1], -0.35); g.rotation.y = got[i] ? Math.sin(t + i) * 0.2 : 0; });
        tags.forEach((tg, i) => { const h = home[i]!; tg.position.set(i === 4 ? 1.1 : h[0], h[1] - 0.25, 0.05); tg.visible = !got[i]; });
        left.set(`বাকি ${tk(left$)}`);
      };
    },
  },

  'খরচের খাতা': {
    ctl: 'কত দিন খাতায় লিখলে', ends: ['এক দিন', 'পুরো মাস'], start: 0.5,
    say: (p) => { const d = Math.max(1, Math.round(p * 30)); return d === 1 ? 'আজ চা ৳১০ আর শিঙাড়া ৳২০। মাত্র ৳৩০, খেয়ালই হয় না।' : d < 17 ? `${num(d)} দিনে রোজ ৳৩০ করে লেখা হলো: মোট ${tk(d * 30)}। ছোট খরচ জমে বড় হচ্ছে।` : `${num(d)} দিনে চা-শিঙাড়াতেই ${tk(d * 30)}! না লিখলে এটা কখনো চোখে পড়ত না।`; },
    goals: [
      { ask: 'কত দিনে চা-শিঙাড়ার খরচ ৫০০ টাকা ছাড়ায়?', at: [0.55, 1], yes: '১৭ দিন × ৩০ = ৫১০ টাকা। খাতায় লিখলে ছোট খরচের বড় যোগফল ধরা পড়ে।' },
      { ask: 'এবার শুধু প্রথম সপ্তাহের হিসাব দেখো।', at: [0, 0.22], yes: 'সাত দিনে ২১০ টাকা। প্রতি সপ্তাহে খাতা দেখলে কোন খাতে বেশি যাচ্ছে বোঝা যায়।' },
    ],
    build(k) {
      k.box('#6b4a2a', 3.8, 0.1, 1.6, [0, -0.05, 0]);
      k.box('#8a5cd6', 1.9, 1.4, 0.06, [-0.6, 0.85, -0.05], [-0.25, 0, 0]);
      const page = k.tile('', 1.75, 1.25, [-0.6, 0.86, 0.0], '#f7f1df', '#2a3040', 0.02); page.rotation.x = -0.25;
      const pile = coins(k, 30, 0.14, GOLD); const total = k.tile('', 1.5, 0.45, [1.55, 1.9, 0], '#fff4c2', '#5a2a10', 0.06);
      const pen = k.rod('#2f6fb0', 0.03, 0.6, [0.5, 0.3, 0.4], [0.3, 0, 0.6]);
      return (p, t) => {
        const d = Math.max(1, Math.round(p * 30));
        page.set([3, 2, 1, 0].map((j) => d - j).filter((x) => x >= 1).map((x) => `দিন ${num(x)}: চা-শিঙাড়া ৳৩০`).join('\n'));
        for (let i = 0; i < 30; i++) pile.put(i, 1.55 + ((i % 3) - 1) * 0.3, 0.05 + Math.floor(i / 3) * 0.035 * 3, 0, i < d ? 1 : 0); pile.done();
        total.set(`মোট ${tk(d * 30)}`); pen.position.x = 0.5 + Math.sin(t * 4) * 0.06;
      };
    },
  },

  'মাসিক বাজেট': {
    ctl: 'আয়ের কত ভাগ সঞ্চয়ে', ends: ['শূন্য', '৪০%'], start: 0, steps: 9, eye: 38,
    say: (p) => { const s = Math.round(p * 8) * 5, w = 50 - s; return `আয় ৳২০,০০০। দরকারে ৫০% = ৳১০,০০০, ইচ্ছায় ${num(w)}% = ৳${big(w * 200)}, সঞ্চয়ে ${num(s)}% = ৳${big(s * 200)}।` + (s === 20 ? ' এটাই ৫০-৩০-২০ নিয়ম।' : ''); },
    goals: [
      { ask: '৫০-৩০-২০ নিয়মে বাজেট বানাও।', at: [0.45, 0.55], yes: 'দরকারে অর্ধেক, ইচ্ছায় ৩০%, সঞ্চয়ে ২০%। মাস শুরুর আগেই ভাগ ঠিক।' },
      { ask: 'সঞ্চয় আরও দ্বিগুণ করো। টাকা কোন ভাগ থেকে কাটল?', at: [0.95, 1], yes: 'দরকারের ভাগ কমানো যায় না, তাই সঞ্চয় বাড়াতে ইচ্ছার ভাগ কমাতে হয়।' },
    ],
    build(k) {
      const sl = [
        { c: '#3f8fd0', m: k.group() }, { c: '#f0b429', m: k.group() }, { c: '#57c07a', m: k.group() },
      ];
      const parts = sl.map((s) => { const keep = k.at; k.at = s.m; const pieces = Array.from({ length: 20 }, (_, i) => k.slice(s.c, 1.3, (i / 20) * TAU, TAU / 20 + 0.002, 0.3, [0, 0.15, 0])); k.at = keep; return pieces; });
      const lab = ['দরকার', 'ইচ্ছা', 'সঞ্চয়'].map((n, i) => k.text(n, 0.28, [0, 0, 0], ['#bfe0ff', '#ffe08a', '#c9ffd9'][i]));
      const amt = [0, 1, 2].map(() => k.text('', 0.26, [0, 0, 0]));
      return (p, t) => {
        const s = Math.round(p * 8) * 5, share = [50, 50 - s, s]; let a0 = 0;
        sl.forEach((g, i) => {
          const len = share[i]! / 100 * TAU, mid = a0 + len / 2, pop = 0.12 + (i === 2 ? 0.08 + Math.sin(t * 2) * 0.03 : 0);
          parts[i]!.forEach((m, j) => { const on = j < Math.round(share[i]! / 5); m.visible = on; if (on) m.rotation.y = a0 + j * TAU / 20 - (j / 20) * TAU; });
          g.m.position.set(Math.sin(mid) * pop, 0, Math.cos(mid) * pop);
          lab[i]!.visible = amt[i]!.visible = share[i]! > 0; lab[i]!.position.set(Math.sin(mid) * 1.95, 0.75, Math.cos(mid) * 1.65); amt[i]!.position.set(Math.sin(mid) * 1.95, 0.45, Math.cos(mid) * 1.65); amt[i]!.set(`৳${big(share[i]! * 200)}`);
          a0 += len;
        });
      };
    },
  },

  'স্থায়ী খরচ': {
    ctl: 'কেমন বাসায় থাকো', ends: ['এক ঘর', 'তিন ঘর'], start: 1, steps: 3,
    say: (p) => { const i = Math.round(p * 2), r = [5000, 8000, 12000][i]!; return `${['এক ঘরের', 'দুই ঘরের', 'তিন ঘরের'][i]} বাসা: প্রতি মাসে ভাড়া ঠিক ৳${big(r)}, মাস বদলালেও একই। কমাতে হলে বাসাই বদলাতে হয়।`; },
    goals: [
      { ask: 'বাসা ভাড়া কমাতে কী করতে হবে?', at: [0, 0.1], yes: 'স্থায়ী খরচ রোজকার ছোট চেষ্টায় কমে না। ছোট বাসায় যাওয়ার মতো বড় সিদ্ধান্ত লাগে।' },
      { ask: 'মাসে ভাড়া ৳৮,০০০, কোন বাসা?', at: [0.45, 0.55], yes: 'দুই ঘরের বাসা। ছয় মাসেই প্রতি মাসে ঠিক ৮,০০০। আগে থেকে জানা বলে বাজেটে সহজে আলাদা রাখা যায়।' },
    ],
    build(k) {
      k.box('#7c8a5a', 4.2, 0.08, 1.8, [0, -0.04, 0]);
      const homes = [house(k, [-1.3, 0, -0.3], '#f1d9a8', '#b5513a', 0.8), house(k, [-1.3, 0, -0.3], '#cfe3f5', '#3f6fd0', 1.05), house(k, [-1.3, 0, -0.3], '#f5e1e8', '#8a5cd6', 1.3)];
      const stacks = coins(k, 6 * 12, 0.13, GOLD);
      for (let i = 0; i < 6; i++) k.text(`মাস ${num(i + 1)}`, 0.22, [-0.1 + i * 0.45, i % 2 ? -0.22 : 0.02, 0.75]);
      const rent = k.tile('', 1.9, 0.42, [0.95, 2.0, 0], '#fdf6e3', '#1d2433', 0.05);
      return (p, t) => {
        const i = Math.round(p * 2), n = [5, 8, 12][i]!;
        homes.forEach((h, j) => { h.visible = j === i; });
        for (let m = 0; m < 6; m++) for (let c = 0; c < 12; c++) stacks.put(m * 12 + c, -0.1 + m * 0.45, 0.05 + c * 0.1, 0.35, c < n ? 1 : 0); stacks.done();
        rent.set(`ভাড়া মাসে ৳${big(n * 1000)}`); rent.rotation.y = Math.sin(t) * 0.05;
      };
    },
  },

  'পরিবর্তনশীল খরচ': {
    ctl: 'এ মাসে কতজন অতিথি', ends: ['কেউ না', 'ছয়জন'], start: 0, steps: 7,
    say: (p) => { const g = Math.round(p * 6), b = 6000 + g * 1000; return g === 0 ? 'অতিথি নেই। বাজার খরচ ৳৬,০০০, ভাড়া ৳৮,০০০।' : `${num(g)}জন অতিথি! বাজার খরচ বেড়ে ৳${big(b)}। ভাড়া কিন্তু ঠিক ৳৮,০০০ই আছে।`; },
    goals: [
      { ask: 'বাজার খরচ ভাড়ার সমান হয় কখন?', at: [0.3, 0.37], yes: 'দুজন অতিথিতে বাজার ৬,০০০ + ২,০০০ = ৮,০০০, ভাড়ার সমান।' },
      { ask: 'সবচেয়ে বেশি অতিথি আনো। কোন খরচ একটুও নড়ল না?', at: [0.95, 1], yes: 'বাসা ভাড়া স্থায়ী, বাজার পরিবর্তনশীল। বাজেটের আসল চ্যালেঞ্জ এই পরিবর্তনশীল খরচ।' },
    ],
    build(k) {
      k.box('#8c5a34', 2.4, 0.1, 1.1, [-0.7, 0.7, 0]); for (const x of [-1.8, 0.4]) for (const z of [-0.45, 0.45]) k.box('#6f4526', 0.08, 0.7, 0.08, [x, 0.35, z]);
      const fam = [0, 1, 2].map((i) => face(k, [-1.5 + i * 0.6, 0, -0.75], ['#3f8fd0', '#d0457a', '#f0b429'][i]!, '#c48d62', '#2a1d18', 1.25));
      const guests = [0, 1, 2, 3, 4, 5].map((i) => face(k, [-1.9 + i * 0.5, 0, 0.85 + (i % 2) * 0.15], ['#8a5cd6', '#2fa08c', '#e5484d'][i % 3]!, '#b47a52', '#2a1d18', 0.95));
      const plates = k.swarm('#f4f6fb', 9, 0.15, 'ball'); plates.mesh.scale.y = 0.15;
      const rentB = k.box('#3f8fd0', 0.4, 1, 0.4, [1.35, 0, 0]), foodB = k.box('#f0b429', 0.4, 1, 0.4, [1.95, 0, 0]);
      k.text('ভাড়া', 0.24, [1.35, -0.15, 0.4]); k.text('বাজার', 0.24, [1.95, -0.15, 0.4]); const tf = k.text('', 0.24, [1.95, 2.3, 0], '#ffe08a'); k.text('৳৮,০০০', 0.24, [1.35, 1.85, 0], '#bfe0ff');
      return (p, t) => {
        const g = Math.round(p * 6), b = 6000 + g * 1000, S = 0.0002;
        fam.forEach((f) => f.mood(0.8)); guests.forEach((f, i) => { f.visible = i < g; f.mood(0.9); f.rotation.y = Math.sin(t + i) * 0.2; });
        for (let i = 0; i < 9; i++) plates.put(i, -1.6 + i * 0.25, 0.77 / 0.15, 0.1, i < 3 + g ? 1 : 0); plates.done();
        rentB.scale.y = 8000 * S; rentB.position.y = 8000 * S / 2; foodB.scale.y = b * S; foodB.position.y = b * S / 2; tf.set(`৳${big(b)}`); tf.position.y = b * S + 0.25;
      };
    },
  },

  'ঘাটতি': {
    ctl: 'এ মাসে খরচ কত', ends: ['৳১০,০০০', '৳৩০,০০০'], start: 0.9,
    say: (p) => { const e = 10000 + Math.round(p * 20) * 1000, d = e - 20000; return d > 0 ? `আয় ৳২০,০০০, খরচ ৳${big(e)}। ঘাটতি ৳${big(d)}! জমা ভাঙতে হবে, নয়তো ধার।` : d === 0 ? 'আয় আর খরচ সমান। ঘাটতি নেই, তবে কিছু জমলও না।' : `খরচ আয়ের চেয়ে ৳${big(-d)} কম। ঘাটতি নেই, জমার পাত্র নিরাপদ।`; },
    goals: [
      { ask: 'ঠিক ৳৫,০০০ ঘাটতি হয় এমন খরচ কত?', at: [0.725, 0.775], yes: '২৫,০০০ − ২০,০০০ = ৫,০০০। এই ঘাটতি জমা থেকে বা ধার করে মেটাতে হয়।' },
      { ask: 'এবার ঘাটতি পুরো দূর করো।', at: [0, 0.52], yes: 'খরচ আয়ের সমান বা কম হলে আর ঘাটতি নেই। খরচ কমানো বা আয় বাড়ানো, এ দুটোই পথ।' },
    ],
    build(k) {
      k.box('#5b6a86', 4, 0.1, 1.4, [0, -0.05, 0]);
      const b = balance(k, [-0.4, 0, 0], 1.0);
      const inc = coins(k, 20, 0.16, GOLD), exp = coins(k, 30, 0.16, '#e5735a');
      k.text('আয়', 0.26, [-1.4, 0.2, 0.5], '#ffe08a'); k.text('খরচ', 0.26, [0.6, 0.2, 0.5], '#ffc0ae');
      const jar = k.group(() => { k.lathe(mat('#d7f0ff', { transparent: true, opacity: 0.3 }), [[0, 0], [0.32, 0], [0.34, 0.8], [0.26, 0.9], [0, 0.9]]); }, [1.65, 0, 0]);
      void jar; const fill = k.rod(SILVER, 0.29, 1, [1.65, 0, 0]); k.text('জমা', 0.24, [1.65, 1.15, 0]);
      const who = face(k, [1.65, 0, 0.75], '#3f8fd0', '#c48d62', '#2a1d18', 1.0); const red = k.text('', 0.3, [-0.4, 2.35, 0], '#ff9c8a');
      return (p) => {
        const e = 10000 + Math.round(p * 20) * 1000, d = e - 20000, a = clamp(d / 20000, -1, 1) * 0.35;
        b.tilt(-a);
        for (let i = 0; i < 20; i++) inc.put(i, b.position.x + b.left.position.x - 0.08 + (i % 2) * 0.16, b.left.position.y - 0.52 + Math.floor(i / 2) * 0.04, 0, 1); inc.done();
        const ne = Math.round(e / 1000); for (let i = 0; i < 30; i++) exp.put(i, b.position.x + b.right.position.x - 0.08 + (i % 2) * 0.16, b.right.position.y - 0.52 + Math.floor(i / 2) * 0.04, 0, i < ne ? 1 : 0); exp.done();
        const h = clamp(0.55 - Math.max(0, d) / 20000, 0.03, 0.8); fill.scale.y = h; fill.position.y = h / 2 + 0.02;
        who.mood(d > 0 ? -0.9 : d === 0 ? 0 : 0.8); red.set(d > 0 ? `ঘাটতি ৳${big(d)}` : d === 0 ? 'সমান সমান' : `বাঁচল ৳${big(-d)}`);
      };
    },
  },

  'উদ্বৃত্ত': {
    ctl: 'মাসে কত খরচ করো', ends: ['৳১২,০০০', '৳২০,০০০'], start: 0.25,
    say: (p) => { const e = 12000 + Math.round(p * 8) * 1000, s = 20000 - e; return s === 0 ? 'আয় ৳২০,০০০, খরচও ৳২০,০০০। উদ্বৃত্ত শূন্য, বছর শেষেও হাত খালি।' : `আয় ৳২০,০০০, খরচ ৳${big(e)}। প্রতি মাসে উদ্বৃত্ত ৳${big(s)}, বারো মাসে জমল ৳${big(s * 12)}।`; },
    goals: [
      { ask: 'এক বছরে ঠিক ৳২৪,০০০ জমাতে মাসে কত খরচ করবে?', at: [0.69, 0.81], yes: 'মাসে ২,০০০ উদ্বৃত্ত × ১২ মাস = ২৪,০০০। খরচ ১৮,০০০ রাখলেই হয়।' },
      { ask: 'কোন খরচে বছর শেষে কিছুই জমে না?', at: [0.94, 1], yes: 'আয়ের পুরোটা খরচ হলে উদ্বৃত্ত নেই। উদ্বৃত্তই সঞ্চয়ের উৎস।' },
    ],
    build(k) {
      k.box('#6b4a2a', 4.2, 0.1, 1.3, [0, -0.05, 0]);
      const months = coins(k, 12 * 8, 0.12, GOLD);
      const jar = k.group(() => { k.lathe(mat('#d7f0ff', { transparent: true, opacity: 0.28 }), [[0, 0], [0.5, 0], [0.52, 1.3], [0.4, 1.42], [0, 1.42]]); k.rod('#c0563b', 0.42, 0.1, [0, 1.47, 0]); }, [1.5, 0, 0]);
      void jar; const fill = k.rod(GOLD, 0.46, 1, [1.5, 0, 0]); const tot = k.text('', 0.3, [1.5, 1.9, 0], '#ffe08a');
      for (let i = 0; i < 12; i++) k.text(num(i + 1), 0.22, [-2.0 + i * 0.28, -0.05, 0.55]);
      return (p, t) => {
        const e = 12000 + Math.round(p * 8) * 1000, s = 20000 - e, n = s / 1000;
        for (let m = 0; m < 12; m++) for (let c = 0; c < 8; c++) months.put(m * 8 + c, -2.0 + m * 0.28, 0.05 + c * 0.05, 0.2, c < n ? 1 : 0); months.done();
        const h = Math.max(0.02, s * 12 / 96000 * 1.3); fill.scale.y = h; fill.position.y = h / 2 + 0.02; tot.set(`বছরে ৳${big(s * 12)}`); tot.position.y = 1.85 + Math.sin(t * 2) * 0.02;
      };
    },
  },

  'দরদাম করা': {
    ctl: 'তুমি কত দাম বলছ', ends: ['৳১০০', '৳৩০০'], start: 1,
    say: (p) => { const o = 100 + Math.round(p * 20) * 10; return o < 180 ? `৳${num(o)}? এত কমে দোকানির লোকসান। সে রাজি নয়।` : o <= 220 ? `৳${num(o)}: বাজারদরের কাছাকাছি। দুজনেই খুশি, কেনা হলো!` : o < 300 ? `৳${num(o)} দিলে দোকানি খুশি, কিন্তু তুমি বাজারদরের চেয়ে বেশি দিচ্ছ।` : 'দোকানি হাঁকল ৳৩০০। দরদাম না করলে এটাই দিতে হবে, অথচ বাজারদর ৳২০০।'; },
    goals: [
      { ask: 'বাজারদর ২০০ জেনে, দুজনেই খুশি এমন দাম বলো।', at: [0.38, 0.62], yes: 'আসল বাজারদর জানা থাকলে প্রথম হাঁকা দামে ঠকতে হয় না।' },
      { ask: 'খুব কম বললে কী হয় দেখো।', at: [0, 0.37], yes: 'দোকানিরও খরচ আছে। ন্যায্য দাম বলাই ভালো দরদাম।' },
    ],
    build(k) {
      stall(k, [0.6, 0, -0.3], 1.6, '#e08a2a');
      const shirt = k.group(() => { k.box('#d0457a', 0.6, 0.7, 0.06, [0, 0.35, 0]); for (const s of [-1, 1]) k.box('#d0457a', 0.25, 0.22, 0.06, [s * 0.38, 0.58, 0], [0, 0, s * 0.5]); }, [0.6, 0.86, -0.2]);
      void shirt; const seller = k.person({ shirt: '#2fa08c', scale: 0.9 }, [1.15, 0, -0.75]);
      const buyer = k.person({ shirt: '#3f8fd0', scale: 0.9 }, [-1.3, 0, 0.3], 0.5);
      const ask = k.text('৳৩০০?', 0.3, [1.4, 2.1, -0.4], '#ffc0ae'), offer = k.text('', 0.3, [-1.3, 1.85, 0.3], '#ffe08a');
      k.tile('বাজারদর ৳২০০', 1.4, 0.32, [-1.3, 0.25, 0.9], '#d5f5dd', '#1d2433', 0.04);
      return (p, t) => {
        const o = 100 + Math.round(p * 20) * 10, deal = o >= 180;
        seller.mood(o < 180 ? -0.8 : o <= 220 ? 0.6 : 1); seller.arms(o < 180 ? 0.9 : 0.2); seller.head.rotation.y = o < 180 ? Math.sin(t * 6) * 0.35 : 0;
        buyer.mood(o < 180 ? -0.2 : o <= 220 ? 1 : -0.6); buyer.arms(0.1, deal ? 0.9 : 0.6);
        offer.set(`৳${num(o)}`); ask.visible = o >= 280 || Math.sin(t * 2) > 0;
      };
    },
  },

  'দামের তুলনা': {
    ctl: 'কোন দোকান দেখছ', ends: ['প্রথম', 'তৃতীয়'], start: 0, steps: 3,
    say: (p) => pick(p, [
      'প্রথম দোকান: ১ লিটার তেল ৳১৮০। লিটার প্রতি ৳১৮০।',
      'দ্বিতীয় দোকান: ২ লিটার ৳৩৪০। লিটার প্রতি মাত্র ৳১৭০, সবচেয়ে সস্তা!',
      'তৃতীয় দোকান: গায়ে লেখা মাত্র ৳১৫০, কিন্তু বোতলে ৮০০ মিলি। লিটার প্রতি ৳১৮৭.৫০, আসলে সবচেয়ে দামি।',
    ]),
    goals: [
      { ask: 'লিটার প্রতি সবচেয়ে সস্তা তেল কোন দোকানে?', at: [0.45, 0.55], yes: '৩৪০ ÷ ২ = ১৭০। শুধু দাম নয়, পরিমাণ মিলিয়ে তুলনা করতে হয়।' },
      { ask: 'যার গায়ে সবচেয়ে কম দাম লেখা, সে কি আসলে সস্তা?', at: [0.95, 1], yes: 'না! ১৫০ টাকায় ০.৮ লিটার মানে লিটারে ১৮৭.৫০। পরিমাণ কম বলেই দাম কম দেখায়।' },
    ],
    build(k) {
      k.box('#b9a27a', 4.2, 0.08, 1.6, [0, -0.04, 0]);
      const bottle = (x: number, s: number) => k.lathe(mat('#f0c84a', { transparent: true, opacity: 0.85, roughness: 0.2 }), [[0, 0], [0.16 * s, 0], [0.17 * s, 0.5 * s], [0.08 * s, 0.68 * s], [0.06 * s, 0.8 * s], [0, 0.8 * s]], [x, 0.86, -0.3]);
      const st = [0, 1, 2].map((i) => stall(k, [-1.35 + i * 1.35, 0, -0.3], 1.15, ['#3f6fd0', '#2fa08c', '#e5484d'][i]));
      void st; bottle(-1.35, 1.1); bottle(-0.1, 1.1); bottle(0.1, 1.1); bottle(1.35, 0.95);
      const P = ['৳১৮০\n১ লিটার', '৳৩৪০\n২ লিটার', '৳১৫০\n৮০০ মিলি'];
      P.forEach((t, i) => k.tile(t, 0.9, 0.5, [-1.35 + i * 1.35, 1.95, -0.05], '#fdf6e3', '#1d2433', 0.05));
      const per = k.text('', 0.28, [0, 2.6, 0], '#ffe08a'); const ring = k.ring(glow('#57e4a0'), 0.62, 0.04, [0, 0.03, 0.4]);
      const who = face(k, [0, 0, 0.5], '#8a5cd6', '#c48d62', '#2a1d18', 0.9);
      return (p, t) => {
        const i = Math.round(p * 2), x = -1.35 + i * 1.35;
        who.position.x += (x - who.position.x) * 0.2; ring.position.x = x; who.mood(i === 1 ? 1 : i === 2 ? -0.5 : 0.2); ring.scale.setScalar(1 + Math.sin(t * 3) * 0.04);
        per.set(`লিটারে ${['৳১৮০', '৳১৭০', '৳১৮৭.৫০'][i]}`); per.position.x = x;
      };
    },
  },

  'অপচয়': {
    ctl: 'কয় প্লেট ভাত রাঁধবে', ends: ['দুই', 'আট'], start: 0.833, steps: 7,
    say: (p) => { const n = 2 + Math.round(p * 6), x = n - 4; return x < 0 ? `চারজনের জন্য মাত্র ${num(n)} প্লেট। কেউ কেউ ক্ষুধার্ত রইল।` : x === 0 ? 'চারজন, চার প্লেট। সবার পেট ভরল, কিছুই ফেলতে হলো না।' : `${num(x)} প্লেট বেঁচে ফেলে দিতে হলো, রোজ ৳${num(x * 15)}। মাসে ৳${big(x * 15 * 30)} নষ্ট!`; },
    goals: [
      { ask: 'কেউ ক্ষুধার্ত নয়, কিছু ফেলাও যায় না। কয় প্লেট?', at: [0.3, 0.37], yes: 'যতজন, ততটুকু। দরকারমতো রাঁধলে টাকা, চাল, গ্যাস সবই বাঁচে।' },
      { ask: 'মাসে ৳১,৮০০ নষ্ট হয় কখন?', at: [0.95, 1], yes: 'রোজ ৪ প্লেট × ১৫ টাকা × ৩০ দিন = ১,৮০০। ছোট অপচয় মাসে বড় ক্ষতি।' },
    ],
    build(k) {
      k.box('#8c5a34', 2.6, 0.1, 1.2, [-0.4, 0.7, 0]); for (const x of [-1.6, 0.8]) for (const z of [-0.5, 0.5]) k.box('#6f4526', 0.08, 0.7, 0.08, [x, 0.35, z]);
      const ppl = [0, 1, 2, 3].map((i) => face(k, [-1.45 + i * 0.7, 0, -0.85], ['#3f8fd0', '#d0457a', '#f0b429', '#2fa08c'][i]!, '#c48d62', '#2a1d18', 1.3));
      const plates = k.swarm('#f4f6fb', 8, 0.2, 'ball'); plates.mesh.scale.y = 0.12; const rice = k.swarm('#fbf7ea', 8, 0.13, 'ball'); rice.mesh.scale.y = 0.5;
      const bin = k.group(() => { k.taper('#5a7a5a', 0.38, 0.32, 0.8, [0, 0.4, 0]); k.rod('#4a6a4a', 0.4, 0.05, [0, 0.82, 0]); }, [1.6, 0, 0.2]);
      void bin; const lost = k.text('', 0.28, [1.6, 1.4, 0.2], '#ffc0ae');
      return (p, t) => {
        const n = 2 + Math.round(p * 6), x = n - 4;
        ppl.forEach((f, i) => { const fed = i < n; f.mood(fed ? 0.9 : -0.9); f.position.y = fed ? 0 : Math.sin(t * 3 + i) * 0.02; });
        for (let i = 0; i < 8; i++) {
          const onTable = i < Math.min(n, 4), wasted = i >= 4 && i < n, k2 = (i - 4);
          const px = onTable ? -1.45 + i * 0.7 : 1.6 + (k2 % 2 - 0.5) * 0.25, py = onTable ? 0.77 : 0.88 + Math.floor(k2 / 2) * 0.08, pz = onTable ? -0.3 : 0.2;
          plates.put(i, px, py / 0.12, pz, onTable || wasted ? 1 : 0); rice.put(i, px, (py + 0.05) / 0.5, pz, onTable || wasted ? 1 : 0); rice.tint(i, wasted ? '#c9bf9a' : '#fbf7ea');
        }
        plates.done(); rice.done(); lost.set(x > 0 ? `ফেলা গেল ৳${num(x * 15)}` : 'কিছু নষ্ট নয়');
      };
    },
  },
};
export default scenes;
