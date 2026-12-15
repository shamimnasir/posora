/** পদার্থের অবস্থা: ten small experiments about solids, liquids, gases and how they change. */
import { type CategoryScenes, clamp, lerp, ramp, pick, num, mat, metal, glass, glow, mixc, TAU } from './kit';
import { hr, beaker, thermometer, bubbles, flame, link } from './chemistry-parts';

/** 0..1..0 triangle wave, for things bouncing between two walls. */
const tri = (x: number) => { const u = ((x % 2) + 2) % 2; return u < 1 ? u : 2 - u; };

const scenes: CategoryScenes = {
  'কঠিন': {
    ctl: 'কত জোরে চাপ দিচ্ছ', ends: ['একটুও না', 'খুব জোরে'], start: 0.05, tap: 'হাতুড়ি ঠোকো',
    say: (p) => p < 0.15 ? 'কঠিনের কণাগুলো গায়ে গায়ে লেগে, নিজের জায়গায় শুধু কাঁপে।'
      : p < 0.5 ? 'প্রেস নেমে চাপ দিচ্ছে। কণাদের মাঝে ফাঁক নেই, তাই সরার জায়গাও নেই।'
      : p < 0.85 ? 'চাপ বাড়ছে, তবু খণ্ডটা প্রায় একটুও ছোট হলো না।'
      : 'এত জোরেও আকার আর আয়তন একই! কঠিন নিজের আকার ধরে রাখে।',
    goals: [
      { ask: 'সবচেয়ে জোরে চেপে দেখো, খণ্ডটা কি ছোট হয়?', at: [0.85, 1], yes: 'হয় না। কঠিনের কণারা শক্ত টানে জোড়া, চাপেও সরে না।' },
      { ask: 'প্রেসটা ঠিক খণ্ডটা ছুঁয়েছে, এমন জায়গায় থামো।', at: [0.24, 0.4], yes: 'ছুঁয়ে চাপ দিচ্ছে, তবু কণারা নিজের জায়গাতেই।' },
    ],
    build(k) {
      k.box('#4a5570', 3.2, 0.16, 1.5, [0, 0.08, 0]);
      for (const x of [-1.25, 1.25]) k.rod(metal('#9aa6ba'), 0.07, 3, [x, 1.6, 0]);
      k.box('#4a5570', 2.9, 0.2, 0.55, [0, 3.1, 0]);
      const screw = k.rod(metal('#8b95a8'), 0.07, 1, [0, 2.6, 0]);
      const plate = k.box(metal('#c6cede'), 1.7, 0.14, 1.0, [0, 2.2, 0]);
      const shell = k.box(glass('#bfe0ff', 0.16), 1.3, 1.3, 1.0, [0, 0.81, 0]);
      const dots = k.swarm('#6fa8e8', 48, 0.12, 'ball', { roughness: 0.35 });
      const push = k.arrow('#ffd24a', [0, -1, 0], [1.75, 2.5, 0], 0.07);
      const tag = k.text('', 0.26, [0, 3.5, 0], '#cfe6ff');
      let kick = 0;
      return {
        update(p, t, dt) {
          kick = Math.max(0, kick - dt * 1.2);
          const touch = ramp(p, 0, 0.25), squeeze = 0.03 * ramp(p, 0.25, 1);
          const top = 1.46 - squeeze, py = lerp(2.4, top + 0.07, touch);
          plate.position.y = py; screw.scale.y = 3.0 - py; screw.position.y = (3.0 + py) / 2;
          shell.scale.y = (1.3 - squeeze) / 1.3; shell.position.y = 0.16 + (1.3 - squeeze) / 2;
          const amp = 0.018 + kick * 0.06;
          for (let i = 0; i < 48; i++) {
            const x = i % 4, y = Math.floor(i / 4) % 4, z = Math.floor(i / 16);
            dots.put(i, -0.45 + x * 0.3 + Math.sin(t * 23 + i * 1.7) * amp, 0.36 + y * (0.3 - squeeze / 4) + Math.sin(t * 19 + i * 2.3) * amp, -0.3 + z * 0.3 + Math.cos(t * 21 + i) * amp);
          }
          dots.done();
          push.position.y = py + 0.12 + 0.2 + p * 0.9; push.set(0.15 + p * 0.85); push.position.x = 1.75;
          tag.set(p > 0.3 ? 'আকার একই' : 'কণা কাঁপছে');
        },
        poke() { kick = 1; },
      };
    },
  },

  'তরল': {
    ctl: 'কোন পাত্রে ঢালবে', ends: ['লম্বা গ্লাস', 'চ্যাপ্টা থালা'], start: 0.5, steps: 3, tap: 'আবার ঢালো',
    say: (p) => pick(p, [
      'লম্বা গ্লাসে পানি লম্বা আর সরু। পরিমাণ সেই এক লিটারই।',
      'গোল বাটিতে পানি গোল হয়ে গেল। এক ফোঁটাও কমেনি, বাড়েওনি।',
      'থালায় পানি ছড়িয়ে চ্যাপ্টা। আকার বদলায়, আয়তন বদলায় না।',
    ]),
    goals: [
      { ask: 'পানিকে সবচেয়ে উঁচু করে দাঁড় করাও।', at: [0, 0.05], yes: 'তরলের নিজের আকার নেই, লম্বা পাত্রে সে লম্বা হয়।' },
      { ask: 'একই পানিকে সবচেয়ে চ্যাপ্টা করো।', at: [0.95, 1], yes: 'চওড়া থালায় একই পানি ছড়িয়ে পড়ে। আয়তন কিন্তু একই।' },
    ],
    build(k) {
      k.box('#6b4e31', 4.4, 0.12, 1.5, [0, -0.06, 0]);
      const wM = mat('#3f9fd8', { transparent: true, opacity: 0.75, roughness: 0.1 });
      // three vessels, each with its own shape of the same water
      k.lathe(glass('#dbeefa', 0.24), [[0, 0.01], [0.3, 0.01], [0.32, 1.9], [0.35, 1.93]], [-1.55, 0, 0]);
      const tall = k.rod(wM, 0.29, 1.6, [-1.55, 0.82, 0]);
      k.lathe(glass('#dbeefa', 0.24), [[0, 0.02], [0.35, 0.02], [0.62, 0.25], [0.78, 0.6], [0.82, 0.64]], [0.05, 0, 0]);
      const bowl = k.lathe(wM, [[0, 0.03], [0.34, 0.03], [0.6, 0.25], [0.72, 0.48], [0, 0.48]], [0.05, 0, 0]);
      k.lathe('#e9edf4', [[0, 0.02], [0.7, 0.02], [0.75, 0.12], [0.8, 0.14]], [1.65, 0, 0]);
      const flat = k.rod(wM, 0.7, 0.09, [1.65, 0.075, 0]);
      const tag = k.text('১ লিটার', 0.28, [0, 2.2, 0], '#bfe6ff');
      const X = [-1.55, 0.05, 1.65]; let s = 1.5, prev = -1;
      return {
        update(p, t, dt) {
          const i = Math.round(p * 2); if (i !== prev) { prev = i; s = 0; }
          s += dt; const u = clamp(s / 0.9), x = X[i]!;
          [tall, bowl, flat].forEach((m, j) => { m.visible = j === i; });
          const shown = [tall, bowl, flat][i]!; shown.scale.y = Math.max(0.02, u);
          if (i === 0) tall.position.y = 0.02 + 0.8 * u; else if (i === 2) flat.position.y = 0.03 + 0.045 * u;
          tag.position.set(x, i === 0 ? 2.25 : 1.35, 0.4); void t;
        },
        poke() { s = 0; },
      };
    },
  },

  'গ্যাস': {
    ctl: 'পিস্টন কতটা ঠেলছ', ends: ['একটুও না', 'অনেকখানি'], start: 0, tap: 'ছেড়ে দাও',
    say: (p) => p < 0.15 ? 'গ্যাসের কণারা দূরে দূরে, পুরো সিরিঞ্জ জুড়ে ছোটাছুটি করছে।'
      : p < 0.5 ? 'ঠেললে গ্যাস সহজেই ছোট জায়গায় ঢুকে যায়, কারণ কণাদের মাঝে অনেক ফাঁকা।'
      : p < 0.8 ? 'কণারা এখন ঠাসাঠাসি। দেয়ালে ধাক্কা বেশি, তাই চাপও বেশি।'
      : 'অনেক গ্যাস ছোট্ট জায়গায়! সিলিন্ডারে গ্যাস এভাবেই চাপ দিয়ে ভরা হয়।',
    goals: [
      { ask: 'একই গ্যাসকে অর্ধেকের কম জায়গায় ভরে ফেলো।', at: [0.58, 1], yes: 'গ্যাসের কণাদের মাঝে অনেক ফাঁক, তাই চাপ দিলে সংকুচিত হয়।' },
      { ask: 'এবার গ্যাসকে আবার পুরো জায়গা জুড়ে ছড়াতে দাও।', at: [0, 0.1], yes: 'গ্যাস যত জায়গা পায়, পুরোটাই ভরে ফেলে।' },
    ],
    build(k) {
      const L0 = 2.6, x0 = -1.5;
      k.group(() => {
        k.rod(glass('#dbeefa', 0.22), 0.55, L0, [0, 0, 0], [0, 0, Math.PI / 2]);
        k.taper('#c6cede', 0.08, 0.3, 0.35, [-L0 / 2 - 0.17, 0, 0], [0, 0, Math.PI / 2]);
        k.ball('#e5484d', 0.1, [-L0 / 2 - 0.37, 0, 0]);
        for (let i = 1; i < 10; i++) k.box('#59657c', 0.012, 0.16, 0.01, [-L0 / 2 + i * 0.3, 0.48, 0.24]);
      }, [x0 + L0 / 2, 1.1, 0]);
      const plunger = k.group(() => { k.rod('#3b404c', 0.53, 0.12, [0, 0, 0], [0, 0, Math.PI / 2]); k.rod('#d6dbe4', 0.07, 0.9, [0.5, 0, 0], [0, 0, Math.PI / 2]); k.rod('#3b404c', 0.4, 0.08, [0.95, 0, 0], [0, 0, Math.PI / 2]); }, [x0 + L0, 1.1, 0]);
      const gas = k.swarm('#7fe3f0', 36, 0.07, 'ball', { emissive: '#3fb7c9', emissiveIntensity: 0.4 });
      const gauge = k.bar('#ff8a5c', 0.28, 1.5, [-2.6, 0, 0], 'চাপ');
      let back = 0;
      return {
        update(p, t, dt) {
          back = Math.max(0, back - dt * 0.8); const q = clamp(p - back);
          const L = lerp(L0 - 0.1, 0.55, q), right = x0 + L;
          plunger.position.x = right + 0.06;
          for (let i = 0; i < 36; i++) {
            const sp = 0.5 + hr(i) * 0.6;
            gas.put(i, x0 + 0.08 + tri(t * sp * 1.4 / Math.max(0.3, L) + hr(i, 1) * 2) * (L - 0.16), 1.1 + (tri(t * sp * 1.1 + hr(i, 2) * 2) - 0.5) * 0.85, (tri(t * sp * 0.9 + hr(i, 3) * 2) - 0.5) * 0.85);
          }
          gas.done(); gauge.set(clamp(0.1 + 0.9 * (L0 / L - 1) / (L0 / 0.55 - 1)));
        },
        poke() { back = 1; },
      };
    },
  },

  'প্লাজমা': {
    ctl: 'নলে কত বিদ্যুৎ', ends: ['বন্ধ', 'অনেক বেশি'], start: 0, tap: 'সুইচ টেপো',
    say: (p) => p < 0.25 ? 'নলে নিয়ন গ্যাস। বিদ্যুৎ কম, পরমাণুরা অক্ষত, কোনো আলো নেই।'
      : p < 0.5 ? 'বিদ্যুৎ বাড়ছে। কিছু পরমাণু থেকে ইলেকট্রন ছিটকে বেরোচ্ছে।'
      : p < 0.8 ? 'অনেক পরমাণু ভেঙে চার্জযুক্ত কণা হলো। গ্যাস এখন প্লাজমা, জ্বলছে!'
      : 'পুরো নল উজ্জ্বল লালচে-কমলা। নিয়ন সাইনবোর্ডের আলো এভাবেই জ্বলে।',
    goals: [
      { ask: 'নলটাকে উজ্জ্বল করে জ্বালাও।', at: [0.6, 1], yes: 'বিদ্যুৎ পরমাণু থেকে ইলেকট্রন ছিঁড়ে প্লাজমা বানায়, আর প্লাজমা আলো দেয়।' },
      { ask: 'বিদ্যুৎ আছে, কিন্তু নল এখনো অন্ধকার। এমন জায়গা খোঁজো।', at: [0.1, 0.25], yes: 'অল্প বিদ্যুতে পরমাণু ভাঙে না, তাই গ্যাস তখনো সাধারণ গ্যাস।' },
    ],
    build(k) {
      const glowM = glow('#ff6a3d', 0);
      const tube = k.rod(glowM, 0.3, 3.3, [0, 1.3, 0], [0, 0, Math.PI / 2]); tube.renderOrder = 1;
      k.rod(glass('#ffe1d6', 0.22), 0.36, 3.4, [0, 1.3, 0], [0, 0, Math.PI / 2]);
      for (const s of [-1, 1]) { k.rod(metal('#9aa6ba'), 0.2, 0.3, [s * 1.85, 1.3, 0], [0, 0, Math.PI / 2]); k.tube('#2a2f3a', [[s * 2, 1.3, 0], [s * 2.15, 0.9, 0], [s * 1.2, 0.25, 0.1], [s * 0.45, 0.25, 0.1]], 0.03); }
      k.box('#3b404c', 0.9, 0.4, 0.5, [0, 0.2, 0.1]); const lamp = k.ball(glow('#ff5040', 0.2), 0.06, [0.28, 0.42, 0.36]);
      const atoms = k.swarm('#b8c0cf', 22, 0.1, 'ball', { emissive: '#ff7a3d', emissiveIntensity: 0 });
      const els = k.swarm('#ffe66b', 22, 0.045, 'ball', { emissive: '#ffcf2a', emissiveIntensity: 0.9 });
      const atomM = atoms.mesh.material as unknown as { emissiveIntensity: number; color: { set(c: string): void } };
      const tag = k.text('নিয়ন', 0.28, [0, 2.0, 0], '#ffc0ae');
      let kick = 0;
      return {
        update(p, t, dt) {
          kick = Math.max(0, kick - dt * 0.9); const v = clamp(p + kick * 0.6), ion = ramp(v, 0.25, 0.75);
          glowM.opacity = ramp(v, 0.4, 1) * 0.85 + Math.sin(t * 40) * 0.02 * ion; (lamp.material as { opacity: number }).opacity = 0.2 + v * 0.8;
          atomM.emissiveIntensity = ion * 0.9;
          for (let i = 0; i < 22; i++) {
            const x = -1.55 + tri(t * 0.15 * (0.5 + hr(i)) + hr(i, 1) * 2) * 3.1, y = 1.3 + (tri(t * 0.2 + hr(i, 2) * 2) - 0.5) * 0.4, z = (tri(t * 0.17 + hr(i, 3) * 2) - 0.5) * 0.4;
            atoms.put(i, x, y, z);
            const free = hr(i, 5) < ion, a = t * 9 + i;
            els.put(i, free ? -1.6 + ((t * (1 + v) * 1.2 + hr(i, 6)) % 1) * 3.2 : x + Math.cos(a) * 0.15, free ? 1.3 + Math.sin(i * 7 + t * 5) * 0.18 : y + Math.sin(a) * 0.15, free ? Math.cos(i * 3) * 0.15 : z, 1);
          }
          atoms.done(); els.done(); tag.position.y = 2.0;
        },
        poke() { kick = 1; },
      };
    },
  },

  'গলন': {
    ctl: 'কতটা তাপ দিয়েছ', ends: ['শুরু', 'অনেক'], start: 0, tap: 'নতুন বরফ',
    say: (p) => p < 0.15 ? 'বরফ এখনো শূন্যের নিচে ঠান্ডা। তাপ পেয়ে তাপমাত্রা বাড়ছে।'
      : p < 0.7 ? 'বরফ গলছে! তাপ দিচ্ছ, তবু থার্মোমিটার শূন্যতেই আটকে। তাপ খরচ হচ্ছে বাঁধন ভাঙতে।'
      : 'সব বরফ গলে পানি। এবার তাপ দিলে আবার তাপমাত্রা বাড়ছে।',
    goals: [
      { ask: 'তাপ দিচ্ছ, অথচ তাপমাত্রা বাড়ছে না। কখন?', at: [0.2, 0.65], yes: 'গলার সময় পুরো তাপ বরফের বাঁধন ভাঙতে লাগে, তাই তাপমাত্রা শূন্যেই থাকে।' },
      { ask: 'সব বরফ গলে গেছে, এমন জায়গায় যাও।', at: [0.75, 1], yes: 'সব কঠিন তরল হলে তবেই তাপমাত্রা আবার বাড়ে।' },
    ],
    build(k) {
      k.box('#3b404c', 1.6, 0.22, 1.1, [-0.7, 0.11, 0]); const coil = k.ring(glow('#ff5a2a', 0.2), 0.42, 0.04, [-0.7, 0.23, 0]);
      const b = beaker(k, { r: 0.6, h: 1.2, pos: [-0.7, 0.24, 0], level: 0.04 });
      const ice = [[-0.85, 0.25, 0.1], [-0.55, 0.25, -0.1], [-0.72, 0.55, 0]].map(([x, y, z]) => k.box(mat('#dff3ff', { transparent: true, opacity: 0.85, roughness: 0.1 }), 0.3, 0.3, 0.3, [x!, y! + 0.24, z!], [0.2, 0.5, 0.1]));
      const th = thermometer(k, [0.25, 0, 0.1], 1.9);
      // the heating curve: rise, flat while melting, rise again
      const pt = (u: number): [number, number, number] => { const T = u < 0.18 ? lerp(-10, 0, u / 0.18) : u < 0.68 ? 0 : lerp(0, 40, (u - 0.68) / 0.32); return [0.75 + u * 1.3, 0.45 + (T + 10) / 50 * 1.5, 0]; };
      k.box('#1d2433', 1.5, 1.7, 0.04, [1.4, 1.2, -0.06]);
      k.tube(glow('#8fb4ff'), Array.from({ length: 24 }, (_, i) => pt(i / 23)), 0.025);
      const dot = k.ball(glow('#ffd24a'), 0.07, [0, 0, 0]);
      const word = k.text('', 0.3, [1.4, 2.3, 0]);
      return {
        update(p, t) {
          const melt = ramp(p, 0.18, 0.68);
          ice.forEach((c, i) => { const s = Math.max(0.001, 1 - clamp(melt * 1.15 - i * 0.07)); c.scale.setScalar(s); c.visible = s > 0.02; c.position.y = 0.24 + [0.17, 0.17, 0.45][i]! * s + 0.02; });
          b.set(0.04 + melt * 0.36);
          const T = p < 0.18 ? lerp(-10, 0, p / 0.18) : p < 0.68 ? 0 : lerp(0, 40, (p - 0.68) / 0.32);
          th.set((T + 20) / 70); dot.position.set(...pt(p)); dot.position.z = 0.05; word.set(`${num(Math.round(T))}°সে`);
          (coil.material as { opacity: number }).opacity = 0.6 + Math.sin(t * 6) * 0.15;
        },
      };
    },
  },

  'স্ফুটন': {
    ctl: 'কোথায় পানি ফোটাচ্ছ', ends: ['প্রেশার কুকার', 'এভারেস্টের চূড়া'], start: 0.34, steps: 4,
    say: (p) => pick(p, [
      'প্রেশার কুকারে চাপ বেশি, পানি ফোটে প্রায় ১২০°সে-এ। খাবার সেদ্ধ হয় তাড়াতাড়ি।',
      'সমুদ্রের কাছে পানি ফোটে ১০০°সে-এ। তলা থেকে বুদবুদ উঠছে।',
      'উঁচু পাহাড়ে বাতাসের চাপ কম, পানি ফোটে প্রায় ৯০°সে-এ।',
      'এভারেস্টের চূড়ায় পানি ফোটে প্রায় ৭০°সে-এ! ফুটছে, কিন্তু ভাত সেদ্ধ হতে অনেক দেরি।',
    ]),
    goals: [
      { ask: 'কোথায় পানি সবচেয়ে কম তাপমাত্রায় ফোটে?', at: [0.95, 1], yes: 'যত উঁচু, বাতাসের চাপ তত কম, পানিও তত কম তাপে ফোটে।' },
      { ask: 'কোথায় ভাত সবচেয়ে তাড়াতাড়ি সেদ্ধ হবে?', at: [0, 0.05], yes: 'চাপ বেশি হলে পানি বেশি গরম হয়েও তরল থাকে, তাই রান্না দ্রুত।' },
    ],
    build(k) {
      const mtn = k.group(() => { k.cone('#5d6b86', 1.7, 1, [0, 0.5, 0]); k.cone('#f4f6fb', 0.36, 0.22, [0, 0.89, 0]); }, [0.6, 0, -1.8]);
      k.box('#3b404c', 1.5, 0.3, 1.2, [-0.4, 0.15, 0]); const fl = flame(k, [-0.4, 0.3, 0], 1.1);
      const pot = beaker(k, { r: 0.66, h: 0.95, pos: [-0.4, 0.45, 0], liquid: '#5bb4ec', level: 0.78, opacity: 0.45 });
      const lid = k.group(() => { k.lathe(metal('#8b95a8'), [[0, 0.18], [0.3, 0.15], [0.7, 0.02], [0.7, 0]]); k.rod('#e5484d', 0.06, 0.25, [0, 0.3, 0]); }, [-0.4, 1.42, 0]);
      const bub = bubbles(k, 30, 0.05); const steam = k.swarm('#ffffff', 16, 0.12, 'ball', { transparent: true, opacity: 0.45 });
      const th = thermometer(k, [1.05, 0, 0.3], 1.8);
      const word = k.text('', 0.34, [1.05, 2.15, 0.3], '#ffd9cf');
      const BP = [120, 100, 90, 70];
      return {
        update(p, t) {
          const i = Math.round(p * 3), bp = BP[i]!;
          mtn.scale.set(1, [0.1, 0.12, 1.7, 2.8][i]!, 1); mtn.visible = i > 1;
          lid.visible = i === 0; fl.set(0.9, 0.9, t); th.set((bp - 20) / 110); word.set(`${num(bp)}°সে`);
          bub.run(t, 1, -0.4, 0, 0.5, 0.45, 0.5, 1.15, 0.8);
          for (let j = 0; j < 16; j++) { const u = (t * 0.35 + j / 16) % 1; steam.put(j, -0.4 + Math.sin(j * 3 + t) * 0.35 * u, 1.3 + u * 1.2, Math.cos(j * 5) * 0.25, i === 0 ? 0 : (1 - u) * 1.2); }
          steam.done(); void pot;
        },
      };
    },
  },

  'বাষ্পীভবন': {
    ctl: 'রোদ আর বাতাস কতটা', ends: ['মেঘলা, থমথমে', 'কড়া রোদ, হাওয়া'], start: 0.1,
    say: (p) => p < 0.25 ? 'মেঘলা, বাতাস নেই। এক ঘণ্টা পরেও জামা প্রায় ভেজা।'
      : p < 0.6 ? 'একটু রোদ, একটু হাওয়া। পানি জামার গা থেকে ধীরে ধীরে বাষ্প হয়ে উড়ছে।'
      : 'কড়া রোদ আর হাওয়ায় এক ঘণ্টাতেই জামা শুকনো! পানি ফোটেনি, শুধু উপর থেকে উড়ে গেছে।',
    goals: [
      { ask: 'এক ঘণ্টার মধ্যে জামাটা পুরো শুকিয়ে ফেলো।', at: [0.75, 1], yes: 'গরম আর হাওয়া বাষ্পীভবন দ্রুত করে।' },
      { ask: 'এবার এমন দিন বানাও যেদিন জামা অর্ধেক শুকায়।', at: [0.35, 0.6], yes: 'রোদ-হাওয়া কম হলে পানি ধীরে ধীরে ওড়ে।' },
    ],
    build(k) {
      k.box('#6f9a4c', 4.4, 0.12, 1.4, [0, -0.06, 0]);
      for (const x of [-1.7, 1.7]) k.rod('#7a5534', 0.05, 2.4, [x, 1.2, 0]);
      k.tube('#e8e8ee', [[-1.7, 2.3, 0], [0, 2.22, 0], [1.7, 2.3, 0]], 0.015);
      const shirtM = mat('#2f6fb0');
      const shirt = k.group(() => { k.shape(shirtM, [[-0.55, 0], [0.55, 0], [0.55, 0.75], [0.85, 0.6], [0.95, 0.9], [0.4, 1.15], [0.15, 1.05], [-0.15, 1.05], [-0.4, 1.15], [-0.95, 0.9], [-0.85, 0.6], [-0.55, 0.75]], 0.06); }, [0, 1.07, 0]);
      const drips = k.swarm('#8fd0ff', 8, 0.045, 'drop', { transparent: true, opacity: 0.85 });
      const vap = k.swarm('#ffffff', 26, 0.07, 'ball', { transparent: true, opacity: 0.55 });
      const sun = k.ball(glow('#ffd24a'), 0.32, [-1.45, 3.0, -0.6]); k.nofit(sun);
      const cloud = k.group(() => { for (let i = 0; i < 4; i++) k.ball('#c9d2e2', 0.28 + (i % 2) * 0.08, [i * 0.3, (i % 2) * 0.12, 0]); }, [-1.75, 2.95, -0.4]);
      const word = k.text('', 0.28, [1.3, 0.55, 0.3]);
      return {
        update(p, t) {
          const dry = clamp(p * 1.3); shirtM.color.copy(mixc('#1f4f86', '#6fb0f0', dry));
          shirt.rotation.y = Math.sin(t * (1 + p * 4)) * 0.25 * p; shirt.rotation.x = Math.sin(t * 2.3) * 0.08 * p;
          sun.scale.setScalar(0.5 + p * 0.7); cloud.position.x = -1.75 + p * 1.6; cloud.scale.setScalar(Math.max(0.01, 1 - p));
          for (let i = 0; i < 8; i++) { const u = (t * 0.9 + i / 8) % 1; drips.put(i, -0.5 + i * 0.14, 1.05 - u * 1.0, 0.03, dry < 0.6 ? (1 - dry) : 0); } drips.done();
          for (let i = 0; i < 26; i++) { const u = (t * 0.4 + hr(i)) % 1; vap.put(i, -0.6 + hr(i, 1) * 1.2 + u * p * 0.8, 1.5 + u * 1.2, 0.1, i < 26 * (0.15 + p) * (1 - dry * 0.7) ? (1 - u) : 0); } vap.done();
          word.set(`${num(Math.round(dry * 100))}% শুকনো`);
        },
      };
    },
  },

  'ঘনীভবন': {
    ctl: 'গ্লাসের পানি কত ঠান্ডা', ends: ['ঘরের মতো', 'বরফ-ঠান্ডা'], start: 0.05,
    say: (p) => p < 0.25 ? 'গ্লাস ঘরের সমান গরম। বাতাসের জলীয় বাষ্প ভেসেই বেড়াচ্ছে, গ্লাসে জমছে না।'
      : p < 0.6 ? 'গ্লাস ঠান্ডা হচ্ছে। গায়ে ঠেকে বাষ্প ঠান্ডা হয়ে ছোট ফোঁটা হচ্ছে।'
      : 'বরফ-ঠান্ডা গ্লাসের বাইরে বড় বড় ফোঁটা! পানি গ্লাস চুইয়ে আসেনি, বাতাস থেকে এসেছে।',
    goals: [
      { ask: 'গ্লাসের বাইরে ফোঁটা গড়িয়ে পড়ুক।', at: [0.75, 1], yes: 'যত ঠান্ডা, তত বেশি বাষ্প ঘনীভূত হয়ে পানি হয়।' },
      { ask: 'এবার গ্লাসের গা একদম শুকনো রাখো।', at: [0, 0.18], yes: 'গ্লাস বাতাসের চেয়ে ঠান্ডা না হলে বাষ্প জমে না।' },
    ],
    build(k) {
      k.box('#8c5a34', 3.6, 0.12, 1.4, [0, -0.06, 0]);
      const b = beaker(k, { r: 0.6, h: 1.6, pos: [0, 0, 0], liquid: '#9fd6ff', level: 0.75, opacity: 0.45 });
      const ice = [0, 1, 2].map((i) => k.box(mat('#eaf8ff', { transparent: true, opacity: 0.85 }), 0.32, 0.3, 0.32, [-0.2 + i * 0.2, 1.05 + (i % 2) * 0.1, (i - 1) * 0.15], [0.3, i, 0.2]));
      const drops = k.swarm('#bfe6ff', 70, 0.05, 'ball', { transparent: true, opacity: 0.9, roughness: 0.05 });
      const vap = k.swarm('#e6f6ff', 30, 0.05, 'ball', { transparent: true, opacity: 0.7 });
      const puddle = k.disc(mat('#8fd0ff', { transparent: true, opacity: 0.5 }), 0.8, [0, 0.005, 0]);
      const th = thermometer(k, [1.35, 0, 0.1], 1.5, '#3f8fd0');
      void b;
      return {
        update(p, t) {
          ice.forEach((c, i) => { c.visible = p > 0.3 + i * 0.2; });
          th.set(1 - p * 0.85);
          const n = Math.round(70 * ramp(p, 0.2, 0.95));
          for (let i = 0; i < 70; i++) {
            const a = (0.08 + hr(i) * 0.84) * Math.PI, y = 0.15 + hr(i, 1) * 1.4, big = p > 0.75 && i % 7 === 0;
            const slide = big ? ((t * 0.3 + hr(i, 2)) % 1) * (y - 0.1) : 0;
            drops.put(i, Math.cos(a) * 0.62, y - slide, Math.sin(a) * 0.62, i < n ? (0.5 + hr(i, 3) * 0.6 + (big ? 0.5 : 0)) * (0.5 + p * 0.6) : 0);
          }
          drops.done();
          for (let i = 0; i < 30; i++) {
            const u = (t * 0.25 + hr(i, 5)) % 1, a = hr(i, 6) * Math.PI, r = p > 0.2 ? lerp(1.5, 0.7, u) : 1.1 + Math.sin(t + i) * 0.3;
            vap.put(i, Math.cos(a) * r, 0.3 + hr(i, 7) * 1.4 + Math.sin(t * 0.7 + i) * 0.1, Math.sin(a) * r * 0.6, p > 0.2 && u > 0.92 ? 0 : 0.9);
          }
          vap.done(); puddle.scale.setScalar(Math.max(0.01, ramp(p, 0.7, 1))); puddle.visible = p > 0.72;
        },
      };
    },
  },

  'ঊর্ধ্বপাতন': {
    ctl: 'কত মিনিট কেটেছে', ends: ['এখনই', 'আধা ঘণ্টা'], start: 0,
    say: (p) => p < 0.12 ? 'বাঁয়ে সাধারণ বরফ, ডানে শুকনো বরফ (জমাট কার্বন-ডাই-অক্সাইড)। দেখো কী হয়।'
      : p < 0.6 ? 'সাধারণ বরফ গলে থালায় পানি জমছে। শুকনো বরফ গলছে না, সোজা ধোঁয়ার মতো গ্যাস হয়ে উড়ছে!'
      : 'বাঁয়ের থালায় পানি, ডানের থালা একদম শুকনো। কঠিন থেকে সোজা গ্যাস, এটাই ঊর্ধ্বপাতন।',
    goals: [
      { ask: 'ডানের থালায় কি পানি জমল? সময় এগিয়ে দেখো।', at: [0.7, 1], yes: 'না! শুকনো বরফ তরল না হয়েই সরাসরি গ্যাস হয়ে যায়।' },
    ],
    build(k) {
      k.box('#6b4e31', 4, 0.12, 1.4, [0, -0.06, 0]);
      for (const x of [-1, 1]) k.lathe('#e9edf4', [[0, 0.02], [0.75, 0.02], [0.82, 0.1], [0.86, 0.12]], [x, 0, 0]);
      const ice = k.box(mat('#d6f0ff', { transparent: true, opacity: 0.8, roughness: 0.08 }), 0.7, 0.7, 0.7, [-1, 0.4, 0]);
      const pool = k.rod(mat('#7cc4f0', { transparent: true, opacity: 0.6 }), 0.7, 0.04, [-1, 0.06, 0]);
      const dry = k.box(mat('#f4f6fb', { roughness: 0.9 }), 0.7, 0.7, 0.7, [1, 0.4, 0]);
      const fog = k.swarm('#ffffff', 28, 0.13, 'ball', { transparent: true, opacity: 0.42 });
      const a = k.text('বরফ', 0.26, [-1, 1.5, 0]), b = k.text('শুকনো বরফ', 0.26, [1, 1.5, 0]);
      void a; void b;
      return {
        update(p, t) {
          const si = Math.max(0.02, 1 - p * 0.95), sd = Math.max(0.02, 1 - p * 0.9);
          ice.scale.set(si, si, si); ice.position.y = 0.06 + 0.35 * si; pool.scale.set(0.3 + p * 0.75, 1, 0.3 + p * 0.75); pool.visible = p > 0.05;
          dry.scale.set(sd, sd, sd); dry.position.y = 0.06 + 0.35 * sd;
          for (let i = 0; i < 28; i++) { const u = (t * 0.45 + hr(i)) % 1; fog.put(i, 1 + (hr(i, 1) - 0.5) * 0.7 * sd + u * (hr(i, 2) - 0.3) * 1.2, 0.1 + 0.6 * sd + u * 0.4 - u * u * 0.6 + 0.1, (hr(i, 3) - 0.5) * 0.8, (0.5 + u) * (1 - u) * 2 * sd); }
          fog.done();
        },
      };
    },
  },

  'ঘনত্ব': {
    ctl: 'একই বাক্সে কত কণা ঠাসা', ends: ['অল্প', 'অনেক'], start: 0.15,
    say: (p) => p < 0.22 ? 'বাক্সে অল্প ভর, তুলার মতো হালকা। পানিতে ভেসে থাকে উঁচু হয়ে।'
      : p < 0.45 ? 'কাঠের মতো। পানির চেয়ে একটু কম ঘন, তাই অনেকটা ডুবে ভাসে।'
      : p <= 0.55 ? 'একই মাপের পানির সমান ভর! বাক্স পানির ভেতরে ঝুলে থাকে।'
      : 'একই জায়গায় অনেক ভর, পানির চেয়ে বেশি ঘন। তাই ডুবে যায়।',
    goals: [
      { ask: 'বাক্সটাকে তলায় ডুবিয়ে দাও। মাপ কিন্তু বদলাবে না!', at: [0.58, 1], yes: 'মাপ একই, কিন্তু ভেতরে ভর বেশি, মানে ঘনত্ব বেশি। তাই ডোবে।' },
      { ask: 'এবার বাক্সকে পানির মাঝখানে ঝুলিয়ে রাখো।', at: [0.46, 0.54], yes: 'ঘনত্ব পানির সমান হলে বস্তু না ডোবে, না ভাসে।' },
    ],
    build(k) {
      k.box('#5b6a86', 4.4, 0.1, 1.4, [0, -0.05, 0]);
      const scale = k.group(() => { k.box('#3b404c', 1.1, 0.3, 0.9, [0, 0.15, 0]); k.box(metal('#c6cede'), 1.0, 0.05, 0.8, [0, 0.33, 0]); }, [-1.4, 0, 0]);
      const read = k.tile('', 0.8, 0.3, [-1.4, 0.15, 0.47], '#b8f0c8', '#123');
      const box1 = k.box(glass('#ffe9b0', 0.25), 0.8, 0.8, 0.8, [-1.4, 0.76, 0]);
      const dots = k.swarm('#c47a3f', 64, 0.07);
      k.box(glass('#d8ecf6', 0.15), 1.9, 2.0, 1.3, [0.9, 1.0, 0]);
      k.box(mat('#3f9fd8', { transparent: true, opacity: 0.4, depthWrite: false }), 1.82, 1.5, 1.22, [0.9, 0.78, 0]);
      const boxM = mat('#e3b26a'); const box2 = k.box(boxM, 0.6, 0.6, 0.6, [0.9, 1.3, 0]);
      void scale; void box1;
      return {
        update(p, t) {
          // 32 dots in the box is exactly as dense as water
          const d = p < 0.45 ? lerp(0.12, 0.93, p / 0.45) : p <= 0.55 ? 1 : lerp(1.15, 2, (p - 0.55) / 0.45), n = Math.min(64, Math.round(32 * d));
          for (let i = 0; i < 64; i++) { const x = i % 4, y = Math.floor(i / 16), z = Math.floor(i / 4) % 4; dots.put(i, -1.4 - 0.27 + x * 0.18, 0.5 + y * 0.18, -0.27 + z * 0.18, i < n ? 1 : 0); }
          dots.done(); read.set(`${num(n * 25)} গ্রাম`);
          boxM.color.copy(mixc('#f3ecd8', '#6f7a8c', p));
          const sub = clamp(d), top = 1.53;
          const y = d > 1 ? 0.33 : d === 1 ? 0.85 : top - 0.6 * sub + 0.3;
          box2.position.y = y + Math.sin(t * 1.5) * (d < 1 ? 0.02 : 0);
        },
      };
    },
  },
};
export default scenes;
