/** ভদ্রতা ও শিষ্টাচার: nine everyday manners, each in the place it is used. */
import { type CategoryScenes, type Kit, type V3, clamp, lerp, ramp, num, mat, glow, mixc, TAU } from './kit';
import { kid, adult, arm, fold, namaskar, stride, sit, room, outside, windowPane, door, table, chair, bench, sofa, shelf, tree, bush, bubble, phone, mark, ease, inside, type Who } from './social-parts';

/** Right hand raised to the forehead: the usual gesture with a salaam. */
const salaam = (p: Who) => { arm(p, 1, 2.45, -0.35); arm(p, 0, 0.12); };

const scenes: CategoryScenes = {
  'সালাম ও নমস্কার': {
    ctl: 'কতজন সম্ভাষণ জানাল', ends: ['কেউ না', 'দুজনেই'], start: 0, steps: 3,
    say: (p) => [
      'দুজনেই না তাকিয়ে পাশ কাটিয়ে চলে গেল। দাদু আর দিদিমা একটু অবাক।',
      'রাফি থেমে সালাম দিল: আসসালামু আলাইকুম। দাদু হেসে উত্তর দিলেন।',
      'মিতা হাত জোড় করে নমস্কার করল, দিদিমাও হাসলেন। সালাম আর নমস্কার, দুটোই সম্মানের ভাষা।',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'দুজন বড়ই যেন খুশি হন, এমন করো।', at: [0.95, 1], yes: 'যার যে রীতি, সালাম বা নমস্কার, দুটোই অন্যকে সম্মান জানায়।' }],
    build(k) {
      room(k, '#f1dcb4', '#c9a879');
      for (const x of [-1.6, 1.6]) k.rod('#f7efe0', 0.08, 2.3, [x, 1.15, -0.6]);
      k.box('#5f8f4e', 3.8, 0.35, 0.1, [0, 0.17, -0.82]);
      bench(k, [0.55, 0, -0.45], 1.6, '#7a4a28', 1.0);
      const dadu = adult(k, { shirt: '#f4f1ea', lower: '#e8e2d4', grey: true, beard: true, cap: '#f4f1ea' }, [0.1, 0, -0.5], 0); sit(k, dadu);
      const didi = adult(k, { shirt: '#f4f1ea', lower: '#c0392b', long: true, grey: true, bun: true }, [1.0, 0, -0.5], 0); sit(k, didi);
      const rafi = kid(k, { shirt: '#ffffff', lower: '#d8d2c4', cap: '#ffffff' }, [0, 0, 0.45]);
      const mita = kid(k, { shirt: '#e5484d', lower: '#7a2a3a', long: true, bun: true }, [0, 0, 0.45]);
      const b1 = bubble(k, 'আসসালামু আলাইকুম', [-0.55, 1.6, 0.5], 0.22), b2 = bubble(k, 'নমস্কার', [1.25, 1.55, 0.5], 0.24);
      const r1 = bubble(k, 'ওয়ালাইকুম আসসালাম', [-0.2, 2.15, -0.4], 0.2), r2 = bubble(k, 'নমস্কার', [1.15, 2.1, -0.4], 0.2);
      return (p, t) => {
        const n = Math.round(p * 2);
        const walk = (c: Who, i: number, stopX: number, greets: boolean) => {
          if (greets) { c.position.set(stopX, 0, 0.35); c.rotation.y = Math.PI; stride(c, 0, 0); c.rotation.y = Math.PI + (i ? 0.2 : -0.2); }
          else { const u = ((t * 0.18 + i * 0.5) % 1); c.position.set(lerp(-1.9, 1.9, u), 0, 0.55 + i * 0.15); c.rotation.y = Math.PI / 2; stride(c, t * 7 + i, 0.35); }
        };
        walk(rafi, 0, 0.0, n >= 1); walk(mita, 1, 1.05, n >= 2);
        // Seen from behind, a greeting needs the elders' faces to tell the story.
        if (n >= 1) salaam(rafi); else { arm(rafi, 0, 0.2); arm(rafi, 1, 0.2); }
        if (n >= 2) namaskar(mita); else { arm(mita, 0, 0.2); arm(mita, 1, 0.2); }
        dadu.mood(n >= 1 ? 0.9 : -0.2); didi.mood(n >= 2 ? 0.9 : -0.2);
        if (n >= 1) { arm(dadu, 1, 2.3, -0.3); } else { arm(dadu, 1, 0.6, -0.3); } arm(dadu, 0, 0.6, -0.3);
        if (n >= 2) namaskar(didi); else { arm(didi, 0, 0.6, -0.3); arm(didi, 1, 0.6, -0.3); }
        b1.visible = r1.visible = n >= 1; b2.visible = r2.visible = n >= 2;
        b1.position.x = rafi.position.x - 0.5; b2.position.x = mita.position.x + 0.35;
      };
    },
  },

  'ধন্যবাদ': {
    ctl: 'বই হাতে পেয়ে কী বলল', ends: ['কিছুই না', 'ধন্যবাদ!'], start: 0.05,
    say: (p) => p < 0.3 ? 'বই নিয়ে কিছু না বলেই চলে যাচ্ছে। লাইব্রেরিয়ানের মুখটা একটু মলিন।'
      : p < 0.7 ? 'মুখ ফিরিয়ে বিড়বিড় করল। ঠিকমতো শোনাই গেল না।'
      : 'চোখে তাকিয়ে হেসে বলল: ধন্যবাদ! দুজনের মুখেই হাসি। ছোট শব্দ, বড় উষ্ণতা।',
    goals: [{ ask: 'লাইব্রেরিয়ানের মুখে হাসি ফোটাও।', at: [0.78, 1], yes: 'ধন্যবাদ বললে অন্যের সময় আর পরিশ্রমকে স্বীকৃতি দেওয়া হয়।' }],
    build(k) {
      room(k, '#e9e1d2', '#8a6a4c');
      shelf(k, [-1.15, 0, -0.68], 1.1, 1.9, '#6b4423'); shelf(k, [1.15, 0, -0.68], 1.1, 1.9, '#6b4423');
      k.box('#a0683a', 1.4, 0.85, 0.5, [0.25, 0.425, -0.2]); k.box('#7a4a28', 1.5, 0.06, 0.6, [0.25, 0.86, -0.2]);
      const lib = adult(k, { shirt: '#2fa08c', long: true, scarf: '#1f6f60', glasses: true, lower: '#1f6f60' }, [0.25, 0, -0.75]);
      const boy = kid(k, { shirt: '#f2994a', lower: '#3a4660' }, [0.25, 0, 0.45], Math.PI);
      const book = k.group(() => { k.box('#3f8fd0', 0.3, 0.06, 0.22); k.box('#ffffff', 0.28, 0.065, 0.2, [0.01, 0, 0]); });
      const word = bubble(k, '', [-0.25, 1.55, 0.5], 0.26);
      const glowRing = k.ring(mat('#ffd86b', { emissive: '#ffc23a', emissiveIntensity: 0.8 }), 0.55, 0.025, [0.25, 0.02, 0.35]);
      return (p, t) => {
        const leave = p < 0.3 ? ramp(p, 0, 0.3) : 0;
        boy.position.set(0.25 - leave * 1.4, 0, 0.45 + leave * 0.2);
        boy.rotation.y = p < 0.3 ? (leave > 0.05 ? -Math.PI / 2 - 0.3 : Math.PI) : p < 0.7 ? Math.PI + 0.9 : Math.PI;
        stride(boy, t * 7, p < 0.3 && leave > 0.05 ? 0.3 : 0);
        boy.mood(p < 0.3 ? 0 : p < 0.7 ? 0.1 : 0.9);
        arm(boy, 1, 1.0, 0.1); arm(boy, 0, p > 0.7 ? 0.3 : 0.15);
        lib.mood(p < 0.3 ? -0.25 : p < 0.7 ? 0.05 : 0.95); arm(lib, 0, p < 0.15 ? 1.3 : 0.5, 0.1); arm(lib, 1, 0.5, -0.2);
        const held = p >= 0.15; book.position.set(held ? boy.position.x + 0.15 : 0.1, held ? 0.78 : 0.92, held ? boy.position.z + 0.15 : -0.3);
        word.visible = p >= 0.3; word.set(p < 0.7 ? 'হুম...' : 'ধন্যবাদ!'); word.position.x = p < 0.7 ? 0.7 : -0.25;
        glowRing.visible = p >= 0.7; glowRing.scale.setScalar(1 + Math.sin(t * 3) * 0.05);
      };
    },
  },

  'দুঃখিত': {
    ctl: 'ধাক্কা লাগার পর কী করল', ends: ['চলে গেল', 'দুঃখিত বলল'], start: 0, steps: 3,
    say: (p) => [
      'দৌড়াতে গিয়ে নানুর ঝুড়িতে ধাক্কা, কমলা ছড়িয়ে গেল। আর ও না থেমেই চলে গেল!',
      'থামল, কিন্তু হাসল। নানু কষ্ট পেলেন, কমলা এখনো মাটিতে।',
      'বলল: দুঃখিত নানু! তারপর কমলাগুলো তুলে দিল। নানু হাসলেন।',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'ছোট্ট ভুলটা সুন্দরভাবে মেটাও।', at: [0.95, 1], yes: 'দুঃখিত বলে ভুল স্বীকার করলে ছোট ঝামেলা বড় হয় না।' }],
    build(k) {
      outside(k, '#b6ab98', '#d8e8f0');
      for (let i = 0; i < 3; i++) k.group(() => { k.box(['#e9c46a', '#e76f51', '#2a9d8f'][i]!, 1.1, 0.06, 0.6, [0, 1.55, 0.05]); k.box('#7a5a3a', 1.0, 0.7, 0.5, [0, 0.35, 0]); for (let j = 0; j < 4; j++) k.ball(['#f2994a', '#e5484d', '#f2c94c', '#4caf7a'][j]!, 0.08, [-0.3 + j * 0.2, 0.78, 0.05]); k.rod('#5a4030', 0.03, 1.55, [-0.5, 0.78, 0.25]); k.rod('#5a4030', 0.03, 1.55, [0.5, 0.78, 0.25]); }, [-1.25 + i * 1.25, 0, -0.65]);
      const nanu = adult(k, { shirt: '#9b59b6', long: true, scarf: '#d7bde2', grey: true, lower: '#6c3483' }, [0.45, 0, 0.25], -0.5);
      const basket = k.lathe(mat('#c9a063', { side: 2 }), [[0, 0], [0.18, 0], [0.24, 0.2], [0.22, 0.2], [0.16, 0.02], [0, 0.02]], [0.1, 0, 0.55]);
      void basket;
      const oranges = Array.from({ length: 6 }, () => k.ball(mat('#f2902a', { roughness: 0.55 }), 0.07));
      const boy = kid(k, { shirt: '#4caf7a', lower: '#3a4660' }, [-0.6, 0, 0.45], 0.6);
      const say1 = bubble(k, 'দুঃখিত নানু!', [-0.6, 1.6, 0.5], 0.26);
      return (p, t) => {
        const c = Math.round(p * 2), pick = c === 2 ? clamp((t % 5) / 3) : 0;
        oranges.forEach((o, i) => {
          const on: V3 = [0.1 + Math.cos(i * 1.05) * 0.1, 0.17 + (i % 2) * 0.05, 0.55 + Math.sin(i * 1.05) * 0.1];
          const off: V3 = [-0.6 + i * 0.32 + Math.sin(i) * 0.08, 0.07, 0.75 + (i % 2) * 0.2];
          const f = clamp(pick * 6 - i);
          o.position.set(lerp(off[0], on[0], f), lerp(off[1], on[1], f) + Math.sin(f * Math.PI) * 0.25, lerp(off[2], on[2], f));
        });
        if (c === 0) { const u = (t * 0.3) % 1; boy.position.set(lerp(-0.3, -1.9, u), 0, 0.6); boy.rotation.y = -Math.PI / 2; stride(boy, t * 10, 0.45); boy.mood(0.3); arm(boy, 0, 0.3); arm(boy, 1, 0.3); }
        else { boy.position.set(-0.5, 0, 0.5); boy.rotation.y = 0.7; stride(boy, 0, 0); boy.mood(c === 1 ? 0.9 : 0.1); arm(boy, 1, c === 2 ? 1.3 : 0.15, 0.1); arm(boy, 0, c === 2 ? 1.2 : 0.15, 0.1); boy.rotation.x = c === 2 ? 0.15 : 0; }
        nanu.mood(c === 2 ? 0.8 : c === 1 ? -0.7 : -0.5); arm(nanu, 0, c === 2 ? 1.0 : 0.4, 0.3); arm(nanu, 1, 0.4, 0.3);
        say1.visible = c === 2;
      };
    },
  },

  'অনুমতি নেওয়া': {
    ctl: 'দরজায় এসে কী করল', ends: ['হুট করে ঢুকল', 'জিজ্ঞেস করল'], start: 0, steps: 3,
    say: (p) => [
      'হুট করে দরজা ঠেলে ঢুকে পড়ল! আপু চমকে উঠল, আঁকা ছবি পড়ে গেল।',
      'দরজায় টোকা দিল, এখনো ভেতরে যায়নি। ভালো শুরু!',
      'টোকা দিয়ে বলল: আপু, আসতে পারি? রংটা নেব? আপু বলল: এসো, নাও!',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'আপুর রং-পেন্সিল কীভাবে নেবে?', at: [0.95, 1], yes: 'অনুমতি নিলে অন্যের জিনিস আর জায়গার প্রতি সম্মান দেখানো হয়।' }],
    eye: 18,
    build(k) {
      k.box('#c9b08a', 3.8, 0.1, 1.8, [0, -0.05, 0]);
      k.box('#e2e8f0', 1.9, 2.2, 0.08, [-0.95, 1.1, -0.86]); k.box('#f6dde6', 1.9, 2.2, 0.08, [0.95, 1.1, -0.86]);
      k.box('#efe3c9', 0.1, 2.2, 0.75, [0.0, 1.1, -0.48]); k.box('#efe3c9', 0.1, 0.5, 0.35, [0.0, 1.95, 0.08]);
      const d = door(k, [0.0, 0, 0.08], '#8a5a34', 0.34, 1.6); d.g.rotation.y = Math.PI / 2; d.g.position.z = 0.07;
      table(k, [1.05, 0, -0.3], 0.9, 0.5, 0.5, '#e9c46a');
      chair(k, [1.05, 0, 0.05], 0.8, Math.PI, '#3f8fd0');
      const sis = kid(k, { shirt: '#c0477a', long: true, lower: '#5a2a4a', scale: 0.9 }, [1.05, 0, 0.05], Math.PI); const seat = sit(k, sis);
      const paper = k.box('#ffffff', 0.3, 0.01, 0.22, [0.95, 0.53, -0.25]);
      const pencils = k.group(() => { for (let i = 0; i < 4; i++) k.rod(['#e5484d', '#f2c94c', '#4caf7a', '#3f8fd0'][i]!, 0.015, 0.16, [i * 0.04, 0, 0], [Math.PI / 2, 0, 0]); }, [1.3, 0.53, -0.25]);
      const me = kid(k, { shirt: '#f2994a', lower: '#3a4660' }, [-0.6, 0, 0.3], Math.PI / 2);
      const knock = [0, 1, 2].map((i) => k.ring(glow('#ffffff', 0.7), 0.08 + i * 0.06, 0.008, [-0.06, 1.1, 0.25], [0, Math.PI / 2, 0]));
      const ask = bubble(k, 'আসতে পারি?', [-0.75, 1.65, 0.3], 0.24), yes = bubble(k, 'এসো, নাও!', [1.1, 1.8, 0.2], 0.24);
      return (p, t) => {
        const c = Math.round(p * 2);
        d.leaf.rotation.y = c === 0 ? -1.4 : c === 1 ? 0 : -1.2;
        me.position.set(c === 0 ? 0.45 : c === 1 ? -0.3 : 0.55, 0, c === 0 ? 0.35 : 0.3); me.rotation.y = c === 2 ? 1.0 : Math.PI / 2;
        arm(me, 1, c === 1 ? 1.6 + Math.max(0, Math.sin(t * 10)) * 0.25 : c === 2 ? 1.2 : 0.3, 0.1); arm(me, 0, c === 0 ? 1.4 : 0.2);
        me.mood(c === 2 ? 0.8 : 0.3);
        seat(c !== 0); sis.rotation.y = c === 0 ? -2.2 : c === 2 ? -2.0 : Math.PI;
        sis.position.set(c === 0 ? 1.15 : 1.05, 0, c === 0 ? 0.25 : 0.05);
        sis.mood(c === 0 ? -0.5 : c === 2 ? 0.9 : 0.2); arm(sis, 0, c === 0 ? 2.6 : 1.1, 0.4); arm(sis, 1, c === 0 ? 2.6 : c === 2 ? 1.3 : 1.1, c === 2 ? 0.3 : 0.4);
        paper.position.set(c === 0 ? 0.7 : 0.95, c === 0 ? 0.01 : 0.53, c === 0 ? 0.3 : -0.25); paper.rotation.y = c === 0 ? 0.6 : 0;
        pencils.position.set(c === 2 ? 0.75 : 1.3, c === 2 ? 0.75 : 0.53, c === 2 ? 0.45 : -0.25);
        knock.forEach((r, i) => { const u = (t * 1.6 + i / 3) % 1; r.visible = c === 1; r.scale.setScalar(0.5 + u * 1.5); });
        ask.visible = c === 2; yes.visible = c === 2;
      };
    },
  },

  'বড়দের সম্মান': {
    ctl: 'আসনটা ছেড়ে দিল কি', ends: ['বসেই রইল', 'দাদিকে বসাল'], start: 0.05,
    say: (p) => p < 0.25 ? 'বাসে দাদি দাঁড়িয়ে, লাঠিতে ভর দিয়ে কষ্ট করছেন। তুমি আরামে বসে আছ।'
      : p < 0.6 ? 'উঠে দাঁড়িয়ে বললে: দাদি, আপনি বসুন।'
      : 'দাদি বসলেন, হেসে মাথায় হাত বুলিয়ে দিলেন। বড়দের সম্মান মানে তাঁদের আরামের কথা ভাবা।',
    goals: [{ ask: 'দাদির কষ্ট দূর করো।', at: [0.85, 1], yes: '"আপনি" বলে সম্মান দেখানো আর তাঁদের জন্য আসন ছেড়ে দেওয়া, দুটোই শ্রদ্ধা।' }],
    build(k) {
      k.box('#5a6270', 3.8, 0.1, 1.6, [0, -0.05, 0]);
      k.box('#e9edf2', 3.8, 2.2, 0.08, [0, 1.1, -0.78]);
      const view = [0, 1, 2].map((i) => windowPane(k, [-1.2 + i * 1.2, 1.45, -0.72], 0.95, 0.6, '#8fd0f6'));
      const trees = [0, 1, 2, 3, 4, 5].map((i) => k.ball('#4f9a4a', 0.14, [0, 1.3, -0.69]));
      k.rod(mat('#c9ced6', { metalness: 0.6, roughness: 0.3 }), 0.025, 3.7, [0, 2.0, -0.2], [0, 0, Math.PI / 2]);
      for (let i = 0; i < 2; i++) chair(k, [-1.0 + i * 0.75, 0, -0.45], 0.95, 0, '#2f6fb3');
      const other = adult(k, { shirt: '#e9c46a', lower: '#5a4a3a' }, [-1.0, 0, -0.45]); sit(k, other);
      const boy = kid(k, { shirt: '#ffffff', lower: '#2e5aa0' }, [-0.25, 0, -0.45]); const boySeat = sit(k, boy);
      const dadi = adult(k, { shirt: '#f4f1ea', long: true, lower: '#e8e2d4', scarf: '#ffffff', grey: true, scale: 0.92 }, [0.9, 0, 0.15], -0.4); const dadiSeat = sit(k, dadi);
      const cane = inside(k, dadi.limbs[1], () => k.rod('#6b4a2a', 0.02, 0.66, [0, -0.58, 0.05]));
      const please = bubble(k, 'দাদি, আপনি বসুন', [0.0, 1.55, 0.3], 0.24);
      void view; void cane;
      return (p, t) => {
        trees.forEach((s, i) => { s.position.x = ((i * 0.65 - t * 0.6) % 3.6 + 3.6) % 3.6 - 1.8; s.visible = Math.abs(((s.position.x + 1.2) % 1.2) - 0.6) < 0.42; });
        const up = ramp(p, 0.15, 0.4), swap = ramp(p, 0.55, 0.85);
        boySeat(up < 0.5);
        boy.position.set(lerp(-0.25, 0.55, ramp(p, 0.4, 0.6)), 0, lerp(-0.45, 0.25, up));
        boy.rotation.y = up > 0.5 ? 0.6 : 0; boy.mood(lerp(0.2, 0.85, up)); arm(boy, 1, up > 0.5 && swap < 0.5 ? 1.1 : 0.2, 0.25); arm(boy, 0, 0.2);
        dadiSeat(swap > 0.95);
        dadi.position.set(lerp(0.9, -0.25, swap), 0, lerp(0.15, -0.45, swap)); dadi.rotation.y = swap > 0.95 ? 0 : -0.4;
        dadi.rotation.x = swap > 0.95 ? 0 : 0.12; stride(dadi, t * 5, swap > 0.02 && swap < 0.95 ? 0.2 : 0);
        dadi.mood(lerp(-0.45, 0.9, swap)); arm(dadi, 1, swap > 0.95 ? 0.4 : 0.3, 0.12); arm(dadi, 0, swap > 0.95 ? 1.6 : 2.6, swap > 0.95 ? 0.2 : 0.1);
        please.visible = up > 0.5 && swap < 0.6;
        other.mood(0.3); arm(other, 0, 0.6, -0.3); arm(other, 1, 0.6, -0.3);
      };
    },
  },

  'অতিথি আপ্যায়ন': {
    ctl: 'অতিথিদের জন্য কী করল', ends: ['কিছুই না', 'নাস্তা আর গল্প'], start: 0, steps: 4,
    say: (p) => [
      'মামা-মামি এসে দরজায় দাঁড়িয়ে। কেউ এগিয়ে আসেনি, ওঁরা অস্বস্তিতে।',
      'হেসে সালাম দিয়ে বলল: আসুন, বসুন। অতিথিরা সোফায় বসলেন।',
      'ঠান্ডা পানি এনে দিল। মামা-মামির মুখে হাসি।',
      'পিঠা আর চা দিয়ে পাশে বসে গল্প! উষ্ণ আতিথেয়তা।',
    ][Math.round(p * 3)]!,
    goals: [{ ask: 'অতিথিদের পুরোপুরি আপন করে নাও।', at: [0.95, 1], yes: 'বসতে দেওয়া, খাবার দেওয়া আর সময় দেওয়া, এই ছোট কাজগুলোই আতিথেয়তা।' }],
    build(k) {
      room(k, '#f5e1c8', '#a8784e');
      const d = door(k, [-1.45, 0, -0.84], '#7a4a28', 0.7, 1.7); d.leaf.rotation.y = -1.2;
      windowPane(k, [0.9, 1.5, -0.82], 0.9, 0.7);
      sofa(k, [0.35, 0, -0.45], 1.6, '#3f7f8f', 1.0);
      table(k, [0.35, 0, 0.3], 0.9, 0.5, 0.38, '#7a4a28');
      const mama = adult(k, { shirt: '#5a6fb3', lower: '#2f3e66', beard: true }, [0, 0, 0]); const mamaSeat = sit(k, mama);
      const mami = adult(k, { shirt: '#c0477a', long: true, scarf: '#e98fb0', lower: '#8a2f5a' }, [0, 0, 0]); const mamiSeat = sit(k, mami);
      const host = kid(k, { shirt: '#f2c94c', long: true, bun: true, lower: '#7a5a2a' }, [-0.6, 0, 0.45], 0.4);
      const glasses = [0, 1].map((i) => k.taper(mat('#cfe9ff', { transparent: true, opacity: 0.7 }), 0.05, 0.04, 0.13, [0.1 + i * 0.5, 0.48, 0.3]));
      const snack = k.group(() => { k.rod('#f4f4f4', 0.18, 0.02, [0, 0, 0]); for (let i = 0; i < 4; i++) k.ball('#e0a050', 0.05, [Math.cos(i * 1.6) * 0.08, 0.04, Math.sin(i * 1.6) * 0.08]).scale.y = 0.6; k.taper('#f4f4f4', 0.05, 0.04, 0.09, [0.28, 0.05, 0]); k.taper('#f4f4f4', 0.05, 0.04, 0.09, [-0.28, 0.05, 0]); }, [0.35, 0.42, 0.3]);
      const hi = bubble(k, 'আসুন, বসুন', [-0.55, 1.6, 0.5], 0.24);
      return (p, t) => {
        const n = Math.round(p * 3), seated = n >= 1;
        mamaSeat(seated); mamiSeat(seated);
        mama.position.set(seated ? 0.0 : -1.25, 0, seated ? -0.45 : -0.45); mami.position.set(seated ? 0.7 : -0.85, 0, seated ? -0.45 : -0.35);
        mama.rotation.y = seated ? 0 : 0.6; mami.rotation.y = seated ? 0 : 0.5;
        const m = n === 0 ? -0.35 : n === 1 ? 0.45 : n === 2 ? 0.7 : 0.95; mama.mood(m); mami.mood(m);
        [mama, mami].forEach((g) => { arm(g, 0, seated ? 0.6 : 0.12, seated ? -0.3 : 0.12); arm(g, 1, n === 3 ? 1.2 + Math.sin(t * 2) * 0.1 : seated ? 0.6 : 0.12, seated ? -0.3 : 0.12); });
        glasses.forEach((g) => { g.visible = n >= 2; });
        snack.visible = n >= 3;
        host.position.set(n === 0 ? 0.9 : n === 3 ? 1.35 : -0.55, 0, n === 0 ? -0.1 : 0.35); host.rotation.y = n === 0 ? -0.3 : n === 3 ? -0.6 : 0.5;
        host.mood(n === 0 ? 0.1 : 0.85); arm(host, 1, n === 1 ? 2.45 : n === 2 ? 1.3 : 0.2, n === 1 ? -0.35 : 0.1); arm(host, 0, n === 2 ? 1.3 : 0.2, 0.1);
        hi.visible = n === 1;
      };
    },
  },

  'টেবিল ম্যানার': {
    ctl: 'কীভাবে খাচ্ছে', ends: ['ছিটিয়ে', 'গুছিয়ে'], start: 0, steps: 3,
    say: (p) => [
      'মুখ খুলে শব্দ করে চিবোচ্ছে, ভাত ছিটে পড়ছে টেবিলে। সবার খাওয়া অস্বস্তিকর।',
      'খাওয়ার মাঝে ফোন! কেউ কথা বললে শুনছেই না। পরিবার একা বোধ করছে।',
      'মুখ বন্ধ করে চিবোচ্ছে, ডান হাতে গুছিয়ে খাচ্ছে, গল্পও করছে। সবার খাওয়া আনন্দের।',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'খাওয়ার টেবিলে সবাইকে খুশি রাখো।', at: [0.95, 1], yes: 'ভালো টেবিল ম্যানারে একসাথে খাওয়া সবার জন্য আরামের হয়।' }],
    eye: 22,
    build(k) {
      room(k, '#e6efe0', '#9a7a5a', 3.0, 1.8, 2.1);
      windowPane(k, [-0.9, 1.45, -0.82], 0.7, 0.55);
      k.ball(glow('#fff2c8'), 0.1, [0.6, 2.05, -0.2]); k.rod('#444', 0.01, 0.25, [0.6, 2.2, -0.2]);
      table(k, [0, 0, -0.1], 1.8, 0.9, 0.62, '#8a5a34');
      const seats: [number, number, number][] = [[-0.45, -0.65, 0], [0.45, -0.65, 0], [1.15, -0.1, -Math.PI / 2]];
      seats.forEach(([x, z, r]) => chair(k, [x, 0, z], 1.0, r, '#5a3a1e'));
      const baba = adult(k, { shirt: '#3f6fb3', beard: true }, [-0.45, 0, -0.65]); sit(k, baba);
      const ma = adult(k, { shirt: '#4caf7a', long: true, scarf: '#a8e0b8', lower: '#2d6a4a' }, [0.45, 0, -0.65]); sit(k, ma);
      const me = kid(k, { shirt: '#f2994a', lower: '#4a3a2a', scale: 0.9 }, [1.15, 0, -0.1], -Math.PI / 2); sit(k, me);
      const plates: V3[] = [[-0.45, 0.66, -0.35], [0.45, 0.66, -0.35], [0.7, 0.66, -0.1]];
      plates.forEach(([x, y, z]) => { k.rod('#f4f4f4', 0.17, 0.02, [x, y, z]); k.ball('#fbf6ea', 0.1, [x, y + 0.03, z]).scale.y = 0.4; });
      k.lathe(mat('#c46a3a', { side: 2 }), [[0, 0], [0.14, 0.02], [0.16, 0.12], [0.15, 0.12], [0.12, 0.03], [0, 0.03]], [0, 0.65, 0.05]);
      const grains = k.swarm('#fbf6ea', 16, 0.032, 'ball');
      const ph = phone(k, [0.82, 0.85, -0.1], 0.45, '▶', '#4a90e2', '#ffffff'); ph.rotation.set(-0.6, -Math.PI / 2, 0);
      const talk = bubble(k, 'আজ স্কুলে কী হলো জানো?', [0.9, 1.75, 0.1], 0.22);
      return (p, t) => {
        const c = Math.round(p * 2);
        for (let i = 0; i < 16; i++) { const u = (t * 0.9 + i / 16) % 1, a = i * 2.4; grains.put(i, 0.85 - u * 0.5 * Math.abs(Math.cos(a)), 0.98 - u * 0.3 + Math.sin(u * Math.PI) * 0.1, -0.1 + Math.sin(a) * u * 0.35, c === 0 ? 1 : 0); }
        grains.done();
        ph.visible = c === 1; talk.visible = c === 2;
        const chew = Math.abs(Math.sin(t * 8));
        me.mood(c === 0 ? 0.6 : c === 1 ? 0 : 0.85);
        me.head.rotation.x = c === 1 ? 0.45 : 0;
        arm(me, 1, c === 1 ? 1.2 : 1.1 + Math.max(0, Math.sin(t * 2.5)) * (c === 0 ? 1.2 : 0.9), c === 0 ? 0.35 : -0.1); arm(me, 0, c === 1 ? 1.25 : 0.6, -0.2);
        const fam = c === 0 ? -0.5 : c === 1 ? -0.35 : 0.85;
        [baba, ma].forEach((a, i) => { a.mood(fam); a.head.rotation.y = c === 2 ? 0.5 : 0.3; arm(a, 1, 1.1 + (c === 2 ? Math.max(0, Math.sin(t * 2 + i * 2)) * 0.6 : 0), -0.1); arm(a, 0, 0.6, -0.2); });
        me.head.position.y = 1.29 + (c === 0 ? chew * 0.015 : 0);
      };
    },
  },

  'লাইনে দাঁড়ানো': {
    ctl: 'লাইনের কোথায় দাঁড়াল', ends: ['সবার আগে ঢুকে', 'সবার পেছনে'], start: 0.05,
    say: (p) => p < 0.3 ? 'লাইন ভেঙে সবার আগে ঢুকে পড়ল! যারা অনেকক্ষণ দাঁড়িয়ে, সবাই বিরক্ত।'
      : p < 0.8 ? 'মাঝখানে ঢোকার চেষ্টা। পেছনের মানুষের সাথে এটা অন্যায়।'
      : 'লাইনের শেষে দাঁড়াল। একে একে সবার পালা আসবে, তারও আসবে। সবাই শান্ত।',
    goals: [{ ask: 'সবার প্রতি ন্যায্য হয়ে টিকিট কাটো।', at: [0.85, 1], yes: 'লাইন মানলে সবার সময় আর অধিকারকে সমান সম্মান করা হয়।' }],
    build(k) {
      room(k, '#dde4ea', '#8f939a');
      k.box('#2f6fb3', 1.0, 1.2, 0.5, [-1.4, 0.6, -0.55]); k.box('#bfe6ff', 0.7, 0.4, 0.02, [-1.4, 1.5, -0.32]);
      k.tile('টিকিট', 0.9, 0.3, [-1.4, 2.0, -0.5], '#f2c94c', '#1d2433', 0.06);
      k.box('#4caf7a', 0.35, 0.35, 0.05, [-1.4, 1.45, -0.36]); k.ball('#c68a5e', 0.12, [-1.4, 1.72, -0.37]);
      for (let i = 0; i < 6; i++) k.rod(mat('#c9ced6', { metalness: 0.5 }), 0.02, 0.8, [-0.7 + i * 0.5, 0.4, -0.1]);
      k.rod(mat('#e5484d'), 0.012, 2.5, [0.55, 0.75, -0.1], [0, 0, Math.PI / 2]);
      const queue = [
        adult(k, { shirt: '#9b59b6', long: true, scarf: '#d7bde2', lower: '#5b2c6f' }, [-0.7, 0, 0.2], -Math.PI / 2),
        adult(k, { shirt: '#f4f1ea', grey: true, beard: true, lower: '#d8d2c4' }, [-0.05, 0, 0.2], -Math.PI / 2),
        adult(k, { shirt: '#e9c46a', lower: '#3a4660' }, [0.6, 0, 0.2], -Math.PI / 2),
      ];
      const me = kid(k, { shirt: '#e5484d', lower: '#2e5aa0', cap: '#2e5aa0' }, [0, 0, 0.2], -Math.PI / 2);
      return (p, t) => {
        const slot = p * 3;
        me.position.set(lerp(-1.0, 1.35, ramp(p, 0, 1)), 0, p < 0.8 ? 0.42 : 0.2);
        queue.forEach((q, i) => {
          const behind = i >= slot - 0.2 && p < 0.8;
          q.mood(behind ? -0.6 : 0.4); q.heat(behind ? 0.25 : 0);
          q.rotation.y = behind ? -Math.PI / 2 + 0.7 : -Math.PI / 2; arm(q, 1, behind ? 1.3 + Math.sin(t * 3 + i) * 0.15 : 0.15, 0.2); arm(q, 0, 0.15);
          q.position.x = -0.7 + i * 0.65 + (p < 0.3 && i === 0 ? 0.15 : 0);
        });
        me.mood(p < 0.8 ? 0.4 : 0.6); me.rotation.y = -Math.PI / 2; arm(me, 0, 0.15); arm(me, 1, 0.15);
      };
    },
  },

  'ফোনে কথা': {
    ctl: 'কত জোরে কথা বলছে', ends: ['আস্তে', 'খুব জোরে'], start: 0.8,
    say: (p) => p < 0.3 ? '"হ্যালো, আমি মিতা বলছি।" নিচু গলায় পরিচয় দিয়ে কথা। কারও অসুবিধা নেই।'
      : p < 0.65 ? 'গলা চড়ছে। পাশের দাদু পত্রিকা পড়তে পারছেন না।'
      : 'খুব জোরে! ঘুমন্ত শিশু জেগে কাঁদছে, সবাই বিরক্ত। জনসমাগমে সংযত হয়ে কথা বলো।',
    goals: [{ ask: 'অপেক্ষাঘরে কারও অসুবিধা না করে কথা বলো।', at: [0, 0.3], yes: 'পাবলিক জায়গায় নিচু গলায় কথা বললে সবাই শান্তিতে থাকে।' }],
    build(k) {
      room(k, '#dff0ef', '#b8c4c2');
      k.box('#ffffff', 0.5, 0.5, 0.03, [1.2, 1.7, -0.82]); k.box('#e5484d', 0.3, 0.08, 0.035, [1.2, 1.7, -0.81]); k.box('#e5484d', 0.08, 0.3, 0.035, [1.2, 1.7, -0.81]);
      const xs = [-1.2, -0.4, 0.4, 1.2];
      xs.forEach((x) => chair(k, [x, 0, -0.4], 1.0, 0, '#5a8fb3'));
      const dadu = adult(k, { shirt: '#f4f1ea', grey: true, glasses: true, lower: '#c9c2b2' }, [-1.2, 0, -0.4]); sit(k, dadu);
      const paper = k.box('#f4f4f4', 0.5, 0.36, 0.02, [-1.2, 0.95, -0.05]);
      const me = kid(k, { shirt: '#f2c94c', long: true, bun: true, lower: '#5a4a2a' }, [-0.4, 0, -0.4]); sit(k, me);
      const mom = adult(k, { shirt: '#c0477a', long: true, scarf: '#e98fb0', lower: '#8a2f5a' }, [1.2, 0, -0.4]); sit(k, mom);
      const baby = k.group(() => { k.ball('#f4f1ea', 0.16, [0, 0, 0]).scale.set(1.5, 0.8, 1); k.ball('#c68a5e', 0.09, [0.2, 0.06, 0.05]); }, [1.2, 0.85, 0.05]);
      const ph = phone(k, [0, 0, 0], 0.22, '', '#9fd0f0');
      const waves = [0, 1, 2].map(() => k.ring(glow('#ff9f43', 0.8), 0.15, 0.012, [-0.25, 1.2, -0.3], [0, 0, 0]));
      const hello = bubble(k, 'হ্যালো, আমি মিতা বলছি', [-0.4, 1.85, -0.2], 0.22);
      const cry = bubble(k, 'ওঁয়া!', [1.4, 1.3, 0.1], 0.22);
      return (p, t) => {
        const loud = p;
        const [hx, hy, hz] = [-0.27, 1.22, -0.25]; ph.position.set(hx, hy, hz); ph.rotation.y = 0.4;
        arm(me, 1, 2.7, -0.45); arm(me, 0, 0.6, -0.3); me.mood(0.6); me.position.y = loud > 0.65 ? Math.abs(Math.sin(t * 6)) * 0.02 : 0;
        waves.forEach((w, i) => { const u = (t * (0.6 + loud) + i / 3) % 1; w.scale.setScalar(0.3 + u * lerp(1.2, 9, loud)); (w.material as { opacity: number }).opacity = (1 - u) * 0.8; });
        dadu.mood(lerp(0.4, -0.6, ramp(loud, 0.3, 0.7))); paper.visible = loud < 0.65;
        if (loud < 0.65) { arm(dadu, 0, 1.2, -0.25); arm(dadu, 1, 1.2, -0.25); } else { arm(dadu, 0, 2.6, -0.2); arm(dadu, 1, 2.6, -0.2); }
        dadu.head.rotation.y = loud > 0.3 ? 0.4 : 0;
        const wake = loud > 0.65;
        mom.mood(wake ? -0.5 : 0.3); arm(mom, 0, 1.0, -0.4); arm(mom, 1, 1.0, -0.4);
        baby.position.y = 0.85 + (wake ? Math.abs(Math.sin(t * 8)) * 0.03 : 0); cry.visible = wake;
        hello.visible = loud < 0.3; void hy;
      };
    },
  },
};
export default scenes;
