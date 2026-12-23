import { GIRIH_CELL, girihLines } from "./light-forms.ts";
import { TAU, add, between, len, norm, onSphere, pack, rngOf, spread, sub, type Form, type Light, type Seg, type V3 } from "./light-kit.ts";

/**
 * The Ramadan lantern of the start page: an octagonal fanous of brass and glass. Eight sides, each pierced with the
 * page's eight-fold pattern (girihLines, Hankin 67.5°), one star wide and three stars high; roof, dome and bowl carry
 * the same pattern, growing smaller with them. Pure geometry: the mesh for the solid lantern and the lights that
 * assemble to it. Reference size = 1 unit; the flame is near y = 0, the whole lantern about 2 units high.
 */

/** Half the opening angle of one side. */
const HALF = Math.PI / 8;
/** Share of a side's width that is pierced; the rest is frame. */
export const FIELD = 0.87;
export const FLAME_Y = -0.1;
/** Inner radius (apothem) and ends of the straight body; the thrown pattern (lantern-pass.ts) uses the same numbers. */
export const BODY = { a: 0.3, low: -0.355, high: 0.325 };
/** Where the chain begins. */
export const HOOK_Y = 1.2;

type Band = { round?: boolean; pierced?: boolean; at: [a: number, y: number][] };
const BANDS: Band[] = [
  { round: true, at: [[0.001, -0.8], [0.03, -0.765], [0.046, -0.735], [0.026, -0.705], [0.03, -0.69], [0.076, -0.675], [0.075, -0.66]] },
  { pierced: true, at: [[0.07, -0.66], [0.15, -0.615], [0.215, -0.565], [0.265, -0.51], [0.29, -0.46]] },
  { at: [[0.29, -0.46], [0.345, -0.447], [0.35, -0.43], [0.345, -0.413], [0.315, -0.4], [0.315, -0.362], [BODY.a, BODY.low]] },
  { pierced: true, at: [[BODY.a, BODY.low], [BODY.a, BODY.high]] },
  { at: [[BODY.a, BODY.high], [0.32, 0.335], [0.32, 0.375], [0.372, 0.39], [0.38, 0.405], [0.372, 0.42], [0.345, 0.43]] },
  { pierced: true, at: [[0.345, 0.43], [0.298, 0.465], [0.262, 0.505], [0.236, 0.55], [0.222, 0.6]] },
  { at: [[0.222, 0.6], [0.25, 0.612], [0.25, 0.632], [0.236, 0.64]] },
  { pierced: true, at: [[0.236, 0.64], [0.259, 0.68], [0.263, 0.72], [0.248, 0.77], [0.213, 0.82], [0.163, 0.865], [0.108, 0.9], [0.062, 0.925]] },
  { round: true, at: [[0.06, 0.925], [0.036, 0.945], [0.03, 0.96], [0.056, 0.98], [0.06, 0.998], [0.05, 1.018], [0.024, 1.035], [0.016, 1.055], [0.029, 1.075], [0.012, 1.1], [0.008, 1.15]] },
];

/** A round tube along a closed path in the plane of `u` and `v`. */
function tube(path: (t: number) => [number, number], centre: V3, u: V3, v: V3, radius: number, along: number, push: (p: V3, n: V3) => void) {
  const ROUND = 6;
  const w: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const ring = (i: number, k: number): [V3, V3] => {
    const t = i / along;
    const [x, y] = path(t);
    const [x1, y1] = path(t + 0.01);
    const l = Math.hypot(x1 - x, y1 - y) || 1;
    const out: V3 = add([0, 0, 0], add([u[0] * ((y1 - y) / l), u[1] * ((y1 - y) / l), u[2] * ((y1 - y) / l)], v, -(x1 - x) / l));
    const a = (k / ROUND) * TAU;
    const n = add([out[0] * Math.cos(a), out[1] * Math.cos(a), out[2] * Math.cos(a)], w, Math.sin(a));
    return [add(add(add(centre, u, x), v, y), n, radius), n];
  };
  for (let i = 0; i < along; i++) {
    for (let k = 0; k < ROUND; k++) {
      const a = ring(i, k);
      const b = ring(i + 1, k);
      const c = ring(i + 1, k + 1);
      const d = ring(i, k + 1);
      for (const [p, n] of [a, b, c, a, c, d]) push(p, n);
    }
  }
}

/** The mesh: 9 floats per vertex — position, normal, and u, v, kind (0 brass, 1 pierced, 2 the flame's card). */
export function lanternMesh(chain: number): Float32Array {
  const v: number[] = [];
  const put = (p: V3, n: V3, a = 0, b = 0, kind = 0) => v.push(...p, ...n, a, b, kind);

  for (const band of BANDS) {
    const sides = band.round ? 18 : 8;
    const half = Math.PI / sides;
    // Slope of the profile, smoothed along the band.
    const slope = band.at.map((_, i) => {
      const [a0, y0] = band.at[Math.max(0, i - 1)];
      const [a1, y1] = band.at[Math.min(band.at.length - 1, i + 1)];
      const l = Math.hypot(a1 - a0, y1 - y0) || 1;
      return [(y1 - y0) / l, -(a1 - a0) / l];
    });
    // The pattern's height, measured in stars: it shrinks where the side gets narrower.
    const rows = [0];
    for (let i = 1; i < band.at.length; i++) {
      const [a0, y0] = band.at[i - 1];
      const [a1, y1] = band.at[i];
      rows.push(rows[i - 1] + Math.hypot(a1 - a0, y1 - y0) / ((a0 + a1) * Math.tan(HALF) * FIELD));
    }
    for (let s = 0; s < sides; s++) {
      const mid = (s / sides) * TAU;
      const corner = (i: number, e: number): [V3, V3, number, number] => {
        const [a, y] = band.at[i];
        const r = a / Math.cos(half);
        const ang = mid + e * half;
        const face = band.round ? ang : mid;
        return [[Math.sin(ang) * r, y, Math.cos(ang) * r], [Math.sin(face) * slope[i][0], slope[i][1], Math.cos(face) * slope[i][0]], e / 2, rows[i]];
      };
      for (let i = 0; i + 1 < band.at.length; i++) {
        for (const [k, e] of [[i, -1], [i, 1], [i + 1, 1], [i, -1], [i + 1, 1], [i + 1, -1]] as const) {
          const [p, n, a, b] = corner(k, e);
          // The straight body is centred on its middle star; the others start at their lower edge.
          put(p, n, a, band.at.length === 2 ? b - rows[1] / 2 : b - 0.5, band.pierced ? 1 : 0);
        }
      }
    }
  }
  // Ring and chain, every link turned a quarter against the last.
  const push = (p: V3, n: V3) => put(p, n);
  tube((t) => [Math.cos(t * TAU) * 0.038, Math.sin(t * TAU) * 0.038], [0, HOOK_Y - 0.015, 0], [1, 0, 0], [0, 1, 0], 0.008, 18, push);
  const LINK = 0.082;
  for (let i = 0; i * LINK < chain; i++) {
    const flat = i % 2 === 0;
    tube(
      (t) => [Math.cos(t * TAU) * 0.019, Math.sin(t * TAU) * 0.019 + 0.028 * Math.max(-1, Math.min(1, Math.sin(t * TAU) * 3))],
      [0, HOOK_Y + 0.055 + i * LINK, 0],
      flat ? [0, 0, 1] : [1, 0, 0],
      [0, 1, 0],
      0.0062,
      14,
      push,
    );
  }
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) put([0, FLAME_Y, 0], [0, 0, 1], x, y, 2);
  return new Float32Array(v);
}

/** The lights that assemble to the lantern, before the brass closes around them. `birth` rises from the bowl to the ring. */
export function lanternLights(n: number, seed = 17): Form {
  const r = rngOf(seed);
  const segs: Seg[] = [];
  const glass: Light[] = [];
  const born = (y: number) => (y + 0.8) / 2;
  const line = (p: V3, q: V3, weight: number, tint: number, size = 0.8) => segs.push({ p, q, r: 0.0015, birth: born(p[1]), end: born(q[1]), stretch: 3, size, tint, weight: len(sub(q, p)) * weight });
  for (const band of BANDS) {
    const sides = band.round ? 12 : 8;
    const half = Math.PI / sides;
    const on = (s: number, u: number, a: number, y: number): V3 => {
      const mid = (s / sides) * TAU;
      const w = a * Math.tan(half) * 2 * u;
      return [Math.sin(mid) * a + Math.cos(mid) * w, y, Math.cos(mid) * a - Math.sin(mid) * w];
    };
    const rows = [0];
    for (let i = 1; i < band.at.length; i++) {
      const [a0, y0] = band.at[i - 1];
      const [a1, y1] = band.at[i];
      rows.push(rows[i - 1] + Math.hypot(a1 - a0, y1 - y0) / ((a0 + a1) * Math.tan(HALF) * FIELD));
    }
    const total = rows[rows.length - 1];
    const profile = (v: number): [number, number] => {
      let i = 1;
      while (i < rows.length - 1 && v > rows[i]) i++;
      const t = (v - rows[i - 1]) / (rows[i] - rows[i - 1]);
      return [band.at[i - 1][0] + (band.at[i][0] - band.at[i - 1][0]) * t, band.at[i - 1][1] + (band.at[i][1] - band.at[i - 1][1]) * t];
    };
    for (let s = 0; s < sides; s++) {
      band.at.forEach(([a, y], i) => {
        // Edges of the mouldings and the ribs between the sides.
        if (!band.pierced || i === 0 || i === band.at.length - 1) line(on(s, -0.5, a, y), on(s, 0.5, a, y), 1.5, 0.95);
        if (i > 0) line(on(s, 0.5, ...band.at[i - 1]), on(s, 0.5, a, y), 2, 0.9);
      });
      if (!band.pierced) continue;
      const count = Math.ceil(total);
      const shift = band.at.length === 2 ? total / 2 : count / 2;
      for (const l of girihLines(1, count)) {
        const v0 = l.y1 / GIRIH_CELL + shift;
        const v1 = l.y2 / GIRIH_CELL + shift;
        if (Math.min(v0, v1) < -0.01 || Math.max(v0, v1) > total + 0.01) continue;
        const parts = 3;
        for (let k = 0; k < parts; k++) {
          const p = (t: number) => on(s, ((l.x1 + (l.x2 - l.x1) * t) / GIRIH_CELL) * FIELD, ...profile(v0 + (v1 - v0) * t));
          line(p(k / parts), p((k + 1) / parts), 1, 0.9);
        }
      }
      for (let k = 0; k < 14 * total; k++) {
        const v = r() * total;
        const ring = 0.55 + 0.5 * r();
        const a = r() * TAU;
        const x = Math.cos(a) * ring;
        const y = Math.floor(v) + 0.5 + (Math.sin(a) * ring) / GIRIH_CELL;
        if (Math.abs(x) > GIRIH_CELL / 2 || y < 0 || y > total) continue;
        const p = on(s, (x / GIRIH_CELL) * FIELD, ...profile(y));
        glass.push({ p, birth: born(p[1]), d: [1, 0, 0], stretch: 1, size: between(r, 0.8, 1.7), tint: 2 });
      }
    }
  }
  for (let i = 0; i < 60; i++) line([Math.sin(i) * 0.02, HOOK_Y + i * 0.02, Math.cos(i) * 0.02], [Math.sin(i + 1) * 0.02, HOOK_Y + (i + 1) * 0.02, Math.cos(i + 1) * 0.02], 1.4, 0.9);
  const out: Light[] = [];
  const green = Math.round(n * 0.2);
  for (let k = 0; k < green; k++) out.push(glass[Math.floor((k * glass.length) / green)]);
  spread(segs, Math.round(n * 0.77), r, out);
  while (out.length < n) out.push({ p: add([0, FLAME_Y, 0], onSphere(r), 0.05 * r()), birth: 0.5, d: norm([0, 1, 0]), stretch: 1.6, size: between(r, 0.8, 2), tint: 0.7 });
  return pack(out, n, r);
}
