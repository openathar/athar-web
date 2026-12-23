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

/** Height of the water at x (units of the stage's width); \`feelA\` = wave, chop, … (feeling-motion.ts). */
export const SURFACE = `
float surface(float x, float t, float wave, float phase) {
  return wave * (0.011 * sin(x * 8.0 + phase) + 0.006 * sin(x * 19.0 - phase * 1.4 + 1.0) + 0.003 * sin(x * 43.0 + phase * 2.3)
       + 0.02 * max(0.0, wave - 0.8) * sin(x * 5.0 - phase * 1.1));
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
