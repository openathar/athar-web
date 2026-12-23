import { BEADS, TREE } from "./screens";
import { GROUND, TREE_BOX, TREE_COLORS, buildTree, treeSeed, type Petal, type Tree } from "./tree";

/**
 * The tree of the capture and its grove, painted with Canvas 2D the way the app paints them with Skia
 * (`mobile/src/components/dhikr-tree.tsx`): wood lit from one side, furrows, buds, a soft glow and round blossoms.
 * The big tree's blossoms stay single, so they can move; the small trees are whole pictures.
 */
const VIEW = TREE.view;
const { petal: PETAL, wood: WOOD, bark: BARK, bud: BUD } = TREE_COLORS;
export const PETAL_RGB = PETAL.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255));

function board(scale: number) {
  const c = document.createElement("canvas");
  c.width = Math.round(TREE_BOX * scale);
  c.height = Math.round(VIEW.h * scale);
  const g = c.getContext("2d")!;
  g.scale(scale, scale);
  g.translate(0, -VIEW.y);
  return { c, g };
}

function wood(g: CanvasRenderingContext2D, tree: Tree) {
  const [x0, x1] = tree.span;
  const pad = (x1 - x0) * 0.6;
  const shade = g.createLinearGradient(x0 - pad, 0, x1 + pad, 0);
  [0, 0.38, 0.62, 1].forEach((at, i) => shade.addColorStop(at, WOOD[i]));
  g.fillStyle = shade;
  for (const d of [tree.roots, tree.boughs, tree.trunk]) g.fill(new Path2D(d));
  g.save();
  g.globalAlpha = 0.55;
  g.strokeStyle = BARK;
  g.lineWidth = 2.2;
  g.lineCap = g.lineJoin = "round";
  g.stroke(new Path2D(tree.bark));
  g.restore();
}

/** One small fill each: a single path of a thousand circles takes the rasterizer many times as long. */
const circles = (g: CanvasRenderingContext2D, petals: Petal[], k = 1) => {
  for (const p of petals) {
    g.beginPath();
    g.arc(p.x, p.y, p.r * k, 0, Math.PI * 2);
    g.fill();
  }
};

/** The blossoms' glow: their shape blurred by `sigma` (Skia's BlurMask), as three box passes over a small picture. */
function glow(petals: Petal[], sigma: number): HTMLCanvasElement {
  const scale = 0.25;
  const { c, g } = board(scale);
  g.fillStyle = "#fff";
  circles(g, petals);
  const { width: w, height: h } = c;
  const image = g.getImageData(0, 0, w, h);
  let from = new Float32Array(w * h);
  let to = new Float32Array(w * h);
  for (let i = 0; i < from.length; i++) from[i] = image.data[i * 4 + 3];
  const r = Math.max(1, Math.round((Math.sqrt((12 * (sigma * scale) ** 2) / 3 + 1) - 1) / 2));
  const pass = (lines: number, length: number, step: number, line: number) => {
    for (let l = 0; l < lines; l++) {
      let sum = 0;
      const at = l * line;
      for (let i = -r; i < length; i++) {
        if (i + r < length) sum += from[at + (i + r) * step];
        if (i - r - 1 >= 0) sum -= from[at + (i - r - 1) * step];
        if (i >= 0) to[at + i * step] = sum / (2 * r + 1);
      }
    }
    [from, to] = [to, from];
  };
  for (let n = 0; n < 3; n++) {
    pass(h, w, 1, w);
    pass(w, h, w, 1);
  }
  const [red, green, blue] = PETAL_RGB[1].map((v) => Math.round(v * 255));
  for (let i = 0; i < from.length; i++) image.data.set([red, green, blue, from[i]], i * 4);
  g.putImageData(image, 0, 0);
  return c;
}

export type BigTree = { petals: Petal[]; wood: HTMLCanvasElement; glow: HTMLCanvasElement };

export function bigTree(scale: number): BigTree {
  const tree = buildTree(treeSeed(TREE.seed, TREE.grown));
  // Every count lights a hundredth of the crown, from the bottom up.
  const petals = tree.petals.slice(0, Math.ceil((TREE.count * tree.petals.length) / 100));
  const { c, g } = board(scale);
  g.globalAlpha = 0.16;
  g.fillStyle = BUD;
  circles(g, tree.petals.slice(petals.length), 0.7); // the lit ones cover their buds
  g.globalAlpha = 1;
  wood(g, tree);
  return { petals, wood: c, glow: glow(petals, 14) };
}

/** Where the last six stand beside the growing tree, nearest first (drawing units). */
const GROVE = [180, 820, 70, 930, 290, 710];

export type SmallTree = {
  index: number;
  /** Foot, in drawing units from the big tree's foot. */
  x: number;
  y: number;
  s: number;
  alpha: number;
  /** 0: stands on the screen; otherwise its turn in walking out over the page. */
  turn: number;
};

/** All grown trees: six where the screen shows them, the older ones farther out to both sides, beyond its edge. */
export const SMALL_TREES: SmallTree[] = Array.from({ length: TREE.grown }, (_, j) => {
  const index = TREE.grown - 1 - j;
  if (j < GROVE.length) {
    const slot = GROVE.length - 1 - (index % GROVE.length);
    return { index, x: GROVE[slot] - 500, y: 6, s: slot >= 4 ? 0.17 : 0.2, alpha: 1 - j * 0.1, turn: 0 };
  }
  const n = j - GROVE.length;
  const side = n % 2 ? 1 : -1;
  const ring = Math.floor(n / 2);
  // A little unevenly, as a grove stands; farther ones slightly nearer to the reader.
  const loose = Math.sin(index * 12.9898) * 43758.5453;
  const shake = loose - Math.floor(loose) - 0.5;
  return { index, x: side * (560 + ring * 158 + shake * 54), y: 8 + (ring % 2) * 12 + shake * 8, s: 0.205 + (ring % 3) * 0.035 + shake * 0.03, alpha: 0.96, turn: ring + 1 };
});

export function smallTree(index: number, scale: number): HTMLCanvasElement {
  const tree = buildTree(treeSeed(TREE.seed, index));
  const { c, g } = board(scale);
  g.globalAlpha = 0.5;
  g.save();
  g.setTransform(scale / 0.25, 0, 0, scale / 0.25, 0, 0);
  g.drawImage(glow(tree.petals, 18), 0, 0);
  g.restore();
  g.globalAlpha = 1;
  wood(g, tree);
  for (const tone of [0, 1, 2] as const) {
    g.fillStyle = PETAL[tone];
    circles(g, tree.petals.filter((p) => p.tone === tone));
  }
  return c;
}

/** A point of the tree's drawing in units from its foot. */
export const fromFoot = (p: { x: number; y: number }) => ({ x: p.x - 500, y: p.y - GROUND });
export const PICTURE = { x: -500, y: VIEW.y - GROUND, w: TREE_BOX, h: VIEW.h } as const;

/** The beads on the screen: clockwise from the bottom left, a gap for the tassel. */
export const beadAngle = (i: number) => Math.PI / 2 + BEADS.gap / 2 + ((2 * Math.PI - BEADS.gap) * (i + 0.5)) / BEADS.of;
