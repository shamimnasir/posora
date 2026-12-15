/** পৃথিবী ও ভূতত্ত্ব: rocks, minerals, fossils and the slow changes of the ground. */
import { type CategoryScenes, type Kit, clamp, lerp, ramp, band, pick, num, mat, metal, glow, mixc } from './kit';
import { CylinderGeometry } from 'three';

/** A simplified woolly mammoth, drawn, about 0.8 long. Not a scan. */
function mammoth(k: Kit) {
  return k.group(() => {
    const fur = mat('#7a4e2c', { roughness: 0.9 });
    k.ball(fur, 0.3, [0, 0.5, 0]).scale.set(1.35, 1, 0.9);
    k.ball(fur, 0.2, [0.4, 0.66, 0]);
    k.tube(fur, [[0.55, 0.62, 0], [0.62, 0.42, 0], [0.6, 0.25, 0.02]], 0.05);
    for (const z of [-0.07, 0.07]) k.tube('#f1e6cf', [[0.5, 0.55, z], [0.7, 0.45, z * 2], [0.78, 0.58, z * 2.5]], 0.022);
    for (const x of [-0.25, 0.22]) for (const z of [-0.15, 0.15]) k.rod(fur, 0.07, 0.36, [x, 0.18, z]);
  });
}

/** A simplified trilobite, drawn from above, about 0.6 long. Not a scan. */
function trilobite(k: Kit) {
  return k.group(() => {
    const c = mat('#6a4c36', { roughness: 0.6 });
    k.ball(c, 0.17, [0.2, 0, 0]).scale.set(0.9, 0.35, 1.25);
    for (let i = 0; i < 7; i++) k.box(i % 2 ? '#5a3e2a' : '#7a5a40', 0.06, 0.07, 0.42 - i * 0.04, [0.05 - i * 0.065, 0.02, 0]);
    k.ball(c, 0.08, [-0.42, 0, 0]).scale.set(0.8, 0.4, 1);
  });
}

const scenes: CategoryScenes = {
  'শিলা': {
    ctl: 'কোন ধরনের শিলা', ends: ['আগ্নেয়', 'রূপান্তরিত'], start: 1, steps: 3,
    say: (p) => pick(p, [
      'গলিত লাভা ঠান্ডা হয়ে জমাট বাঁধে। তৈরি হয় আগ্নেয় শিলা, যেমন ব্যাসল্ট।',
      'নদী বালু আর কাদা বয়ে এনে স্তরে স্তরে জমায়। চাপে শক্ত হয়ে হয় পাললিক শিলা, যেমন বেলেপাথর।',
      'মাটির গভীরে প্রচণ্ড তাপ আর চাপে পুরোনো শিলার স্তর বেঁকে বদলে যায়। এ হলো রূপান্তরিত শিলা।',
    ]),
    goals: [
      { ask: 'কোন শিলা পানির তলায় স্তরে স্তরে জমে তৈরি হয়?', at: [0.45, 0.55], yes: 'পাললিক শিলা। বালু-কাদার পরতগুলো তাতে দাগের মতো দেখা যায়।' },
      { ask: 'কোন শিলা জন্মায় গনগনে লাভা থেকে?', at: [0, 0.05], yes: 'আগ্নেয় শিলা। গলিত পাথর ঠান্ডা হয়ে কেলাস বাঁধে।' },
    ],
    build(k) {
      k.box('#3b4252', 3.0, 0.1, 1.3, [0, 0.05, 0]);
      const ign = k.group(() => {
        k.cone('#5a4a44', 0.75, 1.2, [-0.6, 0.7, -0.1]);
        k.box('#4a3c37', 2.8, 0.12, 1.2, [0, 0.16, 0]);
      });
      const lavaM = mat('#ff6a1a', { emissive: '#ff4a00', emissiveIntensity: 1 });
      const lava = k.lathe(lavaM, [[0.001, 0], [0.95, 0], [0.85, 0.12], [0.001, 0.16]], [0.55, 0.2, 0.1]); ign.add(lava); lava.scale.z = 0.6;
      const flow = k.tube(glow('#ff8a2a'), [[-0.6, 1.3, 0], [-0.35, 0.85, 0.25], [0.0, 0.45, 0.3], [0.3, 0.3, 0.2]], 0.07); ign.add(flow);
      const xtal = k.swarm('#d8d2c8', 40, 0.03, 'box'); ign.add(xtal.mesh);
      const sed = k.group(() => { k.box(mat('#4aa8e0', { transparent: true, opacity: 0.35 }), 2.6, 1.2, 1.0, [0, 0.9, 0]); });
      const sedL = ['#d8b77a', '#b98f5a', '#e3c792', '#a67d4e', '#cfa86a'].map((c) => { const m = k.box(c, 2.6, 1, 1.0); sed.add(m); return m; });
      const grains = k.swarm('#c9a46a', 40, 0.03, 'ball'); sed.add(grains.mesh);
      const met = k.group();
      k.at = met;
      const bands = [0, 1, 2, 3, 4, 5].map((i) => k.group(() => { for (let j = 0; j < 10; j++) k.box(i % 2 ? '#e6e1d8' : '#5c5f6a', 0.27, 0.14, 1.0); }));
      k.at = k.root;
      const heat = k.box(glow('#ff5a2a', 0.5), 2.6, 0.08, 1.0, [0, 0.12, 0]); met.add(heat);
      const pushL = k.arrow('#ffd24a', [1, 0, 0], [-2.1, 0.75, 0.6], 0.07), pushR = k.arrow('#ffd24a', [-1, 0, 0], [2.1, 0.75, 0.6], 0.07);
      let prev = -1, s = 0;
      return (p, t, dt) => {
        const i = Math.round(p * 2); if (i !== prev) { prev = i; s = 0; } s += dt; const c = (s % 5) / 5;
        ign.visible = i === 0; sed.visible = i === 1; met.visible = i === 2; pushL.visible = pushR.visible = i === 2;
        const cool = ramp(c, 0.25, 0.75); lavaM.color.copy(mixc('#ff6a1a', '#3a3436', cool)); lavaM.emissiveIntensity = 1 - cool;
        for (let j = 0; j < 40; j++) xtal.put(j, 0.55 + Math.cos(j * 2.4) * 0.8 * Math.sqrt(j / 40), 0.37, 0.1 + Math.sin(j * 2.4) * 0.45 * Math.sqrt(j / 40), cool > 0.5 ? (cool - 0.5) * 2 : 0); xtal.done();
        const n = Math.min(5, 1 + Math.floor(s * 0.9) % 6);
        sedL.forEach((m, j) => { m.visible = j < n; const h = j === n - 1 ? 0.18 * clamp((s * 0.9) % 1 * 1.5) : 0.18; m.scale.y = Math.max(0.01, h); m.position.y = 0.3 + j * 0.18 + h / 2; });
        for (let j = 0; j < 40; j++) { const u = (t * 0.5 + j / 40) % 1; grains.put(j, -1.2 + (j % 10) * 0.27, 1.45 - u * (1.45 - (0.3 + n * 0.18)), -0.3 + (j % 4) * 0.2, 1); } grains.done();
        const sq = ramp(c, 0.1, 0.7);
        bands.forEach((row, r) => row.children.forEach((b, j) => { const x = (-1.215 + j * 0.27) * (1 - 0.2 * sq); b.position.set(x, 0.35 + r * 0.14 + Math.sin(x * 3.2) * 0.25 * sq, 0); b.rotation.z = Math.cos(x * 3.2) * 0.8 * 0.25 * sq * 3.2 * 0.4; b.scale.x = 1 - 0.18 * sq; }));
        (heat.material as { opacity: number }).opacity = 0.25 + 0.3 * sq; pushL.set(i === 2 ? 0.3 + 0.3 * sq : 0); pushR.set(i === 2 ? 0.3 + 0.3 * sq : 0); flow.visible = cool < 0.5;
      };
    },
  },

  'খনিজ': {
    ctl: 'কোন খনিজ পরীক্ষা করছ', ends: ['গ্রাফাইট', 'হীরা'], start: 0, steps: 4, tap: 'আঁচড় কাটো',
    say: (p) => pick(p, [
      'গ্রাফাইট খুব নরম, কঠোরতা মাত্র ১ থেকে ২। ইস্পাতের পেরেকে গভীর দাগ পড়ে। পেনসিলের সিস এ দিয়েই বানানো।',
      'ক্যালসাইটের কঠোরতা ৩। পেরেক সহজেই আঁচড় কাটে। চুনাপাথর এই খনিজে গড়া।',
      'কোয়ার্টজের কঠোরতা ৭, পেরেকের চেয়ে বেশি। পেরেক পিছলে যায়, কোনো দাগ পড়ে না।',
      'হীরা সবচেয়ে কঠিন, কঠোরতা ১০! অথচ গ্রাফাইটের মতো এটাও শুধু কার্বন। পার্থক্য কেলাসের গঠনে।',
    ]),
    goals: [
      { ask: 'পেরেক দাগ কাটতে পারে না, অথচ হীরা নয়: কোন খনিজ?', at: [0.62, 0.72], yes: 'কোয়ার্টজ। যে খনিজ পেরেকের চেয়ে শক্ত, তাতে পেরেকের দাগ পড়ে না।' },
      { ask: 'একই কার্বন, অথচ সবচেয়ে কঠিন: সেটা খোঁজো।', at: [0.95, 1], yes: 'হীরা আর গ্রাফাইট দুটোই কার্বন। পরমাণু কীভাবে সাজানো, তাতেই এত পার্থক্য।' },
    ],
    build(k) {
      k.box('#3b4252', 3.4, 0.08, 1.4, [0, 0.04, 0]);
      const graphite = k.group(() => { for (let i = 0; i < 5; i++) k.mesh(new CylinderGeometry(0.5 - i * 0.04, 0.5 - i * 0.04, 0.07, 6), mat('#3b3e46', { metalness: 0.5, roughness: 0.4 }), [0, 0.04 + i * 0.075, 0], [0, i * 0.3, 0]); }, [0, 0.08, 0]);
      const calcite = k.box(mat('#f4efe2', { transparent: true, opacity: 0.85, roughness: 0.2 }), 0.7, 0.55, 0.6, [0, 0.36, 0], [0, 0.4, 0.25]);
      const quartz = k.model('quartzCluster', 1.0, [0, 0.08, 0]);
      const diamond = k.octa(mat('#e8f6ff', { transparent: true, opacity: 0.75, roughness: 0.02, metalness: 0.2 }), 0.42, [0, 0.55, 0]);
      const scratch = k.box(glow('#f4f4f4'), 0.4, 0.03, 0.03, [0, 0.55, 0.42]);
      const nail = k.group(() => { k.rod(metal('#aeb6c4'), 0.03, 0.9, [0, 0.45, 0]); k.rod(metal('#aeb6c4'), 0.09, 0.03, [0, 0.9, 0]); k.cone(metal('#aeb6c4'), 0.03, 0.1, [0, -0.05, 0], [Math.PI, 0, 0]); });
      const spark = k.ball(glow('#ffe37a'), 0.06, [0, 0, 0]);
      const scale = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((h, i) => k.tile(num(h), 0.26, 0.26, [-1.3 + i * 0.29, 1.9, 0], '#2b3448', '#e6ecf7', 0.05));
      const nailLine = k.box(glow('#aeb6c4'), 0.03, 0.4, 0.03, [-1.3 + 4.75 * 0.29, 1.9, 0.06]);
      const mark = k.cone(glow('#ffd24a'), 0.08, 0.16, [0, 2.15, 0.05], [Math.PI, 0, 0]);
      const name = k.text('', 0.3, [1.35, 1.1, 0]);
      void nailLine; void scale;
      const H = [1.5, 3, 7, 10], N = ['গ্রাফাইট', 'ক্যালসাইট', 'কোয়ার্টজ', 'হীরা'];
      let s = 0;
      return {
        update(p, _t, dt) {
          const i = Math.round(p * 3); graphite.visible = i === 0; calcite.visible = i === 1; quartz.visible = i === 2; diamond.visible = i === 3;
          diamond.rotation.y += dt * 0.6; name.set(N[i]!); mark.position.x = -1.3 + (H[i]! - 1) * 0.29;
          s += dt; const c = s % 2.4, stroke = ramp(c, 0.3, 1.2), soft = H[i]! < 5.5;
          const topY = [0.45, 0.62, 0.8, 0.75][i]!;
          nail.position.set(-0.45 + stroke * 0.9, topY + 0.05 + (soft ? -0.02 : 0.03 * Math.sin(c * 40)), 0.35); nail.rotation.z = -0.5;
          scratch.visible = soft && stroke > 0; scratch.scale.x = Math.max(0.01, stroke) * 2.2; scratch.position.set(-0.45 + stroke * 0.45 + 0.0, topY + 0.02, 0.36); scratch.position.x = -0.45 + stroke * 0.45;
          spark.visible = !soft && stroke > 0.05 && stroke < 0.98; spark.position.set(nail.position.x + 0.05, topY + 0.03, 0.4); spark.scale.setScalar(0.6 + Math.sin(c * 50) * 0.4);
        },
        poke() { s = 0; },
      };
    },
  },

  'জীবাশ্ম': {
    ctl: 'কত সময় পেরোল', ends: ['৫০ কোটি বছর আগে', 'আজ'], start: 0.05,
    say: (p) => p < 0.18 ? 'প্রায় ৫০ কোটি বছর আগে সাগরের তলায় ঘুরে বেড়াত ট্রাইলোবাইট।' : p < 0.6 ? 'মারা যাওয়ার পর দেহ দ্রুত বালু-কাদায় চাপা পড়ল। লাখ লাখ বছরে খোলস খনিজে বদলে পাথর হলো।' : p < 0.86 ? 'সাগর সরে গেছে, মাটি উঁচু হয়েছে। বৃষ্টি আর বাতাস ওপরের স্তর ক্ষইয়ে দিচ্ছে।' : 'পাথরের ভেতর থেকে বেরিয়ে এলো জীবাশ্ম! এটা একটা আসল ট্রাইলোবাইট জীবাশ্মের স্ক্যান।',
    goals: [
      { ask: 'প্রাণীটা পুরো পলির নিচে চাপা পড়েছে, এমন সময়ে যাও।', at: [0.4, 0.6], yes: 'দ্রুত চাপা না পড়লে দেহ পচে যেত। চাপা পড়াই জীবাশ্ম হওয়ার প্রথম শর্ত।' },
      { ask: 'জীবাশ্মটা মাটির ওপরে বের করে আনো।', at: [0.88, 1], yes: 'ক্ষয়ে ক্ষয়ে পুরনো স্তর বেরিয়ে আসে, তখনই জীবাশ্ম খুঁজে পাওয়া যায়।' },
    ],
    build(k) {
      const block = k.group();
      k.at = block;
      k.box('#6b5a48', 3.2, 0.3, 1.2, [0, 0.15, 0]);
      const L = ['#b99b72', '#a8885f', '#c4a77d', '#957552', '#b08f66', '#c9b08a'].map((c) => k.box(c, 3.2, 0.2, 1.2));
      const sea = k.box(mat('#3f8fd8', { transparent: true, opacity: 0.35, depthWrite: false }), 3.2, 1.0, 1.2);
      const live = trilobite(k); live.scale.setScalar(1.7);
      const fossil = k.model('trilobiteFossil', 0.85, [0, 0, 0.1]);
      k.at = k.root;
      const brush = k.group(() => { k.rod('#c98a4e', 0.03, 0.6, [0, 0.3, 0]); k.box('#3b2f25', 0.14, 0.12, 0.05, [0, 0.02, 0]); }, [0.6, 0.4, 0.4]);
      const era = k.text('', 0.28, [0, 2.45, 0]);
      return (p, t) => {
        const bury = ramp(p, 0.18, 0.58), up = ramp(p, 0.6, 0.75), erode = ramp(p, 0.65, 0.9);
        const nL = bury * 6, base = 0.3;
        let top = base;
        L.forEach((m, i) => { const h = 0.2 * clamp(nL - i) * (i >= 6 - Math.round(erode * 6) && erode > 0 ? 1 - clamp(erode * 6 - (5 - i)) : 1); m.visible = h > 0.01; m.scale.y = Math.max(0.01, h / 0.2); m.position.y = top + h / 2; top += h; });
        block.position.y = up * 0.25;
        sea.visible = p < 0.7; sea.scale.y = 1; sea.position.y = top + 0.5 * (1 - up); sea.scale.y = 1 - up * 0.9;
        live.visible = p < 0.3; live.position.set(p < 0.18 ? Math.sin(t * 0.6) * 0.5 : 0, base + 0.06, 0.25); live.rotation.y = p < 0.18 ? Math.cos(t * 0.6) * 0.6 : 0.2;
        fossil.visible = p >= 0.3; fossil.position.set(0, base - 0.02, 0.3); fossil.rotation.y = 0.2;
        brush.visible = p > 0.88; brush.position.set(0.55 + Math.sin(t * 5) * 0.1, block.position.y + top + 0.02, 0.35); brush.rotation.z = 0.6;
        era.set(p < 0.18 ? '৫০ কোটি বছর আগে' : p < 0.88 ? `${num(Math.max(1, Math.round(50 * (1 - p))))} কোটি বছর আগে` : 'আজ');
      };
    },
  },

  'ডাইনোসর': {
    ctl: 'কোন সময়', ends: ['২৩ কোটি বছর আগে', 'আজ'], start: 0,
    say: (p) => { const y = 23 * (1 - p); return y > 15 ? 'প্রায় ২৩ কোটি বছর আগে প্রথম ডাইনোসররা এলো। প্রথম দিকের অনেকেই ছিল ছোট, দুই পায়ে দৌড়াত।' : y > 7.3 ? 'এখন ডাইনোসরদের রাজত্ব। কেউ লম্বা গলার বিশাল তৃণভোজী, কেউ মাংসাশী।' : y > 5.9 ? 'প্রায় ৬.৬ কোটি বছর আগে বিশাল এক উল্কা আছড়ে পড়ল। বেশির ভাগ ডাইনোসর হারিয়ে গেল।' : 'বড় ডাইনোসর নেই, কিন্তু তাদের এক দলের বংশধর আজও আছে: পাখি!'; },
    goals: [
      { ask: 'ডাইনোসর যুগ কখন শেষ হলো? সেই মুহূর্তে যাও।', at: [0.69, 0.74], yes: 'প্রায় ৬.৬ কোটি বছর আগে উল্কার আঘাতে জলবায়ু বদলে গিয়েছিল।' },
      { ask: 'আজকের দিনে ডাইনোসরের বংশধর কে? খুঁজে দেখো।', at: [0.9, 1], yes: 'পাখি! বিজ্ঞানীরা মনে করেন পাখিরা একদল ডাইনোসরের সরাসরি বংশধর।' },
    ],
    build(k) {
      k.box('#5b6a86', 3.8, 0.08, 1.6, [0, 0.04, -0.2]);
      k.model('triceratopsSkeleton', 2.6, [0, 0.08, -0.4]);
      k.person({ shirt: '#f0b429' }, [1.55, 0.08, 0.2], -0.5).scale.setScalar(0.42);
      k.box('#2b3448', 3.6, 0.08, 0.14, [0, 0.12, 0.75]);
      const era = k.box('#57a36a', 1, 0.09, 0.15, [0, 0.13, 0.75]);
      const mark = k.cone(glow('#ffd24a'), 0.1, 0.2, [0, 0.35, 0.75], [Math.PI, 0, 0]);
      const small = k.group(() => { const c = mat('#6c9a3f'); k.ball(c, 0.12, [0, 0.3, 0]).scale.set(1.4, 0.8, 0.8); k.ball(c, 0.07, [0.2, 0.42, 0]); k.cone(c, 0.06, 0.3, [-0.28, 0.3, 0], [0, 0, Math.PI / 2]); for (const z of [-0.05, 0.05]) k.rod(c, 0.025, 0.24, [0, 0.12, z]); });
      const big = k.group(() => { const c = mat('#8a8f5a'); k.ball(c, 0.22, [0, 0.45, 0]).scale.set(1.5, 0.9, 0.8); k.tube(c, [[0.25, 0.5, 0], [0.42, 0.8, 0], [0.5, 1.0, 0]], 0.05); k.ball(c, 0.06, [0.53, 1.02, 0]); k.tube(c, [[-0.3, 0.45, 0], [-0.55, 0.35, 0], [-0.75, 0.25, 0]], 0.045); for (const x of [-0.18, 0.18]) for (const z of [-0.1, 0.1]) k.rod(c, 0.05, 0.3, [x, 0.15, z]); });
      const bird = k.group(() => { const c = mat('#3f8fd0'); k.ball(c, 0.12, [0, 0.12, 0]).scale.set(1.3, 0.9, 0.9); k.ball(c, 0.07, [0.13, 0.22, 0]); k.cone('#f2a03d', 0.025, 0.08, [0.22, 0.22, 0], [0, 0, -Math.PI / 2]); k.shape('#2f6fa8', [[0, 0], [-0.22, 0.12], [-0.25, 0.02]], 0.02, [0, 0.14, 0.08]); });
      const rock = k.nofit(k.group(() => { k.ico(mat('#5a4a44'), 0.12); k.tube(glow('#ffb04a', 0.7), [[0, 0, 0], [0.4, 0.5, 0], [0.8, 1.0, 0]], 0.04); }));
      const flash = k.nofit(k.ball(glow('#ffe7b0', 0.55), 1));
      const when = k.text('', 0.28, [0, 2.3, 0]);
      return (p, t) => {
        const y = 23 * (1 - p), X = (yy: number) => -1.8 + (23 - yy) / 23 * 3.6;
        era.scale.x = X(6.6) - X(23) - 0.02; era.position.x = (X(6.6) + X(23)) / 2; mark.position.x = X(y);
        small.visible = y > 15; big.visible = y <= 15 && y > 6.6; bird.visible = y < 5.9;
        small.position.set(X(y), 0.16, 0.75 + 0.15); big.position.set(clamp(X(y), -1.4, 1.4), 0.16, 0.95); big.scale.setScalar(0.7);
        bird.position.set(0.55, 1.35 + Math.abs(Math.sin(t * 3)) * 0.04, -0.1); bird.scale.setScalar(1.8);
        const hit = band(p, 0.69, 0.725, 0.02);
        rock.visible = hit > 0.02; rock.position.set(lerp(1.6, -0.6, hit), lerp(2.6, 0.4, hit), -0.6);
        flash.visible = p > 0.705 && p < 0.75; flash.scale.setScalar(0.5 + ramp(p, 0.705, 0.75) * 2); flash.position.set(-0.6, 0.4, -0.6);
        when.set(y < 0.3 ? 'আজ' : `${num(y, y < 10 ? 1 : 0)} কোটি বছর আগে`);
      };
    },
  },

  'বরফযুগ': {
    ctl: 'পৃথিবী কত ঠান্ডা', ends: ['আজকের মতো', 'বরফযুগ'], start: 0.1,
    say: (p) => p < 0.3 ? 'আজকের মতো উষ্ণ সময়। দুই ডাঙার মাঝে সাগর, হেঁটে পার হওয়ার উপায় নেই।' : p < 0.7 ? 'পৃথিবী ঠান্ডা হচ্ছে। সাগরের পানি বরফ হয়ে ডাঙায় জমছে, তাই সাগর নামছে।' : 'বরফযুগ! এত পানি বরফে আটকা যে সাগর অনেক নেমে গেছে। দুই ডাঙার মাঝে মাটির সেতু জেগেছে।',
    goals: [
      { ask: 'ম্যামথকে হেঁটে ওপারে যেতে দাও।', at: [0.72, 1], yes: 'পানি বরফ হয়ে আটকে গেলে সাগর নামে, তলার মাটি জেগে ওঠে।' },
      { ask: 'বরফ গলাও, সেতুটা আবার ডুবে যাক।', at: [0, 0.3], yes: 'বরফ গললে পানি সাগরে ফেরে, সাগর আবার উঁচু হয়।' },
    ],
    build(k) {
      k.box('#2a3448', 3.8, 0.1, 1.4, [0, 0.05, 0]);
      for (const s of [-1, 1]) k.box('#7c6a4a', 1.2, 0.9, 1.4, [s * 1.3, 0.5, 0]);
      k.box('#6d5c40', 1.4, 0.5, 0.5, [0, 0.3, 0]);
      for (const s of [-1, 1]) k.box('#6f9a4e', 1.2, 0.05, 1.4, [s * 1.3, 0.97, 0]);
      const sea = k.box(mat('#3f8fd8', { transparent: true, opacity: 0.6, roughness: 0.1 }), 1.4, 1, 1.4, [0, 0, 0]);
      const ice = [-1, 1].map((s) => k.box(mat('#f2f8ff', { roughness: 0.3 }), 1.2, 1, 1.4, [s * 1.3, 0, 0]));
      const mam = mammoth(k); mam.scale.setScalar(0.75);
      return (p, t) => {
        const lvl = lerp(0.85, 0.42, ramp(p, 0.15, 0.85)); sea.scale.y = lvl - 0.1; sea.position.y = 0.1 + (lvl - 0.1) / 2;
        ice.forEach((m) => { const h = 0.02 + 0.55 * ramp(p, 0.2, 1); m.scale.y = h; m.position.y = 0.995 + h / 2; m.visible = p > 0.18; });
        const walk = p > 0.72, top = 0.995 + (p > 0.18 ? 0.02 + 0.55 * ramp(p, 0.2, 1) : 0);
        if (walk) { const u = (t * 0.12) % 1, x = lerp(-1.4, 1.4, u); mam.position.set(x, Math.abs(x) < 0.7 ? 0.55 : top, 0); mam.rotation.y = 0; }
        else { mam.position.set(-1.3, top, 0.2); mam.rotation.y = 0.4; }
      };
    },
  },

  'মাটির স্তর': {
    ctl: 'কত গভীরে খুঁড়ছ', ends: ['ওপরে', 'অনেক নিচে'], start: 0.05,
    say: (p) => p < 0.2 ? 'ওপরের মাটিতে ঘাস আর শিকড়। এটা সবচেয়ে নতুন স্তর।' : p < 0.4 ? 'বন্যার পলির পাতলা পরত। প্রতিটা বন্যা একটা করে দাগ রেখে গেছে।' : p < 0.6 ? 'ধূসর ছাইয়ের স্তর! একসময় কাছেই আগ্নেয়গিরি থেকে ছাই উড়ে এসে জমেছিল।' : p < 0.8 ? 'গোল নুড়ি আর ঝিনুক। এখানে একসময় নদী বা সাগর ছিল।' : 'সবচেয়ে নিচে শক্ত শিলা। যত গভীরে, তত পুরনো।',
    goals: [
      { ask: 'আগ্নেয়গিরির ছাইয়ের স্তর পর্যন্ত খোঁড়ো।', at: [0.42, 0.58], yes: 'ছাই মানে তখন কাছে আগ্নেয়গিরি জেগেছিল। স্তর পড়ে অতীত বোঝা যায়।' },
      { ask: 'সবচেয়ে পুরনো স্তরে পৌঁছাও।', at: [0.85, 1], yes: 'নিচের স্তর আগে জমেছে, ওপরেরটা পরে। তাই সবচেয়ে নিচেরটাই সবচেয়ে পুরনো।' },
    ],
    build(k) {
      const D = [['#5a3d26', 0.35], ['#a88a62', 0.4], ['#8f9399', 0.35], ['#b7a07a', 0.45], ['#6a6e78', 0.5]] as const;
      let y = 2.1; const tops: number[] = [];
      D.forEach(([c, h]) => { k.box(c, 3.0, h, 1.2, [0, y - h / 2, 0]); tops.push(y); y -= h; });
      for (let i = 0; i < 4; i++) k.box('#c9b28a', 3.0, 0.02, 1.21, [0, tops[1]! - 0.08 - i * 0.09, 0]);
      const peb = k.swarm('#d9d2c4', 30, 0.06, 'ball'); for (let i = 0; i < 30; i++) peb.put(i, -1.4 + (i * 0.37) % 2.8, tops[3]! - 0.08 - (i % 4) * 0.1, 0.6, 0.7 + (i % 3) * 0.2); peb.done();
      const grass = k.swarm('#5fae4c', 40, 0.05, 'drop'); for (let i = 0; i < 40; i++) grass.put(i, -1.45 + i * 0.074, 2.14, 0.4 + (i % 3) * 0.1, 1); grass.done();
      const hole = k.box(mat('#1d1712', { roughness: 1 }), 0.6, 1, 0.05, [0.7, 0, 0.62]);
      const glowBox = k.box(glow('#ffd24a', 0.35), 3.04, 1, 1.24);
      const kid = k.person({ shirt: '#3f8fd0' }, [1.6, 2.1, 0.1], -0.6); kid.scale.setScalar(0.55);
      const spade = k.group(() => { k.rod('#8a6a4a', 0.025, 0.7, [0, 0.35, 0]); k.box(metal('#aeb6c4'), 0.18, 0.2, 0.03, [0, -0.05, 0]); });
      k.text('নতুন', 0.24, [-1.95, 1.9, 0.5], '#b6f0c8'); k.text('পুরনো', 0.24, [-1.95, 0.25, 0.5], '#ffc0ae');
      return (p, t) => {
        const d = 0.05 + p * 1.95, bottom = 2.1 - d;
        hole.scale.y = d; hole.position.y = 2.1 - d / 2;
        let i = 0; while (i < 4 && bottom < tops[i + 1]!) i++;
        const h = D[i]![1]; glowBox.scale.y = h; glowBox.position.y = tops[i]! - h / 2; (glowBox.material as { opacity: number }).opacity = 0.18 + Math.sin(t * 3) * 0.05;
        spade.position.set(0.7, bottom + 0.15 + Math.abs(Math.sin(t * 3)) * 0.08, 0.66);
      };
    },
  },

  'কয়লা ও তেল': {
    ctl: 'কত লাখ বছর গেল', ends: ['শুরু', 'অনেক লাখ বছর'], start: 0.05,
    say: (p) => p < 0.25 ? 'প্রাচীন জলাভূমিতে বিশাল গাছ, সাগরে অগণিত ক্ষুদ্র জীব। মরে গিয়ে তারা তলায় জমছে।' : p < 0.7 ? 'তাদের ওপর পলির পর পলি জমছে। চাপ আর তাপ বাড়ছে, লাখ লাখ বছর ধরে।' : 'গাছ বদলে হয়েছে কালো কয়লা, ক্ষুদ্র জীব থেকে তেল। এত সময় লাগে বলেই এরা অ-নবায়নযোগ্য।',
    goals: [
      { ask: 'মরা গাছ চাপা পড়েছে, কিন্তু এখনও কয়লা হয়নি: সেই সময় খোঁজো।', at: [0.3, 0.6], yes: 'চাপা পড়ার পরও কয়লা হতে লাগে লাখ লাখ বছর।' },
      { ask: 'গাছ কয়লা আর জীব তেল হয়ে যাক, ততদিন অপেক্ষা করো।', at: [0.82, 1], yes: 'প্রাচীন সূর্যের আলো গাছে জমেছিল। সেই শক্তিই এখন কয়লা আর তেলে।' },
    ],
    build(k) {
      const cols = [-0.95, 0.95];
      for (const x of cols) k.box('#4a3a2c', 1.75, 0.2, 1.1, [x, 0.1, 0]);
      const trees = Array.from({ length: 4 }, (_, i) => k.group(() => { k.rod('#6a4a2e', 0.05, 0.9, [0, 0.45, 0]); k.cone('#3f8f3a', 0.25, 0.6, [0, 1.0, 0]); }, [-1.6 + i * 0.4, 0.2, 0]));
      const water = k.box(mat('#3f8fd8', { transparent: true, opacity: 0.35, depthWrite: false }), 1.75, 1.2, 1.1, [0.95, 0.8, 0]);
      const plank = k.swarm('#7ddc7a', 50, 0.035, 'ball', { emissive: '#3a8a3a', emissiveIntensity: 0.4 });
      const peat = k.box('#4b6b2e', 1.75, 1, 1.1), ooze = k.box('#5f7a4a', 1.75, 1, 1.1);
      const coverL = k.box('#b39a74', 1.75, 1, 1.1), coverR = k.box('#a8916c', 1.75, 1, 1.1);
      const drops = k.swarm('#2a1a0a', 30, 0.07, 'ball', { roughness: 0.15, metalness: 0.3 });
      const heat = k.box(glow('#ff6a2a', 0.35), 3.6, 0.06, 1.12, [0, 0.21, 0]);
      const press = [-0.95, 0.95].map((x) => k.arrow('#ffd24a', [0, -1, 0], [x, 2.4, 0.6], 0.06));
      k.text('কয়লা', 0.26, [-0.95, -0.15, 0.6], '#e6e6e6'); k.text('তেল', 0.26, [0.95, -0.15, 0.6], '#ffd9a0');
      return (p, t) => {
        const die = ramp(p, 0.08, 0.25), bury = ramp(p, 0.25, 0.7), cook = ramp(p, 0.55, 0.95);
        trees.forEach((g, i) => { g.rotation.z = die * (i % 2 ? 1.45 : -1.45) * 0.98; g.position.y = 0.2 + die * 0.05; g.visible = bury < 0.35; g.scale.setScalar(1 - die * 0.3); });
        const pt = lerp(0.4, 0.22, cook); peat.scale.y = pt; peat.position.set(-0.95, 0.2 + pt / 2, 0); (peat.material as { color: { copy(c: unknown): void } }).color.copy(mixc('#4b6b2e', '#141416', cook)); peat.visible = die > 0.3;
        ooze.scale.y = pt; ooze.position.set(0.95, 0.2 + pt / 2, 0); ooze.visible = die > 0.3; (ooze.material as { color: { copy(c: unknown): void } }).color.copy(mixc('#5f7a4a', '#c8b48a', cook));
        const ch = 0.02 + bury * 1.2; for (const [c, x] of [[coverL, -0.95], [coverR, 0.95]] as const) { c.scale.y = ch; c.position.set(x, 0.2 + pt + ch / 2, 0); c.visible = bury > 0.01; }
        water.visible = bury < 0.95; water.scale.y = 1.2 * (1 - bury * 0.5); water.position.y = 0.2 + pt + (bury > 0.01 ? ch : 0) + 0.6 * (1 - bury * 0.5);
        for (let i = 0; i < 50; i++) { const h = Math.abs(Math.sin(i * 12.99) * 43758.5) % 1, u = (t * 0.15 + h) % 1; plank.put(i, 0.2 + ((i * 0.618) % 1) * 1.5, lerp(1.3, 0.35, u * (1 - die * 0.6)), -0.4 + (i % 7) * 0.13, bury < 0.3 ? 1 : 0); } plank.done();
        for (let i = 0; i < 30; i++) drops.put(i, 0.2 + ((i * 0.618) % 1) * 1.5, 0.26 + (i % 3) * 0.06, 0.45 + (i % 2) * 0.05, cook > 0.3 ? (cook - 0.3) * 1.4 : 0); drops.done();
        (heat.material as { opacity: number }).opacity = 0.1 + bury * 0.5; press.forEach((a) => { a.set(0.15 + bury * 0.5); a.position.y = 2.45; a.visible = bury > 0.05; });
      };
    },
  },

  'মহাদেশের সরণ': {
    ctl: 'কোন সময়', ends: ['২০ কোটি বছর আগে', 'আজ'], start: 1, eye: 62,
    say: (p) => p < 0.3 ? 'তখন সব মহাদেশ জোড়া লাগানো এক বিশাল ভূখণ্ড: প্যানজিয়া। আফ্রিকা আর দক্ষিণ আমেরিকা পাশাপাশি।' : p < 0.55 ? 'মাঝখানে ফাটল ধরেছে। দুই মহাদেশ সরে যাচ্ছে, মাঝে জন্ম নিচ্ছে নতুন সাগর।' : 'আজ মাঝে চওড়া আটলান্টিক। মহাদেশ এখনও বছরে কয়েক সেন্টিমিটার সরছে, নখ বাড়ার মতো ধীরে।',
    goals: [
      { ask: 'দুই মহাদেশ যখন জিগস পাজলের মতো জোড়া লাগানো ছিল, সেখানে যাও।', at: [0, 0.26], yes: 'ব্রাজিলের কোণটা আফ্রিকার খাঁজে মিলে যায়। এটাই সরণের প্রথম বড় প্রমাণ।' },
      { ask: 'আটলান্টিক প্রথম খুলতে শুরু করল কখন? দেখো।', at: [0.32, 0.44], yes: 'প্রায় ১৪ কোটি বছর আগে ফাটল ধরে। তারপর থেকে সাগর একটু একটু চওড়া হচ্ছে।' },
    ],
    build(k) {
      k.box(mat('#2f6fb3', { roughness: 0.4 }), 4.6, 0.05, 3.4, [0, 0, 0]);
      const SA: [number, number][] = [[0.0, 1.2], [0.35, 1.15], [0.55, 0.95], [0.75, 0.7], [0.95, 0.55], [0.9, 0.3], [0.7, 0.0], [0.6, -0.3], [0.4, -0.6], [0.25, -0.95], [0.12, -1.3], [0.0, -1.38], [-0.08, -1.0], [-0.15, -0.5], [-0.32, -0.1], [-0.48, 0.3], [-0.42, 0.75], [-0.2, 1.05]];
      const AF: [number, number][] = [[0.05, 1.65], [0.22, 1.35], [0.4, 1.17], [0.6, 0.97], [0.8, 0.72], [1.0, 0.57], [0.95, 0.3], [0.75, 0.0], [0.66, -0.3], [0.55, -0.55], [0.75, -0.8], [1.1, -0.55], [1.4, -0.05], [1.62, 0.45], [1.85, 0.8], [1.55, 1.15], [1.35, 1.6], [0.85, 1.85], [0.35, 1.85]];
      const sa = k.group(), af = k.group();
      k.at = sa; k.shape('#8fbf5a', SA, 0.08, [0, 0.07, 0], [-Math.PI / 2, 0, 0]);
      k.at = af; k.shape('#d9b56a', AF, 0.08, [0, 0.075, 0], [-Math.PI / 2, 0, 0]);
      k.at = k.root;
      const ridge = k.tube(glow('#ff6a4a'), SA.slice(0, 10).map(([x, y]) => [x + 0.03, 0.09, -y] as [number, number, number]), 0.025);
      const n1 = k.text('দক্ষিণ আমেরিকা', 0.26, [0, 0.4, 0.3], '#e6ffd0'), n2 = k.text('আফ্রিকা', 0.26, [0, 0.4, -0.6], '#fff0c8');
      const when = k.text('', 0.3, [0, 0.5, -1.9]);
      return (p) => {
        const q = ramp(p, 0.3, 1), ds = -0.6 - 0.75 * q, da = -0.6 + 0.9 * q;
        sa.position.set(ds, 0, 0.2); af.position.set(da, 0, 0.2); sa.rotation.y = -0.12 * q; af.rotation.y = 0.1 * q;
        ridge.visible = q > 0.01; ridge.position.set((ds + da) / 2, 0, 0.2);
        n1.position.set(ds + 0.15, 0.4, 0.4); n2.position.set(da + 1.05, 0.4, -0.4);
        const y = 20 * (1 - p); when.set(y < 0.2 ? 'আজ' : `${num(Math.round(y))} কোটি বছর আগে`);
      };
    },
  },
};
export default scenes;
