/** হাতের লেখা: write on a page, a slate and sand, and see what makes writing easy to read. */
import { type CategoryScenes, type Kit, type V3, type Label, clamp, lerp, ramp, mat, glow, num } from './kit';
import { pawn, bubble } from './language-parts';
import { SpriteMaterial } from 'three';

const at = (p: number, n: number) => Math.round(clamp(p) * (n - 1));
const rnd = (i: number) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;

/** Ink written straight on a surface: a word that is not on a tile. */
const ink = (k: Kit, text: string, size: number, pos: V3, color = '#1d2433') => k.text(text, size, pos, color, null);
const turn = (l: Label, a: number) => { (l.material as SpriteMaterial).rotation = a; };
const sz = (l: Label, f: number) => { const b = (l.userData.b ??= [l.scale.x, l.scale.y]) as number[]; l.scale.set(b[0]! * f, b[1]! * f, 1); };

/** A pencil whose tip is at the group origin. */
function pencil(k: Kit) {
  return k.group(() => {
    k.cone('#f2c49a', 0.05, 0.14, [0, 0.07, 0], [Math.PI, 0, 0]); k.cone('#333', 0.018, 0.05, [0, 0.02, 0], [Math.PI, 0, 0]);
    k.rod('#f0b429', 0.05, 0.9, [0, 0.59, 0]); k.rod('#e58fa0', 0.052, 0.1, [0, 1.08, 0]);
  });
}

/** A notebook page standing up, with ruled lines. */
function page(k: Kit, w: number, h: number, pos: V3, lines = 4) {
  k.box('#fffdf6', w, h, 0.05, pos);
  for (let i = 0; i < lines; i++) k.box('#a9c6ec', w * 0.92, 0.012, 0.01, [pos[0], pos[1] - h / 2 + (i + 0.6) * h / (lines + 0.2), pos[2] + 0.03]);
  k.box('#e58fa0', 0.012, h, 0.01, [pos[0] - w / 2 + 0.25, pos[1], pos[2] + 0.03]);
}

const scenes: CategoryScenes = {
  'মাত্রা টানা': {
    ctl: 'মাত্রা কতটা এক লাইনে', ends: ['এলোমেলো', 'একদম সোজা'], start: 0.4,
    say: (p) => p < 0.3 ? 'মাত্রা উঁচুনিচু, বর্ণগুলো যেন আলাদা আলাদা লাফাচ্ছে। পড়তে কষ্ট!'
      : p < 0.85 ? 'মাত্রা প্রায় সমান হয়ে আসছে, শব্দটা জোড়া লাগছে।'
      : 'সব মাত্রা এক উচ্চতায়, একটানা এক লাইন: কলম। পরিষ্কার, সুন্দর!',
    goals: [
      { ask: 'সব মাত্রা এক উচ্চতায় এনে একটানা লাইন টানো।', at: [0.86, 1], yes: 'মাত্রা সমান হলে শব্দটা জোড়া লাগে, পড়তে সহজ।' },
      { ask: 'এবার দেখো এলোমেলো মাত্রায় শব্দটা কেমন লাগে।', at: [0, 0.15], yes: 'উঁচুনিচু মাত্রায় একটা শব্দকেই কয়েকটা টুকরো মনে হয়।' },
    ],
    build(k) {
      page(k, 3.2, 2.0, [0, 1.2, 0], 4);
      const L = ['ক', 'ল', 'ম'].map((c, i) => ink(k, c, 0.95, [-0.7 + i * 0.7, 1.2, 0.05]));
      const bar = k.box('#1d2433', 1, 0.06, 0.02, [0, 1.56, 0.06]);
      const pen = pencil(k); pen.rotation.z = -0.5;
      return (p, t) => {
        const mess = 1 - ramp(p, 0.1, 0.85);
        L.forEach((l, i) => { l.position.y = 1.2 + (rnd(i + 1) - 0.5) * 0.6 * mess; turn(l, (rnd(i + 7) - 0.5) * 0.5 * mess); });
        const draw = ramp(p, 0.85, 1) * ((t * 0.4) % 1.2 > 1 ? 1 : Math.min(1, ((t * 0.4) % 1.2) * 1.2));
        bar.visible = p > 0.85; bar.scale.x = Math.max(0.01, draw * 2.1); bar.position.x = -1.05 + draw * 1.05;
        pen.position.set(p > 0.85 ? -1.05 + draw * 2.1 : 1.3, p > 0.85 ? 1.56 : 0.9, 0.1);
      };
    },
  },

  'বর্ণের স্ট্রোক ক্রম': {
    ctl: 'কতটুকু লেখা হলো', ends: ['শুরু', 'শেষ'], start: 0,
    say: (p) => p < 0.25 ? 'এক: ওপর থেকে বাঁকা টান নিচে নামাও।'
      : p < 0.5 ? 'দুই: নিচে ডান দিকে সোজা টান।'
      : p < 0.75 ? 'তিন: ডান পাশে ওপর থেকে নিচে খাড়া দাঁড়ি।'
      : p < 0.96 ? 'চার: সবশেষে ওপরে মাত্রা। অনেক বর্ণেই মাত্রা আসে সবার শেষে।'
      : 'হয়ে গেল ব! ঠিক ক্রমে লিখলে হাত চলে সহজ পথে, লেখা হয় দ্রুত।',
    goals: [
      { ask: 'শুধু মাত্রাটা বাকি রেখে থামো।', at: [0.72, 0.8], yes: 'মাত্রা সবার শেষে, তাই আগে বর্ণের শরীরটা লেখা হয়।' },
      { ask: 'এবার পুরো ব লিখে ফেলো।', at: [0.95, 1], yes: 'চার টানে ব: বাঁকা, নিচে, দাঁড়ি, তারপর মাত্রা।' },
    ],
    build(k) {
      k.box('#f4f6fa', 3.0, 2.4, 0.08, [0, 1.3, -0.05]); k.box('#9aa4b5', 3.1, 0.1, 0.2, [0, 0.1, 0]);
      const O: V3 = [0, 0.4, 0.05], S = 1.6;
      const path: V3[][] = [
        [[0.25, 0.96, 0], [-0.05, 0.7, 0], [-0.32, 0.36, 0], [-0.42, 0.02, 0]],
        [[-0.42, 0.02, 0], [0, 0.02, 0], [0.42, 0.02, 0]],
        [[0.42, 0.96, 0], [0.42, 0.5, 0], [0.42, -0.06, 0]],
        [[-0.55, 0.98, 0], [0, 0.98, 0], [0.58, 0.98, 0]],
      ].map((s) => s.map(([x, y]) => [O[0] + x * S, O[1] + y * S, O[2]] as V3));
      const cols = ['#e5484d', '#f08a24', '#3d8b40', '#3f7fd0'];
      const strokes = path.map((pts, i) => k.tube(cols[i]!, [pts[0]!, pts[0]!], 0.06));
      const tags = path.map((pts, i) => k.text(num(i + 1), 0.3, [pts[0]![0] + (i === 2 ? 0.25 : -0.22), pts[0]![1] + 0.12, 0.2], '#ffffff', cols[i]!));
      const pen = pencil(k); pen.rotation.z = -0.5;
      const lerpPath = (pts: V3[], u: number): V3[] => {
        const out: V3[] = [pts[0]!], n = pts.length - 1, e = u * n;
        for (let i = 1; i <= n; i++) { const a = pts[i - 1]!, b = pts[i]!, f = clamp(e - (i - 1)); if (f <= 0) break; out.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f), 0.05]); }
        if (out.length < 2) out.push([pts[0]![0] + 0.001, pts[0]![1], 0.05]); return out;
      };
      const done = [-1, -1, -1, -1];
      return (p) => {
        let tip: V3 = path[0]![0]!;
        path.forEach((pts, i) => {
          const u = clamp(p * 4 - i); strokes[i]!.visible = u > 0; tags[i]!.visible = p * 4 > i - 0.05;
          const q = Math.round(u * 40); if (q !== done[i] && u > 0) { k.bend(strokes[i]!, lerpPath(pts, u), 0.06); done[i] = q; }
          if (u > 0 && u < 1) { const l = lerpPath(pts, u); tip = l[l.length - 1]!; } else if (u >= 1) tip = pts[pts.length - 1]!;
        });
        pen.position.set(tip[0], tip[1], 0.15);
      };
    },
  },

  'কার বসানো': {
    ctl: 'কার কোথায় বসবে', ends: ['আগে', 'দুই পাশে'], start: 0.33, steps: 4,
    say: (p) => ['ি-কার বসে বর্ণের আগে, কিন্তু পড়ি পরে: দ + ি = দি। লেখো দিন।', 'া-কার বসে পরে: ম + া = মা।', 'ু-কার বসে নিচে: দ + ু = দু। লেখো দুধ।', 'ো-কার বসে দুই পাশে: ব + ো = বো। লেখো বোন।'][at(p, 4)]!,
    goals: [
      { ask: 'দুধ লিখতে কার বসবে কোথায়?', at: [0.6, 0.73], yes: 'ু-কার বসে বর্ণের নিচে: দু।' },
      { ask: 'বোন লিখতে কোন কার দুই পাশ জুড়ে বসে?', at: [0.95, 1], yes: 'ো-কারের এক অংশ আগে, এক অংশ পরে।' },
    ],
    build(k) {
      k.box('#8c5a34', 3.3, 2.4, 0.12, [0, 1.3, -0.08]); k.box('#26302c', 3.0, 2.1, 0.06, [0, 1.3, 0]);
      const base = ink(k, 'দ', 0.9, [-0.75, 1.75, 0.05], '#f4f1e8');
      const slots = { l: k.box(glow('#ffd35a', 0.35), 0.32, 0.7, 0.02, [-1.3, 1.72, 0.04]), r: k.box(glow('#ffd35a', 0.35), 0.32, 0.7, 0.02, [-0.2, 1.72, 0.04]), d: k.box(glow('#ffd35a', 0.35), 0.6, 0.28, 0.02, [-0.75, 1.15, 0.04]) };
      const sign = ink(k, 'ি', 0.9, [0, 0, 0.06], '#ffe14a'), sign2 = ink(k, 'া', 0.9, [0, 0, 0.06], '#ffe14a');
      k.text('=', 0.5, [0.2, 1.72, 0.06], '#f4f1e8', null);
      const word = ink(k, 'দিন', 0.62, [0.85, 1.72, 0.06], '#f4f1e8');
      const chalk = k.group(() => { k.box('#ffffff', 0.08, 0.3, 0.08, [0, 0.15, 0]); }, [0, 0, 0.12]);
      const kid = pawn(k, { shirt: '#3f8fd0' }, [1.95, 0, 0.4], -0.5);
      return (p, t) => {
        const i = at(p, 4); base.set(['দ', 'ম', 'দ', 'ব'][i]!); word.set(['দিন', 'মা', 'দুধ', 'বোন'][i]!);
        slots.l.visible = i === 0 || i === 3; slots.r.visible = i === 1 || i === 3; slots.d.visible = i === 2;
        sign.set(['ি', 'া', 'ু', 'ে'][i]!); sign2.visible = i === 3;
        const pos: V3 = i === 0 || i === 3 ? [-1.3, 1.72, 0.06] : i === 1 ? [-0.2, 1.72, 0.06] : [-0.75, 1.2, 0.06];
        sign.position.set(...pos); sign2.position.set(-0.2, 1.72, 0.06);
        const w = (t * 2) % 1; chalk.position.set(pos[0] + Math.sin(w * 6) * 0.08, pos[1] - 0.2 + w * 0.2, 0.15); chalk.rotation.z = -0.4;
        kid.arms(0.2, 1.3 + Math.sin(t * 3) * 0.1);
      };
    },
  },

  'শব্দ লেখা': {
    ctl: 'বর্ণের মাঝে কত ফাঁক', ends: ['গায়ে গায়ে', 'অনেক দূরে'], start: 0,
    say: (p) => p < 0.3 ? 'বর্ণগুলো গায়ে গায়ে চেপে বসেছে, কোনটা কী বোঝা দায়।'
      : p < 0.65 ? 'সমান ফাঁক, সমান মাপ: বালির ওপর পরিষ্কার লেখা কলম।'
      : 'এত ফাঁক যে আর এক শব্দ মনে হয় না, যেন তিনটে আলাদা বর্ণ।',
    goals: [
      { ask: 'বালিতে কলম শব্দটা সমান ফাঁকে লেখো।', at: [0.36, 0.62], yes: 'সমান ফাঁক আর সমান মাপে শব্দ পড়া সহজ।' },
      { ask: 'এত দূরে সরাও যে শব্দটা ভেঙে যায়।', at: [0.85, 1], yes: 'বেশি ফাঁকে শব্দ টুকরো হয়ে যায়।' },
    ],
    eye: 30,
    build(k) {
      k.box('#8c5a34', 3.8, 0.3, 2.0, [0, 0.15, 0]); k.box('#e8cf98', 3.6, 0.06, 1.8, [0, 0.31, 0]);
      const dots = k.swarm('#d4b87a', 60, 0.025);
      for (let i = 0; i < 60; i++) dots.put(i, (rnd(i) - 0.5) * 3.4, 0.34, (rnd(i + 99) - 0.5) * 1.6); dots.done();
      const L = ['ক', 'ল', 'ম'].map((c) => ink(k, c, 0.95, [0, 0.55, 0.1], '#6b4420'));
      const stick = k.group(() => { k.rod('#7a5233', 0.035, 1.2, [0, 0.6, 0]); }, [0, 0.36, 0.5]);
      return (p, t) => {
        const gap = lerp(0.32, 1.45, p);
        L.forEach((l, i) => { l.position.x = (i - 1) * gap; turn(l, 0); });
        stick.position.set(1 * gap + 0.4 + Math.sin(t * 3) * 0.05, 0.36, 0.5); stick.rotation.z = -0.5;
      };
    },
  },

  'বাক্য লেখা': {
    ctl: 'শব্দের মাঝে কত ফাঁক', ends: ['ফাঁক নেই', 'অনেক ফাঁক'], start: 0,
    say: (p) => p < 0.2 ? 'আমিভাতখাই। ফাঁক নেই, তাই মিনা পড়তেই পারছে না।'
      : p < 0.7 ? 'আমি ভাত খাই। শব্দের মাঝে ফাঁক, শেষে দাঁড়ি: মিনা সহজে পড়ল!'
      : 'এত ফাঁক যে শব্দগুলো ছড়িয়ে গেল, এক বাক্য মনে হয় না।',
    goals: [
      { ask: 'মিনা যেন বাক্যটা সহজে পড়তে পারে, এমন ফাঁক দাও।', at: [0.25, 0.65], yes: 'শব্দের মাঝে ঠিক ফাঁক আর শেষে দাঁড়ি: বাক্য পরিষ্কার।' },
      { ask: 'ফাঁক একদম তুলে দাও। কী হয়?', at: [0, 0.12], yes: 'শব্দ জুড়ে গেলে বাক্য পড়া কঠিন হয়ে যায়।' },
    ],
    build(k) {
      page(k, 4.0, 1.5, [0, 1.65, -0.1], 3);
      const glued = ink(k, 'আমিভাতখাই।', 0.5, [0, 1.75, 0.02]);
      const W = ['আমি', 'ভাত', 'খাই।'].map((w) => ink(k, w, 0.5, [0, 1.75, 0.02]));
      const mina = pawn(k, { shirt: '#e76f51', long: true }, [0, 0, 0.6]);
      const q = bubble(k, '?', 0.35, [0.55, 1.25, 0.6]);
      return (p, t) => {
        const together = p < 0.2; glued.visible = together; W.forEach((w) => { w.visible = !together; });
        const gap = lerp(0.85, 1.4, ramp(p, 0.2, 1));
        W.forEach((w, i) => { w.position.x = (i - 1) * gap; });
        const ok = p >= 0.2 && p < 0.7;
        mina.mood(ok ? 0.9 : -0.4); q.visible = !ok; q.set(together ? '?' : '...?');
        mina.head.rotation.z = ok ? Math.sin(t * 2) * 0.08 : 0.25; mina.arms(ok ? 1.7 : 0.1, ok ? 1.7 : 0.6);
      };
    },
  },

  'ছাপার যোগ্য পাতা': {
    ctl: 'কত দিন অনুশীলন', ends: ['প্রথম দিন', 'এক মাস'], start: 0,
    say: (p) => { const d = Math.max(1, Math.round(p * 30)); return d < 8 ? `${num(d)} দিন: বর্ণগুলো ছোটবড়, বাঁকা। চলো রোজ একটু লিখি।` : d < 22 ? `${num(d)} দিন: মাপ সমান হচ্ছে, মাত্রা সোজা হচ্ছে।` : `${num(d)} দিন: সমান মাপ, সমান ফাঁক। পাতাটা যেন ছাপা বই!`; },
    goals: [
      { ask: 'রোজ লিখে পাতাটাকে ছাপা বইয়ের মতো করো।', at: [0.8, 1], yes: 'নিয়মিত অনুশীলনে হাতের লেখা পরিপাটি হয়।' },
      { ask: 'এবার মাঝামাঝি: কোন দিন থেকে লেখা সোজা হতে শুরু করল?', at: [0.3, 0.6], yes: 'হঠাৎ নয়, একটু একটু করে লেখা সুন্দর হয়।' },
    ],
    build(k) {
      page(k, 2.6, 2.2, [-0.5, 1.3, 0], 4);
      const T = ['অ', 'আ', 'ই', 'ঈ', 'উ', 'ক', 'খ', 'গ', 'ঘ', 'চ', 'ছ', 'জ'];
      const L = T.map((c, i) => ink(k, c, 0.45, [-1.45 + (i % 4) * 0.62, 2.0 - Math.floor(i / 4) * 0.55, 0.05]));
      const star = k.group(() => { k.shape(mat('#ffd35a', { emissive: '#ffb52e', emissiveIntensity: 0.4 }), Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.12 : 0.28, a = i / 10 * Math.PI * 2 + Math.PI / 2; return [Math.cos(a) * r, Math.sin(a) * r] as [number, number]; }), 0.06); }, [0.55, 2.2, 0.1]);
      const teacher = pawn(k, { shirt: '#8e5ad6', long: true, dress: true }, [1.5, 0, 0.3], -0.4);
      return (p, t) => {
        const mess = 1 - ramp(p, 0, 0.85);
        L.forEach((l, i) => { l.position.x = -1.45 + (i % 4) * 0.62 + (rnd(i) - 0.5) * 0.25 * mess; l.position.y = 2.0 - Math.floor(i / 4) * 0.55 + (rnd(i + 30) - 0.5) * 0.25 * mess; sz(l, 1 + (rnd(i + 60) - 0.5) * 0.7 * mess); turn(l, (rnd(i + 90) - 0.5) * 0.7 * mess); });
        star.visible = p > 0.8; star.rotation.z = Math.sin(t * 2) * 0.2; teacher.mood(lerp(-0.2, 1, p)); teacher.arms(p > 0.8 ? 1.8 : 0.2, 0.2);
      };
    },
  },
};

export default scenes;
