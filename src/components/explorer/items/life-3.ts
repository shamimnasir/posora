/** বাংলাদেশের গাছপালা: fourteen plants of Bangladesh, each shown doing the thing it is known for. */
import { type Group, type Mesh } from 'three';
import { type CategoryScenes, type V3, clamp, lerp, ramp, pick, num, mat, glass, glow, mixc, TAU } from './kit';
import { LEAF, LEAF_D, LEAF_L, BARK, BARK_D, SOIL, WATER, MUD, SAND, leaf, leafPts, crown, bunch, bladeGeo, stickGeo, boxGeo, bird, bee, flap, fish, rain, water, cloud, noShadow } from './life-parts';

const fr = (v: number) => v - Math.floor(v);
const hash = (i: number, s = 1) => fr(Math.sin(i * 12.9898 * s + s * 4.1) * 43758.5453);
/** Points spread over the front of an ellipsoid, for things that sit on a crown. */
const shell = (n: number, c: V3, r: V3, seed = 1): V3[] => Array.from({ length: n }, (_, i) => {
  const a = lerp(-1.25, 1.25, hash(i, seed)), b = lerp(-0.9, 0.95, hash(i, seed + 7));
  return [c[0] + Math.sin(a) * Math.cos(b) * r[0], c[1] + Math.sin(b) * r[1], c[2] + Math.cos(a) * Math.cos(b) * r[2]];
});

const scenes: CategoryScenes = {
  'আম': {
    ctl: 'বছরের কোন সময়', ends: ['মাঘ', 'আষাঢ়'], steps: 5, start: 0,
    say: (p) => pick(p, [
      'মাঘের শীতে আমগাছের ডালের আগায় মুকুল আসতে শুরু করেছে।',
      'ফাল্গুনে গাছ মুকুলে ভরা, মিষ্টি গন্ধে মৌমাছি আসে। পরাগ পেলে মুকুল থেকে গুটি আম হয়।',
      'বৈশাখে কাঁচা সবুজ আম। কালবৈশাখী ঝড়ে অনেক আম ঝরে পড়ে।',
      'জ্যৈষ্ঠ মধুমাস! আম পেকে হলুদ হয়েছে, এখন পাড়ার সময়।',
      'আষাঢ়ে আম প্রায় শেষ। গাছ এবার নতুন লালচে কচি পাতা ছাড়ে।',
    ]),
    goals: [
      { ask: 'গাছে মুকুল ভরা, মৌমাছি আসছে: সেই মাসে যাও।', at: [0.2, 0.3], yes: 'বসন্তের ফাল্গুনে আমের মুকুলে মৌমাছি পরাগায়ন করে, তবেই ফল ধরে।' },
      { ask: 'আম পাকার মাস খুঁজে বের করো।', at: [0.7, 0.8], yes: 'জ্যৈষ্ঠ মাসে আম পাকে, তাই একে মধুমাস বলে।' },
    ],
    build(k) {
      const tree = k.model('mango', 2.7, [0, 0, 0]);
      const C: V3 = [0, 1.75, 0], R: V3 = [1.05, 0.8, 0.95];
      const bloom = k.swarm('#f4e7a0', 30, 0.09, 'ball', { roughness: 0.9 });
      const fruit = k.swarm('#ffffff', 18, 0.085, 'ball');
      const fallen = k.swarm('#6aa03a', 8, 0.08, 'ball');
      const young = k.swarm('#c0503a', 14, 0.12, 'ball', { flatShading: true });
      const bs = shell(30, C, R, 3), fs = shell(18, [0, 1.45, 0], [0.95, 0.65, 0.95], 5), ys = shell(14, C, [1.1, 0.85, 1.0], 9);
      const bees = [0, 1, 2].map(() => bee(k, [0, 0, 0], 0.9));
      const basket = k.group(() => { k.lathe('#b08a50', [[0, 0], [0.32, 0], [0.42, 0.3], [0.38, 0.3], [0.29, 0.04], [0, 0.04]]); for (let i = 0; i < 6; i++) k.ball('#f2b430', 0.11, [Math.cos(i) * 0.18, 0.3, Math.sin(i) * 0.15]).scale.set(1, 1.25, 0.9); }, [1.55, 0, 0.6]);
      const tag = k.text('', 0.3, [-1.6, 0.35, 0.6]);
      const cl = cloud(k, [-1.4, 3.1, -0.2], 1.1, '#5a6070');
      const G = mat('#6aa03a'), Y = mixc('#6aa03a', '#f2b430', 1);
      return (p, t) => {
        noShadow(tree);
        const m = Math.round(p * 4);
        tag.set(['মাঘ', 'ফাল্গুন', 'বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়'][m]!);
        bs.forEach((q, i) => bloom.put(i, q[0], q[1] + 0.12, q[2], m === 0 ? (i % 3 === 0 ? 1 : 0) : m === 1 ? 1.1 : 0)); bloom.done();
        fs.forEach((q, i) => { fruit.put(i, q[0], q[1] - 0.15 + Math.sin(t + i) * 0.01, q[2], m === 2 ? 1 : m === 3 ? 1.25 : 0); fruit.tint(i, m === 3 ? Y : G.color); }); fruit.done();
        for (let i = 0; i < 8; i++) fallen.put(i, -1.2 + i * 0.32, 0.08, 0.9 + (i % 2) * 0.2, m === 2 ? 1 : 0); fallen.done();
        ys.forEach((q, i) => young.put(i, q[0], q[1] + 0.1, q[2], m === 4 ? 1 : 0)); young.done();
        bees.forEach((b, i) => { b.visible = m === 1; const a = t * 0.8 + i * 2.1; b.position.set(Math.cos(a) * 1.25, 1.9 + Math.sin(a * 1.7) * 0.4, 0.9 + Math.sin(a) * 0.2); b.rotation.y = -a; flap(b, t + i); });
        basket.visible = m === 3; cl.visible = m === 2 || m === 4;
      };
    },
  },

  'কাঁঠাল': {
    ctl: 'মুচি ধরার পর কত মাস', ends: ['মুচি', 'পাকা'], start: 0.4,
    say: (p) => p < 0.2 ? 'কাঁঠালের ছোট্ট মুচি ধরে সরাসরি গাছের গুঁড়ি আর মোটা ডালে।'
      : p < 0.8 ? 'কাঁঠাল মাসে মাসে বড় আর ভারী হচ্ছে। সরু ডালের আগায় ধরলে এত ভার সইতে পারত না!'
      : 'পাকা কাঁঠাল! গাছে ধরা ফলের মধ্যে এটাই সবচেয়ে বড়। ভেতরে হলুদ রসালো কোষ, প্রতিটায় একটা বিচি।',
    goals: [
      { ask: 'কাঁঠাল পাকাও, ভেতরের কোষ দেখো।', at: [0.85, 1], yes: 'জ্যৈষ্ঠ-আষাঢ়ে কাঁঠাল পাকে। এটা আমাদের জাতীয় ফল।' },
      { ask: 'একদম কচি মুচির সময়ে ফিরে যাও।', at: [0, 0.14], yes: 'মুচি আসলে অনেকগুলো ছোট ফুলের গুচ্ছ। সবগুলো মিলে একটা কাঁঠাল হয়।' },
    ],
    build(k) {
      k.taper(BARK_D, 0.24, 0.3, 2.6, [-0.6, 1.3, 0]);
      for (const [y, s] of [[2.0, 1], [2.3, -1], [2.55, 1]] as const) k.tube(BARK_D, [[-0.6, y, 0], [-0.6 + s * 0.5, y + 0.3, 0.1], [-0.6 + s * 0.9, y + 0.6, 0.1]], 0.09);
      crown(k, '#2d6a32', 1.1, [-0.6, 3.0, -0.1], 7, 0.6);
      const FM = mat('#7aa040', { flatShading: true, roughness: 0.9 });
      const spots: [number, number, number, number][] = [[-0.33, 0.9, 0.18, 1], [-0.85, 1.35, 0.2, 0.9], [-0.35, 1.75, 0.2, 0.8], [-0.1, 2.35, 0.15, 0.7]];
      const fruits = spots.map(([x, y, z]) => k.group(() => { k.rod(BARK_D, 0.025, 0.12, [0, 0.05, 0]); const f = k.ico(FM, 0.3, [0, -0.3, 0], 2); f.scale.set(0.85, 1.25, 0.85); }, [x, y, z]));
      const person = k.person({ shirt: '#3f8fd0', scale: 0.85 }, [1.6, 0, 0.3]);
      const cut = k.group(() => {
        k.ico(FM, 0.5, [0, 0, -0.05], 2).scale.set(0.8, 1.15, 0.35);
        k.ball('#f6e6a8', 0.42, [0, 0, 0.06]).scale.set(0.82, 1.18, 0.15);
        for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; k.ball('#f2b42a', 0.1, [Math.cos(a) * 0.24, Math.sin(a) * 0.36, 0.12]).scale.set(0.9, 1.3, 0.6); k.ball('#8a6a3a', 0.035, [Math.cos(a) * 0.24, Math.sin(a) * 0.36, 0.17]); }
        k.rod('#f8f0d0', 0.05, 0.75, [0, 0, 0.12]);
      }, [0.6, 1.0, 0.5]);
      const ct = k.text('কোষ', 0.24, [0.6, 1.85, 0.6], '#ffe7a0');
      const tag = k.text('', 0.26, [0.9, 0.2, 1.0]);
      return (p, t) => {
        const g = ramp(p, 0, 0.85), ripe = ramp(p, 0.78, 0.95);
        fruits.forEach((f, i) => { const s = lerp(0.12, spots[i]![3], g); f.scale.setScalar(s); f.rotation.z = Math.sin(t * 0.8 + i) * 0.02; });
        FM.color.copy(mixc('#7aa040', '#b0a030', ripe));
        cut.visible = ripe > 0.3; cut.scale.setScalar(Math.max(0.01, ripe)); ct.visible = ripe > 0.6;
        tag.set(`ওজন প্রায় ${num(Math.round(lerp(0.2, 12, g * g)))} কেজি`);
        person.arms(ripe > 0.6 ? 0.8 : 0);
      };
    },
  },

  'বট': {
    ctl: 'বটগাছের বয়স', ends: ['চারা', 'দুশো বছর'], start: 0.1,
    say: (p) => p < 0.25 ? 'বটের ডাল থেকে সরু ঝুরি নামতে শুরু করেছে। এগুলো বাতাসে ঝোলা শিকড়।'
      : p < 0.5 ? 'ঝুরি নামতে নামতে মাটি ছুঁয়েছে, এবার মাটিতে শিকড় গাড়ছে।'
      : 'মাটিতে গেঁথে ঝুরি মোটা খুঁটির মতো হয়ে ডালের ভার ধরে রাখে। তাই বটের ছায়া এত বিশাল!',
    goals: [
      { ask: 'প্রথম ঝুরিটা যখন মাটি ছোঁয়, সেই সময়ে থামো।', at: [0.3, 0.42], yes: 'ঝুরি মাটি ছুঁলেই শিকড় গাড়ে আর পানি টানতে শুরু করে।' },
      { ask: 'বটগাছকে সবচেয়ে বড় করে ছড়িয়ে দাও।', at: [0.9, 1], yes: 'ঝুরি-খুঁটির জোরে একটা বটগাছ ছড়িয়ে প্রায় একটা বন হয়ে যেতে পারে।' },
    ],
    build(k) {
      k.disc('#7a9a4a', 2.9, [0, 0.005, 0]);
      const trunk = k.taper('#9a8a78', 0.3, 0.45, 1, [0, 0.5, 0]);
      const arms = [-1, 1].map(() => k.mesh(stickGeo(0.08, 8), '#9a8a78'));
      const cr = [-1, 0, 1].map((x) => k.group(() => { crown(k, '#2f6a34', 0.9, [0, 0, 0], 6, 0.55); }, [x * 0.9, 0, 0]));
      const X = [-2.1, -1.65, -1.2, -0.7, 0.7, 1.2, 1.65, 2.1], Z = [0.2, -0.3, 0.45, 0.1, 0.35, -0.2, 0.4, 0.05];
      const roots = X.map(() => k.mesh(stickGeo(0.03, 6), '#b8a890'));
      const figs = k.swarm('#c0303a', 20, 0.04);
      const birds = [0, 1].map(() => bird(k, [0, 0, 0], '#4a6a3a', '#d8e0a0', '#e07a20', 0.7));
      const kid = k.person({ shirt: '#e5484d', scale: 0.8 }, [0.5, 0, 1.2]);
      const tag = k.text('', 0.3, [0, 0.2, 2.0]);
      return (p, t) => {
        const yr = p * 200, s = lerp(0.45, 1, ramp(p, 0, 0.6)), H = 1.7 * s + 0.4, W = lerp(0.7, 2.3, p);
        trunk.scale.set(s, H, s); trunk.position.y = H / 2;
        arms.forEach((a, i) => { a.position.set(0, H * 0.85, 0); a.rotation.z = (i ? -1 : 1) * 1.35; a.scale.set(s * 1.3, W, s * 1.3); });
        cr.forEach((c, i) => { c.position.set((i - 1) * W * 0.62, H + 0.35, 0); c.scale.set(lerp(0.55, 1.35, p), lerp(0.7, 1, p), lerp(0.7, 1.2, p)); });
        let touch = 0;
        roots.forEach((r, i) => {
          const x = X[i]! * W / 2.3, born = Math.abs(X[i]!) / 2.3 * 0.25, grow = ramp(p, born, born + 0.28), top = H + 0.12;
          const len = Math.max(0.001, grow * top), down = len >= top - 0.01, thick = down ? lerp(1, 4.5, ramp(p, born + 0.28, 1)) : 1;
          if (down) touch++;
          r.visible = Math.abs(x) < W * 0.95 && grow > 0; r.scale.set(thick, len, thick); r.position.set(x, top - len, Z[i]!);
        });
        tag.set(`বয়স ${num(Math.round(yr))} বছর, খুঁটি-ঝুরি ${num(touch)}টা`);
        for (let i = 0; i < 20; i++) figs.put(i, (hash(i) - 0.5) * W * 2, H + 0.1 + hash(i, 2) * 0.5, 0.6 + hash(i, 3) * 0.3, p > 0.3 ? 1 : 0);
        figs.done();
        birds.forEach((b, i) => { b.visible = p > 0.3; b.position.set((i ? 1 : -1) * W * 0.5, H + 0.75, 0.55); b.rotation.y = i ? Math.PI : 0; b.position.y += Math.abs(Math.sin(t * 2 + i)) * 0.05; });
        kid.position.x = W * 0.25;
      };
    },
  },

  'তাল': {
    ctl: 'কোন মাস', ends: ['জ্যৈষ্ঠ', 'ভাদ্র'], start: 0.5,
    say: (p) => p < 0.3 ? 'জ্যৈষ্ঠে তাল কচি। কাটলে ভেতরে স্বচ্ছ নরম তালশাঁস, খেতে ঠান্ডা আর মিষ্টি।'
      : p < 0.75 ? 'শাঁস শক্ত হয়ে আঁটিতে পরিণত হচ্ছে, খোসা কালচে হচ্ছে।'
      : 'ভাদ্রে পাকা তাল ধপ করে মাটিতে পড়ে! ভেতরের হলুদ আঁশালো রস দিয়ে পিঠা হয়।',
    goals: [
      { ask: 'তালশাঁস খাওয়ার মাসে যাও।', at: [0, 0.22], yes: 'কচি তালের ভেতরে তিনটা পর্যন্ত নরম শাঁস থাকে, পরে এগুলোই শক্ত আঁটি হয়।' },
      { ask: 'পাকা তাল মাটিতে পড়ুক।', at: [0.85, 1], yes: 'তাল পাকে ভাদ্র মাসে, তাই ভাদ্রে তালের পিঠা খাওয়ার রেওয়াজ।' },
    ],
    build(k) {
      const palm = k.model('talPalm', 3.4, [-0.6, 0, 0]);
      const FM = mat('#3a5a2a', { roughness: 0.5 });
      const hang = k.group(() => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.ball(FM, 0.12, [Math.cos(a) * 0.17, -Math.abs(Math.sin(a * 1.3)) * 0.12, Math.sin(a) * 0.17 + 0.2]); } }, [-0.55, 2.45, 0.1]);
      const drop = k.ball(FM, 0.14, [-0.3, 0.14, 0.7]);
      const cut = k.group(() => {
        k.disc('#2a2a22', 0.55, [0, 0, 0.3], [0, 0, 0]);
        k.disc('#d8ccb0', 0.44, [0, 0, 0.31], [0, 0, 0]);
      }, [1.35, 1.25, 0]);
      const KM = mat('#bcd8e0', { roughness: 0.1, emissive: '#5a8090', emissiveIntensity: 0.25 });
      const kernels = [-1, 0, 1].map((i) => k.ball(KM, 0.15, [1.35 + i * 0.2, 1.25 + (i === 0 ? 0.13 : -0.08), 0.36]));
      kernels.forEach((kk) => kk.scale.z = 0.5);
      const pulp = k.disc(mat('#f2a020', { roughness: 0.95 }), 0.43, [1.35, 1.25, 0.32], [0, 0, 0]);
      const fibres = k.swarm('#c07010', 24, 0.02, 'box');
      const lab = k.text('', 0.24, [1.35, 2.05, 0.3], '#ffe7b0');
      const kid = k.person({ shirt: '#22a06b', scale: 0.8 }, [0.45, 0, 0.6]);
      return (p, t) => {
        const r = ramp(p, 0.25, 0.85);
        FM.color.copy(mixc('#4a6a2a', '#1e1a16', r));
        KM.color.copy(mixc('#bcd8e0', '#8a6a3a', r));
        kernels.forEach((kk) => { const v = lerp(1, 0.75, r); kk.scale.set(v, v, v * 0.5); kk.visible = p < 0.8; });
        pulp.visible = p >= 0.8;
        for (let i = 0; i < 24; i++) fibres.put(i, 1.35 + (hash(i) - 0.5) * 0.7, 1.25 + (hash(i, 2) - 0.5) * 0.7, 0.34, p >= 0.8 && Math.hypot(hash(i) - 0.5, hash(i, 2) - 0.5) < 0.6 ? 1 : 0);
        fibres.done();
        lab.set(p < 0.8 ? 'তালশাঁস' : 'পাকা তালের রস');
        const f = ramp(p, 0.85, 0.95); drop.visible = p > 0.85; drop.position.y = lerp(2.35, 0.14, f * f);
        kid.arms(p > 0.9 ? 0.9 : 0); kid.mood(p > 0.9 ? 1 : 0); void t;
      };
    },
  },
  'শিমুল': {
    ctl: 'কোন মাস', ends: ['মাঘ', 'বৈশাখ'], start: 0,
    say: (p) => p < 0.2 ? 'শীতের শেষে শিমুল সব পাতা ঝরিয়ে ফেলে। কাণ্ডে মোটা কাঁটা।'
      : p < 0.5 ? 'ফাল্গুনে পাতাহীন ডালে টকটকে লাল ফুল! পাখিরা মধু খেতে আসে, সঙ্গে পরাগ ছড়ায়।'
      : p < 0.78 ? 'ফুল ঝরে সবুজ ফল হলো। চৈত্রে ফল শুকিয়ে বাদামি হচ্ছে।'
      : 'বৈশাখে ফল ফেটে সাদা তুলা বেরোয়। তুলায় ভর করে বীজ বাতাসে উড়ে দূরে যায়।',
    goals: [
      { ask: 'গাছে লাল ফুল ফোটাও, পাখি আসুক।', at: [0.25, 0.45], yes: 'শিমুলের ফুলে প্রচুর মধু, তাই বুলবুলি, শালিকেরা আসে আর পরাগ বয়ে নেয়।' },
      { ask: 'ফল ফাটিয়ে তুলা ওড়াও।', at: [0.85, 1], yes: 'শিমুল তুলা দিয়ে লেপ-বালিশ হয়, আর বীজ বাতাসে দূরে ছড়ায়।' },
    ],
    build(k) {
      const B = '#8f7a66';
      k.taper(B, 0.16, 0.26, 3.0, [0, 1.5, 0]);
      const thorns = bunch(k, (() => { const g = bladeGeo(); return g; })(), mat('#6a5a48'), 24);
      for (let i = 0; i < 24; i++) { const a = hash(i) * TAU, y = 0.3 + hash(i, 2) * 2.3, r = lerp(0.25, 0.17, y / 3); thorns.put(i, Math.cos(a) * r, y, Math.sin(a) * r, 2.2, 0.12, 2.2, Math.sin(a) * 1.5, 0, -Math.cos(a) * 1.5); }
      thorns.done();
      const tips: V3[] = [];
      for (const [y, a] of [[1.9, 0.2], [2.35, 2.3], [2.75, 4.3], [3.0, 1.2]] as const) for (const sd of [0, Math.PI]) {
        const dx = Math.cos(a + sd), dz = Math.sin(a + sd) * 0.6, L = lerp(1.2, 0.6, (y - 1.9) / 1.1);
        k.tube(B, [[0, y, 0], [dx * L * 0.5, y + 0.05, dz * L * 0.5], [dx * L, y + 0.25, dz * L]], 0.045);
        tips.push([dx * L, y + 0.25, dz * L], [dx * L * 0.6, y + 0.12, dz * L * 0.6]);
      }
      const leaves = k.swarm('#b0a040', 16, 0.1, 'ball', { flatShading: true });
      const flowers = k.swarm('#d8202a', 16, 0.1, 'ball', { emissive: '#801010', emissiveIntensity: 0.3 });
      const pods = k.swarm('#5a7a3a', 16, 0.07, 'ball');
      const fluff = k.swarm('#ffffff', 20, 0.08, 'ball', { roughness: 1 });
      const fallen = k.swarm('#d8202a', 12, 0.08, 'ball');
      const birds = [0, 1].map((i) => bird(k, [0, 0, 0], i ? '#3a3a40' : '#5a4a3a', i ? '#f0f0f0' : '#d8c8a0', '#f2c030', 0.8));
      const tag = k.text('', 0.3, [-1.6, 0.3, 0.6]);
      return (p, t) => {
        const m = p < 0.2 ? 0 : p < 0.5 ? 1 : p < 0.78 ? 2 : 3;
        tag.set(['মাঘ', 'ফাল্গুন', 'চৈত্র', 'বৈশাখ'][m]!);
        tips.forEach((q, i) => {
          leaves.put(i, q[0], q[1] + 0.05, q[2], p < 0.08 ? 1 : p > 0.85 ? ramp(p, 0.85, 1) * 0.9 : 0);
          flowers.put(i, q[0], q[1] + 0.08, q[2], m === 1 ? 1.1 : 0);
          pods.put(i, q[0], q[1] - 0.05, q[2], m === 2 || m === 3 ? 1 : 0); pods.tint(i, m === 3 ? '#6a5040' : mixc('#5a7a3a', '#7a6040', ramp(p, 0.5, 0.78)));
        });
        leaves.done(); flowers.done(); pods.done();
        for (let i = 0; i < 12; i++) fallen.put(i, (hash(i) - 0.5) * 2.4, 0.04, (hash(i, 4) - 0.2) * 1.2, p > 0.35 && p < 0.7 ? 1 : 0);
        fallen.done();
        for (let i = 0; i < 20; i++) { const q = tips[i % tips.length]!, u = fr(t * 0.12 + i / 20); fluff.put(i, q[0] + u * 2.2, q[1] + Math.sin(u * 6 + i) * 0.3 - u * 1.0, q[2] + 0.2, m === 3 ? 1 + u * 0.4 : 0); }
        fluff.done();
        birds.forEach((b, i) => { const q = tips[i * 5 + 1]!; b.visible = m === 1; b.position.set(q[0], q[1] + 0.12 + Math.abs(Math.sin(t * 3 + i)) * 0.04, q[2] + 0.1); b.rotation.y = q[0] > 0 ? Math.PI : 0; });
      };
    },
  },

  'কৃষ্ণচূড়া': {
    ctl: 'কোন মাস', ends: ['বৈশাখ', 'আষাঢ়'], start: 0,
    say: (p) => p < 0.3 ? 'বৈশাখের প্রচণ্ড গরমে কৃষ্ণচূড়া আগুনরঙা ফুলে ভরে যায়।'
      : p < 0.7 ? 'জ্যৈষ্ঠে ঝরা পাপড়িতে নিচের মাটি লাল গালিচা! ছাতার মতো ডাল ঘন ছায়া দেয়।'
      : 'আষাঢ়ের বৃষ্টিতে ফুল কমে আসে। ডালে ঝোলে লম্বা চ্যাপ্টা বাদামি শুঁটি, ভেতরে বীজ।',
    goals: [
      { ask: 'গাছের নিচে ঝরা পাপড়ির লাল গালিচা বিছাও।', at: [0.45, 0.68], yes: 'গ্রীষ্মে কৃষ্ণচূড়ার ঝরা পাপড়িতে পথ লাল হয়ে যায়।' },
      { ask: 'বর্ষায় গাছে শুঁটি ঝোলাও।', at: [0.88, 1], yes: 'কৃষ্ণচূড়া শিম গোত্রের গাছ, তাই শিমের মতো শুঁটিতে বীজ হয়।' },
    ],
    build(k) {
      const tree = k.model('krishnachura', 3.6, [0, 0, 0]);
      const petals = bunch(k, boxGeo(), mat('#e2381a', { roughness: 0.9 }), 60);
      const pods = bunch(k, stickGeo(0.03, 5), mat('#5a3a22'), 10);
      const drops = rain(k, 50, 4, 3.2, 0, 2);
      const kid = k.person({ shirt: '#f0b429', scale: 0.8 }, [1.3, 0, 1.2]);
      const tag = k.text('', 0.3, [-1.7, 0.3, 1.0]);
      return (p, t) => {
        noShadow(tree);
        tag.set(p < 0.33 ? 'বৈশাখ' : p < 0.7 ? 'জ্যৈষ্ঠ' : 'আষাঢ়');
        const c = ramp(p, 0.1, 0.55) * (1 - ramp(p, 0.75, 1) * 0.6);
        for (let i = 0; i < 60; i++) { const a = hash(i) * TAU, r = Math.sqrt(hash(i, 2)) * 1.7; petals.put(i, Math.cos(a) * r, 0.015, Math.sin(a) * r * 0.7 + 0.2, i / 60 < c ? 0.09 : 0.0001, 0.012, i / 60 < c ? 0.06 : 0.0001, 0, a, 0); }
        petals.done();
        const pd = ramp(p, 0.7, 0.95);
        for (let i = 0; i < 10; i++) { const x = (hash(i, 6) - 0.5) * 2.4, z = 0.5 + hash(i, 7) * 0.5; pods.put(i, x, 1.0 - pd * 0.45, z, 1.6, Math.max(0.001, pd * 0.45), 1, 0, 0, 0.15 * Math.sin(t + i)); }
        pods.done();
        drops(t, ramp(p, 0.72, 0.9));
        kid.mood(p < 0.7 ? 1 : 0);
      };
    },
  },

  'সুন্দরী': {
    ctl: 'জোয়ার না ভাটা', ends: ['ভাটা', 'ভরা জোয়ার'], start: 0.5,
    say: (p) => p < 0.2 ? 'ভাটায় কাদা বেরিয়ে পড়েছে। মাটি ফুঁড়ে ওঠা শ্বাসমূল দিয়ে সুন্দরী গাছ বাতাস নিচ্ছে।'
      : p < 0.75 ? 'জোয়ারের নোনা পানি উঠছে। কাদায় বাতাস নেই, তাই শিকড় ওপরে উঠে শ্বাস নেয়।'
      : 'ভরা জোয়ারে শ্বাসমূল ডুবে গেছে। ভাটা এলে আবার বাতাস পাবে। দিনে দুবার এমন হয়।',
    goals: [
      { ask: 'সব শ্বাসমূল বাতাসে বের করে আনো।', at: [0, 0.14], yes: 'শ্বাসমূলের ছোট ছিদ্র দিয়ে বাতাস ঢোকে, নিচের ডুবে থাকা শিকড় অক্সিজেন পায়।' },
      { ask: 'জোয়ার এনে বন ডুবিয়ে দাও।', at: [0.85, 1], yes: 'সুন্দরবনে দিনে দুবার জোয়ার আসে, দুবার ভাটা। গাছগুলো নোনা পানিতেই টিকে থাকে।' },
    ],
    build(k) {
      k.box(MUD, 4.4, 0.3, 2.2, [0, 0.15, 0]);
      k.model('sundari', 2.8, [0, 0.3, -0.3]);
      const P: V3[] = Array.from({ length: 16 }, (_, i) => [lerp(-1.9, 1.9, hash(i, 2)), 0.3, lerp(-0.2, 1.0, hash(i, 3))]);
      const pn = bunch(k, (() => { const g = bladeGeo(); return g; })(), mat('#7a6650'), 16);
      P.forEach((q, i) => pn.put(i, q[0], q[1], q[2], 1.6, 0.35 + hash(i, 5) * 0.2, 1.6)); pn.done();
      const w = water(k, 4.4, 0.6, 2.2, [0, 0.3, 0], '#5a8aa0', 0.6);
      const air = k.swarm('#d8f4ff', 16, 0.03, 'ball', { emissive: '#8fd8ff', emissiveIntensity: 0.5 });
      const crab = k.group(() => { k.ball('#c0402a', 0.08, [0, 0.05, 0]).scale.set(1.3, 0.6, 1); for (const s of [-1, 1]) k.ball('#c0402a', 0.035, [s * 0.11, 0.06, 0.05]); }, [0.9, 0.3, 1.0]);
      const lab = k.text('শ্বাসমূল', 0.24, [-1.5, 1.0, 1.1], '#ffe7c0');
      return (p, t) => {
        const h = lerp(0.001, 0.75, p); w.set(h); w.surf.position.y += Math.sin(t * 1.2) * 0.01;
        for (let i = 0; i < 16; i++) { const q = P[i]!, out = 0.3 + 0.38 > 0.3 + h + 0.02, u = fr(t * 0.8 + i / 16); air.put(i, q[0], 0.3 + 0.45 - u * 0.3, q[2], out && p < 0.4 ? 1 : 0); }
        air.done();
        crab.visible = p < 0.3; crab.position.x = 0.9 + Math.sin(t * 0.7) * 0.4;
        lab.position.y = Math.max(1.0, 0.3 + h + 0.3);
      };
    },
  },

  'গোলপাতা': {
    ctl: 'চালে কত স্তর গোলপাতা', ends: ['এক স্তর', 'অনেক স্তর'], start: 0.4,
    say: (p) => p < 0.25 ? 'পাতলা ছাউনি। পাতার ফাঁক দিয়ে বৃষ্টির পানি ঘরে টপটপ পড়ছে।'
      : p < 0.75 ? 'আরও স্তর দিলে পানি পাতার ঢাল বেয়ে নিচে গড়িয়ে যায়, ভেতরে কম পড়ে।'
      : 'ঘন গোলপাতার ছাউনিতে এক ফোঁটাও ঢুকছে না! সুন্দরবনের মানুষ এভাবে ঘর ছায়।',
    goals: [
      { ask: 'ঘরের ভেতর একটা ফোঁটাও যেন না পড়ে।', at: [0.82, 1], yes: 'লম্বা শক্ত গোলপাতা স্তরে স্তরে সাজালে পানি গড়িয়ে পড়ে, ঘর শুকনো থাকে।' },
      { ask: 'এক স্তরের ছাউনিতে কত পানি পড়ে দেখো।', at: [0, 0.12], yes: 'পাতার মাঝের ফাঁক দিয়ে পানি চুঁইয়ে ঢোকে, তাই ছাউনিতে অনেক স্তর লাগে।' },
    ],
    build(k) {
      k.model('golpata', 1.8, [-1.9, 0, -0.3]);
      k.text('গোলপাতা গাছ', 0.22, [-1.9, 1.5, 0.3], '#d8f0c0');
      for (const x of [-0.9, 0.9]) for (const z of [-0.5, 0.5]) k.rod(BARK, 0.04, 1.2, [x + 0.5, 0.6, z]);
      k.box('#d8c8a0', 2.0, 0.04, 1.2, [0.5, 0.02, 0]);
      const thatch = bunch(k, boxGeo(), mat('#8a7a4a'), 108);
      const putLayers = (n: number) => { let j = 0; for (let l = 0; l < 6; l++) for (const sd of [-1, 1]) for (let i = 0; i < 9; i++) { const d = 0.15 + i * 0.12 - (l % 2) * 0.06, on = l < n; thatch.put(j, 0.5 + sd * Math.cos(0.55) * d, 1.45 + l * 0.025 - Math.sin(0.55) * d, 0, on ? 0.13 : 0.0001, on ? 0.025 : 0.0001, on ? 1.35 : 0.0001, 0, 0, sd * -0.55); if (l === 0) thatch.tint(j, (i + l) % 2 ? '#8a7a4a' : '#6a5a30'); else thatch.tint(j, (i + l) % 2 ? '#8a7a4a' : '#6a5a30'); j++; } thatch.done(); };
      const leak = k.swarm('#9fd3f2', 24, 0.03, 'drop', { transparent: true, opacity: 0.85 });
      const run = k.swarm('#9fd3f2', 12, 0.03, 'drop', { transparent: true, opacity: 0.85 });
      const drops = rain(k, 50, 2.6, 3.0, 1.6, 1.4);
      const pail = k.lathe('#8a9aa8', [[0, 0], [0.18, 0], [0.22, 0.28], [0.2, 0.28], [0.16, 0.02], [0, 0.02]], [0.5, 0.04, 0.1]);
      const fill = k.rod(mat(WATER, { transparent: true, opacity: 0.7 }), 0.17, 1, [0.5, 0.06, 0.1]);
      const kid = k.person({ shirt: '#3f8fd0', scale: 0.7 }, [1.0, 0.04, 0.1]);
      const tag = k.text('', 0.26, [0.5, 2.3, 0.4]);
      let lvl = 0.02;
      return (p, t, dt) => {
        const n = 1 + Math.round(p * 5);
        putLayers(n);
        tag.set(`${num(n)} স্তর`);
        const lk = clamp(1 - p * 1.25);
        for (let i = 0; i < 24; i++) { const u = fr(t * 1.4 + i * 0.37); leak.put(i, 0.5 + (hash(i) - 0.5) * 1.4, lerp(1.4, 0.05, u), (hash(i, 2) - 0.5) * 0.9, i / 24 < lk ? 1 : 0); }
        leak.done();
        for (let i = 0; i < 12; i++) { const u = fr(t * 0.9 + i / 12), sd = i % 2 ? 1 : -1; run.put(i, 0.5 + sd * lerp(0.2, 1.15, u), 1.5 - lerp(0.05, 0.75, u) + (u > 0.95 ? -(u - 0.95) * 10 : 0), (hash(i) - 0.5) * 0.9, 1); }
        run.done();
        drops(t, 1);
        lvl = clamp(lvl + dt * lk * 0.05 - (lk < 0.05 ? dt * 0.1 : 0), 0.01, 0.24); fill.scale.y = lvl; fill.position.y = 0.04 + lvl / 2;
        kid.mood(lk < 0.05 ? 1 : lk > 0.6 ? -0.6 : 0); kid.position.x = 1.0 + Math.sin(t * 0.5) * 0.05;
        void pail;
      };
    },
  },

  'বাঁশ': {
    ctl: 'কোঁড় গজানোর পর কত ঘণ্টা', ends: ['এইমাত্র', 'এক দিন'], start: 0.1,
    say: (p) => p < 0.2 ? 'মাটি ফুঁড়ে বাঁশের কোঁড় বেরিয়েছে। খোসায় মোড়া প্রতিটা গিঁট একসঙ্গে লম্বা হয়।'
      : p < 0.7 ? 'বাঁশ ঘাস গোত্রের গাছ, আর পৃথিবীর সবচেয়ে দ্রুত বাড়া উদ্ভিদের একটা।'
      : 'এক দিনেই কোঁড় অনেকখানি লম্বা! কোনো কোনো জাতের বাঁশ দিনে প্রায় এক মিটার পর্যন্ত বাড়ে।',
    goals: [
      { ask: 'পুরো একটা দিন যেতে দাও, কতটা বাড়ল দেখো।', at: [0.9, 1], yes: 'প্রতিটা গিঁটের মাঝের অংশ একসঙ্গে বাড়ে বলেই বাঁশ এত দ্রুত লম্বা হয়।' },
      { ask: 'ঠিক অর্ধেক দিন, বারো ঘণ্টা পরে থামো।', at: [0.46, 0.54], yes: 'অর্ধেক দিনেই কোঁড় অনেকটা বেড়েছে। গাছ বাড়ে রাতেও।' },
    ],
    build(k) {
      k.model('bamboo', 2.9, [-1.5, 0, -0.6]);
      k.box(SOIL, 3.6, 0.1, 1.6, [0.3, 0.05, 0.2]);
      const segs = Array.from({ length: 7 }, () => k.mesh(stickGeo(0.08, 10), mat('#8ab040')));
      const nodes = Array.from({ length: 7 }, () => k.ring('#5a7a2a', 0.085, 0.02, [0, 0, 0]));
      const sheath = k.cone('#a8804a', 0.12, 0.3, [0, 0, 0]);
      const kid = k.person({ shirt: '#e5484d', scale: 0.8 }, [1.3, 0.1, 0.3]);
      const scale = k.group(() => { k.box('#f2e6c0', 0.06, 1.2, 0.03, [0, 0.6, 0]); for (let i = 0; i <= 10; i++) k.box('#5a4a30', i % 5 ? 0.06 : 0.12, 0.012, 0.035, [0.04, i * 0.12, 0]); }, [0.65, 0.1, 0.3]);
      k.text('এক মিটার', 0.22, [0.65, 1.45, 0.4], '#fff2c0');
      const sunG = k.nofit(k.group(() => { k.ball(glow('#ffd54a'), 0.25); }));
      const moonG = k.nofit(k.group(() => { k.ball(glow('#eef2ff'), 0.2); }));
      const tag = k.text('', 0.26, [0.2, 2.2, 0.4]);
      return (p) => {
        const h = lerp(0.12, 1.0, p), hrs = Math.round(p * 24);
        let y = 0.1; const each = h / 7;
        segs.forEach((s, i) => { s.position.set(0.1, y, 0.3); s.scale.set(lerp(1.3, 0.9, i / 6), each, lerp(1.3, 0.9, i / 6)); y += each; nodes[i]!.position.set(0.1, y, 0.3); nodes[i]!.rotation.x = Math.PI / 2; });
        sheath.position.set(0.1, y + 0.13, 0.3);
        tag.set(`${num(hrs)} ঘণ্টা, ${num(Math.round(h * 100))} সেমি`);
        const a = p * TAU * 1.0 - Math.PI / 2; sunG.position.set(Math.cos(a) * -2.4, 1.6 + Math.sin(a) * 1.4, -1.2); sunG.visible = Math.sin(a) > -0.2;
        moonG.position.set(Math.cos(a) * 2.4, 1.6 - Math.sin(a) * 1.4, -1.2); moonG.visible = Math.sin(a) < 0.2;
        void kid; void scale;
      };
    },
  },

  'ধান': {
    ctl: 'কোন মৌসুমের ধান', ends: ['আউশ', 'বোরো'], steps: 3, start: 0,
    say: (p) => pick(p, [
      'আউশ ধান বোনা হয় গ্রীষ্মে, বর্ষার শুরুর বৃষ্টিতে বাড়ে, শ্রাবণে কাটা হয়।',
      'আমন ধান বর্ষায় রোপণ হয়, বৃষ্টির পানিতেই বাড়ে। হেমন্তে পাকা ধান কেটে নবান্ন উৎসব!',
      'বোরো ধান শীতে লাগানো হয়। বৃষ্টি নেই, তাই পাম্প দিয়ে মাটির নিচের পানি তুলে সেচ দিতে হয়।',
    ]),
    goals: [
      { ask: 'কোন ধানে সেচের পাম্প লাগে, খুঁজে বের করো।', at: [0.9, 1], yes: 'শুকনো শীতে বোরো ধান হয় পুরোটাই সেচের পানিতে। এখন দেশের সবচেয়ে বেশি ধান বোরো।' },
      { ask: 'কোন ধান কেটে নবান্ন হয়?', at: [0.45, 0.55], yes: 'হেমন্তে আমন ধান ঘরে ওঠে, নতুন চালের পিঠা-পায়েসে হয় নবান্ন।' },
    ],
    build(k) {
      const FM = mat('#5a9a3a');
      const field = bunch(k, bladeGeo(), FM, 120);
      for (let i = 0; i < 120; i++) { const x = -2 + (i % 15) * 0.27, z = -0.6 + Math.floor(i / 15) * 0.2; field.put(i, x, 0.06, z, 1.4, 0.5 + hash(i) * 0.15, 1.4, (hash(i, 2) - 0.5) * 0.4, 0, (hash(i, 3) - 0.5) * 0.4); }
      field.done();
      const W = water(k, 4.3, 0.06, 1.8, [0, 0, -0.1], '#6a9ab0', 0.55);
      k.box('#6a5038', 4.4, 0.04, 1.9, [0, -0.01, -0.1]);
      const plant = k.model('paddyPlant', 1.3, [1.6, 0, 0.9]);
      const drops = rain(k, 50, 4.2, 3.0, 0.1, 1.8);
      const pump = k.group(() => { k.box('#3a6ab0', 0.4, 0.3, 0.3, [0, 0.15, 0]); k.rod('#8a9aa8', 0.05, 0.6, [0.3, 0.3, 0], [0, 0, Math.PI / 2]); k.rod('#8a9aa8', 0.05, 0.5, [-0.25, -0.1, 0]); }, [-2.1, 0, 1.0]);
      const flow = k.swarm(WATER, 14, 0.045, 'ball', { emissive: '#1f6fae', emissiveIntensity: 0.3 });
      const cl = cloud(k, [0, 2.8, -0.6], 1.6, '#7a8090');
      const sunG = k.nofit(k.group(() => { k.ball(glow('#ffd54a'), 0.3); }, [1.8, 2.8, -0.8]));
      const ears = k.swarm('#e0b84a', 30, 0.045, 'ball');
      const tag = k.text('', 0.3, [-1.4, 2.4, 0.4]);
      const fest = k.text('নবান্ন', 0.28, [0.3, 1.6, 0.9], '#ffe08a');
      return (p, t) => {
        noShadow(plant);
        const m = Math.round(p * 2);
        tag.set(['আউশ', 'আমন', 'বোরো'][m]!);
        FM.color.copy(mixc('#5a9a3a', '#c0a040', m === 1 ? 0.8 : m === 0 ? 0.2 : 0.05));
        for (let i = 0; i < 30; i++) ears.put(i, -2 + (i % 15) * 0.27 + 0.05, 0.62, -0.6 + Math.floor(i / 15) * 0.8, m === 1 ? 1 : m === 0 ? 0.7 : 0);
        ears.done();
        drops(t, m === 2 ? 0 : m === 1 ? 1 : 0.55); cl.visible = m !== 2; sunG.visible = m === 2;
        pump.visible = m === 2; W.set(m === 2 ? 0.07 : m === 1 ? 0.12 : 0.03);
        for (let i = 0; i < 14; i++) { const u = fr(t * 0.9 + i / 14); flow.put(i, lerp(-1.75, -1.0, u), 0.3 - u * u * 0.25, 1.0, m === 2 ? 1 : 0); }
        flow.done();
        fest.visible = m === 1;
      };
    },
  },

  'পাট': {
    ctl: 'পানিতে কত দিন জাগ দেওয়া', ends: ['আজ', 'এক মাস'], start: 0.25,
    say: (p) => p < 0.3 ? 'কাটা পাটগাছ আঁটি বেঁধে পানিতে ডোবানো হলো। আঁশ এখনো কাঠির সঙ্গে শক্ত করে লেগে আছে।'
      : p < 0.72 ? 'পানির জীবাণু নরম অংশ পচিয়ে দিচ্ছে। এবার আঁশ সহজে কাঠি থেকে ছাড়ানো যায়: সোনালি আঁশ!'
      : 'বেশি দিন পচালে আঁশও পচে দুর্বল আর কালচে হয়ে যায়। জাগের দিন মাপমতো হতে হয়।',
    goals: [
      { ask: 'সবচেয়ে ভালো সোনালি আঁশ ছাড়াও।', at: [0.45, 0.68], yes: 'মাপমতো দুই-তিন সপ্তাহ জাগ দিলে আঁশ সহজে ছাড়ে, থাকে চকচকে আর শক্ত।' },
      { ask: 'বেশি পচালে আঁশের কী হয়, দেখো।', at: [0.88, 1], yes: 'বেশি দিন পানিতে থাকলে জীবাণু আঁশও খেয়ে ফেলে, পাট দুর্বল হয়।' },
    ],
    build(k) {
      k.model('jute', 2.2, [-1.9, 0, -0.4]);
      k.box(MUD, 3.0, 0.1, 1.4, [0.7, 0.0, 0]);
      const w = water(k, 3.0, 0.55, 1.4, [0.7, 0.05, 0], '#5a8a6a', 0.55);
      const BM = mat('#7a9a4a');
      const bundle = k.group(() => { for (let i = 0; i < 9; i++) k.rod(BM, 0.04, 2.2, [0, (i % 3) * 0.07, Math.floor(i / 3) * 0.07], [0, 0, Math.PI / 2]); k.ring('#8a6a3a', 0.16, 0.02, [0, 0.07, 0.07], [0, Math.PI / 2, 0]); }, [0.7, 0.22, -0.2]);
      const bugs = k.swarm('#c8e08a', 26, 0.025, 'ball', { emissive: '#7aa020', emissiveIntensity: 0.6 });
      const FB = mat('#e8c060', { roughness: 0.35, metalness: 0.1 });
      const fibre = k.group(() => { k.rod('#6a4a2a', 0.03, 1.8, [0, 0.9, 0]); for (let i = 0; i < 16; i++) { const f = k.box(FB, 0.014, 1.6, 0.012, [-0.1 + (i % 8) * 0.025, 1.6 - 0.8, -0.05 + Math.floor(i / 8) * 0.05]); f.rotation.z = (i - 8) * 0.012; } }, [0.7, 0.6, 0.9]);
      k.rod('#6a4a2a', 0.03, 1.0, [0.7, 2.25, 0.9], [0, 0, Math.PI / 2]);
      const tag = k.text('', 0.26, [0.7, 2.6, 0.6]);
      const lab = k.text('', 0.24, [1.55, 1.45, 1.0], '#ffe7a0');
      return (p, t) => {
        const d = Math.round(p * 30); tag.set(`${num(d)} দিন`);
        const rot = ramp(p, 0.05, 0.5), over = ramp(p, 0.72, 1);
        BM.color.copy(mixc(mixc('#7a9a4a', '#8a7a4a', rot), '#3a3020', over));
        w.body.material.color.copy(mixc('#5a8a6a', '#4a4a30', rot));
        for (let i = 0; i < 26; i++) bugs.put(i, 0.7 + (hash(i) - 0.5) * 2.4 + Math.sin(t + i) * 0.05, 0.12 + hash(i, 2) * 0.4, -0.2 + (hash(i, 3) - 0.5) * 0.6, i / 26 < rot ? 1 : 0);
        bugs.done();
        const free = ramp(p, 0.3, 0.5);
        fibre.visible = p > 0.3; fibre.scale.y = Math.max(0.01, free);
        FB.color.copy(mixc('#e8c060', '#5a4a30', over)); FB.roughness = lerp(0.35, 0.95, over);
        lab.set(p < 0.3 ? '' : p < 0.72 ? 'সোনালি আঁশ' : 'পচা দুর্বল আঁশ'); lab.visible = p >= 0.3;
      };
    },
  },

  'শাপলা': {
    ctl: 'পুকুরের পানি কত গভীর', ends: ['অগভীর', 'গভীর'], start: 0.45,
    say: (p) => p < 0.2 ? 'অগভীর পানিতে শাপলার ডাঁটা ছোট, তবু পাতা আর ফুল পানির ওপরে ভাসে।'
      : p < 0.75 ? 'পানি বাড়লে ডাঁটাও লম্বা হয়, যাতে পাতা ভেসে থেকে রোদ পায়।'
      : 'গভীর পানিতে ডাঁটা অনেক লম্বা। ডাঁটার ফাঁপা নল দিয়ে বাতাস নিচের মূল পর্যন্ত যায়।',
    goals: [
      { ask: 'পুকুর গভীর করো, শাপলা কি তবু ভাসে?', at: [0.85, 1], yes: 'শাপলার ডাঁটা পানির গভীরতা অনুযায়ী লম্বা হয়, পাতা সবসময় ভেসে থাকে।' },
      { ask: 'এবার একদম অগভীর পুকুর বানাও।', at: [0, 0.12], yes: 'অগভীর পানিতে ছোট ডাঁটাতেই কাজ চলে। শাপলা আমাদের জাতীয় ফুল।' },
    ],
    build(k) {
      k.box(MUD, 4.0, 0.15, 1.6, [0, 0.075, 0]);
      const w = water(k, 4.0, 1, 1.6, [0, 0.15, 0], '#3a7a9a', 0.45);
      const X = [-1.3, -0.4, 0.5, 1.3], Z = [0.1, -0.3, 0.3, -0.1];
      const stalks = X.map((x, i) => { const r = k.mesh(stickGeo(0.025, 8), '#7a9a5a'); r.position.set(x, 0.15, Z[i]!); return r; });
      const pads = X.map((x, i) => k.group(() => { k.shape(mat(i === 1 ? '#3a8a3a' : LEAF_D), Array.from({ length: 20 }, (_, j) => { const a = j / 20 * (TAU - 0.4) + 0.2; return [Math.cos(a) * 0.38, Math.sin(a) * 0.38] as [number, number]; }).concat([[0, 0]]), 0.02, [0, 0, 0], [-Math.PI / 2, 0, i]); }, [x, 0, Z[i]!]));
      const bloom = k.group(() => {
        for (let i = 0; i < 10; i++) k.group((g) => { g.rotation.y = i / 10 * TAU; k.shape('#f4f0f6', leafPts(0.32, 0.12), 0.02, [0, 0, 0], [-0.9 - (i % 2) * 0.25, 0, 0], true); });
        k.ball('#f2c230', 0.07, [0, 0.05, 0]);
      });
      const roots = X.map((x, i) => k.group(() => { for (let j = 0; j < 4; j++) k.rod('#d8c8a0', 0.01, 0.2, [(j - 1.5) * 0.04, -0.06, 0], [0, 0, (j - 1.5) * 0.4]); }, [x, 0.15, Z[i]!]));
      const sec = k.group(() => {
        k.disc('#9aba7a', 0.32, [0, 0, 0], [0, 0, 0]);
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.disc('#2a3a2a', 0.07, [Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.01], [0, 0, 0]); }
        k.disc('#2a3a2a', 0.06, [0, 0, 0.01], [0, 0, 0]);
      }, [2.6, 1.3, 0.3]);
      k.text('ডাঁটার ভেতরে বাতাসের নল', 0.22, [2.6, 1.85, 0.3], '#d8f0c0');
      const air = k.swarm('#e0f8ff', 12, 0.025, 'ball', { emissive: '#8fd8ff', emissiveIntensity: 0.5 });
      void roots; void sec;
      return (p, t) => {
        const H = lerp(0.35, 2.2, p); w.set(H);
        stalks.forEach((s, i) => { s.scale.set(1, H + 0.02, 1); s.rotation.z = Math.sin(t * 0.6 + i) * 0.04; });
        pads.forEach((g, i) => { g.position.y = 0.15 + H + 0.012; g.position.x = X[i]! + Math.sin(t * 0.6 + i) * 0.03; });
        bloom.position.set(X[1]!, 0.15 + H + 0.06, Z[1]! + 0.05);
        for (let i = 0; i < 12; i++) { const u = fr(t * 0.4 + i / 12); air.put(i, X[i % 4]!, 0.15 + H * (1 - u), Z[i % 4]! + 0.04, 1); }
        air.done();
      };
    },
  },

  'কদম': {
    ctl: 'বর্ষার বৃষ্টি কতটা', ends: ['খরা', 'ঝুম বৃষ্টি'], start: 0.4,
    say: (p) => p < 0.12 ? 'শুকনো গ্রীষ্মে কদমগাছে ফুল নেই, শুধু বড় সবুজ পাতা।'
      : p < 0.6 ? 'বর্ষার প্রথম বৃষ্টিতে ডালে ডালে ছোট সবুজ গোল কুঁড়ি।'
      : 'আষাঢ়ের ঝুম বৃষ্টিতে কদম ফুটেছে! সোনালি বলের গায়ে সাদা সুতোর মতো রেণু, মিষ্টি গন্ধ।',
    goals: [
      { ask: 'গাছ কদম ফুলে ভরিয়ে দাও।', at: [0.8, 1], yes: 'কদম বর্ষার ফুল। আষাঢ়ের বৃষ্টি এলেই গাছ ফুলে ভরে যায়।' },
      { ask: 'বৃষ্টি বন্ধ করো। ফুল কি থাকে?', at: [0, 0.1], yes: 'বর্ষার আগে কদমগাছে ফুল ফোটে না।' },
    ],
    build(k) {
      const tree = k.model('kodom', 3.2, [-0.2, 0, -0.2]);
      const C: V3 = [-0.2, 2.1, -0.2], R: V3 = [1.0, 0.75, 1.0];
      const balls = k.swarm('#f2b42a', 22, 0.11, 'ball', { roughness: 0.9 });
      const tips = k.swarm('#fff8e0', 22, 0.12, 'ball', { transparent: true, opacity: 0.55, roughness: 1 });
      const S = shell(22, C, R, 11);
      const drops = rain(k, 70, 4.2, 3.6, 0, 2.2);
      const cl = cloud(k, [1.2, 3.6, -0.6], 1.4, '#6a7080');
      const pud = k.disc(mat(WATER, { transparent: true, opacity: 0.6 }), 0.9, [1.4, 0.01, 0.9]);
      const kid = k.person({ shirt: '#22a06b', scale: 0.8 }, [1.5, 0, 1.0]);
      return (p, t) => {
        noShadow(tree);
        const bud = ramp(p, 0.1, 0.4), open = ramp(p, 0.55, 0.85);
        S.forEach((q, i) => { const on = i / 22 < bud; balls.put(i, q[0], q[1] - 0.08, q[2], on ? lerp(0.5, 1, open) : 0); balls.tint(i, mixc('#7aa040', '#f2b42a', open)); tips.put(i, q[0], q[1] - 0.08, q[2], on && open > 0.2 ? open : 0); });
        balls.done(); tips.done();
        drops(t, ramp(p, 0.08, 1)); cl.scale.setScalar(lerp(0.4, 1.5, p));
        pud.scale.setScalar(Math.max(0.01, ramp(p, 0.5, 1))); kid.mood(open > 0.5 ? 1 : 0); kid.arms(open > 0.5 ? 2 : 0);
      };
    },
  },

  'হিজল': {
    ctl: 'হাওরে বন্যার পানি কত', ends: ['শুকনো মৌসুম', 'ভরা বর্ষা'], start: 0.4,
    say: (p) => p < 0.15 ? 'শুকনো মৌসুমে হাওরের মাঠে হিজলগাছ দাঁড়িয়ে আছে।'
      : p < 0.7 ? 'বর্ষায় পানি বাড়ছে, গাছের গোড়া ডুবে যাচ্ছে। অন্য গাছ এতে মরে যেত।'
      : 'প্রায় পুরো কাণ্ড ডুবে গেছে, তবু হিজল মাসের পর মাস বেঁচে থাকে! লাল ফুলের মালা পানিতে ঝরে।',
    goals: [
      { ask: 'হাওর পানিতে ভরিয়ে দাও।', at: [0.8, 1], yes: 'হিজল অনেক মাস পানির নিচে ডুবে থেকেও বাঁচে। তাই হাওরে হিজল বন হয়।' },
      { ask: 'পানি নামিয়ে শুকনো মাঠ করো।', at: [0, 0.12], yes: 'পানি নেমে গেলে হাওরে আবার মাঠ, সেখানে বোরো ধান হয়।' },
    ],
    build(k) {
      k.box('#7a9a4a', 4.4, 0.08, 2.0, [0, 0.04, 0]);
      const tree = k.model('hijol', 2.7, [0, 0.08, -0.2]);
      const w = water(k, 4.4, 1, 2.0, [0, 0.08, 0], '#4a7a8a', 0.5);
      const boat = k.group(() => { k.box('#6a4a2a', 0.9, 0.12, 0.3, [0, 0, 0]); k.box('#5a3a1a', 0.25, 0.08, 0.25, [0.5, 0.04, 0], [0, 0, 0.5]); k.box('#5a3a1a', 0.25, 0.08, 0.25, [-0.5, 0.04, 0], [0, 0, -0.5]); });
      const man = k.person({ shirt: '#ffffff', scale: 0.55 }, [0, 0, 0]);
      const strings = k.swarm('#d02a4a', 30, 0.03, 'ball', { emissive: '#801020', emissiveIntensity: 0.3 });
      const floatF = k.swarm('#d02a4a', 20, 0.03, 'ball');
      const fishes = [0, 1].map((i) => fish(k, [0, 0, 0], 0.35, '#b8c4cc', '#5a6a78'));
      return (p, t) => {
        const H = lerp(0.001, 1.05, p); w.set(H);
        const bx = Math.sin(t * 0.15) * 1.2;
        boat.visible = man.visible = p > 0.25; boat.position.set(bx, 0.08 + H + 0.04, 0.8); man.position.set(bx, 0.08 + H + 0.08, 0.8);
        for (let i = 0; i < 30; i++) { const s = Math.floor(i / 6), j = i % 6, x = -0.6 + s * 0.3; strings.put(i, x, 1.9 - j * 0.07, 0.45, 1); }
        strings.done();
        for (let i = 0; i < 20; i++) floatF.put(i, (hash(i) - 0.5) * 3 + Math.sin(t * 0.2 + i) * 0.1, 0.08 + H + 0.012, 0.2 + hash(i, 2) * 0.8, p > 0.5 ? 1 : 0);
        floatF.done();
        fishes.forEach((f, i) => { f.visible = H > 0.4; const u = fr(t * 0.1 + i * 0.5); f.position.set(lerp(-2, 2, i ? 1 - u : u), 0.08 + H * 0.4, 0.7 - i * 0.2); f.rotation.y = i ? Math.PI : 0; });
        void tree;
      };
    },
  },
};
export default scenes;
