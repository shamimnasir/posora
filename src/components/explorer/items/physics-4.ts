/** শব্দ: eight experiments on vibration, the medium, frequency, amplitude, echo and hearing. */
import { type CategoryScenes, type V3, clamp, lerp, ramp, num, mat, metal, glass, glow, TAU } from './kit';
import { soundRings } from './physics-parts';

const scenes: CategoryScenes = {
  'কম্পন': {
    ctl: 'আঙুলে তার কতটা চেপে ধরো', ends: ['ছেড়ে দাও', 'শক্ত করে'], start: 0.5, tap: 'তারে টোকা দাও',
    say: (p) => p < 0.05 ? 'তার নিজের মতো কাঁপছে, তাই অনেকক্ষণ শব্দ হচ্ছে। কাঁপুনি থামলেই শব্দ থামবে।'
      : p < 0.6 ? 'আঙুল ছুঁয়ে আছে, কাঁপুনি তাড়াতাড়ি কমে যায়, শব্দও তাড়াতাড়ি মিলিয়ে যায়।'
      : 'শক্ত করে ধরায় তার কাঁপতেই পারছে না। কম্পন নেই, তাই শব্দও নেই।',
    goals: [
      { ask: 'তারটা যেন অনেকক্ষণ ধরে বাজে।', at: [0, 0.05], yes: 'কেউ না থামালে তার অনেকক্ষণ কাঁপে, আর যতক্ষণ কাঁপে ততক্ষণ শব্দ।' },
      { ask: 'এমনভাবে ধরো যেন শব্দ সঙ্গে সঙ্গে থেমে যায়।', at: [0.9, 1], yes: 'কম্পন থামালেই শব্দ থামে। শব্দ মানেই কম্পন।' },
    ],
    build(k) {
      const Y = 0.95, X0 = -1.45, X1 = 1.55;
      k.box('#56637c', 3.8, 0.08, 1.1, [0, -0.04, 0]);
      k.box('#8a5a32', 3.4, 0.12, 0.5, [0.05, 0.66, 0]); for (const x of [-1.2, 1.3]) k.box('#6f4526', 0.1, 0.62, 0.1, [x, 0.31, 0]);
      const bodyM = mat('#c98a4b');
      k.shape(bodyM, [[-0.75, -0.55], [-0.2, -0.62], [0.35, -0.48], [0.5, -0.1], [0.35, 0.3], [0.45, 0.6], [0.0, 0.72], [-0.5, 0.62], [-0.8, 0.3], [-0.7, -0.1]], 0.4, [-1.0, 1.35, -0.1], [0, 0, 0], true);
      k.disc('#2a1a12', 0.18, [-0.95, 1.3, 0.11], [0, 0, 0]);
      for (const x of [X0, X1]) k.box('#efe6d0', 0.06, 0.1, 0.2, [x, Y - 0.05, 0.12]);
      const str = k.tube(metal('#e6e9ef'), [[X0, Y, 0.12], [X1, Y, 0.12]], 0.018);
      const finger = k.group(() => { k.rod('#d8a47a', 0.07, 0.5, [0, 0.25, 0]); k.ball('#d8a47a', 0.07, [0, 0.0, 0]); }, [0.5, Y + 0.06, 0.12]);
      const rings = soundRings(k, [-0.95, 1.3, 0.15], 4, '#9ad7ff', 1.3, Math.PI / 2, Math.PI * 1.1);
      let s = 0;
      return {
        update(p, t, dt) {
          s += dt; if (s > 3) s = 0;
          const g = 0.35 + 14 * p * p, A = 0.16 * Math.exp(-g * s), w = Math.cos(t * TAU * 7);
          const pts: V3[] = []; for (let i = 0; i <= 16; i++) { const u = i / 16, x = lerp(X0, X1, u); let y = A * Math.sin(Math.PI * u) * w; if (p > 0.05 && Math.abs(x - 0.5) < 0.06) y = Math.min(y, 0) - 0.02 * p; pts.push([x, Y + y, 0.12]); }
          k.bend(str, pts, 0.018);
          finger.position.y = p < 0.05 ? Y + 0.45 : Y + 0.06 - 0.03 * p;
          rings.update(t, A / 0.16, 0.8);
        },
        poke() { s = 0; },
      };
    },
  },

  'শব্দতরঙ্গ': {
    ctl: 'জারে কতটা বাতাস বাকি', ends: ['ভরা', 'একদম নেই'], start: 0, tap: 'ঘণ্টা বাজাও',
    say: (p) => p < 0.1 ? 'ঘণ্টার কম্পন বাতাসের কণাকে ঠেলে, কণারা পাশের কণাকে। এভাবেই শব্দতরঙ্গ ছড়ায়।'
      : p < 0.9 ? 'পাম্প বাতাস বের করছে। কণা কম, তাই শব্দও ক্ষীণ হয়ে আসছে।'
      : 'জারে প্রায় বাতাস নেই! ঘণ্টা কাঁপছে, কিন্তু শব্দ বাইরে আসতে পারছে না।',
    goals: [
      { ask: 'ঘণ্টা বাজছে, কিন্তু কিছুই শোনা যাচ্ছে না। কীভাবে?', at: [0.95, 1], yes: 'বাতাস না থাকলে শব্দ বয়ে নেওয়ার মতো কিছু থাকে না।' },
      { ask: 'আবার সবচেয়ে জোরে শোনাও।', at: [0, 0.05], yes: 'বাতাসের কণাগুলো কম্পন একজন থেকে আরেকজনে পৌঁছে দেয়।' },
    ],
    build(k) {
      const BX = -0.4, BY = 1.35, N = 150;
      k.box('#56637c', 4.0, 0.08, 1.1, [0, -0.04, 0]);
      k.rod('#4a5263', 1.05, 0.14, [BX, 0.07, 0]);
      k.lathe(glass('#d8ecf6', 0.2), [[1.0, 0.14], [1.0, 1.7], [0.9, 2.2], [0.6, 2.5], [0.12, 2.6], [0.12, 2.75], [0, 2.75]], [BX, 0, 0]);
      k.rod('#4a5263', 0.02, 0.5, [BX, 2.3, 0]);
      const bell = k.group(() => { k.lathe(metal('#e0b13c'), [[0, 0.32], [0.08, 0.32], [0.14, 0.2], [0.2, 0.02], [0.27, 0], [0.26, -0.02], [0, -0.02]]); k.ball(metal('#8b95a8'), 0.05, [0, -0.08, 0]); }, [BX, BY + 0.4, 0]);
      const air = k.swarm('#9ad7ff', N, 0.035, 'ball', { emissive: '#3a8fd0', emissiveIntensity: 0.5 });
      const home: V3[] = []; for (let i = 0; i < N; i++) { const a = i * 2.39996, r = 0.25 + Math.sqrt(i / N) * 0.68; home.push([BX + Math.cos(a) * r, Math.max(0.25, BY + 0.3 + Math.sin(a) * r * 1.05), ((i * 37) % 11) / 11 * 0.6 - 0.3]); }
      k.box('#5a6478', 0.5, 0.6, 0.4, [1.3, 0.3, 0]); k.tube('#3a4459', [[1.05, 0.4, 0], [0.8, 0.3, 0], [0.6, 0.2, 0]], 0.04);
      const handle = k.rod(metal('#c6cede'), 0.03, 0.5, [1.3, 0.8, 0]);
      const rings = soundRings(k, [BX + 1.05, 1.4, 0], 4, '#9ad7ff', 1.1, 0, Math.PI * 0.6);
      const meter = k.bar('#57e4a0', 0.26, 1.4, [1.95, 0.8, 0], 'শব্দ');
      const kid = k.person({ shirt: '#f0b429', scale: 0.55 }, [2.0, 0, 0.5], -Math.PI / 2 + 0.4);
      let ding = 0;
      return {
        update(p, t, dt) {
          ding = Math.max(0, ding - dt);
          const n = Math.round(N * (1 - p)), loud = (1 - p), ws = 1 + ding;
          bell.rotation.z = Math.sin(t * 9) * 0.12 * ws;
          for (let i = 0; i < N; i++) { const [x, y, z] = home[i]!, dx = x - BX, dy = y - BY - 0.3, r = Math.hypot(dx, dy) || 1, d = 0.06 * Math.sin(r * 9 - t * 9); air.put(i, x + dx / r * d, y + dy / r * d, z, i < n ? 1 : 0); }
          air.done();
          handle.position.y = 0.8 + Math.abs(Math.sin(t * 3)) * 0.2 * (p > 0.02 && p < 0.99 ? 1 : 0);
          rings.update(t, loud * loud * (0.6 + ding * 0.4), 0.7); meter.set(0.03 + 0.97 * loud * loud);
          kid.mood(loud > 0.3 ? 0.8 : -0.2);
        },
        poke() { ding = 1; },
      };
    },
  },

  'তীক্ষ্ণতা': {
    ctl: 'স্কেলের কতটা বাইরে ঝুলছে', ends: ['অনেকটা', 'একটুখানি'], start: 0.4, tap: 'স্কেলে টোকা দাও',
    say: (p) => p < 0.3 ? 'স্কেলের লম্বা অংশ ধীরে কাঁপে। প্রতি সেকেন্ডে কম কম্পন, তাই মোটা, ভারী শব্দ।'
      : p < 0.7 ? 'ঝুলন্ত অংশ ছোট করলে কম্পন দ্রুত হয়, শব্দ চিকন হতে থাকে।'
      : 'খুব ছোট অংশ ভীষণ দ্রুত কাঁপে। কম্পাঙ্ক বেশি, তাই শব্দ খুব চিকন আর তীক্ষ্ণ।',
    goals: [
      { ask: 'সবচেয়ে চিকন (তীক্ষ্ণ) শব্দ বানাও।', at: [0.9, 1], yes: 'ছোট অংশ খুব দ্রুত কাঁপে, তাই শব্দ চিকন।' },
      { ask: 'এবার সবচেয়ে মোটা শব্দ বানাও।', at: [0, 0.08], yes: 'লম্বা অংশ ধীরে কাঁপে, কম্পাঙ্ক কম, তাই শব্দ মোটা।' },
    ],
    build(k) {
      const TY = 0.9;
      k.box('#56637c', 4.0, 0.08, 1.1, [0.2, -0.04, 0]);
      k.box('#8a5a32', 1.8, 0.1, 1.0, [-0.9, TY - 0.05, 0]); for (const x of [-1.7, -0.1]) k.box('#6f4526', 0.1, TY - 0.1, 0.1, [x, (TY - 0.1) / 2, 0.35]);
      const ruler = k.group(() => { k.box('#f0c94a', 1, 0.04, 0.3, [0.5, 0, 0]); });
      const ghosts = [1, -1].map(() => k.group(() => { k.box(glow('#f0c94a', 0.25), 1, 0.03, 0.22, [0.5, 0, 0]); }));
      const back = k.box('#f0c94a', 1, 0.03, 0.22, [0, 0, 0]);
      k.group(() => { k.box('#d8a47a', 0.4, 0.14, 0.3, [0, 0, 0]); for (let i = 0; i < 4; i++) k.rod('#d8a47a', 0.035, 0.22, [0.2, -0.02, -0.11 + i * 0.075], [0, 0, Math.PI / 2]); }, [-0.35, TY + 0.1, 0]);
      const scr = k.box('#0f1a2a', 1.6, 1.0, 0.08, [0.9, 2.2, -0.4]); void scr;
      const wave = k.swarm('#57e4a0', 140, 0.026, 'ball', { emissive: '#57e4a0', emissiveIntensity: 0.9 });
      const tag = k.text('', 0.28, [0.9, 2.95, -0.4], '#9dffcb');
      let kick = 0;
      return {
        update(p, t, dt) {
          kick = Math.max(0, kick - dt * 0.6);
          const L = lerp(1.4, 0.35, p), f = Math.min(14, 1.1 * (1.4 / L) ** 2), A = (0.14 + kick * 0.1) * (L / 1.4) ** 0.3;
          ruler.position.set(0, TY + 0.015, 0); ruler.scale.x = L; ruler.rotation.z = A * Math.sin(t * TAU * f);
          ghosts.forEach((g, i) => { g.position.set(0, TY + 0.015, 0); g.scale.x = L; g.rotation.z = (i ? -1 : 1) * A; });
          back.scale.x = 0.9; back.position.set(-0.45, TY + 0.015, 0);
          const cyc = lerp(1, 6, Math.sqrt((f - 1.1) / (14 - 1.1)));
          for (let i = 0; i < 140; i++) { const u = i / 139; wave.put(i, 0.9 - 0.7 + u * 1.4, 2.2 + 0.32 * Math.sin(u * TAU * cyc - t * 4), -0.33, 1); } wave.done();
          tag.set(f < 2 ? 'মোটা স্বর' : f < 6 ? 'মাঝারি স্বর' : 'চিকন স্বর');
        },
        poke() { kick = 1; },
      };
    },
  },

  'তীব্রতা': {
    ctl: 'ঢোলে কত জোরে আঘাত', ends: ['আলতো', 'খুব জোরে'], start: 0.45, tap: 'আঘাত করো',
    say: (p) => { const dB = Math.round(30 + 80 * p); return dB < 45 ? `আলতো আঘাত, ছোট কম্পন। চাল প্রায় লাফায়ই না, শব্দ ফিসফিসের মতো, ${num(dB)} ডেসিবেল।`
      : dB < 85 ? `জোরে আঘাতে চামড়া বেশি দূর কাঁপে। চাল লাফায়, শব্দও জোরে: ${num(dB)} ডেসিবেল।`
      : `খুব বড় কম্পন, ${num(dB)} ডেসিবেল! অনেকক্ষণ এমন শব্দে কানের ক্ষতি হতে পারে।`; },
    goals: [
      { ask: 'ফিসফিসের মতো আস্তে বাজাও।', at: [0, 0.1], yes: 'আস্তে আঘাতে ছোট কম্পন, তাই শব্দের তীব্রতা কম।' },
      { ask: 'কত জোরে বাজালে শব্দ কানের জন্য ক্ষতিকর হয়ে ওঠে?', at: [0.69, 1], yes: 'প্রায় ৮৫ ডেসিবেলের বেশি শব্দ অনেকক্ষণ শুনলে কানের কোষ নষ্ট হতে পারে।' },
    ],
    build(k) {
      const DY = 0.95;
      k.box('#56637c', 3.8, 0.08, 1.2, [0.3, -0.04, 0]);
      k.lathe('#c0392b', [[0.55, 0], [0.6, 0.45], [0.55, DY], [0, DY]], [-0.6, 0, 0]);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.rod('#f4ead2', 0.012, DY, [-0.6 + Math.cos(a) * 0.59, DY / 2, Math.sin(a) * 0.59], [Math.sin(a) * 0.05, 0, -Math.cos(a) * 0.05]); }
      const skin = k.disc('#f4ead2', 0.56, [-0.6, DY + 0.005, 0]);
      const rice = k.swarm('#ffffff', 26, 0.03, 'box');
      const stick = k.group(() => { k.rod('#8a5a32', 0.035, 0.9, [0.45, 0, 0], [0, 0, Math.PI / 2]); k.ball('#d8c0a0', 0.07, [0, 0, 0]); }, [0, 0, 0]);
      const rings = soundRings(k, [-0.6, DY + 0.4, 0], 4, '#9ad7ff', 1.2, Math.PI / 2, Math.PI * 1.3);
      const MX = 1.6, MH = 2.2;
      k.box(glass('#b9c7dd', 0.16), 0.34, MH, 0.34, [MX, MH / 2 + 0.05, 0]);
      const fill = k.box(mat('#57e4a0', { emissive: '#57e4a0', emissiveIntensity: 0.3 }), 0.28, 1, 0.28, [MX, 0, 0]);
      const fillM = fill.material as unknown as { color: { set(c: string): void }; emissive: { set(c: string): void } };
      for (const [db, w] of [[30, 'ফিসফিস'], [60, 'কথা'], [85, 'ক্ষতিকর']] as [number, string][]) { const y = 0.05 + (db - 30) / 80 * MH; k.box('#ffffff', 0.45, 0.015, 0.36, [MX, y, 0]); k.text(w, 0.22, [MX + 0.62, y, 0], db === 85 ? '#ff9a8a' : '#ffffff'); }
      const dbT = k.text('', 0.28, [MX, MH + 0.4, 0]);
      let s = 0, extra = 0;
      return {
        update(p, t, dt) {
          s += dt; if (s > 1.3) s = 0; extra = Math.max(0, extra - dt);
          const dB = 30 + 80 * clamp(p + extra * 0.1), a = clamp(p + extra * 0.1) * Math.exp(-3 * s), w = Math.sin(t * 40);
          skin.position.y = DY + 0.005 + a * 0.04 * w;
          for (let i = 0; i < 26; i++) { const ang = i * 2.4, r = 0.1 + (i % 7) * 0.06, hop = a * 0.9 * Math.abs(Math.sin(s * 6 + i)); rice.put(i, -0.6 + Math.cos(ang) * r, DY + 0.03 + hop, Math.sin(ang) * r, 1); } rice.done();
          const lift = s < 0.12 ? s / 0.12 : 0;
          stick.position.set(-0.45, DY + 0.08 + (1 - lift) * 0 + (s < 0.12 ? 0.6 * (1 - lift) : ramp(s, 0.12, 1.0) * (0.2 + p * 0.6)), 0.3); stick.rotation.z = 0.3;
          rings.update(t, 0.15 + p * 0.85, 0.9);
          const h = Math.max(0.02, (dB - 30) / 80) * MH; fill.scale.y = h; fill.position.y = 0.05 + h / 2; const col = dB >= 85 ? '#ff5e5e' : dB >= 60 ? '#ffd24a' : '#57e4a0'; fillM.color.set(col); fillM.emissive.set(col);
          dbT.set(`${num(Math.round(dB))} ডেসিবেল`);
        },
        poke() { s = 0; extra = 1; },
      };
    },
  },

  'প্রতিধ্বনি': {
    ctl: 'পাহাড় কত দূরে', ends: ['খুব কাছে', 'অনেক দূরে'], start: 0.4, tap: 'চিৎকার দাও',
    say: (p) => { const d = 5 + 195 * p, e = 2 * d / 343; return d < 17 ? 'পাহাড় খুব কাছে। প্রতিধ্বনি এত তাড়াতাড়ি ফেরে যে আসল শব্দের সাথে মিশে যায়।'
      : `পাহাড় ${num(d)} মিটার দূরে। শব্দ গিয়ে ধাক্কা খেয়ে ফিরে আসতে লাগল ${num(e, 2)} সেকেন্ড।`; },
    goals: [
      { ask: 'পাহাড় এমন দূরে নাও যাতে প্রতিধ্বনি ঠিক ১ সেকেন্ড পরে ফেরে।', at: [0.82, 0.887], yes: 'শব্দ সেকেন্ডে প্রায় ৩৪৩ মিটার যায়। যাওয়া-আসা মিলে তা, তাই পাহাড় প্রায় ১৭১ মিটার দূরে।' },
      { ask: 'সবচেয়ে কাছে কোথায় পাহাড় থাকলেও প্রতিধ্বনি আলাদা শোনা যায়?', at: [0.0615, 0.1128], yes: 'অন্তত ১৭ মিটার দূরে হলে প্রতিধ্বনি প্রায় ০.১ সেকেন্ড পরে আসে, কান আলাদা করতে পারে।' },
    ],
    build(k) {
      const KX = -1.9;
      k.box('#6b7a5a', 4.8, 0.08, 1.3, [0.3, -0.04, 0]);
      const kid = k.person({ shirt: '#3f8fd0', scale: 0.8 }, [KX, 0, 0], Math.PI / 2 - 0.35);
      const cliff = k.group(() => { k.shape('#8a7a66', [[0, 0], [0.9, 0], [0.8, 0.8], [0.95, 1.4], [0.6, 2.1], [0.2, 2.3], [-0.05, 1.6], [0.1, 0.9]], 1.2, [0, 0, 0], [0, 0, 0], true); k.shape('#5f8f4a', [[0.18, 2.25], [0.4, 2.45], [0.65, 2.2], [0.35, 2.1]], 1.0, [0, 0, 0.05]); });
      const front = (c: string, turn: number) => k.group(() => { for (const r of [0.18, 0.32, 0.46]) k.ring(glow(c, 0.9), r, 0.025, [-r * Math.cos(turn), 0, 0], [0, 0, turn - Math.PI * 0.3], Math.PI * 0.6); });
      const out = front('#9ad7ff', 0), back = front('#ffd59a', Math.PI);
      const dT = k.text('', 0.34, [0, 2.75, 0]), tT = k.text('', 0.3, [KX + 0.3, 2.3, 0], '#ffd59a'), heard = k.text('শুনলাম!', 0.28, [KX, 1.75, 0], '#ffd59a');
      let s = 0, prev = -1;
      return {
        update(p, _t, dt) {
          const d = 5 + 195 * p, e = 2 * d / 343, cx = lerp(-1.05, 1.95, (d - 5) / 195), D = cx - (KX + 0.2);
          if (Math.abs(p - prev) > 0.03) { prev = p; s = 0; }
          const Tv = 0.6 + e * 2.2; s += dt; if (s > Tv + 1.4) s = 0;
          cliff.position.x = cx;
          const half = Tv / 2, mouth = KX + 0.2, my = 1.0;
          if (s < half) { out.visible = true; out.position.set(mouth + s / half * D, my, 0); back.visible = false; }
          else if (s < Tv) { back.visible = true; back.position.set(cx - (s - half) / half * D, my, 0); out.visible = false; }
          else { out.visible = back.visible = false; }
          kid.mood(s < 0.35 ? 0.2 : s > Tv && s < Tv + 1 ? 1 : 0.5); kid.arms(s < 0.35 ? 1.6 : 0.2);
          heard.visible = s > Tv && s < Tv + 1.2 && d >= 17;
          dT.set(`${num(d)} মিটার`); dT.position.x = cx + 0.45; tT.set(`ফিরল ${num(e, 2)} সেকেন্ডে`);
        },
        poke() { s = 0; },
      };
    },
  },

  'কান কীভাবে শোনে': {
    ctl: 'শব্দ কতটা চিকন', ends: ['ঢাকের গুম', 'পাখির শিস'], start: 0.5,
    say: (p) => p < 0.35 ? 'মোটা শব্দে পর্দা ধীরে কাঁপে। হাড় তা কক্লিয়ায় পাঠায়, ধরা পড়ে প্যাঁচের একদম ভেতরের দিকে।'
      : p < 0.7 ? 'পর্দা কাঁপে, তিনটে ছোট হাড় কম্পন বাড়িয়ে পাঠায় তরলভরা কক্লিয়ায়। চুলের মতো কোষ তা সংকেত বানায়।'
      : 'চিকন শব্দে পর্দা দ্রুত কাঁপে। কক্লিয়ার মুখের কাছের কোষগুলো সাড়া দেয়, সংকেত যায় মস্তিষ্কে।',
    goals: [
      { ask: 'পাখির চিকন শিস কক্লিয়ার কোথায় ধরা পড়ে, দেখো।', at: [0.85, 1], yes: 'চিকন শব্দ ধরে কক্লিয়ার মুখের কাছের কোষ।' },
      { ask: 'এবার ঢাকের গুরুগম্ভীর শব্দ শোনাও।', at: [0, 0.15], yes: 'মোটা শব্দ ধরা পড়ে প্যাঁচের একদম ভেতরের দিকে।' },
    ],
    build(k) {
      const Y = 1.35, CX = 0.85, skin = '#d9a27a';
      k.box('#3d4a63', 4.6, 0.08, 1.0, [0, -0.04, 0]);
      k.shape(skin, [[-0.15, -0.7], [0.25, -0.55], [0.35, -0.1], [0.3, 0.35], [0.1, 0.75], [-0.25, 0.8], [-0.45, 0.4], [-0.35, 0.05], [-0.4, -0.4]], 0.25, [-1.85, Y, 0], [0, 0, 0], true);
      k.tube(skin, [[-1.6, Y, 0], [-1.2, Y + 0.05, 0], [-0.62, Y, 0]], 0.13);
      const drum = k.disc(mat('#f2d2c0', { side: 2 }), 0.2, [-0.56, Y, 0], [0, Math.PI / 2, 0]);
      const bones = k.group(() => { k.tube('#f4ead2', [[0, 0.02, 0], [0.12, 0.12, 0], [0.22, 0.06, 0]], 0.04); k.tube('#f4ead2', [[0.22, 0.06, 0], [0.34, 0.1, 0], [0.42, -0.02, 0]], 0.035); k.tube('#f4ead2', [[0.42, -0.02, 0], [0.5, -0.12, 0], [0.62, -0.05, 0]], 0.03); }, [-0.54, Y, 0]);
      const spiral: V3[] = []; const turns = 2.5;
      for (let i = 0; i <= 60; i++) { const u = i / 60, a = Math.PI + u * turns * TAU, r = lerp(0.55, 0.1, u); spiral.push([CX + Math.cos(a) * r, Y + Math.sin(a) * r, 0]); }
      k.tube(mat('#f0b4c0', { transparent: true, opacity: 0.85 }), spiral, 0.07);
      k.tube('#f0b429', [[CX + 0.1, Y, 0], [CX + 0.7, Y - 0.2, 0], [CX + 1.25, Y - 0.75, 0]], 0.05);
      const hot = k.ball(glow('#fff1a0'), 0.11), hot2 = k.ball(glow('#ffd24a', 0.35), 0.2);
      const rings = soundRings(k, [-2.5, Y, 0], 4, '#9ad7ff', 0.75, 0, Math.PI * 0.55);
      const sig = k.swarm('#ffd24a', 6, 0.04, 'ball', { emissive: '#ffd24a', emissiveIntensity: 1 });
      k.text('কানের পর্দা', 0.24, [-0.7, Y + 0.75, 0.1]); k.text('তিনটে হাড়', 0.24, [-0.1, Y - 0.55, 0.1]); k.text('কক্লিয়া', 0.24, [CX, Y + 0.85, 0.1]); k.text('মস্তিষ্কে', 0.24, [CX + 1.2, Y - 1.05, 0.1], '#ffd59a');
      return {
        update(p, t) {
          const fv = lerp(2, 12, p), w = Math.sin(t * TAU * fv);
          drum.position.x = -0.56 + w * 0.025; bones.position.x = -0.54 + w * 0.02;
          const u = (1 - p) * 0.92 + 0.04, idx = u * 60, i0 = Math.floor(idx), f = idx - i0, a = spiral[i0]!, b = spiral[Math.min(60, i0 + 1)]!;
          hot.position.set(lerp(a[0], b[0], f), lerp(a[1], b[1], f), 0.08); hot2.position.copy(hot.position); hot2.scale.setScalar(1 + 0.25 * Math.sin(t * 8));
          rings.update(t, 0.9, 0.3 + p * 0.9);
          for (let i = 0; i < 6; i++) { const q = (t * 0.7 + i / 6) % 1; sig.put(i, lerp(CX + 0.1, CX + 1.25, q), lerp(Y, Y - 0.75, q * q), 0.05, 1); } sig.done();
        },
      };
    },
  },

  'শব্দদূষণ': {
    ctl: 'কয়টা গাড়ি হর্ন বাজাচ্ছে', ends: ['একটাও না', 'আটটা'], start: 0.5, steps: 9,
    say: (p) => { const n = Math.round(p * 8), dB = n ? Math.round(78 + 10 * Math.log10(n)) : 45; return n === 0 ? 'কোনো হর্ন নেই। স্কুলের ভেতরে সবাই শান্তভাবে পড়ছে।'
      : dB < 85 ? `${num(n)}টা হর্ন, প্রায় ${num(dB)} ডেসিবেল। পড়ায় মন বসানো কঠিন হয়ে যায়।`
      : `${num(n)}টা হর্ন, প্রায় ${num(dB)} ডেসিবেল! অনেকক্ষণ এমন শব্দে কানের ক্ষতি হয়, ঘুমও নষ্ট হয়।`; },
    goals: [
      { ask: 'স্কুলের সামনে একদম শান্ত রাখো।', at: [0, 0.05], yes: 'হর্ন নেই: শুধু স্বাভাবিক শব্দ, প্রায় ৪৫ ডেসিবেল।' },
      { ask: 'কয়টা গাড়ি হর্ন দিলে শব্দ ক্ষতিকর ৮৫ ডেসিবেল পেরিয়ে যায়?', at: [0.74, 1], yes: 'ছয়টা হর্নেই প্রায় ৮৬ ডেসিবেল। দুটো হর্ন মিলে শব্দ দ্বিগুণ শোনায় না, তবু ক্ষতি বাড়ে।' },
    ],
    build(k) {
      k.box('#3d434f', 4.6, 0.06, 0.9, [0, -0.03, 0.55]); for (let i = 0; i < 8; i++) k.box('#e8e8ee', 0.3, 0.065, 0.04, [-2 + i * 0.58, -0.02, 0.55]);
      k.box('#6b7a5a', 4.6, 0.06, 1.0, [0, -0.03, -0.45]);
      k.box('#e2c79a', 2.4, 1.5, 0.7, [-0.5, 0.75, -0.6]); k.box('#b04a31', 2.6, 0.14, 0.8, [-0.5, 1.55, -0.6]);
      k.tile('স্কুল', 0.9, 0.32, [-0.5, 1.3, -0.24], '#ffffff', '#1d2433', 0.04);
      k.box('#5a8fc0', 0.6, 0.5, 0.04, [-1.1, 0.7, -0.24]); k.box('#5a8fc0', 0.6, 0.5, 0.04, [0.1, 0.7, -0.24]);
      const kid = k.person({ shirt: '#f0b429', scale: 0.6 }, [0.95, 0, -0.1]);
      const cars = Array.from({ length: 8 }, (_, i) => k.group(() => {
        k.box(['#e5484d', '#3f8fd0', '#f0b429', '#57b86a'][i % 4]!, 0.42, 0.16, 0.3, [0, 0.14, 0]); k.box('#dfe8f2', 0.24, 0.12, 0.26, [-0.02, 0.27, 0]);
        for (const x of [-0.13, 0.13]) k.rod('#1b1f29', 0.06, 0.32, [x, 0.06, 0], [Math.PI / 2, 0, 0]);
      }, [-2.0 + i * 0.57, 0, 0.55]));
      const honks = cars.map((c) => { const a = k.ring(glow('#ffd24a', 0.9), 0.16, 0.018, [0, 0, 0], [0, 0, -Math.PI / 3], Math.PI * 0.66); const b = k.ring(glow('#ffd24a', 0.6), 0.28, 0.018, [0, 0, 0], [0, 0, -Math.PI / 3], Math.PI * 0.66); a.position.set(c.position.x + 0.15, 0.45, 0.6); b.position.set(c.position.x + 0.15, 0.45, 0.6); return [a, b]; });
      const MX = 1.75, MH = 2.0;
      k.box(glass('#b9c7dd', 0.16), 0.34, MH, 0.34, [MX, MH / 2 + 0.05, -0.5]);
      const fill = k.box(mat('#57e4a0', { emissive: '#57e4a0', emissiveIntensity: 0.3 }), 0.28, 1, 0.28, [MX, 0, -0.5]);
      const fillM = fill.material as unknown as { color: { set(c: string): void }; emissive: { set(c: string): void } };
      const y85 = 0.05 + (85 - 40) / 60 * MH; k.box('#ff7a6a', 0.46, 0.02, 0.36, [MX, y85, -0.5]); k.text('৮৫', 0.24, [MX + 0.42, y85, -0.5], '#ff9a8a');
      const dbT = k.text('', 0.28, [MX - 0.1, MH + 0.4, -0.5]);
      return {
        update(p, t) {
          const n = Math.round(p * 8), dB = n ? 78 + 10 * Math.log10(n) : 45;
          honks.forEach(([a, b], i) => { const on = i < n, q = (t * 3 + i * 0.37) % 1; a!.visible = b!.visible = on; a!.scale.setScalar(0.8 + q * 0.5); b!.scale.setScalar(0.8 + q * 0.5); });
          const h = clamp((dB - 40) / 60) * MH; fill.scale.y = Math.max(0.02, h); fill.position.y = 0.05 + h / 2; const col = dB >= 85 ? '#ff5e5e' : dB >= 70 ? '#ffd24a' : '#57e4a0'; fillM.color.set(col); fillM.emissive.set(col);
          dbT.set(`${num(Math.round(dB))} ডেসিবেল`);
          kid.mood(n === 0 ? 0.9 : dB < 85 ? -0.3 : -0.9); kid.arms(n >= 3 ? 1.85 : 0.1);
        },
      };
    },
  },

  'বাদ্যযন্ত্রে শব্দ': {
    ctl: 'বাঁশির কয়টা ছিদ্র খোলা', ends: ['সব বন্ধ', 'ছয়টাই খোলা'], start: 0.5, steps: 7,
    say: (p) => { const n = Math.round(p * 6), f = freqOf(n); return n === 0 ? `সব ছিদ্র বন্ধ: পুরো বাঁশির বাতাস কাঁপছে, প্রতি সেকেন্ডে প্রায় ${num(f)} বার। মোটা সুর।`
      : `${num(n)}টা ছিদ্র খোলা: কাঁপা বাতাসের কলাম ছোট, প্রতি সেকেন্ডে প্রায় ${num(f)} বার। সুর চিকন হলো।`; },
    goals: [
      { ask: 'বাঁশিতে সবচেয়ে মোটা সুর বাজাও।', at: [0, 0.05], yes: 'সব ছিদ্র বন্ধ: বাতাসের কলাম সবচেয়ে লম্বা, কম্পন সবচেয়ে ধীর।' },
      { ask: 'এবার সবচেয়ে চিকন সুর বাজাও।', at: [0.95, 1], yes: 'ছিদ্র খুললে কলাম ছোট হয়, বাতাস দ্রুত কাঁপে, সুর চিকন।' },
    ],
    eye: 18,
    build(k) {
      const Y = 1.2, X0 = -1.65, X1 = 1.65, MOUTH = -1.35, HOLES = [1.25, 0.97, 0.69, 0.41, 0.13, -0.15];
      k.box('#3d4a63', 3.8, 0.08, 1.0, [0, -0.04, 0]);
      k.rod(mat('#c9a35a', { transparent: true, opacity: 0.55 }), 0.16, X1 - X0, [0, Y, 0], [0, 0, Math.PI / 2]);
      for (const x of [X0 + 0.15, X1 - 0.12]) k.ring('#7a4f2a', 0.165, 0.02, [x, Y, 0], [0, Math.PI / 2, 0]);
      k.disc('#1e140c', 0.06, [MOUTH, Y + 0.165, 0]);
      HOLES.forEach((x) => k.disc('#1e140c', 0.055, [x, Y + 0.165, 0]));
      const fingers = HOLES.map((x) => k.ball('#d8a47a', 0.075, [x, Y + 0.2, 0]));
      const air = k.swarm('#9ad7ff', 70, 0.03, 'ball', { emissive: '#3a8fd0', emissiveIntensity: 0.6 });
      const puff = k.swarm('#e6f4ff', 8, 0.035);
      k.text('ফুঁ', 0.28, [MOUTH - 0.1, Y + 0.65, 0]);
      const col = k.text('', 0.28, [0, Y - 0.6, 0.3], '#9dffcb');
      const lenBar = k.box(glow('#57e4a0'), 1, 0.03, 0.03, [0, Y - 0.3, 0.2]);
      return {
        update(p, t) {
          const n = Math.round(p * 6), end = n ? HOLES[n - 1]! : X1, L = end - MOUTH, f = freqOf(n), vis = f / 120;
          fingers.forEach((b, i) => { b.visible = i >= n; });
          for (let i = 0; i < 70; i++) { const u = (i % 35) / 34, x = MOUTH + u * L, row = i < 35 ? 0.06 : -0.06, amp = 0.06 * Math.cos(Math.PI * u); air.put(i, x + amp * Math.sin(t * TAU * vis * 0.25), Y + row, (i % 3 - 1) * 0.05, 1); }
          air.done();
          for (let i = 0; i < 8; i++) { const q = (t * 0.9 + i / 8) % 1; puff.put(i, MOUTH - 0.05 + Math.sin(i) * 0.03, Y + 0.6 - q * 0.4, 0, 1 - q * 0.5); } puff.done();
          lenBar.scale.x = L; lenBar.position.x = MOUTH + L / 2;
          col.set(`বাতাসের কলাম ${num(Math.round(L / 2.95 * 42))} সেমি`); col.position.x = MOUTH + L / 2;
        },
      };
    },
  },
};

/** An open pipe's fundamental, f = v / 2L, for the length of air between the mouth hole and the first open hole. */
function freqOf(n: number) {
  const HOLES = [1.25, 0.97, 0.69, 0.41, 0.13, -0.15], end = n ? HOLES[n - 1]! : 1.65, L = (end + 1.35) / 2.95 * 0.42;
  return Math.round(343 / (2 * L) / 10) * 10;
}
export default scenes;
