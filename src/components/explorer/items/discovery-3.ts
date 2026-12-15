/** আবিষ্কার ও আবিষ্কারক: each invention doing the job that made it matter. */
import { type CategoryScenes, type Kit, type Mesh, clamp, lerp, ramp, pick, num, mat, metal, glass, glow, TAU, mixc } from './kit';
import { sage, bench, viewCircle } from './discovery-parts';
import { Matrix4, Quaternion, Vector3 } from 'three';

/** A simplified horse, drawn, facing +x, about 1 long. */
function horse(k: Kit) {
  return k.group(() => {
    const c = mat('#8a5a34');
    k.ball(c, 0.22, [0, 0.62, 0]).scale.set(1.6, 0.9, 0.8);
    k.taper(c, 0.08, 0.13, 0.36, [0.36, 0.82, 0], [0, 0, -0.7]);
    k.box(c, 0.3, 0.13, 0.13, [0.56, 0.88, 0], [0, 0, -0.5]);
    k.box('#3b2a1e', 0.22, 0.06, 0.05, [0.3, 0.95, 0], [0, 0, -0.7]);
    for (const z of [-0.04, 0.04]) k.cone(c, 0.03, 0.08, [0.46, 1.01, z]);
    k.tube('#3b2a1e', [[-0.34, 0.7, 0], [-0.46, 0.55, 0], [-0.5, 0.35, 0]], 0.035);
    for (const x of [-0.24, 0.24]) for (const z of [-0.1, 0.1]) k.rod(c, 0.045, 0.5, [x, 0.25, z]);
  });
}

const scenes: CategoryScenes = {
  'চাকা': {
    ctl: 'কীভাবে পাথরটা নেবে', ends: ['টেনে', 'চাকায়'], start: 0, steps: 3,
    say: (p) => pick(p, [
      'চাকার আগে ভারী পাথর মাটির ওপর টেনে নিতে হতো। ঘর্ষণে অনেক জোর লাগে, চলে খুব ধীরে।',
      'গাছের গুঁড়ির ওপর রাখলে গড়িয়ে চলে, জোর কম লাগে। কিন্তু পেছনের গুঁড়ি বারবার সামনে আনতে হয়।',
      'চাকা আর অক্ষ! চাকা ঘোরে, গাড়ির সঙ্গেই থাকে। অল্প জোরে দ্রুত যাওয়া যায়।',
    ]),
    goals: [
      { ask: 'সবচেয়ে কম জোরে পাথরটা নিয়ে যাও।', at: [0.95, 1], yes: 'চাকা মাটিতে ঘষে না, গড়ায়। অক্ষের ওপর ঘুরলে ঘর্ষণ অনেক কম।' },
      { ask: 'চাকার ঠিক আগের বুদ্ধিটা কোনটা?', at: [0.45, 0.55], yes: 'গড়ানো গুঁড়ি। চাকা যেন সেই গুঁড়িরই একটা টুকরো, অক্ষে আটকানো।' },
    ],
    build(k) {
      k.box('#8a7350', 4.4, 0.08, 1.4, [0, 0.04, 0]);
      const load = k.group(() => { k.ico(mat('#8b8f99', { roughness: 0.9 }), 0.42, [0, 0.42, 0], 1); });
      const sled = k.box('#7a5a3a', 1.1, 0.1, 0.8, [0, 0.13, 0]);
      const logs = [0, 1, 2].map(() => k.rod('#9a6a40', 0.12, 0.95, [0, 0.2, 0], [Math.PI / 2, 0, 0]));
      const cart = k.group(() => { k.box('#7a5a3a', 1.3, 0.1, 0.9, [0, 0.62, 0]); k.rod(metal('#5a5a5a'), 0.04, 1.2, [0, 0.42, 0], [Math.PI / 2, 0, 0]); });
      const wheels = [-1, 1].map((s) => { const piv = k.group(undefined, [0, 0.42, s * 0.5]); const m = k.model('cartWheel', 0.84, [0, -0.42, 0]); piv.add(m); return piv; });
      const kid = k.person({ shirt: '#b5713a', lower: '#6a4e34' }, [0, 0.08, 0], Math.PI / 2); kid.scale.setScalar(0.8);
      const rope = k.tube('#d9c79a', [[0, 0.5, 0], [0.5, 0.7, 0]], 0.02);
      const pull = k.arrow('#ff7a5c', [1, 0, 0], [0, 1.6, 0], 0.07);
      const dust = k.swarm('#c9b28a', 14, 0.05, 'ball', { transparent: true, opacity: 0.6 });
      let x = -1.6, prev = -1;
      return (p, t, dt) => {
        const i = Math.round(p * 2); if (i !== prev) { prev = i; x = -1.6; }
        const v = [0.22, 0.5, 0.95][i]!; x += v * dt; if (x > 1.0) x = -1.6;
        const lift = [0.18, 0.32, 0.68][i]!;
        load.position.set(x, lift - 0.0, 0); sled.visible = i === 0; sled.position.x = x;
        logs.forEach((l, j) => { l.visible = i === 1; const lx = ((x * 0.5 + j * 0.55 + 10) % 1.65) - 0.82; l.position.set(x - 0.0 + lx, 0.2, 0); l.rotation.y = 0; l.rotation.z = -x / 0.12 * 0.5; });
        cart.visible = i === 2; cart.position.x = x; wheels.forEach((w) => { w.visible = i === 2; w.position.x = x; w.rotation.z = -x / 0.42; });
        const kx = x + 1.25; kid.position.set(kx, 0.08 + Math.abs(Math.sin(t * (3 + v * 6))) * 0.03, 0); kid.rotation.set(0, Math.PI / 2, i === 0 ? -0.25 : i === 1 ? -0.12 : -0.03);
        kid.arms(1.1); kid.mood(i === 0 ? -0.6 : i === 1 ? 0.1 : 0.9);
        k.bend(rope, [[x + 0.45, lift + 0.3, 0], [kx - 0.2, 0.85, 0]], 0.02);
        pull.position.set(x + 0.4, 1.6, 0); pull.set([1.2, 0.7, 0.32][i]!);
        for (let j = 0; j < 14; j++) { const u = (t * 2 + j / 14) % 1; dust.put(j, x - 0.5 - u * 0.4, 0.1 + u * 0.25, Math.sin(j * 3) * 0.3, i === 0 ? 1 - u : 0); } dust.done();
      };
    },
  },

  'লিখন': {
    ctl: 'কত প্রজন্ম পরে', ends: ['আজ', 'ছয় প্রজন্ম'], start: 0, steps: 6,
    say: (p) => { const n = 1 + Math.round(p * 5); return n === 1 ? 'হিসাব: পাঁচ বস্তা গম। মুখে বলা কথা আর মাটির ফলকের লেখা, দুটোই এখন ঠিক।' : n < 4 ? 'মুখে মুখে কয়েক হাত ঘুরতেই সংখ্যাটা বদলে গেল! ফলকের দাগ কিন্তু একই।' : 'অনেক প্রজন্ম পরে মুখের হিসাব গুলিয়ে গেছে। মাটির ফলক এখনও বলছে: পাঁচ বস্তা।'; },
    goals: [
      { ask: 'মুখের কথায় হিসাব প্রথম কখন ভুল হলো?', at: [0.35, 0.45], yes: 'মুখের কথা মনে রাখতে গিয়ে বদলে যায়। লেখা বদলায় না।' },
      { ask: 'সবচেয়ে পরে গিয়েও কোন হিসাবটা ঠিক থাকে? দেখো।', at: [0.95, 1], yes: 'লেখা ফলক হাজার বছর পরেও একই কথা বলে। হিসাব রাখতেই প্রথম লেখা শুরু হয়েছিল।' },
    ],
    build(k) {
      k.box('#b99b72', 4.2, 0.08, 1.4, [0, 0.04, 0]);
      const tab = k.group(() => {
        k.box('#c58b5a', 1.0, 0.7, 0.14, [0, 0, 0]);
        for (let i = 0; i < 5; i++) { k.cone('#7a4a2a', 0.05, 0.18, [-0.3 + i * 0.13, 0.12, 0.08], [0, 0, Math.PI]); k.cone('#7a4a2a', 0.035, 0.05, [-0.3 + i * 0.13, 0.22, 0.08], [Math.PI / 2, 0, 0]); }
        for (let i = 0; i < 3; i++) k.box('#7a4a2a', 0.5, 0.02, 0.02, [0.05, -0.12 - i * 0.08, 0.075]);
      }, [-1.4, 1.75, 0]);
      tab.rotation.x = -0.15;
      const sackG = (x: number) => Array.from({ length: 9 }, (_, i) => k.group(() => { k.ball('#d8c08e', 0.17, [0, 0.17, 0]).scale.set(1, 1.15, 0.9); k.rod('#a88a5a', 0.05, 0.08, [0, 0.38, 0]); }, [x + (i % 3) * 0.33 - 0.33, 0.08 + Math.floor(i / 3) * 0.32, (i % 2) * 0.08]));
      const left = sackG(-1.4), right = sackG(1.3);
      left.forEach((s, i) => { s.visible = i < 5; });
      k.text('লেখা', 0.24, [-1.4, 1.25, 0.3], '#ffe0b0'); k.text('মুখের কথা', 0.24, [1.3, 1.45, 0.3], '#cfe6ff');
      const elder = sage(k, { coat: '#d9c79a', lower: '#bfa877', grey: true, scale: 0.75 }, [0.35, 0.08, 0.2], -0.4);
      const bubble = k.tile('', 0.95, 0.5, [1.3, 1.9, 0], '#ffffff');
      const gen = k.text('', 0.26, [0, 2.6, 0]);
      const mem = [5, 5, 6, 6, 8, 0];
      return (p, t) => {
        const n = 1 + Math.round(p * 5), m = mem[n - 1]!;
        right.forEach((s, i) => { s.visible = m === 0 ? i < 9 && (i * 7) % 3 !== 0 : i < m; });
        bubble.set(m === 0 ? 'অনেক বস্তা?' : `${num(m)} বস্তা`); bubble.rotation.z = Math.sin(t * 2) * 0.03;
        elder.mood(n < 3 ? 0.5 : -0.2); elder.arms(0.2, 1.4);
        gen.set(n === 1 ? 'আজ' : `${num(n - 1)} প্রজন্ম পরে`);
      };
    },
  },

  'কাগজ': {
    ctl: 'কোন ধাপে আছ', ends: ['বাকল কোটা', 'কাগজ তৈরি'], start: 0, steps: 4,
    say: (p) => pick(p, [
      'প্রথমে গাছের বাকল আর পুরনো কাপড়ের টুকরো থেঁতলে কুচি করা হয়।',
      'কুচিগুলো পানিতে ভিজিয়ে পিষে বানানো হয় মণ্ড। আঁশগুলো পানিতে ভাসছে।',
      'সূক্ষ্ম ছাঁকনিতে মণ্ড তুলে আনা হয়। পানি ঝরে যায়, আঁশ জড়িয়ে পাতলা স্তর হয়।',
      'চেপে শুকালেই কাগজ! পাথর বা চামড়ার চেয়ে হালকা আর সস্তা, লেখাও সহজ।',
    ]),
    goals: [
      { ask: 'কোন ধাপে কাগজের আঁশ পানিতে ভেসে বেড়ায়?', at: [0.3, 0.37], yes: 'মণ্ডে আঁশ আলাদা হয়ে ভাসে, তাই পরে সমান করে বিছানো যায়।' },
      { ask: 'লেখার উপযোগী কাগজ বানিয়ে ফেলো।', at: [0.95, 1], yes: 'জড়ানো আঁশ শুকিয়ে পাতলা, শক্ত পাতা হয়। আজও কাগজ এই নীতিতেই হয়।' },
    ],
    build(k) {
      k.box('#6d7b93', 4.0, 0.08, 1.4, [0, 0.04, 0]);
      const chips = k.swarm('#9a6a40', 26, 0.06, 'box');
      const mallet = k.group(() => { k.rod('#7a5a3a', 0.03, 0.8, [0, 0.4, 0]); k.rod('#5a3e28', 0.12, 0.35, [0, 0.8, 0], [0, 0, Math.PI / 2]); }, [-1.3, 0.1, 0]);
      const vat = k.group(() => { k.lathe('#8a6a4a', [[0.001, 0], [0.8, 0], [0.85, 0.6], [0.8, 0.6], [0.75, 0.06], [0.001, 0.06]]); }, [0.3, 0.08, 0]);
      const pulp = k.rod(mat('#e9e4d6', { transparent: true, opacity: 0.9 }), 0.76, 0.02, [0.3, 0.6, 0]);
      const fib = k.swarm('#b89a6a', 40, 0.06, 'box');
      const screen = k.group(() => { k.box('#7a5a3a', 1.0, 0.05, 0.05, [0, 0, 0.35]); k.box('#7a5a3a', 1.0, 0.05, 0.05, [0, 0, -0.35]); k.box('#7a5a3a', 0.05, 0.05, 0.7, [0.5, 0, 0]); k.box('#7a5a3a', 0.05, 0.05, 0.7, [-0.5, 0, 0]); k.box(mat('#f2eee2', { transparent: true, opacity: 0.85 }), 0.95, 0.015, 0.65); });
      const drip = k.swarm('#9fd6ff', 14, 0.03, 'drop');
      k.rod('#8a6a4a', 0.03, 1.6, [1.85, 0.8, 0]); k.rod('#d9c79a', 0.008, 1.4, [1.15, 1.6, 0], [0, 0, Math.PI / 2]);
      const sheet = k.tile('কাগজ', 0.9, 0.9, [1.15, 1.13, 0], '#fbf8ee', '#2b3448', 0.02);
      return (p, t) => {
        const i = Math.round(p * 3);
        const hit = Math.abs(Math.sin(t * 4));
        mallet.visible = i === 0; mallet.rotation.z = -0.3 - hit * 0.5;
        for (let j = 0; j < 26; j++) chips.put(j, -1.6 + (j % 6) * 0.12 + Math.sin(j) * 0.03, 0.12 + Math.floor(j / 6) * 0.06 + (i === 0 ? 0 : -1), (j % 3) * 0.12 - 0.12, i === 0 ? 1 : 0); chips.done();
        pulp.visible = i >= 1 && i <= 2;
        for (let j = 0; j < 40; j++) { const a = j * 2.399 + t * (i === 1 ? 0.6 : 0), r = 0.7 * Math.sqrt((j + 0.5) / 40); fib.put(j, 0.3 + Math.cos(a) * r, 0.63, Math.sin(a) * r, i === 1 ? 1 : 0); } fib.done();
        const lift = i === 2 ? 0.5 + Math.sin(t * 1.2) * 0.25 : 0; screen.visible = i === 2; screen.position.set(0.3, 0.68 + lift, 0);
        for (let j = 0; j < 14; j++) { const u = (t * 1.5 + j / 14) % 1; drip.put(j, 0.3 + Math.sin(j * 4) * 0.4, 0.66 + lift - u * lift, Math.cos(j * 3) * 0.25, i === 2 && lift > 0.3 ? 1 : 0); } drip.done();
        sheet.visible = i === 3; sheet.rotation.z = Math.sin(t * 1.5) * 0.04; vat.visible = i >= 1;
      };
    },
  },

  'ছাপাখানা': {
    ctl: 'কত দিন কাজ চলল', ends: ['প্রথম দিন', 'অনেক মাস'], start: 0.4,
    say: (p) => p < 0.15 ? 'কাজ শুরু। লিপিকার কলমে একটা একটা অক্ষর লিখছেন, ছাপাখানায় হরফ সাজানো হচ্ছে।' : p < 0.85 ? 'হাতে লেখা বইয়ের মাত্র কয়েক পাতা হলো। ছাপাখানায় একই পাতা বারবার ছেপে বইয়ের পাহাড়!' : 'অনেক মাস খেটে হাতে লেখা একটা বই শেষ। ছাপাখানায় ততদিনে একই বইয়ের অনেক অনেক কপি।',
    goals: [
      { ask: 'হাতে লেখা বইটা শেষ হোক। ছাপাখানায় তখন কত বই?', at: [0.85, 1], yes: 'একবার হরফ সাজালেই হাজার পাতা ছাপা যায়। তাই বই সস্তা হলো, জ্ঞান ছড়াল।' },
      { ask: 'একদম শুরুর দিনে ফেরো: দুই দিকে কী অবস্থা?', at: [0, 0.12], yes: 'শুরুতে দুজনেই ধীরে। কিন্তু ছাপাখানা একবার চালু হলে আর থামাথামি নেই।' },
    ],
    build(k) {
      k.box('#6d7b93', 4.4, 0.08, 1.6, [0, 0.04, 0]);
      k.model('gutenbergPress', 1.9, [-1.1, 0.08, -0.15]);
      bench(k, 1.3, 0.7, 0.6, [1.35, 0.08, -0.1]);
      const scribe = sage(k, { coat: '#6a4a7a', lower: '#4a3a5a', scale: 0.7 }, [1.35, 0.08, -0.6]);
      scribe.arms(0.9, 0.6);
      const quill = k.rod('#f4f1ea', 0.012, 0.3, [1.45, 0.82, 0.05], [0.3, 0, -0.5]);
      const pressBooks = Array.from({ length: 24 }, (_, i) => k.box(['#a8452f', '#2f6a8f', '#3f7a3a', '#8a6a2f'][i % 4]!, 0.42, 0.1, 0.3, [-0.1 + (Math.floor(i / 8)) * 0.46 - 0.2, 0.13 + (i % 8) * 0.105, 0.55]));
      const handBook = k.box('#a8452f', 0.42, 0.1, 0.3, [1.35, 0.73, 0.1]);
      const pages = k.box('#fbf8ee', 0.36, 0.01, 0.26, [1.35, 0.69, 0.1]);
      const type = ['অ', 'ক্ষ', 'র'].map((c, i) => k.tile(c, 0.2, 0.2, [-1.65 + i * 0.22, 0.14, 0.62], '#b9c0cc', '#1b1f29', 0.08));
      type.forEach((x) => { x.rotation.x = -1.1; });
      return (p, t) => {
        const n = Math.round(p * 24); pressBooks.forEach((b, i) => { b.visible = i < n; });
        const done = ramp(p, 0, 0.85); pages.scale.y = 1 + done * 8; pages.position.y = 0.69 + done * 0.04; handBook.visible = p >= 0.85;
        quill.rotation.z = -0.5 + Math.sin(t * 6) * 0.1;
      };
    },
  },

  'বাষ্পীয় ইঞ্জিন': {
    ctl: 'খনির পাম্প কে চালায়', ends: ['মানুষ', 'বাষ্প'], start: 0, steps: 3,
    say: (p) => pick(p, [
      'মানুষ হাতে পাম্প চালায়। প্রচণ্ড খাটুনি, তবু খনির পানি সরে খুব ধীরে।',
      'ঘোড়া ঘুরে ঘুরে পাম্প চালায়। মানুষের চেয়ে জোর বেশি, কিন্তু ঘোড়াও ক্লান্ত হয়।',
      'আগুনে পানি ফুটে বাষ্প, বাষ্পের চাপে ইঞ্জিন চলে। থামে না, ক্লান্ত হয় না। পানি সরে সবচেয়ে দ্রুত।',
    ]),
    goals: [
      { ask: 'খনির পানি সবচেয়ে দ্রুত সরাও।', at: [0.95, 1], yes: 'বাষ্পের চাপ মানুষ বা ঘোড়ার চেয়ে অনেক বেশি কাজ করে, আর থামে না।' },
      { ask: 'মানুষের চেয়ে জোরালো, কিন্তু ক্লান্ত হয়: কে?', at: [0.45, 0.55], yes: 'ঘোড়া। ইঞ্জিনের শক্তি আজও "অশ্বশক্তি" এককে মাপা হয়।' },
    ],
    build(k) {
      k.box('#5a4a3a', 4.4, 0.1, 1.6, [0, 0.05, 0]);
      k.box('#4a3a2a', 0.9, 0.06, 0.9, [-1.6, 0.13, 0.2]);
      const water = k.box(mat('#3f8fd8', { transparent: true, opacity: 0.75 }), 0.8, 1, 0.8, [-1.6, 0, 0.2]);
      k.box(glass('#d8ecf6', 0.18), 0.86, 1.1, 0.86, [-1.6, 0.71, 0.2]);
      k.text('খনির পানি', 0.24, [-1.6, 1.5, 0.6], '#cfe6ff');
      k.rod(metal('#6a6e78'), 0.05, 1.2, [-1.6, 0.75, 0.2]); k.rod(metal('#6a6e78'), 0.05, 0.7, [-1.3, 1.35, 0.2], [0, 0, Math.PI / 2]);
      k.box('#8a6a4a', 0.5, 0.2, 0.5, [-0.85, 0.2, 0.2]);
      const flow = k.swarm('#7cc8ff', 30, 0.04, 'drop');
      const man = k.person({ shirt: '#a86a3a', lower: '#5a4a3a' }, [-0.4, 0.1, -0.3], -0.6); man.scale.setScalar(0.75);
      const hp = horse(k); hp.scale.setScalar(1.25);
      k.rod('#7a5a3a', 0.06, 0.9, [0.3, 0.55, -0.2]);
      const engine = k.group(() => {
        k.model('wattSteamEngine', 1.7, [0.95, 0.1, -0.1]);
        k.rod('#7a4a3a', 0.32, 0.6, [1.9, 0.4, 0.4], [0, 0, 0]); k.rod('#3a2a22', 0.08, 0.5, [1.9, 0.95, 0.4]);
      });
      const fire = k.swarm('#ff8a2a', 12, 0.07, 'drop', { emissive: '#ff5a00', emissiveIntensity: 1 });
      const steam = k.swarm('#ffffff', 14, 0.08, 'ball', { transparent: true, opacity: 0.5 });
      let lvl = 1;
      return (p, t, dt) => {
        const i = Math.round(p * 2), rate = [0.08, 0.2, 0.6][i]!;
        lvl -= rate * dt * 0.5; if (lvl < 0.1) lvl = 1;
        water.scale.y = lvl; water.position.y = 0.16 + lvl / 2;
        for (let j = 0; j < 30; j++) { const u = (t * (0.6 + rate * 2) + j / 30) % 1; flow.put(j, -0.95 + u * 0.12, 1.32 - u * u * 1.0, 0.2 + Math.sin(j) * 0.05, j / 30 < rate * 1.6 ? 1 : 0); } flow.done();
        man.visible = i === 0; man.arms(0.6 + Math.abs(Math.sin(t * 3)) * 0.8); man.mood(-0.4); man.position.y = 0.1 + Math.abs(Math.sin(t * 3)) * 0.03;
        hp.visible = i === 1; const a = t * 0.9; hp.position.set(0.3 + Math.cos(a) * 0.75, 0.1, -0.2 + Math.sin(a) * 0.5); hp.rotation.y = -a - Math.PI / 2;
        engine.visible = i === 2;
        for (let j = 0; j < 12; j++) { const u = (t * 2 + j / 12) % 1; fire.put(j, 1.9 + Math.sin(j * 2) * 0.18, 0.12 + u * 0.15, 0.68, i === 2 ? (1 - u) * 1.2 : 0); } fire.done();
        for (let j = 0; j < 14; j++) { const u = (t * 0.5 + j / 14) % 1; steam.put(j, 1.9 + Math.sin(j * 3 + u * 3) * 0.12, 1.2 + u * 0.9, 0.4, i === 2 ? (1 - u) * 1.4 : 0); } steam.done();
      };
    },
  },

  'বিদ্যুৎ': {
    ctl: 'কত জোরে হাতল ঘোরাও', ends: ['থেমে', 'খুব জোরে'], start: 0.3,
    say: (p) => p < 0.06 ? 'হাতল থেমে আছে, তাই বিদ্যুৎ নেই। অন্ধকারে বই পড়া যায় না।' : p < 0.55 ? 'হাতল ঘোরালে যন্ত্রের ভেতরে চুম্বকের পাশে তারের কুণ্ডলী ঘোরে, তৈরি হয় বিদ্যুৎ। বাতি আবছা।' : 'জোরে ঘোরালে বেশি বিদ্যুৎ, বাতি উজ্জ্বল। রাতেও এখন পড়া যায়!',
    goals: [
      { ask: 'বই পড়ার মতো উজ্জ্বল আলো জ্বালাও।', at: [0.6, 1], yes: 'যত জোরে কুণ্ডলী ঘোরে, তত বেশি বিদ্যুৎ তৈরি হয়।' },
      { ask: 'বিদ্যুৎ বন্ধ করো। বাতির কী হয়?', at: [0, 0.05], yes: 'ঘোরানো থামলে বিদ্যুৎ তৈরিও থামে, বাতি নিভে যায়।' },
    ],
    build(k) {
      k.box('#2a3040', 4.2, 0.08, 1.6, [0, 0.04, 0]);
      const gen = k.group(() => {
        k.box('#3f6fd8', 0.7, 0.55, 0.5, [0, 0.35, 0]);
        k.box('#e5484d', 0.2, 0.3, 0.52, [-0.18, 0.4, 0]); k.box('#3a4a8a', 0.2, 0.3, 0.52, [0.18, 0.4, 0]);
      }, [-1.4, 0.08, 0]);
      void gen;
      const crank = k.group(() => { k.rod(metal('#aeb6c4'), 0.03, 0.4, [0, 0.18, 0]); k.rod('#e5484d', 0.04, 0.22, [0.06, 0.38, 0.1], [Math.PI / 2, 0, 0]); }, [-1.4, 0.43, 0.3]);
      crank.rotation.x = Math.PI / 2;
      const w1 = k.tube('#2b2f3a', [[-1.05, 0.5, 0], [-0.4, 1.2, 0], [0.3, 1.9, 0]], 0.025);
      void w1;
      k.rod('#2b2f3a', 0.03, 0.6, [0.3, 2.15, 0]);
      k.model('bulb', 0.6, [0.3, 1.45, 0]).rotation.z = Math.PI;
      const halo = k.ball(glow('#ffe9a0', 0.4), 0.5, [0.3, 1.65, 0]);
      const sparks = k.swarm('#ffe37a', 12, 0.03, 'ball', { emissive: '#ffd000', emissiveIntensity: 1 });
      const kid = k.person({ shirt: '#57a36a' }, [1.2, 0.08, 0.2], -0.5); kid.scale.setScalar(0.8); kid.arms(0.9);
      const book = k.box('#fbf8ee', 0.35, 0.25, 0.04, [1.0, 0.9, 0.45]); book.rotation.y = -0.5;
      return (p, t) => {
        crank.rotation.y = t * p * 12;
        const b = ramp(p, 0.04, 0.8); halo.visible = b > 0.02; halo.scale.setScalar(0.4 + b * 0.8); (halo.material as { opacity: number }).opacity = 0.1 + b * 0.4;
        (book.material as { color: { copy(c: unknown): void } }).color.copy(mixc('#2a2a33', '#fbf8ee', b)); kid.mood(b > 0.5 ? 0.9 : -0.3);
        for (let j = 0; j < 12; j++) { const u = (t * (0.3 + p * 2) + j / 12) % 1; sparks.put(j, lerp(-1.05, 0.3, u), lerp(0.5, 1.9, u) + Math.sin(u * 6) * 0.05, 0, p > 0.04 ? 1 : 0); } sparks.done();
      };
    },
  },

  'টেলিফোন': {
    ctl: 'কণ্ঠ কত চিকন', ends: ['মোটা', 'চিকন'], start: 0.4,
    say: (p) => p < 0.3 ? 'মোটা গলার শব্দ। তারে বিদ্যুতের ঢেউ ধীরে ধীরে ওঠানামা করে।' : p < 0.7 ? 'কথা ফোনে ঢুকে বিদ্যুতের সংকেত হয়, তার বেয়ে যায়, ওপারে আবার শব্দ হয়ে বাজে।' : 'চিকন সুরে ঢেউ খুব ঘন ঘন। ওপারের ফোন ঠিক সেই ঢেউকে আবার একই সুরে বাজায়।',
    goals: [
      { ask: 'তারে বিদ্যুতের ঢেউ সবচেয়ে ঘন করো।', at: [0.85, 1], yes: 'চিকন সুর মানে দ্রুত কাঁপন। সংকেতও তত দ্রুত ওঠানামা করে।' },
      { ask: 'এবার সবচেয়ে মোটা স্বরে কথা বলো।', at: [0, 0.15], yes: 'মোটা স্বরে কাঁপন ধীর, তারের ঢেউও লম্বা লম্বা।' },
    ],
    build(k) {
      k.box('#6d7b93', 4.4, 0.08, 1.2, [0, 0.04, 0]);
      const phone = (x: number) => k.group(() => { k.rod('#1b1f29', 0.14, 0.05, [0, 0.03, 0]); k.rod('#1b1f29', 0.035, 0.9, [0, 0.5, 0]); k.taper('#1b1f29', 0.12, 0.05, 0.15, [0, 1.0, 0.04], [0.4, 0, 0]); k.taper('#2b2f3a', 0.05, 0.08, 0.14, [x < 0 ? 0.16 : -0.16, 0.75, 0.05], [0, 0, x < 0 ? -1.2 : 1.2]); }, [x, 0.08, 0]);
      phone(-1.3); phone(1.3);
      const a = sage(k, { coat: '#3a4258', lower: '#2b3040', tache: true, scale: 0.72 }, [-1.85, 0.08, 0.1], 0.6);
      const b = sage(k, { coat: '#5a3a2a', lower: '#2b3040', kurta: false, scale: 0.72 }, [1.85, 0.08, 0.1], -0.6);
      a.arms(0.3, 0.2); b.arms(0.2, 1.7); b.mood(0.8);
      const wire = k.tube(glow('#ffd24a'), [[-1.25, 0.5, 0], [0, 0.5, 0], [1.25, 0.5, 0]], 0.022);
      const rings = [0, 1, 2].map(() => k.ring(glow('#9dffcb', 0.7), 0.1, 0.012, [0, 0, 0], [0, Math.PI / 2, 0]));
      const rings2 = [0, 1, 2].map(() => k.ring(glow('#9dffcb', 0.7), 0.1, 0.012, [0, 0, 0], [0, Math.PI / 2, 0]));
      return (p, t) => {
        const f = lerp(2, 9, p), pts: [number, number, number][] = [];
        for (let i = 0; i <= 40; i++) { const x = -1.25 + i * 2.5 / 40; pts.push([x, 0.95 + Math.sin(x * f - t * 8) * 0.18 * Math.min(1, Math.min(i, 40 - i) / 4), 0]); }
        k.bend(wire, pts, 0.022);
        rings.forEach((r, i) => { const u = (t * (0.6 + p) + i / 3) % 1; r.position.set(-1.62 + u * 0.3, 1.13, 0.1); r.scale.setScalar(0.5 + u * 2); });
        rings2.forEach((r, i) => { const u = (t * (0.6 + p) + i / 3) % 1; r.position.set(1.47 + u * 0.3, 1.13, 0.1); r.scale.setScalar(0.5 + u * 2); });
        a.head.rotation.z = Math.sin(t * f) * 0.03;
      };
    },
  },

  'উড়োজাহাজ': {
    ctl: 'বাতাসে কত বেগে ছুটছে', ends: ['ধীরে', 'দ্রুত'], start: 0.1,
    say: (p) => p < 0.4 ? 'বেগ কম। ডানার ওপরে-নিচে চাপের পার্থক্য সামান্য, উত্তোলন ওজনের চেয়ে কম।' : p < 0.58 ? 'উত্তোলন প্রায় ওজনের সমান! আর একটু বেগ পেলেই উড়বে।' : 'বেগ বাড়তেই ডানার নিচে চাপ বেশি, ওপরে কম। উত্তোলন ওজনকে হারিয়ে দিল, উড়োজাহাজ আকাশে!',
    goals: [
      { ask: 'উত্তোলন আর ওজন প্রায় সমান: ঠিক ওড়ার আগের মুহূর্ত খোঁজো।', at: [0.42, 0.57], yes: 'উত্তোলন ওজনের সমান হলে উড়োজাহাজ মাটিতে আর চাপ দেয় না।' },
      { ask: 'উড়োজাহাজটাকে মাটি ছেড়ে ওঠাও।', at: [0.62, 1], yes: 'বেগ দ্বিগুণ হলে উত্তোলন প্রায় চার গুণ। তাই বেগ পেলেই ডানা ভার তুলতে পারে।' },
    ],
    build(k) {
      k.box('#d9c08e', 4.4, 0.08, 1.8, [0, 0.04, 0]);
      const plane = k.group(() => { k.model('wrightFlyer1903', 3.3, [0, 0, 0]); });
      const lift = k.arrow('#57e4a0', [0, 1, 0], [0, 0, 0.9], 0.07), wt = k.arrow('#ff7a5c', [0, -1, 0], [0, 0, 0.9], 0.07);
      const air = k.swarm('#e6f7ff', 48, 0.035, 'ball', { transparent: true, opacity: 0.8 });
      const man = sage(k, { coat: '#4a4a52', lower: '#2b2f3a', kurta: false, scale: 0.62 }, [1.95, 0.08, 0.5], -0.7);
      man.arms(0.2, 1.6);
      let y = 0;
      return (p, t, dt) => {
        const L = (p / 0.55) ** 2, want = L > 1.05 ? Math.min(1.1, (L - 1.05) * 0.8) : 0;
        y = dt ? y + (want - y) * Math.min(1, dt * 2) : want;
        plane.position.set(0, 0.08 + y + (y > 0.02 ? Math.sin(t * 2) * 0.03 : 0), 0); plane.rotation.z = y > 0.02 ? 0.05 : 0;
        lift.position.set(-0.1, plane.position.y + 0.75, 0.9); lift.set(0.15 + Math.min(1.6, L * 0.75)); wt.position.set(0.1, plane.position.y + 0.55, 0.9); wt.set(0.75);
        for (let i = 0; i < 48; i++) { const u = (t * (0.3 + p * 1.6) + (i % 12) / 12) % 1, row = Math.floor(i / 12), x = 2 - u * 4, over = row < 2, yy = plane.position.y + (over ? 0.95 + row * 0.18 : 0.15 + (row - 2) * 0.12) + (Math.abs(x) < 1 ? (over ? 0.12 : -0.03) * Math.cos(x * 1.6) : 0); air.put(i, x, yy, 0.2 - row * 0.1, p > 0.03 ? 1 : 0); } air.done();
        man.head.rotation.y = y > 0.1 ? -0.3 : 0;
      };
    },
  },

  'টিকা': {
    ctl: 'জীবাণু ঢোকার পর কত দিন', ends: ['প্রথম দিন', 'দুই সপ্তাহ'], start: 0,
    say: (p) => { const d = p * 14; return d < 2 ? 'একই জীবাণু দুজনের শরীরে ঢুকল। ডানের জনের শরীর টিকার কারণে জীবাণুটাকে আগেই চেনে!' : d < 9 ? 'টিকা ছাড়া শরীরে জীবাণু বাড়ছে, অসুখ হলো। টিকা নেওয়া শরীর চিনে ফেলে দ্রুত জীবাণু সরিয়ে দিল।' : 'টিকা ছাড়া শরীরও শেষে জিতল, তবে অনেক কষ্টের পর। টিকা শরীরকে আগেভাগে লড়তে শিখিয়ে রাখে।'; },
    goals: [
      { ask: 'টিকা ছাড়া বাচ্চাটা যখন সবচেয়ে অসুস্থ, সেই দিনে যাও।', at: [0.36, 0.57], yes: 'শরীর অচেনা জীবাণুকে চিনতে কয়েক দিন নেয়। ততদিনে জীবাণু অনেক বেড়ে যায়।' },
      { ask: 'দুজনেই আবার সুস্থ, এমন দিন খোঁজো।', at: [0.9, 1], yes: 'দুজনেই সেরে উঠল, কিন্তু টিকা নেওয়া জন একদিনও কষ্ট পায়নি।' },
    ],
    build(k) {
      k.box('#6d7b93', 4.2, 0.08, 1.2, [0, 0.04, 0]);
      const kids = [-1.05, 1.05].map((x, i) => { const g = k.person({ shirt: i ? '#3f8fd0' : '#e5a03a' }, [x, 0.08, 0.2]); g.scale.setScalar(0.85); return g; });
      const views = [-1.05, 1.05].map((x) => viewCircle(k, 0.72, [x, 2.2, 0], '#3a1820'));
      const germs = views.map((v) => { const s = k.swarm('#ff5a5a', 30, 0.06, 'ball', { roughness: 0.4 }); v.add(s.mesh); s.mesh.position.z = 0.03; return s; });
      const guards = views.map((v) => { const s = k.swarm('#6ab8ff', 24, 0.045, 'box', { emissive: '#2a6ad8', emissiveIntensity: 0.5 }); v.add(s.mesh); s.mesh.position.z = 0.05; return s; });
      k.text('টিকা নেয়নি', 0.24, [-1.05, 3.1, 0], '#ffd9a0'); k.text('টিকা নিয়েছে', 0.24, [1.05, 3.1, 0], '#b6f0c8');
      const vial = k.group(() => { k.rod(glass('#e8f4ff', 0.6), 0.07, 0.2, [0, 0.1, 0]); k.rod('#3f8fd0', 0.075, 0.06, [0, 0.23, 0]); }, [1.65, 0.08, 0.3]);
      void vial;
      const day = k.text('', 0.28, [0, 1.3, 0.5]);
      const GL = (d: number) => d < 5.5 ? Math.min(30, 3 * 2 ** (d / 1.5)) : 30 * Math.exp(-(d - 5.5) / 1.8);
      const DL = (d: number) => 24 * ramp(d, 3.5, 8.5);
      const GR = (d: number) => 3 * Math.exp(-d / 0.7);
      const DR = (d: number) => 8 + 16 * ramp(d, 0, 1.5) * (1 - 0.5 * ramp(d, 6, 12));
      return (p, t) => {
        const d = p * 14, G = [GL(d), GR(d)], D = [DL(d), DR(d)];
        [0, 1].forEach((s) => {
          for (let i = 0; i < 30; i++) { const a = i * 2.399 + t * 0.3, r = 0.58 * Math.sqrt((i + 0.5) / 30); germs[s]!.put(i, Math.cos(a) * r, Math.sin(a) * r, 0, i < G[s]! ? 1 + Math.sin(t * 4 + i) * 0.1 : 0); }
          for (let i = 0; i < 24; i++) { const a = -i * 2.1 - t * 0.5, r = 0.52 * Math.sqrt((i + 0.5) / 24); guards[s]!.put(i, Math.cos(a) * r, Math.sin(a) * r, 0, i < D[s]! ? 1 : 0); }
          germs[s]!.done(); guards[s]!.done();
        });
        const sick = clamp(GL(d) / 18); kids[0]!.mood(1 - 2 * sick); kids[0]!.arms(sick > 0.6 ? 0.1 : 0.3); kids[0]!.position.y = 0.08; kids[0]!.rotation.z = sick * 0.08;
        kids[1]!.mood(0.9); kids[1]!.arms(1.6, 0.3);
        day.set(`${num(Math.round(d))} দিন`);
      };
    },
  },

  'পেনিসিলিন': {
    ctl: 'কত দিন পেরোল', ends: ['প্রথম দিন', 'এক সপ্তাহ'], start: 0, eye: 40,
    say: (p) => { const d = p * 7; return d < 1.2 ? 'প্লেটে ব্যাকটেরিয়ার কলোনি বাড়ছে। এক কোণে ভুল করে একটা ছত্রাক এসে পড়েছে।' : d < 4 ? 'ছত্রাক বড় হচ্ছে, আর তার চারপাশের ব্যাকটেরিয়া মরে যাচ্ছে!' : 'ছত্রাক ঘিরে ফাঁকা বৃত্ত। ছত্রাকের তৈরি একটা রাসায়নিক ব্যাকটেরিয়া মারছে: এটাই পেনিসিলিন।'; },
    goals: [
      { ask: 'ছত্রাকের চারপাশে ফাঁকা জায়গা প্রথম কখন দেখা দিল?', at: [0.22, 0.5], yes: 'ফ্লেমিং ঠিক এটাই খেয়াল করেছিলেন। নষ্ট প্লেট ফেলে না দিয়ে প্রশ্ন করেছিলেন।' },
      { ask: 'ফাঁকা বৃত্তটা সবচেয়ে বড় করো।', at: [0.9, 1], yes: 'ছত্রাক যত বাড়ে, তত বেশি পেনিসিলিন ছড়ায়, তত দূরের ব্যাকটেরিয়াও মরে।' },
    ],
    build(k) {
      bench(k, 3.6, 1.6, 0.5, [0, 0, 0]);
      k.lathe(glass('#e8f4ff', 0.35), [[0.001, 0], [1.15, 0], [1.15, 0.12]], [-0.3, 0.5, 0]);
      k.disc('#e8d48a', 1.12, [-0.3, 0.515, 0]);
      const col = k.swarm('#f6f0d0', 70, 0.06, 'ball');
      const mould = k.group(() => { k.ball(mat('#3f8f6a', { roughness: 1 }), 0.2).scale.y = 0.35; k.ball(mat('#e9f2e6', { roughness: 1 }), 0.24).scale.y = 0.2; }, [0.25, 0.55, -0.35]);
      const zone = k.ring(glow('#9dffcb', 0.35), 1, 0.01, [0.25, 0.54, -0.35]);
      const doc = sage(k, { coat: '#f4f6fb', lower: '#3a4258', kurta: false, glasses: true, scale: 0.75 }, [1.5, 0.5, -0.2], -0.6);
      doc.arms(0.2, 1.0);
      const P = Array.from({ length: 70 }, (_, i) => { const a = i * 2.399, r = 1.05 * Math.sqrt((i + 0.5) / 70); return [-0.3 + Math.cos(a) * r, Math.sin(a) * r] as [number, number]; });
      return (p) => {
        const d = p * 7, rm = 0.15 + 0.35 * ramp(d, 0.5, 6), kill = rm + 0.55 * ramp(d, 1.2, 7);
        mould.scale.set(rm / 0.2, 1, rm / 0.2);
        zone.visible = d > 1.2; zone.scale.setScalar(kill);
        P.forEach(([x, z], i) => { const dist = Math.hypot(x - 0.25, z + 0.35), alive = dist > kill; col.put(i, x, 0.53, z, alive ? 0.6 + 0.6 * ramp(d, 0, 3) : 0); });
        col.done();
      };
    },
  },

  'কম্পিউটার': {
    ctl: 'কোন সময়ের কম্পিউটার', ends: ['১৯৪৬', 'আজ'], start: 0, steps: 4,
    say: (p) => pick(p, [
      'প্রথম দিকের এই কম্পিউটার পুরো একটা ঘর জুড়ে থাকত। ভেতরে হাজার হাজার বাতির মতো ভালভ।',
      'আশির দশকে কম্পিউটার ছোট হয়ে টেবিলে উঠে এলো, মানুষের বাড়িতেও।',
      'তারপর ল্যাপটপ: ভাঁজ করে ব্যাগে নিয়ে যাওয়া যায়, কোলে রেখে কাজ।',
      'আজ পকেটের ফোনটাও একটা কম্পিউটার। ঘর-জোড়া সেই প্রথম যন্ত্রের চেয়ে বহু গুণ শক্তিশালী!',
    ]),
    goals: [
      { ask: 'যে কম্পিউটার প্রথম মানুষের টেবিলে উঠল, সেটা খোঁজো।', at: [0.3, 0.37], yes: 'ছোট হতে হতে কম্পিউটার ঘর থেকে টেবিলে এলো।' },
      { ask: 'সবচেয়ে ছোট, অথচ সবচেয়ে শক্তিশালী কোনটা?', at: [0.95, 1], yes: 'যন্ত্রাংশ যত ছোট হয়েছে, তত বেশি ক্ষমতা এক জায়গায় ধরেছে।' },
    ],
    build(k) {
      k.box('#5b6a86', 4.4, 0.08, 1.6, [0, 0.04, -0.1]);
      const room = k.group(() => { for (let i = 0; i < 5; i++) k.box('#3a4258', 0.7, 1.9, 0.5, [-1.6 + i * 0.8, 1.03, -0.4]); });
      const lights = k.swarm('#ffb84a', 60, 0.035, 'ball', { emissive: '#ff9a20', emissiveIntensity: 1 });
      const desk = k.group(() => { k.box('#e9e4d6', 0.9, 0.65, 0.6, [0, 0.85, 0]); k.box('#2a3a2a', 0.7, 0.5, 0.02, [0, 0.88, 0.3]); k.box('#e9e4d6', 1.0, 0.22, 0.6, [0, 0.4, 0]); k.box('#d9d2c4', 0.9, 0.06, 0.3, [0, 0.11, 0.55]); }, [0, 0.08, 0]);
      const glowTxt = k.box(glow('#57e4a0'), 0.5, 0.04, 0.01, [0, 1.05, 0.32]);
      const lap = k.model('polyLaptop', 1.1, [0, 0.08, 0.1]);
      const phone = k.group(() => { k.box('#1b1f29', 0.3, 0.58, 0.04, [0, 0.4, 0]); k.box(glow('#4f8cff'), 0.26, 0.5, 0.01, [0, 0.4, 0.022]); }, [0, 0.08, 0.3]);
      const kid = k.person({ shirt: '#f0b429' }, [1.6, 0.08, 0.4], -0.5); kid.scale.setScalar(0.75);
      const power = k.bar('#57e4a0', 0.3, 1.7, [2.35, 0.08, 0.2]);
      return (p, t) => {
        const i = Math.round(p * 3); room.visible = i === 0; desk.visible = i === 1; glowTxt.visible = i === 1; lap.visible = i === 2; phone.visible = i === 3;
        for (let j = 0; j < 60; j++) { const c = j % 5, r = Math.floor(j / 5); lights.put(j, -1.85 + c * 0.8 + (r % 3) * 0.2, 0.4 + Math.floor(r / 3) * 0.33, -0.14, i === 0 && Math.sin(t * 5 + j * 1.7) > 0 ? 1 : 0); } lights.done();
        power.set([0.04, 0.25, 0.55, 1][i]!); kid.mood(0.6);
      };
    },
  },

  'ইন্টারনেট': {
    ctl: 'কোন বছর', ends: ['১৯৬৯', 'আজ'], start: 0.5, eye: 50, tap: 'একটা পথ কাটো',
    say: (p) => { const y = Math.round(1969 + p * 56); return y < 1974 ? '১৯৬৯ সালে মাত্র চারটা কম্পিউটার জুড়ে শুরু হয়েছিল গবেষকদের এক ছোট নেটওয়ার্ক।' : y < 2000 ? 'একের পর এক নেটওয়ার্ক জুড়ছে। কোনো একক কেন্দ্র নেই, সবাই সবার সঙ্গে জালের মতো জোড়া।' : 'আজ কোটি কোটি যন্ত্র জোড়া। একটা পথ কাটা পড়লেও তথ্য অন্য পথ ঘুরে পৌঁছে যায়।'; },
    goals: [
      { ask: 'নেটওয়ার্কে যখন মাত্র চারটা কম্পিউটার, সেখানে যাও।', at: [0, 0.06], yes: 'এত ছোট শুরু থেকেই আজকের ইন্টারনেট।' },
      { ask: 'আজকের বিশাল জালটা দেখো।', at: [0.95, 1], yes: 'হাজার হাজার আলাদা নেটওয়ার্ক জুড়ে একটা জাল। কেউ একা এর মালিক নয়।' },
    ],
    build(k) {
      k.box(mat('#14304a', { roughness: 0.8 }), 4.4, 0.05, 3.0, [0, 0, 0]);
      const N = 60, pos: [number, number][] = [];
      for (let i = 0; i < N; i++) { const a = i * 2.399, r = 1.35 * Math.sqrt((i + 0.6) / N); pos.push([Math.cos(a) * r * 1.4, Math.sin(a) * r]); }
      const links: [number, number][] = [];
      for (let i = 1; i < N; i++) { const near = pos.slice(0, i).map((q, j) => [Math.hypot(q[0] - pos[i]![0], q[1] - pos[i]![1]), j] as [number, number]).sort((a, b) => a[0] - b[0]); links.push([near[0]![1], i]); if (near[1] && i > 3) links.push([near[1][1], i]); }
      links.push([0, 3]);
      const nodes = k.swarm('#ffd24a', N, 0.07, 'ball', { emissive: '#ffb000', emissiveIntensity: 0.6 });
      const lines = k.swarm('#57e4d0', links.length, 0.5, 'box');
      const packs = k.swarm('#ffffff', 40, 0.035, 'ball', { emissive: '#ffffff', emissiveIntensity: 1 });
      const cut = k.ball(glow('#ff5a5a'), 0.08);
      const year = k.text('', 0.32, [0, 0.5, -1.7]);
      const m4 = new Matrix4(), q = new Quaternion(), v = new Vector3(), sc = new Vector3(), up = new Vector3(1, 0, 0), dir = new Vector3();
      let broken = -1;
      return {
        update(p, t) {
          const y = Math.round(1969 + p * 56), n = Math.max(4, Math.round(4 + (N - 4) * Math.pow(p, 1.4)));
          pos.forEach(([x, z], i) => nodes.put(i, x, 0.08, z, i < n ? 1 : 0)); nodes.done();
          links.forEach(([a, b], i) => {
            const show = a < n && b < n && i !== broken, A = pos[a]!, B = pos[b]!;
            dir.set(B[0] - A[0], 0, B[1] - A[1]); const L = dir.length(); dir.normalize(); q.setFromUnitVectors(up, dir);
            m4.compose(show ? v.set((A[0] + B[0]) / 2, 0.06, (A[1] + B[1]) / 2) : v.set(0, 0, 0), q, sc.set(show ? L : 0.0001, show ? 0.025 : 0.0001, show ? 0.025 : 0.0001)); lines.mesh.setMatrixAt(i, m4);
          });
          lines.done();
          for (let j = 0; j < 40; j++) { const li = (j * 7) % links.length, [a, b] = links[li]!, show = a < n && b < n && li !== broken, u = (t * 0.5 + j * 0.37) % 1; packs.put(j, show ? lerp(pos[a]![0], pos[b]![0], u) : 0, 0.1, show ? lerp(pos[a]![1], pos[b]![1], u) : 0, show ? 1 : 0); } packs.done();
          cut.visible = broken >= 0 && links[broken]![1] < n; if (broken >= 0) { const [a, b] = links[broken]!; cut.position.set((pos[a]![0] + pos[b]![0]) / 2, 0.1, (pos[a]![1] + pos[b]![1]) / 2); }
          year.set(y >= 2024 ? 'আজ' : `${bnYear(y)} সাল`);
        },
        poke() { broken = 1 + Math.floor(Math.random() * 8); },
      };
    },
  },
};

const bnYear = (y: number) => num(y);
export default scenes;
