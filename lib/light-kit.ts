/**
 * Tools for growing forms out of lights: seeded random numbers, small vector maths, strokes, twigs and the packing
 * into texels. The forms themselves: light-forms.ts, light-water.ts, light-lantern.ts.
 *
 * A light is two RGBA texels:
 *   a = x, y, z, birth       y points up; one unit = the form's reference size (see each form)
 *   b = dx, dy, dz, look     direction × stretch (1 = round, more = a stroke along the direction);
 *                            look = round(size × 32) + tint × 0.48, tint 0 = ink, 1 = gold, 2 = green
 */
export type Form = { n: number; a: Float32Array; b: Float32Array };

export type V3 = [number, number, number];
export type Rng = () => number;
export type Light = { p: V3; birth: number; d: V3; stretch: number; size: number; tint: number };
/** A stroke that lights are spread along; `weight` is its share of them. */
export type Seg = { p: V3; q: V3; r: number; birth: number; end: number; stretch: number; size: number; tint: number; weight: number };

export function rngOf(seed: number): Rng {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const TAU = Math.PI * 2;
export const add = (p: V3, q: V3, k = 1): V3 => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];
export const sub = (p: V3, q: V3): V3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
export const len = (p: V3) => Math.hypot(p[0], p[1], p[2]);
export const norm = (p: V3): V3 => {
  const l = len(p) || 1;
  return [p[0] / l, p[1] / l, p[2] / l];
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const between = (r: Rng, a: number, b: number) => a + (b - a) * r();
/** Roughly normal, within ±1. */
export const bell = (r: Rng) => (r() + r() + r() - 1.5) / 1.5;
export const onSphere = (r: Rng): V3 => {
  const z = r() * 2 - 1;
  const a = r() * TAU;
  const k = Math.sqrt(1 - z * z);
  return [k * Math.cos(a), z, k * Math.sin(a)];
};

/** Spreads `count` lights evenly (by weight) over the strokes. */
export function spread(segs: Seg[], count: number, r: Rng, out: Light[]) {
  let total = 0;
  for (const s of segs) total += s.weight;
  let i = 0;
  let acc = segs[0].weight;
  for (let k = 0; k < count; k++) {
    const at = ((k + r()) / count) * total;
    while (at > acc && i < segs.length - 1) acc += segs[++i].weight;
    const s = segs[i];
    const t = r();
    const d = norm(sub(s.q, s.p));
    let p = add(s.p, sub(s.q, s.p), t);
    if (s.r > 0) {
      // Around the axis, denser toward the bark.
      const o = onSphere(r);
      const along = o[0] * d[0] + o[1] * d[1] + o[2] * d[2];
      p = add(p, norm(add(o, d, -along)), s.r * Math.sqrt(mix(0.35, 1, r())));
    }
    out.push({ p, birth: mix(s.birth, s.end, t), d, stretch: s.stretch * between(r, 0.7, 1.3), size: s.size * between(r, 0.65, 1.35), tint: s.tint });
  }
}

/** Exactly `count` of the given single lights: every k-th, or some of them twice. */
export function pick(lights: Light[], count: number, out: Light[]) {
  for (let k = 0; k < count; k++) out.push(lights[Math.floor((k * lights.length) / count)]);
}

/** Shuffles (so any slice of the swarm shows the whole form) and packs into texels. */
export function pack(lights: Light[], n: number, r: Rng): Form {
  const a = new Float32Array(n * 4);
  const b = new Float32Array(n * 4);
  for (let i = lights.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [lights[i], lights[j]] = [lights[j], lights[i]];
  }
  for (let i = 0; i < n; i++) {
    const l = lights[i % lights.length];
    a.set([l.p[0], l.p[1], l.p[2], l.birth], i * 4);
    b.set([l.d[0] * l.stretch, l.d[1] * l.stretch, l.d[2] * l.stretch, Math.round(l.size * 32) + l.tint * 0.48], i * 4);
  }
  return { n, a, b };
}

/* ---------- Twigs ---------- */

export type Twig = { p: V3; parent: number; dist: number; r: number; kids: number };

/** Space colonisation (Runions et al. 2007): twigs grow toward free points in the crown, as real ones do toward light. `lift` bends them up, below zero down. */
export function colonise(nodes: Twig[], targets: V3[], step: number, kill: number, reach: number, r: Rng, lift = 0.06) {
  const near = new Int32Array(targets.length).fill(-1);
  const dist = new Float32Array(targets.length).fill(Infinity);
  const alive = new Uint8Array(targets.length).fill(1);
  let from = 0;
  for (let iter = 0; iter < 70; iter++) {
    const grown = nodes.length;
    const pull = new Map<number, V3>();
    for (let i = 0; i < targets.length; i++) {
      if (!alive[i]) continue;
      const t = targets[i];
      for (let k = from; k < grown; k++) {
        const p = nodes[k].p;
        const d = Math.hypot(t[0] - p[0], t[1] - p[1], t[2] - p[2]);
        if (d < dist[i]) {
          dist[i] = d;
          near[i] = k;
        }
      }
      if (dist[i] < kill) alive[i] = 0;
      else if (dist[i] < reach) pull.set(near[i], add(pull.get(near[i]) ?? [0, 0, 0], norm(sub(t, nodes[near[i]].p))));
    }
    from = grown;
    for (const [k, d] of pull) {
      if (nodes[k].kids > 2) continue;
      const dir = norm(add(add(norm(d), onSphere(r), 0.32), [0, 1, 0], lift));
      nodes[k].kids++;
      nodes.push({ p: add(nodes[k].p, dir, step), parent: k, dist: nodes[k].dist + step, r: 0, kids: 0 });
    }
    if (nodes.length === grown) break;
  }
}

/** Pipe model: a branch is as thick as the twigs it carries. */
export function thicken(nodes: Twig[], tip: number, max: number) {
  const area = new Float64Array(nodes.length);
  for (let i = nodes.length - 1; i >= 0; i--) {
    if (area[i] === 0) area[i] = tip ** 2.25;
    nodes[i].r = Math.min(max, area[i] ** (1 / 2.25));
    if (nodes[i].parent >= 0) area[nodes[i].parent] += area[i];
  }
}

/** A narrow olive leaf: a few strokes in line, so it stays a leaf at any size. */
export function leaf(out: Light[], at: V3, dir: V3, size: number, birth: number, r: Rng) {
  out.push({ p: add(at, dir, size * 0.5), birth, d: dir, stretch: between(r, 3, 4.6), size: size * between(r, 46, 88), tint: r() < 0.22 ? between(r, 0.1, 0.7) : between(r, 1.55, 2) });
}
