/** যোগাযোগ: eight ways of talking and listening, each shown by what the other person does. */
import { type CategoryScenes, type V3, clamp, lerp, ramp, num, mat, glow, mixc, TAU } from './kit';
import { kid, adult, arm, fold, stride, sit, room, outside, windowPane, door, table, chair, bench, shelf, tree, bush, bubble, phone, pulse, thought, mark, ease, inside } from './social-parts';

const scenes: CategoryScenes = {
  'মন দিয়ে শোনা': {
    ctl: 'কতটা মন দিয়ে শুনছে', ends: ['ফোনে ব্যস্ত', 'পুরো মনোযোগ'], start: 0.05,
    say: (p) => p < 0.3 ? 'বন্ধু গল্প বলছে, কিন্তু ও ফোনে ব্যস্ত। বন্ধু থেমে গেল: থাক, বাদ দাও।'
      : p < 0.7 ? 'একটু শুনছে, একটু এদিক-ওদিক তাকাচ্ছে। বন্ধু বুঝতে পারছে না ও শুনছে কি না।'
      : 'ফোন রেখে বন্ধুর দিকে ফিরে, মাথা নেড়ে বলছে: হুঁ, তারপর? বন্ধু মন খুলে বলছে।',
    goals: [{ ask: 'বন্ধু যেন মন খুলে গল্পটা বলে, এমনভাবে শোনো।', at: [0.78, 1], yes: 'মন দিয়ে শুনলে, মাথা নাড়লে, বক্তা বোঝে তার কথা গুরুত্ব পাচ্ছে।' }],
    build(k) {
      outside(k, '#88bf6a', '#cde9f6');
      tree(k, [-1.4, 0, -0.7], 1.15); bush(k, [1.5, 0, -0.7], 1.0); bush(k, [0.6, 0, -0.85], 0.8);
      bench(k, [0, 0, -0.1], 1.6, '#7a4a28');
      const teller = kid(k, { shirt: '#e5484d', long: true, lower: '#7a2a3a' }, [-0.45, 0, -0.15], 0.5); sit(k, teller);
      const me = kid(k, { shirt: '#3f8fd0', lower: '#2e3e5a' }, [0.45, 0, -0.15], -0.2); sit(k, me);
      const ph = phone(k, [0, 0, 0], 0.22, '', '#4a90e2');
      const story = bubble(k, '', [-0.6, 1.55, 0.1], 0.24), nod = bubble(k, 'হুঁ, তারপর?', [0.8, 1.45, 0.1], 0.22);
      return (p, t) => {
        const att = ramp(p, 0.25, 0.8);
        me.rotation.y = lerp(0.15, -0.75, att);
        me.head.rotation.x = p < 0.3 ? 0.5 : p < 0.7 ? 0 : Math.sin(t * 3) * 0.12;
        me.head.rotation.y = p >= 0.3 && p < 0.7 ? Math.sin(t * 1.3) * 0.7 : 0;
        ph.visible = p < 0.7; ph.position.set(0.45 - 0.05, 0.85, 0.15); ph.rotation.set(-0.8, 0, 0);
        if (p < 0.7) { arm(me, 0, 1.1, -0.35); arm(me, 1, 1.1, -0.35); } else { arm(me, 0, 0.6, -0.3); arm(me, 1, 0.6, -0.3); }
        me.mood(lerp(0.1, 0.7, att));
        teller.mood(lerp(-0.45, 0.9, att)); teller.rotation.y = 0.6;
        arm(teller, 1, p < 0.3 ? 0.5 : 1.2 + Math.sin(t * 4) * 0.3 * att, 0.25); arm(teller, 0, p < 0.3 ? 0.6 : 1.0, -0.1);
        story.set(p < 0.3 ? 'থাক, বাদ দাও...' : p < 0.7 ? 'জানো, আজ...' : 'জানো, আজ ঘুড়িটা গাছে আটকে...');
        nod.visible = p >= 0.7;
      };
    },
  },

  'চোখে চোখ রাখা': {
    ctl: 'কতটা চোখে তাকায়', ends: ['একদম না', 'একটানা'], start: 0, steps: 3,
    say: (p) => [
      'একবারও তাকাচ্ছে না, মেঝের দিকে চেয়ে কথা। বন্ধুর মনে হচ্ছে ও আগ্রহী নয়।',
      'মাঝেমধ্যে চোখে তাকাচ্ছে, আবার একটু অন্য দিকে। আন্তরিক আর আরামের!',
      'একটানা চোখে তাকিয়ে আছে, পলকও নেই! এবার বন্ধুরই অস্বস্তি, সরে বসছে।',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'কথা বলার সময় কতটা চোখে তাকালে বন্ধুর ভালো লাগে?', at: [0.45, 0.55], yes: 'মাঝেমধ্যে ছোট করে তাকানোই আন্তরিক, একটানা তাকিয়ে থাকা নয়।' }],
    build(k) {
      room(k, '#e9e4f2', '#8a7a6a');
      shelf(k, [-1.2, 0, -0.68], 1.0, 1.8, '#5a3a1e'); shelf(k, [1.2, 0, -0.68], 1.0, 1.8, '#5a3a1e');
      k.rod('#a0683a', 0.4, 0.05, [0, 0.58, 0.05]); k.rod('#7a4a28', 0.06, 0.56, [0, 0.28, 0.05]);
      k.taper('#f4f4f4', 0.06, 0.05, 0.12, [0.1, 0.67, 0.05]);
      chair(k, [-0.6, 0, 0.1], 0.8, Math.PI / 2, '#3f7f8f');
      const bChair = chair(k, [0.6, 0, 0.1], 0.8, -Math.PI / 2, '#3f7f8f');
      const a = kid(k, { shirt: '#f2994a', lower: '#5a4030' }, [-0.6, 0, 0.1], Math.PI / 2 - 0.35); sit(k, a);
      const b = kid(k, { shirt: '#4caf7a', long: true, scarf: '#2d6a4a', lower: '#2d5a3d' }, [0.6, 0, 0.1], -Math.PI / 2 + 0.35); sit(k, b);
      const gaze = k.tube(glow('#ffd86b', 0.85), [[-0.45, 1.05, 0.2], [0, 1.08, 0.25], [0.45, 1.05, 0.2]], 0.02);
      const floorLook = k.tube(glow('#9aa3b2', 0.6), [[-0.45, 1.0, 0.2], [-0.2, 0.5, 0.35], [0.0, 0.03, 0.5]], 0.015);
      const uneasy = bubble(k, 'উফ...', [1.0, 1.45, 0.2], 0.22), nice = bubble(k, 'হা হা, তারপর?', [0.75, 1.5, 0.2], 0.22);
      void bChair;
      return (p, t) => {
        const c = Math.round(p * 2);
        const looking = c === 2 || (c === 1 && Math.sin(t * 1.6) > -0.2);
        a.head.rotation.y = c === 0 ? -0.5 : looking ? 0 : -0.6; a.head.rotation.x = c === 0 ? 0.55 : looking ? 0 : 0.1;
        gaze.visible = looking; floorLook.visible = c === 0;
        a.mood(c === 2 ? 0.2 : 0.55); arm(a, 1, 1.0 + Math.sin(t * 3) * 0.2, 0.2); arm(a, 0, 0.5, -0.2);
        b.mood(c === 0 ? -0.45 : c === 1 ? 0.95 : -0.45);
        b.position.x = c === 2 ? 0.85 : 0.6; b.rotation.x = c === 2 ? -0.15 : 0; b.rotation.y = -Math.PI / 2 + (c === 2 ? 0.9 : c === 0 ? -0.1 : 0.35);
        b.head.rotation.y = c === 0 ? 0.5 : 0;
        if (c === 2) fold(b); else { arm(b, 0, 0.6, -0.3); arm(b, 1, c === 1 ? 1.1 + Math.sin(t * 4) * 0.15 : 0.6, -0.3); }
        uneasy.visible = c === 2; nice.visible = c === 1;
      };
    },
  },

  'স্পষ্ট করে বলা': {
    ctl: 'কতটা স্পষ্ট করে বলল', ends: ['অস্পষ্ট', 'একদম স্পষ্ট'], start: 0.05,
    say: (p) => p < 0.33 ? '"ওইটা... ওখানে... ওইরকম।" বন্ধু কিছুই বুঝল না, ভুল টাওয়ার বানাল।'
      : p < 0.72 ? '"লালটা নিচে, তারপর ওই যে..." একটু বুঝল, বাকিটা আন্দাজে।'
      : '"আগে লাল, তার উপর নীল, সবার উপরে হলুদ।" সহজ কথায় বলায় হুবহু মিলে গেল!',
    goals: [{ ask: 'বন্ধু যেন ছবির মতো হুবহু টাওয়ার বানায়।', at: [0.75, 1], yes: 'সহজ শব্দে, ধাপে ধাপে বললে শ্রোতা ঠিকঠাক বোঝে।' }],
    build(k) {
      room(k, '#fdeccf', '#b5895f');
      k.box('#5c9ad6', 2.8, 0.015, 1.2, [0, 0.008, 0.25]);
      const card = k.group(() => { k.box('#ffffff', 0.5, 0.65, 0.03); ['#e5484d', '#3f8fd0', '#f2c94c'].forEach((c, i) => k.box(c, 0.22, 0.14, 0.035, [0, -0.2 + i * 0.17, 0.01])); }, [-1.15, 1.2, 0.2]);
      void card;
      const speaker = kid(k, { shirt: '#9b59b6', long: true, bun: true, lower: '#5b2c6f' }, [-1.15, 0, 0.3], 0.5);
      const builder = kid(k, { shirt: '#f2c94c', lower: '#3a4660', hearing: true }, [0.9, 0, 0.1], -0.5);
      const cols = ['#e5484d', '#3f8fd0', '#f2c94c'];
      const blocks = cols.map((c) => k.box(c, 0.36, 0.24, 0.36, [0, 0, 0]));
      const talk = bubble(k, '', [-0.6, 1.65, 0.4], 0.22);
      const q = k.text('?', 0.4, [0.9, 1.55, 0.1], '#ffd86b', null);
      return (p, t) => {
        const c = p < 0.33 ? 0 : p < 0.72 ? 1 : 2;
        const order = c === 0 ? [2, 0, 1] : c === 1 ? [0, 2, 1] : [0, 1, 2];
        order.forEach((bi, lvl) => { const b = blocks[bi]!; b.position.set(0.25 + (c === 0 ? (lvl - 1) * 0.12 : 0), 0.12 + lvl * 0.245, 0.45); b.rotation.set(0, c === 0 ? lvl * 0.5 : 0, c === 0 ? (lvl - 1) * 0.12 : 0); });
        talk.set(c === 0 ? 'ওইটা... ওখানে... ওইরকম' : c === 1 ? 'লালটা নিচে, তারপর ওই যে...' : 'আগে লাল, তার উপর নীল, সবার উপরে হলুদ');
        talk.position.x = c === 2 ? -0.35 : -0.6;
        builder.mood(c === 0 ? -0.5 : c === 1 ? 0 : 0.9); builder.head.rotation.z = c === 0 ? 0.2 : 0;
        arm(builder, 0, c === 2 ? 2.6 : 1.0, 0.2); arm(builder, 1, c === 2 ? 2.6 : 1.0, 0.2);
        speaker.mood(c === 2 ? 0.9 : 0.3); arm(speaker, 1, 1.2 + Math.sin(t * 4) * 0.25, 0.3); arm(speaker, 0, 0.2);
        q.visible = c === 0; q.position.y = 1.55 + Math.sin(t * 3) * 0.05;
      };
    },
  },

  'প্রশ্ন করা': {
    ctl: 'হাত তুলে প্রশ্ন করবে?', ends: ['চুপ থাকল', 'প্রশ্ন করল'], start: 0.05,
    say: (p) => p < 0.3 ? 'অঙ্কটা বোঝেনি, তবু চুপ। মাথায় প্রশ্নচিহ্ন রয়েই গেল।'
      : p < 0.7 ? 'হাত একটু তুলছে... লজ্জা লাগছে। প্রশ্ন করা কিন্তু লজ্জার নয়!'
      : '"স্যার, এটা কীভাবে হলো?" স্যার ভাগ করে দেখালেন। মাথায় আলো জ্বলে উঠল!',
    goals: [{ ask: 'মাথার প্রশ্নচিহ্নটাকে আলোয় বদলে দাও।', at: [0.75, 1], yes: 'না বুঝে চুপ থাকার চেয়ে প্রশ্ন করা অনেক ভালো। প্রশ্নই শেখার পথ।' }],
    build(k) {
      room(k, '#f3ead2', '#a88c6a');
      k.box('#26493a', 2.0, 1.0, 0.05, [-0.4, 1.4, -0.82]); k.box('#8a5a34', 2.1, 0.05, 0.08, [-0.4, 0.88, -0.79]);
      k.text('১২ ÷ ৩ = ৪', 0.34, [-0.55, 1.7, -0.78], '#f4f4f4', null);
      const dots = k.swarm('#f4f4f4', 12, 0.04, 'ball');
      const sir = adult(k, { shirt: '#5a6fb3', glasses: true, lower: '#2f3e66' }, [0.95, 0, -0.45], -0.4);
      table(k, [-0.25, 0, 0.3], 0.6, 0.45, 0.5, '#c98a4a');
      chair(k, [-0.75, 0, 0.35], 0.8, Math.PI / 2, '#5a7fa8');
      const girl = kid(k, { shirt: '#ffffff', lower: '#2e5aa0', long: true, scarf: '#2e5aa0' }, [-0.75, 0, 0.35], 1.0); sit(k, girl);
      k.box('#f4f4f4', 0.3, 0.01, 0.22, [-0.25, 0.51, 0.3]);
      const q = k.text('?', 0.5, [-0.75, 1.45, 0.45], '#ffd86b', null);
      const bulb = k.group(() => { k.ball(glow('#fff3a0'), 0.14, [0, 0.08, 0]); k.rod('#9aa3b2', 0.06, 0.08, [0, -0.08, 0]); }, [-0.75, 1.45, 0.45]);
      const ask = bubble(k, 'স্যার, এটা কীভাবে হলো?', [-0.3, 2.12, 0.3], 0.22);
      return (p, t) => {
        const hand = ramp(p, 0.25, 0.75), got = p >= 0.7;
        arm(girl, 0, lerp(1.0, 2.9, hand), 0.15); arm(girl, 1, 1.1, -0.2);
        girl.mood(got ? 0.9 : lerp(-0.3, 0.1, hand)); girl.blush(p >= 0.3 && p < 0.7 ? 0.6 : 0);
        q.visible = !got; q.position.y = 1.45 + Math.sin(t * 3) * 0.05; bulb.visible = got; bulb.scale.setScalar(got ? 1 + Math.sin(t * 5) * 0.06 : 1);
        ask.visible = got;
        sir.rotation.y = got ? -1.2 : 0.3; sir.mood(got ? 0.8 : 0.3); arm(sir, 1, got ? 1.6 : 0.2, got ? 0.5 : 0.12); arm(sir, 0, 0.2);
        for (let i = 0; i < 12; i++) { const g = Math.floor(i / 4), j = i % 4; dots.put(i, -1.0 + g * 0.45 + (j % 2) * 0.1, 1.12 + Math.floor(j / 2) * 0.1, -0.78, got ? 1 : 0); }
        dots.done();
      };
    },
  },

  'মতামত জানানো': {
    ctl: 'নিজের মত কীভাবে জানাল', ends: ['চুপ রইল', 'বিনয়ী আর স্পষ্ট'], start: 0, steps: 3,
    say: (p) => [
      'সবাই চিড়িয়াখানা বলছে। ওর মনে নদীর পাড়ের কথা, কিন্তু মুখে কিছুই বলল না।',
      'চেঁচিয়ে বলল: তোমাদেরটা বাজে! সবাই রেগে গেল, কেউ শুনলই না।',
      '"আমি মনে করি নদীর পাড় ভালো, কারণ সেখানে খেলার জায়গা আছে।" সবাই ভেবে দেখছে!',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'নিজের ভিন্ন মতটা এমনভাবে জানাও যাতে সবাই শোনে।', at: [0.95, 1], yes: '"আমি মনে করি" বলে কারণসহ বললে অন্যকে আঘাত না করেই মত জানানো যায়।' }],
    build(k) {
      room(k, '#e3eef6', '#9a8a7a');
      k.box('#ffffff', 1.8, 1.0, 0.04, [0, 1.5, -0.8]); k.box('#9aa3b2', 1.9, 1.1, 0.02, [0, 1.5, -0.83]);
      k.text('চিড়িয়াখানা', 0.24, [-0.45, 1.75, -0.76], '#1d2433', null); k.text('নদীর পাড়', 0.24, [-0.45, 1.3, -0.76], '#1d2433', null);
      const ticks = [0, 1, 2, 3, 4].map((i) => k.box(glow('#3ddc84'), 0.05, 0.16, 0.02, [0.35 + i * 0.1, 1.75, -0.76]));
      const ticks2 = [0, 1, 2, 3].map((i) => k.box(glow('#3ddc84'), 0.05, 0.16, 0.02, [0.35 + i * 0.1, 1.3, -0.76]));
      const others = [
        kid(k, { shirt: '#e5484d', lower: '#3a4660' }, [-1.25, 0, 0.0], 0.6),
        kid(k, { shirt: '#f2c94c', long: true, bun: true }, [1.3, 0, 0.0], -0.6),
        kid(k, { shirt: '#4caf7a', cap: '#222' }, [0.75, 0, -0.35], -0.3),
      ];
      const me = kid(k, { shirt: '#3f8fd0', long: true, glasses: true }, [-0.25, 0, 0.45], 0.1);
      const think = thought(k, [0.2, 1.75, 0.45], 0.55);
      const river = k.group(() => { k.box('#5fb0e8', 0.5, 0.08, 0.02, [0, -0.05, 0.1]); k.box('#4caf7a', 0.5, 0.08, 0.02, [0, 0.05, 0.1]); }, [0.2, 1.78, 0.45]);
      const say1 = bubble(k, '', [-0.2, 1.42, 0.6], 0.22);
      return (p, t) => {
        const c = Math.round(p * 2);
        think.visible = river.visible = c === 0; say1.visible = c > 0;
        say1.set(c === 1 ? 'তোমাদেরটা বাজে!' : 'আমি মনে করি নদীর পাড় ভালো, কারণ...');
        me.heat(c === 1 ? 0.6 : 0); me.mood(c === 0 ? -0.3 : c === 1 ? -0.5 : 0.7);
        arm(me, 0, c === 1 ? 2.5 : c === 2 ? 1.1 : 0.15, 0.3); arm(me, 1, c === 1 ? 2.5 : 0.15, 0.3); me.head.rotation.x = c === 0 ? 0.35 : 0;
        others.forEach((o, i) => { o.mood(c === 1 ? -0.6 : c === 2 ? 0.6 : 0.5); o.head.rotation.x = c === 2 ? Math.sin(t * 2.5 + i) * 0.12 : 0; if (c === 1) fold(o); else { arm(o, 0, 0.2); arm(o, 1, c === 0 && i === 0 ? 2.5 : 0.2, 0.2); } });
        ticks.forEach((m, i) => { m.visible = i < (c === 2 ? 2 : 4); });
        ticks2.forEach((m, i) => { m.visible = c === 2 ? i < 3 : i < 0; });
      };
    },
  },

  'শরীরের ভাষা': {
    ctl: 'ওর দাঁড়ানোর ভঙ্গি', ends: ['গুটিয়ে থাকা', 'খোলামেলা'], start: 0.05,
    say: (p) => p < 0.33 ? 'হাত ভাঁজ, মাথা নিচু, মুখ ফেরানো। কোনো কথা নেই, তবু যেন বলছে: দূরে থাকো।'
      : p < 0.7 ? 'হাত একটু খুলেছে, মুখ ফিরছে। নতুন ছেলেটা ভাবছে, কাছে যাবে কি না।'
      : 'হাত খোলা, মুখে হাসি, সোজা তাকিয়ে। শব্দ ছাড়াই বলছে: এসো! নতুন বন্ধু কাছে এল।',
    goals: [{ ask: 'একটাও কথা না বলে নতুন বন্ধুকে কাছে ডাকো।', at: [0.75, 1], yes: 'খোলা ভঙ্গি আর হাসি বন্ধুত্বের ডাক, কথা ছাড়াই।' }],
    build(k) {
      outside(k, '#c8b994', '#cfe6f4');
      k.box('#d9cbb0', 4.0, 1.4, 0.25, [0, 0.7, -0.88]);
      k.group(() => { for (const x of [-0.55, 0.55]) k.box('#b55a3c', 0.3, 1.9, 0.3, [x, 0.95, 0]); k.box('#b55a3c', 1.4, 0.25, 0.3, [0, 1.95, 0]); k.tile('স্কুল', 0.7, 0.2, [0, 1.95, 0.17], '#f2c94c', '#1d2433', 0.04); }, [0.2, 0, -0.75]);
      tree(k, [-1.6, 0, -0.6], 0.9);
      const host = kid(k, { shirt: '#e5484d', long: true, bun: true, lower: '#7a2a3a' }, [-0.55, 0, 0.3], 0.6);
      const nu = kid(k, { shirt: '#2fa08c', lower: '#2e3e5a' }, [1.5, 0, 0.35], -Math.PI / 2);
      const bag = inside(k, nu, () => k.box('#f2994a', 0.32, 0.4, 0.16, [0, 0.75, -0.24]));
      void bag;
      return (p, t) => {
        const open = ramp(p, 0.1, 0.85);
        host.rotation.y = lerp(-0.9, 0.7, open); host.head.rotation.x = lerp(0.4, 0, open);
        if (open < 0.4) fold(host); else { arm(host, 0, lerp(0.3, 1.3, ramp(open, 0.4, 1)), lerp(0.2, 0.7, open)); arm(host, 1, lerp(0.3, 1.3, ramp(open, 0.4, 1)) + (open > 0.9 ? Math.sin(t * 6) * 0.25 : 0), lerp(0.2, 0.7, open)); }
        host.mood(lerp(-0.4, 0.95, open));
        const near = ramp(p, 0.55, 0.95);
        nu.position.x = lerp(1.5, 0.45, near); nu.rotation.y = lerp(-Math.PI / 2 - 0.2, -1.0, near);
        stride(nu, t * 7, near > 0.03 && near < 0.97 ? 0.3 : 0);
        nu.mood(lerp(-0.2, 0.85, open)); arm(nu, 1, near > 0.95 ? 2.4 + Math.sin(t * 7) * 0.25 : 0.2, 0.3); arm(nu, 0, 0.2);
        nu.head.rotation.x = p < 0.33 ? 0.25 : 0;
      };
    },
  },

  'কণ্ঠস্বর': {
    ctl: 'কোন সুরে বলল', ends: ['নরম সুরে', 'রুক্ষ সুরে'], start: 0.85,
    say: (p) => p < 0.3 ? 'নরম গলায় বলল: খাতাটা দাও তো। ভাই হেসে এগিয়ে এল।'
      : p < 0.65 ? 'একটু কড়া গলা। একই কথা, তবু ভাই থমকে গেল।'
      : 'চিৎকার করে: খাতাটা দাও! কথা একই, সুর রুক্ষ। ভাই ভয়ে পিছিয়ে গেল।',
    goals: [{ ask: 'একই কথা এমন সুরে বলো যাতে ভাই খুশি মনে খাতা দেয়।', at: [0, 0.25], yes: 'কী বলছ তার মতোই জরুরি কীভাবে বলছ। নরম সুর মন ছোঁয়।' }],
    build(k) {
      room(k, '#e2ebf7', '#9c7c5e');
      k.group(() => {
        for (const x of [-0.55, 0.55]) for (const z of [-0.3, 0.3]) k.box('#8a5a34', 0.06, 1.9, 0.06, [x, 0.95, z]);
        k.box('#8a5a34', 1.15, 0.08, 0.66, [0, 0.35, 0]); k.box('#f4f1ea', 1.05, 0.1, 0.6, [0, 0.43, 0]);
        k.box('#8a5a34', 1.15, 0.08, 0.66, [0, 1.25, 0]); k.box('#9fd0f0', 1.05, 0.1, 0.6, [0, 1.33, 0]);
      }, [-1.1, 0, -0.5]);
      windowPane(k, [0.9, 1.5, -0.82], 0.8, 0.6);
      const sis = kid(k, { shirt: '#c0477a', long: true, lower: '#5a2a4a', scale: 0.9 }, [-0.55, 0, 0.35], 0.6);
      const bro = kid(k, { shirt: '#f2c94c', lower: '#3a4660', scale: 0.65 }, [0.75, 0, 0.3], -0.6);
      const book = k.box('#3f8fd0', 0.2, 0.26, 0.04, [0, 0, 0]);
      const soft = k.text('খাতাটা দাও তো', 0.24, [-0.2, 1.65, 0.4], '#1d4a2a', 'rgba(220,255,225,0.95)');
      const hard = k.text('খাতাটা দাও!', 0.3, [-0.2, 1.7, 0.4], '#ffffff', 'rgba(220,50,50,0.95)');
      const waves = [0, 1, 2].map(() => k.ring(glow('#ff5a4a', 0.7), 0.15, 0.015, [-0.45, 1.2, 0.45], [0, 0, 0]));
      return (p, t) => {
        const harsh = p;
        soft.visible = harsh < 0.5; hard.visible = harsh >= 0.5; hard.scale.set(0.3 * 1.3 * 6 * (0.9 + harsh * 0.3), 0.3 * 1.3 * (0.9 + harsh * 0.3), 1);
        waves.forEach((w, i) => { const u = (t * 1.4 + i / 3) % 1; w.visible = harsh > 0.5; w.scale.setScalar(0.5 + u * 4 * harsh); (w.material as { opacity: number }).opacity = (1 - u) * 0.7; });
        sis.heat(ramp(harsh, 0.5, 1) * 0.6); sis.mood(lerp(0.8, -0.5, harsh));
        arm(sis, 1, harsh > 0.6 ? 1.6 : 1.1, harsh > 0.6 ? 0.1 : 0.3); arm(sis, 0, harsh > 0.6 ? 0.2 : 0.2, 0.4 * harsh);
        const come = 1 - ramp(harsh, 0.2, 0.5), back = ramp(harsh, 0.6, 1);
        bro.position.set(lerp(0.75, 0.1, come) + back * 0.6, 0, lerp(0.3, 0.4, come)); bro.rotation.y = lerp(-0.6, -1.0, come);
        bro.mood(come > 0.5 ? 0.85 : lerp(0.0, -0.8, back)); bro.rotation.x = -back * 0.12;
        arm(bro, 0, come > 0.5 ? 1.3 : back > 0.5 ? 2.0 : 0.3, 0.2); arm(bro, 1, back > 0.5 ? 2.0 : 0.3, 0.2);
        book.position.set(bro.position.x - 0.15, come > 0.5 ? 0.75 : 0.45, bro.position.z + 0.2);
      };
    },
  },

  'উপস্থাপন করা': {
    ctl: 'কতবার অনুশীলন করল', ends: ['একবারও না', 'অনেকবার'], start: 0, steps: 6,
    say: (p) => { const n = Math.round(p * 5); return n === 0 ? 'একবারও অনুশীলন হয়নি। হাত-পা কাঁপছে, কী বলবে মনে আসছে না।'
      : n < 3 ? `${num(n)} বার অনুশীলন। শুরুটা মনে আছে, তবু বুক ধুকপুক করছে।`
      : n < 5 ? 'শুরু, মাঝ, শেষ গুছিয়ে নিয়েছে। গলা পরিষ্কার হচ্ছে।'
      : 'অনেক অনুশীলনে আত্মবিশ্বাস এসেছে! সোজা দাঁড়িয়ে সবার দিকে তাকিয়ে বলছে।'; },
    goals: [{ ask: 'নার্ভাস ভাব কাটিয়ে ওকে আত্মবিশ্বাসী করো।', at: [0.9, 1], yes: 'বারবার অনুশীলনে ভয় কমে, আত্মবিশ্বাস বাড়ে।' }],
    build(k) {
      room(k, '#f2e6d8', '#9a7a5a');
      k.box('#7a4a28', 2.4, 0.18, 1.0, [0, 0.09, -0.35]);
      const easel = k.group(() => {
        k.rod('#5a3a1e', 0.025, 1.4, [-0.3, 0.7, 0], [0, 0, 0.12]); k.rod('#5a3a1e', 0.025, 1.4, [0.3, 0.7, 0], [0, 0, -0.12]);
        k.box('#ffffff', 0.9, 0.7, 0.03, [0, 1.15, 0.04]);
        k.ball('#f2c94c', 0.1, [-0.25, 1.33, 0.07]); k.box('#4caf7a', 0.5, 0.18, 0.02, [0.05, 0.97, 0.06]); k.cone('#3f8fd0', 0.12, 0.3, [0.25, 1.25, 0.07]);
      }, [0.65, 0.18, -0.45]);
      void easel;
      const parts = ['শুরু', 'মাঝ', 'শেষ'].map((w, i) => k.tile(w, 0.66, 0.3, [-1.2 + i * 0.75, 1.95, -0.7], '#fdf6e3', '#1d2433', 0.04));
      const me = kid(k, { shirt: '#4caf7a', long: true, scarf: '#f2c94c', lower: '#2d5a3d' }, [-0.25, 0.18, -0.3]);
      const beat = pulse(k, me);
      const aud = [kid(k, { shirt: '#ffffff', lower: '#2e5aa0' }, [-1.3, 0, 0.55], 2.5), kid(k, { shirt: '#ffffff', lower: '#2e5aa0', long: true, bun: true }, [1.3, 0, 0.55], -2.5)];
      aud.forEach((a) => sit(k, a, true));
      return (p, t) => {
        const n = Math.round(p * 5), conf = n / 5;
        parts.forEach((g, i) => { g.visible = n >= 2 + i; });
        const shake = (1 - conf) * 0.012;
        me.position.x = -0.25 + Math.sin(t * 40) * shake; me.head.rotation.x = lerp(0.4, -0.05, conf);
        me.rotation.x = 0; me.mood(lerp(-0.45, 0.9, conf)); me.blush(1 - conf);
        if (conf < 0.4) { arm(me, 0, 1.2, -0.6); arm(me, 1, 1.2, -0.6); } else { arm(me, 1, conf > 0.7 ? 1.5 + Math.sin(t * 2) * 0.2 : 1.1, 0.3); arm(me, 0, 0.2); }
        beat(t, lerp(3.2, 1.2, conf), lerp(1.6, 0.9, conf));
        aud.forEach((a, i) => { a.mood(lerp(0.0, 0.8, conf)); a.head.rotation.y = 0; arm(a, 0, conf > 0.9 ? 1.2 + Math.sin(t * 9) * 0.2 : 0.6, -0.3); arm(a, 1, conf > 0.9 ? 1.2 + Math.sin(t * 9 + 1) * 0.2 : 0.6, -0.3); void i; });
      };
    },
  },
};
export default scenes;
