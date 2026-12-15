/** বিজ্ঞানের পদ্ধতি: each step of the method as its own small experiment. */
import { type CategoryScenes, type Mesh, clamp, lerp, ramp, pick, num, mat, metal, glass, glow, TAU } from './kit';
import { plant, lamp, bench, viewCircle } from './discovery-parts';
import { Matrix4, Quaternion, Vector3, Euler } from 'three';

const QUESTIONS = ['গাছটা কি সুন্দর?', 'গাছটা কেন বাঁকা?', 'সূর্য সরলে কি গাছও\nসেদিকে বাঁকবে?'];
const TRIALS = [1.9, 1.38, 1.42, 1.35, 1.45, 1.4, 1.37, 1.43, 1.41, 1.39];
const TEA = (m: number) => 25 + 55 * Math.exp(-m / 6);

const scenes: CategoryScenes = {
  'প্রশ্ন করা': {
    ctl: 'কোন প্রশ্নটা করবে', ends: ['মতামত', 'যাচাই করা যায়'], start: 0.5, steps: 3,
    say: (p) => pick(p, [
      'এটা মতামতের প্রশ্ন। কেউ বলবে হ্যাঁ, কেউ না। পরীক্ষা করে এর উত্তর মেলে না।',
      'ভালো কৌতূহল! কিন্তু প্রশ্নটা ঝাপসা: কী বদলে কী দেখবে, বলা নেই।',
      'এই প্রশ্ন নির্দিষ্ট: সূর্য সরাও, গাছ দেখো। পরীক্ষা করেই উত্তর মিলবে!',
    ]),
    goals: [
      { ask: 'কোন প্রশ্নের উত্তর পরীক্ষা করে মেলানো যায়?', at: [0.95, 1], yes: 'যে প্রশ্নে কী বদলাবে আর কী দেখবে বলা আছে, সেটাই পরীক্ষা করা যায়।' },
      { ask: 'কোন প্রশ্নটা শুধু মতামত?', at: [0, 0.05], yes: 'সুন্দর কি না, তা একেকজনের চোখে একেক রকম। মাপা যায় না।' },
    ],
    build(k) {
      k.box('#6d7b93', 3.8, 0.08, 1.2, [0.1, 0.04, 0]);
      const pl = plant(k, [0.35, 0.08, 0]); pl.g.scale.setScalar(1.45);
      const kid = k.person({ shirt: '#3f8fd0' }, [-1.4, 0.08, 0.15], 0.55); kid.scale.setScalar(0.8);
      const sun = k.group(() => { k.ball(glow('#ffd54a'), 0.2); k.ring(glow('#ffe9a0', 0.45), 0.3, 0.03, [0, 0, 0], [0, 0, 0]); });
      const q = k.text('?', 0.5, [-1.25, 1.65, 0], '#ffd24a', null);
      const card = k.tile(QUESTIONS[1]!, 2.9, 0.5, [0.15, 2.55, -0.25]);
      let lean = 0.4;
      return (p, t, dt) => {
        const i = Math.round(p * 2); card.set(QUESTIONS[i]!);
        const a = i < 2 ? 0.45 : Math.PI / 2 + Math.sin(t * 0.9) * 0.85;
        sun.position.set(0.35 + Math.cos(a) * 1.5, 1.0 + Math.sin(a) * 1.0, 0);
        const want = clamp((sun.position.x - 0.35) * 0.75, -0.9, 0.9);
        lean = dt ? lean + (want - lean) * Math.min(1, dt * 2.5) : want;
        pl.set(0.72, lean);
        q.visible = i < 2; q.position.y = 1.65 + Math.sin(t * 3) * 0.04;
        kid.mood(i === 2 ? 0.9 : i === 1 ? 0.3 : -0.2); kid.arms(i === 0 ? 1 : 0.2, i === 2 ? 1.8 : i === 0 ? 1 : 0.2);
      };
    },
  },

  'অনুমান': {
    ctl: 'ঢালের নিচে কয়টা বই', ends: ['একটা', 'ছয়টা'], start: 0.4,
    say: (p) => { const n = 1 + Math.round(p * 5); return n <= 2 ? 'নিচু ঢাল। গাড়ি একটু গিয়েই থামল, পতাকার অনেক আগে।' : n <= 4 ? 'ঢাল উঁচু হলো, গাড়িও আগের চেয়ে বেশি দূর গেল। অনুমান ঠিক পথে।' : 'উঁচু ঢালে গাড়ি পতাকা পার! "যদি... তাহলে..." অনুমানটা পরীক্ষায় মিলে গেল।'; },
    goals: [
      { ask: 'অনুমান যাচাই করো: গাড়িকে পতাকা পার করাও।', at: [0.72, 1], yes: 'ঢাল উঁচু হলে গাড়ি বেশি বেগ পায়, তাই বেশি দূর যায়। অনুমান মিলল।' },
      { ask: 'উল্টোটাও দেখো: ঢাল খুব নিচু হলে কী হয়?', at: [0, 0.28], yes: 'নিচু ঢালে গাড়ি কম যায়। অনুমানটা দুই দিকেই খাটছে।' },
    ],
    build(k) {
      k.box('#6d7b93', 4.3, 0.06, 1.0, [0.05, 0.03, 0]);
      const cols = ['#c0392b', '#2e86c1', '#27ae60', '#f39c12', '#8e44ad', '#16a085'];
      const books = cols.map((c, i) => k.box(c, 0.55, 0.17, 0.62, [-1.85, 0.06 + 0.085 + i * 0.175, 0]));
      const board = k.box('#c79a5b', 1, 0.05, 0.62);
      const wheels: Mesh[] = [];
      const car = k.group(() => {
        k.box('#e5484d', 0.36, 0.11, 0.24, [0, 0.11, 0]); k.box('#bfe6ff', 0.16, 0.08, 0.2, [-0.02, 0.2, 0]);
        for (const x of [-0.11, 0.11]) for (const z of [-0.13, 0.13]) wheels.push(k.rod('#1b1f29', 0.055, 0.04, [x, 0.055, z], [Math.PI / 2, 0, 0]));
      });
      k.group(() => { k.rod('#e8e8ee', 0.02, 0.9, [0, 0.45, 0]); k.shape('#57e4a0', [[0, 0.9], [0.34, 0.78], [0, 0.66]], 0.03); }, [1.05, 0.06, -0.25]);
      const stop = k.box(glow('#ffd24a'), 0.04, 0.012, 0.5, [0, 0.065, 0]);
      k.tile('যদি ঢাল উঁচু হয়,\nতাহলে গাড়ি বেশি দূর যাবে', 2.3, 0.6, [0.55, 1.75, -0.35]);
      let s = 0;
      return (p, _t, dt) => {
        const n = 1 + Math.round(p * 5), h = n * 0.175, d = 2.05 * h - 0.05, top: [number, number] = [-1.65, 0.06 + h], bot: [number, number] = [-0.55, 0.06];
        books.forEach((b, i) => { b.visible = i < n; });
        const th = Math.atan2(top[1] - bot[1], bot[0] - top[0]), L = Math.hypot(bot[0] - top[0], top[1] - bot[1]);
        board.scale.x = L + 0.1; board.position.set((top[0] + bot[0]) / 2, (top[1] + bot[1]) / 2 + 0.025, 0); board.rotation.z = -th;
        const T1 = 0.55, T2 = 0.5 + d * 0.55; s += dt; if (s > T1 + T2 + 1.2) s = 0;
        let x: number, y: number, r = 0;
        if (s < T1) { const u = (s / T1) ** 2; x = top[0] + (bot[0] - top[0]) * u; y = top[1] + (bot[1] - top[1]) * u + 0.05; r = -th; }
        else { const v = clamp((s - T1) / T2), e = 1 - (1 - v) ** 2; x = bot[0] + d * e; y = 0.06; }
        const px = car.position.x; car.position.set(x, y, 0); car.rotation.z = r; wheels.forEach((w) => { w.rotation.y -= (x - px) / 0.055; });
        stop.position.x = bot[0] + d; stop.visible = s > T1 + T2;
      };
    },
  },

  'পরীক্ষা': {
    ctl: 'ডান টবে কী বদলাবে', ends: ['কিছুই না', 'অনেক কিছু'], start: 1, steps: 3,
    say: (p) => pick(p, [
      'দুই টবে সব কিছু একই, তাই দুটো গাছ সমান বাড়ে। বাঁ টবটা তুলনার টব।',
      'শুধু ডান টবে আলো বেশি, বাকি সব একই। গাছ বেশি বাড়ল, তাই কারণ নিশ্চয়ই আলো।',
      'আলো আর পানি দুটোই বদলালে গাছ বাড়ল ঠিকই, কিন্তু কোনটার জন্য তা বোঝার উপায় নেই।',
    ]),
    goals: [
      { ask: 'কী বদলালে নিশ্চিত বলা যাবে গাছ আলোর জন্যই বেড়েছে?', at: [0.45, 0.55], yes: 'একবারে একটাই জিনিস বদলাও, তাহলে ফলের কারণ পরিষ্কার।' },
      { ask: 'তুলনার জন্য দুই টব একদম এক রকম রাখো।', at: [0, 0.05], yes: 'কিছু না বদলালে ফলও একই। এই তুলনাই পরীক্ষার ভিত্তি।' },
    ],
    build(k) {
      k.box('#6d7b93', 3.6, 0.08, 1.1, [0.1, 0.04, 0]);
      const A = plant(k, [-0.85, 0.08, 0]), B = plant(k, [0.75, 0.08, 0]); A.g.scale.setScalar(1.15); B.g.scale.setScalar(1.15);
      const L = lamp(k, [1.55, 0.08, -0.3], true); L.g.scale.setScalar(1.55);
      const beam = k.nofit(k.cone(glow('#fff3b0', 0.16), 0.55, 1.2, [0.75, 1.55, -0.3]));
      const can = k.group(() => {
        k.rod('#3aa0c8', 0.16, 0.3, [0, 0, 0], [0, 0, 0.5]); k.rod('#2f86a8', 0.025, 0.45, [-0.25, 0.12, 0], [0, 0, 1.1]);
        k.ring('#2f86a8', 0.11, 0.02, [0.08, 0.2, 0], [0, 0, 0], Math.PI);
      }, [1.45, 1.05, 0.35]);
      const drops = k.swarm('#7cc8ff', 12, 0.025, 'drop');
      k.text('তুলনার টব', 0.22, [-0.85, -0.18, 0.5], '#cfe0f2');
      const card = k.tile('', 2.2, 0.42, [0, 2.6, -0.3]);
      const mark = k.text('', 0.42, [0.75, 2.05, 0.1], '#ffd24a', null);
      let prev = -1, s = 0;
      return (p, t, dt) => {
        const i = Math.round(p * 2); if (i !== prev) { prev = i; s = 0; card.set(['কিছুই বদলাইনি', 'শুধু আলো বদলেছে', 'আলো আর পানি দুটোই'][i]!); mark.set(['=', '✓', '?'][i]!); }
        s += dt; const g = ramp(s, 0.1, 2.2);
        A.set(lerp(0.3, 0.7, g)); B.set(lerp(0.3, [0.7, 1.05, 1.1][i]!, g));
        L.g.visible = i >= 1; beam.visible = i >= 1; can.visible = i === 2;
        for (let j = 0; j < 12; j++) { const u = (t * 1.4 + j / 12) % 1; drops.put(j, 1.08 + Math.sin(j * 5) * 0.05 - u * 0.2, 1.15 - u * 0.75, 0.35 + Math.cos(j * 3) * 0.05, i === 2 ? 1 : 0); } drops.done();
        mark.position.y = 0.45 + B.g.scale.y * ([0.7, 1.05, 1.1][i]! * g + 0.6);
      };
    },
  },

  'পর্যবেক্ষণ': {
    ctl: 'কতগুণ বড় করে দেখছ', ends: ['খালি চোখে', 'দশগুণ'], start: 0.03,
    say: (p) => p < 0.25 ? 'খালি চোখে পাতার ওপর শুধু একটা কালো বিন্দু দেখা যায়।' : p < 0.7 ? 'বড় করতেই বোঝা গেল, বিন্দুটা আসলে একটা পিঁপড়ে! পাতার শিরাও স্পষ্ট।' : 'দশগুণ বড় করে দেখো: পিঁপড়ের মাথা, শুঁড়, ছয়টা পা। মন দিয়ে দেখলে অনেক কিছু ধরা পড়ে।',
    goals: [
      { ask: 'পাতার ওপর বিন্দুটা আসলে কী? ভালো করে দেখো।', at: [0.3, 0.68], yes: 'খালি চোখে যা বিন্দু, কাছ থেকে দেখলে তা একটা পিঁপড়ে।' },
      { ask: 'পিঁপড়ের পা গুনতে পারো, এতটা বড় করো।', at: [0.75, 1], yes: 'ছয়টা পা! পোকারা সবাই ছয় পায়ে হাঁটে। যত ভালো দেখা, তত সঠিক তথ্য।' },
    ],
    build(k) {
      bench(k, 1.5, 0.9, 0.6, [-1.15, 0, 0]);
      k.shape('#5fae4c', [[-0.4, 0], [-0.2, 0.17], [0.15, 0.2], [0.42, 0], [0.15, -0.2], [-0.2, -0.17]], 0.02, [-1.15, 0.615, 0.05], [-Math.PI / 2, 0, 0], true);
      const dot = k.ball('#1b1410', 0.018, [-1.12, 0.64, 0.02]);
      void dot;
      k.model('polyMagnifier', 0.85, [-1.12, 0.78, -0.62]).rotation.x = 1.25;
      const view = viewCircle(k, 0.9, [0.95, 1.25, 0], '#5aa44a');
      const veins = k.swarm('#8fd07a', 110, 0.5, 'box');
      view.add(veins.mesh); veins.mesh.position.z = 0.01;
      const ant = k.group(() => {
        const c = mat('#2a1a14', { roughness: 0.45 });
        k.ball(c, 0.16, [0.36, 0, 0]).scale.set(1, 0.85, 0.8); k.ball(c, 0.13, [0.08, 0, 0]).scale.set(1.3, 0.7, 0.7); k.ball(c, 0.22, [-0.32, 0, 0]).scale.set(1.25, 0.9, 0.85);
        for (const x of [-0.04, 0.08, 0.2]) for (const s of [-1, 1]) k.rod(c, 0.018, 0.42, [x + (x - 0.08) * 0.6, s * 0.17, 0.02], [0, 0, s * (0.5 + (x - 0.08) * 3)]);
        for (const s of [-1, 1]) k.rod(c, 0.012, 0.3, [0.58, s * 0.1, 0.02], [0, 0, -s * 1.0]);
      });
      view.add(ant); ant.position.z = 0.05;
      const tag = k.text('', 0.3, [0.95, 2.4, 0]);
      const m4 = new Matrix4(), q = new Quaternion(), e = new Euler(), v = new Vector3(), sc = new Vector3();
      type Seg = [number, number, number, number];
      const segs: Seg[] = [];
      for (let x = -12; x < 12; x += 1.5) segs.push([x + 0.75, -1.4, 0, 1.5]);
      for (let x0 = -12; x0 <= 9; x0 += 3) for (const s of [-1, 1]) for (let j = 0; j < 5; j++) { const a = s * 0.75; segs.push([x0 + Math.cos(a) * (j + 0.5) * 1.4, -1.4 + Math.sin(a) * (j + 0.5) * 1.4, a, 1.4]); }
      return (p, t) => {
        const m = 1 + 9 * p, f = 0.085 * m;
        ant.scale.setScalar(f); ant.position.x = Math.sin(t * 0.7) * 0.02 * m; ant.rotation.z = 0.25;
        segs.slice(0, 110).forEach((sg, i) => {
          const x = sg[0] * f, y = sg[1] * f, inside = Math.hypot(x, y) < 0.84 - sg[3] * f * 0.5;
          m4.compose(inside ? v.set(x, y, 0) : v.set(0, 0, 0), q.setFromEuler(e.set(0, 0, sg[2])), sc.set(inside ? sg[3] * f : 0.0001, inside ? 0.05 + 0.012 * m : 0.0001, 0.01)); veins.mesh.setMatrixAt(i, m4);
        });
        veins.done(); tag.set(m < 1.5 ? 'খালি চোখে' : `${num(Math.round(m))} গুণ বড়`);
      };
    },
  },

  'তথ্য লেখা': {
    ctl: 'কত মিনিট গেল', ends: ['শুরু', 'দশ মিনিট'], start: 0.05,
    say: (p) => p < 0.15 ? 'গরম চা সবে ঢালা হলো। প্রথম মাপটা খাতায় লিখে রাখো।' : p < 0.6 ? 'প্রতি দুই মিনিটে তাপ মেপে লেখা হচ্ছে। শুরুতে চা খুব তাড়াতাড়ি ঠান্ডা হয়।' : 'টেবিল ভরে এলো। পাশাপাশি সংখ্যা দেখে নিয়ম ধরা পড়ে: পরে ঠান্ডা হওয়া ধীর হয়ে যায়।',
    goals: [
      { ask: 'চায়ের তাপ প্রথম কখন ৫০ ডিগ্রির নিচে নামল? সেখানে থামো।', at: [0.48, 0.58], yes: 'খাতায় লেখা থাকলে যেকোনো সময় ফিরে এসে মিলিয়ে দেখা যায়।' },
      { ask: 'টেবিল পুরো ভরাও, তারপর নিয়মটা খোঁজো।', at: [0.95, 1], yes: 'প্রথমে তাপ কমে অনেক, পরে অল্প। লেখা তথ্য থেকেই এই নিয়ম বোঝা গেল।' },
    ],
    build(k) {
      k.lathe('#f4f1ea', [[0.001, 0], [0.26, 0], [0.32, 0.55], [0.3, 0.56], [0.24, 0.04], [0.001, 0.04]], [-1.3, 0, 0]);
      k.ring('#f4f1ea', 0.13, 0.03, [-0.95, 0.3, 0], [0, 0, 0]);
      k.disc('#8a4b22', 0.3, [-1.3, 0.48, 0]);
      const col = k.rod(glow('#e5484d'), 0.025, 1, [-1.18, 0, 0.05]);
      k.rod(glass('#e8f4ff', 0.35), 0.045, 1.3, [-1.18, 0.95, 0.05]); k.ball(glow('#e5484d'), 0.05, [-1.18, 0.33, 0.05]);
      const steam = k.swarm('#ffffff', 24, 0.07, 'ball', { transparent: true, opacity: 0.5 });
      const now = k.text('', 0.3, [-1.3, 1.85, 0], '#ffd9cf');
      k.box('#fdfbf3', 1.9, 2.3, 0.04, [0.85, 1.25, -0.1]);
      k.tile('মিনিট', 0.8, 0.26, [0.45, 2.2, 0], '#cfe0f2'); k.tile('তাপ', 0.8, 0.26, [1.27, 2.2, 0], '#cfe0f2');
      const rows = [0, 1, 2, 3, 4, 5].map((r) => [k.tile(num(r * 2), 0.8, 0.26, [0.45, 1.88 - r * 0.3, 0]), k.tile(`${num(Math.round(TEA(r * 2)))}°`, 0.8, 0.26, [1.27, 1.88 - r * 0.3, 0])]);
      return (p, t) => {
        const m = p * 10, T = TEA(m), h = 0.35 + (T - 20) / 80 * 0.9;
        col.scale.y = h; col.position.y = 0.33 + h / 2; now.set(`${num(Math.round(T))}°`);
        rows.forEach((r, i) => r.forEach((c) => { c.visible = m >= i * 2 - 0.05; }));
        for (let j = 0; j < 24; j++) { const u = (t * 0.35 + j / 24) % 1; steam.put(j, -1.3 + Math.sin(j * 2.1 + u * 4) * 0.15, 0.55 + u * 0.9, Math.cos(j * 1.7) * 0.1, (T - 30) / 50 * (1 - u) * 1.4); } steam.done();
      };
    },
  },

  'সিদ্ধান্ত': {
    ctl: 'আলোর গাছ কত লম্বা হলো', ends: ['খুব খাটো', 'অনেক লম্বা'], start: 0.1,
    say: (p) => { const L = 4 + 14 * p; return L < 8.5 ? 'আলোর গাছ অন্ধকারের গাছের চেয়েও খাটো! তথ্য বলছে, অনুমানটা ভুল।' : L <= 11.5 ? 'দুটো প্রায় সমান। এই তথ্যে কিছু বলা যায় না, আরও পরীক্ষা দরকার।' : 'আলোর গাছ অনেক লম্বা। তথ্য অনুমানের পক্ষে, তাই সিদ্ধান্ত: অনুমান ঠিক।'; },
    goals: [
      { ask: 'কোন ফল পেলে বলবে অনুমান ঠিক?', at: [0.6, 1], yes: 'সিদ্ধান্ত নিতে হয় তথ্য দেখে। আলোর গাছ স্পষ্ট বেশি লম্বা, তাই অনুমান টিকল।' },
      { ask: 'কখন সৎভাবে বলবে "আরও পরীক্ষা দরকার"?', at: [0.33, 0.53], yes: 'ফল প্রায় সমান হলে জোর করে সিদ্ধান্ত নেওয়া ঠিক নয়।' },
    ],
    build(k) {
      k.tile('অনুমান: আলো পেলে গাছ বেশি বাড়ে', 3.2, 0.42, [0.1, 2.75, -0.3]);
      k.box('#3b4660', 2.2, 0.06, 0.8, [0.05, 0.03, 0]);
      const dark = k.box('#6b7a99', 0.55, 1, 0.5, [-0.45, 0, 0]); dark.scale.y = 1.2; dark.position.y = 0.66;
      const lit = k.box('#f2c14e', 0.55, 1, 0.5, [0.55, 0, 0]);
      k.icon('🌙', 0.4, [-0.45, 0.32, 0.35]); k.icon('☀', 0.42, [0.55, 0.32, 0.35]);
      const v1 = k.text(`${num(10)} সেমি`, 0.22, [-0.45, 1.45, 0.3]), v2 = k.text('', 0.22, [0.55, 1, 0.3]);
      void v1;
      const who = k.person({ shirt: '#f4f6fb' }, [-1.65, 0, 0.1], 0.4); who.scale.setScalar(0.85);
      const stamp = k.tile('', 1.2, 0.5, [1.6, 1.55, 0.1], '#fdf6e3');
      let prev = '';
      return (p, t) => {
        const L = 4 + 14 * p, h = L * 0.12; lit.scale.y = h; lit.position.y = 0.06 + h / 2; v2.set(`${num(Math.round(L))} সেমি`); v2.position.y = 0.06 + h + 0.2;
        const verdict = L < 8.5 ? 'অনুমান ভুল' : L <= 11.5 ? 'আরও পরীক্ষা' : 'অনুমান ঠিক';
        if (verdict !== prev) { prev = verdict; stamp.set(verdict); (stamp.children[0] as unknown as { material: { color: { set(c: string): void } } }).material.color.set(L < 8.5 ? '#ffb4a8' : L <= 11.5 ? '#ffe6a3' : '#b6f0c8'); }
        stamp.rotation.z = -0.12 + Math.sin(t * 2) * 0.02;
        who.mood(L > 11.5 ? 0.9 : L < 8.5 ? 0.2 : -0.1); who.arms(L > 11.5 ? 1.8 : 0.2, L > 11.5 ? 1.8 : 0.9);
      };
    },
  },

  'পুনরাবৃত্তি': {
    ctl: 'কতবার পরীক্ষা করলে', ends: ['একবার', 'দশবার'], start: 0, steps: 10,
    say: (p) => { const n = 1 + Math.round(p * 9); return n === 1 ? 'মাত্র একবার মাপা: ১.৯ সেকেন্ড। ঠিক, নাকি ঘড়ি টিপতে দেরি হয়েছিল? বোঝার উপায় নেই।' : n < 5 ? `${num(n)}বার করতেই দেখা গেল, বেশির ভাগ মাপ ১.৪ সেকেন্ডের কাছে। প্রথমটা আলাদা!` : `${num(n)}বার প্রায় একই ফল। এখন ভরসা করা যায়: কাগজের পাখা পড়তে প্রায় ১.৪ সেকেন্ড লাগে।`; },
    goals: [
      { ask: 'কতবার করলে দাগগুলো এক জায়গায় জমা হয়?', at: [0.5, 1], yes: 'বারবার একই ফল এলে বোঝা যায় সেটা কাকতালীয় নয়।' },
      { ask: 'এবার একবারের মাপে ফিরে যাও। একে কি ভরসা করা যায়?', at: [0, 0.05], yes: 'না! একবারের মাপটাই ছিল ভুল। পুনরাবৃত্তি না করলে ধরা পড়ত না।' },
    ],
    build(k) {
      k.rod('#8b95a8', 0.03, 2.2, [-1.75, 1.1, -0.2]); k.box('#5b6a86', 0.6, 0.06, 0.5, [-1.75, 0.03, -0.1]); k.box('#8b95a8', 0.35, 0.03, 0.03, [-1.6, 2.15, -0.2]);
      const heli = k.group(() => { k.box('#f2c14e', 0.1, 0.4, 0.02, [0, -0.18, 0]); k.box('#e5484d', 0.7, 0.02, 0.14, [0, 0.03, 0]); });
      k.box('#d9e2f2', 2.4, 0.03, 0.06, [0.55, 0.85, 0]);
      for (const v of [1.3, 1.5, 1.7, 1.9]) k.box('#d9e2f2', 0.02, 0.12, 0.06, [-0.65 + (v - 1.25) / 0.75 * 2.4, 0.85, 0]);
      k.text('১.৩', 0.22, [-0.49, 0.6, 0]); k.text('১.৯', 0.22, [1.43, 0.6, 0]);
      const dots = TRIALS.map(() => k.ball(mat('#57e4a0'), 0.085));
      const avg = k.cone(glow('#ffd24a'), 0.09, 0.2, [0, 0.67, 0.1], [Math.PI, 0, 0]);
      const odd = k.ring(glow('#ff6b5e'), 0.13, 0.015, [0, 0, 0.05], [0, 0, 0]);
      const watch = k.tile('', 1.1, 0.4, [-1.0, 2.5, 0], '#1b2233', '#9dffcb');
      return (p, t) => {
        const n = 1 + Math.round(p * 9), X = (v: number) => -0.65 + (v - 1.25) / 0.75 * 2.4;
        dots.forEach((d, i) => {
          d.visible = i < n; let stack = 0; for (let j = 0; j < i; j++) if (Math.abs(TRIALS[j]! - TRIALS[i]!) < 0.032) stack++;
          d.position.set(X(TRIALS[i]!), 0.95 + stack * 0.17, 0); (d.material as { color: { set(c: string): void } }).color.set(i === n - 1 ? '#ffffff' : '#57e4a0');
        });
        const a = TRIALS.slice(0, n).reduce((s, v) => s + v, 0) / n; avg.position.x = X(a);
        odd.visible = n >= 3; odd.position.set(X(TRIALS[0]!), 0.95, 0.05);
        const u = (t * 0.6) % 1; heli.position.set(-1.6, 2.05 - u * 1.95, -0.2); heli.rotation.y = t * 9;
        watch.set(`${num(TRIALS[n - 1]!, 2)} সেকেন্ড`);
      };
    },
  },

  'ভুল থেকে শেখা': {
    ctl: 'কততম চেষ্টা', ends: ['প্রথম', 'তৃতীয়'], start: 0, steps: 3, tap: 'আবার মুদ্রা রাখো', eye: 30,
    say: (p) => pick(p, [
      'চেষ্টা ১: সমান কাগজের সেতু। একটা মুদ্রাতেই বেঁকে পড়ে গেল। ব্যর্থ? না, একটা তথ্য পাওয়া গেল!',
      'চেষ্টা ২: আগের ভুল থেকে শিখে দুই কিনারা ভাঁজ করা হলো। এবার কয়েকটা মুদ্রা টিকল।',
      'চেষ্টা ৩: ঢেউয়ের মতো অনেক ভাঁজ। একই কাগজ এখন কুড়িটা মুদ্রা ধরে রাখে!',
    ]),
    goals: [
      { ask: 'দুটো ভুল থেকে শিখে সবচেয়ে বেশি মুদ্রা ধরাও।', at: [0.95, 1], yes: 'প্রতিটা ব্যর্থ চেষ্টা বলে দিয়েছে কী কাজ করে না। তাই শেষ নকশাটা সবচেয়ে মজবুত।' },
      { ask: 'কোন চেষ্টাটা প্রথম দেখাল যে ভাঁজে জোর বাড়ে?', at: [0.45, 0.55], yes: 'কিনারা ভাঁজ করতেই সেতু শক্ত হলো। সেখান থেকেই পরের বুদ্ধি এলো।' },
    ],
    build(k) {
      const world = k.group(), keep = k.at; k.at = world; world.rotation.y = -0.75;
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.box(['#c0392b', '#2e86c1', '#27ae60'][i]!, 0.55, 0.16, 0.7, [s * 0.9, 0.08 + i * 0.165, 0]);
      const P = mat('#f7f3e8', { side: 2 });
      const flatL = k.box(P, 0.78, 0.012, 0.62), flatR = k.box(P, 0.78, 0.012, 0.62);
      const chan = k.group(() => { k.box(P, 1.6, 0.012, 0.5, [0, 0, 0]); for (const z of [-0.25, 0.25]) k.box(P, 1.6, 0.14, 0.012, [0, 0.07, z]); });
      const zig = k.group(() => { for (let i = 0; i < 6; i++) k.box(P, 1.6, 0.012, 0.15, [0, 0.05, -0.27 + i * 0.108], [i % 2 ? 0.95 : -0.95, 0, 0]); });
      const coins = Array.from({ length: 21 }, () => k.rod(metal('#e2b23c'), 0.15, 0.035));
      k.at = keep;
      const note = k.tile('', 2.4, 0.42, [0, 2.0, -0.2]);
      const count = k.text('', 0.26, [0, 1.45, 0], '#ffe6a3');
      let s = 0, prev = -1;
      return {
        update(p, t, dt) {
          const i = Math.round(p * 2); if (i !== prev) { prev = i; s = 0; note.set(['শিখলাম: সমান কাগজ বেঁকে যায়', 'শিখলাম: ভাঁজে জোর বাড়ে', 'শিখলাম: অনেক ভাঁজ, অনেক জোর'][i]!); }
          const cap = [0, 5, 20][i]!, tries = i === 2 ? 20 : cap + 1, every = i === 2 ? 0.12 : 0.35; s += dt;
          const placed = Math.min(tries, Math.floor(s / every) + 1), fail = i < 2 && placed > cap, fall = fail ? ramp(s, tries * every, tries * every + 0.6) : 0;
          if (s > tries * every + 2.2) s = 0;
          const top = 0.5 + 0.012;
          flatL.visible = flatR.visible = i === 0; chan.visible = i === 1; zig.visible = i === 2;
          const sag = fall * 0.5;
          flatL.position.set(-0.4 + (1 - Math.cos(sag)) * 0.39, top - Math.sin(sag) * 0.39 * 0.5, 0); flatL.rotation.z = -sag;
          flatR.position.set(0.4 - (1 - Math.cos(sag)) * 0.39, top - Math.sin(sag) * 0.39 * 0.5, 0); flatR.rotation.z = sag;
          chan.position.set(0, top - fall * 0.18, 0); chan.rotation.x = fall * 0.25; zig.position.set(0, top, 0);
          const base = i === 2 ? top + 0.08 : i === 1 ? top + 0.02 : top + 0.02;
          coins.forEach((c, j) => {
            c.visible = j < placed;
            const dx = Math.sin(j * 7.3) * 0.25 * fall;
            c.position.set(dx + (fail ? fall * (j % 2 ? 0.25 : -0.25) : 0), lerp(base + j * 0.037, 0.02 + (j % 4) * 0.03, fall), fall * Math.cos(j * 3.1) * 0.4);
          });
          count.set(fail && fall > 0.5 ? 'ভেঙে পড়ল' : `${num(Math.min(placed, cap || placed))}টা মুদ্রা`);
          count.position.y = 1.45 + Math.sin(t * 2) * 0.02;
        },
        poke() { s = 0; },
      };
    },
  },
};
export default scenes;
