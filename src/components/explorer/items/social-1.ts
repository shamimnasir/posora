/** আবেগ সামলানো: eight ways to cool a strong feeling, each tried out in its own place. */
import { RingGeometry, Vector3 } from 'three';
import { type CategoryScenes, type V3, clamp, lerp, ramp, num, mat, glow, mixc, TAU } from './kit';
import { kid, adult, arm, fold, stride, sit, room, outside, windowPane, table, chair, sofa, shelf, tree, bush, cloudPuff, bubble, puffs, pulse, thought, mark, ease, inside } from './social-parts';

const scenes: CategoryScenes = {
  'গভীর শ্বাস': {
    ctl: 'শ্বাস কত ধীরে', ends: ['দ্রুত, ছোট', 'ধীর, গভীর'], start: 0.1,
    say: (p) => p < 0.3 ? 'ছোট ছোট দ্রুত শ্বাস। বুক ধুকপুক করছে, রাগ কমছেই না।'
      : p < 0.7 ? 'শ্বাস একটু ধীর হলো। বৃত্তটার সাথে মিলিয়ে পেট ফুলিয়ে শ্বাস নাও।'
      : 'নাক দিয়ে ধীরে নিয়ে মুখ দিয়ে ধীরে ছাড়ো। হৃৎস্পন্দন কমে, মন শান্ত হয়।',
    goals: [{ ask: 'ওকে শান্ত করতে শ্বাস কেমন হওয়া দরকার?', at: [0.75, 1], yes: 'ধীর, গভীর শ্বাসে শরীরের শান্ত করার ব্যবস্থা কাজ শুরু করে।' }],
    build(k) {
      const { wm } = room(k, '#d6ecdf', '#b59a7a');
      k.box('#7cc4a4', 1.6, 0.03, 1.0, [0, 0.015, 0.2]);
      const pot = k.group(() => { k.taper('#c46a3a', 0.16, 0.12, 0.3, [0, 0.15, 0]); for (let i = 0; i < 5; i++) k.cone('#3f9a5a', 0.06, 0.5, [Math.cos(i * 1.3) * 0.06, 0.5, Math.sin(i * 1.3) * 0.06], [Math.cos(i * 1.3) * 0.3, 0, Math.sin(i * 1.3) * 0.3]); }, [1.35, 0, -0.4]); void pot;
      const ringM = mat('#7fe0b8', { emissive: '#3fcf95', emissiveIntensity: 0.5, transparent: true, opacity: 0.85 });
      const halo = k.mesh(new RingGeometry(0.52, 0.6, 56), ringM, [0, 1.0, -0.55]);
      const girl = kid(k, { shirt: '#f2994a', long: true, lower: '#6a4a8a' }, [0, 0, 0.25], 0); sit(k, girl, true);
      const body = girl.children[4]!;
      const beat = pulse(k, girl);
      const tip = k.text('', 0.24, [0, 2.0, 0], '#ffffff');
      let ph = 0;
      return (p, t, dt) => {
        const period = lerp(1.1, 6, p), depth = lerp(0.25, 1, p);
        ph += (dt || 0) / period; const b = (1 - Math.cos(ph * TAU)) / 2 * depth;
        halo.scale.setScalar(0.65 + b * 0.75); halo.position.y = 0.95;
        body.scale.set(1 + b * 0.07, 1, 1 + b * 0.16);
        girl.head.position.y = 1.29 + b * 0.02;
        girl.mood(lerp(-0.55, 0.85, p)); girl.heat(lerp(0.75, 0, ramp(p, 0, 0.7)));
        if (p < 0.4) { arm(girl, 0, 1.5, -0.55); arm(girl, 1, 1.5, -0.55); } else { arm(girl, 0, 0.5, 0.45); arm(girl, 1, 0.5, 0.45); }
        ringM.color.copy(mixc('#ff8a6a', '#7fe0b8', p)); ringM.emissive.copy(mixc('#e0503a', '#3fcf95', p));
        beat(t, lerp(2.8, 1.0, p), lerp(1.5, 0.9, p));
        wm.color.copy(mixc('#efd2c8', '#d6ecdf', p));
        const inhaling = Math.sin(ph * TAU) > 0;
        tip.set(p < 0.3 ? 'হাঁপাচ্ছে' : inhaling ? 'নাক দিয়ে নাও' : 'মুখ দিয়ে ছাড়ো');
      };
    },
  },

  '১০ পর্যন্ত গোনা': {
    ctl: 'কত পর্যন্ত গুনল', ends: ['গোনেনি', 'দশ'], start: 0, steps: 11,
    say: (p) => { const n = Math.round(p * 10); return n === 0 ? 'বোন রিমোট কেড়ে নিল! রাগ দপ করে জ্বলে উঠল। এখনই চেঁচাবে?'
      : n < 5 ? `মনে মনে ${num(n)} পর্যন্ত গুনল। রাগের প্রথম ঝলক একটু কমছে।`
      : n < 10 ? `${num(n)}... গোনার এই কয় সেকেন্ডে মাথা ঠান্ডা হচ্ছে, ভাবার সময় মিলছে।`
      : '১০! রাগ অনেক কম। এবার শান্ত গলায় বলল: চলো, পালা করে দেখি।'; },
    goals: [{ ask: 'রাগের ঝলক পার করতে কত পর্যন্ত গুনবে?', at: [0.95, 1], yes: 'তীব্র রাগের ঝলক কয়েক সেকেন্ড থাকে। গুনতে গুনতে সেটা পার হয়ে যায়।' }],
    build(k) {
      room(k, '#f0e0c8', '#8c6a4c');
      k.box('#5b4636', 1.2, 0.45, 0.4, [0, 0.225, -0.6]); const tv = k.box('#1c2230', 1.0, 0.6, 0.06, [0, 0.8, -0.62]);
      const screen = k.box(mat('#5fb0e8', { emissive: '#3a8fd0', emissiveIntensity: 0.5 }), 0.9, 0.5, 0.02, [0, 0.8, -0.58]); void tv;
      k.box('#b5525a', 2.4, 0.02, 1.0, [0, 0.01, 0.2]);
      const tiles = Array.from({ length: 10 }, (_, i) => k.tile(num(i + 1), 0.28, 0.28, [-1.44 + i * 0.32, 2.0, -0.4], '#fdf6e3', '#1d2433', 0.06));
      const boy = kid(k, { shirt: '#3f8fd0' }, [-0.9, 0, 0.25], 0.5);
      const sis = kid(k, { shirt: '#e5484d', long: true, bun: true, scale: 0.68 }, [0.95, 0, 0.25], -0.5);
      const remote = k.box('#222', 0.06, 0.18, 0.04, [0, 0, 0]);
      const meter = k.bar('#ff5a4a', 0.22, 1.3, [1.65, 0, -0.3], 'রাগ');
      const steam = puffs(k, 12, '#f4f4f4', 0.06);
      const talk = bubble(k, 'চলো, পালা করে দেখি', [-0.3, 1.75, 0.3], 0.24);
      void screen;
      return (p, t) => {
        const n = Math.round(p * 10), c = n / 10;
        tiles.forEach((g, i) => { g.visible = i < n; g.position.y = 2.0 + (i === n - 1 ? Math.abs(Math.sin(t * 4)) * 0.06 : 0); });
        meter.set(lerp(0.95, 0.12, c));
        boy.heat(lerp(0.8, 0, c)); boy.mood(lerp(-0.75, 0.5, c));
        const fist = 1 - c; arm(boy, 0, 0.12, 0.12 + fist * 0.35); arm(boy, 1, n === 10 ? 1.0 : 0.12, 0.12 + fist * 0.35);
        steam.at(-0.9, 1.25, 0.25, (1 - ramp(c, 0, 0.8)) * 0.9, t, 0.3, 0.55);
        sis.mood(n === 10 ? 0.8 : 0.2); arm(sis, 1, 1.4, 0.2); arm(sis, 0, 0.15);
        remote.position.set(0.95 + 0.17, 0.62 + Math.sin(t * 2) * 0.01, 0.6); remote.rotation.x = 1.2;
        talk.visible = n === 10;
      };
    },
  },

  'বিরতি নেওয়া': {
    ctl: 'কতক্ষণ সরে থাকল', ends: ['একটুও না', 'মাথা ঠান্ডা'], start: 0.05,
    say: (p) => p < 0.1 ? 'লুডো নিয়ে তর্ক! দুজনেরই মাথা গরম। এভাবে চললে ঝগড়া বাড়বে।'
      : p < 0.4 ? 'ও বলল: একটু আসছি। তারপর সরে গিয়ে জানালার পাশে দাঁড়াল।'
      : p < 0.72 ? 'একা একটু সময়। বাইরের দিকে তাকিয়ে শ্বাস নিচ্ছে, রাগ কমছে।'
      : 'মাথা ঠান্ডা করে ফিরে এল। এবার শান্তভাবে কথা বলে মিটমাট। বিরতি মানে পালানো নয়।',
    goals: [{ ask: 'কখন ওরা শান্তভাবে কথা বলতে পারবে?', at: [0.86, 1], yes: 'একটু সরে মাথা ঠান্ডা করলে পরে সমস্যার ভালো সমাধান হয়।' }],
    build(k) {
      room(k, '#e3dcf0', '#a07d5c');
      windowPane(k, [1.15, 1.35, -0.82], 1.0, 1.0, '#a8dcf5');
      bush(k, [1.6, 0, -0.55], 0.8);
      const board = k.group(() => {
        k.box('#f7f1e1', 0.9, 0.04, 0.9, [0, 0.02, 0]);
        const c = ['#e5484d', '#3f8fd0', '#4caf7a', '#f2c94c'];
        c.forEach((col, i) => k.box(col, 0.32, 0.045, 0.32, [(i % 2 ? 0.25 : -0.25), 0.025, (i < 2 ? -0.25 : 0.25)]));
        k.box('#ffffff', 0.1, 0.1, 0.1, [0.05, 0.1, 0.05]);
      }, [-0.6, 0, 0.3]);
      void board;
      const a = kid(k, { shirt: '#9b59b6', long: true, scarf: '#f2c94c' }, [-0.1, 0, 0.35], -0.8);
      const b = kid(k, { shirt: '#2fa08c' }, [-1.3, 0, 0.3], 0.9);
      const steamA = puffs(k, 10, '#f3f3f3', 0.06), steamB = puffs(k, 10, '#f3f3f3', 0.06);
      return (p, t) => {
        const go = ramp(p, 0.1, 0.38), back = ramp(p, 0.72, 0.92), away = go * (1 - back);
        const calm = ramp(p, 0.3, 0.8);
        a.position.set(lerp(-0.1, 1.15, away), 0, lerp(0.35, -0.3, away));
        const walking = (go > 0.02 && go < 0.98) || (back > 0.02 && back < 0.98);
        stride(a, t * 8, walking ? 0.35 : 0, true);
        a.rotation.y = walking ? (back > 0.02 ? -2.2 : 0.9) : away > 0.9 ? Math.PI : -0.8;
        a.mood(lerp(-0.6, 0.6, calm)); a.heat(lerp(0.7, 0, calm));
        if (!walking) { arm(a, 0, away > 0.9 ? 0.4 : calm > 0.9 ? 1.0 : 0.2, 0.15); arm(a, 1, away > 0.9 ? 0.4 : 0.2, 0.15); }
        const calmB = ramp(p, 0.2, 0.9);
        b.mood(lerp(-0.6, 0.6, calmB)); b.heat(lerp(0.6, 0, calmB)); if (calmB < 0.5) fold(b); else { arm(b, 0, 0.9, 0.2); arm(b, 1, 0.15); }
        steamA.at(a.position.x, 1.25, a.position.z, (1 - calm) * 0.8, t, 0.25, 0.5);
        steamB.at(-1.3, 1.25, 0.3, (1 - calmB) * 0.8, t + 0.3, 0.25, 0.5);
      };
    },
  },

  'কাউকে বলা': {
    ctl: 'মনের কথা কতটা খুলে বলল', ends: ['কিছুই না', 'সবটা'], start: 0,
    say: (p) => p < 0.15 ? 'মনের কষ্ট ভেতরে চেপে রেখেছে। ভারটা পিঠের বোঝার মতো লাগছে।'
      : p < 0.5 ? 'মাকে একটু একটু বলছে। বোঝা হালকা হতে শুরু করল।'
      : p < 0.85 ? '"আমার খারাপ লাগছে, কারণ..." স্পষ্ট করে বলায় মা বুঝতে পারছেন।'
      : 'সবটা বলে ফেলল। ভার ভাগ হয়ে গেল, মন অনেক হালকা।',
    goals: [{ ask: 'ওর বোঝাটা সবচেয়ে হালকা করো।', at: [0.85, 1], yes: 'বিশ্বস্ত কাউকে খুলে বললে মনের ভার ভাগ হয়ে যায়।' }],
    build(k) {
      room(k, '#f3e6c4', '#b8865a');
      for (const x of [-1.4, 1.4]) k.rod('#f7f2e8', 0.07, 2.2, [x, 1.1, -0.55]);
      k.box('#6fa86a', 3.6, 0.5, 0.1, [0, 0.25, -0.62]);
      const moda = k.group(() => { k.taper('#c9a063', 0.22, 0.26, 0.4, [0, 0.2, 0]); k.rod('#a6461f', 0.24, 0.05, [0, 0.41, 0]); }, [0.75, 0, 0.0]);
      void moda;
      const mom = adult(k, { shirt: '#3f8fd0', long: true, lower: '#2e5aa0', scarf: '#9fd0f0' }, [0.75, 0, 0.0], -0.6); sit(k, mom);
      const boy = kid(k, { shirt: '#e8a23c', lower: '#5a4030' }, [-0.55, 0, 0.35], 0.5);
      const sack = inside(k, boy, () => k.ball('#a8885a', 0.26, [0, 0.82, -0.26]));
      const basket = k.lathe(mat('#c9a063', { side: 2 }), [[0, 0], [0.2, 0], [0.26, 0.16], [0.24, 0.16], [0.18, 0.02], [0, 0.02]], [0.1, 0, 0.55]);
      void basket;
      const stones = k.swarm('#8a8f99', 8, 0.08, 'ball');
      const talk = bubble(k, 'আমার খারাপ লাগছে, কারণ...', [-0.4, 1.65, 0.4], 0.22);
      return (p, t) => {
        const moved = p * 6;
        for (let i = 0; i < 8; i++) {
          const f = clamp(moved - i), sx = boy.position.x + Math.sin(i * 2.1) * 0.12, sy = 0.88 + Math.cos(i * 1.3) * 0.08;
          const tx = 0.1 + Math.sin(i * 1.7) * 0.12, ty = 0.08 + (i % 3) * 0.05;
          stones.put(i, lerp(sx, tx, f), lerp(sy, ty, f) + Math.sin(f * Math.PI) * 0.4, lerp(0.05, 0.55, f), 1);
        }
        stones.done();
        const load = 1 - ramp(p, 0, 1) * 0.75;
        sack.scale.setScalar(lerp(0.4, 1, load));
        boy.rotation.x = load * 0.22; boy.head.rotation.x = load * 0.35; boy.mood(lerp(-0.55, 0.7, p));
        arm(boy, 0, p > 0.2 ? 0.8 + Math.sin(t * 3) * 0.2 : 0.2, 0.2); arm(boy, 1, 0.2);
        mom.mood(lerp(0.1, 0.7, p)); mom.head.rotation.z = 0.12 * p; arm(mom, 0, p > 0.85 ? 1.3 : 0.6, p > 0.85 ? -0.1 : -0.3); arm(mom, 1, 0.6, -0.3);
        talk.visible = p > 0.3 && p < 0.9;
      };
    },
  },

  'লিখে রাখা': {
    ctl: 'খাতায় কতটা লিখল', ends: ['কিছুই না', 'পুরো পাতা'], start: 0.05,
    say: (p) => p < 0.15 ? 'মাথায় অনেক কথা জট পাকিয়ে আছে। কী যে খারাপ লাগছে, নিজেই বুঝছে না।'
      : p < 0.55 ? 'খাতায় লিখছে। জটটা একটু একটু খুলছে।'
      : p < 0.9 ? 'লিখতে গিয়ে চিন্তাগুলো গুছিয়ে গেল। সমস্যাটা এখন পরিষ্কার।'
      : 'পুরো পাতা লেখা শেষ। মাথা হালকা, মন শান্ত।',
    goals: [{ ask: 'মাথার জটটা খুলে ফেলো।', at: [0.88, 1], yes: 'লিখলে চিন্তা গুছিয়ে যায়, অনুভূতি পরিষ্কার বোঝা যায়।' }],
    build(k) {
      room(k, '#dfe9f5', '#9c7c5e');
      windowPane(k, [-1.15, 1.45, -0.82], 0.8, 0.7, '#28406a');
      k.ball(glow('#fff6c8'), 0.08, [-1.3, 1.6, -0.8]);
      table(k, [0.45, 0, 0.0], 1.3, 0.7, 0.58, '#8a5a34');
      chair(k, [-0.45, 0, 0.05], 0.8, Math.PI / 2, '#5a7fa8');
      k.group(() => { k.rod('#333', 0.06, 0.04, [0, 0.02, 0]); k.rod('#333', 0.015, 0.4, [0, 0.22, 0]); k.cone(mat('#f2c94c', { side: 2 }), 0.12, 0.14, [0.05, 0.42, 0], [0, 0, 0.6]); k.ball(glow('#fff6c8'), 0.04, [0.08, 0.38, 0]); }, [0.95, 0.61, -0.2]);
      const page = k.group(() => {
        k.box('#3f8fd0', 0.82, 0.58, 0.02, [0, 0, -0.012]);
        k.box('#ffffff', 0.38, 0.52, 0.02, [-0.2, 0, 0]); k.box('#ffffff', 0.38, 0.52, 0.02, [0.2, 0, 0]);
      }, [0.45, 0.86, 0.05]);
      page.rotation.x = -0.55;
      const lines = inside(k, page, () => Array.from({ length: 12 }, (_, i) => k.box('#2b3a55', 0.3, 0.016, 0.01, [(i < 6 ? -0.2 : 0.2), 0.2 - (i % 6) * 0.075, 0.015])));
      const girl = kid(k, { shirt: '#c0477a', long: true, lower: '#5a2a4a' }, [-0.45, 0, 0.0], Math.PI / 2 - 0.25); sit(k, girl);
      const cloud = thought(k, [-0.2, 1.95, 0.2], 1.1);
      const pts = Array.from({ length: 16 }, (_, i) => [Math.sin(i * 2.3) * 0.3, Math.cos(i * 1.7) * 0.17, Math.sin(i * 3.1) * 0.05] as V3);
      const knot = k.tube('#2b3a55', pts, 0.016);
      const pen = k.rod('#e5484d', 0.014, 0.18, [0, 0.9, 0.2], [0.4, 0, 0.6]);
      return (p, t) => {
        const w = clamp(p);
        lines.forEach((l, i) => { const f = clamp(w * 12 - i); l.scale.x = Math.max(0.01, f); l.position.x = (i < 6 ? -0.2 : 0.2) - 0.15 * (1 - f); });
        const tight = 1 - ramp(w, 0, 0.9);
        cloud.scale.setScalar(lerp(0.15, 1.5, tight)); cloud.visible = tight > 0.05;
        k.bend(knot, pts.map(([x, y, z], i) => [-0.2 + x * tight + Math.sin(t * 2 + i) * 0.02 * tight, 1.95 + y * tight, 0.3 + z] as V3), 0.016);
        knot.visible = tight > 0.05;
        girl.mood(lerp(-0.55, 0.8, w)); girl.head.rotation.x = 0.2;
        const writing = w > 0.03 && w < 0.97, s = Math.sin(t * 9);
        arm(girl, 1, 1.25 + (writing ? s * 0.08 : 0), -0.05); arm(girl, 0, 1.1, 0.05);
        const i = Math.min(11, Math.floor(w * 12)), l = lines[i]!;
        const [px, py, pz] = [l.position.x - 0.15 + ((w * 12) % 1) * 0.3, l.position.y, 0.05];
        page.updateWorldMatrix(true, false); const v = page.localToWorld(new Vector3(px, py, pz)); k.root.worldToLocal(v);
        pen.position.set(v.x, v.y + 0.06, v.z + 0.03); pen.visible = writing;
      };
    },
  },

  'হাঁটা': {
    ctl: 'কতক্ষণ হাঁটল', ends: ['একটুও না', 'অনেকক্ষণ'], start: 0,
    say: (p) => p < 0.08 ? 'মন খারাপ নিয়ে দাঁড়িয়ে আছে। মাথার উপর যেন কালো মেঘ।'
      : p < 0.45 ? 'দাদুর সাথে হাঁটা শুরু। শরীর নড়ছে, মেঘটা হালকা হচ্ছে।'
      : p < 0.8 ? 'গাছপালার মাঝে খোলা বাতাসে হাঁটায় মন আরও শান্ত।'
      : 'অনেকক্ষণ হাঁটার পর মেঘ সরে রোদ উঠল! শরীর নড়লে মনও ভালো হয়।',
    goals: [{ ask: 'মাথার মেঘটা পুরো সরিয়ে দাও।', at: [0.82, 1], yes: 'হাঁটলে শরীরের রক্ত চলাচল বাড়ে, মেজাজ ভালো হয়।' }],
    build(k) {
      const { sm } = outside(k, '#8cc56e', '#b9c4cc');
      k.box('#d8c39a', 4.0, 0.02, 0.8, [0, 0.01, 0.25]);
      const scenery = [0, 1, 2, 3, 4].map((i) => i % 2 ? bush(k, [0, 0, -0.55], 0.9) : tree(k, [0, 0, -0.65], 0.75 + (i % 3) * 0.1));
      const sun = k.ball(glow('#ffd54a'), 0.25, [1.4, 2.0, -0.9]);
      const boy = kid(k, { shirt: '#3f8fd0' }, [-0.35, 0, 0.3], Math.PI / 2 - 0.35);
      const dada = adult(k, { shirt: '#f4f1ea', grey: true, beard: true, cap: '#f4f1ea', lower: '#e8e2d4' }, [0.45, 0, 0.15], Math.PI / 2 - 0.35);
      const stick = inside(k, dada.limbs[1], () => k.rod('#6b4a2a', 0.02, 0.66, [0, -0.58, 0.05]));
      void stick;
      const storm = cloudPuff(k, [-0.35, 1.65, 0.3], 0.6, '#5c6370');
      const rain = k.swarm('#7fb6e6', 10, 0.02, 'drop');
      return (p, t) => {
        const moving = p > 0.06, d = p * 7;
        scenery.forEach((g, i) => { g.position.x = ((i * 0.9 - d) % 4.5 + 4.5) % 4.5 - 2.1; });
        stride(boy, t * 7, moving ? 0.35 : 0); stride(dada, t * 6, moving ? 0.25 : 0, false);
        arm(dada, 1, moving ? 0.4 + Math.sin(t * 6) * 0.15 : 0.3, 0.15); arm(dada, 0, 0.15);
        const light = ramp(p, 0.08, 0.85);
        storm.scale.setScalar(lerp(0.65, 0.05, light)); storm.visible = light < 0.97; storm.position.y = 1.62 + Math.sin(t * 2) * 0.03;
        for (let i = 0; i < 10; i++) { const u = (t * 1.5 + i / 10) % 1; rain.put(i, -0.35 + Math.sin(i * 3) * 0.2 * (1 - light), 1.5 - u * 0.4, 0.3, light < 0.4 ? (1 - light * 2.5) : 0); } rain.done();
        sun.scale.setScalar(lerp(0.2, 1.3, light)); sm.color.copy(mixc('#a7b0b8', '#93d2f5', light));
        boy.mood(lerp(-0.6, 0.85, light)); boy.head.rotation.x = (1 - light) * 0.3; dada.mood(0.6);
      };
    },
  },

  'রাগের সময় যা করব না': {
    ctl: 'রাগের মাথায় কী করবে', ends: ['ধাক্কা', 'মুখে বলা'], start: 0, steps: 4,
    say: (p) => [
      'ধাক্কা দিলে বন্ধু ব্যথা পায়। রাগ কমে না, পরে আফসোস হয়। এটা করব না।',
      'রং ছুড়ে ফেললে জিনিস ভাঙে, নিজেরই ক্ষতি। এটাও করব না।',
      'কষ্ট দেওয়া কথা বললে বন্ধু কাঁদে, বন্ধুত্ব ভাঙে। এটাও না।',
      'শান্ত গলায় বলল: আমার রাগ লাগছে, আর কোরো না। বন্ধু দুঃখিত বলল। এটাই ঠিক!',
    ][Math.round(p * 3)]!,
    goals: [{ ask: 'কোন কাজে পরে আফসোস করতে হবে না?', at: [0.95, 1], yes: 'রাগ কথায় প্রকাশ করলে কেউ কষ্ট পায় না, সম্পর্কও অক্ষত থাকে।' }],
    build(k) {
      room(k, '#fbe7c6', '#c7a27a');
      table(k, [0, 0, -0.45], 1.6, 0.6, 0.55, '#e9c46a');
      k.box('#ffffff', 0.6, 0.01, 0.4, [-0.2, 0.585, -0.45]);
      const box = k.group(() => { k.box('#3f8fd0', 0.4, 0.08, 0.22); for (let i = 0; i < 6; i++) k.rod(['#e5484d', '#f2c94c', '#4caf7a', '#9b59b6', '#f2994a', '#3f8fd0'][i]!, 0.015, 0.18, [-0.15 + i * 0.06, 0.08, 0]); }, [0.45, 0.62, -0.45]);
      const broken = k.group(() => { k.rod('#e5484d', 0.02, 0.08, [0, 0, 0], [0, 0, 1.4]); k.rod('#e5484d', 0.02, 0.06, [0.1, 0, 0.02], [0, 0, 1.2]); }, [-0.3, 0.6, -0.3]);
      void broken;
      const me = kid(k, { shirt: '#2fa08c' }, [-0.7, 0, 0.35], 0.7);
      const pal = kid(k, { shirt: '#f2994a', long: true, bun: true }, [0.6, 0, 0.35], -0.7);
      const shout = bubble(k, '', [-0.5, 1.75, 0.35], 0.28);
      const sorry = bubble(k, 'দুঃখিত!', [1.05, 1.25, 0.35], 0.24);
      const verdict = mark(k, [0, 2.05, 0], 0.55);
      return (p, t) => {
        const c = Math.round(p * 3);
        verdict(c === 3 ? 1 : -1);
        me.heat(c === 3 ? 0.15 : 0.6); me.mood(c === 3 ? 0.2 : -0.7);
        arm(me, 0, c === 0 ? 1.5 : c === 1 ? 2.6 : 0.2, 0.15); arm(me, 1, c === 0 ? 1.5 : c === 3 ? 0.9 : 0.2, 0.15);
        me.position.x = c === 0 ? -0.35 : -0.7;
        pal.rotation.z = c === 0 ? 0.25 : 0; pal.position.x = c === 0 ? 0.75 : 0.6;
        pal.mood(c === 3 ? 0.1 : c === 2 ? -1 : -0.7);
        arm(pal, 0, c === 3 ? 1.1 : 0.2, 0.2); arm(pal, 1, 0.2);
        const fly = c === 1 ? (t * 0.8) % 1 : 0;
        box.position.set(c === 1 ? lerp(-0.6, 1.4, fly) : 0.45, c === 1 ? 1.4 + Math.sin(fly * Math.PI) * 0.4 - fly * 1.2 : 0.62, c === 1 ? 0.2 : -0.45);
        box.rotation.z = c === 1 ? fly * 6 : 0;
        shout.visible = c >= 2; shout.set(c === 2 ? '!!! #@*' : 'আমার রাগ লাগছে, আর কোরো না');
        shout.position.x = c === 3 ? -0.3 : -0.5;
        sorry.visible = c === 3; void t;
      };
    },
  },

  'শান্ত হওয়ার কোণ': {
    ctl: 'কোণে কী কী আছে', ends: ['খালি', 'সাজানো'], start: 0, steps: 5,
    say: (p) => [
      'খালি কোণ। মন অস্থির, বসতেও ইচ্ছা করছে না।',
      'নরম কুশন এল। বসে একটু আরাম লাগছে।',
      'বই পড়তে পড়তে মন অন্য দিকে গেল।',
      'রং-পেন্সিলে আঁকছে। আঁকতে আঁকতে মন শান্ত হচ্ছে।',
      'নরম পুতুল আর সবুজ গাছ। এটা শাস্তির জায়গা নয়, শান্ত হওয়ার জায়গা।',
    ][Math.round(p * 4)]!,
    goals: [{ ask: 'কোণটা এমন সাজাও যাতে ও পুরো শান্ত হয়।', at: [0.95, 1], yes: 'আরামের জিনিস হাতের কাছে থাকলে নিজে নিজেই শান্ত হওয়া সহজ।' }],
    eye: 18,
    build(k) {
      k.box('#c8b8a0', 3.0, 0.1, 2.0, [0, -0.05, 0]);
      k.box('#cde3f2', 3.0, 2.2, 0.08, [0, 1.1, -0.96]); k.box('#e6d4f0', 0.08, 2.2, 2.0, [-1.46, 1.1, 0]);
      k.disc('#9ed6c0', 0.85, [-0.6, 0.006, -0.3]);
      k.box('#f2c94c', 0.5, 0.5, 0.03, [0.2, 1.4, -0.9]); k.ball('#ffffff', 0.08, [0.2, 1.45, -0.88]);
      const girl = kid(k, { shirt: '#e5484d', long: true, lower: '#7a2a3a', glasses: true }, [-0.65, 0, -0.2], 0.45); sit(k, girl, true);
      const cushion = k.box('#8a5cd6', 0.7, 0.16, 0.6, [-0.65, 0.08, -0.25]);
      const book = k.group(() => { k.box('#3f8fd0', 0.26, 0.03, 0.2, [0, 0, 0]); k.box('#ffffff', 0.24, 0.035, 0.18, [0, 0.005, 0]); }, [-0.62, 0.62, 0.15]);
      const books = k.group(() => { for (let i = 0; i < 4; i++) k.box(['#e5484d', '#4caf7a', '#f2c94c', '#3f8fd0'][i]!, 0.08, 0.28, 0.2, [i * 0.09, 0.14, 0]); }, [0.3, 0, -0.75]);
      const crayons = k.group(() => { k.box('#ffffff', 0.4, 0.01, 0.3, [0, 0.005, 0]); for (let i = 0; i < 4; i++) k.rod(['#e5484d', '#f2c94c', '#4caf7a', '#3f8fd0'][i]!, 0.015, 0.14, [0.25 + i * 0.04, 0.02, 0], [Math.PI / 2, 0, 0]); k.ball('#f2994a', 0.06, [-0.05, 0.012, 0.0]).scale.y = 0.1; }, [0.1, 0, 0.3]);
      const toy = k.group(() => { k.ball('#c99a6b', 0.16, [0, 0.16, 0]); k.ball('#c99a6b', 0.12, [0, 0.38, 0]); for (const s of [-1, 1]) k.ball('#c99a6b', 0.05, [s * 0.09, 0.48, 0]); k.ball('#222', 0.02, [0.04, 0.4, 0.11]); k.ball('#222', 0.02, [-0.04, 0.4, 0.11]); }, [-1.15, 0, 0.25]);
      const plant = k.group(() => { k.taper('#c46a3a', 0.13, 0.1, 0.24, [0, 0.12, 0]); k.ico('#4f9a4a', 0.22, [0, 0.42, 0], 1); }, [-1.15, 0, -0.75]);
      const storm = cloudPuff(k, [-0.65, 1.35, -0.2], 0.55, '#5c6370');
      return (p, t) => {
        const n = Math.round(p * 4);
        cushion.visible = n >= 1; books.visible = n >= 2; book.visible = n === 2; crayons.visible = n >= 3; toy.visible = n >= 4; plant.visible = n >= 4;
        girl.position.y = n >= 1 ? -0.336 + 0.13 : -0.336;
        const calm = n / 4;
        girl.mood(lerp(-0.6, 0.9, calm)); storm.scale.setScalar(lerp(0.6, 0.0001, calm)); storm.visible = n < 4;
        girl.head.rotation.x = n === 2 || n === 3 ? 0.4 : 0;
        if (n === 2) { arm(girl, 0, 1.2, -0.3); arm(girl, 1, 1.2, -0.3); }
        else if (n === 3) { arm(girl, 1, 0.9 + Math.sin(t * 6) * 0.05, 0.1); arm(girl, 0, 0.6, 0.2); }
        else if (n === 4) { arm(girl, 0, 1.0, -0.5); arm(girl, 1, 0.5, 0.2); }
        else { fold(girl); }
        toy.rotation.y = Math.sin(t) * 0.1;
      };
    },
  },
};
export default scenes;
