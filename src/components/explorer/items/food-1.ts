/** আমার থালা: meals through the day, as things a child can try. */
import { type CategoryScenes, type Kit, type V3, clamp, lerp, ramp, pick, num, mat, glass, glow, mixc } from './kit';
import { COL, table, plate, bowl, cup, clock, grains, discPt, heap } from './food-parts';

/** A school desk whose top is at y = 0.72, in front of where a child stands. */
function desk(k: Kit, pos: V3 = [0, 0, 0], w = 1.3) {
  return k.group(() => {
    k.box('#b07a45', w, 0.08, 0.6, [0, 0.72, 0]);
    k.box('#8a5a30', w - 0.06, 0.62, 0.05, [0, 0.38, 0.27]);
    for (const s of [-1, 1]) k.box('#6b4524', 0.06, 0.7, 0.55, [s * (w / 2 - 0.05), 0.35, 0]);
  }, pos);
}
/** A pile of cooked rice on a plate. */
function rice(k: Kit, n = 40) { return grains(k, n, COL.rice, 0.045, 0.02, { roughness: 0.7 }); }

/** A line graph on a board: x 0..1 maps to width w, y 0..1 to height h. */
function graph(k: Kit, pos: V3, w: number, h: number, col: string, yLabel: string) {
  const g = k.group(() => {
    k.box('#1d2a44', w + 0.25, h + 0.25, 0.04, [w / 2, h / 2, -0.04]);
    k.box('#c9d2e2', w, 0.025, 0.02, [w / 2, 0, 0]); k.box('#c9d2e2', 0.025, h, 0.02, [0, h / 2, 0]);
  }, pos);
  const keep = k.at; k.at = g;
  const pts = (ys: number[]) => ys.map((y, i) => [i / (ys.length - 1) * w, clamp(y) * h, 0.02] as V3);
  const line = k.tube(glow(col), pts([0.5, 0.5, 0.5, 0.5]), 0.03);
  const dot = k.ball(glow('#ffffff'), 0.06);
  k.text(yLabel, 0.22, [-0.05, h + 0.25, 0.05], col);
  k.at = keep;
  return {
    g,
    set(ys: number[]) { k.bend(line, pts(ys), 0.03); },
    dot(x: number, y: number) { dot.position.set(x * w, clamp(y) * h, 0.04); },
  };
}

const scenes: CategoryScenes = {
  'সুষম খাবার': {
    ctl: 'থালায় কয় রকম খাবার', ends: ['শুধু ভাত', 'অনেক রকম'], start: 1 / 3, steps: 4,
    say: (p) => pick(p, [
      'শুধু ভাতে পেট ভরে, কিন্তু মূলত শর্করাই পাওয়া যায়। বাকি আলোগুলো নিভে আছে।',
      'মাছ এল: আমিষ আর একটু স্নেহ জ্বলল। ভিটামিন আর খনিজ এখনো নেই।',
      'শাকসবজি যোগ হতেই ভিটামিন আর খনিজ জ্বলে উঠল। পাঁচটা আলোই জ্বলছে!',
      'ডাল আর ফল এল। আরও নানা রকম খাবার মানে নানা রকম পুষ্টি একসাথে।',
    ]),
    goals: [
      { ask: 'সবচেয়ে কম রকম খাবারে পাঁচটা আলোই জ্বালাও।', at: [0.6, 0.7], yes: 'ভাত, মাছ, শাকসবজি: তিন রকমেই সব উপাদান এল। মিলিয়ে খাওয়াই সুষম খাবার।' },
      { ask: 'শুধু ভাতের থালায় কয়টা আলো জ্বলে?', at: [0, 0.1], yes: 'একটা। একটামাত্র খাবারে শরীরের সব পুষ্টির চাহিদা মেটে না।' },
    ],
    build(k) {
      table(k, 3.4, 1.6);
      plate(k, 0.95, [0, 0, 0.1], '#cfe3f0');
      const r = rice(k, 60); for (let i = 0; i < 60; i++) { const [x, z] = discPt(i, 60, 0.34); r.put(i, -0.32 + x, 0.09 + (0.34 - Math.hypot(x, z)) * 0.5, 0.15 + z, 1.3, i); } r.done();
      k.ball(COL.rice, 0.33, [-0.32, 0.06, 0.15]).scale.y = 0.35;
      const fish = k.model('fishSmall', 0.7, [0.35, 0.05, -0.2], Math.PI / 2);
      const veg = k.group(() => { const s = k.swarm(COL.leaf, 18, 0.07); heap(s, 18, 18, [0, 0, 0], 0.22, 0.12); k.ball('#e86b2b', 0.06, [0.08, 0.1, 0.05]); k.ball('#e86b2b', 0.05, [-0.1, 0.08, -0.05]); }, [0.35, 0.08, 0.42]);
      const dal = bowl(k, 0.24, 0.16, [-0.95, 0, 0.75], '#f4f1e8', COL.dal); dal.at(0.8);
      const fruit = k.model('bananaFruit', 0.75, [1.25, 0, 0.6], 0.4);
      const NAMES = ['শর্করা', 'আমিষ', 'স্নেহ', 'ভিটামিন', 'খনিজ'], COLS = ['#ffd24a', '#ff7a5c', '#f3cf55', '#7be07b', '#8fc6ff'];
      const lamps = NAMES.map((n, i) => {
        const x = (i - 2) * 0.68;
        k.tile(n, 0.62, 0.3, [x, 1.05, -0.6], '#24304a', '#ffffff', 0.06);
        return k.ball(mat('#5a6275', { emissive: COLS[i], emissiveIntensity: 0 }), 0.12, [x, 1.38, -0.6]);
      });
      const ON = [[0], [0, 1, 2], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4]];
      return (p, t) => {
        const s = Math.round(p * 3);
        fish.visible = s >= 1; veg.visible = s >= 2; dal.visible = fruit.visible = s >= 3;
        lamps.forEach((l, i) => { const on = ON[s]!.includes(i); l.material.emissiveIntensity = on ? 1.1 + Math.sin(t * 3 + i) * 0.15 : 0; l.material.color.set(on ? COLS[i]! : '#5a6275'); });
      };
    },
  },

  'সকালের নাশতা': {
    ctl: 'নাশতা কখন খেলে', ends: ['সকাল ৭টা', 'খায়নি'], start: 2 / 3, steps: 4,
    say: (p) => pick(p, [
      'ঘুম থেকে উঠেই নাশতা! রাতভর না খাওয়ার পর শরীর জ্বালানি পেল, ক্লাসে মন বসছে।',
      'ক্লাস শুরু হলো খালি পেটে। প্রথম ঘণ্টাটা ক্লান্ত লাগল, নাশতার পর ঠিক হলো।',
      'প্রায় পুরো সকাল খালি পেটে কাটল। মাথা কাজ করছে না, মনোযোগ কমে গেছে।',
      'রাতের পর আর কিছুই খাওয়া হয়নি। শক্তি কম, ক্লাসে ঘুম ঘুম লাগছে।',
    ]),
    goals: [
      { ask: 'ক্লাস শুরুর আগেই শরীরে শক্তি ভরে দাও।', at: [0, 0.1], yes: 'রাতের লম্বা উপোসের পর সকালের নাশতাই প্রথম জ্বালানি। এতে মস্তিষ্ক সক্রিয় থাকে।' },
      { ask: 'কখন খেলে পুরো সকালটা ক্লান্ত কাটে?', at: [0.9, 1], yes: 'নাশতা না খেলে রক্তে গ্লুকোজ কম থাকে, তাই মনোযোগ ধরে রাখা কঠিন।' },
    ],
    build(k) {
      const kid = k.person({ shirt: '#f2f5fa', lower: '#2f4d7a' }, [0, 0, -0.2]);
      desk(k, [0, 0, 0.2]);
      k.box('#2f5d3a', 1.6, 0.9, 0.05, [0, 1.75, -0.8]);
      const ck = clock(k, [-1.35, 1.9, -0.6], 0.36);
      const bar = k.bar('#57e4a0', 0.3, 1.4, [1.35, 0, 0.1], 'শক্তি');
      const meal = k.group(() => { plate(k, 0.3, [0, 0, 0]); k.rod('#d9b077', 0.2, 0.03, [-0.05, 0.06, 0]); k.ball('#fffdf5', 0.1, [0.12, 0.06, 0.05]).scale.y = 0.35; k.ball('#ffc22e', 0.045, [0.12, 0.08, 0.05]); }, [0.25, 0.76, 0.25]);
      const timeTag = k.text('', 0.24, [-1.35, 2.45, -0.6], '#fff1c9');
      const EAT = [7, 9, 11, 99];
      return (p, t) => {
        const s = Math.round(p * 3), h = 7 + ((t * 0.7) % 6), eat = EAT[s]!;
        ck.set(h); timeTag.set(`${num(Math.floor(h > 12.99 ? h - 12 : h))}টা`);
        const since = h - eat;
        const e = since >= 0 ? clamp(1 - since * 0.09) : clamp(0.32 - (h - 7) * 0.035, 0.1, 1);
        bar.set(e); kid.mood(lerp(-0.6, 0.9, e)); kid.head.rotation.x = lerp(0.35, 0, ramp(e, 0.2, 0.6));
        meal.visible = since >= 0 && since < 0.8;
      };
    },
  },

  'দুপুরের খাবার': {
    ctl: 'দুপুরে কতটা খেলে', ends: ['খুব কম', 'অনেক বেশি'], start: 0.05,
    say: (p) => p < 0.3 ? 'খুব অল্প খেলে বিকেলে শক্তি থাকে না। পেট খিদেয় চোঁ চোঁ।'
      : p < 0.7 ? 'ভাত, মাছ, সবজি, ডাল পরিমাণমতো। দুপুরের পরও পড়ায় মন থাকছে।'
      : 'একবারে অনেক বেশি খেলে শরীর হজমে ব্যস্ত হয়ে পড়ে। তাই ঘুম ঘুম লাগছে।',
    goals: [
      { ask: 'দুপুরের পর পড়ায় মন রাখতে কতটা খাবে?', at: [0.35, 0.65], yes: 'পরিমাণমতো সুষম খাবার দিনের বাকি অর্ধেকের শক্তি দেয়।' },
      { ask: 'এবার এত খাও যে চোখে ঘুম চলে আসে।', at: [0.85, 1], yes: 'খুব ভারী খাবার হজম করতে শরীর অনেক রক্ত পেটের দিকে পাঠায়, তাই ক্লান্ত লাগে।' },
    ],
    build(k) {
      k.box('#c9a66b', 3.4, 0.04, 1.6, [0, 0.02, 0]); for (let i = -7; i <= 7; i++) k.box('#b08d52', 0.03, 0.045, 1.6, [i * 0.22, 0.02, 0]);
      plate(k, 0.7, [-0.75, 0.04, 0.1], '#cfe3f0');
      const r = rice(k, 90);
      const fish = k.model('fishSmall', 0.6, [-0.4, 0.1, -0.15], Math.PI / 2);
      const d = bowl(k, 0.2, 0.14, [-1.45, 0, 0.55], '#f4f1e8', COL.dal); d.at(0.8);
      const kid = k.person({ shirt: '#e86b2b' }, [0.95, 0, -0.1]);
      const zz = k.text('ঘুম ঘুম...', 0.26, [1.45, 2.0, 0], '#cfe0ff');
      const pile = k.text('', 0.24, [-0.75, 1.15, 0.1], '#fff1c9');
      return (p, t) => {
        const n = Math.round(lerp(15, 90, p)), R = lerp(0.18, 0.5, p), H = lerp(0.08, 0.42, p);
        for (let i = 0; i < 90; i++) { const [x, z] = discPt(i, 90, R); r.put(i, -0.85 + x, 0.12 + (1 - Math.hypot(x, z) / R) * H * ((i * 7) % 5 / 5 + 0.5), 0.15 + z, i < n ? 1 : 0, i); } r.done();
        fish.scale.setScalar(lerp(0.7, 1.15, p));
        const sleepy = ramp(p, 0.68, 0.9), weak = 1 - ramp(p, 0.12, 0.35);
        kid.mood(sleepy > 0.5 ? 0 : weak > 0.5 ? -0.5 : 0.9);
        kid.head.rotation.x = sleepy * (0.35 + Math.sin(t * 1.3) * 0.12) + weak * 0.15; kid.arms(weak > 0.5 ? 0.15 : 0.05);
        zz.visible = sleepy > 0.5; zz.position.y = 2.0 + Math.sin(t * 1.5) * 0.05;
        pile.set(p < 0.3 ? 'একটু খানি' : p < 0.7 ? 'পরিমাণমতো' : 'অনেক বেশি');
      };
    },
  },

  'রাতের খাবার': {
    ctl: 'ঘুমের কত আগে খেলে', ends: ['ঠিক আগে', 'তিন ঘণ্টা আগে'], start: 0, steps: 4,
    say: (p) => pick(p, [
      'খেয়েই শুয়ে পড়লে পেট তখনো ভরা। হজম বাকি, তাই অস্বস্তিতে ঘুম আসছে না।',
      'এক ঘণ্টা আগে খেলে হজম চলছে, তবু পেট বেশ ভারী।',
      'দুই ঘণ্টা আগে খাওয়া হয়েছে। হজম অনেকটা হয়ে গেছে, ঘুম আরামের।',
      'তিন ঘণ্টা আগে খেলে শোয়ার আগেই হজম প্রায় শেষ। পেট হালকা, ঘুম শান্ত।',
    ]),
    goals: [
      { ask: 'শোয়ার সময় পেট যেন হালকা থাকে। কখন খাবে?', at: [0.6, 1], yes: 'ঘুমের অনেক আগে খেলে শরীর হজমের সময় পায়, তাই ঘুম আরামের হয়।' },
      { ask: 'কখন খেলে শুয়ে অস্বস্তি লাগে?', at: [0, 0.1], yes: 'খেয়েই শুয়ে পড়লে পেটে খাবার জমে থাকে। ঘুমের সময় শরীরের কাজও ধীর হয়ে যায়।' },
    ],
    build(k) {
      // bed with a sleeping child
      k.box('#6b4524', 1.9, 0.4, 1.0, [0.55, 0.2, 0]); k.box('#f1ede4', 1.8, 0.16, 0.92, [0.55, 0.48, 0]); k.box('#6b4524', 0.1, 0.9, 1.0, [1.5, 0.45, 0]);
      k.box('#ffffff', 0.4, 0.12, 0.5, [1.2, 0.62, 0]);
      const kid = k.person({ shirt: '#5b8fd6', scale: 0.85 }, [0.15, 0.7, 0.05]); kid.rotation.set(-Math.PI / 2, 0, -Math.PI / 2);
      k.box('#7b9fe0', 1.2, 0.08, 0.94, [0.35, 0.6, 0]);
      // window with the moon
      k.box('#24304f', 1.0, 0.8, 0.05, [-1.0, 1.75, -0.6]); k.ball(glow('#f4f1d0'), 0.14, [-0.8, 1.9, -0.56]);
      const ck = clock(k, [-1.0, 0.95, -0.55], 0.3);
      // the stomach: how much is still undigested at bedtime
      const st = k.ball(glass('#ffb9a8', 0.3), 0.38, [0.6, 1.7, 0]);
      const food = k.swarm('#d99a4a', 30, 0.065);
      k.text('পেটে খাবার', 0.24, [0.6, 2.3, 0], '#ffd9cf');
      const tag = k.text('', 0.24, [-1.0, 0.45, -0.45], '#fff1c9');
      return (p, t) => {
        const h = Math.round(p * 3), left = [1, 0.7, 0.35, 0.1][h]!;
        ck.set(10 - h); tag.set(`খেয়েছ ${num(10 - h)}টায়`);
        for (let i = 0; i < 30; i++) { const [x, z] = discPt(i, 30, 0.26); food.put(i, 0.6 + x, 1.42 + ((i * 7) % 30) / 30 * 0.5 * left + Math.sin(t * 2 + i) * 0.01, z, i < left * 30 ? 1 : 0); } food.done();
        kid.mood(left > 0.5 ? -0.5 : 0.7); st.scale.setScalar(lerp(0.85, 1.1, left));
        kid.position.y = 0.7 + (left > 0.5 ? Math.abs(Math.sin(t * 2.2)) * 0.03 : 0);
      };
    },
  },

  'টিফিন': {
    ctl: 'টিফিনে কী আনলে', ends: ['কিছু না', 'ফল ও রুটি'], start: 0, steps: 3,
    say: (p) => pick(p, [
      'টিফিন ছাড়া স্কুলের দুপুর লম্বা। সকালের শক্তি ফুরিয়ে যাচ্ছে।',
      'ভাজাপোড়া আর বেশি মিষ্টি: শক্তি হঠাৎ বাড়ল, একটু পরেই আবার পড়ে গেল।',
      'ফল আর রুটি ধীরে ধীরে শক্তি ছাড়ে। ছুটি পর্যন্ত মন ভালো, মাথাও পরিষ্কার।',
    ]),
    goals: [
      { ask: 'টিফিনের পর ছুটি পর্যন্ত শক্তি ধরে রাখো।', at: [0.9, 1], yes: 'ফল, রুটি, বাদাম ধীরে শক্তি ছাড়ে, তাই হঠাৎ ক্লান্তি আসে না।' },
      { ask: 'কোন টিফিনে শক্তি লাফিয়ে উঠে আবার ধপাস করে পড়ে?', at: [0.45, 0.55], yes: 'বেশি মিষ্টি খাবার দ্রুত শক্তি দেয়, কিন্তু তা দ্রুতই ফুরিয়ে যায়।' },
    ],
    build(k) {
      const gr = graph(k, [-1.6, 0.9, -0.5], 2.0, 1.3, '#57e4a0', 'শক্তি');
      k.text('টিফিন', 0.22, [-1.6 + 2.0 * 0.45, 0.68, -0.45], '#ffd24a'); k.box(glow('#ffd24a', 0.6), 0.02, 1.3, 0.02, [-1.6 + 0.9, 1.55, -0.47]);
      k.text('ছুটি', 0.22, [0.4, 0.68, -0.45], '#cfe0ff');
      // tiffin box
      k.box('#3f8fd0', 1.0, 0.14, 0.7, [1.25, 0.07, 0.55]); k.box('#3f8fd0', 1.0, 0.05, 0.7, [1.25, 0.2, 0.05], [-1.2, 0, 0]);
      const sweet = k.group(() => { for (let i = 0; i < 3; i++) k.ring('#f08a24', 0.11, 0.035, [-0.25 + i * 0.2, 0.17, 0.05]); k.shape('#d9a04a', [[-0.12, 0], [0.12, 0], [0, 0.2]], 0.1, [0.25, 0.16, -0.1], [-Math.PI / 2, 0, 0]); }, [1.25, 0, 0.55]);
      const good = k.group(() => { k.rod('#e2bf86', 0.2, 0.03, [-0.15, 0.16, 0.05]); k.rod('#d9b077', 0.2, 0.03, [-0.15, 0.19, 0.05]); }, [1.25, 0, 0.55]);
      const ban = k.model('bananaFruit', 0.42, [1.5, 0.14, 0.55], 0.3);
      const kid = k.person({ shirt: '#e86b2b', lower: '#2f4d7a', scale: 0.85 }, [1.25, 0, -0.45]);
      const CURVES = [
        (x: number) => x < 0.45 ? 0.8 - x * 0.5 : 0.575 - (x - 0.45) * 0.75,
        (x: number) => x < 0.45 ? 0.8 - x * 0.5 : x < 0.55 ? 0.575 + (x - 0.45) * 3.8 : Math.max(0.2, 0.955 - (x - 0.55) * 1.8),
        (x: number) => x < 0.45 ? 0.8 - x * 0.5 : x < 0.6 ? 0.575 + (x - 0.45) * 1.2 : 0.755 - (x - 0.6) * 0.15,
      ];
      let prev = -1;
      return (p, t) => {
        const s = Math.round(p * 2), f = CURVES[s]!;
        if (s !== prev) { prev = s; gr.set(Array.from({ length: 25 }, (_, i) => f(i / 24))); }
        sweet.visible = s === 1; good.visible = ban.visible = s === 2;
        const x = (t * 0.12) % 1; gr.dot(x, f(x));
        const e = f(Math.max(0.5, x)); kid.mood(lerp(-0.6, 0.9, ramp(e, 0.3, 0.7)));
      };
    },
  },

  'পরিমাণ': {
    ctl: 'কত তাড়াতাড়ি খাচ্ছ', ends: ['ধীরে ধীরে', 'গোগ্রাসে'], start: 0.85, tap: 'আবার খাও',
    say: (p) => p < 0.35 ? 'ধীরে খেলে পেট ভরার খবর মাথায় পৌঁছানোর সময় পাওয়া যায়। ঠিক পরিমাণে থামা যায়।'
      : p < 0.7 ? 'একটু তাড়াতাড়ি খাচ্ছ। খবর আসতে আসতে দাগ পেরিয়ে গেল।'
      : 'গোগ্রাসে খেলে খবর মাথায় পৌঁছানোর আগেই অনেক বেশি খাওয়া হয়ে যায়। পেট ভার লাগে।',
    goals: [
      { ask: 'পেট ভরার খবর আসার আগেই যেন বেশি খাওয়া না হয়। কীভাবে খাবে?', at: [0, 0.3], yes: 'পেট ভরার সংকেত মস্তিষ্কে পৌঁছাতে সময় লাগে। ধীরে খেলে সেই সময়টা পাওয়া যায়।' },
    ],
    build(k) {
      const kid = k.person({ shirt: '#c58bff' }, [-1.0, 0, 0]);
      const st = k.lathe(glass('#ffc9b8', 0.28), [[0, 0], [0.36, 0], [0.42, 0.9], [0.4, 0.9], [0.34, 0.03], [0, 0.03]], [0.75, 0, 0]);
      const fill = k.rod(mat('#d99a4a'), 0.33, 1, [0.75, 0.5, 0]);
      k.box(glow('#57e4a0'), 0.95, 0.025, 0.02, [0.75, 0.55, 0.42]); k.text('যথেষ্ট', 0.22, [1.55, 0.55, 0.3], '#9dffcb');
      const nerve = k.tube(mat('#ffd24a', { emissive: '#b08a10', emissiveIntensity: 0.3 }), [[0.75, 1.0, 0], [0.6, 1.7, 0], [-0.3, 1.9, 0], [-0.8, 1.55, 0]], 0.025); void nerve;
      const sig = k.ball(glow('#fff7c2'), 0.09);
      const bite = k.ball('#d99a4a', 0.07);
      const full = k.text('পেট ভরেছে!', 0.24, [-1.0, 2.15, 0], '#fff1c9');
      void st;
      let s = 0;
      const path = (u: number): V3 => { const P: V3[] = [[0.75, 1.0, 0], [0.6, 1.7, 0], [-0.3, 1.9, 0], [-0.8, 1.55, 0]]; const f = u * 3, i = Math.min(2, Math.floor(f)), r = f - i; return [lerp(P[i]![0], P[i + 1]![0], r), lerp(P[i]![1], P[i + 1]![1], r), 0]; };
      return {
        update(p, t, dt) {
          s += dt; const rate = lerp(0.06, 0.6, p), delay = 2.2;
          const tFull = 0.55 / rate, stop = tFull + delay, eatT = Math.min(s, stop), lvl = Math.min(0.98, eatT * rate);
          fill.scale.y = Math.max(0.01, lvl * 0.88); fill.position.y = 0.03 + fill.scale.y / 2;
          fill.material.color.set(lvl > 0.75 ? mixc('#d99a4a', '#c0503a', ramp(lvl, 0.75, 0.95)) : '#d99a4a');
          const go = s > tFull && s < stop; sig.visible = go; if (go) { const q = path((s - tFull) / delay); sig.position.set(...q); }
          bite.visible = s < stop; const bu = (s * rate * 6) % 1; bite.position.set(lerp(-0.85, 0.75, bu), 1.2 + Math.sin(bu * Math.PI) * 0.4 - bu * 0.2, 0.1);
          full.visible = s >= stop; kid.arms(s < stop ? 0.6 + Math.sin(s * rate * 6 * Math.PI * 2) * 0.3 : 0.1, 0.1);
          kid.mood(s >= stop ? (lvl > 0.8 ? -0.5 : 0.9) : 0.4);
          if (s > stop + 2.5) s = 0;
        },
        poke() { s = 0; },
      };
    },
  },

  'দিনে কয়বার': {
    ctl: 'দিনে কয় বেলা খাও', ends: ['এক বেলা', 'চার বেলা'], start: 1 / 3, steps: 4,
    say: (p) => pick(p, [
      'সারাদিনে একবারই খেলে: লম্বা খিদে, তারপর হঠাৎ অনেক। শক্তি লাফিয়ে ওঠে আর পড়ে।',
      'দুই বেলা খেলে মাঝখানে অনেকক্ষণ খালি পেট। রেখা এখনো উঁচুনিচু।',
      'সকাল, দুপুর, রাত তিন বেলা। শক্তির রেখা অনেক সমান হয়ে এসেছে।',
      'তিন বেলা আর মাঝে একটা টিফিন। নিয়মিত অল্প অল্প খেলে শক্তি সারাদিন স্থির থাকে।',
    ]),
    goals: [
      { ask: 'সারাদিন শক্তির রেখা সবচেয়ে সমান রাখো।', at: [0.9, 1], yes: 'নিয়মিত সময়ে খেলে হজম একটা ছন্দে চলে, শক্তিও স্থির থাকে।' },
      { ask: 'কোনভাবে খেলে রেখা সবচেয়ে বেশি ওঠানামা করে?', at: [0, 0.1], yes: 'লম্বা সময় না খেয়ে একবারে অনেক খেলে রক্তে গ্লুকোজ হঠাৎ অনেক বেড়ে যায়।' },
    ],
    build(k) {
      const W = 3.2, gr = graph(k, [-1.6, 0.95, -0.3], W, 1.4, '#ffb347', 'শক্তি');
      const MEALS = [[13], [9, 20], [8, 13, 20], [8, 11, 13.5, 20]];
      const xOf = (h: number) => (h - 6) / 17;
      const plates = Array.from({ length: 4 }, () => k.group(() => { plate(k, 0.22, [0, 0, 0]); k.ball(COL.rice, 0.12, [0, 0.06, 0]).scale.y = 0.6; }));
      const hrs = [6, 12, 18, 23].map((h) => k.text(`${num(h > 12 ? h - 12 : h)}টা`, 0.22, [-1.6 + xOf(h) * W, 0.72, -0.25], '#c9d2e2'));
      void hrs;
      k.box('#3a4a6a', W + 0.3, 0.06, 0.8, [0, 0.03, 0.3]);
      let prev = -1, ys: number[] = [];
      return (p, t) => {
        const s = Math.round(p * 3), m = MEALS[s]!;
        if (s !== prev) {
          prev = s; const size = 1 / m.length;
          ys = Array.from({ length: 49 }, (_, i) => { const h = 6 + i / 48 * 17; let e = 0.25; for (const mh of m) { const d = h - mh; if (d > 0) e += size * 0.95 * Math.exp(-d / 3.2) * Math.min(1, d * 2); } return clamp(e, 0.05, 1); });
          gr.set(ys);
          plates.forEach((g, i) => { g.visible = i < m.length; if (i < m.length) { g.position.set(-1.6 + xOf(m[i]!) * W, 0.06, 0.35); g.scale.setScalar(lerp(0.75, 1.9, size)); } });
        }
        const x = (t * 0.1) % 1; gr.dot(x, ys[Math.round(x * 48)] ?? 0);
      };
    },
  },

  'পানি কতটুকু': {
    ctl: 'আজ কয় গ্লাস পানি খেলে', ends: ['শূন্য', 'দশ'], start: 0.2, steps: 11,
    say: (p) => {
      const n = Math.round(p * 10);
      return n < 4 ? `মাত্র ${num(n)} গ্লাস। শরীরে পানি কম পড়ছে, ক্লান্ত লাগছে, মাথাও ধরতে পারে।`
        : n < 6 ? `${num(n)} গ্লাস। আরেকটু দরকার, তৃষ্ণা পাওয়ার অপেক্ষা কোরো না।`
        : n <= 8 ? `${num(n)} গ্লাস! সাধারণ একটা দিনের জন্য এটা ঠিকঠাক।`
        : `${num(n)} গ্লাস। গরমে বা খেলাধুলায় ঘাম বেশি হয়, তখন এর বেশিও লাগতে পারে।`;
    },
    goals: [
      { ask: 'সাধারণ একটা দিনে কয় গ্লাস পানি খাওয়া ভালো?', at: [0.6, 0.8], yes: 'সাধারণত ৬ থেকে ৮ গ্লাস। আবহাওয়া আর পরিশ্রম অনুযায়ী এটা বদলায়।' },
    ],
    build(k) {
      table(k, 3.4, 1.2);
      const cups = Array.from({ length: 10 }, (_, i) => cup(k, [-1.4 + (i % 5) * 0.4, 0, (i < 5 ? -0.25 : 0.3)], 0.5, 0.14));
      const kid = k.person({ shirt: '#3fb6c8' }, [1.25, 0, -0.1]);
      const tag = k.text('', 0.3, [-0.6, 0.95, 0], '#cfeaff');
      return (p, t) => {
        const n = Math.round(p * 10);
        cups.forEach((c, i) => c.set(i < n ? 0.85 : 0));
        tag.set(`${num(n)} গ্লাস`);
        const ok = ramp(n, 2, 6);
        kid.mood(lerp(-0.6, 0.9, ok)); kid.head.rotation.x = (1 - ok) * 0.3; kid.arms(n >= 6 ? 1.8 + Math.sin(t * 4) * 0.1 : 0.05);
      };
    },
  },
};
export default scenes;
