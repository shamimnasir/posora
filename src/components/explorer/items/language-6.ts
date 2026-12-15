/** ইংরেজি সেতু: English words met through things a child can see, count, colour and say. */
import { type CategoryScenes, type Kit, type V3, type Group, clamp, lerp, ramp, mat, mixc, num } from './kit';
import { pawn, bubble, book, mango, fish, slab, sun, moon, house, beast, tree } from './language-parts';

const at = (p: number, n: number) => Math.round(clamp(p) * (n - 1));
const card = (k: Kit, text: string, w: number, h: number, pos: V3, col = '#fdf6e3', ink = '#1d2433') => k.tile(text, w, h, pos, col, ink, 0.1);

const AZ: [string, string][] = [
  ['Apple', 'আপেল'], ['Ball', 'বল'], ['Cat', 'বিড়াল'], ['Dog', 'কুকুর'], ['Egg', 'ডিম'], ['Fish', 'মাছ'], ['Goat', 'ছাগল'], ['Hat', 'টুপি'],
  ['Ink', 'কালি'], ['Jug', 'জগ'], ['Kite', 'ঘুড়ি'], ['Lion', 'সিংহ'], ['Moon', 'চাঁদ'], ['Nest', 'পাখির বাসা'], ['Owl', 'পেঁচা'], ['Pen', 'কলম'],
  ['Queen', 'রানি'], ['Rose', 'গোলাপ'], ['Sun', 'সূর্য'], ['Tree', 'গাছ'], ['Umbrella', 'ছাতা'], ['Van', 'ভ্যান'], ['Water', 'পানি'],
  ['Xylophone', 'জাইলোফোন'], ['Yellow', 'হলুদ'], ['Zebra', 'জেব্রা'],
];

function apple(k: Kit, pos: V3, s = 1): Group {
  return k.group((g) => { k.ball(mat('#d83a3a', { roughness: 0.35 }), 0.16, [0, 0.15, 0]).scale.set(1.05, 0.95, 1.05); k.rod('#5a3a1e', 0.015, 0.08, [0, 0.32, 0]); k.ball('#4c9a3a', 0.05, [0.05, 0.33, 0]).scale.set(1.4, 0.4, 0.8); g.scale.setScalar(s); }, pos);
}

const scenes: CategoryScenes = {
  'A–Z': {
    ctl: 'কোন বর্ণ', ends: ['A', 'Z'], start: 0, steps: 26,
    say: (p) => { const i = at(p, 26), [w, bn] = AZ[i]!, L = w[0]!; return `${L}: বড় হাতের ${L}, ছোট হাতের ${L.toLowerCase()}। ${L} দিয়ে ${w}, মানে ${bn}।`; },
    goals: [
      { ask: 'চাঁদের ইংরেজি Moon। এর প্রথম বর্ণটা খুঁজে বের করো।', at: [0.46, 0.5], yes: 'M: বড় হাতের M, ছোট হাতের m।' },
      { ask: 'বর্ণমালার একদম শেষ বর্ণে যাও।', at: [0.98, 1], yes: 'Z: ইংরেজিতে ছাব্বিশটা বর্ণ, শেষেরটা Z।' },
    ],
    build(k) {
      slab(k, 4.2, 1.6, '#6d7b93');
      const big = card(k, 'A', 0.9, 0.9, [-0.75, 0.55, 0.2], '#e5484d', '#ffffff'), small = card(k, 'a', 0.6, 0.6, [0.15, 0.4, 0.3], '#3f7fd0', '#ffffff');
      big.scale.z = small.scale.z = 4;
      const word = card(k, 'Apple', 1.6, 0.5, [0.0, 1.55, 0.1], '#fdf6e3'), bn = card(k, 'আপেল', 1.4, 0.45, [0.0, 2.1, 0.1], '#ffe9a8');
      const kid = pawn(k, { shirt: '#2f8a5a' }, [1.4, 0, 0.3], -0.6);
      const row = AZ.map(([w], i) => k.text(w[0]!, 0.24, [-2.0 + (i % 13) * 0.33, i < 13 ? 3.0 : 2.65, -0.2], '#ffffff', null)); const base = row.map((r) => r.scale.clone());
      return (p, t) => {
        const i = at(p, 26), [w, b] = AZ[i]!;
        big.set(w[0]!); small.set(w[0]!.toLowerCase()); word.set(w); bn.set(b);
        row.forEach((r, j) => { r.position.y = (j < 13 ? 3.0 : 2.65) + (j === i ? 0.1 + Math.sin(t * 4) * 0.03 : 0); r.scale.copy(base[j]!).multiplyScalar(j === i ? 1.6 : 1); });
        kid.arms(0.2, 1.3); kid.mood(1); big.rotation.y = Math.sin(t) * 0.15;
      };
    },
  },

  'ফনিক্স': {
    ctl: 'ধ্বনিগুলো কতটা কাছে', ends: ['আলাদা', 'জোড়া'], start: 0,
    say: (p) => p < 0.35 ? 'c বলে ক্‌, a বলে অ্যা, t বলে ট্‌। আলাদা আলাদা তিনটে ধ্বনি।'
      : p < 0.8 ? 'ধ্বনিগুলো কাছে আসছে: ক্‌... অ্যা... ট্‌... তাড়াতাড়ি বলো!'
      : 'ক্যাট! তিনটে ধ্বনি জুড়ে হলো cat, মানে বিড়াল। এভাবেই ফনিক্সে পড়া শেখা হয়।',
    goals: [
      { ask: 'ধ্বনিগুলো জুড়ে দিয়ে শব্দটা পড়ো।', at: [0.82, 1], yes: 'c, a, t জুড়ে cat: বিড়াল এসে হাজির!' },
      { ask: 'আবার আলাদা করে প্রতিটা ধ্বনি শোনো।', at: [0, 0.2], yes: 'একেকটা বর্ণের নিজের একটা ধ্বনি আছে।' },
    ],
    build(k) {
      slab(k, 3.8, 1.4, '#7aa95c');
      const T = ['c', 'a', 't'].map((l, i) => card(k, l, 0.6, 0.6, [0, 0, 0], ['#ffd6e0', '#c8f0ff', '#ffe9a8'][i]));
      const S = ['ক্‌', 'অ্যা', 'ট্‌'].map((s) => bubble(k, s, 0.3, [0, 0, 0]));
      const cat = beast(k, 'cat', [0, 0, 0.3], 1.8);
      const kid = pawn(k, { shirt: '#f0b429', long: true }, [-1.5, 0, 0.4], 0.5);
      const word = card(k, 'cat', 1.3, 0.6, [0, 2.6, 0], '#b4437e', '#ffffff');
      return (p, t) => {
        const u = ramp(p, 0, 0.8), gap = lerp(1.3, 0.62, u);
        T.forEach((tl, i) => { tl.position.set((i - 1) * gap, 1.9, 0); tl.rotation.z = (1 - u) * Math.sin(t * 2 + i) * 0.1; });
        S.forEach((s, i) => { s.position.set((i - 1) * gap, 1.3, 0.2); s.visible = p < 0.8 && Math.floor(t * 1.5) % 3 === i || p < 0.35; });
        const done = ramp(p, 0.8, 0.95); word.visible = done > 0; word.scale.setScalar(Math.max(0.01, done));
        cat.visible = done > 0.02; cat.scale.setScalar(Math.max(0.01, done) * 1.8); cat.rotation.y = -0.5 + Math.sin(t) * 0.2; cat.tail.rotation.z = Math.sin(t * 4) * 0.4; kid.arms(0.2, 1.4); kid.mood(lerp(0.2, 1, done));
      };
    },
  },

  'দৈনন্দিন শব্দ': {
    ctl: 'কোন শব্দ', ends: ['Hello', 'Sorry'], start: 0, steps: 4,
    say: (p) => ['Hello! মানে ওহে বা নমস্কার: দেখা হলে হাত নেড়ে বলি।', 'Water মানে পানি। তেষ্টা পেলে বলো: Water, please।', 'Thank you মানে ধন্যবাদ: কেউ কিছু দিলে বলি।', 'Sorry মানে দুঃখিত: ভুল করে ফেললে বলি।'][at(p, 4)]!,
    goals: [
      { ask: 'মিনার তেষ্টা পেয়েছে। কোন শব্দ বলবে?', at: [0.28, 0.38], yes: 'Water: পানি।' },
      { ask: 'বন্ধু উপহার দিল। কী বলবে?', at: [0.62, 0.72], yes: 'Thank you: ধন্যবাদ।' },
    ],
    build(k) {
      slab(k, 3.8, 1.4, '#6d7b93');
      const mina = pawn(k, { shirt: '#e76f51', long: true }, [-0.7, 0, 0.2], 0.6), raj = pawn(k, { shirt: '#3f8fd0' }, [0.8, 0, 0.2], -0.6);
      const glass = k.group(() => { k.lathe(mat('#cfe8ff', { transparent: true, opacity: 0.5 }), [[0, 0], [0.12, 0], [0.14, 0.35], [0.13, 0.35], [0.11, 0.02], [0, 0.02]]); k.rod('#4a9ae0', 0.11, 0.22, [0, 0.13, 0]); }, [0.4, 0.95, 0.4]);
      const gift = k.group(() => { k.box('#8e5ad6', 0.4, 0.3, 0.3); k.box('#ffd35a', 0.06, 0.32, 0.32); k.box('#ffd35a', 0.42, 0.32, 0.06); }, [0, 1.0, 0.4]);
      const spill = k.disc('#4a9ae0', 0.3, [-0.1, 0.01, 0.5]); const cup = k.rod('#e8edf3', 0.1, 0.2, [0.1, 0.1, 0.5], [0, 0, Math.PI / 2]);
      const say = bubble(k, 'Hello!', 0.42, [-0.7, 1.9, 0.2]), word = card(k, 'Hello', 1.6, 0.5, [0, 2.65, 0], '#ffe9a8');
      return (p, t) => {
        const i = at(p, 4); word.set(['Hello', 'Water', 'Thank you', 'Sorry'][i]!); say.set(['Hello!', 'Water, please!', 'Thank you!', 'Sorry!'][i]!);
        glass.visible = i === 1; gift.visible = i === 2; spill.visible = cup.visible = i === 3;
        mina.arms(0.1, i === 0 ? 2.2 + Math.sin(t * 8) * 0.3 : i === 2 ? 1.1 : 0.2); raj.arms(i === 1 || i === 2 ? 1.1 : 0.15, i === 0 ? 2.2 + Math.sin(t * 8 + 1) * 0.3 : 0.15);
        mina.mood(i === 3 ? -0.5 : 1); raj.mood(i === 3 ? 0.2 : 1); mina.head.rotation.x = i === 3 ? 0.3 : 0;
        gift.position.x = lerp(0.4, -0.25, (Math.sin(t * 1.5) + 1) / 2);
      };
    },
  },

  'সংখ্যা': {
    ctl: 'কটা আপেল', ends: ['এক', 'দশ'], start: 0.12,
    say: (p) => { const n = 1 + Math.round(p * 9), w = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n - 1]!; return `${num(n)}টা আপেল। ইংরেজিতে ${num(n)} হলো ${w}।`; },
    goals: [
      { ask: 'ঝুড়িতে five টা আপেল রাখো।', at: [0.4, 0.49], yes: 'five মানে পাঁচ: ৫।' },
      { ask: 'এবার ten পর্যন্ত গোনো।', at: [0.95, 1], yes: 'ten মানে দশ: ১০।' },
    ],
    build(k) {
      k.box('#8c5a34', 3.4, 0.1, 1.0, [0, 0.6, 0]); for (const x of [-1.5, 1.5]) for (const z of [-0.4, 0.4]) k.box('#6f4526', 0.08, 0.6, 0.08, [x, 0.3, z]);
      const A = Array.from({ length: 10 }, (_, i) => apple(k, [-1.4 + (i % 5) * 0.7, 0.65, i < 5 ? -0.2 : 0.25], 1.3));
      const word = card(k, 'one', 1.6, 0.55, [-0.8, 2.0, 0], '#fdf6e3'), digit = card(k, '১', 0.8, 0.8, [0.9, 2.0, 0], '#b4437e', '#ffffff');
      return (p, t) => {
        const n = 1 + Math.round(p * 9);
        A.forEach((a, i) => { a.visible = i < n; a.position.y = 0.65 + (i === n - 1 ? Math.abs(Math.sin(t * 4)) * 0.15 : 0); });
        word.set(['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n - 1]!); digit.set(num(n));
      };
    },
  },

  'রং': {
    ctl: 'কোন রঙের ক্রেয়ন', ends: ['red', 'purple'], start: 0, steps: 6,
    say: (p) => ['red মানে লাল। লাল ক্রেয়ন দিয়ে তারাটা রাঙাই।', 'blue মানে নীল, আকাশের মতো।', 'green মানে সবুজ, পাতার মতো।', 'yellow মানে হলুদ, সূর্যমুখীর মতো।', 'orange মানে কমলা। orange আবার কমলালেবুর নামও!', 'purple মানে বেগুনি, বেগুনের মতো।'][at(p, 6)]!,
    goals: [
      { ask: 'তারাটা আকাশের রঙে রাঙাও।', at: [0.15, 0.25], yes: 'blue: নীল।' },
      { ask: 'বেগুনের রঙের ক্রেয়নটা নাও।', at: [0.95, 1], yes: 'purple: বেগুনি।' },
    ],
    build(k) {
      const C = ['#e23b3b', '#2f6fdc', '#2fa24a', '#f5c518', '#f08a24', '#8e44c8'];
      k.box('#f3efe6', 2.4, 0.03, 1.6, [0.3, 0.02, 0]);
      const star: [number, number][] = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.28 : 0.65; star.push([Math.cos(a) * r, Math.sin(a) * r]); }
      const sm = mat('#e23b3b'); k.shape(sm, star, 0.05, [0.3, 0.04, 0], [-Math.PI / 2, 0, 0]);
      const box = k.box('#ffd35a', 1.1, 0.35, 0.3, [-1.4, 0.17, 0.3]);
      const cr = C.map((c, i) => k.group(() => { k.rod(c, 0.05, 0.5, [0, 0.25, 0]); k.cone(c, 0.05, 0.12, [0, 0.56, 0]); k.rod('#ffffff', 0.052, 0.18, [0, 0.25, 0]); }, [-1.8 + i * 0.16, 0.2, 0.3]));
      const word = card(k, 'red', 1.3, 0.5, [0.3, 1.9, 0], '#fdf6e3');
      void box;
      return (p, t) => {
        const i = at(p, 6); sm.color.copy(mixc(C[i]!, C[i]!, 0)); word.set(['red', 'blue', 'green', 'yellow', 'orange', 'purple'][i]!);
        cr.forEach((g, j) => { if (j === i) { g.position.set(0.3 + Math.cos(t * 3) * 0.45, 0.1, Math.sin(t * 3) * 0.3); g.rotation.set(0.3, 0, -0.5); } else { g.position.set(-1.8 + j * 0.16, 0.2, 0.3); g.rotation.set(0, 0, 0); } });
      };
    },
  },

  'বাংলা ↔ ইংরেজি': {
    ctl: 'গাড়িটা সেতুর কোন পারে', ends: ['বাংলা পার', 'ইংরেজি পার'], start: 0.1,
    say: (p) => p < 0.45 ? 'বাংলা পারে জিনিসগুলোর নাম বই, আম, মাছ। গাড়িটা সেতু পার করো।'
      : p < 0.55 ? 'সেতুর মাঝখানে: একই জিনিস, দুই ভাষায় দুই নাম।'
      : 'ইংরেজি পারে এসে নাম হলো book, mango, fish। জিনিস বদলায়নি, শুধু নাম বদলেছে।',
    goals: [
      { ask: 'গাড়িটা ইংরেজি পারে নিয়ে যাও।', at: [0.8, 1], yes: 'বই হলো book, আম হলো mango, মাছ হলো fish।' },
      { ask: 'আবার বাংলা পারে ফিরিয়ে আনো।', at: [0, 0.2], yes: 'book আবার হলো বই।' },
    ],
    build(k) {
      k.box('#3b82c4', 1.4, 0.06, 1.8, [0, 0.03, 0]);
      k.box('#7aa95c', 1.5, 0.4, 1.8, [-1.45, 0.2, 0]); k.box('#7aa95c', 1.5, 0.4, 1.8, [1.45, 0.2, 0]);
      k.box('#a87a4a', 1.6, 0.08, 0.7, [0, 0.42, 0]); for (const z of [-0.35, 0.35]) { k.box('#7a5233', 1.6, 0.05, 0.04, [0, 0.75, z]); for (let j = 0; j < 5; j++) k.rod('#7a5233', 0.02, 0.33, [-0.7 + j * 0.35, 0.6, z]); }
      tree(k, [-1.9, 0.4, -0.7], 0.7); house(k, [1.8, 0.4, -0.5], '#e8d2a6', '#8c4a33', 0.6);
      const cart = k.group(() => { k.box('#c0392b', 0.9, 0.3, 0.5, [0, 0.35, 0]); for (const x of [-0.3, 0.3]) for (const z of [-0.27, 0.27]) k.rod('#333', 0.1, 0.05, [x, 0.12, z], [Math.PI / 2, 0, 0]); });
      const items = [book(k, [0, 0, 0], '#3f7fd0', 1.2), mango(k, [0, 0, 0], 0.9), fish(k, [0, 0, 0], '#9fb7c9', 0.8)];
      items.forEach((it, j) => { cart.add(it); it.position.set(-0.28 + j * 0.28, 0.55, 0); });
      const tags = ['বই', 'আম', 'মাছ'].map((w) => k.text(w, 0.26, [0, 0, 0], '#ffffff', '#b4437e'));
      const kid = pawn(k, { shirt: '#2f8a5a' }, [0, 0, 0], Math.PI / 2);
      k.text('বাংলা', 0.32, [-1.45, 1.9, 0.3], '#1d2433', '#ffe9a8'); k.text('English', 0.32, [1.45, 1.9, 0.3], '#1d2433', '#c8f0ff');
      return (p, t) => {
        const x = lerp(-1.15, 1.45, p), y = Math.abs(x) < 0.75 ? 0.46 : 0.4; cart.position.set(x, y, 0.1); kid.position.set(x - 0.7, y, 0.1);
        kid.arms(1.2, 1.2); kid.position.y += Math.abs(Math.sin(t * 6)) * 0.03;
        const en = p >= 0.5;
        tags.forEach((tg, j) => { tg.set(en ? ['book', 'mango', 'fish'][j]! : ['বই', 'আম', 'মাছ'][j]!); tg.position.set(x - 0.72 + j * 0.72, y + 1.0 + (j === 1 ? 0.3 : 0), 0.3); tg.rotation.z = 0; });
      };
    },
  },

  'সহজ বাক্য': {
    ctl: 'কোন কথা', ends: ['নাম', 'কোথায়'], start: 0, steps: 3,
    say: (p) => ['What is your name? মানে তোমার নাম কী? উত্তর: My name is Mina, আমার নাম মিনা।', 'How are you? মানে তুমি কেমন আছ? উত্তর: I am fine, আমি ভালো আছি।', 'Where are you going? মানে কোথায় যাচ্ছ? উত্তর: I am going to school, স্কুলে যাচ্ছি।'][at(p, 3)]!,
    goals: [
      { ask: 'বন্ধু কেমন আছে, ইংরেজিতে জিজ্ঞেস করো।', at: [0.45, 0.55], yes: 'How are you? I am fine.' },
      { ask: 'মিনা কোথায় যাচ্ছে, সেটা জানো।', at: [0.95, 1], yes: 'I am going to school: আমি স্কুলে যাচ্ছি।' },
    ],
    build(k) {
      slab(k, 4.0, 1.4, '#7aa95c');
      const raj = pawn(k, { shirt: '#3f8fd0' }, [-0.9, 0, 0.2], 0.7), mina = pawn(k, { shirt: '#e76f51', long: true }, [0.5, 0, 0.2], -0.7);
      const bag = k.box('#8e5ad6', 0.3, 0.35, 0.15, [0.5, 0.75, -0.05]);
      const school = k.group(() => { k.box('#f3d9a8', 1.0, 0.7, 0.4, [0, 0.35, 0]); k.box('#b5523b', 1.1, 0.08, 0.5, [0, 0.74, 0]); k.box('#7a4b2c', 0.2, 0.35, 0.02, [0, 0.18, 0.21]); k.rod('#888', 0.015, 0.6, [0.4, 1.05, 0]); k.box('#0d7a4a', 0.25, 0.16, 0.01, [0.53, 1.25, 0]); k.disc('#d23b3b', 0.05, [0.53, 1.25, 0.01], [0, 0, 0]); }, [1.6, 0, -0.4]);
      const q = bubble(k, 'What is your name?', 0.28, [-0.9, 1.85, 0.2]), a = bubble(k, 'My name is Mina.', 0.28, [0.6, 1.45, 0.2]);
      return (p, t) => {
        const i = at(p, 3);
        q.set(['What is your name?', 'How are you?', 'Where are you going?'][i]!); a.set(['My name is Mina.', 'I am fine.', 'I am going to school.'][i]!);
        a.position.y = 1.45 + Math.sin(t * 2) * 0.03;
        raj.arms(0.2, 0.9); mina.arms(i === 2 ? 1.0 : 0.2, i === 1 ? 2.0 : 0.3); mina.mood(1); raj.mood(0.8);
        school.visible = i === 2; bag.visible = i === 2; mina.rotation.y = i === 2 ? -0.7 + Math.sin(t) * 0.3 : -0.7;
      };
    },
  },

  'সম্ভাষণ': {
    ctl: 'দিনের কোন সময়', ends: ['সকাল', 'রাত'], start: 0.1,
    say: (p) => p < 0.3 ? 'সকালে দেখা হলে বলি Good morning, মানে সুপ্রভাত।'
      : p < 0.6 ? 'দুপুর গড়িয়ে বিকেল: এখন বলি Good afternoon।'
      : p < 0.85 ? 'সন্ধ্যা নামল, দেখা হলে বলি Good evening।'
      : 'ঘুমাতে যাওয়ার আগে বলি Good night, মানে শুভরাত্রি।',
    goals: [
      { ask: 'ঘুমাতে যাওয়ার সময় হোক। কী বলবে?', at: [0.86, 1], yes: 'Good night: শুভরাত্রি।' },
      { ask: 'বিকেলে দেখা হলে কোন সম্ভাষণ?', at: [0.32, 0.58], yes: 'Good afternoon: বিকেলের সম্ভাষণ।' },
    ],
    build(k) {
      const skyM = mat('#9fd3f0', { roughness: 1 }); k.nofit(k.box(skyM, 4.4, 3.0, 0.05, [0, 1.5, -1.0]));
      slab(k, 4.0, 1.6, '#7aa95c');
      const s = sun(k, [0, 0, -0.8], 0.35), m = moon(k, [0, 0, -0.8], 0.3);
      house(k, [1.4, 0, -0.4], '#e8d2a6', '#b5523b', 0.9);
      const mom = pawn(k, { shirt: '#c2185b', long: true, dress: true }, [-1.2, 0, 0.3], 0.6), kid = pawn(k, { shirt: '#3f8fd0' }, [0, 0, 0.3], -0.6);
      const bed = k.group(() => { k.box('#8c6a4a', 1.2, 0.25, 0.6, [0, 0.12, 0]); k.box('#ffffff', 0.3, 0.08, 0.45, [-0.45, 0.29, 0]); }, [0.1, 0, 0.3]);
      const blanket = k.box('#6a8fd8', 0.75, 0.08, 0.62, [0.3, 0.3, 0.3]);
      const word = bubble(k, 'Good morning!', 0.34, [-1.2, 1.85, 0.3]);
      return (p, t) => {
        const a = lerp(0.15, 2.9, clamp(p / 0.8));
        s.position.set(-Math.cos(a) * 1.7, 0.4 + Math.sin(a) * 2.0, -0.8); s.visible = p < 0.82;
        m.position.set(1.0, lerp(0.5, 2.5, ramp(p, 0.7, 1)), -0.8); m.visible = p > 0.7;
        skyM.color.copy(p < 0.6 ? mixc('#ffd9a8', '#9fd3f0', ramp(p, 0, 0.25)) : p < 0.85 ? mixc('#9fd3f0', '#e08a5a', ramp(p, 0.55, 0.8)) : mixc('#e08a5a', '#141b3a', ramp(p, 0.8, 0.95)));
        const night = p >= 0.85; bed.visible = blanket.visible = night;
        kid.position.set(night ? 0.65 : 0, night ? 0.35 : 0, 0.3); kid.rotation.set(0, night ? 0 : -0.6, night ? Math.PI / 2 : 0);
        kid.arms(0.15, night ? 0.1 : 2.1 + Math.sin(t * 6) * 0.3); kid.mood(night ? 0.3 : 1); mom.arms(0.2, 1.8 + Math.sin(t * 6 + 1) * 0.3);
        word.set(p < 0.3 ? 'Good morning!' : p < 0.6 ? 'Good afternoon!' : p < 0.85 ? 'Good evening!' : 'Good night!');
      };
    },
  },
};

export default scenes;
