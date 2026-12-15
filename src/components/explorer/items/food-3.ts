/** ঋতুর ফল ও সবজি: twelve fruits and vegetables, each with its own season and quirk. */
import { IcosahedronGeometry } from 'three';
import { type CategoryScenes, type Kit, type V3, clamp, lerp, ramp, pick, num, mat, glass, glow, mixc, TAU } from './kit';
import { COL, table, cup, sun, leaf, fly, discPt, heap } from './food-parts';

const MONTHS = ['বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন', 'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন', 'চৈত্র'];
const SEASONS = ['গ্রীষ্ম', 'বর্ষা', 'শরৎ', 'হেমন্ত', 'শীত', 'বসন্ত'];
void MONTHS;

/** A mango: an egg-ish shape with a short stalk, standing on its stalk end. */
function mango(k: Kit, pos: V3, s = 1) {
  const m = mat('#5e9c3a');
  const g = k.group(() => { k.ball(m, 0.16, [0, -0.17, 0]).scale.set(0.8, 1.2, 0.75); k.rod('#5a4024', 0.012, 0.12, [0, 0.02, 0]); }, pos);
  g.scale.setScalar(s);
  return { g, m };
}
/** A pumpkin with ribs. */
function pumpkin(k: Kit, pos: V3, r = 0.4) {
  return k.group(() => {
    const m = mat('#e0832a');
    k.ball(m, r, [0, r * 0.8, 0]).scale.set(1.15, 0.8, 1.15);
    for (let i = 0; i < 8; i++) k.ring('#c96d1c', r * 0.98, r * 0.06, [0, r * 0.8, 0], [0, i / 8 * Math.PI, 0]).scale.set(1.15, 0.8, 1);
    k.rod('#6b7f2e', r * 0.08, r * 0.3, [0, r * 1.55, 0]);
  }, pos);
}

const scenes: CategoryScenes = {
  'আম': {
    ctl: 'বছরের কোন মাস', ends: ['ফাল্গুন', 'শ্রাবণ'], start: 0.4, steps: 6,
    say: (p) => pick(p, [
      'ফাল্গুনে আমগাছে মুকুল এসেছে। চারদিকে মিষ্টি গন্ধ!',
      'চৈত্রে মুকুল থেকে ছোট্ট সবুজ গুটি বেরোল।',
      'বৈশাখে আম বড় হয়েছে, কিন্তু এখনো কাঁচা আর টক।',
      'জ্যৈষ্ঠের কড়া রোদ আর গরমে আম পেকে হলুদ-লাল। ফলের রাজার ভরা মৌসুম!',
      'আষাঢ়েও পাকা আম মেলে, মৌসুম শেষের দিকে।',
      'শ্রাবণে গাছ প্রায় খালি। অন্য সময়ের আম সাধারণত সংরক্ষিত বা আমদানি করা।',
    ]),
    goals: [
      { ask: 'আম পেকে হলুদ হয় কোন মাসে?', at: [0.55, 0.65], yes: 'জ্যৈষ্ঠ-আষাঢ়ের তীব্র রোদ আর গরমে আম দ্রুত পাকে।' },
      { ask: 'গাছে মুকুল আসে কখন?', at: [0, 0.1], yes: 'বসন্তের ফাল্গুনে মুকুল, তারপর কয়েক মাস ধরে আম বড় হয়।' },
    ],
    build(k) {
      k.box('#6b8f4a', 3.6, 0.08, 1.4, [0, -0.04, 0]);
      k.model('mango', 2.6, [-1.35, 0, -0.4]);
      k.tube('#5a4024', [[-1.0, 1.7, -0.2], [-0.3, 1.75, 0], [0.4, 1.62, 0.05], [1.0, 1.66, 0], [1.6, 1.55, 0]], 0.06);
      for (let i = 0; i < 9; i++) leaf(k, i % 2 ? '#2f6e2a' : '#3f8a32', 0.55, 0.14, [-0.2 + i * 0.22, 1.65, (i % 2 ? 0.1 : -0.1)], [0, 0, Math.PI + (i % 2 ? 0.5 : -0.5)]);
      const fruits = [0, 1, 2, 3, 4].map((i) => mango(k, [0.0 + i * 0.36, 1.57 - (i % 2) * 0.12, 0.15], 1.5));
      const bloom = k.swarm('#f3e3a0', 40, 0.03, 'ball', { emissive: '#f3d670', emissiveIntensity: 0.25 });
      const tag = k.text('', 0.32, [0.7, 0.4, 0.3], '#fff1c9');
      const NAMES = ['ফাল্গুন', 'চৈত্র', 'বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ'];
      return (p, t) => {
        const s = Math.round(p * 5); tag.set(NAMES[s]!);
        const size = [0, 0.3, 0.8, 1, 1, 1][s]!, ripe = [0, 0, 0, 1, 1, 1][s]!;
        fruits.forEach(({ g, m }, i) => {
          g.visible = s >= 1 && (s < 5 || i === 2); g.scale.setScalar(1.5 * Math.max(0.01, size));
          g.rotation.z = Math.sin(t * 1.2 + i) * 0.05; m.color.set(ripe ? (i % 2 ? '#f2b21e' : '#f08a2a') : '#5e9c3a');
        });
        for (let i = 0; i < 40; i++) { const c = i % 5; bloom.put(i, 0.0 + c * 0.36 + Math.sin(i * 3) * 0.06, 1.6 - (c % 2) * 0.12 - Math.floor(i / 5) * 0.045, 0.15 + Math.cos(i * 2) * 0.05, s === 0 ? 1 : 0); } bloom.done();
      };
    },
  },

  'লিচু': {
    ctl: 'পাড়ার পর কত দিন', ends: ['আজ পাড়া', 'ছয় দিন'], start: 0.5, steps: 7,
    say: (p) => { const d = Math.round(p * 6);
      return d === 0 ? 'আজ পাড়া লিচু: টকটকে লাল খোসা, ভেতরে সাদা রসালো শাঁস।'
        : d < 2 ? 'এক দিন পরও বেশ তাজা। তবে খোসা শুকাতে শুরু করেছে।'
        : d < 4 ? `${num(d)} দিনেই খোসা বাদামি হয়ে এল। লিচু তাড়াতাড়ি নষ্ট হয়।`
        : `${num(d)} দিনে খোসা পুরো বাদামি, শাঁস শুকিয়ে গেছে। তাই বাজারে এলেই খেয়ে ফেলা ভালো।`; },
    goals: [
      { ask: 'লিচু এখনো টকটকে লাল থাকবে কত দিন পর্যন্ত?', at: [0, 0.17], yes: 'লিচু পাড়ার পর এক-দুই দিনই সবচেয়ে তাজা থাকে।' },
      { ask: 'কখন থেকে খোসা পুরো বাদামি?', at: [0.65, 1], yes: 'লিচু দ্রুত পচনশীল, তাই এর মৌসুমও মাত্র কয়েক সপ্তাহ।' },
    ],
    build(k) {
      table(k, 3.0, 1.3);
      k.model('lycheeFruit', 0.75, [-1.0, 0, 0]);
      k.text('আজ পাড়া', 0.22, [-1.0, -0.2, 0.55], '#ffd0c4');
      k.lathe('#b98a4e', [[0, 0], [0.45, 0], [0.6, 0.22], [0.57, 0.22], [0.43, 0.03], [0, 0.03]], [0.65, 0, 0]);
      const shell = mat('#d22e3a', { roughness: 0.75 });
      const geo = new IcosahedronGeometry(0.11, 1);
      for (let i = 0; i < 9; i++) { const [x, z] = discPt(i, 9, 0.36); k.mesh(geo, shell, [0.65 + x, 0.16 + (i < 3 ? 0.1 : 0), z]); }
      const flesh = mat('#f6f2e6', { roughness: 0.25, transparent: true, opacity: 0.92 });
      k.disc('#3f8a32', 0.2, [1.35, 0.01, 0.35]); const peeled = k.ball(flesh, 0.13, [1.35, 0.13, 0.35]);
      const tag = k.text('', 0.3, [0.65, 1.05, 0], '#fff1c9');
      return (p, t) => {
        const d = Math.round(p * 6), b = clamp(d / 4);
        shell.color.set(mixc('#d22e3a', '#7a4a2a', b)); shell.roughness = lerp(0.7, 0.95, b);
        flesh.color.set(mixc('#f6f2e6', '#c9b48a', b)); peeled.scale.setScalar(lerp(1, 0.75, b));
        peeled.rotation.y = t * 0.3;
        tag.set(d === 0 ? 'আজ' : `${num(d)} দিন পর`);
      };
    },
  },

  'জাম': {
    ctl: 'কয়টা জাম খেলে', ends: ['একটাও না', 'অনেক'], start: 0.4, tap: 'জিভ দেখাও',
    say: (p) => p < 0.1 ? 'জাম এখনো বাটিতে। জিভ গোলাপি।'
      : p < 0.5 ? 'কয়েকটা খেতেই জিভ আর ঠোঁট বেগুনি হতে শুরু করল!'
      : p < 0.85 ? 'জামের গাঢ় রং আসে অ্যান্থোসায়ানিন নামের প্রাকৃতিক রঞ্জক থেকে।'
      : 'জিভ পুরো বেগুনি! চিন্তা নেই, কিছুক্ষণ পর রং চলে যায়।',
    goals: [
      { ask: 'জিভটা পুরো বেগুনি করে ফেলো।', at: [0.85, 1], yes: 'জামের রঞ্জক জিভে লেগে থাকে, তাই জিভ বেগুনি হয়।' },
      { ask: 'একটাও না খেলে জিভ কেমন, দেখো।', at: [0, 0.08], yes: 'রংটা আসে জাম থেকেই, জিভের নিজের রং গোলাপি।' },
    ],
    build(k) {
      table(k, 2.8, 1.3);
      const kid = k.person({ shirt: '#f0b429', scale: 1.25 }, [0.55, 0, -0.35]);
      const keep = k.at; k.at = kid.head;
      const lip = mat('#c9636a'), tongueM = mat('#e88a96');
      const lips = k.ring(lip, 0.06, 0.02, [0, -0.1, 0.2], [0.2, 0, 0]); lips.scale.set(1.2, 0.8, 1);
      const tongue = k.ball(tongueM, 0.06, [0, -0.16, 0.21]); tongue.scale.set(1, 1.3, 0.5);
      k.at = keep;
      k.lathe('#e8e2d4', [[0, 0], [0.2, 0], [0.42, 0.22], [0.4, 0.24], [0.18, 0.04], [0, 0.04]], [-0.75, 0, 0.2]);
      const berries = Array.from({ length: 14 }, (_, i) => { const [x, z] = discPt(i, 14, 0.3); const b = k.ball('#3a1840', 0.075, [-0.75 + x, 0.14 + (i < 4 ? 0.07 : 0), 0.2 + z]); b.scale.set(0.8, 1.15, 0.8); return b; });
      let show = 0;
      return {
        update(p, t, dt) {
          show = Math.max(0, show - dt * 0.5);
          berries.forEach((b, i) => { b.visible = i >= Math.round(p * 14); });
          const c = ramp(p, 0.05, 0.9);
          tongueM.color.set(mixc('#e88a96', '#5a1f6a', c)); lip.color.set(mixc('#c9636a', '#4a1a5a', c * 0.85));
          tongue.position.y = -0.16 - show * 0.06 - (Math.sin(t * 2) * 0.01);
          kid.mood(0.9); kid.arms(p > 0.05 ? 0.3 + Math.sin(t * 3) * 0.2 : 0, 0.05);
        },
        poke() { show = 1; },
      };
    },
  },

  'কাঁঠাল': {
    ctl: 'কাঁঠাল কত দিন বাড়ল', ends: ['কচি', 'পাকা'], start: 0,
    say: (p) => p < 0.15 ? 'দেখো, কাঁঠাল ধরছে সরাসরি মোটা কাণ্ডে! একে বলে কাণ্ডজ ফলন।'
      : p < 0.45 ? 'কচি সবুজ কাঁঠাল। এটা দিয়ে তরকারি রান্না হয়।'
      : p < 0.85 ? 'কাঁঠাল বড় হচ্ছে, তবু ঝুলছে মোটা কাণ্ড থেকেই, সরু ডাল থেকে নয়।'
      : 'গ্রীষ্মে পাকা কাঁঠাল, বাংলাদেশের জাতীয় ফল! ভেতরে অনেক মিষ্টি কোয়া, প্রতিটায় একটা বীজ।',
    goals: [
      { ask: 'তরকারির জন্য কচি কাঁঠাল পাড়বে কখন?', at: [0.15, 0.45], yes: 'কাঁচা কাঁঠাল সবজি, পাকা কাঁঠাল ফল: একই ফলের দুই রকম ব্যবহার।' },
      { ask: 'কাঁঠালকে পাশের আমের চেয়ে অনেক অনেক বড় করো।', at: [0.85, 1], yes: 'গাছে ধরা ফলের মধ্যে কাঁঠাল অন্যতম বড়।' },
    ],
    build(k) {
      k.box('#6b8f4a', 3.2, 0.08, 1.4, [0, -0.04, 0]);
      k.taper('#6b4a2e', 0.3, 0.38, 2.6, [-0.35, 1.3, -0.1]);
      k.tube('#6b4a2e', [[-0.35, 2.2, -0.1], [0.3, 2.55, -0.1], [0.8, 2.6, -0.2]], 0.09);
      for (let i = 0; i < 6; i++) leaf(k, '#2f6e2a', 0.45, 0.22, [0.1 + i * 0.13, 2.5, 0], [0, 0, Math.PI + (i % 2 ? 0.5 : -0.5)]);
      const stalk = k.rod('#5a4024', 0.03, 0.2, [0.03, 1.55, -0.1], [0, 0, 1.2]);
      void stalk;
      const skin = mat('#6f9a34', { roughness: 0.9 });
      const jf = k.group(() => {
        k.ball(skin, 0.4, [0, 0.5, 0]).scale.set(0.8, 1.25, 0.8);
        const bumps = k.swarm('#5a8228', 70, 0.035); for (let i = 0; i < 70; i++) { const y = 1 - 2 * (i + 0.5) / 70, r = Math.sqrt(1 - y * y), a = i * 2.39996; bumps.put(i, Math.cos(a) * r * 0.32, 0.5 + y * 0.5, Math.sin(a) * r * 0.32, 1); } bumps.done();
        k.rod('#5a4024', 0.03, 0.15, [0, 1.05, 0]);
      }, [0.25, 0.6, 0.3]);
      const kid = k.person({ shirt: '#3fb6c8', scale: 0.9 }, [1.45, 0, 0.1]);
      const m = mango(k, [1.0, 0.5, 0.6], 1.3); m.m.color.set('#f2b21e');
      k.box('#8a5a30', 0.4, 0.3, 0.4, [1.0, 0.15, 0.6]);
      k.text('আম', 0.22, [1.0, -0.15, 0.85], '#fff1c9');
      return (p, t) => {
        const s = lerp(0.18, 1.4, p);
        jf.scale.setScalar(s); jf.position.set(-0.05 + s * 0.32, Math.max(0.02, 1.62 - 1.1 * s), 0.3); skin.color.set(mixc('#6f9a34', '#b8a03a', ramp(p, 0.8, 1))); kid.mood(0.4 + p * 0.5); kid.arms(p > 0.85 ? 1.6 : 0.1);
        jf.rotation.z = Math.sin(t * 0.8) * 0.02;
      };
    },
  },

  'পেয়ারা': {
    ctl: 'কোন ঋতু', ends: ['গ্রীষ্ম', 'বসন্ত'], start: 0, steps: 6,
    say: (p) => pick(p, [
      'গ্রীষ্মে পেয়ারা আসতে শুরু করেছে। নৌকায় অল্প অল্প।',
      'বর্ষা! বরিশালের খালে নৌকা ভরা সবুজ পেয়ারা, পানির ওপরেই ভাসমান বাজার।',
      'শরতেও বেশ পেয়ারা, তবে ভরা মৌসুম শেষ হয়ে আসছে।',
      'হেমন্তে পেয়ারা কমে এল, কিন্তু পাওয়া যায়।',
      'শীতেও কিছু পেয়ারা মেলে। পেয়ারায় ভিটামিন সি অনেক ফলের চেয়েও বেশি।',
      'বসন্তেও কম-বেশি পেয়ারা আছে। প্রায় সারা বছরের ফল!',
    ]),
    goals: [
      { ask: 'পেয়ারার ভরা মৌসুম খোঁজো।', at: [0.15, 0.25], yes: 'বর্ষায় (আষাঢ়-শ্রাবণ-ভাদ্র) পেয়ারার ফলন সবচেয়ে বেশি।' },
      { ask: 'শীতেও কি পেয়ারা মেলে? দেখো।', at: [0.75, 0.85], yes: 'হ্যাঁ, কম হলেও পেয়ারা বছরের প্রায় সব সময় পাওয়া যায়।' },
    ],
    build(k) {
      k.box(mat('#3a8fb0', { roughness: 0.15 }), 3.6, 0.1, 1.2, [0, -0.05, 0]);
      k.box('#5e8f3a', 3.6, 0.2, 0.3, [0, 0.05, -0.75]);
      const loads = [-1.1, 0.1, 1.2].map((x, i) => {
        k.group(() => { k.shape('#8a5a2c', [[-0.55, 0.22], [0.55, 0.22], [0.42, 0], [-0.42, 0]], 0.55); k.box('#6b4524', 0.9, 0.03, 0.42, [0, 0.04, 0]); }, [x, 0.02, (i - 1) * 0.15]);
        const s = k.swarm('#8fbf3a', 30, 0.1); return { s, x, z: (i - 1) * 0.15 };
      });
      const tag = k.text('', 0.32, [0, 1.25, 0], '#fff1c9');
      const LOAD = [0.4, 1, 0.65, 0.4, 0.3, 0.3];
      return (p, t) => {
        const i = Math.round(p * 5), L = LOAD[i]!; tag.set(SEASONS[i]!);
        loads.forEach(({ s, x, z }, b) => { heap(s, 30, Math.round(30 * L), [x, 0.14 + Math.sin(t * 1.4 + b) * 0.015, z], 0.4, 0.6 * L + 0.05); });
      };
    },
  },

  'কুল': {
    ctl: 'মাটিতে কতটা পানি', ends: ['খুব শুকনো', 'যথেষ্ট'], start: 0.8,
    say: (p) => p < 0.3 ? 'মাটি খটখটে শুকনো। অন্য গাছ নেতিয়ে পড়ল, কিন্তু কুল গাছ শীতের কুলে ভরা!'
      : p < 0.65 ? 'পানি একটু কম। কুল গাছ দিব্যি আছে, পাশের গাছটা কষ্টে আছে।'
      : 'পানি যথেষ্ট, দুটো গাছই সতেজ। শীতে কুল পাকে, টক থেকে মিষ্টি।',
    goals: [
      { ask: 'এমন শুকনো মাটি করো, যেখানে শুধু কুল গাছই টিকে থাকে।', at: [0, 0.3], yes: 'কুল গাছ কম পানি আর অনুর্বর মাটিতেও টিকে থাকে।' },
      { ask: 'দুটো গাছকেই খুশি রাখো।', at: [0.7, 1], yes: 'বেশির ভাগ ফলগাছের পানি লাগে। কুল এদিক থেকে খুব কষ্টসহিষ্ণু।' },
    ],
    build(k) {
      const soil = mat('#7a5a38'); k.box(soil, 3.6, 0.12, 1.4, [0, -0.06, 0]);
      const kul = k.group(() => {
        k.taper('#5a3f28', 0.07, 0.1, 1.2, [0, 0.6, 0]);
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.rod('#5a3f28', 0.03, 0.6, [Math.cos(a) * 0.2, 1.2, Math.sin(a) * 0.2], [Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7]); }
        const lv = k.swarm('#5a8f2a', 60, 0.05); for (let i = 0; i < 60; i++) { const a = i * 2.4, r = 0.2 + (i % 5) * 0.08; lv.put(i, Math.cos(a) * r, 1.15 + (i % 7) * 0.09, Math.sin(a) * r * 0.8, 1); } lv.done();
        const fr = k.swarm('#e0702a', 16, 0.055); for (let i = 0; i < 16; i++) { const a = i * 1.7, r = 0.25 + (i % 3) * 0.12; fr.put(i, Math.cos(a) * r, 1.1 + (i % 5) * 0.12, Math.sin(a) * r * 0.8 + 0.05, 1); fr.tint(i, i % 3 ? '#e0702a' : '#c9b23a'); } fr.done();
        const th = k.swarm('#d9c7a0', 18, 0.015, 'drop'); for (let i = 0; i < 18; i++) th.put(i, Math.cos(i * 2.1) * 0.12, 0.3 + i * 0.05, Math.sin(i * 2.1) * 0.12, 1.5); th.done();
      }, [-0.9, 0, 0]);
      void kul;
      const leafM = mat('#3f9a3a', { side: 2 });
      const lvs: ReturnType<typeof k.group>[] = [];
      const other = k.group(() => {
        k.taper('#6b4a2e', 0.06, 0.09, 1.1, [0, 0.55, 0]);
        for (let i = 0; i < 8; i++) lvs.push(k.group(() => leaf(k, leafM as unknown as string, 0.5, 0.3), [0, 0.8 + (i % 4) * 0.15, 0]));
      }, [0.95, 0, 0]);
      void other;
      k.text('কুল', 0.26, [-0.9, 2.0, 0], '#ffd9a8'); k.text('অন্য ফলগাছ', 0.26, [0.95, 2.0, 0], '#cfeaff');
      return (p, t) => {
        const h = ramp(p, 0.15, 0.7);
        soil.color.set(mixc('#c9a56a', '#5a3f28', p));
        leafM.color.set(mixc('#a8873a', '#3f9a3a', h));
        lvs.forEach((l, i) => l.rotation.set(0, i * 0.8, (i % 2 ? 1 : -1) * lerp(2.5, 0.9, h) + Math.sin(t + i) * 0.03));
      };
    },
  },

  'তরমুজ': {
    ctl: 'তরমুজ কতটা শুকালে', ends: ['টাটকা', 'পুরো শুকনো'], start: 0,
    say: (p) => p < 0.1 ? 'টাটকা তরমুজ, ভেতরে লাল রসালো শাঁস। গরমে তৃষ্ণা মেটায়।'
      : p < 0.85 ? 'শুকাতে শুকাতে তরমুজ ছোট হচ্ছে, জগ ভরছে পানিতে।'
      : 'পুরো শুকালে পড়ে থাকে ছোট্ট একটুখানি! তরমুজের নব্বই ভাগেরও বেশি পানি।',
    goals: [
      { ask: 'তরমুজ পুরো শুকিয়ে দেখো, কতটুকু থাকে।', at: [0.9, 1], yes: 'প্রায় সবটাই পানি, তাই এক টুকরো তরমুজ প্রায় এক গ্লাস পানির মতো।' },
      { ask: 'অর্ধেক পানি বের করো।', at: [0.42, 0.58], yes: 'তরমুজের লাল রং আসে লাইকোপিন থেকে, পানি বেরোলেও রংটা থেকে যায়।' },
    ],
    build(k) {
      table(k, 3.0, 1.4);
      const rind = mat('#2f7a32'), flesh = mat('#e5484d');
      const melon = k.group(() => {
        k.ball(rind, 0.6, [0, 0.6, 0]).scale.set(1.15, 1, 1);
        for (let i = 0; i < 8; i++) k.ring('#1e5a22', 0.6, 0.035, [0, 0.6, 0], [0, i / 8 * Math.PI, 0]).scale.set(1.15, 1, 1);
      }, [-0.55, 0, 0]);
      const jug = cup(k, [1.0, 0, 0.1], 1.3, 0.4);
      k.text('তরমুজের পানি', 0.24, [1.0, 1.55, 0.1], '#cfeaff');
      const left = k.text('', 0.26, [-0.55, 1.6, 0], '#ffd0c4');
      return (p) => {
        const water = 0.92 * p, s = Math.cbrt(1 - water);
        melon.scale.setScalar(s); jug.set(water * 0.95 + 0.02);
        rind.color.set(mixc('#2f7a32', '#6b6a3a', p)); flesh.color.set(mixc('#e5484d', '#8a3a2a', p));
        left.set(`বাকি ${num(Math.round((1 - water) * 100))} ভাগ`);
        left.position.y = 0.4 + 1.3 * s;
      };
    },
  },

  'লাউ': {
    ctl: 'মাচা কত উঁচু', ends: ['মাটিতে', 'উঁচু মাচা'], start: 0,
    say: (p) => p < 0.2 ? 'লাউ ভেজা মাটিতে পড়ে আছে। গায়ে পচন ধরছে, পোকা বসছে।'
      : p < 0.6 ? 'লতা মাচায় উঠছে, লাউ মাটি ছেড়ে ঝুলতে শুরু করেছে।'
      : 'উঁচু মাচায় লাউ ঝুলছে, মাটি থেকে দূরে। পোকা আর পচনের ভয় কম।',
    goals: [
      { ask: 'লাউগুলো মাটি থেকে দূরে ঝুলিয়ে রাখো।', at: [0.6, 1], yes: 'মাচায় তুললে ফল মাটি থেকে দূরে থাকে, তাই পোকা আর পচন কম হয়।' },
    ],
    build(k) {
      k.box('#6b4a2e', 3.6, 0.1, 1.4, [0, -0.05, 0]);
      const posts = [-1.3, 1.3].map((x) => k.rod('#8a6a3a', 0.04, 1, [x, 0.5, 0]));
      const deck = k.group(() => { for (let i = 0; i < 7; i++) k.rod('#a8874a', 0.02, 2.7, [0, 0, -0.45 + i * 0.15], [0, 0, Math.PI / 2]); for (let i = 0; i < 5; i++) k.rod('#a8874a', 0.02, 1.0, [-1.2 + i * 0.6, 0, 0], [Math.PI / 2, 0, 0]); }, [0, 1, 0]);
      const vine = k.tube(COL.leaf, [[-1.6, 0, 0.3], [-1.5, 0.5, 0.2], [-1.3, 1, 0], [0, 1.02, 0]], 0.03);
      const vl = k.swarm('#3f8a32', 26, 0.11);
      const lauM = mat('#a9c96a');
      const laus = [-0.7, 0, 0.7].map((x) => ({ x, g: k.group(() => { k.lathe(lauM, [[0, 0], [0.14, 0.03], [0.17, 0.2], [0.09, 0.45], [0.08, 0.7], [0.05, 0.78], [0, 0.8]]); }) }));
      const rot = k.swarm('#5a3a1a', 12, 0.05);
      const bugs = [0, 1, 2].map(() => fly(k, [0, 0, 0], 0.8));
      return (p, t) => {
        const h = lerp(0.12, 1.7, p);
        posts.forEach((m) => { m.scale.y = h; m.position.y = h / 2; }); deck.position.y = h;
        k.bend(vine, [[-1.6, 0, 0.3], [-1.5, h * 0.5, 0.2], [-1.3, h, 0], [0, h + 0.02, 0], [1.2, h + 0.02, 0]], 0.03);
        for (let i = 0; i < 26; i++) vl.put(i, -1.2 + (i % 13) * 0.2, h + 0.08, (i < 13 ? -0.2 : 0.2) + Math.sin(i) * 0.08, 1); vl.done();
        const hang = h > 0.95;
        laus.forEach(({ x, g }, i) => {
          if (hang) { g.rotation.set(Math.PI, 0, Math.sin(t + i) * 0.04); g.position.set(x, h - 0.05, 0); }
          else { g.rotation.set(0, 0, Math.PI / 2); g.position.set(x + 0.4, 0.17, (i - 1) * 0.3); }
        });
        for (let i = 0; i < 12; i++) rot.put(i, laus[i % 3]!.x + 0.2 + (i % 4) * 0.08, 0.3, (i % 3 - 1) * 0.3 + 0.1, !hang && p < 0.4 ? 1 : 0); rot.done();
        bugs.forEach((b, i) => { b.visible = !hang && p < 0.4; b.position.set(laus[i]!.x + 0.4 + Math.sin(t * 2 + i) * 0.15, 0.45 + Math.abs(Math.sin(t * 3 + i)) * 0.15, (i - 1) * 0.3); });
        lauM.color.set(!hang && p < 0.4 ? '#9aa85a' : '#a9c96a');
      };
    },
  },

  'শিম': {
    ctl: 'শিমগাছ কত সপ্তাহ বড় হলো', ends: ['চারা', 'অনেক সপ্তাহ'], start: 0,
    say: (p) => p < 0.25 ? 'শীতে শিমের চারা উঠেছে। মাটির নিচে শিকড় ছড়াচ্ছে।'
      : p < 0.6 ? 'শিকড়ে গোলাপি গুটি! এর ভেতরের ব্যাকটেরিয়া বাতাসের নাইট্রোজেন ধরছে।'
      : 'লতা শিমে ভরা, আর মাটিতে জমেছে নাইট্রোজেন। পরের ফসল এই মাটিতে ভালো হবে।',
    goals: [
      { ask: 'শিকড়ে বাতাস ধরার গুটি গজাও।', at: [0.35, 1], yes: 'শিমের শিকড়ের গুটিতে থাকা ব্যাকটেরিয়া বাতাসের নাইট্রোজেন মাটির কাজে লাগার মতো করে দেয়।' },
      { ask: 'মাটিকে সবচেয়ে উর্বর করো।', at: [0.9, 1], yes: 'শিম বা ডালজাতীয় গাছ চাষের পর মাটির উর্বরতা বাড়ে।' },
    ],
    build(k) {
      const soil = mat('#6b4a2e', { transparent: true, opacity: 0.45, depthWrite: false }); k.box(soil, 3.0, 1.1, 0.9, [0, -0.55, 0]);
      k.rod('#a8874a', 0.025, 2.2, [0.2, 1.1, -0.2]);
      const vine = k.tube('#4f8a2a', [[0, 0, 0], [0.1, 0.5, 0], [0.2, 1, 0]], 0.03);
      const lv = k.swarm('#4f9a3a', 18, 0.09), pods = k.swarm('#7fbf4a', 10, 0.05), nod = k.swarm('#f29ab0', 14, 0.075), n2 = k.swarm('#8fc6ff', 16, 0.04, 'ball', { emissive: '#5aa9ff', emissiveIntensity: 0.5 }), nut = k.swarm('#9dff8a', 30, 0.03, 'ball', { emissive: '#57e45a', emissiveIntensity: 0.5 });
      const roots = k.tube('#e8d8b8', [[0, 0, 0.3], [0, -0.3, 0.3], [-0.1, -0.6, 0.3]], 0.02);
      const roots2 = k.tube('#e8d8b8', [[0, 0, 0.3], [0.3, -0.3, 0.3], [0.5, -0.5, 0.3]], 0.015);
      const roots3 = k.tube('#e8d8b8', [[0, 0, 0.3], [-0.3, -0.25, 0.3], [-0.6, -0.4, 0.3]], 0.015);
      k.text('বাতাসের নাইট্রোজেন', 0.26, [-0.95, 2.0, 0], '#cfe6ff');
      const bar = k.bar('#57e45a', 0.26, 1.2, [1.35, 0, 0], 'উর্বরতা');
      return (p, t) => {
        const g = ramp(p, 0, 0.7), h = lerp(0.3, 2.1, g);
        k.bend(vine, [[0, 0, 0], [0.12, h * 0.35, 0.05], [0.08, h * 0.7, -0.1], [0.2, h, -0.2]], 0.03);
        for (let i = 0; i < 18; i++) { const y = (i + 1) / 18 * h; lv.put(i, 0.1 + Math.sin(i * 2) * 0.22, y, Math.cos(i * 2) * 0.15, g > 0.05 ? 1 : 0.5); } lv.done();
        for (let i = 0; i < 10; i++) pods.put(i, 0.1 + Math.sin(i * 2.6) * 0.25, (i + 2) / 13 * h, 0.15, p > 0.55 ? 1 : 0); pods.done();
        const rl = lerp(0.3, 1, g);
        roots.scale.setScalar(rl); roots2.scale.setScalar(rl); roots3.scale.setScalar(rl);
        const nN = Math.round(ramp(p, 0.25, 0.7) * 14);
        for (let i = 0; i < 14; i++) { const r = (i % 3), u = 0.3 + (i / 14) * 0.7; const pt: V3 = r === 0 ? [-0.1 * u, -0.6 * u, 0.32] : r === 1 ? [0.5 * u, -0.5 * u, 0.32] : [-0.6 * u, -0.4 * u, 0.32]; nod.put(i, pt[0] * rl, pt[1] * rl, pt[2], i < nN ? 1 : 0); } nod.done();
        for (let i = 0; i < 16; i++) { const u = (t * 0.25 + i / 16) % 1, a = i % 2 ? 0.05 : -0.05; n2.put(i, lerp(-1.2 + (i % 4) * 0.2, -0.1, u) + a, lerp(1.8, -0.3, u), 0.32, nN > 0 ? 1 : 0); } n2.done();
        const f = ramp(p, 0.35, 1);
        for (let i = 0; i < 30; i++) { const [x, z] = discPt(i, 30, 1.3); nut.put(i, x, -0.15 - ((i * 7) % 30) / 30 * 0.85, 0.3 + z * 0.1, i < f * 30 ? 1 : 0); } nut.done();
        bar.set(0.1 + f * 0.9);
      };
    },
  },

  'ফুলকপি': {
    ctl: 'না তুলে কত দিন রাখলে', ends: ['ঠিক সময়ে', 'অনেক দিন'], start: 0.5,
    say: (p) => p < 0.25 ? 'আঁটসাঁট সাদা ফুলকপি। শীতের ঠান্ডায় ভালো জন্মায়, তোলার এটাই সময়।'
      : p < 0.65 ? 'না তুললে মাথাটা আলগা হয়ে ছড়িয়ে যাচ্ছে। এগুলো আসলে না-ফোটা কুঁড়ি।'
      : 'কুঁড়ি ফুটে হলুদ ফুল! প্রমাণ হলো: ফুলকপির সাদা অংশটা আসলে অপরিণত ফুলের গুচ্ছ।',
    goals: [
      { ask: 'খাওয়ার মতো আঁটসাঁট সাদা ফুলকপি তোলো।', at: [0, 0.2], yes: 'ফুল ফোটার আগেই তুলতে হয়। বড় পাতা ঢেকে রাখলে রোদ না লেগে রং সাদা থাকে।' },
      { ask: 'প্রমাণ করো, সাদা অংশটা আসলে ফুল।', at: [0.85, 1], yes: 'রেখে দিলে কুঁড়িগুলো ফুটে হলুদ ফুল হয়, তাই এর নাম ফুলকপি।' },
    ],
    build(k) {
      k.box('#6b4a2e', 3.0, 0.1, 1.5, [0, -0.05, 0]);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.group((g) => { g.rotation.y = -a + Math.PI / 2; leaf(k, '#5f8f7a', 1.0, 0.55, [0, 0, 0], [0.85, 0, 0]); }, [Math.cos(a) * 0.2, 0.15, Math.sin(a) * 0.2]); }
      const N = 60, buds = k.swarm('#ffffff', N, 0.075, 'ball', { roughness: 0.8 });
      const stems = k.swarm('#cfe0b8', N, 0.02, 'box');
      return (p, t) => {
        const open = ramp(p, 0.2, 0.65), bloom = ramp(p, 0.6, 0.9);
        for (let i = 0; i < N; i++) {
          const [x, z] = discPt(i, N, 0.45), r = Math.hypot(x, z) / 0.45, y = 0.55 + (1 - r * r) * 0.3;
          const spread = 1 + open * 0.8, lift = open * (0.6 + (i % 5) * 0.12);
          const px = x * spread, py = y + lift, pz = z * spread;
          buds.put(i, px + Math.sin(t + i) * 0.01 * open, py, pz, lerp(1, 0.6, open) * (1 + bloom * 0.3));
          buds.tint(i, mixc('#f7f4ea', '#ffd63a', bloom * (0.7 + (i % 3) * 0.15)));
          stems.put(i, px * 0.9, (y + py) / 2, pz * 0.9, open > 0.1 ? 1 : 0);
        }
        buds.done(); stems.done();
      };
    },
  },

  'পালং': {
    ctl: 'বোনার পর কত সপ্তাহ', ends: ['বীজ', 'ছয় সপ্তাহ'], start: 0, steps: 7,
    say: (p) => { const w = Math.round(p * 6);
      return w === 0 ? 'বারান্দার টবে পালংয়ের বীজ বোনা হলো। শীতে পালং ভালো হয়।'
        : w < 3 ? `${num(w)} সপ্তাহে চারা উঠে কচি পাতা ছড়িয়েছে। পালং খুব তাড়াতাড়ি বাড়ে।`
        : w < 5 ? `${num(w)} সপ্তাহ: পাতা বড় আর সবুজ। অল্প জায়গাতেই অনেক শাক!`
        : `${num(w)} সপ্তাহে কাটার মতো বড়! পালংয়ে লোহা আছে, লেবুর ভিটামিন সি তা শরীরে নিতে সাহায্য করে।`; },
    goals: [
      { ask: 'চারা সবে মাটি ফুঁড়ে উঠেছে, কবে?', at: [0.1, 0.2], yes: 'বোনার পর এক সপ্তাহের মধ্যেই পালংয়ের চারা ওঠে।' },
      { ask: 'শাক কাটার মতো বড় করো।', at: [0.8, 1], yes: 'পালং দ্রুত বাড়ে আর অল্প জায়গায় হয়, তাই শহরের বারান্দাতেও চাষ করা যায়।' },
    ],
    build(k) {
      k.box('#b8b0a0', 3.2, 0.1, 1.2, [0, -0.05, 0]);
      for (let i = 0; i < 9; i++) k.rod('#4a4f5a', 0.025, 1.0, [-1.5 + i * 0.375, 0.5, -0.5]);
      k.box('#4a4f5a', 3.2, 0.05, 0.05, [0, 1.0, -0.5]);
      k.box('#b4683e', 2.2, 0.45, 0.6, [0, 0.225, 0.05]); k.box('#5a3f28', 2.1, 0.04, 0.52, [0, 0.43, 0.05]);
      const plants = Array.from({ length: 5 }, (_, i) => {
        const ls: ReturnType<typeof k.group>[] = [];
        const g = k.group(() => { for (let j = 0; j < 6; j++) ls.push(k.group(() => leaf(k, j % 2 ? '#2f7a32' : '#3f8a3a', 0.5, 0.3, [0, 0, 0], [-0.5, 0, 0]), [0, 0, 0])); }, [-0.8 + i * 0.4, 0.44, 0.05]);
        ls.forEach((l, j) => { l.rotation.y = j / 6 * TAU + i; });
        return g;
      });
      const lemon = k.model('polyLemon', 0.4, [1.35, 0, 0.35]);
      const tag = k.text('', 0.3, [0, 1.45, 0], '#fff1c9');
      return (p, t) => {
        const w = Math.round(p * 6), s = [0, 0.18, 0.38, 0.58, 0.75, 0.9, 1.05][w]!;
        plants.forEach((g, i) => { g.visible = w > 0; g.scale.setScalar(Math.max(0.01, s * (0.9 + (i % 2) * 0.15))); g.rotation.y = Math.sin(t * 0.8 + i) * 0.05; });
        lemon.visible = w >= 5;
        tag.set(w === 0 ? 'বীজ বোনা হলো' : `${num(w)} সপ্তাহ`);
      };
    },
  },

  'মিষ্টি কুমড়া': {
    ctl: 'কত সপ্তাহ রেখে দিলে', ends: ['আজ', 'বারো সপ্তাহ'], start: 0,
    say: (p) => { const w = Math.round(p * 12);
      return w === 0 ? 'একটা গোটা কুমড়া আর একটা কাটা ফালি, দুটোই আজ টাটকা।'
        : w < 2 ? 'এক সপ্তাহেই কাটা ফালিতে পচন ধরল। গোটা কুমড়া একদম ঠিক!'
        : w < 9 ? `${num(w)} সপ্তাহ: কাটাটা নষ্ট, কিন্তু শক্ত খোসার গোটা কুমড়া এখনো ভালো।`
        : 'মাসের পর মাস! শক্ত খোসা ভেতরটাকে রক্ষা করে, তাই মৌসুম শেষেও কুমড়া খাওয়া যায়।'; },
    goals: [
      { ask: 'কাটা ফালি নষ্ট, কিন্তু গোটা কুমড়া ভালো: এমন সময়ে যাও।', at: [0.12, 1], yes: 'কাটলে ভেতরটা বাতাস আর জীবাণুর সামনে খুলে যায়। শক্ত খোসা না থাকলে তাড়াতাড়ি নষ্ট হয়।' },
      { ask: 'তিন মাস পরও গোটা কুমড়া ভালো থাকে? শেষ পর্যন্ত দেখো।', at: [0.92, 1], yes: 'মিষ্টি কুমড়ার শক্ত খোসা একে মাসের পর মাস ভালো রাখে।' },
    ],
    build(k) {
      k.box('#8a6a48', 3.0, 0.1, 1.2, [0, -0.05, 0]);
      pumpkin(k, [-0.65, 0, 0], 0.5);
      const flesh = mat('#f29a2e');
      const slice = k.group(() => { k.shape(flesh, [[0, 0], [0.6, 0], [0.5, 0.35], [0.2, 0.42]], 0.35, [0, 0.05, 0], [0, 0, 0], true); k.shape('#b8681e', [[0.5, 0.35], [0.6, 0], [0.66, 0], [0.56, 0.4]], 0.36, [0, 0.05, 0]); }, [0.55, 0, 0]);
      void slice;
      const mold = k.swarm('#d8dfd0', 20, 0.05, 'ball', { roughness: 1 }), spots = k.swarm('#4a3020', 10, 0.05);
      const flies = [0, 1].map(() => fly(k, [0, 0, 0], 0.9));
      const tag = k.text('', 0.3, [0, 1.45, 0], '#fff1c9');
      return (p, t) => {
        const w = Math.round(p * 12), r = clamp(w / 1.5);
        flesh.color.set(mixc('#f29a2e', '#7a5a2a', r * 0.8));
        for (let i = 0; i < 20; i++) mold.put(i, 0.6 + Math.sin(i * 3.7) * 0.22, 0.25 + Math.cos(i * 2.1) * 0.12, 0.2, ramp(r, 0.4, 1) * (0.6 + (i % 3) * 0.3)); mold.done();
        for (let i = 0; i < 10; i++) spots.put(i, 0.65 + Math.sin(i * 5.1) * 0.2, 0.22 + Math.cos(i * 4.3) * 0.12, 0.19, ramp(r, 0.2, 0.6)); spots.done();
        flies.forEach((f, i) => { f.visible = r > 0.5; f.position.set(0.8 + Math.sin(t * 2.3 + i * 3) * 0.3, 0.75 + Math.cos(t * 3 + i) * 0.15, 0.2); });
        tag.set(w === 0 ? 'আজ' : `${num(w)} সপ্তাহ পর`);
      };
    },
  },
};
export default scenes;
