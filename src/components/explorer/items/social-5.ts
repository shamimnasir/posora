/** সমস্যা ও দ্বন্দ্ব: seven small conflicts and problems, and the calm way through each. */
import { type CategoryScenes, type Kit, type V3, clamp, lerp, ramp, num, mat, glow } from './kit';
import { kid, adult, arm, fold, stop, stride, sit, room, outside, windowPane, door, table, chair, bench, shelf, tree, bush, bubble, thought, puffs, pulse, mark, inside, type Who } from './social-parts';

const scenes: CategoryScenes = {
  'ঝগড়া থামানো': {
    ctl: 'বন্ধু কতটা থামাল', ends: ['কেউ থামায়নি', 'শান্ত আলোচনা'], start: 0.05,
    say: (p) => p < 0.3 ? 'ব্যাট নিয়ে দুজনের টানাটানি, গলা চড়ছে! ঝগড়া বড় হচ্ছে।'
      : p < 0.65 ? 'তৃতীয় বন্ধু মাঝখানে এসে বলল: একটু থামো, গভীর শ্বাস নাও। দুজনে একটু সরে দাঁড়াল।'
      : 'রাগ কমেছে। এবার পালা ঠিক করল: আগে রিনা, পরে সামি। দুজনেই আবার হাসছে।',
    goals: [{ ask: 'ঝগড়াটা শান্তভাবে থামিয়ে দাও।', at: [0.7, 1], yes: 'একটু থেমে, আলাদা হয়ে শ্বাস নিলে রাগ কমে, তখন কথা বলে মেটানো যায়।' }],
    build(k) {
      outside(k, '#c9b28a', '#c8e3f2');
      k.box('#d98e5a', 1.4, 1.6, 0.6, [-1.4, 0.8, -0.7]); k.box('#e9c46a', 1.3, 1.3, 0.6, [1.45, 0.65, -0.7]);
      windowPane(k, [-1.4, 1.1, -0.38], 0.45, 0.4); windowPane(k, [1.45, 0.9, -0.38], 0.45, 0.4);
      k.group(() => { for (let i = 0; i < 3; i++) k.rod('#f4f1ea', 0.025, 0.55, [-0.09 + i * 0.09, 0.27, 0]); k.box('#f4f1ea', 0.24, 0.03, 0.03, [0, 0.56, 0]); }, [0.0, 0, -0.75]);
      const a = kid(k, { shirt: '#e5484d', long: true, bun: true, lower: '#7a2a3a' }, [-0.35, 0, 0.2], 1.2);
      const b = kid(k, { shirt: '#3f8fd0', lower: '#2e3e5a' }, [0.35, 0, 0.2], -1.2);
      const mid = kid(k, { shirt: '#4caf7a', glasses: true, lower: '#2d5a3d' }, [0, 0, 0.9], Math.PI);
      const bat = k.group(() => { k.box('#d9b27a', 0.08, 0.06, 0.6, [0, 0, 0]); k.rod('#333', 0.025, 0.18, [0, 0, -0.36], [Math.PI / 2, 0, 0]); });
      bat.rotation.y = Math.PI / 2;
      const calm = bubble(k, 'একটু থামো, শ্বাস নাও', [0.0, 1.55, 0.5], 0.22), plan = bubble(k, 'আগে তুমি, পরে আমি', [0.75, 1.5, 0.3], 0.22);
      const steamA = puffs(k, 6, '#ffffff', 0.05), steamB = puffs(k, 6, '#ffffff', 0.05);
      return (p, t) => {
        const step = ramp(p, 0.25, 0.6), talk = ramp(p, 0.6, 0.9);
        const pull = (1 - step) * Math.sin(t * 7) * 0.08;
        a.position.set(lerp(-0.35, -0.75, step) + pull, 0, 0.2); b.position.set(lerp(0.35, 0.75, step) + pull, 0, 0.2);
        a.rotation.y = lerp(1.2, 0.7, step); b.rotation.y = lerp(-1.2, -0.7, step);
        a.heat(lerp(0.6, 0, ramp(p, 0.2, 0.7))); b.heat(lerp(0.6, 0, ramp(p, 0.2, 0.7)));
        a.mood(lerp(-0.7, 0.85, ramp(p, 0.3, 0.9))); b.mood(lerp(-0.7, 0.85, ramp(p, 0.3, 0.9)));
        if (step < 0.5) { arm(a, 0, 1.5, 0.15); arm(a, 1, 1.5, -0.15); arm(b, 0, 1.5, -0.15); arm(b, 1, 1.5, 0.15); }
        else { arm(a, 0, 0.2); arm(a, 1, talk > 0.5 ? 1.1 : 0.2); arm(b, 0, talk > 0.5 ? 1.1 : 0.2); arm(b, 1, 0.2); }
        bat.position.set(step < 0.5 ? pull : talk > 0.5 ? -0.62 : 0.0, step < 0.5 ? 0.7 : talk > 0.5 ? 0.55 : 0.03, step < 0.5 ? 0.35 : talk > 0.5 ? 0.35 : 0.45);
        bat.rotation.set(talk > 0.5 ? 0.3 : 0, Math.PI / 2, talk > 0.5 ? -1.2 : 0);
        mid.position.set(lerp(1.5, 0, step), 0, lerp(0.75, 0.4, step)); mid.rotation.y = lerp(-Math.PI / 2, 0, ramp(step, 0.7, 1));
        stride(mid, t * 7, step > 0.02 && step < 0.98 ? 0.3 : 0);
        if (step > 0.3 && talk < 0.5) { stop(mid, 0); stop(mid, 1); } else { arm(mid, 0, 0.2); arm(mid, 1, 0.2); }
        mid.mood(talk > 0.5 ? 0.9 : 0.4);
        calm.visible = step > 0.3 && talk < 0.5; plan.visible = talk > 0.5;
        steamA.at(a.position.x, 1.35, 0.2, 1 - ramp(p, 0.2, 0.6), t, 0.08, 0.3);
        steamB.at(b.position.x, 1.35, 0.2, 1 - ramp(p, 0.2, 0.6), t, 0.08, 0.3);
      };
    },
  },

  'আপস করা': {
    ctl: 'সময় কীভাবে ভাগ হলো', ends: ['শুধু ক্রিকেট', 'শুধু ফুটবল'], start: 0.05,
    say: (p) => p < 0.3 ? 'পুরো বিকেল শুধু ক্রিকেট! রনি খুশি, তানিয়া একপাশে মুখ ভার করে।'
      : p < 0.7 ? 'আধা সময় ক্রিকেট, আধা ফুটবল। কেউ পুরোটা পায়নি, তবু দুজনেই খুশি!'
      : 'পুরোটা শুধু ফুটবল! এবার তানিয়া খুশি, রনি একা মন খারাপ করে বসে।',
    goals: [{ ask: 'এমন ভাগ করো যাতে দুজনেই খেলায় থাকে।', at: [0.4, 0.6], yes: 'দুজনেই একটু ছাড় দিলে মাঝামাঝি একটা পথ পাওয়া যায়, বন্ধুত্বও টেকে।' }],
    build(k) {
      outside(k, '#6fb05e', '#c6e6f6');
      tree(k, [-1.6, 0, -0.75], 0.9); tree(k, [1.6, 0, -0.75], 0.9);
      k.rod('#7a4a28', 0.05, 1.1, [0, 0.55, -0.45]); k.cone('#5a3a1e', 0.18, 0.2, [0, 0.1, -0.45]);
      const beam = k.group(() => {
        k.box('#8a5a34', 1.7, 0.06, 0.08, [0, 0, 0]);
        for (const s of [-1, 1]) { k.rod('#555', 0.008, 0.35, [s * 0.8, -0.17, 0]); k.rod('#c9a063', 0.22, 0.03, [s * 0.8, -0.35, 0]); }
        k.group(() => { k.box('#d9b27a', 0.06, 0.38, 0.04, [0, 0.2, 0]); for (let i = 0; i < 3; i++) k.rod('#f4f1ea', 0.012, 0.22, [0.08 + i * 0.03, 0.11, 0]); k.ball('#c0392b', 0.04, [0.15, 0.04, 0.05]); }, [-0.8, -0.33, 0]);
        k.ball('#ffffff', 0.11, [0.8, -0.22, 0]);
      }, [0, 1.12, -0.45]);
      const roni = kid(k, { shirt: '#f2994a', lower: '#3a4660', cap: '#2e5aa0' }, [-0.95, 0, 0.3], 0.5);
      const tania = kid(k, { shirt: '#9b59b6', long: true, lower: '#5b2c6f' }, [0.95, 0, 0.3], -0.5);
      const cr = k.box('#f2994a', 1, 0.22, 0.04, [0, 2.0, -0.5]), fb = k.box('#9b59b6', 1, 0.22, 0.04, [0, 2.0, -0.5]);
      k.tile('ক্রিকেট', 0.62, 0.22, [-1.4, 2.0, -0.48], '#fdf6e3', '#1d2433', 0.04); k.tile('ফুটবল', 0.62, 0.22, [1.4, 2.0, -0.48], '#fdf6e3', '#1d2433', 0.04);
      return (p, t) => {
        beam.rotation.z = (p - 0.5) * -0.6;
        const rh = p < 0.3 ? 0.95 : p < 0.7 ? 0.75 : -0.6, th = p < 0.3 ? -0.6 : p < 0.7 ? 0.75 : 0.95;
        roni.mood(rh); tania.mood(th);
        const happyArms = (c: Who, v: number, i: number) => { if (v > 0.9) { arm(c, 0, 2.6 + Math.sin(t * 6 + i) * 0.2, 0.4); arm(c, 1, 2.6 - Math.sin(t * 6 + i) * 0.2, 0.4); } else if (v < 0) fold(c); else { arm(c, 0, 1.2, 0.1); arm(c, 1, 0.3); } };
        happyArms(roni, rh, 0); happyArms(tania, th, 1);
        roni.position.y = rh > 0.9 ? Math.abs(Math.sin(t * 6)) * 0.06 : 0; tania.position.y = th > 0.9 ? Math.abs(Math.sin(t * 6 + 1)) * 0.06 : 0;
        roni.head.rotation.x = rh < 0 ? 0.35 : 0; tania.head.rotation.x = th < 0 ? 0.35 : 0;
        const W = 2.0, wc = Math.max(0.001, W * (1 - p)), wf = Math.max(0.001, W * p);
        cr.scale.x = wc; cr.position.x = -1.0 + wc / 2; fb.scale.x = wf; fb.position.x = 1.0 - wf / 2;
      };
    },
  },

  'সাহায্য চাওয়া': {
    ctl: 'চেইন পড়ে গেলে কী করল', ends: ['একা টানাটানি', 'বাবাকে ডাকল'], start: 0, steps: 3,
    say: (p) => [
      'সাইকেলের চেইন পড়ে গেছে। একা জোর করে টানছে, হাতে কালি, চেইন আরও জট পাকাল!',
      'হাল ছেড়ে চুপচাপ বসে আছে, চোখে পানি। কাউকে কিছু বলছে না।',
      '"বাবা, একটু সাহায্য করবে?" বাবা দেখিয়ে দিলেন কীভাবে লাগাতে হয়। চাকা ঘুরছে!',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'সাইকেলটা আবার চালু করো।', at: [0.95, 1], yes: 'সাহায্য চাওয়া দুর্বলতা নয়, বুদ্ধিমানের কাজ। পরের বার নিজেই পারবে।' }],
    build(k) {
      outside(k, '#a7a59a', '#cfe6f4');
      k.box('#e8dcc8', 4.0, 1.2, 0.25, [0, 0.6, -0.88]); door(k, [1.2, 0, -0.74], '#3f6f8f', 0.65, 1.5);
      bush(k, [-1.6, 0, -0.6], 0.9);
      const bike = k.group(() => {
        for (const x of [-0.42, 0.42]) { k.ring('#222', 0.26, 0.03, [x, 0.28, 0], [0, 0, 0]); k.rod('#bbb', 0.025, 0.06, [x, 0.28, 0], [Math.PI / 2, 0, 0]); }
        k.rod('#e5484d', 0.025, 0.62, [0, 0.42, 0], [0, 0, Math.PI / 2 - 0.25]);
        k.rod('#e5484d', 0.025, 0.42, [-0.25, 0.42, 0], [0, 0, -0.7]); k.rod('#e5484d', 0.025, 0.4, [0.28, 0.5, 0], [0, 0, 0.4]);
        k.box('#222', 0.18, 0.04, 0.08, [-0.15, 0.68, 0]); k.rod('#999', 0.02, 0.3, [0.36, 0.78, 0], [Math.PI / 2, 0, 0]);
        k.rod('#555', 0.07, 0.03, [-0.05, 0.28, 0.03], [Math.PI / 2, 0, 0]);
      }, [-0.2, 0, 0.1]);
      const wheels = bike.children.filter((_, i) => i === 0 || i === 2);
      const chain = k.tube('#444', [[-0.62, 0.28, 0.14], [-0.25, 0.27, 0.14], [0.22, 0.28, 0.14]], 0.012);
      const me = kid(k, { shirt: '#2fa08c', lower: '#3a4660' }, [0.2, 0, 0.55], -0.4); const seat = sit(k, me, true);
      const baba = adult(k, { shirt: '#f4f1ea', lower: '#5a4a3a', beard: true, cap: '#ffffff' }, [1.2, 0, -0.45], -0.4);
      const ask = bubble(k, 'বাবা, একটু সাহায্য করবে?', [0.0, 1.55, 0.6], 0.22);
      const tangle = puffs(k, 5, '#333', 0.035);
      return (p, t) => {
        const c = Math.round(p * 2);
        wheels.forEach((w) => { w.rotation.z = c === 2 ? -t * 6 : 0; });
        if (c === 0) k.bend(chain, [[-0.62, 0.28, 0.14], [-0.4, 0.05 + Math.sin(t * 8) * 0.04, 0.2], [-0.15, 0.12, 0.25], [0.0, 0.28, 0.14]], 0.012);
        else if (c === 1) k.bend(chain, [[-0.62, 0.28, 0.14], [-0.4, 0.03, 0.18], [-0.1, 0.03, 0.18], [0.0, 0.28, 0.14]], 0.012);
        else k.bend(chain, [[-0.62, 0.46, 0.14], [-0.2, 0.42, 0.14], [-0.2, 0.18, 0.14], [-0.62, 0.1, 0.14]], 0.012);
        tangle.at(-0.4, 0.15, 0.25, c === 0 ? 1 : 0, t, 0.06, 0.02);
        seat(c === 1);
        me.position.set(c === 1 ? -1.2 : c === 2 ? 0.15 : 0.55, c === 1 ? -0.34 : 0, c === 1 ? 0.45 : c === 2 ? 0.55 : 0.35); me.rotation.y = c === 1 ? 0.5 : c === 2 ? -0.3 : -1.3;
        me.mood(c === 0 ? -0.6 : c === 1 ? -0.95 : 0.9); me.heat(c === 0 ? 0.45 : 0);
        me.rotation.x = c === 0 ? 0.35 : 0;
        if (c === 0) { arm(me, 0, 1.0 + Math.sin(t * 10) * 0.25, 0.2); arm(me, 1, 1.0 - Math.sin(t * 10) * 0.25, 0.2); }
        else if (c === 1) { fold(me); me.head.rotation.x = 0.4; } else { arm(me, 0, 2.4, 0.4); arm(me, 1, 2.4, 0.4); me.head.rotation.x = 0; }
        if (c !== 1) me.head.rotation.x = c === 0 ? 0.3 : 0;
        baba.visible = c === 2; baba.position.set(-0.6, 0, 0.55); baba.rotation.y = 0.5; baba.mood(0.8); arm(baba, 1, 1.2, 0.1); arm(baba, 0, 0.9, 0.2);
        baba.rotation.x = 0.2;
        ask.visible = c === 2;
      };
    },
  },

  'বড়দের জানানো': {
    ctl: 'খোঁচানো থামাতে কী করল', ends: ['চুপ রইল', 'শিক্ষককে জানাল'], start: 0, steps: 3,
    say: (p) => [
      'ক্লাসের একজন রোজ টিফিন কেড়ে নেয়। ও চুপ করে থাকে, কষ্ট লুকিয়ে রাখে। খোঁচানো চলতেই থাকে।',
      'রেগে ধাক্কা দিল! এবার মারামারি, দুজনেরই বিপদ। সমস্যা আরও বড় হলো।',
      'শিক্ষককে গিয়ে সব বলল। শিক্ষক এসে থামালেন, কথা বললেন। এমন সমস্যা একা সামলানোর কথা নয়।',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'সমস্যাটা নিরাপদে থামাও।', at: [0.95, 1], yes: 'বুলিংয়ের মতো সমস্যা বিশ্বস্ত বড়কে জানানোই সঠিক ও সাহসী পথ।' }],
    build(k) {
      room(k, '#e6edd6', '#b9ad96', 4.0);
      for (let i = 0; i < 3; i++) door(k, [-1.3 + i * 1.3, 0, -0.84], '#5a7fa8', 0.6, 1.55);
      k.box('#c97a4a', 4.0, 0.12, 0.05, [0, 1.0, -0.84]);
      const me = kid(k, { shirt: '#ffffff', lower: '#2e5aa0', glasses: true }, [-0.4, 0, 0.35], 0.3);
      const bully = kid(k, { shirt: '#ffffff', lower: '#2e5aa0', scale: 0.9 }, [0.4, 0, 0.3], -0.6);
      const box = k.group(() => { k.box('#3f8fd0', 0.26, 0.12, 0.18); k.box('#2a6fb0', 0.27, 0.03, 0.19, [0, 0.07, 0]); });
      const teacher = adult(k, { shirt: '#c0477a', long: true, scarf: '#e98fb0', lower: '#8a2f5a', glasses: true }, [1.2, 0, 0.1], -0.6);
      const say1 = bubble(k, 'আপা, ও রোজ টিফিন কেড়ে নেয়', [-0.2, 1.55, 0.45], 0.22);
      return (p, t) => {
        const c = Math.round(p * 2);
        me.mood(c === 0 ? -0.85 : c === 1 ? -0.5 : 0.6); me.heat(c === 1 ? 0.6 : 0); me.head.rotation.x = c === 0 ? 0.4 : 0;
        bully.mood(c === 0 ? 0.6 : c === 1 ? -0.6 : -0.2); bully.heat(c === 1 ? 0.5 : 0);
        if (c === 0) { fold(me); arm(bully, 1, 1.2, 0.2); arm(bully, 0, 2.3 + Math.sin(t * 3) * 0.15, 0.3); }
        else if (c === 1) { arm(me, 0, 1.6, 0.1); arm(me, 1, 1.6, 0.1); arm(bully, 0, 1.6, 0.1); arm(bully, 1, 1.6, 0.1); }
        else { arm(me, 1, 1.1, 0.2); arm(me, 0, 0.2); arm(bully, 0, 0.2); arm(bully, 1, 0.2); }
        const shove = c === 1 ? Math.sin(t * 6) * 0.08 : 0;
        me.position.set(c === 2 ? 0.55 : -0.4 + shove, 0, c === 2 ? 0.5 : 0.35); me.rotation.y = c === 2 ? 0.9 : 0.6;
        bully.position.set(c === 2 ? -0.7 : 0.25 + shove, 0, 0.3); bully.rotation.y = c === 2 ? 0.4 : -0.6;
        bully.head.rotation.x = c === 2 ? 0.3 : 0;
        box.position.set(c === 2 ? -0.2 : c === 1 ? 0.0 : 0.45, c === 2 ? 0.5 : c === 1 ? 0.06 : 1.45, c === 2 ? 0.0 : 0.5);
        teacher.visible = c === 2; teacher.position.set(1.15, 0, 0.3); teacher.rotation.y = -0.9; teacher.mood(0.5); arm(teacher, 0, 1.0, 0.2); arm(teacher, 1, 0.4);
        say1.visible = c === 2;
        if (c === 2) { box.position.set(-0.2, 0.06, 0.6); }
      };
    },
  },

  'ভুল স্বীকার': {
    ctl: 'জানালা ভাঙার পর কী করল', ends: ['লুকিয়ে পড়ল', 'নিজে স্বীকার'], start: 0, steps: 3,
    say: (p) => [
      'বল লেগে চাচার জানালার কাচ ভাঙল। দৌড়ে দেয়ালের পেছনে লুকাল! চাচা রেগে খুঁজছেন।',
      'বলল: ও মেরেছে! বন্ধুর ঘাড়ে দোষ চাপাল। বন্ধুর চোখে পানি, চাচা বিভ্রান্ত।',
      '"চাচা, বলটা আমি মেরেছিলাম, দুঃখিত।" চাচা শান্ত হলেন, একসাথে কাচ বদলানোর কথা হলো।',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'ঝামেলাটা সবচেয়ে ভালোভাবে মেটাও।', at: [0.95, 1], yes: 'সততার সাথে ভুল স্বীকার করলে বিশ্বাস টেকে, সমাধানও দ্রুত হয়।' }],
    build(k) {
      outside(k, '#88b86a', '#c9e6f6');
      k.box('#e9d5b0', 2.2, 1.9, 0.5, [0.9, 0.95, -0.7]); k.box('#b5543c', 2.4, 0.12, 0.7, [0.9, 1.95, -0.65]);
      const glassPane = windowPane(k, [0.9, 1.2, -0.43], 0.7, 0.55, '#bfe6ff');
      void glassPane;
      const cracks = k.group(() => { for (let i = 0; i < 6; i++) k.box('#ffffff', 0.012, 0.28, 0.01, [0, 0, 0]).rotation.z = i * 0.55; }, [0.95, 1.22, -0.4]);
      k.box('#b0a594', 0.9, 0.72, 0.14, [-1.2, 0.36, 0.25]); k.box('#9a8f7e', 0.95, 0.06, 0.18, [-1.2, 0.74, 0.25]);
      const ball = k.ball('#c0392b', 0.06, [0.75, 0.06, -0.2]);
      const uncle = adult(k, { shirt: '#f4f1ea', lower: '#5a6a4a', beard: true, grey: true }, [0.9, 0, -0.1], 0);
      const me = kid(k, { shirt: '#f2c94c', lower: '#3a4660' }, [-0.2, 0, 0.45], 0.5);
      const pal = kid(k, { shirt: '#3f8fd0', long: true, bun: true, lower: '#2e3e5a' }, [-0.3, 0, 0.75], 0.6);
      const bat = inside(k, me.limbs[0], () => k.box('#d9b27a', 0.06, 0.5, 0.04, [0, -0.6, 0.05]));
      const say1 = bubble(k, '', [-0.3, 1.55, 0.5], 0.22);
      void ball;
      return (p, t) => {
        const c = Math.round(p * 2);
        cracks.rotation.z = 0.2;
        me.position.set(c === 0 ? -1.25 : -0.3, c === 0 ? -0.15 : 0, c === 0 ? 0.0 : 0.4); me.rotation.y = c === 0 ? 0.9 : 0.7;
        me.mood(c === 0 ? -0.4 : c === 1 ? 0.0 : 0.3); me.head.rotation.x = c === 2 ? 0.2 : 0;
        bat.visible = c !== 0;
        if (c === 1) { arm(me, 1, 1.5, -0.3); arm(me, 0, 0.2); } else if (c === 2) { arm(me, 0, 0.2); arm(me, 1, 0.3); } else { arm(me, 0, 0.6, 0.1); arm(me, 1, 0.6, 0.1); }
        pal.position.set(c === 1 ? 0.25 : c === 0 ? -0.3 : -0.85, 0, c === 0 ? 0.6 : 0.7); pal.rotation.y = c === 1 ? -0.3 : 0.5; pal.mood(c === 1 ? -0.95 : c === 0 ? -0.4 : 0.2);
        uncle.mood(c === 0 ? -0.7 : c === 1 ? -0.35 : 0.6); uncle.heat(c === 0 ? 0.5 : 0);
        uncle.rotation.y = c === 0 ? Math.sin(t * 1.5) * 0.9 : c === 1 ? 0.1 : -0.5; uncle.position.set(0.9, 0, -0.05);
        uncle.head.rotation.z = c === 1 ? 0.2 : 0;
        if (c === 0) { arm(uncle, 0, 0.9, 0.5); arm(uncle, 1, 0.9, 0.5); } else if (c === 2) { arm(uncle, 0, 1.1, 0.1); arm(uncle, 1, 0.3); } else { arm(uncle, 0, 0.3); arm(uncle, 1, 0.3); }
        say1.visible = c > 0; say1.set(c === 1 ? 'ও মেরেছে!' : 'আমি মেরেছিলাম, দুঃখিত'); say1.position.x = c === 1 ? -0.4 : -0.2;
      };
    },
  },

  'সমাধানের ধাপ': {
    ctl: 'কোন ধাপে আছে', ends: ['শুরু', 'সমাধান'], start: 0, steps: 4,
    say: (p) => [
      'বলটা আলমারির নিচে! প্রথম ধাপ: সমস্যাটা ভালো করে দেখো। বল কোথায়, কতটা ভেতরে?',
      'দ্বিতীয় ধাপ: কয়েকটা উপায় ভাবো। হাত দিয়ে? লাঠি দিয়ে? আলমারি ঠেলে?',
      'তৃতীয় ধাপ: সবচেয়ে ভালোটা বাছো। ভারী আলমারি ঠেলা বিপদ, হাত পৌঁছায় না। ঝাড়ুর লাঠিই সেরা!',
      'চতুর্থ ধাপ: চেষ্টা করো। লাঠি দিয়ে টানতেই বল বেরিয়ে এল!',
    ][Math.round(p * 3)]!,
    goals: [{ ask: 'ধাপে ধাপে এগিয়ে বলটা বের করো।', at: [0.95, 1], yes: 'বোঝা, ভাবা, বাছা, চেষ্টা করা: এই চার ধাপে বেশির ভাগ সমস্যা মেটে।' }],
    build(k) {
      room(k, '#f0e4d0', '#b08a62');
      k.group(() => { k.box('#7a4a28', 1.2, 1.7, 0.55, [0, 1.0, 0]); for (const x of [-0.3, 0.3]) k.box('#8a5a34', 0.56, 1.55, 0.02, [x, 1.0, 0.28]); for (const x of [-0.5, 0.5]) k.box('#5a3a1e', 0.08, 0.15, 0.5, [x, 0.075, 0]); }, [0.65, 0, -0.5]);
      const ball = k.ball('#e5484d', 0.08, [0.6, 0.08, -0.45]);
      const broom = k.group(() => { k.rod('#c9a063', 0.02, 1.0, [0, 0.5, 0]); k.box('#e9c46a', 0.22, 0.14, 0.05, [0, 0.03, 0]); });
      const me = kid(k, { shirt: '#9b59b6', long: true, scarf: '#d7bde2', lower: '#5b2c6f' }, [-0.3, 0, 0.3], 0.6);
      const cards = ['১ দেখো', '২ ভাবো', '৩ বাছো', '৪ করো'].map((w, i) => k.tile(w, 0.8, 0.3, [-1.3 + i * 0.86, 2.0, -0.78], '#fdf6e3', '#1d2433', 0.04));
      const think = thought(k, [-0.75, 1.6, 0.35], 0.75);
      const ideas = ['হাত', 'লাঠি', 'ঠেলা'].map((w, i) => k.tile(w, 0.36, 0.2, [-1.05 + i * 0.32, 1.62 + (i % 2) * 0.12, 0.42], i === 1 ? '#c8f7c5' : '#ffffff', '#1d2433', 0.03));
      const xs = [mark(k, [-1.05, 1.82, 0.45], 0.22), mark(k, [-0.43, 1.82, 0.45], 0.22)];
      const lit = k.box(glow('#ffd86b', 0.6), 0.88, 0.38, 0.02, [0, 2.0, -0.8]);
      return (p, t) => {
        const s = Math.round(p * 3);
        cards.forEach((c, i) => { c.position.z = i === s ? -0.74 : -0.78; c.scale.setScalar(i === s ? 1.12 : 1); });
        lit.position.x = -1.3 + s * 0.86;
        think.visible = s === 1 || s === 2; ideas.forEach((d, i) => { d.visible = s === 1 || s === 2; d.scale.setScalar(s === 2 && i === 1 ? 1.25 : 1); });
        xs.forEach((x) => x(s === 2 ? -1 : 0));
        me.position.set(s === 3 ? 0.05 : -0.3, s === 0 ? -0.18 : 0, s === 0 ? 0.25 : 0.35);
        me.rotation.x = s === 0 ? 0.45 : 0; me.rotation.y = s === 0 ? 1.0 : 0.6; me.head.rotation.x = s === 0 ? 0.3 : 0;
        me.mood(s === 3 ? 0.95 : s === 0 ? 0.0 : 0.4);
        if (s === 1) { arm(me, 1, 2.3, 0.5); arm(me, 0, 0.3); me.head.rotation.z = 0.2; } else { me.head.rotation.z = 0; arm(me, 0, s >= 2 ? 1.3 : 1.6, 0.1); arm(me, 1, 0.3); }
        const pull = s === 3 ? clamp((t % 3) / 1.6) : 0;
        broom.visible = s >= 2;
        broom.position.set(s === 3 ? lerp(0.35, 0.1, pull) : -0.9, s === 3 ? 0.05 : 0, s === 3 ? lerp(-0.35, 0.25, pull) : -0.7);
        broom.rotation.set(s === 3 ? Math.PI / 2 - 0.25 : 0, s === 3 ? -0.5 : 0, 0);
        ball.position.set(lerp(0.6, 0.3, pull), 0.08, lerp(-0.45, 0.45, pull));
      };
    },
  },

  'চাপ সামলানো': {
    ctl: 'মনের চাপ কতটা', ends: ['একদম নেই', 'অনেক বেশি'], start: 0.9,
    say: (p) => p < 0.25 ? 'কোনো চাপ নেই, গা-ছাড়া ভাব। হাই তুলছে, প্রশ্নগুলো ভালো করে পড়ছেই না।'
      : p < 0.65 ? 'অল্প চাপ, মন স্থির। গভীর শ্বাস নিয়ে ধাপে ধাপে লিখছে, পাতা ভরে উঠছে।'
      : 'চাপ অনেক বেশি! বুক ধুকপুক, ঘাম, কলম থেমে গেছে। একটু থামো, গভীর শ্বাস নাও।',
    eye: 22,
    goals: [{ ask: 'চাপটা এমন জায়গায় আনো যাতে সবচেয়ে ভালো লেখা হয়।', at: [0.3, 0.62], yes: 'একটু চাপ মনোযোগ বাড়ায়, বেশি হলে আটকে যাই। শ্বাস আর প্রস্তুতি চাপ সামলায়।' }],
    build(k) {
      room(k, '#e8eef2', '#a9a196', 3.0, 1.8, 2.1);
      clockOnWall(k);
      const desks: V3[] = [[-1.05, 0, -0.4]];
      desks.forEach((d) => { table(k, d, 0.7, 0.45, 0.5, '#b58a5a'); chair(k, [d[0], 0, d[2] + 0.35], 0.75, Math.PI, '#5a7fa8'); });
      const others = desks.map((d) => { const o = kid(k, { shirt: '#ffffff', lower: '#2e5aa0', long: true, scarf: '#2e5aa0' }, [d[0], 0, d[2] + 0.32], Math.PI); sit(k, o); arm(o, 0, 1.2, -0.1); arm(o, 1, 1.2, -0.1); return o; });
      table(k, [0.2, 0, 0.35], 0.8, 0.5, 0.5, '#b58a5a');
      chair(k, [0.2, 0, -0.05], 0.75, 0, '#5a7fa8');
      const me = kid(k, { shirt: '#ffffff', lower: '#2e5aa0' }, [0.2, 0, -0.05], 0.0); sit(k, me);
      const sheet = k.box('#ffffff', 0.5, 0.36, 0.01, [0.2, 0.68, 0.5]); sheet.rotation.x = -0.5;
      const lines = Array.from({ length: 8 }, (_, i) => { const l = k.box('#3a4660', 0.38, 0.016, 0.012, [0.2, 0.82 - i * 0.036, 0.43 + i * 0.019]); l.rotation.x = -0.5; return l; });
      const beat = pulse(k, me);
      const sweat = puffs(k, 4, '#8fd0f6', 0.03);
      const meter = k.bar('#3ddc84', 0.2, 1.1, [1.15, 0, 0.3], 'লেখা');
      void sheet; void others;
      let done = 0;
      return (p, t, dt) => {
        const perf = Math.max(0.05, 1 - Math.abs(p - 0.45) * 2.1);
        done = Math.min(1, done + dt * 0.4 * perf); if (done >= 1) done = 0;
        lines.forEach((l, i) => { l.visible = i < Math.round(perf * 8); l.scale.x = i === Math.round(perf * 8) - 1 ? 0.4 + 0.6 * ((t * perf) % 1) : 1; });
        meter.set(perf);
        me.rotation.x = p < 0.25 ? -0.15 : 0.1; me.head.rotation.x = p < 0.25 ? -0.25 : 0.35;
        me.mood(p < 0.25 ? 0.1 : p < 0.65 ? 0.5 : -0.75);
        if (p < 0.25) { arm(me, 0, 2.6, 0.3); arm(me, 1, 0.5, -0.3); } else if (p < 0.65) { arm(me, 1, 1.25 + Math.sin(t * 8) * 0.06, -0.15); arm(me, 0, 1.1, -0.2); } else { arm(me, 0, 2.5, -0.55); arm(me, 1, 2.5, -0.55); }
        beat(t, lerp(1.0, 4.0, p), lerp(0.5, 1.8, ramp(p, 0.4, 1)));
        sweat.at(0.2, 1.0, 0.0, ramp(p, 0.65, 1), t, 0.15, -0.3);
      };
    },
  },
};

/** A wall clock above the blackboard of the exam hall. */
function clockOnWall(k: Kit) {
  k.box('#26493a', 1.6, 0.8, 0.04, [0, 1.55, -0.82]);
  k.text('পরীক্ষা', 0.3, [0, 1.6, -0.79], '#f4f4f4', null);
  k.rod('#ffffff', 0.2, 0.03, [1.15, 1.8, -0.82], [Math.PI / 2, 0, 0]);
  k.box('#1d2433', 0.02, 0.15, 0.02, [1.15, 1.85, -0.8]); k.box('#1d2433', 0.1, 0.02, 0.02, [1.19, 1.8, -0.8]);
}
export default scenes;
