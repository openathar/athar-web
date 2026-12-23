/*
 * The tree of the app's Tasbih tab, copied from `mobile/src/lib/dhikr-tree.ts` (same seed, same tree): on the page
 * the very tree of the screenshot grows out of the phone. Only what the page needs is here. Do not edit the shape
 * on its own; copy it again when the app's tree changes, and shoot new screenshots with it.
 */

export type Pt = { x: number; y: number };

/** A bough or twig: quadratic curve a → c → b with a stroke width. */
export type Limb = { a: Pt; c: Pt; b: Pt; width: number; depth: number };

/** One blossom of the crown. `tone` picks its colour: 0 deep, 1 bright, 2 almost white. */
export type Petal = { x: number; y: number; r: number; tone: 0 | 1 | 2 };

export type Tree = {
  /** The trunk as one closed SVG outline (it tapers, so it is filled, not stroked). */
  trunk: string;
  /** Furrows of the bark running up the trunk (thin strokes). */
  bark: string;
  /** Roots spreading into the ground at the trunk's foot (filled). */
  roots: string;
  /** All boughs and twigs as tapering filled shapes: thick where they leave, thin at the tip. */
  boughs: string;
  /** Trunk's left and right edge at the foot — for the bark's light from one side. */
  span: [number, number];
  limbs: Limb[];
  petals: Petal[];
  /** Highest point of the crown. */
  top: number;
};

/** The app's tree colours: blossoms deep green, glowing mint, almost white; wood from lit to shade. */
export const TREE_COLORS = {
  petal: ["#2fae84", "#7ff0b6", "#e6fff3"],
  wood: ["#4c8a76", "#2f6457", "#1d443c", "#12302b"],
  bark: "#0e2622",
  bud: "#8a93a3",
} as const;

export const TREE_BOX = 1000;
/** Where the trunk stands. */
export const GROUND = 940;
export const ROOT: Pt = { x: 500, y: GROUND };

/** mulberry32 — the same small PRNG the feelings map uses on the website. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round1 = (n: number) => Math.round(n * 10) / 10;

function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
}

/** Grows the whole tree for a seed. */
export function buildTree(seed: number): Tree {
  const r = rng(seed);
  const j = (n: number) => (r() - 0.5) * n;

  // The trunk: an S that leans one way, then the other (the website's tree twists like this).
  const lean = r() < 0.5 ? -1 : 1;
  const p0 = { x: 500, y: GROUND };
  const p1 = { x: 500 - lean * (70 + j(30)), y: 820 };
  const p2 = { x: 500 + lean * (90 + j(30)), y: 700 };
  const fork = { x: 500 - lean * (10 + r() * 20), y: 540 + j(30) };
  const spine: Pt[] = [];
  const N = 36;
  for (let i = 0; i <= N; i++) spine.push(cubic(p0, p1, p2, fork, i / N));
  const width = (t: number) => 30 * (1 - t) + 16 * t + 14 * Math.pow(1 - t, 4);

  // Boughs from the fork: wide to both sides, one short one up the middle.
  const limbs: Limb[] = [];
  const petals: Petal[] = [];
  const grow = (from: Pt, angle: number, length: number, w: number, depth: number) => {
    const rad = (angle * Math.PI) / 180;
    const b = { x: from.x + Math.cos(rad) * length, y: from.y + Math.sin(rad) * length };
    // Boughs sag a little under their weight, then rise at the tips.
    const bend = (depth < 2 ? 0.16 : 0.1) * length * (r() < 0.5 ? -1 : 1);
    const mid = { x: (from.x + b.x) / 2, y: (from.y + b.y) / 2 };
    const c = { x: mid.x - Math.sin(rad) * bend, y: mid.y + Math.cos(rad) * bend };
    limbs.push({ a: from, c, b, width: w, depth });

    if (depth >= 2) {
      // A cluster of blossoms around the twig's end, flatter than it is tall.
      const n = 7 + Math.floor(r() * 9) + depth * 2;
      const spread = 26 + r() * 22 + depth * 4;
      for (let i = 0; i < n; i++) {
        const a = r() * Math.PI * 2;
        const d = Math.sqrt(r()) * spread;
        const roll = r();
        petals.push({
          x: b.x + Math.cos(a) * d,
          y: b.y + Math.sin(a) * d * 0.78 - 6,
          r: 3.2 + r() * 5.2,
          tone: roll < 0.45 ? 0 : roll < 0.93 ? 1 : 2,
        });
      }
    }
    if (depth < 4) {
      const kids = depth === 0 ? 3 : r() < 0.3 ? 3 : 2;
      const fan = 22 + r() * 16;
      for (let k = 0; k < kids; k++) {
        const u = k / (kids - 1) - 0.5;
        // Keep the crown a wide umbrella: twigs lean toward a rising diagonal, never hang down.
        const level = angle < -90 ? (-125 - angle) * 0.2 : (-55 - angle) * 0.2;
        grow(b, angle + u * 2 * fan + level + j(12), length * (0.66 + r() * 0.1), Math.max(1.6, w * 0.6), depth + 1);
      }
    }
  };
  // Boughs start a little down inside the trunk, so the fork grows out of it without a seam.
  const fork0 = fork;
  grow({ x: fork0.x, y: fork0.y + 26 }, -128 + j(12), 172 + r() * 25, 24, 0);
  grow({ x: fork0.x, y: fork0.y + 26 }, -52 + j(12), 168 + r() * 25, 22, 0);
  grow({ x: fork0.x, y: fork0.y + 18 }, -90 + j(10), 165 + r() * 25, 18, 0);

  // Fit everything into the box: scale about the foot of the trunk if the crown is too wide or tall.
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  for (const p of [...petals, ...limbs.flatMap((l) => [l.a, l.b, l.c])]) {
    minX = Math.min(minX, p.x - 10);
    maxX = Math.max(maxX, p.x + 10);
    minY = Math.min(minY, p.y - 10);
  }
  const s = Math.min(1, (ROOT.x - 30) / (ROOT.x - minX), (TREE_BOX - 30 - ROOT.x) / (maxX - ROOT.x), (GROUND - 190) / (GROUND - minY));
  const fit = (p: Pt): Pt => ({ x: round1(ROOT.x + (p.x - ROOT.x) * s), y: round1(GROUND + (p.y - GROUND) * s) });

  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const a = spine[Math.max(0, i - 1)];
    const b = spine[Math.min(N, i + 1)];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    // The foot stands flat on the ground; above it the trunk follows its curve.
    const len = Math.hypot(dx, dy) || 1;
    const w = width(t);
    // Near the ground the cross-section turns level, so the foot stands flat instead of slanting.
    const level = Math.max(0, 1 - t / 0.2);
    let nx = -dy / len;
    let ny = dx / len;
    nx = nx * (1 - level) + (nx < 0 ? -1 : 1) * level;
    ny = ny * (1 - level);
    const nl = Math.hypot(nx, ny) || 1;
    left.push(fit({ x: spine[i].x + (nx / nl) * w, y: spine[i].y + (ny / nl) * w }));
    right.push(fit({ x: spine[i].x - (nx / nl) * w, y: spine[i].y - (ny / nl) * w }));
  }
  const pts = [...left, ...right.reverse()];
  const trunk = `M${pts.map((p) => `${p.x} ${p.y}`).join('L')}Z`;

  // Bark: furrows that follow the trunk's twist, a few of them stopping short, waving a little.
  let bark = "";
  for (const u0 of [-0.62, -0.34, -0.08, 0.18, 0.44, 0.66]) {
    const u = u0 + j(0.1);
    const from = 1 + Math.floor(r() * 4);
    const to = N - 2 - Math.floor(r() * 9);
    const phase = r() * Math.PI * 2;
    const line: Pt[] = [];
    for (let i = from; i <= to; i++) {
      const t = i / N;
      const a = spine[Math.max(0, i - 1)];
      const b = spine[Math.min(N, i + 1)];
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const off = (u + Math.sin(i * 0.7 + phase) * 0.06) * width(t);
      line.push(fit({ x: spine[i].x - ((b.y - a.y) / len) * off, y: spine[i].y + ((b.x - a.x) / len) * off }));
    }
    bark += `M${line.map((p) => `${p.x} ${p.y}`).join('L')}`;
  }

  // Roots: four or five tapering flares, reaching out sideways and down into the ground.
  let roots = "";
  const footW = width(0);
  const nRoots = 4 + Math.floor(r() * 2);
  for (let k = 0; k < nRoots; k++) {
    const dir = k % 2 === 0 ? -1 : 1;
    // Each root leaves the trunk high and wide, bends down and thins into the soil.
    const x0 = ROOT.x + dir * footW * (0.55 + r() * 0.35);
    const reach = 38 + r() * 46;
    const xe = x0 + dir * reach;
    const top = fit({ x: x0 - dir * footW * 0.5, y: GROUND - 48 - r() * 18 });
    const c1 = fit({ x: x0 + dir * reach * 0.25, y: GROUND - 22 });
    const tip = fit({ x: xe, y: GROUND + 6 + r() * 6 });
    const c2 = fit({ x: x0 + dir * reach * 0.2, y: GROUND - 2 });
    const bot = fit({ x: x0 - dir * footW * 0.2, y: GROUND + 2 });
    roots += `M${top.x} ${top.y}Q${c1.x} ${c1.y} ${tip.x} ${tip.y}Q${c2.x} ${c2.y} ${bot.x} ${bot.y}Z`;
  }

  const fitted = {
    limbs: limbs.map((l) => ({ a: fit(l.a), c: fit(l.c), b: fit(l.b), width: round1(l.width * s), depth: l.depth })),
    petals: petals.map((p) => ({ ...fit(p), r: round1(p.r * Math.max(0.8, s)), tone: p.tone })),
  };
  // Blossoms light up in this order: from the lowest to the crown's top, a little shuffled.
  const jit = rng(seed ^ 0x51ed27);
  fitted.petals = fitted.petals
    .map((p) => ({ p, k: p.y + (jit() - 0.5) * 90 }))
    .sort((a, b) => b.k - a.k)
    .map((e) => e.p);
  const top = Math.min(...fitted.petals.map((p) => p.y - p.r));
  const boughs = fitted.limbs.map(taper).join("");
  const span: [number, number] = [Math.min(left[0].x, right[right.length - 1].x), Math.max(left[0].x, right[right.length - 1].x)];
  return { trunk, bark, roots, boughs, span, ...fitted, top };
}

/** Each grown tree gets its own shape from the person's seed and its number (the tree tab and the widget). */
export const treeSeed = (seed: number, i: number) => (seed + i * 7919) >>> 0;

/** A limb as a closed, tapering outline: full width where it leaves its parent, 55% at the tip. */
function taper(l: Limb): string {
  const at = (t: number): Pt => {
    const u = 1 - t;
    return { x: u * u * l.a.x + 2 * u * t * l.c.x + t * t * l.b.x, y: u * u * l.a.y + 2 * u * t * l.c.y + t * t * l.b.y };
  };
  const side: Pt[] = [];
  const other: Pt[] = [];
  const n = 10;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = at(Math.max(0, t - 0.05));
    const b = at(Math.min(1, t + 0.05));
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const half = (l.width * (1 - 0.45 * t)) / 2;
    const p = at(t);
    const nx = (-(b.y - a.y) / len) * half;
    const ny = ((b.x - a.x) / len) * half;
    side.push({ x: round1(p.x + nx), y: round1(p.y + ny) });
    other.push({ x: round1(p.x - nx), y: round1(p.y - ny) });
  }
  const pts = [...side, ...other.reverse()];
  return `M${pts.map((p) => `${p.x} ${p.y}`).join('L')}Z`;
}

