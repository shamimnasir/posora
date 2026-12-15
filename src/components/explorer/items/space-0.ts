/** সৌরজগৎ: the sun, nine bodies and three kinds of small thing, each with one cause and its effect. */
import { type CategoryScenes, clamp, lerp, ramp, num, bn, glow, mat, TAU } from './kit';
import { lift, fade, paint, body, star, starfield, orbit, puff, thermo, halo, sunlit, face, ringFace, dots, rng, flat } from './space-parts';
import { SphereGeometry, RingGeometry, MeshBasicMaterial, DoubleSide, Vector3, type Color } from 'three';

const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const deg = Math.PI / 180;
/** Rounded to tens, with a sign: +৪৩০°, -১৮০°. */
const temp = (c: number) => `${c >= 0 ? '+' : '-'}${bn(String(Math.abs(Math.round(c / 10) * 10)))}°`;
/** Kepler: eccentric anomaly from mean anomaly. */
const kepler = (M: number, e: number) => { let E = M; for (let i = 0; i < 8; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return E; };

const scenes: CategoryScenes = {
  'সূর্য': {
    ctl: 'ঝলকের পর কত মিনিট', ends: ['এইমাত্র', '১০ মিনিট'], start: 0, tap: 'নতুন ঝলক',
    say: (p) => {
      const m = p * 10;
      return p < 0.03 ? 'সূর্যে একটা ঝলক উঠল! তার আলো ছুটছে সেকেন্ডে প্রায় তিন লাখ কিলোমিটার।'
        : m < 8.333 ? `${num(Math.floor(m))} মিনিট পেরোল। আলো এখনো পথে, পৃথিবী ঝলকটা দেখেনি।`
        : m < 9.2 ? 'আট মিনিট বিশ সেকেন্ডে আলো পৌঁছাল! পৃথিবী এইমাত্র ঝলকটা দেখল।'
        : 'আমরা সূর্যকে সব সময় প্রায় আট মিনিট আগের দেখি, কারণ পথটা এত লম্বা।';
    },
    goals: [
      { ask: 'সূর্যের ঝলক পৃথিবী থেকে প্রথম দেখা যায় কখন?', at: [0.834, 0.92], yes: 'সূর্য থেকে পৃথিবীতে আলো আসতে প্রায় ৮ মিনিট ২০ সেকেন্ড লাগে।' },
      { ask: 'আলো যখন ঠিক মাঝপথে, তখন কত মিনিট পেরিয়েছে?', at: [0.38, 0.46], yes: 'পুরো পথে লাগে ৮ মিনিটের একটু বেশি, তাই অর্ধেক পথে চার মিনিটের মতো।' },
    ],
    build(k) {
      lift(k);
      starfield(k, 120, 8, 4, -2.5, 1.2, 4);
      const sun = star(k, 0.85, [-1.3, 1.15, 0], { halo: '#ffa640', haloSize: 3 });
      const flare = k.mesh(new RingGeometry(0.12, 0.2, 32, 1, 0, Math.PI), glow('#ffcf6a'), [-0.47, 1.35, 0.02], [0, 0, -Math.PI / 2]);
      const earth = body(k, 'earth', 0.17, [1.9, 1.15, 0], { night: 0.25 });
      const ring = halo(k, '#fff3b0', 0.2, 0.26, [1.9, 1.15, 0.01], 0);
      k.box(flat('#6b7bb8', 0.45), 2.1, 0.012, 0.012, [0.66, 1.15, 0]);
      const front = k.box(glow('#fffbe0'), 0.05, 0.62, 0.05, [0, 1.15, 0]);
      const trail = k.box(flat('#ffe07a', 0.28), 1, 0.36, 0.02, [0, 1.15, -0.01]);
      const clock = k.text('', 0.3, [0.35, 2.35, 0], '#ffe9a8');
      k.text('১৫ কোটি কিমি', 0.28, [0.66, 0.6, 0], '#c9d4ff');
      k.text('পৃথিবী', 0.28, [1.9, 0.7, 0], '#bfe0ff');
      let fl = 1;
      return {
        update(p, t, dt) {
          fl = Math.max(0, fl - dt * 0.6);
          sun.ball.rotation.y += dt * 0.08; earth.rotation.y += dt * 0.6; earth.m.litBy(sun);
          const m = p * 10, f = clamp(m / 8.333), x0 = -0.44, x1 = 1.72, x = lerp(x0, x1, f);
          front.position.x = x; front.visible = f < 1; front.scale.y = 1 + Math.sin(t * 9) * 0.06;
          trail.scale.x = Math.max(0.001, x - x0); trail.position.x = (x + x0) / 2; trail.visible = f < 1 && f > 0.005;
          const s = Math.round(m * 60); clock.set(`${num(Math.floor(s / 60))} মিনিট ${num(s % 60)} সেকেন্ড`);
          const arrived = m >= 8.333, since = m - 8.333;
          fade(ring, arrived ? clamp(1 - since * 0.6) * 0.9 + 0.1 : 0);
          ring.scale.setScalar(arrived ? 1 + since * 0.8 : 1);
          const big = Math.max(fl, 1 - ramp(p, 0, 0.06)); flare.scale.setScalar(0.4 + big * 1.4); fade(flare, 1);
        },
        poke() { fl = 1; },
      };
    },
  },

  'বুধ': {
    ctl: 'বুধের দিনের কোন সময়', ends: ['ভোর', 'মাঝরাত'], start: 0.02,
    say: (p) => {
      const c = Math.sin(p * Math.PI * 1.5);
      return c > 0.85 ? 'দুপুরের কড়া রোদে মাটি প্রায় ৪৩০ ডিগ্রি গরম! সীসাও গলে যেত।'
        : c > 0.1 ? (p < 0.333 ? 'সূর্য উঠে গেছে। বাতাস না থাকায় রোদ সোজা মাটিতে পড়ে, মাটি দ্রুত তাতে।' : 'বিকেল। মাটি এখনো ভীষণ গরম, সূর্য ডুবছে।')
        : c > -0.1 ? 'সূর্য দিগন্তে। আলো থেকে অন্ধকারে ঢুকতেই তাপ পালাতে শুরু করে।'
        : 'রাত। তাপ ধরে রাখার বাতাস নেই, তাই মাটি জমে মাইনাস ১৮০ ডিগ্রি!';
    },
    goals: [
      { ask: 'বুধের মানুষটার থার্মোমিটার সবচেয়ে উঁচুতে তোলো।', at: [0.26, 0.42], yes: 'সূর্য মাথার ওপরে, আর মাঝে বাতাস নেই: রোদ সবচেয়ে কড়া।' },
      { ask: 'এবার সবচেয়ে ঠান্ডা সময়টা খোঁজো।', at: [0.86, 1], yes: 'রাতে বাতাসের কম্বল নেই, তাই সব তাপ মহাকাশে পালিয়ে যায়।' },
    ],
    build(k) {
      lift(k);
      starfield(k, 110, 8, 4, -2.5, 1.2, 5);
      const sun = star(k, 0.3, [1.75, 1.75, 0], { halo: '#ffb347', haloSize: 4 });
      const spin = k.group(undefined, [-0.2, 1.1, 0]);
      const keep = k.at; k.at = spin;
      const ball = body(k, 'mercury', 0.85, [0, 0, 0], { night: 0.32 });
      const kid = k.person({ shirt: '#f2f5fa', lower: '#c9d2e2', scale: 0.4 }, [0, 0, 0.84]); kid.rotation.x = Math.PI / 2;
      k.at = keep;
      const th = thermo(k, [-1.85, 0.05, 0], 2.2);
      const read = k.text('', 0.34, [-1.85, 2.7, 0]);
      return (p) => {
        const psi = p * Math.PI * 1.5, c = Math.sin(psi);
        spin.rotation.y = psi; ball.m.litBy(sun);
        const T = c > 0 ? Math.max(100, 700 * Math.pow(c, 0.25)) - 273 : -170 - 10 * clamp(-c * 3);
        th.set((T + 200) / 650, T > 200 ? '#ff5a3c' : T > 0 ? '#ffae42' : '#6fb6ff'); read.set(temp(T));
        kid.mood(c > 0.8 || c < -0.1 ? -0.6 : 0.4); kid.arms(c > 0.8 ? 1.6 : c < -0.1 ? 0.1 : 0.6);
      };
    },
  },

  'শুক্র': {
    ctl: 'বাতাস কতটা ঘন', ends: ['প্রায় নেই', 'শুক্রের আসল বাতাস'], start: 0.5,
    say: (p) => p < 0.15 ? 'বাতাস প্রায় নেই। রোদের তাপ মাটি থেকে সোজা মহাকাশে ফিরে যাচ্ছে।'
      : p < 0.6 ? 'কার্বন ডাই-অক্সাইড বাড়ছে। ফিরতি তাপের কিছুটা আটকে নিচে ফিরে আসছে।'
      : p < 0.9 ? 'ঘন বাতাস প্রায় সব তাপ আটকে রাখছে। গ্রহটা গরম থেকে আরও গরম হচ্ছে।'
      : 'আসল শুক্রের মতো: প্রায় ৪৬৫ ডিগ্রি! বুধ সূর্যের বেশি কাছে, তবু শুক্রই বেশি গরম।',
    goals: [
      { ask: 'শুক্রকে বুধের চেয়েও গরম করে দাও।', at: [0.9, 1], yes: 'ঘন কার্বন ডাই-অক্সাইড কম্বলের মতো তাপ আটকে রাখে। একে বলে গ্রিনহাউস প্রভাব।' },
      { ask: 'এমন বাতাস দাও যাতে তাপ সহজেই পালিয়ে যায়।', at: [0, 0.12], yes: 'বাতাস পাতলা হলে তাপ আটকানোর কিছু থাকে না।' },
    ],
    build(k) {
      lift(k);
      starfield(k, 100, 8, 4, -2.5, 1.2, 6);
      const sun = star(k, 0.26, [-2.05, 1.85, 0], { halo: '#ffb347', haloSize: 4 });
      const C: [number, number, number] = [-0.2, 1.1, 0], R = 0.8;
      const ground = body(k, 'venus', R, C, { night: 0.2 });
      const cloudM = sunlit({ map: face('venusCloud'), night: 0.25, transparent: true, opacity: 0.5 });
      const cloud = k.mesh(new SphereGeometry(R * 1.07, 40, 28), cloudM as unknown as MeshBasicMaterial, C);
      const air = puff(k, '#ffd98a', 2.6, C, 0.3);
      const inA = [-0.35, 0, 0.35].map((dy) => k.arrow('#ffd24a', [1, 0, 0], [C[0] - 1.45, C[1] + dy + 0.15, 0.3], 0.035));
      inA.forEach((a) => a.set(0.62));
      const outA = [0.5, 0.95, 1.4].map((a) => k.arrow('#ff6b4a', [Math.cos(a), Math.sin(a), 0], [C[0] + Math.cos(a) * R * 1.05, C[1] + Math.sin(a) * R * 1.05, 0.25], 0.035));
      const backA = [0.72, 1.18].map((a) => k.arrow('#ff6b4a', [-Math.cos(a), -Math.sin(a), 0], [C[0] + Math.cos(a) * R * 1.75, C[1] + Math.sin(a) * R * 1.75, 0.25], 0.035));
      const th = thermo(k, [1.75, 0.05, 0], 2.0);
      const v430 = (430 + 60) / 540; k.box(glow('#ffd24a'), 0.32, 0.025, 0.02, [1.75, 0.05 + th.at(v430), 0.12]);
      k.text('বুধ', 0.28, [2.2, 0.05 + th.at(v430), 0], '#ffe08a');
      const read = k.text('', 0.28, [1.75, 2.5, 0]);
      return (p, t) => {
        ground.rotation.y = -t * 0.04; cloud.rotation.y = -t * 0.12; ground.m.litBy(sun); cloudM.litBy(sun);
        cloudM.opacity = lerp(0.05, 0.97, p); fade(air, lerp(0.05, 0.55, p));
        const T = p < 0.85 ? lerp(-60, 400, Math.pow(p / 0.85, 1.3)) : lerp(400, 465, ramp(p, 0.85, 0.95));
        th.set((T + 60) / 540, T > 300 ? '#ff4a2a' : T > 100 ? '#ff8a3c' : '#ffc06a'); read.set(p > 0.94 ? '৪৬৫°' : '');
        const wob = 1 + Math.sin(t * 4) * 0.05;
        outA.forEach((a) => a.set((1 - p) * 0.75 * wob)); backA.forEach((a) => a.set(ramp(p, 0.15, 0.8) * 0.5 * wob));
      };
    },
  },

  'পৃথিবী': {
    ctl: 'বছরের কোন মাস', ends: ['জানুয়ারি', 'ডিসেম্বর'], start: 0.25,
    say: (p) => {
      const d = p * 365, dec = 23.44 * Math.sin(TAU * (d - 80) / 365.25);
      return dec > 15 ? 'উত্তর মেরু সূর্যের দিকে হেলে আছে। বাংলাদেশে দুপুরের সূর্য প্রায় মাথার ওপরে, তাই গরম।'
        : dec < -15 ? 'উত্তর মেরু সূর্য থেকে দূরে হেলে। দুপুরের সূর্যও নিচু, রোদ তেরছা, তাই শীত।'
        : 'পৃথিবী হেলে থাকলেও এখন দুই গোলার্ধ প্রায় সমান রোদ পায়। দিন আর রাত প্রায় সমান।';
    },
    goals: [
      { ask: 'কোন মাসে বাংলাদেশে দুপুরের সূর্য প্রায় ঠিক মাথার ওপরে?', at: [0.42, 0.52], yes: 'জুনে উত্তর দিক সূর্যের দিকে হেলে থাকে। ২৩.৫ ডিগ্রি হেলার ফলেই ঋতু।' },
      { ask: 'এবার দুপুরের সূর্য সবচেয়ে নিচু, এমন মাস খোঁজো।', at: [0.93, 1], yes: 'ডিসেম্বরে উত্তর দিক সূর্য থেকে দূরে হেলে থাকে। রোদ তেরছা পড়ে, তাই শীত।' },
    ],
    build(k) {
      lift(k);
      starfield(k, 120, 9, 5, -3.2, 1.4, 7);
      const plane = k.group(undefined, [0, 0.35, 0]); plane.rotation.x = 0.3;
      const keep = k.at; k.at = plane;
      const sun = star(k, 0.36, [0, 0, 0], { halo: '#ffb347', haloSize: 3.2 });
      const R = 1.4; orbit(k, R, [0, 0, 0], '#7f8fd0', 0.5);
      const tiltG = k.group(); tiltG.rotation.z = 23.44 * deg;
      k.at = tiltG; const spin = k.group(); k.at = spin;
      const earth = body(k, 'earth', 0.4, [0, 0, 0], { night: 0.25 });
      const lat = 23.7 * deg; k.ball(glow('#57e4a0'), 0.05, [Math.cos(lat) * 0.405, Math.sin(lat) * 0.405, 0]);
      k.at = tiltG; k.rod(glow('#e6ecff'), 0.015, 1.3, [0, 0, 0]);
      k.at = keep;
      // The noon sun over Bangladesh, drawn as a little sky above everything.
      const sky = k.group(undefined, [0, 1.45, 0]); sky.scale.setScalar(1.6);
      k.at = sky;
      k.box(flat('#5e8a4a'), 2.0, 0.05, 0.05, [0, 0, 0]);
      k.box('#e9d7b8', 0.16, 0.14, 0.1, [0, 0.07, 0]); k.cone('#c0563a', 0.14, 0.1, [0, 0.19, 0]);
      k.mesh(new RingGeometry(0.88, 0.9, 48, 1, 0, Math.PI), flat('#8394c8', 0.5));
      const nsun = k.ball(glow('#ffd65a'), 0.1);
      const beam = k.box(flat('#ffe48a', 0.55), 1, 0.014, 0.014);
      const word = k.text('', 0.21, [0, 1.12, 0], '#ffe9a8');
      k.text('দক্ষিণ', 0.2, [-0.75, -0.15, 0], '#c9d4ff');
      k.at = keep;
      const month = k.text('', 0.32, [0, 0, 0], '#bfe0ff');
      const w = new Vector3();
      return (p, t) => {
        const d = p * 365, th = TAU * (d - 172) / 365.25;
        tiltG.position.set(R * Math.cos(th), 0, -R * Math.sin(th));
        spin.rotation.y = t * 0.8; earth.m.litBy(sun);
        w.copy(tiltG.position).applyEuler(plane.rotation).add(plane.position);
        month.set(MONTHS[Math.min(11, Math.floor(p * 12))]!); month.position.set(w.x, w.y - 0.62, w.z + 0.2);
        const dec = 23.44 * Math.sin(TAU * (d - 80) / 365.25), alt = 90 - Math.abs(23.7 - dec), a = alt * deg;
        // Seen looking east: south on the left.
        const side = dec > 23.7 ? 1 : -1, x = side * Math.cos(a) * 0.89, y = Math.sin(a) * 0.89;
        const bl = Math.hypot(x, y - 0.2); nsun.position.set(x, y, 0.02); beam.scale.x = bl; beam.position.set(x / 2, (y + 0.2) / 2, 0); beam.rotation.z = Math.atan2(y - 0.2, x);
        word.set(`দুপুরের সূর্য ${num(alt)}° উঁচুতে`);
      };
    },
  },

  'মঙ্গল': {
    ctl: 'বাতাস কতটা ঘন', ends: ['আজকের মতো পাতলা', 'প্রাচীন ঘন বাতাস'], start: 0,
    say: (p) => p < 0.2 ? 'আজ মঙ্গলের বাতাস পৃথিবীর একশো ভাগের এক ভাগ। এত পাতলা বাতাসে তরল পানি টেকে না।'
      : p < 0.6 ? 'বাতাস ঘন হচ্ছে, চাপ বাড়ছে। নিচু জায়গায় পানি জমতে শুরু করেছে।'
      : 'ঘন বাতাসের নিচে হ্রদ আর নদী! প্রায় ৩৫০ কোটি বছর আগে মঙ্গল এমনই ছিল।',
    goals: [
      { ask: 'মঙ্গলের শুকনো খাতে আবার পানি ফিরিয়ে আনো।', at: [0.65, 1], yes: 'বাতাস ঘন হলে চাপ বাড়ে, তখন পানি না ফুটে না উড়ে তরল থাকতে পারে।' },
      { ask: 'এবার আজকের মঙ্গল বানাও।', at: [0, 0.12], yes: 'চাপ খুব কম হলে পানি হয় জমে বরফ হয়, নয়তো বাষ্প হয়ে উড়ে যায়।' },
    ],
    build(k) {
      lift(k);
      starfield(k, 120, 8, 4, -2.5, 1.2, 8);
      const sun = star(k, 0.22, [-1.55, 2.3, 0], { halo: '#ffb347', haloSize: 4 });
      const C: [number, number, number] = [0, 1.15, 0];
      const spin = k.group(undefined, C);
      const keep = k.at; k.at = spin;
      const ground = body(k, 'mars', 1.1, [0, 0, 0], { night: 0.35 });
      const wetM = sunlit({ map: face('marsWet'), night: 0.35, transparent: true, opacity: 0 });
      k.mesh(new SphereGeometry(1.106, 48, 32), wetM as unknown as MeshBasicMaterial);
      k.at = keep;
      const fillLamp = k.group(undefined, [-5, 3.5, 6]);
      const air = puff(k, '#ff9f6a', 2.9, C, 0.1);
      const airB = puff(k, '#8fc4ff', 2.7, C, 0);
      const moons = [0, 1].map((i) => { const m = k.ico(mat('#7a6a5c'), i ? 0.05 : 0.08, [0, 0, 0], 1); m.scale.set(1.3, 0.9, 1); return m; });
      k.text('মঙ্গল', 0.3, [0, 2.55, 0], '#ffc7a8');
      return (p, t) => {
        spin.rotation.y = t * 0.15; ground.m.litBy(fillLamp); wetM.litBy(fillLamp); void sun;
        wetM.opacity = ramp(p, 0.25, 0.85) * 0.95; fade(air, lerp(0.08, 0.3, p)); fade(airB, ramp(p, 0.3, 1) * 0.35);
        moons.forEach((m, i) => { const r = i ? 1.5 : 1.3, a = t * (i ? 0.3 : 0.7) + i * 2; m.position.set(C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r * 0.12, Math.sin(a) * r); });
      };
    },
  },

  'বৃহস্পতি': {
    ctl: 'কত দ্রুত পাক খায়', ends: ['খুব ধীরে', '১০ ঘণ্টায় এক পাক'], start: 0.3,
    say: (p) => p < 0.25 ? 'ধীরে ঘুরলে মেঘগুলো টেনে লম্বা করার কেউ নেই। ছোপ ছোপ এলোমেলো।'
      : p < 0.75 ? 'পাক যত দ্রুত, মেঘ তত পুবে-পশ্চিমে টানা পড়ে লম্বা ডোরা হয়।'
      : 'মাত্র ১০ ঘণ্টায় এক দিন! মেঘ রঙিন ডোরায় সাজানো, আর লাল দাগটা পৃথিবীর চেয়েও বড় এক ঝড়।',
    goals: [
      { ask: 'মেঘগুলোকে লম্বা রঙিন ডোরায় টেনে দাও।', at: [0.8, 1], yes: 'বৃহস্পতি সব গ্রহের চেয়ে দ্রুত ঘোরে। সেই পাকে মেঘ ডোরায় টানা পড়ে।' },
      { ask: 'ধীরে ঘুরলে মেঘ কেমন হতো, দেখো।', at: [0, 0.15], yes: 'পাক কম হলে মেঘ টানা পড়ে না, এলোমেলো ছোপ থাকে।' },
    ],
    build(k) {
      lift(k);
      starfield(k, 110, 8, 4, -2.5, 1.2, 9);
      const lamp = k.group(undefined, [-6, 3, 8]);
      const C: [number, number, number] = [-0.1, 1.2, 0];
      const spin = k.group(undefined, C); spin.rotation.z = 3 * deg;
      const keep = k.at; k.at = spin;
      const jup = body(k, 'jupiter', 1.1, [0, 0, 0], { night: 0.28, seg: 64 });
      const blotM = sunlit({ map: face('jupiterBlotch'), night: 0.28, transparent: true, opacity: 1 });
      k.mesh(new SphereGeometry(1.106, 64, 40), blotM as unknown as MeshBasicMaterial);
      k.at = keep;
      const moons = [0.045, 0.04, 0.06, 0.055].map((r, i) => k.ball(mat(['#e8c75a', '#d9d2c2', '#a89a88', '#6e655c'][i]!), r));
      const earth = body(k, 'earth', 0.1, [1.6, 0.25, 0.4], { night: 0.2 });
      k.text('পৃথিবী', 0.28, [1.6, -0.05, 0.4], '#bfe0ff');
      const day = k.text('', 0.26, [-0.1, 2.6, 0], '#ffe2b0');
      let a = 0;
      return (p, t, dt) => {
        a += dt * lerp(0.05, 1.3, p); spin.rotation.y = a + 0.9; jup.m.litBy(lamp); blotM.litBy(lamp); earth.m.litBy(lamp);
        blotM.opacity = 1 - ramp(p, 0.15, 0.8);
        moons.forEach((m, i) => { const r = 1.45 + i * 0.16, w = 0.9 / (i + 1), q = t * w + i * 1.7; m.position.set(C[0] + Math.cos(q) * r, C[1] + Math.sin(q) * r * 0.06, Math.sin(q) * r * 0.5); });
        day.set(p > 0.9 ? 'এক দিন: ১০ ঘণ্টা' : '');
      };
    },
  },

  'শনি': {
    ctl: 'কোন বছর পৃথিবী থেকে দেখছ', ends: ['২০১৭', '২০৩২'], start: 0.25, eye: 1,
    say: (p) => {
      const y = 2017 + p * 15, B = Math.abs(26.7 * Math.sin(TAU * (y - 2025.2) / 29.46));
      return B > 20 ? 'বলয় অনেকখানি খোলা। আমরা তাকে একটু ওপর বা নিচ থেকে দেখছি।'
        : B > 4 ? 'বলয় সরু হয়ে আসছে, কারণ আমরা তাকে ক্রমে পাশ থেকে দেখছি।'
        : 'বলয় ঠিক কিনারা থেকে দেখা যাচ্ছে! চওড়া হলেও পুরু মাত্র দশ মিটারের মতো, তাই প্রায় অদৃশ্য।';
    },
    goals: [
      { ask: 'কোন বছর শনির বলয় প্রায় হারিয়ে গিয়েছিল?', at: [0.5, 0.6], yes: '২০২৫ সালে আমরা বলয় ঠিক কিনারা থেকে দেখেছি। এত পাতলা যে প্রায় দেখাই যায়নি।' },
      { ask: 'এবার বলয় আবার পুরো খুলে যাক, তবে নিচের দিকটা দেখা যাক।', at: [0.9, 1], yes: 'শনি ২৯ বছরে সূর্যকে ঘোরে। তার হেলানো বলয়ের ওপর আর নিচের পিঠ পালা করে আমাদের দিকে ফেরে।' },
    ],
    build(k) {
      lift(k);
      starfield(k, 110, 8, 4, -2.5, 1.2, 10);
      const lamp = k.group(undefined, [5, 3, 9]);
      const tilt = k.group(undefined, [0, 1.2, 0]);
      const keep = k.at; k.at = tilt;
      const sat = body(k, 'saturn', 0.72, [0, 0, 0], { night: 0.2 }); sat.scale.y = 0.9;
      const rings = new MeshBasicMaterial({ map: ringFace([[0.52, '#a8977a', 0.35], [0.58, '#cbb894', 0.7], [0.7, '#e3d3ae', 0.95], [0.8, '#d9c7a0', 0.9], [0.83, '#20180f', 0.05], [0.86, '#cdbb95', 0.8], [0.97, '#b7a684', 0.6], [1, '#b7a684', 0]]), transparent: true, side: DoubleSide, depthWrite: false, toneMapped: false });
      k.mesh(new RingGeometry(0.95, 1.85, 96), rings, [0, 0, 0], [-Math.PI / 2, 0, 0]);
      k.at = keep;
      const year = k.text('', 0.34, [0, 2.55, 0], '#ffe2b0');
      return (p, t) => {
        const y = 2017 + p * 15, B = -26.7 * Math.sin(TAU * (y - 2025.2) / 29.46);
        tilt.rotation.set(B * deg, 0, 0); sat.rotation.y = t * 0.3; sat.m.litBy(lamp);
        year.set(`${bn(String(Math.floor(y)))} সাল`);
      };
    },
  },

  'ইউরেনাস': {
    ctl: 'ইউরেনাসের বছর কতটা পেরোল', ends: ['শুরু', '৮৪ পৃথিবী-বছর'], start: 0,
    say: (p) => {
      const s = Math.sin(p * TAU), y = Math.round(p * 84);
      return Math.abs(s) < 0.2 ? `${num(y)} বছর: সূর্য বিষুবরেখার ওপরে। দুই মেরুই পালা করে দিন-রাত পায়।`
        : s > 0 ? `${num(y)} বছর: উত্তর মেরু সূর্যের দিকে ফেরানো। সেখানে টানা দিন, সূর্য ডোবেই না!`
        : `${num(y)} বছর: এবার উত্তর মেরু সূর্যের উল্টো দিকে। সেখানে টানা রাত, বহু বছর ধরে।`;
    },
    goals: [
      { ask: 'উত্তর মেরুর মাথার ঠিক ওপরে সূর্য, এমন সময় খোঁজো।', at: [0.19, 0.31], yes: 'ইউরেনাস প্রায় শুয়ে ঘোরে, তাই একটা মেরু সরাসরি সূর্যের দিকে ফিরতে পারে।' },
      { ask: 'এবার উত্তর মেরুতে লম্বা রাত নামাও।', at: [0.6, 0.9], yes: 'প্রতিটি মেরুতে প্রায় ৪২ বছর দিন, তারপর ৪২ বছর রাত।' },
    ],
    build(k) {
      lift(k);
      starfield(k, 110, 8, 4, -2.5, 1.2, 11);
      const C: [number, number, number] = [0.35, 1.1, 0];
      const lamp = k.group();
      const tilt = k.group(undefined, C); tilt.rotation.set(0, 0.6, -98 * deg);
      const keep = k.at; k.at = tilt;
      const spin = k.group(); k.at = spin;
      const u = body(k, 'uranus', 0.95, [0, 0, 0], { night: 0.25 });
      k.at = tilt;
      for (const r of [1.3, 1.38, 1.46]) k.ring(flat('#9fb3c8', 0.55), r, 0.007);
      k.rod(glow('#e6ecff'), 0.016, 2.4, [0, 0, 0]);
      const flag = k.ball(glow('#ffd24a'), 0.09, [0, 1.22, 0]);
      k.at = keep;
      k.text('উত্তর মেরু', 0.28, [C[0] + 1.2, C[1] + 0.55, 0], '#e6ecff');
      // The little map: the sun in the middle, Uranus on its 84-year path, its axis always pointing the same way.
      const map = k.group(undefined, [-1.3, 2.25, 0]); map.rotation.set(0.5, 0.6, 0); k.at = map;
      star(k, 0.11, [0, 0, 0], { halo: '#ffb347', haloSize: 4 });
      orbit(k, 0.62, [0, 0, 0], '#8fa0d8', 0.6);
      const mini = k.group(); k.at = mini; k.ball(mat('#a6dfe6'), 0.07); k.rod(glow('#e6ecff'), 0.01, 0.26, [0, 0, 0], [0, 0, -98 * deg]);
      k.at = keep;
      const ray = k.arrow('#ffd24a', [1, 0, 0], [0, 0, 0], 0.04);
      const state = k.text('', 0.3, [C[0] + 0.3, 2.6, 0]);
      return (p, t) => {
        const ph = p * TAU, ux = -Math.sin(ph), uz = -Math.cos(ph);
        mini.position.set(ux * 0.62, 0, uz * 0.62);
        // The same direction in the big picture, turned as the planet is.
        const wx = ux * Math.cos(0.6) + uz * Math.sin(0.6), wz = -ux * Math.sin(0.6) + uz * Math.cos(0.6);
        lamp.position.set(C[0] - wx * 8, C[1], C[2] - wz * 8);
        spin.rotation.y = t * 0.6; u.m.litBy(lamp);
        const dx = -wx, dz = -wz; ray.position.set(C[0] + dx * 1.95, C[1] - 0.55, dz * 1.95); ray.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(-dx, 0, -dz)); ray.set(0.6);
        const s = Math.sin(ph); paint(flag, s > 0.05 ? '#ffd24a' : '#4a5a8a');
        state.set(s > 0.05 ? 'উত্তর মেরুতে দিন' : s < -0.05 ? 'উত্তর মেরুতে রাত' : 'দিন-রাত পালা করে');
      };
    },
  },

  'নেপচুন': {
    ctl: 'ভেতর থেকে কত তাপ বেরোয়', ends: ['একটুও না', 'আসল নেপচুন'], start: 0.1,
    say: (p) => p < 0.2 ? 'সূর্য এত দূরে যে নেপচুন রোদ পায় খুব সামান্য। শুধু এই রোদে বাতাস বেশি জোরে বইত না।'
      : p < 0.85 ? 'ভেতরের তাপ উঠে আসছে, গ্যাস ফুলছে আর ছুটছে। মেঘ দ্রুত ঘুরছে, ঝড় জাগছে।'
      : 'নেপচুন সূর্যের দেওয়া তাপের প্রায় ২.৬ গুণ ছাড়ে। তাই বাতাস ঘণ্টায় ২,১০০ কিমি, শব্দের চেয়েও দ্রুত!',
    goals: [
      { ask: 'সৌরজগতের সবচেয়ে জোরালো বাতাস বইয়ে দাও।', at: [0.88, 1], yes: 'নেপচুনের ঝড়ের শক্তি আসে তার ভেতরের তাপ থেকে, দূরের সূর্য থেকে নয়।' },
      { ask: 'ভেতরের তাপ বন্ধ করলে মেঘ কেমন চলে, দেখো।', at: [0, 0.08], yes: 'এত দূরে রোদ খুব দুর্বল, ভেতরের তাপ না থাকলে বাতাস ঝিমিয়ে পড়ত।' },
    ],
    build(k) {
      lift(k);
      starfield(k, 120, 8, 4, -2.5, 1.2, 12);
      const sun = star(k, 0.07, [-2.0, 2.1, 0], { halo: '#ffe0a0', haloSize: 5 });
      const lamp = k.group(undefined, [-6, 4, 6]);
      const C: [number, number, number] = [0.1, 1.15, 0], R = 0.95;
      const spin = k.group(undefined, C);
      const keep = k.at; k.at = spin;
      const nep = body(k, 'neptune', R, [0, 0, 0], { night: 0.18 });
      k.at = keep;
      const bands = [-0.55, -0.3, 0.05, 0.35, 0.6].map((la, i) => {
        const g = k.group(undefined, [C[0], C[1] + Math.sin(la) * R * 1.01, C[2]]);
        const kk = k.at; k.at = g; k.ring(flat('#eef6ff', 0.9), Math.cos(la) * R * 1.015, 0.012, [0, 0, 0], [-Math.PI / 2, 0, 0], 0.5 + (i % 3) * 0.25); k.at = kk;
        return g;
      });
      const heat = [0.3, 1.3, 2.3, 3.3, 4.3, 5.3].map((a) => k.arrow('#ff7a4a', [Math.cos(a), Math.sin(a), 0], [C[0] + Math.cos(a) * R * 1.05, C[1] + Math.sin(a) * R * 1.05, 0.2], 0.035));
      const sunA = k.arrow('#ffd24a', [1, -0.5, 0], [-1.85, 2.0, 0], 0.025); sunA.set(0.35);
      const wind = k.text('', 0.26, [C[0], 2.55, 0], '#d6e6ff');
      let a = 0;
      return (p, t, dt) => {
        a += dt * lerp(0.08, 2.4, p); nep.m.litBy(lamp); void sun;
        spin.rotation.y = a * 0.25;
        bands.forEach((g, i) => { g.rotation.y = a * (i % 2 ? 1 : 1.35) + i; });
        heat.forEach((h, i) => h.set(p * (0.55 + Math.sin(t * 3 + i) * 0.08)));
        wind.set(p > 0.85 ? 'বাতাস: ঘণ্টায় ২,১০০ কিমি' : '');
      };
    },
  },

  'প্লুটো': {
    ctl: 'কোন সাল', ends: ['১৯৩০, খোঁজ মিলল', '২১৭৮'], start: 0,
    say: (p) => {
      const y = 1930 + p * 248;
      return y >= 1979.5 && y < 2000 ? `${bn(String(Math.floor(y)))}: প্লুটো এখন নেপচুনের চেয়েও সূর্যের কাছে! তবু ধাক্কা লাগে না।`
        : p > 0.97 ? '২১৭৮: আবিষ্কারের পর প্লুটো এই প্রথম সূর্যকে পুরো এক পাক ঘুরে এল।'
        : `${bn(String(Math.floor(y)))}: প্লুটো তার লম্বাটে পথে চলছে। এক পাক দিতে লাগে ২৪৮ বছর।`;
    },
    goals: [
      { ask: 'কোন সময়ে প্লুটো নেপচুনের চেয়েও সূর্যের কাছে ছিল?', at: [0.2, 0.2805], yes: 'প্লুটোর পথ লম্বাটে। ১৯৭৯ থেকে ১৯৯৯ পর্যন্ত সে নেপচুনের পথের ভেতরে ছিল।' },
      { ask: 'আবিষ্কারের পর প্লুটো প্রথমবার পুরো এক পাক শেষ করবে কবে?', at: [0.95, 1], yes: 'প্লুটোর এক বছর পৃথিবীর ২৪৮ বছর। ১৯৩০ সালে খোঁজ মেলার পর এক পাক শেষ হবে ২১৭৮ সালে।' },
    ],
    build(k) {
      lift(k);
      starfield(k, 140, 9, 5, -3, 0.6, 13);
      const dia = k.group(); dia.rotation.x = 0.75; const keep = k.at; k.at = dia;
      const s = 0.042;
      const sun = star(k, 0.14, [0, 0.4, 0], { halo: '#ffb347', haloSize: 5 });
      orbit(k, 30.07 * s, [0, 0.4, 0], '#5f7fe0', 0.6);
      const a = 39.48, e = 0.2488, I = 17.14 * deg, Om = 110.3 * deg, w = 113.8 * deg;
      const at = (M: number) => {
        const E = kepler(M, e), xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
        const r = Math.hypot(xp, yp), u = w + Math.atan2(yp, xp);
        const X = r * (Math.cos(Om) * Math.cos(u) - Math.sin(Om) * Math.sin(u) * Math.cos(I)), Y = r * (Math.sin(Om) * Math.cos(u) + Math.cos(Om) * Math.sin(u) * Math.cos(I)), Z = r * Math.sin(u) * Math.sin(I);
        return { r, v: [X * s, 0.4 + Z * s, -Y * s] as [number, number, number] };
      };
      const path: [number, number, number][] = []; for (let i = 0; i < 64; i++) path.push(at(i / 64 * TAU).v);
      k.tube(flat('#d8b898', 0.6), path, 0.008, true);
      const now = at(TAU * (2026 - 1989.75) / 247.9).v; k.ball(glow('#57e4a0'), 0.035, now); k.text('আজ', 0.28, [now[0] + 0.1, now[1] - 0.32, now[2]], '#9dffcb');
      const pl = body(k, 'pluto', 0.24, [0, 0, 0], { night: 0.3 });
      const np = body(k, 'neptune', 0.21, [0, 0, 0], { night: 0.3 });
      const pn = k.text('প্লুটো', 0.3, [0, 0, 0], '#f4e2c6'), nn = k.text('নেপচুন', 0.3, [0, 0, 0], '#bcd0ff');
      k.at = keep;
      const year = k.text('', 0.36, [0, 2.3, 0], '#ffe2b0');
      return (p, t) => {
        const y = 1930 + p * 248, P = at(TAU * (y - 1989.75) / 247.9);
        pl.position.set(...P.v); pl.rotation.y = -Math.PI / 2 + t * 0.2; pl.m.litBy(sun);
        const L = (355 + 2.1845 * (y - 2023.7)) * deg; np.position.set(Math.cos(L) * 30.07 * s, 0.4, -Math.sin(L) * 30.07 * s); np.m.litBy(sun);
        pn.position.set(P.v[0], P.v[1] + 0.42, P.v[2]); nn.position.set(np.position.x, 0.8, np.position.z);
        year.set(`${bn(String(Math.floor(y)))} সাল`);
      };
    },
  },

  'গ্রহাণু বলয়': {
    ctl: 'বৃহস্পতির টান', ends: ['নেই', 'আসল বৃহস্পতি'], start: 0.5, tap: 'সব পাথর জড়ো করো',
    say: (p) => p < 0.15 ? 'বৃহস্পতি না থাকলে পাথরগুলো জোড়া লেগে লেগে হয়তো একটা ছোট গ্রহ হয়ে যেত।'
      : p < 0.8 ? 'বৃহস্পতির টান পাথরগুলোকে নাড়িয়ে দিচ্ছে, তাই তারা জোড়া লাগতে পারছে না।'
      : 'আসল বলয়: লক্ষ লক্ষ পাথর, কিন্তু মাঝে বিশাল ফাঁকা। মহাকাশযান সহজেই পেরিয়ে যায়।',
    goals: [
      { ask: 'বৃহস্পতি না থাকলে পাথরগুলো কী করত? দেখো।', at: [0, 0.1], yes: 'টান না থাকলে পাথরেরা ধীরে ধীরে জুড়ে একটা গ্রহ গড়ে তুলতে পারত।' },
      { ask: 'আসল গ্রহাণু বলয় বানাও: পাথর ছড়িয়ে থাকুক।', at: [0.85, 1], yes: 'বৃহস্পতির প্রবল টানেই এরা আজও আলাদা আলাদা টুকরো।' },
    ],
    build(k) {
      lift(k);
      starfield(k, 140, 9, 5, -3, 0.6, 14);
      const dia = k.group(); dia.rotation.x = 0.62; k.at = dia;
      k.disc(flat('#2a3a7a', 0.5), 2.45, [0, 0.29, 0]);
      const sun = star(k, 0.3, [0, 0.3, 0], { halo: '#ffb347', haloSize: 4 });
      orbit(k, 0.85, [0, 0.3, 0], '#d98a6a', 0.5); const mars = body(k, 'mars', 0.1, [0.85, 0.3, 0]);
      orbit(k, 2.15, [0, 0.3, 0], '#d9b48a', 0.5); const jup = body(k, 'jupiter', 0.32, [0, 0.3, 0], { night: 0.2 });
      const N = 320, rocks = k.swarm('#a89880', N, 0.03, 'ball'); const r0 = rng(21);
      const home = Array.from({ length: N }, () => ({ r: 1.2 + r0() * 0.6, a: r0() * TAU, y: (r0() - 0.5) * 0.12, s: 0.5 + r0() * 1.3, cx: (r0() - 0.5), cy: (r0() - 0.5), cz: (r0() - 0.5) }));
      const moon = body(k, 'moon', 0.3, [1.95, 0.3, 1.4], { night: 0.25 });
      k.text('চাঁদ', 0.28, [1.95, 0.3, 1.95], '#e6e6e6');
      let g = 0;
      return {
        update(p, t, dt) {
          g = Math.max(0, g - dt * 0.25);
          const spread = ramp(p, 0.05, 0.65), ca = t * 0.25;
          const cc = [Math.cos(ca) * 1.5, 0.3, -Math.sin(ca) * 1.5];
          for (let i = 0; i < N; i++) {
            const h = home[i]!, a = h.a + t * 0.5 / Math.pow(h.r, 1.5);
            let x = lerp(cc[0]! + h.cx * 0.24, Math.cos(a) * h.r, spread), y = lerp(cc[1]! + h.cy * 0.24, 0.3 + h.y, spread), z = lerp(cc[2]! + h.cz * 0.24, -Math.sin(a) * h.r, spread);
            const gg = ramp(g, 0, 0.6); x = lerp(x, 1.4 + h.cx * 0.12, gg); y = lerp(y, 0.3 + h.cy * 0.12, gg); z = lerp(z, 1.4 + h.cz * 0.12, gg);
            rocks.put(i, x, y, z, h.s * lerp(1, 0.55, gg));
          }
          rocks.done();
          const ja = t * 0.06 + 2; jup.position.set(Math.cos(ja) * 2.15, 0.3, -Math.sin(ja) * 2.15); jup.scale.setScalar(Math.max(0.001, p)); jup.visible = p > 0.02; jup.m.litBy(sun);
          const ma = t * 0.4; mars.position.set(Math.cos(ma) * 0.85, 0.3, -Math.sin(ma) * 0.85); mars.m.litBy(sun); moon.m.litBy(sun);
        },
        poke() { g = 1; },
      };
    },
  },

  'ধূমকেতু': {
    ctl: 'পথের কোথায় আছে', ends: ['আসছে', 'ফিরে যাচ্ছে'], start: 0.05,
    say: (p) => {
      const d = Math.abs(p - 0.5);
      return d < 0.1 ? 'সূর্যের একদম কাছে! বরফ সবচেয়ে বেশি গলছে, লেজ সবচেয়ে লম্বা।'
        : p < 0.5 ? (d > 0.35 ? 'দূরে, ঠান্ডায় ধূমকেতু শুধু বরফ-ধুলোর একটা তাল। লেজ প্রায় নেই।' : 'সূর্যের দিকে আসছে, বরফ গলছে, লেজ পেছনে লম্বা হচ্ছে।')
        : 'ফিরে যাচ্ছে, তবু লেজ সূর্যের উল্টো দিকে। তাই এখন লেজটা সামনে!';
    },
    goals: [
      { ask: 'লেজ সবচেয়ে লম্বা কখন হয়?', at: [0.43, 0.57], yes: 'সূর্যের যত কাছে, তত বেশি বরফ গলে গ্যাস আর ধুলো ছোটে।' },
      { ask: 'ধূমকেতু লেজ সামনে রেখে ছুটছে, এমন জায়গা খোঁজো।', at: [0.62, 1], yes: 'সূর্যের আলো আর সৌরবায়ু লেজকে সব সময় সূর্যের উল্টো দিকে ঠেলে।' },
    ],
    build(k) {
      lift(k);
      starfield(k, 130, 8, 4, -2.5, 1.2, 15);
      const S: [number, number, number] = [-1.25, 1.25, 0];
      const sun = star(k, 0.32, S, { halo: '#ffb347', haloSize: 3.4 });
      const a = 1.6, e = 0.62, b = a * Math.sqrt(1 - e * e);
      const pts: [number, number, number][] = []; for (let i = 0; i < 64; i++) { const E = i / 64 * TAU; pts.push([S[0] + a * (Math.cos(E) - e) * -1, S[1] + b * Math.sin(E), 0]); }
      k.tube(flat('#7f8fd0', 0.5), pts, 0.012, true);
      k.mesh(new RingGeometry(0, 1, 64), flat('#2a3a7a', 0.5), [S[0] + a * e, S[1], -0.05]).scale.set(a, b, 1);
      const nuc = k.ico(mat('#8a8078'), 0.11, [0, 0, 0], 1); nuc.scale.set(1.3, 0.9, 1);
      const coma = puff(k, '#cfe8ff', 0.5, [0, 0, 0], 0.7, true);
      const ion = k.cone(flat('#7fc4ff', 0.55), 0.11, 1);
      const dustM = flat('#ffe0a0', 0.35); const dust = k.tube(dustM, [[0, 0, 0], [0.5, 0.05, 0], [1, 0.15, 0]], 0.06);
      const vel = k.arrow('#ffffff', [1, 0, 0], [0, 0, 0], 0.02);
      const up = new Vector3(0, 1, 0), dir = new Vector3();
      let last = -1;
      return (p, t) => {
        const M = (p - 0.5) * TAU * 0.86, E = kepler(M, e);
        const x = S[0] - a * (Math.cos(E) - e), y = S[1] + b * Math.sin(E), r = Math.hypot(x - S[0], y - S[1]);
        nuc.position.set(x, y, 0.05); nuc.rotation.z = t; coma.position.copy(nuc.position);
        const act = clamp(0.12 / (r * r)), L = 0.08 + act * 1.7; coma.scale.setScalar(0.18 + act * 0.6);
        dir.set(x - S[0], y - S[1], 0).normalize();
        ion.quaternion.setFromUnitVectors(up, dir.clone().negate()); ion.scale.set(1 + act, L, 1 + act); ion.position.set(x + dir.x * L * 0.5, y + dir.y * L * 0.5, 0);
        // Motion: derivative of the ellipse, used to curl the dust tail back along the path.
        const dx = a * Math.sin(E), dy = b * Math.cos(E), m = Math.hypot(dx, dy) || 1, vx = dx / m, vy = dy / m;
        if (Math.abs(p - last) > 0.002) { last = p; const l2 = L * 0.8; k.bend(dust, [[x, y, -0.02], [x + dir.x * l2 * 0.5 - vx * l2 * 0.15, y + dir.y * l2 * 0.5 - vy * l2 * 0.15, -0.02], [x + dir.x * l2 - vx * l2 * 0.4, y + dir.y * l2 - vy * l2 * 0.4, -0.02]], 0.02 + act * 0.07); }
        dustM.opacity = 0.15 + act * 0.4;
        vel.position.set(x, y, 0.1); vel.quaternion.setFromUnitVectors(up, new Vector3(vx, vy, 0)); vel.set(0.4);
        sun.ball.rotation.y = t * 0.1;
      };
    },
  },

  'উল্কা': {
    ctl: 'পাথরটা কত বড়', ends: ['বালুকণা', 'বড় পাথর'], start: 0.5, tap: 'আরেকটা ছোড়ো',
    say: (p) => p < 0.25 ? 'বালুকণার মতো ছোট্ট টুকরো। অনেক ওপরেই জ্বলে ছাই, নিচে শুধু আলোর রেখা দেখা যায়।'
      : p < 0.8 ? 'বড় টুকরো আরও নিচে নামে, আরও উজ্জ্বল জ্বলে। তবু মাটিতে পৌঁছানোর আগেই শেষ।'
      : 'এত বড় যে পুরোটা পুড়ল না! মাটিতে যে টুকরো পড়ল, তার নাম উল্কাপিণ্ড।',
    goals: [
      { ask: 'বেশির ভাগ উল্কার মতো একটা বানাও: পুরো জ্বলে শেষ।', at: [0, 0.22], yes: 'বেশির ভাগ উল্কা বালুকণার চেয়েও ছোট, অনেক ওপরেই জ্বলে শেষ হয়।' },
      { ask: 'এমন পাথর ছাড়ো যেটা মাটিতে পৌঁছে উল্কাপিণ্ড হয়।', at: [0.84, 1], yes: 'বড় পাথরের বাইরেটা পুড়ে গেলেও ভেতরের অংশ মাটি পর্যন্ত টিকে যেতে পারে।' },
    ],
    build(k) {
      lift(k);
      starfield(k, 120, 8, 2.5, -2.6, 2.6, 16);
      const layers = ['#1a3c7a', '#245099', '#3466b5', '#4c86cf'];
      layers.forEach((c, i) => k.box(flat(c, 0.55), 4.2, 0.62, 0.05, [0, 2.15 - i * 0.62, -0.6]));
      k.box('#4f7d3a', 4.2, 0.18, 1.0, [0, -0.09, 0]);
      k.box('#e9d7b8', 0.3, 0.24, 0.2, [-1.4, 0.12, 0]); k.cone('#c0563a', 0.26, 0.16, [-1.4, 0.32, 0]);
      k.rod('#6b4a2a', 0.03, 0.3, [-1.0, 0.15, 0]); k.ball('#3f8a3a', 0.16, [-1.0, 0.38, 0]);
      k.text('১০০ কিমি', 0.28, [-1.75, 2.45, 0], '#c9d4ff');
      const rock = k.ico(mat('#6b5e52'), 1, [0, 0, 0], 1);
      const fire = puff(k, '#ffb35a', 0.5, [0, 0, 0], 0.95, true);
      const trailM = flat('#ffd28a', 0.6); const trail = k.box(trailM, 1, 0.04, 0.02);
      const pathM = flat('#ffb35a', 0.35); const path = k.box(pathM, 1, 0.05, 0.02);
      const stop = k.box(glow('#ffe2b0'), 0.4, 0.03, 0.03);
      const crater = k.group(() => { k.disc('#3a2c20', 0.24, [0, 0.006, 0]); k.ring('#7a6650', 0.25, 0.04, [0, 0.01, 0]); }, [0.6, 0, 0.1]);
      const left = k.ico(mat('#4a4038'), 0.07, [0.6, 0.05, 0.1], 1);
      const tag = k.text('উল্কাপিণ্ড', 0.28, [0.6, 0.55, 0.1], '#ffe2b0');
      const dir = new Vector3(-0.5, -1, 0).normalize();
      let s = 0;
      return {
        update(p, t, dt) {
          s += dt; const T = 2.6; if (s > T + 1) s = 0;
          const big = p > 0.82, size = lerp(0.035, 0.16, p), endY = big ? 0.06 : lerp(2.0, 0.75, ramp(p, 0, 0.82));
          const y0 = 3.1, x0 = 0.6 - dir.x / dir.y * (y0 - 0.06);
          const len = (y0 - endY) / -dir.y, u = clamp(s / T), d = len * u, x = x0 + dir.x * d, y = y0 + dir.y * d;
          const inAir = clamp((2.45 - y) / 0.4), done = u >= 1;
          const burn = big ? 1 - 0.4 * u : 1 - u * u;
          rock.position.set(x, y, 0.1); rock.scale.setScalar(Math.max(0.001, size * burn) * (done && !big ? 0 : 1)); rock.rotation.set(t * 3, t * 2, 0);
          fire.position.set(x, y, 0.12); fire.scale.setScalar((0.2 + size * 4) * inAir * (done ? 0 : 1) + 0.001);
          const tl = Math.min(d, 0.5 + size * 6) * inAir; trail.scale.x = Math.max(0.001, tl); trail.rotation.z = Math.atan2(dir.y, dir.x);
          trail.position.set(x - dir.x * tl / 2, y - dir.y * tl / 2, 0.08); trailM.opacity = 0.3 + size * 3; trail.visible = !done && tl > 0.02; trail.scale.y = 0.6 + size * 8;
          // Where this size of stone glows: from the top of the air down to where it is used up.
          const ya = 2.45, xa = x0 + dir.x * (y0 - ya) / -dir.y, xb = x0 + dir.x * len, pl = (ya - endY) / -dir.y;
          path.scale.set(pl, 0.4 + size * 10, 1); path.rotation.z = Math.atan2(dir.y, dir.x); path.position.set((xa + xb) / 2, (ya + endY) / 2, 0.02);
          stop.position.set(xb, endY, 0.05); stop.visible = !big;
          crater.visible = big && done; left.visible = big; left.position.set(big && done ? 0.6 : xb, big && done ? 0.05 : endY, 0.1); tag.visible = big;
        },
        poke() { s = 0; },
      };
    },
  },
};
export default scenes;
