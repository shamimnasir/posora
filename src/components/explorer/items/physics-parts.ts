/** Shared parts for the physics item scenes: light beams, bulbs, batteries, wires, flames, gears, thermometers. */
import { CylinderGeometry, ConeGeometry, BoxGeometry, InstancedMesh, Matrix4, Quaternion, Vector3, Euler, Color, type Group, type Mesh, type MeshBasicMaterial } from 'three';
import { type Kit, type V3, mat, metal, glass, glow, clamp, lerp, TAU } from './kit';

const UP = new Vector3(0, 1, 0);

export type Beam = Mesh & { put(a: V3, b: V3): void };
/** A straight glowing line from a to b, moved every frame with put(). Light rays, field lines, wires that move. */
export function beam(k: Kit, c: string, r = 0.025, opacity = 1): Beam {
  const m = k.mesh(new CylinderGeometry(r, r, 1, 8), glow(c, opacity)) as unknown as Beam;
  const A = new Vector3(), B = new Vector3(), d = new Vector3();
  m.put = (a, b) => {
    A.set(...a); B.set(...b); d.subVectors(B, A); const len = d.length();
    m.visible = len > 0.005; if (!m.visible) return;
    m.position.copy(A).addScaledVector(d, 0.5); m.scale.set(1, len, 1); m.quaternion.setFromUnitVectors(UP, d.divideScalar(len));
  };
  return m;
}

/** A ray that starts at a and runs along a direction for `len`. */
export const along = (a: V3, ang: number, len: number): V3 => [a[0] + Math.cos(ang) * len, a[1] + Math.sin(ang) * len, a[2]];

export type Bulb = Group & { set(v: number): void };
/** A small glass bulb on a screw base, standing up. set(0..1) lights it. */
export function bulb(k: Kit, pos: V3, s = 1): Bulb {
  const fil = glow('#5a4a30'), halo = glow('#ffe28a', 0.0);
  const glassM = glass('#fff6d8', 0.35);
  const g = k.group(() => {
    k.taper(metal('#b9c0cc'), 0.11, 0.09, 0.16, [0, 0.08, 0]);
    for (let i = 0; i < 3; i++) k.ring(metal('#9aa3b2'), 0.105, 0.012, [0, 0.04 + i * 0.045, 0]);
    k.lathe(glassM, [[0.1, 0.16], [0.17, 0.26], [0.2, 0.38], [0.18, 0.5], [0.1, 0.57], [0, 0.585]]);
    k.mesh(new CylinderGeometry(0.035, 0.035, 0.12, 8), fil, [0, 0.36, 0], [0, 0, Math.PI / 2]);
    k.ball(halo, 0.33, [0, 0.37, 0]);
  }, pos) as Bulb;
  g.scale.setScalar(s);
  const off = new Color('#5a4a30'), on = new Color('#fff4c0');
  g.set = (v) => {
    const b = clamp(v);
    fil.color.copy(off).lerp(on, Math.min(1, b * 1.6));
    halo.opacity = b * 0.55; halo.visible = b > 0.02;
    glassM.color.set(b > 0.02 ? '#fff2b8' : '#e8eef6'); glassM.opacity = 0.3 + b * 0.5;
    glassM.emissive?.set('#ffcf5a'); glassM.emissiveIntensity = b * 1.2;
  };
  g.set(0); return g;
}

/** A cell lying along x, + end at +x. Length about 0.8. */
export function cell(k: Kit, pos: V3, len = 0.8, body = '#2f3a4e', band = '#f0b429'): Group {
  return k.group(() => {
    k.rod(body, 0.17, len * 0.72, [-len * 0.1, 0, 0], [0, 0, Math.PI / 2]);
    k.rod(band, 0.172, len * 0.2, [len * 0.35, 0, 0], [0, 0, Math.PI / 2]);
    k.rod(metal('#c9ced8'), 0.07, 0.06, [len * 0.48, 0, 0], [0, 0, Math.PI / 2]);
    k.rod(metal('#c9ced8'), 0.15, 0.02, [-len * 0.47, 0, 0], [0, 0, Math.PI / 2]);
  }, pos);
}

/** A wire through points. */
export const wire = (k: Kit, pts: V3[], c = '#d9722e', r = 0.028) => k.tube(c, pts, r);

/** Point at fraction u (0..1) along a polyline. */
export function onPath(pts: V3[], u: number): V3 {
  const segs: number[] = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1]!, b = pts[i]!; const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); segs.push(l); total += l; }
  let d = (((u % 1) + 1) % 1) * total;
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i]! || i === segs.length - 1) { const a = pts[i]!, b = pts[i + 1]!, f = segs[i] ? clamp(d / segs[i]!) : 0; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; }
    d -= segs[i]!;
  }
  return pts[0]!;
}

/** Charges running round a closed path. update(t, speed) with speed 0 hides them. */
export function flow(k: Kit, pts: V3[], n = 24, c = '#7fe3ff', r = 0.045) {
  const s = k.swarm(c, n, r, 'ball', { emissive: c, emissiveIntensity: 0.9 });
  let phase = 0, last = 0;
  return {
    swarm: s,
    update(t: number, speed: number, show = true) {
      const dt = Math.max(0, Math.min(0.1, t - last)); last = t; phase += dt * speed;
      for (let i = 0; i < n; i++) { const q = onPath(pts, i / n + phase); s.put(i, q[0], q[1], q[2], show && speed > 0.001 ? 1 : 0); }
      s.done();
    },
  };
}

/** A gear outline with n teeth, pitch radius r, for k.shape. */
export function gearOutline(n: number, r: number, tooth = 0.09): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, w = TAU / n;
    for (const [f, rr] of [[-0.5, r - tooth], [-0.22, r - tooth], [-0.13, r + tooth], [0.13, r + tooth], [0.22, r - tooth]] as [number, number][]) pts.push([Math.cos(a + f * w) * rr, Math.sin(a + f * w) * rr]);
  }
  return pts;
}

/** A flame of three nested cones; .set(size 0..1, t) flickers it. */
export function flame(k: Kit, pos: V3, s = 1) {
  const outer = glow('#ff7a1a', 0.85), mid = glow('#ffb52e', 0.9), core = glow('#fff1a0');
  const g = k.group(() => {
    k.mesh(new ConeGeometry(0.16, 0.5, 16), outer, [0, 0.25, 0]);
    k.mesh(new ConeGeometry(0.1, 0.34, 16), mid, [0, 0.18, 0.02]);
    k.mesh(new ConeGeometry(0.05, 0.18, 12), core, [0, 0.1, 0.04]);
  }, pos);
  return {
    g,
    set(v: number, t: number) {
      const z = clamp(v); g.visible = z > 0.02;
      g.scale.set(s * (0.4 + z * 0.6), s * Math.max(0.01, z) * (1 + Math.sin(t * 17) * 0.08 + Math.sin(t * 7.3) * 0.06), s * (0.4 + z * 0.6));
    },
  };
}

/** A glass thermometer standing up, bulb at pos. set(0..1) fills it. */
export function thermo(k: Kit, pos: V3, h = 1.4, liquid = '#e5484d') {
  const col = mat(liquid, { emissive: liquid, emissiveIntensity: 0.25 });
  let fill: Mesh | null = null;
  const g = k.group(() => {
    k.ball(liquid, 0.1, [0, 0.1, 0]);
    k.rod(glass('#e8f4ff', 0.35), 0.06, h, [0, 0.1 + h / 2, 0]);
    fill = k.mesh(new CylinderGeometry(0.032, 0.032, 1, 12), col, [0, 0.1, 0]);
    for (let i = 1; i < 10; i++) k.box('#e8edf5', 0.08, 0.012, 0.012, [0.07, 0.15 + (h - 0.12) * i / 10, 0]);
  }, pos);
  return {
    g,
    set(v: number) { const L = Math.max(0.02, clamp(v)) * (h - 0.1); fill!.scale.y = L; fill!.position.y = 0.12 + L / 2; },
  };
}

/** Many thin needles lying flat in the x-z plane, each turned to its own angle: iron filings, compass needles. */
export function needles(k: Kit, n: number, len = 0.1, c = '#3a3f4a') {
  const mesh = new InstancedMesh(new BoxGeometry(len, 0.012, len * 0.18), mat(c), n); mesh.frustumCulled = false; k.at.add(mesh);
  const m = new Matrix4(), q = new Quaternion(), e = new Euler(), v = new Vector3(), s = new Vector3(1, 1, 1);
  return {
    mesh,
    put(i: number, x: number, y: number, z: number, ang: number, k2 = 1) { q.setFromEuler(e.set(0, -ang, 0)); m.compose(v.set(x, y, z), q, s.setScalar(k2)); mesh.setMatrixAt(i, m); },
    done() { mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingBox(); mesh.computeBoundingSphere(); },
  };
}

/** Expanding rings of sound in the x-y plane, facing the viewer. update(t, strength 0..1). */
export function soundRings(k: Kit, pos: V3, n = 4, c = '#9ad7ff', maxR = 1.2, dir = 0, arc = Math.PI * 0.7) {
  const mats: MeshBasicMaterial[] = []; const rings: Mesh[] = [];
  const g = k.group(() => {
    for (let i = 0; i < n; i++) { const m = glow(c, 0.8); mats.push(m); const r = k.ring(m, 1, 0.02, [0, 0, 0], [0, 0, dir - arc / 2], arc); rings.push(r); }
  }, pos);
  k.nofit(g);
  return {
    g,
    update(t: number, strength: number, speed = 0.6) {
      for (let i = 0; i < n; i++) {
        const u = (t * speed + i / n) % 1, r = 0.12 + u * maxR;
        rings[i]!.scale.set(r, r, 1); mats[i]!.opacity = clamp(strength) * (1 - u) * 0.9; rings[i]!.visible = strength > 0.02;
      }
    },
  };
}
