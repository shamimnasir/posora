/** Shared parts for the chemistry scenes: atoms, molecules, glassware, flames, bubbles. */
import { CylinderGeometry, Group, Mesh, Vector3, Quaternion, MeshStandardMaterial, MeshBasicMaterial } from 'three';
import { type Kit, type V3, type Swarm, clamp, lerp, mat, metal, glass, glow, mixc, num, TAU } from './kit';

/** Repeatable pseudo-random number in [0, 1) for item i. */
export const hr = (i: number, s = 0) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };

/** The usual model-kit colours. */
export const CPK: Record<string, string> = {
  H: '#f2f4f8', C: '#3b404c', N: '#3f7fe0', O: '#e5484d', Cl: '#5fd35a', Na: '#a777e6', S: '#f2d04a', He: '#7fe3f0',
  Fe: '#c47a3f', Ca: '#d9dde3', Mg: '#86d97f', Si: '#c9a46a', Cu: '#d98a4e', K: '#9b6ce0', Al: '#b9c2cf', U: '#6fbf5a',
};
export const RAD: Record<string, number> = { H: 0.15, C: 0.23, N: 0.22, O: 0.22, Cl: 0.28, Na: 0.3, S: 0.27, He: 0.18, Fe: 0.26, Ca: 0.3, Si: 0.26, Cu: 0.26, Mg: 0.28, K: 0.32, Al: 0.27 };

export type Link = Mesh & { join(a: V3 | Vector3, b: V3 | Vector3): void };
const UP = new Vector3(0, 1, 0), va = new Vector3(), vb = new Vector3(), vd = new Vector3();
/** A stick between two points that can be moved every frame: bonds, wires, threads. */
export function link(k: Kit, c: string | MeshStandardMaterial | MeshBasicMaterial, r = 0.045, a: V3 = [0, 0, 0], b: V3 = [0, 1, 0]): Link {
  const m = k.mesh(new CylinderGeometry(r, r, 1, 12), c) as unknown as Link;
  m.join = (p, q) => {
    if (Array.isArray(p)) va.set(...p); else va.copy(p);
    if (Array.isArray(q)) vb.set(...q); else vb.copy(q);
    vd.subVectors(vb, va); const len = vd.length();
    m.visible = len > 0.01; if (!m.visible) return;
    m.position.copy(va).addScaledVector(vd, 0.5); m.quaternion.setFromUnitVectors(UP, vd.normalize()); m.scale.set(1, len, 1);
  };
  m.join(a, b); return m;
}

/** A ball-and-stick molecule. atoms: [element, x, y, z]; bonds: [i, j, order]. */
export function molecule(k: Kit, atoms: [string, number, number, number][], bonds: [number, number, number?][] = [], pos: V3 = [0, 0, 0], s = 1): Group & { balls: Mesh[] } {
  const balls: Mesh[] = [];
  const g = k.group(() => {
    for (const [e, x, y, z] of atoms) balls.push(k.ball(CPK[e] ?? '#cccccc', (RAD[e] ?? 0.22) * s, [x * s, y * s, z * s]));
    for (const [i, j, o = 1] of bonds) {
      const A = atoms[i]!, B = atoms[j]!; const a = new Vector3(A[1], A[2], A[3]).multiplyScalar(s), b = new Vector3(B[1], B[2], B[3]).multiplyScalar(s);
      const side = new Vector3().subVectors(b, a).cross(new Vector3(0, 0, 1)); if (side.lengthSq() < 1e-6) side.set(1, 0, 0); side.normalize().multiplyScalar(0.06 * s);
      for (let n = 0; n < o; n++) { const off = (n - (o - 1) / 2); link(k, '#cfd5e0', 0.035 * s, a.clone().addScaledVector(side, off).toArray() as V3, b.clone().addScaledVector(side, off).toArray() as V3); }
    }
  }, pos) as Group & { balls: Mesh[] };
  g.balls = balls; return g;
}

/** Bohr-style shells: 2, 8, 8, 18 ... */
export const shellsOf = (e: number) => { const cap = [2, 8, 8, 18, 18, 32], out: number[] = []; let left = e; for (const c of cap) { if (left <= 0) break; out.push(Math.min(c, left)); left -= c; } return out; };

/** Centres of n balls of radius r packed tightly round the origin, each new one as close in as it fits. */
export function packBalls(n: number, r: number): V3[] {
  const out: V3[] = [[0, 0, 0]], dirs: V3[] = [];
  for (let i = 0; i < 48; i++) { const y = 1 - 2 * (i + 0.5) / 48, rr = Math.sqrt(1 - y * y), a = i * 2.39996; dirs.push([Math.cos(a) * rr, y, Math.sin(a) * rr]); }
  const min = 2 * r * 0.9;
  for (let i = 1; i < n; i++) {
    let best: V3 = [0, 0, 0], bestR = Infinity;
    for (const [dx, dy, dz] of dirs) {
      for (let R = r; R < bestR; R += r * 0.25) {
        const x = dx * R, y = dy * R, z = dz * R;
        if (out.every(([px, py, pz]) => (px - x) ** 2 + (py - y) ** 2 + (pz - z) ** 2 >= min * min)) { if (R < bestR) { bestR = R; best = [x, y, z]; } break; }
      }
    }
    out.push(best);
  }
  return out;
}

export type Atom = Group & {
  /** protons, neutrons, electrons */
  set(p: number, n: number, e: number): void;
  tick(t: number, speed?: number): void;
  nucleus: Group;
  shellR: number[];
};
/**
 * An atom: a nucleus of red protons and grey neutrons, electrons on flat rings.
 * Built once for the largest counts it will show; set() hides the rest.
 */
export function atom(k: Kit, o: { maxN?: number; maxE?: number; pos?: V3; s?: number; nr?: number; rings?: number; tilt?: number } = {}): Atom {
  const { maxN = 16, maxE = 12, pos = [0, 0, 0], s = 1, nr = 0.11, rings = 3, tilt = 0.35 } = o;
  const g = new Group() as Atom; const keep = k.at; k.at = g;
  const nucleus = k.group();
  k.at = nucleus;
  const nuc = k.swarm('#ffffff', maxN, nr * s, 'ball', { roughness: 0.45 });
  k.at = g;
  const shellR = Array.from({ length: rings }, (_, i) => (0.5 + i * 0.42) * s + nr * s * Math.cbrt(maxN) * 0.9);
  const ringM = glow('#8fb4ff', 0.35);
  const ringMeshes = shellR.map((r) => k.ring(ringM as unknown as MeshStandardMaterial, r, 0.008 * s + 0.004, [0, 0, 0], [0, 0, 0]));
  const el = k.swarm('#ffe66b', maxE, 0.075 * s, 'ball', { emissive: '#ffcf2a', emissiveIntensity: 0.8 });
  k.at = keep;
  let P = 0, N = 0, E = 0, last = 0;
  const pts = packBalls(maxN, nr * s);
  g.set = (p, n, e) => {
    P = Math.min(p, maxN); N = Math.min(n, maxN - P); E = Math.min(e, maxE);
    // interleave so protons and neutrons are mixed through the nucleus
    let ip = 0, iN = 0;
    for (let i = 0; i < maxN; i++) {
      const wantP = ip < P && (iN >= N || ip * N <= iN * P);
      if (i < P + N) { nuc.put(i, ...pts[i]!, 1); nuc.tint(i, wantP ? '#ef4d4a' : '#aab3c2'); if (wantP) ip++; else iN++; } else nuc.put(i, 0, 0, 0, 0);
    }
    nuc.done();
    const sh = shellsOf(E); ringMeshes.forEach((r, i) => { r.visible = i < sh.length; });
    g.tick(last);
  };
  g.tick = (t, speed = 1) => {
    last = t; const sh = shellsOf(E); let i = 0;
    sh.forEach((cnt, si) => {
      const R = shellR[Math.min(si, shellR.length - 1)]!;
      for (let j = 0; j < cnt; j++) { const a = t * speed * (1.4 - si * 0.35) + j / cnt * TAU + si * 0.6; el.put(i++, Math.cos(a) * R, Math.sin(a) * R, 0, 1); }
    });
    for (; i < maxE; i++) el.put(i, 0, 0, 0, 0);
    el.done();
  };
  g.nucleus = nucleus; g.shellR = shellR;
  g.position.set(...pos); g.rotation.x = -tilt; k.at.add(g); g.set(1, 0, 1); return g;
}

export type Vessel = Group & { liquid: Mesh; m: MeshStandardMaterial; set(level: number): void; color(c: string): void };
/** A straight glass beaker with liquid whose level and colour can change. */
export function beaker(k: Kit, o: { r?: number; h?: number; pos?: V3; liquid?: string; level?: number; opacity?: number } = {}): Vessel {
  const { r = 0.6, h = 1.2, pos = [0, 0, 0], liquid = '#4aa8e0', level = 0.6, opacity = 0.62 } = o;
  const g = new Group() as Vessel; const keep = k.at; k.at = g;
  const m = mat(liquid, { transparent: true, opacity, roughness: 0.15, depthWrite: false });
  const liq = k.rod(m, r * 0.94, 1, [0, 0.5, 0]);
  k.lathe(glass('#dbeefa', 0.22), [[0, 0.01], [r * 0.97, 0.01], [r, 0.04], [r, h], [r * 1.08, h + 0.04]]);
  k.ring(glass('#e8f4fb', 0.35), r * 1.02, 0.018, [0, h + 0.02, 0]);
  k.at = keep;
  g.liquid = liq; g.m = m;
  g.set = (v) => { const L = Math.max(0.002, clamp(v) * h * 0.97); liq.scale.y = L; liq.position.y = L / 2 + 0.015; liq.visible = v > 0.003; };
  g.color = (c) => { m.color.set(c); };
  g.set(level); g.position.set(...pos); k.at.add(g); return g;
}

/** A conical (Erlenmeyer) flask with a fixed amount of liquid, colour changeable. */
export function flask(k: Kit, o: { r?: number; h?: number; pos?: V3; liquid?: string; fill?: number } = {}): Vessel {
  const { r = 0.6, h = 1.4, pos = [0, 0, 0], liquid = '#4aa8e0', fill = 0.4 } = o;
  const g = new Group() as Vessel; const keep = k.at; k.at = g;
  const neck = r * 0.32, body = h * 0.66;
  const m = mat(liquid, { transparent: true, opacity: 0.7, roughness: 0.15, depthWrite: false });
  const fh = body * fill, rt = lerp(r * 0.95, neck, fill);
  const liq = k.taper(m, rt, r * 0.95, fh, [0, fh / 2 + 0.015, 0]);
  k.lathe(glass('#dbeefa', 0.24), [[0, 0.01], [r * 0.97, 0.01], [r, 0.05], [neck, body], [neck, h], [neck * 1.15, h + 0.03]]);
  k.at = keep; g.liquid = liq; g.m = m;
  g.set = (v) => { liq.scale.y = Math.max(0.01, v / fill); liq.position.y = fh * liq.scale.y / 2 + 0.015; liq.visible = v > 0.01; };
  g.color = (c) => { m.color.set(c); };
  g.position.set(...pos); k.at.add(g); return g;
}

/** A test tube standing up, rounded at the bottom. */
export function testTube(k: Kit, o: { r?: number; h?: number; pos?: V3; liquid?: string; level?: number } = {}): Vessel {
  const { r = 0.17, h = 1.5, pos = [0, 0, 0], liquid = '#4aa8e0', level = 0.5 } = o;
  const g = new Group() as Vessel; const keep = k.at; k.at = g;
  const m = mat(liquid, { transparent: true, opacity: 0.72, roughness: 0.15, depthWrite: false });
  const prof: [number, number][] = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; prof.push([Math.sin(a) * r, r - Math.cos(a) * r]); }
  const liq = k.group(() => { k.ball(m, r * 0.9, [0, r, 0]); k.rod(m, r * 0.9, 1, [0, 0.5, 0]); });
  const col = liq.children[1] as Mesh;
  k.lathe(glass('#dbeefa', 0.26), [...prof, [r, h], [r * 1.25, h + 0.03]]);
  k.at = keep; g.liquid = col; g.m = m;
  g.set = (v) => { const L = Math.max(0.002, clamp(v) * (h - r) * 0.95); col.scale.y = L; col.position.y = r + L / 2; liq.visible = v > 0.01; };
  g.color = (c) => { m.color.set(c); };
  g.set(level); g.position.set(...pos); k.at.add(g); return g;
}

export type Flame = Group & { set(size: number, blue?: number, t?: number): void };
/** A flame: yellow when starved of air, blue when burning cleanly. */
export function flame(k: Kit, pos: V3 = [0, 0, 0], s = 1): Flame {
  const g = new Group() as Flame; const keep = k.at; k.at = g;
  const outerM = glow('#ffb52e', 0.85), innerM = glow('#ffe08a', 0.9);
  const tear = (r: number, h: number): [number, number][] => { const p: [number, number][] = []; for (let i = 0; i <= 10; i++) { const u = i / 10; p.push([Math.sin(Math.PI * Math.pow(u, 0.7)) * r * (1 - u * 0.4), u * h]); } return p; };
  const outer = k.lathe(outerM as unknown as MeshStandardMaterial, tear(0.16 * s, 0.7 * s));
  const inner = k.lathe(innerM as unknown as MeshStandardMaterial, tear(0.08 * s, 0.36 * s));
  inner.position.z = 0.01; outer.renderOrder = 2; inner.renderOrder = 3;
  k.at = keep;
  g.set = (size, blue = 0, t = 0) => {
    g.visible = size > 0.02; const f = 1 + Math.sin(t * 17) * 0.05 + Math.sin(t * 29) * 0.03;
    outer.scale.set(size, size * f * lerp(1, 0.8, blue), size); inner.scale.set(size, size * lerp(1, 1.1, blue), size);
    outerM.color.copy(mixc('#ffb52e', '#4f8dff', blue)); innerM.color.copy(mixc('#ffe08a', '#bfe2ff', blue)); outerM.opacity = lerp(0.88, 0.55, blue);
  };
  g.set(1); g.position.set(...pos); k.at.add(g); return g;
}

/** A Bunsen burner, its top at y = 0.85 * s. */
export function burner(k: Kit, pos: V3 = [0, 0, 0], s = 1) {
  return k.group(() => {
    k.taper('#59657c', 0.28 * s, 0.32 * s, 0.08 * s, [0, 0.04 * s, 0]);
    k.rod('#9aa6ba', 0.07 * s, 0.78 * s, [0, 0.47 * s, 0]);
    k.rod('#59657c', 0.085 * s, 0.14 * s, [0, 0.22 * s, 0]);
  }, pos);
}

/** Rising bubbles in a region. Call run() every frame. */
export function bubbles(k: Kit, n: number, r = 0.05, c = '#eaf7ff', opacity = 0.75) {
  const s: Swarm = k.swarm(c, n, r, 'ball', { transparent: true, opacity, roughness: 0.1 });
  return {
    s,
    /** rate 0..1 is how many are shown; box is x, z centre, half width, half depth, bottom y, top y. */
    run(t: number, rate: number, x: number, z: number, w: number, d: number, y0: number, y1: number, speed = 0.6, grow = true) {
      for (let i = 0; i < n; i++) {
        const on = i < n * clamp(rate), u = (t * speed * (0.7 + hr(i, 3) * 0.6) + hr(i, 1)) % 1;
        s.put(i, x + (hr(i, 2) * 2 - 1) * w + Math.sin(t * 3 + i) * 0.02, y0 + u * (y1 - y0), z + (hr(i, 4) * 2 - 1) * d, on ? (grow ? 0.5 + u * 0.7 : 1) : 0);
      }
      s.done();
    },
  };
}

/** A thermometer standing on the floor. set(0..1) fills the red column. */
export function thermometer(k: Kit, pos: V3 = [0, 0, 0], h = 1.6, c = '#e5484d') {
  const fillM = mat(c, { emissive: c, emissiveIntensity: 0.25 });
  let col: Mesh;
  const g = k.group(() => {
    k.box('#f4f6fb', 0.26, h + 0.1, 0.06, [0, h / 2 + 0.05, -0.06]);
    for (let i = 0; i <= 10; i++) k.box('#59657c', i % 5 ? 0.06 : 0.11, 0.012, 0.01, [0.07, 0.25 + i * (h - 0.35) / 10, -0.025]);
    k.rod(glass('#e8f4fb', 0.35), 0.05, h - 0.12, [0, h / 2 + 0.06, 0]);
    k.ball(fillM, 0.09, [0, 0.12, 0]);
    col = k.rod(fillM, 0.028, 1, [0, 0.5, 0]);
  }, pos) as Group & { set(v: number): void };
  g.set = (v: number) => { const L = Math.max(0.02, 0.1 + clamp(v) * (h - 0.35)); col.scale.y = L; col.position.y = 0.15 + L / 2; };
  g.set(0.3); return g;
}

/** An element tile: Bangla atomic number above, symbol below. */
export function elTile(k: Kit, sym: string, z: number, pos: V3 = [0, 0, 0], color = '#f6efe0', w = 0.6) {
  return k.tile(`${num(z)}\n${sym}`, w, w * 1.15, pos, color, '#1d2433', 0.1);
}

/** Wavy heat lines rising. Returns a function to call each frame with strength 0..1. */
export function heatWaves(k: Kit, n: number, x0: number, y0: number, w: number, c = '#ff9a5c') {
  const lines = Array.from({ length: n }, (_, i) => link(k, glow(c, 0.7) as unknown as MeshStandardMaterial, 0.025, [x0 + (i - (n - 1) / 2) * w, y0, 0], [x0 + (i - (n - 1) / 2) * w, y0 + 0.3, 0]));
  return (v: number, t: number) => lines.forEach((l, i) => {
    const x = x0 + (i - (n - 1) / 2) * w, u = (t * 0.8 + i * 0.37) % 1, y = y0 + u * 0.5;
    l.join([x + Math.sin(t * 4 + i) * 0.05, y, 0.1], [x - Math.sin(t * 4 + i) * 0.05, y + 0.25 * v + 0.01, 0.1]); l.visible = v > 0.05; l.scale.x = l.scale.z = 1;
  });
}

/** A light bulb on a little base; set(0..1) is how bright it glows. */
export function bulb(k: Kit, pos: V3 = [0, 0, 0], s = 1) {
  const glassM = mat('#fff6d8', { transparent: true, opacity: 0.55, emissive: '#ffd24a', emissiveIntensity: 0, roughness: 0.1 });
  const halo = glow('#ffe27a', 0);
  let wire: Mesh;
  const g = k.group(() => {
    k.taper(metal('#b9c3d6'), 0.13 * s, 0.11 * s, 0.22 * s, [0, 0.11 * s, 0]);
    k.lathe(glassM, [[0.12 * s, 0.2 * s], [0.24 * s, 0.4 * s], [0.27 * s, 0.6 * s], [0.18 * s, 0.8 * s], [0, 0.84 * s]]);
    wire = k.tube('#ffb52e', [[-0.05 * s, 0.25 * s, 0], [-0.06 * s, 0.5 * s, 0], [0, 0.55 * s, 0], [0.06 * s, 0.5 * s, 0], [0.05 * s, 0.25 * s, 0]], 0.012 * s);
    const h = k.ball(halo as unknown as MeshStandardMaterial, 0.5 * s, [0, 0.55 * s, 0]); h.renderOrder = 5;
  }, pos) as Group & { set(v: number): void };
  g.set = (v: number) => { const x = clamp(v); glassM.emissiveIntensity = x * 1.6; halo.opacity = x * 0.35; (wire.material as MeshStandardMaterial).emissive?.set('#ff9a2a'); (wire.material as MeshStandardMaterial).emissiveIntensity = x * 2; };
  g.set(0); return g;
}
