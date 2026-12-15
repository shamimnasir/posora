/** বাংলার খাবার: ten dishes, and what cooking does to each. */
import { type CategoryScenes, type Kit, type V3, clamp, lerp, ramp, pick, num, mat, glass, glow, mixc, TAU } from './kit';
import { COL, table, plate, bowl, pot, burner, steam, cup, clock, sun, grains, discPt, heap } from './food-parts';

/** A low clay kadai (wok) with oil, sitting on y. */
function kadai(k: Kit, pos: V3, r = 0.7, oilCol = COL.oil) {
  const oil = mat(oilCol, { transparent: true, opacity: 0.8, roughness: 0.05 });
  const g = k.group(() => {
    k.lathe(mat('#2b2f38', { metalness: 0.5, roughness: 0.4, side: 2 }), [[0, 0], [r * 0.5, 0.02], [r * 0.9, 0.18], [r, 0.34], [r * 0.96, 0.35], [r * 0.86, 0.2], [r * 0.48, 0.05], [0, 0.05]]);
    for (const s of [-1, 1]) k.ring('#2b2f38', 0.08, 0.02, [s * (r + 0.05), 0.33, 0], [0, 0, 0]);
    k.disc(oil, r * 0.85, [0, 0.2, 0]);
  }, pos);
  return { g, oil };
}

const scenes: CategoryScenes = {
  'ভাত ও ডাল': {
    ctl: 'থালায় কী আছে', ends: ['শুধু ভাত', 'ভাত আর ডাল'], start: 0, steps: 3,
    say: (p) => pick(p, [
      'শুধু ভাত: শর্করা অনেক, কিন্তু আমিষ গড়ার পুঁতির মালায় একটা ঘর ফাঁকা।',
      'শুধু ডাল: আমিষ আছে, তবু অন্য একটা পুঁতি কম পড়েছে।',
      'ভাত আর ডাল একসাথে: একজনের ফাঁক অন্যজন ভরে দিল। মালা পুরো!',
    ]),
    goals: [
      { ask: 'কোন থালায় আমিষের মালার সব পুঁতি পাওয়া যায়?', at: [0.9, 1], yes: 'ভাত-ডাল মিলে প্রায় সব রকম অ্যামিনো অ্যাসিড দেয়, যা আলাদাভাবে কোনোটাই দেয় না।' },
      { ask: 'শুধু ডালেও কি মালা পুরো হয়? দেখো।', at: [0.45, 0.55], yes: 'না, ডালে একটা পুঁতি কম। তাই ভাতের সঙ্গে খাওয়াটাই জাদু।' },
    ],
    build(k) {
      table(k, 3.2, 1.4);
      const both = k.model('riceDal', 1.3, [0, 0, 0.1]);
      const riceOnly = k.group(() => { plate(k, 0.55, [0, 0, 0]); const g = grains(k, 50, COL.rice, 0.05, 0.022); for (let i = 0; i < 50; i++) { const [x, z] = discPt(i, 50, 0.32); g.put(i, x, 0.08 + (0.32 - Math.hypot(x, z)) * 0.6, z, 1.2, i); } g.done(); }, [0, 0, 0.1]);
      const dalOnly = k.group(() => { const b = bowl(k, 0.45, 0.3, [0, 0, 0], '#f2efe6', COL.dal); b.at(0.85); }, [0, 0, 0.1]);
      const COLS = ['#ff6b5e', '#ffd24a', '#57e4a0', '#5aa9ff', '#c58bff', '#ff9ad5'];
      const beads = COLS.map((c, i) => k.ball(mat(c, { emissive: c, emissiveIntensity: 0.3 }), 0.13, [(i - 2.5) * 0.36, 1.6, 0]));
      const holes = COLS.map((_, i) => k.ring('#8a93a6', 0.13, 0.02, [(i - 2.5) * 0.36, 1.6, 0], [0, 0, 0]));
      k.tube('#c9d2e2', [[-1.0, 1.6, -0.02], [1.0, 1.6, -0.02]], 0.02);
      const tag = k.text('', 0.28, [0, 2.05, 0], '#fff1c9');
      return (p, t) => {
        const s = Math.round(p * 2);
        both.visible = s === 2; riceOnly.visible = s === 0; dalOnly.visible = s === 1;
        const miss = s === 0 ? 1 : s === 1 ? 4 : -1;
        beads.forEach((b, i) => { b.visible = i !== miss; b.position.y = 1.6 + (s === 2 ? Math.sin(t * 3 + i) * 0.04 : 0); });
        holes.forEach((h, i) => { h.visible = i === miss; });
        tag.set(s === 2 ? 'মালা পুরো!' : 'একটা পুঁতি নেই');
      };
    },
  },

  'মাছ ভাজা': {
    ctl: 'কতক্ষণ ভাজলে', ends: ['এইমাত্র ছাড়লে', 'অনেকক্ষণ'], start: 0,
    say: (p) => p < 0.15 ? 'হলুদ-মরিচ-লবণ মাখানো মাছ গরম তেলে পড়ল। ছ্যাঁৎ! বাইরের পানি ভাপ হয়ে উড়ছে।'
      : p < 0.5 ? 'বাইরের দিকে শুকনো সোনালি আবরণ জমছে, ভেতরে মাছ এখনো রসালো।'
      : p < 0.8 ? 'বাইরে মুচমুচে, ভেতরে নরম। ভেতরটা অত গরম হয় না বলে রসটা থেকে যায়।'
      : 'বেশিক্ষণ ভাজলে আবরণ পুড়ে কালচে, ভেতরটাও শুকিয়ে শক্ত হয়ে যায়।',
    goals: [
      { ask: 'বাইরে মুচমুচে, ভেতরে নরম: কখন তুলবে?', at: [0.5, 0.78], yes: 'গরম তেলে বাইরের পানি দ্রুত উড়ে আবরণ হয়, ভেতরটা তখনো নরম থাকে।' },
      { ask: 'বেশি ভাজলে কী হয়, দেখো।', at: [0.9, 1], yes: 'অনেকক্ষণ ভাজলে ভেতরের পানিও উড়ে যায়, তাই মাছ শুকনো হয়।' },
    ],
    build(k) {
      const b = burner(k, [-0.7, 0, 0], 0.45);
      const { oil } = kadai(k, [-0.7, 0.2, 0], 0.7);
      const fish = k.model('fishSmall', 0.85, [-0.7, 0.42, 0], Math.PI / 2);
      const bub = k.swarm('#fff4c0', 24, 0.035, 'ball', { transparent: true, opacity: 0.8 });
      const st = steam(k, 12);
      // cross-section of one piece
      const crust = mat('#e0b050'), inside = mat('#f6efe2');
      k.group(() => {
        k.box('#24304a', 1.25, 1.1, 0.05, [0, 0.55, -0.1]);
        k.rod(crust, 0.45, 0.12, [0, 0.55, 0], [Math.PI / 2, 0, 0]);
      }, [1.0, 0.2, 0]);
      const core = k.rod(inside, 0.42, 0.14, [1.0, 0.75, 0], [Math.PI / 2, 0, 0]);
      const wet = k.swarm('#8fd0ff', 14, 0.035, 'ball', { emissive: '#5aa9ff', emissiveIntensity: 0.4 });
      k.text('কেটে দেখো', 0.24, [1.0, 1.55, 0], '#fff1c9');
      return (p, t) => {
        b.set(0.8, t); fish.position.y = 0.42 + Math.sin(t * 9) * 0.005;
        const fry = ramp(p, 0, 0.9), burn = ramp(p, 0.8, 1);
        crust.color.set(burn > 0 ? mixc('#c9852a', '#3a2412', burn) : mixc('#f0d080', '#c9852a', fry));
        const r = lerp(0.42, 0.28, fry) - burn * 0.05; core.scale.set(r / 0.42, 1, r / 0.42);
        inside.color.set(mixc('#f6efe2', '#d9c49a', burn));
        for (let i = 0; i < 14; i++) { const [x, z] = discPt(i, 14, r * 0.8); wet.put(i, 1.0 + x, 0.75 + z, 0.09, i < (1 - burn) * 14 ? 1 : 0); } wet.done();
        const fizz = lerp(1, 0.35, ramp(p, 0, 0.7));
        for (let i = 0; i < 24; i++) { const [x, z] = discPt(i, 24, 0.5); bub.put(i, -0.7 + x, 0.41 + Math.abs(Math.sin(t * 7 + i)) * 0.05, z, i < fizz * 24 ? 0.6 + Math.abs(Math.sin(t * 5 + i)) : 0); } bub.done();
        oil.color.set(mixc(COL.oil, '#b8862a', p));
        st.update(t, fizz, -0.7, 0.55, 0, 0.35, 0.8);
      };
    },
  },

  'ভর্তা': {
    ctl: 'কতক্ষণ মাখলে', ends: ['সেদ্ধ টুকরো', 'মসৃণ ভর্তা'], start: 0,
    say: (p) => p < 0.2 ? 'সেদ্ধ আলুর টুকরো, কাঁচামরিচ, পেঁয়াজ আর একটু সরিষার তেল।'
      : p < 0.6 ? 'হাতে চেপে চেপে মাখা হচ্ছে। টুকরো ভাঙছে, সব মিশে যাচ্ছে।'
      : p < 0.85 ? 'প্রায় মসৃণ! মরিচ আর পেঁয়াজ ছড়িয়ে গেছে সবখানে।'
      : 'আলু ভর্তা তৈরি! একইভাবে বেগুন, শুঁটকি, ডাল দিয়েও নানা রকম ভর্তা হয়।',
    goals: [
      { ask: 'একটাও দলা না রেখে মসৃণ ভর্তা বানাও।', at: [0.85, 1], yes: 'সেদ্ধ বা পোড়ানো উপকরণ মশলা দিয়ে হাতে মেখে নিলেই ভর্তা। খুব সহজ পদ!' },
      { ask: 'মাখা অর্ধেক হয়েছে, টুকরো এখনো দেখা যায়: কখন?', at: [0.3, 0.6], yes: 'যত মাখবে, তত টুকরো ভেঙে মিশে যায়।' },
    ],
    build(k) {
      table(k, 3.2, 1.4);
      plate(k, 0.75, [-0.55, 0, 0.1], '#cfe3f0');
      const N = 14, chunks = k.swarm('#efd27a', N, 0.11, 'box', { roughness: 0.8 });
      const mash = k.ball(mat('#efd27a', { roughness: 0.9 }), 0.45, [-0.55, 0.06, 0.1]);
      const bits = k.swarm('#ffffff', 22, 0.035);
      for (let i = 0; i < 22; i++) bits.tint(i, i % 2 ? '#3f9a3a' : '#c96b9a');
      const hand = k.group(() => { k.ball('#b98259', 0.16, [0, 0, 0]).scale.set(1.2, 0.5, 0.9); for (let i = 0; i < 4; i++) k.rod('#b98259', 0.035, 0.2, [-0.12 + i * 0.08, 0, 0.18], [Math.PI / 2, 0, 0]); k.rod('#b98259', 0.07, 0.5, [0, 0.25, -0.1], [-0.4, 0, 0]); }, [-0.55, 0.5, 0.1]);
      k.model('bhorta', 1.0, [1.05, 0, 0.1]);
      k.text('নানা রকম ভর্তা', 0.22, [1.05, -0.2, 0.7], '#fff1c9');
      return (p, t) => {
        const m = ramp(p, 0.05, 0.9);
        for (let i = 0; i < N; i++) { const [x, z] = discPt(i, N, 0.42); chunks.put(i, -0.55 + x * (1 - m * 0.6), 0.16 - m * 0.05, 0.1 + z * (1 - m * 0.6), Math.max(0, (1 - m) * (0.9 + (i % 3) * 0.15))); } chunks.done();
        mash.scale.set(lerp(0.4, 1.05, m), lerp(0.15, 0.42, m), lerp(0.4, 1.05, m)); mash.visible = m > 0.05;
        for (let i = 0; i < 22; i++) { const [x, z] = discPt(i, 22, lerp(0.15, 0.4, m)); const r = Math.hypot(x, z) / 0.45; bits.put(i, -0.55 + x + (1 - m) * 0.45, 0.1 + (1 - r * r) * 0.18 * m + 0.04, 0.1 + z, 1); } bits.done();
        hand.visible = p > 0.03 && p < 0.97; hand.position.y = 0.45 + Math.abs(Math.sin(t * 4)) * 0.22;
      };
    },
  },

  'খিচুড়ি': {
    ctl: 'চাল আর ডালের ভাগ', ends: ['সব চাল', 'সব ডাল'], start: 0,
    say: (p) => p < 0.15 ? 'শুধু চাল দিলে এটা খিচুড়ি নয়, নরম ভাত। শর্করাই বেশি।'
      : p < 0.75 ? 'চাল আর ডাল একসাথে রান্না: শর্করা আর আমিষ দুটোই। বৃষ্টির দিনের খিচুড়ি!'
      : 'প্রায় সবটাই ডাল: আমিষ বেশি, কিন্তু চালের শর্করা কম। এটা তো ডালের মতো!',
    goals: [
      { ask: 'শর্করা আর আমিষ দুটোই থাকে, এমন খিচুড়ি রাঁধো।', at: [0.3, 0.7], yes: 'চাল-ডাল একসাথে রান্না হয় বলে খিচুড়ি নিজেই প্রায় সুষম খাবার।' },
      { ask: 'এবার প্রায় সবটাই ডাল দাও।', at: [0.88, 1], yes: 'যার যেমন ভাগ, তেমন পুষ্টি। খিচুড়ির মূল ভিত্তি চাল আর ডালের মিশ্রণ।' },
    ],
    build(k) {
      const b = burner(k, [-0.6, 0, 0], 0.5);
      const pt = pot(k, 0.6, 0.55, [-0.6, 0.18, 0], '#8b95a8', '#e8d6a0'); pt.level(0.8);
      const N = 70, g = grains(k, N, '#ffffff', 0.07, 0.03);
      const st = steam(k, 12);
      k.model('khichuri', 1.0, [0.55, 0, 0.55]);
      const carb = k.bar('#ffd24a', 0.25, 1.1, [0.7, 0, -0.45], 'শর্করা'), prot = k.bar('#ff7a5c', 0.25, 1.1, [1.45, 0, -0.45], 'আমিষ');
      return (p, t) => {
        b.set(0.7, t);
        for (let i = 0; i < N; i++) { const [x, z] = discPt(i, N, 0.5); const dal = ((i * 37) % N) / N < p; g.put(i, -0.6 + x, 0.65 + Math.sin(t * 2 + i) * 0.01, z, 1, i, dal ? 0.6 : 1); g.tint(i, dal ? '#e8a52a' : '#f7f4ea'); } g.done();
        pt.liq.color.set(mixc('#f2ecd8', '#e8b040', p));
        carb.set(lerp(1, 0.25, p)); prot.set(lerp(0.15, 1, p));
        st.update(t, 0.8, -0.6, 0.85, 0, 0.3, 0.8);
      };
    },
  },

  'পিঠা': {
    ctl: 'কীভাবে বানাচ্ছ', ends: ['ভাপে', 'তাওয়ায় মুড়িয়ে'], start: 0.5, steps: 3,
    say: (p) => pick(p, [
      'ভাপা পিঠা: চালের গুঁড়ায় খেজুরের গুড় ভরে, ফুটন্ত পানির ভাপে রান্না।',
      'চিতই পিঠা: মাটির খোলায় চালের গোলা ঢেলে ঢাকনা দিয়ে সেঁকা।',
      'পাটিসাপটা: তাওয়ায় পাতলা গোলা, তার ওপর মিষ্টি পুর রেখে মুড়িয়ে ফেলা।',
    ]),
    goals: [
      { ask: 'কোন পিঠা পানির ভাপে রান্না হয়?', at: [0, 0.1], yes: 'ভাপা পিঠা! নামেই আছে ভাপ। শীতে খেজুরের গুড় দিয়ে এটা খুব জনপ্রিয়।' },
      { ask: 'কোনটা পাতলা করে সেঁকে মুড়িয়ে বানায়?', at: [0.9, 1], yes: 'পাটিসাপটা। পৌষ মাসের পিঠা উৎসবে নানা রকম পিঠা একসাথে দেখা যায়।' },
    ],
    build(k) {
      const b = burner(k, [-0.65, 0, 0], 0.45);
      const bhapa = k.group(() => {
        const pt = pot(k, 0.42, 0.45, [0, 0.18, 0], '#b4683e', COL.water); pt.level(0.6);
        k.ring('#f1ede4', 0.3, 0.03, [0, 0.66, 0]); k.disc('#f1ede4', 0.3, [0, 0.66, 0]);
        k.lathe('#c9a06a', [[0, 0], [0.14, 0], [0.2, 0.12], [0, 0.12]], [0, 0.66, 0]);
        k.ball('#f7f1e2', 0.17, [0, 0.8, 0]).scale.y = 0.55; k.ball('#7a3a12', 0.07, [0, 0.86, 0]).scale.y = 0.5;
      }, [-0.65, 0, 0]);
      const chitoi = k.group(() => {
        k.lathe('#8c4c2a', [[0, 0], [0.55, 0], [0.55, 0.16], [0, 0.16]], [0, 0.2, 0]);
        for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; k.ball('#f2ead6', 0.14, [Math.cos(a) * 0.3, 0.37, Math.sin(a) * 0.3]).scale.y = 0.35; }
        k.lathe('#9c5a32', [[0, 0.3], [0.5, 0], [0.48, -0.02], [0, 0.27]], [0.0, 0.6, 0]).rotation.z = 0.5;
      }, [-0.65, 0, 0]);
      const roll = k.group(() => {
        k.rod('#2b2f38', 0.55, 0.04, [0, 0.22, 0]);
        k.rod('#f2e6c6', 0.09, 0.6, [0, 0.33, 0], [0, 0, Math.PI / 2]);
        k.ball('#f2e6c6', 0.3, [0.1, 0.25, 0.2]).scale.set(1.2, 0.05, 0.8);
      }, [-0.65, 0, 0]);
      const st = steam(k, 12);
      k.model('pitha', 1.0, [1.0, 0, 0.2]);
      k.taper('#7a3a12', 0.14, 0.17, 0.18, [0.4, 0.09, 0.75]); k.text('গুড়', 0.22, [0.4, 0.45, 0.75], '#ffd9a8');
      return (p, t) => {
        const s = Math.round(p * 2); bhapa.visible = s === 0; chitoi.visible = s === 1; roll.visible = s === 2;
        b.set(s === 0 ? 0.8 : 0.5, t);
        st.update(t, s === 0 ? 1 : 0.3, -0.65, 0.75, 0, 0.25, 0.8);
        roll.rotation.y = Math.sin(t) * 0.05;
      };
    },
  },

  'পায়েস': {
    ctl: 'কতক্ষণ জ্বাল দিলে', ends: ['এইমাত্র', 'অনেকক্ষণ'], start: 0,
    say: (p) => p < 0.25 ? 'দুধে চাল আর চিনি দেওয়া হলো। দুধ এখনো পাতলা।'
      : p < 0.6 ? 'ধীরে ধীরে চাল দুধে সেদ্ধ হয়ে ফুলছে, দুধের পানি ভাপ হয়ে কমছে।'
      : p < 0.85 ? 'দুধ ঘন হয়ে আসছে, হাতা টানলে দাগ থেকে যায়।'
      : 'মসৃণ ক্রিমের মতো পায়েস! এলাচ-কিশমিশ দিলে স্বাদ আরও ভালো।',
    goals: [
      { ask: 'দুধ ঘন করে ক্রিমের মতো পায়েস বানাও।', at: [0.85, 1], yes: 'জ্বাল দিলে দুধের পানি উড়ে যায় আর চালের স্টার্চ মিশে পায়েস ঘন হয়।' },
      { ask: 'চাল সবে ফুলতে শুরু করেছে, কখন?', at: [0.25, 0.55], yes: 'চাল দুধ শুষে ফোলে, তারপর ধীরে ধীরে নরম হয়।' },
    ],
    build(k) {
      const b = burner(k, [-0.5, 0, 0], 0.5);
      const pt = pot(k, 0.58, 0.6, [-0.5, 0.18, 0], '#b8a07a', COL.milk);
      const g = grains(k, 40, COL.rice, 0.06, 0.025);
      const ladle = k.group(() => { k.rod('#8a8f99', 0.025, 1.0, [0, 0.5, 0], [0, 0, 0.5]); k.ball('#8a8f99', 0.1, [0.25, 0.05, 0]).scale.y = 0.5; }, [-0.5, 0.5, 0]);
      const st = steam(k, 10);
      const done = k.model('payesh', 0.9, [1.05, 0, 0.2]);
      return (p, t) => {
        b.set(0.5, t);
        const lvl = lerp(0.85, 0.5, ramp(p, 0, 0.9)); pt.level(lvl);
        pt.liq.color.set(mixc(COL.milk, '#f0dca8', ramp(p, 0.2, 1)));
        const top = 0.18 + 0.05 + lvl * 0.54, sw = lerp(0.8, 1.6, ramp(p, 0.1, 0.7));
        for (let i = 0; i < 40; i++) { const [x, z] = discPt(i, 40, 0.48); g.put(i, -0.5 + x, top + 0.01, z, sw, i); } g.done();
        ladle.position.set(-0.5 + Math.cos(t * 1.2) * 0.25, top - 0.05, Math.sin(t * 1.2) * 0.25);
        st.update(t, lerp(0.9, 0.4, p), -0.5, top + 0.1, 0, 0.3, 0.7);
        done.visible = p > 0.85;
      };
    },
  },

  'মিষ্টি': {
    ctl: 'সিরায় কতক্ষণ ফুটল', ends: ['কাঁচা ছানা', 'অনেকক্ষণ'], start: 0.4,
    say: (p) => p < 0.12 ? 'দুধ ছিঁড়ে বানানো ছানা মেখে ছোট ছোট গোল্লা হলো। এখনো শক্ত আর ছোট।'
      : p < 0.5 ? 'চিনির রসে ফুটছে। গোল্লার ভেতরে রস ঢুকছে, তাই ফুলছে।'
      : p < 0.85 ? 'গোল্লা প্রায় দ্বিগুণ! রসে ভিজে নরম আর হালকা হয়ে ভাসছে।'
      : 'তৈরি রসগোল্লা! সন্দেশ, চমচম, রসমালাইও এই ছানা থেকেই হয়।',
    goals: [
      { ask: 'ছানার গোল্লা রসে ফুলিয়ে নরম রসগোল্লা বানাও।', at: [0.75, 1], yes: 'ফুটন্ত রস গোল্লার ভেতরে ঢুকে একে বড় আর রসালো করে।' },
      { ask: 'এবার সিরায় ছাড়ার আগের কাঁচা গোল্লা দেখো।', at: [0, 0.1], yes: 'দুধ জ্বাল দিয়ে ছানা আলাদা করে, তা মেখে গোল্লা বানানো হয়।' },
    ],
    build(k) {
      const b = burner(k, [-0.55, 0, 0], 0.5);
      const pt = pot(k, 0.6, 0.3, [-0.55, 0.18, 0], '#c9d0da', '#f3e6b0'); pt.level(0.85);
      const balls = Array.from({ length: 6 }, (_, i) => { const [x, z] = discPt(i, 6, 0.35); return { m: k.ball(mat('#fbf8ee', { roughness: 0.6 }), 0.1, [0, 0, 0]), x, z }; });
      const raw = k.group(() => { plate(k, 0.4, [0, 0, 0]); for (let i = 0; i < 5; i++) { const [x, z] = discPt(i, 5, 0.2); k.ball('#f4eedc', 0.09, [x, 0.12, z]); } }, [-0.55, 0, 0.9]);
      const bub = k.swarm('#ffffff', 16, 0.03, 'ball', { transparent: true, opacity: 0.7 });
      k.model('sweet', 0.95, [1.05, 0, 0.2]);
      k.text('নানা রকম মিষ্টি', 0.22, [1.05, -0.2, 0.8], '#fff1c9');
      return (p, t) => {
        const raw0 = p < 0.12; b.set(raw0 ? 0 : 0.7, t); raw.visible = raw0;
        const grow = lerp(1, 1.9, ramp(p, 0.12, 0.85));
        balls.forEach(({ m, x, z }, i) => { m.visible = !raw0; m.scale.setScalar(grow); m.position.set(-0.55 + x * 0.9, 0.47 + Math.sin(t * 2 + i) * 0.02 + 0.05 * grow, z * 0.9); });
        for (let i = 0; i < 16; i++) { const [x, z] = discPt(i, 16, 0.5); bub.put(i, -0.55 + x, 0.46 + Math.abs(Math.sin(t * 6 + i)) * 0.04, z, raw0 ? 0 : 0.8); } bub.done();
      };
    },
  },

  'হালিম': {
    ctl: 'কত ঘণ্টা ধীর আঁচে', ends: ['শুরু', 'অনেক ঘণ্টা'], start: 0.3,
    say: (p) => p < 0.15 ? 'হাঁড়িতে মাংস, নানা রকম ডাল আর গম আলাদা আলাদা দেখা যাচ্ছে।'
      : p < 0.6 ? 'ধীর আঁচে ঘণ্টার পর ঘণ্টা। টুকরোগুলো নরম হয়ে ভাঙতে শুরু করেছে।'
      : p < 0.88 ? 'প্রায় সব গলে মিশে যাচ্ছে, হাঁড়ি ঘন হচ্ছে।'
      : 'সব উপকরণ ভেঙে মিশে ঘন মসলাদার হালিম! রমজানে ইফতারে খুব জনপ্রিয়।',
    goals: [
      { ask: 'সব উপকরণ ভেঙে মিশে ঘন হালিম হোক।', at: [0.88, 1], yes: 'অনেকক্ষণ ধীর আঁচে রান্নায় সব একসাথে ভেঙে মিশে যায়, তাই হালিম এত মসৃণ।' },
      { ask: 'রান্নার শুরুতে ফেরো, যখন সব আলাদা।', at: [0, 0.12], yes: 'মাংস, ডাল, গম: হালিমের তিন মূল উপকরণ।' },
    ],
    build(k) {
      const b = burner(k, [-0.55, 0, 0], 0.5);
      const pt = pot(k, 0.62, 0.62, [-0.55, 0.18, 0], '#6b5a48', '#a86a3a'); pt.level(0.7);
      const meat = k.swarm('#8a4a2a', 10, 0.08, 'box'), dal = k.swarm('#e8b43a', 26, 0.035), wheat = grains(k, 20, '#c9a05a', 0.05, 0.025);
      const ck = clock(k, [0.75, 1.55, -0.3], 0.32);
      const st = steam(k, 10);
      const done = k.model('haleem', 0.9, [1.0, 0, 0.35]);
      return (p, t) => {
        b.set(0.3, t); ck.set(2 + p * 6);
        const top = 0.18 + 0.05 + 0.7 * 0.56, br = ramp(p, 0.05, 0.9);
        pt.liq.color.set(mixc('#c98a4a', '#7a4a22', br));
        for (let i = 0; i < 10; i++) { const [x, z] = discPt(i, 10, 0.45); meat.put(i, -0.55 + x, top + 0.04, z, (1 - br) * 1.1); } meat.done();
        for (let i = 0; i < 26; i++) { const [x, z] = discPt(i, 26, 0.5); dal.put(i, -0.55 + x + 0.03, top + 0.02, z, (1 - br) * 1.2); } dal.done();
        for (let i = 0; i < 20; i++) { const [x, z] = discPt(i, 20, 0.48); wheat.put(i, -0.55 + x, top + 0.02, z + 0.02, (1 - br) * 1.3, i); } wheat.done();
        st.update(t, 0.6, -0.55, top + 0.1, 0, 0.3, 0.7);
        done.visible = p > 0.88;
      };
    },
  },

  'ইফতার': {
    ctl: 'সূর্য কোথায়', ends: ['বিকেল', 'সূর্য ডুবেছে'], start: 0,
    say: (p) => p < 0.5 ? 'রোজার দিন, বিকেল। সারাদিন না খেয়ে থাকার পর সবাই সূর্যাস্তের অপেক্ষায়।'
      : p < 0.82 ? 'সূর্য দিগন্তের কাছে নামছে। রাস্তায় সবাই তাড়াতাড়ি ঘরে ফিরছে।'
      : 'সূর্য ডুবল, ইফতারের সময়! খেজুর আর পানি দিয়ে শুরু, তারপর ছোলা, পিয়াজু, বেগুনি।',
    goals: [
      { ask: 'ইফতারের সময় কখন হয়, সূর্য সরিয়ে দেখো।', at: [0.82, 1], yes: 'সূর্যাস্তের সময়ই ইফতার। আগে হালকা খাবার, তারপর ধীরে ধীরে বাকিটা।' },
    ],
    build(k) {
      const sky = mat('#7ab8e8', { side: 2 }); k.plane(sky, 4.0, 2.4, [0, 1.6, -1.0]);
      k.box('#4a6a3a', 4.0, 0.7, 0.1, [0, 0.35, -0.85]);
      const sn = sun(k, [1.2, 2.4, -0.95], 0.28);
      table(k, 2.8, 1.3);
      k.model('dateBowl', 1.0, [-0.45, 0, 0.15]);
      const w = cup(k, [0.75, 0, 0.25], 0.55, 0.17);
      const lamp = k.group(() => { k.rod('#c9a24a', 0.06, 0.3, [0, 0.15, 0]); k.ball(glow('#ffd27a'), 0.11, [0, 0.38, 0]); }, [1.15, 0, -0.2]);
      const tag = k.text('ইফতারের সময়', 0.3, [0, 1.35, 0.3], '#fff1c9');
      return (p, t) => {
        sn.position.set(lerp(1.2, 0.6, p), lerp(2.45, 0.6, p), -0.95);
        sky.color.set(p < 0.6 ? mixc('#7ab8e8', '#f0a060', p / 0.6) : mixc('#f0a060', '#2a2a5a', (p - 0.6) / 0.4));
        const go = p >= 0.82; tag.visible = go; lamp.visible = go; tag.position.y = 1.35 + Math.sin(t * 2) * 0.03;
        w.set(0.8);
      };
    },
  },

  'পান্তা ভাত': {
    ctl: 'কত ঘণ্টা ভিজল', ends: ['রাতে ভেজানো', 'সকাল'], start: 0,
    say: (p) => p < 0.2 ? 'রাতে বেঁচে যাওয়া ভাতে পানি ঢেলে রাখা হলো, যাতে নষ্ট না হয়।'
      : p < 0.75 ? 'রাতভর ভাতে খুব ধীরে গাঁজন হচ্ছে, ছোট্ট ছোট্ট বুদবুদ উঠছে।'
      : 'সকালে ঠান্ডা, হালকা টক পান্তা ভাত! গরমের দিনে খেতে আরাম।',
    goals: [
      { ask: 'সকালের হালকা টক পান্তা তৈরি করো।', at: [0.8, 1], yes: 'রাতভর ভিজে থাকায় সামান্য গাঁজন হয়, তাই পান্তা হালকা টক।' },
      { ask: 'মাঝরাতে, যখন গাঁজন চলছে, সেই সময়টা ধরো।', at: [0.35, 0.65], yes: 'ফ্রিজ না থাকার যুগে পানিতে ভিজিয়ে ভাত বাঁচানোর এটা পুরনো কৌশল।' },
    ],
    build(k) {
      const sky = mat('#1a2550', { side: 2 }); k.plane(sky, 3.8, 2.2, [0, 1.4, -1.0]);
      const moon = k.ball(glow('#f4f1d0'), 0.16, [-1.1, 2.1, -0.95]), sn = sun(k, [1.2, 2.1, -0.95], 0.24);
      table(k, 3.0, 1.3);
      k.lathe('#b4683e', [[0, 0], [0.3, 0], [0.6, 0.3], [0.62, 0.45], [0.58, 0.45], [0.55, 0.32], [0.28, 0.05], [0, 0.05]], [-0.45, 0, 0.1]);
      const g = grains(k, 50, COL.rice, 0.05, 0.022);
      for (let i = 0; i < 50; i++) { const [x, z] = discPt(i, 50, 0.45); g.put(i, -0.45 + x, 0.12 + ((i * 7) % 5) * 0.03, 0.1 + z, 1.2, i); } g.done();
      k.disc(mat('#cfe6f2', { transparent: true, opacity: 0.55, roughness: 0.05 }), 0.56, [-0.45, 0.38, 0.1]);
      const bub = k.swarm('#ffffff', 14, 0.025, 'ball', { transparent: true, opacity: 0.8 });
      const sour = k.bar('#b6e05a', 0.26, 1.0, [0.45, 0, -0.2], 'টক');
      const done = k.model('panta', 0.9, [1.15, 0, 0.25]);
      return (p, t) => {
        sky.color.set(p < 0.7 ? '#1a2550' : mixc('#1a2550', '#8ac4ec', (p - 0.7) / 0.3)); moon.visible = p < 0.75; sn.visible = p >= 0.75;
        for (let i = 0; i < 14; i++) { const u = (t * 0.25 + i / 14) % 1, [x, z] = discPt(i, 14, 0.4); bub.put(i, -0.45 + x, 0.15 + u * 0.22, 0.1 + z, ramp(p, 0.15, 0.6) * (1 - u)); } bub.done();
        sour.set(0.03 + ramp(p, 0.1, 0.9) * 0.6); done.visible = p > 0.8;
      };
    },
  },
};
export default scenes;
