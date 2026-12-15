/**
 * The scene kit: what one item's own interactive model is built from.
 *
 * Before this, sixty-three of the eighty-seven categories drew one shared
 * scene. A child who picked জড়তা, then ঘর্ষণ, then ভরবেগ saw the same ramp
 * three times with a different emoji on it. Every item now has a scene of its
 * own, and every scene is a small experiment: one slider that changes one real
 * thing, a sentence that says what just happened, something to tap, and
 * challenges that can only be met by understanding the cause.
 *
 * Scenes live in `items/<world>-<category index>.ts`, one module per category,
 * so opening physics never downloads the other ten worlds.
 *
 * The world a scene is built in: y = 0 is the floor, the viewer looks down -z
 * from the front, and about 4.5 wide by 3 tall is a comfortable composition.
 * The stage measures the scene at several slider positions and frames it, so
 * nothing has to be positioned for a particular screen.
 */
import {
  Group, Mesh, Object3D, Color, Vector3, Shape, Path, Curve, CatmullRomCurve3, CanvasTexture, Sprite, SpriteMaterial,
  SphereGeometry, BoxGeometry, CylinderGeometry, ConeGeometry, TorusGeometry, CircleGeometry, PlaneGeometry, RingGeometry,
  TubeGeometry, LatheGeometry, ExtrudeGeometry, IcosahedronGeometry, OctahedronGeometry, BufferGeometry,
  MeshStandardMaterial, MeshBasicMaterial, DoubleSide, InstancedMesh, Matrix4, Quaternion, Vector2, SRGBColorSpace,
} from 'three';
import { stylise } from '../render';
import { LICENSED_FIGURES } from '../licensed-figures';
import { loadLicensedModel } from '../model-loader';
import { iconFont, withIconFont } from '../../../lib/icon-font';
import { bn } from '../../../lib/bn';

export { bn };
export type V3 = [number, number, number];
type Col = string | Color;
type Opt = Record<string, unknown>;

/* ---------- numbers ---------- */
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 before `a`, 1 after `b`, smooth between. The workhorse for staging a story along the slider. */
export const ramp = (p: number, a: number, b: number) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
/** 1 inside [a, b], fading to 0 over `soft` on both sides. */
export const band = (p: number, a: number, b: number, soft = 0.06) => ramp(p, a - soft, a) * (1 - ramp(p, b, b + soft));
/** Which of n equal steps the slider is on: 0..n-1. */
export const step = (p: number, n: number) => Math.min(n - 1, Math.floor(clamp(p, 0, 0.9999) * n));
/** Pick one entry of a list by slider position. */
export const pick = <T>(p: number, list: readonly T[]): T => list[step(p, list.length)]!;
/** A number in Bangla digits with n decimals. */
export const num = (v: number, d = 0) => bn(v.toFixed(d));
export const mixc = (a: Col, b: Col, t: number) => new Color(a).lerp(new Color(b), clamp(t));
export const TAU = Math.PI * 2;

/* ---------- materials ---------- */
export const mat = (c: Col, o: Opt = {}) => stylise(new MeshStandardMaterial({ color: c as Color, roughness: 0.62, metalness: 0, envMapIntensity: 0.8, ...o }));
export const metal = (c: Col, o: Opt = {}) => new MeshStandardMaterial({ color: c as Color, roughness: 0.3, metalness: 0.8, ...o });
export const glass = (c: Col = '#d8ecf6', opacity = 0.2) => new MeshStandardMaterial({ color: c as Color, roughness: 0.06, metalness: 0.1, transparent: true, opacity, side: DoubleSide, depthWrite: false });
export const glow = (c: Col, opacity = 1) => new MeshBasicMaterial({ color: c as Color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, toneMapped: false });

/* ---------- Bangla text painted onto a texture ---------- */
const FONT = '"Noto Sans Bengali", "Noto Emoji", sans-serif';
function textTexture(draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, w: number, h: number, icon = false): CanvasTexture {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  const tex = new CanvasTexture(c); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 4;
  const paint = () => { g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h); tex.needsUpdate = true; };
  paint();
  if (icon) withIconFont(paint);
  return tex;
}
/** Split on \n and shrink until the longest line fits. */
function fitText(g: CanvasRenderingContext2D, text: string, w: number, h: number, weight = 700) {
  const lines = text.split('\n');
  let px = Math.min(h / (lines.length * 1.3), h * 0.78);
  g.font = `${weight} ${px}px ${FONT}`;
  const widest = Math.max(1, ...lines.map((l) => g.measureText(l).width));
  if (widest > w) { px *= w / widest; g.font = `${weight} ${px}px ${FONT}`; }
  return { lines, px };
}

export type Label = Sprite & { set(text: string): void };
export type Person = Group & {
  /** -1 crying sad, 0 neutral, 1 beaming. */
  mood(v: number): void;
  /** Arms: 0 hanging, 1 straight out, 2 raised above the head. */
  arms(left: number, right?: number): void;
  head: Group;
};
export type Arrow = Group & { set(length: number): void };
export type Swarm = { mesh: InstancedMesh; put(i: number, x: number, y: number, z: number, s?: number): void; tint(i: number, c: Col): void; done(): void };

/** Everything a scene is drawn with. Every call adds to `k.at` (the root, unless inside `k.into`). */
export class Kit {
  readonly root = new Group();
  at: Object3D = this.root;
  constructor(readonly hue: string, private readonly onAsset: () => void = () => {}) {}

  /** Build inside a sub-group and get the group back, to move it as one thing. */
  group(fn?: (g: Group) => void, pos: V3 = [0, 0, 0]): Group {
    const g = new Group(); g.position.set(...pos); this.at.add(g);
    if (fn) { const keep = this.at; this.at = g; try { fn(g); } finally { this.at = keep; } }
    return g;
  }
  /** Add any object, positioned and turned. */
  add<T extends Object3D>(o: T, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0]): T {
    o.position.set(...pos); o.rotation.set(...rot); this.at.add(o); return o;
  }
  mesh(g: BufferGeometry, m: Col | MeshStandardMaterial | MeshBasicMaterial, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0]): Mesh<BufferGeometry, MeshStandardMaterial> {
    const material = typeof m === 'string' || m instanceof Color ? mat(m) : m;
    return this.add(new Mesh(g, material as MeshStandardMaterial), pos, rot);
  }

  /* solids: position is the centre unless it says otherwise */
  ball(c: Col | MeshStandardMaterial | MeshBasicMaterial, r: number, pos?: V3) { return this.mesh(new SphereGeometry(r, 28, 20), c, pos); }
  /** A box with its edges taken off. */
  box(c: Col | MeshStandardMaterial | MeshBasicMaterial, w: number, h: number, d: number, pos?: V3, rot?: V3) {
    const thin = Math.min(w, h, d) < 0.03;
    if (thin) return this.mesh(new BoxGeometry(w, h, d), c, pos, rot);
    const b = Math.min(0.045, Math.min(w, h, d) * 0.18), W = w / 2 - b, H = h / 2 - b;
    const s = new Shape(); s.moveTo(-W, -H); s.lineTo(W, -H); s.lineTo(W, H); s.lineTo(-W, H); s.closePath();
    const g = new ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 1 });
    g.translate(0, 0, -(d - b * 2) / 2);
    return this.mesh(g, c, pos, rot);
  }
  rod(c: Col | MeshStandardMaterial | MeshBasicMaterial, r: number, h: number, pos?: V3, rot?: V3) { return this.mesh(new CylinderGeometry(r, r, h, 28), c, pos, rot); }
  taper(c: Col | MeshStandardMaterial | MeshBasicMaterial, rTop: number, rBottom: number, h: number, pos?: V3, rot?: V3) { return this.mesh(new CylinderGeometry(rTop, rBottom, h, 28), c, pos, rot); }
  cone(c: Col | MeshStandardMaterial | MeshBasicMaterial, r: number, h: number, pos?: V3, rot?: V3) { return this.mesh(new ConeGeometry(r, h, 28), c, pos, rot); }
  /** A ring lying flat. Pass rot [0,0,0] to stand it up like a wheel. */
  ring(c: Col | MeshStandardMaterial | MeshBasicMaterial, r: number, tube: number, pos?: V3, rot: V3 = [-Math.PI / 2, 0, 0], arc = TAU) { return this.mesh(new TorusGeometry(r, tube, 12, 56, arc), c, pos, rot); }
  /** A flat disc lying on the floor. */
  disc(c: Col | MeshStandardMaterial | MeshBasicMaterial, r: number, pos?: V3, rot: V3 = [-Math.PI / 2, 0, 0]) {
    const m = typeof c === 'string' || c instanceof Color ? mat(c, { side: DoubleSide }) : c;
    return this.mesh(new CircleGeometry(r, 48), m, pos, rot);
  }
  /** A flat annulus, standing up facing the viewer by default. */
  annulus(c: Col, rIn: number, rOut: number, pos?: V3, rot?: V3) { return this.mesh(new RingGeometry(rIn, rOut, 56), mat(c, { side: DoubleSide }), pos, rot); }
  /** A flat card standing up, facing the viewer. */
  plane(c: Col | MeshStandardMaterial | MeshBasicMaterial, w: number, h: number, pos?: V3, rot?: V3) {
    const m = typeof c === 'string' || c instanceof Color ? mat(c, { side: DoubleSide }) : c;
    return this.mesh(new PlaneGeometry(w, h), m, pos, rot);
  }
  ico(c: Col | MeshStandardMaterial, r: number, pos?: V3, detail = 0) { return this.mesh(new IcosahedronGeometry(r, detail), c, pos); }
  octa(c: Col | MeshStandardMaterial, r: number, pos?: V3) { return this.mesh(new OctahedronGeometry(r), c, pos); }
  /** A smooth tube through points. `live` tubes can be re-bent with k.bend(). */
  tube(c: Col | MeshStandardMaterial | MeshBasicMaterial, pts: V3[], r = 0.05, closed = false, pos?: V3) {
    const curve = new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), closed);
    return this.mesh(new TubeGeometry(curve, Math.max(12, pts.length * 8), r, 10, closed), c, pos);
  }
  /** Re-bend a tube made with k.tube. Cheap enough for one or two per frame. */
  bend(m: Mesh, pts: V3[], r = 0.05) {
    const curve = new CatmullRomCurve3(pts.map((p) => new Vector3(...p)));
    m.geometry.dispose(); m.geometry = new TubeGeometry(curve, Math.max(12, pts.length * 5), r, 8);
  }
  /** Turn a profile [radius, height][] round the y axis: pots, bowls, bulbs, bottles. */
  lathe(c: Col | MeshStandardMaterial, profile: [number, number][], pos?: V3, o: Opt = {}) {
    const m = typeof c === 'string' || c instanceof Color ? mat(c, { side: DoubleSide, ...o }) : c;
    return this.mesh(new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), 40), m, pos);
  }
  /** Extrude a flat outline [x, y][] by `depth`, standing up facing the viewer. Smooth = curved outline. */
  shape(c: Col | MeshStandardMaterial, pts: [number, number][], depth = 0.12, pos?: V3, rot?: V3, smooth = false, hole?: [number, number][]) {
    const s = new Shape();
    if (smooth) { const v = pts.map(([x, y]) => new Vector2(x, y)); s.moveTo(v[0]!.x, v[0]!.y); s.splineThru([...v.slice(1), v[0]!]); }
    else { pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); }
    if (hole) { const h = new Path(); hole.forEach(([x, y], i) => (i ? h.lineTo(x, y) : h.moveTo(x, y))); h.closePath(); s.holes.push(h); }
    const b = Math.min(0.03, depth * 0.25);
    const g = new ExtrudeGeometry(s, { depth: Math.max(0.001, depth - 2 * b), bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 10 });
    g.translate(0, 0, -depth / 2 + b);
    return this.mesh(g, c, pos, rot);
  }
  /** A pie slice lying flat: start and length in radians. */
  slice(c: Col, r: number, start: number, len: number, h = 0.2, pos?: V3) { return this.mesh(new CylinderGeometry(r, r, h, 40, 1, false, start, Math.max(0.0001, len)), c, pos); }

  /* words */
  /** A floating word that always faces the viewer. `size` is its height in the scene. Change it with .set(). */
  text(text: string, size = 0.32, pos: V3 = [0, 0, 0], color = '#ffffff', pill: string | null = 'rgba(9,14,24,0.82)'): Label {
    const W = 900, H = 150; let now = text; size *= 1.3;
    const tex = textTexture((g) => {
      const { lines, px } = fitText(g, now, W - 80, H - 18);
      if (pill && now) {
        const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 64, x = (W - w) / 2;
        g.beginPath(); g.roundRect(x, 8, w, H - 16, 56); g.fillStyle = pill; g.fill();
      }
      g.fillStyle = color;
      lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + 6 + (i - (lines.length - 1) / 2) * px * 1.25));
    }, W, H, true);
    const s = new Sprite(new SpriteMaterial({ map: tex, transparent: true, depthTest: false, toneMapped: false })) as unknown as Label;
    s.scale.set(size * (W / H), size, 1); s.renderOrder = 20; s.userData.text = true;
    // Only the painted pill counts for framing, not the transparent margins.
    s.userData.halfW = () => {
      const g = (tex.image as HTMLCanvasElement).getContext('2d')!;
      const { lines } = fitText(g, now, W - 80, H - 18);
      return (Math.max(...lines.map((l) => g.measureText(l).width)) + 64) / W / 2 * size * (W / H);
    };
    s.set = (t: string) => {
      if (t === now) return; now = t;
      const g = (tex.image as HTMLCanvasElement).getContext('2d')!;
      g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
      const { lines, px } = fitText(g, now, W - 80, H - 18);
      if (pill && now) { const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 64; g.beginPath(); g.roundRect((W - w) / 2, 8, w, H - 16, 56); g.fillStyle = pill; g.fill(); }
      g.fillStyle = color; lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + 6 + (i - (lines.length - 1) / 2) * px * 1.25));
      tex.needsUpdate = true;
    };
    s.position.set(...pos); this.at.add(s); return s;
  }
  /** One icon glyph facing the viewer. Use sparingly: a built object teaches more than a glyph. */
  icon(e: string, size = 0.5, pos: V3 = [0, 0, 0], color = '#ffffff'): Sprite {
    const tex = textTexture((g) => { g.font = iconFont(170); g.fillStyle = color; g.fillText(e, 128, 140); }, 256, 256, true);
    const s = new Sprite(new SpriteMaterial({ map: tex, transparent: true, toneMapped: false }));
    s.scale.setScalar(size); s.position.set(...pos); this.at.add(s); return s;
  }
  /** A solid tile with writing on its front: letters, signs, coins, notes, word cards. Returns the group. */
  tile(text: string, w = 0.7, h = 0.7, pos: V3 = [0, 0, 0], color = '#fdf6e3', ink = '#1d2433', depth = 0.12): Group & { set(t: string): void; face: Mesh } {
    const g = new Group() as Group & { set(t: string): void; face: Mesh };
    const keep = this.at; this.at = g;
    this.box(color, w, h, depth);
    const W = 512, H = Math.max(64, Math.round(512 * h / w)); let now = text;
    const tex = textTexture((c) => {
      const { lines, px } = fitText(c, now, W * 0.84, H * 0.86, 800);
      c.fillStyle = ink; lines.forEach((l, i) => c.fillText(l, W / 2, H / 2 + px * 0.05 + (i - (lines.length - 1) / 2) * px * 1.25));
    }, W, H, true);
    const face = this.mesh(new PlaneGeometry(w * 0.96, h * 0.96), new MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }), [0, 0, depth / 2 + 0.006]);
    this.at = keep; g.face = face;
    g.set = (t: string) => {
      if (t === now) return; now = t;
      const c = (tex.image as HTMLCanvasElement).getContext('2d')!; c.clearRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle';
      const { lines, px } = fitText(c, now, W * 0.84, H * 0.86, 800);
      c.fillStyle = ink; lines.forEach((l, i) => c.fillText(l, W / 2, H / 2 + px * 0.05 + (i - (lines.length - 1) / 2) * px * 1.25)); tex.needsUpdate = true;
    };
    g.position.set(...pos); this.at.add(g); return g;
  }

  /* ready-made things */
  /** A straight arrow pointing along `dir`; .set(length) grows it, 0 hides it. Forces, flows, directions. */
  arrow(c: Col, dir: V3 = [1, 0, 0], pos: V3 = [0, 0, 0], thick = 0.05): Arrow {
    const g = new Group() as Arrow; const keep = this.at; this.at = g;
    const m = mat(c, { emissive: new Color(c), emissiveIntensity: 0.35 });
    const shaft = this.mesh(new CylinderGeometry(thick, thick, 1, 16), m), tip = this.mesh(new ConeGeometry(thick * 2.6, thick * 5, 20), m);
    this.at = keep;
    g.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(...dir).normalize());
    g.position.set(...pos);
    g.set = (len: number) => {
      const l = Math.max(0, len); g.visible = l > 0.03; const head = Math.min(thick * 5, l * 0.6);
      shaft.scale.y = Math.max(0.001, l - head); shaft.position.y = (l - head) / 2; tip.position.y = l - head / 2; tip.scale.setScalar(head / (thick * 5) || 0.001);
    };
    g.set(1); this.at.add(g); return g;
  }
  /** A small person, about 1.5 tall, feet on the floor, facing the viewer. */
  person(o: { shirt?: string; skin?: string; hair?: string; scale?: number; long?: boolean; lower?: string; grey?: boolean } = {}, pos: V3 = [0, 0, 0], turn = 0): Person {
    const { shirt = this.hue, skin = '#b98259', hair = o.grey ? '#c9ccd2' : '#241a16', scale = 1, long = false, lower = '#39465f' } = o;
    const g = new Group() as Person; const keep = this.at; this.at = g;
    for (const s of [-1, 1]) { this.taper(lower, 0.085, 0.075, 0.5, [s * 0.1, 0.27, 0]); this.box('#2a2430', 0.13, 0.07, 0.22, [s * 0.1, 0.035, 0.03]); }
    if (long) this.lathe(shirt, [[0, 0.28], [0.27, 0.28], [0.23, 0.6], [0.2, 0.85], [0.17, 0.98], [0, 1.0]]);
    else this.lathe(shirt, [[0, 0.44], [0.2, 0.44], [0.22, 0.6], [0.215, 0.82], [0.16, 0.97], [0, 1.0]]);
    this.rod(skin, 0.06, 0.1, [0, 1.02, 0]);
    const limbs: Group[] = [];
    for (const s of [-1, 1]) limbs.push(this.group(() => { this.taper(shirt, 0.055, 0.062, 0.24, [0, -0.12, 0]); this.taper(skin, 0.04, 0.05, 0.22, [0, -0.33, 0]); this.ball(skin, 0.06, [0, -0.46, 0]); }, [s * 0.215, 0.9, 0]));
    const head = this.group(() => {
      this.ball(skin, 0.235, [0, 0, 0]).scale.set(0.94, 1.04, 0.96);
      for (const s of [-1, 1]) this.ball(skin, 0.045, [s * 0.222, -0.01, 0]);
      const cap = this.mesh(new SphereGeometry(0.25, 28, 16, 0, TAU, 0, Math.PI * 0.5), hair, [0, 0.03, -0.025], [-0.28, 0, 0]); cap.scale.set(0.98, 1.0, 1.0);
      if (long) { this.ball(hair, 0.22, [0, -0.06, -0.1]).scale.set(1.05, 1.25, 0.7); }
      for (const s of [-1, 1]) { this.ball('#ffffff', 0.04, [s * 0.082, 0.015, 0.2]).scale.z = 0.5; this.ball('#15131a', 0.024, [s * 0.082, 0.012, 0.222]).scale.z = 0.5; }
    }, [0, 1.29, 0]);
    this.at = head;
    const brow = [-1, 1].map((s) => this.box(hair, 0.085, 0.018, 0.02, [s * 0.084, 0.085, 0.214]));
    const ink = new MeshBasicMaterial({ color: '#5a1f22' });
    const smile = this.mesh(new TorusGeometry(0.07, 0.013, 8, 20, Math.PI), ink, [0, -0.07, 0.213], [0.12, 0, Math.PI]);
    const frown = this.mesh(new TorusGeometry(0.055, 0.013, 8, 20, Math.PI), ink, [0, -0.135, 0.2], [0.12, 0, 0]);
    const flat = this.box(ink as unknown as MeshStandardMaterial, 0.1, 0.018, 0.016, [0, -0.1, 0.216]);
    const tears = [-1, 1].map((s) => this.ball(mat('#9ad4ff', { roughness: 0.1 }), 0.02, [s * 0.1, -0.05, 0.215]));
    this.at = keep;
    g.head = head;
    g.mood = (v) => {
      smile.visible = v > 0.15; frown.visible = v < -0.15; flat.visible = !smile.visible && !frown.visible;
      smile.scale.set(0.75 + 0.35 * clamp(v), 0.45 + 0.75 * clamp(v), 1); frown.scale.set(0.8 + 0.3 * clamp(-v), 0.5 + 0.6 * clamp(-v), 1);
      brow.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * clamp(-v) * 0.45; b.position.y = 0.085 + clamp(v) * 0.02; });
      tears.forEach((x) => { x.visible = v < -0.7; });
    };
    g.arms = (l, r = l) => limbs.forEach((a, i) => { const v = i ? r : l; a.rotation.z = (i ? 1 : -1) * (0.12 + v * 1.36); });
    g.mood(0.4); g.arms(0); g.scale.setScalar(scale); g.position.set(...pos); g.rotation.y = turn; this.at.add(g); return g;
  }
  /** One of the older hand-drawn figures (figures.ts), about 1 unit, standing on its base. Fetched when first used. */
  figure(name: string, pos: V3 = [0, 0, 0], scale = 1, turn = 0): Group {
    const g = new Group(); g.position.set(...pos); g.scale.setScalar(scale); g.rotation.y = turn; this.at.add(g);
    const hold = new Mesh(new BoxGeometry(0.8, 1, 0.8), new MeshBasicMaterial({ visible: false })); hold.position.y = 0.5; hold.userData.hold = true; g.add(hold);
    void import('../figures').then(({ FIGURES }) => {
      g.remove(hold); const f = FIGURES[name]; if (!f) { console.error(`No figure called ${name}`); return; }
      f(g); this.onAsset();
    });
    return g;
  }
  /**
   * A licensed model from licensed-figures.ts, standing on the floor of the
   * returned group. `size` is its longest side in scene units. Attribution is
   * shown automatically by the page from the model's url, so never use one
   * for something it is not.
   */
  model(key: string, size = 1.6, pos: V3 = [0, 0, 0], turn = 0): Group {
    const f = LICENSED_FIGURES[key]; if (!f) throw new Error(`No licensed model called ${key}`);
    const g = new Group(); g.position.set(...pos); g.rotation.y = turn; this.at.add(g);
    g.userData.licensed = f.url; (this.root.userData.licensed ??= []).push(f.url);
    // Hold its place so the camera is right before the download lands.
    const hold = new Mesh(new BoxGeometry(size * 0.7, size * 0.7, size * 0.7), new MeshBasicMaterial({ visible: false })); hold.position.y = size * 0.35; hold.userData.hold = true; g.add(hold);
    void loadLicensedModel(f.url, g, { height: size, fitAxis: 'longest', rotationX: f.rotationX, rotationY: f.rotationY, rotationZ: f.rotationZ, colorBoost: f.colorBoost, colorTint: f.colorTint, leafShadows: f.leafShadows, centerOnFloor: true, playAnimations: f.playAnimations, animationClip: f.animationClip })
      .then((m) => { if (m) g.remove(hold); g.userData.loaded = !!m; this.onAsset(); });
    return g;
  }
  /** Many small identical things drawn cheaply: grains, drops, molecules, seeds. Call put() for each, then done(). */
  swarm(c: Col, n: number, r = 0.06, kind: 'ball' | 'box' | 'drop' = 'ball', o: Opt = {}): Swarm {
    const geo = kind === 'box' ? new BoxGeometry(r * 2, r * 2, r * 2) : kind === 'drop' ? new ConeGeometry(r, r * 3.2, 10) : new SphereGeometry(r, 14, 10);
    const mesh = new InstancedMesh(geo, mat(c, o), n); mesh.frustumCulled = false; this.at.add(mesh);
    const m = new Matrix4(), q = new Quaternion(), v = new Vector3(), s = new Vector3();
    const api: Swarm = {
      mesh,
      put(i, x, y, z, k = 1) { m.compose(v.set(x, y, z), q, s.setScalar(Math.max(0.0001, k))); mesh.setMatrixAt(i, m); },
      tint(i, col) { mesh.setColorAt(i, new Color(col)); if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; },
      done() { mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingBox(); mesh.computeBoundingSphere(); },
    };
    for (let i = 0; i < n; i++) api.put(i, 0, 0, 0, 0); return api;
  }
  /** Bars that show an amount: .set(0..1) and a word under each. */
  bar(c: Col, w = 0.34, h = 1.6, pos: V3 = [0, 0, 0], label = ''): Group & { set(v: number): void } {
    const g = new Group() as Group & { set(v: number): void }; const keep = this.at; this.at = g;
    this.box(glass('#b9c7dd', 0.16), w, h, w, [0, h / 2, 0]); const fill = this.box(c, w * 0.8, 1, w * 0.8, [0, 0, 0]);
    if (label) this.text(label, 0.24, [0, -0.2, 0]);
    this.at = keep; g.set = (v) => { const k = Math.max(0.01, clamp(v)) * h; fill.scale.y = k; fill.position.y = k / 2; }; g.set(0.5); g.position.set(...pos); this.at.add(g); return g;
  }
  /** Keep an object out of the camera's framing (rays, skies, things that fly far away). */
  nofit<T extends Object3D>(o: T): T { o.userData.nofit = true; return o; }
}

/* ---------- what a scene is ---------- */
export type Goal = {
  /** What to do, as a question that needs the idea to answer, not "move to 40%". */
  ask: string;
  /** The slider range that answers it. The start position must be outside it. */
  at: [number, number];
  /** Said when it is met: why that was the answer. */
  yes: string;
};
export type Live = ((p: number, t: number, dt: number) => void) | {
  /** Called every frame. p is the slider 0..1, t seconds since the scene opened. */
  update(p: number, t: number, dt: number): void;
  /** Called when the model (or the tap button) is tapped. */
  poke?(): void;
};
export type ItemScene = {
  /** What the slider changes, in a child's words. */
  ctl: string;
  /** What the two ends of the slider mean. */
  ends: [string, string];
  /** Where the slider opens. Default 0.1. */
  start?: number;
  /** Snap to this many positions, for things that come in kinds rather than amounts. */
  steps?: number;
  /** What tapping the model does, as a button label. Required when `poke` exists. */
  tap?: string;
  /** One sentence that changes with the slider: what is happening now, and why. */
  say(p: number): string;
  /** One to three challenges. */
  goals: Goal[];
  /** Camera height angle in degrees. Default 12; use more for things seen from above. */
  eye?: number;
  build(k: Kit): Live;
};
export type CategoryScenes = Record<string, ItemScene>;
export type { Group, Mesh, Object3D };
export { Vector3, Color, Curve, Mesh as MeshClass };
