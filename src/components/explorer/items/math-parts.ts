/** Shared parts for the math world: mangoes, children, coins, notes, painted boards and instanced counters. */
import {
  InstancedMesh, Matrix4, Quaternion, Vector3, Euler, Color, BufferGeometry, LatheGeometry, Vector2, PlaneGeometry,
  MeshBasicMaterial, CanvasTexture, SRGBColorSpace, DoubleSide, Group, Mesh, Material, TorusGeometry,
  CylinderGeometry, Float32BufferAttribute, MeshStandardMaterial,
} from 'three';
import { type Kit, type V3, mat, metal, bn, clamp } from './kit';

export const FONT = '"Noto Sans Bengali", sans-serif';
export const font = (px: number, weight = 700) => `${weight} ${px}px ${FONT}`;
/** Minus sign for negative numbers in Bangla digits. */
export const sgn = (v: number) => (v < 0 ? '−' + bn(-v) : bn(v));
export const MANGO = '#f2b233';

/* ---------- many identical things, each placed, turned and tinted ---------- */
export type Many = {
  mesh: InstancedMesh; n: number;
  put(i: number, x: number, y: number, z: number, s?: number, ry?: number, rz?: number, rx?: number): void;
  putS(i: number, x: number, y: number, z: number, sx: number, sy: number, sz: number, ry?: number, rz?: number, rx?: number): void;
  tint(i: number, c: string | Color): void;
  done(): void;
};
export function many(k: Kit, geo: BufferGeometry, color: string | Material, n: number): Many {
  const material = typeof color === 'string' ? mat(color) : color;
  const mesh = new InstancedMesh(geo, material as Material, n); mesh.frustumCulled = false; k.at.add(mesh);
  const m = new Matrix4(), q = new Quaternion(), e = new Euler(), v = new Vector3(), s = new Vector3(), c = new Color();
  const api: Many = {
    mesh, n,
    put(i, x, y, z, k2 = 1, ry = 0, rz = 0, rx = 0) { api.putS(i, x, y, z, k2, k2, k2, ry, rz, rx); },
    putS(i, x, y, z, sx, sy, sz, ry = 0, rz = 0, rx = 0) {
      e.set(rx, ry, rz); q.setFromEuler(e); m.compose(v.set(x, y, z), q, s.set(Math.max(1e-4, sx), Math.max(1e-4, sy), Math.max(1e-4, sz))); mesh.setMatrixAt(i, m);
    },
    tint(i, col) { c.set(col); mesh.setColorAt(i, c); },
    done() { mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; mesh.computeBoundingBox(); mesh.computeBoundingSphere(); },
  };
  for (let i = 0; i < n; i++) api.put(i, 0, 0.1, 0, 0);
  return api;
}

/* ---------- a mango ---------- */
/** One mango shape, 1 tall, leaning a little like a real one. */
export function mangoGeo(): BufferGeometry {
  const pts: [number, number][] = [[0, -0.5], [0.2, -0.47], [0.34, -0.35], [0.42, -0.12], [0.42, 0.1], [0.35, 0.3], [0.22, 0.44], [0, 0.5]];
  const g = new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), 18); g.scale(0.82, 1, 0.7); g.rotateZ(0.42); return g;
}
/** A single mango with stem and leaf, `s` tall, sitting on `pos`. */
export function mango(k: Kit, pos: V3 = [0, 0, 0], s = 0.35, color = MANGO): Group {
  return k.group(() => {
    k.mesh(mangoGeo(), color, [0, 0.5, 0]).scale.setScalar(1);
    k.rod('#6b4a2a', 0.03, 0.12, [-0.14, 0.98, 0], [0, 0, 0.4]);
    k.ball('#4f9a3a', 0.14, [0.02, 1.0, 0]).scale.set(1.4, 0.35, 0.7);
  }, pos).scale.setScalar(s) as unknown as Group;
}
/** Many mangoes in one draw: tint each, `put(i, x, y, z, height)` places its centre. */
export function mangoes(k: Kit, n: number): Many {
  const m = many(k, mangoGeo(), mat('#ffffff'), n); for (let i = 0; i < n; i++) m.tint(i, i % 3 ? MANGO : '#e9a22c'); return m;
}

/* ---------- a simple child, cheaper than k.person ---------- */
export type Kid = Group & { wave(l: number, r?: number): void; happy(v: number): void };
export function kid(k: Kit, shirt: string, pos: V3 = [0, 0, 0], s = 0.6, o: { hair?: string; skin?: string; long?: boolean; lower?: string } = {}): Kid {
  const { hair = '#241a16', skin = '#b98259', long = false, lower = '#39465f' } = o;
  const arms: Group[] = []; let mouth!: Mesh;
  const g = k.group(() => {
    for (const x of [-0.09, 0.09]) k.rod(lower, 0.07, 0.55, [x, 0.275, 0]);
    k.taper(shirt, 0.16, long ? 0.3 : 0.23, 0.58, [0, 0.83, 0]);
    k.ball(skin, 0.23, [0, 1.33, 0]);
    k.mesh(new LatheGeometry([new Vector2(0, 0.245), new Vector2(0.17, 0.2), new Vector2(0.245, 0.02), new Vector2(0.24, -0.02)], 20), hair, [0, 1.36, -0.02]).rotation.x = -0.25;
    if (long) k.ball(hair, 0.2, [0, 1.2, -0.12]).scale.set(1.1, 1.3, 0.6);
    for (const x of [-0.08, 0.08]) k.ball('#15131a', 0.03, [x, 1.36, 0.205]);
    mouth = k.mesh(new TorusGeometry(0.06, 0.014, 6, 14, Math.PI), new MeshBasicMaterial({ color: '#5a1f22' }) as never, [0, 1.25, 0.2], [0.2, 0, Math.PI]);
    for (const x of [-0.21, 0.21]) arms.push(k.group(() => { k.rod(shirt, 0.055, 0.26, [0, -0.13, 0]); k.rod(skin, 0.045, 0.24, [0, -0.36, 0]); }, [x, 1.07, 0]));
  }, pos) as Kid;
  g.scale.setScalar(s);
  g.wave = (l, r = l) => arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (0.1 + (i ? r : l) * 1.5); });
  g.happy = (v) => { mouth.rotation.z = v >= 0 ? Math.PI : 0; mouth.position.y = v >= 0 ? 1.25 : 1.2; mouth.scale.set(1, 0.5 + 0.7 * Math.abs(clamp(v, -1, 1)), 1); };
  g.wave(0); g.happy(0.6);
  return g;
}

/* ---------- painted boards: anything drawn with a 2D canvas, on a plane that turns with the model ---------- */
export type Draw = (g: CanvasRenderingContext2D, W: number, H: number) => void;
export type Paint = Mesh & { draw(fn: Draw): void };
export function paint(k: Kit, w: number, h: number, fn: Draw, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], res = 512): Paint {
  const W = res, H = Math.max(32, Math.round(res * h / w));
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!;
  const tex = new CanvasTexture(c); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 4;
  const m = k.mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, side: DoubleSide }) as never, pos, rot) as unknown as Paint;
  m.draw = (f) => { g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; f(g, W, H); tex.needsUpdate = true; };
  m.draw(fn); return m;
}
/** Write text centred at (x, y), shrinking to fit `maxW`. */
export function write(g: CanvasRenderingContext2D, text: string, x: number, y: number, px: number, color = '#1d2433', maxW = 9999, weight = 800) {
  g.font = font(px, weight); const w = g.measureText(text).width; if (w > maxW) g.font = font(px * maxW / w, weight);
  g.fillStyle = color; g.fillText(text, x, y);
}

/* ---------- money ---------- */
/** A coin lying flat (axis up), its value on top. Turn the group to stand it up. */
export function coin(k: Kit, value: number, r = 0.22, pos: V3 = [0, 0, 0], color = '#c9ccd3'): Group {
  return k.group(() => {
    k.rod(metal(color, { roughness: 0.35 }), r, 0.05, [0, 0.025, 0]);
    k.ring(metal(color, { roughness: 0.3 }), r * 0.86, 0.012, [0, 0.052, 0]);
    paint(k, r * 1.5, r * 1.5, (g, W, H) => { write(g, bn(value), W / 2, H * 0.44, H * 0.5, '#3b3f48'); write(g, 'টাকা', W / 2, H * 0.8, H * 0.18, '#3b3f48'); }, [0, 0.053, 0], [-Math.PI / 2, 0, 0], 128);
  }, pos);
}
/** A banknote standing up facing the viewer, w wide. */
export function note(k: Kit, value: number, w = 1.1, pos: V3 = [0, 0, 0], tint = '#cfe3c6', ink = '#2c3a2a'): Group {
  const h = w * 0.46;
  return k.group(() => {
    k.box('#f3efe2', w, h, 0.012);
    paint(k, w, h, (g, W, H) => {
      g.fillStyle = tint; g.fillRect(W * 0.03, H * 0.06, W * 0.94, H * 0.88);
      g.strokeStyle = ink; g.lineWidth = H * 0.03; g.strokeRect(W * 0.06, H * 0.12, W * 0.88, H * 0.76);
      g.beginPath(); g.arc(W * 0.3, H * 0.5, H * 0.24, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fill();
      write(g, bn(value), W * 0.7, H * 0.45, H * 0.42, ink); write(g, 'টাকা', W * 0.7, H * 0.75, H * 0.16, ink);
      write(g, bn(value), W * 0.13, H * 0.22, H * 0.14, ink);
    }, [0, 0, 0.0075], [0, 0, 0], 256);
  }, pos);
}

/** A dark slate with a line of writing on it, that can be changed: equations, totals, answers. */
export function slate(k: Kit, text: string, w = 2, h = 0.5, pos: V3 = [0, 0, 0], ink = '#ffffff', bg = '#22304a'): Group & { set(t: string): void } {
  return k.tile(text, w, h, pos, bg, ink, 0.08);
}

/* ---------- shapes whose corners move: the geometry is made once and its points are moved ---------- */
/** A rod from one point to another, re-placed every frame with .between(). */
export type Stick = Mesh & { between(a: V3, b: V3): void };
export function stick(k: Kit, c: string | Material, r = 0.03): Stick {
  const m = k.mesh(new CylinderGeometry(r, r, 1, 12), (typeof c === 'string' ? mat(c) : c) as MeshStandardMaterial) as unknown as Stick;
  const up = new Vector3(0, 1, 0), d = new Vector3();
  m.between = (a, b) => {
    d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = d.length(); m.visible = L > 1e-4;
    m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.scale.set(1, Math.max(1e-4, L), 1);
    if (L > 1e-4) m.quaternion.setFromUnitVectors(up, d.divideScalar(L));
  };
  return m;
}
/** A flat polygon of up to `n` corners in the plane z = const, filled as a fan from its first corner. */
export type Poly = Mesh & { set(pts: [number, number][], z?: number): void };
export function poly(k: Kit, c: string | Material, n = 3): Poly {
  const g = new BufferGeometry(), pos = new Float32Array((n - 2) * 9);
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  const material = typeof c === 'string' ? mat(c, { side: DoubleSide }) : c;
  const m = k.mesh(g, material as MeshStandardMaterial) as unknown as Poly;
  m.set = (pts, z = 0) => {
    const a = g.getAttribute('position') as Float32BufferAttribute;
    for (let i = 0; i < n - 2; i++) {
      const p0 = pts[0]!, p1 = pts[Math.min(i + 1, pts.length - 1)]!, p2 = pts[Math.min(i + 2, pts.length - 1)]!;
      a.setXYZ(i * 3, p0[0], p0[1], z); a.setXYZ(i * 3 + 1, p1[0], p1[1], z); a.setXYZ(i * 3 + 2, p2[0], p2[1], z);
    }
    a.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
  };
  return m;
}
/** A pie wedge in the plane z = const: centre (x, y), radius r, from angle a0 to a1 (radians, anticlockwise from +x). */
export type Fan = Mesh & { set(x: number, y: number, r: number, a0: number, a1: number, z?: number): void };
export function fan(k: Kit, c: string | Material, segs = 24): Fan {
  const m = poly(k, c, segs + 2) as unknown as Mesh;
  const pts: [number, number][] = Array.from({ length: segs + 2 }, () => [0, 0] as [number, number]);
  const f = m as unknown as Fan;
  f.set = (x, y, r, a0, a1, z = 0) => {
    pts[0] = [x, y]; for (let i = 0; i <= segs; i++) { const a = a0 + (a1 - a0) * i / segs; pts[i + 1] = [x + Math.cos(a) * r, y + Math.sin(a) * r]; }
    polySet(m, pts, z, segs + 2);
  };
  return f;
}
function polySet(m: Mesh, pts: [number, number][], z: number, n: number) {
  const g = m.geometry, a = g.getAttribute('position') as Float32BufferAttribute;
  for (let i = 0; i < n - 2; i++) {
    const p0 = pts[0]!, p1 = pts[i + 1]!, p2 = pts[i + 2]!;
    a.setXYZ(i * 3, p0[0], p0[1], z); a.setXYZ(i * 3 + 1, p1[0], p1[1], z); a.setXYZ(i * 3 + 2, p2[0], p2[1], z);
  }
  a.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
}
