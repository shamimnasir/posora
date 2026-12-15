/** কার, ফলা ও যুক্তবর্ণ: push two letters together and watch the joined form, and its word, come alive. */
import { type CategoryScenes, type ItemScene, type Kit, type V3, type Goal, clamp, lerp, ramp, mat, glow, glass, TAU } from './kit';
import { pawn, flower, book, boat, tree, bubble } from './language-parts';

const at = (p: number, n: number) => Math.round(clamp(p) * (n - 1));

/**
 * Two letter tiles that slide together; once they touch, one tile with the
 * joined form takes their place. Returns how far it has formed, 0..1.
 */
function joiner(k: Kit, a: string, b: string, ab: string, pos: V3, o: { w?: number; col?: string; colB?: string; ink?: string; under?: boolean } = {}) {
  const w = o.w ?? 0.62, col = o.col ?? '#fdf6e3', ink = o.ink ?? '#1d2433';
  const A = k.tile(a, w, w, pos, col, ink, 0.12), B = k.tile(b, w, w, pos, o.colB ?? '#ffe1ec', ink, 0.12);
  const J = k.tile(ab, w * 1.3, w * 1.3, pos, '#ffe9a8', '#6a1a40', 0.16);
  const plus = k.text('+', 0.36, pos, '#ffffff', null);
  return (p: number, t: number) => {
    const u = ramp(p, 0, 0.62), done = p > 0.62, f = ramp(p, 0.62, 0.8);
    A.position.set(pos[0] - lerp(w * 1.15, o.under ? 0 : w * 0.42, u), pos[1] + (o.under ? lerp(0, 0.18, u) : 0), pos[2]);
    B.position.set(pos[0] + lerp(w * 1.15, o.under ? 0.05 : w * 0.42, u), pos[1] - (o.under ? lerp(0, w * 0.55, u) : 0), pos[2] + 0.02);
    B.scale.setScalar(o.under ? lerp(1, 0.55, u) : 1);
    A.visible = B.visible = !done; plus.visible = u < 0.7; plus.position.set(pos[0], pos[1], pos[2] + 0.1);
    J.visible = done; J.scale.setScalar(0.8 + f * 0.2 + Math.sin(t * 3) * 0.02 * f);
    return f;
  };
}

type Join = {
  a: string; b: string; ab: string; ctl?: string; lines: [string, string, string]; goals: Goal[];
  tile: V3; w?: number; under?: boolean; col?: string; eye?: number;
  act(k: Kit): (f: number, t: number, dt: number) => void;
};
const join = (j: Join): ItemScene => ({
  ctl: j.ctl ?? `${j.a} আর ${j.b} কতটা কাছে`, ends: ['আলাদা', 'জোড়া লাগল'], start: 0, eye: j.eye,
  say: (p) => p < 0.3 ? j.lines[0] : p <= 0.62 ? j.lines[1] : j.lines[2],
  goals: j.goals,
  build(k) {
    const go = joiner(k, j.a, j.b, j.ab, j.tile, { w: j.w, under: j.under, col: j.col });
    const act = j.act(k);
    return (p, t, dt) => act(go(p, t), t, dt);
  },
});

const KARS = [
  { s: 'া', side: 'r', syl: 'কা', word: 'কাক' }, { s: 'ি', side: 'l', syl: 'কি', word: 'কিশমিশ' }, { s: 'ী', side: 'r', syl: 'কী', word: 'কীট' },
  { s: 'ু', side: 'd', syl: 'কু', word: 'কুকুর' }, { s: 'ূ', side: 'd', syl: 'কূ', word: 'কূপ' }, { s: 'ৃ', side: 'd', syl: 'কৃ', word: 'কৃষক' },
  { s: 'ে', side: 'l', syl: 'কে', word: 'কেক' }, { s: 'ৈ', side: 'l', syl: 'কৈ', word: 'কৈ মাছ' }, { s: 'ো', side: 'b', syl: 'কো', word: 'কোকিল' }, { s: 'ৌ', side: 'b', syl: 'কৌ', word: 'কৌটা' },
];
const SIDE: Record<string, string> = { r: 'ডান পাশে', l: 'বাম পাশে', d: 'নিচে', b: 'দুই পাশে' };

const scenes: CategoryScenes = {
  'া ি ী ু ূ ৃ ে ৈ ো ৌ': {
    ctl: 'ক-এর সঙ্গে কোন কার', ends: ['আ-কার', 'ঔ-কার'], start: 0, steps: 10,
    say: (p) => { const c = KARS[at(p, 10)]!; return `কার বসে ক-এর ${SIDE[c.side]}: ক হলো ${c.syl}। যেমন ${c.word}।`; },
    goals: [
      { ask: 'কিশমিশ লিখতে ক-এর আগে কোন কার বসে?', at: [0.09, 0.13], yes: 'ি-কার লেখা হয় ক-এর আগে, কিন্তু পড়া হয় পরে: কি।' },
      { ask: 'কোকিল লিখতে কোন কার ক-এর দুই পাশে বসে?', at: [0.86, 0.91], yes: 'ো-কার ক-এর দুই পাশে বসে: কো, কোকিল।' },
    ],
    build(k) {
      k.box('#2f5240', 3.0, 1.9, 0.1, [-0.45, 1.25, -0.25]); k.box('#8c5a34', 3.15, 0.1, 0.2, [-0.45, 0.28, -0.2]);
      const base = k.tile('ক', 0.8, 0.8, [-1.15, 1.4, 0], '#fdf6e3', '#1d2433', 0.14);
      const left = k.tile('ে', 0.4, 0.8, [0, 0, 0], '#c8f0ff', '#13405a', 0.12), right = k.tile('া', 0.4, 0.8, [0, 0, 0], '#c8f0ff', '#13405a', 0.12), down = k.tile('ু', 0.8, 0.4, [0, 0, 0], '#c8f0ff', '#13405a', 0.12);
      k.text('=', 0.45, [-0.05, 1.4, 0.1], '#ffffff', null);
      const out = k.tile('কা', 0.95, 0.95, [0.6, 1.4, 0], '#ffe9a8', '#6a1a40', 0.16);
      const kid = pawn(k, { shirt: '#f0b429', long: true }, [1.6, 0, 0.3], -0.3);
      const say = bubble(k, 'কা!', 0.3, [1.6, 1.75, 0.3]);
      return (p, t) => {
        const c = KARS[at(p, 10)]!, u = ((t * 0.5) % 1), slide = ramp(u, 0, 0.4);
        left.visible = c.side === 'l' || c.side === 'b'; right.visible = c.side === 'r' || c.side === 'b'; down.visible = c.side === 'd';
        if (c.side === 'l') left.set(c.s); if (c.side === 'r') right.set(c.s); if (c.side === 'd') down.set(c.s);
        if (c.side === 'b') { left.set('ে'); right.set(c.s === 'ো' ? 'া' : 'ৗ'); }
        left.position.set(lerp(-2.1, -1.66, slide), 1.4, 0.05); right.position.set(lerp(-0.25, -0.64, slide), 1.4, 0.05); down.position.set(-1.15, lerp(0.35, 0.82, slide), 0.05);
        out.set(c.syl); out.scale.setScalar(u > 0.4 ? 1 + Math.sin((u - 0.4) * 20) * 0.04 * (1 - u) : 0.9); say.set(`${c.syl}!`);
        kid.arms(u > 0.4 ? 1.6 : 0.2, 0.2); base.rotation.y = Math.sin(t) * 0.05;
      };
    },
  },

  'র-ফলা': join({
    a: 'প', b: 'র', ab: 'প্র', under: true, tile: [-1.1, 1.5, 0], col: '#e8f7e4',
    lines: ['প আর র আলাদা দাঁড়িয়ে। পড়লে হয় প, র।', 'কাছে আসছে... র ছোট হয়ে প-এর নিচে বসবে।', 'প্র! র এখন র-ফলা, পড়া হয় প্‌র। প্রজাপতি উড়ল!'],
    goals: [{ ask: 'প আর র জুড়ে প্রজাপতির প্র বানাও।', at: [0.66, 1], yes: 'র ছোট হয়ে নিচে বসলে হয় র-ফলা: প্র।' }, { ask: 'এবার আবার ভেঙে দাও: প্র কোন দুটো বর্ণ?', at: [0, 0.28], yes: 'প্র = প + র।' }],
    act(k) {
      flower(k, [0.9, 0, 0], '#ff9ec4', 1.8); k.tile('প্রজাপতি', 1.4, 0.5, [-1.1, 0.4, 0], '#fdf6e3', '#1d2433', 0.1);
      const wings: { rotation: { y: number } }[] = [];
      const fly = k.group(() => { k.rod('#2b2440', 0.03, 0.4, [0, 0, 0], [0, 0, Math.PI / 2]); for (const s of [-1, 1]) wings.push(k.group(() => { k.shape('#ff8a3d', [[0, 0], [0.1, 0.32], [0.38, 0.38], [0.3, 0.05], [0.32, -0.25], [0.1, -0.2]], 0.02, [0, 0, 0], [0, 0, 0], true); }, [0, 0, 0])); });
      fly.scale.setScalar(1.1);
      wings.forEach((w, i) => { (w as unknown as { rotation: { y: number }; scale: { x: number } }).scale.x = i ? -1 : 1; });
      return (f, t) => {
        const r = f * 0.8; fly.position.set(0.9 + Math.cos(t * 1.3) * r, 1.12 + f * (0.4 + Math.sin(t * 2.6) * 0.3), Math.sin(t * 1.3) * r * 0.5);
        const flap = Math.sin(t * (f ? 14 : 3)) * (f ? 1.0 : 0.3); wings[0]!.rotation.y = flap; wings[1]!.rotation.y = -flap;
      };
    },
  }),

  'য-ফলা': {
    ctl: 'য-ফলা কোথায় বসেছে', ends: ['আলাদা', 'শব্দের মাঝে'], start: 0, steps: 3,
    say: (p) => ['ব আর য আলাদা। য-কে ছোট করে ব-এর পাশে জুড়লে হয় য-ফলা।', 'ব্যাগ: শব্দের শুরুতে ব্য পড়া হয় অ্যা-এর মতো, বলি ব্যাগ।', 'বিদ্যা: শব্দের মাঝে য-ফলা আগের বর্ণকে দুবার বলায়, শোনায় বিদ্দা।'][at(p, 3)]!,
    goals: [{ ask: 'স্কুলে বই নেওয়ার জিনিসটা বানাও। য-ফলা কেমন শোনায়?', at: [0.45, 0.55], yes: 'ব্যাগ: শুরুতে য-ফলা অ্যা-এর মতো শোনায়।' }, { ask: 'এবার এমন শব্দ বানাও যেখানে দ দুবার শোনায়।', at: [0.95, 1], yes: 'বিদ্যা পড়ি বিদ্দা: মাঝের য-ফলা আগের বর্ণকে দ্বিগুণ করে।' }],
    build(k) {
      const A = k.tile('ব', 0.7, 0.7, [-1.1, 1.6, 0], '#fdf6e3', '#1d2433', 0.12), B = k.tile('য', 0.7, 0.7, [-0.2, 1.6, 0], '#ffe1ec', '#1d2433', 0.12);
      const W = k.tile('ব্যাগ', 1.5, 0.7, [-0.7, 1.6, 0], '#ffe9a8', '#6a1a40', 0.14);
      const sound = bubble(k, '', 0.32, [-0.7, 2.35, 0]);
      const bag = k.group(() => { k.box('#d64550', 0.9, 1.0, 0.4, [0, 0.5, 0]); k.box('#b2333e', 0.7, 0.4, 0.1, [0, 0.35, 0.24]); k.ring('#6b2028', 0.2, 0.04, [0, 1.05, 0], [0, 0, 0], Math.PI); k.box('#ffd35a', 0.1, 0.06, 0.04, [0, 0.55, 0.3]); }, [1.2, 0, 0]);
      const stack = k.group(() => { ['#3f7fd0', '#3d8b40', '#e76f51', '#8e5ad6'].forEach((c, i) => book(k, [0, i * 0.12, 0], c, 1.3).rotation.y = i * 0.3); }, [1.2, 0, 0]);
      const kid = pawn(k, { shirt: '#3f8fd0' }, [0.4, 0, 0.4]);
      return (p, t) => {
        const i = at(p, 3); A.visible = B.visible = i === 0; W.visible = i > 0; W.set(i === 1 ? 'ব্যাগ' : 'বিদ্যা');
        sound.visible = i > 0; sound.set(i === 1 ? 'শোনায়: ব্যাগ' : 'শোনায়: বিদ্দা');
        bag.visible = i === 1; stack.visible = i === 2; bag.rotation.y = Math.sin(t) * 0.3;
        kid.arms(i ? 1 + Math.sin(t * 3) * 0.3 : 0, 0); B.position.x = -0.2 + Math.sin(t * 2) * 0.06;
      };
    },
  },

  'ব-ফলা': join({
    a: 'শ', b: 'ব', ab: 'শ্ব', under: true, tile: [-1.15, 1.6, 0], col: '#e6f0ff',
    lines: ['শ আর ব আলাদা। ব ছোট হয়ে নিচে বসলে হয় ব-ফলা।', 'ব ছোট হচ্ছে, শ-এর নিচে ঢুকছে...', 'শ্ব! বিশ্ব মানে পুরো পৃথিবী। পড়ি বিশ্‌শো: ব নিজে শোনায় না।'],
    goals: [{ ask: 'বিশ্ব শব্দের যুক্ত অক্ষরটা বানাও।', at: [0.66, 1], yes: 'শ-এর নিচে ব-ফলা: শ্ব। বিশ্ব, পৃথিবী ঘুরছে।' }, { ask: 'এবার খুলে দেখো: শ্ব-এর নিচের ছোট চিহ্নটা কোন বর্ণ?', at: [0, 0.28], yes: 'ব। ছোট হয়ে নিচে বসলে তাকে বলে ব-ফলা।' }],
    act(k) {
      k.tile('বিশ্ব', 1.2, 0.5, [-1.15, 0.5, 0], '#fdf6e3', '#1d2433', 0.1);
      k.taper('#8a6a48', 0.15, 0.35, 0.3, [0.9, 0.15, 0]); k.rod('#c9a36a', 0.03, 0.4, [0.9, 0.5, 0]);
      k.ring('#c9a36a', 0.82, 0.03, [0.9, 1.35, 0], [0, 0, 0.4], Math.PI);
      const globe = k.group(() => { k.ball('#3b82c4', 0.75); for (let i = 0; i < 9; i++) { const a = i * 2.3, b = Math.sin(i * 1.7) * 0.9; k.ball('#4caf50', 0.22 + (i % 3) * 0.06, [Math.cos(a) * Math.cos(b) * 0.68, Math.sin(b) * 0.68, Math.sin(a) * Math.cos(b) * 0.68]).scale.set(1, 0.6, 1); } }, [0.9, 1.35, 0]);
      globe.rotation.z = 0.4; const halo = k.annulus('#9fd3ff', 0.85, 0.95, [0.9, 1.35, -0.1]);
      return (f, t, dt) => { globe.rotation.y += dt * (0.2 + f * 2); halo.visible = f > 0.5; halo.scale.setScalar(1 + Math.sin(t * 3) * 0.04); };
    },
  }),

  'ম-ফলা': join({
    a: 'দ', b: 'ম', ab: 'দ্ম', under: true, tile: [-1.2, 1.7, 0], col: '#fff0f6',
    lines: ['দ আর ম আলাদা। ম ছোট হয়ে নিচে বসলে হয় ম-ফলা।', 'ম ছোট হয়ে দ-এর নিচে যাচ্ছে...', 'দ্ম! পদ্ম ফুটল। ম-ফলা আছে আত্মা শব্দেও।'],
    goals: [{ ask: 'দ আর ম জুড়ে পদ্ম ফোটাও।', at: [0.66, 1], yes: 'দ-এর নিচে ম-ফলা: দ্ম। পদ্ম!' }, { ask: 'কলিটা আবার বুজিয়ে দাও।', at: [0, 0.28], yes: 'আলাদা দ আর ম দিয়ে পদ্ম লেখা যায় না, জুড়তেই হয়।' }],
    act(k) {
      k.disc(mat('#3b7fb0', { roughness: 0.15 }), 1.5, [0.7, 0.02, 0]); k.disc('#3d8b40', 0.5, [1.5, 0.04, 0.5]);
      k.tile('পদ্ম', 1.0, 0.5, [-1.2, 0.6, 0], '#fdf6e3', '#1d2433', 0.1);
      let petals: ReturnType<typeof k.group>[] = [];
      k.group((lot) => {
        lot.scale.setScalar(2);
        k.rod('#3d8b40', 0.035, 0.6, [0, 0.3, 0]);
        petals = Array.from({ length: 10 }, (_, i) => k.group((g) => { g.rotation.y = i / 10 * TAU + (i % 2) * 0.3; k.group(() => { k.ball(i % 2 ? '#ff8fb8' : '#ffb6d0', 0.22, [0, 0.25, 0]).scale.set(0.45, 1, 0.18); }); }, [0, 0.6, 0]));
        k.ball('#ffd35a', 0.1, [0, 0.68, 0]);
      }, [0.7, -0.25, 0]);
      return (f, t) => { petals.forEach((g, i) => { (g.children[0] as { rotation: { x: number } }).rotation.x = lerp(0.12, i % 2 ? 1.0 : 0.65, f) + Math.sin(t * 2 + i) * 0.02 * f; }); };
    },
  }),

  'ক্ষ': join({
    a: 'ক', b: 'ষ', ab: 'ক্ষ', tile: [0, 2.2, 0], w: 0.55, col: '#fff5d6',
    lines: ['ক আর ষ আলাদা। দুটো জুড়লে একেবারে নতুন চেহারা পায়।', 'কাছে আসছে... জুড়লে আর চেনা যাবে না!', 'ক্ষ! শব্দের শুরুতে খ-এর মতো শোনায়: ক্ষেত। মাঝে ক্‌খ: শিক্ষা।'],
    goals: [{ ask: 'ক আর ষ জুড়ে ক্ষেতের ফসল ফলাও।', at: [0.7, 1], yes: 'ক + ষ = ক্ষ। ক্ষেত, পড়ি খেত।' }, { ask: 'ক্ষ ভেঙে আবার দুটো বর্ণ বের করো।', at: [0, 0.28], yes: 'ক্ষ = ক + ষ। দেখতে কোনোটার মতোই নয়!' }],
    act(k) {
      k.box('#7a5233', 3.4, 0.2, 1.6, [0, -0.1, 0]);
      const crops = k.swarm('#7cc142', 60, 0.06, 'drop');
      k.tile('ক্ষেত', 1.0, 0.45, [-1.3, 1.3, 0.3], '#fdf6e3', '#1d2433', 0.1);
      const farmer = pawn(k, { shirt: '#d9dbe0', lower: '#3b5a7a' }, [1.45, 0, 0.3], -0.4);
      return (f, t) => {
        for (let i = 0; i < 60; i++) { const x = -1.5 + (i % 12) * 0.25, z = -0.6 + Math.floor(i / 12) * 0.3, h = f * (0.8 + ((i * 0.37) % 1) * 0.4); crops.put(i, x, h * 0.25, z, Math.max(0.05, h) * 1.4); }
        crops.done(); farmer.mood(f > 0.5 ? 0.9 : 0); farmer.arms(f > 0.5 ? 1.8 : 0.2); farmer.position.y = f > 0.5 ? Math.abs(Math.sin(t * 5)) * 0.08 : 0;
      };
    },
  }),

  'জ্ঞ': join({
    a: 'জ', b: 'ঞ', ab: 'জ্ঞ', tile: [-1.0, 1.9, 0], col: '#efe6ff',
    lines: ['জ আর ঞ আলাদা। দেখে মনে হয় পড়ব জ-ঞ।', 'জুড়তে যাচ্ছে... কিন্তু পড়ার সময় চমক আছে!', 'জ্ঞ! জ্ঞান পড়ি গ্যাঁন: লেখা দেখে বোঝাই যায় না। তাই এটা সবচেয়ে কঠিন।'],
    goals: [{ ask: 'জ আর ঞ জুড়ে জ্ঞানের বাতি জ্বালাও।', at: [0.66, 1], yes: 'জ্ঞান, পড়ি গ্যাঁন। বাতি জ্বলল!' }, { ask: 'আবার আলাদা করো। জ্ঞ-এর ভেতরে কোন দুটো বর্ণ?', at: [0, 0.28], yes: 'জ আর ঞ। কিন্তু উচ্চারণে শোনায় গ-এর মতো।' }],
    act(k) {
      k.tile('জ্ঞান', 1.1, 0.5, [-1.0, 0.85, 0], '#fdf6e3', '#1d2433', 0.1);
      [0, 1, 2].forEach((i) => book(k, [1.0, i * 0.1, 0], ['#8e5ad6', '#3f7fd0', '#e76f51'][i], 1.6).rotation.y = i * 0.25);
      const bulbM = mat('#fff7cc', { emissive: '#ffcc33', emissiveIntensity: 0 });
      k.ball(bulbM, 0.35, [1.0, 1.15, 0]); k.taper('#9aa4b5', 0.14, 0.12, 0.25, [1.0, 0.72, 0]);
      const rays = Array.from({ length: 8 }, (_, i) => k.box(glow('#ffe14a'), 0.25, 0.05, 0.05, [1.0 + Math.cos(i / 8 * TAU) * 0.6, 1.15 + Math.sin(i / 8 * TAU) * 0.6, 0], [0, 0, i / 8 * TAU]));
      const sound = bubble(k, 'শোনায়: গ্যাঁন', 0.28, [-1.0, 0.25, 0.3]);
      return (f, t) => { bulbM.emissiveIntensity = f * 1.4; rays.forEach((r, i) => { r.visible = f > 0.5; r.scale.x = 1 + Math.sin(t * 4 + i) * 0.3; }); sound.visible = f > 0.5; };
    },
  }),

  'ঙ্গ': join({
    a: 'ঙ', b: 'গ', ab: 'ঙ্গ', under: true, tile: [-1.2, 1.7, 0], col: '#e4fbf3',
    lines: ['ঙ আর গ আলাদা। ঙ নাকি সুরে বলা, গ গলা থেকে।', 'গ ছোট হয়ে ঙ-এর নিচে যাচ্ছে...', 'ঙ্গ! সঙ্গীত বেজে উঠল। শোনায় ং আর গ মিলে: শংগিত।'],
    goals: [{ ask: 'ঙ আর গ জুড়ে সঙ্গীত বাজাও।', at: [0.66, 1], yes: 'ঙ-এর নিচে গ: ঙ্গ। সঙ্গীত, বঙ্গ, অঙ্গ।' }, { ask: 'বাজনা থামাও: আবার আলাদা করো।', at: [0, 0.28], yes: 'আলাদা থাকলে ঙ আর গ দুই জায়গায় দুই ধ্বনি।' }],
    act(k) {
      k.tile('সঙ্গীত', 1.2, 0.5, [-1.2, 0.6, 0], '#fdf6e3', '#1d2433', 0.1);
      const drum = k.group(() => { k.rod('#b5523b', 0.45, 0.7, [0, 0.35, 0], [0, 0, Math.PI / 2]); for (const x of [-0.36, 0.36]) k.rod('#f3e6c8', 0.46, 0.03, [x, 0.35, 0], [0, 0, Math.PI / 2]); for (let i = 0; i < 6; i++) k.rod('#6b2a1a', 0.01, 0.72, [0, 0.35 + Math.cos(i) * 0.44, Math.sin(i) * 0.44], [0, 0, Math.PI / 2]); }, [0.9, 0.12, 0]);
      const notes = Array.from({ length: 4 }, () => k.group(() => { k.ball('#ffe14a', 0.09).scale.set(1.2, 0.9, 0.5); k.rod('#ffe14a', 0.015, 0.3, [0.09, 0.15, 0]); }));
      return (f, t) => {
        drum.scale.setScalar(1 + (f > 0.5 ? Math.abs(Math.sin(t * 8)) * 0.04 : 0));
        notes.forEach((n, i) => { const u = (t * 0.5 + i / 4) % 1; n.visible = f > 0.5; n.position.set(0.9 + Math.sin(u * 6 + i) * 0.5, 1.0 + u * 1.4, 0); n.scale.setScalar(1.4 * (1 - u * 0.5)); });
      };
    },
  }),

  'ন্ত': join({
    a: 'ন', b: 'ত', ab: 'ন্ত', tile: [-1.25, 2.0, 0], col: '#f3ffe0',
    lines: ['ন আর ত আলাদা। শীতের গাছে পাতা নেই।', 'কাছে আসছে... ন্ত হলে বসন্ত আসবে।', 'ন্ত! বসন্ত এল, গাছে ফুল ফুটল। পড়ায় সহজ: ন-এর পরে ত।'],
    goals: [{ ask: 'ন আর ত জুড়ে বসন্ত আনো।', at: [0.66, 1], yes: 'ন + ত = ন্ত। বসন্ত, শান্ত, অন্ত।' }, { ask: 'আবার শীতের গাছে ফিরে যাও।', at: [0, 0.28], yes: 'যুক্তবর্ণ ভাঙলে বসন্তও আর লেখা যায় না!' }],
    act(k) {
      k.tile('বসন্ত', 1.1, 0.5, [-1.25, 1.1, 0], '#fdf6e3', '#1d2433', 0.1);
      k.box('#6b8f3a', 3.0, 0.12, 1.4, [0.2, -0.06, 0]);
      k.taper('#6e4a2c', 0.1, 0.18, 1.3, [0.8, 0.65, 0]);
      for (const [x, y, r] of [[0.45, 1.5, 0.5], [1.15, 1.45, 0.5], [0.8, 1.75, 0.45]] as const) k.rod('#6e4a2c', 0.045, 0.7, [lerp(0.8, x, 0.5), y - 0.15, 0], [0, 0, (0.8 - x) * 1.2 + (r - r)]);
      const leaf = mat('#7a6a55'); const crown = k.ico(leaf, 0.75, [0.8, 1.7, 0], 1);
      const blooms = k.swarm('#ff6fa0', 40, 0.07);
      const koel = k.group(() => { k.ball('#1b1b22', 0.12).scale.set(1.4, 0.9, 0.9); k.ball('#1b1b22', 0.08, [0.14, 0.07, 0]); k.ball('#e23b3b', 0.02, [0.19, 0.1, 0.05]); }, [1.5, 1.4, 0.2]);
      return (f, t) => {
        leaf.color.set(f > 0.5 ? '#4caf50' : '#7a6a55'); crown.scale.setScalar(lerp(0.8, 1, f));
        for (let i = 0; i < 40; i++) { const a = i * 2.4, b = Math.sin(i * 1.3) * 1.2; blooms.put(i, 0.8 + Math.cos(a) * Math.cos(b) * 0.78, 1.7 + Math.sin(b) * 0.72, Math.sin(a) * Math.cos(b) * 0.78, f); }
        blooms.done(); koel.visible = f > 0.5; koel.position.y = 1.4 + Math.abs(Math.sin(t * 3)) * 0.05;
      };
    },
  }),

  'স্থ': join({
    a: 'স', b: 'থ', ab: 'স্থ', tile: [-1.2, 2.1, 0], col: '#e8fbff',
    lines: ['স আর থ আলাদা। বিছানায় একজন অসুস্থ।', 'কাছে আসছে... স্থ জুড়লেই সুস্থ হবে!', 'স্থ! সুস্থ হয়ে লাফাচ্ছে। স্থান, অবস্থা শব্দেও স্থ আছে।'],
    goals: [{ ask: 'স আর থ জুড়ে ওকে সুস্থ করে তোলো।', at: [0.66, 1], yes: 'স + থ = স্থ। সুস্থ!' }, { ask: 'স্থ-এর ভেতরের দুটো বর্ণ আবার আলাদা করো।', at: [0, 0.28], yes: 'স্থ = স + থ।' }],
    act(k) {
      k.tile('সুস্থ', 1.0, 0.5, [-1.2, 1.25, 0], '#fdf6e3', '#1d2433', 0.1);
      k.box('#8c6a4a', 1.6, 0.4, 0.8, [0.7, 0.2, 0]); k.box('#ffffff', 1.5, 0.1, 0.75, [0.7, 0.44, 0]); k.box('#8c6a4a', 0.1, 0.8, 0.8, [-0.08, 0.4, 0]);
      const blanket = k.box('#7aa6d8', 1.0, 0.1, 0.78, [0.95, 0.52, 0]);
      const kid = pawn(k, { shirt: '#f0b429' }, [0.7, 0.5, 0]);
      const temp = k.group(() => { k.rod(glass('#ffffff', 0.6), 0.04, 0.4, [0, 0, 0]); k.rod('#e5484d', 0.02, 0.3, [0, -0.03, 0]); }, [0.25, 0.75, 0.2]);
      return (f, t) => {
        const up = ramp(f, 0.3, 1);
        kid.rotation.z = lerp(Math.PI / 2, 0, up); kid.position.set(lerp(1.4, 0.7, up), lerp(0.62, 0.5 + Math.abs(Math.sin(t * 4)) * 0.3 * up, up), 0);
        kid.mood(lerp(-0.6, 1, f)); kid.arms(up * 2); blanket.visible = up < 0.3; temp.visible = f < 0.5;
      };
    },
  }),

  'ষ্ট': join({
    a: 'ষ', b: 'ট', ab: 'ষ্ট', tile: [-1.2, 1.9, 0], col: '#fff0e0',
    lines: ['ষ আর ট আলাদা। থালা এখনো খালি।', 'কাছে আসছে... ষ্ট হলেই মিষ্টি আসবে!', 'ষ্ট! থালা ভরে মিষ্টি। কষ্ট, নষ্ট, স্পষ্ট শব্দেও ষ্ট আছে।'],
    goals: [{ ask: 'ষ আর ট জুড়ে থালায় মিষ্টি আনো।', at: [0.66, 1], yes: 'ষ + ট = ষ্ট। মিষ্টি!' }, { ask: 'ষ্ট কোন দুটো বর্ণে ভাঙে? ভেঙে দেখাও।', at: [0, 0.28], yes: 'ষ আর ট। দুটোই মূর্ধন্য, জিভ উল্টে বলা।' }],
    act(k) {
      k.tile('মিষ্টি', 1.0, 0.5, [-1.2, 1.05, 0], '#fdf6e3', '#1d2433', 0.1);
      k.rod('#8c5a34', 0.9, 0.5, [0.8, 0.25, 0]);
      k.lathe(mat('#c9ced8', { metalness: 0.5, roughness: 0.3 }), [[0, 0], [0.62, 0.01], [0.75, 0.08], [0.7, 0.09], [0.58, 0.04], [0, 0.04]], [0.8, 0.5, 0]);
      const sweets = Array.from({ length: 7 }, (_, i) => k.ball(i % 2 ? '#7a3b1e' : '#fff8ec', 0.13, [0.8 + Math.cos(i * 0.9) * (i ? 0.38 : 0), 0.66, Math.sin(i * 0.9) * (i ? 0.3 : 0)]));
      const kid = pawn(k, { shirt: '#e76f51', long: true }, [1.9, 0, 0], -0.6);
      return (f, t) => { sweets.forEach((s, i) => { const on = ramp(f, i / 9, i / 9 + 0.2); s.scale.setScalar(Math.max(0.001, on)); s.position.y = 0.66 + (1 - on) * 0.6; }); kid.mood(lerp(-0.3, 1, f)); kid.arms(f > 0.5 ? 1 + Math.sin(t * 4) * 0.2 : 0.1); };
    },
  }),

  'হ্ম': join({
    a: 'হ', b: 'ম', ab: 'হ্ম', tile: [-1.25, 2.0, 0], col: '#e3f1ff', eye: 26,
    lines: ['হ আর ম আলাদা। লেখায় আগে হ, তারপর ম।', 'জুড়ছে... কিন্তু উচ্চারণে একটা উল্টো চমক আছে।', 'হ্ম! ব্রহ্মপুত্র নদ বয়ে চলল। লেখায় হ আগে, কিন্তু বলি ম্‌হ: ব্রোম্‌হোপুত্রো।'],
    goals: [{ ask: 'হ আর ম জুড়ে ব্রহ্মপুত্র নদে নৌকা ভাসাও।', at: [0.66, 1], yes: 'হ্ম লেখায় হ আগে, বলায় ম আগে!' }, { ask: 'নদী থামাও: হ্ম আবার ভেঙে দাও।', at: [0, 0.28], yes: 'হ্ম = হ + ম।' }],
    act(k) {
      k.tile('ব্রহ্মপুত্র', 1.5, 0.5, [-1.25, 1.15, 0], '#fdf6e3', '#1d2433', 0.1);
      for (const z of [-0.85, 0.85]) k.box('#6b8f3a', 3.6, 0.16, 0.5, [0.3, 0.05, z]);
      const water = mat('#3b82c4', { roughness: 0.2 }); k.box(water, 3.6, 0.1, 1.2, [0.3, 0.02, 0]);
      const ripples = k.swarm('#cfe8ff', 24, 0.04, 'box');
      const b = boat(k, [0, 0.08, 0], 1.0);
      return (f, t, dt) => {
        for (let i = 0; i < 24; i++) { const u = ((t * 0.4 * f) + i / 24) % 1; ripples.put(i, -1.4 + u * 3.4, 0.08, -0.45 + ((i * 0.37) % 1) * 0.9, f > 0.05 ? 1.2 : 0); }
        ripples.done(); b.position.x = -1.2 + ((t * 0.25 * f) % 1) * 2.8 * (f > 0 ? 1 : 0); b.rotation.z = Math.sin(t * 2) * 0.04; water.color.set(f > 0.5 ? '#3b82c4' : '#6f8fa8'); void dt;
      };
    },
  }),

  'ন্ধ': join({
    a: 'ন', b: 'ধ', ab: 'ন্ধ', tile: [0, 2.35, 0], w: 0.55, col: '#fff3d6',
    lines: ['ন আর ধ দূরে দূরে। দুজন বন্ধুও দূরে দাঁড়িয়ে।', 'কাছে আসছে... দুজনও এগিয়ে আসছে।', 'ন্ধ! বন্ধু দুজন হাত ধরল। পড়ি ন-এর পরে ধ: বন্‌ধু।'],
    goals: [{ ask: 'ন আর ধ জুড়ে দুই বন্ধুকে মিলিয়ে দাও।', at: [0.66, 1], yes: 'ন + ধ = ন্ধ। বন্ধু!' }, { ask: 'এবার দুজনকে আবার দূরে পাঠাও।', at: [0, 0.28], yes: 'ন্ধ ভাঙলে ন আর ধ আলাদা হয়ে যায়।' }],
    act(k) {
      k.box('#5f8f4f', 3.6, 0.1, 1.2, [0, -0.05, 0]);
      k.tile('বন্ধু', 1.0, 0.45, [0, 1.6, 0], '#fdf6e3', '#1d2433', 0.1);
      const a = pawn(k, { shirt: '#3f8fd0' }, [-1.3, 0, 0]), b = pawn(k, { shirt: '#e76f51', long: true }, [1.3, 0, 0]);
      return (f, t) => {
        const near = ramp(f, 0, 1), walk = near < 0.99 ? Math.abs(Math.sin(t * 6)) * 0.04 : 0;
        a.position.set(lerp(-1.5, -0.25, near), walk, 0); b.position.set(lerp(1.5, 0.25, near), walk, 0);
        a.arms(0.1, lerp(0.1, 0.55, near)); b.arms(lerp(0.1, 0.55, near), 0.1); a.mood(lerp(0, 1, near)); b.mood(lerp(0, 1, near));
        a.rotation.y = near < 0.99 ? 0.6 : 0.2; b.rotation.y = near < 0.99 ? -0.6 : -0.2;
      };
    },
  }),

  'শ্র': join({
    a: 'শ', b: 'র', ab: 'শ্র', under: true, tile: [-1.25, 1.95, 0], col: '#f5ecff',
    lines: ['শ আর র আলাদা। ইটগুলো মাটিতে পড়ে আছে।', 'র ছোট হয়ে র-ফলা হয়ে নিচে বসছে...', 'শ্র! শ্রমিক ইট তুলে দেয়াল গাঁথল। শ্রম মানে কাজ, শ্রদ্ধা শব্দেও শ্র।'],
    goals: [{ ask: 'শ-এর নিচে র-ফলা বসিয়ে শ্রমিককে কাজে লাগাও।', at: [0.66, 1], yes: 'শ + র-ফলা = শ্র। শ্রমিক, শ্রম।' }, { ask: 'শ্র ভেঙে বের করো, নিচের চিহ্নটা কোন বর্ণ।', at: [0, 0.28], yes: 'র। ছোট হয়ে নিচে বসলে র-ফলা।' }],
    act(k) {
      k.tile('শ্রমিক', 1.1, 0.5, [-1.25, 1.1, 0], '#fdf6e3', '#1d2433', 0.1);
      const bricks = Array.from({ length: 9 }, (_, i) => k.box(i % 2 ? '#c4573c' : '#b04a31', 0.36, 0.16, 0.22, [0, 0, 0]));
      const man = pawn(k, { shirt: '#4a7a9a', lower: '#5a4a3a' }, [-0.1, 0, 0.3]);
      return (f, t) => {
        const built = Math.round(f * 9);
        bricks.forEach((b, i) => { if (i < built) b.position.set(0.7 + (i % 3) * 0.38 + (Math.floor(i / 3) % 2) * 0.1, 0.08 + Math.floor(i / 3) * 0.17, 0); else b.position.set(-0.6 + (i % 3) * 0.12, 0.08 + Math.floor(i / 3) * 0.17 * 0.3, 0.4 + Math.floor(i / 3) * 0.1); b.rotation.y = i < built ? 0 : i * 0.4; });
        man.arms(f > 0.5 ? 1.6 + Math.sin(t * 4) * 0.3 : 0.1); man.mood(f > 0.5 ? 0.8 : 0); man.position.y = f > 0.5 ? Math.abs(Math.sin(t * 4)) * 0.03 : 0;
      };
    },
  }),
};

export default scenes;
