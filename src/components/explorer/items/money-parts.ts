/**
 * Shared props for the money world: coins, stylised notes, jars, stalls,
 * simple faces and vehicles. Notes are never copies of a real banknote: a
 * plain coloured card with a value, a round emblem and a border.
 */
import { InstancedMesh, CylinderGeometry, Matrix4, Quaternion, Vector3, Euler, Color, MeshBasicMaterial, TorusGeometry, Group } from 'three';
import { type Kit, type V3, mat, glass, clamp, num, TAU } from './kit';

export const GOLD = '#e2b23c', SILVER = '#c9ced8', COPPER = '#c98a4e';
export const tk = (v: number, d = 0) => `৳${num(v, d)}`;
/** Bangla digits with thousands commas: ১২,০০০ */
export const big = (v: number) => num(Math.round(v)).replace(/([০-৯])(?=([০-৯]{2})*[০-৯]{3}$)/g, '$1,'); // ১,০০,০০০: lakh grouping. \B does not work on Bangla digits.

/** A coin standing up, face to the viewer. */
export function coin(k: Kit, pos: V3 = [0, 0, 0], r = 0.2, c = GOLD, label = ''): Group {
  return k.group(() => {
    k.rod(mat(c, { metalness: 0.35, roughness: 0.32 }), r, r * 0.22, [0, 0, 0], [Math.PI / 2, 0, 0]);
    k.ring(mat(new Color(c).multiplyScalar(0.78), { metalness: 0.35, roughness: 0.4 }), r * 0.82, r * 0.06, [0, 0, r * 0.11], [0, 0, 0]);
    if (label) k.text(label, Math.max(0.22, r * 0.75), [0, 0, r * 0.2], '#4a3208', null);
  }, pos);
}

export type Pile = { mesh: InstancedMesh; put(i: number, x: number, y: number, z: number, s?: number, flat?: boolean): void; tint(i: number, c: string): void; done(): void };
/** Many coins drawn cheaply. Lying flat by default; flat=false stands one up facing the viewer. */
export function coins(k: Kit, n: number, r = 0.16, c = GOLD): Pile {
  const geo = new CylinderGeometry(r, r, r * 0.24, 22);
  const mesh = new InstancedMesh(geo, mat(c, { metalness: 0.35, roughness: 0.32 }), n); mesh.frustumCulled = false; k.at.add(mesh);
  const m = new Matrix4(), q = new Quaternion(), up = new Quaternion().setFromEuler(new Euler(Math.PI / 2, 0, 0)), v = new Vector3(), s = new Vector3();
  const api: Pile = {
    mesh,
    put(i, x, y, z, k2 = 1, flat = true) { m.compose(v.set(x, y, z), flat ? q : up, s.setScalar(Math.max(0.0001, k2))); mesh.setMatrixAt(i, m); },
    tint(i, col) { mesh.setColorAt(i, new Color(col)); if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; },
    done() { mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingBox(); mesh.computeBoundingSphere(); },
  };
  for (let i = 0; i < n; i++) api.put(i, 0, 0, 0, 0); api.done(); return api;
}

/** A stylised note: coloured card, pale panel with the value, round emblem. Faces the viewer; lay it flat with rot. */
export function note(k: Kit, text: string, pos: V3 = [0, 0, 0], c = '#5f9e6e', w = 0.9, h = 0.44, rot: V3 = [0, 0, 0]): Group & { set(t: string): void } {
  const g = k.group(() => {
    k.box(c, w, h, 0.02);
    k.disc(mat(new Color(c).multiplyScalar(0.7)), h * 0.3, [-w * 0.3, 0, 0.013], [0, 0, 0]);
  }, pos) as Group & { set(t: string): void };
  const keep = k.at; k.at = g;
  const t = k.tile(text, w * 0.5, h * 0.6, [w * 0.14, 0, 0.012], '#f4f1df', '#25331f', 0.01);
  k.at = keep; g.rotation.set(...rot); g.set = t.set; return g;
}

/** A glass jar with a lid. Inside floor is at y = 0.06, inside radius r * 0.88. */
export function jar(k: Kit, pos: V3 = [0, 0, 0], r = 0.42, h = 1.0, lid = '#c0563b'): Group {
  return k.group(() => {
    k.lathe(glass('#d7f0ff', 0.26), [[0, 0.02], [r, 0.02], [r * 1.02, h * 0.85], [r * 0.82, h * 0.95], [r * 0.82, h], [0, h]]);
    k.rod(lid, r * 0.86, 0.09, [0, h + 0.04, 0]);
  }, pos);
}

/** A market stall: counter top at y 0.8, posts and a striped awning. */
export function stall(k: Kit, pos: V3 = [0, 0, 0], w = 1.8, awn = '#e5484d', wood = '#9a6a3c'): Group {
  return k.group(() => {
    k.box(wood, w, 0.8, 0.7, [0, 0.4, 0]); k.box(new Color(wood).multiplyScalar(1.2).getStyle(), w + 0.08, 0.06, 0.78, [0, 0.82, 0]);
    for (const s of [-1, 1]) k.rod('#6b4a2a', 0.035, 1.6, [s * (w / 2 - 0.05), 1.6, -0.3]);
    const n = Math.max(3, Math.round(w / 0.3));
    for (let i = 0; i < n; i++) k.box(i % 2 ? '#f6efe0' : awn, w / n + 0.002, 0.06, 0.8, [-w / 2 + (i + 0.5) * w / n, 2.4, 0.05], [0.28, 0, 0]);
  }, pos);
}

export type Face = Group & { mood(v: number): void };
/** A cheap round head with a face that reacts, on a little body. About 0.9 tall. For crowds. */
export function face(k: Kit, pos: V3 = [0, 0, 0], shirt = '#3f8fd0', skin = '#c48d62', hair = '#2a1d18', s = 1): Face {
  const g = k.group(() => {
    k.lathe(shirt, [[0, 0], [0.2, 0], [0.19, 0.3], [0.13, 0.42], [0, 0.44]]);
    k.ball(skin, 0.2, [0, 0.6, 0]);
    k.mesh(new TorusGeometry(0.19, 0.05, 8, 20, Math.PI), hair, [0, 0.64, -0.02], [0, 0, 0]);
    for (const x of [-1, 1]) k.ball('#1a1620', 0.025, [x * 0.07, 0.63, 0.18]);
  }, pos) as Face;
  const keep = k.at; k.at = g;
  const ink = new MeshBasicMaterial({ color: '#5a1f22' });
  const smile = k.mesh(new TorusGeometry(0.065, 0.014, 6, 16, Math.PI), ink, [0, 0.56, 0.18], [0.2, 0, Math.PI]);
  const frown = k.mesh(new TorusGeometry(0.055, 0.014, 6, 16, Math.PI), ink, [0, 0.5, 0.18], [0.2, 0, 0]);
  k.at = keep;
  g.mood = (v) => { smile.visible = v > 0.1; frown.visible = v < -0.1; smile.scale.set(1, 0.5 + clamp(v) * 0.7, 1); frown.scale.set(1, 0.5 + clamp(-v) * 0.7, 1); };
  g.mood(0.5); g.scale.setScalar(s); return g;
}

/** A small lorry facing +x, about 1.6 long. */
export function lorry(k: Kit, pos: V3 = [0, 0, 0], c = '#3f8fd0', load = '#c99a5b'): Group & { wheels: Group[]; bed: Group } {
  const wheels: Group[] = []; let bed!: Group;
  const g = k.group(() => {
    k.box(c, 0.5, 0.5, 0.62, [0.55, 0.45, 0]); k.box('#bfe6ff', 0.04, 0.22, 0.5, [0.8, 0.55, 0]);
    k.box('#4a4f5c', 1.65, 0.1, 0.62, [0.0, 0.22, 0]);
    bed = k.group(() => { k.box(load, 1.0, 0.5, 0.6, [0, 0.25, 0]); }, [-0.28, 0.27, 0]);
    for (const x of [-0.5, 0.5]) for (const z of [-0.3, 0.3]) wheels.push(k.group(() => { k.rod('#1b1f29', 0.14, 0.1, [0, 0, 0], [Math.PI / 2, 0, 0]); k.box('#c6cede', 0.16, 0.035, 0.11); }, [x, 0.14, z]));
  }, pos) as Group & { wheels: Group[]; bed: Group };
  g.wheels = wheels; g.bed = bed; return g;
}

/** A cargo boat facing +x, deck at about y 0.35. */
export function boat(k: Kit, pos: V3 = [0, 0, 0], c = '#c0563b'): Group {
  return k.group(() => {
    k.shape(c, [[-0.9, 0.35], [1.0, 0.35], [0.75, 0], [-0.75, 0]], 0.7);
    k.box('#f2eee4', 0.4, 0.35, 0.5, [-0.55, 0.53, 0]); k.box('#bfe6ff', 0.3, 0.08, 0.52, [-0.55, 0.6, 0]);
  }, pos);
}

/** A phone standing up. Its screen is a tile: .screen.set('…'). */
export function phone(k: Kit, pos: V3 = [0, 0, 0], c = '#222a38', screen = '#e9f4ff', s = 1): Group & { screen: Group & { set(t: string): void } } {
  const g = k.group(() => { k.box(c, 0.62, 1.15, 0.07); k.box('#0d1118', 0.16, 0.02, 0.02, [0, 0.52, 0.04]); }, pos) as Group & { screen: Group & { set(t: string): void } };
  const keep = k.at; k.at = g; g.screen = k.tile('', 0.54, 0.92, [0, -0.02, 0.03], screen, '#18324a', 0.01); k.at = keep; g.scale.setScalar(s); return g;
}

/** A bank card standing up. */
export function card(k: Kit, pos: V3 = [0, 0, 0], c = '#2f6fb0', rot: V3 = [0, 0, 0]): Group {
  const g = k.group(() => {
    k.box(c, 0.86, 0.54, 0.02); k.box(mat('#e6c25a', { metalness: 0.4, roughness: 0.3 }), 0.14, 0.11, 0.01, [-0.24, 0.04, 0.012]);
    k.box('#ffffff', 0.5, 0.04, 0.01, [0.05, -0.14, 0.012]);
  }, pos); g.rotation.set(...rot); return g;
}

/** A bank building with columns, about 2 wide and 1.9 tall. */
export function bank(k: Kit, pos: V3 = [0, 0, 0], w = 2, c = '#e8e2d2'): Group {
  return k.group(() => {
    k.box('#cfc6b0', w + 0.2, 0.12, 1.2, [0, 0.06, 0]); k.box('#cfc6b0', w + 0.05, 0.1, 1.1, [0, 0.17, 0]);
    k.box(c, w - 0.2, 1.2, 0.8, [0, 0.82, -0.2]);
    const n = 4; for (let i = 0; i < n; i++) k.rod(c, 0.07, 1.25, [-w / 2 + 0.25 + i * (w - 0.5) / (n - 1), 0.84, 0.35]);
    k.box(c, w, 0.14, 1.0, [0, 1.53, 0]);
    k.shape(c, [[-w / 2 - 0.05, 0], [w / 2 + 0.05, 0], [0, 0.42]], 0.9, [0, 1.6, 0]);
    k.box('#6b4a2a', 0.36, 0.6, 0.04, [0, 0.52, 0.21]);
  }, pos);
}

/** A house with a pitched roof, door facing the viewer. */
export function house(k: Kit, pos: V3 = [0, 0, 0], c = '#f1d9a8', roof = '#b5513a', w = 0.9): Group {
  return k.group(() => {
    k.box(c, w, w * 0.75, w * 0.8, [0, w * 0.375, 0]);
    k.shape(roof, [[-w * 0.6, 0], [w * 0.6, 0], [0, w * 0.5]], w * 0.9, [0, w * 0.75, 0]);
    k.box('#7a5034', w * 0.22, w * 0.4, 0.02, [0, w * 0.2, w * 0.41]);
  }, pos);
}

/** A factory with a saw roof and a chimney. */
export function factory(k: Kit, pos: V3 = [0, 0, 0], c = '#b8c2d4', w = 1.6): Group {
  return k.group(() => {
    k.box(c, w, 0.8, 0.9, [0, 0.4, 0]);
    for (let i = 0; i < 3; i++) k.shape('#8b97ad', [[0, 0], [w / 3, 0], [w / 3, 0.3]], 0.9, [-w / 2 + i * w / 3, 0.8, 0]);
    k.rod('#8b6a5a', 0.09, 0.9, [w / 2 - 0.2, 1.25, -0.2]);
    for (let i = 0; i < 4; i++) k.box('#5a7aa8', 0.2, 0.2, 0.02, [-w / 2 + 0.3 + i * (w - 0.6) / 3, 0.45, 0.46]);
  }, pos);
}

/** A rice sack. */
export function sack(k: Kit, pos: V3 = [0, 0, 0], c = '#e6d3a3', s = 1): Group {
  const g = k.group(() => { k.lathe(c, [[0, 0], [0.24, 0.02], [0.27, 0.25], [0.22, 0.48], [0.1, 0.55], [0.13, 0.62], [0, 0.6]]); }, pos); g.scale.setScalar(s); return g;
}

/** A fish lying on its side, facing +x. */
export function fish(k: Kit, pos: V3 = [0, 0, 0], c = '#8fb7c9', s = 1): Group & { body: ReturnType<Kit['ball']> } {
  let body!: ReturnType<Kit['ball']>;
  const g = k.group(() => {
    body = k.ball(c, 0.2); body.scale.set(1.8, 0.8, 0.5);
    k.shape(c, [[-0.32, 0], [-0.52, 0.15], [-0.52, -0.15]], 0.05);
    k.ball('#1a1620', 0.03, [0.24, 0.04, 0.09]);
  }, pos) as Group & { body: ReturnType<Kit['ball']> };
  g.body = body; g.scale.setScalar(s); return g;
}

/** A thought bubble (three puffs and a cloud) to hang above a head; build what is wanted inside `inner`. */
export function bubble(k: Kit, pos: V3, inner: () => void, r = 0.42): Group {
  return k.group(() => {
    k.ball('#ffffff', 0.05, [-0.25, -r - 0.3, 0]); k.ball('#ffffff', 0.08, [-0.15, -r - 0.15, 0]);
    const c = k.ball(mat('#ffffff', { transparent: true, opacity: 0.85 }), r); c.scale.z = 0.35;
    k.group(inner, [0, 0, r * 0.4]);
  }, pos);
}

/** A tick or a cross mark, flat, facing the viewer. Returns both; show one. */
export function marks(k: Kit, pos: V3, s = 1): { yes: Group; no: Group } {
  const yes = k.group(() => { k.box('#3fbf6f', 0.12, 0.3, 0.06, [-0.1, 0, 0], [0, 0, 0.75]); k.box('#3fbf6f', 0.12, 0.55, 0.06, [0.12, 0.1, 0], [0, 0, -0.6]); }, pos);
  const no = k.group(() => { k.box('#e5484d', 0.12, 0.6, 0.06, [0, 0, 0], [0, 0, 0.78]); k.box('#e5484d', 0.12, 0.6, 0.06, [0, 0, 0], [0, 0, -0.78]); }, pos);
  yes.scale.setScalar(s); no.scale.setScalar(s); return { yes, no };
}

/** A two-pan balance. beam rotates about z; pans stay level. */
export function balance(k: Kit, pos: V3 = [0, 0, 0], arm = 0.9): Group & { tilt(a: number): void; left: Group; right: Group } {
  let beam!: Group; const pans: Group[] = [];
  const g = k.group(() => {
    k.rod('#6b4a2a', 0.5, 0.08, [0, 0.04, 0]); k.rod(mat('#b08a3e', { metalness: 0.4 }), 0.045, 1.4, [0, 0.74, 0]);
    beam = k.group(() => { k.box(mat('#b08a3e', { metalness: 0.4 }), arm * 2 + 0.1, 0.06, 0.06); }, [0, 1.45, 0]);
    for (const s of [-1, 1]) pans.push(k.group(() => {
      for (const a of [0, TAU / 3, (2 * TAU) / 3]) k.rod('#8a7a5a', 0.008, 0.6, [Math.cos(a) * 0.16, -0.3, Math.sin(a) * 0.16]);
      k.lathe(mat('#c9a24a', { metalness: 0.4, roughness: 0.4 }), [[0, -0.62], [0.36, -0.6], [0.4, -0.54], [0.38, -0.53], [0, -0.58]]);
    }, [s * arm, 1.45, 0]));
  }, pos) as Group & { tilt(a: number): void; left: Group; right: Group };
  g.left = pans[0]!; g.right = pans[1]!;
  g.tilt = (a) => { beam.rotation.z = a; pans.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(s * arm * Math.cos(a), 1.45 + s * arm * Math.sin(a), 0); }); };
  g.tilt(0); return g;
}

/** A simple tree. */
export function tree(k: Kit, pos: V3 = [0, 0, 0], s = 1, leaf = '#4f9a4a'): Group {
  const g = k.group(() => { k.taper('#7a5034', 0.05, 0.08, 0.6, [0, 0.3, 0]); k.ico(leaf, 0.34, [0, 0.8, 0], 1); }, pos); g.scale.setScalar(s); return g;
}

/** A bicycle facing +x, about 1.3 long and 0.9 tall. */
export function bicycle(k: Kit, pos: V3 = [0, 0, 0], c = '#e5484d', s = 1): Group {
  const g = k.group(() => {
    for (const x of [-0.42, 0.42]) { k.ring('#1b1f29', 0.3, 0.035, [x, 0.33, 0], [0, 0, 0]); k.rod('#c6cede', 0.03, 0.06, [x, 0.33, 0], [Math.PI / 2, 0, 0]); }
    k.rod(c, 0.03, 0.62, [-0.18, 0.5, 0], [0, 0, -1.0]); k.rod(c, 0.03, 0.5, [0.1, 0.6, 0], [0, 0, 1.45]); k.rod(c, 0.03, 0.5, [0.18, 0.45, 0], [0, 0, 0.85]);
    k.rod(c, 0.03, 0.45, [0.38, 0.55, 0], [0, 0, 0.25]); k.box('#2a2430', 0.2, 0.05, 0.1, [-0.1, 0.82, 0]); k.rod('#2a2430', 0.025, 0.4, [0.45, 0.8, 0], [Math.PI / 2, 0, 0]);
  }, pos); g.scale.setScalar(s); return g;
}

/** Many cheap people at once: two instanced swarms (bodies and heads), so a crowd of 20 costs two draw calls. */
export function crowd(k: Kit, n: number, s = 1): { put(i: number, x: number, z: number, on: boolean, shirt: string, y?: number): void; done(): void } {
  const body = k.swarm('#ffffff', n, 0.2 * s); body.mesh.scale.y = 1.4;
  const head = k.swarm('#c48d62', n, 0.17 * s);
  return {
    put(i, x, z, on, shirt, y = 0) { body.put(i, x, (y + 0.26 * s) / 1.4, z, on ? 1 : 0); body.tint(i, shirt); head.put(i, x, y + 0.62 * s, z, on ? 1 : 0); },
    done() { body.done(); head.done(); },
  };
}
