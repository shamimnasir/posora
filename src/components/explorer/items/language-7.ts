/** ভাষার গল্প: the language movement, the Shaheed Minar, the script's long road and the many voices of Bangla. */
import { type CategoryScenes, type Kit, type V3, type Group, clamp, lerp, ramp, mat, glow, mixc, num } from './kit';
import { pawn, bubble, slab, sun, flower, tree, house, boat } from './language-parts';

const at = (p: number, n: number) => Math.round(clamp(p) * (n - 1));
const card = (k: Kit, text: string, w: number, h: number, pos: V3, col = '#fdf6e3', ink = '#1d2433') => k.tile(text, w, h, pos, col, ink, 0.1);
const SHIRTS = ['#f4f1ea', '#3f8fd0', '#e8d2a6', '#2f8a5a', '#c9ced8', '#8e5ad6', '#f0b429', '#e5484d'];

/** The Shaheed Minar: four upright columns two by two around a taller bent mother column, red sun behind. */
function minar(k: Kit, pos: V3, s = 1): Group & { parts: Group[]; red: Group } {
  const parts: Group[] = [];
  let red: Group | null = null;
  const g = k.group(() => {
    red = k.group(() => { k.disc(mat('#d0202a', { emissive: '#a01018', emissiveIntensity: 0.3 }), 0.75, [0, 0, 0], [0, 0, 0]); }, [0, 1.75, -0.35]);
    k.box('#d8d4cc', 3.0, 0.15, 1.0, [0, 0.07, 0]); k.box('#cfcac0', 2.6, 0.15, 0.8, [0, 0.22, 0]);
    const col = (x: number, h: number, w: number, z = 0) => k.group(() => { k.box('#f4f1ea', 0.06, h, 0.06, [-w / 2, h / 2, 0]); k.box('#f4f1ea', 0.06, h, 0.06, [w / 2, h / 2, 0]); for (let i = 1; i <= 3; i++) k.box('#2a2a30', w - 0.06, 0.03, 0.02, [0, h * i / 4, 0]); k.box('#f4f1ea', w + 0.06, 0.06, 0.06, [0, h, 0]); }, [x, 0.3, z]);
    parts.push(k.group(() => {
      const c = col(0, 1.6, 0.6); void c;
      k.group(() => { k.box('#f4f1ea', 0.06, 0.6, 0.06, [-0.3, 0.3, 0]); k.box('#f4f1ea', 0.06, 0.6, 0.06, [0.3, 0.3, 0]); k.box('#f4f1ea', 0.66, 0.06, 0.06, [0, 0.6, 0]); for (let i = 1; i <= 2; i++) k.box('#2a2a30', 0.54, 0.03, 0.02, [0, i * 0.2, 0]); }, [0, 1.9, 0]).rotation.x = 0.6;
    }));
    parts.push(k.group(() => { col(-0.6, 1.2, 0.36, 0.1); col(0.6, 1.2, 0.36, 0.1); }));
    parts.push(k.group(() => { col(-1.05, 0.95, 0.36, 0.15); col(1.05, 0.95, 0.36, 0.15); }));
  }, pos) as Group & { parts: Group[]; red: Group };
  g.red = red!; g.parts = parts; g.scale.setScalar(s); return g;
}

const scenes: CategoryScenes = {
  'ভাষা আন্দোলন': {
    ctl: 'কোন বছর', ends: ['১৯৪৮', '১৯৫৬'], start: 0, steps: 3,
    say: (p) => ['১৯৪৮: সরকার বলল উর্দুই হবে একমাত্র রাষ্ট্রভাষা। ছাত্ররা প্রতিবাদ করল: না!', '১৯৫২: মিছিল বড় হলো। সবার মুখে এক দাবি, রাষ্ট্রভাষা বাংলা চাই।', '১৯৫৬: আন্দোলনের জয়! সংবিধানে বাংলা পেল রাষ্ট্রভাষার মর্যাদা।'][at(p, 3)]!,
    goals: [
      { ask: 'যে বছর মিছিল সবচেয়ে বড় হলো, সেখানে যাও।', at: [0.45, 0.55], yes: '১৯৫২: একুশে ফেব্রুয়ারির বছর।' },
      { ask: 'বাংলা কবে রাষ্ট্রভাষার স্বীকৃতি পেল?', at: [0.95, 1], yes: '১৯৫৬ সালের সংবিধানে।' },
    ],
    build(k) {
      slab(k, 4.4, 2.0, '#8d8a80');
      const crowd = Array.from({ length: 9 }, (_, i) => pawn(k, { shirt: SHIRTS[i % 8]!, hair: '#1b1b22' }, [i < 5 ? -1.6 + i * 0.8 : -1.2 + (i - 5) * 0.8, 0, i < 5 ? 0.3 : -0.3], 0.2 * Math.sin(i)));
      const banner = k.group(() => { k.rod('#7a5233', 0.025, 1.9, [-1.1, 0.95, 0]); k.rod('#7a5233', 0.025, 1.9, [1.1, 0.95, 0]); }, [0, 0, 0.6]);
      const cloth = card(k, 'রাষ্ট্রভাষা বাংলা চাই', 2.3, 0.5, [0, 1.65, 0.62], '#ffffff', '#c0202a');
      const flag = k.group(() => { k.rod('#888', 0.02, 1.4, [0, 0.7, 0]); k.box('#0d7a4a', 0.6, 0.38, 0.01, [0.3, 1.2, 0]); k.disc('#d23b3b', 0.11, [0.27, 1.2, 0.01], [0, 0, 0]); }, [1.8, 0, -0.6]);
      const year = card(k, '১৯৪৮', 1.2, 0.5, [0, 2.75, 0], '#b4437e', '#ffffff');
      return (p, t) => {
        const i = at(p, 3), n = [4, 9, 9][i]!;
        crowd.forEach((c, j) => { c.visible = j < n; c.arms(0.2, i === 0 ? 0.3 + Math.abs(Math.sin(t * 3 + j)) * 1.4 : 2.2 + Math.sin(t * 5 + j) * 0.3); c.mood(i === 2 ? 1 : 0.2); c.position.y = i === 2 ? Math.abs(Math.sin(t * 5 + j)) * 0.1 : 0; });
        banner.visible = cloth.visible = i >= 1; flag.visible = i === 2;
        year.set(['১৯৪৮', '১৯৫২', '১৯৫৬'][i]!);
      };
    },
  },

  'একুশে ফেব্রুয়ারি': {
    ctl: 'ভোর কতটা হলো', ends: ['রাতের শেষ', 'সকাল'], start: 0.15,
    say: (p) => p < 0.3 ? 'একুশের ভোর। খালি পায়ে, হাতে ফুল নিয়ে মানুষ বেরিয়েছে প্রভাতফেরিতে।'
      : p < 0.8 ? 'সারি বেঁধে সবাই শহীদ মিনারের দিকে হাঁটছে, ধীরে, চুপচাপ।'
      : 'মিনারের বেদি ফুলে ফুলে ভরে গেল। ১৯৫২ সালের এই দিনে সালাম, রফিক, বরকত, জব্বাররা শহীদ হন।',
    goals: [
      { ask: 'প্রভাতফেরি শেষ করে মিনারে ফুল দাও।', at: [0.85, 1], yes: 'ফুল দিয়ে শহীদদের শ্রদ্ধা জানানো হলো।' },
      { ask: 'আবার একদম ভোরে ফিরে যাও, যখন যাত্রা শুরু।', at: [0, 0.12], yes: 'প্রভাতফেরি শুরু হয় সূর্য ওঠার আগে।' },
    ],
    build(k) {
      const skyM = mat('#2a3355', { roughness: 1 }); k.nofit(k.box(skyM, 4.6, 3.2, 0.05, [0, 1.5, -1.1]));
      slab(k, 4.4, 2.0, '#7a8a6a');
      const m = minar(k, [1.1, 0, -0.5], 0.75);
      const pile = Array.from({ length: 4 }, (_, i) => flower(k, [1.1 + ((i * 0.37) % 1 - 0.5) * 1.6, 0.2, -0.05 + ((i * 0.61) % 1) * 0.3], ['#e5484d', '#f4f1ea', '#ffd35a'][i % 3]!, 0.85));
      const walkers = Array.from({ length: 3 }, (_, i) => { const w = pawn(k, { shirt: i % 2 ? '#f4f1ea' : '#1d1d24', long: i % 3 === 1, dress: i % 3 === 1 }, [0, 0, 0], Math.PI / 2); return w; });
      const hand = walkers.map(() => k.ball('#e5484d', 0.07, [0, 0, 0]));
      const s = sun(k, [0, 0, -1.0], 0.3);
      return (p, t) => {
        skyM.color.copy(mixc('#1e2645', '#f2b98a', ramp(p, 0, 0.7))); s.position.set(-1.6, lerp(-0.2, 1.4, p), -1.0);
        const shown = Math.round(ramp(p, 0.75, 1) * 4); pile.forEach((f, i) => { f.visible = i < shown; });
        walkers.forEach((w, i) => {
          const x = lerp(-0.4, 0.5, clamp(p * 1.25)) - i * 0.3, z = 0.6 - (i % 2) * 0.25;
          w.position.set(x, Math.abs(Math.sin(t * 4 + i)) * 0.03, z); w.arms(0.15, 0.9); w.mood(0);
          hand[i]!.position.set(x + 0.2, 0.72, z + 0.12); hand[i]!.visible = shown < 4 - i;
        });
        void m;
      };
    },
  },

  'শহীদ মিনার': {
    ctl: 'মিনার কতটা গড়া হলো', ends: ['ভিত', 'পুরো মিনার'], start: 0,
    say: (p) => p < 0.1 ? 'শুধু বেদি। এখানেই গড়া হবে শহীদদের স্মরণে মিনার।'
      : p < 0.45 ? 'মাঝের উঁচু স্তম্ভ, মাথা একটু নোয়ানো: যেন মা, সন্তানদের দিকে ঝুঁকে আছেন।'
      : p < 0.85 ? 'দুপাশে দুটো করে স্তম্ভ: মায়ের পাশে দাঁড়ানো সন্তানেরা।'
      : 'পেছনে লাল সূর্য। নকশা করেছিলেন শিল্পী হামিদুর রহমান। একুশে এখানে লাখো মানুষ ফুল দেয়।',
    goals: [
      { ask: 'পুরো মিনার গড়ো, পেছনের লাল সূর্যসহ।', at: [0.88, 1], yes: 'পাঁচ স্তম্ভ আর লাল সূর্য: কেন্দ্রীয় শহীদ মিনার।' },
      { ask: 'শুধু মায়ের স্তম্ভটুকু দাঁড় করাও।', at: [0.3, 0.44], yes: 'মাঝের নোয়ানো স্তম্ভটাই মা।' },
    ],
    build(k) {
      slab(k, 4.0, 2.0, '#8a9a7a');
      const m = minar(k, [0, 0, 0], 1.15);
      const red = m.red;
      const kid = pawn(k, { shirt: '#f4f1ea' }, [-1.6, 0, 0.8], 0.4);
      const fl = flower(k, [-1.35, 0.7, 0.9], '#e5484d', 0.4);
      return (p, t) => {
        const a = ramp(p, 0.1, 0.4), b = ramp(p, 0.45, 0.65), c = ramp(p, 0.65, 0.85), r = ramp(p, 0.85, 0.98);
        [a, b, c].forEach((v, i) => { const g = m.parts[i]!; g.visible = v > 0.02; g.scale.set(1, Math.max(0.02, v), 1); });
        red.visible = r > 0.02; red.scale.setScalar(Math.max(0.02, r));
        kid.arms(0.1, 1.0); kid.mood(0.2); fl.position.y = 0.7 + Math.sin(t * 2) * 0.02;
      };
    },
  },

  'বাংলা লিপির ইতিহাস': {
    ctl: 'কোন যুগ', ends: ['প্রাচীন', 'আজ'], start: 0, steps: 4,
    say: (p) => ['দুই হাজার বছরেরও আগে পাথরে খোদাই হতো ব্রাহ্মী লিপি। তার ক দেখতে ছিল যোগচিহ্নের মতো!', 'শত শত বছর ধরে হাতে লেখা হতো তালপাতার পুঁথিতে। ক ধীরে ধীরে আজকের চেহারা পেল।', '১৭৭৮ সালে প্রথম বাংলা হরফ ঢালাই করে বই ছাপা হলো। একই ক হাজারবার ছাপা যায়।', 'আজ বাংলা লিপি পর্দায়: ফোনে, কম্পিউটারে, এই পসরাতেও।'][at(p, 4)]!,
    goals: [
      { ask: 'হাতে লেখা তালপাতার পুঁথির যুগে যাও।', at: [0.28, 0.38], yes: 'পুঁথি: হাতে লেখা তালপাতার বই।' },
      { ask: 'কোন যুগে ক প্রথম ছাপা হলো?', at: [0.62, 0.72], yes: '১৭৭৮: ছাপাখানার যুগ শুরু।' },
    ],
    build(k) {
      slab(k, 3.6, 1.6, '#6d7b93');
      const stone = k.group(() => { k.ico(mat('#9a948a', { flatShading: true }), 0.9, [0, 0.75, 0], 1).scale.set(1.2, 0.9, 0.4); k.box('#3a352e', 0.5, 0.07, 0.05, [0, 0.85, 0.36]); k.box('#3a352e', 0.07, 0.5, 0.05, [0, 0.85, 0.36]); });
      const leaf = k.group(() => { k.box('#d8b46a', 2.6, 0.03, 0.45, [0, 0.6, 0]); for (const x of [-0.6, 0.6]) k.rod('#7a5233', 0.02, 0.5, [x, 0.6, 0], [Math.PI / 2, 0, 0]); k.box('#8c6a3a', 0.06, 0.6, 0.06, [-1.0, 0.3, 0]); k.box('#8c6a3a', 0.06, 0.6, 0.06, [1.0, 0.3, 0]); });
      const leafK = k.text('ক খ গ', 0.34, [0, 0.66, 0], '#3a2414', null); leafK.material.rotation = 0;
      const press = k.group(() => { k.box('#5a4a3a', 1.4, 0.3, 1.0, [0, 0.15, 0]); k.box('#3a3a40', 0.2, 1.4, 0.2, [-0.5, 1.0, 0]); k.box('#3a3a40', 0.2, 1.4, 0.2, [0.5, 1.0, 0]); k.box('#3a3a40', 1.2, 0.2, 0.3, [0, 1.7, 0]); k.box('#f3efe6', 0.8, 0.02, 0.6, [0, 0.31, 0]); });
      const plate = k.box('#6a6a72', 0.9, 0.15, 0.6, [0, 1.0, 0]);
      const printed = card(k, 'ক', 0.6, 0.6, [0.9, 1.0, 0.5], '#f3efe6', '#1d1d24');
      const screen = k.group(() => { k.box('#1d2433', 1.6, 1.05, 0.06, [0, 1.0, 0]); k.box('#2a2a30', 0.1, 0.5, 0.1, [0, 0.25, 0]); k.box('#2a2a30', 0.6, 0.04, 0.3, [0, 0.02, 0]); });
      const scr = card(k, 'ক', 0.7, 0.7, [0, 1.0, 0.05], '#e8f4ff', '#1d2433');
      const label = card(k, 'ব্রাহ্মী', 1.4, 0.45, [0, 2.3, 0], '#b4437e', '#ffffff');
      const kid = pawn(k, { shirt: '#2f8a5a' }, [-1.5, 0, 0.5], 0.5);
      const S = [[stone], [leaf, leafK], [press, plate, printed], [screen, scr]];
      return (p, t) => {
        const i = at(p, 4); S.forEach((g, j) => g.forEach((x) => { x.visible = j === i; }));
        label.set(['ব্রাহ্মী', 'পুঁথি', 'ছাপাখানা', 'পর্দা'][i]!);
        plate.position.y = 0.95 - Math.abs(Math.sin(t * 2)) * 0.55; printed.rotation.y = Math.sin(t) * 0.2;
        kid.arms(0.2, 1.2); kid.mood(1);
      };
    },
  },

  // Phrases as printed in the Sylheti (Wikivoyage, Omniglot, Wikiversity) and Chittagonian
  // (Wikivoyage; IIUC Studies paper on nasal vowels) sources. Do not add one without a source.
  'আঞ্চলিক ভাষা': {
    ctl: 'কোন অঞ্চল', ends: ['প্রমিত', 'চট্টগ্রাম'], start: 0, steps: 3,
    say: (p) => ['প্রমিত বাংলায়: তুমি কেমন আছ? বই, খবর, স্কুলে এই রূপটাই চলে।', 'সিলেটে অনেকে বলেন: তুমি ভালা আছো নি? মানে, তুমি ভালো আছ তো?', 'চট্টগ্রামে অনেকে বলেন: তুঁই কেন আছো? উত্তর: আঁই গম আছি। এখানে “গম” মানে ভালো! কোনো রূপই ভুল নয়।'][at(p, 3)]!,
    goals: [
      { ask: 'চা-বাগানের দেশ সিলেটে গিয়ে প্রশ্নটা শোনো।', at: [0.45, 0.55], yes: 'সিলেটি: ভালা আছো নি? উত্তরে বলে, ভালা আছি!' },
      { ask: 'পাহাড় আর সাগরের চট্টগ্রামে যাও।', at: [0.95, 1], yes: 'চাটগাঁইয়া: তুঁই কেন আছো? এখানে “কেন” মানে কেমন।' },
    ],
    build(k) {
      slab(k, 4.0, 1.8, '#7aa95c');
      const city = k.group(() => { [[-1.4, 1.2], [-0.9, 1.7], [1.0, 1.4], [1.5, 1.0]].forEach(([x, h]) => { k.box('#b8c0cc', 0.45, h!, 0.45, [x!, h! / 2, -0.5]); for (let j = 1; j < h! * 3; j++) k.box('#ffe9a8', 0.3, 0.05, 0.02, [x!, j * 0.3, -0.27]); }); });
      const tea = k.group(() => { for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) k.ball('#2f7a3a', 0.2, [-1.6 + c * 0.65, 0.15 + r * 0.05, -0.6 + r * 0.25]).scale.set(1.3, 0.6, 1); tree(k, [1.6, 0, -0.7], 0.8); });
      const ctg = k.group(() => { k.cone('#4f8a4a', 0.9, 1.4, [-1.3, 0.7, -0.6]); k.cone('#5f9a5a', 0.7, 1.0, [-0.5, 0.5, -0.75]); k.box('#3b82c4', 1.6, 0.04, 0.9, [1.2, 0.02, -0.3]); boat(k, [1.2, 0.04, -0.3], 0.7); });
      const a = pawn(k, { shirt: '#3f8fd0' }, [-0.6, 0, 0.5], 0.5), b = pawn(k, { shirt: '#e76f51', long: true }, [0.6, 0, 0.5], -0.5);
      const q = bubble(k, 'তুমি কেমন আছ?', 0.32, [-0.6, 1.95, 0.5]), r = bubble(k, 'ভালো আছি!', 0.3, [0.7, 1.45, 0.5]);
      const place = card(k, 'প্রমিত বাংলা', 1.8, 0.5, [0, 2.6, 0], '#b4437e', '#ffffff');
      return (p, t) => {
        const i = at(p, 3); city.visible = i === 0; tea.visible = i === 1; ctg.visible = i === 2;
        q.set(['তুমি কেমন আছ?', 'তুমি ভালা আছো নি?', 'তুঁই কেন আছো?'][i]!); r.set(['ভালো আছি!', 'ভালা আছি!', 'আঁই গম আছি!'][i]!);
        place.set(['প্রমিত বাংলা', 'সিলেটি', 'চাটগাঁইয়া'][i]!);
        a.arms(0.2, 0.9); b.arms(0.2, 1.4 + Math.sin(t * 3) * 0.2); a.mood(1); b.mood(1);
      };
    },
  },

  'আন্তর্জাতিক মাতৃভাষা দিবস': {
    ctl: 'কত দেশের শিশু যোগ দিল', ends: ['শুধু আমরা', 'সারা পৃথিবী'], start: 0,
    say: (p) => { const n = 1 + Math.round(p * 5); return n === 1 ? 'একুশে ফেব্রুয়ারি শুধু আমাদের দিন ছিল। মা ডাকি আমরা বাংলায়।' : n < 6 ? `${num(n)} ভাষার শিশু মা ডাকছে নিজের ভাষায়। ১৯৯৯ সালে ইউনেস্কো একুশকে দিল বিশ্বের স্বীকৃতি।` : 'সারা পৃথিবী! ২০০০ সাল থেকে প্রতি বছর ২১ ফেব্রুয়ারি আন্তর্জাতিক মাতৃভাষা দিবস।'; },
    goals: [
      { ask: 'সারা পৃথিবীর শিশুদের এই দিনে যোগ দেওয়াও।', at: [0.92, 1], yes: 'সব ভাষাই কারও না কারও মায়ের ভাষা।' },
      { ask: 'আবার শুধু বাংলায় ফিরে যাও।', at: [0, 0.08], yes: 'এই দিনের শুরু আমাদের একুশ থেকে।' },
    ],
    build(k) {
      const globe = k.group(() => { k.ball(mat('#3b82c4', { roughness: 0.4 }), 0.75); for (const [x, y, z, s] of [[0.3, 0.3, 0.55, 0.35], [-0.4, -0.1, 0.55, 0.3], [0.1, -0.45, 0.55, 0.25], [-0.5, 0.45, 0.3, 0.25], [0.6, -0.2, -0.3, 0.3]] as const) k.ball('#5aa04a', s, [x, y, z]).scale.set(1, 0.8, 0.35); }, [0, 1.15, -0.2]);
      k.lathe('#c9ced8', [[0, 0], [0.4, 0], [0.35, 0.08], [0.1, 0.12], [0.06, 0.4], [0, 0.4]], [0, 0, -0.2]);
      const W = ['মা', 'Mother', 'Mère', 'Madre', 'Mutter', 'Mama'];
      const kids = W.map((_, i) => pawn(k, { shirt: SHIRTS[(i + 1) % 8]!, long: i % 2 === 1, skin: ['#c98b5a', '#f0c8a0', '#e0b090', '#c08060', '#f2d0b0', '#8a5a3a'][i] }, [0, 0, 0]));
      const tags = W.map((w) => bubble(k, w, 0.28, [0, 0, 0]));
      const ring = k.ring(glow('#ffd35a', 0.6) as never, 1.45, 0.03, [0, 0.03, -0.2]);
      const date = card(k, '২১ ফেব্রুয়ারি', 1.8, 0.5, [0, 2.55, -0.2], '#b4437e', '#ffffff');
      return (p, t) => {
        const n = 1 + Math.round(p * 5);
        kids.forEach((c, i) => {
          const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.62, x = Math.cos(a) * 1.4 * -1, z = -0.2 - Math.sin(a) * 1.0;
          c.visible = tags[i]!.visible = i < n; c.position.set(Math.sin((i - (n - 1) / 2) * 0.62) * 1.5, 0, -0.2 + Math.cos((i - (n - 1) / 2) * 0.62) * 0.9); c.rotation.y = Math.atan2(-c.position.x, 0.2 - c.position.z) * 0.6;
          c.arms(1.6 + Math.sin(t * 3 + i) * 0.2, 1.6 + Math.sin(t * 3 + i + 1) * 0.2); c.mood(1); void x; void z;
          tags[i]!.position.set(c.position.x, 1.55 + (i % 2) * 0.3, c.position.z + 0.1);
        });
        globe.rotation.y = t * 0.3; ring.visible = n === 6; ring.rotation.z = t * 0.2; date.visible = true;
      };
    },
  },
};

export default scenes;
