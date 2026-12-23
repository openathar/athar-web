/*
 * GLSL of the journey (components/app). The pictures inside the phone are drawn by the app's own shaders, so what
 * leaves the screen is the same picture: moon and Earth from `mobile/src/components/sphere.tsx`, the evening sky from
 * `mobile/src/components/duas/scenes-4.ts` (card "eveningBi") with the prelude of `prophet-shaders.ts`. Translated
 * from SkSL to GLSL ES 3.00, nothing else changed; the two places where the page goes beyond the app are marked PAGE.
 *
 * Positions are CSS pixels of the stage, y down; "local" are the points of the phone's screen (440 × 956).
 */

/** A quad given by its four corners (homogeneous stage pixels): lies on the glass or stands free before it. */
export const QUAD_VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec2 corner; // -1..1
uniform vec2 res;
uniform vec4 at[4]; // top left, top right, bottom left, bottom right: x, y, w
out vec2 p;
void main() {
  p = corner;
  vec4 c = corner.y < 0.0 ? (corner.x < 0.0 ? at[0] : at[1]) : (corner.x < 0.0 ? at[2] : at[3]);
  gl_Position = vec4((c.xy / res * 2.0 - 1.0) * vec2(1.0, -1.0) * c.z, 0.0, c.z);
}`;

/** The whole stage. */
export const FULL_VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec2 corner;
uniform vec2 res;
out vec2 px;
void main() {
  px = (corner * vec2(0.5, -0.5) + 0.5) * res;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

/** Equirectangular lookup without the seam a wrapped longitude leaves in the mip levels. */
const LOOKUP = `
vec3 lookup(sampler2D map, vec2 uv) {
  vec2 dx = dFdx(uv), dy = dFdy(uv);
  dx.x -= round(dx.x);
  dy.x -= round(dy.x);
  // The app samples without mip levels; this keeps its sharpness and still calms the far rim.
  return textureGrad(map, uv, dx * 0.6, dy * 0.6).rgb;
}`;

export const MOON_FRAGMENT = `#version 300 es
precision highp float;
in vec2 p;
out vec4 color;
uniform sampler2D tex;
uniform float lon0, alpha;
uniform vec3 sun; // toward the sun, view space
const float PI = 3.14159265359;
${LOOKUP}
vec3 aces(vec3 c) {
  mat3 inM = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));
  mat3 outM = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));
  vec3 v = inM * (c / 0.6);
  vec3 a = v * (v + 0.0245786) - 0.000090537;
  vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081;
  return clamp(outM * (a / b), 0.0, 1.0);
}
void main() {
  float r2 = dot(p, p);
  float r = sqrt(r2);
  float edge = clamp((1.0 - r) / fwidth(r), 0.0, 1.0);
  float nz = sqrt(max(1.0 - r2, 0.0));
  vec3 n = vec3(p.x, -p.y, nz);
  float cp = cos(0.1), sp = sin(0.1);
  vec3 a = vec3(n.x, n.y * cp + n.z * sp, -n.y * sp + n.z * cp);
  float cl = cos(lon0), sl = sin(lon0);
  vec3 b = vec3(a.x * cl + a.z * sl, a.y, -a.x * sl + a.z * cl);
  vec2 uv = vec2(atan(b.x, b.z) / (2.0 * PI) + 0.5, 0.5 - asin(clamp(b.y, -1.0, 1.0)) / PI);
  vec3 alb = pow(lookup(tex, uv), vec3(2.2));
  float ndl = max(0.0, dot(n, normalize(sun)));
  vec3 lin = alb * (2.3 / PI * ndl * vec3(1.0, 0.924, 0.813) + 0.14 * vec3(0.2163, 0.3, 0.4647) + 0.04 / PI);
  vec3 m = aces(lin);
  vec3 srgb = mix(m * 12.92, 1.055 * pow(m, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, m));
  color = vec4(srgb, 1.0) * edge * alpha;
}`;

export const EARTH_FRAGMENT = `#version 300 es
precision highp float;
in vec2 p;
out vec4 color;
uniform sampler2D tex;
uniform float lon0, tilt, alpha;
const float PI = 3.14159265359;
${LOOKUP}
void main() {
  float r2 = dot(p, p);
  float r = sqrt(r2);
  float edge = clamp((1.0 - r) / fwidth(r), 0.0, 1.0);
  float nz = sqrt(max(1.0 - r2, 0.0));
  float nx = p.x, ny = -p.y;
  float ct = cos(tilt), st = sin(tilt);
  float s = ny * ct + nz * st;
  float w = -ny * st + nz * ct;
  vec2 uv = vec2((atan(nx, w) + lon0) / (2.0 * PI) + 0.5, 0.5 - asin(clamp(s, -1.0, 1.0)) / PI);
  float sh = 0.5 + 0.5 * max(0.0, -0.3 * nx + 0.5 * ny + 0.82 * nz);
  float rim = pow(1.0 - nz, 3.2) * 0.45 * 0.5;
  vec3 col = lookup(tex, uv) * sh + vec3(90.0, 150.0, 255.0) / 255.0 * rim;
  color = vec4(clamp(col, 0.0, 1.0), 1.0) * edge * alpha;
}`;

const SCENE = `
const float PI = 3.14159265;

float sat(float x) { return clamp(x, 0.0, 1.0); }
float seg(float v, float a, float b) { return sat((v - a) / (b - a)); }
float ease(float x) { x = sat(x); return x * x * (3.0 - 2.0 * x); }
float hash(vec2 v) {
  vec3 p3 = fract(vec3(v.x, v.y, v.x) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float hash1(float n) { return hash(vec2(n, n * 1.618 + 0.37)); }
float noise(vec2 v) {
  vec2 i = floor(v);
  vec2 f = fract(v);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 v) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) { s += a * noise(v); v = v * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return s;
}
vec2 rotv(vec2 v, float a) { float c = cos(a); float s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
float aa(float d, float px) { return sat(0.5 - d / px); }
float sdBox(vec2 v, vec2 b) { vec2 d = abs(v) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float glow(float d, float r) { return exp(-d * d / (r * r)); }
/* A field of small stars: dens cells per unit, amt share of cells lit, twinkling. */
float starField(vec2 q, float dens, float amt, float px) {
  vec2 g = q * dens;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  float h = hash(id + 11.0);
  vec2 o = vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5;
  float d = length(f - o * 0.6) / dens;
  float on = step(1.0 - amt, h);
  float tw = 0.65 + 0.35 * sin(t * (1.3 + 2.0 * fract(h * 7.0)) + h * 60.0);
  float b = pow(fract(h * 13.0), 3.0);
  float r = max(px * 0.5, 0.0014) * (0.7 + 0.6 * b);
  return on * (0.12 + 0.88 * b) * tw * (glow(d, r) + 0.3 * b * glow(d, r * 4.0));
}
float halfW(float y) {
  float a = sat(abs(y) / 0.315);
  return 0.017 + 0.178 * smoothstep(0.02, 0.62, a) * (1.0 - 0.30 * smoothstep(0.70, 1.0, a) * a * a);
}
vec3 scene(vec2 q, float asp, float px) {
  float night = ease(seg(t, 0.0, 3.0));
  vec2 sun = vec2(-0.46, mix(0.56, 0.665, night));
  float hz = 0.72;
  vec3 col = mix(vec3(0.05, 0.09, 0.27), vec3(0.36, 0.20, 0.46), smoothstep(0.0, 0.38, q.y));
  col = mix(col, vec3(0.96, 0.44, 0.36), smoothstep(0.34, 0.60, q.y));
  col = mix(col, vec3(1.0, 0.76, 0.40), smoothstep(0.56, 0.72, q.y));
  float sd = length(q - sun);
  col += vec3(1.0, 0.58, 0.24) * (glow(sd, 0.11) * 0.8 + glow(sd, 0.34) * 0.3);
  col = mix(col, vec3(1.0, 0.90, 0.62), aa(sd - 0.082, px * 1.5));
  col += vec3(0.9, 0.92, 1.0) * starField(q, 16.0, 0.34, px) * sat(1.0 - q.y * 2.4) * night;
  vec2 mo = q - vec2(0.50, mix(0.34, 0.19, night));
  float cres = max(length(mo) - 0.062, -(length(mo - vec2(0.028, -0.018)) - 0.056));
  col += vec3(0.80, 0.82, 1.0) * glow(length(mo), 0.11) * 0.28 * night;
  col = mix(col, vec3(0.98, 0.95, 0.86), aa(cres, px) * night);
  float cl = fbm(vec2(q.x * 2.3 + t * 0.03, q.y * 15.0));
  col = mix(col, vec3(0.52, 0.20, 0.42), smoothstep(0.54, 0.74, cl) * sat(1.0 - abs(q.y - 0.47) * 6.0) * 0.8);
  // dunes
  float d1 = hz - 0.035 * sin(q.x * 3.2 + 0.4) - 0.012 * sin(q.x * 8.0);
  col = mix(col, mix(vec3(0.62, 0.25, 0.32), vec3(0.40, 0.15, 0.30), sat((q.y - d1) * 6.0)), aa(d1 - q.y, px));
  float d2 = 0.80 + 0.05 * sin(q.x * 2.3 + 2.6);
  vec3 dune = mix(vec3(0.44, 0.17, 0.27), vec3(0.13, 0.06, 0.20), sat((q.y - d2) * 4.0));
  dune += sin((q.y + 0.03 * sin(q.x * 6.0)) * 170.0) * 0.012;
  col = mix(col, dune, aa(d2 - q.y, px));
#ifdef OUTSIDE
  return col;
#else
  // the hourglass: it flips, empties, flips again
  float cyc = mod(t - 1.5, 12.5);
  float flipping = step(11.0, cyc);
  float ang = PI * ease((cyc - 11.0) / 1.5) * flipping;
  float remain = (1.0 - sat(cyc / 11.0)) * (1.0 - flipping);
  vec2 c = vec2(0.02, 0.50);
  col *= 1.0 - 0.4 * glow(length((q - vec2(c.x + 0.02, 0.925)) * vec2(1.0, 5.0)), 0.24);
  col += vec3(1.0, 0.66, 0.30) * glow(length(q - c), 0.30) * 0.17;
  vec2 v = rotv(q - c, -ang);
  float ay = abs(v.y);
  float hw = halfW(v.y);
  float inGlass = max(abs(v.x) - hw, ay - 0.315);
  float inMask = aa(inGlass, px);
  col = mix(col, col * 0.78 + vec3(0.10, 0.13, 0.24), inMask * 0.55);
  // sand
  vec3 sandC = mix(vec3(1.0, 0.82, 0.36), vec3(0.93, 0.50, 0.15), sat(abs(v.x) / 0.19));
  sandC *= 0.90 + 0.22 * noise(v * 190.0);
  float sandIn = aa(max(abs(v.x) - hw + 0.010, ay - 0.305), px);
  float topLvl = -0.235 * pow(remain, 0.6) + 0.030 * sat(1.0 - abs(v.x) / 0.10) * remain;
  float topSand = aa(topLvl - v.y, px) * step(v.y, 0.0) * step(0.004, remain);
  float gone = 1.0 - remain;
  float botLvl = 0.315 - 0.205 * pow(gone, 0.85) - 0.085 * sat(1.0 - abs(v.x) / 0.16) * sat(gone * 3.0) * (0.4 + 0.6 * remain);
  float botSand = aa(botLvl - v.y, px) * step(0.0, v.y);
  float sand = max(topSand, botSand) * sandIn;
  col = mix(col, sandC, sand);
  col += vec3(1.0, 0.70, 0.25) * glow(length(v * vec2(1.0, 0.8)), 0.17) * 0.14;
  float flowing = step(0.002, remain) * (1.0 - flipping);
  float stream = aa(abs(v.x - 0.0016 * sin(v.y * 90.0 - t * 9.0)) - 0.0050, px) * step(-0.01, v.y) * step(v.y, botLvl);
  float beads = 0.75 + 0.45 * noise(vec2(v.x * 200.0, v.y * 70.0 - t * 24.0));
  col = mix(col, vec3(1.0, 0.86, 0.42) * beads, stream * flowing);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float ph = fract(t * 1.7 + hash1(fi));
    vec2 at = vec2((hash1(fi + 3.0) - 0.5) * 0.10 * ph, botLvl - 0.035 * sin(ph * PI));
    col += vec3(1.0, 0.84, 0.40) * glow(length(v - at), 0.0045) * flowing * inMask;
  }
  // glass edges and reflections
  col = mix(col, vec3(0.86, 0.92, 1.0), aa(abs(inGlass) - 0.0035, px) * 0.85);
  float refl = glow(v.x + hw * 0.66, 0.011) * smoothstep(0.04, 0.12, ay) * (1.0 - smoothstep(0.24, 0.30, ay));
  col += vec3(0.90, 0.95, 1.0) * refl * 0.55 * inMask;
  col += vec3(1.0, 0.70, 0.40) * glow(v.x - hw * 0.80, 0.007) * smoothstep(0.05, 0.14, ay) * 0.45 * inMask;
  // wooden caps and brass posts
  for (int i = 0; i < 2; i++) {
    float sx = i == 0 ? -0.232 : 0.232;
    float wdt = 0.014 + 0.007 * glow(abs(ay - 0.17), 0.035) + 0.007 * glow(ay, 0.025);
    float post = max(abs(v.x - sx) - wdt, ay - 0.33);
    vec3 pc = mix(vec3(0.35, 0.16, 0.08), vec3(1.0, 0.72, 0.34), sat(0.5 - (v.x - sx) / 0.03));
    col = mix(col, pc, aa(post, px));
  }
  vec2 cap = vec2(v.x, ay - 0.355);
  float cd = sdBox(cap, vec2(0.262, 0.014)) - 0.012;
  cd = min(cd, sdBox(cap - vec2(0.0, 0.030), vec2(0.225, 0.008)) - 0.006);
  vec3 wood = mix(vec3(0.62, 0.32, 0.13), vec3(0.22, 0.09, 0.07), sat(cap.y * 16.0 + 0.45));
  wood *= 0.86 + 0.26 * noise(vec2(v.x * 14.0, ay * 190.0));
  wood += vec3(1.0, 0.72, 0.36) * glow(cap.y + 0.022, 0.005) * 0.55;
  col = mix(col, wood, aa(cd, px));
  // grains of light adrift in the dusk
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    float ph = fract(t * (0.035 + 0.025 * hash1(fi)) + hash1(fi + 12.0));
    vec2 at = vec2((hash1(fi + 17.0) - 0.5) * 1.5 + 0.03 * sin(t * 0.8 + fi), 0.9 - 0.75 * ph);
    col += vec3(1.0, 0.78, 0.44) * glow(length(q - at), 0.0065) * sin(ph * PI) * 0.8;
  }
  return col;
#endif
}
`;

/**
 * The evening of the du'a card. `outside` draws the sky beyond the card's edge: the same function of the same
 * coordinates, without the hourglass, so sky, dunes and light run on from the card without a seam.
 */
const evening = (outside: boolean) => `#version 300 es
precision highp float;
in vec2 px;
out vec4 color;
uniform mat3 toLocal;
uniform float cardY, t, unit; // unit: size of an output pixel in card heights
${outside ? "#define OUTSIDE" : "uniform float alpha, screenTop, screenEnd;"}
${SCENE}
void main() {
  vec3 l = toLocal * vec3(px, 1.0);
  vec2 local = l.xy / l.z;
  vec2 q = vec2((local.x - 220.0) / 220.0, (local.y - cardY) / 220.0);
  float asp = 400.0 / 220.0;
  vec3 col = scene(q, asp, 1.3 * unit);
  // PAGE: the card's vignette stops at its edge and holds there, instead of going on to black.
  vec2 v = (clamp(vec2(q.x / asp + 0.5, q.y), 0.0, 1.0) - 0.5) * vec2(1.0, 1.25);
  col *= 1.0 - 0.42 * dot(v, v);
  col += (hash(floor(px * 2.0) * 1.7 + fract(t * 7.0) * 113.0) - 0.5) * 0.022;
  col = clamp(col, 0.0, 1.0);
${
  outside
    ? `  color = vec4(col, 1.0);`
    : `  vec2 d = abs(local - vec2(220.0, cardY + 110.0)) - vec2(200.0, 110.0) + 14.0;
  float sd = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - 14.0;
  float a = clamp(0.5 - sd / fwidth(sd), 0.0, 1.0) * step(screenTop, local.y) * step(local.y, screenEnd) * alpha;
  color = vec4(col, 1.0) * a;`
}
}`;
export const EVENING_CARD = evening(false);
export const EVENING_SKY = evening(true);

/**
 * PAGE: the sky on the page. It opens from the card's edge outwards and lies behind the phone; only through the card
 * the phone is a window. At the lower edge it sinks into the page's colour.
 */
export const FLOOD_FRAGMENT = `#version 300 es
precision highp float;
in vec2 px;
out vec4 color;
uniform sampler2D tex;
uniform vec2 res;
uniform mat3 toLocal;
uniform float cardY, open, reach, alpha;
float box(vec2 v, vec2 b, float r) { vec2 d = abs(v) - b + r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
void main() {
  vec3 l = toLocal * vec3(px, 1.0);
  vec2 local = l.xy / l.z;
  float phone = box(local - vec2(220.0, 478.0), vec2(229.5, 487.5), 71.0);
  float outside = clamp(0.5 + phone / max(fwidth(phone), 1e-4), 0.0, 1.0);
  float d = box(local - vec2(220.0, cardY + 110.0), vec2(200.0, 110.0), 14.0);
  float soft = 30.0 + 260.0 * open;
  float lit = 1.0 - smoothstep(-soft, 0.0, d - open * (reach + soft));
  vec3 col = texture(tex, vec2(px.x, res.y - px.y) / res).rgb;
  float down = smoothstep(0.62, 1.0, px.y / res.y);
  float a = outside * lit * alpha * (1.0 - down * down);
  color = vec4(col, 1.0) * a;
}`;

/** Round lights and petals. `soft` 0: a flat disc as the app draws blossoms and beads, 1: a light of the swarm. */
export const DOT_VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec4 at;   // x, y, radius, soft
layout(location = 1) in vec4 tint; // straight rgb, alpha
uniform vec2 res;
uniform float dpr;
out vec4 vTint;
out vec2 vLook; // radius in device pixels, soft
void main() {
  float r = max(at.z * dpr, 0.5);
  vLook = vec2(r, at.w);
  float dim = at.z * dpr / r;
  vTint = vec4(tint.rgb, tint.a * dim);
  gl_Position = vec4((at.xy / res * 2.0 - 1.0) * vec2(1.0, -1.0), 0.0, 1.0);
  gl_PointSize = 2.0 * (r * mix(1.0, 2.6, at.w) + 1.0);
  if (tint.a <= 0.002) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
export const DOT_FRAGMENT = `#version 300 es
precision highp float;
in vec4 vTint;
in vec2 vLook;
out vec4 color;
void main() {
  float half_ = vLook.x * mix(1.0, 2.6, vLook.y) + 1.0;
  float d = length(gl_PointCoord - 0.5) * 2.0 * half_;
  float disc = clamp(vLook.x + 0.5 - d, 0.0, 1.0);
  float n = d / vLook.x;
  float light = exp(-n * n * 1.6) * 0.86 + exp(-n * n * 0.55) * 0.12;
  light *= smoothstep(2.6, 1.7, n);
  float a = mix(disc, light, vLook.y) * vTint.a;
  // Lights add up, blossoms and beads cover.
  color = vec4(vTint.rgb * a, a * (1.0 - 0.75 * vLook.y));
}`;

/** A drawn picture (wood, glow, a small tree) on a quad; `phone` = 1 keeps it behind the phone. */
export const IMAGE_FRAGMENT = `#version 300 es
precision highp float;
in vec2 p;
out vec4 color;
uniform sampler2D tex;
uniform float alpha;
void main() { color = texture(tex, p * 0.5 + 0.5) * alpha; }`;

/** The sun of the day's arc: a disc and its light, behind the phone. */
export const SUN_FRAGMENT = `#version 300 es
precision highp float;
in vec2 px;
out vec4 color;
uniform mat3 toLocal;
uniform vec4 sun; // x, y, radius, alpha
uniform vec3 tint;
uniform float horizon;
float box(vec2 v, vec2 b, float r) { vec2 d = abs(v) - b + r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
void main() {
  vec3 l = toLocal * vec3(px, 1.0);
  float phone = box(l.xy / l.z - vec2(220.0, 478.0), vec2(229.5, 487.5), 71.0);
  float outside = clamp(0.5 + phone / max(fwidth(phone), 1e-4), 0.0, 1.0);
  vec2 v = px - sun.xy;
  float d = length(v) / sun.z;
  float below = smoothstep(horizon - 1.0, horizon + 1.0, px.y);
  float disc = clamp((1.0 - d) * sun.z, 0.0, 1.0) * (1.0 - below);
  // The light lies on the horizon: wide along it, held back beneath it.
  vec2 w = v / sun.z * vec2(1.0, mix(1.0, 2.4, below));
  float near = exp(-dot(w, w) / 9.0) * 0.55;
  float far = exp(-length(w * vec2(0.55, 1.0)) / 6.5) * 0.3;
  float light = (near + far) * mix(1.0, 0.42, below);
  vec3 col = tint * light + vec3(1.0, 0.95, 0.82) * disc;
  float grain = fract(sin(dot(px, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  col += grain * 0.012 * step(0.004, light);
  float a = outside * sun.w;
  color = vec4(max(col, 0.0), disc) * a;
}`;
