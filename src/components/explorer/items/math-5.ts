/** টাকা-পয়সা: notes, coins, a bill, change, a sale, a budget, savings and needs before wants, all with real sums. */
import { type CategoryScenes, clamp, ramp, bn, mat, glow, metal, type V3, type Group } from './kit';
import { paint, write, slate, coin, note, kid, type Paint } from './math-parts';
import type { Kit } from './kit';

const NOTES = [2, 5, 10, 20, 50, 100, 200, 500, 1000];
/** Pale tints only so each value looks different; they are not the real colours of the notes. */
const TINT: Record<number, string> = { 1: '#e9e2c9', 2: '#f3d9c4', 5: '#f0c9b8', 10: '#e8cfe0', 20: '#d6e4c4', 50: '#cfd8ec', 100: '#c9e3df', 200: '#e6d7b8', 500: '#d9d2ec', 1000: '#f0dcc0' };

/** A banknote standing up whose value can change. */
function bill(k: Kit, w: number, pos: V3): Group & { set(v: number): void } {
  const h = w * 0.46; let face!: Paint;
  const g = k.group(() => {
    k.box('#f3efe2', w, h, 0.012);
    face = paint(k, w, h, () => {}, [0, 0, 0.0075], [0, 0, 0], 512);
  }, pos) as Group & { set(v: number): void };
  g.set = (v) => face.draw((c, W, H) => {
    c.fillStyle = TINT[v] ?? '#e0e0e0'; c.fillRect(W * 0.03, H * 0.06, W * 0.94, H * 0.88);
    c.strokeStyle = '#2c3a2a'; c.lineWidth = H * 0.025; c.strokeRect(W * 0.06, H * 0.12, W * 0.88, H * 0.76);
    c.beginPath(); c.arc(W * 0.3, H * 0.5, H * 0.24, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.6)'; c.fill();
    write(c, bn(v), W * 0.68, H * 0.45, H * 0.42, '#2c3a2a', W * 0.4); write(c, 'টাকা', W * 0.68, H * 0.76, H * 0.15, '#2c3a2a');
  });
  return g;
}
/** Simple shop things, each about 0.4 tall, standing on y = 0. */
function thing(k: Kit, kind: string, pos: V3): Group {
  return k.group(() => {
    switch (kind) {
      case 'পেন্সিল': k.rod('#f0b429', 0.04, 0.5, [0, 0.04, 0], [0, 0, Math.PI / 2]); k.cone('#e9c9a0', 0.04, 0.1, [0.3, 0.04, 0], [0, 0, -Math.PI / 2]); break;
      case 'কলা': for (let i = 0; i < 4; i++) k.tube('#f2d04a', [[-0.2, 0.05, (i - 1.5) * 0.08], [0, 0.12, (i - 1.5) * 0.08], [0.2, 0.25, (i - 1.5) * 0.08]], 0.045); break;
      case 'ঝালমুড়ি': k.cone('#e9dcc0', 0.15, 0.4, [0, 0.2, 0], [Math.PI, 0, 0]); k.ball('#d9a35a', 0.15, [0, 0.4, 0]); break;
      case 'খাতা': k.box('#3f8fd0', 0.4, 0.06, 0.3, [0, 0.03, 0]); k.box('#ffffff', 0.38, 0.05, 0.28, [0.005, 0.035, 0]); break;
      case 'ঘুড়ি': k.shape('#e5484d', [[0, 0.5], [0.2, 0.25], [0, 0], [-0.2, 0.25]], 0.02, [0, 0, 0]); k.box('#ffd24a', 0.01, 0.5, 0.03, [0, 0.25, 0.02]); break;
      case 'আইসক্রিম': k.cone('#d4a373', 0.09, 0.28, [0, 0.14, 0], [Math.PI, 0, 0]); k.ball('#f7b6d2', 0.1, [0, 0.32, 0]); break;
      case 'চাল': k.taper('#e9dcc0', 0.17, 0.22, 0.42, [0, 0.21, 0]); k.ball('#fffaf0', 0.15, [0, 0.43, 0]); break;
      case 'বই': k.box('#8a5cd6', 0.36, 0.1, 0.28, [0, 0.05, 0]); k.box('#2fa08c', 0.36, 0.1, 0.28, [0, 0.15, 0], [0, 0.2, 0]); break;
      case 'ওষুধ': k.box('#ffffff', 0.32, 0.2, 0.2, [0, 0.1, 0]); k.box('#e5484d', 0.12, 0.04, 0.01, [0, 0.1, 0.1]); k.box('#e5484d', 0.04, 0.12, 0.01, [0, 0.1, 0.1]); break;
      case 'খেলনা': k.box('#e5484d', 0.4, 0.14, 0.22, [0, 0.12, 0]); k.box('#ff8f86', 0.22, 0.1, 0.2, [-0.03, 0.23, 0]); for (const x of [-0.13, 0.13]) for (const z of [-0.11, 0.11]) k.rod('#1d2433', 0.05, 0.03, [x, 0.05, z], [Math.PI / 2, 0, 0]); break;
    }
  }, pos);
}

const SHOP: [string, number][] = [['পেন্সিল', 8], ['কলা', 12], ['ঝালমুড়ি', 15], ['খাতা', 25], ['ঘুড়ি', 35], ['আইসক্রিম', 40]];
const COMBOS: number[][] = [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1], [2, 2, 2, 2, 2], [5, 2, 2, 1], [2, 2, 2, 2, 1, 1], [5, 5]];
const NEEDS: [string, number][] = [['চাল', 60], ['বই', 80], ['ওষুধ', 30]];
const WANTS: [string, number][] = [['আইসক্রিম', 40], ['খেলনা', 90]];
function shopping(money: number) {
  let left = money; const got: boolean[] = [];
  for (const [, c] of [...NEEDS, ...WANTS]) { const ok = c <= left && (got.length < 3 || got.slice(0, 3).every(Boolean)); got.push(ok); if (ok) left -= c; }
  return { got, left };
}
function changeParts(c: number) { const out: number[] = []; for (const v of [20, 10, 5, 2, 1]) while (c >= v) { out.push(v); c -= v; } return out; }

const scenes: CategoryScenes = {
  'নোট চেনা': {
    ctl: 'কোন নোট', ends: ['২ টাকা', '১০০০ টাকা'], start: 0.125, steps: 9, eye: 30,
    say: (p) => {
      const v = NOTES[Math.round(p * 8)]!;
      return v <= 100 ? `${bn(v)} টাকার নোট। এমন ${bn(100 / v)}টা নোট মিলে ১০০ টাকা: ${bn(100 / v)} × ${bn(v)} = ১০০।`
        : `${bn(v)} টাকার একটা নোট = ${bn(v / 100)}টা ১০০ টাকার নোট। বড় সংখ্যাটা দেখে নোট চেনো।`;
    },
    goals: [
      { ask: 'কোন নোটের ঠিক ৫টা মিলে ১০০ টাকা হয়?', at: [0.37, 0.38], yes: '৫ × ২০ = ১০০।' },
      { ask: 'কোন একটা নোট দশটা ১০০ টাকার নোটের সমান?', at: [0.99, 1], yes: '১০০০ টাকার নোট = ১০ × ১০০ টাকা।' },
    ],
    build(k) {
      const big = bill(k, 1.7, [-1.05, 1.0, 0]);
      k.box('#8a5a34', 4.2, 0.08, 1.2, [0, 0.04, 0]);
      const pile = paint(k, 2.0, 1.25, () => {}, [1.1, 1.0, 0], [0, 0, 0], 512);
      const eq = slate(k, '', 2.4, 0.42, [0, 2.05, 0], '#ffd24a');
      let prev = -1;
      return (p) => {
        const v = NOTES[Math.round(p * 8)]!; if (v === prev) return; prev = v; big.set(v);
        const each = v <= 100 ? v : 100, n = v <= 100 ? 100 / v : v / 100, cols = n > 25 ? 10 : n > 9 ? 5 : n > 4 ? 3 : 2, rows = Math.ceil(n / cols);
        pile.draw((c, W, H) => {
          const cw = W / cols, rh = Math.min(H / rows, cw * 0.5);
          for (let i = 0; i < n; i++) {
            const x = (i % cols) * cw, y = Math.floor(i / cols) * rh + (H - rows * rh) / 2;
            c.fillStyle = TINT[each]!; c.fillRect(x + cw * 0.06, y + rh * 0.08, cw * 0.88, rh * 0.84);
            c.strokeStyle = '#2c3a2a'; c.lineWidth = 2; c.strokeRect(x + cw * 0.06, y + rh * 0.08, cw * 0.88, rh * 0.84);
            write(c, bn(each), x + cw / 2, y + rh / 2, rh * 0.5, '#2c3a2a', cw * 0.8);
          }
        });
        eq.set(v <= 100 ? `${bn(n)} × ${bn(v)} = ১০০ টাকা` : `${bn(v)} = ${bn(n)} × ১০০ টাকা`);
      };
    },
  },

  'কয়েন চেনা': {
    ctl: '১০ টাকা কীভাবে', ends: ['সব ১ টাকা', 'দুটো ৫ টাকা'], start: 0, steps: 5, eye: 58,
    say: (p) => {
      const c = COMBOS[Math.round(p * 4)]!;
      return `${c.map(bn).join(' + ')} = ১০ টাকা, ${bn(c.length)}টা কয়েনে। কয়েনের গায়ের সংখ্যাই তার দাম, আকার নয়।`;
    },
    goals: [
      { ask: 'সবচেয়ে কম কয়েনে ১০ টাকা বানাও।', at: [0.99, 1], yes: 'দুটো ৫ টাকার কয়েন: ৫ + ৫ = ১০।' },
      { ask: 'তিন রকম কয়েন মিলিয়ে ১০ টাকা।', at: [0.49, 0.51], yes: '৫ + ২ + ২ + ১ = ১০, তিন রকম কয়েন।' },
    ],
    build(k) {
      k.box('#8a5a34', 4.0, 0.08, 1.8, [0, 0.04, 0]);
      const R: Record<number, number> = { 1: 0.22, 2: 0.26, 5: 0.31 };
      const pool: Record<number, Group[]> = { 1: [], 2: [], 5: [] };
      for (const v of [1, 2, 5]) for (let i = 0; i < (v === 1 ? 10 : v === 2 ? 5 : 2); i++) pool[v]!.push(coin(k, v, R[v]!, [0, 0.08, 0], v === 5 ? '#d8c27a' : '#c9ccd3'));
      const sum = slate(k, '', 3.2, 0.45, [0, 0.33, -0.95], '#ffd24a');
      let prev = -1, s = 9;
      return (p, _t, dt) => {
        const i = Math.round(p * 4), c = COMBOS[i]!; if (i !== prev) { prev = i; s = 0; sum.set(c.every((v) => v === c[0]) ? `${bn(c.length)} × ${bn(c[0]!)} = ১০ টাকা` : `${c.map(bn).join(' + ')} = ১০ টাকা`); } s += dt;
        const used: Record<number, number> = { 1: 0, 2: 0, 5: 0 };
        const per = c.length > 5 ? 5 : c.length, rows = Math.ceil(c.length / per), gap = 0.72;
        for (const v of [1, 2, 5]) pool[v]!.forEach((g) => { g.visible = false; g.position.set(0, 0.08, 0); });
        c.forEach((v, j) => {
          const g = pool[v]![used[v]!++]!, col = j % per, row = Math.floor(j / per);
          g.visible = true; g.position.set((col - (per - 1) / 2) * gap, 0.08 + (1 - ramp(s, j * 0.06, j * 0.06 + 0.3)) * 0.8, (row - (rows - 1) / 2) * 0.6 + 0.1);
        });
      };
    },
  },

  'কেনাকাটা': {
    ctl: 'কয়টা জিনিস কিনবে', ends: ['০', '৬'], start: 1 / 6, steps: 7, eye: 30,
    say: (p) => {
      const n = Math.round(p * 6), tot = SHOP.slice(0, n).reduce((a, [, c]) => a + c, 0);
      return n === 0 ? 'ঝুড়ি খালি। পকেটে আছে ১০০ টাকা। একটা একটা করে কেনো।'
        : `${SHOP.slice(0, n).map(([, c]) => bn(c)).join(' + ')} = ${bn(tot)} টাকা। ${tot <= 100 ? `১০০ থেকে বাকি থাকে ${bn(100 - tot)} টাকা।` : `${bn(tot - 100)} টাকা কম পড়ছে!`}`;
    },
    goals: [
      { ask: '১০০ টাকায় এই সারির সবচেয়ে বেশি কয়টা জিনিস কেনা যায়?', at: [0.83, 0.84], yes: '৫টা: মোট ৯৫ টাকা, বাকি ৫। ষষ্ঠটায় টাকা কম পড়ে।' },
      { ask: 'বিল যখন ঠিক ৬০ টাকা, থামো।', at: [0.66, 0.67], yes: '৮ + ১২ + ১৫ + ২৫ = ৬০।' },
    ],
    build(k) {
      k.box('#a0703f', 4.0, 0.7, 1.0, [0, 0.35, -0.3]);
      k.box('#8a5a34', 4.0, 0.06, 1.0, [0, 0.73, -0.3]);
      const things = SHOP.map(([name, c], i) => {
        const x = -1.6 + i * 0.64;
        k.tile(`${bn(c)} ৳`, 0.48, 0.22, [x, 0.5, 0.21], '#fdf6e3', '#1d2433', 0.03);
        return thing(k, name, [x, 0.76, -0.35]);
      });
      const basket = k.group(() => { k.lathe('#c08a4a', [[0, 0], [0.55, 0], [0.7, 0.35], [0.72, 0.36]], [0, 0, 0]); }, [1.0, 0, 1.2]);
      void basket;
      const bill = slate(k, '', 2.6, 0.42, [0, 1.65, -0.5], '#ffd24a');
      const kid1 = kid(k, '#3f8fd0', [-1.6, 0, 1.2], 0.6);
      let prev = -1, s = 9;
      return (p, _t, dt) => {
        const n = Math.round(p * 6); if (n !== prev) { prev = n; s = 0; } s += dt;
        const tot = SHOP.slice(0, n).reduce((a, [, c]) => a + c, 0);
        things.forEach((g, i) => {
          const x0 = -1.6 + i * 0.64, bought = i < n, u = bought ? (i === n - 1 ? ramp(s, 0, 0.6) : 1) : 0;
          const bx = 1.0 + ((i % 3) - 1) * 0.3, bz = 1.2 + (Math.floor(i / 3) - 0.5) * 0.3;
          g.position.set(x0 + (bx - x0) * u, 0.76 + (0.1 - 0.76) * u + Math.sin(u * Math.PI) * 0.5, -0.35 + (bz + 0.35) * u);
        });
        bill.set(n === 0 ? 'পকেটে ১০০ টাকা' : tot <= 100 ? `মোট ${bn(tot)}, বাকি ${bn(100 - tot)}` : `মোট ${bn(tot)}: ${bn(tot - 100)} টাকা কম!`);
        kid1.happy(tot <= 100 ? 1 : -1);
      };
    },
  },

  'বাকি টাকা': {
    ctl: 'জিনিসের দাম', ends: ['১ টাকা', '৫০ টাকা'], start: 0.5, steps: 50, eye: 26,
    say: (p) => {
      const c = 1 + Math.round(p * 49), ch = 50 - c, parts = changeParts(ch);
      return ch === 0 ? 'দাম ঠিক ৫০ টাকা। ৫০ টাকার নোট দিলে কিছুই ফেরত আসে না।'
        : `দাম ${bn(c)}, দিলে ৫০। ফেরত ৫০ − ${bn(c)} = ${bn(ch)} টাকা: ${parts.map(bn).join(' + ')}।`;
    },
    goals: [
      { ask: 'এমন দাম বেছে নাও যাতে ঠিক ১৫ টাকা ফেরত আসে।', at: [0.69, 0.7], yes: '৫০ − ৩৫ = ১৫। ৩৫ থেকে গুনে ৫০ পর্যন্ত: ৫ আর ১০।' },
      { ask: 'কোন দামে কোনো টাকা ফেরত আসে না?', at: [0.995, 1], yes: '৫০ − ৫০ = ০। ঠিক দাম দিলে ফেরত শূন্য।' },
    ],
    build(k) {
      k.box('#a0703f', 4.2, 0.08, 1.6, [0, 0.04, 0]);
      note(k, 50, 1.0, [-1.45, 0.5, -0.3], TINT[50]);
      k.text('দিলাম', 0.26, [-1.45, 0.95, -0.3], '#ffffff');
      const price = k.tile('', 0.9, 0.42, [-0.3, 0.75, -0.3], '#fdf6e3', '#c0473e', 0.06);
      thing(k, 'ঘুড়ি', [-0.3, 0.1, -0.3]).scale.setScalar(1.3);
      const pools: Record<number, Group[]> = {
        20: [note(k, 20, 0.7, [0, 0, 0], TINT[20]), note(k, 20, 0.7, [0, 0, 0], TINT[20])], 10: [note(k, 10, 0.7, [0, 0, 0], TINT[10])],
        5: [coin(k, 5, 0.2, [0, 0, 0], '#d8c27a')], 2: [coin(k, 2, 0.17), coin(k, 2, 0.17)], 1: [coin(k, 1, 0.15)],
      };
      const tag = k.text('', 0.3, [1.15, 1.2, 0], '#57e4a0');
      let prev = -1, s = 9;
      return (p, _t, dt) => {
        const c = 1 + Math.round(p * 49), ch = 50 - c; if (c !== prev) { prev = c; s = 0; price.set(`দাম ${bn(c)}`); tag.set(`ফেরত ${bn(ch)}`); } s += dt;
        const parts = changeParts(ch), used: Record<number, number> = { 20: 0, 10: 0, 5: 0, 2: 0, 1: 0 };
        for (const v of [20, 10, 5, 2, 1]) pools[v]!.forEach((g) => { g.visible = false; g.position.set(1.15, 0.3, 0); });
        let nx = 0, cx = 0;
        parts.forEach((v, j) => {
          const g = pools[v]![used[v]!++]!, drop = (1 - ramp(s, j * 0.12, j * 0.12 + 0.3)) * 0.6; g.visible = true;
          if (v >= 10) { g.position.set(0.75 + (nx % 2) * 0.78, 0.55 + Math.floor(nx / 2) * 0.36 + drop, -0.25); nx++; }
          else { g.position.set(0.55 + cx * 0.42, 0.08 + drop, 0.45); cx++; }
        });
      };
    },
  },

  'ছাড়': {
    ctl: 'কত শতাংশ ছাড়', ends: ['০%', '৫০%'], start: 0.2, steps: 11, eye: 22,
    say: (p) => {
      const d = Math.round(p * 10) * 5, off = 2 * d;
      return d === 0 ? 'কোনো ছাড় নেই: জামার দাম পুরো ২০০ টাকা।'
        : `${bn(d)}% ছাড় মানে প্রতি ১০০ টাকায় ${bn(d)} টাকা কম। ২০০ টাকায় ${bn(off)} টাকা কম, দিতে হবে ${bn(200 - off)} টাকা।`;
    },
    goals: [
      { ask: '৩০ টাকা বাঁচাতে কত শতাংশ ছাড় লাগবে?', at: [0.29, 0.31], yes: '২০০-র ১৫% = ৩০। দাম হলো ১৭০ টাকা।' },
      { ask: 'অর্ধেক দামে জামাটা কেনো।', at: [0.99, 1], yes: '৫০% ছাড়: ২০০-র অর্ধেক, ১০০ টাকা।' },
    ],
    build(k) {
      k.rod(metal('#8c96aa'), 0.02, 1.6, [-1.2, 1.8, 0], [0, 0, Math.PI / 2]);
      k.tube(metal('#8c96aa'), [[-1.2, 1.8, 0], [-1.2, 1.7, 0], [-1.6, 1.45, 0], [-0.8, 1.45, 0], [-1.2, 1.7, 0]], 0.015);
      k.shape('#2b7de9', [[-0.45, 0], [0.45, 0], [0.45, 0.75], [0.75, 0.55], [0.9, 0.85], [0.35, 1.1], [0.15, 1.0], [-0.15, 1.0], [-0.35, 1.1], [-0.9, 0.85], [-0.75, 0.55], [-0.45, 0.75]], 0.06, [-1.2, 0.35, 0]);
      const tagP = k.tile('২০০ ৳', 0.7, 0.32, [-0.65, 0.65, 0.08], '#fdf6e3', '#1d2433', 0.03);
      void tagP;
      const sale = k.tile('', 0.8, 0.4, [-1.75, 1.2, 0.08], '#e5484d', '#ffffff', 0.04);
      const blocks = Array.from({ length: 20 }, (_, i) => k.box('#57e4a0', 0.13, 0.36, 0.2, [0.3 + i * 0.14, 0.2, 0]));
      const lab = slate(k, '', 2.9, 0.42, [1.6, 0.8, 0], '#ffd24a');
      k.text('প্রতি খণ্ড ১০ টাকা', 0.22, [1.63, -0.18, 0.3], '#ffffff');
      let prev = -1, s = 9;
      return (p, _t, dt) => {
        const d = Math.round(p * 10) * 5, off = d / 5; if (d !== prev) { prev = d; s = 0; sale.set(`${bn(d)}% ছাড়`); lab.set(`২০০ − ${bn(2 * d)} = ${bn(200 - 2 * d)} টাকা`); } s += dt;
        blocks.forEach((b, i) => {
          const gone = i >= 20 - off; (b.material as unknown as { color: { set(c: string): void } }).color.set(gone ? '#ff6b5e' : '#57e4a0');
          const u = gone ? ramp(s, 0.05, 0.4) : 0; b.scale.y = 1 - 0.65 * u; b.position.y = 0.2 - 0.13 * u;
        });
      };
    },
  },

  'বাজেট': {
    ctl: 'খাবারে কত খরচ', ends: ['০', '৮০ টাকা'], start: 0.375, steps: 9, eye: 30,
    say: (p) => {
      const f = Math.round(p * 8) * 10, save = 80 - f;
      return `হাতে ১০০ টাকা। খাতা ২০ + খাবার ${bn(f)} + জমা ${bn(save)} = ১০০। ${save === 0 ? 'কিছুই জমল না!' : f === 0 ? 'সব জমালে আজ খিদে লাগবে!' : 'খরচ বাড়ালে জমা কমে।'}`;
    },
    goals: [
      { ask: 'এমনভাবে খরচ করো যাতে ঠিক ৪০ টাকা জমে।', at: [0.49, 0.51], yes: '২০ + ৪০ + ৪০ = ১০০।' },
      { ask: 'খাতা কিনে বাকি সব খেয়ে ফেললে কত জমে?', at: [0.99, 1], yes: '২০ + ৮০ = ১০০, জমা শূন্য।' },
    ],
    build(k) {
      const bins = ['খাতা', 'খাবার', 'জমা'], X = [-1.3, 0, 1.3];
      bins.forEach((b, i) => { k.box(['#3f8fd0', '#f0a24a', '#2fa08c'][i]!, 1.1, 0.12, 0.9, [X[i]!, 0.06, 0]); k.tile(b, 0.9, 0.3, [X[i]!, 0.2, 0.5], '#fdf6e3', '#1d2433', 0.04); });
      const notes = Array.from({ length: 10 }, () => note(k, 10, 0.7, [0, 0, 0], TINT[10]));
      const tags = X.map((x) => k.text('', 0.26, [x, 1.75, 0], '#ffd24a'));
      let shown = 30;
      return (p, _t, dt) => {
        const f = Math.round(p * 8) * 10; shown += (f - shown) * Math.min(1, dt * 6 || 1);
        const nf = f / 10, cnt = [0, 0, 0];
        notes.forEach((g, i) => {
          const bin = i < 2 ? 0 : i < 2 + nf ? 1 : 2, j = cnt[bin]!++;
          g.position.set(X[bin]! + (j % 2 - 0.5) * 0.18, 0.4 + Math.floor(j / 2) * 0.12 + (j % 2) * 0.06, -0.2 + Math.floor(j / 2) * 0.03);
          g.rotation.x = -0.25;
        });
        tags[0]!.set('২০ ৳'); tags[1]!.set(`${bn(f)} ৳`); tags[2]!.set(`${bn(80 - f)} ৳`);
      };
    },
  },

  'সঞ্চয়': {
    ctl: 'কত দিন জমালে', ends: ['০ দিন', '৩০ দিন'], start: 0.1, steps: 31, eye: 28,
    say: (p) => {
      const d = Math.round(p * 30);
      return d === 0 ? 'মাটির ব্যাংক খালি। রোজ ৫ টাকা করে রাখলে কী হয় দেখো।'
        : `${bn(d)} দিন × ৫ টাকা = ${bn(5 * d)} টাকা। ${d === 30 ? 'এক মাসে ১৫০ টাকা!' : 'একটু একটু করেই অনেক হয়।'}`;
    },
    goals: [
      { ask: 'কত দিনে ৫০ টাকা জমবে?', at: [0.33, 0.34], yes: '১০ দিন × ৫ টাকা = ৫০ টাকা।' },
      { ask: '১০০ টাকার একটা গল্পের বই কিনতে কত দিন জমাতে হবে?', at: [0.66, 0.67], yes: '১০০ ÷ ৫ = ২০ দিন।' },
    ],
    build(k) {
      k.lathe('#c96f3b', [[0, 0], [0.4, 0.05], [0.6, 0.4], [0.62, 0.7], [0.45, 1.05], [0.2, 1.15], [0.12, 1.2], [0, 1.2]], [-1.3, 0, 0]);
      k.box('#3b2412', 0.22, 0.04, 0.05, [-1.3, 1.2, 0]);
      const coins = Array.from({ length: 30 }, () => coin(k, 5, 0.22, [0, 0, 0], '#d8c27a'));
      const tag = k.text('', 0.32, [0.6, 1.9, 0], '#ffd24a');
      const day = slate(k, '', 1.5, 0.4, [-1.3, 1.65, 0], '#ffffff');
      let prev = -1, s = 9;
      return (p, _t, dt) => {
        const d = Math.round(p * 30); if (d !== prev) { prev = d; s = 0; tag.set(`${bn(5 * d)} টাকা`); day.set(`${bn(d)} দিন`); } s += dt;
        coins.forEach((c, i) => {
          const col = Math.floor(i / 10), h = i % 10; c.visible = i < d;
          c.position.set(-0.2 + col * 0.6, 0.0 + h * 0.055 + (i === d - 1 ? (1 - ramp(s, 0, 0.3)) * 0.6 : 0), 0);
        });
      };
    },
  },

  'চাই বনাম দরকার': {
    ctl: 'হাতে কত টাকা', ends: ['৫০', '৩০০'], start: 0.2, steps: 26, eye: 26,
    say: (p) => {
      const m = 50 + Math.round(p * 25) * 10, { got, left } = shopping(m), needs = got.slice(0, 3).every(Boolean);
      return !needs ? `${bn(m)} টাকা। আগে দরকারি জিনিস: চাল ৬০, বই ৮০, ওষুধ ৩০, মোট ১৭০। সব দরকার এখনও মেটেনি।`
        : `${bn(m)} টাকা। দরকারি সব কেনা (১৭০)${got[3] || got[4] ? ', তারপর শখের জিনিস' : ''}। বাকি ${bn(left)} টাকা।`;
    },
    goals: [
      { ask: 'সব দরকারি জিনিস কিনতে কমপক্ষে কত টাকা লাগে?', at: [0.475, 0.485], yes: '৬০ + ৮০ + ৩০ = ১৭০ টাকা।' },
      { ask: 'দরকারি সব, আর একটা শখের আইসক্রিমও।', at: [0.635, 0.645], yes: '১৭০ + ৪০ = ২১০ টাকা।' },
    ],
    build(k) {
      k.box('#a0703f', 4.2, 0.06, 1.4, [0, 0.03, -0.2]);
      k.tile('দরকার', 1.2, 0.32, [-1.1, 1.15, -0.6], '#2fa08c', '#ffffff', 0.05);
      k.tile('চাই (শখ)', 1.2, 0.32, [1.25, 1.15, -0.6], '#f0a24a', '#ffffff', 0.05);
      const all = [...NEEDS, ...WANTS], X = [-1.75, -1.1, -0.45, 0.85, 1.6];
      const items = all.map(([n, c], i) => {
        const g = thing(k, n, [X[i]!, 0.06, -0.4]); g.scale.setScalar(1.4);
        k.tile(`${bn(c)} ৳`, 0.5, 0.22, [X[i]!, 0.2, 0.25], '#fdf6e3', '#1d2433', 0.03);
        return g;
      });
      const marks = all.map((_, i) => k.ring(glow('#57e4a0'), 0.32, 0.02, [X[i]!, 0.08, -0.4]));
      const wallet = slate(k, '', 2.4, 0.42, [0, 1.75, -0.6], '#ffd24a');
      return (p, t) => {
        const m = 50 + Math.round(p * 25) * 10, { got, left } = shopping(m);
        items.forEach((g, i) => { g.position.y = 0.06 + (got[i] ? 0.12 + Math.sin(t * 3 + i) * 0.03 : 0); g.rotation.y = got[i] ? 0.3 : 0; });
        marks.forEach((r, i) => { r.visible = got[i]!; });
        wallet.set(`হাতে ${bn(m)}, বাকি ${bn(left)}`);
      };
    },
  },
};
void clamp; void mat;
export default scenes;
