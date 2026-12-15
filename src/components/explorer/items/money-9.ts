/** টাকার নিরাপত্তা ও নীতি: spotting traps from the safe side, and the honest uses of money. */
import { type CategoryScenes, clamp, lerp, pick, num, mat, glow } from './kit';
import { coins, face, stall, marks, phone, balance, house, boat, sack, jar, big, GOLD } from './money-parts';

const SHIRTS = ['#e5484d', '#3f8fd0', '#8a5cd6', '#d0457a', '#e08a2a', '#2fa08c', '#f0b429'];
const JOIN = [0, 10, 10, 20, 30, 40, 50, 30, 10, 0];
const ponzi = (m: number) => { let inv = 0, paid = 0, pay = 0; for (let i = 1; i <= Math.min(m, 8); i++) { pay = inv * 1000; paid += pay; inv += JOIN[i]!; } return { inv, paid, pay }; };
const shop = (w: number) => { let H = 0, C = 0, hc = 0, cc = 0; for (let i = 1; i <= w; i++) { hc = 20 + 3 * (i - 1); cc = i <= 3 ? 30 : Math.max(4, 30 - 8 * (i - 3)); H += hc * 10; C += cc * 15; } return { H, C, hc, cc }; };

const scenes: CategoryScenes = {
  'প্রতারণা ও স্ক্যাম': {
    ctl: 'পাঠানোর আগে কতটা ভাবলে', ends: ['একটুও না', 'বড়দের জিজ্ঞেস'], start: 0.25, steps: 5,
    say: (p) => pick(p, [
      'ফোন: "লটারি জিতেছ! ১০ মিনিটে ৳২,০০০ ফি পাঠাও।" না ভেবে পাঠালে, ৳২,০০০ গেল, পুরস্কার নেই।',
      'থামলে, ভাবলে: লটারির টিকিটই তো কাটোনি! প্রথম বিপদ-চিহ্ন।',
      'দ্বিতীয় চিহ্ন: পুরস্কার দিতে আগে টাকা চায়। আসল পুরস্কারে টাকা লাগে না।',
      'তৃতীয় চিহ্ন: "১০ মিনিটে!" তাড়া দেয় যাতে তুমি ভাবার সময় না পাও।',
      'বড়দের জানালে, নম্বরটা ব্লক। চারটা চিহ্নই ধরা পড়ল, টাকা নিরাপদ।',
    ]),
    goals: [
      { ask: 'চারটা বিপদ-চিহ্নই খুঁজে টাকা বাঁচাও।', at: [0.9, 1], yes: 'অবিশ্বাস্য প্রস্তাব, আগে টাকা চাওয়া, তাড়া দেওয়া: এগুলোই প্রতারণার চেনা লক্ষণ।' },
      { ask: 'তাড়াহুড়ায় পাঠালে কী হয় দেখো।', at: [0, 0.1], yes: 'প্রতারক ঠিক এটাই চায়: ভাবার আগেই টাকা। থামো, ভাবো, জিজ্ঞেস করো।' },
    ],
    build(k) {
      k.box('#5b6a86', 4.4, 0.08, 1.6, [0, -0.04, 0]);
      const ph = phone(k, [-1.6, 0.9, 0], '#222a38', '#ffe0d6', 1.2); ph.screen.set('লটারি জিতেছ!');
      const kid = face(k, [-0.5, 0, 0.3], '#2fa08c', '#c48d62', '#2a1d18', 1.1);
      const flags = ['টিকিট কাটিনি', 'আগে টাকা চায়', 'তাড়া দেয়', 'বড়দের জানাও'].map((s, i) => k.tile(s, 1.3, 0.34, [1.3, 2.1 - i * 0.45, 0], i === 3 ? '#c9ffd9' : '#ffd6d0', '#5a1010', 0.04));
      const cash = coins(k, 8, 0.1, GOLD); const m = marks(k, [-0.5, 1.7, 0.3], 0.5);
      return (p, t) => {
        const s = Math.round(p * 4);
        flags.forEach((f, i) => { f.visible = i < s; });
        const u = (t * 0.6) % 1; for (let i = 0; i < 8; i++) cash.put(i, s === 0 ? lerp(-0.3, -1.6, u) + (i % 2) * 0.1 : -0.2 + (i % 2) * 0.22, s === 0 ? 0.5 + Math.sin(u * Math.PI) * 0.6 + i * 0.03 : 0.05 + Math.floor(i / 2) * 0.06, 0.5, s === 0 && u > 0.9 ? 0 : 1); cash.done();
        kid.mood(s === 0 ? -0.8 : s === 4 ? 1 : 0.2); m.yes.visible = s === 4; m.no.visible = s === 0; ph.rotation.z = s === 0 ? Math.sin(t * 20) * 0.03 : 0;
      };
    },
  },

  'সহজে বড়লোক হওয়ার ফাঁদ': {
    ctl: 'কত স্তর নিচে নামল', ends: ['শুরু', 'ষষ্ঠ স্তর'], start: 0.17, steps: 7,
    say: (p) => { const L = Math.round(p * 6), need = Math.pow(6, L), tot = (Math.pow(6, L + 1) - 1) / 5; return L === 0 ? '"৳১,০০০ দাও, ৬জনকে আনো, বড়লোক হও!" সব টাকা আসে নতুনদের কাছ থেকে।' : L < 6 ? `স্তর ${num(L)}: নতুন লাগবে ${big(need)}জন, এ পর্যন্ত মোট ${big(tot)}জন। শহরে মানুষ মাত্র ১০,০০০।` : 'স্তর ৬-এ লাগত ৪৬,৬৫৬জন, শহরে নেই! নতুন টাকা বন্ধ, ফাঁদ ভেঙে পড়ল। নিচের ৭,৭৭৬জনের, মানে বেশিরভাগের টাকা গেল।'; },
    goals: [
      { ask: 'নতুন মানুষ ফুরিয়ে গেলে কী হয় দেখো।', at: [0.92, 1], yes: 'এমন পিরামিড ভাঙবেই। ওপরের অল্প কজন লাভ পায়, বেশিরভাগ হারায়।' },
      { ask: 'কোন স্তরে শহরের প্রায় সবাই ঢুকে গেছে?', at: [0.8, 0.87], yes: 'পঞ্চম স্তরে মোট ৯,৩৩১জন। মাত্র পাঁচ ধাপে প্রায় পুরো শহর!' },
    ],
    build(k) {
      k.box('#5b6a86', 4.6, 0.08, 1.4, [0, -0.04, 0]);
      const rows = [1, 6, 12, 18, 24, 30, 36], ppl = k.swarm('#ffffff', 127, 0.07);
      const labs = rows.map((_, L) => k.text('', 0.22, [2.0, 2.6 - L * 0.4, 0], '#dfe6f2'));
      const town = k.box('#3f8fd0', 0.3, 1, 0.3, [-2.1, 0, 0.3]); k.box(mat('#bfe0ff', { transparent: true, opacity: 0.25 }), 0.34, 2.0, 0.34, [-2.1, 1.0, 0.3]); k.text('শহর', 0.22, [-2.1, 2.25, 0.3], '#dfe6f2');
      const crack = k.box(glow('#ff6b5e', 0.9), 3.0, 0.04, 0.3, [0, 0.35, 0.1]);
      return (p, t) => {
        const L = Math.round(p * 6), tot = Math.min(10000, (Math.pow(6, Math.min(L, 5) + 1) - 1) / 5), fall = L === 6;
        let j = 0; rows.forEach((n, r) => { for (let i = 0; i < n; i++, j++) { const on = r <= L, x = (i - (n - 1) / 2) * 0.1, y = 2.6 - r * 0.4 - (fall && r >= 4 ? Math.min(0.3, (t % 2) * 0.3) : 0); ppl.put(j, x, y, 0, on ? 1 : 0); ppl.tint(j, fall && r >= 5 ? '#e5735a' : r === 0 ? '#ffd24a' : SHIRTS[r % 7]!); } });
        ppl.done(); labs.forEach((l, r) => { l.visible = r <= L; l.set(r === 6 ? '৪৬,৬৫৬? নেই!' : `${big(Math.pow(6, r))}জন`); });
        const h = tot / 10000 * 2.0; town.scale.y = Math.max(0.01, h); town.position.y = h / 2; crack.visible = fall;
      };
    },
  },

  'অনলাইন প্রতারণা': {
    ctl: 'মেসেজটা পেয়ে কী করলে', ends: ['লিংকে পিন দিলে', 'ব্যাংকে যাচাই'], start: 0.5, steps: 3,
    say: (p) => pick(p, [
      '"হিসাব বন্ধ হবে! লিংকে পিন দিন।" পিন দিলে, ভুয়া সাইট থেকে প্রতারক হিসাবের ৳৮,০০০ তুলে নিল।',
      'মেসেজ মুছে দিলে, লিংকে চাপোনি। টাকা নিরাপদ। আসল ব্যাংক কখনো মেসেজে পিন চায় না।',
      'কার্ডের পেছনের আসল নম্বরে ফোন করলে। ব্যাংক বলল মেসেজটা ভুয়া, অন্যদেরও সতর্ক করল।',
    ]),
    goals: [
      { ask: 'সবচেয়ে নিরাপদ আর কাজের পথ বেছে নাও।', at: [0.9, 1], yes: 'নিজে আসল নম্বরে যাচাই করো, মেসেজের লিংক বা নম্বরে নয়।' },
      { ask: 'লিংকে পিন দিলে কী হয় দেখো।', at: [0, 0.1], yes: 'ভুয়া সাইট দেখতে আসলের মতো, কিন্তু পিন যায় প্রতারকের হাতে।' },
    ],
    build(k) {
      k.box('#5b6a86', 4.4, 0.08, 1.6, [0, -0.04, 0]);
      const ph = phone(k, [-1.2, 1.0, 0], '#222a38', '#e9f4ff', 1.4);
      const bank = k.group(() => { k.box('#e8e2d2', 0.9, 0.7, 0.6, [0, 0.35, 0]); k.cone('#e8e2d2', 0.6, 0.35, [0, 0.88, 0], [0, Math.PI / 4, 0]); }, [1.5, 0, -0.4]);
      void bank; const thief = k.person({ shirt: '#2a2430', scale: 0.8 }, [0.6, 0, 0.3], -0.4);
      const mask = k.box('#1b1f29', 0.3, 0.08, 0.05, [0.6, 1.25, 0.45]); const cash = coins(k, 8, 0.09, GOLD);
      const shield = k.group(() => { k.shape('#57c07a', [[0, 0.4], [0.3, 0.3], [0.28, -0.1], [0, -0.35], [-0.28, -0.1], [-0.3, 0.3]], 0.06); }, [-1.2, 2.3, 0]);
      const callLine = k.swarm('#ffd24a', 8, 0.05, 'ball', { emissive: true }); const warn = k.text('সাবধান! ভুয়া মেসেজ', 0.24, [1.5, 1.6, -0.2], '#ffe08a');
      return (p, t) => {
        const c = Math.round(p * 2);
        ph.screen.set(c === 0 ? 'পিন: ••••' : c === 1 ? 'মুছে ফেলা হলো' : 'ব্যাংকে ফোন...');
        thief.visible = mask.visible = c === 0; thief.mood(0.9); shield.visible = c > 0; warn.visible = c === 2;
        for (let i = 0; i < 8; i++) { const u = (t * 0.5 + i / 8) % 1; cash.put(i, c === 0 ? lerp(-1.0, 0.6, u) : -1.9 + (i % 2) * 0.2, c === 0 ? 0.4 + Math.sin(u * Math.PI) * 0.4 : 0.05 + Math.floor(i / 2) * 0.06, c === 0 ? 0.3 : 0.4, 1, c !== 0); } cash.done();
        for (let i = 0; i < 8; i++) { const u = (t * 0.8 + i / 8) % 1; callLine.put(i, lerp(-1.0, 1.3, u), 1.2 + Math.sin(u * Math.PI) * 0.4, -0.2, c === 2 ? 1 : 0); } callLine.done();
      };
    },
  },

  'পিন গোপন রাখা': {
    ctl: 'কোন পিন বেছে নিলে', ends: ['১২৩৪', 'এলোমেলো গোপন'], start: 0, steps: 4,
    say: (p) => pick(p, [
      'পিন ১২৩৪? চোরের তালিকায় এটাই প্রথম। প্রথম চেষ্টাতেই হিসাব খুলে গেল!',
      'জন্মসাল দিলে? যে তোমাকে চেনে সে আন্দাজ করে, দ্বিতীয় চেষ্টায় খুলল।',
      'মোবাইল নম্বরের শেষ চার সংখ্যা? বন্ধুরাও জানে, তৃতীয় চেষ্টায় খুলল।',
      'এলোমেলো সংখ্যা যা শুধু তুমি জানো, কাউকে বলোনি। তিনবার ভুলে কার্ড বন্ধ, চোর ব্যর্থ!',
    ]),
    goals: [
      { ask: 'এমন পিন বাছো যা চোর তিন চেষ্টাতেও পারে না।', at: [0.9, 1], yes: 'কঠিন কিন্তু তোমার মনে রাখা সহজ, আর কাউকে না বলা: পরিবারকেও না।' },
      { ask: 'কোন পিন চোর প্রথম চেষ্টাতেই ধরে?', at: [0, 0.1], yes: 'সহজ ধারাবাহিক সংখ্যা সবার আগে আন্দাজ হয়।' },
    ],
    build(k) {
      k.box('#5b6a86', 4.4, 0.08, 1.6, [0, -0.04, 0]);
      const vault = k.group(() => { k.box('#7b8396', 1.2, 1.4, 0.4, [0, 0.7, 0]); k.disc(mat('#c9ced8', { metalness: 0.5 }), 0.3, [0, 0.8, 0.21], [0, 0, 0]); }, [1.3, 0, -0.3]);
      const door = k.box('#9aa3b5', 1.1, 1.3, 0.06, [1.3, 0.7, -0.08]); const gold = coins(k, 6, 0.1, GOLD);
      const thief = k.person({ shirt: '#2a2430', scale: 0.8 }, [-1.3, 0, 0.2], 0.5);
      const tries = [0, 1, 2].map((i) => k.tile('', 1.2, 0.34, [-0.1, 2.2 - i * 0.42, 0], '#fdf6e3', '#1d2433', 0.04));
      const lock = k.text('কার্ড বন্ধ', 0.26, [1.3, 1.85, 0], '#c9ffd9'); void vault;
      const G = [['১২৩৪'], ['১১১১', '২০১৪'], ['১২৩৪', '২০১৪', '৫৬৭৮'], ['১২৩৪', '২০১৪', '৫৬৭৮']];
      return (p, t) => {
        const c = Math.round(p * 3), g = G[c]!, open = c < 3;
        tries.forEach((tl, i) => { tl.visible = i < g.length; tl.set(`চেষ্টা ${num(i + 1)}: ${g[i] ?? ''}`); ((tl.children[0] as unknown) as { material: { color: { set(c: string): void } } }).material.color.set(open && i === g.length - 1 ? '#ffd6d0' : '#fdf6e3'); });
        door.rotation.y = open ? -1.2 : 0; door.position.x = open ? 0.85 : 1.3; door.position.z = open ? 0.2 : -0.08;
        for (let i = 0; i < 6; i++) gold.put(i, open ? lerp(1.1, -1.0, (t * 0.4 + i / 6) % 1) : 1.2 + (i % 3) * 0.12, open ? 0.5 : 0.25 + Math.floor(i / 3) * 0.06, 0.2, 1, !open); gold.done();
        thief.mood(open ? 0.9 : -0.8); lock.visible = !open;
      };
    },
  },

  'ভুয়া বিনিয়োগ': {
    ctl: 'কত মাস পেরোল', ends: ['শুরু', 'নবম মাস'], start: 0, steps: 10,
    say: (p) => { const m = Math.round(p * 9), s = ponzi(m); return m === 0 ? '"মাসে ১০% লাভ!" সরকারি নিবন্ধন নেই, কী ব্যবসা তাও অস্পষ্ট। প্রথম বিপদ-চিহ্ন।' : m < 9 ? `${num(m)} মাস: ${num(s.inv)}জন জমা দিল ৳${big(s.inv * 10000)}। পুরোনোদের "লাভ" যাচ্ছে নতুনদের টাকা থেকেই।` : 'নতুন কেউ আসছে না, অফিসে তালা! ২০০জন জমা দিল ৳২০,০০,০০০, সবাই মিলে ফেরত পেল মাত্র ৳৬,০০,০০০।'; },
    goals: [
      { ask: 'শুরুতে সত্যিই "লাভ" দিচ্ছে, দেখো।', at: [0.2, 0.45], yes: 'প্রথমদের লাভ দেখিয়ে বিশ্বাস জেতে। কিন্তু সেটা নতুনদের জমার টাকা।' },
      { ask: 'নতুন টাকা বন্ধ হলে কী হয়?', at: [0.95, 1], yes: 'আসল ব্যবসা নেই, তাই নতুন জমা থামতেই সব শেষ। প্রথম দিকের সদস্যরাও জমার চেয়ে কম ফেরত পায়।' },
    ],
    build(k) {
      k.box('#5b6a86', 4.6, 0.08, 1.6, [0, -0.04, 0]);
      const office = k.group(() => { k.box('#f0e6d0', 1.2, 1.1, 0.7, [0, 0.55, 0]); k.box('#ffd24a', 1.3, 0.3, 0.04, [0, 1.3, 0.36]); }, [0, 0, -0.5]);
      void office; const sign = k.text('১০% লাভ!', 0.24, [0, 1.3, -0.1], '#5a2a10'); const shut = k.box('#7b8396', 1.0, 0.9, 0.05, [0, 0.45, -0.13]);
      const ppl = k.swarm('#3f8fd0', 40, 0.07); const inflow = coins(k, 8, 0.07, GOLD), out = coins(k, 8, 0.07, '#57c07a');
      const jarG = jar(k, [1.6, 0, -0.3], 0.3, 1.0); void jarG; const lvl = k.rod(GOLD, 0.26, 1, [1.6, 0.05, -0.3]); k.text('জমা', 0.22, [1.6, 1.4, -0.3], '#ffe08a');
      const run = k.text('উধাও!', 0.3, [0, 2.0, 0], '#ffc0ae');
      return (p, t) => {
        const m = Math.round(p * 9), s = ponzi(m), gone = m >= 9, pool = (s.inv * 10000 * 0.8 - s.paid) / 1200000;
        for (let i = 0; i < 40; i++) ppl.put(i, -2.1 + (i % 8) * 0.17, 0.08, -0.6 + Math.floor(i / 8) * 0.3, i < s.inv / 5 ? 1 : 0); ppl.done();
        for (let i = 0; i < 8; i++) { const u = (t * 0.6 + i / 8) % 1; inflow.put(i, lerp(-1.0, -0.2, u), 0.5 + Math.sin(u * Math.PI) * 0.3, 0.2, m > 0 && !gone && JOIN[m]! > 0 ? 1 : 0, false); out.put(i, lerp(-0.2, -1.0, u), 0.3 + Math.sin(u * Math.PI) * 0.2, 0.5, m > 1 && !gone ? 1 : 0, false); }
        inflow.done(); out.done(); const h = gone ? 0.01 : clamp(pool, 0.01, 1) * 0.9; lvl.scale.y = h; lvl.position.y = 0.05 + h / 2;
        shut.visible = run.visible = gone; sign.visible = !gone;
      };
    },
  },

  'সৎ ব্যবসা': {
    ctl: 'কত সপ্তাহ পেরোল', ends: ['প্রথম', '১২ সপ্তাহ'], start: 0, steps: 12,
    say: (p) => { const w = 1 + Math.round(p * 11), s = shop(w); return w <= 3 ? `সপ্তাহ ${num(w)}: বাঁ দোকান পচা মিশিয়ে বেশি লাভ করছে (মোট ৳${big(s.C)})। সৎ দোকান: ৳${big(s.H)}।` : `সপ্তাহ ${num(w)}: অসততা ধরা পড়েছে, ক্রেতা ${num(s.cc)}জন। সৎ দোকানে ক্রেতা বেড়ে ${num(s.hc)}জন। মোট: সৎ ৳${big(s.H)}, অসৎ ৳${big(s.C)}।`; },
    goals: [
      { ask: 'সৎ দোকানের মোট আয় কবে অসৎ দোকানকে ছাড়ায়?', at: [0.62, 1], yes: 'অষ্টম সপ্তাহে। শুরুতে অসততায় বেশি আসে, কিন্তু বিশ্বাসই টিকে থাকে।' },
      { ask: 'অসততা ধরা পড়ার সপ্তাহটা খোঁজো।', at: [0.25, 0.3], yes: 'চতুর্থ সপ্তাহে ক্রেতারা টের পেল, আর ফিরল না। ভাঙা আস্থা ফেরানো কঠিন।' },
    ],
    build(k) {
      k.box('#c9b48a', 4.6, 0.08, 1.8, [0, -0.04, 0]);
      stall(k, [-1.3, 0, -0.5], 1.4, '#7b8396'); stall(k, [1.3, 0, -0.5], 1.4, '#57c07a');
      const ownerC = face(k, [-1.3, 0, -0.9], '#2a2430', '#c48d62', '#2a1d18', 1.0), ownerH = face(k, [1.3, 0, -0.9], '#2fa08c', '#c48d62', '#2a1d18', 1.0);
      const cust = k.swarm('#e08a2a', 60, 0.08); const bc = k.box('#e5735a', 0.3, 1, 0.3, [-2.25, 0, 0.6]), bh = k.box('#57c07a', 0.3, 1, 0.3, [2.25, 0, 0.6]);
      const tc = k.text('', 0.22, [-2.25, 0, 0.6], '#ffc0ae'), th = k.text('', 0.22, [2.25, 0, 0.6], '#c9ffd9'); const caught = k.text('ধরা পড়ল!', 0.26, [-1.3, 2.7, -0.4], '#ffc0ae');
      return (p, t) => {
        const w = 1 + Math.round(p * 11), s = shop(w), S = 1.8 / 4400;
        for (let i = 0; i < 60; i++) { const left = i < 30, k2 = left ? i : i - 30, n = left ? s.cc : s.hc; cust.put(i, (left ? -1.3 : 1.3) - 0.7 + (k2 % 6) * 0.28, 0.08 + Math.abs(Math.sin(t * 3 + i)) * 0.02, 0.1 + Math.floor(k2 / 6) * 0.22, k2 < n / 2 ? 1 : 0); } cust.done();
        bc.scale.y = s.C * S; bc.position.y = s.C * S / 2; bh.scale.y = s.H * S; bh.position.y = s.H * S / 2;
        tc.set(`৳${big(s.C)}`); tc.position.y = s.C * S + 0.25; th.set(`৳${big(s.H)}`); th.position.y = s.H * S + 0.25;
        caught.visible = w >= 4; ownerC.mood(w < 4 ? 0.8 : -0.7); ownerH.mood(0.3 + w / 20);
      };
    },
  },

  'ওজনে ঠকানো': {
    ctl: 'কাপ থেকে কত চাল যোগ', ends: ['০ গ্রাম', '২০০ গ্রাম'], start: 0, steps: 21,
    say: (p) => { const g = Math.round(p * 20) * 10, d = 900 + g - 1000; return g === 0 ? '"এক কেজি" চাল কিনে বাজারের সরকারি বাটখারায় মাপলে, পাল্লা বাটখারার দিকে নামল। কম দিয়েছে!' : d < 0 ? `${num(g)} গ্রাম যোগ করলে, এখনো ${num(-d)} গ্রাম কম।` : d === 0 ? 'ঠিক ১০০ গ্রাম যোগ করতেই পাল্লা সমান! দোকানি ১০০ গ্রাম কম দিয়েছিল, কেজি ৳৬০ হলে ৳৬ ঠকেছ।' : `${num(g)} গ্রাম যোগে চালের দিক ভারী, ${num(d)} গ্রাম বেশি হয়ে গেল।`; },
    goals: [
      { ask: 'পাল্লা সমান করে বের করো কত কম দিয়েছিল।', at: [0.48, 0.52], yes: '১০০ গ্রাম কম। মানসম্মত বাটখারায় যাচাই করাই ক্রেতার অধিকার।' },
      { ask: 'অর্ধেক ঘাটতি পূরণ হলে পাল্লা কেমন থাকে?', at: [0.23, 0.27], yes: '৫০ গ্রাম যোগে এখনো ৫০ গ্রাম কম, পাল্লা বাটখারার দিকে একটু নামানো।' },
    ],
    build(k) {
      k.box('#6b4a2a', 3.6, 0.1, 1.4, [0, -0.05, 0]);
      const b = balance(k, [0, 0, 0], 1.1);
      const rice = k.group(() => { k.lathe('#f4f1df', [[0, 0], [0.35, 0], [0.25, 0.25], [0, 0.32]]); }); b.left.add(rice);
      const wt = k.group(() => { k.lathe(mat('#7b8396', { metalness: 0.6, roughness: 0.3 }), [[0, 0], [0.22, 0], [0.2, 0.3], [0.08, 0.34], [0.08, 0.42], [0, 0.42]]); k.text('১ কেজি', 0.2, [0, 0.65, 0.1], '#ffffff'); }); b.right.add(wt);
      const cup = k.group(() => { k.lathe('#e08a2a', [[0, 0], [0.15, 0], [0.18, 0.25], [0, 0.25]]); }, [-1.6, 0.0, 0.3]);
      const pour = k.swarm('#f4f1df', 10, 0.03); const read = k.tile('', 1.5, 0.36, [0, 2.4, 0], '#fff4c2', '#5a2a10', 0.04);
      return (p, t) => {
        const g = Math.round(p * 20) * 10, d = 900 + g - 1000;
        b.tilt(clamp(d / 100, -1, 1) * 0.22); rice.scale.setScalar(0.8 + g / 1000);
        for (let i = 0; i < 10; i++) { const u = (t * 1.5 + i / 10) % 1; pour.put(i, lerp(-1.5, -1.1, u), 0.4 + Math.sin(u * Math.PI) * 0.25, 0.2, g > 0 ? 1 : 0); } pour.done(); cup.rotation.z = g > 0 ? -0.6 : 0;
        read.set(d < 0 ? `${num(-d)} গ্রাম কম` : d === 0 ? 'ঠিক সমান!' : `${num(d)} গ্রাম বেশি`);
      };
    },
  },

  'দান ও জাকাত': {
    ctl: 'বছর জুড়ে কত সঞ্চয়', ends: ['৳০', '৳৪,০০,০০০'], start: 0.5, steps: 9,
    say: (p) => { const s = Math.round(p * 8) * 50000, z = s >= 100000 ? s * 0.025 : 0; return s < 100000 ? `সঞ্চয় ৳${big(s)}। ধরো নিসাব ৳১,০০,০০০ (আসলটা সোনা-রুপার দামে ঠিক হয়)। এর নিচে জাকাত ফরজ নয়।` : `সঞ্চয় ৳${big(s)}, পুরো এক বছর হাতে। এর ২.৫% জাকাত: ৳${big(z)}। ${num(z / 2500)}টা পরিবার পেল ৳২,৫০০ করে।`; },
    goals: [
      { ask: 'জাকাতে ঠিক চারটা পরিবারকে সাহায্য করো।', at: [0.95, 1], yes: '৪,০০,০০০ × ২.৫% = ১০,০০০, চার পরিবারে ২,৫০০ করে।' },
      { ask: 'এমন সঞ্চয় যেখানে জাকাত লাগে না।', at: [0, 0.2], yes: 'নিসাবের নিচে জাকাত ফরজ নয়। তবে দান যে কেউ, যেকোনো পরিমাণে করতে পারে।' },
    ],
    build(k) {
      k.box('#9aa87a', 4.6, 0.08, 1.8, [0, -0.04, 0]);
      const save = coins(k, 40, 0.12, GOLD); const give = coins(k, 4, 0.12, '#57c07a');
      const fam = [0, 1, 2, 3].map((i) => house(k, [0.6 + i * 0.6, 0, -0.5], ['#f1d9a8', '#d9e8c4', '#e8d2c4', '#c4d8e8'][i]!, '#7a5034', 0.5));
      const ppl = fam.map((h, i) => face(k, [h.position.x, 0, 0.1], SHIRTS[i + 1]!, '#c48d62', '#2a1d18', 0.7));
      const line = k.box(glow('#ff6b5e', 0.8), 0.9, 0.03, 0.9, [-1.4, 0, 0]); k.text('নিসাব', 0.22, [-2.2, 0, 0.4], '#ffc0ae');
      const tot = k.text('', 0.28, [-1.4, 2.6, 0], '#ffe08a');
      return (p, t) => {
        const s = Math.round(p * 8) * 50000, z = s >= 100000 ? s * 0.025 : 0, nf = z / 2500;
        for (let i = 0; i < 40; i++) save.put(i, -1.6 + (i % 2) * 0.3 + (Math.floor(i / 20)) * 0.0, 0.06 + Math.floor((i % 20) / 2) * 0.07 + Math.floor(i / 20) * 0.7, (i % 2) * 0.0, i < s / 10000 ? 1 : 0); save.done();
        line.position.y = 0.06 + 5 * 0.07 - 0.03; line.position.x = -1.45;
        for (let i = 0; i < 4; i++) { const u = (t * 0.4 + i * 0.25) % 1, f = fam[i]!.position; give.put(i, lerp(-1.4, f.x, u), 0.6 + Math.sin(u * Math.PI) * 0.6, lerp(0, 0.1, u), i < nf ? 1 : 0, false); } give.done();
        ppl.forEach((f, i) => f.mood(i < nf ? 0.9 : -0.2)); tot.set(z ? `জাকাত ৳${big(z)}` : `৳${big(s)}`);
      };
    },
  },

  'অন্যকে সাহায্য': {
    ctl: 'বন্যার ত্রাণে কী পাঠালে', ends: ['ভারী কম্বল', 'খাবার ও পানি'], start: 0, steps: 3,
    say: (p) => pick(p, [
      'গরমের বন্যায় ভারী কম্বল পাঠালে। দশ পরিবারের মাত্র একটার কাজে লাগল।',
      'অনেক চকলেট পাঠালে। শিশুরা খুশি, কিন্তু পেট ভরে না। কাজে লাগল দুই পরিবারের।',
      'চাল-ডাল, খাবার পানি আর স্যালাইন! যা দরকার তাই পেল দশটা পরিবারই।',
    ]),
    goals: [
      { ask: 'এমন ত্রাণ পাঠাও যা সত্যিই দরকারে লাগে।', at: [0.9, 1], yes: 'সাহায্যের আগে জানো মানুষের আসল দরকার কী। তবেই সদিচ্ছা কাজে লাগে।' },
      { ask: 'ভুল জিনিস পাঠালে কী হয় দেখো।', at: [0, 0.1], yes: 'টাকা খরচ হলো, ভালো উদ্দেশ্যও ছিল, কিন্তু উপকার হলো সামান্য।' },
    ],
    build(k) {
      k.plane(mat('#6f8fa8'), 4.8, 2.0, [0, 0.12, 0], [-Math.PI / 2, 0, 0]); k.box('#4a3a2a', 4.8, 0.08, 2.0, [0, -0.04, 0]);
      const homes = Array.from({ length: 5 }, (_, i) => { const h = house(k, [-1.8 + i * 0.9, 0.3, -0.6], '#f1d9a8', '#7a5034', 0.5); for (const dx of [-0.2, 0.2]) k.rod('#6b4a2a', 0.03, 0.35, [-1.8 + i * 0.9 + dx, 0.17, -0.6]); return h; });
      void homes; const ppl = Array.from({ length: 10 }, (_, i) => face(k, [-2.0 + (i % 5) * 0.9 + (i > 4 ? 0.4 : 0), 0.3, -0.25], SHIRTS[i % 7]!, '#c48d62', '#2a1d18', 0.55));
      const b = boat(k, [0, 0.1, 0.55], '#c0563b'); b.scale.setScalar(0.9);
      const loads = [
        k.group(() => { for (let i = 0; i < 3; i++) k.box('#8a5cd6', 0.35, 0.15, 0.25, [i * 0.38 - 0.38, 0.08, 0]); }),
        k.group(() => { for (let i = 0; i < 6; i++) k.box(SHIRTS[i]!, 0.15, 0.06, 0.1, [(i % 3) * 0.2 - 0.2, 0.04 + Math.floor(i / 3) * 0.07, 0]); }),
        k.group(() => { sack(k, [-0.35, 0, 0], '#e6d3a3', 0.5); for (let i = 0; i < 3; i++) k.rod(mat('#bfe0ff', { transparent: true, opacity: 0.8 }), 0.06, 0.3, [0.05 + i * 0.15, 0.15, 0]); k.box('#f4f6fb', 0.2, 0.15, 0.15, [0.55, 0.08, 0]); }),
      ];
      const cnt = k.text('', 0.28, [0, 2.0, 0], '#ffe08a'); const got = k.swarm('#57c07a', 10, 0.14, 'box');
      return (p, t) => {
        const c = Math.round(p * 2), n = [1, 2, 10][c]!;
        ppl.forEach((f, i) => got.put(i, f.position.x + 0.22, 0.45, f.position.z + 0.15, i < n ? 1 : 0)); got.done();
        loads.forEach((g, i) => { g.visible = i === c; g.position.set(b.position.x, 0.35, 0.55); g.scale.setScalar(1.6); });
        b.position.x = Math.sin(t * 0.5) * 0.6; ppl.forEach((f, i) => f.mood(i < n ? 0.9 : -0.6));
        cnt.set(`উপকার পেল ${num(n)}টা পরিবার`);
      };
    },
  },
};
export default scenes;
