/**
 * Shared parts for the life world: leaves, soil cut-aways, simple trees,
 * flowers, bees, birds, fish, water and a thermometer. Everything is a plain
 * teaching drawing; the licensed scans are loaded by the scenes themselves.
 */
import { InstancedMesh, BufferGeometry, BoxGeometry, CylinderGeometry, ConeGeometry, SphereGeometry, Matrix4, Quaternion, Vector3, Euler, Color, Group, Object3D, Mesh, MeshStandardMaterial } from 'three';
import { type Kit, type V3, mat, glass, glow, clamp, lerp, TAU } from './kit';

export const LEAF = '#3f9a4a', LEAF_D = '#2c7a38', LEAF_L = '#7cc56a', BARK = '#7a5232', BARK_D = '#5a3a22';
export const SOIL = '#7a5434', SOIL_D = '#57391f', WATER = '#3f9fd8', SKY = '#9fd3f2', SAND = '#e2cf9a', MUD = '#5e4a36';

/** A leaf outline, base at the origin and tip at (0, len). */
export const leafPts = (len = 1, hw = 0.3): [number, number][] => [
  [0, 0], [hw * 0.75, len * 0.2], [hw, len * 0.48], [hw * 0.62, len * 0.78], [0, len], [-hw * 0.62, len * 0.78], [-hw, len * 0.48], [-hw * 0.75, len * 0.2],
];
/** One flat leaf standing up, facing the viewer, base at pos. */
export function leaf(k: Kit, c: string | MeshStandardMaterial, len = 0.5, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], hw = 0.3) {
  return k.shape(c as MeshStandardMaterial, leafPts(len, len * hw), 0.025, pos, rot, true);
}

/** Many copies of one geometry, each with its own position, turn and stretch. */
export type Bunch = { mesh: InstancedMesh; put(i: number, x: number, y: number, z: number, sx?: number, sy?: number, sz?: number, rx?: number, ry?: number, rz?: number): void; tint(i: number, c: string | Color): void; done(): void };
export function bunch(k: Kit, geo: BufferGeometry, m: MeshStandardMaterial | string, n: number): Bunch {
  const mesh = new InstancedMesh(geo, typeof m === 'string' ? mat(m) : m, n); mesh.frustumCulled = false; k.at.add(mesh);
  const M = new Matrix4(), q = new Quaternion(), e = new Euler(), v = new Vector3(), s = new Vector3(), col = new Color();
  const api: Bunch = {
    mesh,
    put(i, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) { q.setFromEuler(e.set(rx, ry, rz)); M.compose(v.set(x, y, z), q, s.set(Math.max(1e-4, sx), Math.max(1e-4, sy), Math.max(1e-4, sz))); mesh.setMatrixAt(i, M); },
    tint(i, c) { mesh.setColorAt(i, col.set(c)); if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; },
    done() { mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingBox(); mesh.computeBoundingSphere(); },
  };
  for (let i = 0; i < n; i++) api.put(i, 0, 0, 0, 0); api.done(); return api;
}
/** A unit blade (1 tall, base at y=0) for grass, reeds and rice. */
export const bladeGeo = () => { const g = new ConeGeometry(0.03, 1, 4); g.translate(0, 0.5, 0); return g; };
/** A unit rod (1 tall, base at y=0). */
export const stickGeo = (r = 0.02, seg = 8) => { const g = new CylinderGeometry(r, r, 1, seg); g.translate(0, 0.5, 0); return g; };
export const hexGeo = (r = 0.1, h = 0.05) => { const g = new CylinderGeometry(r, r, h, 6); g.rotateX(Math.PI / 2); g.rotateZ(Math.PI / 6); return g; };
export const boxGeo = () => new BoxGeometry(1, 1, 1);
export const ballGeo = (seg = 12) => new SphereGeometry(1, seg, Math.max(6, seg - 4));

/** A cut-away block of soil whose top is at `top`, so roots drawn at z = depth/2 + 0.02 show in front. */
export function soil(k: Kit, w = 3.4, top = 1.3, depth = 0.7, c = SOIL) {
  const m = mat(c, { roughness: 0.95 });
  const b = k.box(m, w, top, depth, [0, top / 2, 0]);
  k.box(mat('#4f8a3c'), w + 0.02, 0.05, depth + 0.02, [0, top + 0.01, 0]);
  return { mesh: b, m, front: depth / 2 + 0.02 };
}

/** A flower pot whose rim is at height h. */
export function pot(k: Kit, pos: V3 = [0, 0, 0], h = 0.6, r = 0.42, c = '#c0663c') {
  return k.group(() => {
    k.lathe(c, [[0, 0], [r * 0.72, 0], [r, h * 0.92], [r * 1.08, h * 0.94], [r * 1.08, h], [r * 0.95, h], [0, h]]);
    k.disc(SOIL_D, r * 0.93, [0, h - 0.04, 0]);
  }, pos);
}

/** A round crown of leaves made of a few lumps. Returns the group. */
export function crown(k: Kit, c: string | MeshStandardMaterial, r = 0.8, pos: V3 = [0, 0, 0], lumps = 7, flat = 0.75) {
  const m = typeof c === 'string' ? mat(c, { flatShading: true, roughness: 0.85 }) : c;
  return k.group(() => {
    k.ico(m, r * 0.78, [0, 0, 0], 1).scale.y = flat;
    for (let i = 0; i < lumps; i++) {
      const a = i / lumps * TAU + 0.4, y = (i % 2 ? 0.18 : -0.08) * r;
      k.ico(m, r * (0.42 + (i % 3) * 0.06), [Math.cos(a) * r * 0.62, y, Math.sin(a) * r * 0.5], 1).scale.y = flat;
    }
  }, pos);
}
/** A plain broadleaf tree, base at pos, about h tall. */
export function tree(k: Kit, pos: V3 = [0, 0, 0], h = 2.2, leafC: string | MeshStandardMaterial = LEAF, barkC = BARK) {
  const g = k.group(() => {
    k.taper(barkC, 0.07 * h / 2, 0.11 * h / 2, h * 0.6, [0, h * 0.3, 0]);
    for (const s of [-1, 1]) k.rod(barkC, 0.035 * h / 2, h * 0.3, [s * h * 0.1, h * 0.62, 0], [0, 0, -s * 0.7]);
  }, pos);
  const c = k.group(() => { crown(k, leafC, h * 0.36, [0, 0, 0]); }, [pos[0], pos[1] + h * 0.74, pos[2]]);
  return { trunk: g, crown: c };
}

/** A five-petalled flower facing up the y axis, centre at the origin of the group. */
export function flower(k: Kit, pos: V3 = [0, 0, 0], petal = '#f2c230', centre = '#8a4b14', r = 0.22, n = 5) {
  return k.group(() => {
    for (let i = 0; i < n; i++) k.group((g) => { g.rotation.y = i / n * TAU; k.shape(petal, leafPts(r, r * 0.5), 0.02, [0, 0, 0], [-1.25, 0, 0], true); });
    k.ball(centre, r * 0.28, [0, 0.02, 0]).scale.y = 0.6;
  }, pos);
}

/** A honeybee, about 0.3 long, facing +x. Wings in g.userData.wings. */
export function bee(k: Kit, pos: V3 = [0, 0, 0], s = 1) {
  const wings: Object3D[] = [];
  const g = k.group(() => {
    k.ball('#e0a526', 0.09, [0, 0, 0]).scale.set(1.5, 1, 1);
    for (const x of [-0.05, 0.03]) k.rod('#2a1d12', 0.092, 0.035, [x, 0, 0], [0, 0, Math.PI / 2]);
    k.ball('#3a2a18', 0.07, [0.13, 0.01, 0]);
    k.ball('#1b1b22', 0.05, [0.2, 0.02, 0]);
    for (const z of [-1, 1]) { k.ball('#111', 0.018, [0.235, 0.04, z * 0.03]); k.rod('#1b1b22', 0.006, 0.08, [0.23, 0.08, z * 0.025], [0, 0, -0.5]); }
    for (const z of [-1, 1]) { const w = k.group(() => { k.mesh(new SphereGeometry(0.09, 12, 8), glass('#e9f6ff', 0.55), [0, 0.0, z * 0.08]).scale.set(1, 0.12, 0.55); }, [0.08, 0.07, 0]); wings.push(w); }
  }, pos);
  g.scale.setScalar(s); g.userData.wings = wings; return g;
}
export const flap = (g: Group, t: number, speed = 40) => (g.userData.wings as Object3D[]).forEach((w, i) => { w.rotation.x = (i ? 1 : -1) * Math.sin(t * speed) * 0.6; });

/** A small songbird, about 0.5 long, facing +x. */
export function bird(k: Kit, pos: V3 = [0, 0, 0], body = '#6b5a48', belly = '#e8dcc6', beak = '#e0a526', s = 1) {
  const g = k.group(() => {
    k.ball(body, 0.16, [0, 0.16, 0]).scale.set(1.35, 0.95, 0.9);
    k.ball(belly, 0.13, [0.04, 0.11, 0]).scale.set(1.2, 0.8, 0.85);
    k.ball(body, 0.1, [0.2, 0.28, 0]);
    k.cone(beak, 0.035, 0.12, [0.33, 0.27, 0], [0, 0, -Math.PI / 2]);
    for (const z of [-1, 1]) k.ball('#111', 0.018, [0.26, 0.31, z * 0.07]);
    k.shape(body, [[0, 0], [-0.32, 0.12], [-0.34, 0.02]], 0.05, [-0.15, 0.16, 0]);
    for (const z of [-1, 1]) k.rod('#7a5a3a', 0.012, 0.12, [0.02, 0.04, z * 0.05]);
  }, pos);
  g.scale.setScalar(s); return g;
}

/** A fish about `len` long facing +x. */
export function fish(k: Kit, pos: V3 = [0, 0, 0], len = 0.8, c = '#c9d3dc', back = '#6f8291') {
  return k.group(() => {
    k.ball(c, len * 0.5, [0, 0, 0]).scale.set(1, 0.36, 0.16);
    k.ball(back, len * 0.42, [0, len * 0.06, 0]).scale.set(1, 0.22, 0.13);
    k.shape(back, [[0, 0], [-len * 0.3, len * 0.22], [-len * 0.3, -len * 0.22]], 0.02, [-len * 0.42, 0, 0]);
    k.shape(back, [[0, 0], [len * 0.16, 0], [len * 0.02, len * 0.14]], 0.02, [-len * 0.06, len * 0.15, 0]);
    for (const z of [-1, 1]) k.ball('#14161c', len * 0.035, [len * 0.38, len * 0.04, z * len * 0.07]);
  }, pos);
}

/** Hair, ears, eyes and brows for a big head of radius r at pos, looking a little to the right. */
export function face(k: Kit, pos: V3, r: number) {
  return k.group(() => {
    const hair = k.ball('#1f1a1c', r * 1.04, [-r * 0.06, r * 0.28, -r * 0.16]); hair.scale.set(1, 0.98, 0.92);
    for (const x of [-0.12, 0.56]) {
      k.ball('#ffffff', r * 0.13, [x * r, r * 0.16, r * (x > 0.3 ? 0.76 : 0.89)]).scale.set(1, 1.1, 0.5);
      k.ball('#1a1a22', r * 0.075, [(x + 0.03) * r, r * 0.15, r * (x > 0.3 ? 0.83 : 0.96)]).scale.set(1, 1.1, 0.5);
      k.box('#1f1a1c', r * 0.26, r * 0.045, r * 0.05, [x * r, r * 0.38, r * (x > 0.3 ? 0.76 : 0.88)]);
    }
  }, pos);
}

/** A sun that glows. It counts for the framing, so it never hangs half out of the picture. */
export function sun(k: Kit, pos: V3 = [0, 3, -1], r = 0.35) {
  const g = k.group(() => {
    k.ball(glow('#ffd54a'), r);
    k.ball(glow('#ffe9a0', 0.35), r * 1.45);
  }, pos);
  return g;
}
/** A soft cloud. */
export function cloud(k: Kit, pos: V3 = [0, 3, -1], s = 1, c = '#f4f7fb') {
  const g = k.group(() => { for (const [x, y, r] of [[0, 0, 0.32], [0.32, -0.05, 0.24], [-0.32, -0.06, 0.24], [0.14, 0.14, 0.24]] as const) k.ball(c, r, [x, y, 0]).scale.z = 0.6; }, pos);
  g.scale.setScalar(s); return g;
}

/** A thermometer standing up; set(0..1) fills it. */
export function thermo(k: Kit, pos: V3 = [0, 0, 0], h = 1.4) {
  const g = k.group(() => {
    k.rod(glass('#e8f4ff', 0.35), 0.07, h, [0, h / 2 + 0.12, 0]);
    k.ball('#e5484d', 0.12, [0, 0.12, 0]);
  }, pos) as Group & { set(v: number): void };
  const fill = k.mesh(new CylinderGeometry(0.04, 0.04, 1, 12), '#e5484d'); g.add(fill);
  g.set = (v: number) => { const l = Math.max(0.02, clamp(v)) * (h - 0.1); fill.scale.y = l; fill.position.set(0, 0.15 + l / 2, 0); };
  g.set(0.5); return g;
}

/** A row of water: a translucent block whose top is at `top`. Returns the body and the surface. */
export function water(k: Kit, w: number, top: number, d: number, pos: V3 = [0, 0, 0], c = WATER, opacity = 0.45) {
  const body = k.box(mat(c, { transparent: true, opacity, roughness: 0.15, depthWrite: false }), w, 1, d, [pos[0], pos[1] + top / 2, pos[2]]);
  body.scale.y = top;
  const surf = k.box(mat('#bfe6fb', { transparent: true, opacity: 0.55, roughness: 0.05, depthWrite: false }), w, 0.02, d, [pos[0], pos[1] + top, pos[2]]);
  const set = (h: number) => { const v = Math.max(0.001, h); body.scale.y = v; body.position.y = pos[1] + v / 2; surf.position.y = pos[1] + v; };
  return { body, surf, set };
}

/**
 * Turn shadows off on a loaded licensed model. Heavy scans cost their
 * triangles twice when they also draw into the shadow map; call this from
 * update() since the stage re-enables shadows whenever an asset lands.
 */
export function noShadow(g: Object3D) { g.traverse((o) => { const m = o as Mesh; if (m.isMesh) { m.castShadow = false; } }); }

/** A licensed model kept out of the framing, with an invisible box standing in for it. */
export function heldModel(k: Kit, key: string, size: number, pos: V3, turn: number, box: V3, boxAt: V3) {
  const m = k.nofit(k.model(key, size, pos, turn));
  const hold = k.box(new MeshStandardMaterial({ visible: false }) as MeshStandardMaterial, box[0], box[1], box[2], boxAt);
  return { m, hold };
}

/** Rain: a swarm of drops falling inside a box. call(t, amount). */
export function rain(k: Kit, n = 60, w = 3.2, top = 3, bottom = 0, d = 1, c = '#9fd3f2') {
  const s = k.swarm(c, n, 0.022, 'drop', { transparent: true, opacity: 0.8 });
  k.nofit(s.mesh);
  return (t: number, amount: number) => {
    for (let i = 0; i < n; i++) {
      const on = i / n < amount, u = (t * 1.6 + i * 0.618) % 1;
      s.put(i, ((i * 0.37) % 1 - 0.5) * w, lerp(top, bottom, u), ((i * 0.71) % 1 - 0.5) * d, on ? 1 : 0);
    }
    s.done();
  };
}
