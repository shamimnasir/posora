/** রান্নাঘরের রসায়ন: salt, sugar, soap, microbes, yeast, plastic and rust in an ordinary kitchen. */
import { type CategoryScenes, clamp, lerp, ramp, step, num, mat, metal, glass, glow, mixc, TAU } from './kit';
import type { V3 } from './kit';
import { hr, link, CPK, type Link } from './chemistry-parts';

const scenes: CategoryScenes = {
  'লবণ কেন খাবার রক্ষা করে': {
    ctl: 'মাছে কতটা লবণ মাখালে', ends: ['একটুও না', 'অনেক'], start: 0,
    say: (p) => p < 0.1 ? 'লবণ ছাড়া কাঁচা মাছ। ভেতরে অনেক পানি, তাই জীবাণু মজা করে বাড়ছে।'
      : p < 0.7 ? 'লবণ মাছের ভেতর থেকে পানি টেনে বের করছে। থালায় পানি জমছে, মাছ শুকিয়ে আসছে।'
      : 'পানি নেই, তাই জীবাণুও বাড়তে পারছে না! শুঁটকি আর আচার এভাবেই অনেক দিন ভালো থাকে।',
    goals: [
      { ask: 'মাছ থেকে জীবাণু প্রায় সরিয়ে দাও।', at: [0.75, 1], yes: 'লবণ পানি টেনে নেয়। পানি ছাড়া জীবাণু বাঁচতে বা বাড়তে পারে না।' },
    ],
    build(k) {
      k.box('#8c5a34', 3.6, 0.12, 1.6, [0, -0.06, 0]);
      k.lathe(mat('#f4f6fb', { roughness: 0.3 }), [[0, 0.01], [1.15, 0.01], [1.3, 0.1], [1.32, 0.12]], [-0.3, 0, 0]);
      const fishM = mat('#c9b6a8', { roughness: 0.5 });
      const fish = k.group(() => { const b = k.ball(fishM, 0.5, [0, 0, 0]); b.scale.set(1.6, 0.35, 0.6); k.cone(fishM, 0.32, 0.4, [0.95, 0, 0], [0, 0, Math.PI / 2]); k.ball('#1d2433', 0.05, [-0.6, 0.06, 0.24]); }, [-0.35, 0.22, 0]);
      const salt = k.swarm('#ffffff', 60, 0.035, 'box', { emissive: '#ffffff', emissiveIntensity: 0.2 });
      const puddle = k.disc(mat('#9fd6ff', { transparent: true, opacity: 0.6 }), 1, [-0.3, 0.035, 0]);
      const drops = k.swarm('#9fd6ff', 16, 0.05, 'drop', { transparent: true, opacity: 0.85 });
      const germs = k.swarm('#5fd068', 40, 0.06, 'ball', { emissive: '#2fa040', emissiveIntensity: 0.3 });
      const bar = k.bar('#5fd068', 0.35, 1.5, [1.6, 0, 0], 'জীবাণু');
      return {
        update(p, t) {
          const dry = ramp(p, 0.05, 0.8);
          fish.scale.set(1 - dry * 0.12, 1 - dry * 0.35, 1 - dry * 0.12); fishM.color.copy(mixc('#c9b6a8', '#a8865e', dry));
          for (let i = 0; i < 60; i++) salt.put(i, -0.35 + (hr(i) - 0.5) * 1.5, 0.22 + 0.17 * (1 - dry * 0.35) + Math.sqrt(1 - Math.pow((hr(i) - 0.5) * 2, 2)) * 0.02, (hr(i, 1) - 0.5) * 0.5, i < 60 * p ? 1 : 0);
          salt.done();
          puddle.scale.setScalar(Math.max(0.01, 0.3 + dry * 0.8)); puddle.visible = dry > 0.02;
          for (let i = 0; i < 16; i++) { const u = (t * 0.6 + i / 16) % 1, a = hr(i, 2) * TAU; drops.put(i, -0.35 + Math.cos(a) * (0.55 + u * 0.4), 0.22 - u * 0.15, Math.sin(a) * (0.25 + u * 0.3), p > 0.05 && dry < 0.95 ? 1 - u : 0); }
          drops.done();
          const g = Math.round(40 * (1 - ramp(p, 0.1, 0.85)));
          for (let i = 0; i < 40; i++) germs.put(i, -0.35 + (hr(i, 4) - 0.5) * 1.4, 0.42 + Math.sin(t * 3 + i) * 0.02, (hr(i, 5) - 0.5) * 0.45, i < g ? 0.7 + 0.3 * Math.sin(t * 4 + i) : 0);
          germs.done(); bar.set(g / 40);
        },
      };
    },
  },

  'চিনি কেন গলে': {
    ctl: 'চুলার আঁচ', ends: ['নেই', 'অনেক বেশি'], start: 0,
    say: (p) => p < 0.25 ? 'কড়াইয়ে সাদা চিনির দানা। দানার ভেতরে অণুগুলো সারি বেঁধে সাজানো (কেলাস)।'
      : p < 0.5 ? 'তাপে অণুগুলো জোরে কাঁপছে, সারি ভেঙে যাচ্ছে। চিনি গলে স্বচ্ছ তরল হচ্ছে।'
      : p < 0.82 ? 'আরও তাপে চিনির অণু ভেঙে নতুন পদার্থ, রং সোনালি-বাদামি। এটাই ক্যারামেল!'
      : 'বেশি তাপে চিনি পুড়ে কালো, ধোঁয়া উঠছে, তেতো। গরম চিনি ভীষণ পোড়ায়, এই রান্না বড়রাই করবে।',
    goals: [
      { ask: 'চিনিকে মজার ক্যারামেল বানাও, কিন্তু পুড়িও না।', at: [0.58, 0.8], yes: 'ক্যারামেল হলো তাপে চিনির রাসায়নিক বদল। রং আর স্বাদ দুটোই নতুন।' },
      { ask: 'চিনিকে শুধু গলিয়ে স্বচ্ছ তরল বানাও।', at: [0.3, 0.5], yes: 'তাপে কেলাসের সারি ভেঙে চিনি তরল হয়।' },
    ],
    build(k) {
      const pan = k.group(() => { k.lathe(metal('#3b404c', { roughness: 0.5 }), [[0, 0], [0.9, 0.05], [1.15, 0.38], [1.18, 0.4]]); k.box('#2a2d34', 0.9, 0.08, 0.12, [1.6, 0.35, 0]); }, [-0.6, 0.35, 0]);
      k.rod('#2a2d34', 0.75, 0.3, [-0.6, 0.15, 0]);
      const fire = k.swarm('#ffffff', 10, 0.12, 'ball', { transparent: true, opacity: 0.8, emissive: '#ff7a2a', emissiveIntensity: 1 });
      for (let i = 0; i < 10; i++) fire.tint(i, '#ff9a3a');
      const melt = k.disc(mat('#f4f1e6', { transparent: true, opacity: 0.9, roughness: 0.05 }), 0.85, [-0.6, 0.42, 0]);
      const grains = k.swarm('#ffffff', 50, 0.06, 'box', { roughness: 0.3 });
      const smoke = k.swarm('#6b6f78', 14, 0.12, 'ball', { transparent: true, opacity: 0.55 });
      k.box('#1d2433', 1.25, 1.25, 0.04, [1.3, 1.65, -0.1]);
      const mol = k.swarm('#f4f6fb', 16, 0.09, 'ball', { emissive: '#ffffff', emissiveIntensity: 0.15 });
      k.text('অণুর চোখে', 0.22, [1.3, 2.45, 0]);
      const meltM = melt.material as unknown as { color: { copy(c: unknown): void }; opacity: number };
      void pan;
      return {
        update(p, t) {
          const m = ramp(p, 0.25, 0.45), car = ramp(p, 0.5, 0.78), burn = ramp(p, 0.82, 0.97);
          for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; fire.put(i, -0.6 + Math.cos(a) * 0.5, 0.05 + Math.abs(Math.sin(t * 9 + i)) * 0.05, Math.sin(a) * 0.3 + 0.2, p > 0.03 ? 0.4 + p * 0.8 : 0); }
          fire.done();
          for (let i = 0; i < 50; i++) { const a = hr(i) * TAU, r = Math.sqrt(hr(i, 1)) * 0.75; grains.put(i, -0.6 + Math.cos(a) * r, 0.46 + hr(i, 2) * 0.08, Math.sin(a) * r, 1 - m); }
          grains.done();
          melt.visible = m > 0.02; meltM.opacity = 0.35 + m * 0.6;
          meltM.color.copy(burn > 0 ? mixc('#b5651d', '#1a1210', burn) : mixc('#f4f1e6', '#c8782a', car));
          for (let i = 0; i < 14; i++) { const u = (t * 0.4 + i / 14) % 1; smoke.put(i, -0.6 + Math.sin(i * 2 + t) * 0.3 * u, 0.6 + u * 1.6, Math.cos(i) * 0.2, burn * (1 - u) * (0.6 + u)); }
          smoke.done();
          const jig = 0.02 + p * 0.1;
          for (let i = 0; i < 16; i++) {
            const gx = 1.3 - 0.36 + (i % 4) * 0.24, gy = 1.65 - 0.36 + Math.floor(i / 4) * 0.24, a = hr(i, 5) * TAU;
            const x = lerp(gx, 1.3 + Math.cos(a + t * 0.8) * 0.45 * hr(i, 6), m), y = lerp(gy, 1.65 + Math.sin(a + t * 0.8) * 0.45 * hr(i, 6), m);
            mol.put(i, x + Math.sin(t * 20 + i) * jig * 0.4, y + Math.cos(t * 23 + i) * jig * 0.4, -0.02, 1);
            mol.tint(i, burn > 0.2 ? '#3a2a22' : car > 0.3 ? (i % 2 ? '#c8782a' : '#f4d9a8') : '#f4f6fb');
          }
          mol.done();
        },
      };
    },
  },

  'সাবান কীভাবে ময়লা তোলে': {
    ctl: 'কতটা সাবান দিলে', ends: ['শুধু পানি', 'অনেক সাবান'], start: 0,
    say: (p) => p < 0.1 ? 'জামায় তেলের দাগ। শুধু পানিতে ধুলে তেল পানির সাথে মেশে না, দাগ থেকেই যায়।'
      : p < 0.45 ? 'সাবানের অণু আসছে। এর লেজ তেল ভালোবাসে, মাথা পানি ভালোবাসে। লেজগুলো তেলে ঢুকে যাচ্ছে।'
      : p < 0.8 ? 'সাবানের অণুরা তেলের ফোঁটাকে চারদিক থেকে ঘিরে একটা বল বানাচ্ছে, মাথাগুলো বাইরে।'
      : 'বলের বাইরে সব মাথা পানি-প্রেমী, তাই পুরো বলটা পানিতে ভেসে চলে গেল। জামা পরিষ্কার!',
    goals: [
      { ask: 'জামা থেকে তেলের দাগ তুলে ফেলো।', at: [0.82, 1], yes: 'সাবান তেলকে ছোট বলে মুড়ে পানির সাথে ধুয়ে নিয়ে যায়।' },
    ],
    build(k) {
      const cloth = k.box(mat('#6fa8dc', { roughness: 1 }), 3.4, 0.12, 1.2, [0, 0.06, 0]); void cloth;
      k.box(mat('#9fd6ff', { transparent: true, opacity: 0.18, depthWrite: false }), 3.4, 2.2, 1.2, [0, 1.22, 0]);
      const oil = k.ball(mat('#d9a520', { roughness: 0.2 }), 0.42, [0, 0.15, 0]); oil.scale.set(1.5, 0.35, 1);
      const N = 22;
      const heads = k.swarm('#4f8cff', N, 0.09, 'ball', { emissive: '#2a5aff', emissiveIntensity: 0.3 });
      const tails = k.swarm('#f2c94c', N * 3, 0.04, 'ball');
      const word = k.text('', 0.28, [0, 2.6, 0]);
      return {
        update(p, t) {
          const come = ramp(p, 0.05, 0.45), wrap = ramp(p, 0.45, 0.75), go = ramp(p, 0.78, 1);
          const cx = go * 1.2, cy = lerp(0.15, 0.75, wrap) + go * 1.0;
          oil.position.set(cx, cy, 0); const sq = lerp(0.35, 0.8, wrap); oil.scale.set(lerp(1.5, 0.8, wrap), sq, lerp(1, 0.8, wrap));
          const R = 0.42 * lerp(1.5, 0.8, wrap);
          for (let i = 0; i < N; i++) {
            const a = i / N * TAU, far: V3 = [(hr(i) - 0.5) * 3.0, 1.2 + hr(i, 1) * 1.1, (hr(i, 2) - 0.5) * 0.6];
            const ring: V3 = [Math.cos(a) * (R + 0.25), Math.sin(a) * (R * lerp(0.4, 1, wrap) + 0.25), 0];
            const flat: V3 = [Math.cos(a) * (R + 0.2), 0.35 + Math.abs(Math.sin(a)) * 0.1, Math.sin(a) * 0.3];
            const tgt: V3 = [lerp(flat[0], ring[0], wrap) + cx, lerp(flat[1] - 0.15, ring[1], wrap) + cy - (1 - wrap) * 0.0, lerp(flat[2], ring[2], wrap)];
            const hx = lerp(far[0], tgt[0], come) + Math.sin(t * 2 + i) * 0.03 * (1 - come), hy = lerp(far[1], tgt[1], come), hz = lerp(far[2], tgt[2], come);
            heads.put(i, hx, hy, hz, p > 0.04 ? 1 : 0);
            const dx = cx - hx, dy = cy - hy, dz = -hz, L = Math.hypot(dx, dy, dz) || 1, ux = come > 0.5 ? dx / L : 0, uy = come > 0.5 ? dy / L : -1, uz = come > 0.5 ? dz / L : 0;
            for (let j = 0; j < 3; j++) tails.put(i * 3 + j, hx + ux * 0.1 * (j + 1), hy + uy * 0.1 * (j + 1), hz + uz * 0.1 * (j + 1), p > 0.04 ? 1 : 0);
          }
          heads.done(); tails.done(); word.set(go > 0.6 ? 'জামা পরিষ্কার!' : p < 0.05 ? 'তেলের দাগ' : 'সাবান কাজ করছে');
        },
      };
    },
  },

  'খাবার নষ্ট হওয়া': {
    ctl: 'ভাত কোথায় রাখলে', ends: ['ফ্রিজে ৪°সে', 'গরম ঘরে ৩৫°সে'], start: 0.7,
    say: (p) => { const T = 4 + 31 * p; return T < 8 ? 'ফ্রিজের ঠান্ডায় ছয় ঘণ্টায় জীবাণু প্রায় বাড়েইনি। ভাত ভালো আছে।' : T < 22 ? 'ঠান্ডা ঘরে জীবাণু ধীরে ধীরে বাড়ছে। বেশিক্ষণ রাখা ঠিক নয়।' : 'গরম আর ভেজা জায়গায় জীবাণু প্রতি আধা ঘণ্টায় দ্বিগুণ! ছয় ঘণ্টায় ভাত নষ্ট, টক গন্ধ।'; },
    goals: [
      { ask: 'ভাতকে ছয় ঘণ্টা ভালো রাখো।', at: [0, 0.12], yes: 'ঠান্ডায় জীবাণু খুব ধীরে বাড়ে, তাই রান্না করা খাবার ফ্রিজে রাখা হয়।' },
      { ask: 'কোথায় রাখলে খাবার সবচেয়ে দ্রুত নষ্ট হয়?', at: [0.88, 1], yes: 'গরম আর আর্দ্র পরিবেশে জীবাণু সবচেয়ে দ্রুত বাড়ে।' },
    ],
    build(k) {
      k.box('#8c5a34', 3.6, 0.12, 1.6, [0, -0.06, 0]);
      k.lathe(mat('#f4f6fb', { roughness: 0.3 }), [[0, 0.01], [0.9, 0.01], [1.05, 0.12], [1.07, 0.14]], [-0.5, 0, 0]);
      const riceM = mat('#f7f3e6', { roughness: 0.9 });
      const rice = k.ball(riceM, 0.75, [-0.5, 0.02, 0]); rice.scale.set(1, 0.4, 1);
      const germs = k.swarm('#5fd068', 120, 0.05, 'ball', { emissive: '#2fa040', emissiveIntensity: 0.25 });
      const th = k.group(() => { k.box('#f4f6fb', 0.26, 1.9, 0.06, [0, 0.95, -0.06]); }, [1.0, 0, 0]);
      const col = k.rod(mat('#e5484d', { emissive: '#e5484d', emissiveIntensity: 0.25 }), 0.04, 1, [1.0, 0.5, 0]);
      k.ball(mat('#e5484d'), 0.08, [1.0, 0.1, 0]);
      const fridge = k.box(mat('#9fd6ff', { transparent: true, opacity: 0.25 }), 2.4, 1.6, 1.4, [-0.5, 0.8, 0]);
      const cnt = k.text('', 0.28, [-0.5, 1.95, 0]); const tag = k.text('', 0.26, [1.65, 1.95, 0]);
      void th;
      return {
        update(p, t) {
          const T = 4 + 31 * p, gens = 12 * Math.pow(clamp((T - 3) / 32), 1.6), n = Math.min(120, Math.round(Math.pow(2, gens) / 34));
          const show = Math.min(120, Math.max(1, n));
          for (let i = 0; i < 120; i++) { const a = hr(i) * TAU, r = Math.sqrt(hr(i, 1)) * 0.68; germs.put(i, -0.5 + Math.cos(a) * r, 0.02 + Math.sqrt(Math.max(0, 1 - (r / 0.75) ** 2)) * 0.3 + 0.01, Math.sin(a) * r, i < show ? 0.8 + 0.2 * Math.sin(t * 4 + i) : 0); }
          germs.done(); riceM.color.copy(mixc('#f7f3e6', '#d9d0a8', clamp(show / 120)));
          col.scale.y = 0.2 + p * 1.5; col.position.y = 0.15 + col.scale.y / 2;
          fridge.visible = T < 8; cnt.set(`ছয় ঘণ্টা পর জীবাণু: ${show >= 120 ? 'অগণিত' : num(Math.round(Math.pow(2, gens)))}`); tag.set(`${num(Math.round(T))}°সে`);
        },
      };
    },
  },

  'দই জমা': {
    ctl: 'কত ঘণ্টা রেখে দিলে', ends: ['০', '৮'], start: 0, tap: 'চামচ ডোবাও',
    say: (p) => p < 0.1 ? 'হালকা গরম দুধে একটু পুরনো দই মেশানো হলো। ওতে আছে উপকারী ব্যাকটেরিয়া।'
      : p < 0.7 ? 'ব্যাকটেরিয়া বাড়ছে আর দুধের চিনি (ল্যাকটোজ) খেয়ে ল্যাকটিক অ্যাসিড বানাচ্ছে। দুধ টক হচ্ছে।'
      : 'অ্যাসিডে দুধের প্রোটিন জমাট বেঁধে গেল। দই জমে গেছে, চামচ ডোবালে ঘন লাগে!',
    goals: [
      { ask: 'দুধকে ঘন দই বানাও।', at: [0.8, 1], yes: 'ব্যাকটেরিয়ার বানানো অ্যাসিড দুধের প্রোটিনকে জমাট বাঁধায়। তাই দুধ দই হয়।' },
    ],
    build(k) {
      k.box('#8c5a34', 3.4, 0.12, 1.4, [0, -0.06, 0]);
      k.lathe(mat('#a0522d', { roughness: 0.9 }), [[0, 0.01], [0.55, 0.01], [0.85, 0.5], [0.8, 0.85], [0.84, 0.9], [0.74, 0.9], [0.7, 0.85], [0.75, 0.5], [0.5, 0.08], [0, 0.08]], [-0.5, 0, 0]);
      const milkM = mat('#fbf7ec', { roughness: 0.6 });
      const milk = k.disc(milkM, 0.72, [-0.5, 0.8, 0]);
      const bugs = k.swarm('#b47ae0', 40, 0.05, 'ball', { emissive: '#8040c0', emissiveIntensity: 0.3 });
      k.box('#1d2433', 1.0, 1.0, 0.04, [1.25, 1.6, -0.1]); k.text('দুধের ভেতর', 0.22, [1.25, 2.25, 0]);
      const spoon = k.group(() => { k.rod(metal('#c6cede'), 0.03, 1.2, [0, 0.6, 0]); const h = k.ball(metal('#c6cede'), 0.1, [0, 0, 0]); h.scale.set(1, 0.4, 0.7); }, [-0.4, 1.2, 0.1]);
      const m = k.tile('', 1.1, 0.48, [1.25, 0.6, 0], '#1d2433', '#9dffcb');
      const clock = k.text('', 0.28, [-0.5, 1.95, 0]);
      let dip = 0;
      return {
        update(p, t, dt) {
          dip = Math.max(0, dip - dt * 0.5); const d = ramp(dip, 0.1, 0.4), set = ramp(p, 0.5, 0.85);
          spoon.position.y = lerp(1.2, lerp(0.55, 0.85, set), d); spoon.rotation.z = d * set * 0.3;
          milk.position.y = 0.8 + Math.sin(t * 5) * 0.01 * (1 - set); milkM.color.copy(mixc('#fbf7ec', '#f1e9d0', set)); milkM.roughness = lerp(0.2, 0.85, set);
          const n = Math.round(lerp(4, 40, ramp(p, 0, 0.7)));
          for (let i = 0; i < 40; i++) bugs.put(i, 1.25 + (hr(i) - 0.5) * 0.8, 1.6 + (hr(i, 1) - 0.5) * 0.8 + Math.sin(t + i) * 0.02, 0, i < n ? 1 : 0);
          bugs.done(); m.set(`pH ${num(lerp(6.7, 4.5, ramp(p, 0.05, 0.85)), 1)}`); clock.set(`${num(Math.round(p * 8))} ঘণ্টা`);
        },
        poke() { dip = 1; },
      };
    },
  },

  'খামির ফোলা': {
    ctl: 'কত গরম জায়গায় রাখলে', ends: ['৫°সে', '৬৫°সে'], start: 0.1,
    say: (p) => { const T = 5 + 60 * p; return T < 15 ? 'ঠান্ডায় খামির প্রায় ঘুমিয়ে। এক ঘণ্টায় ময়দা প্রায় ফোলেনি।' : T < 28 ? 'খামির চিনি খেয়ে কার্বন-ডাই-অক্সাইড ছাড়ছে, ময়দার ভেতরে বুদবুদ। ময়দা ফুলছে।' : T < 42 ? 'হালকা গরমে খামির সবচেয়ে চনমনে! প্রচুর গ্যাসে ময়দা দ্বিগুণ ফুলে উঠেছে।' : T < 52 ? 'বেশি গরমে খামির কষ্ট পাচ্ছে, গ্যাস কম।' : 'এত গরমে খামির মরে গেছে। আর কোনো গ্যাস নেই, ময়দাও ফুলল না।'; },
    goals: [
      { ask: 'ময়দাকে সবচেয়ে বেশি ফোলাও।', at: [0.4, 0.6], yes: 'হালকা গরমে খামির সবচেয়ে বেশি কার্বন-ডাই-অক্সাইড বানায়।' },
      { ask: 'খুব গরম জায়গায় রাখলে কী হয়?', at: [0.85, 1], yes: 'খামির জীবন্ত। বেশি গরমে মরে যায়, তখন ময়দা ফোলে না।' },
    ],
    build(k) {
      k.box('#8c5a34', 3.4, 0.12, 1.4, [0, -0.06, 0]);
      k.lathe(mat('#5a8fc0', { roughness: 0.4 }), [[0, 0.01], [0.6, 0.01], [1.0, 0.7], [1.03, 0.72], [0.97, 0.72], [0.57, 0.07], [0, 0.07]], [-0.5, 0, 0]);
      const doughM = mat('#f1dfb8', { roughness: 0.85 });
      const dough = k.ball(doughM, 0.75, [-0.5, 0.5, 0]);
      const gas = k.swarm('#ffffff', 30, 0.06, 'ball', { transparent: true, opacity: 0.8 });
      const th = k.group(() => { k.box('#f4f6fb', 0.26, 1.9, 0.06, [0, 0.95, -0.06]); }, [1.0, 0, 0]);
      const col = k.rod(mat('#e5484d', { emissive: '#e5484d', emissiveIntensity: 0.25 }), 0.04, 1, [1.0, 0.5, 0]);
      k.ball(mat('#e5484d'), 0.08, [1.0, 0.1, 0]);
      const tag = k.text('', 0.28, [1.6, 1.95, 0]); const lab = k.text('এক ঘণ্টা পর', 0.26, [-0.5, 2.1, 0]);
      void th; void lab;
      return {
        update(p, t) {
          const T = 5 + 60 * p, act = T < 50 ? clamp(Math.exp(-Math.pow((T - 35) / 13, 2))) : clamp(Math.exp(-Math.pow((T - 35) / 13, 2)) * (1 - ramp(T, 48, 56)));
          const s = 1 + act * 0.25; dough.scale.set(s, 0.55 * (1 + act * 0.75), s); dough.position.y = 0.3 + 0.22 * act;
          doughM.color.copy(mixc('#f1dfb8', '#f7ead0', act));
          for (let i = 0; i < 30; i++) { const a = hr(i) * TAU, r = Math.sqrt(hr(i, 1)) * 0.6 * s; gas.put(i, -0.5 + Math.cos(a) * r, dough.position.y + 0.05 + hr(i, 2) * 0.35 * dough.scale.y * 1.2, Math.sin(a) * r * 0.6 + 0.35, i < 30 * act ? 0.6 + 0.4 * Math.sin(t * 3 + i) : 0); }
          gas.done(); col.scale.y = 0.2 + p * 1.5; col.position.y = 0.15 + col.scale.y / 2; tag.set(`${num(Math.round(T))}°সে`);
        },
      };
    },
  },

  'প্লাস্টিক': {
    ctl: 'কতগুলো ছোট অণু জুড়ল', ends: ['একটাও না', 'অনেক'], start: 0,
    say: (p) => { const n = Math.round(p * 12); return n < 2 ? 'এগুলো ইথিলিন অণু: দুটো কার্বন আর চারটা হাইড্রোজেন। আলাদা আলাদা, গ্যাস।' : n < 9 ? `${num(n)}টা অণু হাত ধরে শিকল বানাচ্ছে। একে বলে পলিমার।` : 'আসল পলিথিনে এমন হাজার হাজার অণু জুড়ে লম্বা শিকল। তাই প্লাস্টিক শক্ত, নমনীয়, আর সহজে পচে না।'; },
    goals: [
      { ask: 'সব ছোট অণু জুড়ে লম্বা শিকল বানাও।', at: [0.9, 1], yes: 'ছোট অণু (মনোমার) জুড়ে লম্বা শিকল (পলিমার) হয়। এটাই প্লাস্টিক।' },
    ],
    build(k) {
      const N = 12;
      const C = k.swarm(CPK.C!, N * 2, 0.15, 'ball', { roughness: 0.35 }), H = k.swarm('#f4f6fb', N * 4, 0.09, 'ball');
      const cc: Link[] = Array.from({ length: N * 2 - 1 }, () => link(k, '#9aa3b5', 0.045));
      const dbl: Link[] = Array.from({ length: N }, () => link(k, '#9aa3b5', 0.035));
      const bag = k.group(() => { k.box(mat('#eef3f8', { transparent: true, opacity: 0.7, roughness: 0.3 }), 0.9, 1.0, 0.05, [0, 0.5, 0]); k.ring(mat('#eef3f8'), 0.15, 0.03, [-0.25, 1.1, 0], [0, 0, 0]); k.ring(mat('#eef3f8'), 0.15, 0.03, [0.25, 1.1, 0], [0, 0, 0]); }, [1.7, 0, -0.4]);
      const word = k.text('', 0.28, [0, 2.95, 0]);
      const free = (i: number): V3 => [-1.9 + (i % 6) * 0.76, 0.4 + Math.floor(i / 6) * 0.8, (hr(i, 1) - 0.5) * 0.4];
      const chain = (j: number): V3 => { const u = j / (N * 2 - 1); return [-1.9 + u * 3.3, 2.2 + Math.sin(u * TAU * 1.2) * 0.3 + (j % 2) * 0.18, Math.cos(u * TAU * 1.2) * 0.25]; };
      const P: V3[] = Array.from({ length: N * 2 }, () => [0, 0, 0]);
      return {
        update(p, t) {
          const n = Math.round(p * N);
          for (let i = 0; i < N; i++) {
            const joined = i < n, f = free(i), wob = Math.sin(t * 1.5 + i) * 0.05;
            for (let a = 0; a < 2; a++) {
              const j = i * 2 + a; const fp: V3 = [f[0] + (a ? 0.17 : -0.17), f[1] + wob, f[2]];
              P[j] = joined ? chain(j) : fp; C.put(j, ...P[j]!, 1);
              const hx = P[j]![0], hy = P[j]![1], hz = P[j]![2];
              H.put(j * 2, hx + (joined ? 0 : (a ? 0.2 : -0.2)), hy + (joined ? 0.24 : 0.2), hz + (joined ? 0.1 : 0), 1);
              H.put(j * 2 + 1, hx + (joined ? 0 : (a ? 0.2 : -0.2)), hy - (joined ? 0.24 : 0.2), hz - (joined ? 0.1 : 0), 1);
            }
            dbl[i]!.visible = !joined; if (!joined) dbl[i]!.join([P[i * 2]![0], P[i * 2]![1] + 0.06, P[i * 2]![2]], [P[i * 2 + 1]![0], P[i * 2 + 1]![1] + 0.06, P[i * 2 + 1]![2]]);
          }
          C.done(); H.done();
          for (let j = 0; j < N * 2 - 1; j++) { const i = Math.floor(j / 2), ok = j % 2 === 0 || i + 1 < n; cc[j]!.visible = ok; if (ok) cc[j]!.join(P[j]!, P[j + 1]!); }
          (bag as unknown as { visible: boolean }).visible = n >= 10;
          word.set(n < 2 ? 'ইথিলিন অণু' : n < 10 ? 'শিকল লম্বা হচ্ছে' : 'পলিথিন');
        },
      };
    },
  },

  'মরিচার প্রতিরোধ': {
    ctl: 'কত সপ্তাহ ভেজা জায়গায়', ends: ['০', '৮'], start: 0,
    say: (p) => p < 0.1 ? 'তিনটা লোহার কড়াই: একটা খালি, একটায় তেলের পাতলা প্রলেপ, আর একটা স্টেইনলেস স্টিলের।'
      : p < 0.6 ? 'খালি লোহায় পানি আর বাতাস সরাসরি লাগছে, মরিচার দাগ পড়ছে। তেল প্রলেপ পানিকে আটকে দিচ্ছে।'
      : 'খালি কড়াই মরিচায় লাল! তেলমাখা আর স্টেইনলেস স্টিল চকচকে। স্টিলের ক্রোমিয়াম নিজেই একটা রক্ষাকবচ বানায়।',
    goals: [
      { ask: 'সময় এগিয়ে দেখো, কোন কড়াই বাঁচে?', at: [0.7, 1], yes: 'তেলের প্রলেপ লোহাকে পানি আর বাতাস থেকে আড়াল করে। স্টেইনলেস স্টিলে মরিচা ধরে না বললেই চলে।' },
    ],
    eye: 30,
    build(k) {
      k.box('#8c5a34', 3.8, 0.12, 1.6, [0, -0.06, 0]);
      const X = [-1.3, 0, 1.3], ms = [metal('#5d6068', { roughness: 0.45 }), metal('#4d5058', { roughness: 0.15 }), metal('#d4d9e2', { roughness: 0.15 })];
      X.forEach((x, i) => { k.lathe(ms[i]!, [[0, 0.02], [0.3, 0.04], [0.55, 0.3], [0.57, 0.32]], [x, 0, 0]); });
      const sheen = k.disc(glow('#ffe7a0', 0.25), 0.45, [0, 0.2, 0]);
      const rust = k.swarm('#b5501a', 60, 0.06, 'box', { roughness: 1 });
      const drops = k.swarm('#9fd6ff', 12, 0.04, 'drop', { transparent: true, opacity: 0.8 });
      ['খালি লোহা', 'তেলমাখা', 'স্টেইনলেস'].forEach((n, i) => k.text(n, 0.22, [X[i]!, 0.75, 0.2]));
      const clock = k.text('', 0.3, [0, 1.4, 0]);
      return {
        update(p, t) {
          const r = ramp(p, 0.08, 0.85); ms[0]!.color.copy(mixc('#5d6068', '#8a3a16', r)); ms[0]!.roughness = lerp(0.45, 0.95, r);
          const n = Math.round(60 * r); for (let i = 0; i < 60; i++) { const a = hr(i) * TAU, rr = 0.1 + Math.sqrt(hr(i, 1)) * 0.4; rust.put(i, -1.3 + Math.cos(a) * rr, 0.06 + rr * 0.45, Math.sin(a) * rr, i < n ? 0.6 + hr(i, 2) * 0.8 : 0); }
          rust.done(); (sheen.material as { opacity: number }).opacity = 0.25;
          for (let i = 0; i < 12; i++) { const u = (t * 0.7 + i / 12) % 1; drops.put(i, X[i % 3]! + (hr(i) - 0.5) * 0.6, 1.2 - u * 1.0, (hr(i, 3) - 0.5) * 0.4, p > 0.03 ? 1 : 0); }
          drops.done(); clock.set(`${num(Math.round(p * 8))} সপ্তাহ`);
        },
      };
    },
  },
};
export default scenes;
