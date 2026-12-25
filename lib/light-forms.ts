/**
 * The forms the lights gather into: pure geometry, no DOM, no WebGL. Used by the live swarm
 * (components/light) and by scripts/render-light.mjs, which renders the still images from the same data.
 * Everything is grown from seeded random numbers (light-kit.ts), so every visitor sees the same tree.
 *
 * Light, sky, plant and geometry only: no letterforms, no figures (AGENTS.md).
 */
import { TAU, add, bell, between, colonise, leaf, len, mix, norm, onSphere, pack, pick, rngOf, spread, sub, thicken, type Form, type Light, type Seg, type Twig, type V3 } from "./light-kit.ts";
import { TreeBody } from "./light-tree-body.ts";
import { dayAt } from "./month-arc.ts";


/* ---------- Tree ---------- */

/**
 * The olive tree. Reference size = its whole height, roots included: ground at y = 0, crown to about 0.78,
 * roots to about −0.2. `birth` follows the chapters of the start page: roots 0–1, trunk 1–2, branches 2–3,
 * leaves 3–4, fruit 4–5, seeds 5–6. `body` also collects the solid tree: the wood and the blossoms.
 */
export function tree(n: number, seed = 11, body?: TreeBody): Form {
  const r = rngOf(seed);
  const out: Light[] = [];

  // Trunk: two old stems leaning around one another, as olives grow; every fibre is one line of light.
  const FORK = 0.235;
  const fibres: Seg[] = [];
  const axis = (stem: number, y: number): V3 => {
    const t = y / FORK;
    const turn = stem * Math.PI + 0.5 + t * 2.3;
    const apart = 0.016 + 0.012 * Math.sin(t * Math.PI) + 0.04 * t ** 2.4;
    return [Math.cos(turn) * apart + 0.03 * Math.sin(t * 2.6) - 0.012, y, Math.sin(turn) * apart];
  };
  const girth = (t: number) => 0.021 + 0.008 * (1 - t) + 0.034 * (1 - t) ** 3.4 + 0.004 * Math.sin(t * 9);
  for (let stem = 0; stem < 2; stem++) {
    for (let f = 0; f < 22; f++) {
      const a0 = (f / 22) * TAU;
      const at = (t: number): V3 => {
        const a = a0 + t * 2.1 + 0.3 * Math.sin(t * 7 + f);
        const k = girth(t) * (1 + 0.2 * Math.sin(3 * a0 + stem * 2 + t * 3));
        return add(axis(stem, t * FORK), [Math.cos(a) * k, 0, Math.sin(a) * k]);
      };
      for (let s = 0; s < 14; s++) {
        const p = at(s / 14);
        const q = at((s + 1) / 14);
        fibres.push({ p, q, r: 0.0012, birth: 1 + (s / 14) * 0.8, end: 1 + ((s + 1) / 14) * 0.8, stretch: 3.4, size: 0.92, tint: 0.62 + 0.3 * Math.sin(a0 * 2), weight: len(sub(q, p)) * (1 - 0.45 * (s / 14) ** 3) });
      }
    }
    if (body) {
      const STEPS = 18;
      for (let s = 0; s < STEPS; s++) {
        const [t0, t1] = [s / STEPS, (s + 1) / STEPS];
        body.limb(axis(stem, t0 * FORK), girth(t0), axis(stem, t1 * FORK), girth(t1), 1 + t0 * 0.8, 1 + t1 * 0.8, t0 * FORK, t1 * FORK);
      }
    }
  }
  spread(fibres, Math.round(n * 0.145), r, out);

  // Branches: from the two stem ends into a wide, layered crown.
  const nodes: Twig[] = [];
  for (let stem = 0; stem < 2; stem++) nodes.push({ p: axis(stem, FORK), parent: -1, dist: 0, r: 0, kids: 0 });
  const lobes: [V3, V3, number][] = [
    [[0, 0.54, 0], [0.31, 0.2, 0.26], 420],
    [[-0.27, 0.46, 0.03], [0.19, 0.13, 0.17], 230],
    [[0.28, 0.485, -0.03], [0.2, 0.14, 0.17], 240],
    [[0.01, 0.705, 0.02], [0.19, 0.1, 0.16], 190],
    [[-0.14, 0.645, 0.02], [0.18, 0.11, 0.17], 130],
    [[0.16, 0.635, 0], [0.17, 0.11, 0.15], 120],
  ];
  const targets: V3[] = [];
  for (const [c, e, count] of lobes) {
    for (let i = 0; i < count; i++) {
      const o = onSphere(r);
      const k = Math.cbrt(mix(0.18, 1, r()));
      targets.push([c[0] + o[0] * e[0] * k, c[1] + o[1] * e[1] * k, c[2] + o[2] * e[2] * k]);
    }
  }
  colonise(nodes, targets, 0.0195, 0.027, 0.26, r);
  thicken(nodes, 0.0019, 0.0235);
  const far = nodes.reduce((m, t) => Math.max(m, t.dist), 0);
  const limbs: Seg[] = [];
  body?.crown(nodes, FORK);
  for (const t of nodes) {
    if (t.parent < 0) continue;
    const from = nodes[t.parent];
    limbs.push({ p: from.p, q: t.p, r: t.r * 0.9, birth: 2 + (from.dist / far) * 0.85, end: 2 + (t.dist / far) * 0.85, stretch: 3.2, size: 0.58 + Math.min(0.36, t.r * 26), tint: 0.6 + Math.min(0.3, t.r * 18), weight: 0.3 + 7.5 * (t.r / 0.0235) ** 1.45 });
  }
  spread(limbs, Math.round(n * 0.27), r, out);

  // Leaves sit in pairs at the outer twigs, silver with some gold; fruit hangs below them.
  const leaves: Light[] = [];
  const fruit: Light[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const t = nodes[i];
    if (t.parent < 0 || t.r > 0.0062) continue;
    const along = norm(sub(t.p, nodes[t.parent].p));
    const birth = 3 + (t.dist / far) * 0.55 + r() * 0.25;
    for (let k = 0; k < (t.kids === 0 ? 4 : 2); k++) {
      const at = add(nodes[t.parent].p, sub(t.p, nodes[t.parent].p), (k + r()) / 2);
      const o = onSphere(r);
      const across = norm(add(o, along, -(o[0] * along[0] + o[1] * along[1] + o[2] * along[2])));
      for (const side of [1, -1]) {
        const d = norm(add(add(along, across, side * between(r, 0.6, 1.3)), [0, -1, 0], 0.25));
        leaf(leaves, at, d, between(r, 0.01, 0.0175), birth + r() * 0.12, r);
      }
    }
    if (r() < 0.11 && t.p[1] < 0.64) {
      fruit.push({ p: add(t.p, [bell(r) * 0.008, -between(r, 0.012, 0.024), bell(r) * 0.008]), birth: 4 + r() * 0.75, d: [0, 1, 0], stretch: 1.25, size: between(r, 1.9, 2.7), tint: 1 });
    }
  }
  for (let i = leaves.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [leaves[i], leaves[j]] = [leaves[j], leaves[i]];
  }

  // Roots: broad and shallow, thinning out into single lights.
  const roots: Seg[] = [];
  const root = (p: V3, dir: V3, radius: number, left: number, birth: number) => {
    let at = p;
    let d = dir;
    const steps = Math.round(left / 0.016);
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      const deep = Math.max(0, -0.1 - at[1]) * 6;
      d = norm([d[0] + bell(r) * 0.42, d[1] * (0.96 - Math.min(0.5, deep)) + bell(r) * 0.3 - 0.03, d[2] + bell(r) * 0.42]);
      if (at[1] > -0.02 && d[1] > 0) d[1] = -0.1;
      const q = add(at, d, 0.016);
      const rad = radius * (1 - t) ** 0.8;
      const b = birth + (1 - birth) * 0.9 * t;
      // Light runs from the tips of the roots toward the trunk.
      body?.limb(at, rad, q, radius * (1 - (i + 1) / steps) ** 0.8, b, b + 0.03, -0.35 * b, -0.35 * (b + 0.03));
      roots.push({ p: at, q, r: rad, birth: b, end: b + 0.03, stretch: 3, size: 0.5 + Math.min(0.5, rad * 40), tint: 0.75, weight: 0.3 + rad * 110 });
      if (r() < 0.16 && left > 0.07) root(q, norm(add(d, onSphere(r), 0.9)), rad * 0.55, left * between(r, 0.35, 0.6) * (1 - t * 0.5), b);
      at = q;
    }
  };
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + bell(r) * 0.25;
    const flat = between(r, 0.28, 0.62);
    root([Math.cos(a) * 0.036 - 0.012, 0.012, Math.sin(a) * 0.036], norm([Math.cos(a), -flat, Math.sin(a) * 0.8]), 0.0125, between(r, 0.26, 0.42), 0.04);
  }
  spread(roots, Math.round(n * 0.13), r, out);

  // Seeds leave the crown and come to rest on the ground around it.
  const seeds: Light[] = [];
  for (let i = 0; i < 300; i++) {
    const x = (r() < 0.5 ? -1 : 1) * between(r, 0.09, 0.47);
    seeds.push({ p: [x, 0.012 - 0.22 * x * x + bell(r) * 0.016, bell(r) * 0.2], birth: 5 + r() * 0.8, d: [1, bell(r) * 0.4, 0], stretch: 1.4, size: between(r, 0.8, 1.7), tint: between(r, 0.6, 1) });
  }
  pick(seeds, Math.round(n * 0.025), out);
  pick(fruit, Math.min(Math.round(n * 0.022), fruit.length * 2), out);
  pick(leaves, n - out.length, out);
  return pack(out, n, r);
}

/* ---------- Trunk: growth rings ---------- */

/** A section through the trunk, seen at an angle: every ring a year. Reference size = its width. */
export function rings(n: number, seed = 5): Form {
  const r = rngOf(seed);
  const segs: Seg[] = [];
  const TILT = 1.02;
  // The outline is an old olive's: lobed, never round. Inner rings are rounder than outer ones.
  const outline = (a: number, k: number) => 1 + k * (0.075 * Math.sin(2 * a + 0.6) + 0.055 * Math.sin(3 * a + 2.1) + 0.03 * Math.sin(5 * a + 0.4) + 0.012 * Math.sin(11 * a));
  const at = (a: number, rad: number): V3 => {
    const k = rad * outline(a, rad / 0.5) * 0.93;
    const x = Math.cos(a) * k + 0.05 * (1 - rad / 0.5) - 0.02;
    const y = Math.sin(a) * k;
    return [x, y * Math.cos(TILT), y * Math.sin(TILT)];
  };
  let rad = 0.012;
  for (let i = 0; rad < 0.447; i++) {
    const wide = 0.4 + 1.1 * r();
    const bright = 0.45 + 0.55 * r();
    const parts = Math.max(24, Math.round(rad * 300));
    for (let s = 0; s < parts; s++) {
      const a = (s / parts) * TAU;
      const thin = 0.72 + 0.28 * Math.sin(a * 2 + i * 0.7);
      segs.push({ p: at(a, rad), q: at(a + TAU / parts, rad), r: 0.0012, birth: rad * 2, end: rad * 2, stretch: 3.6, size: 0.78 * bright + 0.25, tint: 0.35 + 0.6 * bright, weight: (rad / parts) * bright * thin });
    }
    rad += 0.019 * wide + 0.007;
  }
  // Bark: a dense rim, broken by a few cracks that run toward the heart.
  for (let s = 0; s < 220; s++) {
    const a = (s / 220) * TAU;
    if (Math.sin(a * 7 + 1) > 0.97) continue;
    for (let k = 0; k < 3; k++) segs.push({ p: at(a, 0.468 + k * 0.007), q: at(a + TAU / 220, 0.468 + k * 0.007), r: 0.003, birth: 0.98, end: 1, stretch: 2.4, size: 1.05, tint: 0.85, weight: (0.47 / 220) * 1.15 });
  }
  for (const [a, from] of [[0.7, 0.2], [2.35, 0.27], [4.1, 0.13], [5.3, 0.31]] as const) {
    for (let s = 0; s < 16; s++) {
      const t = s / 16;
      const w = (k: number) => a + 0.018 * Math.sin(k * 5);
      segs.push({ p: at(w(t), mix(from, 0.46, t)), q: at(w(t + 1 / 16), mix(from, 0.46, t + 1 / 16)), r: 0.001, birth: t, end: t, stretch: 3, size: 1, tint: 1, weight: 0.0022 });
    }
  }
  const out: Light[] = [];
  spread(segs, n, r, out);
  return pack(out, n, r);
}

/* ---------- Branches: two that reach each other ---------- */

/** Two olive branches from either side, meeting in the middle. Reference size = the width. */
export function branches(n: number, seed = 23): Form {
  const r = rngOf(seed);
  const out: Light[] = [];
  for (const flip of [1, -1] as const) {
    const wood: Seg[] = [];
    const leaves: Light[] = [];
    const fruit: Light[] = [];
    const STEP = 0.0085;
    const grow = (p: V3, angle: number, length: number, radius: number, bend: number, born: number, twigs: boolean): V3 => {
      const steps = Math.round(length / STEP);
      let at = p;
      let a = angle;
      let next = twigs ? 7 : 2;
      for (let i = 0; i < steps; i++) {
        const t = i / steps;
        a += bend / steps + bell(r) * 0.05;
        const q = add(at, [Math.cos(a) * flip, Math.sin(a), bell(r) * 0.06], STEP);
        const rad = radius * (1 - t * 0.88);
        const b = born + (1 - born) * t * 0.8;
        wood.push({ p: at, q, r: rad, birth: b, end: b + 0.02, stretch: 3.4, size: 0.6 + rad * 60, tint: 0.85, weight: 0.3 + rad * 190 });
        if (i === next || i === steps - 1) {
          next += 4 + Math.floor(r() * 2.6);
          // Olive leaves stand opposite each other, long and narrow, the last pair closing over the tip.
          for (const side of [1, -1]) {
            const la = a + side * (i === steps - 1 ? between(r, 0.1, 0.25) : between(r, 0.35, 0.85));
            const ld = norm([Math.cos(la) * flip, Math.sin(la), bell(r) * 0.6]);
            const size = between(r, 0.045, 0.07) * (1 - t * 0.3);
            const tint = side > 0 ? between(r, 1.7, 2) : between(r, 1.35, 1.7);
            for (let k = 0; k < 11; k++) {
              const w = Math.sin(((k + 0.7) / 11.4) * Math.PI);
              leaves.push({ p: add(add(q, ld, size * ((k + 0.4) / 11)), [-ld[1], ld[0], 0], bell(r) * 0.0052 * w), birth: b + 0.1, d: ld, stretch: 3, size: 0.4 + 0.75 * w, tint });
            }
          }
          if (r() < 0.16) fruit.push({ p: add(q, [bell(r) * 0.008, -0.019, 0]), birth: 0.95, d: [0, 1, 0], stretch: 1.3, size: between(r, 3, 3.8), tint: 1 });
        }
        if (twigs && i > steps * 0.14 && i < steps * 0.8 && i % 10 === 3) {
          const side = Math.floor(i / 10) % 2 ? 1 : -1;
          grow(q, a + side * between(r, 0.45, 0.8), length * between(r, 0.34, 0.52) * (1.15 - t), rad * 0.5, -side * between(r, 0.2, 0.8), b, false);
        }
        at = q;
      }
      return at;
    };
    const end = flip === 1 ? grow([0, 0, 0], -0.62, 0.53, 0.0085, 0.95, 0, true) : grow([0, 0, 0], 0.5, 0.52, 0.0085, -0.85, 0, true);
    // The tips almost touch: move the whole branch so that they do.
    const shift: V3 = [-0.02 * flip - end[0], 0.012 * flip - end[1], 0];
    const half: Light[] = [];
    spread(wood, Math.round(n * 0.14), r, half);
    pick(fruit, fruit.length, half);
    pick(leaves, Math.round(n / 2) - half.length, half);
    for (const l of half) out.push({ ...l, p: add(l.p, shift) });
  }
  return pack(out, n, r);
}

/* ---------- Crown: a net around the sky ---------- */

/** A sphere of fine branches between bright knots; turns slowly. Reference size = its diameter. */
export function sphere(n: number, seed = 31): Form {
  const r = rngOf(seed);
  const R = 0.485;
  const KNOTS = 84;
  const knots: V3[] = [];
  for (let i = 0; i < KNOTS; i++) {
    const y = 1 - ((i + 0.5) / KNOTS) * 2;
    const a = i * 2.399963 + bell(r) * 0.24;
    const k = Math.sqrt(1 - y * y);
    knots.push(norm([Math.cos(a) * k, y + bell(r) * 0.06, Math.sin(a) * k]));
  }
  const segs: Seg[] = [];
  const out: Light[] = [];
  const tied = new Set<number>();
  for (let i = 0; i < KNOTS; i++) {
    const near = knots.map((q, j) => [len(sub(q, knots[i])), j] as const).sort((x, y) => x[0] - y[0]);
    for (let k = 1; k <= 4; k++) {
      const j = near[k][1];
      const key = Math.min(i, j) * KNOTS + Math.max(i, j);
      if (tied.has(key)) continue;
      tied.add(key);
      // The arc from knot to knot, wandering a little like a root.
      const bendy = onSphere(r);
      const at = (t: number): V3 => {
        const p = norm(add(add(knots[i], sub(knots[j], knots[i]), t), bendy, near[k][0] * 0.17 * Math.sin(t * Math.PI)));
        return [p[0] * R, p[1] * R, p[2] * R];
      };
      const thick = 0.4 + 1.1 * r() ** 2;
      for (let s = 0; s < 10; s++) segs.push({ p: at(s / 10), q: at((s + 1) / 10), r: 0.0042 * thick * thick, birth: (1 - knots[i][1]) / 2, end: (1 - knots[j][1]) / 2, stretch: 3, size: 0.55 + 0.35 * thick, tint: thick < 0.62 ? 1.9 : 0.35 + 0.45 * thick, weight: near[k][0] * thick });
    }
  }
  const glow = Math.round(n * 0.12);
  for (let i = 0; i < glow; i++) {
    const k = knots[i % KNOTS];
    const first = i < KNOTS;
    const o = onSphere(r);
    out.push({ p: add([k[0] * R, k[1] * R, k[2] * R], o, first ? 0 : 0.016 * r() ** 2), birth: (1 - k[1]) / 2, d: o, stretch: 1, size: first ? between(r, 2.8, 4) : between(r, 0.5, 1.1), tint: first ? 0.55 : 0.9 });
  }
  spread(segs, n - glow, r, out);
  return pack(out, n, r);
}

/* ---------- Seeds: two trees that reach each other ---------- */

/** Two young trees, their branches meeting in an arch between them. Reference size = the width. */
export function twins(n: number, seed = 47): Form {
  const r = rngOf(seed);
  const each = Math.round(n * 0.37);
  const out: Light[] = [];
  const SCALE = 0.4;
  for (const [side, s] of [[-1, 71], [1, 90]] as const) {
    const f = tree(each, s);
    for (let i = 0; i < each; i++) {
      const o = i * 4;
      const look = f.b[o + 3];
      const d: V3 = [f.b[o] * side, f.b[o + 1], f.b[o + 2]];
      const stretch = len(d);
      const lean = f.a[o + 1] > 0 ? f.a[o + 1] * 0.05 : 0;
      out.push({ p: [side * 0.315 + f.a[o] * side * SCALE - side * lean, f.a[o + 1] * SCALE - 0.115, f.a[o + 2] * SCALE], birth: f.a[o + 3] / 6, d: norm(d), stretch, size: (Math.floor(look) / 32) * 0.86, tint: (look % 1) / 0.48 });
    }
  }
  const arch: Seg[] = [];
  const leaves: Light[] = [];
  for (let k = 0; k < 11; k++) {
    const h0 = between(r, 0.03, 0.14);
    const h1 = between(r, 0.03, 0.14);
    const rise = between(r, 0.035, 0.095);
    const z = bell(r) * 0.05;
    const wave = between(r, 0.004, 0.014);
    const at = (t: number): V3 => [mix(-0.235, 0.235, t), mix(h0, h1, t) + rise * 4 * t * (1 - t) + wave * Math.sin(t * 9 + k), z];
    for (let s = 0; s < 36; s++) {
      const t = s / 36;
      const p = at(t);
      const q = at(t + 1 / 36);
      const b = 0.55 + 0.4 * (1 - Math.abs(t - 0.5) * 2);
      arch.push({ p, q, r: 0.0009, birth: b, end: b, stretch: 4, size: 0.72, tint: k % 2 === 0 ? 1.85 : 0.9, weight: 1 });
      if (r() < 0.42) {
        const d = norm(add(sub(q, p), onSphere(r), 0.013));
        leaf(leaves, p, d, between(r, 0.009, 0.014), b, r);
      }
    }
  }
  spread(arch, Math.round(n * 0.19), r, out);
  pick(leaves, n - out.length, out);
  return pack(out, n, r);
}

/* ---------- The eight-fold pattern ---------- */

export type Line = { x1: number; y1: number; x2: number; y2: number; /** Part of a small star in a square. */ small: boolean };

/** Distance between two star centres, with the side of the octagon as the unit. */
export const GIRIH_CELL = 1 + Math.SQRT2;

/**
 * An eight-fold Khatam pattern by Hankin's method ("polygons in contact"): the plane is tiled with octagons
 * and squares (4.8.8), and from the middle of every side two lines leave at the contact angle of 67.5°.
 * In the octagons they run on to the next middles and close the star {8/3}; in the squares they meet their
 * neighbours on the diagonal. Both sides of a contact share the angle, so every line passes straight through.
 * Returns `cols` × `rows` cells around the origin.
 */
export function girihLines(cols: number, rows: number): Line[] {
  const lines: Line[] = [];
  const half = GIRIH_CELL / 2;
  const mid = (i: number, reach: number): [number, number] => [Math.cos((i * Math.PI) / 4) * reach, Math.sin((i * Math.PI) / 4) * reach];
  for (let cx = 0; cx < cols; cx++) {
    for (let cy = 0; cy < rows; cy++) {
      const ox = (cx - (cols - 1) / 2) * GIRIH_CELL;
      const oy = (cy - (rows - 1) / 2) * GIRIH_CELL;
      for (let i = 0; i < 8; i++) {
        const [x1, y1] = mid(i, half);
        const [x2, y2] = mid(i + 3, half);
        lines.push({ x1: ox + x1, y1: oy + y1, x2: ox + x2, y2: oy + y2, small: false });
      }
      if (cx === cols - 1 || cy === rows - 1) continue;
      // The square between four octagons; its sides face the diagonals.
      const sx = ox + half;
      const sy = oy + half;
      const theta = (67.5 * Math.PI) / 180;
      // From (1/2, 0) along the ray until it meets the diagonal, where the neighbour's ray arrives too.
      const t = 0.5 / (Math.sin(theta) + Math.cos(theta));
      const inner = t * Math.cos(theta) * Math.SQRT2;
      for (let i = 0; i < 4; i++) {
        const [mx, my] = mid(i * 2 + 1, 0.5);
        for (const s of [1, -1]) {
          const [ix, iy] = mid(i * 2 + 1 + s, inner);
          lines.push({ x1: sx + mx, y1: sy + my, x2: sx + ix, y2: sy + iy, small: true });
        }
      }
    }
  }
  return lines;
}

/** Lights along those lines, drawn from the middle outward. Reference size = the side of an octagon. */
export function girih(n: number, cols: number, rows: number, seed = 8): Form {
  const r = rngOf(seed);
  const segs: Seg[] = [];
  const w = (cols * GIRIH_CELL) / 2;
  const h = (rows * GIRIH_CELL) / 2;
  for (const l of girihLines(cols, rows)) {
    const parts = Math.max(1, Math.round(Math.hypot(l.x2 - l.x1, l.y2 - l.y1) / 0.24));
    for (let s = 0; s < parts; s++) {
      const at = (t: number): V3 => [mix(l.x1, l.x2, t), mix(l.y1, l.y2, t), 0];
      const p = at(s / parts);
      const q = at((s + 1) / parts);
      const out = Math.hypot(p[0] / w, p[1] / h);
      const fade = Math.max(0, 1 - Math.max(0, out - 0.45) / 0.55);
      if (fade < 0.04) continue;
      segs.push({ p, q, r: 0.004, birth: Math.min(1, out), end: Math.min(1, out), stretch: 3.4, size: 0.35 + 0.75 * fade, tint: l.small || Math.abs(s / parts - 0.5) > 0.36 ? 1.95 : 1 - 0.3 * fade, weight: len(sub(q, p)) * (0.25 + 0.75 * fade) });
    }
  }
  const out: Light[] = [];
  // Knots of light where the pattern turns: the middles of the sides.
  spread(segs, n, r, out);
  return pack(out, n, r);
}

/* ---------- The days of the month ---------- */

/**
 * The lights of the month. `today` is the fasting day (1-based); past days burn, today's gathers most of the
 * light, the coming ones have none. `today = 0`: before Ramadan, the lights wait as dust along the arc, closer
 * together near the first day the nearer it comes (`near` 0–1). Reference size = the radius of the arc.
 */
export function month(n: number, days: number, today: number, near: number, rtl: boolean, seed = 3): Form {
  const r = rngOf(seed);
  const out: Light[] = [];
  if (today <= 0) {
    for (let i = 0; i < n; i++) {
      const first = r() < 0.2 + 0.4 * near;
      const k = first ? Math.abs(bell(r)) * 1.6 : r() ** 1.7 * (days - 1);
      const [x, y] = dayAt(k, days, rtl);
      const off = 1 + bell(r) * (first ? 0.12 : 0.07);
      out.push({ p: [x * off, y * off, 0], birth: 0, d: [-y, x, 0], stretch: 1.3, size: between(r, 0.45, first ? 0.8 : 1.15), tint: r() < 0.6 ? between(r, 0.5, 1) : 2 });
    }
    return pack(out, n, r);
  }
  // Rays rather than a cloud: every light lies on a line from its day outward, fewer the farther out.
  const own = Math.round(n * 0.22);
  for (let i = 0; i < n; i++) {
    const now = i < own || today === 1;
    const day = now ? today : 1 + ((i - own) % (today - 1));
    const [x, y] = dayAt(day - 1, days, rtl);
    const a = r() * TAU;
    const out01 = r() ** (now ? 2.1 : 1.7);
    const k = now ? mix(0.052, 0.3, out01) : mix(0.036, 0.095, out01);
    const size = (now ? 0.95 : 0.72) * (1 - 0.6 * out01) * between(r, 0.6, 1.25);
    out.push({ p: [x + Math.cos(a) * k, y + Math.sin(a) * k, 0], birth: day, d: [Math.cos(a), Math.sin(a), 0], stretch: now ? 2.6 : 1.9, size, tint: r() < 0.92 - 0.6 * out01 ? between(r, 0.7, 1) : between(r, 1.8, 2) });
  }
  return pack(out, n, r);
}
