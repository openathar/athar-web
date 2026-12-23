/**
 * The sky of one day as the du'as pass through it: from before dawn to the last of the night. `h` counts the six times
 * (0 = waking begins, 1 = morning, … 6 = the night is over). The scenes bring their own skies; this one carries the
 * light between them, and colours the line one scrubs along. Pure numbers, tested in `lib/dua-day-now.test.ts`.
 */
export type Rgb = [number, number, number];

type Stop = { at: number; top: Rgb; mid: Rgb; low: Rgb; stars: number };

const STOPS: Stop[] = [
  { at: 0, top: [0.03, 0.04, 0.12], mid: [0.11, 0.1, 0.27], low: [0.38, 0.22, 0.38], stars: 0.8 },
  { at: 0.55, top: [0.11, 0.1, 0.3], mid: [0.47, 0.26, 0.47], low: [0.98, 0.58, 0.45], stars: 0.2 },
  { at: 1.1, top: [0.15, 0.24, 0.47], mid: [0.6, 0.5, 0.62], low: [1, 0.78, 0.55], stars: 0 },
  { at: 1.9, top: [0.11, 0.34, 0.62], mid: [0.36, 0.62, 0.8], low: [0.86, 0.82, 0.7], stars: 0 },
  { at: 2.6, top: [0.09, 0.33, 0.68], mid: [0.33, 0.6, 0.86], low: [0.6, 0.77, 0.88], stars: 0 },
  { at: 3.1, top: [0.15, 0.28, 0.55], mid: [0.56, 0.52, 0.62], low: [1, 0.76, 0.46], stars: 0 },
  { at: 3.6, top: [0.14, 0.09, 0.3], mid: [0.58, 0.21, 0.42], low: [1, 0.5, 0.28], stars: 0.1 },
  { at: 4.05, top: [0.04, 0.04, 0.15], mid: [0.17, 0.1, 0.3], low: [0.48, 0.23, 0.38], stars: 0.6 },
  { at: 4.6, top: [0.02, 0.03, 0.09], mid: [0.05, 0.07, 0.19], low: [0.12, 0.15, 0.32], stars: 1 },
  { at: 5.5, top: [0.012, 0.02, 0.06], mid: [0.025, 0.05, 0.13], low: [0.05, 0.13, 0.2], stars: 1 },
  { at: 6, top: [0.02, 0.03, 0.09], mid: [0.06, 0.07, 0.19], low: [0.2, 0.15, 0.29], stars: 0.95 },
];

export type Sky = {
  top: Rgb;
  mid: Rgb;
  low: Rgb;
  stars: number;
  /** Height of the sun and of the moon over the horizon, −1 … 1 (0 = on it). */
  sun: number;
  moon: number;
};

const SUNRISE = 0.7;
const SUNSET = 3.75;
const MOONRISE = 4;
const lerp = (a: number, b: number, f: number) => a + (b - a) * f;
const mix = (a: Rgb, b: Rgb, f: number): Rgb => [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
/** Half a circle over the horizon between `from` and `to`, sinking below it on either side. */
const arc = (h: number, from: number, to: number) => {
  const f = (h - from) / (to - from);
  return f < 0 ? Math.max(-1, f * 6) : f > 1 ? Math.max(-1, (1 - f) * 6) : Math.sin(Math.PI * f);
};

export function skyAt(h: number): Sky {
  const at = Math.min(6, Math.max(0, h));
  let i = 0;
  while (i < STOPS.length - 2 && STOPS[i + 1].at <= at) i++;
  const [a, b] = [STOPS[i], STOPS[i + 1]];
  const f = (at - a.at) / (b.at - a.at);
  return {
    top: mix(a.top, b.top, f),
    mid: mix(a.mid, b.mid, f),
    low: mix(a.low, b.low, f),
    stars: lerp(a.stars, b.stars, f),
    sun: arc(at, SUNRISE, SUNSET),
    // The moon of the night before is still up when the day begins.
    moon: at < SUNRISE ? 0.35 - at : arc(at, MOONRISE, 7),
  };
}

/** `bounds[i]` = the share of the line where the i-th time begins (0 … 1, seven values). */
export function skyGradient(bounds: number[], rtl: boolean): string {
  const css = (c: Rgb) => `rgb(${c.map((v) => Math.round(v * 255)).join(" ")})`;
  const stops = STOPS.map((s) => {
    const i = Math.min(5, Math.floor(s.at));
    const share = lerp(bounds[i], bounds[i + 1], s.at - i);
    return `${css(mix(s.mid, s.low, 0.6))} ${(share * 100).toFixed(1)}%`;
  });
  return `linear-gradient(to ${rtl ? "left" : "right"}, ${stops.join(", ")})`;
}
