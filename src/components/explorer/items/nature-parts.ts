/**
 * Shared pieces for the nature world's dioramas: a slab of land, a heightfield
 * that can be reshaped every frame (rivers, deltas, floods), water, trees,
 * clouds, rain, village houses, boats, cows, a thermometer. Each scene still
 * has its own idea; these only save drawing the same tree eighty times.
 */
import { PlaneGeometry, BufferAttribute, Color, CylinderGeometry, DoubleSide, type Group, type Mesh, type MeshStandardMaterial, type BufferGeometry } from 'three';
import { type Kit, type V3, type Swarm, mat, glass, glow, clamp, TAU } from './kit';

export const COL = {
  grass: '#6aa84f', grass2: '#4d8a3a', soil: '#8b5a33', soilDark: '#5e3b22', water: '#2f8fd0', sea: '#1f78b8', sand: '#e3c98f',
  mud: '#7a5a3a', paddy: '#7cc24a', gold: '#e2b33c', tin: '#a9b3bd', wall: '#c79a63', leaf: '#3f8f3a', trunk: '#6b4428',
  cloud: '#f4f7fb', storm: '#4a5160', sun: '#ffd34d', red: '#e5484d', road: '#4b5060',
};

/** A repeatable 0..1 random number for item i, channel c. */
export const rnd = (i: number, c = 0) => { const s = Math.sin(i * 127.1 + c * 311.7 + 0.5) * 43758.5453; return s - Math.floor(s); };

/** See-through water. */
export const waterMat = (c = COL.water, opacity = 0.74) => mat(c, { transparent: true, opacity, roughness: 0.12, metalness: 0.05, depthWrite: false });

/** A slab of land whose top is at pos.y: a coloured top over soil sides. Returns the top material. */
export function slab(k: Kit, w: number, d: number, pos: V3 = [0, 0, 0], top = COL.grass, side = COL.soil, h = 0.3): MeshStandardMaterial {
  k.box(side, w, h, d, [pos[0], pos[1] - h / 2 - 0.03, pos[2]]);
  const m = mat(top); k.box(m, w + 0.02, 0.07, d + 0.02, [pos[0], pos[1] - 0.035, pos[2]]); return m;
}

export type Terrain = Mesh<PlaneGeometry, MeshStandardMaterial> & {
  /** Reshape: height of the ground at (x, z), and its colour (written into c). */
  shape(h: (x: number, z: number) => number, col: (x: number, z: number, y: number, c: Color) => void): void;
};
/** A heightfield that can be reshaped every frame. Centred on pos, lying flat. */
export function terrain(k: Kit, w: number, d: number, nx = 36, nz = 26, pos: V3 = [0, 0, 0]): Terrain {
  const g = new PlaneGeometry(w, d, nx, nz); g.rotateX(-Math.PI / 2);
  const n = g.attributes.position!.count, cols = new Float32Array(n * 3); g.setAttribute('color', new BufferAttribute(cols, 3));
  const m = k.mesh(g as BufferGeometry, mat('#ffffff', { vertexColors: true, flatShading: true, roughness: 0.9 }), pos) as unknown as Terrain;
  const c = new Color();
  m.shape = (h, col) => {
    const p = g.attributes.position!;
    for (let i = 0; i < n; i++) { const x = p.getX(i), z = p.getZ(i), y = h(x, z); p.setY(i, y); col(x, z, y, c); cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }
    p.needsUpdate = true; g.attributes.color!.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
  };
  return m;
}

export type Sea = Mesh<PlaneGeometry, MeshStandardMaterial> & { wave(t: number, amp: number, len?: number, speed?: number): void };
/** A sheet of water whose surface can roll. Top at pos.y. */
export function sea(k: Kit, w: number, d: number, pos: V3 = [0, 0, 0], c = COL.sea, opacity = 0.8, seg = 28): Sea {
  const g = new PlaneGeometry(w, d, seg, Math.max(2, Math.round(seg * d / w))); g.rotateX(-Math.PI / 2);
  const m = k.mesh(g as BufferGeometry, waterMat(c, opacity), pos) as unknown as Sea;
  const n = g.attributes.position!.count;
  m.wave = (t, amp, len = 0.9, speed = 1.6) => {
    const p = g.attributes.position!;
    for (let i = 0; i < n; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, amp * (Math.sin(x / len * TAU * 0.5 + t * speed) * 0.7 + Math.sin((x * 0.6 + z) / len * TAU * 0.4 - t * speed * 0.8) * 0.3)); }
    p.needsUpdate = true; g.computeVertexNormals();
  };
  m.wave(0, 0); return m;
}

type G<T = object> = Group & T;
/** A round leafy tree about 1 tall at s = 1. */
export function tree(k: Kit, pos: V3, s = 1, leaf = COL.leaf): G<{ leaves: MeshStandardMaterial }> {
  const lm = mat(leaf, { flatShading: true });
  const g = k.group(() => {
    k.taper(COL.trunk, 0.045, 0.075, 0.62, [0, 0.31, 0]);
    k.ico(lm, 0.33, [0, 0.8, 0], 1); k.ico(lm, 0.25, [0.22, 0.64, 0.05], 1); k.ico(lm, 0.23, [-0.21, 0.67, -0.04], 1);
  }, pos) as G<{ leaves: MeshStandardMaterial }>;
  g.scale.setScalar(s); g.leaves = lm; return g;
}
/** A coconut palm about 1.3 tall at s = 1. */
export function palm(k: Kit, pos: V3, s = 1, lean = 0.12, droop = -0.35): Group {
  const g = k.group(() => {
    k.tube('#8a6a4a', [[0, 0, 0], [lean * 0.3, 0.45, 0], [lean, 1.15, 0]], 0.04);
    k.group(() => {
      const leaf = mat('#3d9a45', { side: DoubleSide });
      for (let i = 0; i < 7; i++) k.group((h) => { h.rotation.set(0, i / 7 * TAU, droop); k.shape(leaf, [[0, 0], [0.22, 0.07], [0.46, 0.03], [0.6, -0.14], [0.42, -0.03], [0.18, -0.03]], 0.02); });
      for (let i = 0; i < 3; i++) k.ball('#6b4a24', 0.055, [Math.cos(i * 2.1) * 0.07, -0.06, Math.sin(i * 2.1) * 0.07]);
    }, [lean, 1.15, 0]);
  }, pos);
  g.scale.setScalar(s); return g;
}
/** A puffy cloud; .m is its material, to darken it. */
export function cloud(k: Kit, pos: V3, s = 1, c = COL.cloud): G<{ m: MeshStandardMaterial }> {
  const m = mat(c, { roughness: 0.95 });
  const g = k.group(() => {
    for (const [x, y, z, r] of [[0, 0, 0, 0.42], [0.42, -0.08, 0.05, 0.32], [-0.44, -0.1, 0, 0.3], [0.15, 0.2, -0.05, 0.3], [-0.18, 0.14, 0.08, 0.27]] as const) k.ball(m, r, [x, y, z]).scale.y = 0.78;
  }, pos) as G<{ m: MeshStandardMaterial }>;
  g.scale.setScalar(s); g.m = m; return g;
}
/** Falling rain over a box. Returns a function to call every frame. */
export function rain(k: Kit, n: number, x: [number, number], z: [number, number], top: number, bottom: number, c = '#a8d8ff', r = 0.016): (t: number, amount: number, wind?: number, speed?: number) => Swarm {
  const sw = k.swarm(c, n, r, 'drop', { transparent: true, opacity: 0.85 });
  return (t, amount, wind = 0, speed = 3.2) => {
    const H = top - bottom;
    for (let i = 0; i < n; i++) {
      const u = (t * speed / H + rnd(i, 1)) % 1, on = rnd(i, 3) < amount;
      sw.put(i, x[0] + rnd(i, 2) * (x[1] - x[0]) + wind * u, top - u * H, z[0] + rnd(i, 4) * (z[1] - z[0]), on ? 1 : 0);
    }
    sw.done(); return sw;
  };
}
/** A village house with a tin roof, about 0.9 wide at s = 1. */
export function house(k: Kit, pos: V3, s = 1, wall = COL.wall, roof = COL.tin, turn = 0): Group {
  const g = k.group(() => {
    k.box(wall, 0.9, 0.55, 0.7, [0, 0.275, 0]);
    k.shape(roof, [[-0.56, 0], [0.56, 0], [0, 0.36]], 0.84, [0, 0.54, 0]);
    k.box('#5a3a22', 0.2, 0.34, 0.03, [-0.15, 0.17, 0.36]); k.box('#26354a', 0.18, 0.15, 0.03, [0.22, 0.32, 0.36]);
  }, pos);
  g.scale.setScalar(s); g.rotation.y = turn; return g;
}
/** A country boat (নৌকা) with a bamboo canopy, about 1.6 long at s = 1, along x. */
export function boat(k: Kit, pos: V3, s = 1, hull = '#7a4a2a', canopy = true): Group {
  const g = k.group(() => {
    k.shape(hull, [[-0.8, 0.2], [-0.62, 0.03], [0, -0.03], [0.62, 0.03], [0.8, 0.2], [0.56, 0.11], [-0.56, 0.11]], 0.36);
    if (canopy) k.mesh(new CylinderGeometry(0.16, 0.16, 0.46, 14, 1, true, 0, Math.PI), mat('#c9a26a', { side: DoubleSide }), [0, 0.1, 0], [0, 0, Math.PI / 2]);
  }, pos);
  g.scale.setScalar(s); return g;
}
/** A cow, about 0.6 tall at s = 1, facing +x. */
export function cow(k: Kit, pos: V3, s = 1, c = '#efe7da', turn = 0): Group {
  const g = k.group(() => {
    k.box(c, 0.78, 0.36, 0.34, [0, 0.5, 0]); k.box(c, 0.26, 0.24, 0.22, [0.46, 0.6, 0]); k.box('#d9b5a0', 0.1, 0.12, 0.18, [0.6, 0.55, 0]);
    for (const [x, z] of [[-0.28, -0.12], [-0.28, 0.12], [0.28, -0.12], [0.28, 0.12]] as const) k.rod('#d8cfc0', 0.045, 0.34, [x, 0.17, z]);
    for (const z of [-0.09, 0.09]) k.cone('#e9dcc0', 0.025, 0.12, [0.44, 0.76, z], [z * 4, 0, 0]);
    k.rod('#c9bfae', 0.015, 0.3, [-0.42, 0.45, 0], [0, 0, 0.25]);
  }, pos);
  g.scale.setScalar(s); g.rotation.y = turn; return g;
}
/** A flying bird seen from the front, a simple V. */
export function bird(k: Kit, pos: V3, s = 1, c = '#2b2f3a'): Mesh {
  const m = k.shape(c, [[-0.18, 0.06], [-0.08, 0.04], [0, 0], [0.08, 0.04], [0.18, 0.06], [0.08, 0.015], [0, -0.025], [-0.08, 0.015]], 0.02, pos);
  m.scale.setScalar(s); return m;
}
/** A fish facing +x. */
export function fish(k: Kit, pos: V3, s = 1, c = '#c9d4de'): Group {
  const g = k.group(() => { k.ball(c, 0.15, [0, 0, 0]).scale.set(1.5, 0.75, 0.5); k.shape(c, [[-0.2, 0], [-0.36, 0.1], [-0.36, -0.1]], 0.03); k.ball('#1b1f29', 0.025, [0.15, 0.03, 0.06]); }, pos);
  g.scale.setScalar(s); return g;
}
/** A glowing sun. */
export function sun(k: Kit, pos: V3, r = 0.28, c = COL.sun): Group {
  return k.group(() => { k.ball(glow(c), r); k.ball(glow('#ffe9a0', 0.22), r * 1.45); }, pos);
}
/** A smooth hill. */
export function hill(k: Kit, pos: V3, r: number, h: number, c = COL.grass2): Mesh {
  return k.lathe(mat(c, { flatShading: true }), [[0, h], [r * 0.3, h * 0.9], [r * 0.62, h * 0.55], [r * 0.85, h * 0.18], [r, 0]], pos) as unknown as Mesh;
}
/** A thermometer standing on the floor: .set(0..1). */
export function thermo(k: Kit, pos: V3, h = 1.4, c = '#ff5a4e'): G<{ set(v: number): void }> {
  const g = k.group(() => {
    k.box('#e9eef6', 0.26, h + 0.2, 0.06, [0, h / 2 + 0.05, -0.05]);
    k.rod(glass('#ffffff', 0.35), 0.05, h, [0, h / 2 + 0.12, 0]); k.ball(c, 0.09, [0, 0.12, 0]);
    for (let i = 1; i < 6; i++) k.box('#5b6474', 0.08, 0.012, 0.01, [0.09, 0.12 + h * i / 6, 0]);
  }, pos) as G<{ set(v: number): void }>;
  const fill = k.rod(c, 0.032, 1, [pos[0], pos[1], pos[2]]);
  g.set = (v) => { const l = Math.max(0.02, clamp(v)) * (h - 0.1); fill.scale.y = l; fill.position.y = pos[1] + 0.12 + l / 2; };
  g.set(0.5); return g;
}
/** Clumps of paddy (or grass) on a field: cones that can grow and change colour. */
export function clumps(k: Kit, n: number, x: [number, number], z: [number, number], y = 0, c = COL.paddy, r = 0.04, grid = true): { sw: Swarm; m: MeshStandardMaterial; set(h: number, count?: number): void } {
  const sw = k.swarm(c, n, r, 'drop', { flatShading: true }); const m = sw.mesh.material as MeshStandardMaterial;
  const cols = Math.ceil(Math.sqrt(n * (x[1] - x[0]) / (z[1] - z[0]))), rows = Math.ceil(n / cols);
  const at = (i: number): [number, number] => grid
    ? [x[0] + ((i % cols) + 0.5) / cols * (x[1] - x[0]), z[0] + (Math.floor(i / cols) + 0.5) / rows * (z[1] - z[0])]
    : [x[0] + rnd(i, 7) * (x[1] - x[0]), z[0] + rnd(i, 8) * (z[1] - z[0])];
  const api = { sw, m, set(h: number, count = n) { for (let i = 0; i < n; i++) { const [px, pz] = at(i); sw.put(i, px, y + r * 1.6 * h, pz, i < count ? h : 0); } sw.done(); } };
  api.set(1); return api;
}
/** A tiny person for crowds: a body and a head, two meshes. About 0.5 tall at s = 1. */
export function pawn(k: Kit, pos: V3, s = 1, shirt = '#3f8fd0', skin = '#b98259'): Group {
  const g = k.group(() => { k.taper(shirt, 0.06, 0.12, 0.34, [0, 0.17, 0]); k.ball(skin, 0.085, [0, 0.42, 0]); }, pos);
  g.scale.setScalar(s); return g;
}
/** Wispy fog or haze made of soft balls; returns a setter for how thick it is (0..1). */
export function haze(k: Kit, n: number, x: [number, number], y: [number, number], z: [number, number], c = '#eef1f5', r = 0.42, max = 0.34): (t: number, f: number) => void {
  const sw = k.swarm(c, n, r, 'ball', { transparent: true, opacity: max, roughness: 1, depthWrite: false });
  const m = sw.mesh.material as MeshStandardMaterial;
  return (t, f) => {
    m.opacity = max * Math.min(1, f * 1.3);
    for (let i = 0; i < n; i++) sw.put(i, x[0] + rnd(i, 1) * (x[1] - x[0]) + Math.sin(t * 0.2 + i) * 0.1, y[0] + rnd(i, 2) * (y[1] - y[0]), z[0] + rnd(i, 3) * (z[1] - z[0]), f > 0.02 ? 0.8 + rnd(i, 4) * 0.6 : 0);
    sw.done();
  };
}
/** A clay pot (হাঁড়ি). */
export function pot(k: Kit, pos: V3, s = 1, c = '#b5643c'): Mesh {
  const m = k.lathe(c, [[0, 0], [0.12, 0.01], [0.2, 0.1], [0.19, 0.22], [0.1, 0.3], [0.11, 0.34], [0.09, 0.34]], pos) as unknown as Mesh;
  m.scale.setScalar(s); return m;
}
