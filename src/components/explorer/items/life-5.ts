/** প্রাণীর শ্রেণি: ten experiments, one for each kind of animal and the trait that sorts it. */
import { CylinderGeometry, MeshStandardMaterial } from 'three';
import { type CategoryScenes, type Kit, type V3, clamp, lerp, ramp, pick, num, mat, glass, glow, mixc, TAU } from './kit';
import { LEAF, LEAF_D, BARK, SAND, WATER, MUD, leaf, leafPts, bunch, stickGeo, boxGeo, bird, fish, thermo, water, noShadow, sun } from './life-parts';

const fr = (v: number) => v - Math.floor(v);
const hash = (i: number, s = 1) => fr(Math.sin(i * 12.9898 * s + s * 4.1) * 43758.5453);

/** A small four-legged cub or kit facing +x, about 0.5 long. */
function cub(k: Kit, c: string, pos: V3) {
  return k.group(() => {
    k.ball(c, 0.16, [0, 0.16, 0]).scale.set(1.5, 1, 1);
    k.ball(c, 0.11, [0.24, 0.24, 0]);
    k.cone('#2a1a12', 0.03, 0.08, [0.35, 0.22, 0], [0, 0, -Math.PI / 2]);
    for (const z of [-1, 1]) { k.cone(c, 0.04, 0.09, [0.22, 0.35, z * 0.06]); k.ball('#111', 0.016, [0.31, 0.27, z * 0.05]); }
    for (const [x, z] of [[0.12, 0.07], [0.12, -0.07], [-0.12, 0.07], [-0.12, -0.07]] as const) k.rod('#3a2a20', 0.025, 0.12, [x, 0.06, z]);
    k.cone(c, 0.06, 0.3, [-0.32, 0.2, 0], [0, 0, 1.9]);
  }, pos);
}

const scenes: CategoryScenes = {
  'স্তন্যপায়ী': {
    ctl: 'ছানাদের বয়স', ends: ['জন্মের দিন', 'তিন মাস'], start: 0.35,
    say: (p) => p < 0.2 ? 'লাল শিয়াল-মা ছানাদের বুকের দুধ খাওয়াচ্ছে। দুধ খাইয়ে বাচ্চা বড় করে বলেই এরা স্তন্যপায়ী।'
      : p < 0.65 ? 'ছানাদের গায়ে লোম ঘন হচ্ছে, চোখ খুলেছে। এখনো দুধই প্রধান খাবার।'
      : 'ছানারা বড় হয়ে মায়ের আনা মাংস খেতে শিখছে, দুধ ছাড়ছে। গায়ে লোম, শরীর উষ্ণ: সবই স্তন্যপায়ীর চিহ্ন।',
    goals: [
      { ask: 'ছানারা যখন শক্ত খাবার খেতে শুরু করে, সেই বয়সে যাও।', at: [0.7, 1], yes: 'স্তন্যপায়ী ছানা প্রথমে দুধ খায়, বড় হলে ধীরে ধীরে অন্য খাবার ধরে।' },
      { ask: 'সদ্যোজাত ছানারা কী খায়, দেখো।', at: [0, 0.15], yes: 'জন্মের পর স্তন্যপায়ী ছানার একমাত্র খাবার মায়ের দুধ।' },
    ],
    build(k) {
      const fox = k.model('mammalSpecimen', 1.8, [-0.9, 0, -0.3]);
      const C = mat('#b8783a');
      const cubs = [0, 1, 2].map((i) => cub(k, '#a8683a', [0, 0, 0]));
      const milk = k.swarm('#ffffff', 12, 0.03, 'ball', { emissive: '#ffffff', emissiveIntensity: 0.3 });
      const meat = k.group(() => { k.ball('#b03a3a', 0.12, [0, 0.08, 0]).scale.set(1.4, 0.7, 1); k.rod('#f0e8d8', 0.025, 0.3, [0.12, 0.08, 0], [0, 0, Math.PI / 2]); }, [1.2, 0, 0.9]);
      const tag = k.text('', 0.26, [1.2, 1.6, 0.4]);
      return (p, t) => {
        noShadow(fox);
        const g = lerp(0.9, 1.5, p), solid = ramp(p, 0.65, 0.8);
        cubs.forEach((c, i) => {
          c.scale.setScalar(g);
          const nurse: V3 = [-0.45 + i * 0.4, 0, 0.6], eat: V3 = [[0.55, 0, 0.9], [1.2, 0, 0.3], [1.85, 0, 0.9]][i] as V3;
          c.position.set(lerp(nurse[0], eat[0], solid), 0, lerp(nurse[2], eat[2], solid));
          c.rotation.y = solid > 0.5 ? [0, -Math.PI / 2, Math.PI][i]! : Math.PI / 2 + 0.3;
          c.position.y = Math.abs(Math.sin(t * 4 + i)) * 0.01;
        });
        for (let i = 0; i < 12; i++) { const c = cubs[i % 3]!, u = fr(t * 0.8 + i / 12); milk.put(i, c.position.x, 0.3 + u * 0.08, c.position.z - 0.15, solid < 0.5 ? 1 - u : 0); }
        milk.done();
        meat.visible = solid > 0.1; tag.set(solid > 0.5 ? 'মাংস খাচ্ছে' : 'দুধ খাচ্ছে'); void C;
      };
    },
  },

  'পাখি': {
    ctl: 'ডিমে তা দেওয়ার কত দিন', ends: ['ডিম পাড়ার দিন', 'একুশ দিন'], start: 0.4,
    say: (p) => p < 0.15 ? 'মুরগি শক্ত খোসার ডিম পেড়ে বুকের পালক দিয়ে ঢেকে তা দিচ্ছে।'
      : p < 0.88 ? 'পালকের নিচে ডিম উষ্ণ থাকে। ভেতরে ভ্রূণ বড় হচ্ছে, মুরগির ডিমে লাগে প্রায় একুশ দিন।'
      : 'ঠোঁট দিয়ে খোসা ভেঙে ছানা বের হলো! পালক, ঠোঁট, ডিম আর ডানা: এই হলো পাখি।',
    goals: [
      { ask: 'ডিম ফুটিয়ে ছানা বের করো।', at: [0.9, 1], yes: 'মুরগির ডিম ফুটতে প্রায় একুশ দিন লাগে। সব পাখিই শক্ত খোসার ডিম পাড়ে।' },
      { ask: 'যেদিন ডিম পাড়া হলো, সেদিনে ফিরে যাও।', at: [0, 0.08], yes: 'পাখির ডিমে শক্ত খোসা থাকে, তাই ডাঙায় ডিম পাড়া যায়।' },
    ],
    build(k) {
      const pea = k.model('birdSpecimen', 1.6, [1.7, 0, -0.6]);
      k.text('ময়ূরের পালক', 0.22, [1.7, 0.2, 0.4], '#c8f0ff');
      const nest = k.group(() => { for (let i = 0; i < 14; i++) k.ring('#b0905a', 0.45 - (i % 3) * 0.04, 0.05, [0, 0.05 + (i % 3) * 0.04, 0], [-Math.PI / 2 + (hash(i) - 0.5) * 0.3, 0, hash(i, 2) * 3]); }, [-0.4, 0, 0.3]);
      const eggs = [0, 1, 2].map((i) => k.ball('#f2e6d0', 0.1, [-0.55 + i * 0.15, 0.14, 0.35 + (i % 2) * 0.1]));
      eggs.forEach((e) => e.scale.set(0.85, 1.15, 0.85));
      const cracks = eggs.map((e) => k.box('#5a4a3a', 0.15, 0.012, 0.012, [e.position.x, 0.18, e.position.z + 0.08], [0, 0, 0.3]));
      const chicks = [0, 1, 2].map((i) => k.group(() => { k.ball('#f6d84a', 0.09, [0, 0.09, 0]); k.ball('#f6d84a', 0.06, [0.07, 0.17, 0]); k.cone('#e08a20', 0.02, 0.05, [0.13, 0.17, 0], [0, 0, -Math.PI / 2]); k.ball('#111', 0.012, [0.1, 0.19, 0.04]); }, [-0.6 + i * 0.25, 0.08, 0.45]));
      const hen = k.group(() => {
        k.ball('#b85a2a', 0.38, [0, 0.38, 0]).scale.set(1.3, 0.9, 1);
        k.ball('#b85a2a', 0.16, [0.42, 0.68, 0]);
        k.cone('#e0a020', 0.05, 0.12, [0.6, 0.66, 0], [0, 0, -Math.PI / 2]);
        k.ball('#d02020', 0.06, [0.42, 0.85, 0]).scale.set(1.2, 1, 0.4);
        for (const z of [-1, 1]) k.ball('#111', 0.02, [0.52, 0.72, z * 0.08]);
        k.shape('#7a3a1a', [[0, 0], [-0.35, 0.35], [-0.4, 0.1]], 0.08, [-0.4, 0.45, 0]);
        for (const z of [-1, 1]) k.ball('#a04a20', 0.25, [0, 0.42, z * 0.3]).scale.set(1.2, 0.6, 0.3);
      }, [-0.4, 0, 0.3]);
      const heat = k.swarm('#ffb060', 12, 0.03, 'ball', { emissive: '#ff8020', emissiveIntensity: 0.8 });
      const tag = k.text('', 0.26, [-0.4, 1.5, 0.4]);
      return (p, t) => {
        noShadow(pea);
        const d = Math.round(p * 21); tag.set(`${num(d)} দিন`);
        const hatch = ramp(p, 0.88, 0.97);
        hen.position.set(lerp(-0.4, -1.4, ramp(p, 0.86, 0.95)), 0, lerp(0.3, -0.1, ramp(p, 0.86, 0.95)));
        hen.scale.setScalar(1); hen.rotation.y = p > 0.9 ? -0.5 : 0;
        eggs.forEach((e, i) => { e.visible = hatch < 0.5; e.rotation.z = p > 0.8 ? Math.sin(t * 12 + i) * 0.1 : 0; });
        cracks.forEach((c) => { c.visible = p > 0.8 && hatch < 0.5; });
        chicks.forEach((c, i) => { c.visible = hatch >= 0.5; c.position.y = 0.08 + Math.abs(Math.sin(t * 5 + i)) * 0.03; c.rotation.y = Math.sin(t + i) * 0.5; });
        for (let i = 0; i < 12; i++) { const u = fr(t * 0.4 + i / 12); heat.put(i, -0.55 + (i % 3) * 0.15, 0.2 + u * 0.15, 0.6, p < 0.86 ? 1 - u : 0); }
        heat.done(); void nest;
      };
    },
  },

  'সরীসৃপ': {
    ctl: 'ডিম পাড়ার পর কত দিন', ends: ['ডিম পাড়ার দিন', 'ফোটার দিন'], start: 0.4,
    say: (p) => p < 0.2 ? 'গিরগিটি-মা মাটিতে গর্ত খুঁড়ে চামড়ার মতো নরম খোসার ডিম পুঁতে রেখেছে।'
      : p < 0.85 ? 'মা তা দেয় না। মাটির উষ্ণতায় ডিমের ভেতরে বাচ্চা বড় হচ্ছে।'
      : 'ডিম ফুটে বের হলো একদম মায়ের মতো দেখতে ছোট্ট গিরগিটি! গায়ে শুকনো আঁশ, শ্বাস নেয় ফুসফুসে।',
    goals: [
      { ask: 'ডিম ফুটিয়ে বাচ্চা বের করো।', at: [0.88, 1], yes: 'সরীসৃপের বাচ্চা জন্ম থেকেই বড়দের মতো দেখতে, ব্যাঙাচির মতো রূপ বদলায় না।' },
      { ask: 'মাটির নিচে ডিমগুলো দেখো, যেদিন পাড়া হলো।', at: [0, 0.1], yes: 'সরীসৃপ ডাঙায় ডিম পাড়ে। খোসা চামড়ার মতো, পানি আটকে রাখে।' },
    ],
    build(k) {
      const top = 0.9, X = 0.9;
      k.box('#c8a06a', 2.4, top, 1.0, [X, top / 2, 0]);
      k.box('#9a7a4a', 2.42, 0.04, 1.02, [X, top + 0.01, 0]);
      const z = 0.52;
      const cham = k.nofit(k.group(() => { k.model('reptileSpecimen', 2.6, [0, 0, 0]); }, [-1.05, 0.2, 0])); cham.scale.setScalar(2.6);
      k.box(new MeshStandardMaterial({ visible: false }), 0.6, 2.2, 0.6, [-1.3, 1.1, 0]);
      k.text('মা গিরগিটি', 0.22, [-1.3, 2.75, 0.3], '#d8f0c0');
      const EM = mat('#f0ead8', { transparent: true, opacity: 0.55, depthWrite: false });
      const eggs = [0, 1, 2, 3].map((i) => k.ball(EM, 0.16, [X - 0.6 + i * 0.4, 0.42 + (i % 2) * 0.1, z]));
      eggs.forEach((e) => e.scale.set(0.8, 1.15, 0.45));
      const embryos = eggs.map((e) => k.ball('#7aa84a', 0.1, [e.position.x, e.position.y, z - 0.01]));
      const babies = [0, 1, 2].map((i) => k.group(() => {
        k.ball('#7aa84a', 0.07, [0, 0, 0]).scale.set(2.0, 0.8, 0.8);
        k.ball('#7aa84a', 0.05, [0.15, 0.02, 0]);
        k.cone('#7aa84a', 0.035, 0.25, [-0.24, 0, 0], [0, 0, Math.PI / 2]);
        for (const x of [-0.06, 0.08]) for (const s of [-1, 1]) k.rod('#5a8a3a', 0.012, 0.08, [x, -0.04, s * 0.05], [s * 0.6, 0, 0]);
        k.ball('#111', 0.012, [0.18, 0.04, 0.035]);
      }, [0, top + 0.1, 0.3]));
      babies.forEach((b) => b.scale.setScalar(1.8));
      const warm = k.swarm('#ffb060', 14, 0.03, 'ball', { emissive: '#ff8020', emissiveIntensity: 0.8 });
      const sunG = sun(k, [1.9, 2.6, -0.6], 0.3);
      const tag = k.text('', 0.28, [X, 1.9, 0.5]);
      return (p, t) => {
        noShadow(cham);
        tag.set(`${num(Math.round(p * 60))} দিন`);
        const h = ramp(p, 0.85, 0.95), g = ramp(p, 0.05, 0.85);
        eggs.forEach((e, i) => { e.visible = i >= 3 || h < 0.5; e.scale.set(lerp(0.8, 0.95, p), lerp(1.15, 1.3, p), 0.45); e.rotation.z = p > 0.78 && h < 0.5 ? Math.sin(t * 10 + i) * 0.12 : 0; });
        embryos.forEach((m, i) => { m.visible = (i >= 3 || h < 0.5) && g > 0.02; m.scale.set(lerp(0.2, 1.1, g), lerp(0.2, 1.4, g), 0.4); });
        babies.forEach((b, i) => { b.visible = h >= 0.5; b.position.x = X - 0.8 + i * 0.5 + fr(t * 0.05 + i * 0.3) * 0.4; b.position.y = top + 0.1; });
        for (let i = 0; i < 14; i++) { const u = fr(t * 0.3 + i / 14); warm.put(i, X - 0.9 + (i % 7) * 0.3, top - 0.05 - u * 0.3, z + 0.02, h < 0.5 ? (1 - u) : 0); }
        warm.done(); void sunG;
      };
    },
  },

  'উভচর': {
    ctl: 'ডিম থেকে কত সপ্তাহ', ends: ['ডিম', 'ব্যাঙ'], start: 0,
    say: (p) => p < 0.15 ? 'পুকুরের পানিতে ব্যাঙের থোকা থোকা নরম ডিম। খোসা নেই, তাই ডিম পানিতেই পাড়তে হয়।'
      : p < 0.5 ? 'ব্যাঙাচি! মাছের মতো লেজ আর ফুলকা দিয়ে পানিতে শ্বাস নেয়।'
      : p < 0.82 ? 'পেছনের পা, তারপর সামনের পা গজাচ্ছে। লেজ ছোট হচ্ছে, ফুসফুস তৈরি হচ্ছে।'
      : 'ব্যাঙ ডাঙায় উঠল, এখন ফুসফুসে আর ভেজা চামড়া দিয়ে শ্বাস নেয়। পানি আর ডাঙা দুই জায়গাতেই বাঁচে বলে উভচর।',
    goals: [
      { ask: 'ব্যাঙাচিকে ব্যাঙ বানিয়ে ডাঙায় তোলো।', at: [0.85, 1], yes: 'উভচরের জীবন শুরু হয় পানিতে, বড় হয়ে ডাঙায় আসে।' },
      { ask: 'শুধু লেজওয়ালা, পা-হীন ব্যাঙাচি বানাও।', at: [0.18, 0.42], yes: 'ব্যাঙাচি দেখতে ব্যাঙের মতো নয়, মাছের মতো। একে বলে রূপান্তর।' },
    ],
    build(k) {
      k.box(MUD, 4.4, 0.1, 1.6, [0, 0.05, 0]);
      k.box('#7a9a4a', 1.4, 0.7, 1.6, [1.5, 0.35, 0]);
      const w = water(k, 2.9, 0.6, 1.6, [-0.75, 0.1, 0], '#4a8aa0', 0.45);
      const axo = k.model('amphibianSpecimen', 1.0, [-1.4, 0.15, -0.5]);
      k.text('অ্যাক্সোলোটল', 0.22, [-1.4, 0.95, -0.2], '#ffd0e0');
      k.text('বড় হয়েও ফুলকা রাখে', 0.22, [-1.4, 1.25, -0.2], '#ffd0e0');
      const eggs = k.swarm('#e8f4f0', 20, 0.05, 'ball', { transparent: true, opacity: 0.6 });
      const dots = k.swarm('#1a1a1a', 20, 0.018, 'ball');
      const BM = mat('#3a4a2a');
      const body = k.ball(BM, 0.16, [0, 0, 0]);
      const tail = k.mesh(stickGeo(0.05, 6), BM); tail.scale.z = 0.3;
      const gills = [-1, 1].map((s) => k.ball('#c86a6a', 0.04, [0, 0, 0]));
      const legs = [0, 1, 2, 3].map(() => k.mesh(stickGeo(0.025, 6), BM));
      const eyes = [-1, 1].map(() => k.ball('#e8c040', 0.035, [0, 0, 0]));
      const tag = k.text('', 0.26, [0.2, 1.6, 0.5]);
      return (p, t) => {
        noShadow(axo); void w;
        const st = p < 0.15 ? 0 : p < 0.5 ? 1 : p < 0.82 ? 2 : 3;
        tag.set(['ডিম', 'ব্যাঙাচি', 'পা গজাচ্ছে', 'ব্যাঙ'][st]!);
        for (let i = 0; i < 20; i++) { const x = -0.3 + (hash(i) - 0.5) * 0.5, y = 0.55 + (hash(i, 2) - 0.5) * 0.15, zz = 0.3 + (hash(i, 3) - 0.5) * 0.3; eggs.put(i, x, y, zz, st === 0 ? 1 : 0); dots.put(i, x, y, zz + 0.03, st === 0 ? lerp(0.6, 1.3, p / 0.15) : 0); }
        eggs.done(); dots.done();
        const vis = st > 0; body.visible = vis; eyes.forEach((e) => { e.visible = vis; });
        const grow = ramp(p, 0.15, 0.85), land = ramp(p, 0.82, 0.95);
        const x = lerp(-0.2 + Math.sin(t * 0.8) * 0.35 * (1 - land), 1.4, land), y = lerp(0.4 + Math.sin(t * 1.3) * 0.05, 0.85, land), zz = 0.35;
        const s = lerp(1.2, 2.4, grow);
        body.position.set(x, y, zz); body.scale.set(s * lerp(1.3, 1.1, grow), s * lerp(0.8, 0.7, grow), s * 0.9);
        BM.color.copy(mixc('#2a2a22', '#4a7a3a', ramp(p, 0.5, 0.9)));
        const tl = (1 - ramp(p, 0.6, 0.88)) * 0.45 * s; tail.visible = vis && tl > 0.02;
        tail.position.set(x - 0.12 * s, y, zz); tail.rotation.set(0, 0, Math.PI / 2 + Math.sin(t * 8) * 0.3); tail.scale.set(1, Math.max(0.001, tl), 0.3);
        gills.forEach((g, i) => { g.visible = st === 1; g.position.set(x + 0.06, y, zz + (i ? 1 : -1) * 0.15 * s); });
        legs.forEach((l, i) => { const v = i < 2 ? ramp(p, 0.5, 0.65) : ramp(p, 0.62, 0.78); l.visible = vis && v > 0.01; l.position.set(x + (i < 2 ? -0.08 : 0.1) * s, y - 0.06 * s, zz + (i % 2 ? 1 : -1) * 0.1 * s); l.rotation.set(0, 0, Math.PI - (i < 2 ? 0.6 : -0.3)); l.scale.set(1, Math.max(0.001, v * (i < 2 ? 0.3 : 0.18) * s), 1); });
        eyes.forEach((e, i) => { e.position.set(x + 0.12 * s, y + 0.08 * s, zz + (i ? 1 : -1) * 0.07 * s); });
      };
    },
  },

  'মাছ': {
    ctl: 'পটকায় কতটা বাতাস', ends: ['খালি', 'ভরা'], start: 0.85,
    say: (p) => p < 0.35 ? 'পটকা চুপসে গেছে, মাছ ভারী হয়ে নিচে নেমে যাচ্ছে।'
      : p < 0.62 ? 'পটকায় ঠিক যতটা বাতাস দরকার ততটা, মাছ সাঁতার না কেটেও মাঝপানিতে ভেসে আছে।'
      : 'পটকা ফুলে উঠেছে, মাছ হালকা হয়ে ওপরে উঠে যাচ্ছে।',
    goals: [
      { ask: 'মাছকে মাঝপানিতে স্থির ভাসিয়ে রাখো।', at: [0.45, 0.58], yes: 'পটকার বাতাস কমিয়ে-বাড়িয়ে মাছ যে গভীরতায় খুশি ভেসে থাকে।' },
      { ask: 'মাছকে পুকুরের তলায় নামাও।', at: [0, 0.15], yes: 'পটকা খালি হলে মাছ পানির চেয়ে ভারী হয়, ডুবে যায়।' },
    ],
    build(k) {
      k.box(SAND, 3.0, 0.12, 1.2, [0, 0.06, 0]);
      water(k, 3.0, 2.4, 1.2, [0, 0.12, 0], '#3a7aa0', 0.35);
      const f = k.group(() => { k.model('fishSmall', 1.7, [0, -0.35, 0], Math.PI / 2); });
      const inset = k.group(() => {
        k.ball(mat('#c9d3dc', { transparent: true, opacity: 0.35, depthWrite: false }), 0.5, [0, 0, 0]).scale.set(1.4, 0.55, 0.3);
        k.text('পটকা', 0.22, [0, 0.55, 0.2], '#ffffff');
      }, [2.2, 1.6, 0.3]);
      const bl = k.ball(glass('#e8f8ff', 0.85), 0.2, [2.2, 1.6, 0.35]);
      const gill = k.swarm('#bfe6ff', 10, 0.025, 'ball', { transparent: true, opacity: 0.8 });
      const arrow = k.arrow('#ffd24a', [0, 1, 0], [0, 0, 0.6], 0.04);
      let y = 1.3;
      return (p, t, dt) => {
        const target = lerp(0.45, 2.15, ramp(p, 0.2, 0.85)); y += (target - y) * Math.min(1, dt * 1.2);
        f.position.set(Math.sin(t * 0.4) * 0.3, y, 0); f.rotation.z = (target - y) * 0.3;
        bl.scale.set(lerp(0.2, 1.3, p) * 1.3, lerp(0.2, 1.3, p) * 0.7, 0.4);
        for (let i = 0; i < 10; i++) { const u = fr(t * 0.6 + i / 10); gill.put(i, f.position.x - 0.1 - u * 0.4, y + 0.05 + u * 0.1, 0.25, 1 - u); }
        gill.done();
        const d = target - y; arrow.position.set(f.position.x - 0.7, y, 0.6); arrow.set(Math.abs(d) > 0.05 ? Math.min(0.6, Math.abs(d)) : 0); arrow.rotation.z = d > 0 ? 0 : Math.PI;
        void inset;
      };
    },
  },

  'পতঙ্গ': {
    ctl: 'কোন প্রাণী', ends: ['মৌমাছি', 'প্রজাপতি'], steps: 4, start: 1,
    say: (p) => pick(p, [
      'মৌমাছি: ছয়টা পা, শরীর তিন ভাগে, মাথায় দুটো শুঁড়, দুই জোড়া ডানা। এটা পতঙ্গ।',
      'পিঁপড়া: ছয়টা পা, তিন ভাগের শরীর, শুঁড় আছে। ডানা নেই, তবু পিঁপড়া পতঙ্গ।',
      'মাকড়সা: পা গুনে দেখো, আটটা! শরীর দুই ভাগে, শুঁড় নেই। তাই মাকড়সা পতঙ্গ নয়।',
      'প্রজাপতি: ছয়টা পা, তিন ভাগের শরীর, শুঁড়, দুই জোড়া ডানা। এটাও পতঙ্গ।',
    ]),
    goals: [
      { ask: 'কোনটা পতঙ্গ নয়, খুঁজে বের করো।', at: [0.6, 0.72], yes: 'মাকড়সার আট পা আর দুই ভাগের শরীর। পতঙ্গের পা সবসময় ছয়টা।' },
      { ask: 'মধু বানায় যে পতঙ্গ, তার পা গুনে দেখো।', at: [0, 0.05], yes: 'মৌমাছির ছয় পা, তিন ভাগের শরীর: মাথা, বুক আর পেট।' },
    ],
    build(k) {
      // Animals are drawn lying in the x-z plane and tipped toward the camera, so every leg shows.
      const beeM = k.group(() => { k.model('beeSpecimen', 1.25, [0, 0.1, 0]); });
      const LG = mat('#2a1a12');
      const legSet = (n: number, xs: number[], len: number) => { for (let i = 0; i < n; i++) { const sd = i % 2 ? 1 : -1, x = xs[Math.floor(i / 2)]!; k.tube(LG, [[x, 0, sd * 0.1], [x + (x - xs[1]!) * 0.6, 0.06, sd * len * 0.6], [x + (x - xs[1]!) * 1.1, -0.06, sd * len]], 0.018); } };
      const flat = (fn: () => void) => { const g = k.group(fn, [0, 0.7, 0]); g.rotation.x = 1.3; g.scale.setScalar(1.35); return g; };
      const ant = flat(() => {
        for (const [x, r] of [[-0.42, 0.2], [0, 0.12], [0.3, 0.14]] as const) k.ball('#3a2218', r, [x, 0, 0]).scale.set(1.3, 0.8, 1);
        legSet(6, [-0.08, 0, 0.08], 0.45);
        for (const z of [-1, 1]) k.tube('#3a2218', [[0.4, 0, z * 0.05], [0.55, 0.02, z * 0.18], [0.7, 0.02, z * 0.22]], 0.012);
      });
      const spider = flat(() => {
        k.ball('#5a4030', 0.28, [-0.28, 0, 0]).scale.set(1.2, 0.8, 1); k.ball('#5a4030', 0.16, [0.12, 0, 0]).scale.set(1, 0.8, 1);
        legSet(8, [0.02, 0.1, 0.18, 0.26].map((v) => v - 0.04), 0.65);
        for (const z of [-1, 1]) k.ball('#111', 0.03, [0.26, 0.08, z * 0.05]);
      });
      const bfly = flat(() => {
        k.ball('#2a1d12', 0.05, [0, 0, 0]).scale.set(6, 1, 1);
        for (const z of [-1, 1]) { k.shape('#f07a20', [[0, 0], [0.32, z * 0.06], [0.22, z * 0.55], [-0.05, z * 0.5]], 0.015, [0, 0.03, 0], [-Math.PI / 2, 0, 0], true); k.shape('#e8a040', [[0, 0], [-0.26, z * 0.08], [-0.3, z * 0.4], [-0.05, z * 0.32]], 0.015, [0, 0.03, 0], [-Math.PI / 2, 0, 0], true); }
        legSet(6, [-0.06, 0, 0.06], 0.22);
        for (const z of [-1, 1]) k.tube('#2a1d12', [[0.28, 0, z * 0.02], [0.42, 0.02, z * 0.1], [0.52, 0.02, z * 0.16]], 0.008);
      });
      const cnt = k.text('', 0.32, [0, 2.2, 0.4]);
      const parts = k.text('', 0.24, [0, 1.86, 0.4], '#ffe7a0');
      return (p, t) => {
        const m = Math.round(p * 3);
        beeM.visible = m === 0; ant.visible = m === 1; spider.visible = m === 2; bfly.visible = m === 3;
        cnt.set(`${num(m === 2 ? 8 : 6)}টা পা`); parts.set(m === 2 ? 'শরীর দুই ভাগ, শুঁড় নেই' : 'শরীর তিন ভাগ, দুটো শুঁড়');
        beeM.rotation.y = Math.sin(t * 0.5) * 0.3; [ant, spider, bfly].forEach((g, i) => { g.rotation.z = Math.sin(t * 0.7 + i) * 0.08; });
      };
    },
  },

  'মেরুদণ্ডী': {
    ctl: 'পিঠ কতটা বাঁকাও', ends: ['সোজা', 'ধনুকের মতো'], start: 0.35,
    say: (p) => p < 0.1 ? 'মেরুদণ্ড একটা লম্বা হাড় নয়, অনেকগুলো ছোট হাড়ের সারি। এদের বলে কশেরুকা।'
      : p < 0.7 ? 'প্রতিটা কশেরুকা পাশেরটার চেয়ে একটু করে ঘোরে। সব মিলে পুরো পিঠ অনেকখানি বাঁকে।'
      : 'ধনুকের মতো বাঁকা, তবু ভেতরের সুষুম্নাকাণ্ড নিরাপদ! মস্তিষ্কের বার্তা এই পথে সারা শরীরে যায়।',
    goals: [
      { ask: 'পিঠ সবচেয়ে বেশি বাঁকাও।', at: [0.85, 1], yes: 'অনেকগুলো ছোট জোড়া মিলে বড় বাঁক তৈরি হয়। মাছ, ব্যাঙ, সাপ, পাখি, মানুষ সবার মেরুদণ্ড আছে।' },
      { ask: 'মেরুদণ্ড একদম সোজা করো।', at: [0, 0.08], yes: 'সোজা অবস্থায় দেখা যায় কশেরুকাগুলো একটার ওপর একটা সাজানো।' },
    ],
    build(k) {
      const N = 14, gap = 0.22;
      const bones = Array.from({ length: N }, () => k.group(() => {
        k.rod('#efe6d2', 0.13, 0.15, [0, 0, 0], [0, 0, Math.PI / 2]);
        k.box('#e8dcc4', 0.05, 0.2, 0.06, [0.02, 0.18, 0]);
        for (const z of [-1, 1]) k.box('#e8dcc4', 0.04, 0.05, 0.12, [0, 0.08, z * 0.12]);
      }));
      const discs = Array.from({ length: N - 1 }, () => k.mesh(new CylinderGeometry(0.11, 0.11, 0.06, 12), '#8ab0d0'));
      const cord = k.tube('#f2c040', Array.from({ length: N }, (_, i) => [i * gap - 1.4, 0.45, 0] as V3), 0.035);
      const sig = k.swarm('#ffe08a', 8, 0.045, 'ball', { emissive: '#ffb020', emissiveIntensity: 1 });
      const brain = k.ball('#e8a0a8', 0.28, [-1.75, 0.6, 0]); brain.scale.set(1, 0.8, 0.8);
      k.text('মস্তিষ্ক', 0.22, [-1.8, 1.1, 0.3], '#ffd0d8');
      k.text('সুষুম্নাকাণ্ড', 0.22, [0.6, 1.95, 0.3], '#ffe7a0');
      const tag = k.text('', 0.24, [0.3, -0.3, 0.4]);
      const pts: V3[] = [];
      return (p, t) => {
        const bend = lerp(0, 0.2, p);
        let x = -1.4, y = 0.5, a = 0; pts.length = 0;
        for (let i = 0; i < N; i++) {
          bones[i]!.position.set(x, y, 0); bones[i]!.rotation.z = a;
          pts.push([x - Math.sin(a) * 0.17, y + Math.cos(a) * 0.17, 0]);
          if (i < N - 1) { const mx = x + Math.cos(a + bend / 2) * gap / 2, my = y + Math.sin(a + bend / 2) * gap / 2; discs[i]!.position.set(mx, my, 0); discs[i]!.rotation.set(0, 0, a + bend / 2 + Math.PI / 2); }
          a += bend; x += Math.cos(a) * gap; y += Math.sin(a) * gap;
        }
        k.bend(cord, pts, 0.035);
        for (let i = 0; i < 8; i++) { const u = fr(t * 0.5 + i / 8), f = u * (N - 1), j = Math.floor(f), q = pts[j]!, r = pts[Math.min(N - 1, j + 1)]!; sig.put(i, lerp(q[0], r[0], f - j), lerp(q[1], r[1], f - j), 0.05, 1); }
        sig.done();
        tag.set(`${num(N)}টা কশেরুকা, প্রতিটা ঘুরছে ${num(Math.round(bend * 57.3))}°`);
      };
    },
  },

  'অমেরুদণ্ডী': {
    ctl: 'দেয়ালের ফুটো কত বড়', ends: ['খুব ছোট', 'বড়'], start: 0.8,
    say: (p) => p < 0.1 ? 'ফুটো অক্টোপাসের ঠোঁটের চেয়েও ছোট। শরীরের একমাত্র শক্ত অংশ ঠোঁট আটকে যাচ্ছে।'
      : p < 0.5 ? 'অক্টোপাসের হাড় নেই! নরম শরীর চেপে লম্বা করে সে ছোট্ট ফুটো দিয়েও গলে যাচ্ছে।'
      : 'বড় ফুটো দিয়ে অক্টোপাস সহজেই চলে যায়। মেরুদণ্ড নেই বলে এরা অমেরুদণ্ডী।',
    goals: [
      { ask: 'সবচেয়ে ছোট যে ফুটো দিয়ে অক্টোপাস এখনো গলে যায়, খোঁজো।', at: [0.11, 0.3], yes: 'যে ফুটোয় অক্টোপাসের শক্ত ঠোঁট ঢোকে, পুরো শরীরও সেখান দিয়ে গলে যায়।' },
      { ask: 'ফুটো এত ছোট করো, যাতে আর যেতে না পারে।', at: [0, 0.09], yes: 'ঠোঁটের চেয়ে ছোট ফুটোয় অক্টোপাস আটকে যায়।' },
    ],
    build(k) {
      k.box(SAND, 4.4, 0.1, 1.4, [0, 0.05, 0]);
      water(k, 4.4, 2.0, 1.4, [0, 0.1, 0], '#2a6a90', 0.3);
      const wallT = k.box('#8a8a96', 0.2, 1, 1.0, [0, 0, 0]), wallB = k.box('#8a8a96', 0.2, 1, 1.0, [0, 0, 0]);
      const hole = k.ring('#5a5a66', 0.1, 0.02, [0.11, 0, 0], [0, Math.PI / 2, 0]);
      const o = k.group(() => { k.model('octopusSpecimen', 1.4, [0, -0.35, 0]); });
      const beak = k.ball('#1a1a1a', 0.045, [0, 0, 0.45]);
      const tag = k.text('', 0.24, [1.6, 2.4, 0.4]);
      return (p, t) => {
        const r = lerp(0.03, 0.5, p), cy = 1.0;
        wallT.scale.y = 2.1 - (cy + r); wallT.position.set(0, cy + r + wallT.scale.y / 2, 0);
        wallB.scale.y = cy - r - 0.1; wallB.position.set(0, 0.1 + wallB.scale.y / 2, 0);
        hole.position.set(0.11, cy, 0); hole.scale.setScalar(r / 0.1);
        const can = r >= 0.08, u = fr(t * 0.12);
        let x = Math.sin(t * 0.3) * 1.5; void u; if (!can) x = Math.min(x, -0.45) + Math.sin(t * 3) * 0.02;
        const near = 1 - clamp(Math.abs(x) / 0.6), sq = can ? lerp(1, Math.max(0.12, r * 1.4), near) : 1;
        o.position.set(x, cy - 0.45 * sq, 0); o.scale.set(lerp(1, 1.8, near * (can ? 1 : 0)), sq, sq);
        beak.position.set(x + 0.05, cy, 0.05);
        tag.set(can ? 'গলে যাচ্ছে' : 'আটকে গেছে');
      };
    },
  },

  'শীতল রক্ত': {
    ctl: 'বাতাসের তাপমাত্রা', ends: ['ঠান্ডা রাত', 'গরম দুপুর'], start: 0.5,
    say: (p) => p < 0.25 ? 'ঠান্ডায় গিরগিটির শরীরও ঠান্ডা হয়ে গেছে, সে প্রায় নড়তেই পারছে না। ময়ূর কিন্তু উষ্ণ।'
      : p < 0.75 ? 'গিরগিটির শরীরের তাপ বাতাসের সঙ্গে ওঠানামা করে। এদের বলে শীতল রক্তের প্রাণী।'
      : 'গরমে গিরগিটি চনমনে, দ্রুত চলছে। ময়ূরের শরীর কিন্তু আগের মতোই, প্রায় একই তাপে।',
    goals: [
      { ask: 'গিরগিটিকে এত ঠান্ডা করো, যাতে সে প্রায় নড়তে না পারে।', at: [0, 0.15], yes: 'শীতল রক্তের প্রাণী নিজে তাপ বানাতে পারে না। ঠান্ডায় তারা ঝিমিয়ে পড়ে।' },
      { ask: 'গিরগিটিকে রোদে গরম করে চনমনে করো।', at: [0.85, 1], yes: 'তাই সরীসৃপরা রোদ পোহায়। বাইরের তাপেই এদের শরীর গরম হয়।' },
    ],
    build(k) {
      const cham = k.nofit(k.group(() => { k.model('reptileSpecimen', 2.6, [0, 0, 0]); }, [-1.4, 0, 0])); cham.scale.setScalar(3.2);
      k.box(new MeshStandardMaterial({ visible: false }), 0.6, 2.2, 0.6, [-1.4, 1.1, 0]);
      const pea = k.model('birdSpecimen', 1.5, [1.2, 0, -0.3]);
      k.text('গিরগিটি', 0.22, [-1.4, 2.75, 0.3], '#d8f0c0'); k.text('ময়ূর', 0.22, [1.2, 2.0, 0.3], '#c8f0ff');
      const t1 = thermo(k, [-0.45, 0, 0.5], 1.2), t2 = thermo(k, [2.1, 0, 0.5], 1.2);
      const air = thermo(k, [0.35, 0, 0.8], 1.0);
      k.text('বাতাস', 0.22, [0.35, 1.45, 0.9], '#ffffff');
      const v1 = k.text('', 0.24, [-0.45, 1.65, 0.6], '#ffe0c0'), v2 = k.text('', 0.24, [2.1, 1.65, 0.6], '#ffe0c0');
      const sunG = sun(k, [0, 3.0, -0.8], 0.3);
      const zz = k.text('', 0.26, [-1.3, 1.65, 0.5], '#bfe6ff');
      return (p, t) => {
        noShadow(cham); noShadow(pea);
        const T = Math.round(lerp(12, 36, p));
        air.set(T / 45); t1.set(T / 45); t2.set(41 / 45);
        v1.set(`${num(T)}°`); v2.set(`${num(41)}°`);
        sunG.scale.setScalar(lerp(0.2, 1.3, p)); sunG.visible = p > 0.2;
        cham.rotation.y = Math.sin(t * lerp(0.2, 2.5, p)) * lerp(0, 0.5, p);
        zz.set(p < 0.2 ? 'ঝিমিয়ে আছে' : p > 0.75 ? 'চনমনে' : ''); zz.visible = p < 0.2 || p > 0.75;
      };
    },
  },

  'উষ্ণ রক্ত': {
    ctl: 'বাইরের তাপমাত্রা', ends: ['কনকনে শীত', 'প্রচণ্ড গরম'], start: 0.5,
    say: (p) => p < 0.25 ? 'কনকনে শীতে শরীর কাঁপছে, গায়ে কাঁটা দিচ্ছে। কাঁপুনি পেশি নাড়িয়ে তাপ বানায়।'
      : p < 0.72 ? 'আরামের আবহাওয়া। শরীরের ভেতরের তাপ ঠিক সাঁইত্রিশ ডিগ্রির কাছে।'
      : 'প্রচণ্ড গরমে ঘাম ঝরছে। ঘাম শুকিয়ে শরীর ঠান্ডা রাখে। শরীরের তাপ তবু প্রায় সাঁইত্রিশই!',
    goals: [
      { ask: 'এত ঠান্ডা করো, যাতে শরীর কাঁপতে শুরু করে।', at: [0, 0.15], yes: 'উষ্ণ রক্তের প্রাণী কেঁপে কেঁপে নিজেই তাপ বানায়।' },
      { ask: 'এত গরম করো, যাতে ঘাম ঝরে।', at: [0.85, 1], yes: 'ঘাম শুকানোর সময় শরীরের তাপ নিয়ে যায়, তাই শরীর ঠান্ডা থাকে।' },
    ],
    build(k) {
      const kid = k.person({ shirt: '#3f8fd0', scale: 1.1 }, [-0.3, 0, 0.2]);
      const body = thermo(k, [0.9, 0, 0.5], 1.3), air = thermo(k, [-1.6, 0, 0.5], 1.3);
      k.text('শরীর', 0.22, [0.9, 1.75, 0.6], '#ffd0d0'); k.text('বাইরে', 0.22, [-1.6, 1.75, 0.6], '#ffffff');
      const v1 = k.text('', 0.24, [0.9, 2.05, 0.6], '#ffe0c0'), v2 = k.text('', 0.24, [-1.6, 2.05, 0.6], '#ffe0c0');
      const sweat = k.swarm('#bfe6fb', 14, 0.035, 'drop', { transparent: true, opacity: 0.9 });
      const bumps = k.swarm('#e8b890', 20, 0.02, 'ball');
      const snow = k.swarm('#ffffff', 30, 0.03, 'ball');
      const sunG = sun(k, [1.5, 3.0, -0.8], 0.35);
      return (p, t) => {
        const T = Math.round(lerp(2, 44, p)); air.set(T / 48); body.set(37 / 48);
        v1.set(`${num(37)}°`); v2.set(`${num(T)}°`);
        const cold = 1 - ramp(p, 0.08, 0.25), hot = ramp(p, 0.72, 0.9);
        kid.position.x = -0.3 + (cold > 0.1 ? Math.sin(t * 40) * 0.015 * cold : 0); kid.arms(cold > 0.3 ? 0.4 : 0); kid.mood(cold > 0.5 || hot > 0.5 ? -0.4 : 0.6);
        for (let i = 0; i < 14; i++) { const u = fr(t * 0.6 + i / 14); sweat.put(i, -0.3 + (hash(i) - 0.5) * 0.4, 1.55 - u * 0.9, 0.45, i / 14 < hot ? 1 : 0); }
        sweat.done();
        for (let i = 0; i < 20; i++) bumps.put(i, -0.55 + (i % 2) * 0.5 + (hash(i) - 0.5) * 0.05, 0.8 + (i / 20) * 0.4, 0.3, cold > 0.3 ? 1 : 0);
        bumps.done();
        for (let i = 0; i < 30; i++) { const u = fr(t * 0.2 + i * 0.37); snow.put(i, (hash(i) - 0.5) * 4, lerp(3, 0, u), (hash(i, 2) - 0.5) * 1.5, cold > 0.2 ? 1 : 0); }
        snow.done(); sunG.visible = hot > 0.1; sunG.scale.setScalar(Math.max(0.2, hot * 1.3));
      };
    },
  },
};
export default scenes;
