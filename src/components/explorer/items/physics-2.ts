/** সরল যন্ত্র: eight machines, each computed: less force always costs more distance. */
import { CylinderGeometry } from 'three';
import { type CategoryScenes, clamp, lerp, ramp, num, mat, metal, glow, TAU } from './kit';
import { beam, gearOutline } from './physics-parts';

const scenes: CategoryScenes = {
  'লিভার': {
    ctl: 'ঠেকনা কোথায়', ends: ['পাথরের কাছে', 'তোমার কাছে'], start: 0.85, tap: 'চাপ দাও',
    say: (p) => { const f = lerp(-1.1, 1.0, p), F = 60 * (f + 1.4) / (1.5 - f); return F <= 30 ? `ঠেকনা পাথরের কাছে, তাই মাত্র ${num(F)} কেজি জোরেই ৬০ কেজির পাথর উঠে গেল!`
      : F < 70 ? `দুই দিকের বাহু প্রায় সমান, লাগবে ${num(F)} কেজি জোর। তোমার জোর তো মাত্র ৩০ কেজি।`
      : `ঠেকনা তোমার কাছে, পাথরের বাহু লম্বা। লাগবে ${num(F)} কেজি জোর, পাথর নড়েই না।`; },
    goals: [
      { ask: 'তোমার জোর মাত্র ৩০ কেজি। ৬০ কেজির পাথরটা তোলো।', at: [0, 0.31], yes: 'ঠেকনা ভারের কাছে আনলে তোমার দিকের বাহু লম্বা হয়, জোর কম লাগে।' },
      { ask: 'ঠেকনা ঠিক মাঝখানে রাখলে কত জোর লাগে?', at: [0.52, 0.58], yes: 'দুই বাহু সমান হলে পাথরের সমান, মানে ৬০ কেজি জোরই লাগে।' },
    ],
    build(k) {
      const Y = 0.9;
      k.box('#56637c', 4.2, 0.08, 1.1, [0.1, -0.04, 0]);
      k.box('#8a8f99', 0.3, Y - 0.06, 0.5, [-1.5, (Y - 0.06) / 2, 0]);
      const ful = k.group(() => { k.shape('#6f7a8c', [[-0.22, 0], [0.22, 0], [0, Y - 0.04]], 0.5); });
      const bar = k.group(() => { k.box(metal('#b0874a', { metalness: 0.2 }), 3.0, 0.1, 0.2, [0, 0, 0]); });
      const rock = k.ico('#7b7f88', 0.34); rock.scale.set(1.1, 0.85, 1);
      k.text('৬০ কেজি', 0.24, [-1.4, 2.0, 0]);
      const kid = k.person({ shirt: '#3f8fd0' }, [1.8, 0, 0], -Math.PI / 2);
      const push = k.arrow('#ffd24a', [0, -1, 0], [1.5, 1.9, 0.3], 0.06);
      const need = k.text('', 0.26, [1.4, 2.45, 0], '#ffd24a'), upT = k.text('উঠল!', 0.26, [-1.45, 1.7, 0], '#9dffcb');
      let s = 0;
      return {
        update(p, t, dt) {
          const f = lerp(-1.1, 1.0, p), la = f + 1.4, ea = 1.5 - f, F = 60 * la / ea, ok = F <= 30;
          s += dt; if (s > 3.4) s = 0;
          const press = ramp(s, 0.5, 1.4) * (1 - ramp(s, 2.6, 3.2));
          const amax = Math.asin(Math.min(0.95, (Y - 0.12) / ea)), a = ok ? press * amax : press * 0.01 * Math.sin(t * 40);
          ful.position.x = f;
          // The bar is 3 long, from -1.5 to 1.5; it turns about the fulcrum.
          bar.position.set(f + Math.cos(-a) * (0 - f), Y + 0.05 + Math.sin(-a) * (0 - f), 0); bar.rotation.z = -a;
          const rx = f - Math.cos(a) * la, ry = Y + 0.05 + Math.sin(a) * la; rock.position.set(rx + 0.05, ry + 0.3, 0);
          const ex = f + Math.cos(a) * ea, ey = Y + 0.05 - Math.sin(a) * ea;
          kid.position.set(ex + 0.3, Math.max(0, ey - 0.9) * 0, 0); kid.arms(ey > 0.6 ? 1 : 0.6); kid.mood(ok ? 0.9 : press > 0.3 ? -0.5 : 0.2); kid.rotation.z = ok ? 0 : press * 0.12;
          push.position.set(ex, ey + 0.95, 0.2); push.set(0.3 + Math.min(F, 30) / 30 * 0.6);
          need.set(`লাগবে ${num(F)} কেজি`); need.position.x = clamp(ex, -0.5, 1.3); upT.visible = ok && press > 0.5;
        },
        poke() { s = 0.3; },
      };
    },
  },

  'কপিকল': {
    ctl: 'বস্তা কয়টা দড়িতে ঝুলছে', ends: ['একটা', 'চারটা'], start: 0.34, steps: 4, tap: 'টানো',
    say: (p) => { const n = Math.round(p * 3) + 1; return n === 1 ? 'একটা স্থির কপিকল: জোর কমে না, ৮০ কেজিই লাগে। শুধু নিচে টেনে উপরে তোলা যায়।'
      : `${num(n)}টা দড়ি মিলে বস্তা ধরেছে, তাই জোর লাগে ${num(80 / n)} কেজি। কিন্তু দড়ি টানতে হয় ${num(n)} গুণ লম্বা।`; },
    goals: [
      { ask: 'সবচেয়ে কম জোরে বস্তাটা তোলো।', at: [0.95, 1], yes: 'চারটা দড়ি ভার ভাগ করে নেয়, তাই জোর চার ভাগের এক ভাগ। দড়ি টানতে হয় চার গুণ।' },
      { ask: 'কোনটায় জোর একটুও কমে না, শুধু টানার দিক বদলায়?', at: [0, 0.05], yes: 'একটা স্থির কপিকল শুধু দিক বদলায়: নিচে টানলে বস্তা উপরে ওঠে।' },
    ],
    build(k) {
      const TOP = 2.75;
      k.box('#56637c', 3.4, 0.08, 1, [0.2, -0.04, 0]);
      k.box('#6f5a44', 2.2, 0.14, 0.2, [0, TOP + 0.25, 0]); for (const x of [-1.05, 1.05]) k.box('#6f5a44', 0.14, TOP + 0.3, 0.14, [x, (TOP + 0.3) / 2, -0.3]);
      const wheel = () => k.group(() => { k.ring(metal('#c6cede'), 0.13, 0.03, [0, 0, 0], [0, 0, 0]); k.rod('#4a5263', 0.04, 0.08, [0, 0, 0], [Math.PI / 2, 0, 0]); });
      const tops = [0, 1, 2].map(() => wheel()), bots = [0, 1].map(() => wheel());
      const segs = [0, 1, 2, 3, 4].map(() => beam(k, '#e9dcc0', 0.016));
      const hang = beam(k, '#8b95a8', 0.02), anchorT = beam(k, '#8b95a8', 0.02);
      const block = k.box(metal('#8b95a8'), 0.5, 0.08, 0.12);
      const sack = k.group(() => { k.lathe('#c7a36a', [[0, 0], [0.3, 0.04], [0.36, 0.3], [0.3, 0.55], [0.12, 0.65], [0, 0.66]]); });
      k.text('৮০ কেজি', 0.24, [-0.9, 0.7, 0.3]);
      const tape = k.box(glow('#ff5e5e'), 0.07, 0.07, 0.07);
      const coil = k.rod('#e9dcc0', 0.16, 0.02, [0, 0.02, 0]);
      const kid = k.person({ shirt: '#e5484d' }, [1.2, 0, 0], -Math.PI / 2);
      const pull = k.arrow('#ffd24a', [0, -1, 0], [0, 0, 0.25], 0.06), force = k.text('', 0.26, [1.6, 2.2, 0], '#ffd24a');
      let s = 0, prevN = 0;
      return {
        update(p, _t, dt) {
          const n = Math.round(p * 3) + 1; if (n !== prevN) { prevN = n; s = 0; }
          s += dt; if (s > 3.6) s = 0;
          const lift = 0.45 * ramp(s, 0.4, 2.4), by = 0.95 + lift, xs = Array.from({ length: n + 1 }, (_, j) => -0.15 * n + j * 0.3);
          let ti = 0, bi = 0;
          tops.forEach((w) => { w.visible = false; }); bots.forEach((w) => { w.visible = false; });
          for (let j = 0; j < n; j++) {
            const up = n % 2 ? j % 2 === 0 : j % 2 === 1, mx = (xs[j]! + xs[j + 1]!) / 2;
            if (up) { const w = tops[ti++]!; w.visible = true; w.position.set(mx, TOP, 0); } else { const w = bots[bi++]!; w.visible = true; w.position.set(mx, by, 0); }
          }
          segs.forEach((b, j) => { if (j < n) b.put([xs[j]!, by, 0], [xs[j]!, TOP, 0]); else b.visible = false; });
          const px = xs[n]!, handY = 1.25;
          segs[4]!.put([px, TOP, 0], [px, 0.05, 0]); segs[4]!.visible = true;
          if (n < 4) { segs[n]!.visible = false; }
          anchorT.put([xs[0]!, TOP, 0], [xs[0]!, TOP + 0.2, 0]); anchorT.visible = n % 2 === 0;
          block.position.set((xs[0]! + xs[n - 1]!) / 2, by - 0.13, 0); block.scale.x = Math.max(0.6, (n - 1) * 0.6 + 0.2);
          hang.put([block.position.x, by - 0.13, 0], [block.position.x, 0.66 + lift + 0.04, 0]);
          sack.position.set(block.position.x, lift, 0);
          const ropeOut = n * lift; tape.position.set(px, Math.max(0.1, 2.4 - ropeOut), 0.03); coil.scale.set(0.5 + ropeOut, 1, 0.5 + ropeOut); coil.position.set(px + 0.15, 0.02, 0.15);
          kid.position.set(px + 0.32, 0, 0); kid.arms(1.25); kid.mood(n > 2 ? 0.9 : -0.2);
          pull.position.set(px, handY + 0.2, 0.15); pull.set(0.25 + 0.9 / n); force.set(`জোর ${num(80 / n)} কেজি`); force.position.x = px + 0.55;
        },
        poke() { s = 0.3; },
      };
    },
  },

  'ঢালু তল': {
    ctl: 'তক্তা কত লম্বা', ends: ['খাড়া, ছোট', 'লম্বা, হেলানো'], start: 0.1, tap: 'ঠেলো',
    say: (p) => { const L = lerp(0.9, 3.3, p), F = 60 * 0.9 / L; return L < 1 ? 'প্রায় সোজা উপরে তোলা: পথ সবচেয়ে ছোট, কিন্তু পুরো ৬০ কেজি জোর লাগে।'
      : F > 30 ? `ঢাল খাড়া, জোর লাগবে ${num(F)} কেজি। তোমার জোর তো ৩০ কেজি, বাক্স উঠছে না।`
      : `ঢাল লম্বা আর হেলানো: মাত্র ${num(F)} কেজি জোরে বাক্স ওঠে, কিন্তু পথ ${num(L / 0.9, 1)} গুণ লম্বা।`; },
    goals: [
      { ask: 'তোমার জোর ৩০ কেজি। ৬০ কেজির বাক্সটা ট্রাকে তোলো।', at: [0.375, 1], yes: 'তক্তা যত লম্বা আর হেলানো, তত কম জোর লাগে।' },
      { ask: 'সবচেয়ে ছোট পথে তোলো। জোর কত লাগল?', at: [0, 0.06], yes: 'খাড়া পথে পথ ছোট, কিন্তু প্রায় পুরো ৬০ কেজি জোর লাগে।' },
    ],
    build(k) {
      const H = 0.9, X = 1.3;
      k.box('#56637c', 4.8, 0.08, 1.1, [-0.1, -0.04, 0]);
      k.box('#3f8fd0', 1.1, 0.14, 1.0, [X + 0.55, H - 0.07, 0]); k.box('#2f6fa8', 1.1, 0.5, 0.06, [X + 0.55, H + 0.25, -0.5]);
      for (const x of [X + 0.25, X + 0.85]) k.rod('#1b1f29', 0.24, 0.16, [x, 0.24, 0.45], [Math.PI / 2, 0, 0]);
      k.box('#2f6fa8', 0.9, 0.6, 0.9, [X + 0.55, 0.54, 0]);
      const plank = k.box('#c79a5c', 1, 0.07, 0.7);
      const crate = k.group(() => { k.box('#d59a52', 0.4, 0.4, 0.4, [0, 0.2, 0]); k.box('#a86f30', 0.42, 0.06, 0.42, [0, 0.2, 0]); });
      const kid = k.person({ shirt: '#8a5cd6', scale: 0.8 }, [0, 0, 0], Math.PI / 2);
      const push = k.arrow('#ffd24a', [1, 0, 0], [0, 0, 0.3], 0.06);
      const f = k.text('', 0.26, [-1.4, 2.0, 0], '#ffd24a'), path = k.text('', 0.24, [-1.4, 1.6, 0]);
      let s = 0, prev = -1;
      return {
        update(p, t, dt) {
          const L = lerp(0.9, 3.3, p), F = 60 * H / L, ok = F <= 30.5, ang = Math.asin(H / L), run = Math.sqrt(Math.max(0, L * L - H * H));
          if (Math.abs(p - prev) > 0.03) { prev = p; s = 0; }
          s += dt; if (s > 4) s = 0;
          plank.scale.x = L; plank.position.set(X - run / 2, H / 2, 0); plank.rotation.z = ang;
          const u = ok ? ramp(s, 0.3, 3.0) : 0.02 + Math.sin(t * 30) * 0.004, d = u * L, c = Math.cos(ang), sn = Math.sin(ang);
          const cx = X - run + d * c, cy = d * sn;
          crate.position.set(cx - sn * 0.0, cy + 0.04, 0); crate.rotation.z = ang * (u < 0.999 ? 1 : 0);
          if (u >= 0.999) crate.position.set(X + 0.3, H, 0);
          kid.position.set(cx - 0.45 * c, Math.max(0, cy - 0.45 * sn), 0); kid.rotation.z = -ang * 0.5; kid.arms(0.95); kid.mood(ok ? 0.8 : -0.5);
          push.position.set(cx - 0.35 * c, cy + 0.25, 0.25); push.rotation.z = ang - Math.PI / 2; push.set(0.25 + F / 60 * 0.8);
          f.set(`জোর ${num(F)} কেজি`); path.set(`পথ ${num(L / 0.9, 1)} মি`);
        },
        poke() { s = 0; },
      };
    },
  },

  'স্ক্রু': {
    ctl: 'প্যাঁচ কত ঘন', ends: ['খুব ঘন', 'খুব ফাঁকা'], start: 0.5, tap: 'আবার ঘোরাও',
    say: (p) => p < 0.3 ? 'প্যাঁচ ঘন: এক পাকে স্ক্রু সামান্য ঢোকে, কিন্তু ঘোরাতে খুব কম জোর লাগে, ধরেও শক্ত।'
      : p < 0.7 ? 'স্ক্রু আসলে পেঁচানো ঢালু তল। প্যাঁচ খুলে বিছালে ডানের ঢালটা পাওয়া যায়।'
      : 'প্যাঁচ ফাঁকা: ঢাল খাড়া। এক পাকে অনেকটা ঢোকে, কিন্তু ঘোরাতে অনেক জোর লাগে।',
    goals: [
      { ask: 'সবচেয়ে কম জোরে স্ক্রু ঘোরাও।', at: [0, 0.1], yes: 'প্যাঁচ ঘন মানে ঢাল হেলানো, তাই জোর কম। তবে ঢুকতে বেশি পাক লাগে।' },
      { ask: 'এক পাক ঘোরালে স্ক্রু যেন সবচেয়ে বেশি ঢোকে।', at: [0.9, 1], yes: 'ফাঁকা প্যাঁচ মানে খাড়া ঢাল: এক পাকে বেশি দূর যায়, জোরও বেশি লাগে।' },
    ],
    build(k) {
      const R = 0.17, W = 0.8;
      k.box('#56637c', 3.6, 0.08, 1.1, [0.4, -0.04, 0]);
      k.box(mat('#c79a5c', { transparent: true, opacity: 0.55 }), 1.3, W, 1.0, [-0.4, W / 2, 0]);
      const screw = k.group(() => {
        k.rod(metal('#c6cede'), 0.11, 1.3, [0, 0.65, 0]); k.cone(metal('#c6cede'), 0.11, 0.25, [0, -0.12, 0], [Math.PI, 0, 0]);
        k.taper(metal('#c6cede'), 0.28, 0.12, 0.12, [0, 1.36, 0]); k.box('#4a5263', 0.4, 0.05, 0.06, [0, 1.43, 0]);
      });
      const thread = k.tube(metal('#e0e6ef'), [[0, 0, 0], [0, 1, 0]], 0.035);
      screw.add(thread);
      const handle = k.group(() => { k.rod('#e5484d', 0.12, 0.5, [0, 0.25, 0]); k.rod(metal('#c6cede'), 0.03, 0.35, [0, -0.15, 0]); }, [0, 0, 0]);
      const turn = k.arrow('#ffd24a', [0, 0, 1], [0, 0, 0], 0.05);
      const tri = k.group(() => { k.shape('#d0a040', [[0, 0], [1, 0], [1, 1]], 0.05); }, [0.65, 0.2, 0]);
      k.text('প্যাঁচ খুললে ঢাল', 0.3, [1.45, 1.35, 0], '#ffd59a');
      const fT = k.text('', 0.32, [-0.4, 3.05, 0], '#ffd24a');
      let s = 0, prev = -1, rot = 0;
      return {
        update(p, _t, dt) {
          const P = lerp(0.06, 0.3, p);
          if (Math.abs(p - prev) > 0.01) {
            prev = p; s = 0; rot = 0;
            const pts: [number, number, number][] = []; const turns = 1.15 / P;
            for (let i = 0; i <= Math.ceil(turns * 10); i++) { const a = (i / 10) * TAU, y = 0.05 + (i / 10) * P; if (y > 1.2) break; pts.push([Math.cos(a) * R, y, Math.sin(a) * R]); }
            k.bend(thread, pts, 0.035);
          }
          s += dt; if (s > 5) { s = 0; rot = 0; }
          rot += dt * TAU * 0.8; const depth = Math.min(0.75, rot / TAU * P);
          screw.position.set(-0.4, W + 0.05 - depth, 0); screw.rotation.y = -rot;
          handle.position.set(-0.4, W + 1.8 - depth, 0); handle.rotation.y = -rot;
          turn.position.set(-0.2, W + 2.0 - depth, 0.1); turn.set(0.2 + P * 2.4);
          tri.scale.set(1.6, P / (TAU * R) * 1.6, 1);
          fT.set(`ঘোরানোর জোর ${num(P / 0.06 * 2)} কেজি`); fT.position.y = W + 2.5 - depth;
        },
        poke() { s = 0; rot = 0; },
      };
    },
  },

  'কীলক': {
    ctl: 'ফলা কত ধারালো', ends: ['ভোঁতা', 'খুব ধারালো'], start: 0.1, tap: 'হাতুড়ি মারো',
    say: (p) => { const th = lerp(90, 15, p), side = 10 / (2 * Math.tan(th * Math.PI / 360)); return side < 12 ? `ভোঁতা ফলা দুই পাশে মাত্র ${num(side)} কেজি ঠেলে। কাঠ ফাটে না, শুধু দাগ পড়ে।`
      : side < 20 ? `একই ১০ কেজির ঘায়ে ফলা দুই পাশে ${num(side)} কেজি ঠেলছে। কাঠ ফেটে গেল!`
      : `খুব সরু ফলা: ১০ কেজির ঘা দুই পাশে ${num(side)} কেজির ঠেলা হয়ে যায়। কাঠ সহজেই দুই ভাগ।`; },
    goals: [
      { ask: 'সবচেয়ে সহজে কাঠটা দুই ভাগ করো।', at: [0.85, 1], yes: 'ফলা যত সরু, একই ঘা তত জোরে দুই পাশে ঠেলে।' },
      { ask: 'এবার কাঠ ফাটে এমন সবচেয়ে ভোঁতা ফলা খোঁজো।', at: [0.6, 0.7], yes: 'এর চেয়ে ভোঁতা হলে দুই পাশের ঠেলা কাঠ ফাটানোর মতো যথেষ্ট হয় না।' },
    ],
    build(k) {
      const H = 1.0;
      k.box('#56637c', 3.4, 0.08, 1.2, [0.2, -0.04, 0]);
      const half = (s: number) => k.group(() => { k.mesh(new CylinderGeometry(0.5, 0.52, H, 24, 1, false, s > 0 ? 0 : Math.PI, Math.PI), '#b57a42', [0, H / 2, 0]); k.box('#e8c98f', 0.02, H * 0.98, 0.98, [s * 0.012, H / 2, 0]); });
      const L = half(-1), Rt = half(1);
      const wedge = k.group(() => { k.shape(metal('#9aa3b2'), [[-0.25, 0.5], [0.25, 0.5], [0, 0]], 0.5); k.box('#5a6478', 0.5, 0.06, 0.5, [0, 0.52, 0]); });
      const hammer = k.group(() => { k.rod('#8a5a32', 0.04, 1.3, [-0.65, 0, 0], [0, 0, Math.PI / 2]); k.box('#4a5263', 0.25, 0.42, 0.3, [-1.3, 0, 0]); });
      const sides = [k.arrow('#ff7a5c', [-1, 0, 0], [0, 0, 0.5], 0.05), k.arrow('#ff7a5c', [1, 0, 0], [0, 0, 0.5], 0.05)];
      const down = k.arrow('#ffd24a', [0, -1, 0], [0, 0, 0.5], 0.05);
      const sT = k.text('', 0.3, [0, 2.75, 0], '#ffb0a0');
      k.text('ঘা ১০ কেজি', 0.28, [-1.2, 2.2, 0], '#ffd24a');
      let s = 0, prev = -1;
      return {
        update(p, _t, dt) {
          const th = lerp(90, 15, p), tn = Math.tan(th * Math.PI / 360), side = 10 / (2 * tn), splits = side >= 11.9;
          if (Math.abs(p - prev) > 0.03) { prev = p; s = 0; }
          s += dt; if (s > 4.6) s = 0;
          wedge.scale.x = tn / 0.5 * 1;
          const hits = s < 0.8 ? 0 : s < 2.0 ? 1 : 2, swing = s % 1.2;
          const per = 0.18 * 0.5 / (tn + 0.15), depth = Math.min(splits ? 0.5 : 0.12, hits * per);
          const open = splits && hits > 0 ? ramp(s, 0.85, 1.6) : 0;
          wedge.position.set(0, H + 0.02 - depth, 0);
          L.position.set(-open * 0.2, 0, 0); L.rotation.z = open * 0.35; Rt.position.set(open * 0.2, 0, 0); Rt.rotation.z = -open * 0.35;
          const ha = swing < 0.8 ? -1.2 * (1 - ramp(swing, 0.55, 0.8)) : -ramp(swing, 0.8, 1.2) * 1.2;
          hammer.position.set(1.3, H + 0.78 - depth, 0); hammer.rotation.z = ha;
          const hitNow = s > 0.8 && swing > 0.75 && swing < 1.0;
          sides.forEach((a, i) => { a.position.set((i ? 1 : -1) * (0.12 * tn / 0.5 + 0.05), H + 0.25 - depth, 0.35); a.set(hitNow || open > 0 ? 0.15 + side / 40 : 0); });
          down.position.set(0.0, H + 1.4 - depth, 0.35); down.set(hitNow ? 0.5 : 0);
          sT.set(`দুই পাশে ঠেলা ${num(side)} কেজি`);
        },
        poke() { s = 0.3; },
      };
    },
  },

  'চাকা ও অক্ষ': {
    ctl: 'হাতলের চাকা কত বড়', ends: ['অক্ষের সমান', 'অনেক বড়'], start: 0.1, tap: 'ঘোরাও',
    say: (p) => { const R = lerp(0.12, 0.9, p), F = 20 * 0.12 / R; return R < 0.15 ? 'হাতলের চাকা অক্ষের সমান: কোনো সুবিধা নেই, বালতির পুরো ২০ কেজিই লাগে।'
      : F > 5 ? `জোর লাগবে ${num(F)} কেজি। ছোট্ট ভাইটির জোর মাত্র ৫ কেজি, বালতি উঠছে না।`
      : `বড় চাকার কিনারায় মাত্র ${num(F)} কেজি জোর! তবে হাত ঘোরে অনেক লম্বা পথ।`; },
    goals: [
      { ask: 'ছোট্ট ভাইটির জোর মাত্র ৫ কেজি। সে যেন বালতি তুলতে পারে।', at: [0.47, 1], yes: 'চাকা যত বড়, কিনারায় তত কম জোরে ছোট অক্ষে বড় ঘূর্ণন-বল হয়।' },
      { ask: 'হাতলের চাকা অক্ষের সমান হলে জোর কত লাগে?', at: [0, 0.05], yes: 'সমান হলে কোনো সুবিধা নেই, বালতির পুরো ওজনের সমান জোর লাগে।' },
    ],
    build(k) {
      const AY = 1.9, r = 0.12;
      k.box('#56637c', 3.4, 0.08, 1.2, [0, -0.04, 0]);
      k.lathe('#9a8f80', [[0.5, 0], [0.55, 0], [0.55, 0.6], [0.5, 0.6], [0.5, 0.02], [0, 0.02]], [-0.12, 0, -0.2]);
      for (const z of [-0.75, 0.45]) k.box('#6f5a44', 0.12, AY + 0.1, 0.12, [-0.12, (AY + 0.1) / 2, z]);
      const axle = k.group(() => { k.rod('#8a5a32', r, 1.3, [0, 0, 0], [Math.PI / 2, 0, 0]); k.box('#5a3a20', 0.02, 0.2, 1.3); }, [0, AY, -0.15]);
      const rope = beam(k, '#e9dcc0', 0.014);
      const bucket = k.group(() => { k.lathe('#7b8aa3', [[0, 0], [0.16, 0], [0.2, 0.3], [0.19, 0.3], [0.15, 0.02], [0, 0.02]]); k.rod(mat('#4aa8e0', { transparent: true, opacity: 0.8 }), 0.17, 0.22, [0, 0.14, 0]); k.ring('#4a5263', 0.15, 0.012, [0, 0.42, 0], [0, 0, 0], Math.PI); });
      const wheel = k.group(() => { k.disc('#c99a5a', 1, [0, 0, 0], [0, 0, 0]); for (let i = 0; i < 4; i++) k.box('#7a4f2a', 2, 0.08, 0.04, [0, 0, 0.02], [0, 0, i * Math.PI / 4]); });
      const knob = k.group(() => { k.rod('#e5484d', 0.06, 0.3, [0, 0, 0.15], [Math.PI / 2, 0, 0]); });
      const push = k.arrow('#ffd24a', [0, 1, 0], [0, 0, 0.5], 0.05);
      const kid = k.person({ shirt: '#f0b429', scale: 0.62 }, [1.25, 0, 0.4], -0.4);
      const fT = k.text('', 0.26, [1.3, 2.95, 0], '#ffd24a');
      k.text('২০ কেজি', 0.22, [-0.85, 0.5, 0.4]);
      let s = 0, prev = -1, a = 0;
      return {
        update(p, t, dt) {
          const R = lerp(0.12, 0.9, p), F = 20 * r / R, ok = F <= 5.01;
          if (Math.abs(p - prev) > 0.03) { prev = p; s = 0; a = 0; }
          s += dt; if (s > 5) { s = 0; a = 0; }
          if (ok) a += dt * 1.6 * 0.5 / R; const rise = Math.min(1.1, a * r * 2.2);
          const jig = ok ? 0 : Math.sin(t * 25) * 0.03;
          axle.rotation.z = -a + jig; wheel.position.set(0, AY, 0.55); wheel.scale.set(R, R, 1); wheel.rotation.z = -a + jig;
          const kx = Math.cos(-a + jig + Math.PI / 2) * R, ky = Math.sin(-a + jig + Math.PI / 2) * R; knob.position.set(kx, AY + ky, 0.55);
          push.position.set(kx, AY + ky, 0.75); push.rotation.z = -a + jig + Math.PI / 2; push.set(0.2 + F / 20 * 0.7);
          bucket.position.set(-r - 0.0, 0.25 + rise, -0.15); rope.put([-r, AY, -0.15], [-r, 0.68 + rise, -0.15]);
          kid.mood(ok ? 0.9 : -0.5); kid.arms(ok ? 1.8 : 0.9);
          fT.set(`জোর ${num(F)} কেজি`);
        },
        poke() { s = 0; a = 0; },
      };
    },
  },

  'গিয়ার': {
    ctl: 'ডানের গিয়ারে কত দাঁত', ends: ['৮টা', '৩২টা'], start: 0.5, steps: 5,
    say: (p) => { const n = [8, 12, 16, 24, 32][Math.round(p * 4)]!; return n === 8 ? 'ডানের গিয়ারে দাঁত অর্ধেক, তাই সে দ্বিগুণ জোরে ঘোরে, তবে উল্টো দিকে।'
      : n === 12 ? 'ডানের গিয়ার ছোট, তাই একটু বেশি দ্রুত ঘোরে। দিক সবসময় উল্টো।'
      : n === 16 ? 'দুটো গিয়ারে সমান দাঁত, তাই সমান গতিতে ঘোরে, কিন্তু উল্টো দিকে।'
      : n === 24 ? 'ডানের গিয়ার বড়: ধীরে ঘোরে, কিন্তু বেশি জোরে।'
      : 'দাঁত দ্বিগুণ, তাই ডান গিয়ার অর্ধেক গতিতে, কিন্তু দ্বিগুণ জোরে ঘোরে। সাইকেলে চড়াই ওঠার কৌশল!'; },
    goals: [
      { ask: 'ডানের গিয়ারকে বামেরটার দ্বিগুণ দ্রুত ঘোরাও।', at: [0, 0.05], yes: 'বামেরটার এক পাকে ১৬টা দাঁত সরে, ৮ দাঁতের গিয়ারে তা দুই পাক।' },
      { ask: 'ডানের গিয়ার যেন অর্ধেক গতিতে কিন্তু দ্বিগুণ জোরে ঘোরে।', at: [0.95, 1], yes: '৩২ দাঁতের গিয়ার ঘুরতে ১৬ দাঁতের দুই পাক লাগে, তাই ধীর কিন্তু জোরালো।' },
    ],
    eye: 8,
    build(k) {
      const m = 0.055, N1 = 16, r1 = N1 * m / 2, X1 = -0.95, Y = 1.25, ns = [8, 12, 16, 24, 32];
      k.box('#56637c', 3.8, 0.08, 1, [0.3, -0.04, -0.2]);
      k.box('#3a4459', 3.4, 2.3, 0.1, [0.4, 1.25, -0.4]);
      const g1 = k.group(() => { k.shape('#e0b13c', gearOutline(N1, r1, 0.05), 0.14); k.ball('#e5484d', 0.07, [r1 * 0.6, 0, 0.08]); k.rod(metal('#c6cede'), 0.05, 0.3, [0, 0, 0], [Math.PI / 2, 0, 0]); }, [X1, Y, 0]);
      const g2s = ns.map((n) => k.group(() => { k.shape('#5aa9ff', gearOutline(n, n * m / 2, 0.05), 0.14); k.ball('#e5484d', 0.07, [n * m / 2 * 0.6, 0, 0.08]); k.rod(metal('#c6cede'), 0.05, 0.3, [0, 0, 0], [Math.PI / 2, 0, 0]); }, [X1 + r1 + n * m / 2, Y, 0]));
      k.text('১৬ দাঁত', 0.26, [X1, Y - r1 - 0.4, 0.2]);
      const t2 = k.text('', 0.26, [0, Y + 1.05, 0]), sp = k.text('', 0.26, [0.6, 0.15, 0.4], '#9dffcb');
      return {
        update(p, t) {
          const i = Math.round(p * 4), n = ns[i]!, r2 = n * m / 2, a1 = -t * 1.1;
          g1.rotation.z = a1;
          g2s.forEach((g, j) => { g.visible = j === i; });
          g2s[i]!.rotation.z = Math.PI + Math.PI / n - a1 * N1 / n;
          t2.set(`${num(n)} দাঁত`); t2.position.x = X1 + r1 + r2; t2.position.y = Y + r2 + 0.35;
          sp.set(n === N1 ? 'দুটোই সমান গতি' : n < N1 ? `ডান ${num(N1 / n, N1 % n ? 1 : 0)} গুণ দ্রুত` : `ডান ${num(n / N1, n % N1 ? 1 : 0)} গুণ ধীর`);
        },
      };
    },
  },

  'যান্ত্রিক সুবিধা': {
    ctl: 'বস্তা ঠেলাগাড়ির কোথায়', ends: ['হাতলের কাছে', 'চাকার কাছে'], start: 0.05, tap: 'তোলো',
    say: (p) => { const d = lerp(1.6, 0.25, p), MA = 2.5 / d; return MA < 2.5 ? `বস্তা হাতলের কাছে: যান্ত্রিক সুবিধা মাত্র ${num(MA, 1)}। জোর লাগবে ${num(50 / MA)} কেজি।`
      : MA < 4.9 ? `যান্ত্রিক সুবিধা ${num(MA, 1)}: ৫০ কেজি তুলতে লাগে ${num(50 / MA)} কেজি। এখনও ভারী!`
      : `যান্ত্রিক সুবিধা ${num(MA, 1)}! জোর মাত্র ${num(50 / MA)} কেজি। কিন্তু হাতল উঠছে বস্তার চেয়ে বেশি।`; },
    goals: [
      { ask: '৫০ কেজির বস্তা মাত্র ১০ কেজি জোরে তোলো।', at: [0.815, 1], yes: 'ভার ৫০ ÷ জোর ১০ = ৫। বস্তা চাকার কাছে থাকলে সুবিধা বেশি।' },
      { ask: 'যান্ত্রিক সুবিধা ঠিক ২ করো। তখন জোর কত লাগে?', at: [0.22, 0.3], yes: '২৫ কেজি, কারণ ৫০ ÷ ২৫ = ২।' },
    ],
    build(k) {
      const WX = 1.2, WY = 0.28, HX = -1.3;
      k.box('#56637c', 4.0, 0.08, 1.2, [0, -0.04, 0]);
      const ang = Math.PI / 2 - Math.atan2(0.32, 2.5);
      const barrow = k.group(() => {
        k.shape('#3f9f7c', [[-1.0 - WX, 0.55 - WY], [0.85 - WX, 0.55 - WY], [1.15 - WX, 0.95 - WY], [-1.25 - WX, 0.95 - WY]], 0.7);
        for (const z of [-0.3, 0.3]) { k.rod('#6f5a44', 0.035, 2.52, [-0.05 - WX, 0.46 - WY, z], [0, 0, ang]); k.box('#6f5a44', 0.05, 0.5, 0.05, [-0.85 - WX, 0.25 - WY, z]); }
        k.ring('#1b1f29', 0.24, 0.06, [0, 0, 0], [0, 0, 0]);
      }, [WX, WY, 0]);
      const sack = k.group(() => { k.lathe('#c7a36a', [[0, 0], [0.24, 0.03], [0.28, 0.22], [0.22, 0.42], [0.08, 0.5], [0, 0.5]]); }); sack.scale.setScalar(1.45);
      const kid = k.person({ shirt: '#e5484d' }, [HX - 0.5, 0, 0], Math.PI / 2);
      const up = k.arrow('#ffd24a', [0, 1, 0], [HX - 0.2, 0, 0.35], 0.06);
      const ma = k.text('', 0.32, [0, 2.4, 0], '#9dffcb'), fT = k.text('', 0.26, [-1.5, 2.0, 0], '#ffd24a');
      const wT = k.text('৫০ কেজি', 0.26, [0, 1.85, 0]);
      let s = 0, prev = -1;
      return {
        update(p, _t, dt) {
          const d = lerp(1.6, 0.25, p), MA = 2.5 / d, F = 50 / MA, ok = F <= 10.05;
          if (Math.abs(p - prev) > 0.03) { prev = p; s = 0; }
          s += dt; if (s > 3.4) s = 0;
          const lift = ok ? ramp(s, 0.4, 1.4) * (1 - ramp(s, 2.6, 3.2)) : 0, a = lift * 0.32;
          barrow.rotation.z = -a;
          const dx = -d, dy = 0.55 - WY, ca = Math.cos(a), sa = Math.sin(a);
          sack.position.set(WX + dx * ca + dy * sa, WY - dx * sa + dy * ca, 0); sack.rotation.z = -a; wT.position.set(sack.position.x, sack.position.y + 1.0, 0);
          const hx = WX - 2.5 * ca + 0.34 * sa, hy = WY + 2.5 * sa + 0.34 * ca;
          kid.position.set(hx - 0.42, 0, 0); kid.arms(lerp(0.25, 0.6, lift)); kid.mood(ok ? 0.9 : -0.4);
          up.position.set(hx, hy + 0.1, 0.35); up.set(0.3 + F / 50 * 1.2);
          ma.set(`যান্ত্রিক সুবিধা ${num(MA, 1)}`); fT.set(`জোর ${num(F)} কেজি`);
        },
        poke() { s = 0.3; },
      };
    },
  },
};
export default scenes;
