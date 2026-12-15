/** ঘরে বসে পরীক্ষা: safe kitchen-table experiments, each one doing what the reading says it does. */
import { type CategoryScenes, clamp, lerp, ramp, pick, num, bn, mat, metal, glass, glow, mixc } from './kit';
import { beaker, bench, lamp } from './discovery-parts';
import { Matrix4, Quaternion, Vector3, Euler } from 'three';

const LIQ = [
  { n: 'তেল', c: '#f3c94b', d: 0.92 },
  { n: 'পানি', c: '#4aa8e0', d: 1.0 },
  { n: 'সাবান', c: '#4cc46a', d: 1.06 },
  { n: 'মধু', c: '#c77a1e', d: 1.4 },
];

const scenes: CategoryScenes = {
  'বেকিং সোডার আগ্নেয়গিরি': {
    ctl: 'কতটা ভিনেগার ঢালছ', ends: ['একটুও না', 'এক কাপ'], start: 0, tap: 'আবার ঢালো',
    say: (p) => p < 0.05 ? 'ভেতরে শুধু বেকিং সোডা। ভিনেগার ছাড়া বিক্রিয়া নেই, তাই কিছুই হচ্ছে না।' : p < 0.45 ? 'অল্প ভিনেগারে অল্প কার্বন-ডাই-অক্সাইড। ফেনা মুখ পর্যন্ত উঠে থেমে যায়।' : 'বেশি ভিনেগার, বেশি গ্যাস! লাল ফেনা উপচে লাভার মতো গড়িয়ে নামছে।',
    goals: [
      { ask: 'ফেনা মুখ পর্যন্ত উঠুক, কিন্তু উপচে না পড়ুক।', at: [0.18, 0.42], yes: 'অল্প ভিনেগার মানে অল্প গ্যাস, তাই অল্প ফেনা।' },
      { ask: 'এবার ফেনা উপচে পাহাড় বেয়ে নামুক।', at: [0.6, 1], yes: 'বেশি ভিনেগার বেশি সোডার সঙ্গে বিক্রিয়া করে, অনেক গ্যাস তৈরি হয়।' },
    ],
    build(k) {
      k.box('#7a8aa6', 3.0, 0.08, 2.0, [0, 0.04, 0]);
      k.lathe('#8a5a3a', [[0.001, 0.08], [1.15, 0.08], [0.55, 0.6], [0.24, 0.98], [0.17, 0.96], [0.12, 0.7], [0.001, 0.7]]);
      k.lathe('#6e452c', [[1.0, 0.1], [1.16, 0.08], [1.1, 0.16]]);
      const foam = k.swarm('#e5484d', 90, 0.09, 'ball', { roughness: 0.4 });
      const froth = k.swarm('#ffd2cc', 30, 0.06, 'ball');
      const cup = k.group(() => { k.lathe(glass('#e8f4ff', 0.35), [[0.001, 0], [0.16, 0], [0.18, 0.32], [0.19, 0.34]]); k.rod(mat('#f4ecd2', { transparent: true, opacity: 0.7 }), 0.15, 0.2, [0, 0.12, 0]); }, [-0.42, 1.25, 0.1]);
      const pour = k.tube(mat('#f4ecd2', { transparent: true, opacity: 0.75 }), [[-0.3, 1.38, 0.1], [-0.12, 1.2, 0.05], [-0.03, 0.98, 0]], 0.03);
      let s = 0;
      return {
        update(p, t, dt) {
          s += dt; if (s > 7) s = 0;
          const env = p < 0.02 ? 0 : ramp(s, 0.4, 1.0) * (1 - ramp(s, 5.6, 6.8)), a = p * env;
          cup.rotation.z = -lerp(0.15, 1.7, ramp(s, 0, 0.4) * (1 - ramp(s, 1.0, 1.4))) * (p > 0.02 ? 1 : 0.1); pour.visible = p > 0.02 && s > 0.3 && s < 1.1;
          const reach = clamp((a - 0.18) / 0.62);
          for (let i = 0; i < 90; i++) {
            const h = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1, u = (t * 0.3 + h) % 1, ang = i * 2.399, f = Math.pow(u, 0.8) * reach;
            const r = 0.17 + (1.1 - 0.17) * f, y = reach > 0.01 ? 1.0 - 0.86 * f + 0.07 : 0.62 + Math.min(a, 0.2) / 0.2 * 0.42 * (0.5 + u * 0.5);
            const sz = a < 0.02 ? 0 : (0.7 + 0.6 * Math.sin(i * 3.3) ** 2) * (reach > 0.01 ? 1 - u * 0.35 : 1);
            foam.put(i, Math.cos(ang) * (reach > 0.01 ? r : 0.12 * u), y, Math.sin(ang) * (reach > 0.01 ? r : 0.12 * u), sz);
          }
          foam.done();
          for (let i = 0; i < 30; i++) { const u = (t * 0.8 + i / 30) % 1, ang = i * 2.1; froth.put(i, Math.cos(ang) * 0.13, 1.02 + u * 0.35 * a, Math.sin(ang) * 0.13, a > 0.05 ? (1 - u) * 1.3 : 0); } froth.done();
        },
        poke() { s = 0; },
      };
    },
  },

  'লেবুর ব্যাটারি': {
    ctl: 'কয়টা লেবু জোড়া', ends: ['একটা', 'চারটা'], start: 0, steps: 4,
    say: (p) => pick(p, [
      'একটা লেবুতে তামা আর দস্তার পাত। সামান্য বিদ্যুৎ হয়, কিন্তু বাতি জ্বলার মতো নয়।',
      'দুটো লেবু পর পর জুড়লে ঠেলা বাড়ে। বাতি খুব আবছা, অন্ধকারে হয়তো বোঝা যায়।',
      'তিনটা লেবুতে বাতিটা জ্বলে উঠল! প্রতিটা লেবু একটু করে ঠেলা যোগ করছে।',
      'চারটা লেবুতে বাতি সবচেয়ে উজ্জ্বল। লেবুর টক রস আর দুই ধাতু মিলেই এই ব্যাটারি।',
    ]),
    goals: [
      { ask: 'সবচেয়ে কম কয়টা লেবুতে বাতিটা স্পষ্ট জ্বলে?', at: [0.6, 0.7], yes: 'একটা লেবুর ঠেলা খুব কম। কয়েকটা পর পর জুড়লে ঠেলা যোগ হয়।' },
      { ask: 'বাতিটা সবচেয়ে উজ্জ্বল করো।', at: [0.95, 1], yes: 'যত বেশি লেবু পর পর, তত বেশি ঠেলা, তত উজ্জ্বল বাতি।' },
    ],
    build(k) {
      bench(k, 4.0, 1.2, 0.55, [0, 0, 0]);
      const X = [-1.5, -0.7, 0.1, 0.9];
      const lemons = X.map((x) => k.group(() => {
        k.model('polyLemon', 0.6, [0, 0, 0], 0.3);
        k.box(metal('#d98a4e'), 0.05, 0.42, 0.16, [-0.14, 0.42, 0]); k.box(metal('#b9c0cc'), 0.05, 0.42, 0.16, [0.14, 0.42, 0]);
      }, [x, 0.55, 0]));
      const links = [0, 1, 2].map((i) => k.tube('#2b2f3a', [[X[i]! + 0.14, 0.82, 0], [X[i]! + 0.4, 1.05, 0], [X[i + 1]! - 0.14, 0.82, 0]], 0.018));
      const wa = k.tube('#e5484d', [[0, 0, 0], [1, 1, 0]], 0.02), wb = k.tube('#2b2f3a', [[0, 0, 0], [1, 1, 0]], 0.02);
      k.box('#3b4252', 0.4, 0.1, 0.3, [1.65, 0.6, 0]);
      for (const s of [-1, 1]) k.rod(metal('#c6cede'), 0.012, 0.35, [1.65 + s * 0.05, 0.8, 0]);
      const ledM = mat('#ff4d4d', { emissive: '#ff2020', emissiveIntensity: 0, transparent: true, opacity: 0.9 });
      const led = k.group(() => { k.rod(ledM, 0.08, 0.12, [0, 0, 0]); k.ball(ledM, 0.08, [0, 0.06, 0]); }, [1.65, 1.0, 0]);
      const halo = k.ball(glow('#ff7a6a', 0.3), 0.3, [1.65, 1.08, 0]);
      void led;
      return (p, t) => {
        const n = 1 + Math.round(p * 3), last = X[n - 1]!;
        lemons.forEach((l, i) => { l.visible = i < n; }); links.forEach((l, i) => { l.visible = i < n - 1; });
        k.bend(wa, [[last + 0.14, 0.82, 0], [last + 0.5, 1.25, 0.05], [1.7, 0.98, 0]], 0.02);
        k.bend(wb, [[X[0]! - 0.14, 0.82, 0], [X[0]! - 0.3, 1.35, 0.25], [0.4, 1.5, 0.3], [1.6, 0.98, 0]], 0.02);
        const b = [0, 0.12, 0.55, 1][n - 1]!;
        ledM.emissiveIntensity = b * 2.2; halo.visible = b > 0.05; halo.scale.setScalar(0.4 + b * 0.8 + Math.sin(t * 5) * 0.02); (halo.material as { opacity: number }).opacity = 0.12 + b * 0.35;
      };
    },
  },

  'রংধনু কাগজ': {
    ctl: 'কত সময় গেল', ends: ['এইমাত্র', 'আধা ঘণ্টা'], start: 0.03,
    say: (p) => p < 0.12 ? 'কাগজের নিচটা পানিতে। পানি এখনও কালির কালো দাগ পর্যন্ত ওঠেনি।' : p < 0.5 ? 'পানি কাগজ বেয়ে উঠছে আর কালিকে সঙ্গে নিচ্ছে। কালো ভেঙে রং বেরোচ্ছে!' : 'কালো কালি আসলে কয়েকটা রঙের মিশ্রণ। এই কালিতে হলুদ সবচেয়ে উঁচুতে, নীল সবচেয়ে নিচে।',
    goals: [
      { ask: 'পানি মাঝপথে থাকতেই দেখো: কোন রং সবচেয়ে আগে ছুটছে?', at: [0.3, 0.55], yes: 'হলুদ! পানি একেকটা রংকে একেক গতিতে বয়ে নেয়।' },
      { ask: 'কালো কালিতে কয়টা রং লুকিয়ে ছিল? পুরো আলাদা হতে দাও।', at: [0.8, 1], yes: 'তিনটা রং আলাদা হলো। মিশ্রণ আলাদা করার এই উপায়ের নাম ক্রোমাটোগ্রাফি।' },
    ],
    build(k) {
      beaker(k, 0.55, 1.0, [0, 0, 0], '#9fd6ff').fill(0.3);
      k.rod('#f2c14e', 0.035, 1.6, [0, 2.12, 0], [0, 0, Math.PI / 2]); k.cone('#2b2f3a', 0.035, 0.1, [0.85, 2.12, 0], [0, 0, -Math.PI / 2]);
      k.box('#fbfaf5', 0.5, 2.0, 0.01, [0, 1.13, 0]);
      const wet = k.box(mat('#d9ecf7'), 0.5, 1, 0.012, [0, 0, 0]);
      const C = ['#f5c518', '#e3448c', '#3a6fd8'], R = [0.88, 0.62, 0.36];
      const bands = C.map((c) => k.box(mat(c, { transparent: true, opacity: 0.9 }), 0.34, 0.1, 0.016));
      const blot = k.box(mat('#16161c', { transparent: true }), 0.12, 0.06, 0.017, [0, 0.55, 0]);
      return (p) => {
        const front = lerp(0.32, 1.95, ramp(p, 0, 1)), dot = 0.55;
        wet.scale.y = front - 0.14; wet.position.y = 0.14 + (front - 0.14) / 2;
        const go = Math.max(0, front - dot);
        bands.forEach((b, i) => { b.visible = go > 0.02; b.position.y = dot + go * R[i]!; b.scale.set(1, 1 + go * 1.2 * (1 - R[i]! * 0.5), 1); (b.material as { opacity: number }).opacity = clamp(0.3 + go * 2) * 0.85; });
        (blot.material as { opacity: number }).opacity = 1 - ramp(go, 0, 0.5) * 0.85;
      };
    },
  },

  'ঘনত্বের স্তর': {
    ctl: 'কয়টা তরল ঢাললে', ends: ['শুধু তেল', 'চারটাই'], start: 0, steps: 4, tap: 'আবার ঢালো',
    say: (p) => pick(p, [
      'প্রথমে তেল ঢাললাম। গ্লাসে শুধু হলুদ তেল।',
      'এবার পানি। পানি তেলের চেয়ে ঘন, তাই তেল ভেদ করে নিচে চলে গেল!',
      'সাবান পানির চেয়েও ঘন। সেটা দুই স্তর পেরিয়ে নিচে বসল।',
      'মধু সবচেয়ে ঘন। সব স্তর ভেদ করে একদম তলায়! সবচেয়ে হালকা তেল সবার ওপরে।',
    ]),
    goals: [
      { ask: 'কোন তরল ঢাললে তেল প্রথম ওপরে উঠে যায়?', at: [0.3, 0.37], yes: 'পানি তেলের চেয়ে ঘন, তাই নিচে যায় আর তেলকে ওপরে ঠেলে।' },
      { ask: 'যে তরল সব স্তর ভেদ করে তলায় যায়, সেটা ঢালো।', at: [0.95, 1], yes: 'মধু সবচেয়ে ঘন। ঘন জিনিস নিচে, হালকা জিনিস ওপরে।' },
    ],
    build(k) {
      k.lathe(glass('#e8f4ff', 0.26), [[0.001, 0], [0.62, 0], [0.66, 2.0], [0.69, 2.02]]);
      const layers = LIQ.map((l) => k.rod(mat(l.c, { transparent: true, opacity: 0.82, roughness: 0.2 }), 0.6, 1));
      const names = LIQ.map((l) => k.text(l.n, 0.24, [1.25, 0, 0], l.c));
      const drops = k.swarm('#ffffff', 16, 0.06, 'drop');
      const jug = k.group(() => { k.lathe(mat('#d9e2f2', { side: 2 }), [[0.001, 0], [0.2, 0], [0.24, 0.4], [0.2, 0.45]]); k.cone('#d9e2f2', 0.06, 0.18, [0.26, 0.4, 0], [0, 0, -1.2]); }, [-0.75, 2.2, 0]);
      jug.rotation.z = -0.9;
      const H = 0.42, cur = [0, 0, 0, 0];
      let prev = -1, s = 9;
      return {
        update(p, t, dt) {
          const n = 1 + Math.round(p * 3); if (n !== prev) { prev = n; s = 0; (drops.mesh.material as unknown as { color: { set(c: string): void } }).color.set(LIQ[n - 1]!.c); }
          s += dt; const fill = ramp(s, 0, 1.6);
          const order = LIQ.slice(0, n).map((l, i) => ({ ...l, i })).sort((a, b) => b.d - a.d);
          order.forEach((l, j) => { cur[l.i] = j * H; });
          let y = 0.02;
          order.forEach((l) => { const h = l.i === n - 1 ? H * fill : H; const m = layers[l.i]!; m.visible = h > 0.01; m.scale.y = Math.max(0.001, h); m.position.y = y + h / 2; names[l.i]!.position.y = y + h / 2; names[l.i]!.visible = h > 0.2; y += h; });
          for (let i = n; i < 4; i++) { layers[i]!.visible = false; names[i]!.visible = false; }
          const target = cur[n - 1]! + 0.2, top = 2.0;
          for (let i = 0; i < 16; i++) { const u = (t * 1.2 + i / 16) % 1; drops.put(i, Math.sin(i * 4) * 0.2, lerp(top, target, u), Math.cos(i * 3) * 0.15, s < 1.6 ? 1 : 0); } drops.done();
          jug.visible = s < 1.8;
        },
        poke() { s = 0; },
      };
    },
  },

  'বেলুন রকেট': {
    ctl: 'বেলুন কতটা ফোলানো', ends: ['একটু', 'পুরো'], start: 0.2, tap: 'বেলুন ছাড়ো',
    say: (p) => p < 0.3 ? 'অল্প বাতাস, অল্প ঠেলা। বেলুন সুতা বেয়ে একটুখানি এগোয়।' : p < 0.7 ? 'বাতাস পেছনে ছোটে, বেলুন সামনে ছোটে। ক্রিয়া আর প্রতিক্রিয়া!' : 'পুরো ফোলানো বেলুনে চাপ বেশি। বাতাস জোরে বেরোয়, বেলুন সুতার শেষ পর্যন্ত ছোটে।',
    goals: [
      { ask: 'বেলুনকে মাঝপথ পর্যন্ত পাঠাও, তার বেশি নয়।', at: [0.4, 0.6], yes: 'মাঝারি বাতাস, মাঝারি ঠেলা। ভেতরের বাতাসই ঠিক করে কত দূর যাবে।' },
      { ask: 'বেলুন যেন সুতার শেষ মাথা ছোঁয়।', at: [0.85, 1], yes: 'যত বেশি বাতাস ভেতরে, তত বেশি ঠেলা, তত দূরে যাওয়া। রকেটও এভাবে চলে।' },
    ],
    build(k) {
      for (const x of [-1.7, 1.7]) { k.rod('#8b6a4a', 0.05, 1.6, [x, 0.8, 0]); k.box('#6a4e34', 0.4, 0.06, 0.4, [x, 0.03, 0]); }
      k.rod('#f4f4f4', 0.01, 3.4, [0, 1.5, 0], [0, 0, Math.PI / 2]);
      const bm = mat('#e5484d', { roughness: 0.35 });
      const bal = k.group(() => { k.rod(mat('#fff6cf'), 0.03, 0.4, [0, 0.0, 0], [0, 0, Math.PI / 2]); k.box('#cfd6e3', 0.04, 0.08, 0.06, [-0.12, -0.05, 0]); k.box('#cfd6e3', 0.04, 0.08, 0.06, [0.12, -0.05, 0]); });
      const body = k.ball(bm, 0.4); bal.add(body);
      const neck = k.cone(bm, 0.07, 0.15, [0, 0, 0], [0, 0, Math.PI / 2]); bal.add(neck);
      const air = k.swarm('#d8ecf6', 20, 0.05, 'ball', { transparent: true, opacity: 0.6 });
      const go = k.arrow('#57e4a0', [1, 0, 0], [0, 2.05, 0], 0.05), back = k.arrow('#9ad4ff', [-1, 0, 0], [0, 1.0, 0], 0.04);
      let s = 0;
      return {
        update(p, t, dt) {
          s += dt; const D = 2.85 * Math.pow(p, 1.15), T = 0.4 + 1.5 * Math.sqrt(p), cyc = T + 1.6; if (s > cyc) s = 0;
          const u = clamp((s - 0.6) / T), e = 1 - (1 - u) ** 2, left = s < 0.6 ? 1 : 1 - u;
          const r = 0.16 + 0.42 * p * (0.25 + 0.75 * left);
          const x = -1.35 + D * e; bal.position.set(Math.min(1.45, x), 1.5, 0);
          body.scale.set(1.25 * r / 0.4, r / 0.4, r / 0.4); body.position.set(0, -r - 0.02, 0); neck.position.set(-1.25 * r - 0.04, -r - 0.02, 0);
          const blowing = s > 0.6 && u < 1;
          for (let i = 0; i < 20; i++) { const w = (t * 2 + i / 20) % 1; air.put(i, bal.position.x - 1.25 * r - 0.1 - w * 0.7, 1.48 - r + Math.sin(i * 7) * w * 0.15, Math.cos(i * 5) * w * 0.15, blowing ? (1 - w) * (0.6 + p) : 0); } air.done();
          go.position.set(bal.position.x - 0.2, 2.05, 0); go.set(blowing ? 0.4 + p * 0.5 : 0); back.position.set(bal.position.x - 0.5, 1.5 - r, 0.3); back.set(blowing ? 0.3 + p * 0.4 : 0);
        },
        poke() { s = 0; },
      };
    },
  },

  'অদৃশ্য কালি': {
    ctl: 'বাতি কত কাছে', ends: ['অনেক দূরে', 'খুব কাছে'], start: 0.05,
    say: (p) => p < 0.3 ? 'লেবুর রসে লেখা শুকিয়ে অদৃশ্য। কাগজ সাদাই দেখাচ্ছে।' : p < 0.65 ? 'গরম বাতির তাপে রস একটু বাদামি হচ্ছে। লেখা আবছা ফুটছে!' : 'তাপে লেবুর রস জারিত হয়ে বাদামি। গোপন বার্তা পড়া যাচ্ছে! (বড়দের সঙ্গে করবে।)',
    goals: [
      { ask: 'লেখা আবছা আবছা দেখা যাক, এমন জায়গা খোঁজো।', at: [0.35, 0.62], yes: 'অল্প তাপে রস অল্প বাদামি হয়।' },
      { ask: 'এবার গোপন বার্তাটা পরিষ্কার পড়ো।', at: [0.75, 1], yes: 'বেশি তাপে লেবুর রসের জিনিসগুলো জারিত হয়ে গাঢ় বাদামি হয়।' },
    ],
    build(k) {
      bench(k, 3.2, 1.2, 0.55, [0, 0, 0]);
      const paper = k.tile('বিজ্ঞান মজার!', 1.8, 1.1, [-0.25, 1.15, -0.2], '#fbf8ee', '#7a4a1f', 0.03);
      paper.rotation.x = -0.15;
      const ink = paper.face.material as unknown as { opacity: number; color: { set(c: string): void } };
      k.model('polyLemon', 0.38, [-1.25, 0.55, 0.3]);
      k.rod('#f4f1ea', 0.012, 0.35, [-0.8, 0.6, 0.35], [0, 0, 1.3]); k.ball('#fff', 0.03, [-0.63, 0.64, 0.35]);
      const L = lamp(k, [1.35, 0.55, 0], true);
      const waves = k.swarm('#ffb05a', 18, 0.03, 'ball', { emissive: '#ff8a2a', emissiveIntensity: 0.6, transparent: true, opacity: 0.6 });
      return (p, t) => {
        const x = lerp(2.0, 1.15, p); L.g.position.x = x;
        const heat = ramp(p, 0.25, 0.95); ink.opacity = heat; L.bulb.color.set(p > 0.02 ? '#ffd27a' : '#fff3b0');
        for (let i = 0; i < 18; i++) { const u = (t * 0.9 + i / 18) % 1; waves.put(i, x - 0.52 - u * (x - 0.52 - 0.65), 1.3 + Math.sin(u * 9 + i) * 0.08 - (i % 3) * 0.12, 0, (1 - u) * (0.4 + p)); } waves.done();
      };
    },
  },

  'ডিম ভাসানো': {
    ctl: 'কত চামচ লবণ', ends: ['একটুও না', 'আট চামচ'], start: 0, tap: 'নেড়ে দাও',
    say: (p) => { const n = Math.round(p * 8); return n === 0 ? 'সাধারণ পানি ডিমের চেয়ে হালকা। ডিম তলায় বসে আছে।' : n < 4 ? `${num(n)} চামচ লবণ। পানি ঘন হচ্ছে, কিন্তু এখনও ডিমের চেয়ে হালকা।` : n < 6 ? `${num(n)} চামচে পানি প্রায় ডিমের সমান ঘন। ডিম উঠে মাঝপানিতে ঝুলছে!` : `${num(n)} চামচে লবণ-পানি ডিমের চেয়ে ঘন। ডিম ভেসে উঠল!`; },
    goals: [
      { ask: 'ডিম যেন তলায়ও না থাকে, ভেসেও না ওঠে।', at: [0.47, 0.68], yes: 'পানি আর ডিম প্রায় সমান ঘন হলে ডিম মাঝখানে ঝুলে থাকে।' },
      { ask: 'ডিমটা পুরো ভাসিয়ে তোলো।', at: [0.7, 1], yes: 'লবণ পানিকে ঘন করে। পানি ডিমের চেয়ে ঘন হলেই ডিম ভাসে।' },
    ],
    build(k) {
      const B = beaker(k, 0.75, 1.8, [0, 0, 0], '#bfe4ff'); B.fill(0.85);
      const egg = k.ball(mat('#f3e3c8', { roughness: 0.5 }), 0.25); egg.scale.set(0.85, 1.12, 0.85);
      const spoon = k.group(() => { k.rod(metal('#c6cede'), 0.02, 0.8, [0.35, 0.05, 0], [0, 0, 1.3]); k.ball(metal('#c6cede'), 0.12, [0, 0, 0]).scale.y = 0.35; k.ball('#ffffff', 0.08, [0, 0.03, 0]).scale.y = 0.5; }, [0.25, 2.1, 0]);
      const grains = k.swarm('#ffffff', 26, 0.022, 'box');
      const pile = k.lathe('#f4f6fb', [[0.001, 0.03], [0.5, 0.03], [0.001, 0.1]]);
      const tag = k.text('', 0.28, [1.25, 1.9, 0]);
      let y = 0.3, stir = 0;
      return {
        update(p, t, dt) {
          const n = Math.round(p * 8); stir = Math.max(0, stir - dt);
          const want = n < 4 ? 0.28 + n * 0.02 : n < 6 ? 0.75 + (n - 4) * 0.25 : 1.42;
          y = dt ? y + (want - y) * Math.min(1, dt * 2) : want;
          egg.position.set(0, y + Math.sin(t * 1.5) * (n >= 4 ? 0.02 : 0), 0); egg.rotation.z = n < 4 ? 1.2 : n < 6 ? 0.6 : 0.2;
          for (let i = 0; i < 26; i++) { const u = (t * 0.8 + i / 26) % 1; grains.put(i, 0.2 + Math.sin(i * 9) * 0.06, 2.05 - u * 0.6, Math.cos(i * 7) * 0.06, n > 0 && u < 0.9 ? 1 : 0); } grains.done();
          spoon.rotation.z = n > 0 ? -0.5 : 0; pile.scale.set(0.3 + 0.7 * (n / 8), (n / 8) * (1 - (stir > 0 ? 0.8 : 0)) + 0.001, 0.3 + 0.7 * (n / 8)); pile.visible = n > 0;
          B.liquid.color.copy(mixc('#bfe4ff', '#e9f2f6', n / 8)); tag.set(`${num(n)} চামচ`);
        },
        poke() { stir = 1; },
      };
    },
  },

  'মেঘ বানানো': {
    ctl: 'কতটা জোরে চেপে ছাড়ছ', ends: ['আলতো', 'খুব জোরে'], start: 0, tap: 'চেপে ছাড়ো',
    say: (p) => p < 0.1 ? 'বোতলে গরম পানির বাষ্প, মাথায় বরফ। চাপ না দিলে মেঘ হয় না।' : p < 0.55 ? 'চেপে ছাড়তেই ভেতরের চাপ কমে, বাতাস ঠান্ডা হয়। হালকা কুয়াশা দেখা দিল।' : 'জোরে চেপে হঠাৎ ছাড়লে চাপ অনেক কমে। বাষ্প ঠান্ডা হয়ে ছোট ফোঁটা হয়: বোতলে ঘন মেঘ!',
    goals: [
      { ask: 'একটা হালকা কুয়াশা বানাও।', at: [0.15, 0.45], yes: 'অল্প চাপ কমলে অল্প বাষ্প জমে ফোঁটা হয়।' },
      { ask: 'বোতলের ভেতরে ঘন মেঘ বানাও।', at: [0.75, 1], yes: 'চাপ যত বেশি কমে, বাতাস তত ঠান্ডা হয়, তত বেশি বাষ্প জমে মেঘ হয়। আকাশেও এভাবেই।' },
    ],
    build(k) {
      const bottle = k.group(() => {
        k.lathe(glass('#e8f4ff', 0.25), [[0.001, 0], [0.55, 0], [0.6, 0.1], [0.6, 1.45], [0.3, 1.85], [0.2, 2.0], [0.2, 2.1]]);
        k.rod(mat('#7ec3ee', { transparent: true, opacity: 0.6 }), 0.56, 0.3, [0, 0.16, 0]);
      });
      k.box(mat('#dff4ff', { transparent: true, opacity: 0.85, roughness: 0.05 }), 0.36, 0.25, 0.36, [0, 2.24, 0]);
      const cloud = k.swarm('#ffffff', 46, 0.13, 'ball', { transparent: true, opacity: 0.55 });
      const steam = k.swarm('#ffffff', 10, 0.04, 'ball', { transparent: true, opacity: 0.4 });
      const hands = [-1, 1].map((s) => k.arrow('#ffd24a', [-s, 0, 0], [s * 1.2, 0.9, 0], 0.06));
      let s = 0, fog = 0;
      return {
        update(p, t, dt) {
          s += dt; if (s > 4.5) s = 0;
          const squeeze = ramp(s, 0.2, 0.8) * (1 - ramp(s, 1.4, 1.55)), released = s > 1.45;
          const sq = 1 - squeeze * (0.1 + p * 0.25); bottle.scale.set(sq, 1, sq);
          hands.forEach((h, i) => { h.position.x = (i ? 1 : -1) * (0.62 * sq + 0.5); h.set(squeeze > 0.05 ? 0.42 : 0); });
          const target = released ? p * (1 - ramp(s, 3.2, 4.4)) : 0; fog = dt ? fog + (target - fog) * Math.min(1, dt * 6) : target;
          for (let i = 0; i < 46; i++) { const a = i * 2.399, r = 0.42 * Math.sqrt((i + 0.5) / 46); cloud.put(i, Math.cos(a) * r * sq, 0.6 + (i % 7) * 0.13 + Math.sin(t * 0.7 + i) * 0.03, Math.sin(a) * r * sq, fog * (0.8 + 0.5 * Math.sin(i * 1.7) ** 2)); } cloud.done();
          for (let i = 0; i < 10; i++) { const u = (t * 0.4 + i / 10) % 1; steam.put(i, Math.sin(i * 3) * 0.25, 0.35 + u * 0.4, Math.cos(i * 5) * 0.25, (1 - u) * 0.8); } steam.done();
        },
        poke() { s = 0; },
      };
    },
  },

  'ছায়া ঘড়ি': {
    ctl: 'দিনের কোন সময়', ends: ['সকাল ৭টা', 'বিকেল ৫টা'], start: 0.1, eye: 34,
    say: (p) => { const h = 7 + 10 * p; return h < 10.5 ? 'সকালে সূর্য পূর্ব দিকে, নিচুতে। তাই লাঠির ছায়া লম্বা, পড়ছে পশ্চিমে।' : h < 13.5 ? 'দুপুরে সূর্য সবচেয়ে উঁচুতে। লাঠির ছায়া এখন সবচেয়ে ছোট।' : 'বিকেলে সূর্য পশ্চিমে নামছে। ছায়া আবার লম্বা, এবার পড়ছে পূর্ব দিকে।'; },
    goals: [
      { ask: 'ছায়াকে সবচেয়ে ছোট করো। তখন কটা বাজে?', at: [0.45, 0.55], yes: 'দুপুর ১২টার কাছে সূর্য সবচেয়ে উঁচুতে, তাই ছায়া সবচেয়ে ছোট।' },
      { ask: 'বিকেল ৩টায় ছায়া কোন দাগে পড়ে? দেখো।', at: [0.77, 0.83], yes: 'প্রতিদিন একই সময়ে ছায়া একই দাগে পড়ে। তাই দাগ দেখে সময় বোঝা যায়।' },
    ],
    build(k) {
      k.rod('#b9a27a', 1.7, 0.08, [0, 0.04, 0]);
      k.rod('#6a4e34', 0.04, 0.6, [0, 0.38, 0]);
      const R = 1.45;
      for (let h = 7; h <= 17; h++) {
        const th = Math.PI * (h - 6) / 12, x = Math.cos(th) * R, z = Math.sin(th) * R;
        k.box(h === 12 ? '#e5484d' : '#ece4cf', 0.1, 0.05, 0.1, [x, 0.1, z]);
        if (h === 9 || h === 12 || h === 15) k.text(bn(String(h > 12 ? h - 12 : h)), 0.24, [x * 1.13, 0.3, z * 1.13], '#ffe6a3');
      }
      const shadow = k.box(mat('#2b2f3a', { transparent: true, opacity: 0.75 }), 1, 0.012, 0.07);
      const sun = k.nofit(k.ball(glow('#ffd54a'), 0.22));
      const clock = k.text('', 0.28, [0, 1.6, -0.4]);
      return (p) => {
        const h = 7 + 10 * p, th = Math.PI * (h - 6) / 12, el = (65 * Math.PI / 180) * Math.sin(th);
        sun.position.set(-Math.cos(th) * Math.cos(el) * 2.6, 0.08 + Math.sin(el) * 2.6, -Math.sin(th) * Math.cos(el) * 2.6);
        const L = Math.min(1.6, 0.56 / Math.tan(el)), dx = Math.cos(th), dz = Math.sin(th);
        shadow.scale.x = L; shadow.position.set(dx * L / 2, 0.09, dz * L / 2); shadow.rotation.y = -Math.atan2(dz, dx);
        const hh = Math.floor(h), mm = Math.round((h - hh) * 60 / 5) * 5;
        clock.set(`${bn(String(hh > 12 ? hh - 12 : hh))}:${bn(String(mm % 60).padStart(2, '0'))} ${h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : 'বিকেল'}`);
      };
    },
  },

  'চুম্বকের খেলা': {
    ctl: 'নিচে চুম্বক কোথায়', ends: ['বাঁয়ে', 'ডানে'], start: 0.1, eye: 38,
    say: (p) => p < 0.3 ? 'কাগজের নিচে চুম্বক। লোহার গুঁড়া তার চারপাশে বাঁকা রেখায় সাজল।' : p < 0.7 ? 'চুম্বক সরালে ক্লিপও সরে। কাগজ ভেদ করেই অদৃশ্য টান কাজ করছে!' : 'গুঁড়াগুলো দুই মেরুর মাঝে রেখা টেনেছে। এটাই চৌম্বক ক্ষেত্রের আকৃতি।',
    goals: [
      { ask: 'কাগজ না ছুঁয়ে ক্লিপটা কাগজের মাঝখানে আনো।', at: [0.45, 0.55], yes: 'চুম্বকের টান কাগজ ভেদ করে ক্লিপকে টেনে আনে।' },
      { ask: 'এবার ক্লিপটা ডান কোণে নিয়ে যাও।', at: [0.88, 1], yes: 'কাগজ চুম্বকীয় নয়, তাই টান আটকায় না।' },
    ],
    build(k) {
      for (const x of [-1.6, 1.6]) k.box('#8a6a4a', 0.2, 0.45, 1.6, [x, 0.225, 0]);
      k.box(mat('#fbf8ee', { transparent: true, opacity: 0.55, depthWrite: false }), 3.4, 0.02, 1.8, [0, 0.46, 0]);
      const mag = k.group(() => { k.box('#e5484d', 0.5, 0.18, 0.26, [0.25, 0, 0]); k.box('#3f6fd8', 0.5, 0.18, 0.26, [-0.25, 0, 0]); }, [0, 0.3, 0]);
      const fil = k.swarm('#2b2f3a', 160, 0.5, 'box');
      const clip = k.group(() => { const c = mat('#3fb8e8', { metalness: 0.5, roughness: 0.3 }); k.ring(c, 0.16, 0.025, [0, 0, 0], [-Math.PI / 2, 0, 0]); k.ring(c, 0.1, 0.025, [0.06, 0, 0], [-Math.PI / 2, 0, 0]); }, [0, 0.5, 0.5]);
      const m4 = new Matrix4(), q = new Quaternion(), e = new Euler(), v = new Vector3(), sc = new Vector3();
      let cx = -1;
      return (p, _t, dt) => {
        const x0 = lerp(-1.1, 1.1, p); mag.position.x = x0;
        let i = 0;
        for (let gx = 0; gx < 16; gx++) for (let gz = 0; gz < 10; gz++) {
          const x = -1.55 + gx * 0.207, z = -0.78 + gz * 0.173;
          const nx = x - (x0 + 0.42), sx = x - (x0 - 0.42), dN = Math.max(0.04, nx * nx + z * z) ** 1.5, dS = Math.max(0.04, sx * sx + z * z) ** 1.5;
          const bx = nx / dN - sx / dS, bz = z / dN - z / dS, B = Math.hypot(bx, bz);
          const str = clamp(B / 6);
          m4.compose(v.set(x, 0.48, z), q.setFromEuler(e.set(0, -Math.atan2(bz, bx), 0)), sc.set(0.06 + 0.12 * str, 0.02, 0.025)); fil.mesh.setMatrixAt(i++, m4);
        }
        fil.done();
        cx = dt ? cx + (x0 - cx) * Math.min(1, dt * 3) : x0; clip.position.x = cx;
      };
    },
  },

  '… ৬০টি': {
    ctl: 'তাকে কয়টা পরীক্ষা', ends: ['দশটা', 'ষাটটা'], start: 0,
    say: (p) => { const n = Math.round(10 + 50 * p); return n <= 12 ? 'এখানে দেখা দশটা পরীক্ষা আসলে একটা ছোট নমুনা।' : n < 45 ? `${num(n)}টা পরীক্ষা! পদার্থ, রসায়ন, জীব আর পৃথিবী বিজ্ঞান, সব রঙের।` : `${num(n)}টা পরীক্ষা। প্রতিটার পেছনে একটা করে বিজ্ঞানের নিয়ম লুকিয়ে আছে।`; },
    goals: [
      { ask: 'তাকে ঠিক তিরিশটা পরীক্ষা সাজাও।', at: [0.37, 0.43], yes: 'দশটা থেকে তিরিশ। প্রতিটা নতুন পরীক্ষা নতুন একটা নিয়ম দেখায়।' },
      { ask: 'সবগুলো, মানে প্রায় ষাটটা পরীক্ষা তাকে তোলো।', at: [0.95, 1], yes: 'সস্তা, সহজ জিনিস দিয়েই এত পরীক্ষা ঘরে বসে করা যায়।' },
    ],
    build(k) {
      k.box('#6a4e34', 3.9, 2.55, 0.1, [0, 1.3, -0.35]);
      for (let r = 0; r <= 6; r++) k.box('#8a6a4a', 3.9, 0.06, 0.7, [0, 0.05 + r * 0.42, 0]);
      for (const x of [-1.95, 1.95]) k.box('#8a6a4a', 0.08, 2.6, 0.7, [x, 1.3, 0]);
      const kinds = [
        k.swarm('#4f8cff', 60, 0.1, 'ball', { roughness: 0.3 }),
        k.swarm('#57d68d', 60, 0.1, 'drop'),
        k.swarm('#f2a03d', 60, 0.1, 'box'),
        k.swarm('#c983e8', 60, 0.11, 'ball'),
      ];
      const count = k.text('', 0.34, [0, 2.95, 0]);
      return (p, t) => {
        const n = Math.round(10 + 50 * p), used = [0, 0, 0, 0];
        for (let i = 0; i < 60; i++) {
          const col = i % 10, row = Math.floor(i / 10), kind = (i * 7 + row) % 4, slot = used[kind]!++;
          const pop = i < n ? 1 + (i === n - 1 ? Math.sin(t * 6) * 0.08 : 0) : 0;
          kinds[kind]!.put(slot, -1.7 + col * 0.378, 2.32 - row * 0.42 - 0.12 + (kind === 1 ? 0.05 : 0), 0, pop * (i < 10 ? 1.25 : 1));
        }
        kinds.forEach((s) => s.done());
        count.set(`${num(n)}টা পরীক্ষা`);
      };
    },
  },
};
export default scenes;
