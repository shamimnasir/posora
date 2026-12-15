/** বাস্তুতন্ত্র: who eats whom, who makes food, who recycles it, and what happens when one part changes. */
import { type Group } from 'three';
import { type CategoryScenes, type Kit, clamp, lerp, ramp, pick, num, mat, glass, glow, mixc, TAU } from './kit';
import { COL, rnd, slab, tree, cloud, sun, thermo, bird, clumps, pawn, waterMat, fish } from './nature-parts';

type V3 = [number, number, number];
/** A small four-legged animal facing +x: body, head, legs, tail. */
function beast(k: Kit, pos: V3, s: number, c: string, kind: 'deer' | 'tiger' | 'cow' | 'monkey'): Group {
  return k.group((g) => {
    const L = kind === 'monkey' ? 0.2 : 0.32;
    k.box(c, 0.5, 0.22, 0.2, [0, L + 0.11, 0]);
    k.box(c, 0.18, 0.16, 0.14, [0.3, L + 0.24, 0]);
    k.box(kind === 'tiger' ? '#f2e6d0' : '#3a2a22', 0.06, 0.06, 0.1, [0.4, L + 0.2, 0]);
    for (const x of [-0.18, 0.18]) for (const z of [-0.07, 0.07]) k.rod(c, 0.03, L, [x, L / 2, z]);
    k.rod(c, 0.02, 0.28, [-0.3, L + 0.08, 0], [0, 0, kind === 'monkey' ? 0.3 : 1.0]);
    if (kind === 'tiger') for (let i = 0; i < 3; i++) k.box('#1b1d24', 0.03, 0.23, 0.21, [-0.15 + i * 0.15, L + 0.11, 0]);
    if (kind === 'deer') { k.box('#f5efe2', 0.3, 0.02, 0.005, [0, L + 0.18, 0.101]); for (const z of [-0.04, 0.04]) k.rod('#7a5a3a', 0.012, 0.18, [0.28, L + 0.4, z], [0.3, 0, -0.2]); }
    if (kind === 'cow') { for (const z of [-0.05, 0.05]) k.cone('#efe7da', 0.015, 0.08, [0.3, L + 0.34, z]); }
    g.scale.setScalar(s);
  }, pos);
}

const scenes: CategoryScenes = {
  'খাদ্যশৃঙ্খল': {
    ctl: 'মাঠে কত ঘাস', ends: ['খুব কম', 'অনেক'], start: 0.5,
    say: (p) => { const g = Math.round(p * 1000 / 50) * 50, d = Math.floor(g / 100), t = Math.floor(d / 4); return `ঘাসের শক্তি ${num(g)} ভাগ হলে হরিণ পায় মাত্র ${num(g / 10)}, বাঘ পায় ${num(g / 100)}। প্রতি ধাপে প্রায় ৯০ ভাগ শক্তি তাপ হয়ে হারায়। ${t ? `বাঘ টিকে আছে ${num(t)}টা।` : 'বাঘের খাবার নেই।'}`; },
    goals: [
      { ask: 'বনে দুটো বাঘ টিকে থাকার মতো ঘাস জন্মাও।', at: [0.8, 1], yes: 'বাঘের খাবার আসে হরিণ থেকে, হরিণের ঘাস থেকে। গোড়ায় অনেক ঘাস লাগে।' },
      { ask: 'ঘাস এত কমাও যে বাঘ আর থাকে না।', at: [0, 0.35], yes: 'গোড়ার উৎপাদক কমলে উপরের খাদক সবার আগে খাবার হারায়।' },
    ],
    build(k) {
      slab(k, 3.8, 1.6, [0, 0, 0], '#a3a066');
      sun(k, [-1.5, 2.1, -0.6], 0.24);
      const grass = clumps(k, 80, [-1.8, 0.6], [-0.7, 0.7], 0, '#5fb03a', 0.05, false);
      const deer = Array.from({ length: 6 }, (_, i) => beast(k, [-1.5 + (i % 3) * 0.6, 0, -0.35 + Math.floor(i / 3) * 0.55], 0.7, '#b07a44', 'deer'));
      const tigers = [beast(k, [0.3, 0, 0.55], 0.9, '#e8892a', 'tiger'), beast(k, [0.1, 0, -0.55], 0.9, '#e8892a', 'tiger')];
      tigers.forEach((t) => { t.rotation.y = Math.PI; });
      const bars = [k.bar('#5fb03a', 0.24, 1.4, [0.85, 0, 0.3], 'ঘাস'), k.bar('#b07a44', 0.24, 1.4, [1.35, 0, 0.3], 'হরিণ'), k.bar('#e8892a', 0.24, 1.4, [1.85, 0, 0.3], 'বাঘ')];
      return (p, t) => {
        const g = p * 1000, d = Math.floor(g / 100), tg = Math.floor(d / 4);
        grass.set(1, Math.round(p * 80)); bars[0]!.set(p); bars[1]!.set(p * 0.1 * 4); bars[2]!.set(p * 0.01 * 16);
        deer.forEach((dd, i) => { dd.visible = i < Math.ceil(d * 0.6); dd.position.y = 0; dd.rotation.y = Math.sin(t * 0.3 + i) * 0.4; });
        tigers.forEach((tt, i) => { tt.visible = i < tg; tt.position.x = (i ? 0.1 : 0.3) + Math.sin(t * 0.4 + i) * 0.12; });
      };
    },
  },

  'খাদ্যজাল': {
    ctl: 'বিলে কত ব্যাঙ', ends: ['প্রায় নেই', 'অনেক'], start: 0.4,
    say: (p) => p < 0.2 ? 'ব্যাঙ নেই! পোকা খাওয়ার কেউ নেই, তাই পোকা বেড়ে ধান খেয়ে ফেলছে। সাপ আর বকও খাবার পাচ্ছে না।'
      : p < 0.65 ? 'ব্যাঙ পোকা খায়, সাপ আর বক ব্যাঙ খায়। একটা বদলালে জালের সবাই বদলায়।'
      : 'অনেক ব্যাঙ: পোকা কম, ধান সবুজ। সাপ আর বক খাবার পাচ্ছে। জালের সব সুতো টানটান।',
    goals: [
      { ask: 'ব্যাঙ কমিয়ে দেখো পোকা আর ধানের কী হয়।', at: [0, 0.12], yes: 'ব্যাঙ না থাকলে পোকা বেড়ে যায়, ধান নষ্ট হয়, আর সাপ-বক খাবার হারায়।' },
      { ask: 'ধান সবুজ আর সাপ-বক খুশি, এমন বিল বানাও।', at: [0.75, 1], yes: 'খাদ্যজালে প্রতিটা প্রাণী অনেকের সাথে বাঁধা, তাই সবার ভারসাম্য দরকার।' },
    ],
    build(k) {
      slab(k, 3.6, 1.6, [0, 0, 0], '#7aa04e');
      k.box(waterMat('#4f95c2', 0.8), 1.2, 0.05, 0.8, [1.05, 0.02, 0.3]);
      const rice = clumps(k, 60, [-1.7, 0.3], [-0.7, 0.7], 0, COL.paddy, 0.05);
      const bugs = k.swarm('#2a2a2a', 60, 0.018, 'ball');
      const frogs = k.swarm('#5fa83a', 16, 0.05, 'ball');
      const snakes = [0, 1].map((i) => k.tube('#6b5a2a', [[0.6 + i * 0.6, 0.02, -0.55], [0.75 + i * 0.6, 0.03, -0.45], [0.65 + i * 0.6, 0.02, -0.35], [0.8 + i * 0.6, 0.03, -0.25]], 0.025));
      const heron = k.group(() => { k.ball('#f4f4f4', 0.1, [0, 0.45, 0]).scale.set(1.4, 1, 1); k.rod('#f4f4f4', 0.02, 0.22, [0.1, 0.6, 0], [0, 0, -0.4]); k.ball('#f4f4f4', 0.04, [0.16, 0.71, 0]); k.cone('#f2c230', 0.012, 0.12, [0.24, 0.71, 0], [0, 0, -1.57]); for (const z of [-0.03, 0.03]) k.rod('#2b2f3a', 0.008, 0.36, [0, 0.18, z]); }, [1.2, 0, 0.35]);
      const links = [k.rod(glow('#ffe08a', 0.5), 0.008, 1), k.rod(glow('#ffe08a', 0.5), 0.008, 1), k.rod(glow('#ffe08a', 0.5), 0.008, 1)];
      const ends: [V3, V3][] = [[[-0.7, 0.5, 0], [0.2, 0.25, 0.2]], [[0.2, 0.25, 0.2], [1.2, 0.6, 0.35]], [[0.2, 0.25, 0.2], [0.9, 0.15, -0.4]]];
      links.forEach((l, i) => { const [a, b] = ends[i]!, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz); l.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); l.scale.y = L; l.lookAt(b[0], b[1], b[2]); l.rotateX(Math.PI / 2); });
      const tags = [k.text('পোকা', 0.2, [-0.7, 0.75, 0]), k.text('ব্যাঙ', 0.2, [0.2, 0.5, 0.2]), k.text('বক', 0.2, [1.2, 0.95, 0.35]), k.text('সাপ', 0.2, [1.0, 0.35, -0.45])];
      void tags;
      return (p, t) => {
        const fr = Math.round(p * 16), bugsN = Math.round(lerp(60, 10, p)), pred = ramp(p, 0.1, 0.7);
        for (let i = 0; i < 16; i++) frogs.put(i, -0.1 + rnd(i) * 0.8, 0.04 + Math.abs(Math.sin(t * 3 + i)) * 0.04, -0.5 + rnd(i, 2) * 1.1, i < fr ? 1 : 0);
        frogs.done();
        for (let i = 0; i < 60; i++) bugs.put(i, -1.7 + rnd(i, 3) * 2 + Math.sin(t * 5 + i) * 0.05, 0.25 + rnd(i, 4) * 0.4 + Math.cos(t * 6 + i) * 0.03, -0.7 + rnd(i, 5) * 1.4, i < bugsN ? 1 : 0);
        bugs.done(); rice.m.color.copy(mixc('#c9b84a', '#4fb03a', p)); rice.set(0.6 + p * 0.6);
        snakes.forEach((s, i) => { s.visible = pred > 0.3 + i * 0.3; }); heron.visible = pred > 0.2; heron.rotation.y = Math.sin(t * 0.5) * 0.4;
      };
    },
  },

  'উৎপাদক': {
    ctl: 'পানিতে কত আলো', ends: ['অন্ধকার', 'উজ্জ্বল রোদ'], start: 0.4,
    say: (p) => p < 0.08 ? 'অন্ধকারে জলজ গাছ খাবার বানাতে পারছে না, তাই কোনো অক্সিজেনের বুদবুদ নেই।'
      : p < 0.6 ? 'আলো পেয়ে গাছ পানি আর কার্বন-ডাই-অক্সাইড দিয়ে নিজের খাবার বানাচ্ছে। বাড়তি অক্সিজেন বুদবুদ হয়ে উঠছে।'
      : 'উজ্জ্বল রোদে খাবার তৈরি সবচেয়ে দ্রুত, বুদবুদের স্রোত! গাছ নিজে খাবার বানায় বলে সে উৎপাদক, মাছ তার উপর নির্ভর করে।',
    goals: [
      { ask: 'গাছকে দিয়ে সবচেয়ে বেশি অক্সিজেন বানাও।', at: [0.8, 1], yes: 'আলো যত বেশি, সালোকসংশ্লেষণ তত দ্রুত, অক্সিজেন তত বেশি।' },
      { ask: 'অন্ধকারে গাছ কি খাবার বানায়? দেখো।', at: [0, 0.06], yes: 'আলো ছাড়া উৎপাদক খাবার বানাতে পারে না।' },
    ],
    eye: 8,
    build(k) {
      k.box('#6b4a32', 2.6, 0.08, 1.1, [0, 0.04, 0]);
      k.box(glass('#bfe6ff', 0.14), 2.4, 1.4, 1.0, [0, 0.78, 0]);
      k.box(waterMat('#5ab0d8', 0.35), 2.36, 1.2, 0.96, [0, 0.68, 0]);
      k.box('#c9b07a', 2.36, 0.1, 0.96, [0, 0.13, 0]);
      const leaves = k.swarm('#3f9f3a', 60, 0.045, 'box');
      const stems: [number, number][] = [[-0.7, 0], [-0.2, -0.2], [0.3, 0.1], [0.8, -0.1]];
      stems.forEach(([x, z], j) => { k.tube('#3f8f3a', [[x, 0.15, z], [x + 0.05, 0.5, z], [x - 0.05, 0.85, z], [x + 0.04, 1.15, z]], 0.015); for (let i = 0; i < 15; i++) leaves.put(j * 15 + i, x + Math.sin(i * 2) * 0.07, 0.25 + i * 0.06, z + Math.cos(i * 2) * 0.05, 1); });
      leaves.done();
      const bubbles = k.swarm('#ffffff', 70, 0.022, 'ball', { transparent: true, opacity: 0.85 });
      const fishes = [fish(k, [0, 0.7, 0.2], 0.8, '#ff8a3c'), fish(k, [0.5, 0.5, -0.2], 0.7, '#ffd84a')];
      const lamp = k.group(() => { k.cone('#4a5568', 0.3, 0.2, [0, 0.1, 0]); }, [0, 2.05, 0]); void lamp;
      const bulb = k.ball(glow('#fff3b0'), 0.12, [0, 1.95, 0]); const beam = k.cone(glow('#fff3b0', 0.15), 0.9, 0.5, [0, 1.65, 0]);
      const o2 = k.text('অক্সিজেন', 0.22, [1.5, 1.2, 0.3]);
      return (p, t) => {
        bulb.visible = p > 0.03; beam.visible = p > 0.03; bulb.scale.setScalar(0.5 + p); (beam.material as unknown as { opacity: number }).opacity = p * 0.35;
        const n = Math.round(p * 70);
        for (let i = 0; i < 70; i++) { const j = i % 4, [x, z] = stems[j]!, u = (t * (0.4 + p * 0.6) + rnd(i)) % 1; bubbles.put(i, x + Math.sin(i) * 0.06, 0.3 + rnd(i, 2) * 0.7 + u * 0.6, z + 0.05, i < n && 0.3 + rnd(i, 2) * 0.7 + u * 0.6 < 1.27 ? 1 : 0); }
        bubbles.done(); o2.visible = p > 0.5;
        fishes.forEach((f, i) => { const a = t * 0.4 + i * 3; f.position.set(Math.cos(a) * 0.8, 0.5 + i * 0.25, Math.sin(a) * 0.25); f.rotation.y = -a - Math.PI / 2; });
      };
    },
  },

  'খাদক': {
    ctl: 'কোন ধরনের খাদক', ends: ['তৃণভোজী', 'সর্বভুক'], start: 0, steps: 3,
    say: (p) => pick(p, [
      'তৃণভোজী: গরু শুধু ঘাস-পাতা খায়। চ্যাপ্টা চওড়া দাঁতে ঘাস পিষে।',
      'মাংসাশী: বাঘ অন্য প্রাণী শিকার করে খায়। লম্বা ধারালো দাঁতে মাংস ছেঁড়ে।',
      'সর্বভুক: মানুষ ভাত, শাক আবার মাছ-মাংসও খায়। আমাদের দাঁতে চ্যাপ্টা আর ধারালো দুই রকমই আছে।',
    ]),
    goals: [
      { ask: 'ধারালো শ্বদন্তওয়ালা খাদক কে? খুঁজে বের করো।', at: [0.45, 0.55], yes: 'মাংসাশীর লম্বা ধারালো দাঁত মাংস ছেঁড়ার জন্য।' },
      { ask: 'যে গাছপালা আর প্রাণী দুটোই খায়, তাকে দেখাও।', at: [0.95, 1], yes: 'সর্বভুকের দাঁতে পেষার আর ছেঁড়ার দুই ধরনের দাঁতই থাকে।' },
    ],
    build(k) {
      slab(k, 3.6, 1.4, [0, 0, 0], '#8fbf55');
      const cow = beast(k, [-0.9, 0, 0], 1.3, '#efe7da', 'cow'); const tiger = beast(k, [-0.9, 0, 0], 1.3, '#e8892a', 'tiger');
      const kid = k.person({ shirt: '#3f8fd0', scale: 0.62 }, [-0.9, 0, 0]);
      const grass = clumps(k, 20, [-0.4, 0.0], [-0.3, 0.3], 0, '#5fb03a', 0.06, false);
      const meat = k.group(() => { k.ball('#c0473a', 0.12, [0, 0.08, 0]).scale.set(1.4, 0.7, 1); k.rod('#f4f0e6', 0.02, 0.2, [0.12, 0.1, 0], [0, 0, 1.57]); }, [-0.15, 0, 0.1]);
      const plate = k.group(() => { k.disc(mat('#f4f4f4'), 0.2, [0, 0.12, 0]); k.ball('#ffffff', 0.08, [-0.05, 0.16, 0]).scale.y = 0.6; k.ball('#3f9f3a', 0.05, [0.08, 0.15, 0.04]); k.box('#c9a15a', 0.12, 0.03, 0.05, [0.06, 0.15, -0.07]); }, [-0.3, 0.3, 0.2]);
      const teeth = k.group(() => { k.box('#e88a8a', 1.1, 0.1, 0.12, [0, 0, 0]); }, [0.95, 1.0, 0.1]);
      const T: ReturnType<typeof k.box>[] = []; for (let i = 0; i < 7; i++) T.push(k.box('#fbf7ee', 0.12, 0.12, 0.1, [0.5 + i * 0.15, 0.89, 0.12]));
      const fangs = [0, 1].map((i) => k.cone('#fbf7ee', 0.06, 0.28, [0.65 + i * 0.6, 0.79, 0.12], [Math.PI, 0, 0]));
      void teeth; const tag = k.text('', 0.26, [0.95, 1.35, 0.1]);
      return (p, t) => {
        const m = Math.round(p * 2);
        cow.visible = m === 0; tiger.visible = m === 1; kid.visible = m === 2; grass.sw.mesh.visible = m === 0; meat.visible = m === 1; plate.visible = m === 2;
        if (m === 0) cow.rotation.z = Math.sin(t * 2) * 0.02; if (m === 1) tiger.position.y = Math.abs(Math.sin(t * 2)) * 0.01;
        if (m === 2) kid.arms(1.2 + Math.sin(t * 2) * 0.1, 0.2);
        T.forEach((tt, i) => { const sharp = m === 1 ? 1 : m === 2 ? (i === 1 || i === 5 ? 0.6 : 0) : 0; tt.scale.set(1, 1 - sharp * 0.3, 1); });
        fangs.forEach((f) => { f.visible = m > 0; f.scale.setScalar(m === 1 ? 1 : 0.5); });
        tag.set(['চ্যাপ্টা দাঁত', 'ধারালো দাঁত', 'দুই রকম দাঁত'][m]!);
      };
    },
  },

  'বিয়োজক': {
    ctl: 'কত সপ্তাহ গেল', ends: ['আজ পড়ল', 'এক বছর পরে'], start: 0.05,
    say: (p) => p < 0.2 ? 'মরা গাছের গুঁড়ি আর ঝরা পাতা মাটিতে পড়ল। খালি চোখে দেখা যায় না এমন ব্যাকটেরিয়া কাজ শুরু করেছে।'
      : p < 0.6 ? 'ছত্রাক, মানে ব্যাঙের ছাতা গজিয়েছে, কেঁচো পাতা টানছে। এরা মরা জিনিস ভেঙে খাচ্ছে।'
      : 'গুঁড়ি আর পাতা মিশে গেছে কালো উর্বর মাটিতে। সেই পুষ্টিতে নতুন চারা গজাল। বিয়োজক না থাকলে পৃথিবী মরা জিনিসে ভরে যেত।',
    goals: [
      { ask: 'সব মিশে মাটি হোক, নতুন চারা গজাক।', at: [0.85, 1], yes: 'বিয়োজক মরা জিনিসের পুষ্টি মাটিতে ফেরত দেয়, নতুন গাছ তা আবার কাজে লাগায়।' },
      { ask: 'ব্যাঙের ছাতা যখন সবচেয়ে বেশি, সেই সময়টা খোঁজো।', at: [0.35, 0.6], yes: 'ছত্রাক ভেজা মরা কাঠ থেকে খাবার নেয়, আর তাকে পচিয়ে নরম করে।' },
    ],
    build(k) {
      const soil = slab(k, 3.4, 1.4, [0, 0, 0], '#8a7048');
      const log = k.rod(mat('#7a5a3a', { flatShading: true }), 0.18, 1.6, [-0.2, 0.15, 0], [0, 0, Math.PI / 2]);
      const rings = k.disc(mat('#c9a06a'), 0.18, [0.61, 0.15, 0], [0, 0, Math.PI / 2]);
      const leaves = k.swarm('#c98a3a', 40, 0.05, 'box');
      for (let i = 0; i < 40; i++) leaves.tint(i, ['#c98a3a', '#a65a2a', '#d9b04a'][i % 3]!);
      const shrooms: Group[] = []; for (let i = 0; i < 7; i++) shrooms.push(k.group(() => { k.rod('#f4efe2', 0.02, 0.1, [0, 0.05, 0]); k.ball('#d97a4a', 0.06, [0, 0.11, 0]).scale.y = 0.5; }, [-0.8 + i * 0.22, 0.28, 0.12 * Math.sin(i * 2)]));
      const worms = [0, 1, 2].map((i) => k.tube('#d47a7a', [[0.7 + i * 0.25, 0.03, 0.4], [0.78 + i * 0.25, 0.05, 0.45], [0.86 + i * 0.25, 0.03, 0.4]], 0.018));
      const sap = k.group(() => { k.rod('#6b8a3a', 0.015, 0.3, [0, 0.15, 0]); k.ball('#5fb03a', 0.07, [0.05, 0.3, 0]).scale.set(1.3, 0.5, 1); k.ball('#5fb03a', 0.07, [-0.05, 0.25, 0]).scale.set(1.3, 0.5, 1); }, [-0.2, 0, 0.1]);
      const germs = k.swarm('#bfe6ff', 20, 0.015, 'ball');
      const tag = k.text('', 0.24, [1.3, 1.0, 0]);
      return (p, t) => {
        const rot = ramp(p, 0.1, 0.9); log.scale.set(1 - rot * 0.85, 1, 1 - rot * 0.85); log.scale.y = 1 - rot * 0.7; log.position.y = 0.15 * (1 - rot * 0.85); rings.visible = rot < 0.6;
        (log.material as unknown as { color: { copy(c: unknown): void } }).color.copy(mixc('#7a5a3a', '#3d2a1c', rot));
        for (let i = 0; i < 40; i++) leaves.put(i, -1.5 + rnd(i) * 3, 0.02, -0.6 + rnd(i, 2) * 1.2, rnd(i, 3) < 1 - ramp(p, 0.15, 0.8) ? 1 : 0);
        leaves.done();
        const sh = Math.sin(clamp(ramp(p, 0.2, 0.85)) * Math.PI); shrooms.forEach((s, i) => { const v = sh * (rnd(i, 4) * 0.5 + 0.7); s.scale.setScalar(Math.max(0.01, v)); s.visible = v > 0.05; s.position.y = 0.3 * (1 - rot * 0.85); });
        worms.forEach((w, i) => { w.visible = p > 0.25 && p < 0.95; w.position.x = Math.sin(t * 0.5 + i) * 0.1; });
        for (let i = 0; i < 20; i++) germs.put(i, -0.9 + rnd(i, 5) * 1.4, 0.2 + Math.sin(t * 2 + i) * 0.04, 0.2, p < 0.9 ? 1 : 0);
        germs.done();
        soil.color.copy(mixc('#8a7048', '#3d2a1c', ramp(p, 0.4, 1)));
        const g = ramp(p, 0.8, 1); sap.visible = g > 0.02; sap.scale.setScalar(Math.max(0.01, g) * 1.4);
        tag.set(`${num(Math.round(p * 52))} সপ্তাহ`);
      };
    },
  },

  'আবাসস্থল': {
    ctl: 'কত গাছ কাটা হলো', ends: ['একটাও না', 'প্রায় সব'], start: 0.3,
    say: (p) => p < 0.12 ? 'ঘন বন: পাখির বাসা, বানরের ডাল, হরিণের ছায়া। সবার খাবার আর আশ্রয় এখানেই।'
      : p < 0.6 ? 'গাছ কাটায় বাসা আর খাবার কমছে। কিছু প্রাণী অন্য জায়গা খুঁজতে চলে যাচ্ছে।'
      : 'বন প্রায় নেই। পাখি, বানর, হরিণ ঘর হারিয়ে চলে গেছে। আবাসস্থল হারানোই বন্যপ্রাণী কমার বড় কারণ।',
    goals: [
      { ask: 'সব প্রাণী যার যার ঘরে থাকুক, এমন বন রাখো।', at: [0, 0.1], yes: 'প্রতিটা প্রাণীর খাবার, পানি আর আশ্রয় তার আবাসস্থলে।' },
      { ask: 'গাছ কাটলে প্রাণীরা কোথায় যায়? প্রায় সব কেটে দেখো।', at: [0.8, 1], yes: 'আশ্রয় আর খাবার না থাকলে প্রাণীরা চলে যায় বা টিকতে পারে না।' },
    ],
    build(k) {
      slab(k, 3.6, 1.6, [0, 0, 0], '#6f9a4a');
      const spots: [number, number][] = []; for (let i = 0; i < 12; i++) spots.push([-1.5 + (i % 6) * 0.6 + (Math.floor(i / 6) ? 0.3 : 0), -0.45 + Math.floor(i / 6) * 0.6]);
      const trees = spots.map(([x, z]) => tree(k, [x, 0, z], 0.85, '#2f7a35'));
      const stumps = spots.map(([x, z]) => k.rod('#8a6a4a', 0.07, 0.08, [x, 0.04, z]));
      const birds = Array.from({ length: 5 }, (_, i) => bird(k, [0, 0, 0], 0.7, '#3a3f4a'));
      const deer = [beast(k, [-0.6, 0, 0.6], 0.7, '#b07a44', 'deer'), beast(k, [0.4, 0, 0.55], 0.6, '#b07a44', 'deer')];
      const monkey = beast(k, [0.3, 0.75, -0.45], 0.5, '#8a6a4a', 'monkey');
      const truck = k.group(() => { k.box('#e5484d', 0.4, 0.2, 0.22, [0, 0.18, 0]); k.box('#8a6a4a', 0.5, 0.12, 0.22, [-0.45, 0.2, 0]); }, [1.5, 0, 0.6]);
      return (p, t) => {
        const cut = Math.round(p * 12);
        trees.forEach((tr, i) => { const gone = ((i * 5) % 12) < cut; tr.visible = !gone; stumps[i]!.visible = gone; });
        const stay = 1 - ramp(p, 0.1, 0.8);
        birds.forEach((b, i) => { const leave = rnd(i) > stay; const a = t * 0.8 + i; b.position.set(leave ? 1.8 + i * 0.1 + (t % 3) * 0.2 : spots[i * 2]![0] + Math.cos(a) * 0.2, leave ? 1.6 + i * 0.05 : 1.0 + Math.sin(a * 2) * 0.05, leave ? -0.4 : spots[i * 2]![1]); b.visible = !leave || p < 0.95; });
        deer.forEach((d, i) => { const leave = rnd(i, 3) > stay; d.position.x = leave ? 1.6 + i * 0.25 : (i ? 0.4 : -0.6); d.visible = !leave || i === 0 && p < 0.9; d.rotation.y = leave ? 0 : Math.sin(t * 0.3 + i) * 0.5; });
        monkey.visible = p < 0.45; monkey.position.y = 0.75 + Math.abs(Math.sin(t * 2)) * 0.03;
        truck.visible = p > 0.15;
      };
    },
  },

  'অভিযোজন': {
    ctl: 'কত প্রজন্ম পার হলো', ends: ['শুরু', '৫০ প্রজন্ম'], start: 0.4,
    say: (p) => { const g = Math.round(p * 50); return g < 3 ? 'শুরুতে গুবরে পোকাদের কেউ হালকা, কেউ গাছের ছালের মতো গাঢ়। পাখি হালকাগুলো সহজে দেখে খেয়ে ফেলে।' : g < 30 ? `${num(g)} প্রজন্ম পরে: বেঁচে যাওয়া গাঢ় পোকাদের বাচ্চারাও গাঢ়। তাই গাঢ় পোকা বাড়ছে।` : `${num(g)} প্রজন্ম পরে প্রায় সবাই ছালের রঙে মিশে আছে। অনেক প্রজন্মে ধীরে ধীরে এমন খাপ খাওয়াই অভিযোজন।`; },
    goals: [
      { ask: 'প্রায় সব পোকা ছালের রঙে লুকিয়ে যাক।', at: [0.85, 1], yes: 'যে রং বাঁচতে সাহায্য করে, সেই রঙের পোকাই বেশি বাচ্চা রেখে যায়।' },
      { ask: 'শুরুর মেশানো রঙের দলটা দেখো।', at: [0, 0.05], yes: 'একই প্রজাতিতেও সবাই একটু আলাদা হয়, সেখান থেকেই বাছাই শুরু।' },
    ],
    build(k) {
      slab(k, 3.4, 1.4, [0, 0, 0], '#7a9a4a');
      k.taper(mat('#4a3426', { flatShading: true }), 0.45, 0.55, 2.0, [0, 1.0, -0.2]);
      k.ico(mat('#2f6a32', { flatShading: true }), 0.7, [0, 2.2, -0.2], 1);
      const N = 30, bugs = k.swarm('#e6d6a6', N, 0.045, 'ball');
      const pos: V3[] = []; for (let i = 0; i < N; i++) { const a = -0.9 + rnd(i) * 1.8, y = 0.25 + rnd(i, 2) * 1.6; const r = lerp(0.55, 0.45, y / 2); pos.push([Math.sin(a) * r, y, -0.2 + Math.cos(a) * r]); }
      const hunter = bird(k, [0.9, 1.4, 0.3], 1.4, '#3a3f4a');
      const tag = k.text('', 0.26, [1.3, 1.9, 0]);
      const pie = [k.bar('#e6d6a6', 0.22, 1.2, [1.05, 0, 0.3], 'হালকা'), k.bar('#4a3426', 0.22, 1.2, [1.6, 0, 0.3], 'গাঢ়')];
      return (p, t) => {
        const dark = lerp(0.5, 0.96, ramp(p, 0, 0.9));
        for (let i = 0; i < N; i++) { const q = pos[i]!; bugs.put(i, q[0], q[1] + Math.sin(t + i) * 0.005, q[2], 1); bugs.tint(i, rnd(i, 7) < dark ? '#4e3828' : '#e6d6a6'); }
        bugs.done(); pie[0]!.set(1 - dark); pie[1]!.set(dark);
        hunter.position.set(0.9 + Math.cos(t) * 0.3, 1.4 + Math.sin(t * 2) * 0.1, 0.4); tag.set(`${num(Math.round(p * 50))} প্রজন্ম`);
      };
    },
  },

  'পরিযায়ী পাখি': {
    ctl: 'বছরের কোন সময়', ends: ['বৈশাখ', 'চৈত্র'], start: 0.1, eye: 34,
    say: (p) => { const m = p * 12; return m < 2 ? 'বসন্ত শেষে পাখিরা উত্তরে ফিরছে, হিমালয় পেরিয়ে সাইবেরিয়ার দিকে।' : m < 5.5 ? 'গ্রীষ্মে সাইবেরিয়ার বরফ গলে খাবার প্রচুর। পাখিরা সেখানে বাসা বেঁধে ডিম পাড়ে।' : m < 7 ? 'শীত আসছে, সাইবেরিয়া জমে যাবে। পাখিরা হাজার কিলোমিটার উড়ে দক্ষিণে আসছে।' : m < 10.5 ? 'শীতে সাইবেরিয়া বরফে ঢাকা, তাই পাখিরা বাংলাদেশের হাওর-বাঁওড়ে। এখানে পানি আর খাবার আছে।' : 'শীত ফুরোচ্ছে, পাখিরা আবার উত্তরে ফেরার জন্য তৈরি।'; },
    goals: [
      { ask: 'যে সময় পাখিরা বাংলাদেশের হাওরে থাকে, সেটা খোঁজো।', at: [0.6, 0.85], yes: 'শীতে উত্তরের দেশ বরফে ঢাকে, খাবার মেলে না। তাই পাখিরা উষ্ণ দক্ষিণে আসে।' },
      { ask: 'যখন পাখিরা উত্তরে ডিম পাড়ে, সেই সময়টা দেখো।', at: [0.2, 0.42], yes: 'উত্তরের ছোট গ্রীষ্মে প্রচুর পোকা আর লম্বা দিন, বাচ্চা বড় করার জন্য আদর্শ।' },
    ],
    build(k) {
      slab(k, 3.2, 1.4, [0, 0, 0.95], '#8fbf55'); k.box(waterMat('#4f95c2', 0.85), 1.8, 0.05, 0.8, [0.3, 0.02, 1.0]);
      const north = slab(k, 3.2, 1.0, [0, 0, -1.25], '#8fae7a', '#8b7a6a');
      const snow = k.box(mat('#f4f7fb'), 3.22, 0.05, 1.02, [0, 0.025, -1.25]);
      for (let i = 0; i < 6; i++) k.cone(mat('#9aa0aa', { flatShading: true }), 0.35, 0.8, [-1.25 + i * 0.5, 0, -0.1]);
      for (let i = 0; i < 6; i++) k.cone(mat('#f6f9ff'), 0.14, 0.3, [-1.25 + i * 0.5, 0.65, -0.1]);
      k.text('সাইবেরিয়া', 0.22, [0.7, 0.5, -1.35], '#e6eaf2'); k.text('বাংলাদেশ', 0.22, [-0.7, 0.4, 1.3], '#d6ffcf');
      const flock = Array.from({ length: 9 }, () => bird(k, [0, 0, 0], 1.4, '#f4f4f4'));
      const nests = k.swarm('#8a6a4a', 3, 0.07, 'ball'); for (let i = 0; i < 3; i++) nests.put(i, -0.5 + i * 0.4, 0.04, -1.2, 1); nests.done();
      const tag = k.text('', 0.26, [0, 1.6, 0]);
      const M = ['বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন', 'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন', 'চৈত্র'];
      return (p, t) => {
        const m = p * 12, where = m < 2 ? lerp(0, 1, m / 2) : m < 5.5 ? 1 : m < 7 ? lerp(1, 0, (m - 5.5) / 1.5) : m < 10.5 ? 0 : lerp(0, 0.15, (m - 10.5) / 1.5);
        const z = lerp(0.95, -1.2, where), fly = where > 0.03 && where < 0.97, y = fly ? 1.1 + Math.sin(where * Math.PI) * 0.4 : 0.15;
        flock.forEach((b, i) => { const row = Math.floor((i + 1) / 2), side = i % 2 ? 1 : -1; b.position.set(side * row * 0.2 + (fly ? 0 : (rnd(i) - 0.5) * 1.2), y + Math.sin(t * 6 + i) * 0.02, z + row * 0.1 * (where > 0.5 ? 1 : -1) + (fly ? 0 : (rnd(i, 2) - 0.5) * 0.4)); });
        const winter = m >= 6.5 || m < 1; snow.visible = winter; north.color.copy(mixc('#8fae7a', '#c9d2dc', winter ? 1 : 0));
        nests.mesh.visible = m >= 2.5 && m < 5.5; tag.set(M[Math.min(11, Math.floor(m))]!);
      };
    },
  },

  'প্রবাল': {
    ctl: 'সাগরের পানি কত গরম', ends: ['২৬ ডিগ্রি', '৩২ ডিগ্রি'], start: 0.4, eye: 10,
    say: (p) => { const c = Math.round(lerp(26, 32, p) * 10) / 10; return c < 29.5 ? `পানি ${num(c)} ডিগ্রি। প্রবালের ভেতরে থাকা ক্ষুদে শৈবাল খাবার বানায় আর রং দেয়। প্রাচীরে মাছের মেলা।` : c < 30.5 ? `পানি ${num(c)} ডিগ্রি, বেশি গরম। প্রবাল চাপে পড়ে শৈবালদের বের করে দিচ্ছে, রং ফিকে হচ্ছে।` : `পানি ${num(c)} ডিগ্রি! শৈবাল চলে গেছে, প্রবাল সাদা হয়ে গেছে: এর নাম ব্লিচিং। বেশি দিন চললে প্রবাল না খেয়ে মরে যায়।`; },
    goals: [
      { ask: 'কতটা গরমে প্রবাল সাদা হয়ে যায়? খুঁজে দেখো।', at: [0.8, 1], yes: 'পানি স্বাভাবিকের চেয়ে কয়েক ডিগ্রি গরম হলেই প্রবাল তার রঙিন শৈবাল হারায়।' },
      { ask: 'রঙিন সুস্থ প্রবাল আর মাছে ভরা প্রাচীর রাখো।', at: [0, 0.35], yes: 'স্বাভাবিক তাপে শৈবাল আর প্রবাল একসাথে বাঁচে, একে অপরকে সাহায্য করে।' },
    ],
    build(k) {
      k.box('#e8dcb5', 3.4, 0.1, 1.4, [0, -0.05, 0]);
      k.box(waterMat('#2fa5c8', 0.25), 3.4, 1.8, 1.4, [0, 0.9, 0]);
      const cols = ['#ff7a8a', '#ffb35c', '#b77aff', '#4fd1c5', '#ff9ad0'];
      const corals: { m: { color: { copy(c: unknown): void } }; c: string }[] = [];
      for (let i = 0; i < 9; i++) {
        const x = -1.3 + (i % 5) * 0.65, z = -0.35 + Math.floor(i / 5) * 0.6, c = cols[i % 5]!, m = mat(c, { roughness: 0.7 });
        k.group(() => { if (i % 3 === 0) { k.ball(m, 0.25, [0, 0.15, 0]).scale.y = 0.7; } else { for (let j = 0; j < 5; j++) { const a = j / 5 * TAU; k.rod(m, 0.03, 0.4, [Math.cos(a) * 0.08, 0.2, Math.sin(a) * 0.08], [Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4]); k.ball(m, 0.04, [Math.cos(a) * 0.16, 0.4, Math.sin(a) * 0.16]); } } }, [x, 0, z]);
        corals.push({ m: m as unknown as { color: { copy(c: unknown): void } }, c });
      }
      const algae = k.swarm('#c9a33a', 40, 0.015, 'ball');
      const fishes = Array.from({ length: 6 }, (_, i) => fish(k, [0, 0.8, 0], 0.8, ['#ffd84a', '#ff8a3c', '#4fa8ff'][i % 3]!));
      const th = thermo(k, [1.55, 0, 0.5], 1.2); const temp = k.text('', 0.24, [1.55, 1.45, 0.5]);
      sun(k, [-1.3, 2.3, -0.5], 0.22);
      return (p, t) => {
        const bl = ramp(p, 0.55, 0.85); corals.forEach((c) => c.m.color.copy(mixc(c.c, '#f6f6f2', bl)));
        for (let i = 0; i < 40; i++) { const u = (t * 0.3 + rnd(i)) % 1; algae.put(i, -1.4 + rnd(i, 2) * 2.8, 0.3 + u * 1.2 * bl, -0.4 + rnd(i, 3) * 0.8, bl > 0.05 && bl < 0.98 ? 1 - u : 0); }
        algae.done();
        const stay = 1 - ramp(p, 0.6, 1);
        fishes.forEach((f, i) => { const a = t * (0.3 + i * 0.05) + i; f.visible = rnd(i, 4) < stay + 0.1; f.position.set(Math.cos(a) * 1.2, 0.5 + i * 0.12, Math.sin(a) * 0.4); f.rotation.y = -a - Math.PI / 2; });
        th.set(0.3 + p * 0.6); temp.set(`${num(Math.round(lerp(26, 32, p)))}°`);
      };
    },
  },
};
export default scenes;
void cloud; void pawn; void num; void glow;
