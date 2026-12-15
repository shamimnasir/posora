/** গাছের অংশ: nine experiments, one for each part of a plant. */
import { CylinderGeometry, Color, type Mesh, type Group } from 'three';
import { type CategoryScenes, type Swarm, clamp, lerp, ramp, pick, num, mat, glass, glow, TAU } from './kit';
import { LEAF, LEAF_D, LEAF_L, BARK, BARK_D, WATER, soil, leaf, leafPts, crown, bee, flap, bird, bunch, boxGeo } from './life-parts';

/** Which leaf the vein experiment shows: 0 mango (net veins), 1 rice (parallel). */
let veinKind = 0;

const scenes: CategoryScenes = {
  'মূল': {
    ctl: 'চারার বয়স', ends: ['কয়েক দিন', 'কয়েক মাস'], start: 0.1, tap: 'দমকা বাতাস দাও',
    say: (p) => p < 0.3 ? 'কচি চারার মূল এখনো ছোট। দমকা বাতাসে গাছ হেলে পড়ে, দূরের পানিও পায় না।'
      : p < 0.62 ? 'প্রধান মূল নিচে নামছে, পাশে শাখামূল ছড়াচ্ছে। সূক্ষ্ম মূলরোম মাটি থেকে পানি টানছে।'
      : 'গভীর আর ছড়ানো মূল গাছকে মাটিতে শক্ত করে ধরে রাখে, অনেক নিচের পানিও টেনে আনে।',
    goals: [
      { ask: 'দমকা বাতাসেও চারা যেন না হেলে। মূল কতটা বাড়াতে হবে?', at: [0.62, 1], yes: 'লম্বা আর ছড়ানো মূল মাটি আঁকড়ে ধরে, তাই বাতাস গাছকে ওপড়াতে পারে না।' },
      { ask: 'এবার এমন কচি চারা দেখাও, যার মূল নিচের পানি ছুঁতেই পারে না।', at: [0, 0.28], yes: 'ছোট মূল কেবল ওপরের মাটির পানি পায়। তাই কচি চারায় বারবার পানি দিতে হয়।' },
    ],
    build(k) {
      const top = 1.3, s = soil(k, 3.4, top, 0.7), z = s.front;
      const drops = k.swarm(WATER, 24, 0.05, 'ball', { emissive: '#1f6fae', emissiveIntensity: 0.3 });
      const fr = (v: number) => v - Math.floor(v), spot = Array.from({ length: 24 }, (_, i) => [(fr(Math.sin(i * 12.99) * 437.5) - 0.5) * 3, 0.12 + fr(Math.sin(i * 78.23) * 291.7) * (top - 0.3)] as const);
      const laterals: Group[] = [];
      const depth = [0.18, 0.3, 0.44, 0.58, 0.72, 0.86, 1.0];
      let taproot: Group, shoot: Group;
      const plant = k.group(() => {
        shoot = k.group(() => {
          k.rod(LEAF_D, 0.045, 1.2, [0, 0.6, 0]);
          leaf(k, LEAF, 0.6, [0, 0.62, 0.01], [0, 0, -0.95]); leaf(k, LEAF, 0.6, [0, 0.88, 0.01], [0, 0, 0.95]); leaf(k, LEAF_L, 0.5, [0, 1.15, 0.01], [0, 0, 0.12]);
        });
        taproot = k.group(() => { k.taper('#eadbb6', 0.05, 0.008, 1, [0, -0.5, 0]); });
        depth.forEach((d, i) => {
          const side = i % 2 ? 1 : -1, len = 0.55 + (i % 3) * 0.12;
          laterals.push(k.group(() => {
            k.tube('#e3d0a6', [[0, 0, 0], [side * len * 0.4, -len * 0.12, 0], [side * len, -len * 0.32, 0]], 0.018);
            for (let j = 1; j <= 5; j++) { const f = j / 6; k.rod('#fff4dc', 0.005, 0.09, [side * len * f, -len * 0.32 * f * f - 0.03, 0], [0, 0, side * 0.5 + (j % 2 ? 0.9 : -0.9)]); }
          }, [0, -d, 0]));
        });
      }, [0, top, z]);
      const hair = k.text('মূলরোম', 0.22, [-1.15, 0.85, z + 0.05], '#fff4dc'), wet = k.text('পানি', 0.22, [1.35, 0.3, z + 0.05], '#bfe6ff');
      let kick = 0;
      return {
        update(p, t, dt) {
          const L = lerp(0.12, 1.12, p), spread = 0.25 + L * 0.95;
          taproot.scale.y = L;
          laterals.forEach((g, i) => { const gr = ramp(L, depth[i]!, depth[i]! + 0.32); g.scale.setScalar(Math.max(0.001, gr)); g.visible = gr > 0.01; });
          hair.visible = L > 0.5;
          kick = Math.max(0, kick - dt * 0.6);
          const gust = Math.pow(Math.max(0, Math.sin(t * 1.3)), 6) * 0.7 + kick, hold = ramp(p, 0.08, 0.6);
          const tip = gust * (1 - hold) * 0.95;
          plant.rotation.z = -tip; plant.position.y = top + tip * 0.18; shoot.rotation.z = -gust * 0.22;
          for (let i = 0; i < 24; i++) {
            const [x0, y0] = spot[i]!, reach = top - y0 < L + 0.05 && Math.abs(x0) < spread;
            if (!reach) { drops.put(i, x0, y0, z, 0.8 + Math.sin(t * 2 + i) * 0.08); continue; }
            const u = (t * 0.32 + i * 0.137) % 1;
            const x = u < 0.5 ? lerp(x0, 0, u * 2) : 0, y = u < 0.5 ? y0 : lerp(y0, top + 0.3, (u - 0.5) * 2);
            drops.put(i, x, y, z + 0.02, u > 0.85 ? (1 - u) * 6 : 1);
          }
          drops.done(); wet.visible = true;
        },
        poke() { kick = 0.9; },
      };
    },
  },

  'কাণ্ড': {
    ctl: 'গাছের বয়স', ends: ['এক বছর', 'পনেরো বছর'], start: 0.1,
    say: (p) => { const y = 1 + Math.round(p * 14); return y < 3 ? `${num(y)} বছরের কচি কাণ্ড, বলয়ও ${num(y)}টা। ভেতরের সরু নল দিয়ে পানি ওপরে ওঠে।` : y < 10 ? `প্রতি বছর কাণ্ডে একটা নতুন স্তর জমে। ${num(y)}টা বলয় মানে গাছের বয়স ${num(y)} বছর।` : `${num(y)}টা বলয়! কোনো বলয় চওড়া, কোনোটা সরু: যে বছর বৃষ্টি বেশি, সে বছর গাছ বেশি বাড়ে।`; },
    goals: [
      { ask: 'পাঁচ বছর বয়সী গাছের কাণ্ড কেমন? বলয় গুনে বানাও।', at: [0.25, 0.32], yes: 'পাঁচটা বলয়, পাঁচ বছর। প্রতি বছরে একটা করে বলয় জমে।' },
      { ask: 'এবার বারোটা বলয়ের কাণ্ড বানাও। গাছটার বয়স কত?', at: [0.75, 0.82], yes: 'বারোটা বলয় মানে বারো বছর। কাঠ কাটলে বলয় গুনেই বয়স বলা যায়।' },
    ],
    build(k) {
      const W = Array.from({ length: 15 }, (_, i) => 0.042 + 0.03 * (0.5 + 0.5 * Math.sin(i * 2.3 + 1)));
      const R = (y: number) => W.slice(0, y).reduce((a, b) => a + b, 0.035);
      const rings: Mesh[][] = [];
      let bark: Mesh;
      const disk = k.group(() => {
        k.disc('#9a6428', 0.035, [0, 0, 0.012], [0, 0, 0]);
        let r = 0.035;
        for (let i = 0; i < 15; i++) {
          const w = W[i]!;
          rings.push([k.annulus('#e6bd80', r, r + w * 0.78, [0, 0, 0]), k.annulus('#a8692e', r + w * 0.78, r + w, [0, 0, 0.002])]);
          r += w;
        }
        bark = k.annulus(BARK_D, 1, 1.13, [0, 0, 0.004]);
      }, [1.1, 1.25, 0]);
      const trunk = k.mesh(new CylinderGeometry(1, 1.15, 1, 24), BARK, [-1.1, 0.5, 0]);
      const top = k.group(() => { crown(k, LEAF, 0.55); }, [-1.1, 1, 0]);
      const sap = k.swarm(WATER, 10, 0.035, 'ball', { emissive: '#1f6fae', emissiveIntensity: 0.5 });
      const tag = k.text('', 0.28, [1.1, 2.4, 0]);
      k.text('কাটা কাণ্ড', 0.22, [1.1, 0.12, 0.2], '#ffe7c2');
      return (p, t) => {
        const y = 1 + Math.round(p * 14), r = R(y);
        rings.forEach((pair, i) => pair.forEach((m) => { m.visible = i < y; }));
        bark.scale.set(r, r, 1);
        disk.scale.setScalar(lerp(0.5, 0.95, y / 15) / r);
        const tr = 0.04 + r * 0.17, h = 0.6 + y * 0.12;
        trunk.scale.set(tr, h, tr); trunk.position.y = h / 2;
        top.position.y = h + 0.18; top.scale.setScalar(0.45 + y * 0.045);
        for (let i = 0; i < 10; i++) { const u = (t * 0.45 + i / 10) % 1; sap.put(i, -1.1 + Math.sin(i * 2.1) * tr * 0.5, u * h, tr * 0.9, 1); }
        sap.done(); tag.set(`বলয় ${num(y)}টা`);
      };
    },
  },

  'পাতা': {
    ctl: 'দিন কত ছোট আর ঠান্ডা', ends: ['বর্ষার লম্বা দিন', 'শীতের ছোট দিন'], start: 0.3,
    say: (p) => p < 0.3 ? 'লম্বা রোদেলা দিনে সবুজ ক্লোরোফিল আলো ধরে। পাতা খাবার বানিয়ে ডালে পাঠাচ্ছে।'
      : p < 0.55 ? 'দিন ছোট হচ্ছে, ক্লোরোফিল ভাঙছে। পাতা কম খাবার বানায়।'
      : p < 0.85 ? 'সবুজ চলে যেতেই পাতার লুকানো হলুদ রং চোখে পড়ছে। হলুদটা কিন্তু আগেও ছিল!'
      : 'পাতা আর খাবার বানায় না। বোঁটা আলগা হয়ে পাতা ঝরে পড়ছে।',
    goals: [
      { ask: 'পাতার ভেতরে লুকিয়ে থাকা হলুদ রং বের করে আনো।', at: [0.58, 0.84], yes: 'সবুজ ক্লোরোফিল ভেঙে গেলে আগে থেকেই থাকা হলুদ রং দেখা যায়।' },
      { ask: 'পাতা যখন সবচেয়ে বেশি খাবার বানায়, সেই সময়ে ফিরে যাও।', at: [0, 0.15], yes: 'সবুজ ক্লোরোফিল যত বেশি, পাতা তত বেশি আলো ধরে খাবার বানায়।' },
    ],
    build(k) {
      k.tube(BARK, [[-2, 2.35, 0], [-0.7, 2.2, 0], [0.6, 2.25, 0], [1.6, 2.4, 0]], 0.055);
      const M = mat(LEAF);
      const leaves: Group[] = [];
      const spots: [number, number, number][] = [[0, 2.22, 0.06], [-1.2, 2.25, 0.05], [1.05, 2.32, 0.05], [-0.6, 2.2, 0.04]];
      spots.forEach(([x, y, z], i) => leaves.push(k.group(() => {
        const L = i ? 0.75 : 1.5;
        k.rod(BARK_D, 0.016, 0.16, [0, -0.08, 0]);
        k.group(() => {
          k.shape(M, leafPts(L, L * 0.3), 0.03, [0, 0, 0], [0, 0, 0], true);
          k.rod('#d8e8a0', 0.012, L * 0.95, [0, L * 0.48, 0.022]);
          if (!i) for (let j = 1; j <= 5; j++) for (const s of [-1, 1]) k.rod('#cfe39a', 0.007, L * 0.22, [s * L * 0.07, L * j * 0.15, 0.021], [0, 0, -s * 0.9]);
        }, [0, -0.15, 0]).rotation.z = Math.PI + (i ? (i % 2 ? 0.4 : -0.4) : 0.1);
      }, [x, y, z])));
      const sugar = k.swarm('#ffd24a', 12, 0.04, 'ball', { emissive: '#ffb020', emissiveIntensity: 0.8 });
      const pile = bunch(k, boxGeo(), mat('#b8732e'), 14);
      const green = k.bar('#3f9a4a', 0.3, 1.3, [2.3, 0, 0], 'সবুজ'), yellow = k.bar('#f2c230', 0.3, 1.3, [2.85, 0, 0], 'হলুদ');
      const sunG = k.group(() => { k.ball(glow('#ffd54a'), 0.3); k.ball(glow('#ffe9a0', 0.35), 0.45); }, [-2.4, 3.1, -0.5]);
      const G = new Color(LEAF), Y = new Color('#e8c22a'), B = new Color('#b8642a');
      return (p, t) => {
        M.color.copy(G).lerp(Y, ramp(p, 0.3, 0.72)).lerp(B, ramp(p, 0.8, 0.96));
        green.set(1 - ramp(p, 0.25, 0.72)); yellow.set(0.42);
        sunG.scale.setScalar(lerp(1.15, 0.6, p)); sunG.position.y = lerp(3.2, 2.7, p);
        const fall = p > 0.86;
        leaves.forEach((g, i) => {
          const [x, y, z] = spots[i]!;
          if (!fall) { g.position.set(x, y, z); g.rotation.set(0, 0, Math.sin(t * 1.4 + i) * 0.04); return; }
          const u = (t * 0.28 + i * 0.27) % 1;
          g.position.set(x + Math.sin(u * 9 + i) * 0.3, y - u * 2.0, z + 0.1); g.rotation.set(Math.sin(u * 7) * 0.5, 0, u * 3 + i);
        });
        const make = 1 - ramp(p, 0.15, 0.6);
        for (let i = 0; i < 12; i++) { const u = (t * 0.35 + i / 12) % 1; const x = u < 0.3 ? 0 : lerp(0, -2, (u - 0.3) / 0.7), y = u < 0.3 ? lerp(1.4, 2.22, u / 0.3) : lerp(2.22, 2.35, (u - 0.3) / 0.7); sugar.put(i, x, y, 0.1, make > 0.05 ? 0.6 + make * 0.6 : 0); }
        sugar.done();
        const n = Math.round(ramp(p, 0.84, 1) * 14);
        for (let i = 0; i < 14; i++) pile.put(i, Math.sin(i * 2.4) * 1.5, 0.02, Math.cos(i * 1.7) * 0.5, i < n ? 0.3 : 0, 0.02, i < n ? 0.18 : 0, 0, i, 0);
        pile.done();
      };
    },
  },

  'ফুল': {
    ctl: 'কুঁড়ি কতটা ফুটেছে', ends: ['বন্ধ কুঁড়ি', 'পুরো ফোটা'], start: 0.05, eye: 26,
    say: (p) => p < 0.25 ? 'সবুজ বৃতি কুঁড়িটাকে মুড়ে রেখেছে। ভেতরের নরম অংশ নিরাপদে বাড়ছে।'
      : p < 0.7 ? 'পাপড়ি খুলছে। ভেতরে পুরুষ অংশ পরাগধানী আর মাঝে স্ত্রী অংশ গর্ভমুণ্ড দেখা যাচ্ছে।'
      : 'পুরো ফোটা ফুলের রং আর মধু মৌমাছি ডেকে আনে। তার গায়ে পরাগ লেগে অন্য ফুলে যায়।',
    goals: [
      { ask: 'ফুলে একটা মৌমাছি ডেকে আনো।', at: [0.75, 1], yes: 'খোলা উজ্জ্বল পাপড়ি আর মধু দেখেই মৌমাছি আসে।' },
      { ask: 'এবার এমন অবস্থা দাও, যখন ফুলের ভেতরটা কেউ দেখতে পায় না।', at: [0, 0.18], yes: 'কুঁড়ির সময় বৃতি পাপড়ি আর ভেতরের অংশকে ঢেকে রক্ষা করে।' },
    ],
    build(k) {
      k.rod(LEAF_D, 0.04, 1.3, [0, 0.65, 0]);
      leaf(k, LEAF, 0.55, [0, 0.35, 0], [0, 0, -1.0]); leaf(k, LEAF, 0.5, [0, 0.6, 0], [0, 0, 1.0]);
      const petals: Group[] = [], sepals: Group[] = [], stamens: Group[] = [];
      const head = k.group(() => {
        k.ball(LEAF_D, 0.09, [0, 0, 0]);
        for (let i = 0; i < 5; i++) k.group((g) => { g.rotation.y = i / 5 * TAU + 0.63; sepals.push(k.group(() => { k.shape('#4f8f3a', leafPts(0.62, 0.2), 0.03, [0, 0, 0.05], [0, 0, 0], true); })); });
        for (let i = 0; i < 5; i++) k.group((g) => { g.rotation.y = i / 5 * TAU; petals.push(k.group(() => { k.shape('#f06aa0', leafPts(0.8, 0.3), 0.03, [0, 0, 0.06], [0, 0, 0], true); })); });
        for (let i = 0; i < 9; i++) k.group((g) => { g.rotation.y = i / 9 * TAU; stamens.push(k.group(() => { k.rod('#f7e7b0', 0.008, 0.36, [0, 0.18, 0]); k.ball('#f2b324', 0.035, [0, 0.37, 0]); }, [0, 0, 0.05])); });
        k.rod('#7cc56a', 0.02, 0.42, [0, 0.21, 0]); k.ball('#a8d84a', 0.05, [0, 0.44, 0]);
      }, [0, 1.32, 0]);
      head.scale.setScalar(1.5); head.position.y = 1.32;
      const b = bee(k, [1.6, 1.9, 0.3], 1.3); b.visible = false;
      const pollen = k.swarm('#f2c230', 10, 0.025);
      const lA = k.text('পরাগধানী', 0.24, [-1.35, 2.25, 0.3], '#ffe08a'), lB = k.text('গর্ভমুণ্ড', 0.24, [1.15, 2.5, 0.3], '#d8ff9a'), lC = k.text('পাপড়ি', 0.24, [1.55, 1.5, 0.5], '#ffc0dc');
      return (p, t) => {
        const o = ramp(p, 0.08, 0.85);
        sepals.forEach((g) => { g.rotation.x = lerp(-0.08, 1.9, ramp(o, 0, 0.6)); });
        petals.forEach((g, i) => { g.rotation.x = lerp(-0.14, 1.3, o) + Math.sin(t * 1.5 + i) * 0.02 * o; g.scale.setScalar(lerp(0.75, 1, o)); });
        stamens.forEach((g) => { g.rotation.x = lerp(0, 0.45, o); g.scale.setScalar(Math.max(0.001, lerp(0.5, 1, o))); });
        lA.visible = lB.visible = lC.visible = o > 0.55;
        const come = ramp(p, 0.72, 0.9);
        b.visible = come > 0.01;
        const u = (t * 0.25) % 1, land = u > 0.35 && u < 0.75;
        const bx = land ? 0.15 : 0.15 + Math.cos(u * TAU) * 1.2, by = land ? 2.05 : 2.3 + Math.sin(u * TAU * 2) * 0.15, bz = land ? 0.1 : 0.4 + Math.sin(u * TAU) * 0.3;
        b.position.set(lerp(2.6, bx, come), lerp(2.4, by, come), bz); b.rotation.y = land ? 0.3 : Math.PI + Math.cos(u * TAU) * 0.8; flap(b, t);
        for (let i = 0; i < 10; i++) { const v = (t * 0.5 + i / 10) % 1; pollen.put(i, b.position.x + Math.sin(i * 3) * 0.08, b.position.y - 0.05 - v * 0.25, b.position.z, come > 0.5 && !land ? (1 - v) : 0); }
        pollen.done();
      };
    },
  },

  'ফল': {
    ctl: 'পরাগায়নের পর কত দিন', ends: ['সবে ফুল', 'পাকা ফল'], start: 0,
    say: (p) => p < 0.15 ? 'পরাগায়ন হয়ে গেছে। পাপড়ি ঝরে পড়ছে, ফুলের গোড়ার গর্ভাশয় এবার বাড়বে।'
      : p < 0.6 ? 'গর্ভাশয় ফুলে কাঁচা সবুজ আম হচ্ছে। ভেতরে বীজও বড় হচ্ছে, ফল তাকে ঢেকে রাখে।'
      : p < 0.85 ? 'আম বড় হয়ে রং বদলাচ্ছে, ভেতরে মিষ্টি হচ্ছে।'
      : 'পাকা মিষ্টি আম পাখি খেতে এল! প্রাণী ফল খেয়ে বীজ দূরে ছড়িয়ে দেয়।',
    goals: [
      { ask: 'আমটাকে এমন পাকাও যে পাখি খেতে চলে আসে।', at: [0.86, 1], yes: 'পাকা ফল মিষ্টি আর রঙিন হয়, যাতে প্রাণী খেতে আসে আর বীজ ছড়ায়।' },
      { ask: 'পাপড়ি ঝরে গেছে, কিন্তু ফল এখনো ছোট আর কাঁচা: সেই সময়টা খোঁজো।', at: [0.2, 0.45], yes: 'ফুলের গর্ভাশয় ধীরে ধীরে ফুলে ওঠে। ফল আসলে ফুলেরই বেড়ে ওঠা অংশ।' },
    ],
    build(k) {
      k.tube(BARK, [[-1.9, 2.55, 0], [-0.4, 2.42, 0], [0.8, 2.5, 0], [1.9, 2.7, 0]], 0.06);
      for (const [x, r] of [[-1.3, 0.5], [-0.7, -0.5], [0.9, 0.6], [1.5, -0.4]] as const) leaf(k, LEAF, 0.6, [x, 2.5, -0.05], [0, 0, Math.PI + r]);
      k.rod(LEAF_D, 0.018, 0.32, [0, 2.27, 0]);
      const FM = mat('#5f9e3a'), petals: Group[] = [];
      const fruit = k.group(() => {
        k.ball(FM, 0.32, [0, -0.34, 0]).scale.set(0.78, 1.15, 0.72);
        for (let i = 0; i < 5; i++) petals.push(k.group(() => { k.shape('#f4e8d0', leafPts(0.2, 0.06), 0.01, [0, 0, 0], [0, 0, 0], true); }));
      }, [0, 2.12, 0]);
      const mango: [number, number][] = [[0, 0.62], [0.3, 0.48], [0.36, 0.1], [0.25, -0.38], [0.02, -0.62], [-0.22, -0.52], [-0.33, -0.1], [-0.28, 0.38]];
      const SK = mat('#5f9e3a'), FL = mat('#e8efc0');
      const cut = k.group(() => {
        k.shape(SK, mango, 0.1, [0, 0, 0], [0, 0, 0], true);
        k.shape(FL, mango.map(([x, y]) => [x * 0.88, y * 0.9] as [number, number]), 0.12, [0, 0, 0.01], [0, 0, 0], true);
        k.shape('#d9c79a', mango.map(([x, y]) => [x * 0.42, y * 0.62 - 0.02] as [number, number]), 0.14, [0, 0, 0.02], [0, 0, 0], true);
      }, [1.6, 1.05, 0.2]);
      const seedTag = k.text('বীজ', 0.24, [1.6, 1.05, 0.45], '#fff2c8'), fruitTag = k.text('ফল', 0.24, [-0.75, 1.55, 0.3], '#d8ffb0');
      const bd = bird(k, [0.7, 2.47, 0.1], '#3d6b3a', '#e8d870', '#e07a30', 1.2);
      const G = new Color('#5f9e3a'), Y = new Color('#f0a630'), FG = new Color('#e8efc0'), FY = new Color('#f7b733');
      return (p, t) => {
        const s = lerp(0.2, 1.45, ramp(p, 0.1, 0.72)), ripe = ramp(p, 0.62, 0.9);
        fruit.scale.setScalar(s); fruit.rotation.z = Math.sin(t * 1.1) * 0.04;
        FM.color.copy(G).lerp(Y, ripe); SK.color.copy(FM.color); FL.color.copy(FG).lerp(FY, ripe);
        cut.scale.setScalar(lerp(0.35, 1.3, ramp(p, 0.1, 0.72)));
        petals.forEach((g, i) => { const f = ramp(p, 0.02, 0.15), a = i / 5 * TAU; g.visible = f < 0.98; g.position.set(Math.cos(a) * 0.25 + Math.sin(a) * f * 0.6, -0.2 - f * 6, 0.1 + Math.sin(a) * 0.2); g.rotation.set(0.3, 0, a + f * 4 + Math.PI / 2); g.scale.setScalar(1 / s); });
        seedTag.visible = p > 0.2; fruitTag.visible = p > 0.18;
        const come = ramp(p, 0.84, 0.95);
        bd.visible = come > 0.01; bd.position.set(lerp(2.4, 0.42, come), lerp(3.2, 2.47, come), 0.1); bd.rotation.set(0, Math.PI, come > 0.98 ? Math.max(0, Math.sin(t * 5)) * 0.35 : 0);
      };
    },
  },

  'বীজ': {
    ctl: 'কোন বীজ কেটে দেখছ', ends: ['সরিষা', 'নারকেল'], start: 2 / 3, steps: 4, tap: 'পানি দাও',
    say: (p) => pick(p, [
      'সরিষার ছোট্ট দানাতেও খোসা, জমানো খাবার আর একটা ক্ষুদে ভ্রূণ আছে।',
      'শিমের বীজের দুটো মোটা বীজপত্রে খাবার জমা। মাঝখানে ঘুমিয়ে আছে ছোট্ট চারা।',
      'কাঁঠালের বিচির খোসার নিচে নরম খাবারের ভাণ্ডার। তাই বিচি রান্না করেও খাওয়া যায়।',
      'নারকেল এক বিশাল বীজ! সাদা শাঁস আর পানি জমানো খাবার, পাশে ছোট্ট ভ্রূণ।',
    ]),
    goals: [
      { ask: 'কোন বীজ সবচেয়ে বেশি খাবার জমিয়ে রাখে?', at: [0.9, 1], yes: 'নারকেলের শাঁস আর পানি এত বেশি যে সাগরে ভেসে বহুদূর গিয়েও চারা জন্মাতে পারে।' },
      { ask: 'সবচেয়ে ছোট বীজটার ভেতরেও কি ভ্রূণ আছে? খুঁজে দেখো।', at: [0, 0.1], yes: 'যত ছোটই হোক, প্রতিটা বীজে একটা ক্ষুদে গাছের শুরু লুকানো থাকে।' },
    ],
    build(k) {
      const S = [0.42, 0.95, 1.15, 1.55];
      const oval = (c: string, rx: number, ry: number, x: number, y: number, z: number, rz = 0.3) => { const b = k.ball(c, 1, [x, y, z]); b.scale.set(rx, ry, rz); return b; };
      const roots: Mesh[] = [];
      const embryo = (x: number, y: number, z: number, r: number, a: number) => k.group((g) => {
        g.rotation.z = a;
        k.ball('#f3dc7a', r, [0, 0, 0]).scale.set(1.5, 1, 0.6);
        roots.push(k.taper('#fff3c4', r * 0.4, r * 0.15, r * 3, [r * 2.4, 0, 0], [0, 0, -Math.PI / 2]));
        k.ball('#8fd04a', r * 0.6, [-r * 1.2, r * 0.45, 0]); k.ball('#8fd04a', r * 0.5, [-r * 1.3, -r * 0.4, 0]);
      }, [x, y, z]);
      const kinds = [
        k.group(() => { oval('#6b2f1a', 1, 1, 0, 0, 0); oval('#f2cf52', 0.86, 0.86, 0, 0, 0.02); embryo(-0.05, -0.15, 0.3, 0.22, 0.4); }),
        k.group(() => { oval('#7a2e3a', 1, 0.64, 0, 0, 0); oval('#f3e6c4', 0.9, 0.55, 0, 0, 0.02); k.box('#b89e70', 0.025, 1.05, 0.05, [0, 0, 0.3]); embryo(0.05, -0.46, 0.3, 0.12, Math.PI / 2); }),
        k.group(() => { oval('#8a6a3a', 0.85, 1, 0, 0, 0); oval('#f6ecd2', 0.77, 0.92, 0, 0, 0.02); embryo(0, -0.78, 0.25, 0.09, Math.PI / 2); }),
        k.group(() => { oval('#8a5a2e', 1, 1.12, 0, 0, 0, 0.25); oval('#3d2a1a', 0.75, 0.8, 0, 0.05, 0.02, 0.26); oval('#fbfaf2', 0.69, 0.74, 0, 0.05, 0.04, 0.26); oval('#bfe2f4', 0.54, 0.58, 0, 0.05, 0.06, 0.26); embryo(0, 0.72, 0.28, 0.07, -Math.PI / 2); }),
      ];
      const coat = k.text('খোসা', 0.24, [0, 0, 0.5], '#ffd9b8'), food = k.text('জমানো খাবার', 0.24, [0, 0, 0.5], '#fff2b0'), emb = k.text('ভ্রূণ', 0.24, [0, 0, 0.5], '#d8ff9a');
      const name = k.text('', 0.3, [0, 0, 0.5]);
      let grow = 0, prev = -1;
      return {
        update(p, t, dt) {
          const i = Math.round(p * 3), s = S[i]!, y0 = s * 1.15 + 0.5;
          if (i !== prev) { prev = i; grow = 0; }
          grow = Math.max(0, grow - dt * 0.25);
          kinds.forEach((g, j) => { g.visible = j === i; g.position.y = y0; g.scale.setScalar(s * (1 + Math.sin(t * 2) * 0.01 + grow * 0.1)); });
          roots.forEach((r) => { r.scale.setScalar(Math.max(0.001, ramp(grow, 0.1, 0.8) * 1.4)); });
          coat.position.set(s + 0.55, y0 + s * 0.6, 0.5); food.position.set(-s * 0.2 - 1.2, y0 + s * 0.15, 0.5);
          emb.position.set(i === 3 ? 0.95 : s * 0.3 + 0.95, i === 3 ? y0 + s * 0.9 : y0 - s * 0.55, 0.5);
          name.set(['সরিষা', 'শিম', 'কাঁঠালের বিচি', 'নারকেল'][i]!); name.position.y = 0.22;
        },
        poke() { grow = 1; },
      };
    },
  },

  'শাখা': {
    ctl: 'চারপাশে কত গাছ', ends: ['খোলা মাঠ', 'ঘন জঙ্গল'], start: 0.4,
    say: (p) => p < 0.25 ? 'খোলা মাঠে চারদিক থেকে আলো আসে। তাই শাখা পাশে চওড়া হয়ে ছড়ায়।'
      : p < 0.65 ? 'পাশে অন্য গাছ উঠছে, পাশের আলো কমছে। শাখা একটু একটু ওপরের দিকে উঠছে।'
      : 'ঘন জঙ্গলে আলো শুধু ওপর থেকে আসে। শাখা সরু হয়ে লম্বা হয় যাতে আগে আলো পায়।',
    goals: [
      { ask: 'আলোর জন্য প্রতিযোগিতা করতে হলে শাখা কেমন হয়? ঘন জঙ্গল বানাও।', at: [0.75, 1], yes: 'পাশের গাছ আলো আটকালে শাখা ওপরের দিকে লম্বা হয়ে আলো ধরে।' },
      { ask: 'এবার এমন জায়গা দাও, যেখানে শাখা সবচেয়ে চওড়া ছড়ায়।', at: [0, 0.12], yes: 'খোলা মাঠে চারপাশেই আলো, তাই শাখা পাশে ছড়িয়ে বেশি পাতা মেলে।' },
    ],
    build(k) {
      k.disc('#6a9a4a', 3, [0, 0.005, 0]);
      const trunk = k.taper(BARK, 0.08, 0.13, 1, [0, 0.5, 0]);
      const arms: Group[] = [], tips: Group[] = [];
      const plan = [[0.45, -1], [0.45, 1], [0.62, -1], [0.62, 1], [0.8, -1], [0.8, 1]] as const;
      plan.forEach(([, s]) => {
        const a = k.group(() => { k.rod(BARK, 0.035, 1, [0, 0.5, 0]); tips.push(k.group(() => { crown(k, LEAF, 0.32, [0, 0, 0], 5); }, [0, 1, 0])); });
        a.userData.s = s; arms.push(a);
      });
      const top = k.group(() => { crown(k, LEAF, 0.4, [0, 0, 0], 5); });
      const others = [-1.55, 1.55, -2.3, 2.3].map((x, i) => k.group(() => { k.taper(BARK_D, 0.06, 0.1, 2.6, [0, 1.3, 0]); crown(k, LEAF_D, 0.35, [0, 2.6, 0], 4).scale.set(0.9, 2.2, 0.9); }, [x, 0, i < 2 ? -0.35 : -0.6]));
      const rays = [-1.2, 0, 1.2].map((x) => k.arrow('#ffe48a', [0, -1, 0], [x, 3.6, 0.4], 0.035));
      const side = [-1, 1].map((s) => k.arrow('#ffe48a', [-s, -0.35, 0], [s * 2.7, 2.6, 0.4], 0.035));
      return (p, t) => {
        const f = ramp(p, 0, 1), H = lerp(1.2, 2.5, f);
        trunk.scale.set(lerp(1, 0.8, f), H, lerp(1, 0.8, f)); trunk.position.y = H / 2;
        arms.forEach((a, i) => {
          const [h, s] = plan[i]!, L = lerp(1.05 - h * 0.4, 0.55, f);
          a.position.set(0, h * H, 0); a.rotation.z = -s * lerp(1.15, 0.28, f) + Math.sin(t * 1.2 + i) * 0.015; a.scale.set(1, L, 1);
          tips[i]!.scale.set(1, 1 / L, 1); tips[i]!.scale.multiplyScalar(lerp(1.1, 0.75, f));
        });
        top.position.y = H + 0.1;
        others.forEach((g, i) => { const v = ramp(p, 0.1 + i * 0.18, 0.3 + i * 0.18); g.visible = v > 0.01; g.scale.set(Math.max(0.01, v), Math.max(0.01, v), Math.max(0.01, v)); });
        rays.forEach((r) => r.set(0.7)); side.forEach((r) => r.set(0.9 * (1 - ramp(p, 0.15, 0.6))));
      };
    },
  },

  'ছাল': {
    ctl: 'চারদিক থেকে কতটা ছাল তোলা', ends: ['একটুও না', 'পুরো বেড়'], start: 0,
    say: (p) => p < 0.05 ? 'ছালের ঠিক নিচের স্তর দিয়ে পাতার বানানো খাবার নেমে মূলে পৌঁছায়।'
      : p < 0.92 ? 'যেদিকে ছাল নেই সেদিকে খাবার আটকে যায়। তবু বাকি ছালের পথ দিয়ে মূলে পৌঁছাচ্ছে।'
      : 'পুরো বেড় কাটা! খাবার কাটা জায়গার ওপরে আটকে গেছে। মূল না খেয়ে শুকাবে, গাছও মরে যেতে পারে।',
    goals: [
      { ask: 'একপাশের ছাল তুলে দেখো: খাবার কি তবু মূলে পৌঁছায়?', at: [0.15, 0.7], yes: 'বাকি ছালের নিচের পথ খোলা, তাই খাবার ঘুরে নিচে নামতে পারে।' },
      { ask: 'চারদিক থেকে পুরো ছাল তুললে কী হয়, দেখো।', at: [0.95, 1], yes: 'খাবারের পথ পুরো কেটে গেলে মূল খাবার পায় না। তাই গাছের ছাল কখনো চারদিক থেকে তুলতে নেই।' },
    ],
    build(k) {
      const R = 0.42;
      k.rod(BARK, R, 1.0, [0, 0.5, 0]); k.rod(BARK, R, 0.95, [0, 1.775, 0]);
      k.rod('#efd9a6', R - 0.02, 0.32, [0, 1.16, 0]);
      const segs: Mesh[] = [];
      for (let i = 0; i < 12; i++) segs.push(k.mesh(new CylinderGeometry(R + 0.012, R + 0.012, 0.32, 4, 1, false, i / 12 * TAU, TAU / 12 + 0.01), BARK_D, [0, 1.16, 0]));
      const order = [0, 11, 1, 10, 2, 9, 3, 8, 4, 7, 5, 6];
      for (const s of [-1, 1]) for (const a of [0.4, 0.9]) k.taper(BARK_D, 0.04, 0.09, 0.6, [s * (R + 0.25 * a), 0.06, 0.1], [0, 0, s * 1.2]);
      const LM = mat(LEAF, { flatShading: true });
      crown(k, LM, 0.95, [0, 2.75, 0], 7);
      const food = k.swarm('#ffb84a', 48, 0.04, 'ball', { emissive: '#ff9a20', emissiveIntensity: 0.7 });
      const t1 = k.text('ছাল', 0.24, [1.0, 1.55, 0.3], '#ffd9b8'), t2 = k.text('খাবারের পথ', 0.24, [-1.25, 0.55, 0.3], '#ffd08a');
      const G = new Color(LEAF), Y = new Color('#a99a3a');
      void t1; void t2;
      return (p, t) => {
        const n = Math.round(p * 12), gone = new Set(order.slice(0, n));
        segs.forEach((m, i) => { m.visible = !gone.has(i); });
        const starve = ramp(p, 0.92, 1);
        LM.color.copy(G).lerp(Y, starve);
        for (let j = 0; j < 16; j++) {
          const a = (j + 0.5) / 16 * TAU, seg = Math.floor((a / TAU) * 12) % 12, blocked = gone.has(seg);
          for (let q = 0; q < 3; q++) {
            const id = j * 3 + q, u = (t * 0.22 + q / 3 + j * 0.07) % 1;
            let y = lerp(2.3, 0.05, u);
            if (blocked && y < 1.36) y = 1.36 + (q * 0.06);
            const front = Math.cos(a) > -0.2;
            food.put(id, Math.sin(a) * (R + 0.03), y, Math.cos(a) * (R + 0.03), front ? 1 : 0);
          }
        }
        food.done();
      };
    },
  },

  'শিরা': {
    ctl: 'রঙিন পানিতে কতক্ষণ', ends: ['এইমাত্র', 'এক দিন'], start: 0.05, tap: 'পাতা বদলাও',
    say: (p) => veinKind === 0
      ? (p < 0.38 ? 'রঙিন পানি বোঁটা বেয়ে মাঝের মোটা শিরায় উঠছে।' : p < 0.85 ? 'মাঝের শিরা থেকে শাখা শিরা জালের মতো ছড়িয়েছে, রংও সেই পথে যাচ্ছে।' : 'আমপাতার জালের মতো শিরা বেয়ে রং পুরো পাতায় পৌঁছে গেছে।')
      : (p < 0.38 ? 'ধানপাতার শিরাগুলো গোড়া থেকে পাশাপাশি সোজা উঠেছে।' : p < 0.85 ? 'সমান্তরাল শিরাগুলো দিয়ে রং একসাথে ওপরে উঠছে।' : 'পাশাপাশি শিরা বেয়ে রং ধানপাতার ডগায় পৌঁছে গেছে।'),
    goals: [
      { ask: 'রং যেন পাতার একেবারে কিনারা আর ডগা পর্যন্ত পৌঁছায়।', at: [0.86, 1], yes: 'শিরাই পাতার পানির পাইপ। পানি আর খাবার এই পথেই পুরো পাতায় যায়।' },
      { ask: 'রং কেবল মাঝের মোটা শিরায় উঠেছে, শাখায় এখনো যায়নি। সেই সময়টা খোঁজো।', at: [0.2, 0.37], yes: 'পানি আগে মোটা শিরা দিয়ে ওঠে, তারপর সরু শাখা শিরায় ছড়ায়।' },
    ],
    build(k) {
      k.lathe(glass('#e6f4ff', 0.3), [[0, 0], [0.32, 0], [0.34, 0.8], [0.31, 0.8], [0.29, 0.03], [0, 0.03]], [0, 0, 0]);
      const dye = k.rod(mat('#d8344a', { transparent: true, opacity: 0.75 }), 0.29, 1, [0, 0.3, 0]);
      const make = (wide: boolean) => {
        let red!: Swarm; const pts: [number, number, number][] = [];
        const g = k.group(() => {
          const L = wide ? 1.9 : 2.2, hw = wide ? 0.34 : 0.07;
          k.rod('#6a9a3a', 0.025, 0.8, [0, -0.4, 0]);
          k.shape(wide ? '#4f9a3c' : '#6aa84a', leafPts(L, L * hw), 0.03, [0, 0, 0], [0, 0, 0], true);
          if (wide) {
            for (let i = 0; i <= 18; i++) { const f = i / 18; pts.push([0, f * L * 0.97, 0.05 + 0.3 * f]); }
            for (let j = 0; j < 7; j++) {
              const f = 0.12 + j * 0.11, w = Math.sin(Math.min(1, f) * Math.PI) * L * hw * 0.9;
              for (const s of [-1, 1]) for (let q = 1; q <= 6; q++) { const u = q / 6; pts.push([s * w * u, f * L + u * L * 0.1 - u * u * 0.03, 0.38 + 0.12 * f + 0.42 * u]); }
            }
          } else {
            for (const x of [-0.6, -0.3, 0, 0.3, 0.6]) for (let i = 0; i <= 16; i++) { const f = i / 16, w = Math.sin(Math.max(0.15, Math.min(1, f * 1.1)) * Math.PI * 0.95) * L * hw; pts.push([x * w, f * L * 0.97, 0.05 + 0.78 * f]); }
          }
          const pale = k.swarm('#d8ebb0', pts.length, 0.018);
          red = k.swarm('#e02a3c', pts.length, 0.026, 'ball', { emissive: '#a0101e', emissiveIntensity: 0.4 });
          pts.forEach(([x, y], i) => pale.put(i, x, y, 0.025)); pale.done();
        }, [0, 0.95, 0]);
        g.rotation.z = -0.55;
        return { g, red, pts };
      };
      const nets = [make(true), make(false)];
      const name = k.text('', 0.26, [0.4, 0.15, 0.45]);
      veinKind = 0;
      return {
        update(p, t) {
          nets.forEach((n, i) => { n.g.visible = i === veinKind; });
          const { red, pts } = nets[veinKind]!;
          pts.forEach(([x, y, a], i) => red.put(i, x, y, 0.03, p >= a ? 1 + Math.sin(t * 3 + i) * 0.08 : 0));
          red.done();
          dye.scale.y = lerp(0.48, 0.3, p); dye.position.y = 0.03 + dye.scale.y / 2;
          name.set(veinKind ? 'ধানপাতা: সমান্তরাল শিরা' : 'আমপাতা: জালের মতো শিরা');
        },
        poke() { veinKind = 1 - veinKind; },
      };
    },
  },
};

export default scenes;
