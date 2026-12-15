/** পরিমাপ: length, weight, volume, clock time, the calendar, temperature, units and estimating, each read off a real instrument. */
import { type CategoryScenes, clamp, lerp, ramp, bn, num, mat, glow, glass, metal, mixc, TAU, type V3 } from './kit';
import { many, mango, paint, write, slate } from './math-parts';
import { SphereGeometry, BoxGeometry, type MeshStandardMaterial } from 'three';

const HOUR = ['বারোটা', 'একটা', 'দুইটা', 'তিনটা', 'চারটা', 'পাঁচটা', 'ছয়টা'];
const DAYS = ['শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহস্পতি', 'শুক্র'];

/** Clock reading for the minutes after 3:00, in words a Bangladeshi child hears. */
function clockWords(mins: number) {
  const h = 3 + Math.floor(mins / 60), m = mins % 60;
  const plain = m === 0 ? `ঠিক ${HOUR[h]}` : `${bn(h)}টা বেজে ${bn(m)} মিনিট`;
  const said = m === 15 ? `সোয়া ${HOUR[h]}` : m === 30 ? `সাড়ে ${HOUR[h]}` : m === 45 ? `পৌনে ${HOUR[h + 1]}` : '';
  return { h, m, plain, said };
}

const scenes: CategoryScenes = {
  'দৈর্ঘ্য': {
    ctl: 'শুঁয়োপোকা কত লম্বা', ends: ['৪ সেমি', '১৫ সেমি'], start: 2 / 22, steps: 23, eye: 62,
    say: (p) => {
      const L = 4 + Math.round(p * 22) * 0.5;
      return `মাথা ঠিক ${num(L, L % 1 ? 1 : 0)}-এর দাগে, লেজ ০-তে। তাই ${num(L, L % 1 ? 1 : 0)} সেমি = ${bn(L * 10)} মিমি। ছোট দাগগুলো এক মিলিমিটার করে।`;
    },
    goals: [
      { ask: 'শুঁয়োপোকাটাকে ঠিক ১০ সেমি লম্বা করো।', at: [0.54, 0.55], yes: '১০ সেমি = ১০০ মিমি, এক বিঘতের মতো।' },
      { ask: 'এবার ১২৫ মিলিমিটার লম্বা করো।', at: [0.77, 0.78], yes: '১২৫ মিমি = ১২.৫ সেমি: ১২ সেমি আর ৫টা ছোট দাগ।' },
    ],
    build(k) {
      const U = 0.24, X0 = -1.9;
      k.box('#f0c75e', 16.6 * U, 0.04, 0.9, [X0 + 8 * U, 0.02, 0.25]);
      paint(k, 16.6 * U, 0.9, (g, W, H) => {
        const s = W / 16.6, o = 0.3 * s; g.strokeStyle = '#3b2a10';
        for (let i = 0; i <= 160; i++) { const x = o + i * s / 10, L = i % 10 === 0 ? 0.42 : i % 5 === 0 ? 0.28 : 0.17; g.lineWidth = i % 10 ? 1.5 : 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H * L); g.stroke(); }
        for (let c = 0; c <= 16; c++) write(g, bn(c), o + c * s, H * 0.62, H * 0.24, '#3b2a10', s * 0.85);
        write(g, 'সেমি', W - s * 1.2, H * 0.86, H * 0.13, '#3b2a10');
      }, [X0 + 8 * U, 0.042, 0.25], [-Math.PI / 2, 0, 0], 1024);
      const body = many(k, new SphereGeometry(1, 16, 12), '#6cc04a', 24);
      const head = k.group(() => {
        k.ball('#4f9a35', 1); k.ball('#ffffff', 0.32, [0.55, 0.45, 0.6]); k.ball('#ffffff', 0.32, [0.55, 0.45, -0.6]);
        k.ball('#1d2433', 0.16, [0.75, 0.5, 0.65]); k.ball('#1d2433', 0.16, [0.75, 0.5, -0.65]);
        k.rod('#2e5a20', 0.06, 0.8, [0.2, 1.1, 0.35], [0.3, 0, -0.3]); k.rod('#2e5a20', 0.06, 0.8, [0.2, 1.1, -0.35], [-0.3, 0, -0.3]);
      });
      const tip = k.box(glow('#ff6b5e'), 0.025, 0.06, 0.9, [0, 0.07, 0.25]);
      const tag = k.text('৫ সেমি', 0.3, [0, 0.8, -0.2], '#ffd24a');
      let shown = 5;
      return (p, t, dt) => {
        const want = 4 + Math.round(p * 22) * 0.5; shown += (want - shown) * Math.min(1, dt * 6 || 1); if (Math.abs(shown - want) < 0.01) shown = want;
        const r = 0.12, x1 = X0 + shown * U, n = 24;
        head.scale.setScalar(r * 1.15); head.position.set(x1 - r * 1.15, r * 1.15 + 0.04, -0.05);
        const x0 = X0 + r, span = x1 - 2 * r * 1.15 - x0;
        for (let i = 0; i < n; i++) {
          const x = x0 + span * i / (n - 1), y = r + 0.04 + Math.max(0, Math.sin(i * 0.7 - t * 4)) * 0.03;
          body.put(i, x, y, -0.05, r * (0.8 + 0.2 * Math.sin(i / (n - 1) * Math.PI)));
        }
        body.done();
        tip.position.x = x1; tag.set(`${num(want, want % 1 ? 1 : 0)} সেমি = ${bn(want * 10)} মিমি`); tag.position.x = clamp(X0 + want * U / 2, -1.2, 1.2);
      };
    },
  },

  'ওজন': {
    ctl: 'পাল্লায় কয়টা আম', ends: ['০', '৮'], start: 0.125, steps: 9, eye: 26,
    say: (p) => {
      const n = Math.round(p * 8), g = n * 250;
      return n === 0 ? 'খালি পাল্লায় কাঁটা ০-তে। ধরা যাক প্রতিটা আমের ওজন ২৫০ গ্রাম।'
        : `${bn(n)}টা আম × ২৫০ গ্রাম = ${bn(g)} গ্রাম${g % 1000 === 0 ? ` = ${bn(g / 1000)} কেজি` : g > 1000 ? `, মানে ${bn(Math.floor(g / 1000))} কেজি ${bn(g % 1000)} গ্রাম` : ''}। ১০০০ গ্রামে ১ কেজি।`;
    },
    goals: [
      { ask: 'ঠিক ১ কেজি আম মাপো। কয়টা লাগল?', at: [0.49, 0.51], yes: '৪ × ২৫০ = ১০০০ গ্রাম = ১ কেজি।' },
      { ask: 'এবার দেড় কেজি।', at: [0.74, 0.76], yes: '৬ × ২৫০ = ১৫০০ গ্রাম = দেড় কেজি।' },
    ],
    build(k) {
      k.box('#c9ccd3', 1.7, 0.95, 1.2, [0, 0.475, 0]);
      const plate = k.group(() => { k.rod(metal('#d5dbe5'), 0.85, 0.05, [0, 0, 0]); k.ring(metal('#b7bfcc'), 0.85, 0.03, [0, 0.03, 0]); }, [0, 0.96, 0]);
      const dial = paint(k, 0.92, 0.92, (g, W, H) => {
        const c = W / 2, R = W * 0.46; g.fillStyle = '#fdf6e3'; g.beginPath(); g.arc(c, c, R, 0, TAU); g.fill();
        g.strokeStyle = '#1d2433';
        for (let i = 0; i <= 40; i++) {
          const a = -5 * Math.PI / 6 + (i / 40) * (5 * Math.PI / 3) - Math.PI / 2, L = i % 10 === 0 ? 0.2 : i % 5 === 0 ? 0.13 : 0.07;
          g.lineWidth = i % 5 ? 2 : 5; g.beginPath(); g.moveTo(c + Math.cos(a) * R * 0.95, c + Math.sin(a) * R * 0.95); g.lineTo(c + Math.cos(a) * R * (0.95 - L), c + Math.sin(a) * R * (0.95 - L)); g.stroke();
        }
        ['০', '৫০০ গ্রা', '১ কেজি', '১.৫ কেজি', '২ কেজি'].forEach((s, i) => { const a = -5 * Math.PI / 6 + (i / 4) * (5 * Math.PI / 3) - Math.PI / 2; write(g, s, c + Math.cos(a) * R * 0.55, c + Math.sin(a) * R * 0.55, W * 0.075, '#1d2433'); });
      }, [0, 0.48, 0.605], [0, 0, 0], 512);
      void dial;
      const needle = k.group(() => { k.box('#e5484d', 0.03, 0.38, 0.01, [0, 0.16, 0]); }, [0, 0.48, 0.62]);
      k.ball('#1d2433', 0.04, [0, 0.48, 0.625]);
      const spots: V3[] = [[-0.35, 0, 0.3], [0.05, 0, 0.35], [0.42, 0, 0.15], [-0.45, 0, -0.15], [-0.05, 0, -0.05], [0.35, 0, -0.3], [-0.1, 0, -0.45], [0.0, 0.22, 0.15]];
      const mangos = spots.map((s) => mango(k, [s[0], 1.0 + s[1], s[2]], 0.42));
      mangos.forEach((m, i) => { m.rotation.y = i * 1.3; });
      const tag = k.text('', 0.3, [1.25, 1.55, 0], '#ffd24a');
      let shown = 0, s = 9, prev = -1;
      return (p, _t, dt) => {
        const n = Math.round(p * 8); if (n !== prev) { prev = n; s = 0; } s += dt;
        const want = n * 250; shown += (want - shown) * Math.min(1, dt * 5 || 1); if (Math.abs(shown - want) < 1) shown = want;
        needle.rotation.z = 5 * Math.PI / 6 - (shown / 2000) * (5 * Math.PI / 3);
        const sink = shown / 2000 * 0.04; plate.position.y = 0.96 - sink;
        mangos.forEach((m, i) => { m.visible = i < n; m.position.y = 1.0 - sink + spots[i]![1] + (i === n - 1 ? (1 - ramp(s, 0, 0.35)) * 0.6 : 0); });
        tag.set(want >= 1000 ? `${num(want / 1000, want % 1000 === 0 ? 0 : want % 500 ? 2 : 1)} কেজি` : `${bn(want)} গ্রাম`);
      };
    },
  },

  'আয়তন': {
    ctl: 'জগে কত পানি', ends: ['০', '১ লিটার'], start: 0.1, steps: 21, eye: 18,
    say: (p) => {
      const ml = Math.round(p * 20) * 50, gl = ml / 250;
      return ml === 1000 ? '১০০০ মিলিলিটার = ১ লিটার! এতে ঠিক ৪ গ্লাস পানি হয়।'
        : `${bn(ml)} মিলি পানি। একটা গ্লাসে ২৫০ মিলি ধরে, তাই এই পানি ${num(gl, gl % 1 ? (gl * 10) % 1 ? 2 : 1 : 0)} গ্লাস ভরবে।`;
    },
    goals: [
      { ask: 'ঠিক আধা লিটার পানি নাও।', at: [0.49, 0.51], yes: 'আধা লিটার = ৫০০ মিলি = ২ গ্লাস।' },
      { ask: 'এবার পুরো ১ লিটার। কয় গ্লাস হলো?', at: [0.99, 1], yes: '১০০০ মিলি = ১ লিটার = ৪ গ্লাস।' },
    ],
    build(k) {
      const R = 0.5, H = 1.6, Y0 = 0.05;
      k.rod(glass('#d8ecf6', 0.25), R, H + 0.2, [-0.7, Y0 + (H + 0.2) / 2, 0]);
      k.ring(glass('#d8ecf6', 0.5), R, 0.02, [-0.7, Y0 + H + 0.2, 0]);
      const handle = k.tube(glass('#d8ecf6', 0.4), [[-0.7 + R, Y0 + 1.5, 0], [-0.7 + R + 0.3, Y0 + 1.4, 0], [-0.7 + R + 0.3, Y0 + 0.6, 0], [-0.7 + R, Y0 + 0.5, 0]], 0.04);
      void handle;
      paint(k, 0.7, H + 0.1, (g, W, Hh) => {
        const y = (ml: number) => Hh - (0.05 / (H + 0.1)) * Hh - (ml / 1000) * (H / (H + 0.1)) * Hh;
        g.strokeStyle = '#1d2433';
        for (let ml = 0; ml <= 1000; ml += 50) { g.lineWidth = ml % 250 ? 2 : 5; g.beginPath(); g.moveTo(0, y(ml)); g.lineTo(W * (ml % 250 ? 0.18 : 0.32), y(ml)); g.stroke(); }
        for (let ml = 250; ml <= 1000; ml += 250) write(g, ml === 1000 ? '১ লি' : bn(ml), W * 0.62, y(ml), W * 0.2, '#1d2433');
      }, [-0.7, Y0 + (H + 0.1) / 2, R + 0.01], [0, 0, 0], 256);
      const water = k.rod(mat('#4aa3df', { transparent: true, opacity: 0.75 }), R * 0.97, 1, [-0.7, 0, 0]);
      const top = k.disc(mat('#7cc4f0', { transparent: true, opacity: 0.85 }), R * 0.97, [-0.7, 0, 0]);
      const gW = 0.26, gH = 0.55;
      const glasses = [0, 1, 2, 3].map((i) => {
        const x = 0.35 + (i % 2) * 0.62, z = (Math.floor(i / 2) - 0.5) * 0.7;
        k.rod(glass('#e8f4fb', 0.3), gW, gH, [x, gH / 2 + 0.01, z]);
        const w = k.rod(mat('#4aa3df', { transparent: true, opacity: 0.8 }), gW * 0.94, 1, [x, 0, z]);
        return w;
      });
      const tag = k.text('', 0.3, [-0.7, Y0 + H + 0.55, 0], '#ffd24a');
      let shown = 100;
      return (p, _t, dt) => {
        const ml = Math.round(p * 20) * 50; shown += (ml - shown) * Math.min(1, dt * 5 || 1); if (Math.abs(shown - ml) < 1) shown = ml;
        const h = Math.max(0.001, (shown / 1000) * H);
        water.scale.y = h; water.position.y = Y0 + 0.05 + h / 2 - 0.05 + 0.0; water.visible = shown > 1;
        top.position.y = Y0 + h + 0.002; top.visible = shown > 1;
        glasses.forEach((w, i) => { const f = clamp((shown - 250 * i) / 250); w.visible = f > 0.004; w.scale.y = Math.max(0.001, f * gH * 0.92); w.position.y = 0.02 + w.scale.y / 2; });
        tag.set(ml === 1000 ? '১০০০ মিলি = ১ লিটার' : `${bn(ml)} মিলি`);
      };
    },
  },

  'সময় ও ঘড়ি': {
    ctl: 'ঘড়ির সময়', ends: ['৩টা', '৫টা'], start: 2 / 24, steps: 25, eye: 6,
    say: (p) => {
      const c = clockWords(Math.round(p * 24) * 5), at = c.m === 0 ? '১২' : bn(c.m / 5);
      return `${c.plain}${c.said ? `, মানে ${c.said}` : ''}। বড় কাঁটা ${at}-এ, ছোট কাঁটা ${c.m === 0 ? `ঠিক ${bn(c.h)}-এ` : `${bn(c.h)} আর ${bn(c.h + 1)}-এর মাঝে`}।`;
    },
    goals: [
      { ask: 'ঘড়িতে সাড়ে তিনটা বাজাও।', at: [0.24, 0.26], yes: 'সাড়ে তিনটা = ৩টা ৩০ মিনিট। বড় কাঁটা ৬-এ।' },
      { ask: 'এবার পৌনে পাঁচটা।', at: [0.87, 0.88], yes: 'পৌনে পাঁচটা = ৪টা ৪৫ মিনিট: পাঁচটা বাজতে ১৫ মিনিট বাকি।' },
    ],
    build(k) {
      const C: V3 = [0, 1.25, 0];
      k.box('#e9dcc0', 3.6, 2.6, 0.05, [0, 1.25, -0.12]);
      k.rod('#8a5a34', 1.12, 0.1, C, [Math.PI / 2, 0, 0]);
      paint(k, 2.1, 2.1, (g, W) => {
        const c = W / 2, R = W * 0.48; g.fillStyle = '#fdf6e3'; g.beginPath(); g.arc(c, c, R, 0, TAU); g.fill();
        g.strokeStyle = '#1d2433';
        for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; g.lineWidth = i % 5 ? 2 : 6; const r0 = i % 5 ? 0.93 : 0.87; g.beginPath(); g.moveTo(c + Math.sin(a) * R * 0.98, c - Math.cos(a) * R * 0.98); g.lineTo(c + Math.sin(a) * R * r0, c - Math.cos(a) * R * r0); g.stroke(); }
        for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU; write(g, bn(i), c + Math.sin(a) * R * 0.72, c - Math.cos(a) * R * 0.72 + W * 0.01, W * 0.11, '#1d2433'); }
      }, [C[0], C[1], 0.056], [0, 0, 0], 512);
      const hourH = k.group(() => { k.box('#1d2433', 0.08, 0.55, 0.02, [0, 0.22, 0]); }, [C[0], C[1], 0.08]);
      const minH = k.group(() => { k.box('#e5484d', 0.05, 0.85, 0.02, [0, 0.36, 0]); }, [C[0], C[1], 0.1]);
      k.ball('#1d2433', 0.06, [C[0], C[1], 0.11]);
      const tag = slate(k, '', 2.4, 0.42, [0, 2.75, 0], '#ffd24a');
      let shown = 10;
      return (p, _t, dt) => {
        const want = Math.round(p * 24) * 5; shown += (want - shown) * Math.min(1, dt * 6 || 1); if (Math.abs(shown - want) < 0.05) shown = want;
        const mins = 180 + shown;
        minH.rotation.z = -(mins % 60) / 60 * TAU; hourH.rotation.z = -(mins / 60 % 12) / 12 * TAU;
        const c = clockWords(want); tag.set(c.said ? `${c.plain} (${c.said})` : c.plain);
      };
    },
  },

  'ক্যালেন্ডার': {
    ctl: 'কোন তারিখ', ends: ['১', '৩১'], start: 0.1, steps: 31, eye: 4,
    say: (p) => {
      const d = Math.round(p * 30) + 1, w = (6 + d - 1) % 7;
      return `${bn(d)} তারিখ ${DAYS[w]}বার। ${d > 7 ? `৭ দিন আগে, ${bn(d - 7)} তারিখেও ছিল ${DAYS[w]}বার: সপ্তাহ ৭ দিনে ঘুরে আসে।` : 'এই মাস শুরু হয়েছে শুক্রবারে।'}${w === 6 ? ' ছুটির দিন!' : ''}`;
    },
    goals: [
      { ask: 'মাসের দ্বিতীয় শুক্রবার কত তারিখে?', at: [0.23, 0.24], yes: '১ তারিখ শুক্রবার, ৭ দিন পরে ৮ তারিখ আবার শুক্রবার।' },
      { ask: '১ তারিখের ঠিক ৪ সপ্তাহ পরের দিনটা বের করো।', at: [0.93, 0.94], yes: '৪ সপ্তাহ = ২৮ দিন, ১ + ২৮ = ২৯ তারিখ, আবার শুক্রবার।' },
    ],
    build(k) {
      const W = 3.4, H = 2.6, Y = 1.35;
      k.box('#ffffff', W + 0.1, H + 0.1, 0.04, [0, Y, -0.05]);
      k.box('#c0473e', W + 0.1, 0.35, 0.06, [0, Y + H / 2 + 0.1, -0.04]);
      for (const x of [-1, 1]) k.ring(metal('#8c96aa'), 0.08, 0.02, [x * 1.1, Y + H / 2 + 0.3, 0], [0, 0, 0]);
      const cell = (d: number) => { const i = d - 1 + 6, c = i % 7, r = Math.floor(i / 7); return [-W / 2 + (c + 0.5) * W / 7, Y + H / 2 - 0.4 - (r + 0.5) * (H - 0.45) / 6] as [number, number]; };
      const board = paint(k, W, H, () => {}, [0, Y, -0.025], [0, 0, 0], 1024);
      const draw = (sel: number) => board.draw((g, Wp, Hp) => {
        const sx = Wp / W, sy = Hp / H, X = (x: number) => (x + W / 2) * sx, Yp = (y: number) => (Y + H / 2 - y) * sy;
        DAYS.forEach((d, c) => write(g, d, X(-W / 2 + (c + 0.5) * W / 7), Yp(Y + H / 2 - 0.2), Hp * 0.055, c === 6 ? '#c0473e' : '#1d2433', sx * W / 7 * 0.9));
        const w0 = (6 + sel - 1) % 7;
        for (let d = 1; d <= 31; d++) {
          const [x, y] = cell(d), w = (6 + d - 1) % 7;
          if (w === w0 && d !== sel) { g.fillStyle = 'rgba(87,228,160,0.28)'; g.fillRect(X(x - W / 14) + 3, Yp(y + (H - 0.45) / 12) + 3, sx * W / 7 - 6, sy * (H - 0.45) / 6 - 6); }
          write(g, bn(d), X(x), Yp(y), Hp * 0.075, w === 6 ? '#c0473e' : '#1d2433');
        }
      });
      const ring = k.ring(glow('#e5484d'), 0.2, 0.025, [0, 0, 0.02], [0, 0, 0]);
      const tag = k.text('', 0.3, [0, Y + H / 2 + 0.65, 0], '#ffd24a');
      let prev = -1;
      return (p, t) => {
        const d = Math.round(p * 30) + 1; if (d !== prev) { prev = d; draw(d); tag.set(`${bn(d)} তারিখ, ${DAYS[(6 + d - 1) % 7]}বার`); }
        const [x, y] = cell(d); ring.position.set(x, y, 0.02); ring.scale.setScalar(1 + Math.sin(t * 5) * 0.06);
      };
    },
  },

  'তাপমাত্রা': {
    ctl: 'কত ডিগ্রি', ends: ['−১০°', '১০০°'], start: 35 / 110, steps: 111, eye: 10,
    say: (p) => {
      const T = Math.round(p * 110) - 10, s = T < 0 ? `শূন্যের ${bn(-T)} ডিগ্রি নিচে` : `${bn(T)} ডিগ্রি সেলসিয়াস`;
      return T < 0 ? `${s}: পানি জমে শক্ত বরফ।`
        : T === 0 ? '০ ডিগ্রি: বরফ গলে পানি হওয়ার তাপমাত্রা।'
        : T === 37 ? '৩৭ ডিগ্রি: সুস্থ মানুষের শরীরের তাপমাত্রা।'
        : T === 100 ? '১০০ ডিগ্রি: পানি টগবগ করে ফুটছে, বাষ্প হয়ে উড়ে যাচ্ছে!'
        : T > 37 ? `${s}: শরীরের চেয়ে গরম। ১০০ ডিগ্রিতে পানি ফোটে।` : `${s}: পানি তরল। ঢাকার গরমকালে প্রায় ৩৫ ডিগ্রি হয়।`;
    },
    goals: [
      { ask: 'যে তাপমাত্রায় বরফ গলে পানি হয়, সেখানে নাও।', at: [0.09, 0.092], yes: '০ ডিগ্রি সেলসিয়াসে বরফ গলে, পানি জমে।' },
      { ask: 'এবার সুস্থ মানুষের শরীরের তাপমাত্রা।', at: [0.426, 0.429], yes: 'শরীরের স্বাভাবিক তাপমাত্রা প্রায় ৩৭ ডিগ্রি।' },
    ],
    build(k) {
      const X = -0.75, Yb = 0.3, Hs = 2.2, y = (T: number) => Yb + 0.2 + (T + 10) / 110 * Hs;
      k.box('#fdf6e3', 1.0, Hs + 0.7, 0.05, [X, Yb + (Hs + 0.5) / 2, -0.12]);
      k.rod(glass('#e8f4fb', 0.35), 0.07, Hs + 0.35, [X, Yb + (Hs + 0.35) / 2 + 0.05, 0]);
      k.ball('#e5484d', 0.15, [X, Yb, 0]); k.ball(glow('#2fa08c'), 0.04, [X + 0.33, y(37), -0.06]);
      const liquid = k.rod('#e5484d', 0.045, 1, [X, 0, 0]);
      paint(k, 0.95, Hs + 0.6, (g, W, H) => {
        const py = (T: number) => H - ((y(T) - (Yb + (Hs + 0.5) / 2 - (Hs + 0.6) / 2)) / (Hs + 0.6)) * H;
        g.strokeStyle = '#1d2433';
        for (let T = -10; T <= 100; T += 5) { g.lineWidth = T % 10 ? 2 : 4; g.beginPath(); g.moveTo(W * 0.58, py(T)); g.lineTo(W * (T % 10 ? 0.66 : 0.72), py(T)); g.stroke(); }
        for (let T = -10; T <= 100; T += 10) write(g, T < 0 ? `−${bn(-T)}` : bn(T), W * 0.26, py(T), W * 0.2, T === 0 ? '#3f8fd0' : T === 100 ? '#c0473e' : '#1d2433');
        g.strokeStyle = '#2fa08c'; g.lineWidth = 4; g.beginPath(); g.moveTo(W * 0.58, py(37)); g.lineTo(W * 0.92, py(37)); g.stroke();
      }, [X, Yb + (Hs + 0.5) / 2, -0.09], [0, 0, 0], 256);
      // a pot of water on a stove
      const P: V3 = [0.65, 0, 0];
      k.box('#3b3f48', 1.3, 0.3, 1.0, [P[0], 0.15, 0]);
      const flame = many(k, new SphereGeometry(1, 10, 8), glow('#ff8a3d', 0.9), 6);
      k.lathe(metal('#b7bfcc'), [[0, 0], [0.5, 0], [0.52, 0.02], [0.52, 0.7], [0.56, 0.72]], [P[0], 0.32, 0]);
      const water = k.rod(mat('#4aa3df'), 0.5, 0.5, [P[0], 0.32 + 0.27, 0]);
      const ice = many(k, new BoxGeometry(0.2, 0.2, 0.2), mat('#e8f6ff', { transparent: true, opacity: 0.9 }), 6);
      const steam = many(k, new SphereGeometry(1, 10, 8), mat('#ffffff', { transparent: true, opacity: 0.55 }), 10);
      const body = k.text('শরীর', 0.24, [X + 0.62, y(37), 0.05], '#57e4a0');
      const tag = k.text('', 0.3, [X, y(100) + 0.45, 0], '#ffd24a');
      let shown = 25;
      return (p, t, dt) => {
        const T = Math.round(p * 110) - 10; shown += (T - shown) * Math.min(1, dt * 5 || 1); if (Math.abs(shown - T) < 0.05) shown = T;
        const top = y(shown), h = Math.max(0.001, top - Yb); liquid.scale.y = h; liquid.position.y = Yb + h / 2;
        (water.material as MeshStandardMaterial).color.copy(mixc('#d8f0ff', '#4aa3df', T <= 0 ? 0 : 1));
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ice.put(i, P[0] + Math.cos(a) * 0.26, 0.86, Math.sin(a) * 0.26, T <= 0 ? (T < 0 ? 1.2 : 0.7) : 0, a + i, 0.3 * i); }
        ice.done();
        for (let i = 0; i < 10; i++) { const u = (t * 0.5 + i / 10) % 1; steam.put(i, P[0] + Math.sin(i * 2.3 + u * 3) * 0.25, 1.1 + u * 1.2, Math.cos(i * 1.7) * 0.2, T >= 90 ? (0.08 + u * 0.12) * (T >= 100 ? 1 : 0.4) : 0); }
        steam.done();
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; flame.put(i, P[0] + Math.cos(a) * 0.3, 0.32, Math.sin(a) * 0.3, T > 35 ? 0.06 + 0.02 * Math.sin(t * 9 + i) : 0); }
        flame.done();
        body.visible = T === 37;
        tag.set(T < 0 ? `−${bn(-T)}° সে` : `${bn(T)}° সে`);
      };
    },
  },

  'একক রূপান্তর': {
    ctl: 'ফিতা কত লম্বা', ends: ['০', '৩ মিটার'], start: 0.1, steps: 31, eye: 58,
    say: (p) => {
      const d = Math.round(p * 30), m = d / 10;
      return `${num(m, d % 10 ? 1 : 0)} মিটার = ${bn(d * 10)} সেন্টিমিটার = ${bn(d * 100)} মিলিমিটার। ১ মিটারে ১০০ সেমি, ১ সেমিতে ১০ মিমি।`;
    },
    goals: [
      { ask: 'দোকানি ২৫০ সেমি ফিতা চাইল। কেটে দাও।', at: [0.83, 0.84], yes: '২৫০ সেমি = ২.৫ মিটার: দুই মিটার আর আধা মিটার।' },
      { ask: 'আধা মিটার ফিতা কাটো। কত সেমি হলো?', at: [0.16, 0.17], yes: '১ মিটার = ১০০ সেমি, তাই আধা মিটার = ৫০ সেমি।' },
    ],
    build(k) {
      const U = 1.15, X0 = -1.75;
      for (let i = 0; i < 3; i++) {
        k.box(i % 2 ? '#f0c75e' : '#e9b949', U, 0.04, 0.42, [X0 + (i + 0.5) * U, 0.02, -0.25]);
      }
      paint(k, 3 * U, 0.42, (g, W, H) => {
        const s = W / 300; g.strokeStyle = '#3b2a10';
        for (let c = 0; c <= 300; c++) { const L = c % 100 === 0 ? 0.9 : c % 10 === 0 ? 0.45 : c % 5 === 0 ? 0.28 : 0.15; g.lineWidth = c % 10 ? 1 : 3; g.beginPath(); g.moveTo(c * s, 0); g.lineTo(c * s, H * L); g.stroke(); }
        for (let c = 10; c < 300; c += 10) if (c % 100) write(g, bn(c % 100), c * s, H * 0.72, H * 0.26, '#3b2a10');
        for (let m = 1; m <= 3; m++) write(g, `${bn(m)} মি`, m * s * 100 - s * 12, H * 0.7, H * 0.4, '#c0473e');
      }, [X0 + 1.5 * U, 0.043, -0.25], [-Math.PI / 2, 0, 0], 2048);
      const ribbon = k.box('#e5484d', 1, 0.03, 0.3, [0, 0.06, 0.2]);
      const roll = k.rod('#c0473e', 0.22, 0.2, [X0 - 0.3, 0.22, 0.2], [Math.PI / 2, 0, 0]);
      const sc = k.group(() => {
        k.box(metal('#d5dbe5'), 0.06, 0.5, 0.02, [0, 0.2, 0], [0, 0, 0.25]); k.box(metal('#d5dbe5'), 0.06, 0.5, 0.02, [0, 0.2, 0.03], [0, 0, -0.25]);
        k.ring('#2b7de9', 0.09, 0.025, [-0.12, -0.12, 0], [0, 0, 0]); k.ring('#2b7de9', 0.09, 0.025, [0.12, -0.12, 0.03], [0, 0, 0]);
      }, [0, 0.35, 0.2]);
      const tag = k.text('', 0.3, [0, 0.3, -0.75], '#ffd24a');
      let shown = 0.3;
      return (p, t, dt) => {
        const d = Math.round(p * 30), m = d / 10; shown += (m - shown) * Math.min(1, dt * 5 || 1); if (Math.abs(shown - m) < 0.002) shown = m;
        ribbon.scale.x = Math.max(0.001, shown * U); ribbon.position.x = X0 + shown * U / 2; ribbon.visible = shown > 0.002;
        roll.rotation.y = shown * 6;
        sc.position.x = X0 + shown * U; sc.rotation.z = Math.sin(t * 6) * 0.08;
        tag.set(`${bn(d * 10)} সেমি`); tag.position.x = clamp(X0 + shown * U / 2, -1.1, 1.1);
      };
    },
  },

  'আন্দাজ করা': {
    ctl: 'কয়টা আম', ends: ['২০', '৬০'], start: 0.1, steps: 41, eye: 18,
    say: (p) => {
      const n = 20 + Math.round(p * 40), d = n % 10, R = d >= 5 ? n - d + 10 : n - d;
      return d === 0 ? `${bn(n)} তো ঠিক দশকেই বসে আছে, আন্দাজও ${bn(n)}।`
        : d === 5 ? `${bn(n)} ঠিক পাহাড়ের চূড়ায়! নিয়ম হলো মাঝখান থেকে ওপরের দিকে গড়ায়: প্রায় ${bn(R)}।`
        : `${bn(n)} কাছের দশক ${bn(R)}-এর দিকে গড়িয়ে যায়। তাই ${bn(n)}টা আম মানে প্রায় ${bn(R)}টা।`;
    },
    goals: [
      { ask: 'প্রায় ৩০ হয় এমন সবচেয়ে বড় সংখ্যাটা খোঁজো।', at: [0.345, 0.355], yes: '৩৪ পর্যন্ত বল ৩০-এর দিকে গড়ায়, ৩৫ থেকে ৪০-এর দিকে।' },
      { ask: '৪৫ ঠিক মাঝে। এটা কোন দিকে যায়?', at: [0.62, 0.63], yes: 'মাঝের সংখ্যা ওপরের দশকে যায়: ৪৫ ≈ ৫০।' },
    ],
    build(k) {
      const U = 0.09, A = 0.45, X = (n: number) => (n - 40) * U, Yf = (n: number) => 0.25 + A * (1 - Math.cos((n - 20) / 10 * TAU)) / 2;
      const pts: V3[] = []; for (let i = 0; i <= 160; i++) { const n = 20 + i * 0.25; pts.push([X(n), Yf(n), 0]); }
      k.tube('#7cb342', pts, 0.04);
      k.box('#5d8a2e', 41 * U, 0.2, 0.3, [0, 0.1, 0]);
      for (let n = 20; n <= 60; n += 10) { k.text(bn(n), 0.26, [X(n), 0.0, 0.3], '#ffffff'); }
      const ticks = many(k, new BoxGeometry(0.012, 0.08, 0.02), '#ffffff', 41);
      for (let n = 20; n <= 60; n++) ticks.put(n - 20, X(n), Yf(n) - 0.08, 0.05, n % 5 ? 0.6 : 1);
      ticks.done();
      const ball = k.group(() => { mango(k, [0, -0.2, 0], 0.4); }, [0, 0, 0]);
      const ghost = k.ball(glow('#ffd24a', 0.5), 0.05);
      const tag = k.text('', 0.3, [0, 1.0, 0], '#ffd24a');
      let s = 9, prev = -1;
      return (p, _t, dt) => {
        const n = 20 + Math.round(p * 40), d = n % 10, R = d >= 5 ? n - d + 10 : n - d;
        if (n !== prev) { prev = n; s = 0; } s += dt;
        const u = ramp(s, 0.3, 1.0), x = lerp(n, R, u);
        ball.position.set(X(x), Yf(x) + 0.24, 0); ball.rotation.z = -(x - n) * 0.8;
        ghost.position.set(X(n), Yf(n) + 0.1, 0.05);
        tag.set(d === 0 ? `${bn(n)}` : `${bn(n)} ≈ ${bn(R)}`); tag.position.x = clamp(X(n), -1.4, 1.4);
      };
    },
  },
};
export default scenes;
