/** আবেগ চেনা: ten feelings, each shown in the moment that causes it. */
import { type CategoryScenes, type Kit, clamp, lerp, ramp, step, num, mat, glow, mixc, TAU } from './kit';
import { kid, adult, arm, fold, stride, sit, room, outside, windowPane, table, bench, tree, bush, cloudPuff, bubble, puffs, pulse, handOf, where, ease, inside } from './social-parts';

/** A small dog standing on four legs, facing +x. Returns the group and its jaw. */
function dog(k: Kit, pos: [number, number, number], c = '#b9855a') {
  let jaw!: ReturnType<Kit['box']>;
  const g = k.group(() => {
    k.box(c, 0.62, 0.3, 0.28, [0, 0.42, 0]);
    for (const x of [-0.22, 0.22]) for (const z of [-0.09, 0.09]) k.rod(c, 0.045, 0.3, [x, 0.15, z]);
    k.rod(c, 0.03, 0.28, [-0.38, 0.6, 0], [0, 0, 0.7]);
    k.box(c, 0.28, 0.24, 0.24, [0.4, 0.62, 0]);
    k.box('#e2c29c', 0.16, 0.1, 0.16, [0.58, 0.6, 0]);
    k.ball('#1d1b22', 0.035, [0.67, 0.63, 0]);
    jaw = k.box('#e2c29c', 0.16, 0.05, 0.14, [0.56, 0.52, 0]);
    for (const z of [-0.1, 0.1]) { k.box('#7a5236', 0.08, 0.14, 0.04, [0.34, 0.78, z]).rotation.x = z * 3; k.ball('#ffffff', 0.03, [0.52, 0.68, z * 0.9]); k.ball('#111', 0.016, [0.545, 0.68, z * 0.95]); }
  }, pos);
  return { g, jaw };
}

const scenes: CategoryScenes = {
  'খুশি': {
    ctl: 'ঘুড়ি কত উঁচুতে উড়ছে', ends: ['মাটিতে', 'আকাশে'], start: 0.3, tap: 'সুতোয় টান দাও',
    say: (p) => p < 0.2 ? 'ঘুড়ি এখনো মাটিতে। মুখটা সাধারণ, মনে এখনো খুশি জাগেনি।'
      : p < 0.55 ? 'ঘুড়ি উঠছে! ঠোঁটের কোণে হাসি ফুটছে।'
      : p < 0.85 ? 'ঘুড়ি অনেক উঁচুতে। চোখ-মুখ হাসছে, শরীরটা হালকা লাগছে।'
      : 'পছন্দের কিছু ঘটলে মনে যে আনন্দ জাগে, সেটাই খুশি! চারপাশও উজ্জ্বল লাগে।',
    goals: [
      { ask: 'ঘুড়িটা এমনভাবে ওড়াও যাতে ও খুশিতে লাফিয়ে ওঠে।', at: [0.84, 1], yes: 'ভালো কিছু ঘটলে খুশি জাগে, মুখে হাসি ফোটে, হাত উঠে যায়।' },
      { ask: 'মুখ দেখে বলো: কখন ও এখনো খুশি হয়নি?', at: [0, 0.16], yes: 'হাসি নেই, ঠোঁট সোজা: মন এখনো সাধারণ।' },
    ],
    build(k) {
      const { sm } = outside(k, '#7fbf5a', '#aab7c4');
      tree(k, [1.75, 0, -0.75], 0.85); bush(k, [-1.95, 0, -0.7], 1.1); bush(k, [0.5, 0, -0.85], 0.8);
      const sun = k.ball(glow('#ffd54a'), 0.26, [-1.5, 2.25, -1.0]);
      const clouds = [cloudPuff(k, [0.3, 2.2, -1.0], 0.8), cloudPuff(k, [1.7, 2.05, -1.0], 0.6)];
      const boy = kid(k, { shirt: '#e8663c' }, [-0.85, 0, 0.35], 0.45);
      const sis = kid(k, { shirt: '#f2c94c', long: true, scale: 0.58, lower: '#c04a6a' }, [-1.6, 0, 0.1], 0.55);
      const hand = handOf(k, boy, 1);
      const kite = k.group(() => {
        k.shape('#e5484d', [[0, 0.32], [0.24, 0], [0, -0.32], [-0.24, 0]], 0.03);
        k.shape('#ffd24a', [[0, 0.32], [0.24, 0], [0, 0]], 0.035);
        k.tube('#ffd24a', [[0, -0.32, 0], [0.06, -0.5, 0], [-0.05, -0.68, 0], [0.04, -0.86, 0]], 0.012);
      }, [1, 1, 0]);
      const line = k.tube('#f4f4f4', [[0, 0, 0], [1, 1, 0]], 0.009);
      let kick = 0, h = 0.3;
      return {
        update(p, t, dt) {
          kick = Math.max(0, kick - dt * 1.2);
          h = ease(h, clamp(p + kick * 0.25), dt, 3);
          const joy = ramp(h, 0.12, 0.8), top = h > 0.84;
          const kx = lerp(0.1, 1.45, h), ky = lerp(0.12, 2.25, h) + Math.sin(t * 2.2) * 0.06 * h;
          kite.position.set(kx, ky, 0.1); kite.rotation.z = Math.sin(t * 1.7) * 0.15 * h - 0.2 * (1 - h);
          sm.color.copy(mixc('#a9b4bf', '#86cdfb', joy)); sun.scale.setScalar(0.4 + joy * 0.8); clouds.forEach((c, i) => { c.position.x = (i ? 1.7 : 0.3) + Math.sin(t * 0.2 + i) * 0.2; });
          boy.mood(lerp(-0.05, 1, joy)); boy.position.y = top ? Math.abs(Math.sin(t * 6)) * 0.09 : 0;
          arm(boy, 1, 1.5 + h * 0.9, 0.2); arm(boy, 0, top ? 2.6 + Math.sin(t * 6) * 0.2 : 0.2 + joy * 0.4, 0.3);
          sis.mood(lerp(0, 0.9, joy)); const clap = Math.sin(t * 10) * 0.25 * joy; arm(sis, 0, 1.2, -0.3 + clap); arm(sis, 1, 1.2, -0.3 + clap);
          const [hx, hy, hz] = where(k, hand);
          k.bend(line, [[hx, hy, hz], [lerp(hx, kx, 0.5), lerp(hy, ky, 0.5) - 0.12 * (1 - h), 0.2], [kx, ky - 0.05, 0.1]], 0.009);
        },
        poke() { kick = 1; },
      };
    },
  },

  'দুঃখ': {
    ctl: 'তারপর কী হলো', ends: ['বেলুন হাতে', 'মা পাশে এলেন'], start: 0.05,
    say: (p) => p < 0.15 ? 'লাল বেলুনটা ওর খুব প্রিয়। মুখে হাসি।'
      : p < 0.4 ? 'হাত ফসকে বেলুন উড়ে যাচ্ছে! মুখটা নেমে আসছে।'
      : p < 0.62 ? 'প্রিয় জিনিস হারালে দুঃখ হয়। চোখে পানি আসা একদম স্বাভাবিক।'
      : 'মাকে মনের কথা বলল। দুঃখ পুরো যায়নি, তবে ভাগ করায় হালকা লাগছে।',
    goals: [
      { ask: 'কখন ওর সবচেয়ে বেশি দুঃখ লাগছে?', at: [0.42, 0.6], yes: 'প্রিয় কিছু হারানোর ঠিক পরে দুঃখ সবচেয়ে বেশি।' },
      { ask: 'দুঃখটা কীসে একটু হালকা হলো?', at: [0.85, 1], yes: 'কাছের কারও সাথে দুঃখের কথা বললে মন হালকা হয়।' },
    ],
    build(k) {
      const { sm } = outside(k, '#8fb47a', '#c9d6e3');
      k.box('#c8b79a', 4.0, 0.02, 0.7, [0, 0.01, 0.35]);
      for (let i = 0; i < 8; i++) k.box('#e9e2d0', 0.06, 0.5, 0.06, [-1.75 + i * 0.5, 0.25, -0.7]);
      k.box('#e9e2d0', 3.7, 0.05, 0.05, [0, 0.42, -0.7]); k.box('#e9e2d0', 3.7, 0.05, 0.05, [0, 0.22, -0.7]);
      k.rod('#3a4050', 0.04, 2.0, [-1.6, 1.0, -0.4]); k.ball(glow('#fff2b0'), 0.12, [-1.6, 2.05, -0.4]);
      tree(k, [1.55, 0, -0.75], 0.8);
      const girl = kid(k, { shirt: '#5b8def', long: true, lower: '#2e4a7a' }, [-0.35, 0, 0.35], 0.15);
      const mom = adult(k, { shirt: '#c0477a', long: true, scarf: '#e98fb0', lower: '#8a2f5a' }, [1.9, 0, 0.3], -0.6);
      const hand = handOf(k, girl, 1);
      const balloon = k.nofit(k.group(() => { k.ball(mat('#e5484d', { roughness: 0.25 }), 0.2, [0, 0.62, 0]).scale.set(0.9, 1.1, 0.9); k.cone('#e5484d', 0.04, 0.06, [0, 0.39, 0], [Math.PI, 0, 0]); }));
      const str = k.tube('#f4f4f4', [[0, 0, 0], [0, 0.4, 0]], 0.006);
      return (p, t, dt) => {
        const fly = ramp(p, 0.15, 0.5), comfort = ramp(p, 0.6, 0.95);
        const sad = ramp(p, 0.17, 0.5);
        girl.mood(lerp(0.8, -1, sad) + comfort * 1.0 - (p > 0.6 ? 0.1 : 0));
        girl.head.rotation.x = -fly * 0.5 * (1 - ramp(p, 0.45, 0.6)) + ramp(p, 0.45, 0.6) * 0.3 * (1 - comfort);
        arm(girl, 1, fly < 0.05 ? 1.2 : lerp(1.2, 2.7, ramp(p, 0.15, 0.3)) * (1 - ramp(p, 0.4, 0.55)) + 0.15, 0.15);
        arm(girl, 0, 0.15 + comfort * 0.2, 0.15);
        const [hx, hy, hz] = where(k, hand);
        const bx = hx + fly * 1.2 + Math.sin(t * 1.3) * 0.05, by = hy + fly * 3.2 + Math.sin(t * 2) * 0.03;
        balloon.position.set(bx, by - 0.4 + 0.02, hz); balloon.visible = fly < 0.98;
        str.visible = fly < 0.05;
        if (fly < 0.05) k.bend(str, [[hx, hy, hz], [bx + 0.01, by - 0.2, hz], [bx, by - 0.02, hz]], 0.006);
        sm.color.copy(mixc('#c9d6e3', '#9aa8b8', sad * (1 - comfort * 0.5)));
        const mx = lerp(1.9, 0.4, comfort); mom.position.x = mx; stride(mom, t * 7, comfort > 0.02 && comfort < 0.98 ? 0.35 : 0);
        mom.rotation.y = lerp(-1.4, -0.5, comfort); mom.mood(0.35);
        if (comfort > 0.9) { arm(mom, 0, 1.25, -0.35); arm(mom, 1, 0.1, 0.12); } else if (comfort < 0.02 || comfort > 0.98) { arm(mom, 0, 0.1); arm(mom, 1, 0.1); }
        mom.visible = p > 0.55; void dt;
      };
    },
  },

  'রাগ': {
    ctl: 'কয়টা ব্লক ফেলে দিল', ends: ['একটাও না', 'সবগুলো'], start: 0, steps: 7,
    say: (p) => { const n = Math.round(p * 6); return n === 0 ? 'উঁচু টাওয়ারটা ঠিক আছে। মন শান্ত।'
      : n < 3 ? `ছোট ভাই ${num(n)}টা ব্লক ফেলল। একটু বিরক্ত লাগছে।`
      : n < 5 ? 'আরও ভাঙল! মুখ গরম, ভুরু কোঁচকানো, মুঠি শক্ত। এটাই রাগ।'
      : 'পুরো টাওয়ার শেষ! রাগ খুব বেশি। রাগ হওয়া দোষ নয়, এখন একটু থামাই বুদ্ধির কাজ।'; },
    goals: [
      { ask: 'কখন ওর রাগ সবচেয়ে বেশি?', at: [0.9, 1], yes: 'অপছন্দের কিছু বেশি ঘটলে রাগও বাড়ে: মুখ লাল, শরীর গরম।' },
      { ask: 'রাগ যখন শুধু একটু বিরক্তি, সেটা খোঁজো।', at: [0.1, 0.4], yes: 'রাগ ছোট থেকে বড় হয়। ছোট অবস্থায় চেনা সহজ।' },
    ],
    build(k) {
      room(k, '#f2dcc0', '#a87b55');
      k.disc('#d65a5a', 1.0, [0.3, 0.012, 0.1]); k.annulus('#f0c25a', 0.82, 0.9, [0.3, 0.016, 0.1], [-Math.PI / 2, 0, 0]);
      windowPane(k, [-1.0, 1.5, -0.82], 0.9, 0.75);
      const boy = kid(k, { shirt: '#3f8fd0' }, [-0.85, 0, 0.35], 0.35);
      const bro = kid(k, { shirt: '#f2994a', scale: 0.5 }, [1.35, 0, 0.35], -0.7);
      const cols = ['#e5484d', '#3f8fd0', '#f2c94c', '#4caf7a', '#8a5cd6', '#f2994a'];
      const blocks = cols.map((c, i) => k.box(c, 0.28, 0.24, 0.28, [0.45, 0.12 + i * 0.245, 0.1]));
      const steam = puffs(k, 14, '#f0f2f5', 0.07);
      return (p, t) => {
        const n = Math.round(p * 6), a = n / 6;
        blocks.forEach((b, i) => {
          const down = i >= 6 - n, j = 5 - i;
          if (down) { b.position.set(0.7 + j * 0.2, 0.12, 0.3 + (j % 2) * 0.3); b.rotation.set(0, j * 0.7, 0.2 * (j % 2)); }
          else { b.position.set(0.45, 0.12 + i * 0.245, 0.1); b.rotation.set(0, 0, 0); }
        });
        boy.mood(lerp(0.5, -0.75, ramp(a, 0, 0.6))); boy.heat(ramp(a, 0.3, 1)); boy.blush(ramp(a, 0.4, 1));
        const fist = ramp(a, 0.3, 0.8); arm(boy, 0, 0.1, 0.12 + fist * 0.35); arm(boy, 1, 0.1, 0.12 + fist * 0.35);
        boy.position.y = a > 0.8 ? Math.abs(Math.sin(t * 9)) * 0.03 : 0;
        steam.at(-0.85, 1.25, 0.35, ramp(a, 0.45, 1) * 0.9, t, 0.3, 0.6);
        bro.mood(n > 3 ? -0.2 : 0.7); arm(bro, 0, n > 0 ? 1.4 : 0.2, 0.2); arm(bro, 1, 0.2);
      };
    },
  },

  'ভয়': {
    ctl: 'কুকুরটা কত কাছে', ends: ['অনেক দূরে', 'একদম কাছে'], start: 0.35,
    say: (p) => p < 0.22 ? 'কুকুরটা অনেক দূরে। মন শান্ত, বুক স্বাভাবিকভাবে ধুকপুক করছে।'
      : p < 0.6 ? 'কুকুর কাছে আসছে। বুক দ্রুত ধুকপুক করছে, শরীর সতর্ক হয়ে উঠছে।'
      : 'খুব কাছে, ঘেউ ঘেউ! ভয় বলছে: থামো, সরে যাও, বড়দের কাছে যাও। ভয় আমাদের রক্ষা করে।',
    goals: [
      { ask: 'কখন ওর বুক সবচেয়ে জোরে ধুকপুক করছে?', at: [0.8, 1], yes: 'বিপদ যত কাছে, ভয় তত বেশি: হৃৎস্পন্দন বেড়ে যায়।' },
      { ask: 'কখন ভয় প্রায় নেই?', at: [0, 0.18], yes: 'বিপদ দূরে থাকলে শরীর শান্ত থাকে।' },
    ],
    build(k) {
      outside(k, '#a9a196', '#d9e6ee');
      k.box('#c7826a', 4.0, 1.3, 0.2, [0, 0.65, -0.9]);
      for (let i = 0; i < 7; i++) k.box('#b06f58', 0.48, 0.04, 0.22, [-1.6 + i * 0.52, 0.35 + (i % 3) * 0.35, -0.89]);
      k.box('#8c8478', 4.0, 0.04, 0.6, [0, 0.02, 0.7]);
      tree(k, [-1.5, 1.2, -0.95], 0.6);
      const girl = kid(k, { shirt: '#9b59b6', long: true, lower: '#5b2c6f', bun: true }, [0.7, 0, 0.3], -0.5);
      const dad = adult(k, { shirt: '#2f855a', beard: true }, [1.55, 0, -0.05], -0.4);
      const d = dog(k, [-1.9, 0, 0.35]);
      const beat = pulse(k, girl);
      const woof = bubble(k, 'ঘেউ!', [0, 1.2, 0.4], 0.26);
      return (p, t) => {
        const near = p;
        d.g.position.x = lerp(-1.9, -0.2, near);
        const barking = near > 0.6, bark = barking ? Math.max(0, Math.sin(t * 9)) : 0;
        d.jaw.position.y = 0.52 - bark * 0.06; d.g.position.y = bark * 0.02;
        woof.visible = barking && Math.sin(t * 9) > -0.2; woof.position.x = d.g.position.x + 0.6;
        const fear = ramp(near, 0.15, 0.85);
        girl.mood(lerp(0.4, -0.65, fear)); girl.position.x = lerp(0.7, 1.15, ramp(near, 0.55, 1)); girl.position.z = lerp(0.3, 0.15, ramp(near, 0.55, 1));
        girl.rotation.x = -fear * 0.1;
        arm(girl, 0, fear * 1.2, 0.2); arm(girl, 1, fear * 0.5, 0.25 + fear * 0.3);
        girl.position.y = fear > 0.5 ? Math.sin(t * 40) * 0.006 : 0;
        beat(t, lerp(1.1, 3.2, fear), 1 + fear * 0.9);
        dad.mood(0.2); arm(dad, 1, fear > 0.6 ? 1.0 : 0.15, 0.2); arm(dad, 0, 0.12);
      };
    },
  },

  'লজ্জা': {
    ctl: 'কতজন তাকিয়ে আছে', ends: ['কেউ না', 'সবাই'], start: 0.34, steps: 4,
    say: (p) => [
      'হাত থেকে বই পড়ে গেল, কেউ দেখেনি। একটু অস্বস্তি, তেমন লজ্জা নেই।',
      'একজন তাকাল। গাল একটু গরম হচ্ছে।',
      'দুজন দেখছে! মুখ লাল, চোখ নিচে নামছে। এটাই লজ্জা।',
      'সবাই তাকিয়ে! লজ্জা খুব বেশি। মনে রেখো, ভুল সবারই হয়, এটা স্বাভাবিক।',
    ][Math.round(p * 3)]!,
    goals: [
      { ask: 'কখন ওর মুখ সবচেয়ে লাল?', at: [0.9, 1], yes: 'যত বেশি মানুষ দেখে, লজ্জার অনুভূতি তত বেশি হয়।' },
      { ask: 'লজ্জা যখন সবচেয়ে কম, সেটা খোঁজো।', at: [0, 0.1], yes: 'কেউ না দেখলে ছোট ভুলে তেমন লজ্জা লাগে না।' },
    ],
    build(k) {
      room(k, '#e8eedc', '#b9a58a');
      k.box('#2f5d45', 2.2, 1.0, 0.05, [0, 1.45, -0.82]); k.box('#8a5a34', 2.3, 0.06, 0.1, [0, 0.92, -0.79]);
      k.text('ক খ গ', 0.3, [-0.5, 1.6, -0.78], '#f4f4f4', null);
      const boy = kid(k, { shirt: '#f5f5f5', lower: '#2e5aa0' }, [0, 0, 0.15], 0);
      const books = [['#e5484d', -0.25, 0.3], ['#3f8fd0', 0.2, 0.42], ['#f2c94c', 0.02, 0.55]] as const;
      books.forEach(([c, x, z], i) => k.box(c, 0.32, 0.05, 0.24, [x, 0.025 + i * 0.001, z]).rotation.y = i * 0.6 - 0.4);
      const kids = [
        kid(k, { shirt: '#f5f5f5', lower: '#2e5aa0', long: true, hair: '#2a1d18', scarf: '#2e4a7a' }, [-1.4, 0, 0.45], 0.15),
        kid(k, { shirt: '#f5f5f5', lower: '#2e5aa0', glasses: true }, [1.45, 0, 0.45], -0.15),
        kid(k, { shirt: '#f5f5f5', lower: '#2e5aa0', long: true, bun: true }, [-1.0, 0, -0.45], 0.2),
      ];
      return (p, t) => {
        const n = Math.round(p * 3), a = n / 3;
        kids.forEach((c, i) => {
          const look = i < n, side = c.position.x < 0 ? 1 : -1;
          c.rotation.y = look ? side * 1.0 : side * -0.9; c.head.rotation.y = look ? side * 0.25 : 0;
          c.mood(look ? 0.5 : 0.2); arm(c, 0, look && i === 0 ? 1.9 : 0.12, 0.12); arm(c, 1, 0.12);
        });
        boy.blush(a); boy.mood(lerp(-0.1, -0.45, a)); boy.head.rotation.x = a * 0.45; boy.head.rotation.z = Math.sin(t * 1.5) * 0.04 * a;
        arm(boy, 0, a > 0.6 ? 0.9 : 0.15, a > 0.6 ? -0.5 : 0.12); arm(boy, 1, 0.15 + a * 0.2, 0.1);
      };
    },
  },

  'ঈর্ষা': {
    ctl: 'মন কোন দিকে', ends: ['বন্ধুর নতুন সাইকেলে', 'নিজের চেষ্টায়'], start: 0.1,
    say: (p) => p < 0.28 ? 'বন্ধুর ঝকঝকে নতুন সাইকেল! মনে কষ্ট: আমার কেন নেই? এটাই ঈর্ষা।'
      : p < 0.52 ? 'বারবার তুলনা করলে ঈর্ষা আরও বাড়ে, মন ভারী হয়।'
      : p < 0.75 ? 'নিজের পুরোনো সাইকেলের দিকে তাকাল। এটাও তো দিব্যি চলে!'
      : 'ঈর্ষাকে চেষ্টায় বদলে দিল। এখন দুজনে পাশাপাশি সাইকেল চালাচ্ছে।',
    goals: [
      { ask: 'ঈর্ষার কষ্ট কমাতে মন কোন দিকে দেবে?', at: [0.78, 1], yes: 'অন্যের সাথে তুলনা কমিয়ে নিজের অগ্রগতিতে মন দিলে ঈর্ষা হালকা হয়।' },
      { ask: 'কখন ঈর্ষা সবচেয়ে বেশি?', at: [0.28, 0.5], yes: 'বারবার তুলনা করলে ঈর্ষা বাড়ে।' },
    ],
    build(k) {
      outside(k, '#b8a886', '#cfe8f5');
      k.box('#8d8d8d', 4.0, 0.03, 1.0, [0, 0.015, 0.15]);
      for (let i = 0; i < 3; i++) k.box(['#e8c9a0', '#d4e5c8', '#f0d4d4'][i]!, 1.2, 1.5, 0.5, [-1.3 + i * 1.3, 0.75, -0.72]);
      for (let i = 0; i < 3; i++) windowPane(k, [-1.3 + i * 1.3, 0.95, -0.46], 0.5, 0.45, '#7fb6d6');
      const bike = (c: string, shine: boolean) => k.group(() => {
        const wm = shine ? '#111827' : '#4b4b4b';
        for (const x of [-0.36, 0.36]) { k.ring(wm, 0.24, 0.035, [x, 0.25, 0], [0, 0, 0]); k.ring('#9aa3b2', 0.2, 0.008, [x, 0.25, 0], [0, 0, 0]); }
        const m = shine ? mat(c, { roughness: 0.2, metalness: 0.4 }) : mat(c, { roughness: 0.9 });
        k.rod(m, 0.025, 0.62, [0, 0.4, 0], [0, 0, Math.PI / 2 - 0.25]); k.rod(m, 0.025, 0.45, [-0.18, 0.38, 0], [0, 0, -0.6]); k.rod(m, 0.025, 0.45, [0.25, 0.4, 0], [0, 0, 0.35]);
        k.box('#222', 0.16, 0.04, 0.08, [-0.12, 0.58, 0]); k.rod('#222', 0.015, 0.3, [0.32, 0.64, 0], [Math.PI / 2, 0, 0]);
      });
      const newBike = bike('#e5484d', true), oldBike = bike('#7a8a7a', false);
      const friend = kid(k, { shirt: '#f2c94c' }, [0, 0, -0.1], Math.PI / 2); sit(k, friend);
      const rider = kid(k, { shirt: '#4caf7a', long: true, lower: '#2d5a3d' }, [0, 0, 0.45], Math.PI / 2); sit(k, rider);
      const stand = kid(k, { shirt: '#4caf7a', long: true, lower: '#2d5a3d' }, [-1.25, 0, 0.5], 0.6);
      const glint = k.ball(glow('#ffffff'), 0.05, [0, 0.8, 0]);
      return (p, t) => {
        const ride = p > 0.75;
        const fx = 0.35 + Math.sin(t * 0.8) * 1.1, dir = Math.cos(t * 0.8) >= 0 ? 1 : -1;
        newBike.position.set(fx, 0, -0.1); newBike.rotation.y = dir > 0 ? 0 : Math.PI;
        friend.position.set(fx - dir * 0.08, -0.02, -0.1); friend.rotation.y = dir * Math.PI / 2; friend.mood(0.8);
        arm(friend, 0, 1.3); arm(friend, 1, 1.3);
        glint.position.set(fx + 0.1, 0.72, 0.0); glint.scale.setScalar(0.5 + Math.abs(Math.sin(t * 5)) * 1.2); glint.visible = !ride;
        stand.visible = !ride; rider.visible = ride;
        const look = ramp(p, 0.45, 0.65);
        if (!ride) {
          oldBike.position.set(-1.55, 0, -0.15); oldBike.rotation.y = 0.25;
          stand.rotation.y = lerp(0.9, -0.7, look); stand.head.rotation.y = (1 - look) * clamp((fx - 0.3) * 0.25, -0.3, 0.3);
          stand.mood(lerp(lerp(-0.25, -0.65, ramp(p, 0, 0.45)), 0.35, look));
          if (look < 0.5) fold(stand); else { arm(stand, 1, 0.9, 0.2); arm(stand, 0, 0.9, 0.2); }
        } else {
          oldBike.position.set(fx - dir * 0.15, 0, 0.45); oldBike.rotation.y = dir > 0 ? 0 : Math.PI;
          rider.position.set(fx - dir * 0.23, -0.02, 0.45); oldBike.position.x = fx - dir * 0.15 - 0.55; rider.position.x -= 0.55; rider.rotation.y = dir * Math.PI / 2; rider.mood(0.95);
          arm(rider, 0, 1.3); arm(rider, 1, 1.3);
        }
      };
    },
  },

  'গর্ব': {
    ctl: 'নিজে কয় ধাপ উঠল', ends: ['একটাও না', 'চূড়ায়'], start: 0, steps: 6,
    say: (p) => { const n = Math.round(p * 5); return n === 0 ? 'উঁচু দেয়ালটা কঠিন মনে হচ্ছে। ও নিচে দাঁড়িয়ে।'
      : n < 3 ? `${num(n)} ধাপ উঠল, নিজে নিজে! কষ্ট হচ্ছে, তবু থামেনি।`
      : n < 5 ? 'প্রায় পৌঁছে গেছে! মনে ভালো লাগা জমছে।'
      : 'চূড়ায় উঠে পতাকা! নিজের পরিশ্রমে পারার এই ভালো লাগাই গর্ব।'; },
    goals: [
      { ask: 'কখন ওর সবচেয়ে বেশি গর্ব হচ্ছে?', at: [0.95, 1], yes: 'নিজে পরিশ্রম করে লক্ষ্যে পৌঁছালে গর্ব জাগে।' },
    ],
    build(k) {
      outside(k, '#d8c69a', '#bfe0f2');
      k.group(() => {
        k.box('#4e8cc2', 1.0, 1.5, 0.12, [0, 0.75, 0]);
        const hc = ['#e5484d', '#f2c94c', '#4caf7a', '#9b59b6', '#f2994a'];
        for (let i = 0; i < 9; i++) k.ball(hc[i % 5]!, 0.055, [(i % 2 ? 0.22 : -0.22) + Math.sin(i) * 0.06, 0.15 + i * 0.15, 0.08]).scale.z = 0.6;
        k.box('#c9a25a', 1.2, 0.08, 0.6, [0, 1.5, -0.2]);
      }, [0.1, 0, -0.35]);
      const flag = k.group(() => { k.rod('#e8e8ee', 0.015, 0.5, [0, 0.25, 0]); k.shape('#e5484d', [[0, 0.5], [0.3, 0.42], [0, 0.32]], 0.02); }, [0, 0, 0]);
      const girl = kid(k, { shirt: '#f2994a', long: true, lower: '#7a3f1a', scarf: '#3f8fd0' }, [0.1, 0, 0], Math.PI);
      const mom = adult(k, { shirt: '#4caf7a', long: true, lower: '#2d6a4a' }, [-1.3, 0, 0.35], 0.5);
      const dad = adult(k, { shirt: '#5a6fb3', cap: '#f4f4f4', beard: true }, [1.35, 0, 0.3], -0.5);
      let y = 0;
      return (p, t, dt) => {
        const n = Math.round(p * 5), top = n === 5;
        y = ease(y, n * 0.27, dt, 5);
        const climbing = n > 0 && !top;
        girl.position.set(0.1, top ? 1.54 : y, top ? -0.3 : -0.18); girl.rotation.y = top ? 0 : Math.PI; girl.rotation.x = 0;
        if (climbing) { const s = Math.sin(t * 5); arm(girl, 0, 2.6 + s * 0.25, 0.3); arm(girl, 1, 2.6 - s * 0.25, 0.3); girl.mood(0.2); girl.head.rotation.x = 0; }
        else if (top) { arm(girl, 0, 2.7, 0.4); arm(girl, 1, 0.3, 0.2); girl.mood(1); girl.head.rotation.x = -0.15; }
        else { arm(girl, 0, 0.15); arm(girl, 1, 0.15); girl.mood(-0.1); girl.head.rotation.x = -0.3; girl.rotation.y = 0.2; girl.position.z = 0.35; }
        flag.visible = top; flag.position.set(-0.25, 1.54, -0.3);
        const cheer = ramp(p, 0.3, 1), clap = Math.sin(t * 11) * 0.25 * cheer;
        [mom, dad].forEach((a) => { a.mood(lerp(0.2, 1, cheer)); arm(a, 0, 1.2 + (top ? 1.2 : 0), -0.3 + clap); arm(a, 1, 1.2 + (top ? 1.2 : 0), -0.3 + clap); });
      };
    },
  },

  'একাকিত্ব': {
    ctl: 'আশেপাশে কী ঘটছে', ends: ['কেউ নেই', 'কেউ পাশে এল'], start: 0, steps: 3,
    say: (p) => ['বেঞ্চে একা বসে আছে। আশেপাশে কেউ নেই, মনটা ফাঁকা লাগছে।', 'চারপাশে অনেকে, কিন্তু কেউ ওর সাথে কথা বলছে না। ভিড়েও একা লাগতে পারে!', 'একজন পাশে এসে বসল, গল্প জুড়ল। একাকিত্ব কেটে গেল।'][Math.round(p * 2)]!,
    goals: [
      { ask: 'ভিড়ের মাঝেও কি একা লাগে? খুঁজে দেখো।', at: [0.45, 0.55], yes: 'হ্যাঁ। মানুষ থাকলেও কেউ কাছে না এলে একাকিত্ব লাগে।' },
      { ask: 'ওর একাকিত্ব দূর করো।', at: [0.95, 1], yes: 'কেউ পাশে এসে কথা বললে একাকিত্ব কমে।' },
    ],
    build(k) {
      outside(k, '#c9b98f', '#d6e6ef');
      k.box('#d9cfc0', 4.0, 1.0, 0.3, [0, 0.5, -0.85]); k.box('#b84a3a', 4.0, 0.1, 0.34, [0, 1.02, -0.85]);
      tree(k, [-1.5, 0, -0.55], 1.1);
      bench(k, [-1.0, 0, 0.05], 1.2, '#8a5a34');
      const me = kid(k, { shirt: '#7a8fb3', lower: '#3a4660' }, [-1.25, 0, 0.0], 0.25); sit(k, me);
      const crowd = [
        kid(k, { shirt: '#e5484d', long: true, bun: true }, [0.7, 0, 0.25], -1.8),
        kid(k, { shirt: '#f2c94c' }, [1.3, 0, 0.55], -2.6),
        kid(k, { shirt: '#4caf7a', glasses: true }, [1.25, 0, -0.1], 2.2),
      ];
      const ball = k.ball('#ff8f3a', 0.1, [1.0, 0.1, 0.2]);
      const pal = kid(k, { shirt: '#4caf7a', glasses: true }, [-0.6, 0, 0.0], -0.5); sit(k, pal);
      let w = 0;
      return (p, t, dt) => {
        const s = Math.round(p * 2);
        crowd.forEach((c, i) => { c.visible = s > 0 && i < 2; c.mood(0.8); arm(c, 0, 0.3 + Math.max(0, Math.sin(t * 3 + i)) * 0.9, 0.2); arm(c, 1, 0.2); });
        ball.visible = s > 0; ball.position.set(1.0 + Math.sin(t * 2) * 0.2, 0.1 + Math.abs(Math.sin(t * 4)) * 0.3, 0.2);
        w = ease(w, s === 2 ? 1 : 0, dt, 4.5);
        const f = crowd[2]!;
        const seated = s === 2 && w > 0.9; pal.visible = seated; f.visible = s > 0 && !seated;
        pal.mood(0.9); arm(pal, 0, 1.0 + Math.sin(t * 3) * 0.35, 0.2); arm(pal, 1, 0.5, -0.2);
        if (s === 2) { f.position.set(lerp(1.25, -0.6, w), 0, lerp(-0.1, 0.12, w)); f.rotation.y = -1.4; stride(f, t * 8, 0.35); }
        else { f.position.set(1.25, 0, -0.1); f.rotation.y = 2.2; stride(f, 0, 0); }
        me.mood(s === 2 ? lerp(-0.5, 0.9, w) : s === 1 ? -0.6 : -0.5); me.head.rotation.x = s === 2 ? lerp(0.35, 0, w) : 0.35;
        me.head.rotation.y = s === 1 ? 0.5 : s === 2 ? 0.5 * w : 0; arm(me, 0, 0.6, -0.3); arm(me, 1, 0.6, -0.3);
      };
    },
  },

  'উত্তেজনা': {
    ctl: 'উপহার খুলতে আর কত দেরি', ends: ['অনেক দেরি', 'এখনই!'], start: 0.4, tap: 'ফিতা টানো',
    say: (p) => p < 0.25 ? 'উপহার খুলতে অনেক দেরি। মন কৌতূহলী, কিন্তু শান্ত।'
      : p < 0.6 ? 'সময় ঘনিয়ে আসছে! বুক ধুকপুক, পা আর থামছে না।'
      : p < 0.92 ? 'আর একটু! লাফাচ্ছে, হাত তুলছে। এই আনন্দ-মেশানো অস্থিরতাই উত্তেজনা।'
      : 'এখনই! বাক্স খুলে গেল। উত্তেজনার পরে আসে খুশি।',
    goals: [
      { ask: 'কখন ওর বুক সবচেয়ে দ্রুত ধুকপুক করছে?', at: [0.8, 1], yes: 'যত কাছে আসে প্রত্যাশিত মুহূর্ত, উত্তেজনা তত বাড়ে।' },
      { ask: 'উত্তেজনা প্রায় নেই, এমন সময় খোঁজো।', at: [0, 0.14], yes: 'অপেক্ষা অনেক বাকি থাকলে মন শান্ত থাকে।' },
    ],
    build(k) {
      room(k, '#f6e3f0', '#c9a37a');
      for (let i = 0; i < 9; i++) { const f = k.shape(['#e5484d', '#f2c94c', '#3f8fd0', '#4caf7a'][i % 4]!, [[-0.12, 0], [0.12, 0], [0, -0.22]], 0.02, [-1.8 + i * 0.45, 2.25 - Math.sin(i / 8 * Math.PI) * 0.15, -0.9]); void f; }
      table(k, [0.55, 0, 0.0], 1.1, 0.7, 0.55, '#a46f45');
      const box = k.box('#3f8fd0', 0.5, 0.36, 0.5, [0.55, 0.77, 0.0]); k.box('#f2c94c', 0.08, 0.37, 0.51, [0.55, 0.77, 0.0]);
      const lid = k.group(() => { k.box('#3f8fd0', 0.55, 0.1, 0.55, [0, 0, 0]); k.box('#f2c94c', 0.09, 0.11, 0.56); k.ball('#f2c94c', 0.08, [0, 0.08, 0]).scale.set(1.6, 0.8, 1); }, [0.55, 1.0, 0.0]);
      void box;
      const boy = kid(k, { shirt: '#e5484d', cap: '#3a3a8a' }, [-0.6, 0, 0.35], 0.4);
      const nani = adult(k, { shirt: '#f4f1ea', long: true, grey: true, scarf: '#f4f1ea', lower: '#d8d2c4' }, [1.65, 0, -0.15], -0.5);
      const beat = pulse(k, boy);
      const confetti = k.swarm('#ffffff', 24, 0.035, 'box', { emissive: '#ffffff', emissiveIntensity: 0.3 });
      for (let i = 0; i < 24; i++) confetti.tint(i, ['#e5484d', '#f2c94c', '#3f8fd0', '#4caf7a'][i % 4]!);
      let kick = 0;
      return {
        update(p, t, dt) {
          kick = Math.max(0, kick - dt * 0.6);
          const e = clamp(p + kick * 0.5), open = ramp(e, 0.9, 1);
          const hop = ramp(e, 0.25, 0.9);
          boy.position.y = Math.abs(Math.sin(t * lerp(3, 9, hop))) * 0.12 * hop; boy.mood(lerp(0.3, 1, e));
          arm(boy, 0, lerp(0.2, 2.6, ramp(e, 0.55, 0.9)) + Math.sin(t * 8) * 0.15 * hop, 0.3); arm(boy, 1, lerp(0.2, 2.6, ramp(e, 0.6, 0.95)), 0.3);
          beat(t, lerp(1.1, 3.4, e), 1 + e * 0.8);
          lid.position.set(0.55 + open * 0.35, 1.0 + open * 0.35, 0); lid.rotation.z = -open * 0.9;
          for (let i = 0; i < 24; i++) { const u = (t * 0.7 + i / 24) % 1, a = i * 2.4; confetti.put(i, 0.55 + Math.cos(a) * u * 0.6, 1.05 + u * 0.9 - u * u * 0.6, Math.sin(a) * u * 0.4, open > 0.5 ? 1 : 0); } confetti.done();
          nani.mood(0.7); arm(nani, 0, 1.0, -0.2); arm(nani, 1, 0.15);
        },
        poke() { kick = 1; },
      };
    },
  },

  'হতাশা': {
    ctl: 'কতবার চেষ্টা হলো', ends: ['প্রথমবার', 'নতুন উপায়'], start: 0, steps: 6,
    say: (p) => { const n = Math.round(p * 5); return n === 0 ? 'কাগজের বল ঝুড়িতে ফেলবে। প্রথমবার, মনে আশা আছে।'
      : n < 3 ? `${num(n)} বার মিস! উৎসাহ কমে যাচ্ছে।`
      : n < 5 ? 'বারবার হলো না। কাঁধ ঝুলে পড়েছে, আর চেষ্টাই করতে ইচ্ছা করছে না। এটাই হতাশা।'
      : 'একটু থেমে নতুন উপায়: কাছে গিয়ে আস্তে ছুড়ল। ঢুকে গেল!'; },
    goals: [
      { ask: 'হতাশা সবচেয়ে বেশি কখন?', at: [0.7, 0.85], yes: 'চেষ্টা বারবার সফল না হলে হতাশা জমে।' },
      { ask: 'হতাশা কাটানোর পথ খোঁজো।', at: [0.95, 1], yes: 'থেমে নতুন উপায় খুঁজলে অনেক সময় সমাধান মেলে।' },
    ],
    build(k) {
      room(k, '#dfe7f2', '#8f7a64');
      k.box('#7d5a3c', 1.2, 0.06, 0.5, [-1.15, 0.62, -0.55]); k.box('#7d5a3c', 0.06, 0.6, 0.45, [-1.7, 0.31, -0.55]); k.box('#7d5a3c', 0.06, 0.6, 0.45, [-0.6, 0.31, -0.55]); k.box('#3f8fd0', 0.35, 0.05, 0.26, [-1.0, 0.67, -0.5]); k.rod('#f2c94c', 0.08, 0.24, [-1.35, 0.77, -0.55]);
      windowPane(k, [0.6, 1.45, -0.82], 1.0, 0.8);
      const bin = k.lathe(mat('#4caf7a', { side: 2 }), [[0.0, 0.0], [0.17, 0.0], [0.22, 0.42], [0.2, 0.42], [0.155, 0.02], [0, 0.02]], [1.5, 0, 0.2]); bin.scale.setScalar(1.35);
      const boy = kid(k, { shirt: '#f2c94c', lower: '#5a4a3a' }, [-1.2, 0, 0.35], 0.9);
      const misses = Array.from({ length: 4 }, (_, i) => k.ball('#f7f7f2', 0.07, [1.15 + (i % 2) * 0.55, 0.07, 0.6 - i * 0.12]));
      const paper = k.ball('#f7f7f2', 0.07, [0, 1, 0]);
      let x = -1.2;
      return (p, t, dt) => {
        const n = Math.round(p * 5), win = n === 5;
        misses.forEach((m, i) => { m.visible = i < Math.min(n, 4); });
        x = ease(x, win ? 0.6 : -1.2, dt, 3); boy.position.x = x;
        const slump = win ? 0 : ramp(n, 1, 4);
        boy.mood(win ? 1 : lerp(0.5, -0.7, slump)); boy.head.rotation.x = slump * 0.45; boy.rotation.x = slump * 0.12;
        const u = (t * 0.6) % 1, throwing = n < 4 || win;
        const sx = x + 0.25, sy = 0.95, ex = win ? 1.5 : 1.9, ey = win ? 0.35 : 0.07;
        paper.visible = throwing && u < 0.75;
        const v = clamp(u / 0.75);
        paper.position.set(lerp(sx, ex, v), lerp(sy, ey, v) + Math.sin(v * Math.PI) * (win ? 0.6 : 0.8), lerp(0.35, win ? 0.2 : 0.5, v));
        arm(boy, 1, throwing ? (u < 0.15 ? 2.6 : 1.4) : 0.15, 0.15); arm(boy, 0, win && u > 0.75 ? 2.6 : 0.15, 0.15);
      };
    },
  },
};
export default scenes;
