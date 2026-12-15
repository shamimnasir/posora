/** দায়িত্ব ও অভ্যাস: eight everyday habits, each one paying off where you can see it. */
import { type CategoryScenes, type V3, clamp, lerp, ramp, num, mat, glow, mixc } from './kit';
import { kid, adult, arm, fold, stride, sit, room, outside, windowPane, door, table, chair, shelf, tree, bush, bubble, thought, mark, puffs, inside } from './social-parts';

const scenes: CategoryScenes = {
  'সময় মানা': {
    ctl: 'কখন বাসা থেকে বের হলো', ends: ['সময়মতো', 'অনেক দেরিতে'], start: 0.85,
    say: (p) => p < 0.3 ? 'ঠিক সময়ে বের হলো! বন্ধুরা হাসিমুখে, বাস সময়মতো স্কুলে রওনা।'
      : p < 0.65 ? 'একটু দেরি। সবাই ঘড়ি দেখছে, বাস দাঁড়িয়ে অপেক্ষা করছে।'
      : 'অনেক দেরি! বাস আর অপেক্ষা করতে পারল না। অন্যদের সময়ও নষ্ট হলো।',
    goals: [{ ask: 'এমন সময়ে বের হও যাতে কাউকে অপেক্ষা করতে না হয়।', at: [0, 0.25], yes: 'সময় মানলে নিজের কাজ ঠিক থাকে, অন্যদের সময়কেও সম্মান করা হয়।' }],
    build(k) {
      outside(k, '#b9b1a0', '#cfe8f5');
      k.box('#e9c46a', 1.4, 1.7, 0.5, [-1.35, 0.85, -0.7]); const d = door(k, [-1.35, 0, -0.44], '#7a4a28', 0.5, 1.2);
      const clockT = k.tile('', 0.7, 0.3, [-1.35, 1.95, -0.44], '#ffffff', '#1d2433', 0.04);
      const bus = k.group(() => { k.box('#f2c94c', 1.4, 0.65, 0.6, [0, 0.5, 0]); for (let i = 0; i < 4; i++) k.box('#bfe6ff', 0.24, 0.22, 0.61, [-0.48 + i * 0.32, 0.65, 0]); for (const x of [-0.45, 0.45]) k.rod('#222', 0.15, 0.08, [x, 0.15, 0.3], [Math.PI / 2, 0, 0]); k.tile('স্কুল', 0.5, 0.16, [0, 0.33, 0.31], '#e5484d', '#ffffff', 0.03); }, [0.95, 0, -0.45]);
      const pals = [kid(k, { shirt: '#ffffff', lower: '#2e5aa0', long: true, scarf: '#2e5aa0' }, [0.15, 0, 0.25], -0.5), kid(k, { shirt: '#ffffff', lower: '#2e5aa0', cap: '#2e5aa0' }, [0.6, 0, 0.45], -0.7)];
      const me = kid(k, { shirt: '#ffffff', lower: '#2e5aa0' }, [0, 0, 0]);
      const bag = inside(k, me, () => k.box('#3f8fd0', 0.3, 0.36, 0.14, [0, 0.75, -0.22]));
      void bag;
      return (p, t) => {
        const late = p, gone = ramp(p, 0.65, 0.9);
        const mins = Math.round(lerp(25, 50, late));
        clockT.set(`৭:${num(mins)}`);
        d.leaf.rotation.y = -1.2;
        const run = clamp((t % 4) / 2.5);
        me.position.set(lerp(-1.35, -0.4, run), 0, lerp(-0.2, 0.35, run)); me.rotation.y = 1.2; stride(me, t * 10, run < 1 ? 0.4 : 0);
        me.mood(late < 0.3 ? 0.85 : late < 0.65 ? -0.2 : -0.7);
        bus.position.x = 0.95 + gone * 2.2; bus.visible = bus.position.x < 2.6;
        pals.forEach((q, i) => { q.visible = gone < 0.5; q.mood(late < 0.3 ? 0.85 : -0.4); arm(q, 0, late < 0.3 ? 2.4 + Math.sin(t * 6 + i) * 0.2 : 1.2, 0.2); arm(q, 1, late >= 0.3 ? 1.3 : 0.2, 0.2); q.head.rotation.x = late >= 0.3 && late < 0.65 ? 0.35 : 0; });
      };
    },
  },

  'দৈনিক রুটিন': {
    ctl: 'দিনের কোন সময়', ends: ['ভোর', 'রাত'], start: 0.05,
    say: (p) => p < 0.17 ? 'ভোরে উঠে দাঁত মাজা। দিনের শুরুটা গোছানো।'
      : p < 0.34 ? 'সকালে ব্যাগ গুছিয়ে স্কুলে।'
      : p < 0.5 ? 'দুপুরে হাত ধুয়ে খাওয়া।'
      : p < 0.67 ? 'বিকেলে মাঠে খেলা! খেলার জন্যও রুটিনে সময় আছে।'
      : p < 0.84 ? 'সন্ধ্যায় পড়ার টেবিলে।'
      : 'রাত নয়টায় ঘুম। কাল আবার একই ছন্দে নতুন দিন।',
    goals: [{ ask: 'রুটিনে খেলার সময়টা খুঁজে বের করো।', at: [0.52, 0.65], yes: 'রুটিনে পড়া, খেলা, খাওয়া আর ঘুম সবকিছুর জন্য সময় থাকে।' }],
    build(k) {
      const { wm } = room(k, '#e9eef5', '#b29a7a');
      const win = windowPane(k, [0, 1.45, -0.82], 1.4, 0.8, '#8fd0f6');
      const sun = k.ball(glow('#ffd86b'), 0.12, [0, 1.45, -0.8]);
      const moon = k.ball(glow('#f4f1d0'), 0.09, [0, 1.6, -0.8]);
      k.box('#8a5a34', 0.9, 0.3, 0.6, [-1.3, 0.15, -0.5]); const blanket = k.box('#5a7fb3', 0.7, 0.1, 0.55, [-1.2, 0.35, -0.5]);
      table(k, [1.2, 0, -0.5], 0.8, 0.5, 0.6, '#b5835a');
      const me = kid(k, { shirt: '#f2994a', lower: '#3a4660' }, [0, 0, 0.2]);
      const brush = inside(k, me.limbs[1], () => k.box('#3f8fd0', 0.03, 0.18, 0.03, [0, -0.52, 0.05]));
      const bag = inside(k, me, () => k.box('#e5484d', 0.3, 0.36, 0.14, [0, 0.75, -0.22]));
      const plate = k.group(() => { k.rod('#f4f4f4', 0.18, 0.02); k.ball('#fbf6ea', 0.1, [0, 0.03, 0]).scale.y = 0.4; }, [1.1, 0.62, -0.45]);
      const ball = k.ball('#e5484d', 0.12, [0.5, 0.12, 0.4]);
      const book = k.box('#4caf7a', 0.3, 0.04, 0.22, [1.15, 0.63, -0.45]);
      const zz = puffs(k, 3, '#ffffff', 0.05);
      const times = ['৬টা', '৭টা', '১টা', '৪টা', '৭টা', '৯টা'];
      const clockT = k.tile('', 0.6, 0.26, [-1.3, 1.95, -0.8], '#ffffff', '#1d2433', 0.04);
      return (p, t) => {
        const ph = Math.min(5, Math.floor(p * 6));
        clockT.set(times[ph]!);
        const a = p * Math.PI;
        sun.position.set(-Math.cos(a) * 0.55, 1.25 + Math.sin(a) * 0.3, -0.8); sun.visible = p < 0.78;
        moon.visible = p >= 0.7; moon.position.set(0.4, 1.6, -0.8);
        const day = 1 - Math.abs(p - 0.45) * 1.8;
        win.color.copy(mixc('#1d2a4a', '#8fd0f6', clamp(day + 0.2))); wm.color.copy(mixc('#7a849a', '#e9eef5', clamp(day + 0.4)));
        brush.visible = ph === 0; bag.visible = ph === 1; plate.visible = ph === 2; book.visible = ph === 4;
        blanket.scale.y = ph === 5 ? 2 : 1;
        if (ph === 5) { me.position.set(-0.78, 0.34, -0.45); me.rotation.set(0, 0, Math.PI / 2); }
        else { me.rotation.set(0, ph === 2 || ph === 4 ? 1.0 : 0, 0); me.position.set(ph === 2 || ph === 4 ? 0.75 : ph === 3 ? 0.2 : 0, 0, ph === 2 || ph === 4 ? -0.2 : 0.2); }
        stride(me, t * 8, ph === 1 || ph === 3 ? 0.3 : 0);
        if (ph === 0) { arm(me, 1, 2.6 + Math.sin(t * 14) * 0.1, -0.5); arm(me, 0, 0.2); }
        else if (ph === 2) { arm(me, 1, 1.3 + Math.max(0, Math.sin(t * 3)) * 0.8, -0.2); arm(me, 0, 0.6); }
        else if (ph === 4) { arm(me, 0, 1.3, -0.1); arm(me, 1, 1.3, -0.1); }
        else if (ph === 3) { arm(me, 0, 2.4, 0.4); arm(me, 1, 2.4, 0.4); }
        else if (ph !== 5) { arm(me, 0, 0.3); arm(me, 1, 0.3); }
        me.mood(ph === 5 ? 0.3 : 0.8);
        ball.visible = ph === 3; ball.position.y = 0.12 + Math.abs(Math.sin(t * 4)) * 0.5;
        zz.at(-1.1, 0.9, -0.5, ph === 5 ? 1 : 0, t, 0.1, 0.4);
      };
    },
  },

  'ঘর গোছানো': {
    ctl: 'কতটা গোছাল', ends: ['এলোমেলো', 'ঝকঝকে'], start: 0,
    say: (p) => p < 0.3 ? 'খেলনা, বই, জামা সব মেঝেতে ছড়ানো। প্রিয় লাল বলটা কোথায়? খুঁজেই পাচ্ছে না!'
      : p < 0.9 ? 'একটা একটা করে জিনিস নিজের জায়গায় যাচ্ছে: খেলনা বাক্সে, বই তাকে।'
      : 'ঘর ঝকঝকে! আর বলটাও পাওয়া গেছে, খাটের নিচে ছিল। মনটাও হালকা।',
    goals: [{ ask: 'হারানো বলটা খুঁজে পাও।', at: [0.9, 1], yes: 'জিনিস নির্দিষ্ট জায়গায় রাখলে খুঁজতে সময় নষ্ট হয় না।' }],
    eye: 22,
    build(k) {
      room(k, '#f2e9d6', '#c4a27a');
      shelf(k, [1.2, 0, -0.68], 0.9, 1.4, '#8a5a34', false);
      k.box('#8a5a34', 1.0, 0.3, 0.7, [-1.2, 0.2, -0.45]); k.box('#e5484d', 0.95, 0.08, 0.65, [-1.2, 0.38, -0.45]);
      const box = k.group(() => { k.box('#3f8fd0', 0.55, 0.35, 0.4, [0, 0.175, 0]); }, [0.2, 0, -0.6]);
      void box;
      const toys = Array.from({ length: 7 }, (_, i) => i % 3 === 0 ? k.box(['#f2c94c', '#4caf7a', '#9b59b6'][i % 3]!, 0.14, 0.14, 0.14) : k.ball(['#f2994a', '#3f8fd0', '#e5484d'][i % 3]!, 0.07));
      const books = Array.from({ length: 5 }, (_, i) => k.box(['#e5484d', '#3f8fd0', '#4caf7a', '#f2c94c', '#9b59b6'][i]!, 0.08, 0.28, 0.22));
      const shirt = k.box('#2fa08c', 0.4, 0.03, 0.3, [0, 0, 0]);
      const redBall = k.ball('#c0392b', 0.11, [0, 0, 0]);
      const me = kid(k, { shirt: '#f2c94c', long: true, bun: true, lower: '#5a4a2a' }, [-0.2, 0, 0.35], 0.2);
      return (p, t) => {
        const f = ramp(p, 0.1, 0.9);
        toys.forEach((m, i) => { const u = clamp(f * 7 - i); const a: V3 = [-1.3 + (i * 0.47) % 2.6, 0.07, 0.15 + (i % 3) * 0.25], b: V3 = [0.05 + (i % 4) * 0.1, 0.28 + Math.floor(i / 4) * 0.1, -0.6]; m.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * 0.4, lerp(a[2], b[2], u)); m.rotation.z = (1 - u) * i; });
        books.forEach((m, i) => { const u = clamp(f * 5 - i); const a: V3 = [0.6 + i * 0.2, 0.04, 0.3 + (i % 2) * 0.2], b: V3 = [0.95 + i * 0.1, 0.65, -0.65]; m.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * 0.4, lerp(a[2], b[2], u)); m.rotation.set(0, 0, lerp(Math.PI / 2, 0, u)); });
        const su = ramp(f, 0.5, 0.8); shirt.position.set(lerp(-0.6, -1.2, su), lerp(0.02, 0.44, su), lerp(0.5, -0.45, su));
        const found = p >= 0.9;
        redBall.position.set(found ? -0.05 : -1.2, found ? 1.0 + Math.sin(t * 3) * 0.03 : 0.11, found ? 0.45 : -0.45); redBall.visible = found || f < 0.95;
        me.mood(p < 0.3 ? -0.45 : found ? 0.95 : 0.5);
        if (found) { arm(me, 1, 2.0, 0.1); arm(me, 0, 2.0, 0.1); } else if (p >= 0.3) { arm(me, 0, 1.0 + Math.sin(t * 6) * 0.4, 0.2); arm(me, 1, 1.0 - Math.sin(t * 6) * 0.4, 0.2); } else { arm(me, 0, 0.3, 0.5); arm(me, 1, 0.3, 0.5); me.head.rotation.y = Math.sin(t * 1.5) * 0.6; }
        if (p >= 0.3) me.head.rotation.y = 0;
      };
    },
  },

  'পড়ার অভ্যাস': {
    ctl: 'কীভাবে পড়ল', ends: ['শেষ রাতে একবারে', 'রোজ অল্প অল্প'], start: 0.05,
    say: (p) => p < 0.3 ? 'ছয় দিন কিছুই না, পরীক্ষার আগের রাতে সব একসাথে! ইটের টাওয়ার নড়বড়ে, অনেক কিছু ভুলে গেল।'
      : p < 0.75 ? 'কিছু দিন পড়ল, কিছু দিন বাদ। দেয়ালে ফাঁক রয়ে গেল।'
      : 'রোজ অল্প অল্প! সাত দিনে মজবুত দেয়াল। পরীক্ষার দিন সব মনে আছে, ভয়ও নেই।',
    goals: [{ ask: 'পরীক্ষার জন্য মজবুত জ্ঞানের দেয়াল গড়ো।', at: [0.8, 1], yes: 'রোজ অল্প করে নিয়মিত পড়লে মস্তিষ্ক অনেক দিন মনে রাখে।' }],
    build(k) {
      outside(k, '#c9c0a8', '#d6ecf7');
      const days = ['শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র'];
      days.forEach((d, i) => k.tile(d, 0.36, 0.16, [-1.5 + i * 0.5, 0.08, 0.55], '#fdf6e3', '#1d2433', 0.02));
      const bricks = Array.from({ length: 21 }, () => k.box('#c0603a', 0.4, 0.16, 0.28));
      const me = kid(k, { shirt: '#3f8fd0', lower: '#2e3e5a', glasses: true }, [1.75, 0, 0.1], -0.6);
      const memory = k.bar('#3ddc84', 0.2, 1.0, [-1.85, 0, -0.5], 'মনে আছে');
      return (p, t) => {
        const even = ramp(p, 0.1, 0.9);
        for (let i = 0; i < 21; i++) {
          const day = i % 7, lvl = Math.floor(i / 7);
          const cramDay = 6, cramLvl = i;
          const x = lerp(-1.5 + cramDay * 0.5, -1.5 + day * 0.5, even), y = lerp(0.08 + cramLvl * 0.17, 0.08 + lvl * 0.17, even);
          const wobble = (1 - even) * Math.sin(t * 3 + i * 0.3) * 0.01 * i;
          const missing = p >= 0.3 && p < 0.75 && (day === 2 || day === 4) && lvl > 0;
          bricks[i]!.position.set(x + wobble, y + 0.1, 0.1); bricks[i]!.visible = !missing && !(p < 0.3 && i > 14);
          bricks[i]!.rotation.z = wobble * 2;
        }
        memory.set(lerp(0.3, 0.95, even));
        me.mood(lerp(-0.6, 0.9, even)); arm(me, 0, even > 0.8 ? 2.4 : 0.3, 0.3); arm(me, 1, even > 0.8 ? 2.4 : 1.2, 0.3);
      };
    },
  },

  'টাকা জমানো': {
    ctl: 'রোজ কত টাকা জমাল', ends: ['কিছুই না', '১০ টাকা'], start: 0.2, steps: 6,
    say: (p) => { const r = Math.round(p * 5) * 2, saved = r * 20; return r === 0 ? 'টিফিনের সব টাকা খরচ। বিশ দিন পরেও ব্যাংক খালি, প্রিয় বইটা দূরেই।'
      : saved < 150 ? `রোজ ${num(r)} টাকা, বিশ দিনে ${num(saved)} টাকা। বইয়ের দাম ১৫০, আরেকটু লাগবে।`
      : `রোজ ${num(r)} টাকা, বিশ দিনে ${num(saved)} টাকা! প্রিয় বইটা নিজের জমানো টাকায় কেনা হলো।`; },
    goals: [{ ask: 'বিশ দিনে ১৫০ টাকার বইটা কেনার মতো জমাও।', at: [0.75, 1], yes: 'ছোট একটা লক্ষ্য ঠিক করে রোজ অল্প জমালে বড় জিনিসও হাতের নাগালে আসে।' }],
    build(k) {
      room(k, '#f4ead6', '#a88a68');
      table(k, [-0.3, 0, -0.3], 1.3, 0.6, 0.6, '#b5835a');
      const jar = k.lathe(mat('#cfe9ff', { transparent: true, opacity: 0.45, roughness: 0.1 }), [[0, 0], [0.22, 0], [0.24, 0.1], [0.24, 0.5], [0.15, 0.58], [0.15, 0.62], [0, 0.62]], [-0.5, 0.62, -0.3]);
      void jar;
      const coins = k.swarm('#e2b33a', 40, 0.045, 'ball');
      shelf(k, [1.25, 0, -0.68], 0.8, 1.2, '#8a5a34', false);
      const book = k.group(() => { k.box('#e5484d', 0.3, 0.4, 0.08); k.tile('৳১৫০', 0.3, 0.14, [0, -0.32, 0.05], '#ffffff', '#1d2433', 0.02); }, [1.25, 1.0, -0.6]);
      const me = kid(k, { shirt: '#4caf7a', long: true, scarf: '#f2c94c', lower: '#2d5a3d' }, [0.35, 0, 0.3], -0.3);
      const bar = k.bar('#f2c94c', 0.22, 1.2, [-1.6, 0, -0.4], 'জমা');
      const drop = k.ball('#e2b33a', 0.05, [0, 0, 0]);
      return (p, t) => {
        const r = Math.round(p * 5) * 2, saved = r * 20, n = Math.round(saved / 5);
        for (let i = 0; i < 40; i++) { const a = i * 2.4, rr = 0.05 + (i % 4) * 0.04; coins.put(i, -0.5 + Math.cos(a) * rr, 0.66 + Math.floor(i / 6) * 0.07, -0.3 + Math.sin(a) * rr, i < n ? 1 : 0); }
        coins.done();
        bar.set(saved / 200);
        const got = saved >= 150;
        book.position.set(got ? 0.55 : 1.25, got ? 1.0 + Math.sin(t * 2) * 0.03 : 1.0, got ? 0.45 : -0.6);
        me.mood(r === 0 ? -0.4 : got ? 0.95 : 0.4); arm(me, 0, got ? 1.4 : 0.3, 0.2); arm(me, 1, got ? 1.4 : r > 0 ? 1.3 : 0.3, 0.2);
        const u = (t * 0.8) % 1; drop.visible = r > 0; drop.position.set(-0.5, lerp(1.5, 0.8, u), -0.3);
      };
    },
  },

  'লক্ষ্য ঠিক করা': {
    ctl: 'লক্ষ্য কেমন', ends: ['অস্পষ্ট', 'স্পষ্ট ছোট ধাপ'], start: 0, steps: 3,
    say: (p) => [
      '"আমি ভালো পাঠক হব।" কিন্তু কীভাবে? চূড়া কুয়াশায় ঢাকা, কোন দিকে যাবে বোঝা যাচ্ছে না।',
      '"আজই পুরো বই শেষ করব!" ধাপটা এত উঁচু যে ওঠাই যাচ্ছে না, হাল ছেড়ে দিচ্ছে।',
      '"রোজ দশ পাতা পড়ব।" ছোট ছোট ধাপে একটু একটু করে চূড়ায় পতাকা!',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'এমন লক্ষ্য ঠিক করো যাতে চূড়ায় পৌঁছানো যায়।', at: [0.95, 1], yes: 'লক্ষ্য স্পষ্ট আর মাপা যায় এমন হলে, ছোট ধাপে ভাগ করলে এগোনো সহজ।' }],
    build(k) {
      outside(k, '#8fbf6a', '#cfe8f5');
      const top = k.group(() => { k.box('#9a8a74', 0.7, 1.6, 0.8, [0, 0.8, 0]); k.rod('#5a3a1e', 0.02, 0.5, [0, 1.85, 0]); k.box('#e5484d', 0.3, 0.18, 0.02, [0.15, 1.98, 0]); k.tile('পুরো বই', 0.6, 0.18, [0, 1.3, 0.41], '#fdf6e3', '#1d2433', 0.03); }, [1.3, 0, -0.4]);
      void top;
      const steps = Array.from({ length: 5 }, (_, i) => k.box('#c9b08a', 0.42, 0.32 * (i + 1), 0.8, [-0.85 + i * 0.42, 0.16 * (i + 1), -0.4]));
      const wall = k.box('#c9b08a', 0.5, 1.6, 0.8, [0.7, 0.8, -0.4]);
      const fog = k.swarm('#f4f6f8', 8, 0.32, 'ball');
      const me = kid(k, { shirt: '#f2994a', lower: '#3a4660' }, [0, 0, 0]);
      const goal = bubble(k, '', [-0.8, 2.0, 0.2], 0.22);
      return (p, t) => {
        const c = Math.round(p * 2);
        steps.forEach((s) => { s.visible = c === 2; }); wall.visible = c === 1;
        for (let i = 0; i < 8; i++) fog.put(i, 0.4 + Math.cos(i * 0.8 + t * 0.3) * 0.9, 1.3 + Math.sin(i * 1.7) * 0.35, -0.2, c === 0 ? 1 : 0);
        fog.done();
        goal.set(['ভালো পাঠক হব', 'আজই পুরো বই!', 'রোজ দশ পাতা'][c]!);
        if (c === 2) { const u = clamp((t % 6) / 4.5) * 5, st = Math.min(4, Math.floor(u)); me.position.set(-0.85 + st * 0.42, 0.32 * (st + 1), -0.3); if (u >= 5) me.position.set(1.3, 1.6, -0.3); me.rotation.y = Math.PI / 2; stride(me, t * 8, 0.2); me.mood(0.9); arm(me, 0, u >= 5 ? 2.6 : 0.4, 0.3); arm(me, 1, u >= 5 ? 2.6 : 0.4, 0.3); }
        else { me.position.set(c === 0 ? -0.6 : 0.15, 0, 0.1); stride(me, 0, 0); me.rotation.y = c === 0 ? Math.sin(t * 0.8) * 1.2 : 0.6; me.mood(c === 0 ? -0.2 : -0.7); if (c === 1) { arm(me, 0, 2.7, 0.1); arm(me, 1, 2.7, 0.1); } else { arm(me, 0, 0.3, 0.5); arm(me, 1, 0.3, 0.5); } }
        me.head.rotation.z = c === 0 ? 0.25 : 0;
      };
    },
  },

  'কথা রাখা': {
    ctl: 'কয়টা কথা রাখল', ends: ['একটাও না', 'চারটাই'], start: 0.25, steps: 5,
    say: (p) => { const n = Math.round(p * 4); return n === 0 ? 'বই ফেরত, খেলতে আসা, অঙ্কে সাহায্য, সময়মতো ফোন: একটা কথাও রাখেনি। বিশ্বাসের সেতু ভাঙা।'
      : n < 4 ? `${num(n)}টা কথা রাখল, সেতুতে ${num(n)}টা তক্তা। বন্ধু এখনো পুরো ভরসা পাচ্ছে না।`
      : 'চারটা কথাই রেখেছে! সেতু পুরো, বন্ধু হাসিমুখে পার হয়ে এল।'; },
    goals: [{ ask: 'বিশ্বাসের সেতুটা পুরো গড়ে তোলো।', at: [0.95, 1], yes: 'কথা রাখলে বিশ্বাস জন্মায়। রাখতে না পারলে বেশি কথা না দেওয়াই ভালো।' }],
    build(k) {
      outside(k, '#7fb56a', '#cfe8f5');
      k.box('#6a9a5a', 1.2, 0.8, 1.6, [-1.4, 0.4, -0.1]); k.box('#6a9a5a', 1.2, 0.8, 1.6, [1.4, 0.4, -0.1]);
      k.box('#4fa3d8', 1.6, 0.05, 1.6, [0, 0.05, -0.1]);
      for (const z of [-0.3, 0.3]) k.rod('#8a6a4a', 0.012, 1.7, [0, 0.95, z], [0, 0, Math.PI / 2]);
      const planks = ['বই', 'খেলা', 'অঙ্ক', 'ফোন'].map((w, i) => k.group(() => { k.box('#a0683a', 0.38, 0.1, 0.62); k.tile(w, 0.36, 0.2, [0, 0.14, 0.33], '#fdf6e3', '#1d2433', 0.02); }, [-0.6 + i * 0.4, 0.8, 0.0]));
      const me = kid(k, { shirt: '#3f8fd0', lower: '#2e3e5a' }, [-1.25, 0.8, 0.1], Math.PI / 2);
      const pal = kid(k, { shirt: '#e5484d', long: true, bun: true, lower: '#7a2a3a' }, [1.25, 0.8, 0.1], -Math.PI / 2);
      return (p, t) => {
        const n = Math.round(p * 4);
        planks.forEach((g, i) => { g.visible = i < n; g.position.y = 0.8 + (i === n - 1 ? Math.max(0, Math.sin(t * 4)) * 0.01 : 0); });
        const cross = n === 4 ? clamp((t % 5) / 3) : 0;
        pal.position.x = lerp(1.25, -0.75, cross); stride(pal, t * 8, cross > 0 && cross < 1 ? 0.3 : 0);
        pal.mood(lerp(-0.6, 0.95, n / 4)); me.mood(lerp(-0.2, 0.95, n / 4));
        if (n < 4) fold(pal); else { arm(pal, 0, 0.4); arm(pal, 1, cross >= 1 ? 1.4 : 0.4, 0.1); }
        arm(me, 0, n === 4 ? 1.4 : 0.3, 0.1); arm(me, 1, 0.3);
      };
    },
  },

  'নিজের কাজ নিজে': {
    ctl: 'কয়টা কাজ নিজে করল', ends: ['একটাও না', 'চারটাই'], start: 0, steps: 5,
    say: (p) => { const n = Math.round(p * 4); return n === 0 ? 'বিছানা, ব্যাগ, জামা, জুতা: সব আম্মু করছেন। আম্মু ক্লান্ত, ওর দেরি হচ্ছে।'
      : n < 4 ? `${num(n)}টা কাজ নিজে করল! আম্মুর হাত একটু খালি হলো।`
      : 'চারটাই নিজে! আম্মু অবাক হয়ে হাসছেন। মনে জোর: আমি পারি!'; },
    goals: [{ ask: 'সকালের সব কাজ নিজে সেরে ফেলো।', at: [0.95, 1], yes: 'ছোট কাজ নিজে করতে পারলে "আমি পারি" এই আত্মবিশ্বাস বাড়ে।' }],
    build(k) {
      room(k, '#e6eef2', '#b49a7a');
      windowPane(k, [0.2, 1.5, -0.82], 0.8, 0.6);
      k.box('#8a5a34', 1.0, 0.3, 0.7, [-1.2, 0.15, -0.45]);
      const sheet = k.box('#5a7fb3', 0.9, 0.06, 0.65, [0, 0, 0]);
      const bag = k.box('#e5484d', 0.32, 0.38, 0.16, [0, 0, 0]);
      const shirts = [0, 1, 2].map((i) => k.box(['#f2c94c', '#2fa08c', '#9b59b6'][i]!, 0.3, 0.03, 0.24, [0, 0, 0]));
      const shoes = [0, 1].map(() => k.box('#2a2430', 0.1, 0.07, 0.2, [0, 0, 0]));
      const tasks = ['বিছানা', 'ব্যাগ', 'জামা', 'জুতা'].map((w, i) => k.tile(w, 0.5, 0.18, [1.3, 1.85 - i * 0.25, -0.78], '#ffffff', '#1d2433', 0.03));
      const ticks = [0, 1, 2, 3].map((i) => mark(k, [1.68, 1.85 - i * 0.25, -0.76], 0.18));
      const me = kid(k, { shirt: '#f2994a', lower: '#3a4660' }, [-0.2, 0, 0.3]);
      const ma = adult(k, { shirt: '#c0477a', long: true, scarf: '#e98fb0', lower: '#8a2f5a' }, [0.6, 0, 0.0], -0.4);
      const can = k.text('আমি পারি!', 0.3, [-0.2, 1.6, 0.35], '#ffffff', 'rgba(60,160,90,0.95)');
      return (p, t) => {
        const n = Math.round(p * 4);
        sheet.position.set(-1.2, n >= 1 ? 0.34 : 0.36, -0.45); sheet.rotation.set(n >= 1 ? 0 : 0.3, n >= 1 ? 0 : 0.5, n >= 1 ? 0 : 0.2);
        bag.position.set(n >= 2 ? -0.35 : 0.9, n >= 2 ? 0.19 : 0.08, n >= 2 ? -0.55 : 0.5); bag.rotation.z = n >= 2 ? 0 : Math.PI / 2;
        shirts.forEach((s, i) => { s.position.set(n >= 3 ? 0.9 : -0.6 + i * 0.5, n >= 3 ? 0.62 + i * 0.035 : 0.02, n >= 3 ? -0.65 : 0.55 - i * 0.15); s.rotation.y = n >= 3 ? 0 : i; });
        shoes.forEach((s, i) => { s.position.set(n >= 4 ? -0.3 + i * 0.2 : 0.3 + i * 0.6, 0.035, n >= 4 ? 0.3 : 0.1 + i * 0.4); s.rotation.y = n >= 4 ? 0 : i * 1.3; });
        ticks.forEach((m, i) => m(i < n ? 1 : 0)); tasks.forEach((m, i) => { m.scale.setScalar(i < n ? 1 : 0.9); });
        me.mood(lerp(0.0, 0.95, n / 4)); arm(me, 0, n === 4 ? 2.6 : 0.3, 0.3); arm(me, 1, n === 4 ? 2.6 : 0.3, 0.3);
        ma.mood(lerp(-0.6, 0.9, n / 4)); ma.rotation.x = n === 0 ? 0.25 : 0;
        if (n === 0) { arm(ma, 0, 1.3 + Math.sin(t * 6) * 0.3, 0.1); arm(ma, 1, 1.3 - Math.sin(t * 6) * 0.3, 0.1); ma.position.set(0.4, 0, 0.35); }
        else { arm(ma, 0, n === 4 ? 1.2 : 0.3, 0.2); arm(ma, 1, 0.3); ma.position.set(0.9, 0, 0.0); }
        can.visible = n === 4;
      };
    },
  },
};
export default scenes;
