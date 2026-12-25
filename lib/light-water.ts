import type { Feeling } from "./emotion-map.ts";
import { STAGE } from "./emotion-map.ts";
import { TAU, add, bell, between, colonise, leaf, len, mix, norm, onSphere, pack, pick, rngOf, spread, sub, thicken, type Form, type Light, type Seg, type Twig, type V3 } from "./light-kit.ts";
import type { TreeBody } from "./light-tree-body.ts";

/**
 * The olive tree at the waterline: branches in the air, roots in the water, the heart as a flower between them, and
 * one light for every feeling at its place (lib/emotion-map.ts). Reference size = the width of the stage, y = 0 is
 * the surface.
 *
 * `birth` holds what a light is, because each kind answers the water in its own way (Mode.Water in light-engine.ts):
 * the whole number is the kind, the fraction a number of its own (for Kind.Feeling the running number / 256).
 * `body` also collects the solid tree under the lights.
 */
export const Kind = { Wood: 0, Leaf: 1, Root: 2, Surface: 3, Free: 4, Feeling: 5, Mirror: 6, Thread: 7 } as const;

export function waterTree(n: number, feelings: Feeling[], tall: boolean, body?: TreeBody, seed = 29): Form {
  const r = rngOf(seed);
  const stage = STAGE[tall ? "tall" : "wide"];
  const at = (f: Feeling): V3 => {
    const p = tall ? f.tall : f.wide;
    return [p.x, p.y, 0];
  };
  const air = feelings.filter((f) => f.zone === "chest").map(at);
  const deep = feelings.filter((f) => f.zone === "belly").map(at);
  const out: Light[] = [];
  const put = (l: Omit<Light, "birth">, kind: number) => out.push({ ...l, birth: kind + 0.02 + 0.96 * r() });

  /** Twigs that reach every feeling of one half; returns the strokes and the outer nodes. */
  const grow = (points: V3[], starts: V3[], step: number, lift: number, thick: number) => {
    const nodes: Twig[] = starts.map((p) => ({ p, parent: -1, dist: 0, r: 0, kids: 0 }));
    const targets = [...points];
    for (const p of points) for (let k = 0; k < 7; k++) targets.push([p[0] * between(r, 0.72, 1.02) + bell(r) * step * 2, p[1] * between(r, 0.8, 1.03) + bell(r) * step * 2, bell(r) * step * 9]);
    colonise(nodes, targets, step, step * 1.35, step * 13, r, lift);
    // The last bit to the light itself.
    for (const p of points) {
      let best = 0;
      let d = Infinity;
      nodes.forEach((t, i) => {
        const q = len(sub(t.p, p));
        if (q < d) {
          d = q;
          best = i;
        }
      });
      nodes.push({ p, parent: best, dist: nodes[best].dist + d, r: 0, kids: 0 });
    }
    thicken(nodes, step * 0.085, thick);
    return nodes;
  };
  const strokes = (nodes: Twig[], thick: number, tint: number): Seg[] =>
    nodes.flatMap((t) => {
      if (t.parent < 0) return [];
      const from = nodes[t.parent];
      const k = t.r / thick;
      return [{ p: from.p, q: t.p, r: t.r * 0.9, birth: 0, end: 0, stretch: 3.2, size: 0.5 + 0.4 * k, tint, weight: len(sub(t.p, from.p)) * (0.3 + 10 * k ** 1.3) }];
    });

  // What the feelings, the flower's heart and the thread need is set aside first; the rest is shared out.
  const court = tall ? 2 : 5;
  const thread = Math.round(n * 0.035);
  const m = n - feelings.length * (court + 1) - 24 - thread;
  const step = tall ? 0.034 : 0.0165;
  const thick = tall ? 0.034 : 0.021;
  const fork = tall ? 0.23 : 0.1;

  // The trunk: old, twisted, standing right at the edge of the water.
  const fibres: Seg[] = [];
  for (let stem = 0; stem < 2; stem++) {
    for (let f = 0; f < 18; f++) {
      const a0 = (f / 18) * TAU;
      const p = (t: number): V3 => {
        const lean = stem * Math.PI + 0.4 + t * 2;
        const apart = thick * (0.45 + 1.25 * t * t);
        const a = a0 + t * 2 + 0.3 * Math.sin(t * 6 + f);
        const k = thick * (0.72 + 0.28 * (1 - t) + 1.25 * (1 - t) ** 3) * (1 + 0.18 * Math.sin(3 * a0 + t * 3));
        return [Math.cos(lean) * apart + Math.cos(a) * k, t * fork - thick * 0.4, Math.sin(lean) * apart + Math.sin(a) * k];
      };
      for (let s = 0; s < 9; s++) fibres.push({ p: p(s / 9), q: p((s + 1) / 9), r: 0.001, birth: 0, end: 0, stretch: 3.2, size: 0.85, tint: 0.65 + 0.3 * Math.sin(a0 * 2), weight: 1 });
    }
  }
  const crown = grow(air, [0, 1].map((s): V3 => [(s ? 1 : -1) * thick * 1.45, fork * 0.93, 0]), step, 0.05, thick);
  const roots = grow(deep, [-2, -1, 0, 1, 2].map((k): V3 => [k * thick * 0.9, -thick * 0.6, bell(r) * thick]), step, -0.05, thick * 0.8);

  if (body) {
    const STEPS = 14;
    for (let stem = 0; stem < 2; stem++) {
      const axis = (t: number): V3 => {
        const lean = stem * Math.PI + 0.4 + t * 2;
        const apart = thick * (0.45 + 1.25 * t * t);
        return [Math.cos(lean) * apart, t * fork - thick * 0.4, Math.sin(lean) * apart];
      };
      const girth = (t: number) => thick * (0.72 + 0.28 * (1 - t) + 1.25 * (1 - t) ** 3);
      for (let s = 0; s < STEPS; s++) {
        const [t0, t1] = [s / STEPS, (s + 1) / STEPS];
        body.limb(axis(t0), girth(t0), axis(t1), girth(t1), 1, 1.01, t0 * fork, t1 * fork);
      }
    }
    body.crown(crown, fork, { thin: thick * 0.3, size: tall ? 1.5 : 0.8, spread: step * 1.1 });
    // In the water the light runs up from the tips.
    for (const t of roots) if (t.parent >= 0) body.limb(roots[t.parent].p, roots[t.parent].r, t.p, t.r, 0, 0.01, -roots[t.parent].dist, -t.dist);
  }

  const wood: Light[] = [];
  spread(fibres, Math.round(m * 0.07), r, wood);
  spread(strokes(crown, thick, 0.85), Math.round(m * 0.2), r, wood);
  for (const l of wood) put(l, Kind.Wood);
  const under: Light[] = [];
  spread(strokes(roots, thick * 0.8, 1.15), Math.round(m * 0.165), r, under);
  for (const l of under) put(l, Kind.Root);

  const leaves: Light[] = [];
  for (const t of crown) {
    if (t.parent < 0 || t.r > thick * 0.34) continue;
    const from = crown[t.parent].p;
    const along = norm(sub(t.p, from));
    for (let k = 0; k < 3; k++) {
      const o = onSphere(r);
      const across = norm(add(o, along, -(o[0] * along[0] + o[1] * along[1] + o[2] * along[2])));
      for (const side of [1, -1]) leaf(leaves, add(from, sub(t.p, from), (k + r()) / 3), norm(add(add(along, across, side * between(r, 0.6, 1.3)), [0, -1, 0], 0.25)), between(r, 0.009, 0.016) * (tall ? 1.5 : 1), 0, r);
    }
  }
  for (let i = leaves.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [leaves[i], leaves[j]] = [leaves[j], leaves[i]];
  }
  const green: Light[] = [];
  pick(leaves, Math.round(m * 0.245), green);
  for (const l of green) put(l, Kind.Leaf);
  // What still water shows of the crown.
  const seen = green.filter((_, i) => i % 4 !== 0).concat(wood.filter((_, i) => i % 5 === 0));
  for (const l of seen.slice(0, Math.round(m * 0.095))) put({ ...l, p: [l.p[0], -l.p[1] * 0.62, l.p[2]], d: [l.d[0], -l.d[1], l.d[2]] }, Kind.Mirror);

  // The surface: strokes across the whole width, closest together at the line itself.
  const span = tall ? 0.75 : 1.05;
  for (let i = 0; i < m * 0.075; i++) {
    const back = r() ** 3;
    put({ p: [between(r, -span, span), back * (tall ? 0.03 : 0.014), -back], d: [1, 0, 0], stretch: between(r, 3, 6), size: between(r, 0.45, 0.95), tint: r() < 0.4 ? 0.7 : 1.7 }, Kind.Surface);
  }
  // Loose lights in the air and in the water: they carry the movement.
  for (let i = 0; i < m * 0.09; i++) {
    const x = bell(r) * (tall ? 0.52 : 0.72);
    const y = r() < 0.42 ? r() * stage.up : -r() * stage.down * 1.15;
    put({ p: [x, y, bell(r) * 0.3], d: [1, 0, 0], stretch: 1, size: between(r, 0.6, 1.5), tint: y > 0 ? between(r, 0.6, 1.1) : between(r, 1.4, 2) }, Kind.Free);
  }
  // The flower: two rings of eight petals.
  const R = tall ? 0.085 : 0.05;
  for (let i = 0; i < m * 0.05; i++) {
    const ring = i % 3 === 0 ? 1 : 0;
    const a = ((i % 8) / 8) * TAU + (ring ? TAU / 16 : 0);
    const t = r();
    const side = r() < 0.5 ? 1 : -1;
    const k = R * (0.22 + (ring ? 0.55 : 0.78) * t);
    const w = R * 0.19 * Math.sin(Math.PI * t ** 0.8) * side;
    put({ p: [Math.cos(a) * k - Math.sin(a) * w, Math.sin(a) * k + Math.cos(a) * w, 0.3], d: [Math.cos(a), Math.sin(a), 0], stretch: 2.4, size: 0.85, tint: ring ? 0.25 : between(r, 0.7, 1) }, Kind.Wood);
  }
  for (let i = 0; i < 24; i++) put({ p: [bell(r) * R * 0.12, bell(r) * R * 0.12, 0.3], d: [1, 0, 0], stretch: 1, size: between(r, 1.2, 2.4), tint: 0.6 }, Kind.Wood);

  // Every feeling: one light with a soft court. Gold above, green below.
  feelings.forEach((f, i) => {
    const birth = Kind.Feeling + (i + 0.5) / 256;
    const p = at(f);
    const tint = f.zone === "chest" ? 0.85 : 1.8;
    out.push({ p, birth, d: [1, 0, 0], stretch: 1, size: 3.6, tint: f.zone === "chest" ? 0.45 : 1.5 });
    for (let k = 0; k < court; k++) out.push({ p: add(p, onSphere(r), (tall ? 0.012 : 0.006) * r()), birth, d: [1, 0, 0], stretch: 1, size: between(r, 0.7, 1.2), tint });
  });
  while (out.length < n) put({ p: [0, 0, 0], d: [1, 0, 0], stretch: 1, size: between(r, 0.8, 1.5), tint: mix(0.7, 1.9, r()) }, Kind.Thread);
  return pack(out, n, r);
}
