/** ব্যবসার হাতেখড়ি: a small stall, from the first taka of capital to the evening's accounts. */
import { type CategoryScenes, clamp, lerp, ramp, num, mat, glow, mixc } from './kit';
import { coins, face, stall, marks, tk, big, GOLD, crowd as mob } from './money-parts';

const scenes: CategoryScenes = {
  'ব্যবসা কী': {
    ctl: 'আজ কত গরম', ends: ['শীতের দিন', 'খুব গরম'], start: 0.5,
    say: (p) => { const c = Math.round(2 + p * 18), g = c * 7; return p < 0.15 ? `ঠান্ডা দিনে তেষ্টা কম, মাত্র ${num(c)} গ্লাস লেবুর শরবত বিক্রি। লাভ ৳${num(g)}।` : `গরমে মানুষের তেষ্টা পেয়েছে, এটাই সমস্যা। ${num(c)} গ্লাস শরবত বেচে সমাধান দিলে, লাভ ৳${num(g)}।`; },
    goals: [
      { ask: 'কোন দিন সবচেয়ে বেশি শরবত বিক্রি হবে?', at: [0.9, 1], yes: 'মানুষের দরকার যত বেশি, ব্যবসার সুযোগও তত বেশি। ব্যবসা মানে কারও প্রয়োজন মেটানো।' },
      { ask: 'শীতের দিনে শরবতের দোকানের কী হয়?', at: [0, 0.1], yes: 'দরকার না থাকলে বিক্রিও কম। তাই ব্যবসার আগে দেখো মানুষ কী চায়।' },
    ],
    build(k) {
      k.box('#c9b48a', 4.4, 0.08, 1.8, [0, -0.04, 0]);
      stall(k, [0, 0, -0.4], 1.5, '#f0b429'); k.lathe(mat('#fff27a', { transparent: true, opacity: 0.7 }), [[0, 0], [0.18, 0], [0.2, 0.4], [0.12, 0.45], [0, 0.45]], [-0.35, 0.86, -0.4]);
      const glasses = k.swarm('#fff27a', 6, 0.07, 'box'); glasses.mesh.scale.y = 1.6; for (let i = 0; i < 6; i++) glasses.put(i, (0.1 + i * 0.12), 0.97 / 1.6, -0.3, 1); glasses.done();
      k.tile('শরবত ৳১৫', 1.0, 0.32, [0, 2.0, -0.1], '#fdf6e3', '#1d2433', 0.04);
      const seller = face(k, [0, 0.0, -0.85], '#2fa08c', '#c48d62', '#2a1d18', 1.3);
      const sun = k.ball(glow('#ffd24a'), 0.3, [1.8, 2.6, -0.6]); const sky = k.group(() => { for (let i = 0; i < 3; i++) k.ball('#b9c3d6', 0.28, [i * 0.35, Math.sin(i) * 0.08, 0]); }, [-2.0, 2.5, -0.6]);
      const crowd = Array.from({ length: 10 }, (_, i) => face(k, [-1.9 + (i % 5) * 0.55 + (i > 4 ? 1.65 : 0) * 0, 0, 0.55 + Math.floor(i / 5) * 0.45], ['#e5484d', '#3f8fd0', '#8a5cd6', '#d0457a', '#e08a2a'][i % 5]!, '#c48d62', '#2a1d18', 0.85));
      crowd.forEach((c, i) => { c.position.x = -1.9 + (i % 5) * 0.95 - (i > 4 ? 0.45 : 0); });
      return (p, t) => {
        const c = Math.round(2 + p * 18), n = Math.ceil(c / 2);
        crowd.forEach((f, i) => { f.visible = i < n; f.mood(0.8); f.position.y = Math.abs(Math.sin(t * 3 + i)) * 0.03; });
        sun.scale.setScalar(0.5 + p * 0.9); sky.visible = p < 0.3; seller.mood(lerp(0, 1, p));
      };
    },
  },

  'ক্রেতা ও বিক্রেতা': {
    ctl: 'ঘুড়ির দাম', ends: ['৳২০', '৳৭০'], start: 0, steps: 11,
    say: (p) => { const P = 20 + Math.round(p * 10) * 5; return P < 30 ? `৳${num(P)}? বানাতেই খরচ ৳৩০, বিক্রেতা রাজি নয়। লেনদেন হলো না।` : P > 60 ? `৳${num(P)}? ক্রেতার কাছে ঘুড়ির মূল্য ৳৬০-এর বেশি নয়। সে কিনল না।` : `৳${num(P)}-এ কেনাবেচা হলো! বিক্রেতা পেল ৳${num(P - 30)} বেশি, ক্রেতা পেল ৳${num(60 - P)}-এর খুশি। দুজনেরই লাভ।`; },
    goals: [
      { ask: 'এমন দাম দাও যাতে ক্রেতা আর বিক্রেতা দুজনেই রাজি।', at: [0.2, 0.8], yes: 'বিক্রেতার খরচের চেয়ে বেশি, ক্রেতার কাছে মূল্যের চেয়ে কম। মাঝখানেই লেনদেন।' },
      { ask: 'এবার ক্রেতাকে হারাও: দাম এত বাড়াও যে সে চলে যায়।', at: [0.85, 1], yes: 'বিক্রেতা একা লাভ চাইলে ক্রেতা ফেরে না। বারবার ফেরা ক্রেতা আসে বিশ্বাস থেকে।' },
    ],
    build(k) {
      k.box('#9aa87a', 4.2, 0.08, 1.6, [0, -0.04, 0]);
      const seller = k.person({ shirt: '#e08a2a', scale: 0.85 }, [-1.3, 0, 0], 0.5), buyer = k.person({ shirt: '#3f8fd0', scale: 0.85 }, [1.3, 0, 0], -0.5);
      const kite = k.group(() => { k.shape('#e5484d', [[0, 0.35], [0.25, 0], [0, -0.35], [-0.25, 0]], 0.03); k.box('#ffffff', 0.02, 0.7, 0.035); k.box('#ffffff', 0.5, 0.02, 0.035); });
      const cash = coins(k, 14, 0.11, GOLD);
      const sb = k.box('#57c07a', 0.3, 1, 0.2, [-1.95, 0, 0.3]), bb = k.box('#57c07a', 0.3, 1, 0.2, [1.95, 0, 0.3]);
      k.text('বিক্রেতার লাভ', 0.22, [-1.95, -0.12, 0.6], '#c9ffd9'); k.text('ক্রেতার খুশি', 0.22, [1.95, -0.12, 0.6], '#c9ffd9');
      const price = k.tile('', 0.8, 0.34, [0, 2.2, 0], '#fdf6e3', '#1d2433', 0.05); const m = marks(k, [0, 1.75, 0.2], 0.5);
      return (p, t) => {
        const P = 20 + Math.round(p * 10) * 5, deal = P >= 30 && P <= 60, u = deal ? ramp((t * 0.4) % 1, 0.1, 0.7) : 0;
        kite.position.set(lerp(-0.9, 0.9, u), 1.2 + Math.sin(u * Math.PI) * 0.3, 0.2); kite.rotation.z = Math.sin(t * 2) * 0.2;
        for (let i = 0; i < 14; i++) cash.put(i, lerp(0.9, -0.9, u) + (i % 2) * 0.13, 0.95 + Math.floor(i / 2) * 0.03, 0.3, deal && i < P / 5 ? 1 : 0); cash.done();
        const hs = deal ? (P - 30) / 30 * 1.4 + 0.02 : 0.02, hb = deal ? (60 - P) / 30 * 1.4 + 0.02 : 0.02; sb.scale.y = hs; sb.position.y = hs / 2; bb.scale.y = hb; bb.position.y = hb / 2;
        price.set(`৳${num(P)}`); m.yes.visible = deal; m.no.visible = !deal;
        seller.mood(P < 30 ? -0.7 : deal ? 0.3 + (P - 30) / 40 : 0.2); buyer.mood(P > 60 ? -0.7 : deal ? 0.3 + (60 - P) / 40 : 0.5);
      };
    },
  },

  'চাহিদা ও জোগান': {
    ctl: 'আকাশে কত মেঘ', ends: ['ঝকঝকে রোদ', 'ঘন কালো মেঘ'], start: 0.1,
    say: (p) => { const b = Math.min(20, Math.round(2 + p * 19.5)), P = Math.round(100 * b / 10 / 10) * 10; return b < 10 ? `ছাতা ১০টা, চায় মাত্র ${num(b)}জন। জোগান বেশি, চাহিদা কম, তাই দাম নামল ৳${num(P)}।` : b === 10 ? 'ছাতা ১০টা, ক্রেতাও ১০জন। চাহিদা আর জোগান সমান, দাম ৳১০০।' : `বৃষ্টি আসছে! ${num(b)}জন চায়, ছাতা মাত্র ১০টা। চাহিদা বেশি, দাম উঠল ৳${num(P)}।`; },
    goals: [
      { ask: 'চাহিদা আর জোগান সমান হলে দাম কত?', at: [0.386, 0.435], yes: '১০টা ছাতা, ১০জন ক্রেতা: দাম ১০০। এই ভারসাম্যেই দাম ঠিক হয়।' },
      { ask: 'ছাতার দাম দ্বিগুণ হয়ে যায় কখন?', at: [0.91, 1], yes: 'ক্রেতা ২০, ছাতা ১০। চাহিদা জোগানের দ্বিগুণ, দামও উঠে গেল।' },
    ],
    build(k) {
      k.box('#b9a27a', 4.4, 0.08, 1.8, [0, -0.04, 0]);
      stall(k, [-0.6, 0, -0.4], 1.8, '#3f6fd0');
      for (let i = 0; i < 10; i++) { const x = -1.35 + i * 0.165; k.rod('#4a3a2a', 0.015, 0.6, [x, 1.1, -0.45], [0, 0, 0.15]); k.cone(['#e5484d', '#3f8fd0', '#f0b429', '#2fa08c', '#8a5cd6'][i % 5]!, 0.12, 0.35, [x + 0.04, 1.35, -0.45], [0, 0, 0.15]); }
      k.text('ছাতা: ১০টা', 0.24, [-0.6, 0.45, 0.2], '#dfe6f2'); const price = k.tile('', 1.0, 0.4, [-0.6, 2.05, 0], '#fff4c2', '#5a2a10', 0.05);
      const crowd = mob(k, 20, 0.65);
      const cloud = k.group(() => { for (let i = 0; i < 5; i++) k.ball('#7b8396', 0.35, [i * 0.45 - 0.9, Math.sin(i * 1.7) * 0.12, 0]); }, [0.4, 2.85, -0.6]);
      const cm = (cloud.children[0] as unknown as { material: ReturnType<typeof mat> }).material; void cm;
      return (p, t) => {
        const b = Math.min(20, Math.round(2 + p * 19.5)), P = Math.round(100 * b / 10 / 10) * 10;
        for (let i = 0; i < 20; i++) crowd.put(i, 0.6 + (i % 5) * 0.38, -0.6 + Math.floor(i / 5) * 0.4, i < b, b > 10 && i >= 10 ? '#7b8396' : ['#e5484d', '#3f8fd0', '#8a5cd6', '#d0457a', '#e08a2a'][i % 5]!, Math.abs(Math.sin(t * 4 + i)) * 0.03); crowd.done();
        cloud.scale.setScalar(0.4 + p * 0.8); cloud.children.forEach((c) => { ((c as unknown) as { material: ReturnType<typeof mat> }).material.color.copy(mixc('#e6ebf2', '#4a5060', p)); });
        price.set(`ছাতা ৳${num(P)}`);
      };
    },
  },

  'মূলধন': {
    ctl: 'কত মূলধন জোগাড় হলো', ends: ['কিছু না', '৳৪,০০০'], start: 0.25, steps: 9,
    say: (p) => { const c = Math.round(p * 8) * 500; return c < 1500 ? `${tk(c)} দিয়ে কেটলিও (৳১,৫০০) কেনা যায় না। চায়ের দোকান শুরুই হলো না।` : c < 3500 ? `${tk(c)}: কিছু জিনিস কেনা হলো, কিন্তু আরও লাগবে। মোট দরকার ৳৩,৫০০।` : `${tk(c)}: কেটলি, চুলা, কাপ, চা-চিনি সব কেনা হলো। দোকান খুলল, প্রথম ক্রেতা এলো!`; },
    goals: [
      { ask: 'দোকান চালু করতে কমপক্ষে কত মূলধন লাগবে?', at: [0.85, 0.9], yes: '১,৫০০ + ১,০০০ + ৩০০ + ৭০০ = ৩,৫০০। শুরুর এই টাকাই মূলধন।' },
      { ask: 'শুধু কেটলি আর চুলা কেনা যায় কত টাকায়?', at: [0.6, 0.65], yes: '১,৫০০ + ১,০০০ = ২,৫০০। এখনো কাপ আর চা-চিনি বাকি।' },
    ],
    build(k) {
      k.box('#8c5a34', 3.4, 0.1, 1.2, [0.2, 0.75, -0.2]); k.box('#6f4526', 3.3, 0.7, 1.0, [0.2, 0.35, -0.2]);
      const items = [
        k.group(() => { k.lathe(mat('#c6cede', { metalness: 0.5, roughness: 0.3 }), [[0, 0], [0.25, 0], [0.28, 0.3], [0.15, 0.42], [0, 0.44]]); k.cone('#c6cede', 0.04, 0.3, [0.32, 0.2, 0], [0, 0, -1.0]); }, [-1.0, 0.8, -0.2]),
        k.group(() => { k.rod('#2a3040', 0.3, 0.18, [0, 0.09, 0]); k.ring(glow('#ff8a2a'), 0.2, 0.03, [0, 0.19, 0]); }, [-0.25, 0.8, -0.2]),
        k.group(() => { for (let i = 0; i < 4; i++) k.lathe('#f4f6fb', [[0, 0], [0.07, 0], [0.09, 0.16], [0, 0.16]], [i * 0.2, 0, 0]); }, [0.35, 0.8, -0.2]),
        k.group(() => { k.box('#3a8a4a', 0.25, 0.32, 0.18, [0, 0.16, 0]); k.box('#f4f6fb', 0.22, 0.28, 0.18, [0.3, 0.14, 0]); k.box('#e8e2d2', 0.2, 0.3, 0.15, [0.58, 0.15, 0]); }, [1.2, 0.8, -0.2]),
      ];
      const P = [1500, 1000, 300, 700], labels = ['কেটলি ৳১,৫০০', 'চুলা ৳১,০০০', 'কাপ ৳৩০০', 'চা-চিনি ৳৭০০'];
      const tags = labels.map((l, i) => k.text(l, 0.22, [items[i]!.position.x + (i >= 2 ? 0.3 : 0), i % 2 ? 1.85 : 1.45, 0.1]));
      const purse = k.tile('', 1.2, 0.42, [-1.8, 1.9, 0], '#fff4c2', '#5a2a10', 0.05);
      const buyer = face(k, [0.2, 0, 0.75], '#3f8fd0', '#c48d62', '#2a1d18', 1.0); const steam = k.swarm('#ffffff', 6, 0.05, 'ball', { transparent: true, opacity: 0.6 });
      return (p, t) => {
        const c = Math.round(p * 8) * 500; let left = c, ok = true; const got = P.map((v) => { ok = ok && v <= left; if (ok) left -= v; return ok; });
        items.forEach((g, i) => { g.visible = true; g.scale.setScalar(got[i] ? 1 : 0.001); }); tags.forEach((tg, i) => { tg.set(got[i] ? labels[i]! : `${labels[i]}?`); });
        const open = got.every(Boolean); buyer.visible = open; buyer.mood(0.9); purse.set(`হাতে ৳${big(left)}`);
        for (let i = 0; i < 6; i++) { const u = (t * 0.6 + i / 6) % 1; steam.put(i, -1.0 + Math.sin(i + t) * 0.05, 1.3 + u * 0.5, -0.2, open ? 1 - u : 0); } steam.done();
      };
    },
  },

  'উৎপাদন খরচ': {
    ctl: 'কোন কোন খরচ ধরলে', ends: ['শুধু ময়দা', 'সব খরচ'], start: 0, steps: 6,
    say: (p) => { const n = Math.round(p * 5) + 1, C = [20, 35, 59, 65, 75, 100], c = C[n - 1]!; return n === 1 ? 'একটা কেক বানাতে শুধু ময়দা ধরলে খরচ ৳২০। কিন্তু এটা পুরো হিসাব নয়।' : n < 6 ? `${['', 'চিনি', 'ডিম', 'বিদ্যুৎ', 'দোকান ভাড়ার ভাগ'][n - 1]} যোগ করে খরচ ৳${num(c)}।` + (c < 80 ? ' ৳৮০-তে বেচলে এখনো লাভ মনে হচ্ছে।' : '') : 'কারিগরের মজুরিসহ আসল খরচ ৳১০০! ৳৮০-তে বেচলে আসলে প্রতি কেকে ৳২০ ক্ষতি।'; },
    goals: [
      { ask: 'সব খরচ ধরলে একটা কেকের আসল খরচ কত?', at: [0.95, 1], yes: 'কাঁচামাল, বিদ্যুৎ, ভাড়া, মজুরি মিলে ১০০। সব না ধরলে না জেনেই লোকসানে বেচা হয়।' },
      { ask: 'শুধু কাঁচামাল (ময়দা, চিনি, ডিম) ধরলে খরচ কত মনে হয়?', at: [0.35, 0.45], yes: '২০ + ১৫ + ২৪ = ৫৯। এটা সরাসরি খরচ, পরোক্ষ খরচ এখনো বাকি।' },
    ],
    build(k) {
      k.box('#6b4a2a', 3.8, 0.1, 1.3, [0, -0.05, 0]);
      const cake = k.group(() => { k.rod('#d99a5b', 0.5, 0.35, [0, 0.18, 0]); k.rod('#f6e6f0', 0.52, 0.08, [0, 0.38, 0]); k.ball('#e5484d', 0.06, [0, 0.47, 0]); }, [-1.3, 0, 0.1]);
      void cake; const C = [20, 15, 24, 6, 10, 25], N = ['ময়দা', 'চিনি', 'ডিম', 'বিদ্যুৎ', 'ভাড়া', 'মজুরি'], col = ['#f4f1df', '#ffffff', '#f6d36a', '#ffd24a', '#8fb7ff', '#e08a2a'], S = 0.022;
      let y0 = 0; const blocks = C.map((c, i) => { const h = c * S, b = k.box(col[i]!, 0.9, h - 0.01, 0.7, [0.7, y0 + h / 2, 0]); const l = k.text(`${N[i]} ৳${num(c)}`, 0.22, [1.75, 0.2 + i * 0.4, 0.3]); y0 += h; return [b, l] as const; });
      k.box(glow('#ff6b5e', 0.85), 1.4, 0.03, 0.9, [0.7, 80 * S, 0]); k.text('বিক্রয়মূল্য ৳৮০', 0.22, [-0.4, 80 * S + 0.15, 0.3], '#ffc0ae');
      const tot = k.text('', 0.3, [0.7, 2.6, 0], '#ffe08a');
      return (p) => {
        const n = Math.round(p * 5) + 1; let c = 0;
        blocks.forEach(([b, l], i) => { b.visible = l.visible = i < n; if (i < n) c += C[i]!; });
        tot.set(`খরচ ৳${num(c)}`);
      };
    },
  },

  'বিক্রয়মূল্য': {
    ctl: 'এক গ্লাস জুসের দাম', ends: ['৳২০', '৳১০০'], start: 0.1,
    say: (p) => { const P = 20 + Math.round(p * 16) * 5, b = Math.max(0, Math.round(55 - 0.6 * P)), g = (P - 20) * b; return P === 20 ? `দাম খরচের সমান ৳২০। ${num(b)}জন কিনল, কিন্তু লাভ শূন্য।` : b === 0 ? `৳${num(P)}! এত দামে কেউ কিনল না, লাভও শূন্য।` : `৳${num(P)} দামে ${num(b)}জন কিনল। প্রতি গ্লাসে লাভ ৳${num(P - 20)}, মোট লাভ ৳${big(g)}।`; },
    goals: [
      { ask: 'কোন দামে দিনের মোট লাভ সবচেয়ে বেশি?', at: [0.41, 0.465], yes: '৫৫ টাকায় ২২জন: ২২ × ৩৫ = ৭৭০। খুব কম বা খুব বেশি না, মাঝামাঝি দামেই সেরা।' },
      { ask: 'দাম এত বাড়াও যে কেউই কেনে না।', at: [0.9, 1], yes: 'ক্রেতা কতটা দিতে রাজি, সেটাও দাম ঠিক করে। বেশি দামে ক্রেতা হারায়।' },
    ],
    build(k) {
      k.box('#c9b48a', 4.4, 0.08, 1.8, [0, -0.04, 0]);
      stall(k, [-1.3, 0, -0.4], 1.3, '#57c07a'); const tag = k.tile('', 0.9, 0.38, [-1.3, 1.95, 0], '#fff4c2', '#5a2a10', 0.05);
      k.lathe(mat('#ffb347', { transparent: true, opacity: 0.85 }), [[0, 0], [0.16, 0], [0.2, 0.35], [0, 0.35]], [-1.3, 0.86, -0.4]);
      const crowd = Array.from({ length: 12 }, (_, i) => face(k, [-0.3 + (i % 6) * 0.38, 0, 0.0 + Math.floor(i / 6) * 0.45], ['#e5484d', '#3f8fd0', '#8a5cd6', '#d0457a', '#e08a2a', '#2fa08c'][i % 6]!, '#c48d62', '#2a1d18', 0.7));
      const prof = k.box('#57c07a', 0.35, 1, 0.35, [2.05, 0, -0.3]); k.text('লাভ', 0.24, [2.05, -0.12, 0.2], '#c9ffd9'); const pt = k.text('', 0.24, [2.05, 0, -0.3], '#c9ffd9');
      return (p, t) => {
        const P = 20 + Math.round(p * 16) * 5, b = Math.max(0, Math.round(55 - 0.6 * P)), g = (P - 20) * b, show = Math.ceil(b / 4);
        crowd.forEach((f, i) => { f.visible = i < show; f.mood(0.6); f.rotation.y = Math.sin(t + i) * 0.2; });
        const h = Math.max(0.02, g / 770 * 1.8); prof.scale.y = h; prof.position.y = h / 2; pt.set(`৳${big(g)}`); pt.position.y = h + 0.25; tag.set(`জুস ৳${num(P)}`);
      };
    },
  },

  'লাভ ও ক্ষতি': {
    ctl: 'সপ্তাহের কোন দিন পর্যন্ত', ends: ['প্রথম দিন', 'সপ্তম দিন'], start: 0, steps: 7,
    say: (p) => { const d = Math.round(p * 6) + 1, V = [120, -60, 80, -150, 200, 90, -30], v = V[d - 1]!, s = V.slice(0, d).reduce((a, x) => a + x, 0); return `দিন ${num(d)}: ${v >= 0 ? `লাভ ৳${num(v)}` : `ক্ষতি ৳${num(-v)}`}। এ পর্যন্ত মোট ${s >= 0 ? `লাভ ৳${num(s)}` : `ক্ষতি ৳${num(-s)}`}।` + (d === 7 ? ' কিছু দিন ক্ষতি, তবু সপ্তাহে লাভ।' : ''); },
    goals: [
      { ask: 'কোন দিন সবচেয়ে বেশি ক্ষতি হয়েছিল?', at: [0.45, 0.55], yes: 'চতুর্থ দিনে ১৫০ ক্ষতি, মোটও তখন শূন্যের নিচে। কারণ খুঁজে ঠিক করলে আবার লাভে ফেরা যায়।' },
      { ask: 'পুরো সপ্তাহ শেষে লাভ না ক্ষতি?', at: [0.95, 1], yes: 'সব দিন মিলিয়ে ২৫০ লাভ। ব্যবসার আসল ফল বোঝা যায় সব হিসাব একসাথে যোগ করলে।' },
    ],
    build(k) {
      k.box('#3a4560', 5.0, 0.06, 1.0, [0.25, -0.03, 0]); k.box(mat('#dfe6f2', { transparent: true, opacity: 0.5 }), 5.0, 0.02, 0.9, [0.25, 0.93, 0]); k.text('০', 0.22, [-2.45, 0.93, 0.3]);
      const V = [120, -60, 80, -150, 200, 90, -30], S = 0.006;
      const bars = V.map((v, i) => k.box(v >= 0 ? '#57c07a' : '#e5735a', 0.42, Math.abs(v) * S, 0.42, [-1.8 + i * 0.6, 0.93 + (v >= 0 ? 1 : -1) * Math.abs(v) * S / 2, 0]));
      const days = ['শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র']; days.forEach((d, i) => k.text(d, 0.22, [-1.8 + i * 0.6, 0.12, 0.6]));
      const run = k.box('#57c07a', 0.5, 1, 0.5, [2.4, 0.93, 0]); k.text('মোট', 0.24, [2.4, 0.12, 0.6], '#ffe08a'); k.box('#ffd24a', 0.03, 2.4, 0.6, [2.0, 1.0, 0]); const tot = k.text('', 0.3, [0, 2.6, 0], '#ffe08a');
      return (p) => {
        const d = Math.round(p * 6) + 1; let s = 0;
        bars.forEach((b, i) => { b.visible = i < d; if (i < d) s += V[i]!; });
        const h = Math.max(0.01, Math.abs(s) * S); run.scale.y = h; run.position.y = 0.93 + (s >= 0 ? h / 2 : -h / 2); run.material.color.set(s >= 0 ? '#57c07a' : '#e5735a');
        tot.set(s >= 0 ? `মোট লাভ ৳${num(s)}` : `মোট ক্ষতি ৳${num(-s)}`);
      };
    },
  },

  'মজুদ': {
    ctl: 'সকালে কত ডজন কলা আনলে', ends: ['২ ডজন', '১২ ডজন'], start: 0, steps: 11,
    say: (p) => { const s = 2 + Math.round(p * 10), sold = Math.min(s, 7), g = sold * 80 - s * 60; return s < 7 ? `${num(s)} ডজন এনে সব বিক্রি, কিন্তু ${num(7 - s)}জন ক্রেতা খালি হাতে ফিরল। লাভ ৳${num(g)}।` : s === 7 ? 'আজ চাহিদা ঠিক ৭ ডজন। সব বিক্রি, কেউ ফেরেনি। লাভ ৳১৪০, সবচেয়ে বেশি।' : `${num(s)} ডজন আনলে ${num(s - 7)} ডজন পড়ে থেকে পচে গেল। ` + (g >= 0 ? `লাভ কমে ৳${num(g)}।` : `উল্টো ক্ষতি ৳${num(-g)}!`); },
    goals: [
      { ask: 'কত ডজন আনলে লাভ সবচেয়ে বেশি?', at: [0.45, 0.55], yes: 'চাহিদা যতটা, মজুদও ততটা: ৭ ডজন। কমও না, বেশিও না।' },
      { ask: 'কত আনলে লাভ তো দূরের কথা, ক্ষতি হয়?', at: [0.8, 1], yes: 'দশ ডজন বা বেশি আনলে পচা কলার দাম লাভ খেয়ে ফেলে। বাড়তি মজুদে টাকা আটকে থাকে।' },
    ],
    build(k) {
      stall(k, [-0.4, 0, -0.4], 2.2, '#f0b429');
      const bunch = k.swarm('#f0d040', 12, 0.12, 'box'); bunch.mesh.scale.set(1.5, 0.6, 1.2);
      const away = Array.from({ length: 5 }, (_, i) => face(k, [1.35 + (i % 3) * 0.4, 0, 0.2 + Math.floor(i / 3) * 0.45], '#7b8396', '#c48d62', '#2a1d18', 0.7));
      const crowd = Array.from({ length: 7 }, (_, i) => face(k, [-1.8 + i * 0.45, 0, 0.6], ['#e5484d', '#3f8fd0', '#8a5cd6', '#d0457a', '#e08a2a', '#2fa08c', '#f0b429'][i]!, '#c48d62', '#2a1d18', 0.7));
      const g = k.text('', 0.3, [-0.4, 2.85, 0], '#ffe08a');
      return (p, t) => {
        const s = 2 + Math.round(p * 10), extra = Math.max(0, s - 7), sold = Math.min(s, 7), gg = sold * 80 - s * 60;
        for (let i = 0; i < 12; i++) { const on = i < s, rot = i >= 7 && on; bunch.put(i, (-1.35 + (i % 6) * 0.38) / 1.5, (0.9 + Math.floor(i / 6) * 0.13) / 0.6, -0.3 / 1.2, on ? 1 : 0); bunch.tint(i, rot ? '#6b4e22' : '#f0d040'); } bunch.done();
        crowd.forEach((f, i) => { f.mood(i < sold ? 0.9 : -0.6); }); away.forEach((f, i) => { f.visible = i < 7 - sold; f.mood(-0.6); f.rotation.y = Math.PI * 0.7; });
        g.set(gg >= 0 ? `লাভ ৳${num(gg)}` : `ক্ষতি ৳${num(-gg)}`); void extra; void t;
      };
    },
  },

  'ক্রেতা সেবা': {
    ctl: 'দোকানির ব্যবহার', ends: ['রুক্ষ', 'খুব আন্তরিক'], start: 0.4,
    say: (p) => { const c = Math.round(2 + 16 * Math.pow(p, 1.5)); return p < 0.2 ? `দোকানি রুক্ষ। ক্রেতারা আর ফেরে না, অন্যদেরও মানা করে। দিনে মাত্র ${num(c)}জন।` : p < 0.7 ? `ভদ্র ব্যবহার, দিনে ${num(c)}জন ক্রেতা। নাম মনে রাখলে আরও আসবে।` : `হাসিমুখে সাহায্য, ভুল হলে বদলে দেন। খুশি ক্রেতা বন্ধুদেরও আনে: দিনে ${num(c)}জন!`; },
    goals: [
      { ask: 'মুখে মুখে প্রচারে ক্রেতা অনেক বাড়াও।', at: [0.85, 1], yes: 'খুশি ক্রেতাই সবচেয়ে ভালো বিজ্ঞাপন, আর এতে কোনো টাকা লাগে না।' },
      { ask: 'রুক্ষ ব্যবহারে কী হয় দেখো।', at: [0, 0.1], yes: 'একবার হারানো ক্রেতা ফেরানো নতুন ক্রেতা পাওয়ার চেয়েও কঠিন।' },
    ],
    build(k) {
      k.box('#c9b48a', 4.4, 0.08, 1.8, [0, -0.04, 0]);
      stall(k, [-1.4, 0, -0.4], 1.3, '#d0457a'); const keeper = k.person({ shirt: '#2fa08c', scale: 0.8 }, [-1.4, 0, -0.85]);
      const crowd = mob(k, 18, 0.65);
      const talk = k.swarm('#ffffff', 6, 0.07); const cnt = k.text('', 0.3, [0.6, 1.6, 0], '#ffe08a');
      return (p, t) => {
        const c = Math.round(2 + 16 * Math.pow(p, 1.5));
        keeper.mood(lerp(-0.9, 1, p)); keeper.arms(p > 0.7 ? 0.9 + Math.sin(t * 3) * 0.1 : 0.1);
        for (let i = 0; i < 18; i++) crowd.put(i, -0.4 + (i % 6) * 0.42, -0.5 + Math.floor(i / 6) * 0.45, i < c, p < 0.2 ? '#7b8396' : ['#e5484d', '#3f8fd0', '#8a5cd6', '#d0457a', '#e08a2a', '#f0b429'][i % 6]!, Math.abs(Math.sin(t * 3 + i)) * 0.03); crowd.done();
        for (let i = 0; i < 6; i++) { const u = (t * 0.7 + i / 6) % 1; talk.put(i, 0.4 + i * 0.3, 0.75 + u * 0.3, -0.5 + (i % 3) * 0.45, p > 0.7 ? (1 - u) : 0); } talk.done();
        cnt.set(`দিনে ${num(c)}জন`);
      };
    },
  },

  'হিসাব রাখা': {
    ctl: 'কয়টা লেনদেন লিখলে', ends: ['একটাও না', 'দশটাই'], start: 0, steps: 11,
    say: (p) => { const n = Math.round(p * 10), I = [300, 250, 400, 150, 200], O = [500, 200, 150, 120, 150], s = I.slice(0, Math.min(n, 5)).reduce((a, x) => a + x, 0) - O.slice(0, Math.max(0, n - 5)).reduce((a, x) => a + x, 0); return n === 0 ? 'কিছুই লেখা নেই। আজ লাভ হলো না ক্ষতি, কেউ জানে না!' : n < 10 ? `${num(n)}টা লেখা: খাতা বলছে লাভ ৳${big(s)}। কিন্তু সব খরচ এখনো লেখা হয়নি, হিসাবটা ভুল।` : 'দশটাই লেখা। আসল লাভ ৳১৮০! না লিখলে মনে হতো ৳১,৩০০।'; },
    goals: [
      { ask: 'দিনের আসল লাভ জানতে কয়টা লিখতে হবে?', at: [0.95, 1], yes: 'সব আয় আর সব ব্যয়। একটা বাদ গেলেও হিসাব ভুল হয়।' },
      { ask: 'শুধু বিক্রিগুলো লিখলে খাতা কী বলে দেখো।', at: [0.45, 0.55], yes: 'শুধু আয় লিখলে মনে হয় বিশাল লাভ। খরচ না লিখলে ভুল সিদ্ধান্ত নেওয়া হয়।' },
    ],
    build(k) {
      k.box('#6b4a2a', 4.2, 0.1, 1.4, [0, -0.05, 0]);
      k.box('#f7f1df', 2.0, 2.4, 0.04, [-1.0, 1.25, -0.2]); k.box('#f7f1df', 2.0, 2.4, 0.04, [1.05, 1.25, -0.2]);
      k.text('আয়', 0.26, [-1.0, 2.65, -0.1], '#c9ffd9'); k.text('ব্যয়', 0.26, [1.05, 2.65, -0.1], '#ffc0ae');
      const I = ['চা ৳৩০০', 'শিঙাড়া ৳২৫০', 'পুরি ৳৪০০', 'বিস্কুট ৳১৫০', 'পানি ৳২০০'], O = ['মালামাল ৳৫০০', 'ভাড়া ৳২০০', 'গ্যাস ৳১৫০', 'বিদ্যুৎ ৳১২০', 'মজুরি ৳১৫০'];
      const L = I.map((s, i) => k.tile(s, 1.6, 0.32, [-1.0, 2.15 - i * 0.42, -0.16], '#f7f1df', '#1d5a2a', 0.02));
      const R = O.map((s, i) => k.tile(s, 1.6, 0.32, [1.05, 2.15 - i * 0.42, -0.16], '#f7f1df', '#7a1f1f', 0.02));
      const q = [...L, ...R].map((tl) => k.text('?', 0.3, [tl.position.x, tl.position.y, 0], '#b9c3d6', null));
      const res = k.tile('', 1.9, 0.45, [0, 0.2, 0.6], '#fff4c2', '#5a2a10', 0.05);
      return (p) => {
        const n = Math.round(p * 10); [...L, ...R].forEach((tl, i) => { tl.visible = i < n; q[i]!.visible = i >= n; });
        const s = [300, 250, 400, 150, 200].slice(0, Math.min(n, 5)).reduce((a, x) => a + x, 0) - [500, 200, 150, 120, 150].slice(0, Math.max(0, n - 5)).reduce((a, x) => a + x, 0);
        res.set(n ? `খাতার লাভ ৳${big(s)}` : 'লাভ? অজানা');
      };
    },
  },
};
export default scenes;
void clamp;
