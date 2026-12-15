/** গাছ কীভাবে বাঁচে: seven experiments on how a plant feeds, breathes and drinks. */
import { Color, type Group, type Mesh } from 'three';
import { type CategoryScenes, type V3, Vector3, clamp, lerp, ramp, mat, glass, glow, mixc, TAU } from './kit';
import { LEAF, LEAF_D, LEAF_L, BARK, SOIL_D, WATER, soil, pot, leaf, leafPts, bunch, stickGeo, cloud } from './life-parts';

const fr = (v: number) => v - Math.floor(v);
const hash = (i: number, s = 1) => fr(Math.sin(i * 12.9898 * s + s * 4.1) * 43758.5453);

const scenes: CategoryScenes = {
  'সালোকসংশ্লেষণ': {
    ctl: 'বাতি কত কাছে', ends: ['নেভানো', 'একদম কাছে'], start: 0.3,
    say: (p) => p < 0.06 ? 'আলো নেই, তাই পানির নিচের ঝাঁঝি গাছ খাবার বানাতে পারছে না। কোনো বুদবুদও নেই।'
      : p < 0.5 ? 'আলো পড়তেই পাতা খাবার বানাচ্ছে, আর বাড়তি অক্সিজেন বুদবুদ হয়ে উঠছে।'
      : 'আলো যত জোরালো, খাবার তত বেশি, বুদবুদও তত ঘন ঘন। ওপরের নলে অক্সিজেন জমছে।',
    goals: [
      { ask: 'গাছকে দিয়ে সবচেয়ে বেশি অক্সিজেন বানাও।', at: [0.85, 1], yes: 'আলো, পানি আর কার্বন-ডাই-অক্সাইড দিয়ে গাছ খাবার বানায়, অক্সিজেন ছেড়ে দেয়।' },
      { ask: 'আলো ছাড়া গাছ কি বুদবুদ ছাড়ে? দেখো।', at: [0, 0.06], yes: 'আলো ছাড়া সালোকসংশ্লেষণ হয় না, তাই অক্সিজেনও তৈরি হয় না।' },
    ],
    build(k) {
      k.lathe(glass('#e6f4ff', 0.22), [[0, 0], [0.66, 0], [0.68, 1.55], [0.64, 1.55], [0.63, 0.03], [0, 0.03]]);
      k.rod(mat(WATER, { transparent: true, opacity: 0.32, depthWrite: false }), 0.62, 1.3, [0, 0.68, 0]);
      k.rod('#c9b48a', 0.6, 0.06, [0, 0.06, 0]);
      const leafy = bunch(k, (() => { const g = stickGeo(0.03, 6); return g; })(), mat('#3f9a4a'), 48);
      const stem: V3[] = [[0, 0.08, 0], [0.12, 0.4, 0], [-0.05, 0.75, 0], [0.06, 1.05, 0]];
      k.tube(LEAF_D, stem, 0.025);
      const sites: V3[] = [];
      for (let i = 0; i < 12; i++) {
        const f = i / 11, a = Math.min(2, Math.floor(f * 3)), b = (f * 3) - a;
        const P = stem[a]!, Q = stem[a + 1]!, x = lerp(P[0], Q[0], b), y = lerp(P[1], Q[1], b);
        for (let j = 0; j < 4; j++) { const ang = j / 4 * TAU + i; leafy.put(i * 4 + j, x, y, 0, 1, 0.16, 1, Math.sin(ang) * 1.1, 0, Math.cos(ang) * 1.1); }
        sites.push([x, y, 0]);
      }
      leafy.done();
      k.lathe(glass('#e6f4ff', 0.3), [[0.07, 1.22], [0.5, 0.8], [0.53, 0.8], [0.1, 1.25]]);
      k.rod(glass('#e6f4ff', 0.3), 0.1, 1.1, [0, 1.8, 0]);
      const gas = k.rod(mat('#ffffff', { transparent: true, opacity: 0.6 }), 0.085, 1, [0, 2.3, 0]);
      const bub = k.swarm('#e8f7ff', 28, 0.035, 'ball', { transparent: true, opacity: 0.85 });
      const lamp = k.group(() => {
        k.box('#59657c', 0.5, 0.08, 0.4, [0, 0, 0]); k.rod('#8b95a8', 0.03, 1.2, [0, 0.6, 0]);
        k.cone('#3f8fd0', 0.28, 0.32, [0.12, 1.3, 0], [0, 0, -1.3]);
      });
      const bulb = k.ball(glow('#fff2b0'), 0.14, [0, 0, 0]);
      const rays = [0.25, 0, -0.25].map((d) => k.arrow('#ffe48a', [1, d, 0], [0, 0, 0.1], 0.03));
      k.text('অক্সিজেন', 0.24, [0.75, 2.55, 0.2], '#e8f7ff'); k.text('ঝাঁঝি গাছ', 0.22, [-0.25, -0.25, 0.75], '#c8f0b0');
      let ph = 0, fill = 0.05;
      return (p, t, dt) => {
        const on = p > 0.06, x = lerp(-2.8, -1.25, p);
        lamp.position.set(x, 0, 0); bulb.position.set(x + 0.28, 1.25, 0); bulb.visible = on; bulb.scale.setScalar(on ? lerp(0.7, 1.4, p) : 0.001);
        rays.forEach((r) => { r.position.set(x + 0.45, 1.2, 0.1); r.set(on ? lerp(0.25, 0.75, p) : 0); });
        const rate = on ? lerp(0.15, 1.2, p) : 0; ph += dt * rate; fill = fill + dt * rate * 0.04; if (fill > 0.55) fill = 0.05;
        gas.scale.y = fill; gas.position.y = 2.33 - fill / 2;
        const n = on ? Math.round(lerp(5, 28, p)) : 0;
        for (let i = 0; i < 28; i++) {
          const s = sites[i % 12]!, u = fr(ph * 0.5 + i / 28 + hash(i) * 0.3);
          const y = lerp(s[1], 2.3 - fill, u), xx = y < 1.22 ? lerp(s[0], 0, ramp(y, s[1], 1.22)) : Math.sin(i + t * 3) * 0.03;
          bub.put(i, xx, y, 0.02, i < n ? 0.7 + hash(i, 2) * 0.6 : 0);
        }
        bub.done();
      };
    },
  },

  'শ্বসন': {
    ctl: 'দিনের কোন সময়', ends: ['ভোর', 'শেষ রাত'], start: 0.04,
    say: (p) => { const L = p < 0.5 ? Math.sin(p / 0.5 * Math.PI) : 0; return p >= 0.5 ? 'রাতে আলো নেই, শুধু শ্বসন চলে। গাছ অক্সিজেন নিচ্ছে আর কার্বন-ডাই-অক্সাইড ছাড়ছে।' : L > 0.6 ? 'রোদে খাবার বানানো জোরে চলে। শ্বসনও চলছে, তবু গাছ অনেক বেশি অক্সিজেন ছাড়ে।' : L > 0.3 ? 'আলো কম, খাবার বানানো কম। শ্বসন কিন্তু দিনরাত সারাক্ষণ চলে।' : 'আলো খুব কম। খাবার বানাতে যতটা অক্সিজেন হয়, শ্বসনে প্রায় ততটাই খরচ।'; },
    goals: [
      { ask: 'এমন সময় খোঁজো, যখন গাছ শুধু শ্বসন করে, অক্সিজেন ছাড়ে না।', at: [0.6, 0.92], yes: 'রাতে সালোকসংশ্লেষণ বন্ধ। গাছ তখন আমাদের মতোই অক্সিজেন নেয়, কার্বন-ডাই-অক্সাইড ছাড়ে।' },
      { ask: 'গাছ যখন সবচেয়ে বেশি অক্সিজেন ছাড়ে, সেই সময়ে যাও।', at: [0.18, 0.32], yes: 'দুপুরের রোদে খাবার বানানো সবচেয়ে বেশি, তাই বাড়তি অক্সিজেনও সবচেয়ে বেশি।' },
    ],
    build(k) {
      const sky = k.nofit(k.plane('#9fd3f2', 9, 5, [0, 2, -2]));
      const S = k.nofit(k.group(() => { k.ball(glow('#ffd54a'), 0.3); k.ball(glow('#ffe9a0', 0.35), 0.45); }));
      const Mo = k.nofit(k.group(() => { k.ball(glow('#eef2ff'), 0.24); }));
      pot(k, [0, 0, 0], 0.55, 0.4);
      k.rod(LEAF_D, 0.04, 0.9, [0, 0.95, 0]);
      for (let i = 0; i < 6; i++) leaf(k, i % 2 ? LEAF : LEAF_L, 0.55, [0, 0.75 + i * 0.12, 0.02], [0, 0, (i % 2 ? 1 : -1) * (1.1 - i * 0.12)]);
      const O = k.swarm('#7fe0ff', 18, 0.06, 'ball', { emissive: '#2fb0e0', emissiveIntensity: 0.6 });
      const C = k.swarm('#7a7f8c', 18, 0.06, 'ball');
      k.text('অক্সিজেন', 0.24, [1.55, 2.35, 0.2], '#bff0ff'); k.text('কার্বন-ডাই-অক্সাইড', 0.24, [-1.5, 2.35, 0.2], '#d8dbe2');
      const day = new Color('#9fd3f2'), dusk = new Color('#f0a070'), night = new Color('#16204a');
      return (p, t) => {
        const L = p < 0.5 ? Math.sin(p / 0.5 * Math.PI) : 0, net = L * 1.3 - 0.3;
        const c = sky.material;
        if (p < 0.5) c.color.copy(dusk).lerp(day, ramp(L, 0, 0.5)); else c.color.copy(dusk).lerp(night, ramp(p, 0.5, 0.56) * (1 - ramp(p, 0.97, 1) * 0.15));
        const a = p / 0.5 * Math.PI;
        S.visible = p < 0.5; S.position.set(-Math.cos(a) * 2.4, 0.5 + Math.sin(a) * 2.5, -1.2);
        const b = (p - 0.5) / 0.5 * Math.PI; Mo.visible = p >= 0.5; Mo.position.set(-Math.cos(b) * 2.4, 0.5 + Math.sin(b) * 2.3, -1.2);
        for (let i = 0; i < 18; i++) {
          const u = fr(t * 0.35 + i / 18), z = (hash(i) - 0.5) * 0.6;
          const out = net > 0 ? u : 1 - u, cin = net > 0 ? 1 - u : u;
          O.put(i, lerp(0.25, 1.9, out), lerp(1.1, 2.0, out) + Math.sin(i) * 0.25, z, (i / 18 < Math.abs(net) + 0.08 ? 1 : 0));
          C.put(i, lerp(-0.25, -1.9, cin), lerp(1.1, 2.0, cin) + Math.cos(i) * 0.25, z, (i / 18 < Math.abs(net) * 0.9 + 0.12 ? 1 : 0));
        }
        O.done(); C.done();
      };
    },
  },

  'প্রস্বেদন': {
    ctl: 'দিন কতটা গরম আর শুকনো', ends: ['ঠান্ডা ভেজা দিন', 'গরম রোদেলা দিন'], start: 0.4,
    say: (p) => p < 0.25 ? 'ঠান্ডা ভেজা দিনে পাতার ছিদ্র দিয়ে খুব কম পানি বাষ্প হয়ে বের হয়।'
      : p < 0.65 ? 'পাতা থেকে জলীয় বাষ্প বের হয়ে ব্যাগের গায়ে জমে পানির ফোঁটা হচ্ছে।'
      : 'গরম, শুকনো, বাতাসের দিনে প্রস্বেদন সবচেয়ে বেশি। তাই গ্রীষ্মে গাছে বেশি পানি দিতে হয়।',
    goals: [
      { ask: 'ব্যাগের ভেতর সবচেয়ে তাড়াতাড়ি পানি জমাও।', at: [0.8, 1], yes: 'গরম আর বাতাসে পাতার পানি দ্রুত বাষ্প হয়, ব্যাগে তাড়াতাড়ি ফোঁটা জমে।' },
      { ask: 'এমন দিন বানাও, যেদিন গাছ সবচেয়ে কম পানি ছাড়ে।', at: [0, 0.14], yes: 'ঠান্ডা ভেজা বাতাসে বাষ্প হওয়া কঠিন, তাই প্রস্বেদন কমে যায়।' },
    ],
    build(k) {
      pot(k, [0, 0, 0], 0.6, 0.45);
      k.rod(BARK, 0.04, 1.5, [0, 1.3, 0]);
      const spots: V3[] = [];
      for (let i = 0; i < 7; i++) { const y = 1.35 + i * 0.16, s = i % 2 ? 1 : -1; leaf(k, i % 3 ? LEAF : LEAF_L, 0.42, [0, y, 0.02], [0, 0, s * (1.15 - i * 0.08)]); spots.push([s * 0.25, y + 0.15, 0.05]); }
      k.lathe(glass('#f2f8ff', 0.18), [[0.05, 1.0], [0.45, 1.15], [0.68, 1.55], [0.66, 2.1], [0.45, 2.48], [0, 2.6]]);
      k.ring('#e8e2d0', 0.06, 0.02, [0, 1.02, 0]);
      const drops = k.swarm('#bfe6fb', 40, 0.035, 'ball', { transparent: true, opacity: 0.9, roughness: 0.05 });
      const pool = k.ball(mat(WATER, { transparent: true, opacity: 0.7 }), 0.3, [0, 1.15, 0]);
      const vap = k.swarm('#ffffff', 16, 0.05, 'ball', { transparent: true, opacity: 0.45 });
      const sunG = k.group(() => { k.ball(glow('#ffd54a'), 0.3); k.ball(glow('#ffe9a0', 0.35), 0.45); }, [-1.7, 2.6, -0.3]);
      const wind = [0, 1, 2].map((i) => k.arrow('#dfeaf6', [1, 0, 0], [-2.2, 1.3 + i * 0.4, 0.3], 0.025));
      const cl = cloud(k, [-1.6, 2.7, 0.1], 0.9, '#c6ccd8');
      k.text('জলীয় বাষ্প', 0.22, [1.35, 2.35, 0.3], '#ffffff'); k.text('পানির ফোঁটা', 0.22, [1.45, 1.4, 0.3], '#bfe6fb');
      let fill = 0;
      return (p, t, dt) => {
        const r = lerp(0.02, 0.22, p); fill += dt * r; if (fill > 1) fill = 0;
        sunG.scale.setScalar(lerp(0.4, 1.3, p)); cl.visible = p < 0.45; cl.scale.setScalar(lerp(1.1, 0.5, ramp(p, 0, 0.45)));
        wind.forEach((w, i) => { w.set(p > 0.3 ? lerp(0.2, 0.9, p) : 0); w.position.x = -2.4 + fr(t * 0.6 + i * 0.3) * 0.4; });
        const n = Math.round(40 * clamp(0.08 + p * 0.55 + fill * 0.4));
        for (let i = 0; i < 40; i++) { const a = hash(i) * TAU, h = lerp(1.25, 2.4, hash(i, 3)), rr = h < 2.1 ? lerp(0.5, 0.66, ramp(h, 1.2, 1.6)) : lerp(0.66, 0.1, ramp(h, 2.1, 2.58)); drops.put(i, Math.sin(a) * rr * 0.97, h, Math.cos(a) * rr * 0.97, i < n ? 0.7 + hash(i, 5) * 0.6 : 0); }
        drops.done();
        const pw = clamp(0.15 + p * 0.5 + fill * 0.35); pool.scale.set(pw * 1.4, pw * 0.35, pw * 1.4); pool.position.y = 1.12 + pw * 0.05;
        for (let i = 0; i < 16; i++) { const s = spots[i % 7]!, u = fr(t * (0.2 + p * 0.6) + i / 16); vap.put(i, s[0] + Math.sin(u * 5 + i) * 0.15 * u * (s[0] > 0 ? 1 : -1) + (s[0] > 0 ? u * 0.3 : -u * 0.3), s[1] + u * 0.35, 0.1, i / 16 < 0.1 + p * 0.9 ? (1 - u) * 1.1 : 0); }
        vap.done();
      };
    },
  },

  'পানি টানা': {
    ctl: 'পাতা থেকে কত বাষ্প উড়ছে', ends: ['একটুও না', 'অনেক'], start: 0.35,
    say: (p) => p < 0.06 ? 'পাতা থেকে বাষ্প না উড়লে ওপর থেকে টানও নেই। নলের পানির সারি প্রায় থেমে আছে।'
      : p < 0.6 ? 'ওপরে একটা অণু বাষ্প হয়ে উড়লে, হাত ধরাধরি করা নিচের অণুগুলোকে সে ওপরে টেনে তোলে।'
      : 'বাষ্প যত বেশি, টান তত জোরালো। কোনো পাম্প ছাড়াই মূলের পানি এক টানে পাতায় ওঠে!',
    goals: [
      { ask: 'পানির অণুর সারিকে খুব দ্রুত ওপরে টানো।', at: [0.8, 1], yes: 'পাতা থেকে পানি বাষ্প হলে পেছনের পুরো সারিটা ওপরে টান খায়।' },
      { ask: 'বাষ্প থামাও। পানি ওঠাও কি থেমে যায়?', at: [0, 0.06], yes: 'টান আসে পাতার বাষ্প থেকে। বাষ্প বন্ধ হলে পানি ওঠাও প্রায় বন্ধ হয়।' },
    ],
    build(k) {
      const s = soil(k, 2.6, 0.75, 0.6), z = s.front;
      for (const [x, a] of [[-0.5, -0.7], [0.5, 0.7], [-0.25, -0.3], [0.25, 0.3]] as const) k.tube('#e3d0a6', [[0, 0.72, z], [x * 0.6, 0.45, z], [x * 1.6, 0.1 + Math.abs(a) * 0.05, z]], 0.025);
      k.rod(glass('#f0e0c0', 0.35), 0.2, 2.05, [0, 1.77, 0]);
      k.rod(mat(BARK, { transparent: true, opacity: 0.25, depthWrite: false }), 0.26, 2.05, [0, 1.77, 0]);
      const lf = k.group(() => {
        k.shape(LEAF, leafPts(1.3, 0.42), 0.04, [0, 0, 0], [0, 0, 0], true);
        for (const [x, y] of [[-0.18, 0.4], [0.15, 0.55], [-0.12, 0.8], [0.1, 0.95], [0.2, 0.3]] as const) k.ball('#1f4f24', 0.035, [x, y, 0.03]).scale.set(1, 0.6, 0.3);
      }, [0, 2.78, 0]);
      lf.rotation.z = -1.05;
      const mol = k.swarm('#3fa9ef', 26, 0.075, 'ball', { emissive: '#1f6fae', emissiveIntensity: 0.35 });
      const bonds = bunch(k, stickGeo(0.012, 6), mat('#cfe9ff'), 26);
      const vap = k.swarm('#ffffff', 14, 0.06, 'ball', { transparent: true, opacity: 0.55 });
      const pull = k.arrow('#ffd24a', [0, 1, 0], [-0.55, 2.0, 0.2], 0.05);
      k.text('পানির অণুর সারি', 0.22, [-1.25, 1.3, 0.3], '#bfe6ff'); k.text('বাষ্প', 0.24, [1.75, 3.05, 0.2], '#ffffff');
      let off = 0; const gap = 0.16, base = 0.25, H = 2.6;
      return (p, t, dt) => {
        off = (off + dt * lerp(0, 0.55, ramp(p, 0.03, 1))) % gap;
        for (let i = 0; i < 26; i++) {
          let y = base + i * gap + off; const x = Math.sin(i * 1.7) * 0.05;
          if (y > H) y = H; mol.put(i, x, y, 0.02, y >= H - 0.01 ? 0 : 1);
          bonds.put(i, x, y, 0.02, 1, gap * 0.95, 1);
        }
        mol.done(); bonds.done();
        for (let i = 0; i < 14; i++) { const u = fr(t * (0.15 + p * 0.5) + i / 14); vap.put(i, 0.4 + u * 1.3 + Math.sin(i * 3) * 0.1, 2.95 + u * 0.4 + Math.cos(i) * 0.15, 0.1, p > 0.05 && i / 14 < 0.15 + p ? (1 - u) * 1.2 : 0); }
        vap.done();
        pull.set(p > 0.05 ? lerp(0.3, 0.9, p) : 0);
      };
    },
  },

  'খাদ্য তৈরি': {
    ctl: 'গাছ কতটা রোদ পায়', ends: ['মেঘলা ছায়া', 'সারাদিন রোদ'], start: 0.4,
    say: (p) => p < 0.25 ? 'ছায়ায় পাতা অল্প খাবার বানায়। নিজে চলতেই সেটা খরচ হয়ে যায়, জমে খুব কম।'
      : p < 0.65 ? 'পাতায় বানানো চিনি কাণ্ড বেয়ে নিচে নামছে। মাটির নিচে শ্বেতসার হয়ে জমছে।'
      : 'রোদ যত বেশি, জমানো খাবারও তত বেশি। মিষ্টি আলু আসলে গাছের খাবারের গুদাম!',
    goals: [
      { ask: 'মাটির নিচে সবচেয়ে বড় মিষ্টি আলু ফলাও।', at: [0.8, 1], yes: 'বেশি আলোয় বেশি খাবার, আর বাড়তি খাবার গাছ মূলে জমিয়ে রাখে।' },
      { ask: 'ছায়ায় গাছ কতটুকু খাবার জমাতে পারে, দেখো।', at: [0, 0.14], yes: 'আলো কম হলে খাবারও কম, তাই জমানোর মতো কিছু থাকে না।' },
    ],
    build(k) {
      const top = 0.95, s = soil(k, 3.2, top, 0.8), z = s.front;
      k.tube(LEAF_D, [[0, top, 0], [-0.3, top + 0.35, 0], [-0.1, top + 0.8, 0], [0.25, top + 1.2, 0]], 0.035);
      const heart: [number, number][] = [[0, 0], [0.22, 0.18], [0.3, 0.42], [0.16, 0.58], [0, 0.48], [-0.16, 0.58], [-0.3, 0.42], [-0.22, 0.18]];
      const LM = mat(LEAF);
      for (const [x, y, r] of [[-0.3, 0.35, 1.0], [-0.2, 0.75, -0.9], [0.05, 0.95, 0.9], [0.25, 1.2, -0.2]] as const) k.shape(LM, heart.map(([a, b]) => [a * 1.2, b * 1.2] as [number, number]), 0.03, [x, top + y, 0.05], [0, 0, r], true);
      const roots = [[-0.55, -1.2], [0.5, 1.1]].map(([x, a]) => {
        const g = k.group(() => { k.model('polySweetPotato', 0.8, [0, 0, 0]); }, [x!, 0.42, z + 0.12]);
        g.rotation.z = a!; return g;
      });
      for (const x of [-0.55, 0.5]) k.tube('#d9c39a', [[0, top, z - 0.1], [x * 0.5, top - 0.2, z - 0.1], [x, 0.62, z - 0.1]], 0.02);
      const sugar = k.swarm('#ffd24a', 16, 0.045, 'ball', { emissive: '#ffb020', emissiveIntensity: 0.8 });
      const sunG = k.group(() => { k.ball(glow('#ffd54a'), 0.32); k.ball(glow('#ffe9a0', 0.35), 0.48); }, [-1.6, 3.0, -0.4]);
      const cl = cloud(k, [-1.4, 2.9, 0.1], 1.2, '#aab2c0');
      k.text('জমানো খাবার', 0.24, [1.15, 0.2, z + 0.2], '#ffe7b0');
      return (p, t) => {
        const size = lerp(0.35, 1.5, p);
        roots.forEach((g) => g.scale.setScalar(size));
        sunG.scale.setScalar(lerp(0.5, 1.25, p)); cl.position.x = lerp(-1.6, 0.2, 1 - ramp(p, 0.2, 0.7)); cl.visible = p < 0.7;
        LM.color.copy(mixc('#7a9a5a', LEAF, ramp(p, 0, 0.5)));
        for (let i = 0; i < 16; i++) {
          const u = fr(t * 0.3 + i / 16), side = i % 2 ? 0.5 : -0.55;
          const y = lerp(top + 1.1, 0.62, u), x = y > top ? lerp(0.2, 0, ramp(y, top + 1.1, top)) : lerp(0, side, ramp(y, top, 0.62));
          sugar.put(i, x, y, y > top ? 0.08 : z - 0.05, i / 16 < 0.1 + p * 0.9 ? 1 : 0);
        }
        sugar.done();
      };
    },
  },

  'আলোর দিকে বাঁকা': {
    ctl: 'আলো কোন দিক থেকে আসে', ends: ['বাঁ দিক', 'ডান দিক'], start: 0.1,
    say: (p) => p < 0.4 ? 'আলো বাঁ দিকে। ছায়ার দিকের কোষে হরমোন জমে কোষ বেশি লম্বা হয়, তাই কাণ্ড বাঁয়ে বাঁকে।'
      : p < 0.6 ? 'আলো ঠিক মাথার ওপরে। দুই পাশের কোষ সমান বাড়ে, তাই চারা সোজা দাঁড়ায়।'
      : 'আলো ডান দিকে। এবার বাঁ পাশের কোষ বেশি লম্বা হচ্ছে, তাই চারা ডান দিকে হেলে পড়ছে।',
    goals: [
      { ask: 'চারাটাকে একদম সোজা খাড়া করে দাও।', at: [0.45, 0.55], yes: 'আলো মাথার ওপর থেকে এলে দুই পাশ সমান বাড়ে, চারা সোজা থাকে।' },
      { ask: 'এবার চারাটাকে ডান দিকে হেলিয়ে দাও।', at: [0.85, 1], yes: 'গাছ আলোর দিকে বাঁকে, যাতে পাতা বেশি আলো পায়।' },
    ],
    build(k) {
      pot(k, [0, 0, 0], 0.6, 0.42);
      const pts = (phi: number): V3[] => { const out: V3[] = []; let x = 0, y = 0.58; for (let i = 0; i <= 6; i++) { out.push([x, y, 0]); const th = phi * 0.85 * Math.pow((i + 0.5) / 6, 1.2); x += Math.sin(th) * 0.24; y += Math.cos(th) * 0.24; } return out; };
      const stem = k.tube(LEAF_D, pts(0), 0.045);
      const tip = k.group(() => { leaf(k, LEAF, 0.45, [0, 0, 0.02], [0, 0, -0.9]); leaf(k, LEAF_L, 0.45, [0, 0, 0.02], [0, 0, 0.9]); leaf(k, LEAF, 0.3, [0, 0, 0.03], [0, 0, 0]); });
      const aux = k.swarm('#ff9a3a', 14, 0.04, 'ball', { emissive: '#ff7a10', emissiveIntensity: 0.6 });
      const lamp = k.group(() => { k.ball(glow('#ffe27a'), 0.22); k.ball(glow('#fff2c0', 0.3), 0.36); });
      const ray = k.arrow('#ffe48a', [1, 0, 0], [0, 0, 0], 0.04);
      const tag = k.text('হরমোন', 0.22, [0, 0, 0.3], '#ffc890');
      let last = -1, cur: V3[] = pts(0); const Z = new Vector3(0, 0, 1);
      return (p) => {
        const phi = lerp(-1.2, 1.2, p);
        if (Math.abs(p - last) > 0.004) { last = p; cur = pts(phi); k.bend(stem, cur, 0.045); }
        const end = cur[cur.length - 1]!, th = phi * 0.85;
        tip.position.set(end[0], end[1], 0); tip.rotation.z = -th;
        const lx = Math.sin(phi) * 2.3, ly = 1.0 + Math.cos(phi) * 2.0;
        lamp.position.set(lx, ly, 0);
        const d = [end[0] - lx, end[1] - ly], L = Math.hypot(d[0]!, d[1]!);
        ray.position.set(lx, ly, 0.05); ray.quaternion.setFromAxisAngle(Z, Math.atan2(d[1]!, d[0]!) - Math.PI / 2); ray.set(L * 0.7);
        const side = phi > 0 ? -1 : 1, amt = Math.abs(phi) / 1.2;
        for (let i = 0; i < 14; i++) { const q = cur[1 + (i % 5)]!; aux.put(i, q[0] + side * 0.07, q[1] + (i / 14) * 0.1, 0.05, amt > 0.12 ? 0.7 + amt * 0.5 : 0); }
        aux.done();
        tag.visible = amt > 0.2; tag.position.set(cur[3]![0] + side * 0.55, cur[3]![1], 0.3);
      };
    },
  },

  'শিকড় কেন ছড়ায়': {
    ctl: 'মাটি কতটা শুকনো', ends: ['ভেজা', 'খটখটে'], start: 0.4,
    say: (p) => p < 0.3 ? 'ভেজা মাটিতে কাছেই পানি। শিকড় বেশি দূর না গিয়েই পানি পায়।'
      : p < 0.7 ? 'মাটি শুকাচ্ছে। শিকড় পানির খোঁজে চারদিকে আর নিচে ছড়াচ্ছে, ভেজা দিকে বেশি।'
      : 'খটখটে মাটিতে শিকড় অনেক দূর আর গভীরে যায়, যেখানে পানি পায় সেদিকেই বেশি বাড়ে।',
    goals: [
      { ask: 'শুকনো মাটিতে শিকড় কত দূর ছড়ায়, দেখো।', at: [0.8, 1], yes: 'পানি যত দূরে, শিকড় তত দূরে আর গভীরে ছড়ায়।' },
      { ask: 'এবার এমন মাটি দাও, যেখানে শিকড়ের বেশি ছড়াতে হয় না।', at: [0, 0.15], yes: 'পানি কাছে থাকলে বেশি শিকড় বানানোর দরকার পড়ে না।' },
    ],
    build(k) {
      const top = 1.45, s = soil(k, 3.6, top, 0.7), z = s.front;
      const wet = k.ball(mat('#3a2a1a', { transparent: true, opacity: 0.7 }), 0.45, [1.35, 0.45, z - 0.2]); wet.scale.set(1, 0.6, 0.3);
      const dropsW = k.swarm(WATER, 10, 0.045, 'ball', { emissive: '#1f6fae', emissiveIntensity: 0.4 });
      const cracks = [-1.2, -0.5, 0.6].map((x) => k.box('#3d2a18', 0.03, 0.25, 0.02, [x, top - 0.12, z], [0, 0, 0.3]));
      k.rod(LEAF_D, 0.04, 0.8, [0, top + 0.4, z - 0.15]);
      for (let i = 0; i < 4; i++) leaf(k, LEAF, 0.45, [0, top + 0.35 + i * 0.15, z - 0.12], [0, 0, (i % 2 ? 1 : -1) * 1]);
      const roots = (dir: number) => k.group(() => {
        for (let i = 0; i < 4; i++) { const a = 0.25 + i * 0.32, L = 1 - i * 0.12; k.tube('#ead9b2', [[0, 0, 0], [dir * Math.sin(a) * L * 0.4, -Math.cos(a) * L * 0.35, 0], [dir * Math.sin(a) * L, -Math.cos(a) * L * 0.9, 0]], 0.022 - i * 0.003); }
      }, [0, top, z]);
      const L = roots(-1), R = roots(1);
      const tap = k.taper('#ead9b2', 0.04, 0.008, 1, [0, top - 0.5, z]);
      k.text('পানি', 0.24, [1.35, 0.95, z + 0.1], '#bfe6ff');
      return (p, t) => {
        s.m.color.copy(mixc('#4a3220', '#b8935e', p));
        const sx = lerp(0.45, 1.45, p), sy = lerp(0.35, 1.1, p);
        L.scale.set(sx, sy, 1); R.scale.set(sx * lerp(1.15, 1.35, p), sy * 0.9, 1);
        tap.scale.y = lerp(0.4, 1.25, p); tap.position.y = top - tap.scale.y / 2;
        cracks.forEach((c) => { c.visible = p > 0.65; });
        wet.visible = true;
        for (let i = 0; i < 10; i++) dropsW.put(i, 1.35 + Math.sin(i * 2.3) * 0.32, 0.45 + Math.cos(i * 1.7) * 0.18, z + 0.02, 0.8 + Math.sin(t * 2 + i) * 0.1);
        dropsW.done();
      };
    },
  },
};
export default scenes;
