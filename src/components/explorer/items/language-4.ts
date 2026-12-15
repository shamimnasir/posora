/** বাক্য ও ব্যাকরণ: word tiles that slide into sentences, and people who act out what the words do. */
import { type CategoryScenes, type Kit, type V3, clamp, lerp, ramp, mat, glow, TAU, num } from './kit';
import { pawn, bubble, book, mango, umbrella, cloud, tree, rain, slab, house } from './language-parts';

const at = (p: number, n: number) => Math.round(clamp(p) * (n - 1));
const card = (k: Kit, text: string, w: number, h: number, pos: V3, col = '#fdf6e3', ink = '#1d2433') => k.tile(text, w, h, pos, col, ink, 0.1);

/** A plate of rice with a heap on it. */
function rice(k: Kit, pos: V3, s = 1) {
  return k.group((g) => { k.lathe('#e8edf3', [[0, 0], [0.32, 0.01], [0.42, 0.07], [0.38, 0.08], [0.3, 0.04], [0, 0.04]]); k.ball('#fbfaf4', 0.22, [0, 0.05, 0]).scale.y = 0.45; g.scale.setScalar(s); }, pos);
}

const scenes: CategoryScenes = {
  'বাক্য গঠন': {
    ctl: 'শব্দগুলো কতটা সাজানো', ends: ['এলোমেলো', 'সাজানো'], start: 0.35,
    say: (p) => p < 0.3 ? 'খাই, আমি, ভাত: শব্দ আছে, কিন্তু মানে বোঝা যায় না।'
      : p < 0.85 ? 'শব্দগুলো লাইনে আসছে... কে, কী, কী করে: এই ক্রমে বসবে।'
      : 'আমি ভাত খাই। কে (আমি), কী (ভাত), কী করি (খাই): পুরো একটা বাক্য!',
    goals: [
      { ask: 'শব্দগুলো সাজিয়ে একটা পুরো বাক্য বানাও।', at: [0.86, 1], yes: 'বাংলায় সাধারণত কর্তা, কর্ম, তারপর ক্রিয়া: আমি ভাত খাই।' },
      { ask: 'এবার এলোমেলো করে দেখো, মানে থাকে কি না।', at: [0, 0.2], yes: 'শব্দ এলোমেলো হলে বাক্য হয় না।' },
    ],
    build(k) {
      const W = ['আমি', 'ভাত', 'খাই।'], cols = ['#c8f0ff', '#ffe9a8', '#ffd6e0'];
      const T = W.map((w, i) => card(k, w, 0.9, 0.5, [0, 0, 0], cols[i]));
      const mess: V3[] = [[0.6, 2.4, 0.2], [1.2, 1.5, -0.2], [-1.1, 1.9, 0.1]], line: V3[] = [[-1.05, 2.1, 0], [0, 2.1, 0], [1.05, 2.1, 0]];
      k.box('#8c5a34', 1.6, 0.08, 0.9, [0, 0.7, 0.2]); for (const x of [-0.7, 0.7]) k.box('#6f4526', 0.08, 0.7, 0.08, [x, 0.35, 0.2]);
      rice(k, [0.3, 0.74, 0.3], 1);
      const kid = pawn(k, { shirt: '#3f8fd0' }, [-0.5, 0, 0.6], 0.6);
      return (p, t) => {
        const u = ramp(p, 0.15, 0.85);
        T.forEach((tl, i) => { const a = mess[i]!, b = line[i]!; tl.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + (1 - u) * Math.sin(t * 2 + i) * 0.06, lerp(a[2], b[2], u)); tl.rotation.z = (1 - u) * (i - 1) * 0.5; });
        const eat = p > 0.85; kid.arms(0.1, eat ? 1.2 + Math.sin(t * 4) * 0.4 : 0.2); kid.mood(eat ? 1 : -0.3);
      };
    },
  },

  'বিশেষ্য': {
    ctl: 'কীসের নাম', ends: ['ব্যক্তি', 'ভাব'], start: 0, steps: 4,
    say: (p) => ['রহিম: একজন মানুষের নাম। নাম বোঝায় বলে এটা বিশেষ্য।', 'বই: একটা জিনিসের নাম। এটাও বিশেষ্য।', 'ঢাকা: একটা জায়গার নাম। জায়গার নামও বিশেষ্য।', 'আনন্দ: ছোঁয়া যায় না, কিন্তু মনের একটা ভাবের নাম। এটাও বিশেষ্য!'][at(p, 4)]!,
    goals: [
      { ask: 'একটা জায়গার নাম খুঁজে বের করো।', at: [0.6, 0.73], yes: 'ঢাকা একটা জায়গার নাম, তাই বিশেষ্য।' },
      { ask: 'যে নাম ছোঁয়া যায় না, সেটা কোনটা?', at: [0.95, 1], yes: 'আনন্দ: ভাবের নাম, তবু বিশেষ্য।' },
    ],
    build(k) {
      slab(k, 3.6, 1.6, '#6d7b93');
      const man = pawn(k, { shirt: '#2f8a5a' }, [0, 0, 0]); man.scale.setScalar(1.4);
      const b = book(k, [0, 0.4, 0], '#c0392b', 2.2); b.rotation.x = -0.6;
      const city = k.group(() => { [[-0.9, 1.4, '#9aa4b5'], [-0.35, 2.0, '#c9ced8'], [0.2, 1.6, '#b8c0cc'], [0.75, 2.3, '#8d97a8'], [1.25, 1.2, '#c9b8a8']].forEach(([x, h, c]) => { k.box(c as string, 0.5, h as number, 0.5, [x as number, (h as number) / 2, 0]); for (let j = 1; j < (h as number) * 3; j++) k.box('#ffe9a8', 0.32, 0.06, 0.02, [x as number, j * 0.3, 0.26]); }); });
      const joy = pawn(k, { shirt: '#f0b429', long: true }, [0, 0, 0]); joy.scale.setScalar(1.3);
      const sparks = Array.from({ length: 6 }, (_, j) => k.octa(mat('#ffd35a', { emissive: '#ffb52e', emissiveIntensity: 0.6 }), 0.08, [Math.cos(j) * 0.8, 1.6 + Math.sin(j * 2) * 0.4, 0]));
      const tag = k.text('রহিম', 0.4, [0, 2.6, 0], '#ffffff', '#b4437e');
      const S = [[man], [b], [city], [joy, ...sparks]];
      return (p, t) => {
        const i = at(p, 4); S.forEach((g, j) => g.forEach((x) => { x.visible = j === i; }));
        tag.set(['রহিম', 'বই', 'ঢাকা', 'আনন্দ'][i]!); tag.rotation.z = 0; tag.position.y = (i === 2 ? 2.7 : 2.4) + Math.sin(t * 2) * 0.05;
        man.arms(0.2, 1.5 + Math.sin(t * 3) * 0.2); b.rotation.y = t * 0.5;
        joy.position.y = Math.abs(Math.sin(t * 4)) * 0.3; joy.arms(1.9); joy.mood(1); sparks.forEach((s, j) => { s.rotation.y = t * 2 + j; });
      };
    },
  },

  'সর্বনাম': {
    ctl: 'কাকে দেখাচ্ছ', ends: ['নিজেকে', 'দূরের জনকে'], start: 0, steps: 3,
    say: (p) => ['আমি গান গাই। নিজের কথা বলতে নামের বদলে আমি।', 'তুমি গান গাও। সামনের জনের নাম না বলে তুমি।', 'সে গান গায়। দূরের জনের বদলে সে। নামের বদলে বসে বলে এরা সর্বনাম।'][at(p, 3)]!,
    goals: [
      { ask: 'সামনে দাঁড়ানো বন্ধুকে কী বলে ডাকবে? তাকে দেখাও।', at: [0.45, 0.55], yes: 'তুমি: যার সঙ্গে কথা বলছি।' },
      { ask: 'দূরে যে আছে, তার কথা বলো।', at: [0.95, 1], yes: 'সে: যে কথায় নেই, দূরে আছে।' },
    ],
    build(k) {
      slab(k, 4.0, 1.4, '#7aa95c');
      const me = pawn(k, { shirt: '#3f8fd0' }, [-1.3, 0, 0.2], 0.7), you = pawn(k, { shirt: '#e76f51', long: true }, [0, 0, 0.3], -0.5), far = pawn(k, { shirt: '#8e5ad6' }, [1.5, 0, -0.4], -0.4);
      const P = [me, you, far];
      const tile = card(k, 'আমি গান গাই।', 2.0, 0.5, [0, 2.4, 0], '#ffe9a8');
      const notes = Array.from({ length: 3 }, () => k.group(() => { k.ball('#ffe14a', 0.07).scale.set(1.2, 0.9, 0.5); k.rod('#ffe14a', 0.012, 0.22, [0.07, 0.11, 0]); }));
      const hi = k.ring(glow('#ffd35a', 0.85) as never, 0.38, 0.04, [0, 0.03, 0]);
      return (p, t) => {
        const i = at(p, 3); tile.set(['আমি গান গাই।', 'তুমি গান গাও।', 'সে গান গায়।'][i]!);
        const target = P[i]!;
        me.arms(0.1, i === 0 ? 0.6 : 1.1);
        me.rotation.y = i === 0 ? 0 : Math.atan2(target.position.x - me.position.x, target.position.z - me.position.z) - 0.6;
        hi.position.set(target.position.x, 0.03, target.position.z);
        notes.forEach((n, j) => { const u = (t * 0.6 + j / 3) % 1; n.position.set(target.position.x + 0.3 + Math.sin(u * 6) * 0.15, 1.3 + u * 0.9, target.position.z); });
        P.forEach((q, j) => { q.mood(j === i ? 1 : 0.4); q.head.rotation.z = j === i ? Math.sin(t * 3) * 0.12 : 0; });
      };
    },
  },

  'বিশেষণ': {
    ctl: 'বেলুনে কত ফুঁ দেবে', ends: ['একটু', 'অনেক'], start: 0.5,
    say: (p) => p < 0.3 ? 'ছোট লাল বেলুন। ছোট আর লাল: দুটো শব্দই বলে বেলুনটা কেমন।'
      : p < 0.7 ? 'মাঝারি বেলুন। বেলুন বদলায়নি, বদলেছে তার গুণ, তাই বদলাল বিশেষণ।'
      : 'বড় লাল বেলুন! বড়, ছোট, লাল: এরা বিশেষণ, বিশেষ্যের আগে বসে তাকে বর্ণনা করে।',
    goals: [
      { ask: 'এমন ফুঁ দাও যেন লিখতে হয় বড় বেলুন।', at: [0.72, 1], yes: 'বড় শব্দটা বেলুনের গুণ বলে: এটা বিশেষণ।' },
      { ask: 'এবার এমন করো যেন বলতে হয় ছোট বেলুন।', at: [0, 0.28], yes: 'ছোট-ও বিশেষণ: বিশেষ্য একই, গুণ উল্টো।' },
    ],
    build(k) {
      const kid = pawn(k, { shirt: '#3d9a4a' }, [-1.2, 0, 0], 0.5); kid.scale.setScalar(1.2);
      const bal = k.ball(mat('#e5484d', { roughness: 0.25 }), 0.5, [0, 0, 0]);
      const knot = k.cone('#b8333a', 0.06, 0.1, [0, 0, 0], [Math.PI, 0, 0]);
      const str = k.tube('#ffffff', [[0, 0, 0], [0, -1, 0]], 0.01);
      const tile = card(k, 'ছোট লাল বেলুন', 2.4, 0.6, [-0.4, 3.5, 0], '#ffe9a8');
      return (p, t) => {
        const r = lerp(0.18, 0.95, p), cy = 1.0 + r + Math.sin(t * 1.5) * 0.05;
        bal.scale.set(r / 0.5, r / 0.5 * 1.15, r / 0.5); bal.position.set(0.3, cy, 0); knot.position.set(0.3, cy - r * 1.15 - 0.03, 0);
        k.bend(str, [[0.3, cy - r * 1.15 - 0.05, 0], [0.0, 0.9, 0.1], [-0.85, 1.05, 0.1]], 0.01);
        kid.arms(0.2, 1.0); kid.mood(lerp(0, 1, p));
        tile.set(p < 0.3 ? 'ছোট লাল বেলুন' : p < 0.7 ? 'মাঝারি লাল বেলুন' : 'বড় লাল বেলুন');
      };
    },
  },

  'ক্রিয়া': {
    ctl: 'মিনা কী করছে', ends: ['হাঁটে', 'খায়'], start: 0, steps: 5,
    say: (p) => ['মিনা হাঁটে। হাঁটে শব্দটা একটা কাজ: এটাই ক্রিয়া।', 'মিনা দৌড়ায়। কাজ বদলালে ক্রিয়া বদলায়।', 'মিনা লাফায়। ক্রিয়া বসে বাক্যের শেষে।', 'মিনা ঘুমায়। কোনো অবস্থা বোঝালেও তা ক্রিয়া।', 'মিনা খায়। ক্রিয়া ছাড়া বাক্যই পুরো হয় না।'][at(p, 5)]!,
    goals: [
      { ask: 'মিনাকে সবচেয়ে জোরে ছোটাও।', at: [0.2, 0.3], yes: 'দৌড়ায়: জোরে ছোটার কাজ।' },
      { ask: 'এমন ক্রিয়া বেছে নাও যাতে মিনা শুয়ে থাকে।', at: [0.7, 0.8], yes: 'ঘুমায়: শুয়ে থাকার অবস্থাও ক্রিয়া।' },
    ],
    build(k) {
      slab(k, 4.0, 1.4, '#7aa95c');
      const mina = pawn(k, { shirt: '#e76f51', long: true }, [0, 0, 0]); mina.scale.setScalar(1.3);
      const bed = k.group(() => { k.box('#8c6a4a', 1.5, 0.3, 0.7, [0, 0.15, 0]); k.box('#ffffff', 0.35, 0.1, 0.55, [-0.55, 0.36, 0]); }, [0, 0, 0]);
      const plate = k.group(() => { k.box('#8c5a34', 1.0, 0.06, 0.6, [0, 0.7, 0]); for (const x of [-0.4, 0.4]) k.box('#6f4526', 0.06, 0.7, 0.06, [x, 0.35, 0]); rice(k, [0, 0.73, 0], 0.9); }, [0.7, 0, 0.2]);
      const zz = k.text('z z', 0.3, [-0.3, 1.2, 0], '#cfe0ff', null);
      const tile = card(k, 'মিনা হাঁটে।', 1.6, 0.48, [0, 2.6, 0], '#ffe9a8');
      return (p, t) => {
        const i = at(p, 5); tile.set(['মিনা হাঁটে।', 'মিনা দৌড়ায়।', 'মিনা লাফায়।', 'মিনা ঘুমায়।', 'মিনা খায়।'][i]!);
        bed.visible = i === 3; plate.visible = i === 4; zz.visible = i === 3;
        const sp = [1.2, 3.5, 0, 0, 0][i]!, x = i < 2 ? Math.sin(t * sp * 0.4) * 1.4 : i === 4 ? -0.1 : 0;
        mina.position.set(x, i === 2 ? Math.abs(Math.sin(t * 4)) * 0.8 : i === 3 ? 0.55 : Math.abs(Math.sin(t * sp * 3)) * 0.05 * sp, 0);
        mina.rotation.set(0, i < 2 ? (Math.cos(t * sp * 0.4) > 0 ? Math.PI / 2 : -Math.PI / 2) : 0, i === 3 ? Math.PI / 2 : 0);
        if (i === 3) mina.position.x = 0.55;
        mina.arms(i === 1 ? 0.6 + Math.sin(t * 12) * 0.4 : i === 2 ? 1.9 : i === 4 ? 0.2 : 0.15, i === 4 ? 1.0 + Math.sin(t * 4) * 0.4 : i === 1 ? 0.6 - Math.sin(t * 12) * 0.4 : i === 2 ? 1.9 : 0.15);
        mina.mood(i === 3 ? 0 : 0.9); zz.position.y = 1.2 + ((t * 0.5) % 1) * 0.4;
      };
    },
  },

  'অব্যয়': {
    ctl: 'কোন জোড়া-শব্দ বসাবে', ends: ['এবং', 'যদি...তবে'], start: 0, steps: 3,
    say: (p) => ['বৃষ্টি পড়ছে এবং বাতাস বইছে। এবং দুটো কথাকে জুড়ে দেয়।', 'বৃষ্টি পড়ছে, কিন্তু মিনার ছাতা আছে। কিন্তু উল্টো কথা জোড়ে।', 'যদি বৃষ্টি হয়, তবে মিনা ছাতা নেবে। যদি-তবে শর্ত জোড়ে। এদের রূপ কখনো বদলায় না।'][at(p, 3)]!,
    goals: [
      { ask: 'এমন শব্দ বসাও যাতে মিনা বৃষ্টিতেও শুকনো থাকে।', at: [0.45, 0.55], yes: 'কিন্তু: বৃষ্টি পড়ছে, কিন্তু ছাতা আছে।' },
      { ask: 'বৃষ্টি এখনো নামেনি, শুধু শর্ত দাও।', at: [0.95, 1], yes: 'যদি-তবে: যদি বৃষ্টি হয়, তবে ছাতা নেবে।' },
    ],
    build(k) {
      slab(k, 4.0, 1.6, '#6b8f3a');
      const c = cloud(k, [0, 2.4, -0.2], 1.3, '#8d97a8');
      const drops = rain(k, 50, -1.6, 1.6, 2.1, 0, -0.5, 0.5);
      const tr = tree(k, [1.4, 0, -0.3], 1.1);
      const mina = pawn(k, { shirt: '#e76f51', long: true }, [-0.3, 0, 0.3]);
      const um = umbrella(k, [0, 0, 0], '#3f7fd0', 1.3);
      const L = card(k, 'বৃষ্টি পড়ছে', 1.6, 0.55, [-1.55, 3.3, 0]), J = card(k, 'এবং', 1.2, 0.6, [0, 3.3, 0], '#b4437e', '#ffffff'), R = card(k, 'বাতাস বইছে', 1.6, 0.55, [1.55, 3.3, 0]);
      return (p, t) => {
        const i = at(p, 3);
        J.set(['এবং', 'কিন্তু', 'যদি...তবে'][i]!); L.set(['বৃষ্টি পড়ছে', 'বৃষ্টি পড়ছে', 'যদি বৃষ্টি হয়'][i]!); R.set(['বাতাস বইছে', 'ছাতা আছে', 'ছাতা নেবে'][i]!);
        drops(i === 2 ? 0 : 1, t); c.scale.setScalar(i === 2 ? 0.9 + Math.sin(t) * 0.05 : 1.3);
        tr.rotation.z = i === 0 ? Math.sin(t * 3) * 0.12 : 0;
        const open = i === 1; um.position.set(open ? -0.3 : 0.05, open ? 1.25 : 0.45, open ? 0.3 : 0.5); um.rotation.z = open ? 0 : 0.2; um.scale.set(open ? 1.3 : 0.35, 1.3, open ? 1.3 : 0.35);
        mina.arms(0.1, open ? 1.6 : 0.3); mina.mood(i === 0 ? -0.5 : 0.8);
      };
    },
  },

  'লিঙ্গ': {
    ctl: 'কোন লিঙ্গের শব্দ', ends: ['পুরুষ', 'ক্লীব'], start: 0, steps: 3,
    say: (p) => ['রাজা, ছেলে, বাঘ: পুরুষ বোঝায়, তাই পুরুষবাচক শব্দ।', 'রানি, মেয়ে, বাঘিনী: নারী বোঝায়, তাই স্ত্রীবাচক শব্দ।', 'বই, টেবিল, নদী: ছেলে না মেয়ে, কোনোটাই না। এরা ক্লীবলিঙ্গ।'][at(p, 3)]!,
    goals: [
      { ask: 'রাজার স্ত্রীবাচক রূপ কী? সামনে আনো।', at: [0.45, 0.55], yes: 'রাজা থেকে রানি।' },
      { ask: 'এমন শব্দ খোঁজো যা ছেলেও না, মেয়েও না।', at: [0.95, 1], yes: 'বই: ক্লীবলিঙ্গ।' },
    ],
    build(k) {
      k.box('#7a2350', 3.2, 0.3, 1.2, [0, 0.15, 0]); k.box('#ffd35a', 3.3, 0.04, 1.25, [0, 0.31, 0]);
      const crown = (pos: V3) => k.group(() => { k.taper('#ffd35a', 0.2, 0.17, 0.14, [0, 0, 0]); for (let j = 0; j < 5; j++) k.cone('#ffd35a', 0.04, 0.12, [Math.cos(j / 5 * TAU) * 0.18, 0.12, Math.sin(j / 5 * TAU) * 0.18]); }, pos);
      const king = pawn(k, { shirt: '#3f5fb0' }, [0, 0.31, 0]); king.scale.setScalar(1.4); const kc = crown([0, 1.35, 0]); king.head.add(kc); kc.position.set(0, 0.2, 0); kc.scale.setScalar(1);
      const queen = pawn(k, { shirt: '#c2185b', long: true, dress: true }, [0, 0.31, 0]); queen.scale.setScalar(1.4); const qc = crown([0, 0, 0]); queen.head.add(qc); qc.position.set(0, 0.2, 0);
      const bk = book(k, [0, 0.9, 0], '#3d8b40', 2.4); bk.rotation.x = -1.1;
      const tile = card(k, 'রাজা', 1.4, 0.5, [0, 2.75, 0], '#ffe9a8');
      const pair = card(k, 'পুরুষবাচক', 1.6, 0.42, [0, 0.55, 0.75], '#c8f0ff');
      return (p, t) => {
        const i = at(p, 3); king.visible = i === 0; queen.visible = i === 1; bk.visible = i === 2;
        tile.set(['রাজা', 'রানি', 'বই'][i]!); pair.set(['পুরুষবাচক', 'স্ত্রীবাচক', 'ক্লীবলিঙ্গ'][i]!);
        king.arms(0.4, 0.4); queen.arms(0.4, 0.4); king.rotation.y = queen.rotation.y = Math.sin(t) * 0.3; bk.rotation.z = Math.sin(t) * 0.2;
      };
    },
  },

  'বচন': {
    ctl: 'কতজন, কয়টা', ends: ['একটা', 'অনেক'], start: 0,
    say: (p) => { const n = 1 + Math.round(p * 4); return n === 1 ? 'একজন ছেলে, একটা বই: ছেলেটি, বইটি। একটা বোঝায় বলে একবচন।' : `${num(n)}জন ছেলে, ${num(n)}টি বই: ছেলেরা, বইগুলো। -রা, -গুলো লাগলে বহুবচন।`; },
    goals: [
      { ask: 'ছেলেটি থেকে ছেলেরা বানাও।', at: [0.15, 1], yes: 'একের বেশি হলেই বহুবচন: ছেলেরা, বইগুলো।' },
      { ask: 'আবার একবচনে ফিরে যাও।', at: [0, 0.1], yes: 'একটা জিনিস বোঝালে একবচন: বইটি।' },
    ],
    build(k) {
      slab(k, 4.0, 1.4, '#6d7b93');
      const kids = Array.from({ length: 5 }, (_, j) => pawn(k, { shirt: ['#3f8fd0', '#2f8a5a', '#e5484d', '#8e5ad6', '#f08a24'][j]! }, [-1.6 + j * 0.42, 0, 0.1 - (j % 2) * 0.25]));
      const books = Array.from({ length: 5 }, (_, j) => book(k, [1.1, 0.03 + j * 0.1, 0], ['#c0392b', '#3f7fd0', '#3d8b40', '#f0b429', '#8e5ad6'][j]!, 1.4));
      const A = card(k, 'ছেলেটি', 1.3, 0.48, [-1.0, 2.2, 0], '#c8f0ff'), B = card(k, 'বইটি', 1.3, 0.48, [1.1, 2.2, 0], '#ffe9a8');
      return (p, t) => {
        const n = 1 + Math.round(p * 4);
        kids.forEach((q, j) => { q.visible = j < n; q.arms(0.2 + (j === n - 1 ? Math.abs(Math.sin(t * 3)) : 0) * 1.2); });
        books.forEach((b, j) => { b.visible = j < n; b.rotation.y = j * 0.35; });
        A.set(n === 1 ? 'ছেলেটি' : 'ছেলেরা'); B.set(n === 1 ? 'বইটি' : 'বইগুলো');
      };
    },
  },

  'কাল': {
    ctl: 'কখনকার কথা', ends: ['গতকাল', 'আগামীকাল'], start: 0.5, steps: 3,
    say: (p) => ['অতীত: আমি আম খেয়েছিলাম। কাজটা শেষ, থালায় শুধু আঁটি।', 'বর্তমান: আমি আম খাচ্ছি। কাজটা এখন চলছে।', 'ভবিষ্যৎ: আমি আম খাব। আমটা এখনো গোটা, খাওয়া হবে পরে।'][at(p, 3)]!,
    goals: [
      { ask: 'এমন সময়ে যাও যখন আম খাওয়া শেষ।', at: [0, 0.05], yes: 'খেয়েছিলাম: অতীত কাল, কাজ শেষ।' },
      { ask: 'এবার এমন সময়ে যাও যখন আম খাওয়া এখনো বাকি।', at: [0.95, 1], yes: 'খাব: ভবিষ্যৎ কাল।' },
    ],
    build(k) {
      k.box('#8c5a34', 1.6, 0.08, 0.9, [0.4, 0.75, 0]); for (const x of [-0.3, 1.1]) k.box('#6f4526', 0.08, 0.75, 0.08, [x, 0.37, 0]);
      k.lathe('#e8edf3', [[0, 0], [0.32, 0.01], [0.42, 0.07], [0.38, 0.08], [0.3, 0.04], [0, 0.04]], [0.6, 0.79, 0]);
      const whole = mango(k, [0.6, 1.05, 0], 1.1);
      const seed = k.ball('#e8c25a', 0.1, [0.6, 0.86, 0]); seed.scale.set(1.4, 0.5, 0.8);
      const bit = mango(k, [0, 0, 0], 0.9);
      const kid = pawn(k, { shirt: '#3f8fd0' }, [-0.7, 0, 0.3], 0.5); kid.scale.setScalar(1.2);
      const cal = card(k, 'আজ', 1.2, 0.5, [-0.6, 2.4, -0.2], '#ffffff', '#b4437e');
      const tile = card(k, 'আমি আম খাচ্ছি।', 2.8, 0.6, [0.3, 3.05, 0], '#ffe9a8');
      return (p, t) => {
        const i = at(p, 3);
        whole.visible = i === 2; seed.visible = i === 0; bit.visible = i === 1;
        bit.position.set(-0.35, 1.55 + Math.sin(t * 3) * 0.05, 0.6); bit.scale.set(0.9, 0.9 * (0.8 + Math.sin(t * 3) * 0.05), 0.9);
        kid.arms(0.15, i === 1 ? 1.4 : 0.2); kid.mood(i === 0 ? 1 : i === 1 ? 0.8 : 0.3); kid.head.rotation.y = i === 2 ? 0.6 : 0;
        cal.set(['গতকাল', 'আজ', 'আগামীকাল'][i]!); tile.set(['আমি আম খেয়েছিলাম।', 'আমি আম খাচ্ছি।', 'আমি আম খাব।'][i]!);
      };
    },
  },

  'কারক': {
    ctl: 'কোন প্রশ্নের উত্তর', ends: ['কে?', 'কোথায়?'], start: 0, steps: 6,
    say: (p) => ['কে পাড়ল? রহিম: কাজটা যে করে, সে কর্তা।', 'কী পাড়ল? আম: যার ওপর কাজ হয়, সেটা কর্ম।', 'কী দিয়ে? লাঠি দিয়ে: যা দিয়ে কাজ করা হয়, সেটা করণ।', 'কার জন্য? বোনের জন্য: যার জন্য কাজ, সেটা নিমিত্ত।', 'কোথা থেকে? গাছ থেকে: যেখান থেকে আসে, সেটা অপাদান।', 'কোথায়? বাগানে: যেখানে ঘটে, সেটা অধিকরণ।'][at(p, 6)]!,
    goals: [
      { ask: 'আম কোথা থেকে পড়ল? সেই অংশটা দেখাও।', at: [0.75, 0.85], yes: 'গাছ থেকে: অপাদান কারক।' },
      { ask: 'রহিম কী দিয়ে আম পাড়ল?', at: [0.35, 0.45], yes: 'লাঠি দিয়ে: করণ কারক।' },
    ],
    build(k) {
      slab(k, 4.2, 1.8, '#6b8f3a');
      for (let j = 0; j < 9; j++) k.box('#c9a36a', 0.06, 0.45, 0.06, [-2.0 + j * 0.5, 0.22, -0.85]); k.box('#c9a36a', 4.1, 0.05, 0.04, [0, 0.35, -0.85]);
      const tr = tree(k, [0.3, 0, -0.3], 1.7);
      const fruits = [[-0.15, 1.75, 0.2], [0.6, 1.65, 0.3], [0.2, 2.15, 0.35]].map((q) => mango(k, q as V3, 0.7));
      const fall = mango(k, [0, 0, 0], 0.7);
      const rahim = pawn(k, { shirt: '#3f8fd0' }, [-1.1, 0, 0.4], 0.5);
      const stick = k.group(() => { k.rod('#7a5233', 0.025, 1.6, [0, 0.8, 0]); }, [-0.85, 0.5, 0.4]); stick.rotation.z = -0.6;
      const sis = pawn(k, { shirt: '#e76f51', long: true, scale: 0.85 }, [1.3, 0, 0.5], -0.5);
      const basket = k.lathe(mat('#b8864b', { side: 2 }), [[0, 0], [0.18, 0.01], [0.24, 0.22], [0.22, 0.23], [0.16, 0.03], [0, 0.02]], [1.0, 0.45, 0.6]);
      const hi = k.ring(glow('#ffd35a', 0.85) as never, 0.4, 0.04, [0, 0, 0], [0, 0, 0]);
      const tag = k.text('কর্তা', 0.32, [0, 0, 0], '#ffffff', '#b4437e');
      const sent = card(k, 'রহিম বাগানে লাঠি দিয়ে গাছ থেকে\nবোনের জন্য আম পাড়ল।', 4.0, 0.95, [0, 3.5, 0], '#fdf6e3');
      const spots: V3[] = [[-1.1, 1.1, 0.5], [0, 0, 0], [-0.55, 1.4, 0.4], [1.3, 0.75, 0.6], [0.3, 1.9, 0.2], [-1.6, 0.25, 0.4]];
      return (p, t) => {
        const i = at(p, 6), u = (t * 0.5) % 1;
        fall.position.set(lerp(0.2, 1.0, ramp(u, 0, 1)), lerp(2.1, 0.62, u * u), lerp(0.35, 0.6, u)); fall.rotation.z = u * 4;
        stick.rotation.z = -0.6 + Math.sin(t * 3) * 0.15; rahim.arms(0.2, 1.5);
        const s = i === 1 ? [fall.position.x, fall.position.y, fall.position.z] as V3 : spots[i]!;
        hi.position.set(...s); hi.scale.setScalar(i === 5 ? 2.0 : i === 4 ? 2.2 : 1); hi.rotation.x = i === 5 ? -Math.PI / 2 : 0;
        tag.position.set(s[0], s[1] + (i === 4 ? 1.1 : 0.6), s[2] + 0.2); tag.set(['কর্তা', 'কর্ম', 'করণ', 'নিমিত্ত', 'অপাদান', 'অধিকরণ'][i]!);
        sis.arms(1.2, 0.2); sis.mood(1); void fruits; void basket; void tr;
      };
    },
  },

  'বানান নিয়ম': {
    ctl: 'কোন প্রশ্ন করবে', ends: ['কি', 'কী'], start: 1, steps: 2,
    say: (p) => p < 0.5 ? 'তুমি কি আম খাবে? উত্তর শুধু হ্যাঁ বা না, তাই লিখি হ্রস্ব ই-কারে কি।' : 'তুমি কী খাবে? উত্তরে একটা জিনিসের নাম লাগে, তাই লিখি দীর্ঘ ঈ-কারে কী।',
    goals: [
      { ask: 'এমন প্রশ্ন করো, যার উত্তর শুধু হ্যাঁ বা না।', at: [0, 0.05], yes: 'হ্যাঁ-না প্রশ্নে কি: তুমি কি আম খাবে?' },
      { ask: 'এবার জানতে চাও সে কোন খাবার খাবে।', at: [0.95, 1], yes: 'কী দিয়ে জিনিস জানতে চাই: তুমি কী খাবে?' },
    ],
    build(k) {
      slab(k, 3.6, 1.4, '#6d7b93');
      const mom = pawn(k, { shirt: '#8e5ad6', long: true, dress: true }, [-1.0, 0, 0], 0.6); mom.scale.setScalar(1.2);
      const kid = pawn(k, { shirt: '#3f8fd0' }, [0.9, 0, 0.2], -0.6);
      const q = card(k, 'তুমি কি আম খাবে?', 2.3, 0.5, [-0.4, 2.55, 0], '#ffe9a8');
      const ans = bubble(k, 'হ্যাঁ!', 0.36, [1.1, 1.75, 0.2]);
      const m = mango(k, [1.5, 1.25, 0.3], 1.3);
      return (p, t) => {
        const what = p >= 0.5; q.set(what ? 'তুমি কী খাবে?' : 'তুমি কি আম খাবে?'); ans.set(what ? 'আম!' : 'হ্যাঁ!');
        kid.head.rotation.x = what ? 0 : Math.sin(t * 5) * 0.25; m.visible = what; m.rotation.y = t;
        kid.arms(0.1, what ? 1.3 : 0.1); mom.arms(0.2, 0.9); kid.mood(1);
      };
    },
  },

  'যতিচিহ্ন': {
    ctl: 'বাক্যের শেষে কোন চিহ্ন', ends: ['দাঁড়ি', 'বিস্ময়'], start: 0, steps: 3,
    say: (p) => ['তুমি বাড়ি যাবে। দাঁড়ি (।) মানে কথা শেষ: এটা একটা সাধারণ কথা।', 'তুমি বাড়ি যাবে? প্রশ্নবোধক (?) চিহ্নে কথাটা প্রশ্ন হয়ে গেল, উত্তর আসে।', 'তুমি বাড়ি যাবে! বিস্ময় (!) চিহ্নে অবাক হওয়া বোঝায়।'][at(p, 3)]!,
    goals: [
      { ask: 'একই কথা দিয়ে প্রশ্ন করো, যেন রিয়া উত্তর দেয়।', at: [0.45, 0.55], yes: 'প্রশ্নবোধক চিহ্ন বসালেই কথা প্রশ্ন হয়।' },
      { ask: 'এবার এমন চিহ্ন দাও যাতে মনে হয় সবাই অবাক।', at: [0.95, 1], yes: 'বিস্ময় চিহ্ন অবাক হওয়া বোঝায়।' },
    ],
    build(k) {
      slab(k, 3.8, 1.4, '#7aa95c');
      house(k, [1.5, 0, -0.5], '#e8d2a6', '#b5523b', 1.0);
      const a = pawn(k, { shirt: '#3f8fd0' }, [-1.2, 0, 0.2], 0.6), b = pawn(k, { shirt: '#e76f51', long: true }, [0.2, 0, 0.3], -0.6);
      const s = card(k, 'তুমি বাড়ি যাবে', 2.0, 0.5, [-0.6, 2.3, 0], '#fdf6e3');
      const mark = card(k, '।', 0.5, 0.6, [0.65, 2.3, 0], '#b4437e', '#ffffff');
      const ans = bubble(k, 'হ্যাঁ, যাব।', 0.3, [0.55, 1.55, 0.3]);
      return (p, t) => {
        const i = at(p, 3); mark.set(['।', '?', '!'][i]!); mark.scale.setScalar(1 + Math.sin(t * 4) * 0.05);
        ans.visible = i === 1;
        b.arms(i === 2 ? 1.9 : 0.15); a.arms(0.1, i === 2 ? 1.9 : 0.7); b.mood(i === 2 ? 1 : 0.5); a.mood(i === 2 ? 1 : 0.5);
        b.position.y = i === 2 ? Math.abs(Math.sin(t * 5)) * 0.15 : 0; b.head.rotation.z = i === 1 ? 0.25 : 0;
      };
    },
  },
};

export default scenes;
