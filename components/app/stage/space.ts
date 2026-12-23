import { FRAME, SCREEN } from "./screens";

/** 3 × 3, column by column, as WebGL reads it. */
export type Mat3 = Float32Array;
/** Four corners as x, y, w, 0 – top left, top right, bottom left, bottom right. */
export type Corners = Float32Array;

/** Where the phone stands: its middle on the stage in pixels, pixels per point, turns in radians. */
export type Pose = { x: number; y: number; k: number; rx: number; ry: number; rz: number };

/** Distance of the eye from the glass, in pixels. */
export const EYE = 1600;

const DEG = Math.PI / 180;
export const deg = (d: number) => d * DEG;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
/** 0 before `a`, 1 after `b`, eased between. */
export const span = (x: number, a: number, b: number) => ease((x - a) / (b - a));

/**
 * The phone in space. One matrix, used twice: as `matrix3d` on the phone's element and in WebGL for everything that
 * leaves its screen – so both agree to a fraction of a pixel, whichever way the phone is turned.
 */
export class Space {
  /** Column-major 4 × 4: points of the screen (x, y, z before the glass) → stage pixels. */
  private readonly m = new Float64Array(16);
  /** Stage pixels → points of the screen's plane. */
  readonly toLocal: Mat3 = new Float32Array(9);
  pose: Pose = { x: 0, y: 0, k: 1, rx: 0, ry: 0, rz: 0 };

  set(pose: Pose) {
    this.pose = pose;
    const { x, y, k } = pose;
    const [cx, sx] = [Math.cos(pose.rx), Math.sin(pose.rx)];
    const [cy, sy] = [Math.cos(pose.ry), Math.sin(pose.ry)];
    const [cz, sz] = [Math.cos(pose.rz), Math.sin(pose.rz)];
    // CSS order: rotateX · rotateY · rotateZ
    const r = [
      cy * cz, cx * sz + sx * sy * cz, sx * sz - cx * sy * cz,
      -cy * sz, cx * cz - sx * sy * sz, sx * cz + cx * sy * sz,
      sy, -sx * cy, cx * cy,
    ];
    const m = this.m;
    for (let c = 0; c < 3; c++) {
      const [a, b, z] = [r[c * 3] * k, r[c * 3 + 1] * k, r[c * 3 + 2] * k];
      const w = -z / EYE;
      m[c * 4] = a + x * w;
      m[c * 4 + 1] = b + y * w;
      m[c * 4 + 2] = z;
      m[c * 4 + 3] = w;
    }
    const [ox, oy] = [SCREEN.w / 2, SCREEN.h / 2];
    for (let i = 0; i < 4; i++) m[12 + i] = [x, y, 0, 1][i] - m[i] * ox - m[4 + i] * oy;
    this.invert();
  }

  /** For the phone's element: `unit` pixels per point, its box begins a frame's width before the screen. */
  css(unit: number): string {
    const m = this.m;
    const v = Array.from(m, (n, i) => (i < 12 ? n / unit : n - (m[i - 12] + m[i - 8]) * FRAME));
    return `matrix3d(${v.map((n) => n.toFixed(7)).join(",")})`;
  }

  /** A point of the screen (z: points before the glass) on the stage; `k` pixels per point there. */
  point(x: number, y: number, z = 0) {
    const m = this.m;
    const w = m[3] * x + m[7] * y + m[11] * z + m[15];
    return { x: (m[0] * x + m[4] * y + m[8] * z + m[12]) / w, y: (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, k: this.pose.k / w };
  }

  /**
   * A square of half-size `r` points round x, y on the glass (`free` 0) or facing the reader at `to` (`free` 1), and
   * every state between: lifting off, a disc rights itself while it travels.
   */
  square(out: Corners, x: number, y: number, r: number, to?: { x: number; y: number; r: number }, free = 0): Corners {
    return this.rect(out, x - r, y - r, r * 2, r * 2, to && { x: to.x - to.r, y: to.y - to.r, w: to.r * 2, h: to.r * 2 }, free);
  }

  rect(out: Corners, x: number, y: number, w: number, h: number, to?: { x: number; y: number; w: number; h: number }, free = 0): Corners {
    const m = this.m;
    for (let i = 0; i < 4; i++) {
      const px = x + (i & 1) * w;
      const py = y + (i >> 1) * h;
      const pw = m[3] * px + m[7] * py + m[15];
      let sx = (m[0] * px + m[4] * py + m[12]) / pw;
      let sy = (m[1] * px + m[5] * py + m[13]) / pw;
      let sw = pw;
      if (to && free > 0) {
        sx = mix(sx, to.x + (i & 1) * to.w, free);
        sy = mix(sy, to.y + (i >> 1) * to.h, free);
        sw = mix(pw, 1, free);
      }
      out[i * 4] = sx;
      out[i * 4 + 1] = sy;
      out[i * 4 + 2] = sw;
    }
    return out;
  }

  private invert() {
    const m = this.m;
    const [a, b, c, d, e, f, g, h, i] = [m[0], m[1], m[3], m[4], m[5], m[7], m[12], m[13], m[15]];
    const A = e * i - f * h, B = f * g - d * i, C = d * h - e * g;
    const det = a * A + b * B + c * C;
    this.toLocal.set([A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d].map((n) => n / det));
  }
}

export type Key<T> = readonly [at: number, value: T];

/** A value along the page: eased between its keys, still before the first and after the last. */
export function along(keys: readonly Key<number>[], at: number): number {
  let i = keys.length - 1;
  while (i > 0 && keys[i][0] > at) i--;
  const next = keys[i + 1];
  if (!next || at <= keys[i][0]) return keys[i][1];
  return mix(keys[i][1], next[1], ease((at - keys[i][0]) / (next[0] - keys[i][0])));
}

export function poseAlong(keys: readonly Key<Pose>[], at: number): Pose {
  let i = keys.length - 1;
  while (i > 0 && keys[i][0] > at) i--;
  const [from, a] = keys[i];
  const next = keys[i + 1];
  if (!next || at <= from) return a;
  const t = ease((at - from) / (next[0] - from));
  const b = next[1];
  return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), k: mix(a.k, b.k, t), rx: mix(a.rx, b.rx, t), ry: mix(a.ry, b.ry, t), rz: mix(a.rz, b.rz, t) };
}
