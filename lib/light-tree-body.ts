/**
 * The solid tree inside the tree of lights: wood as a chain of tapering limbs, and the blossoms of its crown, in the
 * look of the tree in the app (`mobile/src/lib/dhikr-tree.ts`). light-forms.ts `tree()` fills it while it grows the
 * lights, so both always share one shape; components/light/tree-pass.ts draws it. Pure geometry, no DOM.
 */
import { add, between, onSphere, rngOf, type Twig, type V3 } from "./light-kit.ts";

/** Floats per limb: from xyz, radius · to xyz, radius · birth, end of growth, way at both ends (distance the light runs). */
export const LIMB = 12;
/** Floats per blossom: xyz, birth · radius, tone (0 deep, 1 bright, 2 almost white), light that reaches it, own number. */
export const BLOSSOM = 8;

/** How a crown blooms: up to which radius a twig carries blossoms, how large they are, how far they stand from it. */
export type Bloom = { thin: number; size: number; spread: number };

export type TreeMesh = {
  wood: Float32Array;
  blossoms: Float32Array;
  /** Blossoms before this one stand behind the wood. */
  behind: number;
};

/** Where the light on the crown comes from: the moon, up and to the side. */
const MOON: V3 = [0.42, 0.78, 0.46];

export class TreeBody {
  private readonly limbs: number[][] = [];
  private readonly flowers: number[][] = [];
  private readonly share: number;

  /** `share`: how many of the blossoms (a phone gets fewer). */
  constructor(share = 1) {
    this.share = share;
  }

  limb(p: V3, r0: number, q: V3, r1: number, birth: number, end: number, way0: number, way1: number) {
    this.limbs.push([...p, r0, ...q, r1, birth, end, way0, way1]);
  }

  /** The branches, and blossoms around every thin twig, opening from the inside of the crown outward. */
  crown(nodes: Twig[], fork: number, bloom: Bloom = { thin: 0.0058, size: 1, spread: 0.026 }) {
    const r = rngOf(4099);
    const far = nodes.reduce((m, t) => Math.max(m, t.dist), 0);
    for (const t of nodes) {
      if (t.parent < 0) continue;
      const from = nodes[t.parent];
      this.limb(from.p, from.r, t.p, t.r, 2 + (from.dist / far) * 0.85, 2 + (t.dist / far) * 0.85, fork + from.dist, fork + t.dist);
      if (t.r > bloom.thin) continue;
      const count = (t.kids === 0 ? 7 : 3.4) * this.share;
      for (let k = r(); k < count; k++) {
        const roll = r();
        this.flowers.push([
          ...add(t.p, onSphere(r), bloom.spread * Math.cbrt(r())),
          3 + (t.dist / far) * 0.5 + r() * 0.42,
          (bloom.size * between(r, 0.0036, 0.0088)) / this.share ** 0.35,
          roll < 0.42 ? 0 : roll < 0.93 ? 1 : 2,
          1,
          r(),
        ]);
      }
    }
  }

  mesh(): TreeMesh {
    this.limbs.sort((a, b) => a[2] + a[6] - b[2] - b[6]);
    this.flowers.sort((a, b) => a[2] - b[2]);
    const blossoms = new Float32Array(this.flowers.flat());
    // Blossoms between this one and the moon take light from it: that gives the crown its volume.
    const reach = 0.1;
    for (let i = 0; i < blossoms.length; i += BLOSSOM) {
      let shade = 0;
      for (let j = 0; j < blossoms.length; j += BLOSSOM) {
        const x = blossoms[j] - blossoms[i];
        const y = blossoms[j + 1] - blossoms[i + 1];
        const z = blossoms[j + 2] - blossoms[i + 2];
        const toward = x * MOON[0] + y * MOON[1] + z * MOON[2];
        if (toward < 0.002 || toward > reach) continue;
        const l = Math.sqrt(x * x + y * y + z * z);
        if (l < reach && toward > 0.55 * l) shade += 1 - l / reach;
      }
      blossoms[i + 6] = Math.exp((-shade * 0.07) / this.share);
    }
    const split = this.flowers.findIndex((f) => f[2] > -0.02);
    return { wood: new Float32Array(this.limbs.flat()), blossoms, behind: split < 0 ? this.flowers.length : split };
  }
}
