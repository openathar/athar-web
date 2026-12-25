/**
 * The pictures behind the six windows, written like the app's scenes (GLSL; helpers and uniforms from
 * day-duas/scenes/prelude.ts). q.x is 0 in the middle, q.y runs 0 → 1 downwards; the windows are 2 : 3.
 */

/** One day over the sea: the sun on its path, five lights where the prayers begin, the night with its stars. */
export const DAY = `
const float SEA = 0.70;
vec2 road(float a) { return vec2(-cos(a) * 0.25, SEA - sin(a) * 0.47); }
vec3 heaven(float y, float h) {
  float day = smoothstep(-0.12, 0.45, h);
  float gold = exp(-pow((h - 0.02) / 0.24, 2.0));
  vec3 top = mix(vec3(0.012, 0.022, 0.07), vec3(0.08, 0.27, 0.53), day);
  vec3 low = mix(vec3(0.05, 0.08, 0.17), vec3(0.62, 0.78, 0.86), day);
  top = mix(top, vec3(0.13, 0.12, 0.32), gold * 0.7);
  low = mix(low, vec3(1.0, 0.56, 0.27), gold);
  vec3 c = mix(top, low, pow(sat(y / SEA), 1.7));
  return c + vec3(0.55, 0.16, 0.22) * gold * glow(y - SEA * 0.72, 0.16) * 0.45;
}
vec3 scene(vec2 q, float asp, float px) {
  float k = fract(t / 30.0 + 0.14);
  float a = k < 0.68 ? k / 0.68 * PI : PI + (k - 0.68) / 0.32 * PI;
  float h = sin(a);
  vec2 sun = road(a);
  float up = smoothstep(-0.1, 0.02, h);
  float wave = q.y - SEA;
  float ripple = (noise(vec2(q.x * 22.0, wave * 90.0 - t * 1.1)) - 0.5) * wave * 0.5;
  vec2 v = wave < 0.0 ? q : vec2(q.x + ripple, SEA - wave * 1.7);
  vec3 col = heaven(v.y, h);
  float stars = starField(v * 1.2, 24.0, 0.4, px) * (1.0 - smoothstep(-0.35, 0.05, h));
  float cloud = smoothstep(0.52, 0.8, fbm(vec2(v.x * 3.2 + t * 0.02, v.y * 9.0)));
  col += vec3(0.85, 0.9, 1.0) * stars * (1.0 - cloud);
  float d = length(v - sun);
  vec3 warm = mix(vec3(1.0, 0.48, 0.18), vec3(1.0, 0.92, 0.72), smoothstep(0.05, 0.6, h));
  col = mix(col, mix(col * 1.1, warm, 0.55), cloud * (0.12 + 0.4 * glow(d, 0.3)) * up);
  col += warm * (glow(d, 0.3) * 0.32 + glow(d, 0.11) * 0.5) * up;
  if (wave < 0.0) col = mix(col, vec3(1.0, 0.96, 0.82), aa(d - 0.034, px * 1.5) * up);
  // far hills
  float hill = SEA - 0.035 - 0.035 * fbm3(vec2(q.x * 5.0 + 3.0, 1.0));
  if (wave < 0.0) col = mix(col, heaven(SEA, h) * vec3(0.3, 0.34, 0.45), smoothstep(-px, px, q.y - hill) * 0.85);
  if (wave > 0.0) {
    col *= mix(0.72, 0.4, sat(wave / 0.3));
    float glitter = smoothstep(0.62, 0.95, noise(vec2(q.x * 60.0 + sin(t + q.y * 40.0), wave * 210.0 - t * 2.2)));
    col += warm * glitter * glow(q.x - sun.x, 0.045 + wave * 0.35) * up * 1.1;
    col += warm * exp(-wave * 70.0) * 0.18 * up;
  }
  // the path, and on it the five beginnings
  vec2 e = vec2(q.x / 0.25, (SEA - q.y) / 0.47);
  float ring = abs(length(e) - 1.0) / length(vec2(e.x / 0.25, e.y / 0.47) / length(e));
  float dash = smoothstep(0.2, 0.35, abs(fract(atan(e.y, -e.x) * 9.0) - 0.5));
  col += vec3(1.0, 0.86, 0.6) * aa(ring - 0.0014, px) * dash * 0.42;
  for (int i = 0; i < 5; i++) {
    float b = i == 0 ? -0.3 : i == 1 ? 1.6 : i == 2 ? 2.35 : i == 3 ? 3.16 : 3.5;
    float past = mod(a - b, 2.0 * PI);
    float flash = exp(-past * 3.2);
    float r = length(q - road(b));
    col = mix(col, max(col, vec3(1.0, 0.9, 0.66)), aa(r - 0.0085 - 0.004 * flash, px));
    col += vec3(1.0, 0.76, 0.38) * (glow(r, 0.022) * 0.45 + glow(r, 0.06) * flash);
    col += vec3(1.0, 0.85, 0.55) * aa(abs(r - past * 0.13) - 0.0012, px) * flash * 0.9;
  }
  return col;
}`;

/** Tonight's moon in its phase, over still water. */
export const MOON = `
uniform sampler2D tex;
uniform float phase;
const float SEA = 0.77;
vec3 sky(vec2 v, float px, vec2 c, float full) {
  vec3 col = mix(vec3(0.015, 0.025, 0.07), vec3(0.06, 0.10, 0.19), pow(sat(v.y / SEA), 1.4));
  col += vec3(0.8, 0.88, 1.0) * starField(v, 26.0, 0.36, px);
  float d = length(v - c);
  return col + vec3(0.62, 0.7, 0.9) * (glow(d, 0.34) * 0.2 + glow(d, 0.24) * 0.13) * (0.25 + full);
}
vec3 scene(vec2 q, float asp, float px) {
  vec2 c = vec2(0.0, 0.40);
  float R = 0.215;
  float full = 0.5 - 0.5 * cos(phase * 2.0 * PI);
  float wave = q.y - SEA;
  vec2 v = wave < 0.0 ? q : vec2(q.x + (noise(vec2(q.x * 16.0, wave * 80.0 - t * 0.8)) - 0.5) * wave * 0.4, SEA - wave * 1.5);
  vec3 col = sky(v, px, c, full);
  vec2 n = (q - c) / R;
  float r2 = dot(n, n);
  if (r2 < 1.1) {
    vec3 N = vec3(n.x, n.y, sqrt(max(0.0, 1.0 - r2)));
    float turn = 0.05 * sin(t * 0.16);
    vec2 uv = vec2(0.5 + (atan(N.x, max(N.z, 0.001)) + turn) / (2.0 * PI), 0.5 + asin(clamp(N.y, -1.0, 1.0)) / PI);
    vec3 ground = textureGrad(tex, uv, vec2(px / R / 6.28, 0.0), vec2(0.0, px / R / 3.14)).rgb;
    ground = pow(ground, vec3(1.25)) * 1.25;
    float a = phase * 2.0 * PI;
    float lit = smoothstep(-0.04, 0.3, dot(N, vec3(sin(a), 0.0, -cos(a))));
    vec3 m = ground * (vec3(1.0, 0.97, 0.9) * lit + vec3(0.03, 0.04, 0.065));
    col = mix(col, m, aa((sqrt(r2) - 1.0) * R, px * 1.4));
  }
  // thin clouds pass
  float cloud = smoothstep(0.5, 0.85, fbm(vec2(v.x * 2.6 - t * 0.035, v.y * 8.0 + 2.0)));
  col = mix(col, vec3(0.17, 0.21, 0.32) * (0.5 + full * glow(length(v - c), 0.42) * 1.5), cloud * 0.34);
  if (wave > 0.0) {
    col *= 0.62;
    float glitter = smoothstep(0.58, 0.95, noise(vec2(q.x * 52.0 + sin(t * 0.8 + q.y * 30.0), wave * 190.0 - t * 1.6)));
    col += vec3(0.95, 0.93, 0.85) * glitter * glow(q.x, 0.05 + wave * 0.5) * (0.15 + full);
  } else {
    float hill = SEA - 0.02 - 0.05 * fbm3(vec2(q.x * 4.0 + 7.0, 2.0));
    col = mix(col, vec3(0.02, 0.032, 0.06), smoothstep(-px, px, q.y - hill));
  }
  return col;
}`;

/** The page's Ramadan lantern swings on its chain; under it thirty lights, one for each night, come on. */
export const LANTERN = `
uniform sampler2D tex;
vec3 scene(vec2 q, float asp, float px) {
  float swing = 0.045 * sin(t * 0.95) + 0.012 * sin(t * 1.7 + 1.0);
  vec2 v = rotv(q + vec2(0.0, 0.05), swing);
  vec2 uv = vec2(0.418, 0.0) + v / vec2(0.905, 0.95);
  vec3 col = vec3(0.022, 0.036, 0.066);
  float live = 0.92 + 0.16 * (noise(vec2(t * 2.3, 1.0)) - 0.5) + 0.05 * sin(t * 1.3);
  vec3 lamp = texture(tex, uv).rgb;
  float keep = smoothstep(0.0, 0.06, uv.x) * smoothstep(0.0, 0.05, uv.y + 0.05) * smoothstep(0.93, 0.7, uv.y);
  col = mix(col, lamp * mix(1.0, live, smoothstep(0.2, 0.7, max(lamp.r, lamp.g))) * 1.12, keep);
  col += vec3(0.35, 0.75, 0.3) * glow(length(v - vec2(0.0, 0.55)), 0.2) * 0.13 * live;
  float turn = fract(t / 15.0) * 38.0;
  for (int i = 0; i < 30; i++) {
    float f = float(i) / 29.0;
    vec2 at = vec2(mix(-0.265, 0.265, f), 0.935 - 0.075 * sin(PI * f));
    float r = length(q - at);
    float on = smoothstep(0.0, 1.0, turn - float(i)) * smoothstep(38.0, 36.0, turn);
    float flash = on * exp(-max(0.0, turn - float(i)) * 0.9);
    col += vec3(1.0, 0.8, 0.45) * (aa(r - 0.0045, px) * (0.22 + 0.78 * on) + glow(r, 0.014) * on * 0.6 + glow(r, 0.04) * flash);
  }
  return col;
}`;

/** The tree of feelings at its waterline: wind in the crown, light in the water, one feeling after another lights up. */
export const FEELINGS = `
uniform sampler2D tex;
const float SEA = 0.655;
const float SIZE = 1.17;
const vec2 HEART = vec2(0.5, 0.5567);
// places from lib/emotion-map.ts (tall), as in public/light/water-tall.webp
const vec2 AT[14] = vec2[14](
  vec2(0.227, 0.410), vec2(0.277, 0.492), vec2(0.267, 0.321), vec2(0.690, 0.938), vec2(0.364, 0.829), vec2(0.260, 0.896), vec2(0.057, 0.431), vec2(0.222, 0.188), vec2(0.436, 0.060), vec2(0.646, 0.297), vec2(0.793, 0.246), vec2(0.145, 0.743), vec2(0.776, 0.923), vec2(0.784, 0.681)
);
vec2 place(vec2 uv) { return vec2((uv.x - HEART.x) * SIZE * 0.4785, SEA + (uv.y - HEART.y) * SIZE); }
vec2 way(vec2 b, float s) { vec2 a = place(HEART); return mix(mix(a, vec2(a.x, b.y), s), mix(vec2(a.x, b.y), b, s), s); }
vec3 scene(vec2 q, float asp, float px) {
  float line = SEA + 0.0035 * sin(q.x * 19.0 + t * 1.1) + 0.002 * sin(q.x * 47.0 - t * 1.7);
  float deep = q.y - line;
  vec3 col;
  if (deep < 0.0) {
    col = mix(vec3(0.012, 0.024, 0.058), vec3(0.035, 0.105, 0.135), pow(sat(q.y / SEA), 2.0));
    col += vec3(0.8, 0.95, 0.95) * starField(q, 24.0, 0.3, px) * 0.8;
    col += vec3(0.10, 0.36, 0.30) * glow(length((q - vec2(0.0, 0.36)) * vec2(1.0, 0.8)), 0.33) * 0.5;
  } else {
    col = mix(vec3(0.03, 0.235, 0.19), vec3(0.008, 0.045, 0.06), pow(sat(deep / 0.34), 0.75));
    float slant = q.x + deep * 0.32;
    float rays = pow(noise(vec2(slant * 13.0 + t * 0.12, t * 0.1)), 2.2) + 0.5 * pow(noise(vec2(slant * 29.0 - t * 0.17, 4.0)), 3.0);
    col += vec3(0.20, 0.62, 0.42) * rays * exp(-deep * 5.5) * 0.62;
  }
  // the tree: the crown gives to the wind, the roots are seen through moving water
  vec2 uv = HEART + vec2(q.x / (SIZE * 0.4785), (q.y - SEA) / SIZE);
  float high = max(0.0, -deep);
  uv.x += (sin(t * 0.8 + q.y * 4.0) * 0.016 + (noise(vec2(q.x * 9.0 + t * 0.7, q.y * 9.0)) - 0.5) * 0.022) * pow(high / 0.55, 1.4);
  if (deep > 0.0) uv.x += (sin(q.y * 52.0 - t * 1.9) * 0.006 + (noise(vec2(q.x * 8.0, q.y * 20.0 - t * 0.6)) - 0.5) * 0.02) * smoothstep(0.0, 0.05, deep);
  vec4 tree = texture(tex, uv);
  if (uv.x < 0.0 || uv.x > 1.0) tree = vec4(0.0);
  float gust = noise(vec2(q.x * 4.0 - t * 0.5, q.y * 4.0 + t * 0.1));
  vec3 wood = tree.rgb * (deep < 0.0 ? 1.05 + 0.75 * smoothstep(0.4, 0.85, gust) : 1.35);
  col = col * (1.0 - tree.a) + wood;
  if (deep > 0.0) col = mix(col, vec3(0.02, 0.11, 0.105), sat(deep / 0.5) * 0.55);
  // the waterline catches the light
  float shine = 0.45 + 0.55 * noise(vec2(q.x * 26.0 + t * 0.7, t * 0.4));
  col += vec3(1.0, 0.86, 0.55) * (aa(abs(deep) - 0.0011, px) * 0.95 + glow(deep, 0.009) * 0.34) * shine;
  // the feelings: every light has its place in the model; one after the other it is felt
  float turn = t / 3.4;
  int now = int(mod(floor(turn) * 5.0, 14.0));
  float k = fract(turn);
  for (int i = 0; i < 14; i++) {
    vec2 b = place(AT[i]);
    float r = length(q - b);
    vec3 hue = b.y < SEA ? vec3(1.0, 0.84, 0.5) : vec3(0.72, 1.0, 0.5);
    float breath = 0.6 + 0.4 * sin(t * 1.3 + float(i) * 2.4);
    col += hue * (glow(r, 0.0062) * 0.9 + glow(r, 0.02) * 0.22) * breath;
    if (i == now) {
      float go = ease(seg(k, 0.02, 0.38));
      float rest = 1.0 - ease(seg(k, 0.74, 1.0));
      float best = 9.0;
      float along = 0.0;
      vec2 from = place(HEART);
      for (int j = 1; j <= 12; j++) {
        float s = float(j) / 12.0;
        vec2 to = way(b, s);
        vec2 pa = q - from;
        vec2 ba = to - from;
        float f = sat(dot(pa, ba) / max(dot(ba, ba), 1e-6));
        float d = length(pa - ba * f);
        if (d < best) { best = d; along = s - (1.0 - f) / 12.0; }
        from = to;
      }
      float drawn = smoothstep(0.0, 0.03, go - along);
      float bead = 0.55 + 0.45 * sin(along * 60.0 - t * 9.0);
      col += hue * (glow(best, 0.0032) * bead + glow(best, 0.013) * 0.2) * drawn * rest;
      col += hue * glow(length(q - way(b, go)), 0.014) * (1.0 - seg(k, 0.36, 0.42));
      float felt = ease(seg(k, 0.36, 0.46)) * rest;
      col += hue * (glow(r, 0.017) * 1.3 + glow(r, 0.085) * 0.42) * felt;
      float ring = seg(k, 0.38, 0.8);
      col += hue * (aa(abs(r - ring * 0.13) - 0.0012, px) + glow(abs(r - ring * 0.13), 0.006) * 0.3) * (1.0 - ring) * step(0.001, ring);
    }
  }
  float hr = length(q - place(HEART));
  col += vec3(1.0, 0.9, 0.62) * (glow(hr, 0.014) + glow(hr, 0.06) * 0.35) * (0.75 + 0.25 * sin(t * 1.9));
  // blossoms on their way down to the water
  for (int i = 0; i < 6; i++) {
    float s = float(i);
    float f = fract(t * (0.045 + 0.012 * hash1(s)) + hash1(s + 4.0));
    vec2 at = vec2((hash1(s + 9.0) - 0.5) * 0.46 + 0.035 * sin(t * 0.7 + s * 2.0), mix(0.3, SEA, f));
    vec2 d = rotv(q - at, t * 0.6 + s);
    float petal = length(d) - 0.0065 * (0.72 + 0.28 * cos(5.0 * atan(d.y, d.x)));
    col = mix(col, vec3(0.46, 0.96, 0.74), aa(petal, px) * smoothstep(0.0, 0.12, f) * smoothstep(1.0, 0.93, f) * 0.85);
  }
  return col;
}`;

/** A question runs in along the pattern to its middle, and the answer spreads out from there. */
export const ANSWER = `
float star(vec2 v, float r) {
  v = abs(v);
  return min(abs(max(v.x, v.y) - r), abs((v.x + v.y) * 0.70710678 - r));
}
float lattice(vec2 v, float n) { return star(fract(v * n + 0.5) - 0.5, 0.3535) / n; }
vec3 scene(vec2 q, float asp, float px) {
  vec2 c = vec2(0.0, 0.52);
  vec2 v = rotv(q - c, 0.02 * sin(t * 0.2));
  float r = length(v);
  float k = fract(t / 6.0);
  vec3 col = mix(vec3(0.028, 0.05, 0.085), vec3(0.01, 0.017, 0.034), sat(r * 1.7));
  float back = lattice(v * 1.02 + vec2(0.0, t * 0.0015), 13.5);
  col += vec3(0.16, 0.3, 0.33) * aa(back - 0.0007, px) * 0.3;
  float d = lattice(v, 4.5);
  float thread = aa(d - 0.0016, px);
  col += vec3(0.72, 0.58, 0.34) * thread * (0.34 + 0.2 * noise(v * 7.0 + t * 0.2));
  // in: gold
  float ask = seg(k, 0.02, 0.32);
  float lane = smoothstep(0.55, 0.75, noise(vec2(atan(v.y, v.x) * 3.0 + 2.0, floor(t / 6.0) * 3.7)));
  float inward = 0.62 * (1.0 - ask * ask);
  float tail = r > inward ? exp(-(r - inward) * 9.0) : glow(r - inward, 0.012);
  col += vec3(1.0, 0.78, 0.4) * (thread * 1.5 + glow(d, 0.012) * 0.4) * tail * lane * step(k, 0.33) * smoothstep(0.0, 0.05, k);
  // the middle works it out
  float work = ease(seg(k, 0.27, 0.36)) * (1.0 - ease(seg(k, 0.5, 0.95)));
  float core = star(v * 4.5, 0.3535) / 4.5;
  float inside = 1.0 - step(0.0, min(max(abs(v.x), abs(v.y)) - 0.0786, (abs(v.x) + abs(v.y)) * 0.7071 - 0.0786));
  col += vec3(1.0, 0.88, 0.6) * (aa(core - 0.0022, px) * step(r, 0.118) * (0.5 + work) + inside * (0.05 + 0.32 * work) * glow(r, 0.09));
  col += vec3(1.0, 0.95, 0.8) * (glow(r, 0.016) * (0.6 + 0.9 * work) + glow(r, 0.12) * work * 0.4);
  // out: green, light left lying on the lines
  float reply = seg(k, 0.36, 0.86);
  float front = out3(reply) * 0.78;
  float wash = r < front ? exp(-(front - r) * 4.2) : glow(r - front, 0.014);
  col += vec3(0.36, 1.0, 0.68) * (thread * 1.6 + glow(d, 0.011) * 0.5 + 0.05) * wash * step(0.001, reply) * (1.0 - ease(seg(k, 0.72, 0.98)));
  // knots of the pattern answer as the light reaches them
  vec2 id = floor(v * 4.5 + 0.5) / 4.5;
  float knot = length(v - id);
  float hit = exp(-pow((length(id) - front) * 9.0, 2.0)) * step(0.001, reply) * (1.0 - reply);
  col += vec3(0.75, 1.0, 0.85) * (glow(knot, 0.012) * (0.25 + 2.0 * hit) + glow(knot, 0.045) * hit * 0.6);
  return col;
}`;

/** The Earth from above the north pole, half in the sun's light (from the left), turning as it does. */
export const EARTH = `
uniform sampler2D tex;
vec3 scene(vec2 q, float asp, float px) {
  vec2 v = (q - vec2(0.0, 0.5)) / 0.42;
  float r = length(v);
  float lat = asin(sat(r));
  vec2 uv = vec2(fract(atan(v.y, v.x) / (-2.0 * PI) + t * 0.012), lat / PI);
  float s = px / 0.42;
  vec3 ground = textureGrad(tex, uv, vec2(s / 6.28 / max(r, 0.08), 0.0), vec2(0.0, s / 3.14 / max(0.2, sqrt(max(0.0, 1.0 - r * r))))).rgb;
  float day = smoothstep(-0.14, 0.2, -v.x);
  vec3 col = ground * mix(vec3(0.05, 0.07, 0.12), vec3(1.35, 1.28, 1.18), day);
  col += vec3(0.25, 0.5, 0.9) * smoothstep(0.72, 1.0, r) * (0.12 + 0.5 * day);
  vec3 air = vec3(0.25, 0.52, 1.0) * glow(max(0.0, r - 1.0), 0.075) * (0.12 + 0.6 * smoothstep(-0.6, 0.8, -v.x));
  return mix(air, col, aa((r - 1.0) * 0.42, px * 1.3));
}`;

/** The moon as it is seen from here: moon dust scatters so that the full moon is flat and the shadow's edge sharp. */
export const FACE = `
uniform sampler2D tex;
uniform float phase;
vec3 scene(vec2 q, float asp, float px) {
  vec2 n = (q - vec2(0.0, 0.5)) / 0.492;
  float r2 = min(dot(n, n), 1.0);
  vec3 N = vec3(n, sqrt(1.0 - r2));
  vec2 uv = vec2(0.5 + atan(N.x, max(N.z, 0.001)) / (2.0 * PI), 0.5 + asin(clamp(N.y, -1.0, 1.0)) / PI);
  vec3 ground = textureGrad(tex, uv, vec2(px / 3.1, 0.0), vec2(0.0, px / 1.55)).rgb;
  float a = phase * 2.0 * PI;
  float in0 = dot(N, vec3(sin(a), 0.0, -cos(a)));
  float sun = in0 > 0.0 ? in0 / (in0 + N.z + 0.0001) * 2.0 * smoothstep(0.0, 0.1, in0) : 0.0;
  return ground * (sun * 1.08 + 0.035) * 1.1 + vec3(0.0, 0.004, 0.014) * (1.0 - sat(sun));
}`;

/** For a verse without a picture of its own: a quiet night sky. */
export const NIGHT = `
vec3 scene(vec2 q, float asp, float px) {
  vec3 col = mix(vec3(0.014, 0.022, 0.06), vec3(0.055, 0.09, 0.17), q.y);
  float milk = fbm(rotv(q, 0.5) * vec2(2.0, 6.0) + 3.0);
  col += vec3(0.16, 0.18, 0.32) * smoothstep(0.42, 0.8, milk) * glow(rotv(q - vec2(0.0, 0.5), 0.5).y, 0.24);
  col += vec3(0.85, 0.9, 1.0) * (starField(q, 22.0, 0.45, px) + starField(q + 5.0, 46.0, 0.35, px) * 0.6);
  return col;
}`;

/** Read: light rises from an open book and becomes the stars above it. Wide (2 : 1). */
export const BOOK = `
float lift(float u) { return 0.062 * sin(PI * pow(sat(u), 0.55)) - 0.018 * u; }
vec3 scene(vec2 q, float asp, float px) {
  float open = ease(seg(t, 0.0, 2.6));
  vec3 col = mix(vec3(0.012, 0.02, 0.055), vec3(0.03, 0.06, 0.12), q.y);
  vec2 band = rotv(q - vec2(0.0, 0.2), -0.2);
  float cloud = fbm(band * vec2(2.2, 6.5) + vec2(t * 0.012, 3.0));
  float milky = glow(band.y, 0.17) * smoothstep(0.34, 0.8, cloud);
  col += mix(vec3(0.16, 0.3, 0.42), vec3(0.62, 0.46, 0.3), smoothstep(0.55, 0.85, cloud)) * milky * 0.75;
  col += vec3(0.86, 0.92, 1.0) * (starField(q, 21.0, 0.4, px) + starField(q + 3.0, 44.0, 0.3 + 0.4 * milky, px) * 0.7);
  float h = 0.79 - q.y;
  float up = max(h, 0.0);
  float wide = 0.05 + up * 0.62;
  float beam = exp(-pow(q.x / wide, 2.0) * 1.6) * exp(-up * 2.6) * smoothstep(-0.03, 0.02, h);
  float curtain = 0.6 + 0.6 * noise(vec2(q.x / wide * 3.0 + 5.0, up * 2.0 - t * 0.25));
  col += mix(vec3(1.0, 0.78, 0.42), vec3(0.3, 0.85, 0.72), sat(up * 1.7)) * beam * curtain * 0.62 * open;
  // what is read rises
  for (int i = 0; i < 4; i++) {
    float s = float(i);
    float run = up * 1.5 - t * (0.05 + 0.014 * s) + s * 7.3;
    vec2 g = vec2((q.x + 0.02 * sin(up * 11.0 + t + s)) / (0.07 + up * 0.85) * 5.0 + s * 3.7, run * 9.0);
    vec2 id = floor(g);
    vec2 f = fract(g) - 0.5 - (vec2(hash(id + s), hash(id + 9.0 + s)) - 0.5) * 0.6;
    f *= vec2((0.07 + up * 0.85) / 5.0, 1.0 / 13.5);
    float bright = step(0.42, hash(id + 21.0 + s)) * (0.5 + 0.5 * sin(t * 2.0 + hash(id) * 40.0));
    float r = length(f);
    col += mix(vec3(1.0, 0.86, 0.55), vec3(0.72, 1.0, 0.9), sat(up * 1.6)) * (glow(r, 0.0028) + glow(r, 0.009) * 0.3) * bright * smoothstep(0.0, 0.05, h) * smoothstep(0.75, 0.3, up) * smoothstep(1.0, 0.55, abs(q.x) / (0.1 + up * 1.15)) * open;
  }
  // the table keeps a little of the light
  float table = smoothstep(0.80, 0.86, q.y);
  col = mix(col, vec3(0.022, 0.026, 0.045) + vec3(0.42, 0.26, 0.12) * glow(length((q - vec2(0.0, 0.9)) * vec2(0.55, 1.6)), 0.26) * 0.6, table);
  // cover, then the two pages
  float x = abs(q.x);
  float u0 = x / 0.45;
  float cover = max(x - 0.462, abs(q.y - 0.898 + lift(u0) * 0.35) - 0.026);
  col = mix(col, vec3(0.16, 0.075, 0.04) * (0.7 + 0.6 * glow(x, 0.3)), aa(cover, px));
  for (int i = 4; i >= 0; i--) {
    float s = float(i);
    float drop = s * 0.0055;
    float a = x / 0.43;
    float v = (q.y - drop + lift(a) - 0.795) / 0.098;
    float u = x / (0.375 + 0.062 * sat(v) + s * 0.003);
    v = (q.y - drop + lift(u) - 0.795) / 0.098;
    float edge = max(max((u - 1.0) * 0.42, -v * 0.098), (v - 1.0) * 0.098);
    float shade = i > 0 ? 0.42 + 0.08 * mod(s, 2.0) : 1.0;
    vec3 page = vec3(1.0, 0.9, 0.7) * (0.26 + 0.95 * exp(-u * 1.7) * open) * shade;
    page *= 0.82 + 0.18 * smoothstep(0.0, 0.1, u);
    if (i == 0) {
      float row = v * 9.0;
      float ink = smoothstep(0.32, 0.2, abs(fract(row) - 0.5)) * step(0.5, row) * step(row, 8.5) * smoothstep(0.12, 0.14, u) * smoothstep(0.9, 0.88, u);
      ink *= smoothstep(0.24, 0.4, noise(vec2(u * 34.0, floor(row) * 5.1 + step(0.0, q.x) * 31.0)));
      page *= 1.0 - 0.34 * ink;
      page += vec3(1.0, 0.7, 0.3) * ink * glow(u - fract(t * 0.09 + floor(row) * 0.11) * 1.2, 0.12) * 0.5;
    }
    col = mix(col, page, aa(edge, px * 1.3));
  }
  col += vec3(1.0, 0.85, 0.55) * glow(length((q - vec2(0.0, 0.8)) * vec2(1.0, 2.0)), 0.13) * 0.55 * open;
  return col;
}`;

/** Pass it on: a lake at night; one light on the water lights the next, out to the horizon. Wide (2 : 1). */
export const LAKE = `
const float SEA = 0.40;
vec3 scene(vec2 q, float asp, float px) {
  float k = mod(t, 26.0);
  float reach = 0.25 + k * k * 0.055 + k * 0.42;
  float all = smoothstep(26.0, 23.5, k);
  float far = smoothstep(3.0, 9.0, k) * all;
  float deep = q.y - SEA;
  vec2 v = deep < 0.0 ? q : vec2(q.x + (noise(vec2(q.x * 14.0, deep * 60.0 - t * 0.7)) - 0.5) * deep * 0.4, SEA - deep * 0.9);
  vec3 col = mix(vec3(0.012, 0.018, 0.055), vec3(0.055, 0.085, 0.17), pow(sat(v.y / SEA), 1.6));
  col += vec3(0.85, 0.9, 1.0) * starField(v, 24.0, 0.42, px) * (deep < 0.0 ? 1.0 : 0.25);
  col += vec3(1.0, 0.55, 0.24) * glow(v.y - SEA, 0.09) * glow(q.x, 0.9) * far * 0.42;
  float hill = SEA - 0.03 - 0.085 * fbm3(vec2(q.x * 2.4 + 9.0, 1.0));
  if (deep < 0.0) col = mix(col, vec3(0.012, 0.02, 0.042) + vec3(0.2, 0.1, 0.04) * far * smoothstep(0.05, 0.0, -deep) * 0.6, smoothstep(-px, px, q.y - hill));
  if (deep > 0.0) col *= 0.66;
  for (int i = 0; i < 15; i++) {
    float row = float(i);
    float d = 0.006 + 0.56 * pow((row + 0.5) / 15.0, 2.1);
    float size = d / 0.56;
    float gap = 0.05 + 0.34 * size;
    float base = floor(q.x / gap + 0.5 * mod(row, 2.0));
    for (int j = -1; j <= 1; j++) {
      float c = base + float(j);
      vec2 id = vec2(c, row);
      float a = hash(id + 3.0);
      float b = hash(id + 17.0);
      vec2 at = vec2((c + 0.5 - 0.5 * mod(row, 2.0) + (a - 0.5) * 0.55) * gap, SEA + d + (b - 0.5) * 0.05 * size);
      at.x += 0.006 * size * sin(t * 0.5 + a * 20.0);
      at.y += 0.004 * size * sin(t * 1.1 + b * 20.0);
      // how far this lamp is from the first one, over the water
      vec2 world = vec2(at.x / (0.16 + size) * 1.4, (1.0 / (0.13 + size) - 0.95) * 1.15);
      float since = reach - length(world) - 0.5 * a;
      float on = smoothstep(0.0, 0.25, since) * all;
      float flare = exp(-max(since, 0.0) * 1.6) * on;
      float live = 0.86 + 0.14 * sin(t * (2.0 + a) + b * 30.0);
      vec2 o = q - at;
      float r = 0.0035 + 0.02 * size;
      // reflection under it, broken by the waves
      float wob = (noise(vec2(o.y * 90.0 / (0.3 + size) - t * 1.4, c)) - 0.5) * r * 1.6;
      float under = smoothstep(0.0, r, o.y) * exp(-max(o.y, 0.0) / (r * 4.5)) * glow(o.x + wob, r * 0.55);
      col += vec3(1.0, 0.56, 0.2) * under * on * 0.55 * live;
      col += vec3(1.0, 0.52, 0.18) * glow(length(o * vec2(1.0, 1.35)), r * (4.2 + 3.0 * flare)) * on * (0.2 + 0.3 * flare) * live;
      // the lamp: a small glass, its flame
      float glass = sdBox(o + vec2(0.0, r * 0.35), vec2(r * 0.62, r * 0.8)) - r * 0.22;
      vec3 body = mix(vec3(0.075, 0.09, 0.14), vec3(1.0, 0.62, 0.24) * (0.75 + 0.5 * sat(0.5 - o.y / r)), on);
      col = mix(col, body * mix(1.0, live, on), aa(glass, px * 1.2) * smoothstep(0.004, 0.03, d));
      float flame = length((o + vec2(0.0, r * 0.4)) * vec2(1.7, 1.0));
      col += vec3(1.0, 0.92, 0.7) * glow(flame, r * 0.5) * on * live;
    }
  }
  return col;
}`;
