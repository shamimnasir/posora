/**
 * পরিমাপের যন্ত্র: every instrument here reads the true value. The licensed
 * models are static, so where a needle, column or hand has to move it is
 * drawn, and the model stands beside it.
 */
import { type CategoryScenes, type V3, clamp, lerp, ramp, pick, num, bn, mat, metal, glass, glow } from './kit';
import { beaker, viewCircle } from './discovery-parts';
import { Matrix4 } from 'three';

const M = new Matrix4();
/** A flat instance matrix in the view circle's plane. */
const mk = (x: number, y: number, sx: number, sy: number) => { M.makeScale(sx, sy, 0.02); M.setPosition(x, y, 0); return M; };

const clock = (mins: number) => { const h = Math.floor(mins / 60) % 24, m = Math.round(mins % 60), h12 = h % 12 === 0 ? 12 : h % 12; return { h, m, h12, s: `${bn(String(h12))}:${bn(String(m).padStart(2, '0'))}` }; };
const partOfDay = (h: number) => h < 4 ? 'রাত' : h < 6 ? 'ভোর' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 18 ? 'বিকেল' : h < 20 ? 'সন্ধ্যা' : 'রাত';

const scenes: CategoryScenes = {
  'থার্মোমিটার': {
    ctl: 'পানি কত গরম', ends: ['বরফ-ঠান্ডা', 'ফুটন্ত'], start: 0.3,
    say: (p) => { const T = Math.round(p * 100); return T < 3 ? 'বরফ গলা পানি: ০ ডিগ্রি সেলসিয়াস। তরল একদম নিচে।' : T > 95 ? 'পানি ফুটছে: ১০০ ডিগ্রি সেলসিয়াস। গরমে তরল ফুলে নলের অনেক ওপরে উঠেছে।' : `পানি ${num(T)} ডিগ্রি। গরম হলে নলের তরল ফুলে ওঠে, দাগ পড়ে মাপ বলা যায়।`; },
    goals: [
      { ask: 'পানি ফুটিয়ে ফেলো। থার্মোমিটার কত দেখায়?', at: [0.955, 1], yes: 'সাগরপাড়ের চাপে পানি প্রায় ১০০ ডিগ্রিতে ফোটে।' },
      { ask: 'শরীরের মতো গরম পানি বানাও: প্রায় ৩৭ ডিগ্রি।', at: [0.345, 0.395], yes: 'সুস্থ মানুষের শরীর প্রায় ৩৭ ডিগ্রি। জ্বর মাপার থার্মোমিটার এর আশপাশটাই মাপে।' },
    ],
    build(k) {
      k.box('#6d7b93', 3.6, 0.08, 1.4, [0, 0.04, 0]);
      k.box('#3a3f4a', 1.2, 0.12, 1.0, [-0.5, 0.14, 0]);
      const fire = k.swarm('#ff8a2a', 10, 0.06, 'drop', { emissive: '#ff5a00', emissiveIntensity: 1 });
      const bk = beaker(k, 0.48, 0.9, [-0.5, 0.2, 0], '#7cc8ff'); bk.fill(0.7);
      const ice = [0, 1, 2].map((i) => k.box(mat('#eaf6ff', { transparent: true, opacity: 0.85 }), 0.16, 0.14, 0.16, [-0.7 + i * 0.2, 0.8, 0.1 * i]));
      const bub = k.swarm('#ffffff', 24, 0.035, 'ball', { transparent: true, opacity: 0.7 });
      const steam = k.swarm('#ffffff', 10, 0.08, 'ball', { transparent: true, opacity: 0.4 });
      const x0 = 0.45, y0 = 0.35, L = 1.9;
      k.box('#fdf6e3', 0.4, L + 0.3, 0.04, [x0 + 0.16, y0 + L / 2, -0.04]);
      k.rod(glass('#ffffff', 0.45), 0.035, L + 0.2, [x0, y0 + L / 2, 0]);
      k.ball(glow('#e5484d'), 0.07, [x0, y0 - 0.06, 0]);
      for (let d = 0; d <= 100; d += 10) { k.box('#1d2433', d % 50 ? 0.07 : 0.12, 0.012, 0.01, [x0 + 0.08 + (d % 50 ? 0 : 0.025), y0 + (d / 100) * L, 0]); if (d % 50 === 0) k.text(num(d), 0.22, [x0 + 0.62, y0 + (d / 100) * L, 0.05], '#ffe9a0'); }
      const col = k.rod(glow('#e5484d'), 0.018, 1, [x0, 0, 0.01]);
      k.model('thermometer', 0.6, [1.4, 0.1, 0.3], 0.6);
      const read = k.text('', 0.3, [0.45, 2.6, 0.1]);
      return (p, t) => {
        const T = p * 100, h = Math.max(0.02, (T / 100) * L);
        col.scale.y = h; col.position.y = y0 + h / 2;
        ice.forEach((c, i) => { c.visible = T < 15; c.scale.setScalar(Math.max(0.05, 1 - T / 15)); c.position.y = 0.8 + Math.sin(t * 2 + i) * 0.01; });
        const boil = ramp(T, 70, 100);
        for (let i = 0; i < 24; i++) { const u = (t * (0.5 + boil) + i / 24) % 1; bub.put(i, -0.5 + Math.sin(i * 2.3) * 0.32, 0.25 + u * 0.6, Math.cos(i * 1.7) * 0.3, boil > 0.05 ? boil * (0.6 + u * 0.6) : 0); } bub.done();
        for (let i = 0; i < 10; i++) { const u = (t * 0.4 + i / 10) % 1; steam.put(i, -0.5 + Math.sin(i * 3 + u * 3) * 0.2, 1.15 + u * 0.7, 0, ramp(T, 50, 100) * (1 - u) * 1.4); } steam.done();
        for (let i = 0; i < 10; i++) { const u = (t * 2 + i / 10) % 1; fire.put(i, -0.5 + Math.sin(i * 2.1) * 0.35, 0.22 + u * 0.1, 0.42, T > 20 ? (1 - u) * (0.4 + T / 100) : 0); } fire.done();
        read.set(`${num(Math.round(T))}° সেলসিয়াস`);
      };
    },
  },

  'দাঁড়িপাল্লা': {
    ctl: 'কয়টা বাটখারা', ends: ['একটাও না', 'ছয়টা'], start: 0, steps: 7,
    say: (p) => { const n = Math.min(6, Math.floor(p * 7)); return n < 5 ? `বাম পাল্লায় চালের ব্যাগ, ডানে ${num(n * 100)} গ্রাম। চাল ভারী, তাই বাম পাল্লা নিচে।` : n === 5 ? 'পাল্লা সমান! দুই দিকের ভর এক: চালের ভর ৫০০ গ্রাম।' : 'এবার বাটখারা ভারী, ডান পাল্লা নেমে গেছে। একটা সরাও।'; },
    goals: [
      { ask: 'পাল্লা সমান করো। চালের ভর কত?', at: [0.73, 0.84], yes: '১০০ গ্রামের ৫টা বাটখারা: চাল ৫০০ গ্রাম।' },
      { ask: 'বাটখারার দিক ভারী করে দেখো।', at: [0.88, 1], yes: 'যে দিক ভারী, সে দিক নামে। সমান হলেই মাপ ঠিক।' },
    ],
    build(k) {
      k.box('#6d7b93', 3.8, 0.08, 1.2, [0, 0.04, 0]);
      k.box('#5a3e28', 0.5, 0.08, 0.4, [0, 0.12, 0]); k.rod(metal('#c9a14a'), 0.04, 1.6, [0, 0.95, 0]);
      const beam = k.group(() => { k.box(metal('#c9a14a'), 2.6, 0.05, 0.06, [0, 0, 0]); k.cone(metal('#c9a14a'), 0.05, 0.25, [0, 0.15, 0.04]); }, [0, 1.75, 0]);
      const pans = [-1, 1].map((s) => k.group(() => { for (const a of [0, 2.1, 4.2]) k.tube('#8a8f99', [[0, 0, 0], [Math.cos(a) * 0.35, -0.6, Math.sin(a) * 0.35]], 0.008); k.lathe(metal('#c9a14a'), [[0.001, -0.66], [0.4, -0.62], [0.42, -0.58], [0.38, -0.6], [0.001, -0.64]]); }));
      const rice = k.group(() => { k.ball('#f1e6cf', 0.25, [0, 0.18, 0]).scale.set(1, 0.85, 0.9); k.rod('#d9c79a', 0.08, 0.1, [0, 0.42, 0]); });
      pans[0]!.add(rice); rice.position.y = -0.62;
      const wts = Array.from({ length: 6 }, (_, i) => { const w = k.group(() => { k.taper(metal('#b8913a'), 0.08, 0.11, 0.15, [0, 0.075, 0]); k.ball(metal('#b8913a'), 0.045, [0, 0.17, 0]); }); pans[1]!.add(w); w.position.set(-0.24 + (i % 3) * 0.24, -0.62 + Math.floor(i / 3) * 0.19, (i % 2) * 0.1 - 0.05); return w; });
      const ptr = k.text('', 0.28, [0, 2.4, 0]);
      let ang = 0.3;
      return (p, _t, dt) => {
        const n = Math.min(6, Math.floor(p * 7)), want = clamp((500 - n * 100) / 250, -1, 1) * 0.28;
        ang = dt ? ang + (want - ang) * Math.min(1, dt * 4) : want;
        beam.rotation.z = ang;
        pans.forEach((g, i) => { const s = i ? 1 : -1; g.position.set(s * 1.2 * Math.cos(ang), 1.75 + s * 1.2 * Math.sin(ang), 0); });
        wts.forEach((w, i) => { w.visible = i < n; });
        ptr.set(n === 5 ? 'সমান' : `${num(n * 100)} গ্রাম`);
      };
    },
  },

  'স্কেল': {
    ctl: 'পেনসিল কত লম্বা', ends: ['ছোট', 'লম্বা'], start: 0.3, eye: 58,
    say: (p) => { const L = 2 + 13 * p; return `পেনসিলটা ${num(L, 1)} সেন্টিমিটার, মানে ${num(L / 2.54, 1)} ইঞ্চি। শূন্যের দাগ থেকে মাপা শুরু করো।`; },
    goals: [
      { ask: 'পেনসিলটা ঠিক ১০ সেন্টিমিটার করো।', at: [0.59, 0.64], yes: 'ওপরের দাগে ১০ সেমি, নিচে প্রায় ৪ ইঞ্চি। এক জিনিস, দুই এককে মাপ।' },
      { ask: 'পেনসিল ছোট করে প্রায় ১ ইঞ্চি বানাও।', at: [0, 0.07], yes: '১ ইঞ্চি মানে ২.৫৪ সেন্টিমিটার।' },
    ],
    build(k) {
      const S = 0.22, x0 = -1.65;
      k.box('#f0d27a', 16 * S + 0.1, 0.06, 0.7, [x0 + 8 * S, 0.03, 0]);
      const tk = k.swarm('#1d2433', 151, 0.5, 'box'), ti = k.swarm('#7a2a2a', 25, 0.5, 'box');
      for (let mm = 0; mm <= 150; mm++) { const big = mm % 10 === 0, mid = mm % 5 === 0, d = big ? 0.16 : mid ? 0.11 : 0.06; M.makeScale(0.007, 0.01, d); M.setPosition(x0 + (mm / 10) * S, 0.065, -0.35 + d / 2); tk.mesh.setMatrixAt(mm, M); if (big && mm % 20 === 0) k.text(num(mm / 10), 0.22, [x0 + (mm / 10) * S, 0.12, -0.08], '#1d2433', null); }
      for (let q = 0; q <= 24; q++) { const inch = q % 4 === 0, d = inch ? 0.14 : 0.06; M.makeScale(0.007, 0.01, d); M.setPosition(x0 + (q / 4) * 2.54 * S, 0.065, 0.35 - d / 2); ti.mesh.setMatrixAt(q, M); if (inch && q > 0) k.text(num(q / 4), 0.22, [x0 + (q / 4) * 2.54 * S, 0.12, 0.12], '#7a2a2a', null); }
      tk.done(); ti.done();
      const pen = k.group(undefined, [x0, 0.2, 0]);
      k.at = pen;
      const body = k.box('#ffb02e', 1, 0.14, 0.14, [0, 0, 0]);
      const wood = k.cone('#e9c89a', 0.08, 0.2, [0, 0, 0], [0, 0, -Math.PI / 2]);
      const lead = k.cone('#2b2f3a', 0.03, 0.07, [0, 0, 0], [0, 0, -Math.PI / 2]);
      const cap = k.box('#e57ad0', 0.12, 0.15, 0.15, [-0.06, 0, 0]);
      k.at = k.root;
      void cap;
      const shav = k.swarm('#e9c89a', 12, 0.04, 'box');
      const cm = k.text('', 0.3, [0, 0.6, -0.6], '#ffe9a0'), inch = k.text('', 0.28, [0, 0.45, 0.75], '#ffc0ae');
      return (p, t) => {
        const L = (2 + 13 * p) * S, bodyL = L - 0.2;
        body.scale.x = bodyL; body.position.x = bodyL / 2;
        wood.position.x = bodyL + 0.1; lead.position.x = L - 0.035;
        for (let i = 0; i < 12; i++) { const u = (t * 0.6 + i / 12) % 1; shav.put(i, x0 + L + 0.3 + i * 0.03, 0.4 - u * 0.3, 0.3 + Math.sin(i) * 0.1, 0.7); } shav.done();
        cm.set(`${num(2 + 13 * p, 1)} সেমি`); cm.position.x = x0 + L / 2; inch.set(`${num((2 + 13 * p) / 2.54, 1)} ইঞ্চি`); inch.position.x = x0 + L / 2;
      };
    },
  },

  'মাইক্রোস্কোপ': {
    ctl: 'কত গুণ বড় করে দেখছ', ends: ['৪০ গুণ', '১০০০ গুণ'], start: 0, steps: 4,
    say: (p) => pick(p, [
      '৪০ গুণ: পেঁয়াজের পাতলা খোসায় ইটের মতো সাজানো অনেক ছোট ঘর। এগুলোই কোষ।',
      '১০০ গুণ: কোষগুলো বড় দেখাচ্ছে, প্রতিটার চারপাশে শক্ত দেয়াল।',
      '৪০০ গুণ: প্রতিটা কোষের ভেতরে গোল একটা দানা: নিউক্লিয়াস, কোষের নিয়ন্ত্রণকেন্দ্র।',
      '১০০০ গুণ: অল্প কয়েকটা কোষেই পুরো দৃশ্য ভরে গেছে। দেয়াল আর নিউক্লিয়াস খুব স্পষ্ট।',
    ]),
    goals: [
      { ask: 'কোষের ভেতরের নিউক্লিয়াস স্পষ্ট দেখো।', at: [0.55, 0.7], yes: 'আয়োডিন রঙে নিউক্লিয়াস গাঢ় দেখায়। ৪০০ গুণেই পরিষ্কার।' },
      { ask: 'সবচেয়ে বেশি বড় করো।', at: [0.95, 1], yes: 'যত বেশি বড়, তত কম জিনিস একসঙ্গে দেখা যায়।' },
    ],
    build(k) {
      k.box('#6d7b93', 4.0, 0.08, 1.4, [0, 0.04, 0]);
      k.model('microscope', 1.9, [-1.3, 0.08, 0], 0.5);
      const view = viewCircle(k, 0.95, [0.85, 1.25, 0], '#9a7440');
      const cells = k.swarm('#fbf1cc', 320, 0.5, 'box', { roughness: 0.8 });
      const nuc = k.swarm('#a8743a', 320, 0.5, 'ball');
      view.add(cells.mesh); view.add(nuc.mesh); cells.mesh.position.z = 0.02; nuc.mesh.position.z = 0.05;
      const ring = k.ring('#2b2f3a', 1.02, 0.1, [0.85, 1.25, 0.04], [0, 0, 0]);
      void ring;
      const mag = k.text('', 0.3, [0.85, 2.45, 0]);
      const MG = [40, 100, 400, 1000];
      return (p) => {
        const i = Math.round(p * 3), m = MG[i]!, cw = [0.16, 0.3, 0.5, 0.8][i]!, ch = cw * 0.4;
        let n = 0;
        for (let r = -16; r <= 16 && n < 320; r++) for (let c = -16; c <= 16 && n < 320; c++) {
          const x = c * cw + (r % 2 ? cw / 2 : 0), y = r * ch;
          const sx = cw * 0.92, sy = ch * 0.84, inside = Math.hypot(Math.abs(x) + sx / 2, Math.abs(y) + sy / 2) < 0.92;
          if (!inside) continue;
          cells.mesh.setMatrixAt(n, mk(x, y, inside ? sx : 0.0001, inside ? sy : 0.0001));
          const ns = i >= 2 ? ch * 0.36 : i === 1 ? ch * 0.2 : 0.0001;
          nuc.mesh.setMatrixAt(n, mk(inside ? x + sx * 0.18 : 0, inside ? y : 0, inside ? ns : 0.0001, inside ? ns : 0.0001));
          n++;
        }
        for (; n < 320; n++) { cells.mesh.setMatrixAt(n, mk(0, 0, 0.0001, 0.0001)); nuc.mesh.setMatrixAt(n, mk(0, 0, 0.0001, 0.0001)); }
        cells.done(); nuc.done();
        mag.set(`${num(m)} গুণ`);
      };
    },
  },

  'দূরবীন': {
    ctl: 'লেন্স কত চওড়া', ends: ['চোখের মণি', 'বড় টেলিস্কোপ'], start: 0,
    say: (p) => { const D = 7 * Math.pow(200 / 7, p); return D < 15 ? 'খালি চোখের মণি মাত্র ৭ মিলিমিটার। অল্প আলো ঢোকে, তাই উজ্জ্বল তারাই শুধু দেখা যায়।' : D < 90 ? `${num(Math.round(D))} মিলিমিটার লেন্স, বাইনোকুলারের মতো। বেশি আলো জমে, তাই অনেক ঝাপসা তারাও দেখা দিল।` : `${num(Math.round(D))} মিলিমিটারের টেলিস্কোপ! চোখের চেয়ে শত গুণ বেশি আলো ধরে। আকাশ ভর্তি তারা।`; },
    goals: [
      { ask: 'বাইনোকুলারের সমান লেন্স বসাও: প্রায় ৫০ মিলিমিটার।', at: [0.52, 0.65], yes: 'লেন্স চওড়া হলে বেশি আলো ধরে, তাই ঝাপসা তারাও চোখে পড়ে।' },
      { ask: 'সবচেয়ে বেশি তারা দেখো।', at: [0.95, 1], yes: 'লেন্স দ্বিগুণ চওড়া হলে আলো ধরে চার গুণ। দূরবীনের আসল কাজ আলো জমানো।' },
    ],
    build(k) {
      k.box('#0b1226', 3.6, 2.2, 0.05, [0.3, 1.45, -0.4]);
      const N = 160, st = k.swarm('#ffffff', N, 0.03, 'ball', { emissive: '#ffffff', emissiveIntensity: 1 });
      const mags: number[] = [], P: [number, number][] = [];
      for (let i = 0; i < N; i++) { const h = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1, g = Math.abs(Math.sin(i * 78.233) * 12345.6) % 1, f = Math.abs(Math.sin(i * 39.34) * 9876.5) % 1; mags.push(i < 8 ? 1 + i * 0.6 : 5 + 9 * Math.pow(f, 0.6)); P.push([-1.4 + h * 3.4, 0.45 + g * 2.0]); }
      const tube = k.group(undefined, [-1.4, 0.4, 0.4]);
      k.at = tube;
      const body = k.rod('#c9d3e6', 1, 0.9, [0, 0, 0], [0, 0, -Math.PI / 2 + 0.5]);
      const lens = k.disc(glass('#9fd6ff', 0.7), 1, [0.39, 0.22, 0], [0, 0, -0.5 - Math.PI / 2]);
      k.at = k.root;
      void lens;
      const eye = k.group(() => { k.ball('#ffffff', 0.2).scale.set(1.4, 0.8, 0.5); k.ball('#3a2a1e', 0.09, [0, 0, 0.08]); }, [-1.4, 0.45, 0.5]);
      k.model('polyBinoculars', 0.5, [1.85, 0.1, 0.4], -0.4);
      const tag = k.text('', 0.26, [-1.0, 0.1, 0.8]);
      return (p, t) => {
        const D = 7 * Math.pow(200 / 7, p), lim = 2 + 5 * Math.log10(D);
        for (let i = 0; i < N; i++) { const m = mags[i]!, seen = m <= lim, b = clamp((lim - m) / 2.5 + 0.35); st.put(i, P[i]![0], P[i]![1], -0.36, seen ? (0.5 + b * 0.9) * (1 + 0.08 * Math.sin(t * 3 + i)) * (m < 3 ? 1.8 : 1) : 0); }
        st.done();
        const r = 0.05 + 0.25 * Math.log10(D / 7) / Math.log10(200 / 7);
        tube.visible = D > 9; body.scale.set(r, 1, r); tube.children[1]!.scale.setScalar(r);
        eye.visible = D <= 9;
        tag.set(`${num(Math.round(D))} মিমি`);
      };
    },
  },

  'কম্পাস': {
    ctl: 'কম্পাস কতটা ঘোরালে', ends: ['০°', '৩৬০°'], start: 0.3, eye: 50,
    say: (p) => { const a = Math.round(p * 360); return a < 15 || a > 345 ? 'ডায়ালের উ আর কাঁটা মিলেছে। এখন ডায়ালের সব দিক ঠিক ঠিক দেখাচ্ছে।' : `কম্পাস ${num(a)}° ঘোরালে, কিন্তু চুম্বক কাঁটা নড়েনি! পৃথিবীর চুম্বক তাকে উত্তরে টানে।`; },
    goals: [
      { ask: 'ঘুরিয়ে ডায়ালের উ লেখাটা কাঁটার নিচে আনো।', at: [0.95, 1], yes: 'এবার ডায়াল পড়ো: পু-তে পূর্ব, দ-তে দক্ষিণ। একে বলে কম্পাস মেলানো।' },
      { ask: 'কম্পাস অর্ধেক ঘোরাও। কাঁটা কি ঘুরল?', at: [0.45, 0.55], yes: 'না! কম্পাস যেভাবেই ধরো, লাল কাঁটা উত্তরেই থাকে।' },
    ],
    build(k) {
      k.box('#5f8a4a', 2.8, 0.06, 2.6, [0, 0.03, 0]);
      k.text('উত্তর', 0.26, [0, 0.25, -1.3], '#ffd9d0');
      const body = k.group(() => {
        k.rod(metal('#c9a14a'), 1.05, 0.12, [0, 0.12, 0]);
        k.rod('#fdf6e3', 0.95, 0.02, [0, 0.19, 0]);
        for (let d = 0; d < 360; d += 10) { const a = (d * Math.PI) / 180; k.box('#1d2433', 0.02, 0.01, d % 90 ? 0.06 : 0.14, [Math.sin(a) * 0.86, 0.205, -Math.cos(a) * 0.86], [0, -a, 0]); }
        k.shape('#3f8fd0', [[-0.12, 1.05], [0, 1.4], [0.12, 1.05]], 0.06, [0, 0.12, 0], [-Math.PI / 2, 0, 0]);
      }, [0, 0.06, 0]);
      const L = ['উ', 'পু', 'দ', 'প'].map((w, i) => { const a = (i * Math.PI) / 2, t = k.tile(w, 0.34, 0.34, [Math.sin(a) * 0.6, 0.3, -Math.cos(a) * 0.6], i === 0 ? '#ff9a9a' : '#cfe6ff', '#1d2433', 0.02); t.rotation.x = -Math.PI / 2; body.add(t); return t; });
      void L;
      const needle = k.group(() => { k.cone(glow('#e5484d'), 0.08, 0.75, [0, 0, -0.37], [-Math.PI / 2, 0, 0]); k.cone(glow('#e6ecf7'), 0.08, 0.75, [0, 0, 0.37], [Math.PI / 2, 0, 0]); k.rod(metal('#5a5f6a'), 0.05, 0.05); }, [0, 0.36, 0]);
      k.ring(glass('#ffffff', 0.25), 1.0, 0.02, [0, 0.4, 0]);
      const ang = k.text('', 0.28, [1.15, 0.3, 1.0]);
      return (p, t) => {
        const a = p * Math.PI * 2;
        body.rotation.y = -a; needle.rotation.y = Math.sin(t * 2.5) * 0.03 * Math.exp(-((t * 0.5) % 4));
        ang.set(`${num(Math.round(p * 360))}°`);
      };
    },
  },

  'ঘড়ি': {
    ctl: 'দিনের কোন সময়', ends: ['রাত ১২টা', 'রাত ১২টা'], start: 0.4, steps: 48,
    say: (p) => { const c = clock(Math.min(47, Math.floor(p * 48)) * 30); return `${partOfDay(c.h)} ${c.s}। ঘণ্টার কাঁটা ছোট, মিনিটের কাঁটা বড়। ${c.m === 30 ? 'সাড়ে: বড় কাঁটা ৬-এ, ছোটটা দুই সংখ্যার মাঝে।' : 'বড় কাঁটা ১২-তে, মানে কাঁটায় কাঁটায়।'}`; },
    goals: [
      { ask: 'ঘড়িতে সাড়ে তিনটা বাজাও।', at: [0.148, 0.165], yes: 'বড় কাঁটা ৬-এ, ছোট কাঁটা ৩ আর ৪ এর ঠিক মাঝখানে।' },
      { ask: 'দুপুর ১২টা বাজাও।', at: [0.5, 0.52], yes: 'দুই কাঁটাই ১২-তে, একটার ওপর আরেকটা।' },
    ],
    build(k) {
      const face = k.group(undefined, [-0.5, 1.3, 0]);
      k.at = face;
      k.rod(metal('#c9a14a'), 1.05, 0.12, [0, 0, -0.06], [Math.PI / 2, 0, 0]);
      k.disc('#fdf6e3', 0.98, [0, 0, 0.01], [0, 0, 0]);
      for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, big = i % 5 === 0; k.box('#1d2433', big ? 0.03 : 0.012, big ? 0.12 : 0.05, 0.01, [Math.sin(a) * (big ? 0.86 : 0.89), Math.cos(a) * (big ? 0.86 : 0.89), 0.02], [0, 0, -a]); }
      for (let h = 1; h <= 12; h++) { const a = (h / 12) * Math.PI * 2; k.text(num(h), 0.22, [Math.sin(a) * 0.66, Math.cos(a) * 0.66, 0.04], '#1d2433', null); }
      const hr = k.group(() => { k.box('#1d2433', 0.06, 0.45, 0.02, [0, 0.2, 0]); });
      const mn = k.group(() => { k.box('#2f6fb3', 0.035, 0.72, 0.02, [0, 0.33, 0]); });
      hr.position.z = 0.05; mn.position.z = 0.07;
      k.ball(metal('#c9a14a'), 0.05, [0, 0, 0.09]);
      k.at = k.root;
      const dig = k.tile('', 1.0, 0.45, [1.5, 1.3, 0], '#16243a', '#9dffcb', 0.1);
      const sky = k.ball(glow('#ffd24a'), 0.18, [1.5, 2.2, 0]);
      const part = k.text('', 0.28, [1.5, 0.8, 0]);
      return (p) => {
        const mins = Math.min(47, Math.floor(p * 48)) * 30, c = clock(mins);
        hr.rotation.z = -((c.h % 12) + c.m / 60) / 12 * Math.PI * 2; mn.rotation.z = -(c.m / 60) * Math.PI * 2;
        dig.set(c.s); part.set(partOfDay(c.h));
        const day = c.h >= 6 && c.h < 18; (sky.material as { color: { set(x: string): void } }).color.set(day ? '#ffd24a' : '#e6ecf7');
      };
    },
  },

  'ব্যারোমিটার': {
    ctl: 'কত উঁচুতে উঠলে', ends: ['সাগরপাড়', 'এভারেস্টের চূড়া'], start: 0.4,
    say: (p) => { const h = Math.round(8848 * p), mm = 760 * Math.exp(-h / 8050); return h < 450 ? 'সাগরপাড়ে বাতাসের চাপ পারদকে প্রায় ৭৬০ মিলিমিটার উঁচুতে ঠেলে রাখে।' : `${num(h)} মিটার উঁচুতে মাথার ওপর বাতাস কম, চাপও কম। পারদ নেমে ${num(Math.round(mm))} মিলিমিটার।`; },
    goals: [
      { ask: 'এভারেস্টের চূড়ায় ওঠো। পারদ কত নামল?', at: [0.95, 1], yes: 'চূড়ায় চাপ সাগরপাড়ের প্রায় এক-তৃতীয়াংশ। তাই সেখানে নিঃশ্বাস নিতে কষ্ট।' },
      { ask: 'আবার সাগরপাড়ে নামো।', at: [0, 0.05], yes: 'সাগরপাড়ের স্বাভাবিক চাপ: ৭৬০ মিলিমিটার পারদ।' },
    ],
    build(k) {
      k.shape('#8a95ab', [[-2.0, 0], [-0.2, 2.5], [0.1, 2.3], [0.5, 1.2], [0.9, 0]], 0.5, [-0.4, 0.0, -0.6]);
      k.shape('#f4f6fb', [[-0.6, 1.66], [-0.2, 2.5], [0.1, 2.3], [0.28, 1.8]], 0.52, [-0.4, 0.0, -0.61]);
      k.box(mat('#3f8fd8', { transparent: true, opacity: 0.8 }), 1.5, 0.08, 1.4, [-1.7, 0.04, 0.2]);
      const climber = k.person({ shirt: '#e5484d' }, [0, 0, 0], 0.4); climber.scale.setScalar(0.42);
      const flag = k.group(() => { k.rod('#ffffff', 0.008, 0.3, [0, 0.15, 0]); k.box(glow('#ffd24a'), 0.14, 0.08, 0.01, [0.07, 0.26, 0]); }, [-0.6, 2.5, -0.35]);
      void flag;
      const x0 = 1.5, y0 = 0.25, S = 2.2 / 800;
      k.lathe(glass('#ffffff', 0.3), [[0.001, -0.05], [0.25, -0.05], [0.25, 0.12], [0.001, 0.12]], [x0, y0 - 0.05, 0]);
      k.rod(mat('#b9c0cc', { metalness: 0.9, roughness: 0.2 }), 0.24, 0.08, [x0, y0 - 0.02, 0]);
      k.rod(glass('#ffffff', 0.45), 0.12, 2.3, [x0, y0 + 1.15, 0]);
      k.box('#fdf6e3', 0.3, 2.3, 0.03, [x0 + 0.28, y0 + 1.15, -0.04]);
      for (let mm = 0; mm <= 800; mm += 50) { k.box('#1d2433', mm % 100 ? 0.06 : 0.12, 0.012, 0.01, [x0 + 0.2, y0 + mm * S, -0.02]); if (mm % 200 === 0 && mm > 0) k.text(num(mm), 0.22, [x0 + 0.64, y0 + mm * S, 0], '#ffe9a0'); }
      const hg = k.rod(metal('#c9ced8', { roughness: 0.15 }), 0.1, 1, [x0, 0, 0.01]);
      k.model('barometer', 0.55, [0.6, 0.05, 0.6], -0.4);
      const read = k.text('', 0.28, [x0 - 0.1, 2.8, 0.1]);
      return (p) => {
        const h = 8848 * p, mm = 760 * Math.exp(-h / 8050), y = y0 + mm * S;
        hg.scale.y = y - y0; hg.position.y = y0 + (y - y0) / 2;
        const u = p; climber.position.set(lerp(-1.9, -0.6, u) - 0.4 + 0.4, lerp(0.08, 2.48, u), -0.3); climber.position.x = lerp(-2.0, -0.6, u);
        read.set(`${num(Math.round(mm))} মিমি`);
      };
    },
  },

  'স্টপওয়াচ': {
    ctl: 'দৌড়বিদ কত জোরে দৌড়ায়', ends: ['ধীরে', 'খুব জোরে'], start: 0.5,
    say: (p) => { const v = 4 + 6.5 * p, T = 100 / v; return `সেকেন্ডে ${num(v, 1)} মিটার বেগে ১০০ মিটার দৌড়াতে লাগে ${num(T, 2)} সেকেন্ড। স্টপওয়াচ সেকেন্ডের শত ভাগও মাপে।`; },
    goals: [
      { ask: 'দৌড়বিদকে ১০ সেকেন্ডের কমে ১০০ মিটার পার করাও।', at: [0.93, 1], yes: 'পৃথিবীর সবচেয়ে দ্রুত মানুষ প্রায় ৯.৫৮ সেকেন্ডে ১০০ মিটার দৌড়েছেন।' },
      { ask: 'প্রায় ২০ সেকেন্ডে দৌড় শেষ করাও।', at: [0.12, 0.19], yes: 'তোমার মতো ছোটরা মোটামুটি এই সময়েই ১০০ মিটার দৌড়ায়।' },
    ],
    build(k) {
      k.box('#b5563a', 4.2, 0.06, 1.0, [0, 0.03, 0.2]);
      for (const z of [-0.2, 0.2, 0.6]) k.box('#ffffff', 4.2, 0.005, 0.02, [0, 0.065, z]);
      k.box('#ffffff', 0.04, 0.006, 1.0, [-1.9, 0.066, 0.2]); k.box('#1d2433', 0.06, 0.007, 1.0, [1.9, 0.067, 0.2]);
      const run = k.person({ shirt: '#ffd24a' }, [0, 0.06, 0.4], Math.PI / 2); run.scale.setScalar(0.55);
      const sw = k.group(() => { k.rod(metal('#c9ced8'), 0.5, 0.12, [0, 0, 0], [Math.PI / 2, 0, 0]); k.rod(metal('#c9ced8'), 0.06, 0.15, [0, 0.58, 0]); }, [0.2, 1.75, -0.2]);
      const disp = k.tile('', 0.78, 0.3, [0.2, 1.75, -0.12], '#16243a', '#9dffcb', 0.02);
      k.model('analogStopwatch', 0.5, [1.85, 0.08, -0.25], -0.4);
      void sw;
      const last = k.text('', 0.26, [0.2, 1.1, 0], '#ffe9a0');
      return (p, t) => {
        const v = 4 + 6.5 * p, T = 100 / v, cyc = T + 2.5, rt = ((t * 5 + T * 0.55) % cyc), run01 = clamp(rt * v / 100), shown = Math.min(rt, T);
        run.position.x = lerp(-1.9, 1.9, run01); run.position.y = 0.06 + (run01 < 1 ? Math.abs(Math.sin(rt * v * 0.9)) * 0.05 : 0);
        run.arms(run01 < 1 ? 1 + Math.sin(rt * 6) * 0.6 : 2.6, run01 < 1 ? 1 - Math.sin(rt * 6) * 0.6 : 2.6); run.mood(run01 >= 1 ? 1 : 0.3);
        disp.set(num(shown, 2)); last.set(`শেষ সময়: ${num(T, 2)} সেকেন্ড`);
      };
    },
  },

  'মাপার ফিতা': {
    ctl: 'ফিতা দড়ির কতটা ধরে গেল', ends: ['শুরু', 'পুরো দড়ি'], start: 0.05, eye: 52,
    say: (p) => p < 0.95 ? 'ফিতা নরম, তাই আঁকাবাঁকা দড়ির গা বেয়ে মাপতে পারে। শক্ত স্কেলে এটা হতো না।' : 'পুরো দড়ি ১২০ সেন্টিমিটার! অথচ দুই মাথার সোজা দূরত্ব মাত্র ৮০। বাঁকা জিনিস মাপতে ফিতা লাগে।',
    goals: [
      { ask: 'দড়ির প্রায় অর্ধেক মেপে ফেলো।', at: [0.43, 0.52], yes: 'অর্ধেক দড়ি ৬০ সেন্টিমিটার। ফিতার দাগ পড়লেই মাপ জানা যায়।' },
      { ask: 'পুরো দড়ি মাপো। কত লম্বা?', at: [0.95, 1], yes: '১২০ সেন্টিমিটার। সোজা দূরত্বের চেয়ে বেশি, কারণ দড়ি এঁকেবেঁকে গেছে।' },
    ],
    build(k) {
      k.box('#c9b28a', 4.2, 0.06, 2.4, [0, 0.03, 0]);
      const P: V3[] = [];
      for (let i = 0; i <= 80; i++) { const u = i / 80; P.push([-1.6 + u * 3.2, 0.09, Math.sin(u * Math.PI * 3) * 0.45]); }
      const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1]! + Math.hypot(P[i]![0] - P[i - 1]![0], P[i]![2] - P[i - 1]![2]));
      const total = cum[cum.length - 1]!;
      k.tube('#8a5a34', P, 0.035);
      const tape = k.tube('#ffd24a', [P[0]!, P[1]!], 0.04);
      const ticks = k.swarm('#1d2433', 24, 0.02, 'box');
      k.model('polyMeasuringTape', 0.45, [-1.85, 0.08, 0], 0.4);
      const read = k.text('', 0.3, [0, 1.0, -0.2]);
      return (p) => {
        const f = Math.min(1, p / 0.95), L = f * total; let n = 1; while (n < P.length - 1 && cum[n]! < L) n++;
        const pts = P.slice(0, n + 1).map((q) => [q[0], 0.13, q[2]] as V3); if (pts.length < 2) pts.push([P[1]![0], 0.13, P[1]![2]]);
        k.bend(tape, pts, 0.04);
        for (let i = 0; i < 24; i++) { const at = (i + 1) * total / 24, ok = at <= L; let j = 1; while (j < P.length - 1 && cum[j]! < at) j++; ticks.put(i, ok ? P[j]![0] : 0, 0.17, ok ? P[j]![2] : 0, ok ? 1 : 0); }
        ticks.done();
        read.set(`${num(Math.round(f * 120))} সেমি`);
      };
    },
  },
};

export default scenes;
