/** পরমাণু ও অণু: what atoms are made of, and how they join. */
import { type CategoryScenes, clamp, lerp, ramp, pick, num, mat, metal, glass, glow, mixc, TAU } from './kit';
import { hr, atom, molecule, link, beaker, CPK, RAD, elTile, type Link } from './chemistry-parts';

const NAMES = ['হাইড্রোজেন', 'হিলিয়াম', 'লিথিয়াম', 'বেরিলিয়াম', 'বোরন', 'কার্বন', 'নাইট্রোজেন', 'অক্সিজেন', 'ফ্লোরিন', 'নিয়ন', 'সোডিয়াম', 'ম্যাগনেসিয়াম', 'অ্যালুমিনিয়াম', 'সিলিকন', 'ফসফরাস', 'সালফার', 'ক্লোরিন', 'আর্গন', 'পটাশিয়াম', 'ক্যালসিয়াম'];
const SYM = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca'];
/** Neutrons in the commonest form of the first eight elements. */
const NEUT = [0, 2, 4, 5, 6, 6, 7, 8];
/** Where the first twenty sit in the short (8-column) table: [column, row]. */
const CELL: [number, number][] = [[1, 1], [8, 1], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2], [8, 2], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [7, 3], [8, 3], [1, 4], [2, 4]];

const scenes: CategoryScenes = {
  'পরমাণুর গঠন': {
    ctl: 'কতগুলো কণা ছুড়েছ', ends: ['একটাও না', 'চল্লিশটা'], start: 0.1, tap: 'আবার ছোড়ো',
    say: (p) => p < 0.08 ? 'বাঁ দিক থেকে ছোট্ট ভারী কণা ছুড়ে পরমাণুর ভেতরটা পরখ করা যায়।'
      : p < 0.6 ? 'প্রায় সব কণা সোজা বেরিয়ে যাচ্ছে! পরমাণুর বেশির ভাগটাই আসলে ফাঁকা।'
      : 'কয়েকটা কণা মাঝের ছোট্ট ভারী কেন্দ্রে ধাক্কা খেয়ে ফিরে এল। কেন্দ্রটাই নিউক্লিয়াস।',
    goals: [
      { ask: 'এত কণা ছোড়ো, যাতে অন্তত একটা ধাক্কা খেয়ে ফিরে আসে।', at: [0.6, 1], yes: 'মাঝখানে খুব ছোট কিন্তু ভারী কেন্দ্র আছে। সোজা তাতে লাগলেই কণা ফেরে।' },
      { ask: 'এমন জায়গায় থামো যেখানে সব কণা সোজা চলে গেছে।', at: [0.12, 0.45], yes: 'কেন্দ্র এত ছোট যে বেশির ভাগ কণা তার ধারেকাছেও যায় না।' },
    ],
    build(k) {
      const a = atom(k, { maxN: 16, maxE: 8, s: 1.3, nr: 0.07, rings: 2, pos: [0.2, 1.3, 0], tilt: 0.15 }); a.set(8, 8, 8);
      k.box('#59657c', 0.6, 0.5, 0.5, [-2.2, 1.3, 0]); k.rod('#3b404c', 0.12, 0.3, [-1.85, 1.3, 0], [0, 0, Math.PI / 2]);
      const N = 40, shots = k.swarm('#ff7ab8', N, 0.055, 'ball', { emissive: '#ff4fa0', emissiveIntensity: 0.7 });
      const tally = k.text('', 0.26, [0.2, 2.95, 0]);
      // the impact offset of each shot; the 26th and 37th are aimed almost dead centre
      const b = Array.from({ length: N }, (_, i) => i === 25 ? 0.01 : i === 36 ? -0.015 : (hr(i) < 0.5 ? -1 : 1) * (0.14 + hr(i, 1) * 0.95));
      let s = 0;
      return {
        update(p, t, dt) {
          s += dt; a.tick(t, 0.8); const n = Math.round(p * N); let back = 0;
          for (let i = 0; i < N; i++) {
            if (i >= n) { shots.put(i, 0, 0, 0, 0); continue; }
            const u = (s * 0.45 + i * 0.137) % 1, x = -1.8 + u * 4.2, y0 = 1.3 + b[i]!, hit = Math.abs(b[i]!) < 0.05;
            if (hit) back++;
            if (hit && x > 0.2) shots.put(i, 0.2 - (x - 0.2), y0 + (x - 0.2) * 0.5 * Math.sign(b[i]! || 1), 0);
            else { const bend = x > 0.2 ? (x - 0.2) * 0.06 / Math.abs(b[i]!) * Math.sign(b[i]!) : 0; shots.put(i, x, y0 + clamp(bend, -0.6, 0.6), 0); }
          }
          shots.done(); tally.set(`সোজা গেল ${num(n - back)}, ফিরে এল ${num(back)}`);
        },
        poke() { s = 0; },
      };
    },
  },

  'ইলেকট্রন': {
    ctl: 'চিরুনি কতবার ঘষেছ', ends: ['একবারও না', 'বিশবার'], start: 0, tap: 'আরও ঘষো',
    say: (p) => p < 0.1 ? 'চিরুনি আর চুল দুটোই নিরপেক্ষ। কাগজের টুকরো চুপচাপ পড়ে আছে।'
      : p < 0.5 ? 'ঘষায় চুল থেকে ছোট্ট ইলেকট্রন চিরুনিতে চলে যাচ্ছে। চিরুনিতে ঋণাত্মক চার্জ জমছে।'
      : 'চিরুনিতে অনেক বাড়তি ইলেকট্রন! কাগজের টুকরো লাফিয়ে উঠে চিরুনিতে লেগে যাচ্ছে।',
    goals: [
      { ask: 'কাগজের টুকরোগুলো চিরুনিতে তুলে আনো।', at: [0.55, 1], yes: 'বাড়তি ইলেকট্রনের চার্জ হালকা কাগজকে টেনে তোলে। এটাই স্থির বিদ্যুৎ।' },
    ],
    build(k) {
      k.box('#8c5a34', 4, 0.12, 1.4, [0, -0.06, 0]);
      const kid = k.person({ shirt: '#8a5cd6', hair: '#2a1d18' }, [-1.3, 0, 0], 0.5); kid.scale.setScalar(1.25);
      const comb = k.group(() => { k.box('#3f8fd0', 1.1, 0.16, 0.08, [0, 0, 0]); for (let i = 0; i < 12; i++) k.box('#3f8fd0', 0.04, 0.2, 0.07, [-0.5 + i * 0.09, -0.17, 0]); }, [0.75, 1.0, 0.2]);
      const ePlus = k.swarm('#ffe66b', 24, 0.045, 'ball', { emissive: '#ffcf2a', emissiveIntensity: 0.9 });
      const bits = Array.from({ length: 7 }, (_, i) => k.box(i % 2 ? '#f4f6fb' : '#ffe9b0', 0.14, 0.02, 0.1, [0.35 + (i % 4) * 0.22, 0.02, 0.05 + Math.floor(i / 4) * 0.22], [0, i, 0]));
      const tag = k.text('', 0.26, [0.75, 1.5, 0.2], '#ffe66b');
      let rub = 0;
      return {
        update(p, t, dt) {
          rub = Math.max(0, rub - dt);
          const n = Math.round(p * 20), r = Math.max(0, Math.sin(t * 9)) * rub;
          // rubbing lifts the comb to the hair and back
          comb.position.set(lerp(0.75, -1.0, r), lerp(1.0, 1.95, r), 0.2); kid.arms(0.3, 0.95 + r * 0.8); kid.mood(n > 10 ? 0.9 : 0.4);
          for (let i = 0; i < 24; i++) ePlus.put(i, comb.position.x - 0.5 + (i % 12) * 0.09, comb.position.y + (i < 12 ? 0.02 : -0.08), 0.28, i < n * 1.2 ? 1 : 0);
          ePlus.done();
          const pull = ramp(p, 0.45, 0.65);
          bits.forEach((b, i) => {
            const go = pull > (i / 7) * 0.9 && r < 0.1 ? 1 : 0, j = Math.sin(t * 7 + i) * 0.03;
            b.position.y = lerp(0.02, 0.72 + (i % 2) * 0.04, go) + (go ? j : 0); b.position.x = lerp(0.35 + (i % 4) * 0.22, 0.4 + i * 0.12, go); b.rotation.z = go ? 0.5 + j * 3 : 0;
          });
          tag.set(`বাড়তি ইলেকট্রন: ${num(n * 1000)} কোটি`);
          tag.visible = n > 0;
        },
        poke() { rub = 1.2; },
      };
    },
  },

  'প্রোটন': {
    ctl: 'কেন্দ্রে কতগুলো প্রোটন', ends: ['১', '৮'], start: 0, steps: 8,
    say: (p) => { const z = Math.round(p * 7) + 1; return z === 1 ? 'একটা প্রোটন মানেই হাইড্রোজেন। আর একটা ইলেকট্রন তার চার্জ সমান করে।' : `${num(z)}টা প্রোটন, তাই এটা ${NAMES[z - 1]}। ইলেকট্রনও ${num(z)}টা, মোট চার্জ শূন্য।`; },
    goals: [
      { ask: 'জীবনের ভিত্তি কার্বন বানাও। কটা প্রোটন লাগবে?', at: [0.7, 0.73], yes: 'ছয়টা প্রোটন থাকলেই সেটা কার্বন, আর কিছু নয়।' },
      { ask: 'এবার যে গ্যাসে শ্বাস নাও, সেটা বানাও।', at: [0.97, 1], yes: 'আটটা প্রোটন মানে অক্সিজেন।' },
    ],
    build(k) {
      const a = atom(k, { maxN: 16, maxE: 8, s: 1.05, nr: 0.12, rings: 2, pos: [-0.5, 1.4, 0] });
      const tile = k.tile('', 1.0, 1.15, [1.55, 1.45, 0], '#f6efe0');
      const name = k.text('', 0.3, [1.55, 0.55, 0], '#ffd9cf');
      const plus = k.text('', 0.26, [-0.5, 3.0, 0], '#ff9a8c');
      return {
        update(p, t) {
          const z = Math.round(p * 7) + 1; a.set(z, NEUT[z - 1]!, z); a.tick(t, 0.7);
          tile.set(`${num(z)}\n${SYM[z - 1]}`); name.set(NAMES[z - 1]!); plus.set(`+${num(z)} আর -${num(z)}`);
          a.nucleus.rotation.y = t * 0.4;
        },
      };
    },
  },

  'নিউট্রন': {
    ctl: 'কার্বনে কতগুলো নিউট্রন', ends: ['৬', '৮'], start: 0, steps: 3, tap: 'অপেক্ষা করো',
    say: (p) => pick(p, [
      'ছয় প্রোটন আর ছয় নিউট্রন: কার্বন-১২। প্রকৃতির বেশির ভাগ কার্বন এটাই।',
      'একটা নিউট্রন বেশি: কার্বন-১৩। প্রোটন একই, তাই এটাও কার্বন, শুধু একটু ভারী।',
      'দুটো নিউট্রন বেশি: কার্বন-১৪। এটা অস্থির, ধীরে ধীরে ক্ষয় হয়। পুরনো জিনিসের বয়স মাপা হয় এ দিয়ে।',
    ]),
    goals: [
      { ask: 'নিউট্রন বাড়িয়ে কার্বনকে সবচেয়ে ভারী করো। এখনো কি কার্বন?', at: [0.95, 1], yes: 'হ্যাঁ! নিউট্রনে চার্জ নেই, শুধু ভর বাড়ে। প্রোটন ছয়টাই, তাই কার্বনই।' },
    ],
    build(k) {
      const a = atom(k, { maxN: 14, maxE: 6, s: 1.7, nr: 0.2, rings: 2, pos: [-0.6, 1.6, 0], tilt: 0.1 });
      const scale = k.group(() => { k.box('#3b404c', 1.3, 0.35, 1.0, [0, 0.17, 0]); k.rod(metal('#c6cede'), 0.55, 0.05, [0, 0.38, 0]); }, [1.65, 0, 0]);
      const read = k.tile('', 0.9, 0.32, [1.65, 0.18, 0.52], '#b8f0c8', '#123');
      const pile = k.swarm('#ffffff', 14, 0.13);
      elTile(k, 'C', 6, [1.65, 1.6, 0], '#f6efe0', 0.75);
      const flash = k.ball(glow('#9dffcb', 0.8), 0.2, [-0.6, 1.6, 0.3]);
      let kick = 0;
      return {
        update(p, t, dt) {
          kick = Math.max(0, kick - dt * 1.5);
          const n = 6 + Math.round(p * 2); a.set(6, n, 6); a.tick(t, 0.6); a.nucleus.rotation.y = t * 0.5;
          read.set(`ভর ${num(6 + n)}`);
          for (let i = 0; i < 14; i++) { const r = Math.floor(i / 5), c = i % 5; pile.put(i, 1.65 - 0.36 + c * 0.18, 0.5 + r * 0.17, 0, i < 6 + n ? 0.9 : 0); pile.tint(i, i < 6 ? '#ef4d4a' : '#aab3c2'); }
          pile.done(); void scale;
          const glowNow = n === 8 ? Math.max(kick, (t % 3) < 0.25 ? 1 : 0) : 0; flash.scale.setScalar(0.3 + glowNow * 1.6); flash.visible = glowNow > 0.05;
        },
        poke() { kick = 1; },
      };
    },
  },

  'পারমাণবিক সংখ্যা': {
    ctl: 'পারমাণবিক সংখ্যা', ends: ['১', '২০'], start: 0, steps: 20,
    say: (p) => { const z = Math.round(p * 19) + 1; return `পারমাণবিক সংখ্যা ${num(z)}: কেন্দ্রে ${num(z)}টা প্রোটন, তাই এটা ${NAMES[z - 1]}।`; },
    goals: [
      { ask: 'আটটা প্রোটনের মৌলটা সারণিতে খোঁজো।', at: [0.36, 0.38], yes: 'আট নম্বর ঘরে অক্সিজেন। সংখ্যা দেখেই মৌল চেনা যায়।' },
      { ask: 'এই সারণির সবচেয়ে বেশি প্রোটনের মৌলে যাও।', at: [0.98, 1], yes: 'ক্যালসিয়াম, বিশটা প্রোটন। সারণিতে এগোলে একটা একটা করে প্রোটন বাড়ে।' },
    ],
    eye: 18,
    build(k) {
      const W = 0.42, X0 = -1.95, Y0 = 2.6;
      const tiles = CELL.map(([c, r], i) => k.tile(SYM[i]!, W * 0.92, W * 0.92, [X0 + (c - 1) * W, Y0 - (r - 1) * W * 1.05, 0], '#3b4660', '#e8eefc', 0.08));
      const tower = k.swarm('#ef4d4a', 20, 0.085);
      k.box('#3b404c', 0.5, 0.08, 0.5, [1.95, 0.04, 0]);
      const name = k.text('', 0.32, [-0.5, 0.55, 0.3], '#ffd9cf');
      let prev = -1;
      return {
        update(p, t) {
          const z = Math.round(p * 19) + 1;
          if (z !== prev) { prev = z; tiles.forEach((tl, i) => { const on = i === z - 1; tl.scale.setScalar(on ? 1.45 : 1); tl.position.z = on ? 0.3 : 0; (tl.children[0] as unknown as { material: { color: { set(c: string): void } } }).material.color.set(on ? '#f0b429' : '#3b4660'); }); name.set(`${num(z)}: ${NAMES[z - 1]}`); }
          for (let i = 0; i < 20; i++) tower.put(i, 1.95 + (i % 2 ? 0.05 : -0.05), 0.15 + i * 0.125, Math.sin(i * 2.4) * 0.03, i < z ? 1 : 0);
          tower.done(); void t;
        },
      };
    },
  },

  'মৌল': {
    ctl: 'কোন পদার্থের ভেতরে দেখছ', ends: ['সোনা', 'বাতাস'], start: 0, steps: 4,
    say: (p) => pick(p, [
      'সোনার ভেতরে শুধুই সোনার পরমাণু, সব এক রকম। তাই সোনা একটা মৌল।',
      'অক্সিজেন গ্যাসে জোড়ায় জোড়ায় শুধু অক্সিজেন পরমাণু। এক রকম পরমাণু, তাই মৌল।',
      'পানিতে দুই রকম পরমাণু জোড়া লেগে আছে: হাইড্রোজেন আর অক্সিজেন। পানি মৌল নয়, যৌগ।',
      'বাতাসে নানা রকম গ্যাস এলোমেলো মিশে আছে। বাতাস মৌল নয়, মিশ্রণ।',
    ]),
    goals: [
      { ask: 'এক রকম পরমাণু, কিন্তু জিনিসটা গ্যাস। কোনটা?', at: [0.3, 0.37], yes: 'অক্সিজেন গ্যাসও মৌল, কারণ এর সব পরমাণু অক্সিজেন।' },
      { ask: 'যেটা মৌল নয়, দুই রকম পরমাণু জোড়া লেগে তৈরি, সেটা খোঁজো।', at: [0.63, 0.7], yes: 'পানির অণুতে হাইড্রোজেন আর অক্সিজেন জোড়া। তাই এটা যৌগ।' },
    ],
    build(k) {
      k.box(glass('#d8ecf6', 0.12), 2.4, 2.2, 1.4, [-0.5, 1.15, 0]); k.box('#4a5570', 2.5, 0.08, 1.5, [-0.5, 0.0, 0]);
      const balls = k.swarm('#ffffff', 60, 0.15, 'ball', { roughness: 0.35, metalness: 0.2 });
      const bar = k.group(() => { k.shape(metal('#e7b731', { roughness: 0.25 }), [[-0.45, 0], [0.45, 0], [0.33, 0.35], [-0.33, 0.35]], 0.5); }, [1.65, 0.05, 0]);
      const cyl = k.group(() => { k.rod('#3f7fe0', 0.25, 1.0, [0, 0.55, 0]); k.ball('#3f7fe0', 0.25, [0, 1.05, 0]); k.rod(metal('#c6cede'), 0.06, 0.2, [0, 1.35, 0]); }, [1.65, 0, 0]);
      const glassW = k.group(() => { k.lathe(glass('#dbeefa', 0.3), [[0, 0], [0.3, 0], [0.34, 0.8], [0.36, 0.82]]); k.rod(mat('#4aa8e0', { transparent: true, opacity: 0.6 }), 0.29, 0.6, [0, 0.32, 0]); }, [1.65, 0, 0]);
      const fan = k.group(() => { for (let i = 0; i < 3; i++) k.tube('#c9e6ff', [[-0.5, 0.5 + i * 0.35, 0], [-0.1, 0.62 + i * 0.35, 0], [0.25, 0.48 + i * 0.35, 0], [0.5, 0.6 + i * 0.35, 0]], 0.035); }, [1.65, 0, 0]);
      const verdict = k.text('', 0.3, [1.65, 1.95, 0]);
      const samples = [bar, cyl, glassW, fan];
      return {
        update(p, t) {
          const i = Math.round(p * 3); samples.forEach((s, j) => { s.visible = j === i; }); fan.position.x = 1.65 + Math.sin(t * 2) * 0.08;
          verdict.set(i < 2 ? 'মৌল' : i === 2 ? 'যৌগ' : 'মিশ্রণ');
          let n = 0;
          const put = (x: number, y: number, z: number, c: string, s = 1) => { if (n < 60) { balls.put(n, x, y, z, s); balls.tint(n, c); n++; } };
          const fly = (j: number) => [-1.5 + ((t * 0.25 * (0.6 + hr(j)) + hr(j, 1)) % 1) * 2.0, 0.4 + hr(j, 2) * 1.5 + Math.sin(t + j) * 0.1, (hr(j, 3) - 0.5) * 0.9] as const;
          if (i === 0) { for (let j = 0; j < 48; j++) { const x = j % 6, y = Math.floor(j / 12), z = Math.floor(j / 6) % 2; put(-1.35 + x * 0.34 + Math.sin(t * 20 + j) * 0.01, 0.25 + y * 0.34, -0.2 + z * 0.4, '#e7b731'); } }
          else if (i === 1) { for (let j = 0; j < 9; j++) { const [x, y, z] = fly(j); put(x, y, z, CPK.O!); put(x + 0.25, y, z, CPK.O!); } }
          else if (i === 2) { for (let j = 0; j < 7; j++) { const [x, y, z] = fly(j); put(x, y, z, CPK.O!); put(x - 0.17, y - 0.14, z, CPK.H!, 0.65); put(x + 0.17, y - 0.14, z, CPK.H!, 0.65); } }
          else { for (let j = 0; j < 12; j++) { const [x, y, z] = fly(j), c = j < 9 ? CPK.N! : j < 11 ? CPK.O! : '#c9a0ff'; put(x, y, z, c); if (j < 11) put(x + 0.25, y, z, c); } }
          for (let j = n; j < 60; j++) balls.put(j, 0, 0, 0, 0);
          balls.done();
        },
      };
    },
  },

  'যৌগ': {
    ctl: 'কতগুলো হাইড্রোজেন দিলে', ends: ['০', '১২'], start: 0.34, steps: 7,
    say: (p) => {
      const h = Math.round(p * 6) * 2, w = Math.min(4, h / 2);
      return h === 0 ? 'শুধু চারটা অক্সিজেন পরমাণু। হাইড্রোজেন নেই, পানিও নেই।'
        : h < 8 ? `${num(w)}টা পানির অণু হলো। প্রতিটায় দুই হাইড্রোজেন, এক অক্সিজেন। কিছু অক্সিজেন বাকি রইল।`
        : h === 8 ? 'আটটা হাইড্রোজেন, চারটা অক্সিজেন: ঠিক চারটা পানি, কেউ বাকি নেই!'
        : `পানি তবু চারটাই। বাড়তি ${num(h - 8)}টা হাইড্রোজেন জোড়া পেল না, অনুপাত বদলায় না।`;
    },
    goals: [
      { ask: 'চারটা অক্সিজেনের সবটা দিয়ে পানি বানাও, কেউ যেন বাকি না থাকে।', at: [0.64, 0.7], yes: 'পানিতে সবসময় দুই হাইড্রোজেনে এক অক্সিজেন। চারে আট লাগে।' },
      { ask: 'আরও হাইড্রোজেন দিলে কি পানি বাড়ে? দেখো।', at: [0.97, 1], yes: 'না! অক্সিজেন ফুরোলে বাড়তি হাইড্রোজেন একা পড়ে থাকে।' },
    ],
    build(k) {
      k.box('#2a3350', 4.4, 0.06, 1.2, [0, 0, 0]);
      const balls = k.swarm('#ffffff', 16, 1, 'ball', { roughness: 0.4 });
      const sticks: Link[] = Array.from({ length: 16 }, () => link(k, '#cfd5e0', 0.035));
      const arrow = k.arrow('#ffd24a', [1, 0, 0], [-0.25, 1.3, 0], 0.06); arrow.set(0.5);
      k.text('পানি', 0.28, [1.4, 2.55, 0], '#bfe6ff'); k.text('বাকি', 0.28, [-1.6, 2.55, 0], '#c9d2e2');
      return {
        update(p, t) {
          const h = Math.round(p * 6) * 2, w = Math.min(4, h / 2), leftO = 4 - w, leftH = Math.max(0, h - 8);
          let bi = 0, si = 0;
          const ball = (x: number, y: number, e: string) => { balls.put(bi, x, y, 0, RAD[e]!); balls.tint(bi, CPK[e]!); bi++; };
          const bond = (a: [number, number], b: [number, number]) => { sticks[si]!.join([a[0], a[1], 0], [b[0], b[1], 0]); sticks[si]!.visible = true; si++; };
          for (let j = 0; j < w; j++) {
            const x = 0.75 + (j % 2) * 1.0, y = 1.9 - Math.floor(j / 2) * 1.0 + Math.sin(t * 1.5 + j) * 0.04;
            const h1: [number, number] = [x - 0.27, y - 0.21], h2: [number, number] = [x + 0.27, y - 0.21];
            ball(x, y, 'O'); ball(...h1, 'H'); ball(...h2, 'H'); bond([x, y], h1); bond([x, y], h2);
          }
          for (let j = 0; j < leftO / 2; j++) { const x = -1.9 + j * 0.7, y = 1.9 - j * 0.7 + Math.sin(t + j) * 0.06; ball(x, y, 'O'); ball(x + 0.42, y, 'O'); bond([x, y], [x + 0.42, y]); }
          for (let j = 0; j < leftH / 2; j++) { const x = -1.9 + (j % 2) * 0.7, y = 0.7 - Math.floor(j / 2) * 0.0 + (j % 2) * 0.35 + Math.sin(t * 1.3 + j) * 0.06; ball(x, y, 'H'); ball(x + 0.3, y, 'H'); bond([x, y], [x + 0.3, y]); }
          for (; bi < 16; bi++) balls.put(bi, 0, 0, 0, 0);
          for (; si < 16; si++) sticks[si]!.visible = false;
          balls.done();
        },
      };
    },
  },

  'মিশ্রণ': {
    ctl: 'কতটা বালি মেশাও', ends: ['এক চিমটি', 'অনেকখানি'], start: 0.1, tap: 'নেড়ে দাও',
    say: (p) => p < 0.3 ? 'পানিতে একটু বালি। বালি বালিই আছে, পানিও পানি। কেউ কারও সঙ্গে জোড়া লাগেনি।'
      : p < 0.7 ? 'যত খুশি বালি মেশাও, মিশ্রণ হবেই। যৌগের মতো কোনো বাঁধা অনুপাত নেই।'
      : 'অনেক বালি, তবু ছাঁকলেই বালি আর পানি আলাদা হয়ে যাবে। এটাই মিশ্রণ।',
    goals: [
      { ask: 'পানির চেয়েও বেশি বালি দাও। এখনো কি মিশ্রণ?', at: [0.75, 1], yes: 'হ্যাঁ! মিশ্রণে যেকোনো পরিমাণ মেশানো যায়, প্রত্যেকে নিজের গুণ রাখে।' },
    ],
    build(k) {
      k.box('#8c5a34', 3.6, 0.12, 1.4, [0, -0.06, 0]);
      const b = beaker(k, { r: 0.75, h: 1.6, pos: [-0.5, 0, 0], liquid: '#6fb7e6', level: 0.6, opacity: 0.4 });
      const sand = k.swarm('#d9b26a', 120, 0.05, 'box');
      const spoon = k.group(() => { k.rod(metal('#c6cede'), 0.03, 1.6, [0, 0.8, 0]); k.ball(metal('#c6cede'), 0.1, [0, 0, 0]).scale.set(1, 0.4, 1.4); }, [-0.3, 0.5, 0]);
      const pile = k.lathe('#d9b26a', [[0, 0.3], [0.35, 0.02], [0, 0.02]], [1.3, 0, 0]);
      const word = k.text('বালি + পানি', 0.28, [-0.5, 2.0, 0]);
      let stir = 0;
      return {
        update(p, t, dt) {
          stir = Math.max(0, stir - dt * 0.35); b.set(0.6);
          const n = Math.round(10 + p * 110);
          for (let i = 0; i < 120; i++) {
            const a = hr(i) * TAU + t * 3 * stir, r = Math.sqrt(hr(i, 1)) * 0.65, settled = 0.05 + (i / 120) * 0.6 * (0.3 + p) * 0.5;
            const y = lerp(settled, 0.1 + hr(i, 2) * 0.85, stir);
            sand.put(i, -0.5 + Math.cos(a) * r, y, Math.sin(a) * r, i < n ? 1 : 0);
          }
          sand.done(); pile.scale.set(1 - p * 0.8, 1 - p * 0.8, 1 - p * 0.8);
          spoon.rotation.z = Math.sin(t * 6) * 0.2 * stir; spoon.position.x = -0.5 + Math.sin(t * 6) * 0.3 * stir; word.position.y = 2.0;
        },
        poke() { stir = 1; },
      };
    },
  },

  'পানির অণু': {
    ctl: 'কতগুলো পানির অণু কাছাকাছি', ends: ['একটা', 'পাঁচটা'], start: 0.25, steps: 5,
    say: (p) => {
      const n = Math.round(p * 4) + 1;
      return n === 1 ? 'একটা পানির অণু: এক অক্সিজেন, দুই হাইড্রোজেন। একদম সোজা নয়, একটু বাঁকা।'
        : n < 4 ? 'পাশের অণু হালকা টানে ধরে রাখছে। এটাই হাইড্রোজেন বন্ধন (হলুদ ফোঁটা দাগ)।'
        : 'একটা পানির অণু চার দিক থেকে চারটা অণুকে ধরতে পারে। তাই পানি সহজে বাষ্প হয় না।';
    },
    goals: [
      { ask: 'মাঝের অণুটা চার দিকে চারটা বন্ধু ধরুক।', at: [0.95, 1], yes: 'দুই হাইড্রোজেন দিয়ে দুটো, অক্সিজেন দিয়ে আরও দুটো অণু ধরে।' },
      { ask: 'শুধু একটা অণু দেখো, বাঁকা কোণটা খুঁজে পাও?', at: [0, 0.05], yes: 'দুই হাইড্রোজেনের মাঝে প্রায় ১০৪.৫ ডিগ্রি কোণ। এই বাঁকাই পানিকে বিশেষ করে।' },
    ],
    build(k) {
      const d = 0.62, half = 52.25 * Math.PI / 180;
      const mk = () => molecule(k, [['O', 0, 0, 0], ['H', -Math.sin(half) * d, -Math.cos(half) * d, 0], ['H', Math.sin(half) * d, -Math.cos(half) * d, 0]], [[0, 1], [0, 2]], [0, 0, 0], 1.25);
      const C = mk(); C.position.set(0, 1.45, 0);
      const arc = k.ring(glow('#ffd24a', 0.8), 0.28, 0.012, [0, 1.45, 0.05], [0, 0, -Math.PI / 2 - half], half * 2);
      const ang = k.text('১০৪.৫°', 0.24, [0, 0.95, 0.4], '#ffd24a');
      const S = d * 1.25;
      const hDir = [-Math.PI / 2 - half, -Math.PI / 2 + half];
      const local1 = -Math.PI / 2 - half;
      // neighbours: two take the centre's hydrogens, two give a hydrogen to its oxygen
      const spots: { pos: [number, number]; rot: number; bond: [[number, number], [number, number]] }[] = [];
      for (const a of hDir) { const hx = Math.cos(a) * S, hy = Math.sin(a) * S, o: [number, number] = [hx + Math.cos(a) * 0.75, hy + Math.sin(a) * 0.75]; spots.push({ pos: o, rot: a + Math.PI / 2, bond: [[hx, hy], o] }); }
      for (const a of [Math.PI / 2 + 0.9, Math.PI / 2 - 0.9]) {
        const o: [number, number] = [Math.cos(a) * (S + 0.75), Math.sin(a) * (S + 0.75)], back = Math.atan2(-o[1], -o[0]);
        spots.push({ pos: o, rot: back - local1, bond: [[o[0] + Math.cos(back) * S, o[1] + Math.sin(back) * S], [0, 0]] });
      }
      const ns = spots.map(() => mk());
      const dash = k.swarm('#ffd24a', 24, 0.035, 'ball', { emissive: '#ffd24a', emissiveIntensity: 1 });
      return {
        update(p, t) {
          const n = Math.round(p * 4) + 1; arc.visible = n === 1; ang.visible = n === 1;
          C.rotation.z = Math.sin(t * 0.8) * 0.03; let di = 0;
          ns.forEach((m, i) => {
            const on = i < n - 1, sp = spots[i]!, far = on ? 0 : 1, wob = Math.sin(t * 2 + i) * 0.03;
            m.visible = on; m.position.set(sp.pos[0] * (1 + far), 1.45 + sp.pos[1] * (1 + far) + wob, 0); m.rotation.z = sp.rot;
            if (on) for (let j = 1; j <= 5; j++) { const [a, b] = sp.bond, u = j / 6; dash.put(di++, lerp(a[0], b[0], u), 1.45 + lerp(a[1], b[1], u), 0.05); }
          });
          for (; di < 24; di++) dash.put(di, 0, 0, 0, 0);
          dash.done();
        },
      };
    },
  },

  'লবণের কেলাস': {
    ctl: 'প্রতি ধারে কতগুলো কণা', ends: ['২', '৫'], start: 0, steps: 4, tap: 'ভেঙে দেখো',
    say: (p) => { const n = Math.round(p * 3) + 2; return n === 2 ? 'ছোট বেগুনি সোডিয়াম আর বড় সবুজ ক্লোরাইড, পালা করে বসে। শুরুতেই একটা ঘনক!' : `প্রতি ধারে ${num(n)}টা, মোট ${num(n * n * n)}টা কণা। যত বড় হোক, আকার সেই ঘনকই।`; },
    goals: [
      { ask: 'কেলাসটা সবচেয়ে বড় করো। আকার কি বদলায়?', at: [0.95, 1], yes: 'নিয়মিত সাজানোর কারণে লবণের দানা বড় হলেও ঘনকই থাকে।' },
    ],
    build(k) {
      const na = k.swarm(CPK.Na!, 63, 0.1, 'ball', { roughness: 0.35 }), cl = k.swarm(CPK.Cl!, 63, 0.17, 'ball', { roughness: 0.35 });
      const grain = k.box(mat('#f4f6fb', { roughness: 0.4 }), 0.35, 0.35, 0.35, [1.9, 0.18, 0.2], [0, 0.6, 0]);
      k.text('লবণের দানা', 0.24, [1.9, 0.7, 0.2]);
      const tag = k.text('', 0.28, [-0.3, 2.75, 0]);
      let crack = 0;
      return {
        update(p, t, dt) {
          crack = Math.max(0, crack - dt * 0.4); const split = ramp(crack, 0, 0.3) * 0.5;
          const n = Math.round(p * 3) + 2, g = 0.36, o = -(n - 1) * g / 2; let a = 0, c = 0;
          for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) {
            const px = -0.3 + o + x * g + (x >= n / 2 ? split : 0), py = 1.25 + o + y * g, pz = o + z * g;
            if ((x + y + z) % 2 === 0) { if (a < 63) na.put(a++, px, py, pz); } else if (c < 63) cl.put(c++, px, py, pz);
          }
          for (; a < 63; a++) na.put(a, 0, 0, 0, 0); for (; c < 63; c++) cl.put(c, 0, 0, 0, 0);
          na.done(); cl.done(); tag.set(`${num(n * n * n)}টা কণা`); void grain; void t;
        },
        poke() { crack = 1; },
      };
    },
  },
};
export default scenes;
