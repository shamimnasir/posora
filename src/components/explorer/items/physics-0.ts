/** বল ও গতি: ten small experiments. The model for how every other category file is written. */
import { type CategoryScenes, clamp, lerp, ramp, pick, num, mat, metal, glass, glow, TAU } from './kit';


const scenes: CategoryScenes = {
  'বল কী': {
    ctl: 'কতটা জোরে ঠেলছ', ends: ['একটুও না', 'খুব জোরে'], start: 0, tap: 'ধাক্কা দাও',
    say: (p) => p < 0.05 ? 'কেউ ঠেলছে না। বাক্সও নড়ছে না।'
      : p < 0.35 ? 'ঠেলা আছে, কিন্তু মেঝের ঘর্ষণ সমান জোরে আটকে রাখছে।'
      : p < 0.7 ? 'এবার ঠেলা ঘর্ষণকে হারিয়ে দিল! বাক্স চলতে শুরু করেছে।'
      : 'যত জোরে ঠেলা, বাক্সের বেগ তত তাড়াতাড়ি বাড়ে। এই ঠেলা বা টানাই হলো বল।',
    goals: [
      { ask: 'ঠেলা দাও, কিন্তু বাক্স যেন না নড়ে!', at: [0.08, 0.33], yes: 'ঠেলা আর ঘর্ষণ সমান বলেই বাক্স থেমে আছে।' },
      { ask: 'এবার বাক্সটা চালাও।', at: [0.4, 1], yes: 'ঠেলা ঘর্ষণের চেয়ে বড় হলেই জিনিস নড়ে।' },
    ],
    build(k) {
      k.box('#5b6a86', 5, 0.12, 1.3, [0, -0.06, 0]);
      const g = k.group(() => {
        k.box('#d59a52', 0.95, 0.95, 0.95, [0, 0.48, 0]); k.box('#a86f30', 0.99, 0.12, 0.99, [0, 0.48, 0]); k.box('#a86f30', 0.12, 0.97, 0.99, [0, 0.48, 0]);
      });
      const kid = k.person({ shirt: '#3f8fd0' }, [-1, 0, 0], Math.PI / 2);
      const push = k.arrow('#ffd24a', [1, 0, 0], [0.5, 1.3, 0], 0.06), rub = k.arrow('#ff6b5e', [-1, 0, 0], [0, 0.12, 0.62], 0.05);
      const a = k.text('ঠেলা', 0.26, [0, 1.65, 0], '#ffd24a'), b = k.text('ঘর্ষণ', 0.24, [0, 0.12, 0.75], '#ffb0a6');
      let x = -0.6, v = 0, kick = 0;
      return {
        update(p, t, dt) {
          const f = clamp(p + kick, 0, 1.4); kick = Math.max(0, kick - dt * 2.2);
          const net = f > 0.36 ? (f - 0.33) * 2.4 : 0;
          v = net ? Math.min(v + net * dt * 2, net * 1.5) : Math.max(0, v - dt * 3); x += v * dt;
          if (x > 1.7) { x = -1.3; v = 0; }
          g.position.x = x; kid.position.x = x - 0.86; kid.arms(0.95); kid.rotation.set(0, Math.PI / 2, 0); kid.rotation.x = 0; kid.mood(f > 0.36 ? 0.8 : f > 0.05 ? -0.3 : 0.3);
          kid.position.y = v > 0.02 ? Math.abs(Math.sin(t * 9)) * 0.04 : 0;
          push.position.x = x - 0.1; push.set(f * 1.15); rub.position.x = x - 0.1; rub.set(Math.min(f, 0.34) * 1.15);
          a.visible = f > 0.05; a.position.x = x + 0.2; b.visible = f > 0.05; b.position.x = x - 0.95;
        },
        poke() { kick = 0.75; },
      };
    },
  },

  'নিউটনের প্রথম সূত্র': {
    ctl: 'মেঝে কত মসৃণ', ends: ['খসখসে মাটি', 'একদম ঘর্ষণহীন'], start: 0, tap: 'বলটা আবার ঠেলো',
    say: (p) => p < 0.3 ? 'খসখসে মাটিতে ঘর্ষণ বেশি। বল একটু গিয়েই থেমে যায়।'
      : p < 0.65 ? 'মেঝে মসৃণ হলে ঘর্ষণ কমে, একই ঠেলায় বল অনেক দূর যায়।'
      : p < 0.93 ? 'বরফের মতো পিছল মেঝেতে বল প্রায় থামতেই চায় না।'
      : 'ঘর্ষণ নেই, তাই থামানোর কেউ নেই। বল একই বেগে চলতেই থাকবে!',
    goals: [{ ask: 'এমন মেঝে বানাও যেখানে বল কখনো থামবে না।', at: [0.94, 1], yes: 'বাইরের বল না লাগলে চলন্ত জিনিস চলতেই থাকে।' },
      { ask: 'এবার বলটাকে সবচেয়ে তাড়াতাড়ি থামাও।', at: [0, 0.12], yes: 'ঘর্ষণ একটা বল। সেটাই চলন্ত জিনিসকে থামায়।' }],
    build(k) {
      const floorM = mat('#8a6a48'); k.box(floorM, 5, 0.14, 1.5, [0, -0.07, 0]);
      const grit = k.swarm('#6b4e31', 90, 0.035, 'box');
      const g = k.group(() => { k.ball('#f2f4f8', 0.36, [0, 0, 0]); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.ball('#22304a', 0.1, [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.1]); } k.ball('#22304a', 0.12, [0, 0, 0.28]); }, [-2, 0.36, 0]);
      const flag = k.group(() => { k.rod('#e8e8ee', 0.02, 0.7, [0, 0.35, 0]); k.shape('#ff6b5e', [[0, 0.7], [0.32, 0.58], [0, 0.46]], 0.03); }, [0, 0, -0.55]);
      let x = -2, v = 2, rest = 0;
      return {
        update(p, t, dt) {
          floorM.color.set('#8a6a48').lerp(new (floorM.color.constructor as new (c: string) => typeof floorM.color)('#a9d8f2'), p); floorM.roughness = lerp(0.95, 0.08, p);
          for (let i = 0; i < 90; i++) { const a = i * 2.399, r = (i + 1) / 90; grit.put(i, Math.cos(a * 7.1) * 2.4, 0.01, Math.sin(a) * 0.68, (1 - ramp(p, 0, 0.6)) * (0.5 + r)); } grit.done();
          const drag = p > 0.93 ? 0 : lerp(2.3, 0.35, p);
          v = Math.max(0, v - drag * dt); x += v * dt; g.rotation.z -= (v * dt) / 0.36;
          if (p > 0.93) { if (v < 1.9) v = 2; if (x > 2.1) x = -2.1; flag.visible = false; }
          else { if (x > 2.1) { x = -2.1; } flag.visible = v === 0; flag.position.x = x; if (v === 0) { rest += dt; if (rest > 1.6) { x = -2; v = 2; rest = 0; } } else rest = 0; }
          g.position.x = x;
        },
        poke() { x = -2; v = 2.3; rest = 0; },
      };
    },
  },

  'দ্বিতীয় সূত্র': {
    ctl: 'ট্রলিতে কত ইট', ends: ['খালি', 'ঠাসা'], start: 0.5, steps: 5, tap: 'একই জোরে ঠেলো',
    say: (p) => { const n = Math.round(p * 4); return n === 0 ? 'খালি ট্রলি হালকা। একই ঠেলায় সাঁ করে ছোটে।' : n < 4 ? `${num(n)}টা ইট। ভর বাড়লে একই ঠেলায় ত্বরণ কমে যায়।` : 'চারটা ইট নিয়ে ট্রলি ভারী। একই ঠেলায় নড়ে খুব ধীরে।'; },
    goals: [{ ask: 'একই ঠেলায় ট্রলিকে সবচেয়ে দ্রুত ছোটাও।', at: [0, 0.05], yes: 'ভর যত কম, একই বলে ত্বরণ তত বেশি।' },
      { ask: 'এবার সবচেয়ে ধীর করো, ঠেলা কিন্তু একই!', at: [0.95, 1], yes: 'বল = ভর × ত্বরণ। ভর বাড়লে ত্বরণ কমে।' }],
    build(k) {
      k.box('#55627d', 5.2, 0.1, 1.2, [0, -0.05, 0]);
      for (let i = 0; i <= 10; i++) k.box('#93a3bd', 0.03, 0.02, 1.1, [-2.5 + i * 0.5, 0.01, 0]);
      const wheels: { rotation: { z: number } }[] = [], bricks: { visible: boolean }[] = [];
      const cart = k.group(() => {
        k.box('#2fa08c', 1.15, 0.1, 0.8, [0, 0.36, 0]); k.box('#24806f', 0.08, 0.3, 0.8, [0.55, 0.5, 0]); k.rod(metal('#c6cede'), 0.03, 0.75, [-0.62, 0.66, 0], [0, 0, 0.25]); k.rod(metal('#c6cede'), 0.035, 0.7, [-0.71, 1.02, 0], [Math.PI / 2, 0, 0]);
        for (const x of [-0.4, 0.4]) for (const z of [-0.34, 0.34]) { const w = k.group(() => { k.ring('#20242e', 0.13, 0.045, [0, 0, 0], [0, 0, 0]); k.box('#c6cede', 0.22, 0.03, 0.03); k.box('#c6cede', 0.03, 0.22, 0.03); }, [x, 0.17, z]); wheels.push(w); }
        for (let i = 0; i < 4; i++) bricks.push(k.box(i % 2 ? '#c4573c' : '#b04a31', 0.42, 0.22, 0.6, [i % 2 ? 0.24 : -0.22, 0.53 + Math.floor(i / 2) * 0.23, 0]));
      });
      const push = k.arrow('#ffd24a', [1, 0, 0], [0, 1.25, 0], 0.06); push.set(0.8); const tag = k.text('একই ঠেলা', 0.25, [0, 1.6, 0], '#ffd24a');
      const ghost = k.text('', 0.26, [0, 2.0, 0]);
      let x = -1.9, v = 0;
      return {
        update(p, _t, dt) {
          const n = Math.round(p * 4), acc = 2.6 / (1 + n * 0.75); bricks.forEach((b, i) => { b.visible = i < n; });
          v += acc * dt; x += v * dt; if (x > 1.9) { x = -1.9; v = 0; }
          cart.position.x = x; wheels.forEach((w) => { w.rotation.z -= v * dt / 0.17; });
          push.position.x = x - 0.7; tag.position.x = x - 0.3; ghost.position.x = x; ghost.set(`ত্বরণ ${num(acc, 1)}`);
        },
        poke() { x = -1.9; v = 0; },
      };
    },
  },

  'তৃতীয় সূত্র': {
    ctl: 'গ্যাস কত জোরে বেরোচ্ছে', ends: ['বন্ধ', 'পুরো জোরে'], start: 0, tap: 'এক দমক ছাড়ো',
    say: (p) => p < 0.06 ? 'গ্যাস বেরোচ্ছে না, তাই রকেটও দাঁড়িয়ে।' : p < 0.45 ? 'রকেট গ্যাসকে নিচে ঠেলছে, গ্যাসও রকেটকে সমান জোরে উপরে ঠেলছে। কিন্তু ওজনের চেয়ে কম।' : p < 0.6 ? 'উপরের ঠেলা এখন ওজনের প্রায় সমান। রকেট ভাসছে!' : 'গ্যাস যত জোরে নিচে, রকেট তত জোরে উপরে। ক্রিয়া আর প্রতিক্রিয়া সমান।',
    goals: [{ ask: 'রকেটটাকে মাটি ছেড়ে অনেক উঁচুতে তোলো।', at: [0.72, 1], yes: 'গ্যাস নিচে ছুটলে রকেট উপরে ওঠে।' },
      { ask: 'এবার ঠিক ভাসিয়ে রাখো, না উঠবে না পড়বে।', at: [0.46, 0.59], yes: 'উপরের ঠেলা আর ওজন সমান হলে রকেট এক জায়গায় ভাসে।' }],
    build(k) {
      k.rod('#59657c', 0.95, 0.12, [0, 0.06, 0]);
      const puffs = k.swarm('#ffcf8a', 46, 0.09, 'ball', { emissive: '#ff8a2a', emissiveIntensity: 0.55 });
      const up = k.arrow('#57e4a0', [0, 1, 0], [0.75, 0, 0], 0.06), down = k.arrow('#ff7a5c', [0, -1, 0], [0.75, 0, 0], 0.06);
      const r = k.group(() => {
        k.lathe('#f2f5fa', [[0, 0.25], [0.26, 0.25], [0.32, 0.6], [0.31, 1.05], [0.2, 1.42], [0, 1.68]]); k.lathe('#e5484d', [[0.205, 1.41], [0.12, 1.57], [0, 1.69]]); k.taper('#59657c', 0.14, 0.2, 0.16, [0, 0.18, 0]);
        k.ring('#8fa1bd', 0.11, 0.025, [0, 1.02, 0.3], [0, 0, 0]); k.ball('#59b4f0', 0.1, [0, 1.02, 0.27]).scale.z = 0.4;
        for (let i = 0; i < 3; i++) k.group((g) => { g.rotation.y = i / 3 * TAU + 0.5; k.shape('#e5484d', [[0.28, 0.75], [0.6, 0.2], [0.56, 0.08], [0.28, 0.3]], 0.05); });
      });
      const a = k.text('রকেট উপরে', 0.22, [1.35, 0, 0], '#9dffcb'), b = k.text('গ্যাস নিচে', 0.22, [1.35, 0, 0], '#ffc0ae');
      k.box(glass('#cfe0f2', 0.05), 0.02, 3.2, 0.02, [0, 1.7, -0.6]);
      let y = 0, kick = 0;
      return {
        update(p, t, dt) {
          const f = clamp(p + kick); kick = Math.max(0, kick - dt * 1.4);
          const target = f < 0.45 ? 0 : f < 0.6 ? 0.45 : lerp(0.7, 1.55, ramp(f, 0.6, 1)); y += (target - y) * Math.min(1, dt * 2.6);
          r.position.set(Math.sin(t * 31) * 0.008 * f, 0.1 + y + (f > 0.45 ? Math.sin(t * 3) * 0.03 : 0), 0);
          const base = r.position.y + 0.12;
          for (let i = 0; i < 46; i++) { const u = (t * (0.9 + f) + i / 46) % 1, a2 = i * 2.4, d = Math.min(base, u * (0.4 + f * 1.4)), hit = u * (0.4 + f * 1.4) - d; puffs.put(i, Math.cos(a2) * (0.05 + u * 0.13 + hit * 0.8), Math.max(0.05, base - d), Math.sin(a2) * (0.05 + u * 0.13 + hit * 0.5), f < 0.04 ? 0 : (0.4 + u) * (1 - u) * 2.2 * (0.45 + f)); } puffs.done();
          up.position.y = r.position.y + 0.85; down.position.y = r.position.y + 0.65; up.set(f * 0.8); down.set(f * Math.min(0.8, r.position.y + 0.6)); a.visible = b.visible = f > 0.06; a.position.y = r.position.y + 1.15; b.position.y = r.position.y + 0.35;
        },
        poke() { kick = 0.8; },
      };
    },
  },

  'জড়তা': {
    ctl: 'কত দ্রুত কাপড় টানবে', ends: ['আস্তে', 'এক ঝটকায়'], start: 0.1, tap: 'কাপড় টানো',
    say: (p) => p < 0.5 ? 'আস্তে টানলে কাপড় গ্লাসকেও সঙ্গে টেনে নেয়। 👆 চেপে দেখো।' : p < 0.78 ? 'আরেকটু জোরে! গ্লাস এখনও দুলে উঠছে।' : 'এক ঝটকায় টানলে গ্লাস যেখানে ছিল সেখানেই থাকতে চায়। এটাই জড়তা!',
    goals: [{ ask: 'গ্লাস না ফেলে কাপড়টা সরাতে কত দ্রুত টানবে?', at: [0.8, 1], yes: 'থেমে থাকা জিনিস থেমেই থাকতে চায়। ঝটকায় টানলে গ্লাস টের পাওয়ার আগেই কাপড় সরে যায়।' }],
    build(k) {
      k.box('#8c5a34', 3.1, 0.12, 1.4, [0, 0.9, 0]); for (const x of [-1.35, 1.35]) for (const z of [-0.5, 0.5]) k.box('#6f4526', 0.13, 0.85, 0.13, [x, 0.42, z]);
      const cloth = k.group(() => { k.box('#e5484d', 2.3, 0.035, 1.2, [0, 0, 0]); for (let i = -2; i <= 2; i++) k.box('#ffffff', 0.12, 0.037, 1.21, [i * 0.46, 0.001, 0]); });
      k.nofit(cloth);
      const set = k.group(() => {
        k.lathe(glass('#bfe6ff', 0.4), [[0, 0], [0.16, 0], [0.2, 0.55], [0.18, 0.55], [0.15, 0.04], [0, 0.04]], [-0.5, 0, 0]); k.rod(mat('#4aa8e0', { transparent: true, opacity: 0.8 }), 0.155, 0.32, [-0.5, 0.2, 0]);
        k.lathe('#f4f6fb', [[0, 0], [0.2, 0.02], [0.42, 0.1], [0.4, 0.12], [0.18, 0.05], [0, 0.05]], [0.45, 0, 0]); k.ball('#e8663c', 0.17, [0.4, 0.2, 0]); k.ball('#7cb342', 0.14, [0.6, 0.18, 0.1]);
      });
      let s = -0.5, speed = 0.1;
      return {
        update(p, t, dt) {
          // It keeps pulling by itself, so moving the slider alone already shows the answer.
          s += dt; if (s > 4.2) s = -0.9; if (s < 0) speed = p; if (Math.abs(p - speed) > 0.12) { speed = p; s = Math.min(s, 0); }
          const u = s < 0 ? 0 : clamp(s * lerp(0.7, 5.5, speed)), good = speed >= 0.78, e = u * u * (3 - 2 * u);
          cloth.position.set(e * 2.5, 0.98 - ramp(e, 0.55, 1) * 0.75, 0); cloth.rotation.z = -ramp(e, 0.5, 1) * 0.9; cloth.scale.x = 1 - ramp(e, 0.6, 1) * 0.35;
          const drag = good ? 0.05 * e : lerp(0.95, 0.45, speed) * ramp(u, 0, 0.6), tip = good ? Math.sin(Math.min(u, 1) * 9) * 0.03 : ramp(u, 0.35, 0.8) * lerp(1.45, 0.4, ramp(speed, 0.4, 0.78));
          set.position.set(drag, 1.0 - (good ? 0.03 * e : 0), 0); set.rotation.z = -tip * 0.28 + (s < 0 ? Math.sin(t * 2) * 0.004 + Math.sin(t * 9) * 0.0 : 0);
        },
        poke() { s = 0; },
      };
    },
  },

  'ঘর্ষণ': {
    ctl: 'রাস্তা কেমন', ends: ['পিছল বরফ', 'খসখসে পাথর'], start: 0, steps: 4, tap: 'ব্রেক চাপো',
    say: (p) => pick(p, ['বরফে ঘর্ষণ খুব কম। ব্রেক চাপলেও গাড়ি পিছলে যায় অনেক দূর।', 'ভেজা রাস্তায় চাকা একটু ধরে, তবু থামতে দেরি হয়।', 'শুকনো পিচে চাকা ভালো ধরে। গাড়ি তাড়াতাড়ি থামে।', 'খসখসে পাথুরে তলে ঘর্ষণ সবচেয়ে বেশি। গাড়ি প্রায় সঙ্গে সঙ্গে থামে।']),
    goals: [{ ask: 'বাচ্চাটার অনেক আগে গাড়ি থামে, এমন রাস্তা বানাও।', at: [0.6, 1], yes: 'ঘর্ষণ বেশি হলে গাড়ি কম জায়গায় থামে।' }],
    build(k) {
      const road = mat('#bfe3f5'); k.box(road, 5.2, 0.12, 1.5, [0, -0.06, 0]); const bumps = k.swarm('#5c6472', 160, 0.04, 'box');
      const wheels: { rotation: { z: number } }[] = [];
      const car = k.group(() => {
        k.shape('#e5484d', [[-0.62, 0.16], [0.62, 0.16], [0.64, 0.36], [0.36, 0.42], [0.2, 0.66], [-0.3, 0.66], [-0.5, 0.42], [-0.64, 0.38]], 0.6); k.shape('#bfe6ff', [[-0.36, 0.43], [0.27, 0.43], [0.15, 0.6], [-0.26, 0.6]], 0.62);
        for (const x of [-0.38, 0.38]) for (const z of [-0.28, 0.28]) wheels.push(k.group(() => { k.rod('#1b1f29', 0.15, 0.12, [0, 0, 0], [Math.PI / 2, 0, 0]); k.box('#c6cede', 0.18, 0.04, 0.14); }, [x, 0.15, z]));
      });
      const kid = k.person({ shirt: '#f0b429', scale: 0.62 }, [2.15, 0, 0], -Math.PI / 2); const skid = k.box('#20242e', 1, 0.012, 0.4, [0, 0.008, 0]);
      const word = k.text('', 0.26, [0, 1.35, 0]);
      const cols = ['#bfe3f5', '#5f7186', '#444a57', '#8b7a66'], reach = [3.45, 2.4, 1.35, 0.75];
      let s = 0, x = -2.1;
      return {
        update(p, _t, dt) {
          const i = Math.round(p * 3); road.color.set(cols[i]!); road.roughness = [0.05, 0.25, 0.9, 1][i]!; for (let j = 0; j < 160; j++) bumps.put(j, Math.sin(j * 12.99) * 2.5, 0.005, Math.cos(j * 7.23) * 0.7, i === 3 ? 0.7 + (j % 5) * 0.2 : i === 2 ? 0.3 : 0); bumps.done();
          s += dt; const T = reach[i]! / 1.6, u = clamp(s / T), d = reach[i]! * (1 - (1 - u) * (1 - u)); const px = x; x = -2.1 + d; wheels.forEach((w) => { w.rotation.z -= (x - px) / 0.15 * 0.25; });
          car.position.x = x; skid.scale.x = Math.max(0.01, d); skid.position.x = -2.1 + d / 2 - 0.3; kid.mood(i === 0 ? -0.5 : 0.8); kid.arms(i === 0 ? 1.8 : 0.1);
          word.set(u >= 1 ? `${num(d * 10)} মিটারে থামল` : 'ব্রেক!'); word.position.x = clamp(x, -1.5, 1.2); if (s > T + 1.8) s = 0;
        },
        poke() { s = 0; },
      };
    },
  },

  'মাধ্যাকর্ষণ': {
    ctl: 'কোথায় দাঁড়িয়ে লাফাচ্ছ', ends: ['চাঁদ', 'বৃহস্পতি'], start: 0.35, steps: 4, tap: 'লাফ দাও',
    say: (p) => pick(p, ['চাঁদে টান পৃথিবীর ছয় ভাগের এক ভাগ। এক লাফে অনেক উঁচুতে!', 'মঙ্গলে টান পৃথিবীর তিন ভাগের এক ভাগের একটু বেশি। লাফ বেশ উঁচু।', 'পৃথিবীতে প্রতি সেকেন্ডে পড়ার বেগ প্রায় ৯.৮ মিটার করে বাড়ে।', 'বৃহস্পতির টান প্রায় আড়াই গুণ। লাফ দিলে পা প্রায় ওঠেই না। (ওখানে দাঁড়ানোর শক্ত মাটিও নেই!)']),
    goals: [{ ask: 'কোথায় গেলে সবচেয়ে উঁচু লাফ দিতে পারবে?', at: [0, 0.1], yes: 'চাঁদ হালকা, তাই তার টানও কম।' },
      { ask: 'কোথায় লাফ সবচেয়ে ছোট হবে?', at: [0.9, 1], yes: 'যে গ্রহের ভর অনেক বেশি, তার উপরের স্তরে টানও সাধারণত বেশি।' }],
    build(k) {
      const ground = mat('#b9bcc4'); const cap = k.ball(ground, 3.2, [0, -3.08, 0]); cap.scale.set(0.75, 1, 0.55); k.nofit(cap);
      k.rod(ground, 1.5, 0.12, [0, 0.0, 0]); const kid = k.person({ shirt: '#f2f5fa', lower: '#c9d2e2' }, [0, 0.06, 0]);
      const helm = k.ball(glass('#bfe6ff', 0.28), 0.34, [0, 1.36, 0]); const rule = k.group(() => { k.box('#f4d58a', 0.12, 3.1, 0.06, [0, 1.6, 0]); for (let i = 0; i <= 10; i++) k.box('#6b4e22', i % 5 ? 0.07 : 0.12, 0.015, 0.07, [0, 0.1 + i * 0.3, 0.005]); }, [-1.15, 0, 0]);
      void rule; const down = k.arrow('#ff7a5c', [0, -1, 0], [0.85, 1.6, 0], 0.06), w = k.text('', 0.28, [0.95, 1.95, 0], '#ffd9cf'), mark = k.box(glow('#57e4a0'), 0.5, 0.03, 0.08, [-0.95, 0, 0.04]);
      const G = [1.6, 3.7, 9.8, 24.8], cols = ['#b9bcc4', '#c9683c', '#5e9c53', '#d9b487'], names = ['চাঁদ', 'মঙ্গল', 'পৃথিবী', 'বৃহস্পতি']; let s = 0, best = 0, prev = -1;
      return {
        update(p, _t, dt) {
          const i = Math.round(p * 3), g = G[i]!; if (i !== prev) { prev = i; s = 0; best = 0; ground.color.set(cols[i]!); }
          // One jump, 2 m/s take-off, drawn so that the Moon's 1.25 m fits the ruler.
          const v0 = 2, T = 2 * v0 / g, slow = 0.75; s += dt * slow; const u = s % (T + 0.5), h = u < T ? v0 * u - 0.5 * g * u * u : 0, H = v0 * v0 / (2 * g);
          const y = h * 1.05; kid.position.y = 0.06 + y; kid.arms(u < T ? 1.7 : 0.2); kid.mood(0.9); helm.position.y = 1.36 + y; helm.visible = i !== 2; best = Math.max(best, h); mark.position.y = 0.1 + H * 1.05 + 1.5; down.set(0.25 + g / 24.8 * 1.1); w.set(names[i]!);
        },
        poke() { s = 0; },
      };
    },
  },

  'ভরবেগ': {
    ctl: 'লাল ট্রলি কত ভারী', ends: ['হালকা', 'খুব ভারী'], start: 0.3, tap: 'আবার ধাক্কা',
    say: (p) => p < 0.4 ? 'হালকা ট্রলির ভরবেগ কম। ধাক্কায় নীলটা সামান্য নড়ে, লালটা ফিরে আসে।' : p < 0.6 ? 'দুটোর ভর সমান! লালটা থেমে যায়, নীলটা তার পুরো বেগ নিয়ে ছোটে।' : 'ভারী ট্রলির ভরবেগ বেশি। ধাক্কার পরেও সে চলে, নীলটা ছিটকে যায়।',
    goals: [{ ask: 'ধাক্কার পর লালটা একদম থেমে যাক। ভর কত হবে?', at: [0.43, 0.57], yes: 'ভর সমান হলে পুরো ভরবেগ অন্যটার কাছে চলে যায়।' },
      { ask: 'নীলটাকে সবচেয়ে জোরে ছোটাও।', at: [0.85, 1], yes: 'ভর যত বেশি, একই বেগে ভরবেগ তত বেশি।' }],
    build(k) {
      k.box('#55627d', 5.2, 0.1, 1.1, [0, -0.05, 0]); for (const z of [-0.3, 0.3]) k.box(metal('#b9c3d6'), 5.2, 0.05, 0.05, [0, 0.03, z]);
      const mk = (c: string) => { const g = k.group(() => { k.box(c, 0.8, 0.22, 0.66, [0, 0.28, 0]); for (const x of [-0.25, 0.25]) for (const z of [-0.3, 0.3]) k.rod('#1b1f29', 0.1, 0.07, [x, 0.14, z], [Math.PI / 2, 0, 0]); k.rod(metal('#c6cede'), 0.05, 0.12, [c === '#e5484d' ? 0.45 : -0.45, 0.28, 0], [0, 0, Math.PI / 2]); }); return g; };
      const a = mk('#e5484d'), b = mk('#3f8fd0'); const load = k.group(() => { k.lathe(metal('#8b95a8'), [[0, 0], [0.3, 0], [0.26, 0.4], [0.1, 0.46], [0.08, 0.54], [0, 0.56]]); }), fixed = k.group(() => { k.lathe(metal('#8b95a8'), [[0, 0], [0.3, 0], [0.26, 0.4], [0.1, 0.46], [0.08, 0.54], [0, 0.56]]); });
      const va = k.arrow('#ff8f86', [1, 0, 0], [0, 1.2, 0], 0.05), vb = k.arrow('#8fc6ff', [1, 0, 0], [0, 1.2, 0], 0.05); const bang = k.ico(mat('#ffd24a', { emissive: '#ffb020', emissiveIntensity: 0.9 }), 0.2, [0, 0.5, 0.2]);
      let s = 0;
      return {
        update(p, _t, dt) {
          const m = lerp(0.25, 1.75, p), u = 1.5; s += dt; const hit = 1.05, after = Math.max(0, s - hit), v1 = u * (m - 1) / (m + 1), v2 = 2 * m * u / (m + 1);
          const xa0 = -2, contact = xa0 + u * hit; const xa = s < hit ? xa0 + u * s : contact + v1 * after, xb = contact + 1.02 + (s < hit ? 0 : v2 * after); if (xb > 2.25 || s > 3.8) s = 0;
          a.position.x = clamp(xa, -2.2, 2.2); b.position.x = Math.min(2.2, xb); load.position.set(a.position.x, 0.39, 0); load.scale.setScalar(Math.cbrt(m)); fixed.position.set(b.position.x, 0.39, 0);
          va.position.x = a.position.x; va.rotation.z = (s < hit || v1 >= 0) ? -Math.PI / 2 : Math.PI / 2; va.set(Math.abs(s < hit ? u : v1) * 0.4); vb.position.x = Math.min(1.5, b.position.x); vb.set(s < hit ? 0 : v2 * 0.4);
          bang.position.x = contact + 0.5; bang.scale.setScalar(Math.max(0.001, 1 - Math.abs(after - 0.08) * 6) * (s > hit ? 1 : 0.001));
        },
        poke() { s = 0; },
      };
    },
  },

  'চাপ': {
    ctl: 'পায়ের তলা কত চওড়া', ends: ['সরু হিল', 'চওড়া তক্তা'], start: 0.4, tap: 'কাদায় পা দাও',
    say: (p) => p < 0.25 ? 'পুরো ওজন পড়ছে ছোট্ট একটু জায়গায়। চাপ খুব বেশি, পা কাদায় দেবে যায়!' : p < 0.65 ? 'জায়গা বাড়ছে, ওজন ছড়াচ্ছে। চাপ কমছে, পা কম দাবে।' : 'একই মানুষ, একই ওজন। চওড়া তক্তায় ওজন ছড়িয়ে যায়, তাই প্রায় দাবেই না।',
    goals: [{ ask: 'কাদার উপর দিয়ে না দেবে হাঁটতে চাও। কী করবে?', at: [0.75, 1], yes: 'জায়গা বাড়ালে চাপ কমে। ওজন কিন্তু একই আছে!' },
      { ask: 'এবার সবচেয়ে গভীর গর্ত বানাও।', at: [0, 0.15], yes: 'জায়গা যত কম, চাপ তত বেশি। সুচ ঠিক এভাবেই বেঁধে।' }],
    build(k) {
      const mud = mat('#7a5534', { transparent: true, opacity: 0.72 }); k.box(mud, 3.4, 0.9, 1.5, [0, 0.45, 0]); k.box('#4c3521', 3.5, 0.08, 1.6, [0, -0.02, 0]);
      const who = k.person({ shirt: '#8a5cd6' }, [0, 0.9, 0]); const pads = [-1, 1].map((s) => k.box('#d9a55c', 1, 0.07, 0.6, [s * 0.1, 0.9, 0.03]));
      const gauge = k.bar('#ff6b5e', 0.3, 1.9, [2.15, 0, 0], 'চাপ'); const w = k.arrow('#ffd24a', [0, -1, 0], [-0.95, 2.4, 0], 0.07); w.set(0.75); k.text('ওজন একই', 0.24, [-1.25, 2.6, 0], '#ffd24a'); let hop = 0, sink = 0;
      return {
        update(p, _t, dt) {
          hop = Math.max(0, hop - dt * 1.5); const width = lerp(0.07, 1.2, p), press = 0.07 / width, deep = Math.min(0.66, 0.04 + Math.pow(press, 0.6) * 0.66); sink += ((hop > 0.35 ? -0.35 : deep) - sink) * Math.min(1, dt * 7);
          const y = 0.9 - sink; who.position.y = y + 0.05; who.mood(deep > 0.4 ? -0.6 : 0.8); who.arms(deep > 0.4 ? 1.2 : 0.2); pads.forEach((b, i) => { b.scale.set(width, 1, lerp(0.25, 1.4, p)); b.position.set((i ? 1 : -1) * (0.1 + width * 0.22), y + 0.02, 0.03); }); gauge.set(Math.pow(press, 0.6));
        },
        poke() { hop = 1; },
      };
    },
  },

  'ভাসা ও ডোবা': {
    ctl: 'একই মাপের কোন জিনিস ছাড়বে', ends: ['শোলা', 'লোহা'], start: 0.7, steps: 5, tap: 'পানিতে ছাড়ো',
    say: (p) => pick(p, ['শোলা পানির চেয়ে অনেক হালকা। প্রায় পুরোটাই ভেসে থাকে।', 'কাঠ পানির চেয়ে একটু হালকা। বেশির ভাগ ডুবে, কিছুটা ভেসে।', 'বরফের দশ ভাগের প্রায় নয় ভাগই পানির নিচে, তবু সে ভাসে।', 'ইট একই মাপের পানির চেয়ে ভারী। তাই ডুবে যায়।', 'লোহা পানির চেয়ে প্রায় আট গুণ ভারী। সোজা তলায়!']),
    goals: [{ ask: 'ভাসে, কিন্তু প্রায় পুরোটাই পানির নিচে। কোনটা?', at: [0.45, 0.55], yes: 'বরফের ঘনত্ব পানির ৯০ শতাংশের একটু বেশি, তাই ততটাই ডুবে থাকে।' },
      { ask: 'যেটা সবচেয়ে উঁচু হয়ে ভাসে, সেটা খোঁজো।', at: [0, 0.1], yes: 'যত হালকা, তত কম পানি সরালেই ভাসে।' }],
    build(k) {
      k.box(glass('#d8ecf6', 0.16), 2.9, 2.1, 1.5, [0, 1.05, 0]); k.box('#5b6a86', 3, 0.08, 1.6, [0, 0, 0]); k.box(mat('#3f9fd8', { transparent: true, opacity: 0.42, roughness: 0.1, depthWrite: false }), 2.82, 1.45, 1.42, [0, 0.78, 0]); const top = k.box(mat('#a9defa', { transparent: true, opacity: 0.5 }), 2.82, 0.02, 1.42, [0, 1.51, 0]);
      const M = mat('#f3ecd8'), block = k.box(M, 0.8, 0.8, 0.8, [0, 2, 0]); const name = k.text('', 0.3, [0, 2.95, 0]); const up = k.arrow('#57e4a0', [0, 1, 0], [-0.75, 0, 0.3], 0.05), dn = k.arrow('#ff7a5c', [0, -1, 0], [0.75, 0, 0.3], 0.05); const bub = k.swarm('#e6f7ff', 14, 0.035, 'ball', { transparent: true, opacity: 0.8 });
      const D = [0.15, 0.65, 0.92, 1.9, 7.8], C = ['#f5efdd', '#b57a42', '#cfeeff', '#b5513a', '#6f7a8c'], N = ['শোলা', 'কাঠ', 'বরফ', 'ইট', 'লোহা']; let y = 2, v = 0, prev = -1;
      return {
        update(p, t, dt) {
          const i = Math.round(p * 4), d = D[i]!; if (i !== prev) { prev = i; y = 2.15; v = 0; M.color.set(C[i]!); M.metalness = i === 4 ? 0.7 : 0; M.roughness = i === 2 ? 0.1 : i === 4 ? 0.35 : 0.75; M.transparent = i === 2; M.opacity = i === 2 ? 0.8 : 1; name.set(N[i]!); }
          const inW = clamp((1.51 - (y - 0.4)) / 0.8); const acc = (inW / d - 1) * 5; const n = 4; for (let j = 0; j < n; j++) { v += clamp(acc, -5, 9) * dt / n; v *= 1 - Math.min(0.5, (inW > 0 ? 2.6 : 0.1) * dt / n); y += v * dt / n; } if (y < 0.46) { y = 0.46; v = 0; } if (y > 2.2) { y = 2.2; v = 0; }
          block.position.y = y; block.rotation.z = inW > 0 && d < 1 ? Math.sin(t * 1.7) * 0.05 : 0; up.position.y = y - 0.1; dn.position.y = y + 0.1; up.set(inW * 0.65); dn.set(Math.min(1.2, 0.2 + d * 0.5) * (y < 0.7 ? 0.45 : 1)); top.position.y = 1.51 + inW * 0.04;
          for (let j = 0; j < 14; j++) { const u = (t * 0.6 + j / 14) % 1; bub.put(j, Math.sin(j * 9) * 0.5, y + u * Math.max(0, 1.45 - y), 0.45, inW > 0.95 && d > 1 ? 1 - u : 0); } bub.done();
        },
        poke() { y = 2.15; v = 0; },
      };
    },
  },
};
export default scenes;
