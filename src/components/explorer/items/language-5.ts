/** ছড়া, কবিতা ও গল্প: each rhyme, poet and tale acted out as the slider moves. */
import { type CategoryScenes, type Kit, type V3, type Group, clamp, lerp, ramp, mat, glow, mixc, TAU, num } from './kit';
import { pawn, bubble, boat, moon, tree, rain, slab, house, bird, cloud } from './language-parts';

const at = (p: number, n: number) => Math.round(clamp(p) * (n - 1));

function fox(k: Kit, pos: V3, s = 1): Group {
  return k.group((g) => {
    k.ball('#e0782a', 0.3, [0, 0.42, 0]).scale.set(1.4, 0.8, 0.8);
    for (const x of [-0.25, 0.25]) for (const z of [-0.12, 0.12]) k.rod('#3a2414', 0.04, 0.32, [x, 0.16, z]);
    k.ball('#e0782a', 0.2, [0.45, 0.65, 0]); k.cone('#e0782a', 0.1, 0.28, [0.68, 0.6, 0], [0, 0, -Math.PI / 2]); k.ball('#1b1b22', 0.03, [0.82, 0.6, 0]);
    for (const z of [-0.09, 0.09]) k.cone('#e0782a', 0.06, 0.16, [0.42, 0.86, z]);
    k.ball('#f4efe6', 0.13, [-0.62, 0.5, 0]).scale.set(1.7, 0.8, 0.8); k.ball('#e0782a', 0.16, [-0.45, 0.5, 0]).scale.set(1.6, 0.8, 0.8);
    for (const z of [-0.07, 0.07]) k.ball('#111', 0.025, [0.58, 0.7, z]);
    g.scale.setScalar(s);
  }, pos);
}
function croc(k: Kit, pos: V3, s = 1): Group {
  return k.group((g) => {
    k.ball('#4c7a3a', 0.3, [0, 0.25, 0]).scale.set(2.2, 0.6, 0.9);
    k.box('#4c7a3a', 0.75, 0.16, 0.36, [0.85, 0.22, 0]); k.box('#3f6a30', 0.7, 0.1, 0.32, [0.85, 0.1, 0]);
    k.taper('#4c7a3a', 0.02, 0.16, 0.9, [-0.95, 0.2, 0], [0, 0, Math.PI / 2]);
    for (const x of [-0.35, 0.35]) for (const z of [-0.25, 0.25]) k.box('#3f6a30', 0.1, 0.18, 0.1, [x, 0.09, z]);
    for (const z of [-0.12, 0.12]) { k.ball('#e8e2a0', 0.06, [0.55, 0.36, z]); k.ball('#111', 0.03, [0.58, 0.38, z]); }
    for (let i = 0; i < 6; i++) k.cone('#3a5a2a', 0.04, 0.08, [-0.5 + i * 0.2, 0.43, 0]);
    g.scale.setScalar(s);
  }, pos);
}

const scenes: CategoryScenes = {
  'আয় আয় চাঁদ মামা': {
    ctl: 'চাঁদ কতটা উঠেছে', ends: ['দিগন্তে', 'মাথার ওপরে'], start: 0.35,
    say: (p) => p < 0.3 ? 'সন্ধ্যা নামল। মা খোকাকে কোলে নিয়ে ডাকছেন: আয় আয় চাঁদ মামা!'
      : p < 0.85 ? 'চাঁদ মামা উঠছে... চাঁদকে মামা ডেকে আপন করে নেওয়া, এটাই ছড়ার মজা।'
      : 'চাঁদ মামা মাথার ওপরে, টিপ দিয়ে গেল খোকার কপালে!',
    goals: [
      { ask: 'চাঁদ মামাকে মাথার ওপরে তুলে খোকাকে টিপ দেওয়াও।', at: [0.86, 1], yes: 'চাঁদের কপালে চাঁদ টিপ দিয়ে যা!' },
      { ask: 'চাঁদকে আবার দিগন্তে নামিয়ে দাও।', at: [0, 0.15], yes: 'সন্ধ্যায় চাঁদ ওঠে দিগন্ত থেকে।' },
    ],
    build(k) {
      const skyM = mat('#2a3a6a', { roughness: 1 }); k.nofit(k.box(skyM, 4.6, 3.4, 0.05, [0, 1.6, -1.0]));
      slab(k, 4.0, 1.8, '#4a5a4a');
      const stars = k.swarm('#ffffff', 30, 0.025, 'ball', { emissive: '#ffffff', emissiveIntensity: 1 });
      for (let i = 0; i < 30; i++) stars.put(i, ((i * 0.618) % 1 - 0.5) * 4.2, 1.2 + ((i * 0.37) % 1) * 1.9, -0.95); stars.done();
      house(k, [-1.4, 0, -0.5], '#d9c49a', '#8c4a33', 0.9);
      const ma = pawn(k, { shirt: '#c2185b', long: true, dress: true }, [0.2, 0, 0.3]); ma.scale.setScalar(1.3); ma.arms(0.9, 0.9);
      const baby = pawn(k, { shirt: '#ffd35a', scale: 0.55 }, [0.55, 0.75, 0.55]); baby.arms(1.6, 0.2);
      const m = moon(k, [0, 0, -0.8], 0.4);
      const tip = k.ball(glow('#fff4c4'), 0.05, [0, 0, 0]);
      const dot = k.ball(mat('#e5484d', { emissive: '#ff6060', emissiveIntensity: 0.4 }), 0.03, [0.55, 1.33, 0.83]);
      return (p, t) => {
        const y = lerp(0.2, 2.9, p), x = lerp(1.8, 0.9, p); m.position.set(x, y, -0.8);
        skyM.color.copy(mixc('#3a4a7a', '#141b3a', p));
        const give = ramp(p, 0.85, 1), u = (t * 0.6) % 1;
        tip.visible = give > 0 && u < 0.8; tip.position.set(lerp(x, 0.55, u), lerp(y, 1.33, u), lerp(-0.6, 0.83, u));
        dot.visible = give > 0.5; baby.mood(give > 0.5 ? 1 : 0.4);
        ma.head.rotation.z = Math.sin(t * 1.5) * 0.08; baby.position.y = 0.75 + Math.sin(t * 2) * 0.02; dot.position.y = 1.33 + Math.sin(t * 2) * 0.02;
      };
    },
  },

  'বৃষ্টি পড়ে টাপুর টুপুর': {
    ctl: 'কত জোরে বৃষ্টি', ends: ['থেমে আছে', 'মুষলধারে'], start: 0.35,
    say: (p) => p < 0.12 ? 'আকাশে মেঘ, কিন্তু বৃষ্টি নেই। নদী শান্ত।'
      : p < 0.75 ? 'বৃষ্টি পড়ে টাপুর টুপুর! টাপুর টুপুর শব্দটাই যেন বৃষ্টির আওয়াজ।'
      : 'এত বৃষ্টি যে নদেয় এল বান! পানি উপচে উঠছে, নৌকাও উঠে আসছে।',
    goals: [
      { ask: 'এত বৃষ্টি নামাও যে নদেয় বান আসে।', at: [0.78, 1], yes: 'নদেয় এল বান: বৃষ্টিতে নদী ফুলে ওঠে।' },
      { ask: 'বৃষ্টি থামিয়ে দাও।', at: [0, 0.1], yes: 'বৃষ্টি থামলে টাপুর টুপুরও থামে।' },
    ],
    build(k) {
      k.box('#6b8f3a', 4.0, 0.7, 0.6, [0, 0.35, -0.95]); k.box('#6b8f3a', 4.0, 0.12, 0.6, [0, 0.06, 0.95]);
      k.box('#5a4a3a', 4.0, 0.05, 1.4, [0, 0.0, 0]);
      const water = mat('#3b82c4', { roughness: 0.2, transparent: true, opacity: 0.9 }); const w = k.box(water, 4.0, 1, 1.32, [0, 0, 0]);
      const b = boat(k, [0, 0, 0], 0.8);
      const c1 = cloud(k, [-0.8, 2.5, -0.2], 1.2, '#9aa4b5'), c2 = cloud(k, [0.9, 2.6, 0], 1.1, '#9aa4b5');
      const drops = rain(k, 70, -1.8, 1.8, 2.3, 0.2, -1, 1);
      tree(k, [-1.5, 0.7, -0.95], 0.8); house(k, [1.4, 0.7, -0.95], '#e8d2a6', '#8c4a33', 0.6);
      const word = bubble(k, 'টাপুর টুপুর', 0.32, [0, 3.2, 0]);
      return (p, t) => {
        drops(p, t); word.visible = p > 0.12;
        const lvl = lerp(0.2, 0.82, ramp(p, 0.3, 1)); w.scale.y = lvl; w.position.y = lvl / 2;
        b.position.set(Math.sin(t * 0.5) * 0.6, lvl, 0); b.rotation.z = Math.sin(t * 2) * 0.05 * (1 + p * 2);
        water.color.copy(mixc('#3b82c4', '#7a6a4a', ramp(p, 0.7, 1)));
        c1.scale.setScalar(lerp(1, 1.3, p)); c2.scale.setScalar(lerp(1, 1.3, p));
      };
    },
  },

  'আতা গাছে তোতা পাখি': {
    ctl: 'তোতা কোথায় বসবে', ends: ['আতা গাছে', 'ডালিম গাছে'], start: 0.5,
    say: (p) => p < 0.18 ? 'আতা গাছে তোতা পাখি! সবুজ তোতা বসেছে সবুজ আতার পাশে।'
      : p < 0.82 ? 'তোতা উড়ছে... কোন গাছে বসবে?'
      : 'ডালিম গাছে মৌ! এখানে মৌমাছির চাক, তোতার জায়গা নেই।',
    goals: [
      { ask: 'ছড়া মিলিয়ে তোতাকে ঠিক গাছে বসাও।', at: [0, 0.16], yes: 'আতা গাছে তোতা পাখি।' },
      { ask: 'ডালিম গাছে কী আছে? তোতাকে সেখানে নিয়ে দেখো।', at: [0.84, 1], yes: 'ডালিম গাছে মৌ: মৌমাছির চাক।' },
    ],
    build(k) {
      slab(k, 4.2, 1.6, '#6b8f3a');
      tree(k, [-1.3, 0, 0], 1.4, '#4f9a3a'); tree(k, [1.3, 0, 0], 1.4, '#3f8a4a');
      for (const [x, y, z] of [[-1.6, 1.5, 0.45], [-1.0, 1.35, 0.5], [-1.3, 1.9, 0.5]] as const) k.ico(mat('#9cc34a', { flatShading: true }), 0.12, [x, y, z], 1);
      for (const [x, y, z] of [[1.0, 1.45, 0.5], [1.6, 1.5, 0.45], [1.35, 1.95, 0.5]] as const) { k.ball('#c0392b', 0.12, [x, y, z]); k.cone('#8a2020', 0.04, 0.06, [x, y + 0.13, z]); }
      const hive = k.group(() => { k.lathe('#d9a628', [[0, 0.3], [0.18, 0.25], [0.24, 0.05], [0.2, -0.15], [0.1, -0.25], [0, -0.27]]); for (let i = 0; i < 4; i++) k.ring('#a87a18', 0.22 - Math.abs(i - 1.5) * 0.04, 0.015, [0, 0.15 - i * 0.12, 0]); }, [1.55, 1.05, 0.35]);
      const bees = k.swarm('#ffd35a', 8, 0.035);
      const parrot = bird(k, [0, 0, 0], '#3db24a', 1.3);
      k.ball('#e5484d', 0.04, [0, 0, 0]);
      return (p, t) => {
        const x = lerp(-1.25, 1.15, p), up = Math.sin(clamp(p) * Math.PI) * 0.9, flying = p > 0.16 && p < 0.84;
        parrot.position.set(x, 1.6 + up + (flying ? Math.sin(t * 6) * 0.05 : 0), 0.6); parrot.rotation.y = p > 0.84 ? Math.PI : 0;
        parrot.wings.forEach((w, j) => { w.rotation.x = (j ? 1 : -1) * (flying ? Math.sin(t * 16) * 0.8 : 0.05); });
        for (let i = 0; i < 8; i++) { const a = t * 3 + i * 0.8; bees.put(i, 1.55 + Math.cos(a) * (0.35 + (i % 3) * 0.1), 1.05 + Math.sin(a * 1.3) * 0.25, 0.35 + Math.sin(a) * 0.3); } bees.done();
        hive.rotation.y = Math.sin(t) * 0.1;
      };
    },
  },

  'সুকুমার রায়': {
    ctl: 'হাঁস আর সজারু কতটা মিশল', ends: ['শুধু হাঁস', 'শুধু সজারু'], start: 0,
    say: (p) => p < 0.2 ? 'এটা একটা হাঁস। এবার সুকুমার রায়ের খিচুড়ি ছড়ার মজা দেখো...'
      : p < 0.7 ? 'হাঁস আর সজারু মিশে হলো হাঁসজারু! আবোল তাবোল বইয়ে এমন অদ্ভুত প্রাণী অনেক।'
      : 'এবার পুরো সজারু, গায়ে কাঁটা। সুকুমার রায় ছিলেন সত্যজিৎ রায়ের বাবা।',
    goals: [
      { ask: 'হাঁস আর সজারু মিশিয়ে হাঁসজারু বানাও।', at: [0.3, 0.65], yes: 'হাঁসের মাথা, সজারুর কাঁটা: হাঁসজারু!' },
      { ask: 'এবার পুরো সজারু বানাও।', at: [0.85, 1], yes: 'সজারুর গা ভরা কাঁটা।' },
    ],
    build(k) {
      slab(k, 3.2, 1.6, '#7aa95c');
      const bodyM = mat('#f4f1ea'); const body = k.ball(bodyM, 0.55, [0, 0.75, 0]); body.scale.set(1.3, 0.85, 0.85);
      const duckHead = k.group(() => { k.ball('#f4f1ea', 0.3); k.box('#f08a24', 0.3, 0.08, 0.22, [0.3, -0.05, 0]); for (const z of [-0.12, 0.12]) k.ball('#111', 0.04, [0.18, 0.08, z]); }, [0.65, 1.35, 0]);
      const neck = k.rod('#f4f1ea', 0.13, 0.45, [0.6, 1.05, 0], [0, 0, -0.3]);
      const snout = k.group(() => { k.ball('#6b4a32', 0.22); k.cone('#4a3222', 0.1, 0.22, [0.25, -0.03, 0], [0, 0, -Math.PI / 2]); k.ball('#111', 0.04, [0.38, -0.03, 0]); for (const z of [-0.1, 0.1]) k.ball('#111', 0.035, [0.12, 0.08, z]); }, [0.75, 0.7, 0]);
      const feet = [-1, 1].map((z) => k.group(() => { k.rod('#f08a24', 0.03, 0.3, [0, 0.15, 0]); k.box('#f08a24', 0.18, 0.03, 0.14, [0.05, 0.01, 0]); }, [0, 0, z * 0.2]));
      const quills = Array.from({ length: 34 }, (_, i) => { const a = (i / 34) * Math.PI * 0.9 + 0.1, b = ((i * 0.618) % 1 - 0.5) * 1.5; const q = k.cone('#3a2a1e', 0.035, 0.6, [0, 0, 0]); q.position.set(-Math.cos(a) * 0.6, 0.75 + Math.sin(a) * 0.45, Math.sin(b) * 0.35); q.rotation.set(Math.sin(b) * 0.6, 0, Math.cos(a) * 1.0); return q; });
      const tag = k.text('হাঁস', 0.36, [0, 2.3, 0], '#ffffff', '#b4437e');
      return (p, t) => {
        const q = ramp(p, 0.15, 0.55), dk = 1 - ramp(p, 0.7, 0.9);
        quills.forEach((m, i) => { m.scale.setScalar(Math.max(0.001, q * (0.7 + (i % 3) * 0.2))); });
        bodyM.color.copy(mixc('#f4f1ea', '#6b4a32', ramp(p, 0.55, 0.9)));
        duckHead.visible = neck.visible = dk > 0.5; snout.visible = dk <= 0.5; feet.forEach((f) => { f.visible = dk > 0.5; });
        duckHead.rotation.z = Math.sin(t * 2) * 0.1; body.position.y = 0.75 + Math.sin(t * 3) * 0.02;
        tag.set(p < 0.2 ? 'হাঁস' : p < 0.7 ? 'হাঁসজারু' : 'সজারু');
      };
    },
  },

  'রবীন্দ্রনাথ': {
    ctl: 'কোন মাস', ends: ['বৈশাখ', 'আষাঢ়'], start: 0.6,
    say: (p) => p < 0.35 ? 'বৈশাখ মাসে তার হাঁটু জল থাকে: গরু-গাড়ি হেঁটেই নদী পার হয়।'
      : p < 0.7 ? 'জ্যৈষ্ঠ পেরোল, মেঘ জমছে, ছোট নদীর পানি বাড়ছে।'
      : 'আষাঢ়ে বাদল নামে, নদী ভরভর! রবীন্দ্রনাথের কবিতা আমাদের ছোট নদী।',
    goals: [
      { ask: 'কবিতার মতো হাঁটু জল করো: কোন মাসে?', at: [0, 0.3], yes: 'বৈশাখ মাসে তার হাঁটু জল থাকে।' },
      { ask: 'এবার নদী ভরিয়ে দাও।', at: [0.8, 1], yes: 'আষাঢ়ের বৃষ্টিতে ছোট নদী ভরে ওঠে।' },
    ],
    build(k) {
      slab(k, 4.2, 2.2, '#7aa95c');
      const bend: [number, number][] = [];
      for (let i = 0; i <= 12; i++) { const x = -2.1 + i * 0.35; bend.push([x, Math.sin(i * 0.7) * 0.35]); }
      const outline: [number, number][] = [...bend.map(([x, z]) => [x, z - 0.4] as [number, number]), ...bend.slice().reverse().map(([x, z]) => [x, z + 0.4] as [number, number])];
      k.shape('#6a5236', outline, 0.04, [0, 0.01, 0], [Math.PI / 2, 0, 0]);
      const water = mat('#4a90d0', { roughness: 0.15, transparent: true, opacity: 0.85 });
      const w = k.shape(water, outline, 1, [0, 0, 0], [Math.PI / 2, 0, 0]);
      const kid = pawn(k, { shirt: '#f0b429' }, [0, 0, 0.1]);
      const cow = k.group(() => { const c = (k as Kit); c.ball('#f2efe8', 0.3, [0, 0.45, 0]).scale.set(1.5, 0.8, 0.8); for (const x of [-0.25, 0.25]) for (const z of [-0.12, 0.12]) c.rod('#f2efe8', 0.05, 0.4, [x, 0.2, z]); c.ball('#f2efe8', 0.17, [0.5, 0.6, 0]); for (const z of [-0.08, 0.08]) c.cone('#d8c9a8', 0.025, 0.12, [0.5, 0.78, z]); }, [-1.0, 0, -0.1]);
      const b = boat(k, [0, 0, 0], 1.0);
      const drops = rain(k, 50, -2, 2, 2.4, 0, -0.8, 0.8);
      const c1 = cloud(k, [0, 2.6, -0.4], 1.3, '#8d97a8');
      const month = k.tile('বৈশাখ', 1.3, 0.5, [-1.4, 2.6, 0], '#fdf6e3', '#1d2433', 0.1);
      return (p, t) => {
        month.set(p < 0.35 ? 'বৈশাখ' : p < 0.7 ? 'জ্যৈষ্ঠ' : 'আষাঢ়');
        const lvl = lerp(0.12, 0.5, ramp(p, 0.25, 0.85));
        w.scale.z = lvl; w.position.y = 0.0;
        w.position.y = lvl; w.scale.z = lvl;
        const deep = p > 0.55; kid.position.set(deep ? 0.3 : 0, 0, deep ? 1.0 : 0.05); kid.mood(1);
        cow.visible = !deep; cow.position.x = -1.0 + ((t * 0.15) % 1) * 2.0;
        b.visible = deep; const bx = Math.sin(t * 0.4) * 1.2; b.position.set(bx, lvl, Math.sin(((bx + 2.1) / 0.35) * 0.7) * 0.35); b.rotation.z = Math.sin(t * 2) * 0.05;
        drops(ramp(p, 0.55, 1), t); c1.visible = p > 0.35; c1.scale.setScalar(lerp(0.8, 1.4, p));
      };
    },
  },

  'নজরুল': {
    ctl: 'কাঠবিড়ালি কটা পেয়ারা খেল', ends: ['একটাও না', 'সবগুলো'], start: 0,
    say: (p) => { const n = Math.round(p * 5); return n === 0 ? 'জাতীয় কবি নজরুলের কবিতা খুকী ও কাঠবিড়ালি: গাছে পাঁচটা পেয়ারা।' : n < 5 ? `কাঠবিড়ালি ${num(n)}টা পেয়ারা খেয়ে ফেলল! খুকী বলছে, আমাকেও দাও না!` : 'সবগুলো শেষ! খুকী রাগ করেছে। নজরুল লিখেছেন বিদ্রোহী কবিতাও, আবার ছোটদের এমন মজার কবিতা।'; },
    goals: [
      { ask: 'খুকীর জন্য অন্তত দুটো পেয়ারা রেখে দাও।', at: [0.1, 0.62], yes: 'ভাগ করে খেলে সবাই খুশি।' },
      { ask: 'কাঠবিড়ালিকে সব খেতে দাও। খুকীর মুখ কেমন হলো?', at: [0.92, 1], yes: 'খুকী রেগে গেছে: কবিতাতেও সে কাঠবিড়ালিকে বকে দেয়!' },
    ],
    build(k) {
      slab(k, 3.6, 1.6, '#7aa95c');
      tree(k, [0.6, 0, -0.2], 1.8, '#4f9a3a');
      const G = [[0.15, 1.8, 0.55], [0.6, 1.6, 0.75], [1.05, 1.85, 0.55], [0.4, 2.25, 0.6], [0.85, 2.3, 0.55]].map((q) => k.ball('#9cc34a', 0.13, q as V3));
      const sq = k.group(() => { k.ball('#a0623a', 0.18).scale.set(1.3, 0.9, 0.9); k.ball('#a0623a', 0.12, [0.2, 0.12, 0]); for (const z of [-0.05, 0.05]) k.cone('#a0623a', 0.03, 0.08, [0.2, 0.25, z]); k.ball('#111', 0.02, [0.3, 0.15, 0.06]); k.tube('#b8784a', [[-0.2, 0, 0], [-0.4, 0.2, 0], [-0.35, 0.45, 0], [-0.2, 0.5, 0]], 0.08); k.box('#f4efe6', 0.25, 0.03, 0.03, [0, 0, 0.17]); }, [0.6, 1.4, 0.75]);
      const girl = pawn(k, { shirt: '#e5484d', long: true, dress: true }, [-1.1, 0, 0.4], 0.6); girl.scale.setScalar(1.1);
      const ask = bubble(k, 'আমাকেও দাও!', 0.28, [-1.1, 1.75, 0.4]);
      return (p, t) => {
        const n = Math.round(p * 5);
        G.forEach((g, i) => { g.visible = i >= n; });
        const target = G[Math.min(4, n)]!.position; sq.position.set(lerp(sq.position.x, n < 5 ? target.x : 0.6, 0.2), n < 5 ? target.y - 0.2 : 1.3, 0.8); sq.rotation.z = Math.sin(t * 8) * 0.08;
        girl.mood(n === 0 ? 0.8 : n < 5 ? -0.2 : -0.9); girl.arms(n === 5 ? 0.3 : 1.2, n === 5 ? 0.3 : 0.4); ask.visible = n > 0; ask.set(n === 5 ? 'সব খেয়ে ফেললে!' : 'আমাকেও দাও!');
      };
    },
  },

  'লোককাহিনি': {
    ctl: 'কোন বছরের ফসল', ends: ['চুক্তি', 'ধানের বছর'], start: 0, steps: 3,
    say: (p) => ['শিয়াল আর কুমির একসঙ্গে চাষ করবে। শক্তিশালী কুমির বলল: আমি নেব আগা!', 'আলুর বছর: কুমির নিল আগা, মানে শুধু পাতা। মাটির নিচের আলু পেল শিয়াল!', 'ধানের বছর: কুমির এবার নিল গোড়া, মানে খড়-শিকড়। ওপরের ধান পেল শিয়াল! বুদ্ধির জয়।'][at(p, 3)]!,
    goals: [
      { ask: 'আলুর বছরে কুমিরকে আগা দাও। আসল ফসল কে পেল?', at: [0.45, 0.55], yes: 'আলু থাকে মাটির নিচে, তাই শিয়াল জিতল।' },
      { ask: 'এবার ধানের বছর: কুমির গোড়া চাইল। কে জিতল?', at: [0.95, 1], yes: 'ধান থাকে ওপরে: চালাক শিয়াল আবার জিতল।' },
    ],
    build(k) {
      k.box('#7a5233', 2.0, 0.2, 1.4, [0, 0.1, 0]);
      const plants = Array.from({ length: 6 }, (_, i) => k.group(() => { k.rod('#4c8a3a', 0.02, 0.4, [0, 0.2, 0]); k.ball('#5aa04a', 0.12, [0, 0.42, 0]).scale.set(1.4, 0.6, 1.4); }, [-0.7 + (i % 3) * 0.7, 0.2, -0.3 + Math.floor(i / 3) * 0.6]));
      const paddy = Array.from({ length: 6 }, (_, i) => k.group(() => { for (let j = 0; j < 4; j++) k.rod('#c9b04a', 0.012, 0.7, [Math.cos(j * 1.6) * 0.05, 0.35, Math.sin(j * 1.6) * 0.05], [Math.sin(j) * 0.2, 0, Math.cos(j) * 0.2]); k.ball('#e3c35a', 0.06, [0.08, 0.72, 0]).scale.set(0.6, 1.8, 0.6); }, [-0.7 + (i % 3) * 0.7, 0.2, -0.3 + Math.floor(i / 3) * 0.6]));
      const potPile = k.group(() => { for (let i = 0; i < 6; i++) k.ball('#b9895a', 0.12, [Math.cos(i) * 0.18, 0.1 + (i > 3 ? 0.12 : 0), Math.sin(i) * 0.18]).scale.set(1.3, 0.85, 1); }, [1.7, 0, 0.3]);
      const leafPile = k.group(() => { for (let i = 0; i < 5; i++) k.ball('#5aa04a', 0.14, [Math.cos(i * 1.3) * 0.2, 0.1, Math.sin(i * 1.3) * 0.2]).scale.set(1.4, 0.5, 1.2); }, [-1.8, 0, 0.3]);
      const grainPile = k.group(() => { k.cone('#e3c35a', 0.35, 0.35, [0, 0.17, 0]); }, [1.7, 0, 0.3]);
      const strawPile = k.group(() => { for (let i = 0; i < 8; i++) k.rod('#b8a06a', 0.015, 0.6, [0, 0.05 + i * 0.02, (i - 4) * 0.04], [0, i * 0.4, Math.PI / 2]); }, [-1.8, 0, 0.3]);
      const f = fox(k, [1.7, 0, -0.5], 0.9); f.rotation.y = Math.PI;
      const c = croc(k, [-1.9, 0, -0.5], 0.8);
      const tagC = k.text('আগা', 0.3, [-1.8, 1.2, 0.3], '#ffffff', '#3f6a30'), tagF = k.text('গোড়া', 0.3, [1.7, 1.2, 0.3], '#ffffff', '#b45a1a');
      return (p, t) => {
        const i = at(p, 3);
        plants.forEach((g) => { g.visible = i === 0 || i === 1; g.position.y = i === 1 ? 0.2 + Math.abs(Math.sin(t * 2)) * 0.05 : 0.2; });
        paddy.forEach((g) => { g.visible = i === 2; g.rotation.z = Math.sin(t * 2) * 0.05; });
        potPile.visible = i === 1; leafPile.visible = i === 1; grainPile.visible = i === 2; strawPile.visible = i === 2;
        tagC.visible = tagF.visible = i > 0; tagC.set(i === 1 ? 'আগা: পাতা' : 'গোড়া: খড়'); tagF.set(i === 1 ? 'গোড়া: আলু' : 'আগা: ধান');
        f.position.y = i > 0 ? Math.abs(Math.sin(t * 5)) * 0.12 : 0; c.rotation.y = i > 0 ? Math.sin(t * 2) * 0.15 : 0;
      };
    },
  },

  'ঠাকুরমার ঝুলি': {
    ctl: 'ঝুলি কতটা খুলল', ends: ['বন্ধ', 'পুরো খোলা'], start: 0,
    say: (p) => p < 0.15 ? 'ঠাকুরমার ঝুলি বন্ধ। ভেতরে মুখে মুখে চলা রূপকথা জমা আছে।'
      : p < 0.6 ? 'ঝুলি খুলছে... বেরিয়ে এল রাজপুত্র আর পক্ষীরাজ ঘোড়া!'
      : 'রাজপ্রাসাদ, রাজপুত্র, পক্ষীরাজ: গল্পগুলো জোগাড় করে বই করেছিলেন দক্ষিণারঞ্জন মিত্র মজুমদার।',
    goals: [
      { ask: 'ঝুলি খুলে পক্ষীরাজ ঘোড়াকে বের করো।', at: [0.35, 1], yes: 'পক্ষীরাজ: ডানাওয়ালা উড়ন্ত ঘোড়া, রূপকথার চেনা চরিত্র।' },
      { ask: 'পুরো ঝুলি খুলে রাজপ্রাসাদটাও দেখো।', at: [0.8, 1], yes: 'ঝুলি মানে গল্পের ভাণ্ডার, যা দাদি-নানির কাছে জমা থাকে।' },
    ],
    build(k) {
      slab(k, 3.8, 1.8, '#6a4a5a');
      const gm = pawn(k, { shirt: '#f4f1ea', grey: true, long: true, dress: true }, [-1.3, 0, 0], 0.5); gm.scale.setScalar(1.3); gm.arms(0.8, 0.8);
      const kids = [pawn(k, { shirt: '#3f8fd0', scale: 0.75 }, [-0.2, 0, 0.9], -2.5), pawn(k, { shirt: '#e5484d', long: true, scale: 0.75 }, [0.4, 0, 0.9], -3.6)];
      const bag = k.group(() => { k.ball('#c2185b', 0.35).scale.set(1, 0.8, 0.8); k.ring('#ffd35a', 0.15, 0.03, [0, 0.27, 0]); }, [-0.75, 0.3, 0.35]);
      const flap = k.group(() => { k.box('#a3134a', 0.4, 0.05, 0.4, [0.2, 0, 0]); }, [-0.95, 0.58, 0.35]);
      const prince = pawn(k, { shirt: '#3f5fb0' }, [0, 0, 0]); k.taper('#ffd35a', 0.13, 0.11, 0.1, [0, 0, 0]).removeFromParent();
      const crown = k.taper('#ffd35a', 0.15, 0.13, 0.12, [0, 0.2, 0]); prince.head.add(crown);
      const horse = k.group(() => {
        k.ball('#f4f1ea', 0.3, [0, 0.55, 0]).scale.set(1.6, 0.8, 0.8);
        for (const x of [-0.3, 0.3]) for (const z of [-0.12, 0.12]) k.rod('#f4f1ea', 0.04, 0.45, [x, 0.22, z]);
        k.rod('#f4f1ea', 0.09, 0.4, [0.45, 0.8, 0], [0, 0, -0.6]); k.ball('#f4f1ea', 0.13, [0.6, 0.98, 0]).scale.set(1.5, 0.8, 0.8);
        for (const z of [-1, 1]) k.shape('#9fd3ff', [[0, 0], [-0.2, 0.5], [-0.6, 0.6], [-0.45, 0.2]], 0.03, [0, 0.7, z * 0.18], [z * 0.5, 0, 0], true);
        k.tube('#c9a36a', [[-0.45, 0.6, 0], [-0.6, 0.4, 0], [-0.62, 0.2, 0]], 0.05);
      });
      const castle = k.group(() => { k.box('#e8d2a6', 0.9, 0.6, 0.4, [0, 0.3, 0]); for (const x of [-0.45, 0.45]) { k.rod('#e8d2a6', 0.14, 0.9, [x, 0.45, 0]); k.cone('#c2185b', 0.18, 0.3, [x, 1.05, 0]); } k.rod('#e8d2a6', 0.16, 1.1, [0, 0.55, 0]); k.cone('#c2185b', 0.2, 0.35, [0, 1.27, 0]); k.box('#7a4b2c', 0.2, 0.3, 0.02, [0, 0.15, 0.21]); });
      const glowB = k.ball(glow('#fff4c4', 0.5), 0.3, [-0.75, 0.7, 0.35]);
      return (p, t) => {
        const o = ramp(p, 0, 0.3); flap.rotation.z = o * 1.8; glowB.visible = p > 0.1; glowB.scale.setScalar(0.5 + o + Math.sin(t * 3) * 0.1);
        const a = ramp(p, 0.15, 0.5), b = ramp(p, 0.3, 0.65), c = ramp(p, 0.6, 1);
        prince.visible = a > 0.02; prince.scale.setScalar(Math.max(0.01, a)); prince.position.set(lerp(-0.75, 0.3, a), lerp(0.5, 0, a), lerp(0.35, 0.1, a));
        horse.visible = b > 0.02; horse.scale.setScalar(Math.max(0.01, b)); horse.position.set(lerp(-0.75, 0.9, b), lerp(0.5, 0.9 + Math.sin(t * 2) * 0.1, b), lerp(0.35, 0, b));
        castle.visible = c > 0.02; castle.scale.setScalar(Math.max(0.01, c * 1.2)); castle.position.set(lerp(-0.75, 1.2, c), lerp(0.5, 1.8, c), lerp(0.35, -0.5, c));
        kids.forEach((q) => { q.mood(lerp(0.3, 1, p)); q.arms(p > 0.5 ? 1.7 : 0.2); }); gm.head.rotation.z = Math.sin(t) * 0.1; bag.rotation.y = Math.sin(t) * 0.05;
      };
    },
  },
};

export default scenes;
