/** খাদ্যের ছয় উপাদান: what each part of food does, one small experiment each. */
import { CatmullRomCurve3, Vector3 } from 'three';
import { type CategoryScenes, clamp, lerp, ramp, pick, num, mat, glass, glow, TAU, mixc } from './kit';
import { COL, table, plate, bowl, cup, thermometer, sun, leaf, grains, steam, discPt } from './food-parts';

const hash = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const gram = (g: number) => (g % 1 ? num(g, 1) : num(g));

const scenes: CategoryScenes = {
  'শর্করা': {
    ctl: 'কতক্ষণ চিবোচ্ছ', ends: ['এইমাত্র মুখে', 'অনেকক্ষণ'], start: 0, tap: 'আরেক গ্রাস',
    say: (p) => p < 0.1 ? 'ভাতের স্টার্চ হলো চিনির লম্বা শিকল। তাই মুখে দিয়েই মিষ্টি লাগে না।'
      : p < 0.4 ? 'চিবোতে চিবোতে লালার এনজাইম শিকলটা জায়গায় জায়গায় কাটছে।'
      : p < 0.75 ? 'শিকল ছোট ছোট টুকরো হচ্ছে। এবার একটু একটু মিষ্টি লাগছে!'
      : 'অনেকক্ষণ চিবোলে স্টার্চ ভেঙে চিনি হয়। শরীর একে গ্লুকোজ বানিয়ে শক্তি পায়।',
    goals: [
      { ask: 'ভাতের শিকল ভেঙে মিষ্টি চিনি বানাও।', at: [0.75, 1], yes: 'লালার এনজাইম স্টার্চের শিকল কেটে চিনি বানায়, তাই অনেকক্ষণ চিবোলে ভাত মিষ্টি লাগে।' },
      { ask: 'এবার সেই মুহূর্তে ফেরো, যখন শিকল প্রায় অটুট।', at: [0, 0.12], yes: 'জটিল শর্করা লম্বা শিকল, তাই ধীরে ভাঙে আর অনেকক্ষণ ধরে শক্তি দেয়।' },
    ],
    build(k) {
      table(k, 3.3, 1.3);
      k.model('riceBowlScan', 1.0, [-1.05, 0, 0.1]);
      const N = 22, beads = k.swarm('#f7f0d8', N, 0.1, 'ball', { roughness: 0.4 }), links = k.swarm('#d9c79a', N - 1, 0.045);
      const order = Array.from({ length: N - 1 }, (_, i) => i).sort((a, b) => hash(a) - hash(b));
      const meter = k.bar('#ffb347', 0.3, 1.5, [1.45, 0, 0.2], 'মিষ্টি');
      const lab = k.text('স্টার্চের শিকল', 0.26, [0.2, 2.05, 0], '#fff1c9');
      let q = 0;
      return {
        update(p, t, dt) {
          q = dt > 0 ? q + (p - q) * Math.min(1, dt * 1.6) : p;
          const cut = new Set(order.slice(0, Math.round(q * (N - 1))));
          let cid = 0; const xs: number[] = [], ys: number[] = [], zs: number[] = [];
          for (let i = 0; i < N; i++) {
            if (i > 0 && cut.has(i - 1)) cid++;
            const loose = q * 0.55, a = i / (N - 1);
            const bx = lerp(-0.75, 1.1, a), by = 1.45 + Math.sin(a * TAU * 1.5) * 0.28;
            xs.push(bx + (hash(cid + 7) - 0.5) * loose * 0.8 + Math.sin(t * 1.3 + cid) * 0.03 * q);
            ys.push(by + (hash(cid + 19) - 0.5) * loose * 1.6 + Math.cos(t * 1.1 + cid * 2) * 0.04 * q);
            zs.push((hash(cid + 3) - 0.5) * loose);
            beads.put(i, xs[i]!, ys[i]!, zs[i]!, 1);
            beads.tint(i, mixc('#f7f0d8', '#ffc46b', ramp(q, 0.3, 1) * (cut.has(i - 1) && cut.has(i) ? 1 : 0.4)));
          }
          for (let i = 0; i < N - 1; i++) links.put(i, (xs[i]! + xs[i + 1]!) / 2, (ys[i]! + ys[i + 1]!) / 2, (zs[i]! + zs[i + 1]!) / 2, cut.has(i) ? 0 : 1);
          beads.done(); links.done(); meter.set(0.04 + ramp(q, 0.15, 0.95) * 0.96);
          lab.set(q > 0.7 ? 'চিনি' : 'স্টার্চের শিকল');
        },
        poke() { q = 0; },
      };
    },
  },

  'আমিষ': {
    ctl: 'হজম কতদূর এগোল', ends: ['খাওয়া শুরু', 'হজম শেষ'], start: 0,
    say: (p) => p < 0.15 ? 'মাছের আমিষ হলো নানা রঙের পুঁতির পাকানো মালা। পুঁতিগুলোর নাম অ্যামিনো অ্যাসিড।'
      : p < 0.45 ? 'পেটে হজম হতে হতে মালাটা খুলে যাচ্ছে, পুঁতিগুলো আলাদা হচ্ছে।'
      : p < 0.75 ? 'আলাদা পুঁতিগুলো রক্তে মিশে শরীরের কোষে কোষে পৌঁছাচ্ছে।'
      : 'কোষ পুঁতিগুলো নতুন করে জুড়ে নিজের প্রোটিন বানাল: পেশি, হিমোগ্লোবিন। এভাবেই শরীর গড়ে ওঠে।',
    goals: [
      { ask: 'মাছের আমিষ ভেঙে আলাদা আলাদা পুঁতি বানাও।', at: [0.42, 0.68], yes: 'হজমে আমিষ ভেঙে অ্যামিনো অ্যাসিড হয়। এগুলোই আমিষের ছোট্ট টুকরো।' },
      { ask: 'এবার পুঁতিগুলো জুড়ে শরীরের নতুন প্রোটিন বানাও।', at: [0.88, 1], yes: 'একই পুঁতি নতুন ক্রমে জুড়ে শরীর নিজের পেশি আর রক্তের প্রোটিন বানায়।' },
    ],
    build(k) {
      table(k, 3.4, 1.3);
      plate(k, 0.6, [-1.15, 0, 0.1]); k.model('fishSmall', 1.1, [-1.15, 0.05, 0.1], Math.PI / 2);
      const N = 18, cols = ['#ff6b5e', '#ffd24a', '#57e4a0', '#5aa9ff', '#c58bff'];
      const b = k.swarm('#ffffff', N, 0.085, 'ball', { roughness: 0.35 });
      for (let i = 0; i < N; i++) b.tint(i, cols[(i * 3) % 5]!);
      const helixPts: [number, number, number][] = [];
      for (let i = 0; i < N; i++) { const a = i * 0.9; helixPts.push([1.2 + Math.cos(a) * 0.3, 0.3 + i * 0.1, Math.sin(a) * 0.3]); }
      const helix = k.tube(mat('#e6e9f0', { transparent: true, opacity: 0.55 }), helixPts, 0.025);
      const blob = k.ball(glass('#ffd0b0', 0.22), 0.42, [-1.15, 1.25, 0]);
      const a = k.text('মাছের আমিষ', 0.24, [-1.15, 1.95, 0], '#ffd0b0'), c = k.text('নতুন প্রোটিন', 0.24, [1.2, 2.3, 0], '#b8ffd9'), m = k.text('অ্যামিনো অ্যাসিড', 0.24, [0.05, 1.95, 0], '#fff1c9');
      return (p, t) => {
        for (let i = 0; i < N; i++) {
          const ph = i * 2.39, d = Math.sqrt((i + 0.5) / N);
          const A: [number, number, number] = [-1.15 + Math.cos(ph) * d * 0.33, 1.25 + Math.sin(ph) * d * 0.33, Math.sin(ph * 1.7) * 0.2];
          const B: [number, number, number] = [-0.5 + (i % 6) * 0.22 + Math.sin(t * 1.5 + i) * 0.05, 0.75 + Math.floor(i / 6) * 0.35 + Math.cos(t * 1.2 + i) * 0.06, 0.15 * Math.sin(i)];
          const C = helixPts[i]!;
          const d1 = ramp(p, 0.12 + hash(i) * 0.1, 0.4 + hash(i) * 0.1), d2 = ramp(p, 0.68 + i * 0.012, 0.8 + i * 0.012);
          b.put(i, lerp(lerp(A[0], B[0], d1), C[0], d2), lerp(lerp(A[1], B[1], d1), C[1], d2), lerp(lerp(A[2], B[2], d1), C[2], d2), 1);
        }
        b.done();
        blob.scale.setScalar(Math.max(0.01, 1 - ramp(p, 0.1, 0.35))); blob.visible = p < 0.35;
        helix.visible = p > 0.85; a.visible = p < 0.45; m.visible = p > 0.35 && p < 0.85; c.visible = p > 0.75;
      };
    },
  },

  'স্নেহ': {
    ctl: 'কত গ্রাম চিনি নিলে', ends: ['আধা গ্রাম', 'চার গ্রাম'], start: 3 / 7, steps: 8,
    say: (p) => {
      const g = (Math.round(p * 7) + 1) / 2, e = g * 4;
      return e < 9 ? `${gram(g)} গ্রাম চিনিতে শক্তি ${num(e)} ক্যালরি। মাত্র এক গ্রাম তেলেই ${num(9)}!`
        : `${gram(g)} গ্রাম চিনি এবার তেলকে ছাড়াল। একই শক্তি পেতে চিনি লাগে তেলের দ্বিগুণেরও বেশি।`;
    },
    goals: [
      { ask: 'এক গ্রাম তেলের চেয়ে বেশি শক্তি পেতে কম করে কত গ্রাম চিনি লাগবে?', at: [0.55, 0.6], yes: 'আড়াই গ্রাম! স্নেহে শক্তি ঘন: এক গ্রামে প্রায় ৯ ক্যালরি, চিনিতে প্রায় ৪।' },
      { ask: 'এমন চিনি নাও, যার শক্তি তেলের অর্ধেকেরও কম।', at: [0, 0.15], yes: 'এক গ্রাম চিনিতে ৪, তেলে ৯। অল্প তেলেই অনেক শক্তি থাকে।' },
    ],
    build(k) {
      table(k, 2.8, 1.3);
      const S = 0.2, col = (i: number) => [((i % 3) - 1) * (S + 0.02), 0.82 + Math.floor(i / 3) * (S + 0.02)];
      plate(k, 0.5, [-0.7, 0, 0.15]); plate(k, 0.5, [0.7, 0, 0.15]);
      k.lathe(mat(COL.oil, { roughness: 0.1, transparent: true, opacity: 0.9 }), [[0, 0], [0.16, 0.02], [0.17, 0.1], [0.1, 0.24], [0.0, 0.36]], [-0.7, 0.045, 0.15]);
      const oilE = k.swarm('#ff9f43', 9, S / 2, 'box', { emissive: '#ff7a1a', emissiveIntensity: 0.45 });
      for (let i = 0; i < 9; i++) { const [x, y] = col(i); oilE.put(i, -0.7 + x!, y!, 0.15, 0.95); } oilE.done();
      const cubes = k.swarm(COL.sugar, 8, 0.075, 'box', { roughness: 0.8 });
      const sugE = k.swarm('#ffd24a', 16, S / 2, 'box', { emissive: '#ffb020', emissiveIntensity: 0.45 });
      k.text('১ গ্রাম তেল', 0.24, [-0.7, 0.3, 0.75]);
      const lab = k.text('', 0.24, [0.7, 0.3, 0.75]);
      k.text('শক্তি ৯', 0.26, [-0.7, 1.75, 0.15], '#ffd9a8'); const eR = k.text('', 0.26, [0.7, 2.3, 0.15], '#fff1a8');
      return (p, t) => {
        const g = (Math.round(p * 7) + 1) / 2, n = Math.round(g * 2), e = g * 4;
        for (let i = 0; i < 8; i++) { const [x, z] = discPt(i, 8, 0.25); cubes.put(i, 0.7 + x, 0.12 + (i % 3 === 2 ? 0.14 : 0), 0.15 + z, i < n ? 1 : 0); } cubes.done();
        for (let i = 0; i < 16; i++) { const [x, y] = col(i); sugE.put(i, 0.7 + x!, y!, 0.15, i < e ? 0.95 + Math.sin(t * 3 + i) * 0.03 : 0); } sugE.done();
        lab.set(`${gram(g)} গ্রাম চিনি`); eR.set(`শক্তি ${num(e)}`); eR.position.y = 0.82 + Math.ceil(e / 3) * (S + 0.02) + 0.12;
      };
    },
  },

  'ভিটামিন': {
    ctl: 'কোন ভিটামিন ছাড়বে', ends: ['ভিটামিন সি', 'ভিটামিন ডি'], start: 0.5, steps: 3,
    say: (p) => pick(p, [
      'ভিটামিন সি পানিতে গলে মিশে গেল, তেলে গলল না। শরীর এটা বেশি জমাতে পারে না, তাই রোজ খেতে হয়।',
      'ভিটামিন এ তেল-চর্বিতে গলে, পানিতে না। চোখের জন্য এটা দরকারি, শরীরে কিছুদিন জমাও থাকে।',
      'ভিটামিন ডি-ও চর্বিতে গলে। রোদ ত্বকে পড়লে শরীর নিজেই এটা বানাতে পারে। এটা হাড় মজবুত করে।',
    ]),
    goals: [
      { ask: 'কোন ভিটামিন পানিতে গলে মিশে যায়?', at: [0, 0.1], yes: 'ভিটামিন সি পানিতে গলে, তাই শরীরে বেশি জমে না। ফল-সবজি থেকে নিয়মিত নিতে হয়।' },
      { ask: 'রোদ পেলে শরীর নিজেই কোন ভিটামিন বানাতে পারে?', at: [0.9, 1], yes: 'ভিটামিন ডি! তাই একে রোদের ভিটামিন বলে।' },
    ],
    build(k) {
      table(k, 3.4, 1.3);
      const beaker = (x: number, liquid: string) => {
        k.lathe(glass('#dcefff', 0.25), [[0, 0], [0.42, 0], [0.44, 1.05], [0.42, 1.05], [0.4, 0.03], [0, 0.03]], [x, 0, 0]);
        const m = mat(liquid, { transparent: true, opacity: 0.55, roughness: 0.1, depthWrite: false });
        k.rod(m, 0.39, 0.7, [x, 0.38, 0]); return m;
      };
      const wM = beaker(-0.55, '#8fd0ff'), oM = beaker(0.55, '#f3cf55');
      k.text('পানি', 0.24, [-0.55, -0.22, 0.5]); k.text('তেল', 0.24, [0.55, -0.22, 0.5]);
      const W = k.swarm('#ffffff', 22, 0.055, 'ball', { emissive: '#ffffff', emissiveIntensity: 0.3 }), O = k.swarm('#ffffff', 22, 0.055, 'ball', { emissive: '#ffffff', emissiveIntensity: 0.3 });
      const lime = k.model('polyLime', 0.55, [-1.4, 0, 0.1]);
      const carrot = k.group(() => { k.cone('#f08a24', 0.13, 0.75, [0, 0, 0], [0, 0, Math.PI / 2 + 0.3]); for (let i = -1; i <= 1; i++) leaf(k, COL.leaf, 0.3, 0.1, [0.33, 0.1, 0], [0, 0, -1.4 + i * 0.35]); }, [-1.35, 0.18, 0.1]);
      const sunG = sun(k, [-1.35, 1.6, -0.2], 0.3);
      const tag = k.text('', 0.3, [0, 1.95, 0], '#fff1c9');
      const COLS = ['#b7f05a', '#ff9a3c', '#ffe066'], NAMES = ['ভিটামিন সি', 'ভিটামিন এ', 'ভিটামিন ডি'];
      let prev = -1;
      return (p, t) => {
        const i = Math.round(p * 2), waterLoves = i === 0, u = (t * 0.35) % 1;
        if (i !== prev) { prev = i; for (let j = 0; j < 22; j++) { W.tint(j, COLS[i]!); O.tint(j, COLS[i]!); } tag.set(NAMES[i]!); }
        lime.visible = i === 0; carrot.visible = i === 1; sunG.visible = i === 2;
        const fall = ramp(u, 0, 0.3), mix = ramp(u, 0.3, 0.85);
        for (let j = 0; j < 22; j++) {
          const [dx, dz] = discPt(j, 22, 0.08);
          for (const [S, x, loves] of [[W, -0.55, waterLoves], [O, 0.55, !waterLoves]] as const) {
            let px = x + dx, py = lerp(1.6, 0.62, fall) + dz * 0.6, pz = dz;
            if (u > 0.3) {
              if (loves) { const [sx, sz] = discPt((j * 7) % 22, 22, 0.33); px = lerp(x + dx, x + sx, mix); pz = lerp(dz, sz * 0.8, mix); py = lerp(0.62, 0.12 + ((j * 5) % 22) / 22 * 0.6, mix); }
              else py = 0.7 + dz * 0.6 + Math.sin(t * 2 + j) * 0.01;
            }
            S.put(j, px + (loves && u > 0.3 ? Math.sin(t * 2 + j) * 0.02 : 0), py, pz, loves ? lerp(1, 0.75, mix) : 1.15);
          }
        }
        W.done(); O.done();
        wM.color.set(mixc('#8fd0ff', COLS[i]!, waterLoves ? mix * 0.45 : 0)); oM.color.set(mixc('#f3cf55', COLS[i]!, !waterLoves ? mix * 0.5 : 0));
      };
    },
  },

  'খনিজ লবণ': {
    ctl: 'কোন খনিজ', ends: ['ক্যালসিয়াম', 'আয়োডিন'], start: 0.5, steps: 3,
    say: (p) => pick(p, [
      'দুধের ক্যালসিয়াম হাড় আর দাঁতে গিয়ে জমে, ওদের শক্ত করে। শরীরের প্রায় সব ক্যালসিয়াম হাড়-দাঁতেই।',
      'শাকসবজি আর মাংসের লোহা দিয়ে রক্ত অক্সিজেন বয়ে নেয়। নীল বিন্দুগুলো অক্সিজেন।',
      'খাবার লবণে আয়োডিন মেশানো থাকে। গলার থাইরয়েড গ্রন্থির কাজে এটা লাগে।',
    ]),
    goals: [
      { ask: 'কোন খনিজ হাড় আর দাঁত শক্ত করে?', at: [0, 0.1], yes: 'ক্যালসিয়াম! দুধ আর দুধের খাবারে এটা অনেক থাকে।' },
      { ask: 'বাংলাদেশে খাবার লবণে কোন খনিজ মিশিয়ে দেওয়া হয়?', at: [0.9, 1], yes: 'আয়োডিন। এর ঘাটতিতে থাইরয়েডের সমস্যা হতে পারে, তাই লবণেই মেশানো হয়।' },
    ],
    build(k) {
      table(k, 4, 1.3);
      // calcium: milk to bone
      const milk = cup(k, [-1.4, 0, 0], 0.75, 0.22, COL.milk);
      const bone = k.group(() => { k.rod('#f3ecdc', 0.09, 0.9, [0, 0, 0], [0, 0, Math.PI / 2]); for (const s of [-1, 1]) for (const z of [-1, 1]) k.ball('#f3ecdc', 0.13, [s * 0.48, z * 0.08, 0]); }, [1.2, 0.9, 0]);
      // iron: spinach to blood cells carrying oxygen
      const spin = k.group(() => { for (let i = 0; i < 6; i++) leaf(k, i % 2 ? COL.leaf : COL.leafDark, 0.55, 0.3, [Math.sin(i) * 0.1, 0, 0], [0, i * 0.5, (i - 2.5) * 0.25]); }, [-1.4, 0.02, 0]);
      const vessel = k.tube(mat('#d9535a', { transparent: true, opacity: 0.35, depthWrite: false }), [[0.3, 0.6, 0], [0.9, 1.0, 0], [1.5, 0.8, 0], [2.0, 1.2, 0]], 0.28);
      const cells = k.swarm('#c8232f', 5, 0.16, 'ball', { roughness: 0.45 });
      const o2 = k.swarm('#5aa9ff', 10, 0.05, 'ball', { emissive: '#5aa9ff', emissiveIntensity: 0.5 });
      // iodine: salt to thyroid
      const salt = k.group(() => { k.box('#e8eef7', 0.5, 0.7, 0.28, [0, 0.35, 0]); k.tile('আয়োডিন যুক্ত লবণ', 0.46, 0.4, [0, 0.38, 0.15], '#3f7fd0', '#ffffff', 0.02); }, [-1.4, 0, 0]);
      const kid = k.person({ shirt: '#3f8fd0' }, [1.2, 0, 0]);
      const thy = k.shape(glow('#c58bff') as unknown as ReturnType<typeof mat>, [[-0.1, 0], [-0.05, 0.06], [0, 0.02], [0.05, 0.06], [0.1, 0], [0.05, -0.05], [0, -0.01], [-0.05, -0.05]], 0.02, [1.2, 1.03, 0.08], [0, 0, 0], true);
      const flow = k.swarm('#ffffff', 14, 0.05, 'ball', { emissive: '#ffffff', emissiveIntensity: 0.4 });
      const tag = k.text('', 0.3, [0, 2.25, 0], '#fff1c9');
      const NAMES = ['ক্যালসিয়াম', 'লোহা', 'আয়োডিন'], COLS = ['#ffffff', '#8a1a1a', '#c58bff'];
      let prev = -1;
      return (p, t) => {
        const i = Math.round(p * 2);
        if (i !== prev) { prev = i; tag.set(NAMES[i]!); for (let j = 0; j < 14; j++) flow.tint(j, COLS[i]!); }
        milk.visible = bone.visible = i === 0; spin.visible = vessel.visible = i === 1; salt.visible = kid.visible = thy.visible = i === 2;
        const to: [number, number, number] = i === 0 ? [1.2, 0.95, 0] : i === 1 ? [0.4, 0.65, 0] : [1.2, 1.05, 0.1];
        for (let j = 0; j < 14; j++) {
          const u = (t * 0.3 + j / 14) % 1, x = lerp(-1.3, to[0], u), y = lerp(0.8, to[1], u) + Math.sin(u * Math.PI) * 0.9;
          flow.put(j, x, y, to[2] * u, i === 1 && u > 0.95 ? 0 : 1);
        }
        flow.done();
        bone.scale.set(1, 1 + Math.sin(t * 2) * 0.03, 1);
        for (let j = 0; j < 5; j++) {
          const u = (t * 0.12 + j / 5) % 1, x = lerp(0.3, 2.0, u), y = u < 0.35 ? lerp(0.6, 1.0, u / 0.35) : u < 0.7 ? lerp(1.0, 0.8, (u - 0.35) / 0.35) : lerp(0.8, 1.2, (u - 0.7) / 0.3);
          cells.put(j, x, y, 0, i === 1 ? 1 : 0); for (const s of [0, 1]) o2.put(j * 2 + s, x + (s ? 0.09 : -0.09), y + 0.12, 0.08, i === 1 ? 1 : 0);
        }
        cells.done(); o2.done();
        thy.scale.setScalar(1 + Math.sin(t * 3) * 0.08);
      };
    },
  },

  'পানি': {
    ctl: 'কোন খাবার চিপছ', ends: ['তরমুজ', 'রুটি'], start: 2 / 3, steps: 4, tap: 'আবার চিপো',
    say: (p) => pick(p, [
      'তরমুজের নব্বই ভাগেরও বেশি পানি! চিপলে গ্লাস প্রায় ভরে যায়।',
      'শসাতেও নব্বই ভাগের বেশি পানি। তাই খেলে শরীর পানিও পায়।',
      'রান্না করা ভাতেও বেশ পানি আছে। আমাদের শরীরেরও প্রায় ৬০ ভাগ পানি!',
      'রুটিতে পানি কম, চিপলে সামান্য বেরোয়। শুকনো খাবারের সঙ্গে আলাদা পানি খেতে হয়।',
    ]),
    goals: [
      { ask: 'কোন খাবার চিপলে সবচেয়ে বেশি পানি বেরোয়?', at: [0.3, 0.37], yes: 'শসা আর তরমুজ প্রায় পুরোটাই পানি। শসায় আরও একটু বেশি।' },
      { ask: 'কোনটায় পানি সবচেয়ে কম?', at: [0.95, 1], yes: 'রুটি সেঁকার সময় অনেক পানি উড়ে যায়।' },
    ],
    build(k) {
      table(k, 3.0, 1.3);
      const X = -0.45;
      for (const x of [-1.05, 0.15]) for (const z of [-0.3, 0.3]) k.rod('#6c7584', 0.04, 0.72, [x, 0.36, z]);
      k.box('#9aa4b2', 1.4, 0.06, 0.8, [X, 0.73, 0]);
      k.box('#9aa4b2', 0.45, 0.04, 0.2, [0.38, 0.66, 0.1], [0, 0, -0.35]);
      for (const x of [-1.05, 0.15]) k.rod('#8b95a8', 0.045, 1.45, [x, 1.48, -0.3]);
      k.box('#6c7584', 1.45, 0.1, 0.2, [X, 2.2, -0.3]);
      const top = k.group(() => { k.box('#7c8796', 1.0, 0.1, 0.75, [0, 0, 0]); k.rod('#5a6372', 0.05, 1.4, [0, 0.7, -0.3]); }, [X, 1.6, 0]);
      const fruitM = mat('#e5484d'), rindM = mat('#3f8f3a');
      const kinds: ReturnType<typeof k.group>[] = [];
      const food = k.group(() => {
        kinds.push(k.group(() => { k.shape(fruitM, [[-0.42, 0], [0.42, 0], [0, 0.45]], 0.32); k.shape(rindM, [[-0.47, -0.06], [0.47, -0.06], [0.42, 0], [-0.42, 0]], 0.34); for (let i = 0; i < 5; i++) k.ball('#1d1d1d', 0.025, [(i - 2) * 0.11, 0.13 + (i % 2) * 0.1, 0.17]); }, [0, 0.06, 0]));
        kinds.push(k.group(() => { k.rod('#4c8b3a', 0.17, 0.8, [0, 0.17, 0], [0, 0, Math.PI / 2]); k.rod('#d9ecc0', 0.15, 0.81, [0, 0.17, 0.03], [0, 0, Math.PI / 2]).scale.set(1, 1, 0.3); }));
        kinds.push(k.group(() => { k.ball(COL.rice, 0.38, [0, 0.05, 0]).scale.set(1, 0.6, 0.8); }));
        kinds.push(k.group(() => { k.rod('#d9b077', 0.42, 0.06, [0, 0.03, 0]); for (let i = 0; i < 6; i++) k.ball('#9b6a35', 0.045, [Math.cos(i) * 0.25, 0.06, Math.sin(i * 2) * 0.2]).scale.y = 0.3; }));
      }, [X, 0.76, 0]);
      const glassC = cup(k, [0.85, 0, 0.1], 1.0, 0.3);
      const drops = k.swarm(COL.water, 6, 0.045, 'drop', { transparent: true, opacity: 0.85 });
      const FR = [0.92, 0.96, 0.68, 0.3], H = [0.5, 0.36, 0.3, 0.07];
      let s = 0, prev = -1;
      return {
        update(p, t, dt) {
          const i = Math.round(p * 3); if (i !== prev) { prev = i; s = 0; }
          s += dt; const press = ramp(s, 0.2, 1.8), fr = FR[i]!, sq = 1 - press * fr * 0.7;
          kinds.forEach((g, j) => { g.visible = j === i; });
          food.scale.set(1 + press * 0.12, sq, 1);
          top.position.y = 0.76 + H[i]! * sq + 0.05;
          glassC.set(0.04 + press * fr * 0.85);
          const flow = press > 0.03 && press < 0.98;
          for (let j = 0; j < 6; j++) { const u = (t * 1.8 + j / 6) % 1; drops.put(j, 0.6 + u * 0.15, lerp(0.58, 0.1 + press * fr * 0.8, u), 0.1, flow ? 0.6 + fr * 0.6 : 0); }
          drops.done();
        },
        poke() { s = 0; },
      };
    },
  },

  'আঁশ': {
    ctl: 'থালায় কত শাকসবজি-ফল', ends: ['প্রায় নেই', 'অনেক'], start: 0.35,
    say: (p) => p < 0.25 ? 'আঁশ কম। খাবার নালির ভেতর ধীরে চলছে, শেষের দিকে জট পাকাচ্ছে।'
      : p < 0.65 ? 'শাকসবজি-ফল বাড়ল, সঙ্গে আঁশও। খাবার আরও সহজে এগোচ্ছে।'
      : 'আঁশ নিজে হজম হয় না, কিন্তু বাকি খাবারকে ঠেলে সহজে এগিয়ে নেয়। পেট পরিষ্কার থাকে।',
    goals: [
      { ask: 'খাবারকে আটকে না গিয়ে সহজে চলতে দাও।', at: [0.7, 1], yes: 'আঁশ খাবারকে নালির ভেতর দিয়ে সহজে চলাচলে সাহায্য করে, তাই কোষ্ঠকাঠিন্য কম হয়।' },
      { ask: 'এবার দেখো, আঁশ খুব কম হলে খাবার কোথায় জট পাকায়।', at: [0, 0.2], yes: 'আঁশ কম হলে খাবার ধীরে চলে আর শেষে এসে জমে যায়।' },
    ],
    build(k) {
      const path = [[-1.5, 2.3, 0], [1.4, 2.3, 0], [1.65, 1.95, 0], [1.4, 1.6, 0], [-1.4, 1.6, 0], [-1.65, 1.25, 0], [-1.4, 0.9, 0], [1.6, 0.9, 0]] as [number, number, number][];
      k.tube(mat('#f2a1a1', { transparent: true, opacity: 0.32, depthWrite: false, side: 2 }), path, 0.2);
      const curve = new CatmullRomCurve3(path.map((q) => new Vector3(...q)));
      const L = 160, look = Array.from({ length: L + 1 }, (_, i) => curve.getPointAt(i / L));
      const bw = bowl(k, 0.42, 0.28, [-2.0, 2.0, 0], '#f5efe2');
      const greens = k.swarm(COL.leaf, 12, 0.07, 'ball');
      const N = 26, food = k.swarm('#c98a4b', N, 0.085, 'ball'), fib = grains(k, 14, '#5bb04a', 0.13, 0.025);
      const cum = new Float32Array(L + 1);
      let jam = 0;
      return (p, t) => {
        const sp = (u: number) => lerp(0.06, 0.2, p) * (1 - (1 - ramp(p, 0, 0.6)) * 0.85 * ramp(u, 0.55, 0.9));
        cum[0] = 0; for (let i = 1; i <= L; i++) cum[i] = cum[i - 1]! + (1 / L) / sp(i / L);
        const T = cum[L]!;
        const at = (ph: number) => { const want = ph * T; let lo = 0, hi = L; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m]! < want) lo = m; else hi = m; } return look[lo]!; };
        for (let i = 0; i < N; i++) { const q = at(((t / T) * 0.9 + i / N) % 1); food.put(i, q.x, q.y, q.z + Math.sin(i) * 0.06, 1); }
        for (let i = 0; i < 14; i++) { const q = at(((t / T) * 0.9 + (i + 0.5) / N * (N / 14)) % 1); fib.put(i, q.x, q.y + 0.04, q.z + 0.05, i < p * 15 ? 1 : 0, i * 0.7); }
        food.done(); fib.done();
        for (let i = 0; i < 12; i++) { const [x, z] = discPt(i, 12, 0.3); greens.put(i, -2.0 + x, 2.22 + (i % 3) * 0.03, z, i < p * 13 ? 1 : 0); } greens.done();
        jam = T; void jam; void bw;
      };
    },
  },

  'ক্যালরি': {
    ctl: 'কত ক্যালরি শক্তি দিলে', ends: ['শূন্য', 'বিশ'], start: 0.15, steps: 21,
    say: (p) => {
      const c = Math.round(p * 20);
      return c === 0 ? 'ক্যালরি দিয়ে খাবারের শক্তি মাপি। এক লিটার পানির নিচে খাবার পুড়িয়ে দেখো।'
        : c < 14 ? `${num(c)} কিলোক্যালরি পেয়ে এক লিটার পানি ${num(c)} ডিগ্রি গরম হলো।`
        : `${num(c)} কিলোক্যালরি, ${num(c)} ডিগ্রি গরম! খাবারের প্যাকেটে লেখা ক্যালরি আসলে এই কিলোক্যালরি।`;
    },
    goals: [
      { ask: 'এক লিটার পানি ঠিক ১০ ডিগ্রি গরম করতে কত শক্তি লাগবে?', at: [0.5, 0.5], yes: '১০ কিলোক্যালরি। এক কিলোক্যালরি এক লিটার পানিকে এক ডিগ্রি গরম করে।' },
      { ask: 'এবার পানি ২০ ডিগ্রি গরম করো।', at: [1, 1], yes: 'দ্বিগুণ শক্তি, দ্বিগুণ গরম। ক্যালরি হলো শক্তি মাপার একক।' },
    ],
    build(k) {
      table(k, 2.8, 1.3);
      for (const s of [-1, 1]) k.rod('#7b8494', 0.04, 1.0, [s * 0.5, 0.5, -0.2]);
      k.ring('#7b8494', 0.46, 0.03, [0, 1.0, 0]);
      k.lathe(glass('#dcefff', 0.3), [[0, 0], [0.45, 0], [0.47, 1.0], [0.45, 1.0], [0.43, 0.03], [0, 0.03]], [0, 1.0, 0]);
      const water = mat('#5ab0f0', { transparent: true, opacity: 0.6, roughness: 0.1, depthWrite: false });
      k.rod(water, 0.42, 0.75, [0, 1.42, 0]);
      k.text('১ লিটার পানি', 0.24, [-1.0, 1.45, 0.2]);
      const th = thermometer(k, [0.12, 1.15, 0.12], 1.5);
      k.rod('#8a8f99', 0.012, 0.36, [0, 0.18, 0.1]); const nut = k.ball('#c58a4a', 0.1, [0, 0.4, 0.1]); nut.scale.set(1.3, 0.8, 0.8);
      const fl = k.cone(glow('#ffae3c', 0.9), 0.15, 0.45, [0, 0.66, 0.1]), core = k.cone(glow('#ffe58a'), 0.07, 0.22, [0, 0.56, 0.1]);
      const st = steam(k, 12);
      const deg = k.text('', 0.32, [0.95, 2.6, 0.12], '#ffd0c4'), kc = k.text('', 0.3, [0, 3.2, 0], '#ffe9a8');
      return (p, t) => {
        const c = Math.round(p * 20);
        th.set(0.2 + c / 20 * 0.75);
        deg.set(`${num(25 + c)}°সে`); kc.set(`${num(c)} কিলোক্যালরি`);
        fl.visible = core.visible = c > 0;
        fl.scale.set(1, (0.6 + c / 25) * (0.9 + Math.sin(t * 15) * 0.1), 1); core.scale.set(1, 0.6 + c / 30, 1);
        nut.scale.set(1.3 - c / 40, 0.8 - c / 60, 0.8 - c / 60); nut.material.color.set(mixc('#c58a4a', '#3a2a1e', c / 20));
        water.color.set(mixc('#5ab0f0', '#f08a6a', c / 26));
        st.update(t, c / 20, -0.15, 1.85, 0, 0.2, 0.7);
      };
    },
  },
};
export default scenes;
