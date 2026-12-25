import { GIRIH_CELL } from "~/lib/light-forms";

/** Shader parts shared by the lights, the lantern and the backdrop, so that they agree on where things are. */

/** The page's two lights and its ink, as in lp.css (`--lp-ink`, `--lp-accent`, `--lp-green`). */
export const COLOURS = `
const vec3 INK = vec3(0.914, 0.890, 0.831);
const vec3 GOLD = vec3(0.831, 0.663, 0.373);
const vec3 GREEN = vec3(0.247, 0.663, 0.384);
`;

/** The hanging lantern: `lamp` = flame x, y, pixels per unit, height of the pivot above the flame; `lampTurn` = its pose. */
export const LAMP = `
uniform vec4 lamp;
uniform mat3 lampTurn;
const float FLAME_Y = -0.1;
vec3 hang(vec3 p) {
  vec3 pivot = vec3(0.0, FLAME_Y + lamp.w, 0.0);
  return lampTurn * (p - pivot) + pivot;
}
/** Where the flame hangs at rest is lamp.xy; seen from six units away. */
vec2 onScreen(vec3 w) { return lamp.xy + vec2(w.x, FLAME_Y - w.y) * lamp.z * 6.0 / (6.0 - w.z); }
`;

/** The wind in the tree, for a point in units from its foot: the higher, the more; the roots stand still. Gusts cross the crown. */
export const WIND = `
float gust(vec3 a, float t) { return pow(0.5 + 0.5 * sin(a.x * 2.4 + a.y * 0.8 - t * 0.62), 9.0) * smoothstep(0.1, 0.5, a.y); }
vec2 breeze(vec3 a, float t) {
  float h = max(0.0, a.y);
  float g = gust(a, t);
  return vec2(h * h * (0.035 * sin(t * 0.55 + a.x * 2.2) + 0.030 * g) + h * 0.004 * sin(t * 1.7 + a.x * 21.0 + a.y * 17.0),
              h * 0.004 * sin(t * 1.3 + a.x * 17.0) - h * h * 0.012 * g);
}
`;

/** Height of the water at x (units of the stage's width); \`feelA\` = wave, chop, … (feeling-motion.ts). */
export const SURFACE = `
float surface(float x, float t, float wave, float phase) {
  return wave * (0.011 * sin(x * 8.0 + phase) + 0.006 * sin(x * 19.0 - phase * 1.4 + 1.0) + 0.003 * sin(x * 43.0 + phase * 2.3)
       + 0.02 * max(0.0, wave - 0.8) * sin(x * 5.0 - phase * 1.1));
}
`;

/**
 * How the tree at the waterline moves with a feeling (feeling-motion.ts): held at the trunk, free at the tips. For
 * its lights, its wood and its blossoms alike; needs SURFACE. `own`: two numbers of the part, for the trembling;
 * `close_`: how near it is to the middle of the movement.
 */
export const FELT = `
uniform vec4 feelA, feelB, feelC; // wave, chop, mirror, swirl; pull, shake, drift, lean; lift, rise, flow, glow
uniform vec2 centre;              // where the movement has its middle; follows the chosen place softly
uniform float phase;
vec2 felt(vec2 p, float t, vec2 own, out float close_) {
  float wave = feelA.x;
  float free_ = min(1.0, length(p) * 2.2);
  float above = step(0.0, p.y);
  float air = above * p.y;
  p.x += air * air * 0.05 * sin(t * 0.5 + p.x * 3.0) * (1.0 + wave * 0.8) + air * 0.006 * sin(t * 1.6 + p.x * 23.0);
  p.x += (1.0 - above) * p.y * 0.05 * sin(t * 0.35 + p.y * 9.0) * (1.0 + wave * 0.5);
  p.y += (1.0 - above) * surface(p.x, t, wave * 0.35, phase);
  p.y *= 1.0 + 0.17 * feelC.x * above * free_;
  p.x *= 1.0 - 0.10 * feelC.x * above * free_;
  vec2 from = p - centre;
  close_ = exp(-dot(from, from) * 9.0);
  p -= from * feelB.x * (0.10 + 0.16 * close_) * free_;
  p += normalize(from + 1e-4) * feelB.w * 0.055 * close_ * free_;
  return p + feelB.y * 0.0042 * vec2(sin(t * 37.0 + own.x * 60.0), cos(t * 41.0 + own.y * 60.0)) * (0.4 + free_);
}
`;

/**
 * The eight-fold pattern at a point, exactly as girihLines draws it (Hankin, 4.8.8, 67.5°; side of the octagon = 1):
 * x = distance to the nearest line, y = which field: 0 the heart of the star, 1 and 2 its points, 3 between the stars,
 * 4 the small star.
 */
export const KHATAM = `
const float CELL = ${GIRIH_CELL.toFixed(6)};
vec2 khatam(vec2 p) {
  vec2 q = abs(p - CELL * floor(p / CELL + 0.5));
  if (q.y > q.x) q = q.yx;
  // The octagon ends where the diagonal side begins.
  if (q.x + q.y < CELL * 0.70710678) {
    const float D = 0.461940; // distance of every line from the centre: apothem × cos 67.5°
    float d = 1e3, field = 0.0;
    for (int k = 0; k < 8; k++) {
      float a = 0.39269908 + 0.78539816 * float(k);
      float s = dot(q, vec2(cos(a), sin(a))) - D;
      d = min(d, abs(s));
      field += step(0.0, s);
    }
    return vec2(d, min(field, 3.0));
  }
  vec2 c = q - CELL * 0.5;
  c = abs(vec2(c.x + c.y, c.x - c.y) * 0.70710678);
  if (c.y > c.x) c = c.yx;
  vec2 a = vec2(0.5, 0.0), b = vec2(0.146447);
  vec2 ab = b - a;
  float h = clamp(dot(c - a, ab) / dot(ab, ab), 0.0, 1.0);
  float side = ab.x * (c.y - a.y) - ab.y * (c.x - a.x);
  return vec2(length(c - a - ab * h), side > 0.0 ? 4.0 : 3.0);
}
`;
