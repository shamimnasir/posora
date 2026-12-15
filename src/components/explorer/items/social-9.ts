/** সহানুভূতি ও অন্তর্ভুক্তি: seven plays about seeing others and bringing them in. */
import { type CategoryScenes, type V3, clamp, lerp, ramp, num, mat, glow } from './kit';
import { kid, adult, rider, arm, fold, stride, sit, room, outside, windowPane, door, table, chair, bench, shelf, tree, bush, bubble, thought, mark, puffs, inside, type Who } from './social-parts';

/** An ice cream cone. */
const cone = (k: Parameters<CategoryScenes[string]['build']>[0], scoop: string) => k.group(() => { k.cone('#d9a25a', 0.06, 0.18, [0, -0.09, 0], [Math.PI, 0, 0]); k.ball(scoop, 0.07, [0, 0.03, 0]); });

const scenes: CategoryScenes = {
  'অন্যের জায়গায় নিজেকে ভাবা': {
    ctl: 'ওর জায়গায় কতটা ভাবল', ends: ['একটুও না', 'পুরোপুরি'], start: 0.05,
    say: (p) => p < 0.3 ? 'বন্ধুর আইসক্রিম মাটিতে পড়ে গেছে, ও কাঁদছে। আর মিনা হাসছে: হা হা!'
      : p < 0.7 ? 'মিনা ভাবল: আমার আইসক্রিম পড়ে গেলে কেমন লাগত? হাসি থেমে গেল।'
      : 'নিজের আইসক্রিম ভাগ করে দিল। বন্ধুর চোখের পানি থেমে মুখে হাসি!',
    goals: [{ ask: 'বন্ধুর কষ্টটা বোঝো আর কিছু একটা করো।', at: [0.75, 1], yes: '"আমি ওর জায়গায় থাকলে কেমন লাগত?" ভাবলে সদয় হওয়া সহজ হয়।' }],
    build(k) {
      outside(k, '#8fbf6a', '#cfe8f5');
      tree(k, [-1.5, 0, -0.7], 1.0); bush(k, [1.5, 0, -0.75], 0.9);
      k.group(() => { k.box('#f4f1ea', 0.7, 0.6, 0.4, [0, 0.5, 0]); k.box('#e5484d', 0.8, 0.12, 0.45, [0, 0.86, 0]); for (const x of [-0.25, 0.25]) k.rod('#555', 0.1, 0.04, [x, 0.1, 0.2], [Math.PI / 2, 0, 0]); k.tile('আইসক্রিম', 0.6, 0.16, [0, 0.55, 0.21], '#ffffff', '#c0392b', 0.03); }, [0.6, 0, -0.65]);
      const boy = kid(k, { shirt: '#3f8fd0', lower: '#2e3e5a' }, [0.45, 0, 0.25], -0.6);
      const mina = kid(k, { shirt: '#f2994a', long: true, bun: true, lower: '#7a3f1a' }, [-0.55, 0, 0.3], 0.6);
      const splat = k.group(() => { k.ball('#f4a6c8', 0.1, [0, 0, 0]).scale.y = 0.35; k.cone('#d9a25a', 0.05, 0.16, [0.12, 0.03, 0.04], [0, 0, Math.PI / 2]); }, [0.25, 0.02, 0.5]); splat.scale.setScalar(1.8);
      const mine = cone(k, '#7fd0a0'), given = cone(k, '#7fd0a0');
      const th = thought(k, [-0.75, 1.65, 0.35], 0.75);
      const mini = k.group(() => { k.ball('#c68a5e', 0.08, [0, 0.12, 0]); k.box('#f2994a', 0.12, 0.14, 0.05, [0, 0, 0]); k.ball('#f4a6c8', 0.04, [0.1, -0.08, 0]); }, [-0.75, 1.68, 0.42]);
      const laugh = bubble(k, 'হা হা!', [-0.75, 1.5, 0.35], 0.24);
      return (p, t) => {
        const share = p >= 0.7;
        th.visible = mini.visible = p >= 0.3 && p < 0.7; laugh.visible = p < 0.3; void splat;
        mina.mood(p < 0.3 ? 0.9 : p < 0.7 ? -0.4 : 0.85);
        mina.rotation.y = 0.6; mina.position.x = share ? -0.1 : -0.55;
        if (p < 0.3) { arm(mina, 0, 1.2, 0.1); arm(mina, 1, 2.3, -0.2); } else if (share) { arm(mina, 1, 1.4, 0.1); arm(mina, 0, 0.2); } else { arm(mina, 1, 1.2, 0.1); arm(mina, 0, 0.5, 0.3); }
        mine.visible = !share; mine.position.set(-0.4 - (p < 0.3 ? 0.15 : 0), p < 0.3 ? 1.1 : 0.92, 0.55);
        given.visible = share; given.position.set(0.22, 0.95, 0.5);
        boy.mood(share ? 0.9 : -0.95); boy.head.rotation.x = share ? 0 : 0.35;
        arm(boy, 0, share ? 1.3 : 2.4, share ? 0.1 : -0.4); arm(boy, 1, share ? 0.3 : 2.4, -0.4);
        mini.rotation.y = Math.sin(t * 2) * 0.3;
      };
    },
  },

  'ভিন্নতা মেনে নেওয়া': {
    ctl: 'দেয়ালচিত্রে কতজনকে নিল', ends: ['শুধু নিজে', 'সবাইকে'], start: 0, steps: 3,
    say: (p) => { const n = Math.round(p * 2); return n === 0 ? 'অন্যরকম দেখতে বলে কাউকে ডাকেনি। দেয়ালে একরঙা একটা ফুল, বাকিরা দূরে দাঁড়িয়ে।'
      : n < 2 ? 'একজনকে ডাকল, দেয়ালে নতুন রঙের ফুল ফুটছে! আরেকজন এখনো দূরে।'
      : 'সবাইকে নিল! হিজাব, কানে যন্ত্র, হুইলচেয়ার: প্রত্যেকে আলাদা, প্রত্যেকের ফুল আলাদা, দেয়াল ঝলমলে।'; },
    goals: [{ ask: 'দেয়ালটাকে সবচেয়ে রঙিন করো।', at: [0.95, 1], yes: 'চেহারা, ভাষা, ধর্ম বা সামর্থ্যে ভিন্নতা থাকেই। সবাইকে নিলে কাজটা আরও সুন্দর হয়।' }],
    build(k) {
      outside(k, '#c7c0ae', '#cfe8f5');
      k.box('#f4ede0', 3.6, 1.6, 0.12, [0, 0.8, -0.8]);
      const cols = ['#e5484d', '#f2c94c', '#9b59b6'];
      const flowers = cols.map((c, i) => k.group(() => { k.rod('#4caf7a', 0.02, 0.5, [0, -0.25, 0]); k.ring(c, 0.1, 0.06, [0, 0, 0], [0, 0, 0]); k.ball('#ffd86b', 0.07, [0, 0, 0.03]); }, [-1.0 + i * 1.0, 1.35, -0.64]));
      const me = kid(k, { shirt: '#e5484d', lower: '#3a4660' }, [-1.0, 0, -0.2], Math.PI);
      const brush = inside(k, me.limbs[1], () => k.rod('#8a5a34', 0.015, 0.25, [0, -0.55, 0.05]));
      void brush;
      const others: Who[] = [
        kid(k, { shirt: '#f2c94c', long: true, scarf: '#2e5aa0', lower: '#2e5aa0', skin: '#73492f' }, [0, 0, 0]),
      ];
      const rolling = rider(k, { shirt: '#9b59b6', lower: '#3a2a5a', hearing: true }, [0, 0, 0]);
      const all = [...others, rolling];
      return (p, t) => {
        const n = Math.round(p * 2);
        flowers.forEach((f, i) => { f.visible = i <= n; f.scale.setScalar(1.6 + (i <= n ? Math.sin(t * 2 + i) * 0.05 : 0)); });
        arm(me, 1, 2.2 + Math.sin(t * 4) * 0.2, 0.2); arm(me, 0, 0.3); me.mood(lerp(0.2, 0.95, n / 2));
        all.forEach((o, i) => {
          const inv = i < n;
          o.position.set(inv ? 0.0 + i * 1.0 : 0.6 + i * 0.6, 0, inv ? -0.2 : 0.55); o.rotation.y = inv ? Math.PI : -0.4;
          o.mood(inv ? 0.9 : -0.5); arm(o, 1, inv ? 2.2 + Math.sin(t * 4 + i) * 0.2 : 0.2, 0.2); arm(o, 0, 0.3);
        });
      };
    },
  },

  'প্রতিবন্ধী বন্ধু': {
    ctl: 'লাইব্রেরিতে কীভাবে ঢুকবে', ends: ['সিঁড়ি শুধু', 'র‍্যাম্প, নিজে'], start: 0, steps: 3,
    say: (p) => [
      'শুধু সিঁড়ি। বন্ধুরা উপরে চলে গেল, হুইলচেয়ারের বন্ধু নিচে একা।',
      'না জিজ্ঞেস করেই একজন হুইলচেয়ার ঠেলছে। বন্ধু বলছে: আমি নিজে পারি, আগে জিজ্ঞেস করো!',
      'র‍্যাম্প বানানো হলো! বন্ধু নিজেই গড়িয়ে উঠছে, সবাই একসাথে লাইব্রেরিতে।',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'সবাই যেন একসাথে, নিজের মতো করে ঢুকতে পারে।', at: [0.95, 1], yes: 'প্রতিবন্ধী বন্ধুকে সমান সম্মান দাও। সাহায্যের আগে জিজ্ঞেস করো, করুণা নয়।' }],
    build(k) {
      outside(k, '#c7c0ae', '#cfe8f5');
      k.box('#d9cbb0', 2.0, 1.9, 0.3, [0.9, 1.35, -0.85]);
      k.box('#bfb39c', 2.0, 0.4, 0.8, [0.9, 0.2, -0.5]);
      door(k, [0.9, 0.4, -0.69], '#5a7fa8', 0.7, 1.3);
      k.tile('লাইব্রেরি', 0.9, 0.22, [0.9, 2.0, -0.69], '#fdf6e3', '#1d2433', 0.04);
      for (let i = 0; i < 3; i++) k.box('#a89e88', 0.5, 0.13 * (i + 1), 0.25, [0.9, 0.065 * (i + 1), 0.0 - i * 0.2 + 0.2]);
      const ramp_ = k.box('#9ab0c4', 1.5, 0.05, 0.5, [-0.55, 0.2, -0.45]); ramp_.rotation.z = 0.27;
      const rails = k.rod('#666', 0.015, 1.5, [-0.55, 0.5, -0.2], [0, 0, Math.PI / 2 + 0.27]);
      const pal = rider(k, { shirt: '#4caf7a', lower: '#2d5a3d', glasses: true }, [0, 0, 0], Math.PI / 2);
      const a = kid(k, { shirt: '#e5484d', long: true, bun: true }, [0, 0, 0]), b = kid(k, { shirt: '#f2c94c' }, [0, 0, 0]);
      const ask = bubble(k, 'আমি নিজে পারি!', [-0.6, 1.4, 0.3], 0.24);
      return (p, t) => {
        const c = Math.round(p * 2);
        ramp_.visible = rails.visible = c === 2;
        const u = c === 2 ? clamp((t % 5) / 3.5) : 0;
        if (c === 2) { pal.position.set(lerp(-1.3, 0.25, u), lerp(0, 0.4, ramp(u, 0, 0.9)), -0.4); pal.rotation.set(0, Math.PI / 2, 0.27 * (u < 0.92 ? 1 : 0)); pal.wheels.forEach((w) => { w.rotation.x = -t * 4; }); }
        else { pal.position.set(c === 1 ? -0.3 + Math.sin(t) * 0.1 : -0.6, 0, 0.35); pal.rotation.set(0, c === 1 ? 0.3 : 0.6, 0); }
        pal.mood(c === 0 ? -0.6 : c === 1 ? -0.3 : 0.9);
        arm(pal, 0, c === 1 ? 2.0 : 0.9, 0.2); arm(pal, 1, c === 2 ? 1.0 : 0.9, 0.2);
        ask.visible = c === 1;
        if (c === 0) { a.position.set(0.7, 0.4, -0.45); b.position.set(1.15, 0.4, -0.45); a.rotation.y = b.rotation.y = Math.PI; }
        else if (c === 1) { a.position.set(-0.3, 0, 0.0); a.rotation.y = 0.3; b.position.set(0.5, 0, 0.3); b.rotation.y = -0.6; }
        else { a.position.set(lerp(-1.6, 0.6, u), lerp(0, 0.4, ramp(u, 0, 0.9)), -0.15); b.position.set(lerp(-1.9, 0.2, u), lerp(0, 0.4, ramp(u, 0, 0.9)), -0.6); a.rotation.y = b.rotation.y = Math.PI / 2; }
        stride(a, t * 7, c === 2 && u < 1 ? 0.3 : 0); stride(b, t * 7 + 1, c === 2 && u < 1 ? 0.3 : 0);
        a.mood(c === 2 ? 0.9 : 0.4); b.mood(c === 2 ? 0.9 : 0.2);
        if (c === 1) { arm(a, 0, 1.3, 0.1); arm(a, 1, 1.3, 0.1); } else { arm(a, 0, 0.2); arm(a, 1, 0.2); }
        arm(b, 0, 0.2); arm(b, 1, 0.2);
      };
    },
  },

  'নতুন বন্ধু': {
    ctl: 'কতটা এগিয়ে গেল', ends: ['দূরে রইল', 'কথা বলল'], start: 0.05,
    say: (p) => p < 0.3 ? 'নতুন ছাত্রটা টিফিনে একা বসে আছে। কেউ কথা বলছে না।'
      : p < 0.75 ? 'নিজে থেকে এগিয়ে গেল, পাশে গিয়ে দাঁড়াল। নতুন ছেলেটা মুখ তুলে তাকাল।'
      : '"আমি তুলি। তোমার প্রিয় খেলা কী?" "ক্রিকেট!" দুজনে হাসছে, নতুন বন্ধুত্ব শুরু।',
    goals: [{ ask: 'নতুন ছাত্রের সাথে বন্ধুত্ব শুরু করো।', at: [0.8, 1], yes: 'নিজে এগিয়ে গিয়ে সহজ একটা প্রশ্ন দিয়ে শুরু করলে বন্ধুত্ব সহজ হয়।' }],
    build(k) {
      room(k, '#f1e8cf', '#a88c6a');
      k.box('#26493a', 1.6, 0.8, 0.04, [-0.5, 1.5, -0.82]);
      windowPane(k, [1.2, 1.5, -0.82], 0.8, 0.6);
      table(k, [-1.0, 0, -0.45], 0.8, 0.4, 0.5, '#c98a4a'); bench(k, [-1.0, 0, -0.1], 0.8, '#8a5a34', 0.8);
      const nu = kid(k, { shirt: '#ffffff', lower: '#2e5aa0', glasses: true }, [1.25, 0, 0.3], -0.6); sit(k, nu);
      bench(k, [1.25, 0, 0.32], 0.6, '#8a5a34', 0.8);
      const tiffin = k.box('#3f8fd0', 0.22, 0.1, 0.16, [1.1, 0.42, 0.45]);
      void tiffin;
      const tuli = kid(k, { shirt: '#ffffff', lower: '#2e5aa0', long: true, scarf: '#c0392b' }, [0, 0, 0]);
      const others = [kid(k, { shirt: '#ffffff', lower: '#2e5aa0', long: true, bun: true }, [-1.0, 0, -0.1], 0.2)];
      others.forEach((o) => sit(k, o));
      const q = bubble(k, 'তোমার প্রিয় খেলা কী?', [0.55, 1.6, 0.35], 0.22), a = bubble(k, 'ক্রিকেট!', [1.45, 1.35, 0.4], 0.22);
      return (p, t) => {
        const go = ramp(p, 0.25, 0.75);
        tuli.position.set(lerp(-0.4, 0.65, go), 0, lerp(0.35, 0.45, go)); tuli.rotation.y = go > 0.02 && go < 0.98 ? Math.PI / 2 : go >= 0.98 ? 1.1 : 0.4;
        stride(tuli, t * 7, go > 0.02 && go < 0.98 ? 0.3 : 0);
        tuli.mood(p < 0.3 ? 0.3 : 0.85); arm(tuli, 1, p >= 0.75 ? 1.6 + Math.sin(t * 5) * 0.2 : 0.2, 0.2); arm(tuli, 0, 0.2);
        nu.mood(p < 0.3 ? -0.7 : p < 0.75 ? 0.0 : 0.9); nu.head.rotation.x = p < 0.3 ? 0.4 : 0; nu.rotation.y = p < 0.3 ? -0.2 : -1.0;
        arm(nu, 0, p >= 0.75 ? 1.5 : 0.6, 0.1); arm(nu, 1, 0.6, -0.3);
        others.forEach((o, i) => { o.mood(0.8); arm(o, 1, 1.0 + Math.sin(t * 3 + i) * 0.3, 0.2); });
        q.visible = a.visible = p >= 0.75;
      };
    },
  },

  'সাহায্য করা': {
    ctl: 'কয়টা ব্যাগ বয়ে দিল', ends: ['একটাও না', 'তিনটাই'], start: 0, steps: 4,
    say: (p) => { const n = Math.round(p * 3); return n === 0 ? 'নানু তিনটা ভারী বাজারের ব্যাগ নিয়ে সিঁড়ি ভাঙছেন, কুঁজো হয়ে হাঁপাচ্ছেন।'
      : n < 3 ? `"নানু, আমি নিই?" ${num(n)}টা ব্যাগ নিল। নানুর পিঠ একটু সোজা হলো।`
      : 'ভাই-বোন মিলে তিনটাই বয়ে দিল! নানু খালি হাতে হাসিমুখে উঠছেন।'; },
    goals: [{ ask: 'নানুর বোঝা পুরো হালকা করে দাও।', at: [0.95, 1], yes: 'ভারী ব্যাগ বয়ে দেওয়ার মতো ছোট সাহায্যও অন্যের দিন অনেক সহজ করে।' }],
    build(k) {
      outside(k, '#bdb5a2', '#cfe8f5');
      k.box('#e8d8b8', 4.0, 2.0, 0.2, [0, 1.0, -0.9]); door(k, [1.3, 0.72, -0.79], '#7a4a28', 0.6, 1.3);
      for (let i = 0; i < 6; i++) k.box('#a89e88', 0.4, 0.12 * (i + 1), 1.0, [-0.9 + i * 0.4, 0.06 * (i + 1), -0.3]);
      const nanu = adult(k, { shirt: '#9b59b6', long: true, scarf: '#ffffff', grey: true, lower: '#5b2c6f', scale: 0.9 }, [0.1, 0.36, -0.2], Math.PI / 2);
      const bags = [0, 1, 2].map((i) => k.group(() => { k.box(['#4caf7a', '#f2994a', '#3f8fd0'][i]!, 0.22, 0.26, 0.14, [0, -0.13, 0]); k.ball('#e5484d', 0.05, [0.04, 0.02, 0]); k.box('#2e7d32', 0.04, 0.12, 0.04, [-0.05, 0.03, 0]); }));
      const me = kid(k, { shirt: '#e5484d', lower: '#3a4660' }, [-0.5, 0.12, 0.05], Math.PI / 2);
      const sis = kid(k, { shirt: '#f2c94c', long: true, bun: true, lower: '#5a4a2a' }, [-1.0, 0.0, 0.2], Math.PI / 2);
      return (p, t) => {
        const n = Math.round(p * 3);
        nanu.rotation.x = lerp(0.4, 0, n / 3); nanu.mood(lerp(-0.6, 0.9, n / 3));
        arm(nanu, 0, n >= 3 ? 0.9 : 0.2, 0.1); arm(nanu, 1, 0.2, 0.15);
        me.mood(n > 0 ? 0.8 : 0.2); sis.mood(n === 3 ? 0.8 : 0.2); sis.visible = n === 3;
        arm(me, 0, 0.15, 0.25); arm(me, 1, 0.15, 0.25); arm(sis, 0, 0.15, 0.25); arm(sis, 1, 0.15, 0.25);
        const holders: [Who, number][] = [[me, 0.25], [me, -0.25], [sis, 0.25]];
        bags.forEach((b, i) => {
          if (i < n) { const [h, dz] = holders[i]!; b.position.set(h.position.x, h.position.y + 0.42, h.position.z + dz); }
          else b.position.set(nanu.position.x + 0.05, nanu.position.y + 0.52, nanu.position.z + (i === 1 ? -0.28 : 0.28) + (i === 2 ? 0.05 : 0));
          b.rotation.z = Math.sin(t * 3 + i) * 0.05;
        });
        nanu.position.y = 0.36 + (n < 3 ? 0 : 0);
      };
    },
  },

  'বুলিং দেখলে': {
    ctl: 'পাশের বন্ধুরা কী করল', ends: ['চুপচাপ দেখল', 'বড়কে জানাল'], start: 0, steps: 3,
    say: (p) => [
      'একজনকে খোঁচানো হচ্ছে। সবাই চুপচাপ দেখছে, কেউ কিছু করছে না।',
      'তানিম গিয়ে পাশে দাঁড়াল: চলো, আমাদের সাথে খেলবে। ওকে সরিয়ে নিয়ে গেল।',
      'আর শিক্ষককেও জানাল। শিক্ষক এসে থামালেন, সবার সাথে কথা বলবেন।',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'যাকে খোঁচানো হচ্ছে, তার পাশে দাঁড়াও আর বড়কে জানাও।', at: [0.95, 1], yes: 'চুপ না থেকে পাশে দাঁড়াও। নিজে থামানো নিরাপদ না হলে বড়দের জানাও।' }],
    build(k) {
      outside(k, '#8fbf6a', '#cfe8f5');
      k.box('#d9cbb0', 4.0, 1.2, 0.2, [0, 0.6, -0.9]);
      const victim = kid(k, { shirt: '#9b59b6', lower: '#3a2a5a', glasses: true }, [-0.3, 0, -0.1], 0.3);
      const bully = kid(k, { shirt: '#5a5f68', lower: '#2a2a30', scale: 0.88 }, [0.35, 0, -0.15], -0.8);
      const watchers = [kid(k, { shirt: '#e5484d', lower: '#3a4660' }, [-1.3, 0, 0.35], 0.6), kid(k, { shirt: '#f2c94c', long: true, scarf: '#2e5aa0', lower: '#2e5aa0' }, [0.95, 0, 0.5], -0.5)];
      const teacher = adult(k, { shirt: '#5a6fb3', glasses: true, beard: true, lower: '#2f3e66' }, [1.4, 0, 0.0], -0.9);
      const come = bubble(k, 'চলো, আমাদের সাথে খেলবে', [-0.8, 1.6, 0.4], 0.22), stop_ = bubble(k, 'থামো!', [1.3, 1.9, 0.0], 0.26);
      return (p, t) => {
        const c = Math.round(p * 2);
        victim.mood(c === 0 ? -0.95 : 0.6); victim.position.set(c === 0 ? -0.3 : -0.75, 0, c === 0 ? -0.1 : 0.2); victim.head.rotation.x = c === 0 ? 0.35 : 0;
        if (c === 0) fold(victim); else { arm(victim, 0, 0.2); arm(victim, 1, 0.2); }
        bully.mood(c === 0 ? 0.6 : c === 1 ? -0.2 : -0.4); arm(bully, 1, c === 0 ? 1.4 + Math.sin(t * 5) * 0.2 : 0.2, 0.1); arm(bully, 0, 0.2);
        bully.head.rotation.x = c === 2 ? 0.35 : 0;
        const tanim = watchers[0]!;
        tanim.position.set(c === 0 ? -1.3 : -1.1, 0, c === 0 ? 0.35 : 0.25); tanim.rotation.y = c === 0 ? 0.6 : 0.5;
        arm(tanim, 1, c >= 1 ? 1.2 : 0.15, 0.3); arm(tanim, 0, 0.15); tanim.mood(c === 0 ? -0.3 : 0.6);
        watchers.slice(1).forEach((w, i) => { w.mood(c === 2 ? 0.5 : -0.3); if (c === 0) fold(w); else { arm(w, 0, 0.2); arm(w, 1, 0.2); } void i; });
        teacher.visible = c === 2; teacher.mood(0.2); arm(teacher, 1, 2.0, 0.3); arm(teacher, 0, 0.2);
        come.visible = c === 1; stop_.visible = c === 2;
      };
    },
  },

  'দলবদ্ধ কাজ': {
    ctl: 'কতজন তালে তালে বাইছে', ends: ['কেউ না', 'চারজনই'], start: 0.25, steps: 5,
    say: (p) => { const n = Math.round(p * 4); return n === 0 ? 'চারজন চার দিকে বৈঠা মারছে! নৌকা ঘুরপাক খাচ্ছে, এগোচ্ছে না।'
      : n < 4 ? `${num(n)} জন একসাথে, বাকিরা নিজের মতো। নৌকা হেলেদুলে একটু এগোচ্ছে।`
      : 'এক, দুই, টান! চারজন একসাথে তাল মিলিয়ে বাইছে। নৌকা তরতর করে এগোচ্ছে!'; },
    goals: [{ ask: 'নৌকাটা সবচেয়ে দ্রুত এগিয়ে নাও।', at: [0.95, 1], yes: 'দলে সবাই একে অন্যের কথা শুনে একসাথে কাজ করলে লক্ষ্যে দ্রুত পৌঁছানো যায়।' }],
    eye: 18,
    build(k) {
      k.box(mat('#4fa3d8', { roughness: 0.2 }), 4.0, 0.06, 2.0, [0, 0, 0]);
      k.box('#cfe8f5', 4.0, 1.6, 0.05, [0, 0.8, -1.0]);
      const bank = Array.from({ length: 5 }, (_, i) => k.group(() => { k.rod('#6b4423', 0.05, 0.4, [0, 0.2, 0]); k.ball('#4f9a4a', 0.28, [0, 0.55, 0]); }, [0, 0, -0.85]));
      const boat = k.group(() => { k.box('#8a5a34', 2.4, 0.2, 0.6, [0, 0.12, 0]); k.box('#6b4423', 2.5, 0.06, 0.66, [0, 0.24, 0]); }, [0, 0, 0.2]);
      const rowers: Who[] = [0, 1, 2, 3].map((i) => inside(k, boat, () => kid(k, { shirt: ['#e5484d', '#f2c94c', '#4caf7a', '#9b59b6'][i]!, long: i % 2 === 1, scarf: i === 1 ? '#2e5aa0' : undefined, glasses: i === 2 }, [-0.75 + i * 0.5, 0.2, 0], Math.PI / 2)));
      rowers.forEach((r) => r.legs.forEach((l) => { l.visible = false; }));
      const oars = rowers.map((r) => inside(k, r.limbs[0], () => k.group(() => { k.rod('#c9a063', 0.02, 0.8, [0, -0.6, 0.15]); k.box('#c9a063', 0.04, 0.22, 0.12, [0, -0.98, 0.15]); })));
      void oars;
      const call = bubble(k, 'এক, দুই, টান!', [0.9, 1.4, 0.3], 0.24);
      const wake = puffs(k, 6, '#ffffff', 0.06);
      let x = 0;
      return (p, t, dt) => {
        const n = Math.round(p * 4), speed = n / 4;
        x += dt * speed * 0.8;
        bank.forEach((b, i) => { b.position.x = (((i * 0.84 - x) % 4.2) + 4.2) % 4.2 - 2.1; b.visible = Math.abs(b.position.x) < 1.9; });
        boat.rotation.y = (1 - speed) * Math.sin(t * 1.3) * 0.35; boat.rotation.z = (1 - speed) * Math.sin(t * 2.1) * 0.06;
        rowers.forEach((r, i) => { const inTime = i < n, ph = inTime ? t * 4 : t * (3 + i * 1.3) + i * 2; arm(r, 0, 1.0 + Math.sin(ph) * 0.6, 0.3); arm(r, 1, 1.0 + Math.sin(ph) * 0.6, 0.3); r.mood(n === 4 ? 0.9 : inTime ? 0.4 : -0.3); });
        call.visible = n === 4;
        wake.at(-1.3, 0.05, 0.2, speed, t, 0.15, 0.05);
      };
    },
  },
};
export default scenes;
