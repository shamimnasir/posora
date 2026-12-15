/**
 * Shared props for the discovery world: a figure in period dress (never a
 * likeness of anyone), a bench, a potted plant that grows and leans, a desk
 * lamp, a glass beaker with liquid, and a flat "view circle" for what an
 * instrument shows.
 */
import { type Kit, type V3, type Person, type Group, mat, glass, glow, TAU } from './kit';

export type Sage = Person;
/**
 * A small figure in the dress of an earlier time: a long panjabi or coat over
 * dhoti or trousers. Glasses, moustache and grey hair are only period detail.
 */
export function sage(k: Kit, o: { coat?: string; lower?: string; grey?: boolean; glasses?: boolean; tache?: boolean; scale?: number; skin?: string; kurta?: boolean } = {}, pos: V3 = [0, 0, 0], turn = 0): Sage {
  const coat = o.coat ?? '#efe6d2';
  const p = k.person({ shirt: coat, lower: o.lower ?? '#e9e1cf', grey: o.grey, skin: o.skin ?? '#a87650' }, pos, turn);
  const keep = k.at;
  k.at = p;
  if (o.kurta !== false) k.lathe(coat, [[0.214, 0.6], [0.232, 0.45], [0.25, 0.3], [0.001, 0.3]]);
  k.at = p.head;
  if (o.glasses) for (const s of [-1, 1]) k.ring('#2a2a2a', 0.052, 0.009, [s * 0.082, 0.015, 0.228], [0, 0, 0]);
  if (o.tache) k.box(o.grey ? '#d5d8de' : '#241a16', 0.15, 0.032, 0.03, [0, -0.055, 0.222]);
  k.at = keep;
  p.scale.setScalar(o.scale ?? 0.72);
  return p;
}

/** A plain wooden bench, top surface at height h. */
export function bench(k: Kit, w = 3, d = 1.1, h = 0.7, pos: V3 = [0, 0, 0], c = '#8a6a4a'): Group {
  return k.group(() => {
    k.box(c, w, 0.08, d, [0, h - 0.04, 0]);
    for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) for (const z of [-d / 2 + 0.1, d / 2 - 0.1]) k.box('#6a4e34', 0.08, h - 0.08, 0.08, [x, (h - 0.08) / 2, z]);
  }, pos);
}

export type Plant = { g: Group; set(h: number, lean?: number): void };
/** A potted seedling. set(height, lean in radians) re-grows the stem; leaves follow it. */
export function plant(k: Kit, pos: V3, pot = '#b8643c', leaf = '#4caf50'): Plant {
  const g = k.group(undefined, pos);
  const keep = k.at; k.at = g;
  k.lathe(pot, [[0.001, 0], [0.16, 0], [0.21, 0.3], [0.235, 0.32], [0.001, 0.32]]);
  k.disc('#4a3424', 0.205, [0, 0.322, 0]);
  const stem = k.tube('#3f8f3a', [[0, 0.32, 0], [0, 0.5, 0], [0, 0.7, 0]], 0.028);
  const lm = mat(leaf);
  const leaves = [0, 1, 2, 3, 4].map(() => k.ball(lm, 0.1));
  k.at = keep;
  return {
    g,
    set(h, lean = 0) {
      const pts: V3[] = [[0, 0.31, 0]]; let x = 0, y = 0.31; const ds = Math.max(0.02, h) / 5;
      for (let i = 1; i <= 5; i++) { const a = lean * (i / 5) ** 1.1; x += Math.sin(a) * ds; y += Math.cos(a) * ds; pts.push([x, y, 0]); }
      k.bend(stem, pts, 0.028);
      leaves.forEach((l, i) => {
        const at = pts[Math.min(5, i + 1)]!, side = i === 4 ? 0 : i % 2 ? 1 : -1, a = lean * ((i + 1) / 5) ** 1.1;
        const s = 0.55 + Math.min(1, h / 0.8) * 0.6;
        l.position.set(at[0] + side * 0.1 * s * Math.cos(a), at[1] - side * 0.1 * s * Math.sin(a) + (side ? 0 : 0.04), side ? 0.02 : 0);
        l.scale.set(1.1 * s, 0.42 * s, 0.7 * s); l.rotation.set(0, 0, side * 0.5 - a);
        l.visible = h > 0.05 * (i + 1);
      });
    },
  };
}

/** A desk lamp whose shade points down at its foot. Returns the group and the glowing bulb material. */
export function lamp(k: Kit, pos: V3, flip = false) {
  const bulb = glow('#fff3b0');
  const s = flip ? -1 : 1;
  const g = k.group(() => {
    k.rod('#3b4252', 0.2, 0.05, [0, 0.025, 0]);
    k.rod('#5a6377', 0.025, 1.3, [0, 0.67, 0]);
    k.rod('#5a6377', 0.022, 0.55, [s * 0.25, 1.32, 0], [0, 0, s * Math.PI / 2]);
    k.taper('#e0a23a', 0.06, 0.2, 0.2, [s * 0.52, 1.22, 0]);
    k.ball(bulb, 0.08, [s * 0.52, 1.12, 0]);
  }, pos);
  return { g, bulb };
}

/** A glass beaker of radius r and height h, standing on the floor of its group, with a liquid that .fill(0..1) sets. */
export function beaker(k: Kit, r: number, h: number, pos: V3, liquid = '#6fc3ff') {
  const m = mat(liquid, { transparent: true, opacity: 0.72, roughness: 0.15 });
  let liq!: ReturnType<Kit['rod']>;
  const g = k.group(() => {
    k.lathe(glass('#d8ecf6', 0.28), [[0.001, 0], [r, 0], [r, h], [r * 1.06, h + 0.02]]);
    liq = k.rod(m, r * 0.94, 1, [0, 0.5, 0]);
  }, pos);
  const fill = (v: number) => { const y = Math.max(0.002, v * h * 0.96); liq.scale.y = y; liq.position.y = y / 2 + 0.005; liq.visible = v > 0.005; };
  fill(0.5);
  return { g, liquid: m, fill };
}

/**
 * A round "what you see through it" window standing up: a dark disc with a
 * rim. Contents are added to the returned group; keep them within radius r.
 */
export function viewCircle(k: Kit, r: number, pos: V3, bg = '#0d1422', rim = '#c9d3e6'): Group {
  return k.group(() => {
    k.disc(mat(bg, { roughness: 1 }), r, [0, 0, -0.02], [0, 0, 0]);
    k.ring(mat(rim, { metalness: 0.4, roughness: 0.4 }), r, 0.035, [0, 0, 0], [0, 0, 0]);
  }, pos);
}

/** Position on a circle of radius r in the xy plane. */
export const onCircle = (r: number, a: number): [number, number] => [Math.cos(a) * r, Math.sin(a) * r];
export { TAU };
