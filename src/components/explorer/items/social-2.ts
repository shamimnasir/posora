/** বন্ধুত্ব: eight small plays between friends, where a choice changes both faces. */
import { type CategoryScenes, type Kit, type V3, clamp, lerp, ramp, num, mat, glow, mixc, TAU } from './kit';
import { kid, adult, rider, arm, fold, stride, sit, room, outside, windowPane, table, bench, tree, bush, cloudPuff, bubble, puffs, mark, ease, inside } from './social-parts';

const scenes: CategoryScenes = {
  'ভাগ করে নেওয়া': {
    ctl: 'কয়টা বিস্কুট বন্ধুকে দিলে', ends: ['একটাও না', 'সবগুলো'], start: 0, steps: 7,
    say: (p) => { const n = Math.round(p * 6); return n === 0 ? 'একটা বিস্কুটও দিল না। বন্ধু শুধু তাকিয়ে আছে, মন খারাপ।'
      : n < 3 ? `${num(n)}টা ভাগ দিল! দুজনের মুখেই হাসি ফুটছে।`
      : n === 3 ? 'আধাআধি ভাগ! দুজনেই খুশি। ভাগ করলে নিজেরও আনন্দ হয়।'
      : n < 6 ? 'অনেকটা দিয়ে দিল। বন্ধু খুশি, তবে নিজের জন্য খুব কম রইল।'
      : 'সব দিয়ে দিল, নিজের কিছুই নেই। ভাগ মানে সবকিছু দিয়ে দেওয়া নয়।'; },
    goals: [{ ask: 'এমনভাবে ভাগ করো যাতে দুজনেই সবচেয়ে খুশি হয়।', at: [0.45, 0.55], yes: 'যতটুকু আরামে পারো ততটুকু ভাগ করো। আধাআধিতে দুজনেই আনন্দ পায়।' }],
    build(k) {
      outside(k, '#9cc77a', '#cfe8f5', 2.8, 1.5, 1.7);
      k.box('#e8d8b8', 2.8, 0.75, 0.2, [0, 0.37, -0.68]); k.box('#2f8f5a', 2.8, 0.08, 0.26, [0, 0.78, -0.68]);
      for (let i = 0; i < 2; i++) windowPane(k, [-0.7 + i * 1.4, 0.45, -0.56], 0.45, 0.35, '#8cc6e8');
      bench(k, [-0.6, 0, -0.25], 0.8, '#8a5a34', 1.0);
      const girl = kid(k, { shirt: '#f5f5f5', lower: '#2e5aa0', long: true, bun: true, scale: 0.95 }, [-0.6, 0, -0.3], 0.35); sit(k, girl);
      const boy = rider(k, { shirt: '#f5f5f5', lower: '#2e5aa0', scale: 0.95 }, [0.65, 0, -0.2], -0.35);
      table(k, [0, 0, 0.35], 1.3, 0.5, 0.42, '#c98a4a');
      const plates = [-0.33, 0.33].map((x) => k.rod('#f4f4f4', 0.27, 0.025, [x, 0.44, 0.35]));
      const cookies = Array.from({ length: 6 }, () => k.rod(mat('#d9a25a', { roughness: 0.9 }), 0.1, 0.04, [0, 0, 0]));
      const dots = k.swarm('#7a4a20', 18, 0.016, 'ball');
      const hand = k.rod(mat('#d9a25a', { roughness: 0.9 }), 0.1, 0.04, [0, 0, 0]);
      const word = bubble(k, '', [0, 1.72, 0.0], 0.24);
      return (p, t) => {
        const n = Math.round(p * 6), keep = 6 - n;
        cookies.forEach((c, i) => {
          const given = i >= keep, j = given ? i - keep : i;
          const cx = (given ? 0.33 : -0.33) + ((j % 3) - 1) * 0.15 * (j < 3 ? 1 : 0.7), cy = 0.48 + Math.floor(j / 3) * 0.045, cz = 0.32 + Math.floor(j / 3) * 0.06;
          c.position.set(cx, cy, cz); c.rotation.x = Math.floor(j / 3) ? 0.15 : 0;
          for (let d = 0; d < 3; d++) dots.put(i * 3 + d, cx + Math.cos(d * 2.1) * 0.05, cy + 0.025, cz + Math.sin(d * 2.1) * 0.05, 1);
        });
        dots.done();
        const fair = n >= 2 && n <= 4, greedy = n === 0, all = n === 6;
        girl.mood(greedy ? 0.2 : fair ? 0.95 : all ? -0.6 : 0.5);
        boy.mood(greedy ? -0.8 : n === 1 ? 0.3 : 0.95);
        girl.rotation.y = greedy ? -0.5 : 0.55; boy.rotation.y = greedy ? -0.9 : -0.45;
        girl.head.rotation.x = all ? 0.35 : 0; boy.head.rotation.x = greedy ? 0.4 : 0;
        if (greedy) { fold(girl); fold(boy); }
        else if (all) { arm(girl, 0, 0.6, -0.3); arm(girl, 1, 0.6, -0.3); arm(boy, 0, 2.5, 0.4); arm(boy, 1, 2.5, 0.4); }
        else { arm(girl, 1, 1.5, 0.15); arm(girl, 0, 2.0 + Math.sin(t * 3) * 0.2, 0.2); arm(boy, 0, 1.5, 0.15); arm(boy, 1, 2.0 + Math.sin(t * 3 + 1) * 0.2, 0.2); }
        hand.visible = !greedy && !all; hand.position.set(0.0, 1.0 + Math.sin(t * 3) * 0.04, 0.25); hand.rotation.x = Math.PI / 2;
        word.visible = greedy || fair || all; word.set(greedy ? 'সব আমার!' : all ? 'আমার আর নেই...' : 'চলো ভাগ করি!');
        word.position.x = greedy ? -0.6 : all ? -0.6 : 0;
        void plates;
      };
    },
  },

  'পালা মেনে চলা': {
    ctl: 'পালা কতটা মানছে', ends: ['ধাক্কাধাক্কি', 'লাইনে একে একে'], start: 0.1,
    say: (p) => p < 0.3 ? 'সবাই একসাথে সিঁড়িতে উঠতে চায়! ধাক্কাধাক্কি, কেউই উঠতে পারছে না।'
      : p < 0.65 ? 'কেউ কেউ অপেক্ষা করছে, তবু ঠেলাঠেলি থামেনি। স্লাইড প্রায় ফাঁকা।'
      : 'সবাই লাইনে, একজন একজন করে। সবাই খেলছে, কেউ বাদ পড়ছে না!',
    goals: [{ ask: 'সবাই যেন স্লাইডে চড়তে পারে, এমন করো।', at: [0.7, 1], yes: 'পালা মানলে খেলা ন্যায্য হয়, সবাই সুযোগ পায়।' }],
    build(k) {
      outside(k, '#e3c98f', '#bfe0f2');
      tree(k, [1.7, 0, -0.75], 0.8);
      const lx = -0.55;
      for (const z of [-0.22, 0.22]) k.rod('#e5484d', 0.035, 1.15, [lx - 0.1, 0.57, z], [0, 0, 0.12]);
      for (let i = 1; i <= 4; i++) k.rod('#f2c94c', 0.02, 0.44, [lx - 0.1 + 0.035 * (i / 4) * 0 - (i * 0.23) * 0.12 + 0.07, i * 0.23, 0], [Math.PI / 2, 0, 0]);
      k.box('#3f8fd0', 0.5, 0.06, 0.5, [lx + 0.18, 1.12, 0]);
      for (const z of [-0.22, 0.22]) k.rod('#3f8fd0', 0.03, 1.12, [lx + 0.4, 0.56, z]);
      const chute = k.group(() => { k.box('#f2994a', 1.5, 0.04, 0.44, [0.75, 0, 0]); for (const z of [-0.22, 0.22]) k.box('#e07a2a', 1.5, 0.12, 0.03, [0.75, 0.06, z]); }, [lx + 0.42, 1.12, 0]);
      chute.rotation.z = -0.62;
      const cols = ['#e5484d', '#4caf7a', '#8a5cd6'];
      const kids = cols.map((c, i) => kid(k, { shirt: c, long: i === 1, scarf: i === 1 ? '#f2c94c' : undefined, glasses: i === 2 }, [0, 0, 0]));
      const slideEnd = [lx + 0.42 + Math.cos(-0.62) * 1.5, 1.12 + Math.sin(-0.62) * 1.5];
      return (p, t) => {
        const order = ramp(p, 0.3, 0.8), cyc = (t / 3.2);
        kids.forEach((c, i) => {
          // Jammed at the ladder: everyone shoves at its foot.
          const jam: V3 = [lx - 0.45 + Math.sin(t * 6 + i * 2) * 0.08 + i * 0.12, 0, 0.15 + (i - 1) * 0.18];
          const slot = ((i - Math.floor(cyc)) % 3 + 3) % 3, u = cyc % 1;
          let pos: V3, ry = Math.PI / 2, climbing = false, sliding = false;
          if (slot === 0) {
            if (u < 0.35) { const v = u / 0.35; pos = [lx - 0.25 + v * 0.35, v * 1.12, 0]; climbing = true; }
            else if (u < 0.7) { const v = (u - 0.35) / 0.35; pos = [lerp(lx + 0.25, slideEnd[0]!, v), lerp(1.12, slideEnd[1]!, v) - 0.05, 0]; sliding = true; }
            else { const v = (u - 0.7) / 0.3; pos = [lerp(slideEnd[0]!, lx - 1.1, v), 0, 0.45]; ry = -Math.PI / 2; }
          } else pos = [lx - 0.45 - (slot - 1) * 0.45 - 0.1, 0, 0.12];
          const q = order > 0.5 ? pos : jam;
          c.position.set(lerp(jam[0], q[0], order > 0.5 ? 1 : 0), q[1], q[2]);
          c.rotation.y = order > 0.5 ? (sliding ? Math.PI / 2 : ry) : 0.9 + Math.sin(t * 5 + i) * 0.3;
          c.rotation.z = sliding && order > 0.5 ? -0.5 : 0;
          stride(c, t * 8 + i, order > 0.5 && slot === 0 && u > 0.7 ? 0.35 : order <= 0.5 ? 0.12 : 0);
          c.mood(order > 0.5 ? 0.85 : lerp(-0.7, -0.1, ramp(p, 0, 0.5)));
          c.heat(order > 0.5 ? 0 : 0.35 * (1 - p * 2));
          if (climbing && order > 0.5) { arm(c, 0, 2.6 + Math.sin(t * 9) * 0.2, 0.2); arm(c, 1, 2.6 - Math.sin(t * 9) * 0.2, 0.2); }
          else if (sliding && order > 0.5) { arm(c, 0, 2.5, 0.5); arm(c, 1, 2.5, 0.5); }
          else if (order <= 0.5) { arm(c, 0, 1.3 + Math.sin(t * 7 + i) * 0.3, 0.1); arm(c, 1, 1.3, 0.1); }
          else { arm(c, 0, 0.15); arm(c, 1, 0.15); }
        });
      };
    },
  },

  'দলে নেওয়া': {
    ctl: 'ওকে কতটা দলে নিল', ends: ['বাদ রাখল', 'দলে নিল'], start: 0.05,
    say: (p) => p < 0.25 ? 'ওরা তিনজন খেলছে। একজন একা দাঁড়িয়ে দেখছে, মন খারাপ।'
      : p < 0.72 ? 'একজন হাত নেড়ে ডাকল: এসো, খেলবে? ও এগিয়ে আসছে।'
      : 'এখন চারজনের দল! বল সবার কাছে যাচ্ছে। কাউকে বাদ না দিলে খেলা আরও মজার।',
    goals: [{ ask: 'যে একা দাঁড়িয়ে আছে, তাকে খেলায় নাও।', at: [0.75, 1], yes: 'সবাইকে দলে ডেকে নেওয়া ছোট কিন্তু বড় একটা ভালো কাজ।' }],
    build(k) {
      outside(k, '#5fae55', '#c6e6f6');
      k.ring('#f4f4f4', 0.6, 0.02, [0.2, 0.012, 0.2]);
      const goal = k.group(() => { k.rod('#f4f4f4', 0.035, 0.8, [-0.5, 0.4, 0]); k.rod('#f4f4f4', 0.035, 0.8, [0.5, 0.4, 0]); k.rod('#f4f4f4', 0.035, 1.0, [0, 0.8, 0], [0, 0, Math.PI / 2]); k.box(mat('#ffffff', { transparent: true, opacity: 0.25 }), 1.0, 0.8, 0.02, [0, 0.4, -0.25]); }, [0.3, 0, -0.75]);
      void goal;
      const team = [
        kid(k, { shirt: '#e5484d' }, [-0.3, 0, 0.0]),
        kid(k, { shirt: '#3f8fd0', long: true, bun: true }, [0.7, 0, 0.0]),
        kid(k, { shirt: '#f2c94c', cap: '#222' }, [0.2, 0, 0.6]),
      ];
      const lone = kid(k, { shirt: '#9b59b6', long: true, glasses: true, hearing: true }, [-1.55, 0, 0.35], 0.5);
      const ball = k.group(() => { k.ball('#ffffff', 0.11); for (let i = 0; i < 5; i++) k.ball('#222', 0.035, [Math.cos(i * 1.26) * 0.09, Math.sin(i * 1.26) * 0.09, 0.06]); });
      let j = 0, prevSlot = -1;
      return (p, t) => {
        const join = ramp(p, 0.3, 0.75), inTeam = p >= 0.72;
        const ring: V3[] = inTeam ? [[-0.35, 0, -0.05], [0.95, 0, -0.05], [0.55, 0, 0.6], [-0.75, 0, 0.55]] : [[-0.3, 0, 0.0], [0.7, 0, 0.0], [0.2, 0, 0.6]];
        team.forEach((c, i) => { const q = ring[i]!; c.position.set(q[0], 0, q[2]); c.mood(0.8); });
        lone.position.set(lerp(-1.55, -0.75, join), 0, lerp(0.35, 0.55, join)); stride(lone, t * 8, join > 0.02 && join < 0.98 ? 0.35 : 0);
        lone.mood(lerp(-0.6, 0.9, join)); lone.head.rotation.x = (1 - join) * 0.25;
        const caller = team[0]!; arm(caller, 0, p > 0.25 && p < 0.72 ? 2.4 + Math.sin(t * 8) * 0.3 : 0.3, 0.4);
        const members = inTeam ? [...team, lone] : team, m = members.length;
        const slot = Math.floor(t * 0.9); if (slot !== prevSlot) { prevSlot = slot; j = (j + 1) % m; }
        const u = (t * 0.9) % 1, a = members[j % m]!, b = members[(j + 1) % m]!;
        ball.position.set(lerp(a.position.x, b.position.x, u), 0.11 + Math.sin(u * Math.PI) * 0.35, lerp(a.position.z, b.position.z, u) + 0.2);
        members.forEach((c, i) => {
          const dx = ball.position.x - c.position.x, dz = ball.position.z - c.position.z; c.rotation.y = Math.atan2(dx, dz) * 0.7;
          if (c !== caller) arm(c, 0, 0.3); arm(c, 1, i === (j + 1) % m && u > 0.7 ? 1.2 : 0.3);
        });
        if (!inTeam) lone.rotation.y = 0.6 + join * 0.3;
      };
    },
  },

  'ক্ষমা চাওয়া': {
    ctl: 'ভুলের পর কী করল', ends: ['চলে গেল', 'ঠিক করে দিল'], start: 0, steps: 3,
    say: (p) => [
      'বন্ধুর খেলনা গাড়ির চাকা ভেঙে চুপচাপ চলে গেল। বন্ধু একা কাঁদছে।',
      'শুধু বলল "সরি", তারপর অন্য খেলায়। বন্ধুর কষ্ট পুরো যায়নি।',
      'বলল: তোমার গাড়ির চাকা ভাঙার জন্য দুঃখিত, চলো ঠিক করি। বন্ধুর মুখে হাসি!',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'কোন ক্ষমা চাওয়ায় বন্ধুর মন সবচেয়ে ভালো হয়?', at: [0.95, 1], yes: 'ভুলটা নির্দিষ্ট করে বলে ক্ষমা চাইলে আর ঠিক করার চেষ্টা করলে সম্পর্ক জোড়া লাগে।' }],
    build(k) {
      room(k, '#f4dfe8', '#c19a6b');
      k.box('#5fa8d3', 2.4, 0.015, 1.3, [0, 0.008, 0.25]);
      shelfToys(k);
      const car = k.group(() => {
        k.box('#e5484d', 0.5, 0.16, 0.26, [0, 0.14, 0]); k.box('#bfe6ff', 0.26, 0.12, 0.22, [-0.02, 0.27, 0]);
        for (const x of [-0.16, 0.16]) k.rod('#222', 0.07, 0.04, [x, 0.07, -0.14], [Math.PI / 2, 0, 0]);
        k.rod('#222', 0.07, 0.04, [-0.16, 0.07, 0.14], [Math.PI / 2, 0, 0]);
      }, [0.1, 0, 0.45]);
      const wheel = k.rod('#222', 0.07, 0.04, [0, 0, 0], [Math.PI / 2, 0, 0]);
      const pal = kid(k, { shirt: '#f2c94c', lower: '#4a3a2a' }, [0.65, 0, 0.3], -0.4);
      const me = kid(k, { shirt: '#3f8fd0', long: true, scarf: '#e5484d' }, [-0.55, 0, 0.3], 0.4);
      const words = bubble(k, '', [-0.3, 1.7, 0.4], 0.24);
      return (p, t) => {
        const c = Math.round(p * 2);
        me.position.set(c === 0 ? -1.45 : -0.45, 0, c === 0 ? -0.2 : 0.35); me.rotation.y = c === 0 ? -2.4 : 0.5;
        stride(me, t * 7, c === 0 ? 0.3 : 0);
        me.mood(c === 0 ? 0 : c === 1 ? 0.2 : 0.4); me.head.rotation.x = c === 2 ? 0.15 : 0;
        arm(me, 1, c === 2 ? 1.2 : 0.15, 0.1); arm(me, 0, 0.15);
        pal.mood(c === 0 ? -1 : c === 1 ? -0.35 : 0.85); arm(pal, 0, c === 2 ? 1.2 : 0.2, 0.1);
        words.visible = c > 0; words.set(c === 1 ? 'সরি' : 'চাকা ভাঙার জন্য দুঃখিত, ঠিক করে দিই?');
        words.position.x = c === 1 ? -0.45 : 0.05;
        const fixed = c === 2 ? clamp((t % 4) / 1.5) : 0;
        wheel.position.set(lerp(0.75, 0.26, fixed), 0.07 + Math.sin(fixed * Math.PI) * 0.15, lerp(0.75, 0.59, fixed));
      };
    },
  },

  'ক্ষমা করা': {
    ctl: 'রাগ কতটা ছেড়ে দিল', ends: ['ধরে রাখল', 'ক্ষমা করল'], start: 0.05,
    say: (p) => p < 0.2 ? 'বন্ধু ক্ষমা চেয়েছে, তবু রাগ ধরে রেখেছে। দেখো, কালো মেঘটা কার মাথায়?'
      : p < 0.6 ? 'রাগ একটু একটু ছাড়ছে। ক্ষমা করতে সময় লাগতেই পারে।'
      : p < 0.9 ? 'মেঘ সরছে। ক্ষমা মানে ভুলটা ঠিক ছিল তা নয়, রাগ আর ধরে না রাখা।'
      : 'ক্ষমা করে দিল! মন হালকা, আবার একসাথে ঘুড়ি ওড়ানো।',
    goals: [{ ask: 'রাগের কালো মেঘটা সরিয়ে দাও।', at: [0.9, 1], yes: 'রাগ ধরে রাখলে নিজেরই কষ্ট বেশি হয়। ক্ষমা করলে নিজের মন মুক্ত হয়।' }],
    build(k) {
      const { sm } = outside(k, '#bdb5a6', '#a9d5f0');
      k.box('#d9d2c5', 4.0, 0.45, 0.12, [0, 0.22, -0.9]);
      k.group(() => { k.rod('#4b5563', 0.32, 0.6, [0, 0.75, 0]); k.rod('#3a4250', 0.33, 0.06, [0, 1.07, 0]); for (const x of [-0.2, 0.2]) k.rod('#6b7280', 0.03, 0.45, [x, 0.22, 0]); }, [1.55, 0, -0.55]);
      k.rod('#555', 0.015, 2.4, [-0.2, 1.45, -0.6], [0, 0, Math.PI / 2]);
      for (let i = 0; i < 4; i++) k.box(['#e5484d', '#f2c94c', '#3f8fd0', '#4caf7a'][i]!, 0.28, 0.4, 0.02, [-1.1 + i * 0.5, 1.22, -0.6]);
      const me = kid(k, { shirt: '#4caf7a', lower: '#2d5a3d' }, [-0.65, 0, 0.3], 0.35);
      const pal = kid(k, { shirt: '#f2994a', long: true, lower: '#7a3f1a' }, [0.6, 0, 0.3], -0.45);
      const storm = cloudPuff(k, [-0.65, 1.65, 0.3], 0.6, '#4b5160');
      const sorry = bubble(k, 'দুঃখিত', [0.75, 1.5, 0.35], 0.24);
      const kite = k.group(() => { k.shape('#9b59b6', [[0, 0.22], [0.16, 0], [0, -0.22], [-0.16, 0]], 0.02); }, [0, 2.0, 0]);
      const line = k.tube('#ffffff', [[0, 0, 0], [0, 1, 0]], 0.007);
      return (p, t) => {
        const f = ramp(p, 0.05, 0.95);
        storm.scale.setScalar(lerp(0.75, 0.0001, f)); storm.visible = f < 0.98; storm.position.y = 1.62 + Math.sin(t * 2.5) * 0.04;
        me.mood(lerp(-0.6, 0.9, f)); me.rotation.x = (1 - f) * 0.1; me.head.rotation.x = (1 - f) * 0.25;
        if (f < 0.5) fold(me); else { arm(me, 1, lerp(0.3, 1.25, ramp(f, 0.5, 0.9)), 0.1); arm(me, 0, 0.2); }
        pal.mood(lerp(-0.1, 0.9, ramp(f, 0.5, 1))); arm(pal, 0, f > 0.9 ? 1.3 : 0.6, f > 0.9 ? 0.1 : -0.3); arm(pal, 1, 0.6, -0.3);
        sorry.visible = f < 0.6;
        sm.color.copy(mixc('#9fb3c4', '#8fd0f6', f));
        kite.visible = line.visible = p > 0.9;
        if (p > 0.9) { const kx = 0.1 + Math.sin(t * 0.8) * 0.15, ky = 2.0 + Math.sin(t * 1.3) * 0.08; kite.position.set(kx, ky, 0); kite.rotation.z = Math.sin(t) * 0.2; k.bend(line, [[0.0, 0.8, 0.45], [kx * 0.5, (0.8 + ky) / 2 - 0.1, 0.2], [kx, ky - 0.2, 0]], 0.007); }
      };
    },
  },

  'না বলতে শেখা': {
    ctl: 'কতটা স্পষ্ট করে না বলল', ends: ['চুপচাপ রাজি', 'স্পষ্ট না'], start: 0.05,
    say: (p) => p < 0.3 ? 'বন্ধু বলল: চলো দেয়াল টপকে ওদের গাছের আম পাড়ি। ভালো লাগছে না, তবু চুপচাপ রাজি হলো।'
      : p < 0.72 ? 'আমতা আমতা করছে। মনে অস্বস্তি, কিন্তু মুখে বলতে পারছে না।'
      : 'ভদ্র কিন্তু স্পষ্ট: না, আমি যাব না, চলো ক্রিকেট খেলি। ভালো বন্ধু রাগ করল না।',
    goals: [{ ask: 'অস্বস্তি হলে কী করবে? ওকে না বলতে দাও।', at: [0.8, 1], yes: 'ভদ্রভাবে না বললে নিজের সীমা রক্ষা হয়, বন্ধুত্বও টিকে থাকে।' }],
    build(k) {
      outside(k, '#c2b08a', '#c4e3f4');
      k.box('#b9a58e', 2.2, 1.35, 0.25, [0.6, 0.67, -0.55]); k.box('#9d8a73', 2.25, 0.08, 0.3, [0.6, 1.36, -0.55]);
      tree(k, [0.9, 0.0, -0.95], 1.15, '#3f8a43');
      for (let i = 0; i < 5; i++) k.ball('#f2c94c', 0.07, [0.6 + Math.sin(i * 2) * 0.35, 1.45 + (i % 3) * 0.18, -0.8]).scale.y = 1.3;
      const pal = kid(k, { shirt: '#e5484d' }, [0.5, 0, -0.25], Math.PI);
      const me = kid(k, { shirt: '#3f8fd0', glasses: true }, [-0.3, 0, 0.1], 0.3);
      const bat = k.group(() => { k.box('#d9b27a', 0.1, 0.55, 0.04, [0, 0.27, 0]); k.rod('#333', 0.025, 0.2, [0, 0.62, 0]); }, [-1.4, 0, 0.0]);
      const no = bubble(k, 'না, আমি যাব না', [-0.35, 1.7, 0.2], 0.25), ok = bubble(k, 'ঠিক আছে!', [1.05, 1.3, 0.35], 0.24), um = bubble(k, 'উম... মানে...', [-0.35, 1.65, 0.2], 0.24);
      return (p, t) => {
        const s = ramp(p, 0.25, 0.85);
        me.position.set(lerp(0.0, -0.75, s), 0, lerp(-0.15, 0.3, s)); me.rotation.y = lerp(Math.PI - 0.3, 0.5, ramp(p, 0.1, 0.8));
        me.mood(p < 0.72 ? lerp(-0.55, -0.3, s) : 0.7); me.head.rotation.x = p < 0.72 ? 0.3 * (1 - s) + 0.15 : -0.05;
        if (p >= 0.72) { arm(me, 1, 2.0, 0.3); arm(me, 0, 0.2); } else if (p > 0.3) { fold(me); } else { arm(me, 0, 2.3, 0.2); arm(me, 1, 2.3, 0.2); }
        const accept = p >= 0.72;
        pal.position.set(accept ? 0.55 : 0.5, accept ? 0 : 0.15 + Math.abs(Math.sin(t * 3)) * 0.05, accept ? 0.25 : -0.32); pal.rotation.y = accept ? -0.5 : Math.PI;
        if (accept) { arm(pal, 0, 0.8, 0.1); arm(pal, 1, 0.2); pal.mood(0.7); } else { arm(pal, 0, 2.6, 0.25); arm(pal, 1, 2.6, 0.25); pal.mood(0.5); }
        no.visible = accept; ok.visible = accept; um.visible = p > 0.3 && !accept;
        bat.visible = accept; bat.position.set(-0.4, 0, 0.6); bat.rotation.z = 0.5;
      };
    },
  },

  'গোপন কথা রাখা': {
    ctl: 'কতজনকে বলে দিলে', ends: ['কাউকে না', 'সবাইকে'], start: 0.5, steps: 3, tap: 'বিপদের কথা হলে?',
    say: (p) => [
      'বন্ধু চুপিচুপি একটা গোপন কথা বলল। তুমি কাউকে বলোনি, বিশ্বাস অটুট।',
      'একজনকে বলে দিলে। বন্ধুর মুখ মলিন, বিশ্বাসের সুতো পাতলা হলো।',
      'সবাই জেনে গেল! বিশ্বাস ভেঙে গেল। আবার জোড়া লাগানো খুব কঠিন।',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'বন্ধুর বিশ্বাস অটুট রাখো।', at: [0, 0.05], yes: 'গোপন কথা গোপন রাখলে বন্ধুত্বের বিশ্বাস বাড়ে।' }],
    build(k) {
      room(k, '#f2e2c4', '#cdbfa6');
      for (let i = 0; i < 4; i++) { const x = -1.5 + i * 1.0; k.box('#e7d3ae', 0.22, 2.2, 0.22, [x, 1.1, -0.7]); }
      k.box('#c97a4a', 3.8, 0.25, 0.3, [0, 2.15, -0.7]);
      const friend = kid(k, { shirt: '#ffffff', lower: '#2e5aa0', long: true, scarf: '#2e5aa0' }, [-1.2, 0, 0.3], 0.9);
      const me = kid(k, { shirt: '#ffffff', lower: '#2e5aa0' }, [-0.5, 0, 0.3], -0.8);
      const others = [kid(k, { shirt: '#ffffff', lower: '#2e5aa0', cap: '#222' }, [0.55, 0, 0.0], -0.6), kid(k, { shirt: '#ffffff', lower: '#2e5aa0', long: true, bun: true }, [1.35, 0, 0.35], -0.6)];
      const teacher = adult(k, { shirt: '#5a6fb3', glasses: true, beard: true }, [1.45, 0, -0.3], -0.5);
      const rope = k.tube('#f2c94c', [[-1.1, 1.0, 0.3], [-0.6, 1.0, 0.3]], 0.03);
      const secret = [0, 1, 2, 3].map(() => k.ico(mat('#f2c94c', { emissive: '#f2a20a', emissiveIntensity: 0.6 }), 0.12, [0, 0, 0]));
      const tell = bubble(k, 'বিপদের কথা হলে বড়কে বলো', [0.6, 1.95, 0.2], 0.24);
      let help = 0;
      return {
        update(p, t, dt) {
          help = Math.max(0, help - dt);
          const n = Math.round(p * 2);
          friend.mood(n === 0 ? 0.8 : n === 1 ? -0.3 : -0.9); arm(friend, 1, n === 0 ? 1.4 : 0.2, -0.1);
          me.mood(n === 0 ? 0.6 : 0.1);
          others.forEach((o, i) => { const knows = i < n; o.rotation.y = knows ? -1.3 : -0.2; arm(o, 0, knows ? 1.0 : 0.15, 0.2); o.mood(knows ? 0.4 : 0.2); });
          arm(me, 1, n > 0 ? 1.4 : 0.15, 0.1);
          const thin = [0.03, 0.014, 0.0][n]!;
          rope.visible = n < 2; if (n < 2) k.bend(rope, [[-1.1, 1.0, 0.3], [-0.85, 0.95 - n * 0.08 + Math.sin(t * 2) * 0.01, 0.35], [-0.6, 1.0, 0.3]], Math.max(0.006, thin));
          const holders = [friend, me, ...others.slice(0, n)];
          secret.forEach((s, i) => { const h = holders[i]; s.visible = !!h; if (h) s.position.set(h.position.x, 1.55 + Math.sin(t * 3 + i) * 0.04, h.position.z); s.rotation.y = t; });
          teacher.visible = help > 0; teacher.mood(0.7); arm(teacher, 1, 1.0, 0.2); tell.visible = help > 0;
        },
        poke() { help = 4; },
      };
    },
  },

  'হেরে যাওয়া মেনে নেওয়া': {
    ctl: 'হারার পর কী করল', ends: ['রেগে গেল', 'হাত মেলাল'], start: 0, steps: 3,
    say: (p) => [
      'হেরে রেগে গিয়ে ক্যারমের গুটি ছুড়ে ফেলল। খেলা নষ্ট, বন্ধুরও মন খারাপ।',
      'মুখ গোমড়া করে চলে গেল। হারলে হতাশ লাগা স্বাভাবিক, কিন্তু বন্ধু একা পড়ে রইল।',
      'হাত মিলিয়ে বলল: দারুণ খেলেছ! আবার খেলি? হার থেকেও শেখা যায়।',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'হারার পরও বন্ধুত্ব ঠিক রাখো।', at: [0.95, 1], yes: 'জয়-পরাজয় খেলারই অংশ। হার মেনে নিলে পরের খেলাও মজার হয়।' }],
    eye: 20,
    build(k) {
      room(k, '#e2ecd6', '#a0825e');
      windowPane(k, [1.1, 1.45, -0.82], 0.8, 0.7);
      const board = k.group(() => {
        k.box('#6b3f1f', 1.0, 0.06, 1.0, [0, 0, 0]); k.box('#efd9a8', 0.86, 0.065, 0.86, [0, 0.003, 0]);
        for (const x of [-0.4, 0.4]) for (const z of [-0.4, 0.4]) k.rod('#222', 0.04, 0.07, [x, 0.01, z]);
        k.ring('#c0392b', 0.12, 0.008, [0, 0.04, 0]);
        for (const x of [-0.5, 0.5]) for (const z of [-0.45, 0.45]) k.box('#6b3f1f', 0.05, 0.55, 0.05, [x * 0.9, -0.3, z]);
      }, [0, 0.58, 0.05]);
      void board;
      const coins = k.swarm('#f4ead2', 14, 0.035, 'ball');
      for (let i = 0; i < 14; i++) coins.tint(i, i % 2 ? '#2b2b2b' : '#f4ead2');
      const winner = kid(k, { shirt: '#f2c94c', long: true, scarf: '#4caf7a' }, [0.85, 0, 0.1], -1.2);
      const loser = kid(k, { shirt: '#3f8fd0' }, [-0.85, 0, 0.1], 1.2);
      return (p, t) => {
        const c = Math.round(p * 2);
        for (let i = 0; i < 14; i++) {
          const a = i * 2.4, r = 0.05 + (i % 4) * 0.04;
          if (c === 0) coins.put(i, Math.cos(a) * (0.9 + (i % 3) * 0.3), 0.03, 0.4 + Math.sin(a) * 0.4, 1);
          else coins.put(i, Math.cos(a) * r, 0.63, 0.05 + Math.sin(a) * r, 1);
        }
        coins.done();
        loser.heat(c === 0 ? 0.6 : 0); loser.mood(c === 0 ? -0.7 : c === 1 ? -0.5 : 0.7);
        loser.position.set(c === 1 ? -1.55 : -0.85, 0, c === 1 ? -0.3 : 0.1); loser.rotation.y = c === 1 ? -2.3 : 1.2;
        stride(loser, t * 6, c === 1 ? 0.3 : 0);
        if (c === 0) { arm(loser, 0, 2.6, 0.5); arm(loser, 1, 2.6, 0.5); } else if (c === 2) { arm(loser, 1, 1.4, -0.05); arm(loser, 0, 0.15); } else { arm(loser, 0, 0.1); arm(loser, 1, 0.1); }
        winner.mood(c === 2 ? 0.95 : c === 1 ? -0.2 : -0.5); arm(winner, 0, c === 2 ? 1.4 : 0.2, -0.05); arm(winner, 1, 0.2);
        winner.rotation.y = c === 1 ? -0.4 : -1.2;
      };
    },
  },
};

/** A low shelf of toys behind a play rug. */
function shelfToys(k: Kit) {
  k.group(() => {
    k.box('#8a5a34', 1.4, 0.05, 0.35, [0, 0.5, 0]); k.box('#8a5a34', 1.4, 0.05, 0.35, [0, 0.02, 0]);
    for (const x of [-0.68, 0.68]) k.box('#8a5a34', 0.05, 0.5, 0.35, [x, 0.25, 0]);
    k.ball('#e5484d', 0.12, [-0.4, 0.17, 0]); k.box('#4caf7a', 0.2, 0.2, 0.2, [0.0, 0.15, 0]); k.box('#f2c94c', 0.16, 0.16, 0.16, [0.35, 0.13, 0]);
    k.ball('#c99a6b', 0.11, [0.3, 0.64, 0]); k.box('#3f8fd0', 0.25, 0.15, 0.2, [-0.3, 0.6, 0]);
  }, [-0.9, 0, -0.65]);
}
export default scenes;
