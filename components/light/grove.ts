import type { Bond } from "./light-engine";
import type { TreeScene } from "./tree-pass";

/**
 * The trees that stand together, all grown from the page's one tree (tree-pass.ts draws it once more for each).
 *
 * `Together`, in "Take part": two trees grow, their light meets in the roots, a light falls between them, and a third
 * tree grows there. From then on the light keeps passing from one to the other. `Grove`, at the end of the page: the
 * tree under tonight's moon again, and others around it. Both start when they come into view; what has grown stays.
 *
 * Places are in units of the box's width: x from its middle, y down from its top.
 */

type Rect = { left: number; top: number; width: number };
export type Hand = { x: number; y: number; strength: number };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** A tree in full blossom. */
const GROWN = 4.6;
/** After this many seconds a ring of light has left the tree and its blossoms are back. */
const RING = 9;

/** One tree of a group, with the ring of light that runs through it. */
class Member {
  grow = 0;
  /** What was drawn last, for taps. */
  scene: TreeScene | undefined;
  private ring: [number, number, number] = [0, 0, -1];

  constructor(
    readonly x: number,
    readonly y: number,
    readonly size: number,
    readonly turn: number,
    readonly far = 0,
  ) {}

  /** Sends a ring through the tree from a place in its own units; the foot is (0, 0). */
  hit(x: number, y: number) {
    this.ring = [x, y, 0];
  }

  place(box: Rect, dt: number, time: number, hand: Hand, more?: Partial<TreeScene>): TreeScene {
    if (this.ring[2] >= 0) this.ring[2] = this.ring[2] > RING ? -1 : this.ring[2] + dt;
    const x = box.left + box.width * (0.5 + this.x);
    const y = box.top + box.width * this.y;
    const scale = box.width * this.size;
    this.scene = {
      x,
      y,
      scale,
      turn: this.turn + 0.07 * Math.sin(time * 0.08 + this.x * 9),
      grow: this.grow,
      there: 1,
      seed: 1,
      landed: -1,
      hand: [(hand.x - x) / scale, (y - hand.y) / scale, hand.strength],
      touch: this.ring,
      parts: [0, 0, 0, 0],
      far: this.far,
      ...more,
    };
    return this.scene;
  }

  tap(px: number, py: number): boolean {
    const s = this.scene;
    if (!s || this.grow < 3) return false;
    const x = (px - s.x) / s.scale;
    const y = (s.y - py) / s.scale;
    if (Math.abs(x) > 0.55 || y < -0.05 || y > 0.86) return false;
    this.hit(x, y);
    return true;
  }
}

/** Height of the ground in "Take part", and how far the two trees stand from the middle (light-engine.ts, `bonded`). */
export const GROUND = 0.42;
export const APART = 0.29;

/** Seconds after both trees have grown. */
const MEET = 2.8; // the lights from both sides reach each other
const LAND = MEET + 1.5; // the light has fallen
const DONE = LAND + 7; // the third tree is grown
/** The way of the light from one tree to the other, and the time until it sets out again. */
const WAY = 3.4;
const ROUND = 8.5;

export class Together {
  private readonly pair = [new Member(-APART, GROUND, 0.46, 0.35), new Member(APART, GROUND, 0.46, 2.75)];
  private readonly young = new Member(0, GROUND + 0.004, 0.25, 1.4);
  private grown = 0;
  private clock = 0;

  /** `seen`: how far the box has come into view, 0–1. */
  frame(box: Rect, seen: number, dt: number, time: number, hand: Hand): { trees: TreeScene[]; bond: Bond } {
    this.grown += clamp(seen * (GROWN + 0.7) - this.grown, 0, 1.35 * dt);
    this.pair[0].grow = Math.min(GROWN, this.grown);
    this.pair[1].grow = Math.max(0, this.grown - 0.7);
    const before = this.clock;
    if (this.grown >= GROWN + 0.69) this.clock += dt;
    const now = this.clock;
    this.young.grow = GROWN * clamp((now - LAND) / (DONE - LAND));

    let head = 0;
    let level = 0;
    const round = Math.floor((now - DONE) / ROUND);
    const at = now - DONE - round * ROUND;
    const passes = (t: number) => at >= t && (before - DONE - round * ROUND < t);
    if (now < DONE) {
      // Until the third tree stands, both give at once.
      const beat = (now / 2.6) % 1;
      head = beat;
      level = Math.sin(beat * Math.PI) * smooth(0, 1.5, now);
    } else {
      const [from, to] = round % 2 ? [this.pair[1], this.pair[0]] : this.pair;
      if (passes(0)) from.hit(0, 0.62);
      if (passes(1 + WAY / 2)) this.young.hit(0, 0);
      if (passes(1 + WAY)) to.hit(0, 0);
      const t = clamp((at - 1) / WAY);
      head = round % 2 ? 1 - t : t;
      level = smooth(0, 0.08, t) * smooth(1, 0.92, t);
    }
    const glow = now < DONE ? 0.5 * level : 0.7 * level;
    const own = [now < DONE ? glow : glow * smooth(0.7, 0, head), now < DONE ? glow : glow * smooth(0.3, 1, head)];
    const trees = this.pair.map((m, i) => m.place(box, dt, time, hand, { parts: [own[i], own[i] * 0.6, 0, 0], moon: ground }));
    const falls = clamp((now - MEET) / (LAND - MEET));
    trees.push(this.young.place(box, dt, time, hand, { seed: falls, landed: now >= LAND ? now - LAND : -1, moon: ground }));
    return { trees, bond: { reach: smooth(0, MEET, now), head, level, both: now < DONE } };
  }

  /** The way of helping that is being looked at: using lights the trees, building sends the light across, building on it lights the third. */
  show(way: number) {
    if (this.clock < DONE) return;
    if (way === 0) for (const m of this.pair) m.hit(0, 0.5);
    else if (way === 1) this.clock = DONE + ROUND * Math.floor((this.clock - DONE) / ROUND) + 0.9;
    else this.young.hit(0, 0);
  }

  tap = (x: number, y: number) => [this.young, ...this.pair].some((m) => m.tap(x, y));
}

/** No moon, only the light on the ground and what falls there; the side the light comes from. */
const ground: TreeScene["moon"] = { x: 0.1, y: 2, r: 0.1, level: 0, phase: 0 };

export class Grove {
  private readonly main = new Member(0.02, 0.6, 0.64, 0.2);
  private readonly others: Member[];
  private clock = 0;

  constructor() {
    // They stand on the same low hill as the tree in the middle (tree-pass.ts, `hill`).
    const on = (x: number, size: number, turn: number, far: number) => {
      const from = (x - this.main.x) / this.main.size;
      return new Member(x, this.main.y + 0.22 * from * from * this.main.size - 0.008, size, turn, far);
    };
    this.others = [on(-0.45, 0.17, 1.9, 0.8), on(0.415, 0.16, 0.9, 0.75), on(-0.31, 0.29, 2.6, 0.42), on(0.32, 0.24, 3.7, 0.5)];
  }

  frame(box: Rect, dt: number, time: number, hand: Hand, phase: number): TreeScene[] {
    const before = this.clock;
    this.clock += dt;
    this.main.grow = GROWN * clamp(this.clock / 3.6);
    // The light of the first goes out to the others, the nearest first.
    if (before < 3.8 && this.clock >= 3.8) this.main.hit(0, 0.1);
    this.others.forEach((m, i) => (m.grow = GROWN * clamp((this.clock - (i < 2 ? 5.6 : 4.2) - (i % 2) * 0.5) / 4.5)));
    const rise = smooth(0, 5, this.clock);
    return [
      this.main.place(box, dt, time, hand, { moon: { x: 0.16, y: 0.2 + 0.42 * rise, r: 0.3, level: rise, phase } }),
      ...this.others.map((m) => m.place(box, dt, time, hand)),
    ];
  }

  tap = (x: number, y: number) => [this.main, ...this.others].some((m) => m.tap(x, y));
}
