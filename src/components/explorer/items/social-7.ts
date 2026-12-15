/** অনলাইন নিরাপত্তা: eight screen-sized plays, each ending with the safe habit and a trusted adult. */
import { type CategoryScenes, type Kit, type V3, clamp, lerp, ramp, num, mat, glow, mixc } from './kit';
import { kid, adult, arm, fold, stride, sit, room, windowPane, door, table, chair, sofa, shelf, bubble, phone, thought, mark, puffs, pulse, inside, type Who } from './social-parts';

/** A laptop on a desk, its screen a text tile that can be rewritten. */
function laptop(k: Kit, pos: V3, turn = 0) {
  const g = k.group(() => { k.box('#3a3f4a', 0.6, 0.03, 0.4, [0, 0, 0]); }, pos);
  g.rotation.y = turn;
  const scr = inside(k, g, () => k.group(() => { k.box('#3a3f4a', 0.62, 0.42, 0.03, [0, 0.21, 0]); }, [0, 0.01, -0.2]));
  scr.rotation.x = -0.2;
  const tile = inside(k, scr, () => k.tile('', 0.54, 0.34, [0, 0.21, 0.02], '#eaf4ff', '#1d2433', 0.02));
  return { g, tile };
}

const scenes: CategoryScenes = {
  'পাসওয়ার্ড': {
    ctl: 'পাসওয়ার্ড কেমন', ends: ['খুব সহজ', 'খুব শক্ত'], start: 0, steps: 4,
    say: (p) => [
      'পাসওয়ার্ড ১২৩৪! আন্দাজ করার যন্ত্র এক নিমেষে তালা খুলে ফেলল।',
      'নিজের নাম আর জন্মসাল। যারা তোমাকে চেনে, তারা সহজেই আন্দাজ করবে। তালা খুলে গেল।',
      'অক্ষর, সংখ্যা আর চিহ্ন মেশানো। যন্ত্র অনেক চেষ্টা করেও পারছে না!',
      'চারটা এলোমেলো শব্দ আর চিহ্ন: মনে রাখা সহজ, আন্দাজ করা খুব কঠিন। আর কাউকে বলবে না!',
    ][Math.round(p * 3)]!,
    goals: [{ ask: 'এমন পাসওয়ার্ড দাও যা কেউ আন্দাজ করতে পারবে না।', at: [0.95, 1], yes: 'নাম বা জন্মতারিখ নয়, অক্ষর, সংখ্যা আর চিহ্ন মেশাও। পাসওয়ার্ড শুধু তোমার আর আব্বু-আম্মুর।' }],
    build(k) {
      room(k, '#e4e9f5', '#9c8a76');
      windowPane(k, [-1.1, 1.5, -0.82], 0.8, 0.6, '#1f3a6a');
      table(k, [0.0, 0, -0.25], 1.3, 0.6, 0.62, '#b5835a');
      const lap = laptop(k, [-0.15, 0.64, -0.3]);
      const me = kid(k, { shirt: '#f2994a', lower: '#3a4660' }, [-0.9, 0, 0.25], 1.0);
      const lock = k.group(() => { k.box(mat('#f2c94c'), 0.5, 0.42, 0.18, [0, 0, 0]); k.ball('#1d2433', 0.05, [0, 0.03, 0.1]); }, [0.95, 1.2, -0.2]);
      const lockBody = lock.children[0] as unknown as { material: { color: { set(c: string): void } } };
      const shackle = k.ring('#9aa3b2', 0.17, 0.035, [0.95, 1.42, -0.2], [0, 0, 0]);
      const bot = k.group(() => { k.box('#9aa3b2', 0.36, 0.3, 0.3, [0, 0.95, 0]); k.box('#6b7280', 0.3, 0.5, 0.26, [0, 0.55, 0]); for (const x of [-0.08, 0.08]) k.ball(glow('#ff5a4a'), 0.035, [x, 0.98, 0.16]); k.rod('#6b7280', 0.015, 0.15, [0, 1.17, 0]); k.ball(glow('#ff5a4a'), 0.03, [0, 1.25, 0]); for (const x of [-0.1, 0.1]) k.rod('#555', 0.04, 0.3, [x, 0.15, 0]); }, [1.5, 0, 0.35]);
      bot.rotation.y = -0.7;
      const meter = k.bar('#3ddc84', 0.18, 0.9, [-1.6, 0, -0.3], 'শক্তি');
      const words = ['১২৩৪', 'রাফি২০১৫', 'র@ফ৯#ক!', 'নীল-আম-ঘুড়ি-৭'];
      const guess = k.text('', 0.22, [1.5, 1.55, 0.4], '#ffffff', 'rgba(60,60,80,0.9)');
      return (p, t) => {
        const s = Math.round(p * 3);
        lap.tile.set(words[s]!);
        meter.set([0.12, 0.3, 0.75, 1][s]!);
        const broken = s < 2;
        shackle.position.y = broken ? 1.52 + Math.abs(Math.sin(t * 2)) * 0.03 : 1.42; shackle.rotation.y = broken ? 0.9 : 0;
        guess.set(broken ? 'পেয়েছি!' : ['১১১১', 'আআআ', '????', '০০০০'][Math.floor(t * 3) % 4]!);
        bot.position.y = broken ? 0 : Math.abs(Math.sin(t * 8)) * 0.03;
        me.mood(broken ? -0.6 : 0.85); arm(me, 0, 1.2 + (s >= 2 ? Math.sin(t * 9) * 0.08 : 0), -0.1); arm(me, 1, 1.2, -0.1);
        me.head.rotation.y = broken ? -0.6 : 0;
        lock.rotation.z = broken ? Math.sin(t * 6) * 0.08 : 0;
        lockBody.material.color.set(broken ? '#e5484d' : '#3ddc84');
      };
    },
  },

  'ব্যক্তিগত তথ্য': {
    ctl: 'কতগুলো তথ্য দিয়ে দিল', ends: ['কিছুই না', 'সবকিছু'], start: 0.5, steps: 5,
    say: (p) => { const n = Math.round(p * 4); return n === 0 ? 'অচেনা "গেম-বন্ধু" নাম-ঠিকানা চাইল। ও কিছুই দেয়নি, শুধু খেলা নিয়ে কথা। নিরাপদ!'
      : n < 3 ? `${num(n)}টা তথ্য চলে গেল অচেনার কাছে। সে আসলে কে, তুমি জানো না।`
      : n < 4 ? 'নাম, ঠিকানা, স্কুল: অচেনা মানুষ এখন জানে তোমাকে কোথায় পাওয়া যাবে!'
      : 'ফোন নম্বরও দিয়ে দিল! অনলাইনের অচেনা মানুষ যা দাবি করে, তা নাও হতে পারে।'; },
    goals: [{ ask: 'অচেনা গেম-বন্ধুর কাছে নিজেকে নিরাপদ রাখো।', at: [0, 0.05], yes: 'পুরো নাম, ঠিকানা, স্কুল, ফোন নম্বর অনলাইনে অচেনা কাউকে দেবে না।' }],
    build(k) {
      room(k, '#efe3f2', '#a5917a');
      table(k, [-0.55, 0, -0.3], 1.1, 0.6, 0.62, '#b5835a');
      const lap = laptop(k, [-0.55, 0.64, -0.35]); lap.tile.set('বন্ধু হবে?');
      chair(k, [-0.55, 0, 0.15], 0.8, Math.PI, '#4a7ab3');
      const me = kid(k, { shirt: '#4caf7a', long: true, bun: true, lower: '#2d5a3d' }, [-0.55, 0, 0.12], Math.PI - 1.2); sit(k, me);
      const avatar = k.group(() => { k.rod('#5a6270', 0.42, 0.04, [0, 0, 0], [Math.PI / 2, 0, 0]); k.ball('#9aa3b2', 0.14, [0, 0.07, 0.03]); k.ball('#9aa3b2', 0.2, [0, -0.2, 0.03]).scale.y = 0.6; k.text('?', 0.3, [0.25, 0.25, 0.06], '#ffd86b', null); }, [1.1, 1.35, -0.4]);
      const info = ['নাম', 'ঠিকানা', 'স্কুল', 'ফোন'];
      const cards = info.map((w) => k.tile(w, 0.5, 0.22, [0, 0, 0], '#ffffff', '#c0392b', 0.03));
      const safe = k.tile('গেম নিয়ে কথা', 0.9, 0.24, [-0.55, 1.9, -0.3], '#c8f7c5', '#1d4a2a', 0.03);
      return (p, t) => {
        const n = Math.round(p * 4);
        cards.forEach((c, i) => {
          const gone = i < n, home: V3 = [-1.45, 1.55 - i * 0.3, 0.1], away: V3 = [0.7 + (i % 2) * 0.6, 0.55 + Math.floor(i / 2) * 0.3 - 0.05, -0.3];
          const f = gone ? 1 : 0, q = gone ? away : home;
          c.position.set(q[0], q[1] + (gone ? Math.sin(t * 2 + i) * 0.02 : 0), q[2]); void f;
          c.scale.setScalar(gone ? 0.9 : 1);
        });
        avatar.scale.setScalar(1 + n * 0.08); avatar.position.y = 1.35 + Math.sin(t * 1.5) * 0.03;
        me.mood(n === 0 ? 0.7 : lerp(0.4, -0.3, n / 4)); arm(me, 0, 1.25, -0.1); arm(me, 1, 1.25 + Math.sin(t * 10) * 0.06 * (n > 0 ? 1 : 0), -0.1);
        safe.visible = n === 0;
      };
    },
  },

  'অচেনা মেসেজ': {
    ctl: 'পুরস্কারের মেসেজে কী করল', ends: ['লিংকে চাপল', 'আম্মুকে দেখাল'], start: 0, steps: 3,
    say: (p) => [
      'অচেনা নম্বর: তুমি পুরস্কার জিতেছ, লিংকে চাপো! চাপতেই ফোনে ক্ষতিকর জিনিস ঢুকে পড়ল।',
      'উত্তর দিয়ে জানতে চাইল: কী পুরস্কার? এবার প্রতারক জানল নম্বরটা চালু, আরও মেসেজ আসছে।',
      'লিংকে না চেপে আম্মুকে দেখাল। আম্মু নম্বরটা ব্লক করে মুছে দিলেন। ফোন নিরাপদ!',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'লোভনীয় মেসেজটা নিরাপদে সামলাও।', at: [0.95, 1], yes: 'অচেনা মেসেজের লিংকে চাপবে না, উত্তরও দেবে না। বড়কে দেখাও।' }],
    build(k) {
      room(k, '#f3ecd9', '#a8927a');
      sofa(k, [-0.4, 0, -0.45], 1.5, '#c97a4a', 1.0);
      const me = kid(k, { shirt: '#3f8fd0', lower: '#2e3e5a' }, [-0.75, 0, -0.45], 0.2); sit(k, me);
      const big = k.group(() => { k.box('#1d2433', 0.75, 1.2, 0.05, [0, 0, 0]); }, [0.85, 1.15, -0.3]);
      const screenTile = inside(k, big, () => k.tile('', 0.65, 1.05, [0, 0, 0.03], '#eaf4ff', '#1d2433', 0.03));
      const msg = inside(k, big, () => k.tile('পুরস্কার জিতেছ! লিংকে চাপো', 0.6, 0.32, [0, 0.3, 0.05], '#ffffff', '#1d2433', 0.03));
      const link = inside(k, big, () => k.tile('লিংক', 0.36, 0.14, [0, 0.02, 0.05], '#3f8fd0', '#ffffff', 0.03));
      const blocked = inside(k, big, () => k.tile('ব্লক করা হয়েছে', 0.56, 0.18, [0, -0.3, 0.05], '#c8f7c5', '#1d4a2a', 0.03));
      const bugs = k.swarm('#e5484d', 10, 0.04, 'ball');
      const more = [0, 1, 2].map((i) => inside(k, big, () => k.tile('আরও পুরস্কার!', 0.5, 0.13, [0, -0.2 - i * 0.16, 0.05], '#ffe0e0', '#c0392b', 0.02)));
      const ma = adult(k, { shirt: '#9b59b6', long: true, scarf: '#d7bde2', lower: '#5b2c6f' }, [0.1, 0, -0.45], 0); const maSeat = sit(k, ma);
      const ph = phone(k, [0, 0, 0], 0.3, '', '#eaf4ff');
      void screenTile;
      return (p, t) => {
        const c = Math.round(p * 2);
        link.visible = c === 0; blocked.visible = c === 2; more.forEach((m, i) => { m.visible = c === 1 && (t * 1.5) % 4 > i; });
        for (let i = 0; i < 10; i++) { const a = i * 0.63 + t * 1.5; bugs.put(i, 0.85 + Math.cos(a) * 0.25, 1.15 + Math.sin(a * 1.3) * 0.45, -0.24, c === 0 ? 1 : 0); }
        bugs.done();
        me.mood(c === 0 ? -0.6 : c === 1 ? -0.2 : 0.8);
        ma.visible = c === 2; maSeat(true); ma.mood(0.7); arm(ma, 1, 1.3, 0.2); arm(ma, 0, 0.6, -0.3); ma.rotation.y = -0.3;
        ph.position.set(c === 2 ? -0.25 : -0.6, 0.95, -0.05); ph.rotation.set(-0.4, 0, 0);
        arm(me, 0, 1.2, -0.1); arm(me, 1, c === 2 ? 1.6 : 1.2, c === 2 ? 0.4 : -0.1);
        me.head.rotation.x = c === 2 ? 0 : 0.35; me.rotation.y = c === 2 ? 0.6 : 0.2;
      };
    },
  },

  'সাইবার বুলিং': {
    ctl: 'কে কে জানল', ends: ['কেউ না', 'আব্বুও জানল'], start: 0, steps: 3,
    say: (p) => [
      'রোজ খারাপ মন্তব্য আসছে। একা একা পড়ছে, কাউকে বলছে না। মন ভারী হচ্ছে।',
      'বন্ধুকে দেখাল। বন্ধু পাশে বসে বলল: তোমার দোষ নয়, চলো বড়কে বলি।',
      'আব্বু স্ক্রিনশট রাখলেন, ব্লক করলেন, স্কুলকেও জানাবেন। খারাপ মেসেজ আর আসছে না।',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'খারাপ মেসেজ থামানোর পথ খোঁজো।', at: [0.95, 1], yes: 'সাইবার বুলিং একা সামলাবে না: স্ক্রিনশট রাখো, ব্লক করো, বিশ্বস্ত বড়কে জানাও।' }],
    build(k) {
      room(k, '#e2e9f0', '#a89a86');
      windowPane(k, [1.1, 1.5, -0.82], 0.8, 0.6);
      k.box('#8a5a34', 1.3, 0.4, 0.6, [-0.4, 0.2, -0.5]); k.box('#f4f1ea', 1.25, 0.12, 0.55, [-0.4, 0.45, -0.5]);
      const me = kid(k, { shirt: '#e5484d', long: true, lower: '#7a2a3a' }, [-0.55, 0, -0.45]); sit(k, me);
      me.position.y = 0.02;
      const tab = k.group(() => { k.box('#1d2433', 0.38, 0.28, 0.02); k.box('#eaf4ff', 0.34, 0.24, 0.022); }, [-0.5, 0.74, -0.05]);
      tab.rotation.x = -0.5;
      const nasty = [0, 1, 2, 3].map((i) => k.text(['!!!', '#@*', 'হা হা', '!!!'][i]!, 0.22, [0, 0, 0], '#ffffff', 'rgba(200,60,60,0.92)'));
      const pal = kid(k, { shirt: '#f2c94c', lower: '#4a3a2a', glasses: true }, [0.1, 0, -0.45]); const palSeat = sit(k, pal);
      const abbu = adult(k, { shirt: '#5a8fb3', lower: '#3a4660', beard: true }, [0.6, 0, 0.1], -0.6);
      const flash = k.box(glow('#ffffff', 0.9), 0.45, 0.34, 0.01, [-0.5, 0.92, -0.08]);
      const block = k.tile('ব্লক', 0.4, 0.18, [0.45, 1.75, -0.3], '#c8f7c5', '#1d4a2a', 0.03);
      const heavy = k.ball(mat('#4b5160', { transparent: true, opacity: 0.8 }), 0.22, [-0.55, 1.9, -0.45]);
      return (p, t) => {
        const c = Math.round(p * 2);
        nasty.forEach((m, i) => { const u = (t * 0.5 + i * 0.25) % 1; m.visible = c < 2; m.position.set(0.55 + (i % 2) * 0.45, 1.0 + u * 0.9, -0.3 + (i % 2) * 0.1); });
        heavy.visible = c === 0; heavy.scale.setScalar(1 + Math.sin(t * 2) * 0.05);
        me.mood(c === 0 ? -0.95 : c === 1 ? -0.3 : 0.7); me.head.rotation.x = c === 0 ? 0.4 : 0.1;
        arm(me, 0, 1.2, -0.2); arm(me, 1, 1.2, -0.2);
        pal.visible = c >= 1; palSeat(true); pal.rotation.y = -0.5; pal.mood(0.5); arm(pal, 0, 1.6, 0.6); arm(pal, 1, 0.6, -0.3);
        abbu.visible = c === 2; abbu.mood(0.5); arm(abbu, 1, 1.5, -0.3); arm(abbu, 0, 0.3); abbu.position.set(0.15, 0, 0.15); abbu.rotation.y = -0.9;
        flash.visible = c === 2 && (t % 2) < 0.15; block.visible = c === 2;
      };
    },
  },

  'ভুয়া খবর': {
    ctl: 'শেয়ারের আগে কতটা যাচাই', ends: ['না দেখেই শেয়ার', 'ভালো করে যাচাই'], start: 0.05,
    say: (p) => p < 0.3 ? '"চাঁদে বাঘ পাওয়া গেছে!" না দেখেই সবাইকে পাঠাল। ভুল খবর ছড়িয়ে পড়ল সবার ফোনে।'
      : p < 0.75 ? 'একটু খটকা লাগছে। কে লিখেছে? আর কোথাও আছে কি?'
      : 'বই আর নির্ভরযোগ্য খবরের সাইটে মিলিয়ে দেখল: এটা ভুয়া! শেয়ার করল না, ছড়ানো থেমে গেল।',
    goals: [{ ask: 'ভুল খবর যেন আর না ছড়ায়।', at: [0.8, 1], yes: 'বিশ্বাস বা শেয়ারের আগে একাধিক নির্ভরযোগ্য উৎস থেকে যাচাই করো।' }],
    build(k) {
      room(k, '#eef0e4', '#a59a84');
      shelf(k, [-1.4, 0, -0.68], 0.8, 1.6, '#6b4423');
      table(k, [-0.45, 0, -0.2], 0.9, 0.55, 0.62, '#b5835a');
      const book = k.group(() => { k.box('#3f8fd0', 0.32, 0.05, 0.24); k.box('#ffffff', 0.3, 0.055, 0.22, [0.01, 0, 0]); }, [-0.7, 0.66, -0.2]);
      const me = kid(k, { shirt: '#9b59b6', lower: '#3a2a5a', glasses: true }, [-0.45, 0, 0.3], 0);
      const ph = phone(k, [0, 0, 0], 0.4, 'চাঁদে বাঘ!', '#fff3d6', '#c0392b');
      const phones = Array.from({ length: 6 }, (_, i) => { return phone(k, [0.45 + (i % 3) * 0.48, 0.65 + Math.floor(i / 3) * 0.62, -0.5], 0.32, 'চাঁদে বাঘ!', '#fff3d6', '#c0392b'); });
      const stamp = k.tile('ভুয়া', 0.5, 0.22, [0, 0, 0], '#e5484d', '#ffffff', 0.04);
      const checks = [k.tile('উৎস ১', 0.42, 0.16, [-1.35, 1.85, -0.5], '#ffffff', '#1d2433', 0.03), k.tile('উৎস ২', 0.42, 0.16, [-0.85, 1.85, -0.5], '#ffffff', '#1d2433', 0.03)];
      const marks = [mark(k, [-1.35, 2.08, -0.5], 0.18), mark(k, [-0.85, 2.08, -0.5], 0.18)];
      return (p, t) => {
        const spread = 1 - ramp(p, 0.1, 0.75), check = ramp(p, 0.3, 0.85);
        phones.forEach((q, i) => { const on = i < Math.round(spread * 6); q.screen.visible = on; q.position.y = 0.65 + Math.floor(i / 3) * 0.62 + (on ? Math.sin(t * 5 + i) * 0.02 : 0); });
        ph.position.set(-0.05, 0.85, 0.5); ph.rotation.set(-0.3, 0, 0);
        me.mood(p < 0.3 ? 0.8 : p < 0.75 ? 0.0 : 0.7); me.head.rotation.z = p >= 0.3 && p < 0.75 ? 0.2 : 0;
        arm(me, 1, 1.4, 0.1); arm(me, 0, p >= 0.75 ? 1.2 : 0.3, 0.1);
        book.rotation.y = check * 0.5; book.position.y = 0.66 + (p >= 0.75 ? 0.0 : 0);
        checks.forEach((c) => { c.visible = p >= 0.3; }); marks.forEach((m) => m(p >= 0.75 ? -1 : 0));
        stamp.visible = p >= 0.75; stamp.position.set(-0.05, 1.12, 0.55); stamp.rotation.z = 0.2;
      };
    },
  },

  'স্ক্রিন টাইম': {
    ctl: 'পর্দায় কতটা সময়', ends: ['অল্প', 'সারাদিন'], start: 0.9,
    say: (p) => p < 0.4 ? 'অল্প সময় পর্দা, তারপর মাঠে খেলা, বই আর সময়মতো ঘুম। শরীর-মন চাঙা!'
      : p < 0.7 ? 'পর্দার সময় বাড়ছে, খেলার সময় কমছে। চোখ একটু ক্লান্ত।'
      : 'সারাদিন পর্দায়! চোখ জ্বালা, ঘুম কম, বল পড়ে আছে, বন্ধুরা একা খেলছে।',
    goals: [{ ask: 'পর্দা, খেলা আর ঘুমের মধ্যে ভারসাম্য আনো।', at: [0, 0.4], yes: 'পর্দার সময় পরিমিত রাখলে ঘুম, চোখ আর খেলাধুলা সব ঠিক থাকে।' }],
    build(k) {
      room(k, '#e9e4d6', '#a99778');
      const win = windowPane(k, [0.9, 1.4, -0.82], 1.2, 0.8, '#8fd0f6');
      const pals = [kid(k, { shirt: '#e5484d', scale: 0.4 }, [0.7, 1.08, -0.86]), kid(k, { shirt: '#f2c94c', long: true, scale: 0.4 }, [1.15, 1.08, -0.86])];
      sofa(k, [-0.6, 0, -0.4], 1.4, '#6a8fb3', 1.0);
      const me = kid(k, { shirt: '#2fa08c', lower: '#3a4660' }, [-0.6, 0, -0.4], 0); sit(k, me);
      const tab = k.group(() => { k.box('#1d2433', 0.34, 0.24, 0.02); k.box(glow('#9fd0ff'), 0.3, 0.2, 0.022); }, [-0.6, 0.95, -0.02]);
      tab.rotation.x = -0.4;
      const ball = k.ball('#f2994a', 0.14, [0.6, 0.14, 0.4]);
      const segs = [k.box('#5aa0ff', 1, 0.2, 0.04, [0, 2.0, -0.5]), k.box('#4caf7a', 1, 0.2, 0.04, [0, 2.0, -0.5]), k.box('#9b59b6', 1, 0.2, 0.04, [0, 2.0, -0.5])];
      const labels = ['পর্দা', 'খেলা', 'ঘুম'].map((w, i) => k.tile(w, 0.42, 0.16, [0, 1.78, -0.48], ['#dbe9ff', '#d6f5dd', '#eadcf7'][i]!, '#1d2433', 0.03));
      const sleepy = puffs(k, 3, '#ffffff', 0.04);
      return (p, t) => {
        const scr = lerp(0.12, 0.7, p), play = (1 - scr) * 0.45, sleep = (1 - scr) * 0.55;
        let x = -1.2; [scr, play, sleep].forEach((v, i) => { const w = v * 2.4; segs[i]!.scale.x = w; segs[i]!.position.x = x + w / 2; labels[i]!.position.x = x + w / 2; x += w; });
        me.mood(lerp(0.85, -0.6, p)); me.head.rotation.x = lerp(0.1, 0.45, p);
        arm(me, 0, 1.2, -0.2); arm(me, 1, 1.2, -0.2);
        me.rotation.x = p > 0.7 ? 0.12 : 0;
        tab.visible = p > 0.15 || Math.sin(t) > 0;
        ball.position.y = p < 0.4 ? 0.14 + Math.abs(Math.sin(t * 4)) * 0.2 : 0.14;
        pals.forEach((q, i) => { q.position.y = 1.08 + (p > 0.4 ? Math.abs(Math.sin(t * 5 + i)) * 0.04 : 0); q.mood(0.8); arm(q, 0, p > 0.4 ? 2.5 : 1.0, 0.3); });
        win.color.copy(mixc('#8fd0f6', '#2a3a6a', ramp(p, 0.5, 1)));
        sleepy.at(-0.6, 1.4, -0.35, ramp(p, 0.65, 1), t, 0.1, 0.25);
      };
    },
  },

  'গেমে কেনাকাটা': {
    ctl: 'না জিজ্ঞেস করে কতবার কিনল', ends: ['একবারও না', 'চারবার'], start: 0.75, steps: 5,
    say: (p) => { const n = Math.round(p * 4); return n === 0 ? 'গেমে "কিনুন" বোতাম এলেও চাপেনি। আগে আব্বুকে জিজ্ঞেস করবে।'
      : n === 1 ? 'একবার চাপল, একটা চকচকে তলোয়ার। আব্বুর মোবাইল টাকা থেকে আসল টাকা কেটে গেল!'
      : `${num(n)} বার কিনল, প্রতিবার আসল টাকা। আব্বুর মানিব্যাগ হালকা হচ্ছে, মুখ চিন্তিত।`; },
    goals: [{ ask: 'গেমে কিছু কেনার আগে সঠিক কাজটা করো।', at: [0, 0.05], yes: 'গেমের কেনাকাটায় আসল টাকা খরচ হয়। কেনার আগে সবসময় বড়দের অনুমতি নাও।' }],
    build(k) {
      room(k, '#f0e6d6', '#a68a6a');
      sofa(k, [-0.3, 0, -0.45], 1.6, '#3f7f8f', 1.0);
      const me = kid(k, { shirt: '#f2c94c', lower: '#3a4660' }, [-0.75, 0, -0.45], 0.2); sit(k, me);
      const abbu = adult(k, { shirt: '#5a8fb3', lower: '#3a4660', beard: true }, [0.25, 0, -0.45], -0.1); sit(k, abbu);
      const big = k.group(() => { k.box('#1d2433', 0.9, 0.6, 0.04); k.box('#2a7a4a', 0.82, 0.52, 0.045); }, [-1.25, 1.65, -0.5]);
      const buy = inside(k, big, () => k.tile('কিনুন ৳৫০০', 0.55, 0.18, [0, -0.1, 0.04], '#f2c94c', '#1d2433', 0.03));
      const items = [0, 1, 2, 3].map((i) => inside(k, big, () => k.ico(['#c0c6d0', '#e5484d', '#f2c94c', '#9b59b6'][i]!, 0.05, [-0.3 + i * 0.2, 0.15, 0.06])));
      const wallet = k.group(() => { k.box('#6b3f1f', 0.4, 0.28, 0.06); }, [0.95, 1.0, 0.1]);
      const notes = [0, 1, 2, 3].map((i) => k.box('#7fc47f', 0.3, 0.02, 0.15, [0.95, 1.16 + i * 0.03, 0.1]));
      const fly = k.swarm('#7fc47f', 4, 0.06, 'box');
      const sum = k.text('', 0.24, [0.95, 1.55, 0.1], '#c0392b', 'rgba(255,255,255,0.95)');
      const tab = k.group(() => { k.box('#1d2433', 0.3, 0.2, 0.02); }, [-0.72, 0.95, -0.08]);
      tab.rotation.x = -0.5;
      return (p, t) => {
        const n = Math.round(p * 4);
        items.forEach((m, i) => { m.visible = i < n; m.rotation.y = t * 2; });
        notes.forEach((m, i) => { m.visible = i >= n; });
        buy.scale.setScalar(1 + Math.sin(t * 4) * 0.04);
        for (let i = 0; i < 4; i++) { const u = (t * 0.6 + i * 0.25) % 1; fly.put(i, lerp(0.95, -1.25, u), 1.2 + Math.sin(u * Math.PI) * 0.4, lerp(0.1, -0.45, u), i < n ? 1 : 0); }
        fly.done();
        sum.visible = n > 0; sum.set(n > 0 ? `-৳${num(n * 500)}` : '');
        me.mood(n === 0 ? 0.6 : 0.85 - n * 0.1); arm(me, 0, 1.2, -0.2); arm(me, 1, 1.2 + (n > 0 ? Math.sin(t * 8) * 0.1 : 0), -0.2);
        abbu.mood(n === 0 ? 0.6 : lerp(-0.1, -0.8, n / 4)); abbu.head.rotation.y = n > 0 ? 0.4 : 0;
        arm(abbu, 1, n > 1 ? 1.4 : 0.6, n > 1 ? 0.3 : -0.3); arm(abbu, 0, 0.6, -0.3);
      };
    },
  },

  'বড়দের জানানো': {
    ctl: 'ভয়ের জিনিসটা দেখে কী করল', ends: ['লুকিয়ে রাখল', 'আম্মুকে বলল'], start: 0, steps: 3,
    say: (p) => [
      'অনলাইনে অস্বস্তিকর কিছু দেখেছে। কম্বলের নিচে লুকিয়ে আছে, ঘুম আসছে না।',
      'ভাবছে বলবে কি না। ভয়: বললে যদি ট্যাব কেড়ে নেয়?',
      'আম্মুকে খুলে বলল। আম্মু জড়িয়ে ধরে বললেন: বলেছ বলে খুব খুশি হলাম। এখন নিশ্চিন্তে ঘুম।',
    ][Math.round(p * 2)]!,
    goals: [{ ask: 'রাতের দুশ্চিন্তা দূর করো।', at: [0.95, 1], yes: 'অনলাইনে খারাপ কিছু দেখলে লুকিয়ে না রেখে বড়কে বলো। চুপ থাকার চেয়ে বলাই নিরাপদ।' }],
    build(k) {
      room(k, '#2e3a5a', '#6a5a4a');
      const win = windowPane(k, [-1.1, 1.5, -0.82], 0.7, 0.6, '#0f1a33');
      void win;
      k.ball(glow('#fff3c0'), 0.09, [-1.2, 1.65, -0.78]);
      const bed = k.group(() => { k.box('#8a5a34', 1.6, 0.3, 0.9, [0, 0.15, 0]); k.box('#8a5a34', 0.08, 0.8, 0.9, [-0.8, 0.4, 0]); k.box('#f4f1ea', 0.35, 0.12, 0.5, [-0.55, 0.37, 0]); }, [0.2, 0, -0.35]);
      void bed;
      const lamp = k.group(() => { k.rod('#c9a063', 0.04, 0.5, [0, 0.25, 0]); k.cone(glow('#ffe7a0', 0.9), 0.16, 0.18, [0, 0.55, 0]); }, [1.35, 0.4, -0.6]);
      k.box('#6b4423', 0.4, 0.4, 0.4, [1.35, 0.2, -0.6]);
      const me = kid(k, { shirt: '#f2994a', lower: '#3a4660', scale: 0.75 }, [-0.25, 0.3, -0.35], Math.PI / 2); const seat = sit(k, me);
      const blanket = k.box('#5a7fb3', 1.0, 0.25, 0.85, [0.35, 0.45, -0.35]);
      const tabG = k.group(() => { k.box('#1d2433', 0.26, 0.18, 0.02); k.box(glow('#9fd0ff', 0.8), 0.22, 0.14, 0.022); }, [0, 0, 0]);
      const worry = thought(k, [-0.2, 1.55, -0.3], 0.7);
      const worryX = mark(k, [-0.2, 1.6, -0.25], 0.3);
      const ma = adult(k, { shirt: '#9b59b6', long: true, bun: true, lower: '#5b2c6f' }, [-0.05, 0.3, 0.1], Math.PI); const maSeat = sit(k, ma);
      const glad = bubble(k, 'বলেছ বলে খুব খুশি হলাম', [0.2, 1.8, 0.2], 0.22);
      return (p, t) => {
        const c = Math.round(p * 2);
        lamp.visible = c === 2;
        seat(c !== 0);
        me.position.set(c === 0 ? 0.6 : -0.25, c === 0 ? 0.5 : 0.3, -0.35); me.rotation.set(0, 0, c === 0 ? Math.PI / 2 : 0);
        blanket.scale.set(1, c === 0 ? 1.6 : 1, 1); blanket.position.y = c === 0 ? 0.48 : 0.42;
        me.mood(c === 0 ? -0.6 : c === 1 ? -0.4 : 0.8);
        tabG.visible = c < 2; tabG.position.set(c === 0 ? -0.15 : -0.25, c === 0 ? 0.75 : 0.95, c === 0 ? -0.1 : 0.0); tabG.rotation.x = -0.5;
        if (c === 1) { arm(me, 0, 1.2, -0.2); arm(me, 1, 1.2, -0.2); } else if (c === 2) { arm(me, 0, 1.4, 0.4); arm(me, 1, 1.4, 0.4); }
        worry.visible = c === 1; worryX(c === 1 ? -1 : 0);
        ma.visible = c === 2; maSeat(true); ma.rotation.y = -1.4; ma.position.set(0.25, 0.3, -0.3); ma.mood(0.9); arm(ma, 0, 1.4, 0.5); arm(ma, 1, 1.4, 0.5);
        glad.visible = c === 2;
        worry.position.y = 1.55 + Math.sin(t * 1.5) * 0.03;
      };
    },
  },
};
export default scenes;
