/** Shared pieces for the food world's scenes: dishes, pots, flames, steam, germs. */
import { InstancedMesh, SphereGeometry, ConeGeometry, Matrix4, Quaternion, Vector3, Euler, Color, type Group, type Mesh } from 'three';
import { type Kit, type V3, type Swarm, mat, glass, glow, clamp, lerp, TAU } from './kit';

export const COL = {
  table: '#9a6a40', tableDark: '#7a4f2c', cloth: '#e9dcc4', steel: '#c9d0da', rice: '#f7f4ea', dal: '#e8b43a',
  clay: '#b4683e', clayDark: '#8c4c2a', oil: '#e8c547', leaf: '#4f9a3a', leafDark: '#2f6e2a', soil: '#6b4a2e', water: '#2f8fd8',
  germ: '#63d16b', sugar: '#fbfaf5', milk: '#f6f3ec', turmeric: '#f0b324', chilli: '#d8312a',
};

/** A wooden table top whose upper face is at y = 0. */
export function table(k: Kit, w = 3.6, d = 1.6, col = COL.table) {
  return k.box(col, w, 0.14, d, [0, -0.07, 0]);
}
/** A flat dinner plate lying on y. */
export function plate(k: Kit, r = 0.6, pos: V3 = [0, 0, 0], col = '#f4f6fa') {
  return k.lathe(col, [[0, 0.005], [r * 0.66, 0.005], [r * 0.72, 0.03], [r, 0.075], [r * 0.97, 0.09], [r * 0.7, 0.045], [0, 0.045]], pos);
}
/** An open bowl. `fill` is a disc whose height .at(v) moves between bottom and rim. */
export function bowl(k: Kit, r = 0.42, h = 0.3, pos: V3 = [0, 0, 0], col = '#f2f2ee', fillCol: string | null = null) {
  const g = k.group(() => {
    k.lathe(col, [[0, 0], [r * 0.5, 0], [r * 0.56, 0.02], [r * 0.86, h * 0.45], [r, h], [r * 0.95, h], [r * 0.82, h * 0.46], [r * 0.48, 0.05], [0, 0.05]]);
  }, pos) as Group & { fill: Mesh | null; at(v: number): void };
  g.fill = null;
  if (fillCol) {
    const keep = k.at; k.at = g;
    g.fill = k.disc(fillCol, r * 0.9, [0, h * 0.8, 0]);
    k.at = keep;
  }
  g.at = (v) => { if (!g.fill) return; const y = lerp(0.07, h * 0.95, clamp(v)); g.fill.position.y = y; const rr = lerp(r * 0.5, r * 0.96, clamp(y / h)); g.fill.scale.setScalar(rr / (r * 0.9)); g.fill.visible = v > 0.01; };
  return g;
}
/** A cooking pot (open top) with a liquid that can rise and change colour. */
export function pot(k: Kit, r = 0.55, h = 0.6, pos: V3 = [0, 0, 0], col = '#9aa4b2', liquid = COL.water) {
  const liq = mat(liquid, { roughness: 0.25 });
  const g = k.group(() => {
    k.lathe(col, [[0, 0], [r, 0], [r * 1.02, 0.04], [r * 1.02, h], [r * 1.07, h + 0.02], [r * 1.07, h + 0.05], [r * 0.97, h + 0.05], [r * 0.97, 0.05], [0, 0.05]], [0, 0, 0], { metalness: 0.35, roughness: 0.35 });
    for (const s of [-1, 1]) k.box('#3a3f4a', 0.18, 0.06, 0.1, [s * (r + 0.1), h * 0.82, 0]);
  }, pos) as Group & { liquid: Mesh; liq: ReturnType<typeof mat>; level(v: number): void };
  const keep = k.at; k.at = g;
  g.liquid = k.rod(liq, r * 0.95, 1, [0, 0.5, 0]);
  k.at = keep; g.liq = liq;
  g.level = (v) => { const hh = Math.max(0.01, clamp(v) * (h - 0.06)); g.liquid.scale.y = hh; g.liquid.position.y = 0.05 + hh / 2; g.liquid.visible = v > 0.01; };
  g.level(0.7);
  return g;
}
/** A gas burner. set(heat 0..1, t) sizes and flickers the flames. */
export function burner(k: Kit, pos: V3 = [0, 0, 0], r = 0.4) {
  const fl: Mesh[] = [];
  const g = k.group(() => {
    k.taper('#2b2f38', r * 1.15, r * 1.25, 0.16, [0, 0.08, 0]);
    k.ring(metal2(), r * 0.75, 0.03, [0, 0.17, 0]);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; fl.push(k.cone(glow(i % 2 ? '#ff9a2e' : '#4fb2ff', 0.9), 0.05, 0.2, [Math.cos(a) * r * 0.62, 0.27, Math.sin(a) * r * 0.62])); }
  }, pos) as Group & { set(heat: number, t: number): void; top: number };
  g.top = 0.2;
  g.set = (heat, t) => fl.forEach((f, i) => { const s = heat < 0.02 ? 0.001 : (0.4 + heat * 1.3) * (0.85 + 0.15 * Math.sin(t * 17 + i * 2.1)); f.scale.set(Math.min(1.4, 0.7 + heat), s, Math.min(1.4, 0.7 + heat)); f.position.y = 0.17 + 0.1 * s; });
  g.set(0.5, 0);
  return g;
}
function metal2() { return mat('#9aa3b1', { metalness: 0.6, roughness: 0.35 }); }

/** Rising puffs of steam or smoke. update(t, amount, x, y, z, spread, height). */
export function steam(k: Kit, n = 18, col = '#f4f8fb', r = 0.09, opacity = 0.55) {
  const s = k.swarm(col, n, r, 'ball', { transparent: true, opacity, depthWrite: false, roughness: 1, emissive: col, emissiveIntensity: 0.55 });
  return {
    swarm: s,
    update(t: number, amount: number, x: number, y: number, z: number, spread = 0.3, height = 1) {
      for (let i = 0; i < n; i++) {
        const u = (t * 0.45 + i / n) % 1, a = i * 2.39;
        const live = i / n < amount;
        s.put(i, x + Math.cos(a) * spread * (0.4 + u) + Math.sin(t * 1.3 + i) * 0.05, y + u * height, z + Math.sin(a) * spread * 0.5, live ? (0.5 + u * 0.9) * Math.sin(Math.PI * u) * 1.3 : 0);
      }
      s.done();
    },
  };
}

/** Germs: green blobs that jiggle inside a box. update(t, count 0..n, centre, size). */
export function germs(k: Kit, n = 30, col = COL.germ, r = 0.05) {
  const s = k.swarm(col, n, r, 'ball', { emissive: col, emissiveIntensity: 0.35, roughness: 0.5 });
  return {
    swarm: s,
    update(t: number, count: number, c: V3, size: V3, scale = 1) {
      for (let i = 0; i < n; i++) {
        const fx = Math.sin(i * 12.99) * 0.5, fy = Math.sin(i * 7.31 + 1) * 0.5, fz = Math.sin(i * 4.17 + 2) * 0.5;
        const on = i < count ? 1 : clamp(count - i + 1) ;
        s.put(i, c[0] + fx * size[0] + Math.sin(t * 2 + i) * 0.02, c[1] + fy * size[1] + Math.cos(t * 2.3 + i) * 0.02, c[2] + fz * size[2], on * scale * (0.8 + 0.3 * Math.sin(t * 3 + i)));
      }
      s.done();
    },
  };
}

/** A drinking glass with water. set(level 0..1). */
export function cup(k: Kit, pos: V3 = [0, 0, 0], h = 0.6, r = 0.2, liquid = COL.water) {
  const water = mat(liquid, { transparent: true, opacity: 0.75, roughness: 0.15 });
  const g = k.group(() => {
    k.lathe(glass('#d6ecf8', 0.22), [[0, 0], [r * 0.85, 0], [r, h], [r * 0.95, h], [r * 0.8, 0.03], [0, 0.03]]);
  }, pos) as Group & { water: Mesh; set(v: number): void };
  const keep = k.at; k.at = g;
  g.water = k.taper(water, r * 0.92, r * 0.8, 1, [0, 0.5, 0]);
  k.at = keep;
  g.set = (v) => { const hh = Math.max(0.005, clamp(v) * (h - 0.06)); g.water.scale.set(lerp(0.88, 1, clamp(v)), hh, lerp(0.88, 1, clamp(v))); g.water.position.y = 0.03 + hh / 2; g.water.visible = v > 0.01; };
  g.set(0.8);
  return g;
}

/** A standing thermometer. set(v 0..1) fills the red column. */
export function thermometer(k: Kit, pos: V3 = [0, 0, 0], h = 1.6, col = '#e5484d') {
  const g = k.group(() => {
    k.box('#f4f1e8', 0.26, h + 0.2, 0.06, [0, h / 2 + 0.05, -0.04]);
    k.rod(glass('#e8f4fb', 0.5), 0.045, h, [0, h / 2 + 0.12, 0]);
    k.ball(col, 0.09, [0, 0.1, 0]);
    for (let i = 0; i <= 10; i++) k.box('#5a5f6a', i % 5 ? 0.06 : 0.1, 0.012, 0.01, [0.09, 0.2 + i * (h - 0.2) / 10, 0]);
  }, pos) as Group & { set(v: number): void; col: Mesh };
  const keep = k.at; k.at = g;
  g.col = k.rod(col, 0.03, 1, [0, 0, 0.005]);
  k.at = keep;
  g.set = (v) => { const L = 0.1 + clamp(v) * (h - 0.1); g.col.scale.y = L; g.col.position.y = 0.12 + L / 2; };
  g.set(0.3);
  return g;
}

/** A clock face standing up. set(hours) turns the hands (12-hour). */
export function clock(k: Kit, pos: V3 = [0, 0, 0], r = 0.4) {
  const g = k.group(() => {
    k.rod('#f7f3ea', r, 0.06, [0, 0, 0], [Math.PI / 2, 0, 0]);
    k.ring('#3a3f4a', r, 0.035, [0, 0, 0], [0, 0, 0]);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.box('#3a3f4a', 0.03, i % 3 ? 0.05 : 0.09, 0.01, [Math.sin(a) * r * 0.82, Math.cos(a) * r * 0.82, 0.035], [0, 0, -a]); }
    k.ball('#3a3f4a', 0.03, [0, 0, 0.04]);
  }, pos) as Group & { set(h: number): void };
  const keep = k.at; k.at = g;
  const hr = k.group(() => k.box('#1d2433', 0.04, r * 0.5, 0.01, [0, r * 0.25, 0])); hr.position.z = 0.04;
  const mn = k.group(() => k.box('#1d2433', 0.025, r * 0.75, 0.01, [0, r * 0.37, 0])); mn.position.z = 0.05;
  k.at = keep;
  g.set = (h) => { hr.rotation.z = -(h % 12) / 12 * TAU; mn.rotation.z = -(h % 1) * TAU; };
  g.set(10);
  return g;
}

/** A sun disc with a glow ring. */
export function sun(k: Kit, pos: V3 = [0, 0, 0], r = 0.3) {
  return k.group(() => { k.ball(glow('#ffd34d'), r); k.annulus('#ffe9a3', r * 1.15, r * 1.4); }, pos);
}

/** A house fly, about 0.2 long, facing +x. */
export function fly(k: Kit, pos: V3 = [0, 0, 0], s = 1) {
  const g = k.group(() => {
    k.ball('#1f2228', 0.05, [0, 0, 0]).scale.set(1.5, 0.9, 0.9);
    k.ball('#2c2f36', 0.035, [0.07, 0.005, 0]);
    k.ball('#a3342c', 0.018, [0.09, 0.02, 0.02]); k.ball('#a3342c', 0.018, [0.09, 0.02, -0.02]);
    for (const z of [-1, 1]) k.ball(glass('#e6f0ff', 0.55), 0.05, [-0.02, 0.04, z * 0.05]).scale.set(1.3, 0.2, 0.7);
  }, pos);
  g.scale.setScalar(s);
  return g;
}

/** A simple leaf shape lying in the xy plane, pointing up from its base. */
export function leaf(k: Kit, col: string, len = 0.4, w = 0.18, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0]) {
  return k.shape(col, [[0, 0], [w * 0.5, len * 0.3], [w * 0.4, len * 0.7], [0, len], [-w * 0.4, len * 0.7], [-w * 0.5, len * 0.3]], 0.02, pos, rot, true);
}

/**
 * Many small fish drawn cheaply: an ellipsoid body and a tail, both instanced.
 * put(i, x, y, z, heading, scale), then done().
 */
export function school(k: Kit, n: number, col = '#9fb4c8') {
  const body = new SphereGeometry(0.1, 12, 8); body.scale(1.6, 0.7, 0.5);
  const tail = new ConeGeometry(0.07, 0.12, 8); tail.rotateZ(Math.PI / 2); tail.scale(1, 1, 0.3); tail.translate(-0.2, 0, 0);
  const m = mat(col, { metalness: 0.3, roughness: 0.4 });
  const a = new InstancedMesh(body, m, n), b = new InstancedMesh(tail, m, n);
  a.frustumCulled = b.frustumCulled = false; k.at.add(a); k.at.add(b);
  const M = new Matrix4(), q = new Quaternion(), v = new Vector3(), s = new Vector3(), e = new Euler();
  const api = {
    put(i: number, x: number, y: number, z: number, head = 0, sc = 1) {
      q.setFromEuler(e.set(0, head, 0)); M.compose(v.set(x, y, z), q, s.setScalar(Math.max(0.0001, sc))); a.setMatrixAt(i, M); b.setMatrixAt(i, M);
    },
    done() { a.instanceMatrix.needsUpdate = b.instanceMatrix.needsUpdate = true; a.computeBoundingBox(); b.computeBoundingBox(); a.computeBoundingSphere(); b.computeBoundingSphere(); },
  };
  for (let i = 0; i < n; i++) api.put(i, 0, 0, 0, 0, 0);
  return api;
}

/** Many grains (rice, seeds, crystals): an instanced ellipsoid. put(i, x, y, z, scale, turn). */
export function grains(k: Kit, n: number, col: string, len = 0.06, w = 0.025, o: Record<string, unknown> = {}) {
  const g = new SphereGeometry(1, 10, 6); g.scale(len, w, w);
  const mesh = new InstancedMesh(g, mat(col, o), n); mesh.frustumCulled = false; k.at.add(mesh);
  const M = new Matrix4(), q = new Quaternion(), v = new Vector3(), s = new Vector3(), e = new Euler();
  const api = {
    mesh,
    put(i: number, x: number, y: number, z: number, sc = 1, turn = 0, sx = 1) {
      q.setFromEuler(e.set(turn * 0.7, turn, turn * 0.3)); M.compose(v.set(x, y, z), q, s.set(Math.max(0.0001, sc * sx), Math.max(0.0001, sc), Math.max(0.0001, sc))); mesh.setMatrixAt(i, M);
    },
    tint(i: number, c: string | Color) { mesh.setColorAt(i, new Color(c)); if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; },
    done() { mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingBox(); mesh.computeBoundingSphere(); },
  };
  for (let i = 0; i < n; i++) api.put(i, 0, 0, 0, 0);
  return api;
}

/** Spread n points evenly over a disc of radius r (sunflower pattern). */
export function discPt(i: number, n: number, r: number): [number, number] {
  const a = i * 2.39996, d = Math.sqrt((i + 0.5) / n) * r; return [Math.cos(a) * d, Math.sin(a) * d];
}
/** Spread a swarm over a heap: sunflower disc, higher in the middle. */
export function heap(s: Swarm, n: number, count: number, c: V3, r: number, h: number, size = 1) {
  for (let i = 0; i < n; i++) {
    const [x, z] = discPt(i, n, r), y = c[1] + h * (1 - (x * x + z * z) / (r * r)) * ((i % 3) / 3 + 0.5) * 0.8;
    s.put(i, c[0] + x, y, c[2] + z, i < count ? size : 0);
  }
  s.done();
}
export { clamp, lerp, TAU };
