/*
 * The number in the Ramadan lantern: digits bent out of brass wire, as strokes. The lantern's shaders draw them as
 * distances, so they stay sharp at any size and need no font. Western and Arabic-Indic digits.
 * The app and the website carry the same file (`mobile/src/lib`, `web/lib`).
 */

type Point = readonly [x: number, y: number];
/** A straight piece of wire: from x, y to x, y. */
export type Stroke = readonly [x0: number, y0: number, x1: number, y1: number];
/** Width and wire, in a box one unit high, y up. */
type Digit = { w: number; at: Stroke[] };

const line = (...p: Point[]): Stroke[] => p.slice(1).map((b, i) => [p[i][0], p[i][1], b[0], b[1]]);
const path = (n: number, at: (t: number) => Point): Stroke[] => line(...Array.from({ length: n + 1 }, (_, i) => at(i / n)));
/** Part of an ellipse, in degrees. */
const arc = (x: number, y: number, rx: number, ry: number, from = 0, to = 360, n = 10) =>
  path(n, (t) => {
    const a = ((from + (to - from) * t) * Math.PI) / 180;
    return [x + rx * Math.cos(a), y + ry * Math.sin(a)];
  });
/** A bend from a to c, drawn toward b. */
const bend = (a: Point, b: Point, c: Point, n = 5) =>
  path(n, (t) => [0, 1].map((i) => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * b[i] + t * t * c[i]) as unknown as Point);

const SIX = [...arc(0.3, 0.3, 0.3, 0.3), ...bend([0.47, 1], [0.08, 0.7], [0.005, 0.34])];
const WESTERN: Digit[] = [
  { w: 0.6, at: arc(0.3, 0.5, 0.3, 0.5, 0, 360, 14) },
  { w: 0.3, at: line([0, 0.77], [0.27, 1], [0.27, 0]) },
  { w: 0.6, at: [...arc(0.3, 0.7, 0.29, 0.3, 165, -35, 8), ...line([0.538, 0.528], [0, 0], [0.6, 0])] },
  { w: 0.55, at: [...arc(0.27, 0.76, 0.24, 0.24, 150, -90, 8), ...arc(0.27, 0.26, 0.27, 0.26, 90, -150, 8)] },
  { w: 0.62, at: line([0.47, 0], [0.47, 1], [0, 0.29], [0.62, 0.29]) },
  { w: 0.58, at: [...line([0.53, 1], [0.1, 1], [0.06, 0.56]), ...arc(0.27, 0.32, 0.31, 0.32, 132, -145, 9)] },
  { w: 0.6, at: SIX },
  { w: 0.58, at: line([0, 1], [0.58, 1], [0.2, 0]) },
  { w: 0.56, at: [...arc(0.28, 0.76, 0.23, 0.24), ...arc(0.28, 0.26, 0.28, 0.26)] },
  { w: 0.6, at: SIX.map(([a, b, c, d]): Stroke => [0.6 - a, 1 - b, 0.6 - c, 1 - d]) },
];
const ARABIC_INDIC: Digit[] = [
  { w: 0.24, at: line([0.12, 0.56], [0.22, 0.45], [0.12, 0.34], [0.02, 0.45], [0.12, 0.56]) },
  { w: 0.24, at: bend([0.02, 1], [0.2, 0.6], [0.2, 0], 4) },
  { w: 0.54, at: [...bend([0.02, 1], [0.2, 0.6], [0.2, 0], 4), ...bend([0.05, 0.93], [0.34, 0.58], [0.54, 1])] },
  { w: 0.62, at: [...bend([0.02, 1], [0.2, 0.6], [0.2, 0], 4), ...bend([0.05, 0.93], [0.24, 0.62], [0.34, 0.97]), ...bend([0.34, 0.97], [0.5, 0.62], [0.62, 1])] },
  { w: 0.52, at: [...bend([0.48, 1], [-0.06, 0.86], [0.4, 0.55]), ...bend([0.4, 0.55], [-0.12, 0.4], [0.1, 0.13]), ...bend([0.1, 0.13], [0.24, -0.02], [0.52, 0.06], 4)] },
  { w: 0.6, at: arc(0.3, 0.42, 0.29, 0.4, 0, 360, 12) },
  { w: 0.52, at: [...line([0, 0.97], [0.42, 0.97]), ...bend([0.42, 0.97], [0.42, 0.4], [0.52, 0], 4)] },
  { w: 0.6, at: line([0, 1], [0.3, 0], [0.6, 1]) },
  { w: 0.6, at: line([0, 0], [0.3, 1], [0.6, 0]) },
  { w: 0.5, at: [...arc(0.23, 0.76, 0.22, 0.23), ...bend([0.45, 0.76], [0.44, 0.3], [0.5, 0], 4)] },
];

/** Most strokes a number may have (two digits): the length of the website's uniform array. */
export const MAX_STROKES = 40;
/** Half the thickness of the wire, against the height of a digit. */
export const WIRE = 0.085;

/** A whole number from 0 to 99 as strokes around 0, 0, and how high its digits stand in the lantern's units. */
export function numberStrokes(value: number, arabic = false): { strokes: Stroke[]; height: number } {
  const digits = [...String(value)].map((d) => (arabic ? ARABIC_INDIC : WESTERN)[Number(d)]);
  const GAP = 0.25;
  const height = digits.length === 1 ? 0.28 : 0.225;
  let x = -(digits.reduce((sum, d) => sum + d.w, 0) + GAP * (digits.length - 1)) / 2;
  const strokes: Stroke[] = [];
  for (const d of digits) {
    for (const [a, b, c, e] of d.at) strokes.push([(x + a) * height, (b - 0.5) * height, (x + c) * height, (e - 0.5) * height]);
    x += d.w + GAP;
  }
  return { strokes, height };
}
