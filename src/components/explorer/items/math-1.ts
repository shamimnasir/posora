/** চার প্রক্রিয়া: adding, taking away, multiplying, sharing, carrying, borrowing, tables, remainders and the order of operations. */
import { type CategoryScenes, clamp, lerp, ramp, bn, mat, glow, glass } from './kit';
import { mangoes, many, kid, paint, write, slate, MANGO } from './math-parts';
import { BoxGeometry, CylinderGeometry } from 'three';

const U = 0.13;

const scenes: CategoryScenes = {
  'যোগ': {
    ctl: 'দ্বিতীয় থালায় কয়টা আম', ends: ['০', '৭'], start: 2 / 7, steps: 8, tap: 'থালা দুটো অদলবদল', eye: 30,
    say: (p) => {
      const b = Math.round(p * 7);
      return b === 0 ? '৩ + ০ = ৩। শূন্য যোগ করলে মোট একটুও বাড়ে না।'
        : `৩টা আম আর ${bn(b)}টা আম একসাথে: ৩ + ${bn(b)} = ${bn(3 + b)}।${b > 4 ? ' গুনে মিলিয়ে নাও!' : ''}`;
    },
    goals: [
      { ask: 'ঝুড়িতে মোট ৮টা আম চাই। দ্বিতীয় থালায় কয়টা দেবে?', at: [0.7, 0.72], yes: '৩ + ৫ = ৮। থালা অদলবদল করলেও ৫ + ৩ = ৮।' },
      { ask: 'এমন কিছু যোগ করো যাতে মোট একটুও না বাড়ে।', at: [0, 0.02], yes: 'কোনো সংখ্যার সাথে ০ যোগ করলে সেটাই থাকে।' },
    ],
    build(k) {
      const XA = -1.6, XB = -0.2, XS = 1.45;
      const plateG = () => k.lathe('#e9eef6', [[0, 0], [0.4, 0.01], [0.5, 0.08], [0.48, 0.09], [0.38, 0.03], [0, 0.03]]);
      const plates = [plateG(), plateG()];
      k.lathe('#c08a4a', [[0, 0], [0.48, 0], [0.6, 0.32], [0.56, 0.33], [0.46, 0.05], [0, 0.05]], [XS, 0, 0]);
      const signM = mat('#ffd24a', { emissive: '#a07a10', emissiveIntensity: 0.3 });
      k.box(signM, 0.32, 0.08, 0.08, [-0.9, 0.45, 0.1]); k.box(signM, 0.08, 0.32, 0.08, [-0.9, 0.45, 0.1]);
      k.box(signM, 0.32, 0.07, 0.08, [0.62, 0.5, 0.1]); k.box(signM, 0.32, 0.07, 0.08, [0.62, 0.38, 0.1]);
      const ms = mangoes(k, 20); for (let i = 0; i < 20; i++) ms.tint(i, (i < 3 || (i >= 10 && i < 13)) ? MANGO : '#9cc84a');
      const tA = k.tile('৩', 0.42, 0.42, [XA, 0.21, 0.75], '#fdf6e3', '#1d2433'), tB = k.tile('২', 0.42, 0.42, [XB, 0.21, 0.75], '#fdf6e3', '#1d2433'), tS = k.tile('৫', 0.5, 0.42, [XS, 0.21, 0.75], '#ffd24a', '#1d2433');
      const pile = (i: number): [number, number, number] => { const a = i * 2.39, r = i ? 0.14 + 0.06 * (i % 3) : 0; return [Math.cos(a) * r, Math.floor(i / 6) * 0.17, Math.sin(a) * r * 0.85]; };
      let s = 9, prev = -1, flip = 0, f = 0;
      return {
        update(p, _t, dt) {
          const b = Math.round(p * 7); if (b !== prev) { prev = b; s = 0; }
          s += dt; flip = Math.max(0, flip - dt); f += ((flip > 0 ? 1 : 0) - f) * Math.min(1, dt * 5 || 1);
          const xa = lerp(XA, XB, f), xb = lerp(XB, XA, f), lift = Math.sin(f * Math.PI) * 0.35;
          plates[0]!.position.set(xa, 0, -lift); plates[1]!.position.set(xb, 0, lift);
          tA.position.x = xa; tB.position.x = xb; tB.set(bn(b)); tS.set(bn(3 + b));
          for (let i = 0; i < 10; i++) {
            const left = i < 3, j = left ? i : i - 3, show = left || j < b, [px, py, pz] = pile(j), a = left ? 1 : ramp(s, j * 0.05, j * 0.05 + 0.25);
            ms.put(i, (left ? xa : xb) + px, 0.2 + py, pz + (left ? -lift : lift), show ? 0.32 * a : 0, i);
            const [bx, by, bz] = pile(left ? i : 3 + j);
            ms.put(10 + i, XS + bx * 1.1, 0.24 + by, bz, show ? 0.32 * (left ? 1 : a) : 0, i);
          }
          ms.done();
        },
        poke() { flip = 2.5; },
      };
    },
  },

  'বিয়োগ': {
    ctl: 'কয়টা লজেন্স খেলে', ends: ['একটাও না', '১০টাই'], start: 0.2, steps: 11, eye: 16,
    say: (p) => {
      const e = Math.round(p * 10);
      return e === 0 ? '১০টা লজেন্স, কেউ খায়নি। ১০ − ০ = ১০।'
        : e === 10 ? '১০ − ১০ = ০। বয়াম একদম খালি!'
        : `${bn(e)}টা খেয়ে ফেলেছ। বয়ামে বাকি ১০ − ${bn(e)} = ${bn(10 - e)}টা। মিলিয়ে দেখো: ${bn(10 - e)} + ${bn(e)} = ১০।`;
    },
    goals: [
      { ask: 'বয়ামে ঠিক ৩টা লজেন্স বাকি রাখো।', at: [0.69, 0.71], yes: '১০ − ৭ = ৩, কারণ ৩ + ৭ = ১০।' },
      { ask: 'সব খেয়ে ফেললে কত থাকে?', at: [0.99, 1], yes: 'নিজের সমান বিয়োগ করলে থাকে ০।' },
    ],
    build(k) {
      k.lathe(glass('#d8ecf6', 0.22), [[0, 0], [0.55, 0], [0.62, 0.15], [0.62, 1.15], [0.45, 1.3], [0.38, 1.42], [0.4, 1.5], [0, 1.5]], [-0.9, 0, 0]);
      k.rod('#c0473e', 0.42, 0.1, [-0.9, 1.55, 0]);
      const C = ['#e5484d', '#f0b429', '#2fa08c', '#3f8fd0', '#8a5cd6'];
      const candy = k.swarm('#ffffff', 10, 0.13, 'ball', { roughness: 0.25 }), wrap = many(k, new CylinderGeometry(0.0, 0.08, 0.12, 8), '#ffffff', 20);
      for (let i = 0; i < 10; i++) { candy.tint(i, C[i % 5]!); wrap.tint(i * 2, C[i % 5]!); wrap.tint(i * 2 + 1, C[i % 5]!); }
      const boy = kid(k, '#3f8fd0', [1.05, 0, -0.1], 0.75);
      const sum = slate(k, '১০ − ২ = ৮', 1.9, 0.46, [0.75, 1.75, -0.3], '#ffd24a');
      const at = (i: number): [number, number, number] => [-0.9 + ((i % 3) - 1) * 0.3 + (Math.floor(i / 3) % 2) * 0.12, 0.16 + Math.floor(i / 3) * 0.24, ((i * 7) % 3 - 1) * 0.15];
      const out = (i: number): [number, number, number] => [0.45 + (i % 4) * 0.32, 0.1, 0.55 + Math.floor(i / 4) * 0.22];
      let s = 9, prev = -1;
      return (p, t, dt) => {
        const e = Math.round(p * 10); if (e !== prev) { prev = e; s = 0; sum.set(`১০ − ${bn(e)} = ${bn(10 - e)}`); }
        s += dt;
        for (let i = 0; i < 10; i++) {
          const gone = i >= 10 - e, [ax, ay, az] = at(i), [ox, oy, oz] = out(9 - i), a = gone ? ramp(s, 0.05 * (9 - i), 0.05 * (9 - i) + 0.4) : 0;
          const x = lerp(ax, ox, a), y = lerp(ay, oy, a) + Math.sin(a * Math.PI) * 0.6, z = lerp(az, oz, a);
          candy.put(i, x, y, z, a > 0.98 ? 0 : 1);
          wrap.put(i * 2, x - 0.17, y, z, a > 0.98 ? 1 : 0.6, 0, Math.PI / 2); wrap.put(i * 2 + 1, x + 0.17, y, z, a > 0.98 ? 1 : 0.6, 0, -Math.PI / 2);
          if (a > 0.98) candy.put(i, x, y + 0.02, z, 0.55);
        }
        candy.done(); wrap.done();
        boy.happy(e ? 1 : 0.2); boy.wave(e ? 0.3 + Math.abs(Math.sin(t * 3)) * 0.3 : 0, 0);
      };
    },
  },

  'গুণ': {
    ctl: 'কয়টা বাক্স', ends: ['১', '৬'], start: 0, steps: 6, eye: 38,
    say: (p) => {
      const n = Math.round(p * 5) + 1;
      return n === 1 ? '১টা বাক্সে ৪টা মার্বেল: ১ × ৪ = ৪।'
        : `${bn(n)}টা বাক্সে ৪টা করে: ${Array(n).fill('৪').join(' + ')} = ${bn(n)} × ৪ = ${bn(4 * n)}।`;
    },
    goals: [
      { ask: 'মোট ২০টা মার্বেল চাই। কয়টা বাক্স লাগবে?', at: [0.79, 0.81], yes: '৫ × ৪ = ২০, মানে ৪ পাঁচবার যোগ।' },
      { ask: 'এবার ঠিক ১২টা বানাও।', at: [0.39, 0.41], yes: '৩ × ৪ = ১২। ৪ + ৪ + ৪ লেখার ছোট রাস্তা।' },
    ],
    build(k) {
      const boxes = many(k, new BoxGeometry(0.6, 0.12, 0.6), '#c08a4a', 6);
      const ms = k.swarm('#ffffff', 24, 0.12, 'ball', { roughness: 0.15 });
      const C = ['#3f8fd0', '#e5484d', '#2fa08c', '#f0b429'];
      for (let i = 0; i < 24; i++) ms.tint(i, C[i % 4]!);
      const sum = slate(k, '১ × ৪ = ৪', 2.0, 0.5, [0, 0.7, -0.75], '#ffd24a');
      let s = 9, prev = -1;
      return (p, _t, dt) => {
        const n = Math.round(p * 5) + 1; if (n !== prev) { prev = n; s = 0; sum.set(`${bn(n)} × ৪ = ${bn(4 * n)}`); }
        s += dt;
        for (let b = 0; b < 6; b++) {
          const x = (b - 2.5) * 0.7, a = b < n ? ramp(s, b * 0.08, b * 0.08 + 0.3) : 0;
          boxes.put(b, x, 0.06, 0, b < n ? 1 : 0);
          for (let j = 0; j < 4; j++) ms.put(b * 4 + j, x + (j % 2 - 0.5) * 0.27, 0.25 + (1 - a) * 0.6, (Math.floor(j / 2) - 0.5) * 0.27, b < n ? a : 0);
        }
        boxes.done(); ms.done();
      };
    },
  },

  'ভাগ': {
    ctl: 'কয়জনে ভাগ করবে', ends: ['১ জন', '৬ জন'], start: 0, steps: 5, tap: 'আবার ভাগ করো', eye: 34,
    say: (p) => {
      const n = [1, 2, 3, 4, 6][Math.round(p * 4)]!;
      return n === 1 ? 'একাই খেলে ১২টাই তোমার। ১২ ÷ ১ = ১২।'
        : `১২টা চকলেট ${bn(n)} জনে সমান ভাগ: প্রত্যেকে ${bn(12 / n)}টা। ১২ ÷ ${bn(n)} = ${bn(12 / n)}, কারণ ${bn(n)} × ${bn(12 / n)} = ১২।`;
    },
    goals: [
      { ask: 'প্রত্যেকে যেন ঠিক ৩টা করে পায়।', at: [0.74, 0.76], yes: '১২ ÷ ৪ = ৩, কারণ ৪ × ৩ = ১২।' },
      { ask: 'সবাই সমান পাবে, কিন্তু প্রত্যেকের ভাগে সবচেয়ে কম।', at: [0.99, 1], yes: 'যত বেশি জনে ভাগ, প্রত্যেকে তত কম পায়।' },
    ],
    build(k) {
      k.box('#8c5a34', 4.0, 0.08, 1.0, [0, 0.46, 0.25]); for (const x of [-1.85, 1.85]) for (const z of [-0.1, 0.6]) k.box('#6f4526', 0.08, 0.44, 0.08, [x, 0.22, z]);
      const C = ['#3f8fd0', '#e5484d', '#2fa08c', '#f0b429', '#8a5cd6', '#e9873a'];
      const kids = C.map((c, i) => kid(k, c, [0, 0, -0.45], 0.62, { long: i % 2 === 1 }));
      const plates = many(k, new CylinderGeometry(0.26, 0.22, 0.03, 24), '#f3f6fb', 6);
      const choc = many(k, new BoxGeometry(0.13, 0.05, 0.22), mat('#6b3a22', { roughness: 0.4 }), 12);
      const sum = slate(k, '১২ ÷ ১ = ১২', 1.9, 0.48, [0, 1.6, -0.7], '#ffd24a');
      let s = 9, prev = -1;
      return {
        update(p, _t, dt) {
          const n = [1, 2, 3, 4, 6][Math.round(p * 4)]!; if (n !== prev) { prev = n; s = 0; sum.set(`১২ ÷ ${bn(n)} = ${bn(12 / n)}`); }
          s += dt; const gap = Math.min(0.66, 3.7 / n);
          kids.forEach((g, i) => { g.visible = i < n; g.position.x = (i - (n - 1) / 2) * gap; g.happy(ramp(s, 0.8, 1) > 0.5 ? 1 : 0.2); });
          for (let i = 0; i < 6; i++) plates.put(i, (i - (n - 1) / 2) * gap, 0.52, 0.4, i < n ? 1 : 0);
          plates.done();
          for (let c = 0; c < 12; c++) {
            const who = c % n, row = Math.floor(c / n), a = ramp(s, c * 0.05, c * 0.05 + 0.25);
            const px = (who - (n - 1) / 2) * gap + ((row % 2) - 0.5) * 0.15 * (n > 1 ? 1 : 0) + (n === 1 ? ((c % 4) - 1.5) * 0.15 : 0), py = 0.56 + (n === 1 ? Math.floor(c / 4) : Math.floor(row / 2)) * 0.055;
            choc.put(c, lerp(0, px, a), lerp(1.0, py, a), lerp(0.75, 0.4, a), 1, (c % 3) * 0.2);
          }
          choc.done();
        },
        poke() { s = 0; },
      };
    },
  },

  'হাতে রাখা': {
    ctl: 'দ্বিতীয় সংখ্যার একক', ends: ['৪০', '৪৯'], start: 8 / 9, steps: 10, tap: 'আবার যোগ করো',
    say: (p) => {
      const d = Math.round(p * 9), u = 7 + d;
      return u >= 10 ? `৭ + ${bn(d)} = ${bn(u)}: ${bn(u - 10)} লিখে ১ দশক হাতে রাখো। দশকে ৩ + ৪ + ১ = ৮। উত্তর ${bn(77 + d)}।`
        : `৭ + ${bn(d)} = ${bn(u)}, দশের কম, তাই হাতে কিছু নেই। দশকে ৩ + ৪ = ৭। উত্তর ${bn(77 + d)}।`;
    },
    goals: [
      { ask: '৩৭-এর সাথে এমন সংখ্যা যোগ করো যাতে হাতে রাখতেই না হয়।', at: [0, 0.23], yes: 'এককে ৯-এর বেশি না হলে হাতে রাখার দরকার নেই।' },
      { ask: 'যোগফলের একক ঘরে যেন ঠিক ০ আসে।', at: [0.33, 0.34], yes: '৭ + ৩ = ১০: পুরো দশটা একক এক দশক হয়ে গেল, এককে রইল ০।' },
    ],
    build(k) {
      const TX = -0.9, UX = 0.85;
      k.box('#3a4560', 1.5, 0.03, 0.9, [TX, 0.015, 0]); k.box('#3a4560', 1.5, 0.03, 0.9, [UX, 0.015, 0]);
      k.tile('দশক', 0.8, 0.32, [TX, 1.75, -0.3], '#22304a', '#ffffff', 0.06); k.tile('একক', 0.8, 0.32, [UX, 1.75, -0.3], '#22304a', '#ffffff', 0.06);
      const rods = many(k, new BoxGeometry(U * 0.9, U * 10 - 0.01, U * 0.9), '#ffffff', 7);
      for (let i = 0; i < 7; i++) rods.tint(i, i < 3 ? '#f0a24a' : '#57b37a');
      const cubes = k.swarm('#ffffff', 16, U * 0.45, 'box');
      const sum = slate(k, '৩৭ + ৪৮ = ৮৫', 2.2, 0.48, [0, 2.3, -0.3], '#ffd24a');
      const hand = k.text('১ হাতে', 0.3, [TX + 0.75, 1.45, 0.2], '#57e4a0');
      let s = 9, prev = -1;
      return {
        update(p, _t, dt) {
          const d = Math.round(p * 9); if (d !== prev) { prev = d; s = 0; sum.set(`৩৭ + ${bn(40 + d)} = ${bn(77 + d)}`); }
          s += dt; const carry = 7 + d >= 10, a = carry ? ramp(s, 0.25, 0.75) : 0;
          for (let i = 0; i < 7; i++) rods.put(i, TX - 0.62 + i * 0.16, 0.05 + U * 5, 0, 1);
          rods.done();
          for (let i = 0; i < 16; i++) {
            const on = i < 7 + d, row = Math.floor(i / 5), col = i % 5;
            let x = UX - 0.36 + col * 0.18, y = 0.08 + row * 0.15, z = 0.15;
            if (carry && i < 10) { x = lerp(x, TX + 0.55, a); y = lerp(y, 0.08 + i * U, a) + Math.sin(a * Math.PI) * 0.5; z = lerp(z, 0, a); }
            cubes.put(i, x, y, z, on ? 1 : 0); cubes.tint(i, carry && i < 10 ? '#57e4a0' : i < 7 ? '#f0a24a' : '#57b37a');
          }
          cubes.done();
          hand.visible = carry && a > 0.5;
        },
        poke() { s = 0; },
      };
    },
  },

  'ধার করা': {
    ctl: 'কত বিয়োগ করবে', ends: ['২০', '২৯'], start: 5 / 9, steps: 10, tap: 'আবার বিয়োগ করো',
    say: (p) => {
      const d = Math.round(p * 9);
      return d <= 2 ? `এককে ২ − ${bn(d)} = ${bn(2 - d)}, ধার লাগল না। দশকে ৫ − ২ = ৩। উত্তর ${bn(32 - d)}।`
        : `২ থেকে ${bn(d)} বাদ যায় না! এক দশক ভেঙে ১০ একক: ১২ − ${bn(d)} = ${bn(12 - d)}। দশকে ৪ − ২ = ২। উত্তর ${bn(32 - d)}।`;
    },
    goals: [
      { ask: '৫২ থেকে এমন সংখ্যা বিয়োগ করো যাতে ধার করতে না হয়।', at: [0, 0.23], yes: 'এককে উপরের অঙ্ক বড় বা সমান হলে ধার লাগে না।' },
      { ask: 'ধার করে বিয়োগ শেষে এককে যেন ঠিক ৫ থাকে।', at: [0.77, 0.79], yes: '১২ − ৭ = ৫। ৫২ − ২৭ = ২৫।' },
    ],
    build(k) {
      const TX = -0.9, UX = 0.85;
      k.box('#3a4560', 1.5, 0.03, 1.3, [TX, 0.015, 0.2]); k.box('#3a4560', 1.6, 0.03, 1.3, [UX, 0.015, 0.2]);
      k.tile('দশক', 0.8, 0.32, [TX, 1.75, -0.3], '#22304a', '#ffffff', 0.06); k.tile('একক', 0.8, 0.32, [UX, 1.75, -0.3], '#22304a', '#ffffff', 0.06);
      const rods = many(k, new BoxGeometry(U * 0.9, U * 10 - 0.01, U * 0.9), '#ffffff', 5);
      const cubes = k.swarm('#ffffff', 12, U * 0.45, 'box');
      const sum = slate(k, '৫২ − ২৫ = ২৭', 2.2, 0.48, [0, 2.3, -0.3], '#ffd24a');
      const lend = k.text('১ দশক ভাঙো', 0.26, [0, 1.45, 0.3], '#57e4a0');
      let s = 9, prev = -1;
      return {
        update(p, _t, dt) {
          const d = Math.round(p * 9); if (d !== prev) { prev = d; s = 0; sum.set(`৫২ − ${bn(20 + d)} = ${bn(32 - d)}`); }
          s += dt; const borrow = d > 2, a = borrow ? ramp(s, 0.15, 0.55) : 0, gone = ramp(s, borrow ? 0.6 : 0.2, borrow ? 0.95 : 0.55);
          for (let i = 0; i < 5; i++) {
            const out = i >= 3 - (borrow ? 1 : 0) && i < 5 - (borrow ? 1 : 0), x = TX - 0.45 + i * 0.2;
            rods.put(i, x, 0.05 + U * 5 + (out ? gone * 0.25 : 0), out ? gone * 0.6 : 0, borrow && i === 4 ? (a > 0.05 ? 0 : 1) : out ? 1 - gone * 0.7 : 1);
            rods.tint(i, out ? '#ff6b5e' : '#f0a24a');
          }
          rods.done();
          for (let i = 0; i < 12; i++) {
            const mine = i < 2, from = !mine && borrow, on = mine || from, take = on && i >= (borrow ? 12 : 2) - d;
            let x = UX - 0.45 + (i % 6) * 0.18, y = 0.08 + Math.floor(i / 6) * 0.15, z = 0.15;
            if (from) { const sx = TX - 0.45 + 4 * 0.2, sy = 0.08 + (i - 2) * U; x = lerp(sx, x, a); y = lerp(sy, y, a) + Math.sin(a * Math.PI) * 0.4; z = lerp(0, z, a); }
            if (take) { y += gone * 0.2; z += gone * 0.55; }
            cubes.put(i, x, y, z, on ? (take ? 1 - gone * 0.6 : 1) : 0); cubes.tint(i, take ? '#ff6b5e' : from ? '#57e4a0' : '#f0a24a');
          }
          cubes.done();
          lend.visible = borrow && a > 0.2;
        },
        poke() { s = 0; },
      };
    },
  },

  'নামতা ১\u2013২০': {
    ctl: 'কোন সংখ্যার নামতা', ends: ['১', '২০'], start: 1 / 19, steps: 20,
    say: (p) => {
      const n = Math.round(p * 19) + 1;
      return n === 1 ? '১-এর নামতা: যেকোনো সংখ্যা × ১ = সেই সংখ্যাই।'
        : n === 10 ? '১০-এর নামতা: ১০, ২০, ৩০ ... ১০০। সব উত্তরের শেষে ০।'
        : `${bn(n)}-এর নামতা: ${bn(n)}, ${bn(2 * n)}, ${bn(3 * n)} ... ${bn(10 * n)}। প্রতি সারিতে ${bn(n)}টা করে বাড়ে।`;
    },
    goals: [
      { ask: 'কোন নামতায় সব উত্তরের শেষ অঙ্ক ০, আর সেটা সবচেয়ে ছোট?', at: [0.47, 0.48], yes: '১০ দিয়ে গুণ করলে শেষে একটা ০ বসে।' },
      { ask: 'কোন নামতার দশম ঘরে ১৫০ আসে?', at: [0.73, 0.74], yes: '১৫ × ১০ = ১৫০।' },
    ],
    build(k) {
      const beads = k.swarm('#ffffff', 200, 0.058, 'ball');
      const list = paint(k, 0.75, 2.0, () => {}, [1.85, 1.15, 0]);
      const title = slate(k, '২-এর নামতা', 1.7, 0.42, [-0.2, 2.45, 0], '#ffd24a');
      let prev = -1;
      return (p, t) => {
        const n = Math.round(p * 19) + 1, row = Math.floor(t / 0.7) % 10;
        if (n !== prev) { prev = n; title.set(`${bn(n)}-এর নামতা`); list.draw((g, W, H) => { for (let r = 0; r < 10; r++) write(g, `${bn(n)} × ${bn(r + 1)} = ${bn(n * (r + 1))}`, W / 2, (r + 0.5) * H / 10, H / 14, '#ffffff', W * 0.95); }); }
        for (let i = 0; i < 200; i++) {
          const r = Math.floor(i / 20), c = i % 20, on = c < n;
          beads.put(i, -1.55 + c * 0.15, 2.05 - r * 0.2, 0, on ? (r === row ? 1.25 : 1) : 0);
          beads.tint(i, r === row ? '#57e4a0' : r % 2 ? '#f0b429' : '#e5484d');
        }
        beads.done();
      };
    },
  },

  'ভাগশেষ': {
    ctl: 'কয়টা আম', ends: ['৬', '২০'], start: 0.5, steps: 15, tap: 'আবার প্যাক করো', eye: 30,
    say: (p) => {
      const n = Math.round(p * 14) + 6, q = Math.floor(n / 4), r = n % 4;
      return r === 0 ? `${bn(n)}টা আম ৪টা করে প্যাকেটে: ${bn(q)}টা প্যাকেট, কিছুই বাকি নেই। ${bn(n)} ÷ ৪ = ${bn(q)}।`
        : `${bn(n)} ÷ ৪ = ${bn(q)}, ভাগশেষ ${bn(r)}। মিলিয়ে দেখো: ৪ × ${bn(q)} + ${bn(r)} = ${bn(n)}।`;
    },
    goals: [
      { ask: 'ভাগশেষ সবচেয়ে বড় কত হতে পারে? ১০-এর নিচে এমন সংখ্যা খোঁজো।', at: [0.06, 0.08], yes: '৭ ÷ ৪ = ১, ভাগশেষ ৩। ৪টা হলেই আরেকটা প্যাকেট হতো, তাই ভাগশেষ ৪-এর কম।' },
      { ask: 'কোনো আম বাকি না রেখে সবচেয়ে বেশি আম প্যাক করো।', at: [0.99, 1], yes: '২০ ÷ ৪ = ৫, ভাগশেষ ০।' },
    ],
    build(k) {
      const box = many(k, new BoxGeometry(0.58, 0.2, 0.58), '#c9a36a', 5);
      const ms = mangoes(k, 20);
      const glowR = many(k, new CylinderGeometry(0.17, 0.17, 0.02, 24), glow('#ff6b5e', 0.7), 3);
      const sum = slate(k, '১৩ ÷ ৪ = ৩, ভাগশেষ ১', 2.9, 0.48, [0.1, 0.95, -0.7], '#ffd24a');
      let s = 9, prev = -1;
      return {
        update(p, t, dt) {
          const n = Math.round(p * 14) + 6, q = Math.floor(n / 4), r = n % 4; if (n !== prev) { prev = n; s = 0; sum.set(r ? `${bn(n)} ÷ ৪ = ${bn(q)}, ভাগশেষ ${bn(r)}` : `${bn(n)} ÷ ৪ = ${bn(q)}, ভাগশেষ ০`); }
          s += dt;
          for (let b = 0; b < 5; b++) box.put(b, -1.5 + b * 0.68, 0.1, 0, b < q ? 1 : 0);
          box.done();
          for (let i = 0; i < 20; i++) {
            const b = Math.floor(i / 4), j = i % 4, packed = b < q, a = ramp(s, i * 0.04, i * 0.04 + 0.3);
            let x = -1.5 + b * 0.68 + ((j % 2) - 0.5) * 0.24, z = (Math.floor(j / 2) - 0.5) * 0.24, y = 0.3;
            if (!packed && i < n) { const e = i - q * 4; x = 1.75 + (e - (r - 1) / 2) * 0.34; z = 0.55; y = 0.17 + Math.abs(Math.sin(t * 3 + e)) * 0.05; }
            if (i >= n) { x = 0; z = 0; y = 0.3; }
            ms.put(i, x, lerp(1.2, y, a), z, i < n ? 0.3 : 0, i);
          }
          ms.done();
          for (let e = 0; e < 3; e++) glowR.put(e, 1.75 + (e - (r - 1) / 2) * 0.34, 0.01, 0.55, e < r ? 1 : 0);
          glowR.done();
        },
        poke() { s = 0; },
      };
    },
  },

  'ক্রম (BODMAS)': {
    ctl: 'কোন অঙ্কটা কষবে', ends: ['২+৩×৪', '(১০−২)×৩'], start: 0, steps: 4,
    say: (p) => [
      'আগে গুণ: ৩ × ৪ = ১২, তারপর যোগ: ২ + ১২ = ১৪। আগে যোগ করলে ভুল করে ২০ আসত।',
      'ব্র্যাকেট সবার আগে: ২ + ৩ = ৫, তারপর ৫ × ৪ = ২০। প্রতি সারিতে ৫টা, ৪টা সারি।',
      'আগে গুণ: ২ × ৩ = ৬, তারপর ১০ − ৬ = ৪। লাল ৬টা বাদ গেল।',
      'ব্র্যাকেট আগে: ১০ − ২ = ৮, তারপর ৮ × ৩ = ২৪। প্রতি সারি থেকে ২টা বাদ।',
    ][Math.round(p * 3)]!,
    goals: [
      { ask: 'এমন অঙ্ক বাছো যার উত্তর ২০।', at: [0.33, 0.34], yes: 'ব্র্যাকেট থাকলে যোগটা আগে হয়: (২ + ৩) × ৪ = ২০।' },
      { ask: 'কোন অঙ্কের উত্তর সবচেয়ে ছোট?', at: [0.66, 0.67], yes: 'গুণ আগে করলে ১০ − ৬ = ৪।' },
    ],
    build(k) {
      const S = 0.24, cubes = k.swarm('#ffffff', 30, S * 0.43, 'box');
      const eq = slate(k, '', 2.6, 0.5, [0, 1.85, -0.2], '#ffd24a');
      const first = k.text('', 0.26, [0, 2.4, -0.2], '#57e4a0');
      const E = ['২ + ৩ × ৪ = ১৪', '(২ + ৩) × ৪ = ২০', '১০ − ২ × ৩ = ৪', '(১০ − ২) × ৩ = ২৪'], F = ['আগে ৩ × ৪', 'আগে (২ + ৩)', 'আগে ২ × ৩', 'আগে (১০ − ২)'];
      let s = 9, prev = -1;
      return (p, t, dt) => {
        const e = Math.round(p * 3); if (e !== prev) { prev = e; s = 0; eq.set(E[e]!); first.set(F[e]!); }
        s += dt; const a = ramp(s, 0.2, 0.7);
        const put = (i: number, x: number, y: number, c: string, gone = false) => { cubes.put(i, x, y + (gone ? a * 0.5 : 0), gone ? a * 0.5 : 0, gone ? 1 - a * 0.35 : 1); cubes.tint(i, gone ? '#ff6b5e' : c); };
        let i = 0;
        if (e === 0) { for (let j = 0; j < 2; j++) put(i++, -1.5 + j * S, 0.6, '#3f8fd0'); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) put(i++, -0.6 + c * S + a * 0.0, 0.2 + r * S, '#f0a24a'); }
        else if (e === 1) { for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) put(i++, -0.6 + c * S, 0.2 + r * S, c < 2 ? '#3f8fd0' : '#f0a24a'); }
        else if (e === 2) { for (let c = 0; c < 10; c++) put(i++, -1.1 + c * S, 0.5, '#2fa08c', c >= 4); }
        else { for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) put(i++, -1.1 + c * S, 0.2 + r * S, '#2fa08c', c >= 8); }
        for (; i < 30; i++) cubes.put(i, 0, 0.5, 0, 0);
        cubes.done(); void t;
      };
    },
  },
};
export default scenes;
