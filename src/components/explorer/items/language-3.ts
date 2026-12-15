/** শব্দভাণ্ডার: one real thing for every word, so the word and the picture arrive together. */
import { type CategoryScenes, type Kit, type V3, type Group, clamp, lerp, ramp, mat, metal, mixc, glow, TAU, num } from './kit';
import { pawn, bubble, flower, fish, boat, mango, sun, moon, cloud, beast, slab, house } from './language-parts';

const at = (p: number, n: number) => Math.round(clamp(p) * (n - 1));

function beachBall(k: Kit, pos: V3, r = 0.3) {
  return k.group(() => { ['#e5484d', '#ffd35a', '#3f7fd0', '#ffffff'].forEach((c, i) => k.slice(c, r, i / 4 * TAU, TAU / 4, r * 2, [0, 0, 0]).rotation.x = Math.PI / 2); }, pos);
}
const jack = (k: Kit, pos: V3, s = 1) => k.group((g) => { k.ico(mat('#8fae3a', { flatShading: true }), 0.4, [0, 0, 0], 2).scale.set(0.85, 1.2, 0.85); k.rod('#6b5a2a', 0.04, 0.2, [0, 0.52, 0]); g.scale.setScalar(s); }, pos);
const lychee = (k: Kit, pos: V3, s = 1) => k.group((g) => { for (let i = 0; i < 7; i++) k.ico(mat('#c9303c', { flatShading: true }), 0.1, [Math.cos(i * 2.4) * 0.14 * (i ? 1 : 0), -Math.floor(i / 3) * 0.12, Math.sin(i * 2.4) * 0.14 * (i ? 1 : 0)], 1); k.tube('#5b7f2a', [[0, 0.06, 0], [0.05, 0.25, 0], [0.02, 0.4, 0]], 0.015); g.scale.setScalar(s); }, pos);
const banana = (k: Kit, pos: V3, s = 1) => k.group((g) => { for (let i = 0; i < 4; i++) k.tube('#f4d03f', [[0, 0.3, 0], [0.12 + i * 0.02, 0.12, (i - 1.5) * 0.09], [0.15, -0.15, (i - 1.5) * 0.11], [0.05, -0.35, (i - 1.5) * 0.12]], 0.055); k.rod('#6b5a2a', 0.04, 0.12, [0, 0.36, 0]); g.scale.setScalar(s); }, pos);
const guava = (k: Kit, pos: V3, s = 1) => k.group((g) => { k.ball('#9cc34a', 0.24).scale.set(1, 1.1, 1); k.cone('#5b6a2a', 0.04, 0.06, [0, -0.27, 0], [Math.PI, 0, 0]); k.ball('#7aa33a', 0.08, [0.1, 0.25, 0]).scale.set(1.4, 0.3, 0.7); g.scale.setScalar(s); }, pos);

const potato = (k: Kit, pos: V3, s = 1) => k.group((g) => { k.ball('#b9895a', 0.2).scale.set(1.3, 0.85, 1); for (let i = 0; i < 4; i++) k.ball('#8a6236', 0.02, [Math.cos(i * 1.7) * 0.2, Math.sin(i * 2) * 0.1, 0.18]); g.scale.setScalar(s); }, pos);
const brinjal = (k: Kit, pos: V3, s = 1) => k.group((g) => { k.ball('#5a2a6e', 0.2, [0, -0.08, 0]).scale.set(0.9, 1.5, 0.9); k.cone('#4b7a2a', 0.13, 0.1, [0, 0.22, 0]); k.rod('#4b7a2a', 0.025, 0.12, [0, 0.3, 0]); g.scale.setScalar(s); }, pos);
const gourd = (k: Kit, pos: V3, s = 1) => k.group((g) => { k.lathe('#b6d77a', [[0, -0.5], [0.2, -0.45], [0.26, -0.25], [0.18, 0.05], [0.12, 0.3], [0.1, 0.45], [0, 0.5]]); k.rod('#5b7f2a', 0.02, 0.1, [0, 0.54, 0]); g.scale.setScalar(s); }, pos);
const pumpkin = (k: Kit, pos: V3, s = 1) => k.group((g) => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.ball('#e8892a', 0.2, [Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15]).scale.set(0.8, 1, 0.8); } k.rod('#4b7a2a', 0.03, 0.15, [0, 0.24, 0]); g.scale.setScalar(s); }, pos);

const scenes: CategoryScenes = {
  'ছবি ও শব্দ': {
    ctl: 'কয়টা ছবির নাম মেলালে', ends: ['একটাও না', 'সবগুলো'], start: 0, steps: 5,
    say: (p) => { const n = at(p, 5); return n === 0 ? 'চারটা ছবি, চারটা শব্দ, কিন্তু এলোমেলো। কোন নাম কোন ছবির?' : n < 4 ? `${num(n)}টা মিলেছে! ছবি দেখে নাম পড়লে মাথায় জোড়া বাঁধে।` : 'চারটাই মিলেছে: বল, ফুল, মাছ, নৌকা। ছবি আর শব্দ এখন একসঙ্গে মনে থাকবে।'; },
    goals: [
      { ask: 'চারটা ছবির সঙ্গেই ঠিক নাম মেলাও।', at: [0.95, 1], yes: 'ছবি আর নাম পাশাপাশি দেখলে শব্দটা সহজে মনে থাকে।' },
      { ask: 'এবার শুধু প্রথম দুটো মেলাও: বল আর ফুল।', at: [0.45, 0.55], yes: 'বল গোল, ফুলে পাপড়ি: ছবিই বলে দেয় নাম।' },
    ],
    build(k) {
      const X = [-1.5, -0.5, 0.5, 1.5];
      X.forEach((x) => { k.box('#8c5a34', 0.9, 0.9, 0.08, [x, 1.9, -0.1]); k.box('#fdf6e3', 0.78, 0.78, 0.06, [x, 1.9, -0.06]); });
      beachBall(k, [X[0]!, 1.9, 0.1], 0.28); flower(k, [X[1]!, 1.6, 0.05], '#ff7aa8', 1.1); fish(k, [X[2]!, 1.9, 0.05], '#6fa8dc', 1.0); boat(k, [X[3]!, 1.75, 0.05], 0.4);
      const words = ['বল', 'ফুল', 'মাছ', 'নৌকা'], home: V3[] = [[0.5, 0.4, 0.5], [1.5, 0.4, 0.5], [-1.5, 0.4, 0.5], [-0.5, 0.4, 0.5]];
      const T = words.map((w, i) => k.tile(w, 0.8, 0.4, home[i]!, '#ffe9a8', '#1d2433', 0.1));
      const strings = words.map(() => k.box(glow('#57e4a0'), 0.04, 1, 0.04, [0, 0, 0]));
      return (p, t) => {
        const n = at(p, 5);
        T.forEach((tl, i) => {
          const on = i < n, h = home[i]!;
          tl.position.set(on ? X[i]! : h[0], on ? 1.2 : h[1] + Math.sin(t * 2 + i) * 0.04, on ? 0.1 : h[2]); tl.rotation.z = on ? 0 : Math.sin(i * 3) * 0.15;
          strings[i]!.visible = on; strings[i]!.position.set(X[i]!, 1.4, 0.0); strings[i]!.scale.y = 0.2;
        });
      };
    },
  },

  'রং': {
    ctl: 'কোন রং', ends: ['লাল', 'বেগুনি'], start: 0, steps: 6,
    say: (p) => ['লাল: পাকা টমেটোর রং।', 'হলুদ: পাকা কলার রং।', 'সবুজ: গাছের পাতার রং।', 'আকাশি: নাম এসেছে আকাশ থেকে, হালকা নীল।', 'কমলা: নাম এসেছে কমলা ফল থেকে!', 'বেগুনি: নাম এসেছে বেগুন থেকে!'][at(p, 6)]!,
    goals: [
      { ask: 'কোন রঙের নাম একটা সবজি থেকে এসেছে? সেই রং লাগাও।', at: [0.95, 1], yes: 'বেগুন থেকে বেগুনি।' },
      { ask: 'যে রঙের নাম আকাশ থেকে এসেছে, সেটা খোঁজো।', at: [0.55, 0.65], yes: 'আকাশি: আকাশের মতো হালকা নীল।' },
    ],
    build(k) {
      const C = ['#e5484d', '#f4d03f', '#3d9a4a', '#7cc8f0', '#f08a24', '#7b3fa0'];
      k.box('#8c5a34', 1.7, 1.5, 0.08, [-0.6, 1.55, -0.1]); const sheet = mat('#ffffff'); k.box(sheet, 1.5, 1.3, 0.04, [-0.6, 1.55, -0.04]);
      for (const x of [-1.3, 0.1]) k.box('#6f4526', 0.07, 1.6, 0.07, [x, 0.8, -0.2], [0, 0, x < 0 ? -0.12 : 0.12]);
      const word = k.tile('লাল', 1.0, 0.45, [-0.6, 0.45, 0.25], '#fdf6e3', '#1d2433', 0.1);
      const brush = k.group(() => { k.rod('#c9a36a', 0.035, 0.8, [0, 0.4, 0]); k.rod('#9aa4b5', 0.05, 0.12, [0, 0.02, 0]); }, [0, 0, 0.1]);
      const tip = mat('#e5484d'); k.add(brush); const bristle = k.cone(tip, 0.06, 0.16, [0, -0.08, 0], [Math.PI, 0, 0]); brush.add(bristle);
      k.rod('#c9ced8', 0.62, 0.05, [1.3, 0.03, 0]);
      const things: Group[] = [
        k.group(() => { k.ball('#e2412f', 0.32).scale.y = 0.85; for (let i = 0; i < 5; i++) k.box('#3d8b40', 0.2, 0.03, 0.05, [Math.cos(i * 1.26) * 0.08, 0.27, Math.sin(i * 1.26) * 0.08], [0, -i * 1.26, 0]); }, [1.3, 0.38, 0]),
        k.group(() => { for (let i = 0; i < 3; i++) k.tube('#f4d03f', [[0, 0.4, 0], [0.18, 0.2, (i - 1) * 0.14], [0.2, -0.1, (i - 1) * 0.16], [0.05, -0.35, (i - 1) * 0.16]], 0.08); }, [1.2, 0.5, 0]),
        k.group(() => { for (let i = 0; i < 3; i++) k.shape('#3d9a4a', [[0, 0], [0.18, 0.3], [0, 0.7], [-0.18, 0.3]], 0.03, [(i - 1) * 0.28, 0, 0], [0, 0, (i - 1) * -0.4], true); }, [1.3, 0.1, 0]),
        k.group(() => { k.box('#7cc8f0', 1.1, 0.8, 0.05, [0, 0.45, 0]); cloud(k, [0, 0.5, 0.06], 0.45, '#ffffff'); }, [1.3, 0.1, 0]),
        k.group(() => { k.ball('#f08a24', 0.3); k.ball('#3d8b40', 0.06, [0, 0.3, 0]).scale.set(1.6, 0.5, 0.8); }, [1.3, 0.35, 0]),
        k.group(() => { k.ball('#5a2a6e', 0.22, [0, -0.05, 0]).scale.set(0.9, 1.6, 0.9); k.cone('#4b7a2a', 0.14, 0.12, [0, 0.33, 0]); k.rod('#4b7a2a', 0.03, 0.15, [0, 0.43, 0]); }, [1.3, 0.45, 0]),
      ];
      const splash = k.box(mat('#e5484d'), 1, 1, 0.02, [-0.6, 1.55, -0.01]);
      return (p, t) => {
        const i = at(p, 6), c = C[i]!;
        tip.color.set(c); (splash.material as { color: { set(c: string): void } }).color.set(c);
        const u = (t * 0.5) % 1; splash.scale.set(Math.max(0.01, 1.4 * Math.min(1, u * 1.6)), 1.2, 1); splash.position.x = -1.3 + 0.7 * Math.min(1, u * 1.6);
        brush.position.set(-1.3 + 1.4 * Math.min(1, u * 1.6), 1.55 + Math.sin(u * 30) * 0.35, 0.15); brush.rotation.z = -0.5;
        things.forEach((g, j) => { g.visible = j === i; }); things[i]!.rotation.y = Math.sin(t) * 0.3;
        word.set(['লাল', 'হলুদ', 'সবুজ', 'আকাশি', 'কমলা', 'বেগুনি'][i]!); void sheet;
      };
    },
  },

  'ফল': {
    ctl: 'ঝুড়ি থেকে কোন ফল', ends: ['আম', 'পেয়ারা'], start: 0, steps: 5,
    say: (p) => ['আম: গ্রীষ্মের রসালো মিষ্টি ফল।', 'কাঁঠাল: বাংলাদেশের জাতীয় ফল। গায়ে কাঁটা কাঁটা, ভেতরে মিষ্টি কোয়া।', 'লিচু: লাল খোসা, ভেতরে সাদা রসালো শাঁস।', 'কলা: হলুদ খোসা ছাড়িয়ে খাই, সারা বছর পাওয়া যায়।', 'পেয়ারা: সবুজ, কচকচে, ভেতরে ছোট ছোট বিচি।'][at(p, 5)]!,
    goals: [
      { ask: 'বাংলাদেশের জাতীয় ফলটা ঝুড়ি থেকে তোলো।', at: [0.2, 0.3], yes: 'কাঁঠাল আমাদের জাতীয় ফল।' },
      { ask: 'লাল খোসার থোকা থোকা ফলটা তোলো।', at: [0.45, 0.55], yes: 'লিচু ধরে থোকায় থোকায়।' },
    ],
    build(k) {
      k.lathe(mat('#b8864b', { side: 2 }), [[0, 0], [0.7, 0.02], [0.95, 0.5], [0.92, 0.52], [0.66, 0.06], [0, 0.04]], [-0.8, 0, 0]);
      k.ring('#9a6c35', 0.6, 0.03, [-0.8, 0.9, 0], [0, 0, 0], Math.PI);
      const F = [mango(k, [0, 0, 0], 1), jack(k, [0, 0, 0], 1), lychee(k, [0, 0, 0], 1), banana(k, [0, 0, 0], 1), guava(k, [0, 0, 0], 1)];
      const nest: V3[] = [[-1.2, 0.55, 0.1], [-0.8, 0.6, -0.1], [-0.45, 0.6, 0.15], [-0.9, 0.55, 0.35], [-0.5, 0.5, -0.25]];
      const word = k.tile('আম', 1.1, 0.5, [1.2, 2.2, 0], '#fdf6e3', '#1d2433', 0.1);
      k.rod('#7b6d5d', 0.55, 0.25, [1.2, 0.12, 0]);
      let cur = -1, hop = 1;
      return (p, t, dt) => {
        const i = at(p, 5); if (i !== cur) { cur = i; hop = 0; } hop = Math.min(1, hop + (dt || 1) * 1.5);
        F.forEach((f, j) => {
          if (j === i) { f.position.set(lerp(nest[j]![0], 1.2, hop), lerp(nest[j]![1], 0.8, hop) + Math.sin(hop * Math.PI) * 0.8, lerp(nest[j]![2], 0, hop)); f.scale.setScalar(lerp(0.7, 1.9, hop)); f.rotation.y = t * 0.6; }
          else { f.position.set(...nest[j]!); f.scale.setScalar(0.7); f.rotation.y = j; }
        });
        word.set(['আম', 'কাঁঠাল', 'লিচু', 'কলা', 'পেয়ারা'][i]!);
      };
    },
  },

  'সবজি': {
    ctl: 'হাঁড়িতে কোন সবজি দেবে', ends: ['আলু', 'কুমড়া'], start: 0, steps: 4,
    say: (p) => ['আলু: মাটির নিচে জন্মায়। ভর্তা, ভাজি, তরকারি, সবেতেই চলে।', 'বেগুন: বেগুনি চকচকে, ভাজা খেতে মজা।', 'লাউ: মাচায় ঝোলে, লম্বা আর হালকা সবুজ।', 'কুমড়া: বড়, গোল, ভেতরে কমলা।'][at(p, 4)]!,
    goals: [
      { ask: 'সবচেয়ে বড় গোল কমলা সবজিটা হাঁড়িতে দাও।', at: [0.95, 1], yes: 'কুমড়া: বড়, গোল, ভেতরে কমলা।' },
      { ask: 'মাটির নিচে যে সবজি জন্মায়, সেটা দাও।', at: [0, 0.05], yes: 'আলু মাটির নিচে জন্মায়।' },
    ],
    build(k) {
      k.box('#6a6f7a', 1.3, 0.5, 1.0, [0.4, 0.25, 0]); for (const x of [0.1, 0.7]) k.ring(glow('#ff8a3d'), 0.18, 0.025, [x, 0.52, 0]);
      k.lathe(mat('#9aa4b5', { metalness: 0.5, roughness: 0.35 }), [[0, 0], [0.45, 0.02], [0.55, 0.25], [0.5, 0.5], [0.42, 0.56], [0.44, 0.58], [0.0, 0.58]].map(([r, h]) => [r, h] as [number, number]), [0.4, 0.52, 0]);
      const steam = k.swarm('#ffffff', 14, 0.07, 'ball', { transparent: true, opacity: 0.6 });
      const V = [potato(k, [0, 0, 0], 1.3), brinjal(k, [0, 0, 0], 1.3), gourd(k, [0, 0, 0], 0.9), pumpkin(k, [0, 0, 0], 1.6)];
      const word = k.tile('আলু', 1.0, 0.45, [-1.4, 2.0, 0], '#fdf6e3', '#1d2433', 0.1);
      k.box('#8c5a34', 1.2, 0.08, 0.8, [-1.4, 0.7, 0]); k.box('#6f4526', 0.1, 0.7, 0.6, [-1.4, 0.35, 0]);
      return (p, t) => {
        const i = at(p, 4), u = (t * 0.3) % 1, fall = ramp(u, 0.6, 0.9);
        V.forEach((v, j) => { v.visible = j === i; });
        const v = V[i]!; v.position.set(lerp(-1.4, 0.4, fall), lerp(1.05, 0.95, fall) + Math.sin(fall * Math.PI) * 1.0 - ramp(u, 0.88, 0.97) * 0.5, 0); v.rotation.z = fall * 2;
        v.visible = u < 0.96;
        for (let j = 0; j < 14; j++) { const w = (t * 0.6 + j / 14) % 1; steam.put(j, 0.4 + Math.sin(j * 2 + t) * 0.2, 1.15 + w * 1.0, Math.cos(j) * 0.15, (1 - w) * 1.4); } steam.done();
        word.set(['আলু', 'বেগুন', 'লাউ', 'কুমড়া'][i]!);
      };
    },
  },

  'প্রাণী': {
    ctl: 'কোন প্রাণী ডাকছে', ends: ['বিড়াল', 'বাঘ'], start: 0, steps: 5,
    say: (p) => ['বিড়াল ডাকে মিউ মিউ। ঘরের পোষা প্রাণী।', 'কুকুর ডাকে ঘেউ ঘেউ। বাড়ি পাহারা দেয়।', 'গরু ডাকে হাম্বা। আমাদের দুধ দেয়।', 'ছাগল ডাকে ভ্যা ভ্যা। দাড়ি আছে, শিং আছে।', 'বাঘ গর্জে ওঠে! ছড়ায় বলি হালুম। সুন্দরবনে থাকে।'][at(p, 5)]!,
    goals: [
      { ask: 'কে হাম্বা ডাকে? তাকে সামনে আনো।', at: [0.45, 0.55], yes: 'গরু ডাকে হাম্বা।' },
      { ask: 'ঘেউ ঘেউ করে বাড়ি পাহারা দেয় কে?', at: [0.2, 0.3], yes: 'কুকুর।' },
    ],
    build(k) {
      slab(k, 3.6, 1.6, '#7aa95c');
      const A = (['cat', 'dog', 'cow', 'goat', 'tiger'] as const).map((kind) => beast(k, kind, [0, 0, 0], kind === 'cat' ? 2.0 : kind === 'dog' ? 1.7 : kind === 'goat' ? 1.6 : 1.45));
      const call = bubble(k, '', 0.42, [1.0, 2.1, 0]);
      const word = k.tile('বিড়াল', 1.0, 0.45, [-1.2, 2.1, 0], '#fdf6e3', '#1d2433', 0.1);
      return (p, t) => {
        const i = at(p, 5); A.forEach((a, j) => { a.visible = j === i; });
        const a = A[i]!, u = (t * 0.8) % 1, open = u < 0.4;
        a.position.set(-0.4, 0, 0); a.rotation.y = -0.35; a.head.rotation.z = open ? 0.25 : 0; a.tail.rotation.z = 0.6 + Math.sin(t * 5) * 0.3;
        call.visible = u < 0.75; call.set(['মিউ মিউ', 'ঘেউ ঘেউ', 'হাম্বা', 'ভ্যা ভ্যা', 'হালুম!'][i]!);
        word.set(['বিড়াল', 'কুকুর', 'গরু', 'ছাগল', 'বাঘ'][i]!);
      };
    },
  },

  'পরিবার': {
    ctl: 'কাকে ডাকবে', ends: ['মা', 'খালা'], start: 0, steps: 7,
    say: (p) => ['মা: আমাকে জন্ম দিয়েছেন।', 'বাবা: মায়ের পাশে, আমার বাবা।', 'দাদা: বাবার বাবা।', 'দাদি: বাবার মা।', 'ফুপু: বাবার বোন।', 'নানি: মায়ের মা।', 'খালা: মায়ের বোন। ফুপু আর খালা: কার বোন, তাতেই নাম বদলায়!'][at(p, 7)]!,
    goals: [
      { ask: 'বাবার বোনকে কী ডাকবে? তাঁকে খুঁজে বের করো।', at: [0.62, 0.72], yes: 'বাবার বোন ফুপু।' },
      { ask: 'মায়ের বোন কে?', at: [0.95, 1], yes: 'মায়ের বোন খালা।' },
    ],
    build(k) {
      k.box('#8a6a48', 4.0, 0.1, 0.8, [0, 0.95, -0.6]); k.box('#6d7b93', 4.0, 0.1, 1.0, [0, -0.05, 0.4]);
      const P = [
        pawn(k, { shirt: '#e76f51', long: true, dress: true }, [0.45, 0, 0.4]),
        pawn(k, { shirt: '#3f7fd0' }, [-0.45, 0, 0.4]),
        pawn(k, { shirt: '#d9dbe0', grey: true }, [-1.5, 1.0, -0.6]),
        pawn(k, { shirt: '#9b6fb0', grey: true, long: true, dress: true }, [-0.85, 1.0, -0.6]),
        pawn(k, { shirt: '#3d9a4a', long: true, dress: true }, [-1.35, 0, 0.4]),
        pawn(k, { shirt: '#c06a8a', grey: true, long: true, dress: true }, [1.0, 1.0, -0.6]),
        pawn(k, { shirt: '#f0b429', long: true, dress: true }, [1.35, 0, 0.4]),
      ];
      const me = pawn(k, { shirt: '#57c4b8', scale: 0.7 }, [0, 0, 0.9]);
      const tag = k.text('মা', 0.32, [0, 0, 0], '#ffffff', '#b4437e');
      const glowR = k.ring(glow('#ffd35a', 0.8) as never, 0.35, 0.04, [0, 0.02, 0]);
      k.text('বাবার দিক', 0.22, [-1.2, 2.55, -0.6], '#cfe0ff'); k.text('মায়ের দিক', 0.22, [1.0, 2.55, -0.6], '#ffd0e0');
      return (p, t) => {
        const i = at(p, 7);
        P.forEach((q, j) => { const on = j === i; q.arms(on ? 1.5 + Math.sin(t * 4) * 0.2 : 0.1); q.mood(on ? 1 : 0.4); q.scale.setScalar(on ? 1.12 : 1); });
        const q = P[i]!; tag.position.set(q.position.x, q.position.y + 1.6, q.position.z); tag.set(['মা', 'বাবা', 'দাদা', 'দাদি', 'ফুপু', 'নানি', 'খালা'][i]!);
        glowR.position.set(q.position.x, q.position.y + 0.02, q.position.z);
        me.rotation.y = Math.atan2(q.position.x, 1.2) * 0.6; me.arms(0.2, 1.2);
      };
    },
  },

  'শরীরের অংশ': {
    ctl: 'কোন অংশ ছোঁবে', ends: ['মাথা', 'পা'], start: 0, steps: 7,
    say: (p) => ['মাথা: মাথা নাড়ো। ভেতরে আছে মগজ।', 'চোখ: চোখ পিটপিট! চোখ দিয়ে দেখি।', 'কান: কান দিয়ে শুনি।', 'নাক: নাক দিয়ে গন্ধ নিই আর শ্বাস নিই।', 'মুখ: মুখ দিয়ে খাই আর কথা বলি।', 'হাত: হাত নাড়ো! হাত দিয়ে ধরি, লিখি।', 'পা: পা দিয়ে হাঁটি, দৌড়াই, লাফাই।'][at(p, 7)]!,
    goals: [
      { ask: 'যে অংশ দিয়ে গন্ধ নিই, সেটা দেখাও।', at: [0.45, 0.55], yes: 'নাক দিয়ে গন্ধ নিই।' },
      { ask: 'যা দিয়ে হাঁটি, সেটা ছোঁও।', at: [0.95, 1], yes: 'পা দিয়ে হাঁটি।' },
    ],
    build(k) {
      const kid = k.person({ shirt: '#3f8fd0', scale: 1.4 }, [-0.4, 0, 0]);
      const nose = k.ball('#b0764e', 0.045, [0, -0.03, 0.23]); kid.head.add(nose);
      const point = k.arrow('#ffd35a', [-1, 0, 0], [0, 0, 0], 0.05);
      const word = k.tile('মাথা', 0.9, 0.42, [1.35, 2.3, 0], '#fdf6e3', '#1d2433', 0.1);
      const spots: V3[] = [[-0.4, 2.25, 0.2], [-0.28, 1.83, 0.33], [-0.08, 1.8, 0], [-0.4, 1.75, 0.35], [-0.4, 1.65, 0.33], [-0.05, 0.75, 0.1], [-0.25, 0.15, 0.1]];
      return (p, t) => {
        const i = at(p, 7), s = spots[i]!;
        point.position.set(s[0] + 1.2, s[1], s[2]); point.set(0.9 + Math.sin(t * 5) * 0.08);
        kid.head.rotation.set(0, i === 0 ? Math.sin(t * 4) * 0.4 : 0, 0); kid.arms(0, i === 5 ? 2 + Math.sin(t * 6) * 0.2 : 0);
        kid.mood(i === 4 ? 1 : 0.4); kid.head.scale.y = i === 1 && (t % 1) < 0.15 ? 0.95 : 1;
        kid.position.y = i === 6 ? Math.abs(Math.sin(t * 5)) * 0.15 : 0;
        word.set(['মাথা', 'চোখ', 'কান', 'নাক', 'মুখ', 'হাত', 'পা'][i]!);
      };
    },
  },

  'পোশাক': {
    ctl: 'কোন পোশাক পরবে', ends: ['জামা', 'লুঙ্গি'], start: 0, steps: 5,
    say: (p) => ['জামা: গায়ে পরি, হাতা আছে।', 'প্যান্ট: পায়ে পরি, দুই পায়ে দুই নল।', 'শাড়ি: লম্বা কাপড় পেঁচিয়ে পরে, আঁচল কাঁধে।', 'পাঞ্জাবি: হাঁটু পর্যন্ত লম্বা জামা। ঈদে বা উৎসবে অনেকে পরে।', 'লুঙ্গি: কোমরে পেঁচিয়ে পরি, গ্রামে-শহরে সবখানে।'][at(p, 5)]!,
    goals: [
      { ask: 'লম্বা কাপড় পেঁচিয়ে পরা পোশাক কোনটা?', at: [0.45, 0.55], yes: 'শাড়ি: আঁচল যায় কাঁধে।' },
      { ask: 'হাঁটু পর্যন্ত লম্বা জামাটা পরাও।', at: [0.7, 0.8], yes: 'পাঞ্জাবি।' },
    ],
    build(k) {
      k.rod('#9aa4b5', 0.5, 0.06, [-0.3, 0.03, 0]);
      const skin = '#c48a5e';
      k.ball(skin, 0.22, [-0.3, 2.05, 0]); k.ball('#231915', 0.23, [-0.3, 2.1, -0.04]).scale.set(1, 0.8, 1); k.rod(skin, 0.06, 0.15, [-0.3, 1.8, 0]);
      for (const s of [-1, 1]) { k.taper(skin, 0.06, 0.05, 0.9, [-0.3 + s * 0.11, 0.5, 0]); k.taper(skin, 0.045, 0.05, 0.6, [-0.3 + s * 0.32, 1.42, 0], [0, 0, s * 0.25]); }
      k.lathe('#e8e2d6', [[0, 1.0], [0.2, 1.0], [0.22, 1.4], [0.17, 1.72], [0, 1.75]], [-0.3, 0, 0]);
      const shirt = k.group(() => { k.lathe('#e5484d', [[0, 0.95], [0.24, 0.95], [0.25, 1.4], [0.19, 1.74], [0, 1.77]]); for (const s of [-1, 1]) k.taper('#e5484d', 0.07, 0.08, 0.3, [s * 0.28, 1.58, 0], [0, 0, s * 0.25]); }, [-0.3, 0, 0]);
      const pant = k.group(() => { for (const s of [-1, 1]) k.taper('#2f4a7a', 0.08, 0.09, 0.85, [s * 0.11, 0.55, 0]); k.box('#2f4a7a', 0.42, 0.2, 0.24, [0, 0.98, 0]); }, [-0.3, 0, 0]);
      const saree = k.group(() => { k.lathe('#c2185b', [[0, 0.05], [0.36, 0.05], [0.28, 0.6], [0.24, 1.0], [0.25, 1.4], [0.19, 1.74], [0, 1.77]]); k.box('#ffd35a', 0.12, 0.9, 0.5, [0.05, 1.35, 0], [0, 0, -0.6]); k.ring('#ffd35a', 0.36, 0.02, [0, 0.08, 0]); }, [-0.3, 0, 0]);
      const panj = k.group(() => { k.lathe('#f4f1ea', [[0, 0.55], [0.3, 0.55], [0.26, 1.0], [0.25, 1.4], [0.19, 1.74], [0, 1.77]]); for (const s of [-1, 1]) k.taper('#f4f1ea', 0.07, 0.08, 0.55, [s * 0.32, 1.42, 0], [0, 0, s * 0.25]); for (let j = 0; j < 3; j++) k.ball('#c9a36a', 0.02, [0, 1.55 + j * 0.06, 0.2]); }, [-0.3, 0, 0]);
      const lungi = k.group(() => { k.lathe('#2e7d5b', [[0, 0.1], [0.3, 0.1], [0.26, 0.6], [0.22, 1.0], [0, 1.02]]); for (let j = 0; j < 4; j++) k.ring('#1b4d38', 0.28 - j * 0.015, 0.012, [0, 0.25 + j * 0.2, 0]); }, [-0.3, 0, 0]);
      const word = k.tile('জামা', 1.0, 0.45, [1.25, 1.9, 0], '#fdf6e3', '#1d2433', 0.1);
      const all = [[shirt], [pant], [saree], [panj], [lungi]];
      return (p, t) => {
        const i = at(p, 5); all.forEach((g, j) => g.forEach((x) => { x.visible = j === i; }));
        if (i === 1) shirt.visible = false;
        [shirt, pant, saree, panj, lungi].forEach((g) => { g.rotation.y = Math.sin(t * 0.8) * 0.3; });
        word.set(['জামা', 'প্যান্ট', 'শাড়ি', 'পাঞ্জাবি', 'লুঙ্গি'][i]!);
      };
    },
  },

  'যানবাহন': {
    ctl: 'কোন যানবাহনে চড়বে', ends: ['রিকশা', 'উড়োজাহাজ'], start: 0, steps: 5,
    say: (p) => ['রিকশা: তিন চাকা, প্যাডেল মেরে চালায়। ঢাকার রাস্তায় অনেক।', 'বাস: অনেক মানুষ একসঙ্গে এক শহর থেকে আরেক শহরে।', 'ট্রেন: রেললাইনের ওপর দিয়ে চলে, ঝিকঝিক।', 'নৌকা: নদীর দেশে পানির ওপর দিয়ে চলে।', 'উড়োজাহাজ: আকাশে ওড়ে, দূর দেশে যায়।'][at(p, 5)]!,
    goals: [
      { ask: 'নদী পার হতে কোনটায় চড়বে?', at: [0.7, 0.8], yes: 'নৌকা পানিতে ভাসে।' },
      { ask: 'তিন চাকার, প্যাডেলে চলা যানটা আনো।', at: [0, 0.05], yes: 'রিকশা!' },
    ],
    build(k) {
      const ground = k.box(mat('#5c6472'), 4.2, 0.12, 1.4, [0, -0.06, 0]);
      const rails = k.group(() => { for (const z of [-0.25, 0.25]) k.box('#9aa4b5', 4.2, 0.05, 0.05, [0, 0.03, z]); for (let j = 0; j < 12; j++) k.box('#6b4f2a', 0.1, 0.03, 0.8, [-2 + j * 0.36, 0.01, 0]); });
      const water = k.box(mat('#3b82c4', { roughness: 0.2 }), 4.2, 0.05, 1.4, [0, 0.02, 0]);
      const skyb = k.nofit(k.box('#9fd3f0', 4.4, 2.6, 0.05, [0, 1.3, -0.75]));
      const wheels: Group[] = [];
      const rick = k.group(() => {
        for (const [x, z] of [[-0.45, -0.25], [-0.45, 0.25], [0.45, 0]] as const) wheels.push(k.group(() => { k.ring('#20242e', 0.2, 0.03, [0, 0, 0], [0, 0, 0]); k.box('#c6cede', 0.38, 0.02, 0.02); k.box('#c6cede', 0.02, 0.38, 0.02); }, [x, 0.2, z]));
        k.box('#d64550', 0.5, 0.3, 0.6, [-0.45, 0.6, 0]); k.lathe(mat('#2a2a3a', { side: 2 }), [[0.0, 0.5], [0.35, 0.3], [0.38, 0.0], [0.36, 0.0], [0.33, 0.29], [0, 0.48]], [-0.5, 0.75, 0]).scale.set(1, 1, 1);
        k.rod('#9aa4b5', 0.025, 0.9, [0, 0.45, 0], [0, 0, Math.PI / 2]); k.box('#3a3a4a', 0.2, 0.05, 0.15, [0.4, 0.75, 0]);
        pawn(k, { shirt: '#4a7a9a' }, [0.35, 0.25, 0], Math.PI / 2).scale.setScalar(0.75);
      });
      const bus = k.group(() => { k.box('#2f8a5a', 2.0, 0.9, 0.8, [0, 0.65, 0]); for (let j = 0; j < 5; j++) k.box('#bfe6ff', 0.28, 0.28, 0.02, [-0.75 + j * 0.37, 0.85, 0.41]); for (const x of [-0.6, 0.6]) k.rod('#1b1f29', 0.17, 0.85, [x, 0.17, 0], [Math.PI / 2, 0, 0]); });
      const train = k.group(() => { k.box('#c0392b', 1.0, 0.7, 0.6, [0.9, 0.55, 0]); k.rod('#333', 0.1, 0.35, [1.2, 1.05, 0]); for (let j = 0; j < 2; j++) k.box('#e9b44c', 0.9, 0.6, 0.55, [-0.1 - j * 1.0, 0.5, 0]); for (let j = 0; j < 6; j++) k.rod('#1b1f29', 0.12, 0.66, [1.2 - j * 0.48, 0.14, 0], [Math.PI / 2, 0, 0]); });
      const nb = boat(k, [0, 0.05, 0], 1.3);
      const plane = k.group(() => { k.rod('#f2f5fa', 0.16, 1.5, [0, 0, 0], [0, 0, Math.PI / 2]); k.cone('#f2f5fa', 0.16, 0.3, [0.9, 0, 0], [0, 0, -Math.PI / 2]); k.box('#d0d6e0', 0.4, 0.04, 1.6, [0, 0, 0]); k.box('#e5484d', 0.25, 0.35, 0.04, [-0.7, 0.2, 0]); }, [0, 1.6, 0]);
      const word = k.tile('রিকশা', 1.3, 0.5, [0, 2.5, 0], '#fdf6e3', '#1d2433', 0.1);
      const V = [rick, bus, train, nb, plane]; rick.scale.setScalar(1.5); bus.scale.setScalar(1.15); plane.scale.setScalar(1.3);
      return (p, t, dt) => {
        const i = at(p, 5); V.forEach((v, j) => { v.visible = j === i; });
        ground.visible = i < 2; rails.visible = i === 2; water.visible = i === 3; skyb.visible = i === 4; (ground.material as { color: { set(c: string): void } }).color.set('#5c6472');
        const x = Math.sin(t * 0.6) * 0.8; V[i]!.position.x = x; if (i === 4) V[i]!.position.y = 1.4 + Math.sin(t * 1.2) * 0.15; if (i === 3) V[i]!.rotation.z = Math.sin(t * 2) * 0.05;
        wheels.forEach((w) => { w.rotation.z -= (dt || 0) * 3; });
        word.set(['রিকশা', 'বাস', 'ট্রেন', 'নৌকা', 'উড়োজাহাজ'][i]!);
      };
    },
  },

  'বিপরীত শব্দ': {
    ctl: 'সূর্য কোথায়', ends: ['দুপুর', 'মাঝরাত'], start: 0,
    say: (p) => p < 0.35 ? 'দিন: আলো ঝলমলে, মিনা জেগে খেলছে।'
      : p < 0.65 ? 'সন্ধ্যা নামছে: দিন আর রাতের মাঝামাঝি।'
      : 'রাত: চারদিক অন্ধকার, মিনা ঘুমিয়ে। দিন-রাত, আলো-অন্ধকার, জেগে-ঘুমিয়ে: সব উল্টে গেল!',
    goals: [
      { ask: 'দিনকে তার বিপরীতে নিয়ে যাও।', at: [0.75, 1], yes: 'দিনের বিপরীত রাত, আলোর বিপরীত অন্ধকার।' },
      { ask: 'মিনাকে আবার জাগাও।', at: [0, 0.3], yes: 'ঘুমিয়ের বিপরীত জেগে।' },
    ],
    build(k) {
      const skyM = mat('#9fd3f0', { roughness: 1 }); k.box(skyM, 4.2, 2.8, 0.05, [0, 1.4, -0.9]);
      slab(k, 4.2, 1.8, '#6b8f3a');
      const s = sun(k, [0, 0, -0.8], 0.32), m = moon(k, [0, 0, -0.8], 0.28);
      house(k, [1.3, 0, -0.3], '#e8d2a6', '#b5523b', 1.0);
      const bed = k.group(() => { k.box('#8c6a4a', 1.2, 0.3, 0.6, [0, 0.15, 0]); k.box('#ffffff', 0.3, 0.1, 0.5, [-0.45, 0.35, 0]); }, [-0.6, 0, 0.3]);
      const mina = pawn(k, { shirt: '#e76f51', long: true }, [0, 0, 0.3]);
      const zz = k.text('z z', 0.3, [-0.9, 1.0, 0.3], '#cfe0ff', null);
      const lamp = k.ball(mat('#fff4c4', { emissive: '#ffcc33', emissiveIntensity: 0 }), 0.1, [1.6, 0.45, 0.12]);
      const L = [k.text('দিন', 0.3, [-1.6, 2.6, 0], '#ffffff', '#b4437e'), k.text('আলো', 0.3, [0, 2.6, 0], '#ffffff', '#b4437e'), k.text('জেগে', 0.3, [1.6, 2.6, 0], '#ffffff', '#b4437e')];
      return (p, t) => {
        const a = lerp(0.15, Math.PI + 0.3, p);
        s.position.set(-Math.cos(a) * 1.6 * 0 + lerp(-0.8, -2.2, p), 2.3 - p * 2.6, -0.8); s.visible = p < 0.75;
        m.position.set(lerp(2.0, 0.6, ramp(p, 0.5, 1)), lerp(0.4, 2.2, ramp(p, 0.5, 1)), -0.8); m.visible = p > 0.5;
        skyM.color.copy(p < 0.5 ? mixc('#9fd3f0', '#f0a06a', p * 2) : mixc('#f0a06a', '#141b3a', (p - 0.5) * 2));
        const sleep = p > 0.65; mina.rotation.z = sleep ? Math.PI / 2 : 0; mina.position.set(sleep ? -0.1 : 0.2, sleep ? 0.42 : Math.abs(Math.sin(t * 4)) * 0.08, 0.3); mina.mood(sleep ? 0 : 1); mina.arms(sleep ? 0 : 1.6 + Math.sin(t * 4) * 0.3);
        zz.visible = sleep; zz.position.y = 1.0 + ((t * 0.5) % 1) * 0.3; bed.visible = true;
        (lamp.material as unknown as { emissiveIntensity: number }).emissiveIntensity = ramp(p, 0.5, 0.8) * 1.5;
        L[0]!.set(p > 0.65 ? 'রাত' : 'দিন'); L[1]!.set(p > 0.65 ? 'অন্ধকার' : 'আলো'); L[2]!.set(p > 0.65 ? 'ঘুমিয়ে' : 'জেগে');
      };
    },
  },

  'সমার্থক শব্দ': {
    ctl: 'কোন জিনিসের নাম', ends: ['সূর্য', 'ফুল'], start: 1, steps: 3,
    say: (p) => ['সূর্যের আরও নাম: রবি, ভানু, দিবাকর, তপন। নাম আলাদা, জিনিস একটাই।', 'পানির আরও নাম: জল, বারি, নীর, সলিল। সবই এক গ্লাস পানি!', 'ফুলের আরও নাম: পুষ্প, কুসুম, প্রসূন। কবিতায় এগুলো খুব আসে।'][at(p, 3)]!,
    goals: [
      { ask: 'রবি আর ভানু কার নাম? তাকে সামনে আনো।', at: [0, 0.05], yes: 'রবি, ভানু, দিবাকর, তপন: সবই সূর্য।' },
      { ask: 'জল আর পানি কি এক? দেখাও।', at: [0.45, 0.55], yes: 'জল, পানি, বারি, নীর: একই জিনিসের নানা নাম।' },
    ],
    build(k) {
      const S = sun(k, [0, 1.4, 0], 0.5);
      const G = k.group(() => { k.lathe(mat('#d8ecf6', { transparent: true, opacity: 0.45 }), [[0, 0], [0.32, 0], [0.4, 1.0], [0.37, 1.0], [0.29, 0.04], [0, 0.04]]); k.rod(mat('#4aa8e0', { transparent: true, opacity: 0.8 }), 0.33, 0.7, [0, 0.4, 0]); }, [0, 0.9, 0]);
      const F = flower(k, [0, 0.5, 0], '#ff7aa8', 2.6);
      k.rod('#7b6d5d', 0.6, 0.3, [0, 0.15, 0]);
      const names = [['সূর্য', 'রবি', 'ভানু', 'দিবাকর', 'তপন'], ['পানি', 'জল', 'বারি', 'নীর', 'সলিল'], ['ফুল', 'পুষ্প', 'কুসুম', 'প্রসূন', '']];
      const T = Array.from({ length: 5 }, (_, j) => k.text('', j ? 0.3 : 0.4, [0, 0, 0], '#ffffff', j ? 'rgba(9,14,24,0.82)' : '#b4437e'));
      return (p, t) => {
        const i = at(p, 3); S.visible = i === 0; G.visible = i === 1; F.visible = i === 2; S.rotation.z = t * 0.3;
        T.forEach((x, j) => {
          x.set(names[i]![j]!); x.visible = !!names[i]![j];
          if (j === 0) x.position.set(0, 2.7, 0); else { const a = t * 0.5 + j / 4 * TAU; x.position.set(Math.cos(a) * 1.5, 1.45 + Math.sin(a) * 0.85, Math.sin(a) * 0.3); }
        });
      };
    },
  },

  'ধ্বনি-শব্দ': {
    ctl: 'কোন শব্দ শুনছ', ends: ['ঘড়ি', 'বাজ'], start: 0, steps: 4,
    say: (p) => ['ঘড়ি চলে টিকটিক টিকটিক। শব্দটাই যেন ঘড়ির আওয়াজ!', 'দরজায় ঠকঠক! কেউ এসেছে।', 'ঘণ্টা বাজে ঢং ঢং।', 'আকাশে বাজ পড়ে কড়কড়, বৃষ্টি নামে ঝমঝম।'][at(p, 4)]!,
    goals: [
      { ask: 'কোন শব্দ শুনে বোঝো কেউ দরজায় এসেছে?', at: [0.28, 0.38], yes: 'ঠকঠক: টোকার আওয়াজ নকল করা শব্দ।' },
      { ask: 'কড়কড় শব্দটা কার?', at: [0.95, 1], yes: 'বাজের। এমন শব্দকে বলে ধ্বনি-শব্দ।' },
    ],
    build(k) {
      const clock = k.group(() => { k.box('#7a4b2c', 0.9, 1.9, 0.5, [0, 0.95, 0]); k.disc('#fdf6e3', 0.32, [0, 1.5, 0.26], [0, 0, 0]); k.box('#1d2433', 0.03, 0.22, 0.02, [0, 1.58, 0.27]); k.box('#1d2433', 0.16, 0.03, 0.02, [0.07, 1.5, 0.27]); k.box('#3a2414', 0.6, 0.8, 0.02, [0, 0.6, 0.26]); });
      const pend = k.group(() => { k.rod('#d9a628', 0.015, 0.55, [0, -0.28, 0]); k.ball(metal('#c9a43a'), 0.09, [0, -0.58, 0]); }, [0, 1.1, 0.28]); clock.add(pend);
      const door = k.group(() => { k.box('#e8d2a6', 2.0, 2.2, 0.2, [0, 1.1, -0.15]); k.box('#7a4b2c', 0.9, 1.8, 0.1, [0, 0.9, 0]); k.ball('#e8c25a', 0.05, [0.3, 0.9, 0.07]); });
      const fist = k.group(() => { k.ball('#c48a5e', 0.14); k.taper('#3f8fd0', 0.08, 0.09, 0.6, [0.35, 0, 0], [0, 0, Math.PI / 2]); }, [0.4, 1.3, 0.25]);
      const bellG = k.group(() => { k.box('#6f4526', 1.6, 0.12, 0.12, [0, 2.2, 0]); for (const x of [-0.7, 0.7]) k.box('#6f4526', 0.12, 2.2, 0.12, [x, 1.1, 0]); });
      const bell = k.group(() => { k.lathe(mat('#d9a628', { metalness: 0.6, roughness: 0.3 }), [[0, 0], [0.12, 0], [0.16, -0.2], [0.3, -0.55], [0.32, -0.6], [0, -0.6]].map(([r, h]) => [r, h] as [number, number])); k.ball('#7a5a1a', 0.07, [0, -0.6, 0]); }, [0, 2.12, 0]); bellG.add(bell);
      const storm = k.group(() => { cloud(k, [0, 2.1, 0], 1.3, '#6f7888'); k.shape(mat('#ffe14a', { emissive: '#ffcc00', emissiveIntensity: 1 }), [[0, 1.6], [0.35, 1.6], [0.15, 1.0], [0.4, 1.0], [-0.1, 0.0], [0.05, 0.75], [-0.2, 0.75]], 0.08, [0, 0.1, 0]); });
      const bolt = storm.children[storm.children.length - 1]!;
      const drops = k.swarm('#8fc8ff', 40, 0.03, 'drop');
      const call = bubble(k, '', 0.4, [1.4, 2.2, 0.3]);
      const S = [clock, door, bellG, storm];
      return (p, t) => {
        const i = at(p, 4); S.forEach((s, j) => { s.visible = j === i; }); fist.visible = i === 1;
        pend.rotation.z = Math.sin(t * 6) * 0.35;
        const knock = Math.abs(Math.sin(t * 7)); fist.position.z = 0.15 + knock * 0.3;
        bell.rotation.z = Math.sin(t * 3) * 0.5;
        bolt.visible = (t * 1.5) % 1 < 0.35;
        for (let j = 0; j < 40; j++) { const u = (t * 1.6 + j / 40) % 1; drops.put(j, -1.2 + (j * 0.61 % 1) * 2.4, 1.8 - u * 1.8, (j * 0.37 % 1) - 0.5, i === 3 ? 1 : 0); } drops.done();
        call.set(['টিকটিক', 'ঠকঠক!', 'ঢং ঢং', 'কড়কড়!'][i]!);
      };
    },
  },
};


export default scenes;
