/** শক্তি ও কাজ: eight experiments where energy is stored, moved and changed, never lost. */
import { type CategoryScenes, clamp, lerp, ramp, num, mat, metal, glass, glow, mixc, TAU } from './kit';
import { bulb, beam, flame, thermo, gearOutline } from './physics-parts';

/** A clock time in Bangla words: সকাল ৯টা, দুপুর ১২টা. */
function hourName(h: number) {
  const H = Math.round(h), hh = H > 12 ? H - 12 : H;
  const part = H < 12 ? (H < 7 ? 'ভোর' : 'সকাল') : H < 15 ? 'দুপুর' : H < 18 ? 'বিকেল' : 'সন্ধ্যা';
  return `${part} ${num(hh)}টা`;
}

const scenes: CategoryScenes = {
  'গতিশক্তি': {
    ctl: 'গাড়ির বেগ', ends: ['ধীরে', 'খুব জোরে'], start: 0, tap: 'আবার ছাড়ো',
    say: (p) => { const v = 1 + 3 * p; return v < 1.5 ? 'ধীরে চলা গাড়ির গতিশক্তি কম। ধাক্কায় বাক্স একটুখানি সরে।'
      : v < 2.3 ? 'বেগ প্রায় দ্বিগুণ, কিন্তু বাক্স সরল প্রায় চার গুণ দূরে! গতিশক্তি বাড়ে বেগের বর্গে।'
      : v < 3.3 ? 'বেগ তিন গুণ হলে গতিশক্তি নয় গুণ। বাক্স ছিটকে যায় অনেক দূর।'
      : 'বেগ চার গুণ, গতিশক্তি ষোলো গুণ! দ্রুত গাড়ির ধাক্কা তাই এত বিপজ্জনক।'; },
    goals: [
      { ask: 'বাক্সটাকে পতাকা পর্যন্ত, মানে চার গুণ দূরে পাঠাতে বেগ কত করবে?', at: [0.3, 0.367], yes: 'বেগ দ্বিগুণ হলেই গতিশক্তি চার গুণ, তাই বাক্সও চার গুণ দূরে যায়।' },
      { ask: 'গাড়িকে সবচেয়ে বেশি গতিশক্তি দাও।', at: [0.92, 1], yes: 'বেগ যত বেশি, গতিশক্তি তত বেশি, আর তা বাড়ে বেগের বর্গে।' },
    ],
    build(k) {
      k.box('#56637c', 4.2, 0.1, 1.2, [-0.25, -0.05, 0]);
      for (let i = 0; i < 11; i++) k.box('#7d8aa3', 0.02, 0.012, 1.1, [-2.25 + i * 0.4, 0.006, 0]);
      const wheels: { rotation: { z: number } }[] = [];
      const cart = k.group(() => {
        k.box('#e5484d', 0.6, 0.26, 0.5, [0, 0.3, 0]); k.box('#b8363b', 0.08, 0.3, 0.52, [0.3, 0.32, 0]);
        for (const x of [-0.18, 0.18]) for (const z of [-0.24, 0.24]) wheels.push(k.group(() => { k.rod('#1b1f29', 0.11, 0.06, [0, 0, 0], [Math.PI / 2, 0, 0]); k.box('#c6cede', 0.14, 0.03, 0.07); }, [x, 0.11, z]));
      });
      const box = k.group(() => { k.box('#d59a52', 0.5, 0.5, 0.5, [0, 0.25, 0]); k.box('#b07a3a', 0.52, 0.08, 0.52, [0, 0.42, 0]); });
      k.group(() => { k.rod('#e8e8ee', 0.025, 1.0, [0, 0.5, 0]); k.shape('#57e4a0', [[0, 1.0], [0.36, 0.87], [0, 0.74]], 0.03); }, [0.25, 0, -0.45]);
      k.text('চার গুণ দূর', 0.26, [0.3, 1.25, -0.45], '#9dffcb');
      const ke = k.bar('#ff9f43', 0.34, 1.9, [-2.1, 0, -0.5], 'গতিশক্তি');
      const sp = k.text('', 0.3, [-1.3, 1.05, 0]);
      cart.scale.setScalar(1.3); box.scale.setScalar(1.2);
      let last = 0, prev = -1;
      const S = { s: 0 };
      return {
        update(p, t, dt) {
          const v = 1 + 3 * p, u = 0.8 * v, x0 = -2.0, run = 1.1, tHit = run / u, d = 0.1 * v * v, a = (u * u) / (2 * d), tSl = u / a;
          if (Math.abs(p - prev) > 0.04) { prev = p; S.s = 0; }
          S.s += dt; if (S.s > tHit + tSl + 1.6) S.s = 0; const s = S.s;
          let cx: number, bx: number;
          if (s < tHit) { cx = x0 + u * s; bx = -0.15; } else { cx = x0 + run; const q = Math.min(s - tHit, tSl); bx = -0.15 + u * q - 0.5 * a * q * q; }
          wheels.forEach((w) => { w.rotation.z -= (cx - last) / 0.11; }); last = cx;
          cart.position.x = cx; box.position.x = bx;
          ke.set(v * v / 16); sp.set(`বেগ ${num(v, 1)}`); sp.position.x = cx;
          void t;
        },
        poke() { S.s = 0; },
      };
    },
  },

  'স্থিতিশক্তি': {
    ctl: 'কত উঁচু থেকে ফেলবে', ends: ['নিচু', 'অনেক উঁচু'], start: 0.4, tap: 'আবার ফেলো',
    say: (p) => { const h = lerp(0.3, 2, p); return h < 0.7 ? 'নিচু জায়গায় লোহার টুকরোর স্থিতিশক্তি কম। খুঁটি সামান্য ঢোকে।'
      : h < 1.4 ? 'উঁচুতে তুললে স্থিতিশক্তি জমে। পড়ার সময় তা গতিশক্তি হয়ে খুঁটিকে ঠোকে।'
      : 'অনেক উঁচুতে অনেক স্থিতিশক্তি! পড়ে এসে খুঁটিকে মাটির গভীরে ঢুকিয়ে দেয়।'; },
    goals: [
      { ask: 'খুঁটিটাকে সবচেয়ে গভীরে পুঁতে দাও।', at: [0.88, 1], yes: 'যত উঁচু থেকে পড়ে, তত বেশি স্থিতিশক্তি জমা থাকে, তত জোরে ঠোকে।' },
      { ask: 'এবার খুঁটি যেন প্রায় না ঢোকে।', at: [0, 0.1], yes: 'নিচু জায়গায় স্থিতিশক্তি কম, তাই ধাক্কাও দুর্বল।' },
    ],
    build(k) {
      const G = 0.7;
      k.box(mat('#7a5534', { transparent: true, opacity: 0.78 }), 2.4, G, 1.2, [0, G / 2, 0]); k.box('#5b8f3a', 2.42, 0.05, 1.22, [0, G + 0.01, 0]);
      const peg = k.group(() => { k.box('#c79a5c', 0.2, 0.9, 0.2, [0, -0.45, 0]); k.cone('#c79a5c', 0.14, 0.2, [0, -1.0, 0], [Math.PI, Math.PI / 4, 0]); k.box('#9b6f3a', 0.22, 0.04, 0.22, [0, -0.02, 0]); });
      for (const x of [-0.36, 0.36]) k.box(metal('#8b95a8'), 0.06, 2.9, 0.06, [x, G + 1.45, 0]);
      k.box(metal('#8b95a8'), 0.8, 0.08, 0.08, [0, G + 2.9, 0]);
      const w = k.group(() => { k.box(metal('#4a5263'), 0.6, 0.32, 0.4, [0, 0.16, 0]); k.box('#ffd24a', 0.62, 0.05, 0.42, [0, 0.3, 0]); });
      const rope = beam(k, '#e9dcc0', 0.012);
      const rule = k.group(() => { k.box('#f4d58a', 0.1, 2.1, 0.05, [0, 1.05, 0]); for (let i = 0; i <= 20; i++) k.box('#6b4e22', i % 5 ? 0.06 : 0.12, 0.012, 0.06, [0.01, i * 0.1, 0.005]); }, [-0.75, 1.05, 0]);
      void rule;
      const hTxt = k.text('', 0.24, [-1.35, 2.2, 0]);
      const pe = k.bar('#5aa9ff', 0.3, 1.7, [1.45, G + 0.3, 0], 'স্থিতি'), kin = k.bar('#ff9f43', 0.3, 1.7, [2.15, G + 0.3, 0], 'গতি');
      const dust = k.swarm('#a57c4f', 12, 0.04);
      let s = 0, prev = -1;
      return {
        update(p, _t, dt) {
          if (Math.abs(p - prev) > 0.04) { prev = p; s = 0; }
          const h = lerp(0.3, 2, p), top0 = G + 0.35, d = 0.12 * h, tf = Math.sqrt(2 * h / 9.8) * 1.6;
          s += dt; const L = 0.6 + tf + 0.25 + 1.6; if (s > L) s = 0;
          const fall = clamp((s - 0.6) / tf), sink = clamp((s - 0.6 - tf) / 0.2);
          const pegTop = top0 - d * (1 - (1 - sink) * (1 - sink));
          const wy = s < 0.6 ? top0 + h : pegTop + h * (1 - fall * fall);
          peg.position.y = pegTop; w.position.y = wy; rope.put([0, wy + 0.32, 0], [0, G + 2.9, 0]); rope.visible = s < 0.6;
          hTxt.set(`উচ্চতা ${num(h, 1)} মি`); hTxt.position.y = top0 + h;
          const left = s < 0.6 ? 1 : 1 - fall * fall; pe.set(h / 2 * left); kin.set(sink > 0 ? (1 - sink) * h / 2 : h / 2 * (1 - left));
          for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = sink * 0.5; dust.put(i, Math.cos(a) * r, G + 0.05 + Math.sin(sink * Math.PI) * 0.15, Math.sin(a) * r * 0.6, sink > 0 && sink < 1 ? 1 - sink : 0); } dust.done();
        },
        poke() { s = 0; },
      };
    },
  },

  'শক্তির রূপান্তর': {
    ctl: 'বালির বস্তা কত ভারী', ends: ['খালি', 'খুব ভারী'], start: 0.4, tap: 'বস্তা আবার তোলো',
    say: (p) => { const m = p * 12; return m < 1.5 ? 'বস্তা খুব হালকা, ঘর্ষণকে হারাতে পারছে না। শক্তি রূপ বদলাচ্ছে না, বাতিও নেভা।'
      : m < 8 ? 'নামতে থাকা বস্তার স্থিতিশক্তি হয় ঘোরার শক্তি, তারপর বিদ্যুৎ, তারপর আলো আর তাপ।'
      : 'ভারী বস্তায় বেশি শক্তি জমা, তাই বাতি বেশি উজ্জ্বল। বস্তা নিচে নামলেই শক্তি শেষ!'; },
    goals: [
      { ask: 'বাতিটা সবচেয়ে উজ্জ্বল করে জ্বালাও।', at: [0.85, 1], yes: 'ভারী বস্তা নামলে বেশি স্থিতিশক্তি বদলে আলো হয়।' },
      { ask: 'এমন বস্তা দাও যাতে বাতি জ্বলেই না।', at: [0, 0.1], yes: 'ঘর্ষণ হারাতে না পারলে বস্তা নামে না, শক্তিও রূপ বদলায় না।' },
    ],
    build(k) {
      k.box('#56637c', 3.4, 0.08, 1, [0.2, -0.04, 0]);
      k.box('#6f5a44', 0.16, 2.9, 0.16, [-1.1, 1.45, -0.2]); k.box('#6f5a44', 1.5, 0.14, 0.16, [-0.45, 2.85, -0.2]);
      k.box('#e8ecf3', 0.7, 0.5, 0.36, [0, 2.6, 0]);
      const drum = k.group(() => { k.rod(metal('#9aa3b2'), 0.16, 0.42, [0, 0, 0], [Math.PI / 2, 0, 0]); k.box('#4a5263', 0.03, 0.3, 0.44); }, [0, 2.6, 0.2]);
      const cog = k.group(() => { k.shape(metal('#d0a040'), gearOutline(10, 0.13, 0.04), 0.05); k.ball('#4a5263', 0.03, [0, 0, 0.04]); }, [0.22, 2.75, 0.21]);
      const rope = beam(k, '#e9dcc0', 0.014);
      const bag = k.group(() => { k.lathe('#c7a36a', [[0, -0.32], [0.24, -0.28], [0.3, -0.05], [0.26, 0.18], [0.1, 0.28], [0, 0.3]]); k.ring('#8a6a3a', 0.1, 0.03, [0, 0.27, 0]); });
      k.tube('#d9722e', [[0.35, 2.55, 0], [0.9, 2.4, 0], [1.25, 1.6, 0], [1.3, 1.17, 0]], 0.025);
      const lamp = bulb(k, [1.3, 1.15, 0], 1.25); lamp.rotation.z = Math.PI;
      const heat = k.swarm('#ff8a5c', 10, 0.035, 'ball', { emissive: '#ff6a3a', emissiveIntensity: 0.6 });
      k.text('স্থিতিশক্তি', 0.22, [-0.65, 1.9, 0.3], '#a8d4ff'); k.text('ঘোরা', 0.22, [0.2, 3.1, 0.2], '#ffd59a');
      k.text('বিদ্যুৎ', 0.22, [1.25, 2.6, 0], '#7fe3ff'); k.text('আলো ও তাপ', 0.22, [1.6, 0.25, 0], '#ffe28a');
      let s = 0, prev = -1;
      return {
        update(p, t, dt) {
          const m = p * 12, moving = m >= 1.5, top = 2.05, bottom = 0.4, v = 0.45, T = (top - bottom) / v;
          if (Math.abs(p - prev) > 0.04) { prev = p; s = 0; }
          s += dt; if (s > T + 1.2) s = 0;
          const y = moving ? Math.max(bottom, top - v * s) : top, running = moving && y > bottom;
          bag.position.set(-0.16, y, 0.2); bag.scale.setScalar(0.55 + Math.cbrt(Math.max(0.05, m) / 12) * 0.6);
          rope.put([-0.16, y + 0.3 * bag.scale.y, 0.2], [-0.16, 2.6, 0.2]);
          if (running) { drum.rotation.z += v * dt / 0.16; cog.rotation.z -= v * dt / 0.16 * 4; }
          const b = running ? clamp((m - 1.5) / 10.5) * 0.9 + 0.1 : 0; lamp.set(b);
          for (let i = 0; i < 10; i++) { const u = (t * 0.6 + i / 10) % 1; heat.put(i, 1.3 + (i % 2 ? 0.42 : -0.42) + Math.sin(i * 2.3 + t * 3) * 0.06, 0.55 + u * 0.7, 0.1, b > 0.05 ? (1 - u) * b * 1.4 : 0); } heat.done();
        },
        poke() { s = 0; },
      };
    },
  },

  'শক্তির সংরক্ষণ': {
    ctl: 'বাতাসের ঘর্ষণ', ends: ['একদম নেই', 'অনেক'], start: 0.5, tap: 'আবার ছাড়ো',
    say: (p) => p < 0.05 ? 'ঘর্ষণ নেই, তাই দোলক প্রতিবার ঠিক দাগ পর্যন্ত ওঠে। মোট শক্তি একই থাকে।'
      : p < 0.6 ? 'ঘর্ষণে একটু একটু শক্তি তাপ হয়ে যায়। দোলক কম উঁচুতে ওঠে, তবু মোট শক্তি একই।'
      : 'ঘর্ষণ বেশি, দোলক দ্রুত থামে। সব শক্তি তাপ হয়ে গেছে, হারায়নি একটুও।',
    goals: [
      { ask: 'এমন দোলক বানাও যা প্রতিবার সবুজ দাগ পর্যন্ত ওঠে।', at: [0, 0.05], yes: 'ঘর্ষণ না থাকলে স্থিতিশক্তি আর গতিশক্তির যোগফল একই থাকে।' },
      { ask: 'দোলককে সবচেয়ে তাড়াতাড়ি থামাও। শক্তি কোথায় গেল, দেখো।', at: [0.85, 1], yes: 'শক্তি হারায়নি, ঘর্ষণে সবটা তাপ হয়ে গেছে।' },
    ],
    build(k) {
      const L = 1.8, py = 2.75, th0 = 55 * Math.PI / 180;
      k.box('#56637c', 3.8, 0.08, 1, [0.3, -0.04, 0]);
      for (const x of [-1.5, 1.1]) k.box('#6f5a44', 0.12, py + 0.05, 0.12, [x, py / 2, -0.3]);
      k.box('#6f5a44', 2.75, 0.12, 0.12, [-0.2, py, -0.3]); k.box(metal('#9aa3b2'), 0.1, 0.1, 0.4, [0, py, -0.1]);
      const yRel = py - L * Math.cos(th0);
      k.box(glow('#57e4a0'), 2.6, 0.025, 0.025, [-0.2, yRel, 0]);
      const str = beam(k, '#e9dcc0', 0.012), bob = k.ball(metal('#e0b13c'), 0.18);
      const H = 2.1, col = k.group(() => { k.box(glass('#b9c7dd', 0.15), 0.42, H, 0.42, [0, H / 2, 0]); }, [1.9, 0.2, 0]);
      const segs = ['#5aa9ff', '#ff9f43', '#ff5e5e'].map((c) => k.box(mat(c, { emissive: c, emissiveIntensity: 0.2 }), 0.36, 1, 0.36, [1.9, 0, 0]));
      k.text('স্থিতি', 0.22, [2.55, 0.6, 0], '#a8d4ff'); k.text('গতি', 0.22, [2.55, 1.2, 0], '#ffc98a'); k.text('তাপ', 0.22, [2.55, 1.8, 0], '#ffaaaa'); k.text('মোট শক্তি', 0.24, [1.9, 2.6, 0]);
      void col;
      let th = th0, w = 0, s = 0, prev = -1;
      return {
        update(p, _t, dt) {
          const b = lerp(0, 0.9, p) * (p < 0.05 ? 0 : 1), g = 9.8;
          s += dt; if (s > 9 || Math.abs(p - prev) > 0.03) { s = 0; th = th0; w = 0; prev = p; }
          const n = Math.ceil(dt / 0.004); for (let i = 0; i < n; i++) { const h = dt / n; w += (-(g / L) * Math.sin(th) - b * w) * h; th += w * h; }
          const x = Math.sin(th) * L, y = py - Math.cos(th) * L; bob.position.set(x, y, 0); str.put([0, py, 0], [x, y, 0]);
          const E0 = g * L * (1 - Math.cos(th0)), PE = g * L * (1 - Math.cos(th)), KE = 0.5 * L * L * w * w, tot = PE + KE, heat = Math.max(0, E0 - tot);
          const f = H / E0, hs = [PE * f * (tot > E0 ? E0 / tot : 1), KE * f * (tot > E0 ? E0 / tot : 1), heat * f];
          let base = 0.2; segs.forEach((m, i) => { const hh = Math.max(0.001, hs[i]!); m.scale.y = hh; m.position.y = base + hh / 2; base += hs[i]!; });
        },
        poke() { prev = -1; },
      };
    },
  },

  'নবায়নযোগ্য শক্তি': {
    ctl: 'কত বছর পার হলো', ends: ['আজ', 'অনেক বছর পর'], start: 0, tap: 'জোরে হাওয়া দাও',
    say: (p) => p < 0.3 ? 'দুটো বাতিই জ্বলছে। বামে কয়লা পুড়ে ধোঁয়া উঠছে, ডানে বাতাস শুধু পাখা ঘোরাচ্ছে।'
      : p < 0.8 ? 'কয়লার স্তূপ ছোট হয়ে আসছে। একবার পোড়া কয়লা আর কখনো ফেরে না।'
      : 'কয়লা শেষ, বাম বাতি নিভে গেছে। বাতাস রোজ আবার বয়, তাই ডান বাতি জ্বলছেই।',
    goals: [
      { ask: 'কয়লা ফুরিয়ে যাক, কিন্তু একটা বাতি তবু জ্বলুক।', at: [0.82, 1], yes: 'বাতাস ফুরোয় না। এটাই নবায়নযোগ্য শক্তি।' },
      { ask: 'কয়লা যখন অর্ধেক, তখন বাতাসের পাখা কি একটুও কমেছে? দেখো।', at: [0.3, 0.5], yes: 'না! বাতাস ব্যবহার করলেও কমে না, প্রতিদিন আবার আসে।' },
    ],
    build(k) {
      k.box('#5f8f4a', 4.4, 0.08, 1.3, [0, -0.04, 0]);
      // coal side
      k.box('#8a8f99', 0.9, 0.7, 0.6, [-1.6, 0.35, -0.2]); k.rod('#9aa0aa', 0.12, 1.2, [-1.35, 1.2, -0.2]); k.box('#e5484d', 0.26, 0.06, 0.26, [-1.35, 1.78, -0.2]);
      const coal = k.cone('#1d1f24', 0.45, 0.5, [-0.85, 0.25, 0.15]); const lumps = k.swarm('#2a2c33', 14, 0.07, 'box');
      const smoke = k.swarm('#9aa0aa', 16, 0.11, 'ball', { transparent: true, opacity: 0.7 });
      const lampA = bulb(k, [-1.6, 0.72, 0.3], 0.9);
      // wind side
      k.rod('#e8ecf3', 0.06, 2.0, [1.3, 1.0, -0.1]); k.box('#e8ecf3', 0.16, 0.16, 0.3, [1.3, 2.0, -0.05]);
      const rotor = k.group(() => { for (let i = 0; i < 3; i++) k.group((g) => { g.rotation.z = i / 3 * TAU; k.shape('#f4f6fb', [[0, 0.04], [0.85, 0.05], [0.9, 0], [0, -0.06]], 0.03); }); k.ball('#c9ced8', 0.07); }, [1.3, 2.0, 0.13]);
      k.box('#d9a55c', 0.7, 0.55, 0.5, [0.45, 0.28, 0.1]); k.shape('#b04a31', [[-0.42, 0], [0.42, 0], [0, 0.32]], 0.56, [0.45, 0.55, 0.1]);
      const lampB = bulb(k, [0.45, 0.62, 0.45], 0.9);
      k.text('কয়লা', 0.24, [-0.85, 0.85, 0.3]); k.text('বাতাস', 0.24, [1.85, 2.4, 0]);
      let gust = 0, ang = 0;
      return {
        update(p, t, dt) {
          const left = clamp(1 - 1.25 * p); gust = Math.max(0, gust - dt);
          coal.scale.setScalar(Math.max(0.001, Math.cbrt(left))); coal.position.y = 0.25 * Math.cbrt(left);
          for (let i = 0; i < 14; i++) lumps.put(i, -0.85 + Math.cos(i * 2.4) * 0.5, 0.06, 0.15 + Math.sin(i * 2.4) * 0.3, left > i / 14 ? 1 : 0); lumps.done();
          for (let i = 0; i < 16; i++) { const u = (t * 0.25 + i / 16) % 1; smoke.put(i, -1.35 + u * 0.6 + Math.sin(i + t) * 0.05, 1.85 + u * 1.0, -0.2, left > 0 ? 0.6 + u : 0); } smoke.done();
          lampA.set(left > 0 ? 1 : 0); lampB.set(1);
          ang += dt * (2.2 + gust * 5); rotor.rotation.z = -ang;
        },
        poke() { gust = 1.5; },
      };
    },
  },

  'সৌরশক্তি': {
    ctl: 'দিনের কোন সময়', ends: ['ভোর ৬টা', 'সন্ধ্যা ৬টা'], start: 0.05,
    say: (p) => { const h = 6 + 12 * p; return h < 7.5 ? 'ভোরে সূর্য নিচু, আলো তেরছা পড়ে। প্যানেল সামান্য বিদ্যুৎ দেয়।'
      : h < 10.5 ? 'সূর্য উঠছে, প্যানেলে আলো বাড়ছে। পাখা ঘোরে, বাড়তি বিদ্যুৎ ব্যাটারিতে জমে।'
      : h < 13.5 ? 'দুপুরে সূর্য সবচেয়ে উঁচুতে। প্যানেল এখন সবচেয়ে বেশি বিদ্যুৎ দিচ্ছে।'
      : h < 16.8 ? 'বিকেলে আলো কমছে, বিদ্যুৎও কমছে। ব্যাটারি প্রায় ভরে এসেছে।'
      : 'সন্ধ্যায় প্যানেল প্রায় চুপ। রাতে বাতি জ্বলবে দিনে জমানো ব্যাটারির বিদ্যুতে।'; },
    goals: [
      { ask: 'প্যানেল সবচেয়ে বেশি বিদ্যুৎ দেবে কখন?', at: [0.45, 0.55], yes: 'দুপুরে সূর্য সবচেয়ে উঁচুতে, আলো প্যানেলে প্রায় সোজা পড়ে।' },
      { ask: 'রাতের জন্য ব্যাটারি সবচেয়ে ভরা থাকবে কখন?', at: [0.92, 1], yes: 'সারা দিনের বাড়তি বিদ্যুৎ জমে জমে সন্ধ্যায় ব্যাটারি ভরে যায়।' },
    ],
    build(k) {
      k.box('#5f8f4a', 4.4, 0.08, 1.3, [0, -0.04, 0]);
      k.box('#e2c79a', 1.3, 0.85, 0.9, [-0.2, 0.43, 0]); k.box('#8a5a3a', 1.45, 0.08, 1.05, [-0.2, 0.9, 0]);
      k.box('#5a3a26', 0.3, 0.5, 0.02, [-0.4, 0.25, 0.46]);
      const panel = k.group(() => { k.box('#1f3c78', 1.2, 0.05, 0.8); for (let i = -2; i <= 2; i++) k.box('#9fb6e0', 0.01, 0.052, 0.8, [i * 0.24, 0, 0]); for (const z of [-0.2, 0.2]) k.box('#9fb6e0', 1.2, 0.052, 0.01, [0, 0, z]); }, [-0.2, 1.05, 0]);
      panel.rotation.z = 0.08;
      const fan = k.group(() => { for (let i = 0; i < 3; i++) k.group((g) => { g.rotation.z = i / 3 * TAU; k.box('#e8ecf3', 0.06, 0.24, 0.02, [0, 0.13, 0]); }); k.ball('#8b95a8', 0.04); }, [0.12, 0.55, 0.47]);
      const lamp = bulb(k, [-0.75, 0.55, 0.46], 0.55);
      const sun = k.ball(glow('#ffd34d'), 0.26); const halo = k.ball(glow('#ffb52e', 0.3), 0.4); k.nofit(halo);
      const rays = [0, 1, 2].map(() => beam(k, '#ffe28a', 0.018, 0.7));
      const pw = k.bar('#57e4a0', 0.32, 1.7, [1.25, 0, 0], 'বিদ্যুৎ'), bat = k.bar('#5aa9ff', 0.32, 1.7, [2.05, 0, 0], 'ব্যাটারি');
      const clock = k.text('', 0.3, [-1.75, 3.0, 0]);
      let ang = 0;
      return {
        update(p, _t, dt) {
          const h = 6 + 12 * p, e = Math.PI * (h - 6) / 12, P = Math.max(0, Math.sin(e));
          const sx = -1.9 * Math.cos(e) - 0.2, sy = 0.9 + 1.6 * Math.sin(e); sun.position.set(sx, sy, -0.6); halo.position.copy(sun.position);
          rays.forEach((r, i) => { r.put([sx, sy, -0.6], [-0.6 + i * 0.4, 1.1 + (i - 1) * 0.03, 0]); r.visible = P > 0.06; });
          pw.set(P); bat.set(0.05 + 0.95 * (1 - Math.cos(e)) / 2); ang += dt * P * 14; fan.rotation.z = -ang; lamp.set(h > 16.8 ? 0.9 : 0);
          clock.set(hourName(h));
        },
      };
    },
  },

  'জলবিদ্যুৎ': {
    ctl: 'বাঁধে পানি কত উঁচু', ends: ['প্রায় খালি', 'কানায় কানায়'], start: 0.4, tap: 'গেট খোলো',
    say: (p) => { const lv = lerp(0.15, 2.3, p); return lv < 0.35 ? 'পানি নলের মুখের নিচে। নিচে পড়ার মতো পানি নেই, টারবাইন থেমে আছে।'
      : lv < 1.2 ? 'পানি অল্প উঁচু থেকে পড়ছে। টারবাইন ধীরে ঘোরে, অল্প কয়টা বাতি জ্বলে।'
      : lv < 2 ? 'পানি উঁচু হলে জমা স্থিতিশক্তি বেশি। টারবাইন জোরে ঘোরে, বেশি বিদ্যুৎ।'
      : 'বাঁধ ভরা! অনেক উঁচু থেকে জোরে পানি পড়ছে, সব বাতি জ্বলছে।'; },
    goals: [
      { ask: 'পাঁচটা বাতিই পুরো জ্বালাও।', at: [0.95, 1], yes: 'পানি যত উঁচু থেকে পড়ে, তত জোরে টারবাইন ঘোরে।' },
      { ask: 'টারবাইন থামিয়ে দাও।', at: [0, 0.09], yes: 'পানি নল পর্যন্ত না পৌঁছালে পড়ার মতো কিছু নেই, বিদ্যুৎও নেই।' },
    ],
    build(k) {
      k.box('#6b7a5a', 4.6, 0.08, 1.2, [0.1, -0.04, 0]);
      const water = k.box(mat('#3f9fd8', { transparent: true, opacity: 0.7, roughness: 0.1 }), 1.3, 1, 1.0, [-1.55, 0.5, 0]);
      k.box(glass('#d8ecf6', 0.1), 1.32, 2.4, 1.02, [-1.55, 1.2, 0]);
      k.shape('#9aa0aa', [[-0.95, 0], [-0.3, 0], [-0.75, 2.45], [-0.95, 2.45]], 1.1);
      const pipe: [number, number, number][] = [[-0.92, 0.35, 0], [-0.55, 0.3, 0], [0.05, 0.3, 0]];
      k.tube('#5a6478', pipe, 0.09);
      const turb = k.group(() => { for (let i = 0; i < 8; i++) k.group((g) => { g.rotation.z = i / 8 * TAU; k.box('#d0a040', 0.05, 0.25, 0.3, [0, 0.14, 0]); }); k.rod(metal('#c6cede'), 0.05, 0.36, [0, 0, 0], [Math.PI / 2, 0, 0]); }, [0.3, 0.3, 0]);
      k.box(glass('#d8ecf6', 0.15), 0.62, 0.62, 0.42, [0.3, 0.31, 0]); k.box('#4a5263', 0.5, 0.4, 0.4, [0.3, 0.82, 0]);
      const jet = k.swarm('#7fc8f0', 30, 0.045);
      k.tube('#d9722e', [[0.5, 0.95, 0], [0.9, 1.3, 0], [2.4, 1.3, 0]], 0.022);
      const lamps = [0, 1, 2, 3, 4].map((i) => bulb(k, [0.95 + i * 0.36, 1.3, 0], 0.7));
      lamps.forEach((l) => { l.rotation.z = Math.PI; });
      k.text('বিদ্যুৎ', 0.24, [1.65, 1.75, 0], '#ffe28a');
      let ang = 0, boost = 0;
      return {
        update(p, t, dt) {
          const lv = lerp(0.15, 2.3, p), head = Math.max(0, lv - 0.35), flowV = Math.sqrt(head) * (1 + boost); boost = Math.max(0, boost - dt * 0.5);
          water.scale.y = lv; water.position.y = lv / 2;
          ang += dt * flowV * 6; turb.rotation.z = -ang;
          const P = Math.pow(head / 1.95, 1.5) * 5;
          lamps.forEach((l, i) => l.set(clamp(P - i)));
          for (let i = 0; i < 30; i++) { const u = (t * (0.3 + flowV * 0.8) + i / 30) % 1; const x = u < 0.7 ? lerp(-0.9, 0.3, u / 0.7) : lerp(0.3, 1.4, (u - 0.7) / 0.3); const y = u < 0.7 ? 0.3 : 0.3 - (u - 0.7) * 0.7; jet.put(i, x, Math.max(0.04, y), Math.sin(i * 3) * 0.05, head > 0 ? 1 : 0); } jet.done();
        },
        poke() { boost = 0.6; },
      };
    },
  },

  'জ্বালানি': {
    ctl: 'চুলায় কয়টা কাঠ', ends: ['একটাও না', 'পাঁচটা'], start: 0.4, steps: 6, tap: 'আবার জ্বালাও',
    say: (p) => { const n = Math.round(p * 5); return n === 0 ? 'চুলায় জ্বালানি নেই, তাই আগুনও নেই। পানি ঠান্ডাই থাকে।'
      : n < 4 ? `${num(n)}টা কাঠ পুড়ে যে তাপ দিল, তাতে পানি গরম হলো, কিন্তু ফুটল না।`
      : `${num(n)}টা কাঠের তাপে পানি ফুটছে! পোড়া কাঠ ছাই হয়ে যায়, আর জ্বলে না।`; },
    goals: [
      { ask: 'পানি ফোটাতে কমপক্ষে কয়টা কাঠ লাগবে?', at: [0.75, 0.85], yes: 'চারটা কাঠের তাপেই পানি ১০০ ডিগ্রিতে পৌঁছে ফোটে।' },
      { ask: 'জ্বালানি ছাড়া পানি কি গরম হয়? দেখো।', at: [0, 0.05], yes: 'জ্বালানি না পুড়লে তাপ তৈরি হয় না।' },
    ],
    build(k) {
      k.box('#56637c', 3.2, 0.08, 1.2, [0.3, -0.04, 0]);
      k.lathe('#b5693c', [[0.62, 0], [0.6, 0.5], [0.5, 0.62], [0.42, 0.62], [0.5, 0.5], [0.52, 0.05], [0, 0.05]]);
      k.box('#2a1a12', 0.5, 0.32, 0.1, [0, 0.2, 0.55]);
      const sticks = [0, 1, 2, 3, 4].map((i) => k.rod('#8a5a32', 0.045, 0.8, [-0.18 + i * 0.09, 0.12, 0.45 + (i % 2) * 0.04], [Math.PI / 2 - 0.12, 0, (i - 2) * 0.1]));
      const ash = k.swarm('#8f8f8f', 20, 0.035);
      const fire = flame(k, [0, 0.1, 0.62], 1.1);
      k.lathe(metal('#a9b2c2'), [[0, 0.62], [0.4, 0.62], [0.44, 0.7], [0.46, 1.15], [0.48, 1.18], [0, 1.18]]);
      const wat = k.rod(mat('#4aa8e0', { transparent: true, opacity: 0.85 }), 0.42, 0.4, [0, 0.9, 0]);
      const bub = k.swarm('#e6f7ff', 14, 0.03); const steam = k.swarm('#e8eef6', 12, 0.08, 'ball', { transparent: true, opacity: 0.5 });
      const smoke = k.swarm('#6f737c', 10, 0.07, 'ball', { transparent: true, opacity: 0.55 });
      const th = thermo(k, [1.2, 0, 0], 1.8);
      const tTxt = k.text('', 0.3, [1.2, 2.2, 0]);
      let s = 0, prevN = -1;
      return {
        update(p, t, dt) {
          const n = Math.round(p * 5); if (n !== prevN) { prevN = n; s = 0; } s += dt; if (s > 6) s = 0;
          const burn = clamp((s - 0.2) / 3), burning = n > 0 && s > 0.2 && burn < 1;
          sticks.forEach((st, i) => { st.visible = i < n && burn < 1; st.scale.y = 1 - burn * 0.8; (st.material as { color: { set(c: string): void } }).color.set(burn > 0 ? '#3a2418' : '#8a5a32'); });
          for (let i = 0; i < 20; i++) ash.put(i, -0.2 + (i % 10) * 0.045, 0.08, 0.55 + Math.floor(i / 10) * 0.08, i < n * 4 && burn > 0.3 ? burn : 0); ash.done();
          fire.set(burning ? 0.4 + n * 0.12 : 0, t);
          const T = Math.min(100, 25 + 19 * n * burn); th.set((T - 0) / 110); tTxt.set(`${num(T)}°`);
          (wat.material as { color: { copy(c: unknown): void } }).color.copy(mixc('#4aa8e0', '#9ad0f0', (T - 25) / 75));
          const boil = T >= 100;
          for (let i = 0; i < 14; i++) { const u = (t * 1.2 + i / 14) % 1; bub.put(i, Math.sin(i * 2.1) * 0.3, 0.72 + u * 0.36, Math.cos(i * 2.1) * 0.3, boil ? 1 : 0); } bub.done();
          for (let i = 0; i < 12; i++) { const u = (t * 0.4 + i / 12) % 1; steam.put(i, Math.sin(i * 1.7 + t) * 0.2, 1.25 + u * 1.0, 0, boil ? 0.6 + u : T > 60 ? 0.3 : 0); } steam.done();
          for (let i = 0; i < 10; i++) { const u = (t * 0.5 + i / 10) % 1; smoke.put(i, -0.55 - u * 0.3, 0.6 + u * 0.9, 0.4, burning ? 0.5 + u : 0); } smoke.done();
        },
        poke() { s = 0; },
      };
    },
  },
};
export default scenes;
