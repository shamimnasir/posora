/** অ্যাসিড, ক্ষার ও লবণ: ions in water, indicator colours, the pH scale and everyday acids and bases. */
import { type CategoryScenes, clamp, lerp, ramp, step, num, mat, metal, glass, glow, mixc, TAU } from './kit';
import type { V3, Kit } from './kit';
import { hr, beaker, bubbles, molecule, CPK } from './chemistry-parts';

/** Universal indicator colour for a pH from 0 to 14. */
const UI = ['#d7262b', '#e53a2c', '#ef5a2a', '#f47c2a', '#f8a22b', '#f6c92e', '#d9dc3a', '#5cb848', '#2e9f6b', '#1f8f9a', '#2f6fbf', '#3a4fb0', '#4b3a9c', '#5a2d8a', '#5e2475'];
export const uiColor = (pH: number) => { const i = clamp(pH, 0, 14), a = Math.floor(Math.min(13.999, i)); return mixc(UI[a]!, UI[a + 1]!, i - a); };

/** A paper strip hanging into a beaker; colour() changes the wet part. */
function strip(k: Kit, pos: V3, dry: string, dip = 0.55) {
  const top = k.box(dry, 0.24, 1.05 - dip, 0.012, [pos[0], pos[1] + dip + (1.05 - dip) / 2, pos[2]]);
  const wetM = mat(dry); const wet = k.box(wetM, 0.24, dip, 0.012, [pos[0], pos[1] + dip / 2, pos[2]]);
  void top; void wet;
  return (c: string | ReturnType<typeof mixc>) => { wetM.color.set(c as string); };
}

/** A small pH readout tile. */
function meter(k: Kit, pos: V3) { return k.tile('', 1.15, 0.5, pos, '#1d2433', '#9dffcb'); }

const scenes: CategoryScenes = {
  'অ্যাসিড': {
    ctl: 'কতটা লেবুর রস মেশালে', ends: ['একটুও না', 'অনেক'], start: 0,
    say: (p) => p < 0.08 ? 'শুধু পানি। নীল লিটমাস কাগজ নীলই আছে।'
      : p < 0.35 ? 'লেবুর রস গুলে পানিতে হাইড্রোজেন আয়ন (H+) ছড়াচ্ছে। এগুলোই অ্যাসিডের আসল পরিচয়।'
      : p < 0.8 ? 'হাইড্রোজেন আয়ন বাড়ছে, নীল লিটমাস লাল হয়ে গেছে! পানিটা এখন টক।'
      : 'অনেক হাইড্রোজেন আয়ন, pH প্রায় ২। ব্যাটারির অ্যাসিডে এর চেয়েও বহুগুণ বেশি থাকে, ওটা ছোঁয়াও বিপদ।',
    goals: [
      { ask: 'নীল লিটমাস কাগজটা লাল করে দাও।', at: [0.35, 1], yes: 'অ্যাসিড নীল লিটমাসকে লাল করে। এটাই অ্যাসিড চেনার সহজ উপায়।' },
      { ask: 'পানিটা সবচেয়ে টক করো।', at: [0.85, 1], yes: 'যত বেশি হাইড্রোজেন আয়ন, অ্যাসিড তত শক্তিশালী, pH তত কম।' },
    ],
    build(k) {
      k.box('#4a5570', 3.4, 0.1, 1.4, [0, -0.05, 0]);
      const b = beaker(k, { r: 0.85, h: 1.6, pos: [-0.3, 0, 0], liquid: '#d6ecfa', level: 0.7, opacity: 0.3 });
      const ions = k.swarm('#ff5a5a', 36, 0.07, 'ball', { emissive: '#ff2a2a', emissiveIntensity: 0.35 });
      const wet = strip(k, [0.25, 0.3, 0.25], '#3f78d8');
      const lemon = k.group(() => { const l = k.ball(mat('#f4d03f'), 0.32, [0, 0, 0]); l.scale.set(1.3, 1, 1); k.ball('#f9e79f', 0.27, [0.18, 0, 0.12]); }, [-0.3, 2.15, 0]);
      const drop = k.ball(mat('#f9e79f', { transparent: true, opacity: 0.9 }), 0.06, [-0.3, 1.7, 0]);
      const m = meter(k, [1.55, 1.4, 0]);
      k.text('H+', 0.26, [1.55, 0.75, 0], '#ff9a9a');
      return {
        update(p, t) {
          const n = Math.round(36 * p);
          for (let i = 0; i < 36; i++) { const a = hr(i) * TAU + t * 0.3 * (hr(i, 2) - 0.5), r = Math.sqrt(hr(i, 1)) * 0.72; ions.put(i, -0.3 + Math.cos(a) * r, 0.12 + hr(i, 3) * 0.95 + Math.sin(t * 2 + i) * 0.03, Math.sin(a) * r, i < n ? 1 : 0); }
          ions.done();
          wet(mixc('#3f78d8', '#d93a3a', ramp(p, 0.12, 0.35)).getStyle());
          const u = (t * 1.2) % 1; drop.position.y = 1.85 - u * 0.75; drop.visible = p > 0.02; lemon.rotation.z = 0.2 + Math.sin(t * 2) * 0.05 * (p > 0.02 ? 1 : 0);
          b.set(0.7 + p * 0.06); m.set(`pH ${num(7 - 5 * Math.sqrt(p), 1)}`);
        },
      };
    },
  },

  'ক্ষার': {
    ctl: 'কতটা সাবান গুললে', ends: ['একটুও না', 'অনেক'], start: 0,
    say: (p) => p < 0.08 ? 'শুধু পানি। লাল লিটমাস কাগজ লালই আছে।'
      : p < 0.35 ? 'সাবান গুলছে আর পানিতে হাইড্রক্সাইড আয়ন (OH-) ছড়াচ্ছে। এগুলোই ক্ষারের পরিচয়।'
      : p < 0.8 ? 'লাল লিটমাস নীল হয়ে গেছে! সাবান-পানি এখন ক্ষারীয়, হাতে পিচ্ছিল লাগে।'
      : 'সাবান-পানির pH প্রায় ১০, মৃদু ক্ষার। কস্টিক সোডার মতো কড়া ক্ষার ত্বক পুড়িয়ে দিতে পারে।',
    goals: [
      { ask: 'লাল লিটমাস কাগজটা নীল করে দাও।', at: [0.35, 1], yes: 'ক্ষার লাল লিটমাসকে নীল করে, অ্যাসিডের ঠিক উল্টো।' },
    ],
    build(k) {
      k.box('#4a5570', 3.4, 0.1, 1.4, [0, -0.05, 0]);
      const b = beaker(k, { r: 0.85, h: 1.6, pos: [-0.3, 0, 0], liquid: '#e7f1f7', level: 0.7, opacity: 0.3 });
      const ions = k.swarm('#4f8cff', 36, 0.07, 'ball', { emissive: '#2a5aff', emissiveIntensity: 0.35 });
      const wet = strip(k, [0.25, 0.3, 0.25], '#d93a3a');
      const soap = k.box(mat('#f3a6c8', { roughness: 0.4 }), 0.7, 0.28, 0.4, [-0.3, 0.16, 0]);
      const foam = k.swarm('#ffffff', 30, 0.08, 'ball', { roughness: 0.9 });
      const m = meter(k, [1.55, 1.4, 0]);
      k.text('OH-', 0.26, [1.55, 0.75, 0], '#9fc0ff');
      return {
        update(p, t) {
          const n = Math.round(36 * p);
          for (let i = 0; i < 36; i++) { const a = hr(i) * TAU + t * 0.3 * (hr(i, 2) - 0.5), r = Math.sqrt(hr(i, 1)) * 0.72; ions.put(i, -0.3 + Math.cos(a) * r, 0.4 + hr(i, 3) * 0.7 + Math.sin(t * 2 + i) * 0.03, Math.sin(a) * r, i < n ? 1 : 0); }
          ions.done();
          const s = 1 - p * 0.7; soap.scale.set(s, s, s); soap.position.y = 0.02 + 0.14 * s;
          for (let i = 0; i < 30; i++) { const a = hr(i, 5) * TAU, r = Math.sqrt(hr(i, 6)) * 0.75; foam.put(i, -0.3 + Math.cos(a) * r, 1.15 + hr(i, 7) * 0.12 + Math.sin(t * 2 + i) * 0.02, Math.sin(a) * r, i < 30 * ramp(p, 0.1, 0.8) ? 1 : 0); }
          foam.done();
          wet(mixc('#d93a3a', '#3f78d8', ramp(p, 0.12, 0.35)).getStyle());
          b.set(0.7); m.set(`pH ${num(7 + 3 * Math.sqrt(p), 1)}`);
        },
      };
    },
  },

  'লবণ': {
    ctl: 'বিক্রিয়া কতদূর এগোল', ends: ['শুরু', 'শেষ'], start: 0,
    say: (p) => p < 0.25 ? 'বাঁয়ে হাইড্রোক্লোরিক অ্যাসিড (H+ আর Cl-), ডানে সোডিয়াম হাইড্রক্সাইড ক্ষার (Na+ আর OH-)।'
      : p < 0.55 ? 'দুটো মেশানো হচ্ছে। আয়নগুলো ঘুরে বেড়াচ্ছে নতুন সঙ্গীর খোঁজে।'
      : p < 0.8 ? 'H+ আর OH- জুড়ে পানির অণু! পড়ে থাকল Na+ আর Cl-, অর্থাৎ লবণ গোলা পানি।'
      : 'পানি শুকিয়ে গেলে Na+ আর Cl- সাজিয়ে বসে খাবার লবণের কেলাস। অ্যাসিড + ক্ষার = লবণ + পানি।',
    goals: [
      { ask: 'অ্যাসিড আর ক্ষার থেকে লবণের দানা বানাও।', at: [0.85, 1], yes: 'অ্যাসিড আর ক্ষার একে অপরকে প্রশমিত করে লবণ আর পানি বানায়।' },
      { ask: 'যখন নতুন পানির অণু তৈরি হয়েছে, সেখানে থামো।', at: [0.58, 0.8], yes: 'অ্যাসিডের H+ আর ক্ষারের OH- মিলেই পানির অণু হয়।' },
    ],
    build(k) {
      k.box('#4a5570', 3.8, 0.1, 1.4, [0, -0.05, 0]);
      const L = beaker(k, { r: 0.5, h: 0.9, pos: [-1.35, 0, 0], liquid: '#ffd6d6', level: 0.7, opacity: 0.3 });
      const R = beaker(k, { r: 0.5, h: 0.9, pos: [1.35, 0, 0], liquid: '#d6e4ff', level: 0.7, opacity: 0.3 });
      const C = beaker(k, { r: 0.7, h: 1.1, pos: [0, 0, 0], liquid: '#e7f1f7', level: 0, opacity: 0.3 });
      const N = 6;
      const H = Array.from({ length: N }, () => k.ball(mat('#ffffff', { emissive: '#ff6b6b', emissiveIntensity: 0.4 }), 0.07));
      const Cl = Array.from({ length: N }, () => k.ball(CPK.Cl!, 0.14));
      const Na = Array.from({ length: N }, () => k.ball('#a25fe0', 0.12));
      const OHo = Array.from({ length: N }, () => k.ball(CPK.O!, 0.1)), OHh = Array.from({ length: N }, () => k.ball('#ffffff', 0.065));
      const lab = k.text('', 0.26, [0, 1.75, 0]);
      k.text('অ্যাসিড', 0.24, [-1.35, 1.2, 0], '#ffb0b0'); k.text('ক্ষার', 0.24, [1.35, 1.2, 0], '#b0c8ff');
      const at = (o: { position: { set(x: number, y: number, z: number): void } }, a: V3, b: V3, u: number) => o.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u));
      return {
        update(p, t) {
          const pour = ramp(p, 0.2, 0.5), pair = ramp(p, 0.55, 0.72), dry = ramp(p, 0.8, 0.95);
          L.set(0.7 * (1 - pour)); R.set(0.7 * (1 - pour)); C.set((0.75 * pour) * (1 - dry * 0.97));
          for (let i = 0; i < N; i++) {
            const w = (s: number): V3 => [Math.sin(t * 1.3 + i * 2 + s) * 0.06, Math.cos(t * 1.1 + i + s) * 0.05, 0];
            const sideL: V3 = [-1.35 + (hr(i) - 0.5) * 0.6, 0.18 + hr(i, 1) * 0.45, (hr(i, 2) - 0.5) * 0.4], sideL2: V3 = [-1.35 + (hr(i, 3) - 0.5) * 0.6, 0.18 + hr(i, 4) * 0.45, (hr(i, 5) - 0.5) * 0.4];
            const sideR: V3 = [1.35 + (hr(i, 6) - 0.5) * 0.6, 0.18 + hr(i, 7) * 0.45, (hr(i, 8) - 0.5) * 0.4], sideR2: V3 = [1.35 + (hr(i, 9) - 0.5) * 0.6, 0.18 + hr(i, 10) * 0.45, (hr(i, 11) - 0.5) * 0.4];
            const mid = (s: number): V3 => [(hr(i, s) - 0.5) * 0.95, 0.2 + hr(i, s + 1) * 0.55, (hr(i, s + 2) - 0.5) * 0.6];
            const cx = (i % 3) * 0.24 - 0.24, cy = 0.13 + Math.floor(i / 3) * 0.24;
            const crys: [V3, V3] = [[cx - 0.06, cy, (i % 2) * 0.24 - 0.12], [cx + 0.06, cy, -((i % 2) * 0.24 - 0.12)]];
            const wl = w(0), wr = w(1);
            const clPos: V3 = pour < 1 ? [lerp(sideL2[0], mid(20)[0], pour), lerp(sideL2[1], mid(20)[1], pour), lerp(sideL2[2], mid(20)[2], pour)] : mid(20);
            const naPos: V3 = pour < 1 ? [lerp(sideR2[0], mid(30)[0], pour), lerp(sideR2[1], mid(30)[1], pour), lerp(sideR2[2], mid(30)[2], pour)] : mid(30);
            at(Cl[i]!, [clPos[0] + wl[0], clPos[1] + wl[1], clPos[2]], [crys[0][0], crys[0][1], crys[0][2]], dry);
            at(Na[i]!, [naPos[0] + wr[0], naPos[1] + wr[1], naPos[2]], [crys[1][0] + 0.06, crys[1][1], crys[1][2]], dry);
            const ohMid = mid(40), ohP: V3 = [lerp(sideR[0], ohMid[0], pour) + wr[1], lerp(sideR[1], ohMid[1], pour) + wr[0], lerp(sideR[2], ohMid[2], pour)];
            const hMid = mid(50), hP: V3 = [lerp(sideL[0], hMid[0], pour) + wl[1], lerp(sideL[1], hMid[1], pour), lerp(sideL[2], hMid[2], pour)];
            const ohY = ohP[1] + dry * 1.6;
            OHo[i]!.position.set(ohP[0], ohY, ohP[2]); OHh[i]!.position.set(ohP[0] - 0.1, ohY + 0.06, ohP[2]);
            at(H[i]!, hP, [ohP[0] + 0.1, ohY + 0.06, ohP[2]], pair);
            const gone = dry > 0.7; OHo[i]!.visible = OHh[i]!.visible = H[i]!.visible = !gone;
          }
          lab.set(p < 0.55 ? 'HCl + NaOH' : p < 0.8 ? 'NaCl + পানি' : 'লবণের দানা');
        },
      };
    },
  },

  'pH স্কেল': {
    ctl: 'pH', ends: ['০', '১৪'], start: 0.3,
    say: (p) => { const pH = p * 14; return pH < 3 ? 'কড়া অ্যাসিড। সর্বজনীন নির্দেশক টকটকে লাল।' : pH < 6.4 ? 'মৃদু অ্যাসিড, কমলা থেকে হলুদ। টক জিনিসগুলো এখানে।' : pH < 7.6 ? 'নিরপেক্ষ! না অ্যাসিড, না ক্ষার। নির্দেশক সবুজ।' : pH < 11 ? 'মৃদু ক্ষার, নীলচে রং। সাবান আর বেকিং সোডা এদিকে।' : 'কড়া ক্ষার, বেগুনি রং। চুনের পানি, কস্টিক সোডা। ছোঁয়া বিপজ্জনক।'; },
    goals: [
      { ask: 'খাঁটি পানির pH খুঁজে বের করো।', at: [0.46, 0.54], yes: 'খাঁটি পানির pH ৭, ঠিক মাঝখানে। একে বলে নিরপেক্ষ।' },
      { ask: 'লেবুর রস যেখানে, সেখানে যাও।', at: [0.1, 0.2], yes: 'লেবুর রসের pH প্রায় ২, বেশ অ্যাসিডীয়।' },
      { ask: 'সাবান-পানির জায়গাটা খোঁজো।', at: [0.64, 0.76], yes: 'সাবান-পানির pH প্রায় ৯ থেকে ১০, মৃদু ক্ষার।' },
    ],
    build(k) {
      const tiles = Array.from({ length: 15 }, (_, i) => k.tile(num(i), 0.22, 0.32, [-1.68 + i * 0.24, 0.5, 0.3], UI[i]!, i > 9 || i < 3 ? '#ffffff' : '#1d2433', 0.08));
      void tiles;
      const ptr = k.cone(glow('#ffffff'), 0.08, 0.18, [0, 0.82, 0.3], [Math.PI, 0, 0]);
      const b = beaker(k, { r: 0.55, h: 1.0, pos: [0, 1.0, -0.3], liquid: '#5cb848', level: 0.75, opacity: 0.75 });
      const name = k.text('', 0.28, [0, 2.35, 0]);
      const EX: [number, string][] = [[0.5, 'ব্যাটারির অ্যাসিড'], [2, 'লেবুর রস'], [3, 'ভিনেগার'], [4.5, 'টমেটো'], [6, 'দুধ'], [7, 'খাঁটি পানি'], [7.4, 'রক্ত'], [8.3, 'বেকিং সোডা'], [9.5, 'সাবান-পানি'], [12.4, 'চুনের পানি'], [13.5, 'কস্টিক সোডা']];
      return {
        update(p) {
          const pH = p * 14; ptr.position.x = -1.68 + pH * 0.24;
          b.color(uiColor(pH).getStyle());
          let best = EX[0]!; for (const e of EX) if (Math.abs(e[0] - pH) < Math.abs(best[0] - pH)) best = e;
          name.set(`pH ${num(pH, 1)}: ${Math.abs(best[0] - pH) < 0.8 ? best[1] : pH < 7 ? 'অ্যাসিড' : 'ক্ষার'}`);
        },
      };
    },
  },

  'লেবুর রস': {
    ctl: 'কত মিনিট লেবুর রসে ভিজল', ends: ['০', '১০'], start: 0,
    say: (p) => p < 0.1 ? 'কালচে পুরনো তামার পয়সা। বাঁয়ে লেবুর রস (pH প্রায় ২), ডানে শুধু পানি।'
      : p < 0.6 ? 'লেবুর সাইট্রিক অ্যাসিড পয়সার ওপরের কালো জারিত স্তর গলিয়ে দিচ্ছে।'
      : 'লেবুর রসের পয়সা ঝকঝকে তামা! পানির পয়সা আগের মতোই কালচে। কাজটা করেছে অ্যাসিড।',
    goals: [
      { ask: 'বাঁয়ের পয়সাগুলো ঝকঝকে করো।', at: [0.7, 1], yes: 'অ্যাসিড তামার ওপরের কালচে স্তর দ্রবীভূত করে, নিচের চকচকে তামা বেরিয়ে আসে।' },
    ],
    eye: 34,
    build(k) {
      k.box('#8c5a34', 3.8, 0.12, 1.6, [0, -0.06, 0]);
      const dish = (x: number, c: string) => { k.lathe(glass('#e8f4fb', 0.4), [[0, 0.01], [0.75, 0.01], [0.82, 0.22], [0.85, 0.24]], [x, 0, 0]); const l = k.rod(mat(c, { transparent: true, opacity: 0.55, depthWrite: false }), 0.76, 0.12, [x, 0.08, 0]); return l; };
      dish(-0.95, '#f6e27a'); dish(0.95, '#cfe8f7');
      const coinsL: ReturnType<typeof metal>[] = [];
      [[-0.2, 0], [0.2, 0.12], [0, -0.25]].forEach(([dx, dz]) => { const m = metal('#3a2a22', { roughness: 0.7 }); coinsL.push(m); k.rod(m, 0.2, 0.04, [-0.95 + dx!, 0.05, dz!]); });
      [[-0.2, 0], [0.2, 0.12], [0, -0.25]].forEach(([dx, dz]) => { k.rod(metal('#3a2a22', { roughness: 0.7 }), 0.2, 0.04, [0.95 + dx!, 0.05, dz!]); });
      const lemon = k.group(() => { const l = k.ball(mat('#f4d03f'), 0.25, [0, 0, 0]); l.scale.set(1, 0.6, 1); k.disc('#f9e79f', 0.22, [0, 0.16, 0]); }, [-1.75, 0.15, 0.5]);
      void lemon;
      k.text('লেবুর রস', 0.26, [-0.95, 0.75, 0], '#fff2a8'); k.text('পানি', 0.26, [0.95, 0.75, 0], '#cfe8f7');
      const clock = k.text('', 0.3, [0, 1.35, 0]);
      const fizz = bubbles(k, 14, 0.03);
      return {
        update(p, t) {
          const c = ramp(p, 0.05, 0.75);
          coinsL.forEach((m) => { m.color.copy(mixc('#3a2a22', '#d9783a', c)); m.roughness = lerp(0.7, 0.2, c); });
          fizz.run(t, 0.3 * (1 - c), -0.95, 0, 0.35, 0.3, 0.08, 0.15, 0.4);
          clock.set(`${num(Math.round(p * 10))} মিনিট`);
        },
      };
    },
  },

  'ভিনেগার': {
    ctl: 'কত ঘণ্টা ভিনেগারে', ends: ['০', '৪৮'], start: 0,
    say: (p) => p < 0.08 ? 'একটা কাঁচা ডিম ভিনেগারের গ্লাসে। ডিমের খোসা ক্যালসিয়াম কার্বনেট দিয়ে তৈরি।'
      : p < 0.6 ? 'খোসার গায়ে বুদবুদ! ভিনেগারের অ্যাসিটিক অ্যাসিড খোসা গলাচ্ছে, বেরোচ্ছে কার্বন-ডাই-অক্সাইড।'
      : 'দুই দিন পর খোসা পুরো গলে গেছে! থাকল শুধু পাতলা পর্দায় মোড়া নরম ডিম। কলের চুনের দাগও এভাবেই ওঠে।',
    goals: [
      { ask: 'ডিমের খোসা পুরোটা গলিয়ে দাও।', at: [0.8, 1], yes: 'অ্যাসিড ক্যালসিয়াম কার্বনেট গলায়। তাই ভিনেগার চুনের আস্তরণ পরিষ্কার করে।' },
      { ask: 'যখন সবচেয়ে বেশি বুদবুদ উঠছে, সেখানে থামো।', at: [0.1, 0.45], yes: 'শুরুতে খোসা অনেক, তাই বিক্রিয়া দ্রুত। খোসা কমলে বুদবুদও কমে।' },
    ],
    build(k) {
      k.box('#8c5a34', 3.2, 0.12, 1.4, [0, -0.06, 0]);
      const b = beaker(k, { r: 0.75, h: 1.8, pos: [-0.3, 0, 0], liquid: '#f7efd2', level: 0.8, opacity: 0.3 });
      const shellM = mat('#f1e3cf', { roughness: 0.6, transparent: true, opacity: 1 });
      const egg = k.group(() => { const y = k.ball(mat('#f2b134', { roughness: 0.3 }), 0.22, [0, 0, 0]); void y; }, [-0.3, 0.55, 0]);
      const membrane = k.ball(mat('#fff6e0', { transparent: true, opacity: 0.45, roughness: 0.1, depthWrite: false }), 0.42, [-0.3, 0.55, 0]); membrane.scale.set(1, 1.3, 1);
      const shell = k.ball(shellM, 0.43, [-0.3, 0.55, 0]); shell.scale.set(1, 1.3, 1);
      const bub = bubbles(k, 30, 0.045, '#ffffff', 0.9);
      const clock = k.text('', 0.3, [1.3, 1.6, 0]);
      const bar = k.bar('#f1e3cf', 0.35, 1.2, [1.3, 0, 0], 'খোসা');
      void egg;
      return {
        update(p, t) {
          const left = 1 - ramp(p, 0.04, 0.85);
          shellM.opacity = 0.15 + left * 0.85; shell.visible = left > 0.02; const s = 1 + (1 - left) * 0.12; membrane.scale.set(s, 1.3 * s, s);
          const rate = p < 0.03 ? 0 : clamp(left * 1.4);
          bub.run(t, rate, -0.3, 0, 0.35, 0.3, 0.6, 1.4, 0.5);
          bar.set(left); clock.set(`${num(Math.round(p * 48))} ঘণ্টা`); b.set(0.8);
        },
      };
    },
  },

  'সাবান': {
    ctl: 'কতটা সাবান দিলে', ends: ['একটুও না', 'অনেক'], start: 0, tap: 'ঝাঁকাও',
    say: (p) => p < 0.1 ? 'বোতলে পানি আর তেল। ঝাঁকালেও একটু পরে তেল আবার আলাদা হয়ে ভেসে ওঠে।'
      : p < 0.6 ? 'সাবানের অণুর একটা মাথা পানি ভালোবাসে, লেজ তেল ভালোবাসে। তেলের ফোঁটাগুলো ঘিরে ফেলছে।'
      : 'যথেষ্ট সাবানে তেল ছোট ছোট ফোঁটা হয়ে পানিতে ছড়িয়ে থাকে, ঘোলা হয়ে যায়। সাবান মৃদু ক্ষারও।',
    goals: [
      { ask: 'তেল আর পানি এমনভাবে মেশাও যেন আলাদা না হয়।', at: [0.6, 1], yes: 'সাবান তেল আর পানির মধ্যে সেতু বানায়, তাই তেলের ফোঁটা পানিতে ভেসে থাকে।' },
    ],
    build(k) {
      k.box('#4a5570', 3.4, 0.1, 1.4, [0, -0.05, 0]);
      const jar = k.group(() => { k.lathe(glass('#e8f4fb', 0.28), [[0, 0.01], [0.6, 0.01], [0.62, 0.05], [0.62, 1.7], [0.4, 1.85], [0.4, 2.0]]); k.rod('#e5484d', 0.43, 0.15, [0, 2.05, 0]); }, [-0.6, 0, 0]);
      const water = k.rod(mat('#7fc0ea', { transparent: true, opacity: 0.45, depthWrite: false }), 0.58, 1, [-0.6, 0.5, 0]);
      const oil = k.rod(mat('#f2c94c', { transparent: true, opacity: 0.8 }), 0.58, 0.35, [-0.6, 1.18, 0]);
      const drops = k.swarm('#f2c94c', 40, 0.06, 'ball', { roughness: 0.3 });
      const cloud = k.rod(mat('#f4f1e6', { transparent: true, opacity: 0, depthWrite: false }), 0.57, 1.3, [-0.6, 0.67, 0]);
      const mol = k.group(() => {
        k.ball(mat('#4f8cff', { emissive: '#2a5aff', emissiveIntensity: 0.3 }), 0.14, [0, 0, 0]);
        const pts: V3[] = []; for (let i = 0; i <= 8; i++) pts.push([0.14 + i * 0.1, (i % 2) * 0.06 - 0.03, 0]);
        k.tube('#f2c94c', pts, 0.03);
      }, [0.55, 1.7, 0.2]);
      k.text('পানির দিকে', 0.22, [0.55, 2.0, 0.2], '#9fc0ff'); k.text('তেলের দিকে', 0.22, [1.45, 1.42, 0.2], '#ffe08a');
      let shake = 0;
      void mol;
      return {
        update(p, t, dt) {
          shake = Math.max(0, shake - dt * 0.6);
          jar.rotation.z = Math.sin(t * 25) * 0.08 * ramp(shake, 0.7, 1);
          const stay = ramp(p, 0.15, 0.7), mixed = Math.max(ramp(shake, 0.4, 0.8), stay);
          oil.scale.y = Math.max(0.01, 1 - mixed); oil.position.y = 1.0 + 0.35 * (1 - mixed) / 2; oil.visible = mixed < 0.98;
          water.scale.y = 1; (cloud.material as { opacity: number }).opacity = stay * 0.55;
          const sz = lerp(1.1, 0.5, stay);
          for (let i = 0; i < 40; i++) { const a = hr(i) * TAU + t * 0.2, r = Math.sqrt(hr(i, 1)) * 0.5, y = lerp(1.1, 0.1 + hr(i, 2) * 1.05, mixed); drops.put(i, -0.6 + Math.cos(a) * r, y, Math.sin(a) * r, mixed > 0.05 ? sz * (0.7 + hr(i, 3) * 0.6) : 0); }
          drops.done();
        },
        poke() { shake = 1; },
      };
    },
  },

  'চুন': {
    ctl: 'জমিতে কতটা চুন দিলে', ends: ['একটুও না', 'অনেক বেশি'], start: 0,
    say: (p) => { const pH = 4.5 + 6 * p; return pH < 5.6 ? 'মাটি বেশি অ্যাসিডীয় (pH কম)। ধানের চারা হলদে আর দুর্বল।' : pH < 6.3 ? 'চুন (ক্ষার) মাটির অ্যাসিড প্রশমিত করছে। চারা সবুজ হচ্ছে।' : pH < 7.6 ? 'মাটির pH এখন ৬ থেকে ৭ এর ঘরে। চারা সবচেয়ে সতেজ!' : 'চুন বেশি হয়ে গেছে, মাটি ক্ষারীয়। গাছ আবার খাবার নিতে কষ্ট পাচ্ছে। মাপমতো দিতে হয়।'; },
    goals: [
      { ask: 'চারাগুলোকে সবচেয়ে সতেজ করো।', at: [0.32, 0.5], yes: 'চুন মাটির বাড়তি অ্যাসিড প্রশমিত করে pH ঠিক করে দেয়।' },
      { ask: 'অনেক বেশি চুন দিলে কী হয়, দেখো।', at: [0.85, 1], yes: 'বেশি চুনে মাটি ক্ষারীয় হয়ে যায়। তাই মাটি পরীক্ষা করে মাপমতো চুন দিতে হয়।' },
    ],
    build(k) {
      const soilM = mat('#6b4a2f', { roughness: 1 });
      k.box(soilM, 3.4, 0.3, 1.4, [0, -0.15, 0]);
      const lime = k.swarm('#f4f4ee', 60, 0.035, 'box');
      const leafMs: ReturnType<typeof mat>[] = [];
      const plants = Array.from({ length: 6 }, (_, i) => { const m = mat('#9bbf3a'); leafMs.push(m); return k.group(() => { for (let j = 0; j < 5; j++) { const l = k.taper(m, 0.03, 0.006, 0.9, [0, 0.45, 0]); l.rotation.z = (j - 2) * 0.22; l.rotation.y = j * 1.3; } }, [-1.3 + (i % 3) * 0.55, 0, i < 3 ? -0.3 : 0.3]); });
      const sack = k.group(() => { k.box('#e8dcc0', 0.5, 0.6, 0.35, [0, 0.3, 0]); }, [1.35, 0, 0]);
      k.text('চুন', 0.26, [1.35, 0.35, 0.2], '#1d2433', null);
      const m = meter(k, [1.35, 1.2, 0]);
      void sack;
      return {
        update(p) {
          const pH = 4.5 + 6 * p, health = clamp(1 - Math.abs(pH - 6.8) / 2.2);
          leafMs.forEach((mm) => mm.color.copy(mixc('#c9b23a', '#3fa43a', health)));
          plants.forEach((g, i) => { const s = 0.6 + health * 0.6; g.scale.set(1, s, 1); g.rotation.z = (1 - health) * 0.25 * (i % 2 ? 1 : -1); });
          const n = Math.round(60 * p); for (let i = 0; i < 60; i++) lime.put(i, -1.55 + hr(i) * 2.3, 0.02, (hr(i, 1) - 0.5) * 1.2, i < n ? 1 : 0);
          lime.done(); soilM.color.copy(mixc('#6b4a2f', '#8a7a64', p * 0.5)); m.set(`pH ${num(pH, 1)}`);
        },
      };
    },
  },

  'লিটমাস': {
    ctl: 'কোন তরলে ডোবালে', ends: ['লেবুর রস', 'চুনের পানি'], start: 0.5, steps: 5,
    say: (p) => ['লেবুর রস: নীল কাগজ লাল হলো, লাল কাগজ লালই। তাই এটা অ্যাসিড।', 'ভিনেগার: নীল কাগজ লাল। এটাও অ্যাসিড।', 'খাঁটি পানি: কোনো কাগজের রং বদলাল না। পানি নিরপেক্ষ।', 'সাবান-পানি: লাল কাগজ নীল হলো! এটা ক্ষার।', 'চুনের পানি: লাল কাগজ নীল। এটা কড়া ক্ষার।'][step(p, 5)]!,
    goals: [
      { ask: 'এমন তরল খোঁজো যা নীল কাগজকে লাল করে।', at: [0, 0.3], yes: 'নীল লিটমাস লাল হলে বুঝবে, তরলটা অ্যাসিড।' },
      { ask: 'এবার এমন তরল খোঁজো যা লাল কাগজকে নীল করে।', at: [0.7, 1], yes: 'লাল লিটমাস নীল হলে বুঝবে, তরলটা ক্ষার।' },
    ],
    build(k) {
      k.box('#4a5570', 3.6, 0.1, 1.4, [0, -0.05, 0]);
      const LQ = ['#f6e27a', '#f3ead2', '#d6ecfa', '#e9e4f4', '#f1f3ee'], NM = ['লেবুর রস', 'ভিনেগার', 'খাঁটি পানি', 'সাবান-পানি', 'চুনের পানি'];
      const b = beaker(k, { r: 0.8, h: 1.4, pos: [0, 0, 0], liquid: LQ[2]!, level: 0.65, opacity: 0.5 });
      const blue = strip(k, [-0.3, 0.3, 0.1], '#3f78d8'), red = strip(k, [0.3, 0.3, 0.1], '#d93a3a');
      k.text('নীল কাগজ', 0.22, [-0.75, 1.65, 0.1], '#9fc0ff'); k.text('লাল কাগজ', 0.22, [0.75, 1.65, 0.1], '#ffb0b0');
      const name = k.text('', 0.3, [0, 2.05, 0]);
      const shelf = LQ.map((c, i) => k.group(() => { k.rod(glass('#e8f4fb', 0.3), 0.14, 0.5, [0, 0.25, 0]); k.rod(mat(c), 0.12, 0.3, [0, 0.16, 0]); }, [[-1.75, -1.4, 1.2, 1.55, 1.9][i]!, 0, -0.3]));
      return {
        update(p) {
          const s = step(p, 5); b.color(LQ[s]!); name.set(NM[s]!);
          blue(s < 2 ? '#d93a3a' : '#3f78d8'); red(s > 2 ? '#3f78d8' : '#d93a3a');
          shelf.forEach((g, i) => { g.visible = i !== s; });
        },
      };
    },
  },

  'হলুদ-কাগজ পরীক্ষা': {
    ctl: 'কী দিয়ে ছবি আঁকা হলো', ends: ['ভিনেগার', 'চুনের পানি'], start: 0.45,
    say: (p) => { const pH = 3 + 9 * p; return pH < 6.5 ? 'হলুদ-কাগজে ভিনেগার দিয়ে আঁকা। অ্যাসিডে হলুদ রং বদলায় না, ছবি অদৃশ্য।' : pH < 8.3 ? 'প্রায় নিরপেক্ষ তরল। কাগজ হলুদই, ছবি দেখা যায় না।' : pH < 10 ? 'সাবান-পানির মতো ক্ষার! হলুদ রং লালচে-বাদামি হয়ে ছবি ফুটে উঠছে।' : 'চুনের পানির মতো কড়া ক্ষারে গাঢ় লালচে-বাদামি। গোপন ছবি পরিষ্কার দেখা যাচ্ছে!'; },
    goals: [
      { ask: 'লুকোনো ছবিটা ফুটিয়ে তোলো।', at: [0.7, 1], yes: 'হলুদের রং ক্ষারে লালচে-বাদামি হয়। হলুদ একটা প্রাকৃতিক নির্দেশক।' },
      { ask: 'অ্যাসিড দিয়ে আঁকলে কী হয়?', at: [0, 0.3], yes: 'অ্যাসিডে হলুদ হলুদই থাকে। তাই এই কাগজ ক্ষার চেনায়।' },
    ],
    eye: 20,
    build(k) {
      k.box('#4a5570', 3.6, 0.1, 1.4, [0, -0.05, 0]);
      const paper = k.box('#f2c230', 2.2, 1.7, 0.04, [-0.35, 1.05, 0]); void paper;
      const dots = k.swarm('#ffffff', 64, 0.07, 'ball');
      const P: [number, number][] = [];
      for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; P.push([Math.cos(a) * 0.62, Math.sin(a) * 0.62]); }
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) P.push([s * 0.24 + (i % 2) * 0.05, 0.2 + Math.floor(i / 2) * 0.07]);
      for (let i = 0; i < 13; i++) { const a = Math.PI * (1.15 + i / 12 * 0.7); P.push([Math.cos(a) * 0.38, Math.sin(a) * 0.38 + 0.02]); }
      const bottle = k.group(() => { k.rod(glass('#e8f4fb', 0.3), 0.18, 0.7, [0, 0.35, 0]); }, [1.45, 0, 0]);
      const liq = k.rod(mat('#f1f3ee', { transparent: true, opacity: 0.8 }), 0.16, 0.45, [1.45, 0.24, 0]);
      const brush = k.group(() => { k.rod('#8c5a34', 0.03, 0.8, [0, 0.4, 0]); k.cone('#3b2a1f', 0.05, 0.15, [0, -0.05, 0], [Math.PI, 0, 0]); }, [1.45, 0.9, 0]);
      const m = meter(k, [1.45, 2.0, 0]);
      void bottle; void brush;
      return {
        update(p) {
          const pH = 3 + 9 * p, red = ramp(pH, 7.8, 11);
          const c = mixc('#f2c230', '#8e2d12', red).getStyle();
          P.forEach(([x, y], i) => { dots.put(i, -0.35 + x, 1.05 + y, -0.038, 1); dots.tint(i, c); });
          for (let i = P.length; i < 64; i++) dots.put(i, 0, 0, 0, 0);
          dots.done(); (liq.material as { color: { copy(c: unknown): void } }).color.copy(mixc('#f3e6b8', '#eef0f4', p)); m.set(`pH ${num(pH, 1)}`);
        },
      };
    },
  },

  'অ্যান্টাসিড': {
    ctl: 'কয়টা অ্যান্টাসিড', ends: ['০', '৩'], start: 0, steps: 4,
    say: (p) => ['পেটে বাড়তি অ্যাসিড (pH প্রায় ১.৫), বুক জ্বালা করছে।', 'একটা অ্যান্টাসিড, একটা মৃদু ক্ষার। বাড়তি অ্যাসিডের কিছুটা প্রশমিত, অস্বস্তি কমছে।', 'বাড়তি অ্যাসিড প্রশমিত, pH প্রায় ৩.৫। আরাম! হজমের জন্য কিছু অ্যাসিড পেটে থাকেই।', 'আরও খেলে লাভ নেই, উল্টো ক্ষতি হতে পারে। ওষুধ খাবে শুধু বড়দের বা ডাক্তারের পরামর্শে।'][step(p, 4)]!,
    goals: [
      { ask: 'বুক জ্বালা কমাতে যতটুকু দরকার, ততটুকু দাও।', at: [0.6, 0.75], yes: 'অ্যান্টাসিড পেটের বাড়তি অ্যাসিড প্রশমিত করে। পুরোটা নয়, হজমে অ্যাসিড লাগে।' },
    ],
    build(k) {
      k.box('#4a5570', 3.6, 0.1, 1.4, [0, -0.05, 0]);
      const kid = k.person({ shirt: '#3fa48a' }, [-1.45, 0, 0], 0.3); kid.scale.setScalar(1.15);
      const stM = mat('#f4a3a8', { transparent: true, opacity: 0.4, roughness: 0.3, depthWrite: false });
      const st = k.ball(stM, 0.7, [0.45, 1.05, 0]); st.scale.set(1.3, 0.95, 0.75);
      const juiceM = mat('#e9505a', { transparent: true, opacity: 0.55, depthWrite: false });
      const juice = k.ball(juiceM, 0.6, [0.45, 0.85, 0]); juice.scale.set(1.25, 0.55, 0.65);
      k.tube(mat('#f4a3a8'), [[-0.25, 2.1, 0], [-0.35, 1.7, 0], [-0.4, 1.35, 0]], 0.1);
      const ions = k.swarm('#ff5a5a', 30, 0.06, 'ball', { emissive: '#ff2a2a', emissiveIntensity: 0.35 });
      const tabs = Array.from({ length: 3 }, (_, i) => k.rod('#ffffff', 0.12, 0.05, [0.2 + i * 0.25, 0.85, 0.3]));
      const fizz = bubbles(k, 16, 0.04, '#ffffff', 0.9);
      const m = meter(k, [1.65, 1.95, 0]);
      const flame = k.ball(glow('#ff5a2a', 0.55), 0.13, [-1.45, 0.95, 0.2]); flame.scale.set(1, 1.4, 0.4);
      return {
        update(p, t) {
          const n = step(p, 4), pH = [1.5, 2.5, 3.5, 4][n]!;
          kid.mood([-0.8, -0.2, 0.8, 0.3][n]!); flame.visible = n === 0; flame.scale.y = 1.4 + Math.sin(t * 9) * 0.2;
          for (let i = 0; i < 30; i++) ions.put(i, 0.45 + (hr(i) - 0.5) * 1.3, 0.65 + hr(i, 1) * 0.35 + Math.sin(t * 2 + i) * 0.02, (hr(i, 2) - 0.5) * 0.6, i < [30, 18, 9, 6][n]! ? 1 : 0);
          ions.done();
          tabs.forEach((tb, i) => { tb.visible = i < n; tb.scale.setScalar(Math.max(0.2, 1 - ((t * 0.3) % 1) * 0.5)); });
          fizz.run(t, n ? 0.4 + n * 0.2 : 0, 0.45, 0.3, 0.4, 0.05, 0.85, 1.2, 0.6);
          juiceM.color.copy(mixc('#e9505a', '#f2a07a', n / 3)); m.set(`pH ${num(pH, 1)}`);
        },
      };
    },
  },
};
export default scenes;
