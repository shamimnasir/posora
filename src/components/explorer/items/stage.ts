/**
 * The item stage: one item, its own model, one slider, one live sentence,
 * something to tap and a challenge to solve.
 *
 * It owns its own renderer rather than borrowing the category hero's, because
 * the two are never on screen together and the hero's engine (orbiting badges,
 * generic explosion, turntable) is built for a whole category at once.
 *
 * The canvas sits between a title bar and a control panel instead of under
 * them, so nothing written on the page can ever cover the model.
 */
import { WebGLRenderer, Scene, PerspectiveCamera, Group, Box3, Vector3, Mesh, Object3D, MathUtils, Sprite, MeshStandardMaterial, MeshNormalMaterial, DoubleSide, InstancedMesh } from 'three';
import { dressScene, castShadows } from '../render';
import { Kit, clamp, type CategoryScenes, type ItemScene } from './kit';
import { loadItemScenes } from './load';
import { creditFor } from '../../../data/model-credits';
import { getProgress, setBest, addXp, finishTask } from '../../../lib/progress';
import { chime, confetti } from '../../../lib/game';
import { bn, label as show } from '../../../lib/bn';
import { showPoster } from '../../../lib/item-thumb';

export type StageItem = { world: string; cat: number; catName: string; name: string; index: number; total: number; emoji?: string };
export type StageHooks = {
  /** ‹ and ›, and the button offered after the last challenge. */
  onStep?(dir: 1 | -1): void;
  /** The first time a child touches this item's controls. */
  onPlay?(it: StageItem): void;
  /** The puzzle run ended or was left. `stars` is 0 when it was left. */
  onRunEnd?(stars: number, last: StageItem | null): void;
  /** A challenge met for the first time. */
  onWin?(it: StageItem, stars: number): void;
  /** Model folders used by the scene, so the page can show its own notes. */
  onCredit?(urls: string[]): void;
};
export type StageHandle = {
  show(it: StageItem): Promise<boolean>;
  /** ধাঁধার দৌড়: up to five challenges picked at random, scored on how few tries they took. */
  run(pool: StageItem[], key: string): Promise<void>;
  readonly running: boolean;
  setActive(on: boolean): void;
  readonly ready: boolean;
  destroy(): void;
};
/** Where an item's solved challenges are kept, beside the other best results. */
export const goalKey = (world: string, catName: string, item: string) => `goal:${world}:${catName}:${item}`;

/** Best stars in a category's puzzle run. */
export const runKey = (world: string, catName: string) => `run:${world}:${catName}`;

const weak = () => (navigator.hardwareConcurrency ?? 8) <= 4 || /Android [4-9]\./.test(navigator.userAgent);

export function mountItemStage(el: HTMLElement, hooks: StageHooks = {}): StageHandle {
  const $ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
  const host = $('.ist-host'), canvas = $<HTMLCanvasElement>('.ist-host canvas'), say = $('.ist-say'), ctl = $<HTMLInputElement>('.ist-ctl');
  const title = $('.ist-title'), count = $('.ist-count'), ctlName = $('.ist-ctl-n'), lo = $('.ist-lo'), hi = $('.ist-hi');
  const tap = $<HTMLButtonElement>('.ist-tap'), goal = $('.ist-goal'), goalAsk = $('.ist-ask'), goalStars = $('.ist-stars'), goalNext = $<HTMLButtonElement>('.ist-next');
  const credit = $('.ist-credit'), busy = $('.ist-busy'), poster = $<HTMLImageElement>('.ist-poster'), fxCanvas = $<HTMLCanvasElement>('.ist-fx');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fx = confetti(fxCanvas);

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 120);
  const stage = dressScene(renderer, scene, { groundY: 0, radius: 4 });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, weak() ? 1.25 : 1.75));
  stage.key.shadow.mapSize.setScalar(weak() ? 512 : 1024);
  scene.add(stage.ground);
  const turn = new Group(); scene.add(turn);

  let def: ItemScene | null = null, kit: Kit | null = null, item: StageItem | null = null;
  let update: (p: number, t: number, dt: number) => void = () => {}, poke: (() => void) | null = null;
  let p = 0, want = 0, t = 0, last = 0, raf = 0, visible = true, active = true, dead = false, token = 0;
  let yaw = 0, yawWant = 0, tilt = 0, tiltWant = 0, played = false, touched = false, gi = 0, won = 0, settle = 0, pop = 1, squash = 0;
  const box = new Box3(), centre = new Vector3(), size = new Vector3();
  let dist = 8, eye = 12;
  type Run = { list: StageItem[]; i: number; misses: number; key: string; solved: boolean };
  let race: Run | null = null, missHere = 0;
  const result = $('.ist-result');

  /** The scene's real extent: meshes and painted words, never hidden or declared-loose things. */
  const tmp = new Box3(), v = new Vector3();
  function measureInto(into: Box3) {
    turn.updateMatrixWorld(true);
    const walk = (o: Object3D) => {
      if (o.userData.nofit || (!o.visible && !o.userData.hold)) return;
      if ((o as Sprite).isSprite) {
        o.getWorldPosition(v);
        const halfW = o.userData.halfW ? (o.userData.halfW as () => number)() : o.scale.x / 2;
        into.expandByPoint(new Vector3(v.x - halfW, v.y - o.scale.y / 2, v.z)); into.expandByPoint(new Vector3(v.x + halfW, v.y + o.scale.y / 2, v.z));
      } else if ((o as Mesh).isMesh) {
        const m = o as Mesh;
        if ((m as unknown as InstancedMesh).isInstancedMesh) { const im = m as unknown as InstancedMesh; im.computeBoundingBox(); tmp.copy(im.boundingBox!); }
        else { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); tmp.copy(m.geometry.boundingBox!); }
        if (!tmp.isEmpty() && Number.isFinite(tmp.min.x)) into.union(tmp.applyMatrix4(m.matrixWorld));
      }
      o.children.forEach(walk);
    };
    walk(turn);
  }
  function frameScene() {
    if (!kit) return;
    const keep = turn.rotation.clone(), keepS = turn.scale.clone(); turn.rotation.set(0, 0, 0); turn.scale.setScalar(1);
    box.makeEmpty();
    // Run each position for two and a half seconds, so things that swing, jump
    // or fall are measured where they get to, not only where they begin.
    for (const q of [0, 0.25, 0.5, 0.75, 1]) for (let i = 0; i <= 50; i++) { update(q, t + i * 0.05, 0.05); if (i % 5 === 0) measureInto(box); }
    update(p, t, 0);
    turn.rotation.copy(keep); turn.scale.copy(keepS);
    if (box.isEmpty()) box.set(new Vector3(-1, 0, -1), new Vector3(1, 2, 1));
    box.getCenter(centre); box.getSize(size);
    const r = Math.max(1.5, size.length() * 0.62), c = stage.key.shadow.camera;
    c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.far = r * 6 + 8; c.updateProjectionMatrix();
    stage.key.position.set(centre.x + 3.2, centre.y + 6.4, centre.z + 4.6); stage.key.target.position.copy(centre); stage.key.target.updateMatrixWorld();
    stage.ground.scale.setScalar(Math.max(0.55, Math.max(size.x, size.z) / 7));
    stage.ground.position.set(centre.x, -0.004, centre.z);
    fit();
  }
  /** Stand exactly far enough back that every corner of the scene is in the picture, at rest and half turned. */
  function fit() {
    const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const halfV = Math.tan(MathUtils.degToRad(camera.fov) / 2) * 0.93, halfH = halfV * camera.aspect;
    const e = MathUtils.degToRad(eye); let need = 1;
    for (const a of [0, 0.3, -0.3]) for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
      const dx = x - centre.x, dy = y - centre.y, dz = z - centre.z;
      const rx = dx * Math.cos(a) + dz * Math.sin(a), rz = -dx * Math.sin(a) + dz * Math.cos(a);
      const depth = rz * Math.cos(e) + dy * Math.sin(e), up = dy * Math.cos(e) - rz * Math.sin(e);
      need = Math.max(need, Math.abs(rx) / halfH + depth, Math.abs(up) / halfV + depth);
    }
    dist = need;
  }
  function place() {
    const e = MathUtils.degToRad(eye) + tilt;
    camera.position.set(centre.x, centre.y + Math.sin(e) * dist, centre.z + Math.cos(e) * dist);
    camera.lookAt(centre);
  }

  function clear() {
    if (!kit) return;
    turn.remove(kit.root);
    kit.root.traverse((o) => {
      const m = o as Mesh; if (!m.geometry?.userData?.shared) m.geometry?.dispose?.();
      const list = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      for (const mt of list) { (mt as MeshStandardMaterial).map?.dispose(); mt.dispose(); }
    });
    kit = null; update = () => {}; poke = null;
  }

  function renderGoal() {
    if (!def || !item) return;
    const g = def.goals, done = won >= g.length;
    goal.classList.toggle('done', done);
    goalStars.textContent = '★'.repeat(won) + '☆'.repeat(g.length - won);
    goalStars.setAttribute('aria-label', `${bn(g.length)}টার মধ্যে ${bn(won)}টা ধাঁধা মিলেছে`);
    if (!done) goalAsk.textContent = g[gi]!.ask;
    goalNext.hidden = !done || !hooks.onStep;
    if (race) {
      goal.classList.remove('done'); goalStars.textContent = `${bn(race.i + 1)}/${bn(race.list.length)}`; goalStars.setAttribute('aria-label', `${bn(race.list.length)}টার মধ্যে ${bn(race.i + 1)} নম্বর ধাঁধা`);
      goalAsk.textContent = g[gi]!.ask; goalNext.hidden = true;
    }
  }
  /** Let go in the wrong place: say so kindly, and after the second time say which way. */
  function checkMiss() {
    if (!def || !touched || (!race && won >= def.goals.length) || race?.solved) return;
    const g = def.goals[gi]!; if (want >= g.at[0] - 1e-6 && want <= g.at[1] + 1e-6) return;
    missHere++; if (race) race.misses++;
    if (missHere < 2) return;
    const way = want < g.at[0] ? 'ডানে' : 'বাঁয়ে', far = Math.min(Math.abs(want - g.at[0]), Math.abs(want - g.at[1])) > 0.3;
    goalAsk.textContent = `${g.ask} (ইশারা: স্লাইডার ${far ? 'অনেকটা' : 'আরেকটু'} ${way})`;
  }
  /** In a run the slider starts somewhere that is not already the answer. */
  function runStart() {
    if (!def || !race) return;
    const g = def.goals[gi]!, spots = def.steps ? Array.from({ length: def.steps }, (_, i) => i / (def!.steps! - 1)) : [0, 0.15, 0.35, 0.5, 0.65, 0.85, 1];
    const ok = spots.filter((q) => q < g.at[0] - 0.08 || q > g.at[1] + 0.08), q = ok.length ? ok[Math.floor(Math.random() * ok.length)]! : g.at[0] > 0.5 ? 0 : 1;
    p = want = snap(q); ctl.value = String(Math.round(want * 1000)); ctl.style.setProperty('--v', `${want * 100}%`);
  }
  function runNext() {
    if (!race) return;
    if (race.i + 1 < race.list.length) { race.i++; race.solved = false; void showItem(race.list[race.i]!); return; }
    const { misses, key, list } = race, n = list.length, stars = misses <= 1 ? 3 : misses <= n ? 2 : 1, last = item;
    race = null; el.classList.remove('running');
    const better = setBest(key, stars); if (better) addXp(5 * stars); finishTask('play');
    chime('win'); fx.burst(host.clientWidth / 2, host.clientHeight * 0.4, '#ffd76a', true);
    result.querySelector('.ist-r-stars')!.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    result.querySelector('.ist-r-text')!.textContent = misses === 0 ? `${bn(n)}টা ধাঁধাই এক চেষ্টায়! একদম নিখুঁত।` : `${bn(n)}টা ধাঁধা মিলেছে, ভুল হয়েছে ${bn(misses)} বার।${stars < 3 ? ' আবার খেললে ধাঁধা বদলে যাবে।' : ''}`;
    result.hidden = false; renderGoal(); hooks.onRunEnd?.(stars, last);
  }
  function endRun() { if (!race) return; race = null; el.classList.remove('running'); hooks.onRunEnd?.(0, item); }
  let lastPool: StageItem[] = [], lastKey = '';
  async function run(pool: StageItem[], key: string) {
    lastPool = pool; lastKey = key; result.hidden = true;
    const list = [...pool]; for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j]!, list[i]!]; }
    race = { list: list.slice(0, 5), i: 0, misses: 0, key, solved: false }; el.classList.add('running');
    const ok = await showItem(race.list[0]!); if (!ok) endRun();
  }
  result.querySelector('.ist-r-again')!.addEventListener('click', () => void run(lastPool, lastKey));
  result.querySelector('.ist-r-done')!.addEventListener('click', () => { result.hidden = true; });
  $('.ist-quit').addEventListener('click', () => { const it = item; endRun(); if (it) void showItem(it); });
  function checkGoal() {
    if (!def || !item || !touched || (race ? race.solved : won >= def.goals.length)) return;
    const g = def.goals[gi]!; if (want < g.at[0] - 1e-6 || want > g.at[1] + 1e-6) return;
    if (race) {
      race.solved = true; touched = false; chime('ok'); squash = 1; fx.burst(host.clientWidth / 2, host.clientHeight * 0.45, '#ffd76a', false);
      goal.classList.remove('hit'); void goal.offsetWidth; goal.classList.add('hit'); goalAsk.textContent = `✓ ${g.yes}`;
      const r = race; window.setTimeout(() => { if (race === r) runNext(); }, reduced ? 2600 : 2300); return;
    }
    won++; touched = false; missHere = 0;
    const key = goalKey(item.world, item.catName, item.name);
    const fresh = setBest(key, won);
    chime(won >= def.goals.length ? 'win' : 'ok'); fx.burst(host.clientWidth / 2, host.clientHeight * 0.45, getComputedStyle(el).getPropertyValue('--w').trim() || '#57e4d0', won >= def.goals.length);
    squash = 1;
    if (fresh) { addXp(5); if (won >= def.goals.length) finishTask('play'); hooks.onWin?.(item, won); }
    goal.classList.remove('hit'); void goal.offsetWidth; goal.classList.add('hit');
    goalAsk.textContent = `✓ ${g.yes}`;
    gi = Math.min(won, def.goals.length - 1);
    renderGoal(); goalAsk.textContent = `✓ ${g.yes}`;
    if (won < def.goals.length) { const at = token; window.setTimeout(() => { if (at === token) { goalAsk.textContent = def!.goals[gi]!.ask; goal.classList.remove('hit'); } }, 5200); }
  }
  function sayNow() { if (!def) return; const s = def.say(p); if (say.textContent !== s) say.textContent = s; }
  const snap = (q: number) => (def?.steps ? Math.round(clamp(q) * (def.steps - 1)) / (def.steps - 1) : clamp(q));

  const playedNow = () => { if (!played && item) { played = true; hooks.onPlay?.(item); } };
  ctl.addEventListener('input', () => {
    want = snap(+ctl.value / 1000); touched = true; settle = performance.now(); playedNow(); wake();
    ctl.style.setProperty('--v', `${want * 100}%`);
  });
  ctl.addEventListener('change', () => { if (def?.steps) ctl.value = String(want * 1000); checkMiss(); checkGoal(); });
  const doPoke = () => { if (!poke) return; poke(); squash = 1; chime('tick'); playedNow(); wake(); };
  tap.addEventListener('click', doPoke);
  $('.ist-prev').addEventListener('click', () => hooks.onStep?.(-1));
  $('.ist-fwd').addEventListener('click', () => hooks.onStep?.(1));
  goalNext.addEventListener('click', () => hooks.onStep?.(1));

  // Sideways turns the model; up and down still scrolls the page on a phone
  // (touch-action: pan-y), which a full-height canvas used to trap.
  let drag: number | null = null, lx = 0, ly = 0, dx0 = 0, dy0 = 0;
  canvas.addEventListener('pointerdown', (e) => { drag = e.pointerId; lx = dx0 = e.clientX; ly = dy0 = e.clientY; canvas.setPointerCapture(e.pointerId); host.classList.add('dragging'); });
  canvas.addEventListener('pointermove', (e) => {
    if (drag !== e.pointerId) return;
    yawWant += (e.clientX - lx) * 0.009; if (e.pointerType === 'mouse') tiltWant = clamp(tiltWant + (e.clientY - ly) * 0.005, -0.3, 0.9);
    lx = e.clientX; ly = e.clientY; playedNow(); wake();
  });
  const up = (e: PointerEvent) => {
    if (drag !== e.pointerId) return; drag = null; host.classList.remove('dragging');
    if (e.type === 'pointerup' && Math.hypot(e.clientX - dx0, e.clientY - dy0) < 7) doPoke();
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doPoke(); }
    else if (e.key === 'ArrowLeft') { yawWant -= 0.3; wake(); e.stopPropagation(); } else if (e.key === 'ArrowRight') { yawWant += 0.3; wake(); e.stopPropagation(); }
  });
  canvas.addEventListener('dblclick', () => { yawWant = 0; tiltWant = 0; });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); busy.hidden = false; busy.textContent = 'থ্রিডি থেমে গেছে। পাতাটা আবার খোলো।'; });

  function tick(now: number) {
    raf = 0; if (dead || !visible || !active || document.hidden) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; t += dt;
    p = reduced ? want : Math.abs(want - p) < 0.0008 ? want : p + (want - p) * Math.min(1, dt * 11);
    yaw += (yawWant - yaw) * Math.min(1, dt * 9); tilt += (tiltWant - tilt) * Math.min(1, dt * 9);
    pop = reduced ? 1 : Math.min(1, pop + dt * 2.6); squash = Math.max(0, squash - dt * 2.4);
    try { update(p, t, dt); } catch (err) { console.error('[Posora item]', item?.name, err); update = () => {}; }
    sayNow();
    // Slider held still inside the answer counts, for a child who never lets go.
    if (touched && now - settle > 650) checkGoal();
    const s = 1 - Math.pow(1 - pop, 3), k = squash * Math.sin(squash * 14) * 0.035;
    turn.position.set(centre.x, 0, centre.z); turn.scale.set(s * (1 + k), s * (1 - k), s * (1 + k));
    if (kit) kit.root.position.set(-centre.x, 0, -centre.z);
    turn.rotation.y = yaw + (reduced || drag !== null ? 0 : Math.sin(t * 0.5) * 0.06);
    place(); renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  }
  function wake() { if (!raf && !dead && visible && active && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  const ro = new ResizeObserver(() => { if (kit) fit(); wake(); }); ro.observe(host);
  const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; if (visible) wake(); }); io.observe(host);
  const onVis = () => wake(); document.addEventListener('visibilitychange', onVis);

  async function showItem(it: StageItem): Promise<boolean> {
    const mine = ++token; item = it;
    title.textContent = show(it.name); count.textContent = `${bn(it.index + 1)} / ${bn(it.total)}`;
    if (!kit) { busy.hidden = false; showPoster(poster, it); }
    el.dataset.ready = ''; el.dataset.item = it.name;
    let scenes: CategoryScenes | null = null;
    try { scenes = await loadItemScenes(it.world, it.cat); } catch (err) { console.error('[Posora item] could not load', it.world, it.cat, err); }
    // A canvas silently paints with a fallback face if the Bangla font is late.
    await Promise.race([document.fonts?.load('700 40px "Noto Sans Bengali"', 'ক').catch(() => undefined), new Promise((r) => setTimeout(r, 1500))]);
    if (mine !== token || dead) return true; // a newer choice took over: that one answers for itself
    const next = scenes?.[it.name] ?? null;
    if (!next) { busy.hidden = true; el.dataset.ready = 'none'; return false; }
    clear(); def = next; eye = def.eye ?? 12;
    kit = new Kit(getComputedStyle(el).getPropertyValue('--w').trim() || '#57e4d0', () => { if (mine === token) { if (kit) castShadows(kit.root); frameScene(); wake(); } });
    const live = def.build(kit);
    if (typeof live === 'function') { update = live; poke = null; } else { update = live.update.bind(live); poke = live.poke ? live.poke.bind(live) : null; }
    kit.root.traverse((o) => { o.frustumCulled = false; });
    castShadows(kit.root); turn.add(kit.root);
    p = want = snap(def.start ?? 0.1); t = 0; yaw = yawWant = 0; tilt = tiltWant = 0; played = touched = false; pop = reduced ? 1 : 0; squash = 0;
    ctl.value = String(Math.round(want * 1000)); ctl.style.setProperty('--v', `${want * 100}%`);
    ctlName.textContent = def.ctl; lo.textContent = def.ends[0]; hi.textContent = def.ends[1]; ctl.setAttribute('aria-label', `${def.ctl}: ${def.ends[0]} থেকে ${def.ends[1]}`);
    tap.hidden = !poke; tap.textContent = `👆 ${def.tap ?? 'ছুঁয়ে দেখো'}`;
    won = Math.min(def.goals.length, getProgress().best[goalKey(it.world, it.catName, it.name)] ?? 0); gi = Math.min(won, def.goals.length - 1);
    missHere = 0; if (race) { gi = Math.floor(Math.random() * def.goals.length); runStart(); }
    goal.classList.remove('hit'); renderGoal(); if (!race && won >= def.goals.length) goalAsk.textContent = 'সব ধাঁধা মিলেছে! আবার নেড়ে দেখো, নয়তো পরেরটায় চলো।';
    turn.position.set(0, 0, 0); kit.root.position.set(0, 0, 0); frameScene();
    const urls = (kit.root.userData.licensed as string[] | undefined) ?? [];
    credit.replaceChildren(); credit.hidden = !urls.length;
    for (const u of [...new Set(urls)]) {
      const c = creditFor(u); if (!c) continue;
      const a = document.createElement('a'); a.href = c.src; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = `${c.name}${c.by ? `, ${c.by}` : ''}`;
      credit.append(credit.childNodes.length ? ' · ' : '৩ডি মডেল: ', a, ` (${c.lic})`);
    }
    hooks.onCredit?.(urls);
    sayNow(); busy.hidden = true; poster.classList.add('gone'); el.dataset.ready = '1'; wake(); return true;
  }

  /** For the audit script: put the stage in an exact state and draw it once. */
  (el as HTMLElement & { posoraStage?: unknown }).posoraStage = {
    at(q: number, time = 0.8) {
      if (!kit || !def) return null;
      want = p = snap(q); pop = 1; squash = 0; yaw = yawWant = 0; t = time;
      // Walk the clock so things that accumulate settle the way a visitor sees them.
      for (let i = 0; i < 30; i++) update(p, time + i / 30, 1 / 30);
      turn.position.set(centre.x, 0, centre.z); turn.scale.setScalar(1); turn.rotation.y = 0; kit.root.position.set(-centre.x, 0, -centre.z);
      place(); renderer.render(scene, camera); sayNow();
      // Is everything inside the frame at this position?
      const b = new Box3(); measureInto(b); let out = 0;
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { v.set(x, y, z).project(camera); out = Math.max(out, Math.abs(v.x), Math.abs(v.y)); }
      return { say: say.textContent, out, png: canvas.toDataURL('image/png') };
    },
    poke() { poke?.(); return !!poke; },
    /** The model alone, no words and no floor, for the little pictures on the chips. */
    // `shape` draws the same view as surface directions only: the print tools
    // (scripts/make-print-art.mjs) trace their colouring pages from it.
    portrait(q: number, shape = false) {
      if (!kit) return null;
      (this as { at(a: number, b?: number): unknown }).at(q, 1.1);
      const off: Object3D[] = []; kit.root.traverse((o) => { if ((o as Sprite).isSprite && o.userData.text && o.visible) { o.visible = false; off.push(o); } });
      const glass: Object3D[] = [];
      if (shape) {
        kit.root.traverse((o) => { const m = (o as Mesh).material; if (m && o.visible && (Array.isArray(m) ? m : [m]).every((x) => x.transparent && x.opacity < 0.5)) { o.visible = false; glass.push(o); } });
        scene.overrideMaterial = new MeshNormalMaterial({ side: DoubleSide });
      }
      stage.ground.visible = false; renderer.render(scene, camera); const png = canvas.toDataURL('image/png');
      scene.overrideMaterial?.dispose(); scene.overrideMaterial = null; glass.forEach((o) => { o.visible = true; });
      stage.ground.visible = true; off.forEach((o) => { o.visible = true; }); return png;
    },
    info() { return def && { ctl: def.ctl, ends: def.ends, start: def.start ?? 0.1, steps: def.steps ?? 0, tap: def.tap ?? null, goals: def.goals, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, size: [size.x, size.y, size.z], pending: (() => { let n = 0; kit?.root.traverse((o) => { if (o.userData.hold) n++; }); return n; })() }; },
    say(q: number) { return def?.say(snap(q)); },
  };

  return {
    // Choosing an item by hand leaves a run that is under way.
    show(it) { result.hidden = true; if (race) endRun(); return showItem(it); }, run, get running() { return !!race; },
    setActive(on) { active = on; if (on) { if (kit) fit(); wake(); } },
    get ready() { return !!kit; },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVis); clear(); stage.dispose(); renderer.dispose(); },
  };
}
