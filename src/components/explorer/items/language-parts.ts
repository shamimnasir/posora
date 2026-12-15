/** ভাষা: small people, speech bubbles and everyday things the language scenes act words out with. */
import { type Kit, type V3, type Group, type Mesh, clamp, mat, glow, TAU } from './kit';
import { TorusGeometry, MeshBasicMaterial } from 'three';

export type Pawn = Group & {
  /** Arms: 0 hanging, 1 straight out, 2 raised. */
  arms(l: number, r?: number): void;
  /** -1 sad, 0 flat, 1 smiling. */
  mood(v: number): void;
  head: Group;
  armL: Group; armR: Group;
};

/** A light figure, about 1.2 tall: a dozen meshes, so a scene can hold a family. */
export function pawn(k: Kit, o: { shirt?: string; skin?: string; hair?: string; long?: boolean; lower?: string; dress?: boolean; scale?: number; grey?: boolean } = {}, pos: V3 = [0, 0, 0], turn = 0): Pawn {
  const { shirt = '#3f8fd0', skin = '#c48a5e', lower = '#39465f', long = false, dress = false, scale = 1 } = o;
  const hair = o.hair ?? (o.grey ? '#d9dbe0' : '#231915');
  const g = k.group(() => {
    if (dress) k.lathe(shirt, [[0, 0.05], [0.3, 0.05], [0.2, 0.5], [0.17, 0.78], [0.12, 0.84], [0, 0.85]]);
    else {
      for (const s of [-1, 1]) k.taper(lower, 0.07, 0.065, 0.42, [s * 0.08, 0.21, 0]);
      k.lathe(shirt, [[0, 0.38], [0.17, 0.38], [0.18, 0.62], [0.13, 0.82], [0, 0.85]]);
    }
  }, pos) as Pawn;
  const arm = (s: number) => k.group(() => { k.taper(shirt, 0.045, 0.05, 0.3, [0, -0.15, 0]); k.ball(skin, 0.05, [0, -0.33, 0]); }, [s * 0.17, 0.78, 0]);
  const keep = k.at; k.at = g;
  g.armL = arm(-1); g.armR = arm(1);
  g.head = k.group(() => {
    k.ball(skin, 0.19, [0, 0, 0]);
    const cap = k.ball(hair, 0.2, [0, 0.04, -0.03]); cap.scale.set(1, 0.85, 1);
    if (long) k.ball(hair, 0.17, [0, -0.1, -0.09]).scale.set(1.1, 1.4, 0.7);
    for (const s of [-1, 1]) k.ball('#17131a', 0.026, [s * 0.07, 0.0, 0.17]);
  }, [0, 1.03, 0]);
  k.at = g.head;
  const smile = k.mesh(new TorusGeometry(0.06, 0.013, 6, 14, Math.PI), new MeshBasicMaterial({ color: '#5a1f22' }) as never, [0, -0.07, 0.172]);
  k.at = keep;
  g.mood = (v) => { smile.rotation.z = v >= 0 ? Math.PI : 0; smile.position.y = v >= 0 ? -0.06 : -0.1; smile.scale.set(1, Math.max(0.15, Math.abs(v)), 1); };
  g.arms = (l, r = l) => { g.armL.rotation.z = -(0.1 + l * 1.4); g.armR.rotation.z = 0.1 + r * 1.4; };
  g.mood(0.6); g.arms(0); g.scale.setScalar(scale); g.rotation.y = turn;
  return g;
}

/** A white speech bubble with dark words. */
export const bubble = (k: Kit, text: string, size = 0.3, pos: V3 = [0, 0, 0]) => k.text(text, size, pos, '#1d2433', 'rgba(255,255,255,0.95)');

/** A floor slab, top at y = 0. */
export const slab = (k: Kit, w: number, d: number, c = '#6d7b93', pos: V3 = [0, 0, 0]) => k.box(c, w, 0.12, d, [pos[0], pos[1] - 0.06, pos[2]]);

export function tree(k: Kit, pos: V3 = [0, 0, 0], s = 1, leaf = '#3f9a4a', trunk = '#7a5233'): Group {
  return k.group((g) => {
    k.taper(trunk, 0.07, 0.11, 0.9, [0, 0.45, 0]);
    k.ico(leaf, 0.5, [0, 1.15, 0], 1); k.ico(leaf, 0.36, [0.3, 0.95, 0.1], 1); k.ico(leaf, 0.34, [-0.3, 0.98, 0.05], 1);
    g.scale.setScalar(s);
  }, pos);
}

export function sun(k: Kit, pos: V3 = [0, 0, 0], r = 0.35): Group {
  return k.group(() => {
    k.ball(glow('#ffd35a'), r);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.box(glow('#ffb52e'), r * 0.5, 0.05, 0.05, [Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.45, 0], [0, 0, a]); }
  }, pos);
}

export function moon(k: Kit, pos: V3 = [0, 0, 0], r = 0.32): Group {
  return k.group(() => {
    k.ball(glow('#fff4c4'), r);
    for (const [x, y, rr] of [[0.1, 0.08, 0.07], [-0.12, -0.05, 0.05], [0.02, -0.14, 0.04]] as const) k.ball(glow('#e9dca6'), r * rr * 3, [r * x * 2, r * y * 2, r * 0.82]).scale.z = 0.3;
  }, pos);
}

export function cloud(k: Kit, pos: V3 = [0, 0, 0], s = 1, c = '#eef2f8'): Group {
  return k.group((g) => {
    for (const [x, y, r] of [[-0.35, 0, 0.26], [0, 0.1, 0.34], [0.35, 0, 0.26], [0.15, -0.08, 0.24], [-0.15, -0.08, 0.24]] as const) k.ball(c, r, [x, y, 0]);
    g.scale.setScalar(s);
  }, pos);
}

export function flower(k: Kit, pos: V3 = [0, 0, 0], petal = '#ff7aa8', s = 1): Group {
  return k.group((g) => {
    k.rod('#3d8b40', 0.02, 0.5, [0, 0.25, 0]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.ball(petal, 0.07, [Math.cos(a) * 0.09, 0.52 + Math.sin(a) * 0.09, 0]).scale.z = 0.5; }
    k.ball('#ffd35a', 0.06, [0, 0.52, 0.02]);
    g.scale.setScalar(s);
  }, pos);
}

/** A small bird facing +x. Returns the group; `wings` flap with rotation.x. */
export function bird(k: Kit, pos: V3 = [0, 0, 0], body = '#4caf50', s = 1): Group & { wings: Mesh[] } {
  const wings: Mesh[] = [];
  const g = k.group((gg) => {
    k.ball(body, 0.16, [0, 0, 0]).scale.set(1.3, 0.9, 0.9);
    k.ball(body, 0.11, [0.17, 0.09, 0]);
    k.cone('#f2a31b', 0.04, 0.12, [0.3, 0.08, 0], [0, 0, -Math.PI / 2]);
    for (const z of [-1, 1]) k.ball('#111', 0.02, [0.22, 0.12, z * 0.07]);
    k.box(body, 0.2, 0.03, 0.12, [-0.2, 0.03, 0], [0, 0, 0.35]);
    for (const z of [-1, 1]) { const w = k.box(body, 0.22, 0.03, 0.2, [-0.02, 0.06, z * 0.14]); wings.push(w); }
    gg.scale.setScalar(s);
  }, pos) as Group & { wings: Mesh[] };
  g.wings = wings; return g;
}

/** A country boat, long along x. */
export function boat(k: Kit, pos: V3 = [0, 0, 0], s = 1, hull = '#8a5a34'): Group {
  return k.group((g) => {
    k.shape(hull, [[-0.9, 0.25], [-0.6, 0], [0.6, 0], [0.9, 0.25], [0.6, 0.12], [-0.6, 0.12]], 0.5);
    k.mesh(new TorusGeometry(0.22, 0.03, 6, 16, Math.PI), mat('#c9a36a'), [0, 0.12, 0]).scale.z = 1.8;
    g.scale.setScalar(s);
  }, pos);
}

export function car(k: Kit, pos: V3 = [0, 0, 0], body = '#e5484d', s = 1): Group {
  return k.group((g) => {
    k.shape(body, [[-0.6, 0.15], [0.6, 0.15], [0.62, 0.36], [0.34, 0.42], [0.2, 0.64], [-0.3, 0.64], [-0.48, 0.42], [-0.62, 0.38]], 0.55);
    k.shape('#bfe6ff', [[-0.34, 0.43], [0.25, 0.43], [0.14, 0.58], [-0.25, 0.58]], 0.57);
    for (const x of [-0.36, 0.36]) k.rod('#1b1f29', 0.14, 0.6, [x, 0.14, 0], [Math.PI / 2, 0, 0]);
    g.scale.setScalar(s);
  }, pos);
}

export function umbrella(k: Kit, pos: V3 = [0, 0, 0], c = '#e5484d', s = 1): Group {
  return k.group((g) => {
    k.lathe(c, [[0, 0.5], [0.3, 0.42], [0.46, 0.3], [0.44, 0.3], [0.28, 0.4], [0, 0.48]]);
    k.rod('#333a48', 0.015, 0.62, [0, 0.2, 0]);
    k.ring('#333a48', 0.05, 0.012, [-0.05, -0.1, 0], [0, 0, 0], Math.PI);
    g.scale.setScalar(s);
  }, pos);
}

export function book(k: Kit, pos: V3 = [0, 0, 0], cover = '#3f7fd0', s = 1): Group {
  return k.group((g) => {
    k.box(cover, 0.5, 0.08, 0.66, [0, 0.04, 0]);
    k.box('#fbf6e8', 0.46, 0.06, 0.62, [0.02, 0.045, 0]);
    g.scale.setScalar(s);
  }, pos);
}

export function mango(k: Kit, pos: V3 = [0, 0, 0], s = 1): Group {
  return k.group((g) => {
    k.ball('#f4b223', 0.2).scale.set(0.85, 1.15, 0.8);
    k.ball('#8fbf3a', 0.12, [0.05, 0.1, 0.04]).scale.set(0.8, 1, 0.6);
    k.rod('#5b3b22', 0.012, 0.08, [0, 0.24, 0]);
    g.scale.setScalar(s);
  }, pos);
}

export function fish(k: Kit, pos: V3 = [0, 0, 0], c = '#9fb7c9', s = 1): Group {
  return k.group((g) => {
    k.ball(c, 0.2).scale.set(1.6, 0.8, 0.45);
    k.shape(c, [[-0.3, 0], [-0.5, 0.15], [-0.5, -0.15]], 0.05);
    k.ball('#111', 0.025, [0.22, 0.04, 0.08]);
    g.scale.setScalar(s);
  }, pos);
}

export function house(k: Kit, pos: V3 = [0, 0, 0], wall = '#e8d2a6', roof = '#b5523b', s = 1): Group {
  return k.group((g) => {
    k.box(wall, 1, 0.75, 0.8, [0, 0.375, 0]);
    k.shape(roof, [[-0.62, 0.72], [0.62, 0.72], [0, 1.15]], 0.9);
    k.box('#7a4b2c', 0.24, 0.42, 0.04, [0, 0.21, 0.41]);
    k.box('#9fd3f0', 0.2, 0.18, 0.04, [0.3, 0.45, 0.41]);
    g.scale.setScalar(s);
  }, pos);
}

/**
 * A four-legged animal facing +x, about 1 long. `kind` sets its look.
 * Returns the group with `head` and `tail` to animate.
 */
export function beast(k: Kit, kind: 'cat' | 'dog' | 'cow' | 'tiger' | 'elephant' | 'goat', pos: V3 = [0, 0, 0], s = 1): Group & { head: Group; tail: Group } {
  const look = {
    cat: { c: '#e2a35a', b: 0.5, h: 0.36, r: 0.19, leg: 0.05 },
    dog: { c: '#b07a4a', b: 0.6, h: 0.44, r: 0.2, leg: 0.06 },
    cow: { c: '#f2efe8', b: 0.95, h: 0.62, r: 0.26, leg: 0.08 },
    tiger: { c: '#f08a24', b: 0.9, h: 0.55, r: 0.25, leg: 0.08 },
    elephant: { c: '#8c8f98', b: 1.1, h: 0.85, r: 0.42, leg: 0.15 },
    goat: { c: '#efe7da', b: 0.6, h: 0.5, r: 0.17, leg: 0.045 },
  }[kind];
  let head!: Group, tail!: Group;
  const g = k.group((gg) => {
    const body = k.ball(look.c, look.b / 2); body.scale.set(1, 0.62, 0.6); body.position.y = look.h + 0.05;
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.rod(look.c, look.leg, look.h, [x * look.b * 0.32, look.h / 2, z * look.b * 0.16]);
    if (kind === 'tiger') for (let i = 0; i < 4; i++) k.box('#2a1d14', 0.05, look.b * 0.5, look.b * 0.62, [-0.25 + i * 0.16, look.h + 0.07, 0]);
    if (kind === 'cow') for (const [x, z] of [[-0.15, 0.2], [0.2, -0.2], [0.05, 0.22]] as const) k.ball('#2a2528', 0.13, [x, look.h + 0.1, z]).scale.set(1, 0.8, 0.4);
    head = k.group(() => {
      k.ball(look.c, look.r);
      if (kind === 'cat' || kind === 'tiger') for (const z of [-1, 1]) k.cone(look.c, 0.06, 0.12, [-0.02, look.r * 0.95, z * look.r * 0.55]);
      if (kind === 'dog') for (const z of [-1, 1]) k.ball('#6b4428', 0.09, [-0.03, 0.02, z * look.r * 0.95]).scale.set(0.6, 1.4, 0.5);
      if (kind === 'cow' || kind === 'goat') for (const z of [-1, 1]) k.cone('#d8c9a8', 0.035, 0.16, [0, look.r + 0.03, z * look.r * 0.5], [z * 0.3, 0, 0]);
      if (kind === 'cow') k.ball('#e9b7a6', 0.13, [look.r * 0.8, -0.07, 0]).scale.set(0.7, 0.8, 1);
      if (kind === 'goat') k.cone('#d9d0c0', 0.04, 0.14, [look.r * 0.4, -look.r - 0.05, 0], [Math.PI, 0, 0]);
      if (kind === 'elephant') {
        for (const z of [-1, 1]) k.ball(look.c, 0.3, [-0.1, 0.02, z * 0.34]).scale.set(0.3, 1, 0.9);
        k.tube(look.c, [[0.35, 0, 0], [0.5, -0.3, 0], [0.52, -0.6, 0], [0.62, -0.72, 0]], 0.08);
        for (const z of [-1, 1]) k.cone('#f3eee2', 0.035, 0.22, [0.37, -0.2, z * 0.12], [0, 0, -2.2]);
      }
      if (kind === 'tiger' || kind === 'cat' || kind === 'dog') k.ball('#2a1d14', 0.035, [look.r * 0.98, -0.02, 0]);
      for (const z of [-1, 1]) k.ball('#111', 0.03, [look.r * 0.78, look.r * 0.3, z * look.r * 0.45]);
    }, [look.b * 0.55, look.h + look.r * 1.1, 0]);
    tail = k.group(() => { k.taper(kind === 'tiger' ? '#2a1d14' : look.c, 0.012, 0.03, look.b * 0.5, [0, -look.b * 0.25, 0]); }, [-look.b * 0.48, look.h + 0.1, 0]);
    tail.rotation.z = 0.6;
    gg.scale.setScalar(s);
  }, pos) as Group & { head: Group; tail: Group };
  g.head = head; g.tail = tail; return g;
}

/** A big face seen from the front: lips that open and round, eyes, cheeks. */
export function face(k: Kit, pos: V3 = [0, 0, 0], skin = '#d39a6a', s = 1) {
  const lips: Mesh[] = [];
  let inside!: Mesh;
  const g = k.group((gg) => {
    k.ball(skin, 1).scale.set(0.9, 1.05, 0.55);
    const hair = k.ball('#231915', 1.02, [0, 0.12, -0.05]); hair.scale.set(0.92, 1.0, 0.56);
    k.ball(skin, 0.86, [0, -0.08, 0.06]).scale.set(0.86, 0.9, 0.55);
    for (const x of [-1, 1]) { k.ball('#ffffff', 0.13, [x * 0.3, 0.2, 0.46]).scale.z = 0.4; k.ball('#1b1620', 0.07, [x * 0.3, 0.2, 0.51]).scale.z = 0.4; k.box('#231915', 0.22, 0.04, 0.04, [x * 0.3, 0.4, 0.47]); }
    k.ball(skin, 0.09, [0, 0.0, 0.55]).scale.set(0.9, 1, 0.8);
    for (const x of [-1, 1]) k.ball('#f0a39a', 0.1, [x * 0.45, -0.12, 0.4]).scale.z = 0.3;
    inside = k.ball('#4a1520', 0.2, [0, -0.36, 0.44]); inside.scale.z = 0.3;
    lips.push(k.mesh(new TorusGeometry(0.2, 0.045, 8, 24), mat('#c4505c'), [0, -0.36, 0.47]));
    gg.scale.setScalar(s);
  }, pos);
  /** Mouth width and opening, each 0..1. */
  const mouth = (wide: number, open: number) => {
    const w = 0.7 + wide * 0.9, h = 0.15 + open * 1.3;
    lips[0]!.scale.set(w, h, 1); inside.scale.set(w * 0.95, h * 0.95, 0.3);
  };
  mouth(0.5, 0.3);
  return { g, mouth };
}

/** Rain: a swarm of drops falling inside a box. Call update(amount, t). */
export function rain(k: Kit, n: number, x0: number, x1: number, top: number, bottom = 0, z0 = -0.4, z1 = 0.4, c = '#8fc8ff') {
  const sw = k.swarm(c, n, 0.022, 'drop', { emissive: c, emissiveIntensity: 0.3 });
  const seed = Array.from({ length: n }, (_, i) => [((i * 0.6180339) % 1), ((i * 0.31415) % 1), ((i * 0.7548) % 1)] as const);
  return (amount: number, t: number) => {
    const show = Math.round(clamp(amount) * n);
    for (let i = 0; i < n; i++) {
      const [a, b, c2] = seed[i]!; const u = (t * 1.6 + b) % 1;
      sw.put(i, x0 + (x1 - x0) * a, top - (top - bottom) * u, z0 + (z1 - z0) * c2, i < show ? 1 : 0);
    }
    sw.done();
  };
}

/** A sky backdrop panel whose colour you can change. Kept out of framing. */
export function sky(k: Kit, w: number, h: number, pos: V3, c = '#9fd3f0') {
  const m = mat(c, { roughness: 1 });
  const p = k.plane(m, w, h, pos); k.nofit(p);
  return m;
}
