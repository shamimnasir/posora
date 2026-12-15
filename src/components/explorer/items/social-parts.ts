/**
 * Shared parts for the social world: people who can sit, walk, blush and
 * point, and the rooms, streets and props their small plays happen in.
 *
 * Every scene still builds its own setting from these; nothing here is a
 * finished scene.
 */
import { Group, Mesh, Object3D, MeshStandardMaterial, SphereGeometry, Vector3 } from 'three';
import { Kit, type Person, type V3, type Label, clamp, lerp, mat, glass, glow, TAU } from './kit';

export const SKIN = ['#c68a5e', '#a8714b', '#8d5a3b', '#d6a27a', '#73492f'] as const;

/** Build inside any object (a person's head, a moving group) and come back. */
export function inside<T>(k: Kit, o: Object3D, fn: () => T): T {
  const keep = k.at; k.at = o;
  try { return fn(); } finally { k.at = keep; }
}

export type Look = {
  shirt?: string; skin?: string; hair?: string; lower?: string; long?: boolean; grey?: boolean; scale?: number;
  glasses?: boolean; scarf?: string; cap?: string; bun?: boolean; beard?: boolean; hearing?: boolean;
};
export type Who = Person & {
  limbs: [Group, Group]; legs: Mesh[]; lower: string;
  /** Cheeks go pink: 0 none, 1 bright. */
  blush(v: number): void;
  /** A red glow round the head for anger: 0 none, 1 hot. */
  heat(v: number): void;
};

/** A person with a few extra parts. Kids are about 1.1 tall, adults about 1.45. */
export function who(k: Kit, look: Look = {}, pos: V3 = [0, 0, 0], turn = 0): Who {
  const lower = look.lower ?? '#39465f';
  const p = k.person({ shirt: look.shirt, skin: look.skin, hair: look.hair, lower, long: look.long, grey: look.grey, scale: look.scale }, pos, turn) as Who;
  p.limbs = [p.children[6] as Group, p.children[7] as Group];
  p.legs = [0, 1, 2, 3].map((i) => p.children[i] as Mesh);
  p.lower = lower;
  const hair = look.hair ?? (look.grey ? '#c9ccd2' : '#241a16');
  let cheeks: Mesh[] = [];
  let hot: MeshStandardMaterial | null = null, hotMesh: Mesh | null = null;
  inside(k, p.head, () => {
    if (look.long) {
      // The kit's long hair hangs below the chin and reads as a beard from the front; tuck it behind.
      const kitHair = p.head.children[4]; if (kitHair) kitHair.visible = false;
      if (!look.scarf) {
        const back = k.ball(hair, 0.22, [0, -0.02, -0.11]); back.scale.set(1.0, 1.0, 0.62);
        for (const s of [-1, 1]) { const l = k.ball(hair, 0.11, [s * 0.19, -0.06, -0.04]); l.scale.set(0.58, 1.3, 0.85); }
      }
    }
    if (look.scarf) {
      const hood = k.ball(look.scarf, 0.262, [0, 0.025, -0.065]); hood.scale.set(1.02, 1.1, 0.95);
    }
    if (look.glasses) {
      for (const s of [-1, 1]) k.ring('#2a2f3a', 0.062, 0.011, [s * 0.084, 0.015, 0.228], [0, 0, 0]);
      k.box('#2a2f3a', 0.05, 0.012, 0.012, [0, 0.02, 0.232]);
    }
    if (look.cap) k.taper(look.cap, 0.19, 0.205, 0.11, [0, 0.205, -0.02]);
    if (look.bun) k.ball(hair, 0.1, [0, 0.13, -0.2]);
    if (look.beard) { const b = k.ball(hair, 0.15, [0, -0.19, 0.08]); b.scale.set(1.15, 0.85, 0.75); }
    if (look.hearing) k.ball('#e8c04a', 0.035, [0.235, -0.01, 0.02]);
    cheeks = [-1, 1].map((s) => { const c = k.ball(mat('#ff6f8a', { roughness: 0.5 }), 0.05, [s * 0.13, -0.045, 0.19]); c.scale.set(1, 0.6, 0.4); c.visible = false; return c; });
    hot = mat('#ff3b2f', { transparent: true, opacity: 0, depthWrite: false, emissive: '#ff2a1a', emissiveIntensity: 0.6 });
    hotMesh = k.ball(hot, 0.3, [0, 0, 0]); hotMesh.visible = false;
  });
  if (look.scarf) inside(k, p, () => k.lathe(look.scarf!, [[0.075, 1.2], [0.16, 1.08], [0.235, 0.93], [0.23, 0.86], [0.0, 0.86]]));
  p.blush = (v) => cheeks.forEach((c) => { c.visible = v > 0.05; c.scale.set(0.6 + v * 0.6, 0.4 + v * 0.35, 0.4); });
  p.heat = (v) => { if (!hot || !hotMesh) return; hotMesh.visible = v > 0.03; hot.opacity = clamp(v) * 0.42; };
  return p;
}
export const kid = (k: Kit, look: Look = {}, pos: V3 = [0, 0, 0], turn = 0) => who(k, { scale: 0.8, ...look }, pos, turn);
export const adult = (k: Kit, look: Look = {}, pos: V3 = [0, 0, 0], turn = 0) => who(k, { scale: 1.0, ...look }, pos, turn);

/**
 * Point one arm. i 0 is the arm on the viewer's left when the person faces
 * the viewer. fwd: 0 hanging, 1.57 straight ahead, 3 straight up. out: spread
 * sideways (negative brings the hand across the body).
 */
export function arm(p: Who, i: 0 | 1, fwd: number, out = 0.12) { p.limbs[i].rotation.set(-fwd, 0, (i ? 1 : -1) * out); }
/** Palms together in front of the chest. */
export const namaskar = (p: Who) => { arm(p, 0, 1.15, -0.48); arm(p, 1, 1.15, -0.48); };
/** Arms folded across the chest. */
export const fold = (p: Who) => { arm(p, 0, 1.35, -0.72); arm(p, 1, 1.25, -0.62); };
/** A flat hand held up, palm out: stop. */
export const stop = (p: Who, i: 0 | 1 = 1) => arm(p, i, 2.0, 0.25);

/** Swing the legs and arms as if walking. phase in radians, amp about 0.4. */
export function stride(p: Who, phase: number, amp: number, swingArms = true) {
  for (let s = 0; s < 2; s++) {
    const a = Math.sin(phase + s * Math.PI) * amp, leg = p.legs[s * 2]!, shoe = p.legs[s * 2 + 1]!, x = s ? 0.1 : -0.1;
    leg.rotation.x = a; leg.position.set(x, 0.52 - 0.25 * Math.cos(a), -0.25 * Math.sin(a));
    shoe.rotation.x = a; shoe.position.set(x, 0.52 - 0.5 * Math.cos(a) + 0.015, -0.5 * Math.sin(a) + 0.03);
    if (swingArms) p.limbs[s]!.rotation.x = -a * 0.8;
  }
}

/**
 * Sit on a seat about 0.44 of the person's own height units up (a chair): the
 * body stays where it is, only the legs bend, so the returned switch can make
 * the same person stand up and sit down again. On the floor, sit cross-legged.
 */
export function sit(k: Kit, p: Who, floor = false): (seated: boolean) => void {
  p.legs.forEach((l) => { l.visible = false; });
  const bent = inside(k, p, () => k.group(() => {
    if (floor) {
      for (const s of [-1, 1]) {
        k.taper(p.lower, 0.09, 0.08, 0.4, [s * 0.236, 0.47, 0.146], [Math.PI / 2, 0, -s * 0.75]);
        k.taper(p.lower, 0.075, 0.07, 0.5, [0, 0.47 + s * 0.04, 0.34], [0, 0, Math.PI / 2 + s * 0.2]);
      }
    } else {
      for (const s of [-1, 1]) {
        k.taper(p.lower, 0.085, 0.08, 0.42, [s * 0.1, 0.47, 0.19], [Math.PI / 2, 0, 0]);
        k.taper(p.lower, 0.075, 0.07, 0.42, [s * 0.1, 0.25, 0.4]);
        k.box('#2a2430', 0.13, 0.07, 0.22, [s * 0.1, 0.035, 0.46]);
      }
    }
  }));
  if (floor) p.position.y -= 0.42 * p.scale.y;
  return (seated) => { bent.visible = seated; p.legs.forEach((l) => { l.visible = !seated; }); };
}

/** A person in a wheelchair, built in the person's own units so it scales with them. */
export function rider(k: Kit, look: Look, pos: V3, turn = 0): Who & { wheels: Group[] } {
  const p = kid(k, look, pos, turn) as Who & { wheels: Group[] };
  sit(k, p);
  p.wheels = [];
  inside(k, p, () => {
    const frame = mat('#4a5568', { metalness: 0.5, roughness: 0.4 });
    k.box('#2f6fb3', 0.5, 0.06, 0.5, [0, 0.41, 0.12]);
    k.box('#2f6fb3', 0.5, 0.5, 0.06, [0, 0.68, -0.15]);
    for (const s of [-1, 1]) {
      p.wheels.push(k.group(() => { k.ring('#20242e', 0.36, 0.03, [0, 0, 0], [0, Math.PI / 2, 0]); k.ring(frame, 0.3, 0.012, [0, 0, 0], [0, Math.PI / 2, 0]); k.box(frame, 0.02, 0.6, 0.02); k.box(frame, 0.02, 0.02, 0.6); }, [s * 0.31, 0.36, 0.05]));
      k.rod(frame, 0.02, 0.5, [s * 0.24, 0.9, -0.18], [0.15, 0, 0]);
      k.ball('#20242e', 0.06, [s * 0.2, 0.06, 0.52]);
      k.rod(frame, 0.015, 0.34, [s * 0.2, 0.24, 0.5]);
    }
    k.box(frame, 0.42, 0.03, 0.12, [0, 0.08, 0.52]);
  });
  return p;
}

/* ---------- settings ---------- */
/** Floor and a back wall. Returns the two materials so a scene can tint them. */
export function room(k: Kit, wall: string, floor: string, w = 3.8, d = 1.8, h = 2.3) {
  const fm = mat(floor), wm = mat(wall);
  k.box(fm, w, 0.1, d, [0, -0.05, 0]);
  k.box(wm, w, h, 0.08, [0, h / 2, -d / 2 + 0.04]);
  k.box(mat(floor, { roughness: 0.8 }), w, 0.12, 0.1, [0, 0.06, -d / 2 + 0.11]);
  return { fm, wm };
}
/** Open ground with a soft horizon behind. */
export function outside(k: Kit, ground: string, sky = '#bfe3f7', w = 4.0, d = 2.0, h = 2.4) {
  const gm = mat(ground), sm = mat(sky, { roughness: 1 });
  k.box(gm, w, 0.1, d, [0, -0.05, 0]);
  k.box(sm, w, h, 0.05, [0, h / 2, -d / 2 - 0.02]);
  return { gm, sm };
}
export function windowPane(k: Kit, pos: V3, w = 0.9, h = 0.8, sky = '#9fd4f5', frame = '#f7f2e8') {
  const sm = mat(sky, { roughness: 0.3, emissive: sky, emissiveIntensity: 0.25 });
  k.group(() => {
    k.box(sm, w, h, 0.02);
    k.box(frame, w + 0.1, 0.06, 0.06, [0, h / 2, 0.02]); k.box(frame, w + 0.1, 0.06, 0.06, [0, -h / 2, 0.02]);
    k.box(frame, 0.06, h, 0.06, [-w / 2, 0, 0.02]); k.box(frame, 0.06, h, 0.06, [w / 2, 0, 0.02]); k.box(frame, 0.04, h, 0.05, [0, 0, 0.02]);
  }, pos);
  return sm;
}
/** A door on a hinge at its left edge; turn .leaf.rotation.y to open it. */
export function door(k: Kit, pos: V3, color = '#8a5a34', w = 0.7, h = 1.6) {
  const g = k.group(() => {
    k.box('#f1e6d2', w + 0.12, h + 0.08, 0.06, [0, h / 2, -0.02]);
  }, pos);
  const leaf = inside(k, g, () => k.group(() => { k.box(color, w, h, 0.05, [w / 2, h / 2, 0.02]); k.ball('#e6c34a', 0.035, [w - 0.1, h * 0.5, 0.06]); }, [-w / 2, 0, 0]));
  return { g, leaf };
}
export function table(k: Kit, pos: V3, w = 1.4, d = 0.8, h = 0.62, color = '#9a6a3f') {
  return k.group(() => {
    k.box(color, w, 0.06, d, [0, h, 0]);
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(color, 0.06, h, 0.06, [x * (w / 2 - 0.08), h / 2, z * (d / 2 - 0.08)]);
  }, pos);
}
/** A chair whose seat is right for a person of `scale` sitting with sit(). */
export function chair(k: Kit, pos: V3, scale = 0.8, turn = 0, color = '#c0763a') {
  const g = k.group(() => {
    const s = scale, h = 0.43 * s;
    k.box(color, 0.5 * s, 0.05, 0.48 * s, [0, h - 0.025, 0.12 * s]);
    k.box(color, 0.5 * s, 0.5 * s, 0.05, [0, h + 0.25 * s, -0.12 * s]);
    for (const x of [-1, 1]) for (const z of [-0.1, 0.32]) k.box(color, 0.04, h, 0.04, [x * 0.22 * s, h / 2, z * s]);
  }, pos);
  g.rotation.y = turn; return g;
}
export function bench(k: Kit, pos: V3, w = 1.6, color = '#8a5a34', scale = 0.8) {
  return k.group(() => {
    const h = 0.43 * scale;
    k.box(color, w, 0.06, 0.4 * scale, [0, h - 0.03, 0.1 * scale]);
    k.box(color, w, 0.08, 0.04, [0, h + 0.25 * scale, -0.12 * scale]);
    for (const x of [-1, 1]) { k.box('#4b5563', 0.05, h, 0.3 * scale, [x * (w / 2 - 0.1), h / 2, 0.08 * scale]); k.box('#4b5563', 0.04, 0.3 * scale, 0.04, [x * (w / 2 - 0.1), h + 0.12 * scale, -0.12 * scale]); }
  }, pos);
}
export function sofa(k: Kit, pos: V3, w = 1.6, color = '#7a4e9a', scale = 1.0) {
  return k.group(() => {
    const h = 0.43 * scale;
    k.box(color, w, h - 0.05, 0.55 * scale, [0, (h - 0.05) / 2, 0.08 * scale]);
    k.box(color, w, 0.45 * scale, 0.16 * scale, [0, h + 0.15 * scale, -0.2 * scale]);
    for (const x of [-1, 1]) k.box(color, 0.14, h + 0.12, 0.6 * scale, [x * (w / 2 + 0.05), (h + 0.12) / 2, 0.06 * scale]);
  }, pos);
}
export function shelf(k: Kit, pos: V3, w = 0.9, h = 1.3, color = '#8a5a34', books = true) {
  return k.group(() => {
    for (const x of [-1, 1]) k.box(color, 0.05, h, 0.32, [x * w / 2, h / 2, 0]);
    const rows = 3;
    for (let r = 0; r <= rows; r++) k.box(color, w, 0.04, 0.32, [0, 0.04 + r * (h - 0.08) / rows, 0]);
    if (books) for (let r = 0; r < rows; r++) for (let i = 0; i < 5; i++) {
      const c = ['#d9534f', '#3f8fd0', '#f0b429', '#4caf7a', '#8a5cd6'][(i + r) % 5]!;
      k.box(c, 0.1, 0.24 + ((i * 7 + r) % 3) * 0.03, 0.22, [-w / 2 + 0.16 + i * 0.14, 0.2 + r * (h - 0.08) / rows, 0]);
    }
  }, pos);
}
export function tree(k: Kit, pos: V3, s = 1, leaf = '#4f9a4a') {
  return k.group((g) => {
    k.taper('#7a5230', 0.08, 0.12, 1.0, [0, 0.5, 0]);
    k.ico(leaf, 0.5, [0, 1.25, 0], 1); k.ico(mat(leaf, { color: '#5fb257' }), 0.36, [0.3, 1.05, 0.1], 1); k.ico(leaf, 0.34, [-0.3, 1.1, 0.05], 1);
    g.scale.setScalar(s);
  }, pos);
}
export function bush(k: Kit, pos: V3, s = 1, c = '#5aa557') {
  return k.group((g) => { k.ico(c, 0.25, [0, 0.18, 0], 1); k.ico(c, 0.2, [0.22, 0.14, 0.02], 1); k.ico(c, 0.18, [-0.2, 0.12, 0.04], 1); g.scale.setScalar(s); }, pos);
}
export function cloudPuff(k: Kit, pos: V3, s = 1, c = '#ffffff') {
  return k.group((g) => { k.ball(c, 0.22, [0, 0, 0]); k.ball(c, 0.17, [0.24, -0.04, 0]); k.ball(c, 0.16, [-0.24, -0.05, 0]); k.ball(c, 0.14, [0.1, 0.12, 0]); g.scale.setScalar(s); }, pos);
}
/** A wall clock; set(hours) turns both hands, hours can be fractional. */
export function clock(k: Kit, pos: V3, r = 0.3) {
  let hh: Group, mm: Group;
  const g = k.group(() => {
    k.rod('#f7f4ea', r, 0.05, [0, 0, 0], [Math.PI / 2, 0, 0]); k.ring('#3a3f4b', r, 0.025, [0, 0, 0.01], [0, 0, 0]);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.box('#3a3f4b', 0.02, i % 3 ? 0.04 : 0.07, 0.01, [Math.sin(a) * r * 0.8, Math.cos(a) * r * 0.8, 0.03]).rotation.z = -a; }
    hh = k.group(() => { k.box('#1d2433', 0.035, r * 0.5, 0.012, [0, r * 0.25, 0]); }, [0, 0, 0.04]);
    mm = k.group(() => { k.box('#d9534f', 0.022, r * 0.75, 0.012, [0, r * 0.37, 0]); }, [0, 0, 0.05]);
  }, pos);
  return Object.assign(g, { set(h: number) { hh.rotation.z = -(h % 12) / 12 * TAU; mm.rotation.z = -(h % 1) * TAU; } });
}
/** A hand phone standing up; .screen.set() writes on it. */
export function phone(k: Kit, pos: V3, s = 1, screen = '', light = '#e9f4ff', ink = '#1d2433') {
  let tile!: ReturnType<Kit['tile']>;
  const g = k.group((gg) => {
    k.box('#1f2430', 0.5, 0.92, 0.06, [0, 0, 0]);
    tile = k.tile(screen, 0.44, 0.78, [0, 0.02, 0.02], light, ink, 0.02);
    gg.scale.setScalar(s);
  }, pos);
  return Object.assign(g, { screen: tile });
}
/** White speech bubble words. */
export const bubble = (k: Kit, text: string, pos: V3, size = 0.26): Label => k.text(text, size, pos, '#1d2433', 'rgba(255,255,255,0.95)');
/** A thought cloud: three small puffs leading up to a big one. Returns the group. */
export function thought(k: Kit, pos: V3, s = 1) {
  return k.group((g) => {
    const m = mat('#ffffff', { roughness: 0.9 });
    k.ball(m, 0.05, [-0.32, -0.42, 0]); k.ball(m, 0.08, [-0.24, -0.3, 0]);
    for (const [x, y, r] of [[0, 0, 0.3], [0.3, 0.02, 0.24], [-0.3, 0.02, 0.24], [0.14, 0.18, 0.22], [-0.14, 0.18, 0.22]] as const) { const b = k.ball(m, r, [x, y, -0.12]); b.scale.z = 0.4; }
    g.scale.setScalar(s);
  }, pos);
}
/** Little rising puffs (steam over an angry head, smoke). */
export function puffs(k: Kit, n: number, c = '#e8edf3', r = 0.06) {
  const sw = k.swarm(c, n, r, 'ball', { transparent: true, opacity: 0.85 });
  return {
    at(x: number, y: number, z: number, amount: number, t: number, spread = 0.25, rise = 0.5) {
      for (let i = 0; i < n; i++) {
        const u = (t * 0.6 + i / n) % 1, a = i * 2.4;
        sw.put(i, x + Math.cos(a) * spread * u, y + u * rise, z + Math.sin(a) * 0.05, amount <= 0.02 ? 0 : amount * (1 - u) * 1.4);
      }
      sw.done();
    },
  };
}
/** A beating pulse on the chest: faster and bigger when afraid or excited. */
export function pulse(k: Kit, p: Who) {
  const b = inside(k, p, () => k.ball(mat('#ff4d5e', { emissive: '#ff2a3a', emissiveIntensity: 0.6 }), 0.06, [0.08, 0.82, 0.22]));
  return (t: number, rate: number, size = 1) => { const beat = Math.pow(Math.max(0, Math.sin(t * rate * TAU)), 6); b.scale.setScalar(size * (0.8 + beat * 0.6)); };
}
/** A tick or a cross floating over a choice. */
export function mark(k: Kit, pos: V3, s = 0.5) {
  const good = k.group(() => { const m = glow('#3ddc84'); k.box(m, 0.12, 0.34, 0.06, [-0.14, -0.04, 0]).rotation.z = 0.7; k.box(m, 0.12, 0.64, 0.06, [0.12, 0.08, 0]).rotation.z = -0.6; }, pos);
  const bad = k.group(() => { const m = glow('#ff5a5a'); k.box(m, 0.12, 0.66, 0.06).rotation.z = 0.78; k.box(m, 0.12, 0.66, 0.06).rotation.z = -0.78; }, pos);
  good.scale.setScalar(s); bad.scale.setScalar(s);
  return (v: -1 | 0 | 1) => { good.visible = v === 1; bad.visible = v === -1; };
}
/** An empty marker at a person's hand, to hang strings and held things from. */
export const handOf = (k: Kit, p: Who, i: 0 | 1) => inside(k, p.limbs[i], () => k.group(undefined, [0, -0.47, 0]));
const tmpV = new Vector3();
/** Where an object is, in the scene's own coordinates (safe while the stage turns the model). */
export function where(k: Kit, o: Object3D): V3 { o.updateWorldMatrix(true, false); o.getWorldPosition(tmpV); k.root.worldToLocal(tmpV); return [tmpV.x, tmpV.y, tmpV.z]; }
/** Ease a value toward a target, safe for dt = 0. */
export const ease = (v: number, to: number, dt: number, rate = 4) => v + (to - v) * Math.min(1, dt * rate);
export { clamp, lerp, mat, glass, glow, TAU, SphereGeometry };
