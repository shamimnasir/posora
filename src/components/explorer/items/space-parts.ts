/**
 * Shared parts for the space world's item scenes.
 *
 * The stage lights every scene from the same top-right key, which is right for
 * a ball on a ramp and wrong for a planet: a moon's phase, a terminator or an
 * eclipse has to be lit by the sun that is in the picture. So bodies here use
 * `sunlit`, an unlit material that works out its own day and night side from
 * the world position of whatever object is the sun, and can take the shadow
 * of one ball on another (eclipses).
 *
 * The planet faces are painted once per build on a canvas: bands, spots,
 * craters and caps, from a seeded noise so every visit looks the same.
 */
import {
  CanvasTexture, SRGBColorSpace, MeshBasicMaterial, Vector3, Vector4, Color, Sprite, SpriteMaterial, AdditiveBlending,
  SphereGeometry, InstancedMesh, Matrix4, Quaternion, Object3D, DoubleSide, RingGeometry, type Texture, type Mesh,
} from 'three';
import { type Kit, type V3, clamp, lerp, TAU } from './kit';

/* ---------- seeded numbers ---------- */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const LAT = (() => { const r = rng(7), g = new Float32Array(256 * 256); for (let i = 0; i < g.length; i++) g[i] = r(); return g; })();
/** Value noise that wraps in x every `per` cells. */
function vnoise(x: number, y: number, per: number) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const at = (a: number, b: number) => LAT[(((b % 256) + 256) % 256) * 256 + (((a % per) + per) % per)]!;
  return lerp(lerp(at(i, j), at(i + 1, j), sx), lerp(at(i, j + 1), at(i + 1, j + 1), sx), sy);
}
/** Fractal noise on the unit square, wrapping left to right. */
export function fbm(u: number, v: number, f = 6, oct = 4, seed = 0) {
  let s = 0, a = 0.5, n = 0;
  for (let o = 0; o < oct; o++) { const k = f * (1 << o); s += a * vnoise(u * k + seed * 17.3, v * k + seed * 31.7, k); n += a; a *= 0.5; }
  return s / n;
}
const hex = (c: string) => { const x = new Color(c); return [x.r * 255, x.g * 255, x.b * 255] as [number, number, number]; };
const mix3 = (a: number[], b: number[], t: number) => [lerp(a[0]!, b[0]!, t), lerp(a[1]!, b[1]!, t), lerp(a[2]!, b[2]!, t)];

/* ---------- painted faces ---------- */
export type Face = 'sun' | 'mercury' | 'venus' | 'venusCloud' | 'earth' | 'mars' | 'marsWet' | 'jupiter' | 'jupiterBlotch' | 'saturn' | 'uranus' | 'neptune' | 'pluto' | 'moon' | 'rock' | 'redGiant' | 'whiteDwarf';

function canvas(w: number, h: number) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; }
function toTex(c: HTMLCanvasElement) { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; }
function pixels(g: CanvasRenderingContext2D, w: number, h: number, fn: (u: number, v: number) => number[] | null, alpha = false) {
  const im = g.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = fn(x / w, y / h), i = (y * w + x) * 4; if (!c) continue;
    d[i] = c[0]!; d[i + 1] = c[1]!; d[i + 2] = c[2]!; d[i + 3] = alpha ? c[3]! : 255;
  }
  g.putImageData(im, 0, 0);
}
/** Round craters: a dark floor with a light rim, squeezed toward the poles like a map. */
function craters(g: CanvasRenderingContext2D, w: number, h: number, n: number, seed: number, rmax: number, dark = 'rgba(40,40,40,0.35)', light = 'rgba(255,255,255,0.22)') {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = h * (0.12 + r() * 0.76), s = (0.15 + Math.pow(r(), 3)) * rmax, sq = Math.max(0.35, Math.sin((y / h) * Math.PI));
    g.save(); g.translate(x, y); g.scale(1 / sq, 1);
    g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fillStyle = dark; g.fill();
    g.beginPath(); g.arc(-s * 0.12, -s * 0.12, s, 0, TAU); g.strokeStyle = light; g.lineWidth = Math.max(1, s * 0.25); g.stroke();
    g.restore();
  }
}
function bands(stops: [number, string][], turb: number, f: number) {
  const cols = stops.map(([v, c]) => [v, hex(c)] as const);
  return (u: number, v: number) => {
    const vv = clamp(v + (fbm(u, v * 3, f, 4, 3) - 0.5) * turb);
    let k = 0; while (k < cols.length - 2 && vv > cols[k + 1]![0]) k++;
    const [a, ca] = cols[k]!, [b, cb] = cols[k + 1]!; const t = clamp((vv - a) / (b - a || 1));
    const n = (fbm(u, v, f * 3, 3, 5) - 0.5) * 22;
    return mix3(ca, cb, t * t * (3 - 2 * t)).map((x) => x + n);
  };
}

/** Paint a body's face as an equirectangular map, north at the top. */
export function face(kind: Face, w = 384, h = 192): Texture {
  const [c, g] = canvas(w, h);
  switch (kind) {
    case 'sun': {
      const a = hex('#ff8a1c'), b = hex('#ffe58a');
      pixels(g, w, h, (u, v) => mix3(a, b, Math.pow(fbm(u, v * 0.5, 24, 3, 1), 1.3) * 1.4));
      break;
    }
    case 'redGiant': {
      const a = hex('#b8321a'), b = hex('#ff9a52');
      pixels(g, w, h, (u, v) => mix3(a, b, Math.pow(fbm(u, v * 0.5, 7, 3, 2), 1.2) * 1.3));
      break;
    }
    case 'whiteDwarf': {
      const a = hex('#cfe0ff'), b = hex('#ffffff');
      pixels(g, w, h, (u, v) => mix3(a, b, fbm(u, v * 0.5, 10, 2, 4)));
      break;
    }
    case 'mercury': case 'moon': case 'rock': {
      const moon = kind === 'moon', a = hex(moon ? '#6a6b68' : kind === 'rock' ? '#5f554b' : '#7d7670'), b = hex(moon ? '#b9b8b2' : kind === 'rock' ? '#9a8b78' : '#c2bab0');
      pixels(g, w, h, (u, v) => {
        const m = moon ? clamp((fbm(u, v * 0.5, 3, 3, 9) - 0.42) * 4) : 0;
        return mix3(a, b, clamp(fbm(u, v * 0.5, 9, 4, kind.length) * 1.25 - m * 0.55));
      });
      craters(g, w, h, moon ? 90 : 140, kind.length * 13, moon ? 9 : 8);
      break;
    }
    case 'venus': pixels(g, w, h, bands([[0, '#e9d49b'], [0.3, '#d7aa62'], [0.5, '#f0dca8'], [0.7, '#cf9f5a'], [1, '#e8d09a']], 0.35, 3)); break;
    case 'venusCloud': pixels(g, w, h, (u, v) => { const n = fbm(u + v * 0.3, v, 4, 4, 6); return [250, 232, 180, clamp((n - 0.35) * 2.2) * 255]; }, true); break;
    case 'earth': {
      const sea = hex('#1d5fae'), deep = hex('#123f80'), green = hex('#3f8a3a'), dry = hex('#b99a5e');
      pixels(g, w, h, (u, v) => {
        const lat = Math.abs(v - 0.5) * 2, n = fbm(u, v * 0.5, 4, 5, 11);
        if (lat > 0.86) return [236, 242, 248];
        if (n > 0.53) { const d = fbm(u, v, 9, 3, 2); return mix3(green, dry, clamp((d - 0.45) * 3 + (lat < 0.35 ? 0.3 : 0))); }
        return mix3(deep, sea, clamp((n - 0.3) * 4));
      });
      // Clouds on top.
      const im = g.getImageData(0, 0, w, h), d = im.data;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const k = clamp((fbm(x / w + y / h * 0.2, y / h, 5, 4, 21) - 0.56) * 3.5) * 0.85, i = (y * w + x) * 4;
        d[i] = lerp(d[i]!, 255, k); d[i + 1] = lerp(d[i + 1]!, 255, k); d[i + 2] = lerp(d[i + 2]!, 255, k);
      }
      g.putImageData(im, 0, 0);
      break;
    }
    case 'mars': {
      const a = hex('#a8492a'), b = hex('#d98048'), dk = hex('#5e2c1c');
      pixels(g, w, h, (u, v) => {
        if (v < 0.06 || v > 0.95) return [240, 236, 230];
        const n = fbm(u, v * 0.5, 5, 4, 12), dark = clamp((fbm(u, v * 0.5, 3, 3, 4) - 0.55) * 5);
        return mix3(mix3(a, b, n), dk, dark * 0.75);
      });
      craters(g, w, h, 40, 5, 5, 'rgba(70,30,15,0.3)', 'rgba(255,200,160,0.18)');
      break;
    }
    case 'marsWet': pixels(g, w, h, (u, v) => {
      // Lakes and a northern sea where the ground is low.
      const n = fbm(u, v * 0.5, 4, 4, 12) + (0.5 - v) * 0.55;
      const k = clamp((n - 0.56) * 9);
      return [40, 105, 190, k * 235];
    }, true); break;
    case 'jupiter': {
      pixels(g, w, h, bands([[0, '#c9b393'], [0.1, '#a58463'], [0.2, '#efe2c6'], [0.28, '#b47a4c'], [0.36, '#f3e8d2'], [0.44, '#c99a6b'], [0.5, '#f6eddc'], [0.57, '#a8683f'], [0.64, '#ecd9b6'], [0.72, '#b98a5f'], [0.82, '#e6d6b8'], [0.9, '#a38566'], [1, '#c4b08f']], 0.05, 9));
      // The Great Red Spot, about 22 degrees south.
      const x = w * 0.3, y = h * 0.62, rx = w * 0.055, ry = h * 0.05;
      const gr = g.createRadialGradient(x, y, 0, x, y, rx); gr.addColorStop(0, '#d0573a'); gr.addColorStop(0.65, '#bf5a3a'); gr.addColorStop(1, 'rgba(230,200,170,0)');
      g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y); g.beginPath(); g.arc(x, y, rx * 1.15, 0, TAU); g.fillStyle = gr; g.fill(); g.restore();
      break;
    }
    case 'jupiterBlotch': {
      // Broad soft cloud patches, no edges: unorganised weather, not land.
      const c1 = hex('#eadcc0'), c2 = hex('#c49a70'), c3 = hex('#f6eedd');
      pixels(g, w, h, (u, v) => { const n = fbm(u, v * 0.5, 3, 3, 30), m = fbm(u, v * 0.5, 6, 3, 33); return mix3(mix3(c1, c2, clamp((n - 0.35) * 1.6)), c3, clamp((m - 0.55) * 1.8) * 0.6); });
      break;
    }
    case 'saturn': pixels(g, w, h, bands([[0, '#c8b88e'], [0.15, '#d9c493'], [0.3, '#e8d6a6'], [0.42, '#cfb27a'], [0.5, '#f0dfb2'], [0.58, '#d4b77f'], [0.7, '#e6d3a3'], [0.85, '#cdb486'], [1, '#bfae88']], 0.03, 8)); break;
    case 'uranus': pixels(g, w, h, bands([[0, '#b8e6ea'], [0.3, '#9fd9e2'], [0.5, '#93d2dd'], [0.7, '#9cd6df'], [1, '#aadde3']], 0.02, 6)); break;
    case 'neptune': {
      pixels(g, w, h, bands([[0, '#3d68d8'], [0.25, '#2f57c8'], [0.45, '#4475e0'], [0.6, '#2b50bd'], [0.8, '#3a64d2'], [1, '#3157c4']], 0.06, 6));
      const x = w * 0.6, y = h * 0.66; g.save(); g.translate(x, y); g.scale(1.9, 1); g.beginPath(); g.arc(0, 0, h * 0.06, 0, TAU); g.fillStyle = '#16267a'; g.fill(); g.restore();
      g.fillStyle = 'rgba(240,248,255,0.85)';
      for (const [px, py, l] of [[0.55, 0.6, 0.06], [0.2, 0.35, 0.09], [0.8, 0.42, 0.05], [0.4, 0.78, 0.07]] as const) { g.beginPath(); g.ellipse(px * w, py * h, l * w, h * 0.012, 0, 0, TAU); g.fill(); }
      break;
    }
    case 'pluto': {
      const a = hex('#8a5a3c'), b = hex('#d8bf9c');
      pixels(g, w, h, (u, v) => mix3(a, b, clamp(fbm(u, v * 0.5, 5, 4, 40) * 1.5 - 0.2)));
      // Tombaugh Regio, the pale heart.
      const x = w * 0.5, y = h * 0.47, s = h * 0.17;
      g.fillStyle = '#f4ead9'; g.beginPath(); g.moveTo(x, y + s * 1.1);
      g.bezierCurveTo(x - s * 1.9, y - s * 0.1, x - s * 0.9, y - s * 1.4, x, y - s * 0.45);
      g.bezierCurveTo(x + s * 0.9, y - s * 1.4, x + s * 1.9, y - s * 0.1, x, y + s * 1.1); g.fill();
      break;
    }
  }
  return toTex(c);
}

/** Saturn-style rings for a RingGeometry of outer radius 1: concentric, with the Cassini gap. */
export function ringFace(stops: [number, string, number][]): Texture {
  const [c, g] = canvas(512, 512);
  for (let i = 0; i < stops.length - 1; i++) {
    const [r0, col, a] = stops[i]!, r1 = stops[i + 1]![0];
    g.beginPath(); g.arc(256, 256, r1 * 256, 0, TAU); g.arc(256, 256, r0 * 256, 0, TAU, true);
    const x = new Color(col); g.fillStyle = `rgba(${x.r * 255 | 0},${x.g * 255 | 0},${x.b * 255 | 0},${a})`; g.fill('evenodd');
  }
  const r = rng(3); g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(256, 256, (stops[0]![0] + r() * (1 - stops[0]![0])) * 256, 0, TAU); g.lineWidth = 0.6; g.strokeStyle = `rgba(0,0,0,${0.25 + r() * 0.4})`; g.stroke(); }
  return toTex(c);
}

/** A soft round glow for haloes and nebula puffs. */
export function glowFace(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)'): Texture {
  const [c, g] = canvas(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, inner); gr.addColorStop(0.35, inner.replace(/[\d.]+\)$/, '0.45)')); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return toTex(c);
}

/* ---------- the sun-lit material ---------- */
export type Sunlit = MeshBasicMaterial & {
  /** Point the day side at this object (its world position). */
  litBy(o: Object3D): void;
  /** Put a ball in the way: its shadow falls here, tinted `col` (black for the Moon's, copper for the Earth's). */
  shadow(o: Object3D | null, r?: number, col?: string): void;
  night: number;
};
const tmpV = new Vector3(), tmpS = new Vector3();
export function sunlit(o: { map?: Texture | null; color?: string; night?: number; transparent?: boolean; opacity?: number } = {}): Sunlit {
  const m = new MeshBasicMaterial({ color: (o.color ?? '#ffffff') as unknown as Color, map: o.map ?? null, toneMapped: false, transparent: !!o.transparent, opacity: o.opacity ?? 1, depthWrite: !o.transparent }) as Sunlit;
  const U = { uSun: { value: new Vector3(-100, 0, 0) }, uOcc: { value: new Vector4(0, 0, 0, 0) }, uOccCol: { value: new Color('#000000') }, uNight: { value: o.night ?? 0.1 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSW_;\nvarying vec3 vSN_;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSW_ = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvSN_ = normalize(mat3(modelMatrix) * normal);');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSW_;\nvarying vec3 vSN_;\nuniform vec3 uSun;\nuniform vec4 uOcc;\nuniform vec3 uOccCol;\nuniform float uNight;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 L_ = normalize(uSun - vSW_);
        float ndl_ = dot(normalize(vSN_), L_);
        float lit_ = smoothstep(-0.03, 0.09, ndl_) * (0.5 + 0.5 * sqrt(max(ndl_, 0.0)));
        vec3 sh_ = vec3(1.0);
        if (uOcc.w > 0.0) {
          vec3 v_ = uOcc.xyz - vSW_; float t_ = dot(v_, L_);
          if (t_ > 0.0) { float d_ = sqrt(max(dot(v_, v_) - t_ * t_, 0.0)); float k_ = 1.0 - smoothstep(uOcc.w * 0.86, uOcc.w * 1.14, d_); sh_ = mix(vec3(1.0), uOccCol, k_); }
        }
        diffuseColor.rgb *= vec3(uNight) + (1.0 - uNight) * lit_ * sh_;`);
  };
  m.customProgramCacheKey = () => 'posora-sunlit-1';
  m.litBy = (s) => { s.getWorldPosition(U.uSun.value); };
  m.shadow = (s, r = 0, col = '#000000') => {
    if (!s || r <= 0) { U.uOcc.value.w = 0; return; }
    s.getWorldPosition(tmpV); s.getWorldScale(tmpS); U.uOcc.value.set(tmpV.x, tmpV.y, tmpV.z, r * tmpS.x); U.uOccCol.value.set(col);
  };
  Object.defineProperty(m, 'night', { get: () => U.uNight.value, set: (v: number) => { U.uNight.value = v; } });
  return m;
}

/** A ball with a painted face, lit by a sun of the scene. */
export function body(k: Kit, kind: Face | null, r: number, pos: V3 = [0, 0, 0], o: { color?: string; night?: number; seg?: number } = {}) {
  const m = sunlit({ map: kind ? face(kind) : null, color: o.color, night: o.night });
  const mesh = k.mesh(new SphereGeometry(r, o.seg ?? 48, Math.round((o.seg ?? 48) * 0.66)), m as unknown as MeshBasicMaterial, pos);
  return Object.assign(mesh, { m });
}

/** A star that makes its own light: face, and a halo that is left out of the framing. */
export function star(k: Kit, r: number, pos: V3 = [0, 0, 0], o: { kind?: Face | null; color?: string; halo?: string; haloSize?: number } = {}) {
  const g = k.group(undefined, pos);
  const keep = k.at; k.at = g;
  const m = new MeshBasicMaterial({ color: (o.color ?? '#ffffff') as unknown as Color, map: o.kind === undefined ? face('sun') : o.kind ? face(o.kind) : null, toneMapped: false });
  const ball = k.mesh(new SphereGeometry(r, 40, 28), m as unknown as MeshBasicMaterial);
  const halo = new Sprite(new SpriteMaterial({ map: glowFace(), color: (o.halo ?? '#ffb347') as unknown as Color, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false, opacity: 0.85 }));
  halo.scale.setScalar(r * (o.haloSize ?? 3.4)); k.nofit(halo); g.add(halo);
  k.at = keep;
  return Object.assign(g, { ball, halo, m });
}

/** A loose halo sprite (glows, puffs). Additive unless told otherwise. */
export function puff(k: Kit, color: string, size: number, pos: V3 = [0, 0, 0], opacity = 0.8, fit = false, additive = true) {
  const s = new Sprite(new SpriteMaterial({ map: glowFace(), color: color as unknown as Color, transparent: true, depthWrite: false, blending: additive ? AdditiveBlending : undefined, toneMapped: false, opacity }));
  s.scale.setScalar(size); s.position.set(...pos); if (!fit) k.nofit(s); k.at.add(s); return s;
}

/** Many little lights: stars, sparks, gas. put(i, x, y, z, size) then done(). Unlit, so they glow. */
export function dots(k: Kit, n: number, r = 0.02, color = '#ffffff', opacity = 1) {
  const mesh = new InstancedMesh(new SphereGeometry(r, 8, 6), new MeshBasicMaterial({ color: color as unknown as Color, toneMapped: false, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 }), n);
  mesh.frustumCulled = false; k.at.add(mesh);
  const M = new Matrix4(), q = new Quaternion(), v = new Vector3(), s = new Vector3(), c = new Color();
  const api = {
    mesh,
    put(i: number, x: number, y: number, z: number, k2 = 1) { M.compose(v.set(x, y, z), q, s.setScalar(Math.max(0.0001, k2))); mesh.setMatrixAt(i, M); },
    tint(i: number, col: string | Color) { mesh.setColorAt(i, c.set(col as Color)); },
    done() { mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; mesh.computeBoundingBox(); mesh.computeBoundingSphere(); },
  };
  for (let i = 0; i < n; i++) api.put(i, 0, 0, 0, 0);
  return api;
}

/** A field of background stars on a wall behind the scene, left out of the framing. */
export function starfield(k: Kit, n = 160, w = 9, h = 6, z = -3.2, y = 1.2, seed = 1) {
  const d = dots(k, n, 0.014, '#ffffff'); const r = rng(seed);
  for (let i = 0; i < n; i++) { d.put(i, (r() - 0.5) * w, y + (r() - 0.5) * h, z - r() * 0.5, 0.5 + Math.pow(r(), 4) * 2.2); d.tint(i, r() < 0.15 ? '#ffd9a8' : r() < 0.3 ? '#bcd4ff' : '#ffffff'); }
  d.done(); k.nofit(d.mesh); return d;
}

/** A thin orbit line lying in the x-z plane (or any plane, via rot). */
export function orbit(k: Kit, r: number, pos: V3 = [0, 0, 0], color = '#8090c0', opacity = 0.5, rot: V3 = [-Math.PI / 2, 0, 0], w = 0.012) {
  return k.mesh(new RingGeometry(r - w, r + w, 128), new MeshBasicMaterial({ color: color as unknown as Color, transparent: true, opacity, side: DoubleSide, depthWrite: false, toneMapped: false }), pos, rot);
}

/** A flat panel of plain colour that ignores the lights (sky, a screen, a backdrop). */
export function flat(color: string, opacity = 1) {
  return new MeshBasicMaterial({ color: color as unknown as Color, transparent: opacity < 1, opacity, side: DoubleSide, depthWrite: opacity >= 1, toneMapped: false });
}

/** Light every sun-lit material from `sun` each frame. */
export function lightAll(sun: Object3D, ...ms: Sunlit[]) { for (const m of ms) m.litBy(sun); }

export type { Mesh };

/** A glass thermometer standing on its bulb. set(0..1, colour). */
export function thermo(k: Kit, pos: V3, h = 1.8) {
  const g = k.group(undefined, pos); const keep = k.at; k.at = g;
  k.rod(new MeshBasicMaterial({ color: '#cfe0f2' as unknown as Color, transparent: true, opacity: 0.22, depthWrite: false }), 0.11, h, [0, h / 2 + 0.12, 0]);
  const fillM = flat('#ff5a4a');
  k.ball(fillM, 0.17, [0, 0.12, 0]);
  const fill = k.rod(fillM, 0.065, 1, [0, 0, 0]);
  k.at = keep;
  return Object.assign(g, {
    set(v: number, col?: string) { const l = Math.max(0.02, clamp(v)) * h; fill.scale.y = l; fill.position.y = 0.12 + l / 2; if (col) fillM.color.set(col); },
    /** Height of a reading v above the group's origin, for marks beside it. */
    at(v: number) { return 0.12 + clamp(v) * h; },
  });
}

/** A ring of plain light, facing the viewer unless turned. */
export function halo(k: Kit, color: string, rIn: number, rOut: number, pos: V3 = [0, 0, 0], opacity = 0.9, rot: V3 = [0, 0, 0]) {
  return k.mesh(new RingGeometry(rIn, rOut, 64), new MeshBasicMaterial({ color: color as unknown as Color, transparent: true, opacity, side: DoubleSide, depthWrite: false, toneMapped: false }), pos, rot);
}

/** Set the opacity or colour of any mesh or sprite's single material. */
export const fade = (o: { material: unknown }, v: number) => { (o.material as { opacity: number }).opacity = v; };
export const paint = (o: { material: unknown }, c: string) => { (o.material as { color: Color }).color.set(c as unknown as Color); };

/**
 * Build the rest of the scene inside a group lifted well above the floor.
 *
 * The stage keeps a faint shadow-catching disc at y = 0, sized to the scene.
 * Under a ball on a ramp it reads as a floor; under a planet on a dark sky it
 * reads as a grey dome. Lifting the whole picture puts the disc below the
 * frame, so space scenes keep their sky. Keep `eye` low and tilt diagrams
 * toward the viewer instead of looking down on them, or the disc comes back.
 */
export function lift(k: Kit, y = 6) { const g = k.group(undefined, [0, y, 0]); k.at = g; return g; }
