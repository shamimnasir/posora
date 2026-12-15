/**
 * নিরাপত্তা: nine calm safety plays. Each one follows its reading, shows the
 * safe action concretely, ends with a trusted adult who helps, and never shows
 * harm or blames the child.
 */
import { type CategoryScenes, type Kit, type V3, clamp, lerp, ramp, mat, glow } from './kit';
import { kid, adult, arm, fold, stop, stride, sit, room, outside, windowPane, door, table, chair, bench, sofa, shelf, tree, bush, bubble, phone, mark, puffs, pulse, inside, type Who } from './social-parts';

/** A pond's water as a flat tinted slab. */
const water = (k: Kit, w: number, d: number, pos: V3) => k.box(mat('#4fa3d8', { transparent: true, opacity: 0.78, roughness: 0.15 }), w, 0.06, d, pos);

const scenes: CategoryScenes = {
  'ভালো ও খারাপ স্পর্শ': {
    ctl: 'কোন অবস্থা', ends: ['আদরের স্পর্শ', 'বড়কে বলা'], start: 0, steps: 3,
    say: (p) => [
      'মায়ের আদর: আরাম আর নিরাপদ লাগে। এটা ভালো স্পর্শ।',
      'কারও স্পর্শে অস্বস্তি বা ভয় লাগলে জোরে বলো "না!" আর সেখান থেকে সরে যাও।',
      'তারপর বিশ্বস্ত বড়কে বলো। আম্মু মন দিয়ে শুনলেন: বলে খুব ভালো করেছ, তোমার কোনো দোষ নেই।',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'অস্বস্তিকর কিছু হলে শেষে কী করবে, দেখাও।', at: [0.95, 1], yes: 'না বলো, সরে যাও, আর বিশ্বস্ত বড়কে বলো। দোষ কখনো তোমার নয়।' }],
    build(k) {
      room(k, '#f6e3d6', '#b99572');
      windowPane(k, [-0.9, 1.5, -0.82], 0.8, 0.6);
      const d = door(k, [1.45, 0, -0.84], '#7a4a28', 0.7, 1.6);
      sofa(k, [-0.35, 0, -0.4], 1.5, '#5f8fb3', 1.0);
      const ma = adult(k, { shirt: '#c0477a', long: true, scarf: '#e98fb0', lower: '#8a2f5a' }, [-0.7, 0, -0.4]); sit(k, ma);
      const girl = kid(k, { shirt: '#f2c94c', long: true, bun: true, lower: '#4a7ab3' }, [0, 0, -0.4]); const seat = sit(k, girl);
      const no = k.text('না!', 0.5, [0.95, 1.5, 0.3], '#ffffff', 'rgba(220,60,60,0.95)');
      const arrow = k.group(() => { k.box(glow('#3ddc84', 0.9), 0.4, 0.06, 0.02); k.cone(glow('#3ddc84', 0.9), 0.08, 0.14, [0.26, 0, 0], [0, 0, -Math.PI / 2]); }, [1.15, 0.9, 0.2]);
      const said = bubble(k, 'বলে ভালো করেছ, তোমার দোষ নেই', [-0.4, 1.75, -0.2], 0.22);
      const warm = k.ring(glow('#ffd86b', 0.6), 0.55, 0.02, [-0.35, 0.02, -0.2], [-Math.PI / 2, 0, 0]);
      return (p, t) => {
        const c = Math.round(p * 2);
        seat(c !== 1); d.leaf.rotation.y = c === 1 ? -1.0 : 0;
        girl.position.set(c === 1 ? 0.8 + Math.sin(t * 1.5) * 0.02 : -0.05, 0, c === 1 ? 0.3 : -0.4);
        girl.rotation.y = c === 1 ? 0.2 : c === 2 ? -0.6 : -0.4;
        girl.mood(c === 0 ? 0.9 : c === 1 ? -0.15 : 0.45);
        if (c === 1) { stop(girl, 1); arm(girl, 0, 0.2); } else if (c === 0) { arm(girl, 0, 1.0, 0.5); arm(girl, 1, 0.6, -0.3); } else { arm(girl, 0, 0.6, -0.3); arm(girl, 1, 1.1 + Math.sin(t * 3) * 0.15, 0.2); }
        ma.visible = c !== 1; ma.mood(c === 0 ? 0.9 : 0.5); ma.rotation.y = c === 2 ? 0.6 : 0.4;
        if (c === 0) { arm(ma, 1, 2.0 + Math.sin(t * 2) * 0.2, 0.6); arm(ma, 0, 0.6, -0.3); } else { arm(ma, 1, 1.2, 0.3); arm(ma, 0, 0.6, -0.3); ma.head.rotation.x = Math.sin(t * 2) * 0.08; }
        no.visible = c === 1; arrow.visible = c === 1; arrow.position.x = 1.15 + ((t * 0.6) % 1) * 0.15;
        said.visible = c === 2; warm.visible = c !== 1;
      };
    },
  },

  'না বলার অধিকার': {
    ctl: 'কতটা স্পষ্ট করে না বলল', ends: ['চুপ করে সহ্য', 'স্পষ্ট না'], start: 0.05,
    say: (p) => p < 0.3 ? 'খালা জোর করে গাল টিপে জড়িয়ে ধরছেন। ওর ভালো লাগছে না, তবু চুপ।'
      : p < 0.7 ? 'একটু সরে যাওয়ার চেষ্টা, মুখে কিছু বলতে পারছে না।'
      : '"না খালা, আমি হাই-ফাইভ দিই?" খালা হেসে হাত মেলালেন। নিজের শরীরে না বলার অধিকার সবার আছে।',
    goals: [{ ask: 'ভদ্রভাবে কিন্তু স্পষ্ট করে নিজের পছন্দ জানাও।', at: [0.75, 1], yes: 'যত বড় বা পরিচিত হোক, অস্বস্তি হলে না বলা অভদ্রতা নয়। আম্মুও পাশে আছেন।' }],
    build(k) {
      room(k, '#e4ecd8', '#a98a64');
      const d = door(k, [-1.4, 0, -0.84], '#5a3a1e', 0.7, 1.6); d.leaf.rotation.y = -1.0;
      windowPane(k, [0.7, 1.5, -0.82], 0.9, 0.65);
      shelf(k, [1.5, 0, -0.68], 0.6, 1.2, '#8a5a34');
      const khala = adult(k, { shirt: '#e5484d', long: true, scarf: '#f4a6a6', lower: '#8a2f3a', glasses: true }, [0, 0, 0], 0);
      const boy = kid(k, { shirt: '#3f8fd0', lower: '#2e3e5a' }, [0, 0, 0], 0);
      const ma = adult(k, { shirt: '#4caf7a', long: true, bun: true, lower: '#2d5a3d' }, [1.15, 0, 0.1], -0.6);
      const say1 = bubble(k, 'না খালা, হাই-ফাইভ দিই?', [-0.2, 1.55, 0.6], 0.22);
      const slap = k.ball(glow('#ffd86b', 0.9), 0.08, [0, 0, 0]);
      return (p, t) => {
        const s = ramp(p, 0.2, 0.8), yes = p >= 0.7;
        khala.position.set(-0.35, 0, 0.25); khala.rotation.y = 1.2;
        boy.position.set(lerp(0.1, 0.45, s), 0, 0.3); boy.rotation.y = lerp(-1.4, -0.9, s);
        boy.rotation.x = p < 0.7 ? -0.1 * s : 0; boy.rotation.z = p < 0.3 ? 0 : p < 0.7 ? -0.12 : 0;
        boy.mood(p < 0.3 ? -0.6 : p < 0.7 ? -0.45 : 0.85); boy.head.rotation.y = p >= 0.3 && p < 0.7 ? 0.5 : 0;
        if (yes) { arm(khala, 0, 2.3, -0.1); arm(khala, 1, 0.3); arm(boy, 1, 2.3, -0.1); arm(boy, 0, 0.2); }
        else { arm(khala, 0, 1.4, -0.45); arm(khala, 1, 1.4 + (p < 0.3 ? 0.25 : 0), -0.45); if (p < 0.3) { arm(boy, 0, 0.1); arm(boy, 1, 0.1); } else { arm(boy, 0, 1.4, 0.1); arm(boy, 1, 0.3); } }
        khala.mood(yes ? 0.9 : 0.7);
        ma.mood(yes ? 0.9 : 0.2); arm(ma, 0, yes ? 1.0 : 0.3, 0.1); arm(ma, 1, 0.3);
        say1.visible = yes; slap.visible = yes; slap.position.set(0.05, 1.35, 0.3); slap.scale.setScalar(1 + Math.sin(t * 6) * 0.2);
      };
    },
  },

  'অচেনা মানুষ': {
    ctl: 'অচেনা কেউ চকলেট দিলে', ends: ['কাছে গেল', 'শিক্ষককে জানাল'], start: 0, steps: 3,
    say: (p) => [
      'অচেনা একজন বলছে: চকলেট নাও, গাড়িতে পৌঁছে দিই। কাছে যাওয়া বা কিছু নেওয়া ঠিক নয়।',
      'দূরে দাঁড়িয়ে স্পষ্ট বলল: না, ধন্যবাদ। এক পা-ও কাছে গেল না।',
      'তারপর দৌড়ে গিয়ে স্কুলের দারোয়ান আর শিক্ষককে জানাল। শিক্ষক বললেন: ঠিক কাজ করেছ!',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'সবচেয়ে নিরাপদ কাজটা বেছে নাও।', at: [0.95, 1], yes: 'অচেনা কারও কাছ থেকে কিছু নেবে না, কারও সাথে যাবে না, আর বিশ্বস্ত বড়কে জানাবে।' }],
    build(k) {
      outside(k, '#c2b8a2', '#cfe6f4');
      k.box('#c9b08a', 4.0, 1.3, 0.2, [0, 0.65, -0.9]);
      k.group(() => { for (const x of [-0.6, 0.6]) k.box('#2f6f8f', 0.22, 1.9, 0.22, [x, 0.95, 0]); k.box('#2f6f8f', 1.45, 0.25, 0.25, [0, 1.95, 0]); k.tile('স্কুল', 0.7, 0.2, [0, 1.95, 0.15], '#f2c94c', '#1d2433', 0.04); }, [-0.9, 0, -0.85]);
      const car = k.group(() => { k.box('#9aa3b2', 1.1, 0.35, 0.55, [0, 0.33, 0]); k.box('#bfc6d0', 0.6, 0.28, 0.5, [-0.05, 0.62, 0]); for (const x of [-0.35, 0.35]) k.rod('#222', 0.13, 0.08, [x, 0.13, 0.28], [Math.PI / 2, 0, 0]); }, [1.35, 0, -0.35]);
      void car;
      const guy = adult(k, { shirt: '#7a8a9a', lower: '#3a4250', cap: '#3a4250' }, [0.6, 0, 0.15], -0.9);
      const choc = inside(k, guy.limbs[1], () => k.box('#6b3f1f', 0.14, 0.05, 0.08, [0, -0.5, 0.06]));
      const girl = kid(k, { shirt: '#ffffff', lower: '#2e5aa0', long: true, bun: true }, [0, 0, 0.3]);
      const bag = inside(k, girl, () => k.box('#e5484d', 0.3, 0.36, 0.14, [0, 0.75, -0.22]));
      const teacher = adult(k, { shirt: '#5a6fb3', glasses: true, lower: '#2f3e66' }, [-1.1, 0, 0.25], 0.6);
      const guard = adult(k, { shirt: '#3a5a8a', cap: '#2a3a5a', lower: '#2a3a5a' }, [-1.55, 0, -0.2], 0.5);
      const warn = k.text('!', 0.5, [0.3, 1.6, 0.3], '#ffffff', 'rgba(240,150,40,0.95)');
      const no = bubble(k, 'না, ধন্যবাদ', [-0.4, 1.5, 0.4], 0.24), ok = bubble(k, 'ঠিক কাজ করেছ!', [-1.0, 1.95, 0.3], 0.22);
      void bag;
      return (p, t) => {
        const c = Math.round(p * 2);
        girl.position.set(c === 0 ? 0.25 : c === 1 ? -0.45 : -0.75, 0, c === 0 ? 0.25 : 0.4);
        girl.rotation.y = c === 0 ? 1.2 : c === 1 ? 1.0 : -0.4;
        girl.mood(c === 0 ? 0.3 : c === 1 ? 0.0 : 0.6);
        if (c === 0) { arm(girl, 1, 0.2); arm(girl, 0, 1.2, 0.1); } else if (c === 1) { stop(girl, 0); arm(girl, 1, 0.2); } else { arm(girl, 1, 1.2, 0.3); arm(girl, 0, 0.2); }
        guy.mood(0.4); arm(guy, 1, c === 0 ? 1.3 : 0.9, 0.1); arm(guy, 0, 0.2); choc.visible = c < 2;
        guy.position.x = c === 2 ? 1.0 : 0.6; guy.rotation.y = c === 2 ? 2.2 : -0.9; stride(guy, t * 6, c === 2 ? 0.25 : 0);
        warn.visible = c === 0; warn.position.y = 1.6 + Math.sin(t * 4) * 0.04;
        no.visible = c === 1; ok.visible = c === 2;
        teacher.visible = c === 2; guard.visible = c === 2;
        teacher.mood(0.8); arm(teacher, 0, 1.6, 0.4); arm(teacher, 1, 0.3); teacher.rotation.y = 0.4;
        guard.mood(0.4); guard.rotation.y = 0.9; arm(guard, 1, 1.2, 0.3); arm(guard, 0, 0.2);
      };
    },
  },

  'হারিয়ে গেলে': {
    ctl: 'মেলায় হারিয়ে কী করল', ends: ['এদিক-ওদিক ছুটল', 'দোকানদারকে বলল'], start: 0, steps: 3,
    say: (p) => [
      'মেলার ভিড়ে আম্মুকে হারিয়ে এদিক-ওদিক ছুটছে। যত ছোটে, তত দূরে সরে যায়!',
      'থেমে গেল, একই জায়গায় দাঁড়িয়ে শান্ত হয়ে শ্বাস নিল। আম্মু এখানেই খুঁজতে ফিরবেন।',
      'কাছের দোকানদারকে বলল: আমি হারিয়ে গেছি। দোকানদার মাইকে ঘোষণা দিলেন, আম্মু এসে গেলেন!',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'আম্মুর কাছে নিরাপদে ফিরে যাও।', at: [0.95, 1], yes: 'হারালে শান্ত থাকো, এক জায়গায় থাকো, আর দোকানদার বা ইউনিফর্ম পরা কর্মীর সাহায্য নাও।' }],
    build(k) {
      outside(k, '#d8c39a', '#f5d6a8');
      const stalls: [number, string][] = [[-1.3, '#e5484d'], [0.0, '#3f8fd0'], [1.3, '#4caf7a']];
      stalls.forEach(([x, c]) => k.group(() => { k.box('#8a5a34', 1.0, 0.7, 0.5, [0, 0.35, 0]); k.cone(c, 0.75, 0.4, [0, 1.75, 0]); k.rod('#5a3a1e', 0.04, 1.2, [0, 0.95, 0]); k.box(['#f2c94c', '#e5484d', '#9b59b6'][Math.round(x + 1.3) % 3]!, 0.7, 0.1, 0.3, [0, 0.75, 0.05]); }, [x, 0, -0.65]));
      k.rod('#555', 0.008, 4.0, [0, 2.15, -0.3], [0, 0, Math.PI / 2]);
      for (let i = 0; i < 4; i++) k.cone(['#e5484d', '#f2c94c', '#3f8fd0'][i % 3]!, 0.08, 0.16, [-1.5 + i * 1.0, 2.06, -0.3], [Math.PI, 0, 0]);
      const keeper = adult(k, { shirt: '#f4f1ea', lower: '#4a4a3a', beard: true, cap: '#ffffff' }, [0.0, 0, -0.95]);
      const mic = inside(k, keeper.limbs[0], () => k.box('#333', 0.05, 0.14, 0.05, [0, -0.5, 0.05]));
      const crowd = [adult(k, { shirt: '#9b59b6', long: true, lower: '#5b2c6f' }, [0, 0, 0])];
      const me = kid(k, { shirt: '#f2994a', lower: '#3a4660', scale: 0.72 }, [0, 0, 0.3]);
      const ma = adult(k, { shirt: '#2fa08c', long: true, scarf: '#a8e0d0', lower: '#1f6f60' }, [1.8, 0, 0.6], -1.2);
      const lost = bubble(k, 'আমি হারিয়ে গেছি', [-0.2, 1.4, 0.35], 0.22);
      const beat = pulse(k, me);
      return (p, t) => {
        const c = Math.round(p * 2);
        crowd.forEach((g, i) => { const u = ((t * 0.12 + i * 0.5) % 1); g.position.set(lerp(-2.0, 2.0, i ? 1 - u : u), 0, -0.05 + i * 0.12); g.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; stride(g, t * 6 + i, 0.3); g.mood(0.3); g.visible = Math.abs(g.position.x) < 1.85 && c < 2; });
        if (c === 0) { const a = t * 1.3; me.position.set(Math.sin(a) * 1.1, 0, 0.45 + Math.cos(a * 0.7) * 0.25); me.rotation.y = a + Math.PI / 2; stride(me, t * 10, 0.4); }
        else { me.position.set(c === 2 ? -0.2 : -0.6, 0, c === 2 ? -0.35 : 0.35); me.rotation.y = c === 2 ? 2.9 : 0.2; stride(me, 0, 0); }
        me.mood(c === 0 ? -0.95 : c === 1 ? -0.3 : 0.7);
        if (c === 1) { arm(me, 0, 0.2); arm(me, 1, 0.2); } else if (c === 2) { arm(me, 1, 1.2, 0.2); arm(me, 0, 0.2); }
        beat(t, c === 0 ? 3.5 : 1.2, c === 0 ? 1.4 : 0.8);
        keeper.mood(c === 2 ? 0.7 : 0.4); arm(keeper, 0, c === 2 ? 2.4 : 0.3, 0.1); arm(keeper, 1, c === 2 ? 1.2 : 0.3, 0.2); mic.visible = c === 2;
        lost.visible = c === 2;
        ma.visible = c === 2; ma.position.set(0.55, 0, 0.0); ma.rotation.y = -2.2; ma.mood(0.95); arm(ma, 0, 1.6, 0.6); arm(ma, 1, 1.6, 0.6);
      };
    },
  },

  'জরুরি নম্বর ৯৯৯': {
    ctl: 'কতদূর এগোল', ends: ['ঘাবড়ে আছে', 'সাহায্য এল'], start: 0, steps: 4,
    say: (p) => [
      'দাদু হঠাৎ খুব অসুস্থ, বাসায় আর কোনো বড় নেই। ঘাবড়ে না গিয়ে কী করবে?',
      'ফোনে ৯৯৯ চাপল। এই নম্বরে ফোন করা বিনামূল্যে।',
      'শান্ত গলায় বলল: আমার দাদু অসুস্থ, আমাদের ঠিকানা হলো... ধীরে, স্পষ্ট করে।',
      'অ্যাম্বুলেন্স এসে গেছে, দাদুকে দেখাশোনা করছেন। তুমি দারুণ শান্ত ছিলে!',
    ][Math.round(p * 3)]!,
    goals: [{ ask: 'দাদুর জন্য সাহায্য ডেকে আনো।', at: [0.95, 1], yes: 'বড় বিপদে ৯৯৯ নম্বরে ফোন করে শান্তভাবে কী হয়েছে আর ঠিকানা বলো।' }],
    build(k) {
      room(k, '#e6eef6', '#a8927a');
      const win = windowPane(k, [0.95, 1.45, -0.82], 1.0, 0.7, '#bfe3f7');
      void win;
      sofa(k, [-0.6, 0, -0.4], 1.4, '#8a6aa8', 1.0);
      const dadu = adult(k, { shirt: '#f4f1ea', lower: '#d8d2c4', grey: true, beard: true }, [-0.85, 0, -0.4], 0.3); sit(k, dadu);
      const me = kid(k, { shirt: '#4caf7a', long: true, bun: true, lower: '#2d5a3d' }, [0.3, 0, 0.3], -0.5);
      const ph = phone(k, [0, 0, 0], 0.5, '', '#e9f4ff');
      const digits = k.text('', 0.3, [0.75, 1.7, 0.35], '#1d2433', 'rgba(255,255,255,0.95)');
      const addr = bubble(k, 'দাদু অসুস্থ, ঠিকানা হলো...', [0.2, 1.75, 0.35], 0.22);
      const amb = k.group(() => { k.box('#ffffff', 0.8, 0.4, 0.3, [0, 0.25, 0]); k.box('#e5484d', 0.2, 0.06, 0.31, [0, 0.3, 0]); k.box('#e5484d', 0.06, 0.2, 0.31, [0, 0.3, 0]); const l = k.box(glow('#5aa0ff'), 0.12, 0.06, 0.12, [0, 0.48, 0]); void l; }, [0.95, 1.05, -0.85]);
      amb.scale.setScalar(0.7);
      const medic = adult(k, { shirt: '#3f8fd0', lower: '#2a4a7a', cap: '#ffffff' }, [-0.25, 0, -0.05], -0.9);
      return (p, t) => {
        const s = Math.round(p * 3);
        dadu.mood(s === 3 ? 0.3 : -0.4); dadu.rotation.x = s === 3 ? 0 : -0.15; arm(dadu, 0, s === 3 ? 0.6 : 1.3, s === 3 ? -0.3 : -0.6); arm(dadu, 1, 0.6, -0.3);
        me.mood(s === 0 ? -0.5 : s === 3 ? 0.8 : 0.2);
        me.position.set(s === 0 ? 0.3 + Math.sin(t * 5) * 0.04 : 0.45, 0, 0.3);
        if (s === 0) { arm(me, 0, 2.5, 0.4); arm(me, 1, 2.5, 0.4); } else if (s < 3) { arm(me, 1, 2.6, -0.45); arm(me, 0, 1.1, -0.2); } else { arm(me, 0, 0.2); arm(me, 1, 0.2); }
        ph.visible = s === 1 || s === 2; ph.position.set(s === 1 ? 0.62 : 0.55, s === 1 ? 0.95 : 1.15, 0.45); ph.rotation.set(s === 1 ? -0.4 : 0, -0.5, 0);
        digits.visible = s === 1; digits.set(s === 1 ? ['৯', '৯৯', '৯৯৯', '৯৯৯'][Math.floor(t * 1.5) % 4]! : '');
        addr.visible = s === 2;
        amb.visible = s === 3; const light = amb.children[3]; if (light) light.visible = Math.sin(t * 10) > 0;
        medic.visible = s === 3; medic.mood(0.7); arm(medic, 0, 1.3, 0.2); arm(medic, 1, 1.0, 0.1); medic.rotation.x = 0.15;
      };
    },
  },

  'রাস্তা পার': {
    ctl: 'কীভাবে পার হলো', ends: ['ফোন দেখে দৌড়', 'জেব্রায়, থামলে'], start: 0, steps: 3,
    say: (p) => [
      'ফোন দেখতে দেখতে দৌড়ে রাস্তায়! গাড়িকে জোরে ব্রেক কষতে হলো। খুব বিপজ্জনক।',
      'ফুটপাতে থামল। ডানে দেখল, বাঁয়ে দেখল, আবার ডানে। গাড়ি আসছে, তাই অপেক্ষা।',
      'জেব্রা ক্রসিংয়ে, গাড়ি থামার পর, আব্বুর হাত ধরে পার হচ্ছে। নিরাপদ!',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'নিরাপদে রাস্তা পার হও।', at: [0.95, 1], yes: 'থামো, দুই দিকে দেখো, জেব্রা ক্রসিং দিয়ে গাড়ি থামলে তবেই পার হও।' }],
    eye: 24,
    build(k) {
      k.box('#5a5f68', 4.0, 0.04, 1.0, [0, 0.0, -0.1]);
      k.box('#c9c2b2', 4.0, 0.1, 0.5, [0, 0.05, 0.65]); k.box('#c9c2b2', 4.0, 0.1, 0.4, [0, 0.05, -0.8]);
      k.box('#cfe8f5', 4.0, 1.8, 0.05, [0, 0.9, -1.0]);
      for (let i = 0; i < 5; i++) k.box('#f4f4f4', 0.5, 0.012, 0.13, [0.6, 0.03, -0.5 + i * 0.2]);
      for (let i = 0; i < 4; i++) k.box('#f2c94c', 0.35, 0.012, 0.04, [-1.6 + i * 0.6, 0.03, -0.1]);
      tree(k, [-1.6, 0.1, -0.85], 0.75); tree(k, [1.7, 0.1, -0.85], 0.7);
      const car = k.group(() => { k.box('#e5484d', 0.95, 0.3, 0.45, [0, 0.25, 0]); k.box('#bfe6ff', 0.5, 0.24, 0.4, [-0.05, 0.5, 0]); for (const x of [-0.3, 0.3]) for (const z of [-0.23, 0.23]) k.rod('#222', 0.1, 0.06, [x, 0.1, z], [Math.PI / 2, 0, 0]); }, [0, 0, -0.3]);
      const me = kid(k, { shirt: '#ffffff', lower: '#2e5aa0', cap: '#2e5aa0' }, [0, 0, 0.6]);
      const ph = inside(k, me.limbs[1], () => k.box('#222', 0.08, 0.14, 0.02, [0, -0.5, 0.06]));
      const abbu = adult(k, { shirt: '#5a8fb3', lower: '#3a4660', beard: true }, [0, 0, 0]);
      const skid = k.box('#2a2a2a', 0.5, 0.01, 0.35, [0, 0.025, -0.3]);
      return (p, t) => {
        const c = Math.round(p * 2);
        if (c === 0) { const u = (t * 0.35) % 1; me.position.set(0.0, 0.03, lerp(0.6, -0.3, u)); me.rotation.y = Math.PI; stride(me, t * 10, 0.45); me.head.rotation.x = 0.5; arm(me, 1, 1.3, -0.1); arm(me, 0, 0.6); car.position.set(0.55, 0, -0.25); skid.visible = true; skid.position.x = 1.0; }
        else if (c === 1) { me.position.set(-0.4, 0.1, 0.6); me.rotation.y = Math.PI; stride(me, 0, 0); me.head.rotation.x = 0; me.head.rotation.y = Math.sin(t * 1.6) * 1.0; arm(me, 0, 0.15); arm(me, 1, 0.15); const u = (t * 0.35) % 1; car.position.set(lerp(2.4, -2.4, u), 0, -0.3); skid.visible = false; }
        else { const u = clamp((t % 5) / 4); me.position.set(0.5, 0.03, lerp(0.6, -0.6, u)); me.rotation.y = Math.PI; stride(me, t * 6, u < 1 ? 0.3 : 0); me.head.rotation.y = 0; me.head.rotation.x = 0; arm(me, 0, 0.6, 0.3); arm(me, 1, 0.15); car.position.set(1.45, 0, -0.3); skid.visible = false; }
        ph.visible = c === 0; me.mood(c === 0 ? 0.2 : 0.6);
        car.visible = Math.abs(car.position.x) < 1.6;
        abbu.visible = c === 2; abbu.position.set(0.9, 0.03, me.position.z + 0.05); abbu.rotation.y = Math.PI; stride(abbu, t * 6, 0.25); arm(abbu, 1, 0.5, -0.3); abbu.mood(0.6);
      };
    },
  },

  'আগুন': {
    ctl: 'আগুনের কাছে কী করল', ends: ['দেশলাই নিয়ে খেলা', 'বেরিয়ে বড়কে ডাকা'], start: 0, steps: 3,
    say: (p) => [
      'দেশলাই নিয়ে খেলা! পর্দা কাছেই, আগুন লাগতে পারে। কখনো একা আগুন নিয়ে খেলবে না।',
      'আম্মু রান্না করছেন, ও চুলা থেকে দূরে দাঁড়িয়ে গল্প করছে। চুলার কাছে সাবধান।',
      'কড়াইয়ে হঠাৎ আগুন! শান্তভাবে বেরিয়ে গিয়ে বড়দের ডাকল। আব্বু ঢাকনা দিয়ে আগুন নেভালেন।',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'রান্নাঘরে আগুন জ্বলে উঠলে নিরাপদ কাজটা দেখাও।', at: [0.95, 1], yes: 'আগুন দেখলে নিজে নেভাতে যেও না। দ্রুত, শান্তভাবে সরে গিয়ে বড়দের ডাকো, দরকারে ৯৯৯।' }],
    build(k) {
      room(k, '#f2e6d0', '#b5a48a');
      k.box('#c9b8a0', 2.0, 0.85, 0.55, [0.4, 0.425, -0.6]); k.box('#7a6a5a', 2.05, 0.05, 0.6, [0.4, 0.87, -0.6]);
      k.box('#333', 0.5, 0.06, 0.35, [0.1, 0.92, -0.6]);
      const pan = k.group(() => { k.rod('#444', 0.16, 0.08, [0, 0, 0]); k.box('#222', 0.3, 0.02, 0.03, [0.28, 0.02, 0]); }, [0.1, 0.99, -0.6]);
      const lid = k.rod('#888', 0.17, 0.02, [0.8, 0.92, -0.6]);
      const flame = k.group(() => { k.cone(glow('#ff8a2a'), 0.12, 0.3, [0, 0.15, 0]); k.cone(glow('#ffd24a'), 0.07, 0.2, [0, 0.12, 0.02]); }, [0.1, 1.03, -0.6]);
      const curtain = k.box('#e98fb0', 0.5, 1.1, 0.03, [-1.25, 1.35, -0.8]);
      windowPane(k, [-1.25, 1.4, -0.84], 0.7, 0.7);
      void curtain;
      const d = door(k, [1.55, 0, -0.84], '#7a4a28', 0.65, 1.6);
      const me = kid(k, { shirt: '#3f8fd0', lower: '#2e3e5a' }, [-1.0, 0, 0.2], 0.4);
      const match = inside(k, me.limbs[1], () => k.group(() => { k.rod('#d9b27a', 0.008, 0.12, [0, 0, 0]); k.ball(glow('#ffb24a'), 0.035, [0, 0.07, 0]); }, [0, -0.5, 0.06]));
      const ma = adult(k, { shirt: '#c0477a', long: true, scarf: '#e98fb0', lower: '#8a2f5a' }, [0.15, 0, -0.1], Math.PI);
      const abbu = adult(k, { shirt: '#5a8fb3', lower: '#3a4660', beard: true }, [0.35, 0, -0.05], Math.PI);
      const call = bubble(k, 'আব্বু, আগুন!', [1.2, 1.55, 0.3], 0.24);
      const safe = k.ring(glow('#3ddc84', 0.6), 0.55, 0.02, [0.1, 0.02, -0.4], [-Math.PI / 2, 0, 0]);
      const no = mark(k, [-0.7, 1.55, 0.3], 0.4);
      return (p, t) => {
        const c = Math.round(p * 2);
        flame.visible = c === 2 || c === 1; flame.scale.set(c === 2 ? 1.6 : 0.55, (c === 2 ? 1.6 : 0.5) * (1 + Math.sin(t * 13) * 0.12), c === 2 ? 1.6 : 0.55);
        flame.position.y = c === 2 ? 1.03 : 0.95;
        match.visible = c === 0; no(c === 0 ? -1 : 0);
        me.position.set(c === 0 ? -1.0 : c === 1 ? -0.9 : 1.15, 0, c === 0 ? -0.35 : 0.3); me.rotation.y = c === 0 ? -0.4 : c === 1 ? 0.8 : -0.5;
        me.mood(c === 0 ? 0.4 : c === 1 ? 0.8 : -0.1); arm(me, 1, c === 0 ? 1.4 : c === 2 ? 2.3 : 0.2, 0.2); arm(me, 0, c === 2 ? 0.3 : 0.6);
        d.leaf.rotation.y = c === 2 ? -1.2 : 0;
        ma.visible = c === 1; arm(ma, 0, 1.3, 0.1); arm(ma, 1, 1.2, -0.1); ma.mood(0.6);
        abbu.visible = c === 2; abbu.position.set(0.35, 0, -0.1); abbu.rotation.y = Math.PI - 0.3; arm(abbu, 1, 1.6, -0.2); arm(abbu, 0, 0.4); abbu.mood(0.1);
        lid.position.set(c === 2 ? 0.1 : 0.8, c === 2 ? 1.25 + Math.max(0, Math.sin(t)) * 0.05 : 0.92, -0.6);
        call.visible = c === 2; safe.visible = c === 1; void pan;
      };
    },
  },

  'পানিতে সাবধানতা': {
    ctl: 'পুকুরে কতদূর গেল', ends: ['ঘাটের কাছে', 'দড়ির ওপারে'], start: 0.85,
    say: (p) => p < 0.45 ? 'ঘাটের কাছে হাঁটু পানিতে খেলছে, পাশে আব্বু পাহারায়। নিরাপদ আর মজার!'
      : p < 0.7 ? 'নিরাপত্তা দড়ির কাছে চলে গেছে। পানি বুক পর্যন্ত, আব্বু ডাকছেন: ফিরে এসো।'
      : 'দড়ির ওপারে গভীর পানি! পা মাটি পাচ্ছে না। আব্বু রিং ছুড়ে দিলেন, এখনই ফেরো।',
    goals: [{ ask: 'নিরাপদ জায়গায় থেকে পানিতে খেলো।', at: [0, 0.4], yes: 'সবসময় বড়র উপস্থিতিতে, নিজের সাঁতারের সীমার ভেতরে থেকে পানিতে নামো।' }],
    eye: 20,
    build(k) {
      k.box('#6fae5a', 4.0, 0.3, 0.6, [0, 0.15, -0.75]);
      k.box('#3a6f9a', 4.0, 0.02, 2.2, [0, -0.55, 0.0]);
      for (let i = 0; i < 4; i++) k.box('#b9ae9a', 0.9, 0.12, 0.28, [-1.3, 0.1 - i * 0.18, -0.45 + i * 0.25]);
      water(k, 4.0, 2.0, [0, 0.0, 0.05]);
      tree(k, [1.5, 0.3, -0.85], 0.9); tree(k, [-0.3, 0.3, -0.9], 0.7);
      const rope = k.group(() => { k.rod('#f4f1ea', 0.012, 2.2, [0, 0.04, 0], [0, 0, Math.PI / 2]); for (let i = 0; i < 8; i++) k.ball(i % 2 ? '#e5484d' : '#ffffff', 0.05, [-1.0 + i * 0.29, 0.04, 0]); }, [0.75, 0, -0.1]);
      rope.rotation.y = -1.25;
      const me = kid(k, { shirt: '#f2c94c', lower: '#3a4660' }, [0, 0, 0]);
      const abbu = adult(k, { shirt: '#5a8fb3', lower: '#3a4660', beard: true }, [-1.3, 0.12, -0.5], 0.6);
      const ring = k.ring('#ff6a3a', 0.15, 0.045, [0, 0, 0], [-Math.PI / 2, 0, 0]);
      const back = bubble(k, 'ফিরে এসো!', [-1.1, 1.75, -0.4], 0.24);
      const ripples = [0, 1].map(() => k.ring(glow('#ffffff', 0.6), 0.2, 0.008, [0, 0.04, 0], [-Math.PI / 2, 0, 0]));
      return (p, t) => {
        const x = lerp(-0.7, 1.35, p), z = lerp(0.2, 0.3, p);
        const depth = lerp(0.25, 1.05, ramp(p, 0, 0.85));
        me.position.set(x, -depth, z); me.rotation.y = -0.4 + Math.sin(t * 1.2) * 0.2;
        me.mood(p < 0.45 ? 0.9 : p < 0.7 ? -0.1 : -0.7);
        if (p > 0.7) { arm(me, 0, 2.7 + Math.sin(t * 7) * 0.2, 0.4); arm(me, 1, 2.7 - Math.sin(t * 7) * 0.2, 0.4); } else { arm(me, 0, 1.0 + Math.sin(t * 4) * 0.4, 0.5); arm(me, 1, 1.0 - Math.sin(t * 4) * 0.4, 0.5); }
        ripples.forEach((r, i) => { const u = (t * 0.8 + i * 0.5) % 1; r.position.set(x, 0.04, z); r.scale.setScalar(0.6 + u * 2); });
        abbu.mood(p < 0.45 ? 0.7 : -0.2); abbu.rotation.y = 0.6;
        arm(abbu, 0, p > 0.45 ? 2.4 + Math.sin(t * 6) * 0.2 : 0.3, 0.3); arm(abbu, 1, p > 0.7 ? 1.6 : 0.3, 0.2);
        back.visible = p >= 0.45;
        ring.visible = p >= 0.7; ring.position.set(x - 0.25, 0.06, z + 0.1);
      };
    },
  },

  'ওষুধ ও রাসায়নিক': {
    ctl: 'রঙিন বড়ি দেখে কী করল', ends: ['নিজেই খেতে গেল', 'আম্মুকে দেখাল'], start: 0, steps: 3,
    say: (p) => [
      'টেবিলে রঙিন বড়ি, দেখতে যেন লজেন্স! নিজে নিজে মুখে দিতে যাচ্ছে। ওষুধ কখনো এভাবে খাবে না।',
      'থেমে গেল, হাতে না নিয়ে আম্মুকে ডাকল: আম্মু, এটা কী?',
      'আম্মু বললেন: এটা ওষুধ, লজেন্স না। তুলে রাখলেন উঁচু তাকে, তালা দিয়ে। আর দিলেন সত্যিকারের ফল।',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'রঙিন বড়িগুলো নিরাপদে সরিয়ে দাও।', at: [0.95, 1], yes: 'ওষুধ বা রাসায়নিক বড়দের অনুমতি ছাড়া ছোঁবে না। খাবারের মতো দেখালেও বিষাক্ত হতে পারে।' }],
    build(k) {
      room(k, '#e8f0e6', '#b49a7a');
      const cab = k.group(() => { k.box('#f4f4f4', 0.7, 0.5, 0.3); k.box('#e5484d', 0.25, 0.06, 0.31, [0, 0, 0.01]); k.box('#e5484d', 0.06, 0.25, 0.31, [0, 0, 0.01]); k.box('#c9a063', 0.06, 0.06, 0.04, [0.28, -0.1, 0.17]); }, [1.0, 1.85, -0.7]);
      void cab;
      table(k, [-0.3, 0, -0.2], 1.1, 0.6, 0.6, '#c98a4a');
      const bottle = k.group(() => { k.taper('#f2994a', 0.07, 0.07, 0.18, [0, 0.09, 0]); k.rod('#ffffff', 0.05, 0.04, [0, 0.2, 0]); }); bottle.scale.setScalar(1.5);
      const pills = k.swarm('#e5484d', 6, 0.045, 'ball');
      const tints = ['#e5484d', '#f2c94c', '#3f8fd0', '#9b59b6', '#4caf7a', '#f2994a'];
      tints.forEach((c, i) => pills.tint(i, c));
      const fruit = k.group(() => { k.ball('#e5484d', 0.08, [0, 0.08, 0]); k.ball('#f2c94c', 0.07, [0.15, 0.07, 0.05]); }, [-0.55, 0.62, -0.1]);
      const me = kid(k, { shirt: '#4caf7a', lower: '#2d5a3d', scale: 0.72 }, [0.15, 0, 0.3], -0.5);
      const ma = adult(k, { shirt: '#9b59b6', long: true, scarf: '#d7bde2', lower: '#5b2c6f' }, [0.95, 0, 0.2], -0.8);
      const ask = bubble(k, 'আম্মু, এটা কী?', [0.0, 1.4, 0.4], 0.24);
      const no = mark(k, [0.6, 1.35, 0.3], 0.35);
      return (p, t) => {
        const c = Math.round(p * 2);
        const up = c === 2 ? clamp((t % 4) / 2) : 0;
        bottle.position.set(lerp(-0.1, 0.95, up), lerp(0.6, 1.62, up), lerp(-0.1, -0.6, up));
        for (let i = 0; i < 6; i++) {
          const inHand = c === 0 && i === 0;
          pills.put(i, inHand ? 0.02 : -0.2 + (i % 3) * 0.07, inHand ? 0.92 + Math.sin(t * 2) * 0.02 : 0.62, inHand ? 0.42 : -0.05 + Math.floor(i / 3) * 0.07, c === 2 && up > 0.2 ? 0 : 1);
        }
        pills.done();
        me.mood(c === 0 ? 0.6 : c === 1 ? 0.1 : 0.9);
        if (c === 0) { arm(me, 1, 2.0, -0.4); arm(me, 0, 0.3); } else if (c === 1) { arm(me, 0, 1.3, 0.2); arm(me, 1, 0.2); } else { arm(me, 1, 1.2, 0.1); arm(me, 0, 0.2); }
        no(c === 0 ? -1 : 0);
        ma.position.set(c === 0 ? 1.6 : 0.75, 0, c === 0 ? -0.3 : 0.15); ma.rotation.y = c === 2 && up < 1 ? Math.PI - 0.6 : -0.9;
        ma.visible = c > 0; ma.mood(0.7); arm(ma, 1, c === 2 ? lerp(1.2, 2.8, up) : 0.5, 0.2); arm(ma, 0, 0.3);
        ask.visible = c === 1; fruit.visible = c === 2;
      };
    },
  },
};
export default scenes;
