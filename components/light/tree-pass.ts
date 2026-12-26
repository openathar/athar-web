import { BLOSSOM, LIMB, type TreeMesh } from "~/lib/light-tree-body";
import { ZONES, ZONE_GLSL, link, uniforms } from "./gl";
import { COLOURS, FELT, SURFACE, WIND } from "./glsl";
import type { Feeling } from "./light-engine";

/**
 * The solid tree behind the lights: the moon of tonight rising over the ground, wood with light running up inside it,
 * and a crown of blossoms in the colours of the app's tree. Wood and blossoms are instances of one quad each and grow
 * with the same `grow` as the lights (Mode.Tree), so a frame costs five draw calls and no JavaScript per part.
 *
 * The tree at the waterline is drawn by a second pass with `WATER`: it moves with the feelings instead of the wind and
 * has no moon and no hill of its own.
 */

export type TreeScene = {
  /** Foot of the trunk in canvas pixels, pixels per unit, turn around the vertical axis. */
  x: number;
  y: number;
  scale: number;
  turn: number;
  /** Growth, 0–6.5 (light-forms.ts). */
  grow: number;
  /** 0–1: the tree has come; below 1 its blossoms are blown away and the wood fades. */
  there: number;
  /** The light that falls to the ground and starts it all: 0 above the picture, 1 landed. */
  seed: number;
  /** Seconds since it landed, below 0 while it has not. */
  landed: number;
  /** Middle and radius in units from the foot, visibility, and the angle from the sun in radians (0 = new moon). */
  moon?: { x: number; y: number; r: number; level: number; phase: number };
  /** Pointer in units from the foot; strength 0–1. */
  hand: [number, number, number];
  /** The last touch: place in units and seconds since. */
  touch: [number, number, number];
  /** How strongly each chapter's part glows: roots, trunk, branches, crown. */
  parts: [number, number, number, number];
  /** 0–1: stands farther away, in the haze. */
  far?: number;
};

const PLACE = `
uniform vec2 res;
uniform vec4 place; // x, y, scale, turn
uniform float dpr, time, grow, there;
uniform vec3 hand, touch;
uniform vec4 parts;
const vec3 HAZE = vec3(0.040, 0.078, 0.092);
float ease(float x) { x = clamp(x, 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }
#ifdef WATER
${SURFACE}
${FELT}
vec2 stand(vec3 p) { float c; return felt(p.xy, time, p.xy * 7.0, c); }
#else
vec2 stand(vec3 p) { return vec2(p.x * cos(place.w) + p.z * sin(place.w), p.y) + breeze(p, time); }
#endif
vec4 onCanvas(vec2 px) { return vec4(px / res * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0); }
/** The ring of light a touch sends through the tree. */
float ring(vec2 p) {
  float d = length(p - touch.xy);
  float front = touch.z * 0.62;
  return exp(-pow((d - front) * 13.0, 2.0)) * smoothstep(1.7, 0.4, front) * step(0.0, touch.z);
}
`;

const SKY_VERTEX = `#version 300 es
precision highp float;
${WIND}
${PLACE}
out vec2 at;
void main() {
  vec2 c = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  at = mix(vec2(-0.95, -0.42), vec2(0.95, 1.3), c);
  gl_Position = onCanvas(place.xy + vec2(at.x, -at.y) * place.z);
}`;

const SKY_FRAGMENT = `#version 300 es
precision highp float;
in vec2 at;
uniform vec4 moon; // x, y, radius, level
uniform float moonPhase, seed, landed, scale, crown, time, there;
uniform sampler2D face;
out vec4 color;
${COLOURS}
const vec3 MINT = vec3(0.498, 0.941, 0.714);
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  float px = 1.0 / scale;
  // The ground: a low hill.
  float hill = 0.012 - 0.22 * at.x * at.x;
  float up = at.y - hill;
  float above = smoothstep(-px, px, up);
  vec3 c = vec3(0.0);
  float a = 0.0;

  if (moon.w > 0.0) {
    vec2 q = (at - moon.xy) / moon.z;
    float r = length(q);
    float lit = 0.5 - 0.5 * cos(moonPhase);
    // Its light in the air around it.
    c += mix(INK, GOLD, 0.45) * lit * (0.13 * exp(-max(r - 1.0, 0.0) * 2.4) + 0.05 * exp(-max(r - 1.0, 0.0) * 0.8)) * moon.w * above * smoothstep(0.95, 0.5, abs(at.x)) * smoothstep(1.3, 0.95, at.y);
    float cover = smoothstep(1.0 + 1.2 * px / moon.z, 1.0 - 1.2 * px / moon.z, r) * above * moon.w;
    if (cover > 0.0) {
      vec2 d = q / max(1.0, r);
      vec3 n = vec3(d, sqrt(max(0.0, 1.0 - dot(d, d))));
      vec2 uv = vec2(atan(n.x, n.z) / 6.2831853 + 0.5, 0.5 - asin(n.y) / 3.14159265);
      vec3 rock = textureLod(face, uv, 0.0).rgb;
      // Moon dust scatters like this (Lommel-Seeliger); the night side keeps a little earthshine. Waxing is lit on the right.
      float sun = dot(n, vec3(sin(moonPhase), 0.0, -cos(moonPhase)));
      float day = sun > 0.0 ? sun / (sun + n.z + 1e-4) * 2.0 * smoothstep(0.0, 0.1, sun) : 0.0;
      // Low over the ground it is warmer and dimmer, as the air makes it.
      float low = smoothstep(0.55, -0.1, moon.y);
      vec3 body = rock * (day * 0.78 + 0.035) * mix(vec3(1.0, 0.97, 0.9), vec3(1.0, 0.74, 0.42), low) * mix(1.0, 0.72, low);
      c = mix(c, body, cover);
      a = cover;
    }
  }

  // The ground takes the light of the crown.
  float near = exp(-pow(at.x / 0.34, 2.0));
  float skin = exp(-abs(up) * 95.0);
  c += (MINT * 0.16 * crown + GOLD * 0.10 * seed) * skin * near * there;
  c += (MINT * 0.045 * crown + GOLD * 0.02) * near * exp(-max(-up, 0.0) * 13.0) * (1.0 - above) * there;
  // The air inside the crown.
  vec2 e = (at - vec2(0.0, 0.52)) / vec2(0.56, 0.36);
  c += MINT * 0.055 * crown * exp(-dot(e, e) * 1.9) * there * (1.0 - a * 0.6);

  // The falling light, its tail, and the ring where it lands.
  if (seed > 0.0 && seed < 1.0) {
    vec2 s = at - vec2(0.012 * sin(at.y * 9.0), mix(1.15, 0.012, seed * seed));
    float tail = exp(-abs(s.x) * 260.0) * exp(-max(s.y, 0.0) * 5.5) * step(0.0, s.y) * 0.65;
    c += mix(GOLD, INK, 0.4) * (0.00026 / (dot(s, s) + 0.00016) * smoothstep(0.16, 0.0, length(s)) + tail) * smoothstep(0.0, 0.08, seed);
  }
  if (landed >= 0.0 && landed < 4.0) {
    // On the ground, seen flat.
    float d = length(vec2(at.x, up * 5.0));
    c += mix(GOLD, MINT, landed / 4.0) * exp(-pow((d - landed * 0.24) * 34.0, 2.0)) * 0.9 * (1.0 - landed / 4.0) * exp(-d * 1.8) * (1.0 - above);
  }
  c += (hash(at * 917.0 + fract(time)) - 0.5) / 255.0 * step(0.004, max(c.r, c.g));
  color = vec4(max(c, 0.0), max(a, max(c.r, max(c.g, c.b))));
}`;

const WOOD_VERTEX = `#version 300 es
precision highp float;
precision highp int;
layout(location = 0) in vec4 from; // xyz, radius
layout(location = 1) in vec4 to;
layout(location = 2) in vec4 life; // birth, end, way at both ends
${WIND}
${PLACE}
out vec2 local; // pixels along and across
out vec4 body;  // length, radius at both ends, way per pixel
out vec4 look;  // way at the start, depth, part, ring
void main() {
  float born = clamp((grow - life.x) / max(life.y - life.x, 1e-3), 0.0, 1.0);
  // A young shoot is thin; it takes the growth of a whole part to become thick.
  float thick = 0.22 + 0.78 * ease((grow - life.x) / 1.1);
  vec2 p = stand(from.xyz);
  vec2 q = mix(p, stand(to.xyz), born);
  vec2 A = place.xy + vec2(p.x, -p.y) * place.z;
  vec2 B = place.xy + vec2(q.x, -q.y) * place.z;
  float r0 = max(from.w * thick * place.z, 0.55 / dpr);
  float r1 = max(mix(from.w, to.w, born) * thick * place.z, 0.55 / dpr);
  float len = length(B - A);
  vec2 d = len > 1e-3 ? (B - A) / len : vec2(0.0, -1.0);
  float wide = max(r0, r1) + 1.0;
  vec2 c = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1) * 2.0 - 1.0);
  local = vec2(mix(-wide, len + wide, c.x), c.y * wide);
  gl_Position = onCanvas(A + d * local.x + vec2(-d.y, d.x) * local.y);
  if (grow <= life.x) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  body = vec4(len, r0, r1, (life.w - life.z) / max(len, 1.0));
  look = vec4(life.z, from.z * cos(place.w) - from.x * sin(place.w), life.x, ring(p));
}`;

const WOOD_FRAGMENT = `#version 300 es
precision highp float;
in vec2 local;
in vec4 body, look;
uniform vec2 res;
uniform float dpr, time, there, grow, crown;
uniform vec4 parts;
uniform float far;
uniform vec2 lightAt; // direction of the moon on the canvas
const vec3 HAZE = vec3(0.040, 0.078, 0.092);
#ifdef WATER
uniform vec4 feelC; // lift, rise, flow, glow
#endif
out vec4 color;
${COLOURS}
${ZONE_GLSL}
// Wood from lit to deep shade, as in the app (TREE_COLORS.wood).
const vec3 W0 = vec3(0.298, 0.541, 0.463), W1 = vec3(0.184, 0.392, 0.341), W2 = vec3(0.114, 0.267, 0.235), W3 = vec3(0.071, 0.188, 0.169);
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  float t = clamp(local.x / max(body.x, 1e-3), 0.0, 1.0);
  float r = mix(body.y, body.z, t);
  float d = length(vec2(local.x - t * body.x, local.y));
  float cover = smoothstep(r + 0.5 / dpr, r - 0.5 / dpr, d);
  if (cover <= 0.0) discard;
  float u = clamp(local.y / r, -1.0, 1.0);
  float round_ = sqrt(max(0.0, 1.0 - u * u));
  vec2 px = gl_FragCoord.xy / dpr;
  px.y = res.y - px.y;
  // Across the limb the normal turns from one side to the other; which side is lit follows from its direction.
  vec2 along = normalize(vec2(dFdx(local.x), -dFdy(local.x)) + 1e-6);
  vec2 across = vec2(-along.y, along.x);
  float light = clamp(dot(across * u, lightAt) * 0.75 + round_ * 0.42 + 0.12, 0.0, 1.0);
  vec3 c = light > 0.66 ? mix(W1, W0, (light - 0.66) / 0.34) : light > 0.33 ? mix(W2, W1, (light - 0.33) / 0.33) : mix(W3, W2, light / 0.33);
  float way = look.x + local.x * body.w;
  float big = smoothstep(2.5, 7.0, r);
  float around = asin(u);
  // Furrows that follow the twist of the trunk.
  float bark = noise(vec2(around * 4.6 + way * 26.0, way * 34.0)) * 0.65 + noise(vec2(around * 11.0 + way * 52.0, way * 90.0)) * 0.35;
  c *= mix(1.0, 0.42 + 1.05 * smoothstep(0.22, 0.72, bark), big);
  c *= 0.72 + clamp(look.y * 1.6, -0.34, 0.4);
  // Light rises inside: from the tips of the roots, up the trunk, into every twig.
  float part = look.z < 1.0 ? parts.x : look.z < 2.0 ? parts.y : parts.z;
  float vein = 1.0 - smoothstep(0.0, 0.16, abs(noise(vec2(around * 1.9 + way * 11.0, way * 17.0 + 3.0)) - 0.5));
  float beat = pow(0.5 + 0.5 * cos(6.2831853 * (way * 1.45 - time * 0.15)), 7.0);
  float sap = mix(0.55 * round_ + 0.2, vein * round_, big);
  vec3 warm = mix(GOLD, vec3(0.62, 0.95, 0.70), smoothstep(0.2, 0.75, way));
  c += warm * sap * (0.10 + beat * 0.95 + part * (0.35 + 0.35 * beat));
  // The newest wood still glows.
  c += mix(GOLD, INK, 0.4) * exp(-max(grow - look.z, 0.0) * 5.0) * (0.35 + 0.5 * round_);
  // The blossoms light the wood under them.
  c += vec3(0.498, 0.941, 0.714) * crown * 0.10 * smoothstep(0.1, 0.5, way) * (0.4 + 0.6 * round_);
  c += mix(INK, vec3(0.498, 0.941, 0.714), 0.5) * look.w * 0.6;
#ifdef WATER
  // Under the surface the wood takes the colour of the water and fades with the depth.
  float under = smoothstep(0.0, -0.05, way);
  c = mix(c, c * vec3(0.62, 0.95, 0.70), under) * mix(1.0, 0.5 + 0.5 * exp(way * 2.5), under) * feelC.w;
#endif
  c = mix(c, HAZE, 0.72 * far);
  float a = cover * smoothstep(0.0, 0.85, there) * mix(0.12, 1.0, quiet(px));
  // The trunk ends in the ground, not on it.
  if (look.z >= 1.0 && way < 0.03) a *= smoothstep(-0.03, 0.025, way);
  color = vec4(min(c, 1.0) * a, a);
}`;

const BLOSSOM_VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec4 seat; // xyz, birth
layout(location = 1) in vec4 kind; // radius, tone, light, own number
uniform float halo, far;
${WIND}
${PLACE}
${ZONE_GLSL}
out vec4 tint;
out vec3 shape; // cos, sin, pixels
const vec3 DEEP = vec3(0.184, 0.682, 0.518), BRIGHT = vec3(0.498, 0.941, 0.714), PALE = vec3(0.902, 1.0, 0.953);
void main() {
  float own = kind.w, own2 = fract(own * 57.31), own3 = fract(own * 193.7);
  float age = grow - seat.w;
  // Opens a little too far, then settles.
  float open = ease(age / 0.26) * (1.0 + 0.45 * sin(3.14159 * clamp(age / 0.5, 0.0, 1.0)));
  vec2 p = stand(seat.xyz);
  float h = max(0.0, seat.y);
  p += vec2(sin(time * (1.3 + own2) + own * 40.0), cos(time * (1.1 + own3) + own * 31.0)) * 0.0022;
  float wind = gust(seat.xyz, time);
  float hit = ring(p);
  vec2 away = p - hand.xy;
  float felt = hand.z * exp(-dot(away, away) * 95.0);
  p += normalize(away + 1e-4) * (0.030 * felt + 0.012 * hit);
  float turn = own * 6.2831853 + 0.5 * sin(time * 0.7 + own * 20.0) + wind * 0.8;
  float alpha = 1.0;
  float bright = 0.0;

  // A few let go all the time, more behind a touch: they sail down the wind and a new bud opens in their place.
  float reach = length(p - touch.xy) / 0.62;
  float since = touch.z - reach;
  bool torn = own2 < 0.16 && touch.z >= 0.0 && since > 0.0 && since < 7.0;
  float loop_ = fract(own3 + time * 0.021 * (0.7 + 0.6 * own));
#ifdef WATER
  bool falls = own2 > 0.985 - 0.3 * max(0.0, -feelB.z); // with grief and its kin the leaves let go
  float ground = -0.26;
#else
  bool falls = own2 > 0.955 && grow > 3.9;
  float ground = 0.006 - 0.22 * p.x * p.x;
#endif
  if (torn || falls) {
    float f = torn ? since / 5.2 : loop_ / 0.62;
    if (f < 1.0) {
      float side = torn ? sign(p.x - touch.x + 0.001) : 1.0;
      float sway = sin(f * 15.0 + own * 40.0);
      if (torn) p += vec2(side * (0.10 + 0.34 * own3) * f + 0.03 * sway * f, (0.16 + 0.3 * own) * f - 0.12 * f * f);
      else p = vec2(p.x + 0.10 * f + 0.035 * sway * f, mix(p.y, ground, f * f * 0.35 + f * 0.65));
      turn += f * 9.0 * side;
      alpha = smoothstep(1.0, 0.72, f);
      bright = 0.45 * sin(3.14159 * f);
    } else open *= ease(torn ? (since - 5.2) / 1.6 : (loop_ - 0.62) / 0.12);
  }
  // Going: the wind takes them, one after the other.
  float gone = clamp((1.0 - there) * 1.7 - own * 0.7, 0.0, 1.0);
  p += vec2(0.55 * gone * gone, 0.20 * gone + 0.05 * sin(gone * 9.0 + own * 20.0) * gone);
  alpha *= 1.0 - gone;

  float depth = seat.z * cos(place.w) - seat.x * sin(place.w);
  float light = mix(0.12, 1.14, kind.z) * (0.86 + clamp(depth * 0.9, -0.2, 0.22));
  float glint = pow(0.5 + 0.5 * sin(time * (0.5 + own2) + own * 90.0), 14.0) * 0.5;
  bright += 0.55 * wind * (0.3 + 0.7 * kind.z) + 0.8 * felt + 1.1 * hit + glint + 0.28 * parts.w + 0.7 * exp(-max(age, 0.0) * 5.0);
  vec3 c = kind.y < 0.5 ? DEEP : kind.y < 1.5 ? BRIGHT : PALE;
  c = mix(c * light, PALE, clamp(bright, 0.0, 1.0) * 0.62) * (1.0 + 0.25 * bright);
#ifdef WATER
  c *= 0.72 * feelC.w;
#endif

  c = mix(c, HAZE, 0.72 * far);
  vec2 at = place.xy + vec2(p.x, -p.y) * place.z;
  float px = kind.x * place.z * open * (1.0 + 0.25 * hit + 0.18 * felt);
  float k = quiet(at);
  if (halo > 0.0) {
    px = halo * place.z * open;
    tint = vec4(BRIGHT * (0.030 + 0.030 * kind.z + 0.06 * bright) * (1.0 - 0.7 * far), alpha * k);
  } else tint = vec4(c, alpha * mix(0.10, 1.0, k) * min(1.0, px * dpr / 0.8));
  shape = vec3(cos(turn), sin(turn), px * dpr);
  gl_Position = onCanvas(at);
  gl_PointSize = max(2.0, (px * 2.0 + 1.5) * dpr);
  if (age <= 0.0 || tint.a < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 1.0; }
}`;

const BLOSSOM_FRAGMENT = `#version 300 es
precision highp float;
in vec4 tint;
in vec3 shape;
uniform float halo;
out vec4 color;
void main() {
  vec2 p = (gl_PointCoord * 2.0 - 1.0);
  float r = length(p);
  if (halo > 0.0) {
    float g = max(0.0, 1.0 - r * r);
    color = vec4(tint.rgb * g * g * tint.a, 0.0);
    color.a = max(color.r, max(color.g, color.b));
    return;
  }
  // Five round petals; from a distance a soft disc.
  vec2 q = vec2(p.x * shape.x - p.y * shape.y, p.x * shape.y + p.y * shape.x);
  float a = atan(q.y, q.x);
  float five = 0.5 + 0.5 * cos(a * 5.0);
  float fine = smoothstep(3.0, 6.0, shape.z);
  float edge = mix(0.94, 0.66 + 0.28 * pow(five, 0.55), fine);
  float soft = 1.6 / max(shape.z, 1.0);
  float cover = smoothstep(edge, edge - soft - 0.06, r);
  vec3 c = tint.rgb * mix(1.0, (0.80 + 0.24 * five) * (0.86 + 0.28 * r), fine);
#ifndef WATER
  // The heart of the flower: a warm point. At the waterline every warm point is a feeling, so the flowers have none.
  c = mix(c, vec3(1.0, 0.86, 0.55), fine * smoothstep(0.26, 0.12, r) * 0.75);
#endif
  float k = cover * tint.a;
  color = vec4(min(c, 1.0) * k, k);
}`;

const FACE = "/textures/moon_lroc_2k.jpg";
/** Every so many blossoms carry the crown's soft glow. */
const HALO_EVERY = 14;

export class TreePass {
  private readonly gl: WebGL2RenderingContext;
  private readonly programs: Record<"sky" | "wood" | "blossom", WebGLProgram>;
  private readonly u: Record<"sky" | "wood" | "blossom", ReturnType<typeof uniforms>>;
  private readonly arrays: Record<"empty" | "wood" | "blossom" | "halo", WebGLVertexArrayObject>;
  private readonly buffers: WebGLBuffer[] = [];
  private readonly face: WebGLTexture;
  private readonly water: boolean;
  private readonly limbs: number;
  private readonly blossoms: number;
  private readonly behind: number;
  private hasFace = false;
  private gone = false;

  static create(gl: WebGL2RenderingContext, mesh: TreeMesh, water: boolean): TreePass | null {
    const build = (vertex: string, fragment: string, name: string) => {
      const [v, f] = [vertex, fragment].map((s) => (water ? s.replace("#version 300 es\n", "#version 300 es\n#define WATER\n") : s));
      return link(gl, v, f, name);
    };
    const sky = build(SKY_VERTEX, SKY_FRAGMENT, "sky");
    const wood = build(WOOD_VERTEX, WOOD_FRAGMENT, "wood");
    const blossom = build(BLOSSOM_VERTEX, BLOSSOM_FRAGMENT, "blossom");
    return sky && wood && blossom && new TreePass(gl, { sky, wood, blossom }, mesh, water);
  }

  private constructor(gl: WebGL2RenderingContext, programs: TreePass["programs"], mesh: TreeMesh, water: boolean) {
    this.gl = gl;
    this.water = water;
    this.programs = programs;
    this.u = { sky: uniforms(gl, programs.sky), wood: uniforms(gl, programs.wood), blossom: uniforms(gl, programs.blossom) };
    this.arrays = { empty: gl.createVertexArray()!, wood: gl.createVertexArray()!, blossom: gl.createVertexArray()!, halo: gl.createVertexArray()! };
    this.limbs = mesh.wood.length / LIMB;
    this.blossoms = mesh.blossoms.length / BLOSSOM;
    this.behind = mesh.behind;

    const lay = (data: Float32Array) => {
      const buffer = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      this.buffers.push(buffer);
    };
    const attributes = (array: WebGLVertexArrayObject, groups: number, stride: number, divisor: number) => {
      gl.bindVertexArray(array);
      for (let i = 0; i < groups; i++) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 4, gl.FLOAT, false, stride * 4, i * 16);
        gl.vertexAttribDivisor(i, divisor);
      }
    };
    lay(mesh.wood);
    attributes(this.arrays.wood, 3, LIMB, 1);
    lay(mesh.blossoms);
    attributes(this.arrays.blossom, 2, BLOSSOM, 0);
    attributes(this.arrays.halo, 2, BLOSSOM * HALO_EVERY, 0);
    gl.bindVertexArray(null);

    this.face = gl.createTexture()!;
    if (water) return;
    const image = new Image();
    image.onload = () => {
      if (this.gone) return;
      gl.bindTexture(gl.TEXTURE_2D, this.face);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      this.hasFace = true;
    };
    image.src = FACE;
  }

  draw(s: TreeScene, zones: { count: number; rects: Float32Array; looks: Float32Array }, width: number, height: number, dpr: number, time: number, feeling?: Feeling) {
    const { gl } = this;
    const crown = Math.min(1, Math.max(0, (s.grow - 3) / 1));
    const use = (name: "sky" | "wood" | "blossom") => {
      const u = this.u[name];
      gl.useProgram(this.programs[name]);
      gl.uniform2f(u("res"), width, height);
      gl.uniform1f(u("dpr"), dpr);
      gl.uniform1f(u("time"), time);
      gl.uniform1f(u("grow"), s.grow);
      gl.uniform1f(u("there"), s.there);
      gl.uniform4f(u("place"), s.x, s.y, s.scale, s.turn);
      gl.uniform3f(u("hand"), ...s.hand);
      gl.uniform3f(u("touch"), ...s.touch);
      gl.uniform4f(u("parts"), ...s.parts);
      gl.uniform1f(u("crown"), crown);
      gl.uniform1f(u("far"), s.far ?? 0);
      if (this.water && feeling) {
        const f = feeling.feel;
        gl.uniform4f(u("feelA"), f.wave, f.chop, f.mirror, f.swirl);
        gl.uniform4f(u("feelB"), f.pull, f.shake, f.drift, f.lean);
        gl.uniform4f(u("feelC"), f.lift, f.rise, f.flow, f.glow);
        gl.uniform2f(u("centre"), feeling.centre[0], feeling.centre[1]);
        gl.uniform1f(u("phase"), feeling.phase);
      }
      gl.uniform1i(u("zones"), zones.count);
      gl.uniform4fv(u("zone"), zones.rects.subarray(0, ZONES * 4));
      gl.uniform2fv(u("zoneLook"), zones.looks);
      return u;
    };
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    if (s.moon) {
      const u = use("sky");
      gl.bindTexture(gl.TEXTURE_2D, this.face);
      gl.uniform1f(u("scale"), s.scale);
      gl.uniform1f(u("seed"), s.seed);
      gl.uniform1f(u("landed"), s.landed);
      gl.uniform4f(u("moon"), s.moon.x, s.moon.y, s.moon.r, this.hasFace ? s.moon.level : 0);
      gl.uniform1f(u("moonPhase"), s.moon.phase);
      gl.bindVertexArray(this.arrays.empty);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    if (s.grow > 0 && s.there > 0) {
      const blossoms = (array: "blossom" | "halo", from: number, count: number, halo: number) => {
        if (s.grow <= 3 || count <= 0) return;
        const u = use("blossom");
        gl.uniform1f(u("halo"), halo);
        gl.bindVertexArray(this.arrays[array]);
        gl.drawArrays(gl.POINTS, from, count);
      };
      blossoms("blossom", 0, this.behind, 0);
      const u = use("wood");
      gl.uniform2f(u("lightAt"), 0.55 * Math.sign(s.moon?.x || 1), 0.83);
      gl.bindVertexArray(this.arrays.wood);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.limbs);
      blossoms("blossom", this.behind, this.blossoms - this.behind, 0);
      gl.blendFunc(gl.ONE, gl.ONE);
      if (!s.far) blossoms("halo", 0, Math.floor(this.blossoms / HALO_EVERY), 0.075);
    }
    gl.bindVertexArray(null);
  }

  dispose() {
    const { gl } = this;
    this.gone = true;
    for (const p of Object.values(this.programs)) gl.deleteProgram(p);
    for (const b of this.buffers) gl.deleteBuffer(b);
    for (const a of Object.values(this.arrays)) gl.deleteVertexArray(a);
    gl.deleteTexture(this.face);
  }
}
