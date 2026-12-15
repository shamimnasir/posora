/** প্রযুক্তি ও কম্পিউটার: what is going on inside the machines a child uses. */
import { type CategoryScenes, type Kit, clamp, lerp, ramp, pick, num, mat, metal, glow } from './kit';

/** A flat monitor on a stand, screen facing +z; returns the screen mesh. */
function monitor(k: Kit, w: number, h: number, pos: [number, number, number]) {
  const g = k.group(() => {
    k.box('#2b2f3a', 0.3, 0.04, 0.22, [0, 0.02, 0]);
    k.box('#2b2f3a', 0.06, 0.4, 0.05, [0, 0.22, -0.02]);
    k.box('#1b1f29', w + 0.08, h + 0.08, 0.06, [0, 0.42 + h / 2, 0]);
  }, pos);
  const keep = k.at; k.at = g;
  const screen = k.box(glow('#16243a'), w, h, 0.01, [0, 0.42 + h / 2, 0.035]);
  k.at = keep;
  return { g, screen };
}

const scenes: CategoryScenes = {
  'কম্পিউটার কীভাবে কাজ করে': {
    ctl: 'কোন সংখ্যা', ends: ['০', '১৫'], start: 0, steps: 16,
    say: (p) => { const n = Math.min(15, Math.floor(p * 16)); return n === 0 ? 'কম্পিউটারের ভেতরে লাখো সুইচ। সব বন্ধ মানে ০। শুধু চালু (১) আর বন্ধ (০) দিয়েই সব হিসাব।' : n < 8 ? `${num(n)} লিখতে কয়েকটা বাতি জ্বলছে। প্রতিটা বাতির একটা মান: ১, ২, ৪, ৮। জ্বলা বাতির মান যোগ করো।` : `চারটা বাতি দিয়ে ০ থেকে ১৫ পর্যন্ত লেখা যায়। এখন ${num(n)}। একে বলে বাইনারি সংখ্যা।`; },
    goals: [
      { ask: 'বাতি জ্বালিয়ে ৫ লেখো।', at: [0.32, 0.37], yes: '৪ আর ১ এর বাতি জ্বলছে: ৪ যোগ ১ সমান ৫।' },
      { ask: 'চারটা বাতিই জ্বালাও। সংখ্যাটা কত?', at: [0.95, 1], yes: '৮ যোগ ৪ যোগ ২ যোগ ১ সমান ১৫। চার বাতিতে এর চেয়ে বড় লেখা যায় না।' },
    ],
    build(k) {
      k.box('#2b3448', 4.0, 0.1, 1.4, [0, 0.05, 0]);
      const V = [8, 4, 2, 1];
      const bulbs = V.map((v, i) => {
        const x = -1.6 + i * 0.7;
        k.rod('#3a4258', 0.12, 0.4, [x, 0.3, 0]);
        const m = mat('#4a5270', { emissive: '#ffcc33', emissiveIntensity: 0 });
        const b = k.ball(m, 0.25, [x, 0.75, 0]);
        const halo = k.ball(glow('#ffd24a', 0.3), 0.42, [x, 0.75, 0]);
        k.text(num(v), 0.3, [x, 1.3, 0.1], '#ffe9a0');
        const bit = k.text('০', 0.3, [x, 0.25, 0.4], '#e6ecf7');
        return { m, b, halo, bit };
      });
      const out = k.tile('', 0.8, 0.7, [1.75, 0.75, 0], '#fdf6e3');
      k.text('=', 0.4, [1.12, 0.75, 0.1]);
      return (p) => {
        const n = Math.min(15, Math.floor(p * 16));
        bulbs.forEach(({ m, halo, bit }, i) => { const on = (n & V[i]!) !== 0; m.color.set(on ? '#fff2b0' : '#4a5270'); m.emissiveIntensity = on ? 1 : 0; halo.visible = on; bit.set(on ? '১' : '০'); });
        out.set(num(n));
      };
    },
  },

  'ইনপুট ও আউটপুট': {
    ctl: 'কোন যন্ত্র', ends: ['কিবোর্ড', 'প্রিন্টার'], start: 0, steps: 4,
    say: (p) => pick(p, [
      'কিবোর্ড ইনপুট যন্ত্র: তুমি চাপ দিলে অক্ষর কম্পিউটারে ঢোকে, পর্দায় ফুটে ওঠে।',
      'মাউসও ইনপুট: হাত নাড়লে খবর ঢোকে, পর্দার তীর সরে।',
      'স্পিকার আউটপুট যন্ত্র: কম্পিউটার থেকে শব্দ বেরিয়ে আসে।',
      'প্রিন্টারও আউটপুট: পর্দার লেখা কাগজে ছেপে বের করে।',
    ]),
    goals: [
      { ask: 'এমন যন্ত্র খোঁজো যা দিয়ে কম্পিউটার থেকে শব্দ বের হয়।', at: [0.55, 0.7], yes: 'স্পিকার। তীর বাইরের দিকে: এটা আউটপুট।' },
      { ask: 'লেখা কাগজে বের করে, এমন যন্ত্র কোনটা?', at: [0.95, 1], yes: 'প্রিন্টার। যা বাইরে আসে তা আউটপুট, যা ভেতরে ঢোকে তা ইনপুট।' },
    ],
    build(k) {
      k.box('#6d7b93', 4.2, 0.08, 1.4, [0, 0.04, 0]);
      const { screen } = monitor(k, 1.3, 0.8, [0, 0.08, -0.2]);
      void screen;
      const typed = k.text('', 0.3, [0, 0.95, -0.1], '#9dffcb', null);
      const cursor = k.cone(glow('#ffffff'), 0.05, 0.14, [0, 0.9, -0.1], [0, 0, 0.5]);
      const kb = k.group(() => { k.box('#d9d2c4', 1.0, 0.06, 0.35, [0, 0.03, 0]); for (let i = 0; i < 24; i++) k.box('#f4f1ea', 0.07, 0.03, 0.07, [-0.42 + (i % 8) * 0.12, 0.075, -0.1 + Math.floor(i / 8) * 0.1]); }, [-1.4, 0.08, 0.3]);
      const mouse = k.group(() => { k.ball('#d9d2c4', 0.12).scale.set(0.8, 0.45, 1.2); }, [-1.4, 0.13, 0.3]);
      const spk = k.group(() => { k.box('#2b2f3a', 0.4, 0.6, 0.35, [0, 0.3, 0]); k.rod('#5a5f6a', 0.13, 0.03, [0, 0.38, 0.18], [Math.PI / 2, 0, 0]); }, [1.5, 0.08, 0.1]);
      const waves = [0, 1, 2].map(() => k.ring(glow('#9dffcb', 0.7), 0.18, 0.012, [0, 0, 0], [0, 0, 0]));
      const pr = k.group(() => { k.box('#e9e4d6', 0.8, 0.35, 0.5, [0, 0.18, 0]); k.box('#2b2f3a', 0.6, 0.02, 0.05, [0, 0.36, 0.2]); }, [1.5, 0.08, 0.1]);
      const paper = k.tile('বই পড়ি', 0.5, 0.55, [1.5, 0.5, 0.45], '#ffffff', '#1d2433', 0.01);
      const arr = k.arrow('#57e4a0', [1, 0, 0], [0, 0.5, 0.4], 0.07);
      const tag = k.text('', 0.28, [0, 2.0, 0]);
      return (p, t) => {
        const i = Math.round(p * 3), inp = i < 2;
        kb.visible = i === 0; mouse.visible = i === 1; spk.visible = i === 2; pr.visible = i === 3; paper.visible = i === 3;
        const word = 'বই পড়ি', n = Math.floor((t * 2.5) % (word.length + 3));
        typed.visible = i === 0 || i === 3; typed.set(i === 0 ? word.slice(0, n) || ' ' : word);
        cursor.visible = i === 1; cursor.position.set(Math.sin(t * 1.5) * 0.5, 0.85 + Math.cos(t * 1.2) * 0.25, -0.1); mouse.position.set(-1.4 + Math.sin(t * 1.5) * 0.15, 0.13, 0.3 - Math.cos(t * 1.2) * 0.1);
        waves.forEach((w, j) => { const u = (t * 0.8 + j / 3) % 1; w.visible = i === 2; w.position.set(1.5, 0.46, 0.3 + u * 0.6); w.scale.setScalar(0.6 + u * 1.5); });
        paper.position.y = 0.5 + ((t * 0.3) % 1) * 0.3 - 0.1;
        arr.position.set(inp ? -0.95 : 0.75, 0.6, 0.4); arr.rotation.y = 0; arr.set(0.5 + 0.1 * Math.sin(t * 5));
        (arr.children[0] as unknown as { material: { color: { set(c: string): void } } }).material.color.set(inp ? '#57e4a0' : '#ff9a5a');
        tag.set(inp ? 'ইনপুট' : 'আউটপুট');
      };
    },
  },

  'মেমোরি': {
    ctl: 'কতগুলো কাজ খোলা', ends: ['কিছু না', 'অনেক'], start: 0.25, steps: 9, tap: 'বিদ্যুৎ বন্ধ করো',
    say: (p) => { const n = Math.round(p * 8); return n === 0 ? 'কোনো কাজ খোলা নেই, র‍্যাম ফাঁকা। হার্ডডিস্কে সেভ করা ফাইলগুলো ঠিকই আছে।' : n <= 6 ? 'যা খোলো, তা র‍্যামে বসে: দ্রুত কাজের টেবিল। চাপ দিয়ে দেখো, বিদ্যুৎ গেলে র‍্যাম সব ভুলে যায়।' : 'র‍্যাম ভরে গেছে! কম্পিউটার ধীর হয়ে যায়। কিছু কাজ বন্ধ করলে আবার দ্রুত হবে।'; },
    goals: [
      { ask: 'এত কাজ খোলো যে র‍্যাম পুরো ভরে যায়।', at: [0.8, 1], yes: 'র‍্যামের জায়গা সীমিত। ভরে গেলে কম্পিউটার হাঁপিয়ে ওঠে।' },
      { ask: 'সব কাজ বন্ধ করো। হার্ডডিস্কের ফাইল কি হারাল?', at: [0, 0.06], yes: 'না! হার্ডডিস্ক বিদ্যুৎ ছাড়াও মনে রাখে। র‍্যাম শুধু চলতি কাজের জন্য।' },
    ],
    build(k) {
      k.box('#2b3448', 4.2, 0.08, 1.4, [0, 0.04, 0]);
      k.box('#2f6a3a', 2.6, 0.06, 0.5, [-0.55, 1.5, 0]);
      for (let i = 0; i < 12; i++) k.box(metal('#d9b44a'), 0.06, 0.1, 0.02, [-1.8 + i * 0.22, 1.43, 0.26]);
      const slots = Array.from({ length: 6 }, (_, i) => k.box(mat('#1b1f29'), 0.38, 0.5, 0.1, [-1.6 + i * 0.42, 1.8, 0]));
      const apps = Array.from({ length: 6 }, (_, i) => k.tile('', 0.34, 0.42, [-1.6 + i * 0.42, 1.8, 0.07], ['#ff9a5a', '#57e4a0', '#6ab8ff', '#ffd24a', '#e57ad0', '#9dffcb'][i]!, '#1d2433', 0.04));
      k.text('র‍্যাম', 0.28, [-0.55, 2.3, 0], '#e6ecf7');
      const disk = k.group(() => { k.box('#8a95ab', 1.2, 0.18, 0.9, [0, 0.09, 0]); k.disc(metal('#c9d3e6'), 0.36, [0, 0.185, 0]); }, [-0.4, 0.08, 0.1]);
      void disk;
      k.text('হার্ডডিস্ক', 0.26, [-0.4, 0.62, 0.6], '#e6ecf7');
      const files = Array.from({ length: 4 }, (_, i) => k.box('#fdf6e3', 0.2, 0.26, 0.02, [0.45 + i * 0.07, 0.4, 0.05 - i * 0.05]));
      void files;
      const spin = k.ring(glow('#ffd24a'), 0.2, 0.03, [1.55, 1.8, 0], [0, 0, 0], Math.PI * 1.4);
      const plug = k.group(() => { k.box('#1b1f29', 0.2, 0.3, 0.12, [0, 0.15, 0]); k.box(metal('#c9d3e6'), 0.03, 0.12, 0.03, [-0.05, 0.36, 0]); k.box(metal('#c9d3e6'), 0.03, 0.12, 0.03, [0.05, 0.36, 0]); }, [1.6, 0.08, 0.3]);
      const spark = k.ball(glow('#ffd24a'), 0.08, [1.6, 0.6, 0.3]);
      let off = 0;
      return {
        update(p, t, dt) {
          off = Math.max(0, off - dt); const n = off > 0 ? 0 : Math.round(p * 8);
          apps.forEach((a, i) => { a.visible = i < n; });
          slots.forEach((s, i) => { (s.material as { color: { set(c: string): void } }).color.set(off > 0 ? '#0b0d12' : n > 6 && i < 6 ? '#5a1f22' : '#1b1f29'); });
          spin.visible = n > 6; spin.rotation.z = -t * 6;
          plug.position.y = off > 0 ? 0.3 : 0.08; spark.visible = off === 0 && Math.sin(t * 9) > 0.6;
        },
        poke() { off = 2.5; },
      };
    },
  },

  'ইন্টারনেট': {
    ctl: 'ছবিটা কতদূর গেল', ends: ['পাঠানো শুরু', 'পৌঁছে গেছে'], start: 0.05,
    say: (p) => p < 0.15 ? 'তুমি একটা ছবি পাঠাচ্ছ। ইন্টারনেট ছবিটা ছোট ছোট টুকরো করে: এগুলোকে বলে প্যাকেট।' : p < 0.85 ? 'প্রতিটা প্যাকেট আলাদা পথে ছুটছে, রাউটার পথ দেখায়। কেউ আগে, কেউ পরে।' : 'সব প্যাকেট পৌঁছেছে! নম্বর মিলিয়ে আবার জোড়া লাগল পুরো ছবি।',
    goals: [
      { ask: 'প্যাকেটগুলো যখন আলাদা আলাদা পথে ছুটছে, সেই মুহূর্ত খোঁজো।', at: [0.35, 0.65], yes: 'একটা পথে ভিড় থাকলে অন্য পথে যায়। তাই ইন্টারনেট দ্রুত আর নির্ভরযোগ্য।' },
      { ask: 'ছবিটা বন্ধুর কাছে পুরো পৌঁছে দাও।', at: [0.92, 1], yes: 'প্যাকেটে নম্বর থাকে, তাই এলোমেলো এলেও ঠিক ক্রমে জোড়া যায়।' },
    ],
    build(k) {
      k.box('#2b3448', 4.4, 0.08, 1.6, [0, 0.04, 0]);
      monitor(k, 0.7, 0.5, [-1.85, 0.08, 0]); monitor(k, 0.7, 0.5, [1.85, 0.08, 0]);
      const R: [number, number][] = [[-0.6, -0.5], [0.6, -0.5], [-0.5, 0.45], [0.55, 0.5], [0, 0]];
      R.forEach(([x, z]) => { k.box('#3f6fd8', 0.35, 0.18, 0.28, [x, 0.17, z]); k.rod('#c9d3e6', 0.012, 0.25, [x + 0.12, 0.38, z]); });
      const paths: [number, number][][] = [[[-1.6, 0], [-0.6, -0.5], [0.6, -0.5], [1.6, 0]], [[-1.6, 0], [-0.5, 0.45], [0.55, 0.5], [1.6, 0]], [[-1.6, 0], [0, 0], [1.6, 0]]];
      paths.forEach((ps) => k.tube(glow('#57e4d0', 0.5), ps.map(([x, z]) => [x, 0.12, z] as [number, number, number]), 0.015));
      const C = ['#ff9a5a', '#57e4a0', '#6ab8ff', '#ffd24a', '#e57ad0', '#9dffcb'];
      const pk = C.map((c, i) => k.tile(num(i + 1), 0.24, 0.24, [0, 0, 0], c, '#1d2433', 0.04));
      const route = [0, 1, 2, 0, 1, 2], speed = [1.0, 0.8, 1.25, 0.7, 1.1, 0.9];
      const along = (ps: [number, number][], u: number): [number, number] => { const seg = ps.length - 1, f = clamp(u) * seg, s = Math.min(seg - 1, Math.floor(f)), r = f - s; return [lerp(ps[s]![0], ps[s + 1]![0], r), lerp(ps[s]![1], ps[s + 1]![1], r)]; };
      return (p) => {
        const split = ramp(p, 0, 0.12), q = clamp((p - 0.12) / 0.72);
        pk.forEach((g, i) => {
          const home: [number, number, number] = [-1.85 + ((i % 3) - 1) * 0.25, 0.85 + (i < 3 ? 0.12 : -0.12), 0.1];
          const dest: [number, number, number] = [1.85 + ((i % 3) - 1) * 0.25, 0.85 + (i < 3 ? 0.12 : -0.12), 0.1];
          const u = clamp(q * speed[i]! * 1.1);
          if (p < 0.12) g.position.set(home[0] + (home[0] + 1.85) * split * 0.6, home[1] + split * 0.15, home[2] + split * 0.1);
          else if (u < 1) { const [x, z] = along(paths[route[i]!]!, u); g.position.set(x, 0.42 + Math.sin(u * Math.PI) * 0.15, z); }
          else g.position.set(...dest);
          g.rotation.y = 0;
        });
      };
    },
  },

  'ওয়েবসাইট': {
    ctl: 'কোন ভাষা যোগ হলো', ends: ['এইচটিএমএল', 'জাভাস্ক্রিপ্ট'], start: 0, steps: 3,
    say: (p) => pick(p, [
      'এইচটিএমএল দিয়ে পাতার কাঠামো: শিরোনাম, লেখা, বোতাম। কিন্তু সব সাদা-কালো আর এলোমেলো।',
      'সিএসএস যোগ হলো: রং, অক্ষরের মাপ, কোনটা কোথায় বসবে। এখন সুন্দর!',
      'জাভাস্ক্রিপ্ট যোগ হতেই পাতা কাজ করে: বোতাম চাপলে তারা জ্বলে ওঠে, ঘোরে।',
    ]),
    goals: [
      { ask: 'পাতাটাকে চাপ দিলে সাড়া দেয়, এমন করো।', at: [0.95, 1], yes: 'জাভাস্ক্রিপ্ট পাতাকে চালু করে। কাঠামো, সাজ আর কাজ: তিনে মিলে ওয়েবসাইট।' },
      { ask: 'শুধু রং আর সাজ যোগ করো, এখনও কাজ নয়।', at: [0.45, 0.55], yes: 'সিএসএস হলো ওয়েবসাইটের জামাকাপড়। কাঠামো একই, চেহারা বদলায়।' },
    ],
    build(k) {
      k.box('#5b6a86', 4.0, 0.08, 1.2, [0, 0.04, 0]);
      const win = k.group(undefined, [0, 0.1, 0]);
      k.at = win;
      k.box('#c9d3e6', 2.8, 0.18, 0.05, [0, 2.15, 0]);
      for (let i = 0; i < 3; i++) k.ball(glow(['#e5484d', '#ffd24a', '#57e4a0'][i]!), 0.04, [-1.25 + i * 0.12, 2.15, 0.03]);
      const page = k.box(mat('#ffffff'), 2.8, 1.9, 0.04, [0, 1.1, -0.01]);
      const head = k.box(mat('#ffffff'), 2.6, 0.32, 0.02, [0, 1.8, 0.02]);
      const title = k.text('আমার বাগান', 0.3, [0, 1.8, 0.05], '#1d2433', null);
      const lines = [0, 1, 2].map((i) => k.box(mat('#9aa3b3'), 1.3 - i * 0.2, 0.06, 0.02, [-0.55, 1.35 - i * 0.18, 0.03]));
      const img = k.box(mat('#d9dde5'), 0.8, 0.65, 0.02, [0.75, 1.15, 0.03]);
      const flower = k.group(() => { k.ball(mat('#ff8ab0'), 0.12); for (let i = 0; i < 5; i++) k.ball(mat('#ffd24a'), 0.07, [Math.cos(i * 1.26) * 0.16, Math.sin(i * 1.26) * 0.16, 0]); }, [0.75, 1.15, 0.06]);
      const btn = k.box(mat('#c9cfd8'), 0.8, 0.24, 0.04, [-0.55, 0.55, 0.03]);
      const btnT = k.text('চাপ দাও', 0.22, [-0.55, 0.55, 0.07], '#1d2433', null);
      const star = k.cone(glow('#ffd24a'), 0.12, 0.2, [0.35, 0.55, 0.08], [Math.PI / 2, 0, 0]);
      k.at = k.root;
      const hand = k.cone(glow('#ffffff'), 0.06, 0.16, [-0.4, 0.4, 0.2], [0, 0, 0.6]);
      const tag = k.text('', 0.26, [0, 2.55, 0]);
      return (p, t) => {
        const i = Math.round(p * 2), css = i >= 1, js = i === 2;
        (page.material as { color: { set(c: string): void } }).color.set(css ? '#f3fbf1' : '#ffffff');
        (head.material as { color: { set(c: string): void } }).color.set(css ? '#3f8f3a' : '#ffffff');
        title.position.set(css ? 0 : -0.75, 1.8, 0.05);
        lines.forEach((l, j) => { (l.material as { color: { set(c: string): void } }).color.set(css ? '#57a36a' : '#9aa3b3'); l.position.x = css ? -0.55 : -0.35 + j * 0.1; });
        img.position.x = css ? 0.75 : 0.95; flower.position.x = img.position.x; flower.rotation.z = js ? t * 1.5 : 0;
        (btn.material as { color: { set(c: string): void } }).color.set(css ? '#ff9a5a' : '#c9cfd8');
        const press = js && (t % 2) < 0.4; btn.position.z = press ? 0.0 : 0.03; void btnT;
        star.visible = js && (t % 2) > 0.2; star.scale.setScalar(js ? 1 + 0.3 * Math.sin(t * 6) : 1);
        hand.visible = js; hand.position.set(-0.4, 0.35 + (press ? 0.0 : 0.08), 0.25);
        tag.set(['শুধু কাঠামো', 'কাঠামো আর সাজ', 'কাঠামো, সাজ আর কাজ'][i]!);
      };
    },
  },

  'কোডিং হাতেখড়ি': {
    ctl: 'কয়টা ব্লক চলল', ends: ['শুরু', 'সব ব্লক'], start: 0, steps: 6,
    say: (p) => { const n = Math.min(5, Math.floor(p * 6)); return n === 0 ? 'রোবটকে তারার কাছে নিতে পাঁচটা ব্লকের প্রোগ্রাম লেখা হয়েছে। এখনও চালানো হয়নি।' : n < 3 ? 'প্রতিটা ব্লক একটা নির্দেশ। রোবট ঠিক ক্রমে, একটার পর একটা মানে।' : n === 3 ? 'তিন ঘর এগোল। এবার ডানে ঘোরার ব্লক।' : n === 4 ? 'রোবট ঘুরে দাঁড়াল। শেষ ব্লকে আর এক ঘর।' : 'তারা পেয়ে গেছে! ঠিক ক্রমের ঠিক নির্দেশ: এটাই কোডিং।'; },
    goals: [
      { ask: 'কোন ব্লকে রোবট মোড় নেয়? সেটা চালাও।', at: [0.68, 0.82], yes: 'ঘোরার ব্লক রোবটকে নড়ায় না, শুধু মুখ ফেরায়।' },
      { ask: 'পুরো প্রোগ্রাম চালিয়ে রোবটকে তারায় পৌঁছাও।', at: [0.86, 1], yes: 'একটা ব্লক বাদ বা উল্টো হলে রোবট ভুল জায়গায় যেত। ক্রমটাই আসল।' },
    ],
    build(k) {
      for (let x = 0; x < 5; x++) for (let z = 0; z < 4; z++) k.box((x + z) % 2 ? '#3a4a6a' : '#4a5a7a', 0.46, 0.06, 0.46, [-1.6 + x * 0.48, 0.03, -0.75 + z * 0.48]);
      const star = k.cone(glow('#ffd24a'), 0.16, 0.3, [-1.6 + 3 * 0.48, 0.3, -0.75 + 1 * 0.48]);
      const bot = k.group(() => { k.box('#c9d3e6', 0.3, 0.26, 0.3, [0, 0.2, 0]); k.box('#2b2f3a', 0.22, 0.08, 0.02, [0, 0.24, 0.16]); k.ball(glow('#57e4a0'), 0.03, [-0.05, 0.25, 0.17]); k.ball(glow('#57e4a0'), 0.03, [0.05, 0.25, 0.17]); k.rod('#8a95ab', 0.01, 0.12, [0, 0.4, 0]); k.ball(glow('#ff5a5a'), 0.03, [0, 0.47, 0]); });
      const L = ['এগোও', 'এগোও', 'এগোও', 'ডানে ঘোরো', 'এগোও'];
      const blocks = L.map((w, i) => k.tile(w, 1.05, 0.3, [1.6, 2.0 - i * 0.36, 0], i === 3 ? '#e57ad0' : '#6ab8ff', '#1d2433', 0.06));
      const pointer = k.cone(glow('#ffd24a'), 0.07, 0.16, [0.95, 2.0, 0], [0, 0, -Math.PI / 2]);
      const pos = [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [3, 0, 1], [3, 1, 1]] as const;
      return (p, t) => {
        const n = Math.min(5, Math.floor(p * 6)), [x, z, d] = pos[n]!;
        bot.position.set(-1.6 + x * 0.48, 0.06, -0.75 + z * 0.48 + 0); bot.rotation.y = d ? 0 : Math.PI / 2;
        blocks.forEach((b, i) => { b.position.x = i < n ? 1.75 : 1.6; b.scale.setScalar(i === n - 1 ? 1.08 : 1); });
        pointer.visible = n > 0; pointer.position.y = 2.0 - (n - 1) * 0.36;
        star.rotation.y = t * 1.5; star.scale.setScalar(n === 5 ? 1.4 + 0.1 * Math.sin(t * 6) : 1);
      };
    },
  },

  'অ্যালগরিদম': {
    ctl: 'লুকানো সংখ্যাটা কত', ends: ['১', '১৬'], start: 0.5, steps: 16,
    say: (p) => { const n = Math.min(16, 1 + Math.floor(p * 16)), lin = n, bin = binSteps(n); return `লুকানো সংখ্যা ${num(n)}। সামনে থেকে একটা একটা খুঁজলে ${num(lin)} বার, প্রতিবার অর্ধেক বাদ দিলে ${num(bin)} বার।`; },
    goals: [
      { ask: 'এমন সংখ্যা লুকাও যাতে একটা একটা খোঁজায় সবচেয়ে বেশি সময় লাগে।', at: [0.94, 1], yes: 'সামনে থেকে খুঁজলে ১৬ বার, অর্ধেক-অর্ধেক করে মাত্র ৫ বার! ভালো অ্যালগরিদম মানে চালাক কৌশল।' },
      { ask: 'কখন সামনে থেকে খোঁজাটাই দ্রুত? খুঁজে দেখো।', at: [0, 0.06], yes: 'সংখ্যাটা একদম শুরুতে থাকলে প্রথমবারেই পাওয়া যায়। কোন কৌশল ভালো, তা অবস্থার ওপরও নির্ভর করে।' },
    ],
    build(k) {
      k.box('#2b3448', 4.2, 0.08, 1.4, [0, 0.04, 0]);
      const cards = Array.from({ length: 16 }, (_, i) => k.tile(num(i + 1), 0.22, 0.3, [-1.85 + i * 0.235, 1.75, 0], '#fdf6e3', '#1d2433', 0.03));
      const marks = k.swarm('#57e4a0', 16, 0.05, 'ball', { emissive: '#2a8a5a', emissiveIntensity: 0.6 });
      const bars = [k.bar('#ff9a5a', 0.4, 1.2, [-0.6, 0.08, 0.1]), k.bar('#57e4a0', 0.4, 1.2, [0.6, 0.08, 0.1])];
      const lab = [k.text('', 0.26, [-0.6, 1.4, 0.3], '#ffc9a8'), k.text('', 0.26, [0.6, 1.4, 0.3], '#b6f0c8')];
      k.text('একটা একটা', 0.22, [-1.5, 0.45, 0.5], '#ffc9a8'); k.text('অর্ধেক বাদ', 0.22, [1.5, 0.45, 0.5], '#b6f0c8');
      return (p) => {
        const n = Math.min(16, 1 + Math.floor(p * 16)), lin = n, path = binPath(n);
        cards.forEach((c, i) => { c.position.y = i + 1 === n ? 1.95 : 1.75; c.face.visible = true; });
        for (let i = 0; i < 16; i++) marks.put(i, -1.85 + (path[i] ?? 1) * 0.235 - 0.235, 2.18, 0.05, i < path.length ? 1 : 0);
        marks.done();
        bars[0]!.set(lin / 16); bars[1]!.set(path.length / 16);
        lab[0]!.set(`${num(lin)} বার`); lab[1]!.set(`${num(path.length)} বার`);
      };
    },
  },

  'রোবট': {
    ctl: 'সেন্সর কত দূর দেখে', ends: ['কিছুই না', 'অনেক দূর'], start: 0.05,
    say: (p) => p < 0.12 ? 'সেন্সর কাজ করছে না। রোবট দেয়াল টের পায় না, সোজা গিয়ে ধাক্কা খায়!' : p < 0.5 ? 'সেন্সর দেয়াল টের পেল, মস্তিষ্ক ভাবল, চাকা ঘুরিয়ে দিল। শুনো, ভাবো, করো: এটাই রোবট।' : 'অনেক আগে থেকে দেয়াল দেখে, তাই আরামসে বাঁক নেয়। তবে বেশি আগে ঘুরলে কোণা পরিষ্কার হয় না।',
    goals: [
      { ask: 'রোবট যেন দেয়ালে ধাক্কা না খেয়ে ঘুরে যায়।', at: [0.2, 1], yes: 'সেন্সর দূরত্ব মাপে, প্রোগ্রাম ঠিক করে কখন ঘুরতে হবে।' },
      { ask: 'সেন্সর বন্ধ করে দেখো কী হয়।', at: [0, 0.08], yes: 'সেন্সর ছাড়া রোবট অন্ধ। চারপাশ জানতে না পারলে সে ঠিক কাজ করতে পারে না।' },
    ],
    build(k) {
      k.box('#c9b28a', 4.2, 0.06, 1.8, [0, 0.03, 0]);
      k.box('#e9e4d6', 0.15, 0.8, 1.8, [1.95, 0.46, 0]);
      const bot = k.group(() => { k.rod('#2b2f3a', 0.32, 0.12, [0, 0.12, 0]); k.rod('#57e4a0', 0.12, 0.02, [0, 0.19, 0]); k.box(glow('#ff5a5a'), 0.06, 0.04, 0.12, [0.3, 0.15, 0]); });
      const beam = k.box(glow('#ff5a5a', 0.45), 1, 0.02, 0.3);
      const bump = k.text('ঠক!', 0.3, [1.6, 1.1, 0.2], '#ffd24a');
      const dust = k.swarm('#7a6a4a', 30, 0.03, 'ball');
      for (let i = 0; i < 30; i++) dust.put(i, -1.6 + (i * 0.618 % 1) * 3.2, 0.07, -0.7 + (i * 0.37 % 1) * 1.4, 1);
      dust.done();
      return (p, t) => {
        const range = p * 1.4, T = (t * 0.6 + 2.42) % 5, wallX = 1.88 - 0.32;
        const turnX = range < 0.08 ? wallX : Math.max(-1.0, wallX - range);
        let x: number, z = 0, a = 0, hit = false;
        const runTo = turnX + 1.0, tr = runTo / 0.9;
        if (T < tr) { x = -1.0 + T * 0.9; }
        else { const u = T - tr; x = turnX - (range < 0.08 ? Math.min(u * 0.3, 0.15) : 0); a = Math.min(u * 2.5, Math.PI / 2); z = Math.max(0, u - 0.6) * 0.5; hit = range < 0.08 && u < 0.8; }
        bot.position.set(x, 0.06, z); bot.rotation.y = a;
        beam.visible = range > 0.05; beam.scale.x = Math.max(0.01, range); beam.position.set(x + 0.32 + range / 2, 0.21, z); beam.rotation.y = 0;
        if (a > 0.01) { beam.visible = false; }
        bump.visible = hit;
      };
    },
  },

  'কৃত্রিম বুদ্ধিমত্তা': {
    ctl: 'কতগুলো উদাহরণ দেখানো হলো', ends: ['অল্প', 'অনেক'], start: 0.05,
    say: (p) => { const n = Math.round(2 + p * 38); return n < 8 ? `মাত্র ${num(n)}টা উদাহরণ। কম্পিউটার আম আর কলার পার্থক্য এখনও ঠিক বোঝেনি, প্রায়ই ভুল বলে।` : n < 25 ? 'উদাহরণ দেখে দেখে সীমারেখা ঠিক হচ্ছে: লম্বা আর হলুদ হলে কলা, গোল হলে আম।' : 'অনেক উদাহরণ থেকে শিখে এখন নতুন ফলও ঠিক চিনছে। একেই বলে যন্ত্রের শেখা।'; },
    goals: [
      { ask: 'এত উদাহরণ দাও যে নতুন ফলটা ঠিক চেনে।', at: [0.6, 1], yes: 'নিয়ম কেউ লিখে দেয়নি। উদাহরণ থেকে যন্ত্র নিজেই নিয়ম খুঁজে নিয়েছে।' },
      { ask: 'খুব অল্প উদাহরণে কী হয়, দেখো।', at: [0, 0.1], yes: 'অল্প দেখে শিখলে ভুল হয়। এআই যা দেখে, তার ওপরই তার বুদ্ধি নির্ভর করে।' },
    ],
    build(k) {
      k.box('#2b3448', 3.4, 2.4, 0.06, [-0.3, 1.3, -0.1]);
      k.text('গোল', 0.22, [-1.75, 0.3, 0.1], '#e6ecf7'); k.text('লম্বা', 0.22, [1.15, 0.3, 0.1], '#e6ecf7');
      const N = 40, pts: [number, number, number][] = [];
      for (let i = 0; i < N; i++) { const ban = i % 2 === 1, h = Math.abs(Math.sin(i * 12.99) * 43758.5) % 1, g = Math.abs(Math.sin(i * 78.23) * 12345.6) % 1; pts.push([ban ? 0.1 + h * 1.0 : -1.65 + h * 1.0, 0.5 + g * 1.8, ban ? 1 : 0]); }
      const mango = k.swarm('#ff9a3a', N, 0.07, 'ball'), banana = k.swarm('#ffe14a', N, 0.06, 'box');
      const line = k.box(glow('#ffffff', 0.85), 0.04, 2.4, 0.02);
      const test = k.group(() => { k.ball(mat('#ffe14a'), 0.12).scale.set(2.2, 0.6, 0.6); }, [0.55, 1.2, 0.15]);
      test.rotation.z = 0.4;
      const verdict = k.tile('', 0.9, 0.36, [2.0, 1.2, 0], '#fdf6e3');
      const q = k.text('?', 0.3, [0.55, 1.55, 0.2], '#ffd24a');
      void q;
      return (p, t) => {
        const n = Math.round(2 + p * 38);
        pts.forEach(([x, y, b], i) => { (b ? banana : mango).put(i, x, y, 0.02, i < n ? 1 : 0); (b ? mango : banana).put(i, 0, 1.3, 0, 0); });
        mango.done(); banana.done();
        const conf = ramp(n, 4, 26), lx = lerp(0.9, -0.3, conf), ang = lerp(0.6, 0, conf) + Math.sin(t * 2) * 0.05 * (1 - conf);
        line.position.set(lx, 1.3, -0.04); line.rotation.z = ang;
        const right = 0.55 > lx + Math.tan(ang) * 0.1;
        verdict.set(right ? 'কলা' : 'আম'); (verdict.face.material as unknown as { color: { set(c: string): void } }).color.set(right ? '#d8f5d0' : '#ffd8d0');
      };
    },
  },

  'ভালো-খারাপ ব্যবহার': {
    ctl: 'ফোন দিয়ে কী করছ', ends: ['পড়া', 'সারা রাত গেম'], start: 0, steps: 4,
    say: (p) => pick(p, [
      'ভিডিও দেখে নতুন কিছু শেখা: প্রযুক্তির দারুণ ব্যবহার।',
      'দূরের দাদির সঙ্গে ভিডিও কলে গল্প। দাদি খুশি, তুমিও খুশি।',
      'যাচাই না করে খবর ছড়িয়ে দেওয়া! মিথ্যা খবর মুহূর্তে অনেকের কাছে পৌঁছে যায়, ক্ষতি করে।',
      'সারা রাত গেম খেললে ঘুম হয় না, চোখ ব্যথা করে, পরদিন ক্লাসে ঘুম।',
    ]),
    goals: [
      { ask: 'কোন কাজে অন্যদের ক্ষতি হতে পারে? খুঁজে বের করো।', at: [0.55, 0.7], yes: 'গুজব ছড়ানো। পাঠানোর আগে ভাবো: খবরটা কি সত্যি? কারো ক্ষতি করবে না তো?' },
      { ask: 'এবার প্রযুক্তি দিয়ে কাউকে খুশি করো।', at: [0.3, 0.45], yes: 'একই ফোন দিয়ে ভালো বা খারাপ দুটোই করা যায়। কীভাবে ব্যবহার করবে, তা তোমার হাতে।' },
    ],
    build(k) {
      k.box('#6d7b93', 4.2, 0.08, 1.4, [0, 0.04, 0]);
      const kid = k.person({ shirt: '#3f8fd0' }, [-1.3, 0.08, 0.2], 0.5); kid.scale.setScalar(0.85); kid.arms(0.9, 0.9);
      const ph = k.box(glow('#6ab8ff'), 0.22, 0.34, 0.03, [-1.05, 0.85, 0.5]); ph.rotation.y = 0.5;
      const book = k.group(() => { k.box('#fdf6e3', 0.6, 0.04, 0.45, [0, 0, 0]); k.box('#3f7a3a', 0.62, 0.03, 0.47, [0, -0.03, 0]); }, [0.3, 1.0, 0]);
      const bulbIdea = k.ball(glow('#ffd24a'), 0.14, [-1.3, 1.75, 0.2]);
      const gran = k.group(() => { k.box('#1b1f29', 0.9, 0.7, 0.05, [0, 0, 0]); }, [0.4, 1.2, -0.2]);
      const granP = k.person({ shirt: '#c97a9a', grey: true, long: true }, [0.4, 0.75, -0.15]); granP.scale.setScalar(0.35);
      const heart = k.ball(glow('#ff6a8a'), 0.08, [0, 1.9, 0]);
      const phones = Array.from({ length: 9 }, (_, i) => k.box(glow('#ff5a5a'), 0.22, 0.34, 0.03, [0.2 + (i % 3) * 0.55, 0.5 + Math.floor(i / 3) * 0.5, -0.1]));
      const lines = k.swarm('#ff5a5a', 9, 0.04, 'ball', { emissive: '#ff2a2a', emissiveIntensity: 0.8 });
      const moon = k.group(() => { k.ball(glow('#f4f1d0'), 0.25); k.ball(mat('#0e1530'), 0.22, [0.12, 0.06, 0.06]); }, [1.2, 1.9, -0.3]);
      const zz = k.text('ঘুম ঘুম', 0.24, [-1.3, 1.85, 0.2], '#cfe6ff');
      const ok = k.tile('', 0.4, 0.4, [1.85, 2.1, 0], '#fdf6e3');
      return (p, t) => {
        const i = Math.round(p * 3);
        book.visible = i === 0; bulbIdea.visible = i === 0; gran.visible = granP.visible = heart.visible = i === 1; moon.visible = zz.visible = i === 3;
        heart.position.set(-0.4 + Math.sin(t) * 0.1, 1.6 + ((t * 0.5) % 1) * 0.4, 0.2);
        granP.mood(0.9); granP.arms(1.6 + Math.sin(t * 4) * 0.3, 0.2);
        const spread = (t * 0.6) % 1;
        phones.forEach((ph2, j) => { ph2.visible = i === 2 && j / 9 < spread + 0.45; });
        for (let j = 0; j < 9; j++) { const u = (t * 1.2 + j / 9) % 1; lines.put(j, lerp(-1.05, 0.2 + (j % 3) * 0.55, u), lerp(0.85, 0.5 + Math.floor(j / 3) * 0.5, u), 0.1, i === 2 ? 1 : 0); } lines.done();
        kid.mood([0.9, 1, -0.2, -0.8][i]!); kid.rotation.z = i === 3 ? Math.sin(t * 1.5) * 0.08 : 0;
        ok.set(i < 2 ? '✓' : '✗'); (ok.face.material as unknown as { color: { set(c: string): void } }).color.set(i < 2 ? '#d8f5d0' : '#ffd0d0');
      };
    },
  },
};

function binPath(n: number) { const path: number[] = []; let lo = 1, hi = 16; while (lo <= hi) { const m = (lo + hi) >> 1; path.push(m); if (m === n) break; if (m < n) lo = m + 1; else hi = m - 1; } return path; }
function binSteps(n: number) { return binPath(n).length; }

export default scenes;
