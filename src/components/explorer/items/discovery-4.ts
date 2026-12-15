/**
 * বাঙালি বিজ্ঞানী: each scene stages the discovery itself, with a small
 * figure in period dress beside it. The figures are never a likeness.
 */
import { type CategoryScenes, clamp, lerp, ramp, pick, num, mat, metal, glass, glow, mixc, TAU } from './kit';
import { sage, bench, plant, beaker } from './discovery-parts';
import { Matrix4, Quaternion, Vector3 } from 'three';

const scenes: CategoryScenes = {
  'জগদীশচন্দ্র বসু': {
    ctl: 'গাছের ওপর কী করা হলো', ends: ['কিছু না', 'অচেতন করা'], start: 0, steps: 3,
    say: (p) => pick(p, [
      'ক্রেসকোগ্রাফ গাছের বৃদ্ধি হাজার গুণ বড় করে কাচের প্লেটে দাগ কাটে। সুস্থ গাছের দাগ সমান তালে ওঠে।',
      'গাছকে খোঁচা দিতেই বৃদ্ধি থমকে গেল, একটু পরে আবার শুরু। গাছও আঘাতে সাড়া দেয়!',
      'ক্লোরোফর্মের বাষ্পে গাছ যেন অজ্ঞান। বৃদ্ধি থেমে যায়, দাগ সোজা চলে।',
    ]),
    goals: [
      { ask: 'গাছটাকে অচেতন করে দেখো, দাগের কী হয়।', at: [0.95, 1], yes: 'ক্লোরোফর্মে প্রাণীর মতো গাছও সাড়া হারায়। বসু এটা যন্ত্রে মেপে দেখিয়েছিলেন।' },
      { ask: 'আঘাতে গাছ কী করে, দাগে খুঁজে দেখো।', at: [0.45, 0.55], yes: 'আঘাতে বৃদ্ধি থমকে যায়, পরে আবার চলে। গাছের অনুভূতি আছে।' },
    ],
    build(k) {
      bench(k, 3.6, 1.2, 0.5, [0, 0, 0]);
      const pl = plant(k, [-1.15, 0.5, 0]); pl.g.scale.setScalar(1.4);
      const lever = k.group(() => { k.box(metal('#c9a14a'), 1.5, 0.03, 0.03, [0.75, 0, 0]); k.ball(metal('#8a8f99'), 0.05); }, [-1.05, 1.6, 0]);
      k.rod(metal('#8a8f99'), 0.025, 1.1, [-0.3, 1.05, 0]);
      k.box('#2b2f3a', 1.3, 1.0, 0.05, [1.05, 1.2, -0.05]);
      const trace = k.swarm('#f7e7a0', 60, 0.03, 'ball', { emissive: '#ffd24a', emissiveIntensity: 0.8 });
      const pen = k.cone(glow('#ffd24a'), 0.04, 0.12, [0, 0, 0.05], [Math.PI / 2, 0, 0]);
      const pin = k.cone(metal('#d0d4dc'), 0.025, 0.25, [-0.9, 1.0, 0.1], [0, 0, 1.6]);
      const fog = k.swarm('#d8f0ff', 20, 0.12, 'ball', { transparent: true, opacity: 0.35 });
      k.text('দাগ', 0.24, [1.05, 1.85, 0], '#ffe9a0');
      const man = sage(k, { coat: '#efe6d2', lower: '#e9e1cf', tache: true, scale: 0.7 }, [1.95, 0.0, 0.3], -0.7);
      man.arms(0.2, 0.9);
      const curve = (mode: number, u: number) => mode === 0 ? u : mode === 1 ? (u < 0.4 ? u : u < 0.65 ? 0.4 : 0.4 + (u - 0.65)) : (u < 0.35 ? u : 0.35);
      return (p, t) => {
        const mode = Math.round(p * 2), T = ((t + 2.4) % 5) / 5;
        for (let i = 0; i < 60; i++) { const u = i / 59; trace.put(i, 0.5 + u * 1.1, 0.8 + curve(mode, u) * 0.75, 0.0, u <= T ? 1 : 0); }
        trace.done();
        const g = curve(mode, T);
        pen.position.set(0.5 + T * 1.1, 0.8 + g * 0.75, 0.02);
        lever.rotation.z = -0.25 + g * 0.6;
        pl.set(0.75 + g * 0.08, mode === 1 && T > 0.4 && T < 0.65 ? -0.25 : 0);
        pin.visible = mode === 1 && T > 0.36 && T < 0.5;
        for (let i = 0; i < 20; i++) { const a = i * 2.4 + t * 0.4; fog.put(i, -1.15 + Math.cos(a) * 0.35, 0.8 + (i % 5) * 0.15, Math.sin(a) * 0.3, mode === 2 && T > 0.25 ? 1 : 0); } fog.done();
      };
    },
  },

  'সত্যেন্দ্রনাথ বসু': {
    ctl: 'কণাগুলো কত ঠান্ডা', ends: ['গরম', 'প্রায় পরম শূন্য'], start: 0.1,
    say: (p) => p < 0.4 ? 'গরমে বোসন কণারা নানা শক্তির ধাপে ছড়িয়ে আছে, যে যেখানে পারে।' : p < 0.85 ? 'ঠান্ডা হতে হতে কণারা নিচের ধাপে নামছে। বোসনরা একই ধাপে গাদাগাদি করতে পারে!' : 'প্রায় পরম শূন্যে সব কণা সবচেয়ে নিচের ধাপে, যেন একটাই বড় কণা। এর নাম বোস-আইনস্টাইন ঘনীভবন।',
    goals: [
      { ask: 'সব কণা একদম নিচের ধাপে নামাও।', at: [0.9, 1], yes: 'বসুর গণনা বলেছিল এমন হবে। ১৯৯৫ সালে গবেষণাগারে এটা সত্যিই দেখা গেছে।' },
      { ask: 'কণাগুলো সব ধাপে ছড়িয়ে দাও।', at: [0, 0.22], yes: 'তাপ বাড়লে কণারা শক্তি পায়, ওপরের ধাপগুলোতেও ওঠে।' },
    ],
    build(k) {
      k.box('#2b3448', 4.0, 0.08, 1.2, [0, 0.04, 0]);
      const rungs = [0, 1, 2, 3, 4, 5].map((n) => k.box(n ? '#6d7b93' : '#57e4a0', 2.4, 0.04, 0.5, [-0.2, 0.3 + n * 0.36, 0]));
      void rungs;
      k.box('#4a5270', 0.06, 2.0, 0.06, [-1.45, 1.2, 0]); k.box('#4a5270', 0.06, 2.0, 0.06, [1.05, 1.2, 0]);
      const balls = k.swarm('#ffd24a', 30, 0.075, 'ball', { emissive: '#ff9a20', emissiveIntensity: 0.4 });
      const blob = k.ball(glow('#57e4a0', 0.35), 1); blob.scale.set(1.1, 0.16, 0.25);
      const th = k.bar('#ff7a5c', 0.22, 1.9, [1.55, 0.08, 0]);
      const man = sage(k, { coat: '#3a4258', lower: '#2b3040', glasses: true, scale: 0.68 }, [1.95, 0.08, 0.3], -0.6);
      man.arms(0.2, 0.5);
      const Tf = (p: number) => Math.max(0.02, 2.4 * Math.pow(1 - p, 1.6));
      const where = new Array(30).fill(0);
      return (p, t) => {
        const T = Tf(p), w = [0, 1, 2, 3, 4, 5].map((n) => Math.exp(-n / T)), sum = w.reduce((a, b) => a + b, 0);
        let i = 0;
        w.forEach((x, n) => { const c = Math.round((x / sum) * 30); for (let j = 0; j < c && i < 30; j++) where[i++] = n; });
        while (i < 30) where[i++] = 0;
        const counts = [0, 0, 0, 0, 0, 0];
        for (let j = 0; j < 30; j++) { const n = where[j]!, c = counts[n]++, jig = T * 0.05; balls.put(j, -1.3 + (c % 15) * 0.15 + Math.sin(t * 6 + j) * jig, 0.4 + n * 0.36 + Math.floor(c / 15) * 0.14 + Math.cos(t * 7 + j) * jig, 0, 1); }
        balls.done();
        blob.visible = p > 0.85; blob.position.set(-0.2, 0.45, 0); (blob.material as { opacity: number }).opacity = 0.2 + 0.2 * Math.sin(t * 3) ** 2;
        th.set(1 - p * 0.97); man.mood(p > 0.85 ? 1 : 0.2);
      };
    },
  },

  'প্রফুল্লচন্দ্র রায়': {
    ctl: 'দ্রবণ কতটা ঠান্ডা হলো', ends: ['গরম', 'ঠান্ডা'], start: 0.1,
    say: (p) => p < 0.4 ? '১৮৯৬ সাল। পারদ আর নাইট্রিক অ্যাসিডের গরম দ্রবণ। এখনও কিছু দেখা যাচ্ছে না।' : p < 0.75 ? 'ঠান্ডা হতেই হলুদ কেলাস জমতে শুরু করল! এটা এক নতুন যৌগ: মারকিউরাস নাইট্রাইট।' : 'কেলাস পুরো পাত্রের তলা জুড়ে। এই আবিষ্কারের পর তিনি দেশেই ওষুধ আর রাসায়নিকের কারখানা গড়েন।',
    goals: [
      { ask: 'দ্রবণ ঠান্ডা করে হলুদ কেলাস জমাও।', at: [0.75, 1], yes: 'ঠান্ডা পানিতে যৌগটা কম গলে, তাই কেলাস হয়ে বেরিয়ে আসে।' },
      { ask: 'আবার গরম করো। কেলাসের কী হয়?', at: [0, 0.2], yes: 'গরম দ্রবণে আবার গলে যায়। তাপমাত্রা বদলে কেলাস বানানো রসায়নের পুরনো কৌশল।' },
    ],
    build(k) {
      bench(k, 3.8, 1.2, 0.6, [0, 0, 0]);
      const bk = beaker(k, 0.42, 0.9, [-0.5, 0.6, 0], '#cfe6c2');
      bk.fill(0.7);
      const xt = k.swarm('#ffd84a', 45, 0.065, 'box', { roughness: 0.2, emissive: '#c09000', emissiveIntensity: 0.7 });
      const steam = k.swarm('#ffffff', 10, 0.07, 'ball', { transparent: true, opacity: 0.45 });
      const th = k.group(() => { k.rod(glass('#ffffff', 0.5), 0.025, 1.0, [0, 0.5, 0]); }, [-0.35, 0.75, 0.1]);
      const col = k.rod(glow('#e5484d'), 0.012, 1, [-0.35, 0, 0.1]); void th;
      k.box('#6a4e34', 1.3, 0.05, 0.4, [1.0, 1.6, -0.45]);
      ['#7a4a2a', '#3f6f9a', '#8a2a2a', '#3f7a3a', '#c9a14a'].forEach((c, i) => { k.rod(glass(c, 0.7), 0.08, 0.32, [0.55 + i * 0.22, 1.79, -0.45]); k.rod('#e9e1cf', 0.05, 0.06, [0.55 + i * 0.22, 1.98, -0.45]); });
      const man = sage(k, { coat: '#efe6d2', lower: '#efe6d2', tache: true, scale: 0.72 }, [0.9, 0.0, 0.35], -0.5);
      man.arms(0.2, 1.0);
      return (p, t) => {
        const c = ramp(p, 0.35, 0.95);
        for (let i = 0; i < 45; i++) { const a = i * 2.399, r = 0.34 * Math.sqrt((i + 0.5) / 45), s = clamp(c * 1.4 - (i / 45) * 0.6); xt.put(i, -0.5 + Math.cos(a) * r, 0.68 + (i % 4) * 0.07 * c, Math.sin(a) * r, s); }
        xt.done();
        for (let i = 0; i < 10; i++) { const u = (t * 0.4 + i / 10) % 1; steam.put(i, -0.5 + Math.sin(i * 3 + u * 4) * 0.12, 1.55 + u * 0.6, 0, (1 - p * 1.5) > 0 ? (1 - u) * (1 - p * 1.5) * 1.3 : 0); } steam.done();
        bk.liquid.color.copy(mixc('#cfe6c2', '#eaf4ff', c)); bk.liquid.opacity = 0.72 - 0.4 * c;
        const h = lerp(0.8, 0.2, p); col.scale.y = h; col.position.y = 0.78 + h / 2;
        man.mood(c > 0.3 ? 0.9 : 0.1);
      };
    },
  },

  'মেঘনাদ সাহা': {
    ctl: 'তারার তাপমাত্রা', ends: ['৩০০০ ডিগ্রি', '৩০০০০ ডিগ্রি'], start: 0.5,
    say: (p) => { const T = 3000 + 27000 * p; return T < 4500 ? 'ঠান্ডা লাল তারা। পরমাণুগুলো প্রায় অক্ষত, ইলেকট্রন সব জায়গামতো।' : T < 7500 ? 'আমাদের সূর্যের মতো হলুদ তারা। তাপে কিছু পরমাণুর ইলেকট্রন ছিটকে গেছে।' : 'গরম নীল তারা! প্রচণ্ড তাপে বেশির ভাগ পরমাণু আয়ন হয়ে গেছে, আলোর রেখাগুলোও বদলে গেছে।'; },
    goals: [
      { ask: 'তারাটাকে আমাদের সূর্যের মতো গরম করো।', at: [0.07, 0.14], yes: 'সূর্যের উপরিভাগ প্রায় ৫৮০০ ডিগ্রি। সাহার সূত্রে তারার আলো দেখেই তাপ বলা যায়।' },
      { ask: 'বেশির ভাগ পরমাণু আয়ন হয়ে যাক, এমন গরম তারা বানাও।', at: [0.7, 1], yes: 'যত গরম, তত বেশি ইলেকট্রন ছিটকে যায়। সাহা এই হিসাবের সূত্র দিয়েছিলেন ১৯২০ সালে।' },
    ],
    build(k) {
      const starM = glow('#ff7a3a');
      const star = k.ball(starM, 0.62, [-1.2, 1.5, 0]);
      const halo = k.ball(glow('#ff7a3a', 0.25), 0.85, [-1.2, 1.5, 0]);
      const spec = k.group(undefined, [0.85, 2.2, 0]);
      k.at = spec;
      const cols = ['#8a2be2', '#3a5aff', '#2ab8ff', '#3fd04a', '#f2e23a', '#ff9a2a', '#ff3a2a'];
      cols.forEach((c, i) => k.box(glow(c), 0.3, 0.32, 0.02, [-0.9 + i * 0.3, 0, 0]));
      const lines = [-0.95, -0.62, -0.3, 0.05, 0.38, 0.72, 0.92].map((x) => k.box(glow('#05070d'), 0.05, 0.34, 0.03, [x, 0, 0.01]));
      k.at = k.root;
      k.text('আলোর রেখা', 0.24, [0.85, 2.62, 0], '#e6ecf7');
      const atoms = Array.from({ length: 6 }, (_, i) => k.group(() => { k.ball(mat('#ff9a5a'), 0.08); }, [0.1 + (i % 3) * 0.55, 0.75 + Math.floor(i / 3) * 0.6, 0]));
      const el = k.swarm('#6ab8ff', 12, 0.035, 'ball', { emissive: '#2a6ad8', emissiveIntensity: 0.8 });
      const orb = atoms.map((a) => { const r = k.ring(glass('#c9d3e6', 0.4), 0.2, 0.006, [0, 0, 0], [0, 0, 0]); a.add(r); return r; });
      void orb;
      const man = sage(k, { coat: '#3a4258', lower: '#2b3040', glasses: true, scale: 0.66 }, [1.95, 0.0, 0.4], -0.6);
      man.arms(0.2, 1.5);
      const temp = k.text('', 0.28, [-1.2, 0.5, 0.5]);
      const W: [number, number][] = [[0.25, 0.85], [0.1, 0.25], [0.6, 0.2], [0.85, 0.1], [0.9, 0.2], [0.55, 0.5], [0.2, 0.9]];
      return (p, t) => {
        const T = 3000 + 27000 * p, c = T < 6000 ? mixc('#ff5a2a', '#fff2c0', (T - 3000) / 3000) : mixc('#fff2c0', '#8ab4ff', (T - 6000) / 12000);
        starM.color.copy(c); (halo.material as { color: { copy(x: unknown): void } }).color.copy(c);
        star.scale.setScalar(0.9 + 0.03 * Math.sin(t * 3));
        const ion = clamp((T - 4000) / 16000);
        lines.forEach((l, i) => { const [cool, hot] = W[i]!, s = lerp(cool, hot, clamp((T - 3000) / 20000)); l.scale.x = 0.2 + s * 1.8; l.visible = s > 0.12; });
        for (let i = 0; i < 12; i++) { const a = atoms[i % 6]!, free = (i / 12) < ion, ang = t * 2 + i * 3.1; el.put(i, free ? a.position.x + Math.cos(i * 1.7 + t * 0.5) * (0.3 + (t * 0.3 + i) % 0.3) : a.position.x + Math.cos(ang) * 0.2, free ? a.position.y + Math.sin(i * 2.3 + t * 0.5) * 0.28 : a.position.y + Math.sin(ang) * 0.2, 0.05, 1); }
        el.done();
        temp.set(`${num(Math.round(T / 100) * 100)} ডিগ্রি`);
        void TAU;
      };
    },
  },

  'ফজলুর রহমান খান': {
    ctl: 'কোন কাঠামো', ends: ['সাধারণ ফ্রেম', 'আড়াআড়ি বাঁধা নল'], start: 0, steps: 3,
    say: (p) => pick(p, [
      'সাধারণ ফ্রেমের উঁচু ভবন বাতাসে অনেক দোলে। শক্ত করতে লাগে প্রচুর ইস্পাত।',
      'খানের বুদ্ধি: বাইরের দেয়ালের ঘন খুঁটিগুলো মিলে একটা ফাঁপা নলের মতো কাজ করে। দোলা কমল।',
      'নলের গায়ে বিশাল আড়াআড়ি ক্রস! আরও কম ইস্পাতে আরও শক্ত, বাতাসে প্রায় দোলেই না।',
    ]),
    goals: [
      { ask: 'বাতাসে সবচেয়ে কম দোলে, এমন কাঠামো বেছে নাও।', at: [0.95, 1], yes: 'আড়াআড়ি ক্রস বাতাসের ধাক্কা পুরো ভবনে ছড়িয়ে দেয়। শিকাগোর বহু উঁচু ভবনে এই নকশা।' },
      { ask: 'ফাঁপা নলের মতো ভবন কোনটা?', at: [0.45, 0.55], yes: 'বাইরের দেয়াল নিজেই শক্ত খোলস। ভেতরে খুঁটি কম লাগে, জায়গা বাড়ে।' },
    ],
    build(k) {
      k.box('#5b6a86', 4.0, 0.08, 1.6, [0, 0.04, 0]);
      const bld = k.group(undefined, [-0.4, 0.08, 0]);
      k.at = bld;
      const W = 0.9, H = 2.4, cols: { x: number; tube: boolean }[] = [];
      for (let i = 0; i <= 8; i++) cols.push({ x: -W / 2 + (i * W) / 8, tube: i % 4 !== 0 });
      const colM = cols.map(({ x }) => k.box('#c9d3e6', 0.04, H, 0.04, [x, H / 2, 0.3]));
      const floors = Array.from({ length: 12 }, (_, i) => k.box('#8a95ab', W + 0.04, 0.03, 0.62, [0, 0.2 + i * 0.2, 0]));
      const back = k.box(mat('#3a4a6a', { transparent: true, opacity: 0.5 }), W, H, 0.6, [0, H / 2, 0]);
      const xb: ReturnType<typeof k.box>[] = [];
      for (let j = 0; j < 2; j++) for (const s of [-1, 1]) xb.push(k.box('#ffd24a', 0.05, Math.hypot(W, H / 2), 0.05, [0, H / 4 + (j * H) / 2, 0.33], [0, 0, s * Math.atan2(W, H / 2)]));
      k.at = k.root;
      void floors; void back;
      const wind = [0, 1, 2].map((i) => k.arrow('#9fd6ff', [1, 0, 0], [-2.0, 0.8 + i * 0.6, 0.3], 0.05));
      const steel = k.bar('#c9d3e6', 0.26, 1.8, [1.3, 0.08, 0], '');
      k.text('ইস্পাত', 0.24, [1.3, 2.1, 0.2], '#e6ecf7');
      const man = sage(k, { coat: '#3a4258', lower: '#2b3040', kurta: false, scale: 0.66 }, [1.9, 0.08, 0.4], -0.6);
      man.arms(0.2, 1.3);
      return (p, t) => {
        const i = Math.round(p * 2), sway = [0.22, 0.09, 0.03][i]!;
        colM.forEach((m, j) => { m.visible = i > 0 || !cols[j]!.tube; });
        xb.forEach((b) => { b.visible = i === 2; });
        bld.rotation.z = -Math.sin(t * 1.6) * sway * 0.35 - sway * 0.25;
        wind.forEach((a, j) => { a.set(0.5 + 0.15 * Math.sin(t * 3 + j)); });
        steel.set([1, 0.7, 0.5][i]!); man.mood([0, 0.5, 1][i]!);
      };
    },
  },

  'আব্দুল্লাহ আল-মুতী': {
    ctl: 'কতটা সহজ করে লেখা', ends: ['কঠিন', 'একদম সহজ'], start: 0, steps: 3,
    say: (p) => pick(p, [
      'কঠিন বিদেশি শব্দে বিজ্ঞান লিখলে ছোটরা বোঝে না, মুখ গোমড়া।',
      'বাংলা পরিভাষা এলো, কিন্তু শব্দটা এখনও কঠিন। কেউ কেউ বুঝছে।',
      'সহজ বাংলায় গল্পের মতো লেখা: পাতা রোদে খাবার রাঁধে! আল-মুতী এভাবেই বিজ্ঞান সবার কাছে পৌঁছে দিয়েছেন।',
    ]),
    goals: [
      { ask: 'এমনভাবে লেখো যেন সবাই বুঝে হাসে।', at: [0.95, 1], yes: 'কঠিন ভাবনাও সহজ ভাষায় বলা যায়। এটাই বিজ্ঞান জনপ্রিয় করার কৌশল।' },
      { ask: 'বাংলা পরিভাষাটা কোন ধাপে এলো?', at: [0.45, 0.55], yes: 'সালোকসংশ্লেষণ বাংলা শব্দ, কিন্তু তবু কঠিন। তাই আরও সহজ করে বলা দরকার।' },
    ],
    build(k) {
      k.box('#6d7b93', 4.2, 0.08, 1.6, [0, 0.04, 0]);
      const card = k.tile('', 2.3, 0.6, [0.2, 2.05, -0.2], '#fdf6e3');
      const sun = k.ball(glow('#ffd24a'), 0.22, [-1.3, 2.3, -0.2]);
      const leaf = k.ball(mat('#4caf50'), 0.22, [-1.25, 1.75, -0.2]); leaf.scale.set(1.3, 0.5, 0.4);
      const rays = [0, 1, 2].map((i) => k.box(glow('#ffe37a'), 0.03, 0.3, 0.03, [-1.33 + i * 0.05, 2.05, -0.2], [0, 0, 0.2 - i * 0.2]));
      const kids = [-1.2, -0.4, 0.4, 1.2].map((x, i) => { const g = k.person({ shirt: ['#e5a03a', '#3f8fd0', '#e5484d', '#57a36a'][i]!, long: i % 2 === 1 }, [x * 0.9 + 0.1, 0.08, 0.55], Math.PI); g.scale.setScalar(0.55); return g; });
      const man = sage(k, { coat: '#e9e4d6', lower: '#2b3040', kurta: false, glasses: true, scale: 0.72 }, [1.75, 0.08, -0.4], -0.4);
      man.arms(0.2, 1.4);
      return (p, t) => {
        const i = Math.round(p * 2);
        card.set(['ফটোসিনথেসিস', 'সালোকসংশ্লেষণ', 'পাতা রোদে খাবার রাঁধে'][i]!);
        sun.visible = leaf.visible = i === 2; rays.forEach((r) => { r.visible = i === 2; });
        kids.forEach((g, j) => { const happy = i === 2 || (i === 1 && j % 2 === 0); g.mood(i === 0 ? -0.7 : happy ? 0.9 : -0.2); g.arms(happy && i === 2 ? 1.6 + 0.2 * Math.sin(t * 4 + j) : 0.2); g.position.y = 0.08 + (i === 2 ? Math.abs(Math.sin(t * 4 + j)) * 0.05 : 0); });
      };
    },
  },

  'মাকসুদুল আলম': {
    ctl: 'জিনোমের কতটা পড়া হলো', ends: ['শুরু', 'পুরোটা'], start: 0.05,
    say: (p) => p < 0.3 ? 'পাটের প্রতিটা কোষে আছে লম্বা ডিএনএ, চার রকমের অক্ষরে লেখা এক বিশাল বই। পড়া শুরু।' : p < 0.95 ? 'যন্ত্র আর কম্পিউটার মিলে অক্ষরগুলো একটা একটা করে পড়ছে। কোটি কোটি অক্ষর!' : '২০১০ সালে মাকসুদুল আলমের দল পাটের পুরো জিনোম পড়ে ফেলল। এখন জানা যায় কোন জিন আঁশকে ভালো করে।',
    goals: [
      { ask: 'জিনোমের অর্ধেক পড়ে ফেলো।', at: [0.45, 0.6], yes: 'অর্ধেক হলো! প্রতিটা রঙ একটা অক্ষর: চার অক্ষরেই সব জীবের নির্দেশ লেখা।' },
      { ask: 'পাটের পুরো জিনোম পড়া শেষ করো।', at: [0.95, 1], yes: 'জিনোম জানলে ভালো জাতের পাট বানানো সহজ হয়। এটা বাংলাদেশের বড় সাফল্য।' },
    ],
    build(k) {
      k.box('#5b6a86', 4.2, 0.08, 1.4, [0, 0.04, 0]);
      k.model('jute', 2.0, [-1.55, 0.08, -0.1]);
      const N = 28, strand = k.swarm('#c9d3e6', N * 2, 0.045, 'ball');
      const rung = k.swarm('#ffffff', N, 0.5, 'box');
      const C = ['#e5484d', '#3f8fd0', '#ffd24a', '#57a36a'];
      for (let i = 0; i < N; i++) rung.tint(i, C[(i * 7 + (i >> 2)) % 4]!);
      const scan = k.box(glow('#57e4a0', 0.4), 0.08, 0.6, 0.6);
      const bar = k.bar('#57e4a0', 0.26, 1.6, [1.85, 0.08, 0.2]);
      const pc = k.text('', 0.3, [0.35, 2.35, 0]);
      const man = sage(k, { coat: '#e9e4d6', lower: '#2b3040', kurta: false, glasses: true, scale: 0.6 }, [1.45, 0.08, 0.45], -0.5);
      man.arms(0.2, 0.8);
      const m4 = new Matrix4(), q = new Quaternion(), v = new Vector3(), sc = new Vector3(), ax = new Vector3(1, 0, 0);
      return (p, t) => {
        const read = p;
        for (let i = 0; i < N; i++) {
          const x = -0.75 + i * 0.08, a = i * 0.55 + t * 0.6, y1 = 1.2 + Math.sin(a) * 0.28, z1 = Math.cos(a) * 0.28, y2 = 1.2 - Math.sin(a) * 0.28, z2 = -Math.cos(a) * 0.28;
          strand.put(i * 2, x, y1, z1, 1); strand.put(i * 2 + 1, x, y2, z2, 1);
          const on = i / N < read;
          m4.compose(v.set(x, 1.2, 0), q.setFromAxisAngle(ax, Math.atan2(y1 - 1.2, z1) - Math.PI / 2), sc.set(0.05, on ? 0.56 : 0.22, 0.05)); rung.mesh.setMatrixAt(i, m4);
        }
        strand.done(); rung.done();
        for (let i = 0; i < N; i++) { const on = i / N < read; rung.tint(i, on ? C[(i * 7 + (i >> 2)) % 4]! : '#4a5270'); }
        scan.position.set(-0.75 + read * N * 0.08, 1.2, 0); scan.visible = read < 0.99;
        bar.set(read); pc.set(`${num(Math.round(read * 100))}% পড়া হলো`);
        man.mood(read > 0.95 ? 1 : 0.3);
      };
    },
  },
};
export default scenes;
