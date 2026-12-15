/** আবহাওয়া: eleven small skies, each with one real cause on its slider. */
import { type CategoryScenes, clamp, lerp, ramp, band, pick, num, mat, glass, glow, mixc, TAU } from './kit';
import { SphereGeometry, DoubleSide } from 'three';
import { COL, rnd, slab, tree, cloud, rain, house, cow, sun, thermo, sea } from './nature-parts';

const hourName = (h: number) => {
  const H = Math.floor(h), w = H < 12 ? 'সকাল' : H < 15 ? 'দুপুর' : H < 18 ? 'বিকেল' : 'সন্ধ্যা';
  return `${w} ${num(H > 12 ? H - 12 : H)}টা`;
};

const scenes: CategoryScenes = {
  'মেঘের ধরন': {
    ctl: 'কোন মেঘ', ends: ['নিচু চাদর', 'বজ্রমেঘ'], start: 1 / 3, steps: 4,
    say: (p) => pick(p, [
      'নিচু ধূসর চাদরের মতো স্তর মেঘ। সারাদিন মেঘলা, হয়তো ঝিরঝিরে বৃষ্টি।',
      'পেঁজা তুলোর মতো মেঘ: নিচটা সমান, উপরটা ফোলা। সাধারণত ভালো আবহাওয়া।',
      'অনেক উঁচুতে পালকের মতো পাতলা মেঘ। সেখানে এত ঠান্ডা যে এরা বরফ কণায় তৈরি।',
      'মিনারের মতো উঁচু কালো বজ্রমেঘ। এর নিচেই ভারী বৃষ্টি, বাজ আর ঝড়।',
    ]),
    goals: [
      { ask: 'কোন মেঘ বৃষ্টি, বাজ আর ঝড় আনে?', at: [0.95, 1], yes: 'বজ্রমেঘ অনেক উঁচু পর্যন্ত ফুলে ওঠে, ভেতরে পানি আর বরফ ভরা।' },
      { ask: 'সবচেয়ে উঁচুতে কোন মেঘ ভাসে?', at: [0.6, 0.72], yes: 'পালক মেঘ এত উঁচুতে থাকে যে সেখানে পানি জমে বরফ কণা হয়ে যায়।' },
    ],
    build(k) {
      slab(k, 3.6, 1.3, [0, 0, 0]);
      house(k, [-0.9, 0, 0.1], 0.55); tree(k, [-0.3, 0, -0.2], 0.55); tree(k, [0.9, 0, 0.15], 0.5); tree(k, [1.3, 0, -0.25], 0.6);
      k.rod('#d9dee8', 0.025, 3, [-1.7, 1.5, 0]); for (let i = 1; i <= 5; i++) k.box('#d9dee8', 0.14, 0.02, 0.02, [-1.65, i * 0.55, 0]);
      const grey = mat('#aab2bf', { roughness: 1 });
      const stratus = k.group(() => { for (let i = 0; i < 4; i++) k.ball(grey, 0.5, [-1.1 + i * 0.75, 0, rnd(i) * 0.2]).scale.set(1.6, 0.18, 0.7); }, [0, 0.95, 0]);
      const drizzle = rain(k, 60, [-1.5, 1.5], [-0.4, 0.4], 0.85, 0.05, '#c9def0', 0.01);
      const cumulus = k.group(() => { cloud(k, [-0.7, 0, 0], 0.75); cloud(k, [0.75, 0.15, -0.2], 0.6); cloud(k, [0.1, -0.1, 0.25], 0.5); }, [0, 1.45, 0]);
      const cirrus = k.group(() => { for (let i = 0; i < 6; i++) { const b = k.ball('#ffffff', 0.4, [-1.2 + i * 0.5, rnd(i, 2) * 0.25, -0.2 + rnd(i, 3) * 0.3]); b.scale.set(1.3, 0.05, 0.16); b.rotation.z = 0.25 - rnd(i, 4) * 0.2; } }, [0.1, 2.6, 0]);
      const dark = mat('#5b6270', { roughness: 1 }), top = mat('#e7eaf0', { roughness: 1 });
      const cb = k.group(() => {
        k.lathe(dark, [[0, 0], [0.62, 0], [0.7, 0.35], [0.58, 0.9], [0.5, 1.3], [0.01, 1.3]], [0, 0, 0]);
        k.lathe(top, [[0, 1.2], [0.5, 1.2], [0.48, 1.45], [1.2, 1.62], [1.25, 1.75], [0, 1.78]], [0, 0, 0]);
        for (let i = 0; i < 5; i++) k.ball(dark, 0.32, [Math.cos(i * 1.3) * 0.45, 0.2 + i * 0.22, Math.sin(i * 1.3) * 0.3]);
      }, [0.35, 0.95, 0]);
      const heavy = rain(k, 90, [-0.3, 1.0], [-0.4, 0.4], 0.95, 0.05);
      const bolt = k.tube(glow('#fff6b0'), [[0.4, 0.95, 0.3], [0.25, 0.7, 0.3], [0.45, 0.5, 0.3], [0.3, 0.25, 0.3], [0.42, 0.02, 0.3]], 0.025);
      const name = k.text('', 0.28, [1.15, 0, 0]);
      const groups = [stratus, cumulus, cirrus, cb], w = [0, 1, 0, 0], H = [1.35, 2.15, 3.0, 2.95];
      return (p, t, dt) => {
        const i = Math.round(p * 3);
        groups.forEach((g, j) => { w[j] = dt ? w[j]! + ((j === i ? 1 : 0) - w[j]!) * Math.min(1, dt * 5) : (j === i ? 1 : 0); g.scale.setScalar(Math.max(0.001, w[j]!)); g.visible = w[j]! > 0.02; });
        cumulus.position.x = Math.sin(t * 0.3) * 0.15; cirrus.position.x = 0.1 + Math.sin(t * 0.2) * 0.2;
        drizzle(t, w[0]! * 0.7, 0, 1.6); heavy(t, w[3]!, -0.15, 3.6);
        bolt.visible = w[3]! > 0.8 && (t % 2.6) < 0.12;
        name.set(['স্তর মেঘ', 'পেঁজা তুলো মেঘ', 'পালক মেঘ', 'বজ্রমেঘ'][i]!); name.position.y = H[i]!;
      };
    },
  },

  'বৃষ্টি': {
    ctl: 'মেঘের ফোঁটা কত বড়', ends: ['খুব ছোট', 'বড় ভারী'], start: 0.15,
    say: (p) => p < 0.3 ? 'মেঘের ফোঁটাগুলো খুব ছোট আর হালকা। বাতাসেই ভেসে থাকে, পড়ে না।'
      : p < 0.6 ? 'ফোঁটারা জোড়া লেগে বড় হচ্ছে। যেগুলো ভারী হলো, সেগুলো ঝরে পড়ছে।'
      : 'বড় ভারী ফোঁটায় ঝমঝম বৃষ্টি! পড়ার সময় ফোঁটা নিচের দিকে একটু চ্যাপ্টা হয়ে যায়।',
    goals: [
      { ask: 'মেঘ থেকে ঝমঝম বৃষ্টি নামাও।', at: [0.7, 1], yes: 'ফোঁটা যত বড় আর ভারী, বাতাস তত কম ধরে রাখতে পারে।' },
      { ask: 'মেঘ থাকুক, কিন্তু একফোঁটাও বৃষ্টি নয়।', at: [0, 0.27], yes: 'ছোট ফোঁটা এত হালকা যে বাতাসের সামান্য স্রোতেই ভেসে থাকে।' },
    ],
    build(k) {
      slab(k, 3.4, 1.3, [0, 0, 0], '#6f9e52');
      const cm = mat('#c5ccd8', { transparent: true, opacity: 0.55, roughness: 1, depthWrite: false });
      for (const [x, y, z, r] of [[-0.5, 2.2, 0, 0.6], [0.2, 2.35, -0.1, 0.7], [0.85, 2.15, 0.05, 0.5], [-1.05, 2.1, 0, 0.42], [0.2, 2.05, 0.2, 0.55]] as const) k.ball(cm, r, [x, y, z]).scale.y = 0.62;
      const drops = k.swarm('#9fd3ff', 70, 0.03, 'ball', { roughness: 0.1 });
      const fall = rain(k, 140, [-1.3, 1.2], [-0.45, 0.45], 1.9, 0.05, '#a8d8ff', 0.02);
      const kid = k.person({ shirt: '#f0b429', scale: 0.5 }, [1.3, 0, 0.3]);
      k.rod('#3b3b48', 0.022, 0.62, [1.38, 0.62, 0.3]);
      const umb = k.mesh(new SphereGeometry(0.34, 20, 8, 0, TAU, 0, Math.PI / 2), mat('#e5484d', { side: DoubleSide }), [1.38, 0.86, 0.3]);
      const gauge = k.group(() => { k.lathe(glass('#d8ecf6', 0.35), [[0, 0], [0.16, 0], [0.16, 0.6], [0.15, 0.6], [0.15, 0.02], [0, 0.02]]); }, [-1.25, 0, 0.3]);
      void gauge; const lvl = k.rod(mat('#3f9fd8', { transparent: true, opacity: 0.8 }), 0.14, 1, [-1.25, 0, 0.3]);
      const pud = [k.disc(mat('#5aa6e0', { roughness: 0.05 }), 0.3, [-0.3, 0.012, 0.3]), k.disc(mat('#5aa6e0', { roughness: 0.05 }), 0.24, [0.5, 0.012, -0.25])];
      const big = k.ball('#9fd3ff', 0.16, [1.75, 1.7, 0]); const word = k.text('', 0.24, [1.75, 2.1, 0]);
      let fill = 0.05;
      return (p, t, dt) => {
        const s = 0.6 + p * 1.8, amt = ramp(p, 0.28, 0.85);
        for (let i = 0; i < 70; i++) { const a = rnd(i) * TAU, r = Math.sqrt(rnd(i, 2)); drops.put(i, -0.2 + Math.cos(a) * r * 1.1, 2.2 + Math.sin(t * 1.5 + i) * 0.05 + (rnd(i, 3) - 0.5) * 0.4, Math.sin(a) * r * 0.45, s * (0.6 + rnd(i, 4) * 0.5) * (1 - amt * 0.5)); }
        drops.done(); fall(t, amt, 0, 3.4);
        fill = Math.min(0.95, Math.max(0.04, fill + (amt - 0.08) * (dt || 0) * 0.08)); if (amt < 0.05) fill = Math.max(0.04, fill - (dt || 0) * 0.05);
        lvl.scale.y = fill * 0.55; lvl.position.y = 0.02 + fill * 0.275;
        pud.forEach((d, j) => { const r = 0.05 + amt * (j ? 1.1 : 1.4); d.scale.setScalar(r); d.visible = amt > 0.05; });
        big.scale.set(0.6 + p * 0.7, (0.6 + p * 0.7) * lerp(1, 0.72, ramp(p, 0.4, 1)), 0.6 + p * 0.7);
        word.set(p < 0.28 ? 'ভাসছে' : 'পড়ছে'); kid.mood(0.7); kid.arms(0.1, 0.75); umb.scale.setScalar(lerp(0.6, 1, amt));
      };
    },
  },

  'বজ্র ও বিদ্যুৎ': {
    ctl: 'বাজ কত দূরে পড়ল', ends: ['খুব কাছে', 'অনেক দূরে'], start: 0.85, tap: 'আবার চমকাও',
    say: (p) => {
      const km = 0.5 + p * 4.5, s = Math.round(km * 3);
      return p < 0.1 ? 'বাজ একদম কাছে! চমক আর গর্জন প্রায় একসাথে। ঘরের ভেতরেই থাকো।'
        : `চমকের ${num(s)} সেকেন্ড পরে গর্জন। শব্দ প্রতি ৩ সেকেন্ডে প্রায় ১ কিলোমিটার যায়, তাই বাজ প্রায় ${num(km, 1)} কিলোমিটার দূরে।`;
    },
    goals: [
      { ask: 'চমকের প্রায় ৯ সেকেন্ড পরে গর্জন শোনা যাবে, বাজটা তত দূরে ফেলো।', at: [0.51, 0.6], yes: 'প্রতি ৩ সেকেন্ডে শব্দ প্রায় ১ কিলোমিটার যায়। ৯ সেকেন্ড মানে প্রায় ৩ কিলোমিটার।' },
      { ask: 'কখন বুঝবে বাজ একদম কাছে পড়েছে?', at: [0, 0.1], yes: 'আলো সঙ্গে সঙ্গে আসে, শব্দ দেরিতে। দেরি না থাকলে বাজ খুব কাছে, পাকা ঘরেই থাকো।' },
    ],
    build(k) {
      slab(k, 4.2, 1.2, [0.4, 0, 0], '#5f8f4a');
      house(k, [-1.25, 0, -0.1], 0.9, '#c9a77a'); const kid = k.person({ shirt: '#3f8fd0', scale: 0.4 }, [-1.38, 0, 0.32]);
      tree(k, [-0.6, 0, -0.35], 0.6);
      const storm = k.group(() => { const c = cloud(k, [0, 0, 0], 1.15, '#545b69'); void c; }, [1, 2.35, 0]);
      const bolt = k.group(() => k.tube(glow('#fff6b0'), [[0, 2.1, 0], [-0.15, 1.6, 0], [0.12, 1.15, 0], [-0.1, 0.6, 0], [0.05, 0.02, 0]], 0.035));
      const wave = k.nofit(k.ring(glow('#ffd24a', 0.85), 1, 0.012, [0, 0.03, 0]));
      const flash = k.nofit(k.ball(glow('#ffffff', 0.35), 0.5, [0, 0.1, 0]));
      const count = k.text('', 0.26, [-1.35, 1.65, 0]);
      let s = 0;
      return {
        update(p, t, dt) {
          const km = 0.5 + p * 4.5, X = lerp(-0.45, 2.3, p), sec = km * 3, travel = 0.25 + p * 1.6;
          s += dt; const T = 0.5 + travel + 1.6; if (s > T) s = 0;
          storm.position.x = X; bolt.position.x = X; flash.position.x = X; wave.position.x = X;
          const lit = s < 0.16; bolt.visible = lit; flash.visible = lit;
          const u = clamp((s - 0.05) / travel); const R = u * (X + 1.3); wave.visible = s > 0.05 && u < 1; wave.scale.set(Math.max(0.01, R), Math.max(0.01, R), 1);
          count.set(s < 0.05 ? 'চমক!' : u < 1 ? `${num(Math.max(1, Math.ceil(u * sec)))}...` : 'গুড়ুম!');
          kid.mood(u >= 1 && s < travel + 0.8 ? -0.2 : 0.5); kid.arms(u >= 1 && s < travel + 0.8 ? 1.9 : 0.15);
        },
        poke() { s = 0; },
      };
    },
  },

  'শিলাবৃষ্টি': {
    ctl: 'মেঘে উপরের বাতাস কত জোরে', ends: ['দুর্বল', 'খুব জোরালো'], start: 0.4, tap: 'নতুন শিলা',
    say: (p) => p < 0.14 ? 'বাতাস দুর্বল। ছোট বরফ কণা তাড়াতাড়ি পড়ে, নামতে নামতে গলে বৃষ্টি হয়ে যায়।'
      : p < 0.55 ? 'বাতাস কণাটাকে কয়েকবার উপরে তুলছে। প্রতিবার ঠান্ডায় নতুন বরফের স্তর জমছে।'
      : 'জোরালো বাতাস শিলাকে বারবার ওঠানামা করাচ্ছে। শিলা বড় হতে হতে এত ভারী হলো যে পড়ে গেল!',
    goals: [
      { ask: 'সবচেয়ে বড় শিলা বানাও।', at: [0.85, 1], yes: 'জোরালো বাতাস শিলাকে বারবার উপরে তোলে, প্রতিবার নতুন বরফ জমে বড় হয়।' },
      { ask: 'শিলা না পড়ে শুধু বৃষ্টি পড়ুক।', at: [0, 0.13], yes: 'দুর্বল বাতাসে ছোট কণা তাড়াতাড়ি নেমে আসে, পথেই গলে যায়।' },
    ],
    build(k) {
      slab(k, 3.6, 1.2, [0, 0, 0], '#6f9e52');
      house(k, [-1.25, 0, 0], 0.6);
      const cm = mat('#9aa3b2', { transparent: true, opacity: 0.38, roughness: 1, depthWrite: false });
      k.lathe(cm, [[0.01, 1.0], [0.7, 1.0], [0.8, 1.5], [0.7, 2.3], [1.1, 2.7], [1.0, 2.85], [0.01, 2.85]], [0, 0, 0]);
      k.box(glow('#bfe6ff', 0.5), 1.7, 0.012, 0.02, [0, 1.75, 0.6]); k.text('হিমাঙ্ক', 0.22, [-1.15, 1.75, 0.6], '#bfe6ff');
      const up = k.arrow('#ffb347', [0, 1, 0], [0.45, 1.05, 0.4], 0.05);
      const stone = k.ball(mat('#eef6ff', { roughness: 0.3 }), 0.08, [0, 1, 0]);
      const melt = rain(k, 50, [-0.5, 0.5], [-0.3, 0.3], 1.0, 0.05);
      const pile = k.swarm('#eef6ff', 24, 0.05, 'ball', { roughness: 0.3 });
      const rings = k.group(() => { for (let i = 5; i >= 1; i--) k.disc(mat(i % 2 ? '#f4f9ff' : '#9cc4e4'), 0.06 + i * 0.07, [0, 0, -0.012 * i], [0, 0, 0]); }, [1.45, 1.05, 0.3]);
      const word = k.text('ভেতরের স্তর', 0.22, [1.45, 1.6, 0.3]);
      let s = 0;
      return {
        update(p, t, dt) {
          s += dt; const N = p < 0.14 ? 0 : 1 + Math.round(ramp(p, 0.14, 1) * 4), C = 1.1, T = N * C + 1.2; if (s > T + 0.8) s = 0;
          up.set(0.3 + p * 1.6);
          const k0 = Math.min(N, Math.floor(s / C)), inCycle = s < N * C;
          let y: number;
          if (inCycle) { const u = (s % C) / C; y = 1.4 + Math.sin(u * Math.PI) * 1.3 - u * 0.1; }
          else y = Math.max(0.05, 1.3 - (s - N * C) * 1.6);
          const r = N === 0 ? 0.03 : 0.04 + 0.025 * (inCycle ? k0 + ((s % C) / C) : N);
          stone.position.set(Math.sin(t * 2) * 0.1, y, 0); stone.scale.setScalar(r / 0.06); stone.visible = N > 0 || y > 0.9;
          melt(t, N === 0 ? 0.9 : 0, 0, 2.6);
          for (let i = 0; i < 24; i++) pile.put(i, 0.2 + (rnd(i) - 0.5) * 1.4, 0.03, (rnd(i, 2) - 0.5) * 0.8, N === 0 ? 0 : (0.4 + N * 0.25) * (0.7 + rnd(i, 3) * 0.5));
          pile.done();
          rings.children.forEach((c, i) => { c.visible = 5 - i <= N; }); rings.visible = N > 0; word.visible = N > 0;
        },
        poke() { s = 0; },
      };
    },
  },

  'কুয়াশা': {
    ctl: 'সূর্য কত উপরে উঠল', ends: ['ভোর', 'সকাল দশটা'], start: 0.5,
    say: (p) => p < 0.2 ? 'ভোরে মাটি আর বাতাস সবচেয়ে ঠান্ডা। বাষ্প জমে মাটির কাছেই মেঘ হয়েছে: কুয়াশা!'
      : p < 0.55 ? 'সূর্য উঠছে। দূরের গাছ এখনো ঝাপসা, তাই বাস হেডলাইট জ্বেলে ধীরে চলছে।'
      : p < 0.85 ? 'রোদে বাতাস গরম হচ্ছে, কুয়াশার ফোঁটা আবার বাষ্প হয়ে মিলিয়ে যাচ্ছে।'
      : 'কুয়াশা কেটে গেছে। এখন অনেক দূর পর্যন্ত পরিষ্কার দেখা যায়।',
    goals: [
      { ask: 'কখন বাস চালাতে হেডলাইট জ্বালতে আর সবচেয়ে সাবধান হতে হয়?', at: [0, 0.15], yes: 'ভোরে মাটির কাছের বাতাস সবচেয়ে ঠান্ডা, তাই কুয়াশা সবচেয়ে ঘন।' },
      { ask: 'রোদ দিয়ে কুয়াশা পুরো কাটিয়ে দাও।', at: [0.85, 1], yes: 'রোদে বাতাস গরম হলে ফোঁটাগুলো আবার বাষ্প হয়ে মিলিয়ে যায়।' },
    ],
    build(k) {
      slab(k, 3.6, 3.4, [0, 0, -0.9], '#6a9a55');
      k.box(COL.road, 0.9, 0.02, 3.4, [0, 0.01, -0.9]); for (let i = 0; i < 6; i++) k.box('#f2f2f2', 0.05, 0.022, 0.25, [0, 0.012, 0.6 - i * 0.6]);
      for (let i = 0; i < 4; i++) { tree(k, [-1.05 - rnd(i) * 0.4, 0, 0.5 - i * 0.85], 0.75); tree(k, [1.05 + rnd(i, 2) * 0.4, 0, 0.2 - i * 0.85], 0.7); }
      const bus = k.group(() => {
        k.box('#2fa08c', 0.62, 0.55, 1.1, [0, 0.38, 0]); k.box('#bfe6ff', 0.56, 0.2, 0.02, [0, 0.5, 0.56]);
        for (const x of [-0.2, 0.2]) k.rod('#1b1f29', 0.1, 0.08, [x > 0 ? 0.31 : -0.31, 0.1, 0], [0, 0, Math.PI / 2]);
      }, [-0.2, 0, -0.2]);
      const lights = [-0.2, 0.2].map((x) => k.ball(glow('#fff2b0'), 0.05, [-0.2 + x, 0.25, 0.36]));
      const beams = [-0.2, 0.2].map((x) => k.cone(glow('#fff6cc', 0.25), 0.16, 0.9, [-0.2 + x, 0.25, 0.82], [Math.PI / 2, 0, 0]));
      const sunG = sun(k, [0.4, 0.3, -2.6], 0.25); k.nofit(sunG);
      const fog = k.swarm('#eef1f5', 46, 0.42, 'ball', { transparent: true, opacity: 0.3, roughness: 1, depthWrite: false });
      const fogM = fog.mesh.material as unknown as { opacity: number };
      return (p, t) => {
        const f = 1 - ramp(p, 0.1, 0.88); fogM.opacity = 0.34 * Math.min(1, f * 1.3);
        for (let i = 0; i < 46; i++) fog.put(i, -1.6 + rnd(i, 1) * 3.2 + Math.sin(t * 0.2 + i) * 0.1, 0.15 + rnd(i, 2) * 0.55, 0.7 - rnd(i, 3) * 3.2, f > 0.02 ? 0.8 + rnd(i, 4) * 0.6 : 0);
        fog.done();
        sunG.position.y = lerp(0.3, 2.2, p); sunG.scale.setScalar(lerp(1.3, 0.9, p));
        const on = f > 0.35; lights.forEach((l) => { l.visible = on; }); beams.forEach((b) => { b.visible = on; });
        bus.position.z = -0.2 + Math.sin(t * 0.3) * 0.05;
      };
    },
  },

  'শিশির': {
    ctl: 'রাতের আকাশ কেমন', ends: ['মেঘে ঢাকা', 'একদম পরিষ্কার'], start: 0.15,
    say: (p) => p < 0.3 ? 'মেঘ কম্বলের মতো ঘাসের তাপ ফিরিয়ে দিচ্ছে। ঘাস তেমন ঠান্ডা হচ্ছে না, শিশির নেই।'
      : p < 0.65 ? 'মেঘ সরছে। ঘাসের তাপ আকাশে চলে যাচ্ছে, ঘাস ঠান্ডা হয়ে ছোট ফোঁটা জমছে।'
      : 'পরিষ্কার শান্ত রাত! ঘাস শিশিরাঙ্কের নিচে ঠান্ডা, বাতাসের বাষ্প জমে মুক্তার মতো শিশির।',
    goals: [
      { ask: 'কোন রাতের পরে সকালে ঘাসে সবচেয়ে বেশি শিশির জমবে?', at: [0.8, 1], yes: 'মেঘ না থাকলে ঘাসের তাপ সোজা আকাশে চলে যায়, ঘাস খুব ঠান্ডা হয়ে বাষ্প জমায়।' },
      { ask: 'এমন রাত বানাও যাতে শিশির একদমই না জমে।', at: [0, 0.25], yes: 'মেঘ তাপ ফিরিয়ে দেয়, তাই ঘাস শিশিরাঙ্কের নিচে নামে না।' },
    ],
    eye: 16,
    build(k) {
      slab(k, 3.2, 1.2, [0, 0, 0], '#3f6b3a', COL.soilDark);
      const bm = mat('#58a04a', { side: 2 });
      const blades: [number, number, number, number][] = [];
      for (let i = 0; i < 11; i++) { const x = -1.3 + i * 0.26, h = 0.9 + rnd(i) * 0.6, lean = (rnd(i, 2) - 0.5) * 0.5; blades.push([x, h, lean, (rnd(i, 3) - 0.5) * 0.4]); k.shape(bm, [[-0.07, 0], [0.07, 0], [lean + 0.012, h], [lean - 0.012, h]], 0.02, [x, 0, (rnd(i, 3) - 0.5) * 0.4]); }
      const web = k.group(() => { for (let i = 0; i < 8; i++) k.box('#dfe6ee', 0.006, 0.7, 0.006, [0, 0, 0], [0, 0, i / 8 * Math.PI]); for (const r of [0.12, 0.22, 0.32]) k.ring('#dfe6ee', r, 0.004, [0, 0, 0], [0, 0, 0]); }, [0.95, 0.75, 0.25]);
      const dew = k.swarm('#e8f8ff', 60, 0.042, 'ball', { roughness: 0.02, metalness: 0.2 });
      const stars = k.swarm('#ffffff', 50, 0.02, 'ball'); for (let i = 0; i < 50; i++) stars.put(i, -1.7 + rnd(i, 5) * 3.4, 1.9 + rnd(i, 6) * 0.9, -0.6 + rnd(i, 7) * 0.3, 0);
      stars.mesh.material = glow('#ffffff'); k.nofit(stars.mesh);
      k.ball(glow('#fff3c8'), 0.18, [-1.35, 2.2, -0.5]);
      const clouds = [cloud(k, [-0.7, 1.95, -0.2], 0.9, '#8a93a3'), cloud(k, [0.6, 2.05, -0.3], 1.0, '#8a93a3'), cloud(k, [1.4, 1.9, 0], 0.7, '#8a93a3')];
      const heat = [-0.9, 0, 0.9].map((x) => k.arrow('#ff8f6b', [0, 1, 0], [x, 0.9, -0.1], 0.04));
      const back = [-0.6, 0.3].map((x) => k.arrow('#ffb38f', [0, -1, 0], [x, 1.7, -0.1], 0.035));
      const th = thermo(k, [-1.75, 0, 0.1], 1.2, '#7fc4ff'); const dp = k.box(glow('#ffd24a'), 0.34, 0.025, 0.02, [-1.75, 0.62, 0.02]); k.text('শিশিরাঙ্ক', 0.22, [-1.75, 1.55, 0.1], '#ffd24a'); void dp;
      return (p, t) => {
        const clear = ramp(p, 0.15, 0.85), wet = ramp(p, 0.35, 1);
        clouds.forEach((c, i) => { c.position.x = [-0.7, 0.6, 1.4][i]! + clear * [-0.6, 0.5, 0.4][i]!; c.scale.setScalar([0.9, 1.0, 0.7][i]! * (1 - clear * 0.8)); c.visible = clear < 0.97; });
        for (let i = 0; i < 50; i++) stars.put(i, -1.7 + rnd(i, 5) * 3.4, 1.75 + rnd(i, 6) * 0.6, -0.6 + rnd(i, 7) * 0.3, clear * (0.6 + 0.4 * Math.sin(t * 3 + i)));
        stars.done();
        heat.forEach((a, i) => a.set(0.3 + clear * 0.9 + Math.sin(t * 2 + i) * 0.05)); back.forEach((a) => a.set((1 - clear) * 0.7));
        th.set(0.75 - clear * 0.55);
        for (let i = 0; i < 60; i++) {
          let x: number, y: number, z: number;
          if (i < 40) { const b = blades[i % 11]!, u = 0.25 + rnd(i, 9) * 0.7; x = b[0] + b[2] * u; y = b[1] * u; z = b[3] + 0.03; }
          else { const a = rnd(i, 10) * TAU, r = 0.1 + rnd(i, 11) * 0.22; x = 0.95 + Math.cos(a) * r; y = 0.75 + Math.sin(a) * r; z = 0.27; }
          dew.put(i, x, y, z, rnd(i, 12) < wet ? 0.5 + wet * 0.7 : 0);
        }
        dew.done(); web.rotation.z = Math.sin(t * 0.7) * 0.03;
      };
    },
  },

  'ঝড়': {
    ctl: 'গরম আর ঠান্ডা বাতাসের তফাত', ends: ['সামান্য', 'অনেক বেশি'], start: 0.2,
    say: (p) => p < 0.15 ? 'গরম আর ঠান্ডা বাতাস প্রায় সমান। বাতাস শান্ত, গাছের পাতাও নড়ছে না।'
      : p < 0.5 ? 'গরম বাতাস উপরে উঠছে, পাশ থেকে ঠান্ডা বাতাস তার জায়গা নিতে ছুটে আসছে।'
      : p < 0.8 ? 'তফাত বড় হচ্ছে, বাতাস জোরে ছুটছে। ডাল দুলছে, আকাশে কালো মেঘ উঠছে।'
      : 'তফাত অনেক বেশি, তাই প্রবল ঝড়! গাছ নুয়ে পড়ছে, সঙ্গে ভারী বৃষ্টি।',
    goals: [
      { ask: 'গাছ নুইয়ে দেওয়া প্রবল ঝড় বানাও।', at: [0.8, 1], yes: 'তাপমাত্রার তফাত যত বেশি, বাতাসের ছোটাছুটি তত জোরালো।' },
      { ask: 'এবার একদম শান্ত দিন ফিরিয়ে আনো।', at: [0, 0.12], yes: 'তফাত না থাকলে বাতাসের কোথাও ছুটে যাওয়ার তাড়া নেই।' },
    ],
    build(k) {
      slab(k, 3.8, 1.4, [0, 0, 0]);
      const hot = k.disc(mat('#e8834a', { transparent: true, opacity: 0.55 }), 0.7, [0, 0.01, 0]);
      const trees = [[-1.5, -0.2, 0.75], [-1.0, 0.35, 0.6], [1.1, -0.3, 0.8], [1.55, 0.3, 0.6]].map(([x, z, s]) => tree(k, [x!, 0, z!], s!));
      house(k, [0.15, 0, -0.35], 0.55);
      const flag = k.group(() => { k.rod('#d9dee8', 0.015, 1.2, [0, 0.6, 0]); k.group(() => k.box(COL.red, 0.35, 0.2, 0.01, [0.18, 0, 0]), [0, 1.1, 0]); }, [0.7, 0, 0.45]);
      const flagCloth = flag.children[1]!;
      const ups = [-0.25, 0.25].map((x) => k.arrow('#ff7a5c', [0, 1, 0], [x, 0.5, 0.3], 0.055));
      const ins = [k.arrow('#6fb8ff', [1, 0, 0], [-1.6, 0.35, 0.5], 0.05), k.arrow('#6fb8ff', [-1, 0, 0], [1.6, 0.35, 0.5], 0.05)];
      const top = cloud(k, [0, 2.2, -0.2], 1.1, '#e6e9ef');
      const leaves = k.swarm('#5f9e3a', 30, 0.04, 'box');
      const drops = rain(k, 110, [-1.8, 1.6], [-0.6, 0.6], 2.1, 0.05);
      return (p, t) => {
        const w = ramp(p, 0.1, 1), g = w * (0.8 + 0.2 * Math.sin(t * 3.1));
        hot.scale.setScalar(0.5 + p); ups.forEach((a) => a.set(0.25 + p * 1.3)); ins[0]!.set(0.2 + p * 1.1); ins[1]!.set(0.2 + p * 1.1);
        trees.forEach((tr, i) => { tr.rotation.z = -(i < 2 ? -1 : 1) * g * 0.35 + Math.sin(t * 2.3 + i) * 0.03 * (0.2 + w); });
        flagCloth.rotation.y = Math.sin(t * (3 + w * 8)) * (0.6 - w * 0.4); flagCloth.scale.y = lerp(0.5, 1, w + 0.1); flagCloth.rotation.z = lerp(-1.2, 0, Math.min(1, p * 3));
        top.m.color.copy(mixc('#e6e9ef', '#3d4350', ramp(p, 0.4, 0.9))); top.scale.setScalar(0.8 + p * 0.9);
        for (let i = 0; i < 30; i++) { const u = (t * (0.4 + w) + rnd(i)) % 1; leaves.put(i, lerp(-1.6, 1.8, u), 0.6 + rnd(i, 2) * 1.2 + Math.sin(u * 9 + i) * 0.15, (rnd(i, 3) - 0.5) * 1.1, w > 0.45 ? 1 : 0); }
        leaves.done(); drops(t, ramp(p, 0.65, 1), 0.6, 4);
      };
    },
  },

  'ঘূর্ণিঝড়': {
    ctl: 'সাগরের পানি কত গরম', ends: ['২৪ ডিগ্রি', '৩১ ডিগ্রি'], start: 0.6, eye: 48,
    say: (p) => {
      const T = 24 + p * 7;
      return T < 26.5 ? `পানি ${num(T, 1)} ডিগ্রি। বাষ্প কম উঠছে, ছড়ানো মেঘ, ঘূর্ণি জন্মাচ্ছে না।`
        : T < 28.5 ? `পানি ${num(T, 1)} ডিগ্রি। গরম বাষ্প উঠছে, চারপাশের বাতাস ঘুরে ঘুরে ঢুকছে: ঘূর্ণিঝড় জাগছে।`
        : `পানি ${num(T, 1)} ডিগ্রি। শক্তিশালী ঘূর্ণিঝড়! মাঝের চোখ শান্ত, চারপাশের দেয়ালে সবচেয়ে জোর।`;
    },
    goals: [
      { ask: 'পানি এমন রাখো যাতে ঘূর্ণিঝড় জন্মাতেই না পারে।', at: [0, 0.33], yes: 'সাগরের পানি প্রায় ২৬ ডিগ্রির বেশি গরম না হলে ঝড়ের জ্বালানি জোটে না।' },
      { ask: 'মাঝখানে স্পষ্ট চোখওয়ালা শক্তিশালী ঘূর্ণিঝড় বানাও।', at: [0.8, 1], yes: 'গরম পানির বাষ্পই ঝড়ের শক্তি। যত গরম, ঘূর্ণি তত জোরালো।' },
    ],
    build(k) {
      const water = sea(k, 4, 2.8, [0, 0, 0.2], COL.sea, 0.92, 24);
      k.box(COL.sea, 4, 0.2, 2.8, [0, -0.12, 0.2]);
      slab(k, 4, 0.7, [0, 0.08, -1.55], COL.grass);
      house(k, [-1.2, 0.08, -1.6], 0.35); house(k, [1.3, 0.08, -1.55], 0.32);
      const shelter = k.group(() => { for (const x of [-0.25, 0.25]) for (const z of [-0.12, 0.12]) k.rod('#d9dee8', 0.03, 0.3, [x, 0.15, z]); k.box('#e9edf2', 0.66, 0.3, 0.38, [0, 0.45, 0]); k.box('#2fa08c', 0.7, 0.04, 0.42, [0, 0.62, 0]); }, [0.1, 0.08, -1.6]);
      void shelter;
      const sp = k.group(); const cl = k.swarm('#f4f7fb', 150, 0.12, 'ball', { roughness: 1 }); sp.add(cl.mesh); sp.position.set(0, 0.45, 0.45);
      const vap = k.swarm('#cfe8ff', 40, 0.03, 'ball', { transparent: true, opacity: 0.7 });
      const temp = k.text('', 0.28, [1.55, 0.9, 1.1], '#ffd2c2');
      let ang = 0;
      return (p, t, dt) => {
        const T = 24 + p * 7, on = ramp(T, 26.2, 28), s = 0.55 + on * 0.6;
        water.wave(t, 0.015 + on * 0.04, 0.6, 2);
        ang += dt * (0.15 + on * 1.6); sp.rotation.y = ang; sp.scale.setScalar(s);
        for (let i = 0; i < 150; i++) {
          let x: number, z: number, y: number, sc: number;
          if (on < 0.05 || rnd(i, 9) > on) { x = (rnd(i) - 0.5) * 3; z = (rnd(i, 2) - 0.5) * 1.8; y = 0; sc = 0.7 + rnd(i, 3) * 0.5; }
          else { const arm = i % 3, u = rnd(i, 4), r = 0.18 + on * 0.12 + u * 1.15, a = arm / 3 * TAU + u * 3.2; x = Math.cos(a) * r + (rnd(i, 7) - 0.5) * 0.18 * u; z = Math.sin(a) * r + (rnd(i, 8) - 0.5) * 0.18 * u; y = (1 - u) * 0.12; sc = 1.5 - u * 0.6; }
          cl.put(i, x, y, z, sc);
        }
        cl.done();
        for (let i = 0; i < 40; i++) { const u = (t * (0.3 + p) + rnd(i)) % 1; vap.put(i, (rnd(i, 5) - 0.5) * 3.4, 0.05 + u * 0.4, 0.3 + (rnd(i, 6) - 0.5) * 1.8, (1 - u) * (0.4 + p)); }
        vap.done(); temp.set(`${num(T, 1)}°`);
      };
    },
  },

  'টর্নেডো': {
    ctl: 'উপরে আর নিচে বাতাসের তফাত', ends: ['প্রায় সমান', 'অনেক বেশি'], start: 0.3,
    say: (p) => p < 0.2 ? 'উপরে-নিচে বাতাস একইরকম। বজ্রমেঘ আছে, কিন্তু কোনো ঘূর্ণি নেই।'
      : p < 0.5 ? 'উপরে বাতাস এক দিকে জোরে, নিচে অন্য দিকে। মাঝের বাতাস পাক খেতে শুরু করেছে।'
      : p < 0.78 ? 'পাক খাওয়া বাতাস মেঘ থেকে সরু ফানেল হয়ে নিচে নামছে।'
      : 'ফানেল মাটি ছুঁয়েছে: টর্নেডো! খুব সরু, কিন্তু ভীষণ জোরে ঘোরে। মানুষ মাটির নিচের আশ্রয়ে।',
    goals: [
      { ask: 'ফানেলটাকে মাটি পর্যন্ত নামাও।', at: [0.78, 1], yes: 'উপরে-নিচে বাতাসের দিক আর জোরে বড় তফাত থাকলে বাতাস পাক খেয়ে সরু স্তম্ভ হয়।' },
      { ask: 'বজ্রমেঘ থাকুক, কিন্তু কোনো ঘূর্ণি নয়।', at: [0, 0.18], yes: 'উপরে-নিচে বাতাস সমান হলে পাক খাওয়ার মতো টান তৈরি হয় না।' },
    ],
    build(k) {
      slab(k, 3.8, 1.4, [0, 0, 0], '#8fae55');
      const sky = k.group(() => { for (let i = 0; i < 6; i++) k.ball('#4b5260', 0.55, [-1.5 + i * 0.6, 0, (rnd(i) - 0.5) * 0.4]).scale.set(1.1, 0.42, 1); }, [0, 2.6, -0.2]);
      void sky;
      const fm = mat('#8d95a3', { transparent: true, opacity: 0.72, roughness: 1, depthWrite: false });
      const funnel = k.group(() => { k.lathe(fm, [[0.5, 0], [0.3, -0.25], [0.16, -0.8], [0.1, -1.6], [0.09, -2.4]]); }, [0.2, 2.45, 0]);
      const dust = k.swarm('#a88a62', 50, 0.04, 'box');
      const topA = k.arrow('#ffd24a', [1, 0, 0], [-1.7, 2.05, 0.5], 0.05), lowA = k.arrow('#6fb8ff', [-1, 0, 0], [1.7, 0.3, 0.5], 0.05);
      k.text('উপরের বাতাস', 0.22, [-1.25, 1.8, 0.5], '#ffd24a');
      house(k, [-1.3, 0, -0.2], 0.55);
      k.group(() => { k.box('#6b4a2a', 0.5, 0.06, 0.35, [0, 0.05, 0], [-0.3, 0, 0]); k.box('#3a2a1a', 0.04, 0.06, 0.3, [0.12, 0.1, 0.02]); }, [-0.7, 0, 0.5]);
      k.text('মাটির নিচের আশ্রয়', 0.22, [-0.7, -0.25, 0.7]);
      for (let i = 0; i < 5; i++) tree(k, [0.9 + i * 0.25, 0, -0.45 + rnd(i) * 0.2], 0.4);
      return (p, t) => {
        const down = ramp(p, 0.22, 0.8);
        topA.set(0.2 + p * 1.3); lowA.set(0.2 + p * 1.0);
        funnel.scale.set(1, Math.max(0.001, down), 1); funnel.visible = down > 0.01; funnel.rotation.y = t * 6; funnel.position.x = 0.2 + Math.sin(t * 0.6) * 0.15;
        const touch = ramp(p, 0.75, 0.9);
        for (let i = 0; i < 50; i++) { const a = rnd(i) * TAU + t * 5, r = 0.15 + rnd(i, 2) * 0.35, y = 0.05 + rnd(i, 3) * 0.45; dust.put(i, funnel.position.x + Math.cos(a) * r, y, Math.sin(a) * r, touch); }
        dust.done();
      };
    },
  },

  'কালবৈশাখী': {
    ctl: 'বৈশাখের দিনের সময়', ends: ['সকাল', 'সন্ধ্যা'], start: 0.1,
    say: (p) => {
      const h = 8 + p * 11;
      return h < 12 ? `${hourName(h)}। রোদে মাটি গরম হতে শুরু করেছে, আকাশ পরিষ্কার।`
        : h < 14.6 ? `${hourName(h)}। মাটি তপ্ত, গরম বাতাস উপরে উঠছে। উত্তর-পশ্চিম আকাশে মেঘ জমছে।`
        : h < 15.8 ? 'আকাশ কালো, হঠাৎ ঠান্ডা হাওয়া! এই সংকেত দেখেই কৃষক গরু নিয়ে ঘরে ফিরছেন।'
        : h < 17.6 ? 'কালবৈশাখী! প্রবল বাতাস, বাজ আর বৃষ্টি। সবাই ঘরের ভেতরে নিরাপদে।'
        : `${hourName(h)}। ঝড় থেমে গেছে, বাতাস ঠান্ডা আর ভেজা।`;
    },
    goals: [
      { ask: 'দিনের কোন সময়টায় কালবৈশাখী আঘাত হানে?', at: [0.65, 0.86], yes: 'সারাদিনের রোদে মাটি আর বাতাস বিকেলেই সবচেয়ে গরম, তাই ঝড় জাগে তখনই।' },
      { ask: 'যে মুহূর্তে আকাশ দেখে কৃষক বুঝলেন ঝড় আসছে, সেটা খোঁজো।', at: [0.6, 0.71], yes: 'কালো আকাশ আর হঠাৎ ঠান্ডা হাওয়া গ্রামের মানুষের চেনা সংকেত।' },
    ],
    build(k) {
      slab(k, 3.8, 1.5, [0, 0, 0], '#9bbf57');
      const shed = k.group(() => { for (const x of [-0.3, 0.3]) for (const z of [-0.2, 0.2]) k.rod('#6b4428', 0.03, 0.55, [x, 0.27, z]); k.shape('#8f7a52', [[-0.45, 0], [0.45, 0], [0, 0.25]], 0.55, [0, 0.55, 0]); }, [-1.4, 0, -0.1]);
      void shed; house(k, [-0.55, 0, -0.4], 0.6);
      const trees = [tree(k, [0.4, 0, -0.45], 0.75), tree(k, [1.5, 0, -0.3], 0.65)];
      const farmer = k.person({ shirt: '#e8e2cf', lower: '#3c5a8a', scale: 0.42 }, [0.9, 0, 0.35]);
      const c1 = cow(k, [1.25, 0, 0.3], 0.5);
      const sunG = sun(k, [0, 2.4, -0.6], 0.22);
      const heat = k.swarm('#ffb27a', 24, 0.03, 'ball', { transparent: true, opacity: 0.6 });
      const bm = mat('#30353f', { roughness: 1 });
      const big = k.group(() => { for (let i = 0; i < 5; i++) k.ball(bm, 0.55, [i * 0.5 - 1, rnd(i) * 0.3, (rnd(i, 2) - 0.5) * 0.4]).scale.y = 0.7; }, [-1.2, 2.2, -0.4]);
      const drops = rain(k, 120, [-1.8, 1.8], [-0.7, 0.7], 2.0, 0.05);
      const bolt = k.tube(glow('#fff6b0'), [[1.0, 2.0, -0.5], [0.85, 1.5, -0.5], [1.05, 1.0, -0.5], [0.9, 0.4, -0.5], [1.0, 0.02, -0.5]], 0.025);
      const clock = k.text('', 0.26, [1.45, 1.6, 0.4]);
      return (p, t) => {
        const h = 8 + p * 11, day = clamp((h - 6) / 12.5);
        sunG.position.set(lerp(-1.9, 1.9, day), 0.6 + Math.sin(day * Math.PI) * 1.9, -0.6);
        const build = ramp(h, 12, 15.2), storm = band(h, 15.6, 17.5, 0.35), after = ramp(h, 17.5, 18.5);
        sunG.visible = storm < 0.5 && build < 0.85;
        big.position.x = lerp(-2.4, 0, build) + after * 2.6; big.scale.setScalar(Math.max(0.01, 0.6 + build * 0.6 - after * 0.9)); big.visible = after < 0.97;
        bm.color.copy(mixc(mixc('#f2f4f8', '#2d323b', ramp(h, 13, 15.2)), '#c9cfd9', after));
        for (let i = 0; i < 24; i++) { const u = (t * 0.5 + rnd(i)) % 1; heat.put(i, (rnd(i, 2) - 0.5) * 3.2, 0.1 + u * 1.2, (rnd(i, 3) - 0.5) * 1.2, band(h, 11, 15, 1) * (1 - u) * 1.2); }
        heat.done();
        const g = storm * (0.8 + 0.2 * Math.sin(t * 3)); trees.forEach((tr, i) => { tr.rotation.z = -g * 0.4 + Math.sin(t * 2 + i) * 0.02; });
        drops(t, storm, 0.5, 4); bolt.visible = storm > 0.6 && (t % 1.9) < 0.1;
        const home = ramp(h, 14.6, 15.8); farmer.position.x = lerp(0.9, -1.25, home); c1.position.x = lerp(1.25, -1.0, home);
        farmer.rotation.y = home > 0 && home < 1 ? -Math.PI / 2 : 0; c1.rotation.y = home > 0 ? Math.PI : 0; farmer.arms(home > 0 && home < 1 ? 0.8 : 0.1, 0.1);
        clock.set(hourName(h));
      };
    },
  },

  'আবহাওয়ার পূর্বাভাস': {
    ctl: 'কত দিন পরের পূর্বাভাস', ends: ['আগামীকাল', '৫ দিন পর'], start: 0.5, eye: 42,
    say: (p) => p < 0.15 ? 'আগামীকালের পূর্বাভাস প্রায় নিশ্চিত। ঝড় কোথায় যাবে, প্রায় ঠিক জানা যায়।'
      : p < 0.6 ? 'যত দিন পরের কথা, ঝড়ের সম্ভাব্য পথ তত চওড়া হয়। তাই বলা হয় "সম্ভাবনা"।'
      : 'পাঁচ দিন পরের পথ অনেক ছড়ানো। ছোট ছোট অনিশ্চয়তা দিনে দিনে জমে বড় হয়ে গেছে।',
    goals: [
      { ask: 'কোন দিনের পূর্বাভাস সবচেয়ে বেশি নিশ্চিত?', at: [0, 0.12], yes: 'যত কাছের সময়, বদলানোর সুযোগ তত কম। তাই কালকের খবর সবচেয়ে ঠিক।' },
      { ask: 'কখন পথ এত ছড়ায় যে উপকূলের অনেক জায়গাকেই সতর্ক থাকতে হয়?', at: [0.8, 1], yes: 'দূরের দিনে ছোট পরিবর্তন জমে বড় হয়, তাই আগেভাগে বড় এলাকা সতর্ক থাকে।' },
    ],
    build(k) {
      const water = sea(k, 3.6, 2.6, [0, 0, 0.25], COL.sea, 0.95, 18); k.box(COL.sea, 3.6, 0.16, 2.6, [0, -0.1, 0.25]);
      slab(k, 3.6, 0.7, [0, 0.08, -1.3], COL.grass);
      for (const x of [-1.2, -0.4, 0.5, 1.3]) house(k, [x, 0.08, -1.4], 0.25);
      const eyeG = k.group(() => { for (let i = 0; i < 3; i++) k.group((g) => { g.rotation.y = i / 3 * TAU; k.ring('#f4f7fb', 0.22, 0.05, [0.12, 0, 0], [-Math.PI / 2, 0, 0], Math.PI * 0.9); }); k.disc(glow('#ffffff', 0.4), 0.06); }, [0, 0.12, 1.25]);
      const cone = k.shape(mat('#ffd24a', { transparent: true, opacity: 0.35, depthWrite: false }), [[-0.08, 0], [0.08, 0], [0.8, 2.2], [-0.8, 2.2]], 0.01, [0, 0.06, 1.25], [-Math.PI / 2, 0, 0]);
      const dots = k.swarm('#ffffff', 75, 0.03, 'ball'); dots.mesh.material = glow('#fff3c0');
      const days = k.text('', 0.26, [1.35, 0.5, 1.3], '#ffe08a');
      const sat = k.group(() => { k.box('#d9dee8', 0.18, 0.12, 0.12); for (const s of [-1, 1]) k.box('#2c5aa0', 0.3, 0.01, 0.12, [s * 0.25, 0, 0]); }, [-1.4, 1.6, 0]);
      const balloon = k.group(() => { k.ball('#f2f4f8', 0.12, [0, 0.12, 0]); k.box('#d9dee8', 0.004, 0.2, 0.004, [0, -0.08, 0]); }, [1.2, 0.6, -1.2]);
      return (p, t) => {
        water.wave(t, 0.015, 0.5, 1.5); eyeG.rotation.y = t * 1.5;
        const d = p * 5; cone.scale.set(Math.max(0.02, d / 5), Math.max(0.02, d / 5), 1);
        for (let i = 0; i < 75; i++) { const j = (i % 5) - 2, u = Math.floor(i / 5) / 14, show = u * 5 <= d + 0.01; dots.put(i, j / 2 * 0.68 * u * u * 1.4 + Math.sin(u * 3) * 0.06, 0.09, 1.25 - u * 2.2, show ? 0.8 : 0); }
        dots.done();
        days.set(d < 0.5 ? 'আগামীকাল' : `${num(Math.max(1, Math.round(d)))} দিন পর`);
        sat.position.x = -1.4 + Math.sin(t * 0.4) * 0.3; balloon.position.y = 0.6 + ((t * 0.25) % 1) * 1.2;
      };
    },
  },
};
export default scenes;
