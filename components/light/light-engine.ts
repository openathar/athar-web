import type { Form } from "~/lib/light-kit";
import { BackdropPass, type Backdrop } from "./backdrop-pass";
import type { Feel } from "./feeling-motion";
import { ZONES, ZONE_GLSL, link, uniforms } from "./gl";
import { APART } from "./grove";
import type { TreeMesh } from "~/lib/light-tree-body";
import { COLOURS, FELT, LAMP, SURFACE, WIND } from "./glsl";
import { LanternPass, type Lamp } from "./lantern-pass";
import { ROUND } from "~/lib/lantern-number";
import { TreePass, type TreeScene } from "./tree-pass";

/**
 * The swarm: a few thousand soft lights, drawn as points with WebGL 2. Every form lives in one float texture;
 * the vertex shader moves each light from form A to form B, so a frame costs one draw call per group and no
 * JavaScript per light. The controllers (swarm-home.ts, swarm-month.ts) decide what is shown where.
 *
 * Coordinates are CSS pixels of the canvas, y down. Lights fade out inside the quiet zones: text dims them,
 * Qur'an, du'a and the names of Allah put them out completely.
 */

/** How a light finds its place. */
export enum Mode {
  /** A form from the texture. */
  Form = 0,
  /** The tree: lights hang as mist until `grow` reaches their birth. */
  Tree = 1,
  /** From the lantern to the moon and once around it. */
  River = 2,
  /** Loose lights all over the canvas. */
  Sky = 3,
  /** The days of the month: like Form, with a flame's flicker; `grow` is today's number. */
  Day = 4,
  /** The lantern, hanging (LAMP in glsl.ts). */
  Lamp = 5,
  /** The tree at the waterline, moved by a feeling (feeling-motion.ts); kinds: lib/light-water.ts. */
  Water = 6,
  /** Between two trees: along threads in the ground and across the gap of their crowns (grove.ts). */
  Bond = 7,
  /** From the lantern into the digits of a number, there for a while, and on to the moon; `round` is the clock. */
  Count = 8,
}

export type Target = {
  mode: Mode;
  /** Index into `forms` (Form, Tree, Day). */
  form?: number;
  /** Origin and pixels per reference size. */
  x: number;
  y: number;
  scale: number;
  /** Turn around the vertical axis, radians. */
  turn?: number;
  /** Brightness. */
  level: number;
  /** Share of the group's lights that show, 0–1. */
  share: number;
};

export type Group = { first: number; count: number; from: Target; to: Target; mix: number };
export type Zone = { x: number; y: number; w: number; h: number; keep: number; feather: number; /** What stays of the broad light behind (backdrop). */ behind?: number };

/** How far the threads have grown in from both trees, 0–1; where the running light stands, 0–1, and how strong it is; `both`: it comes from both sides to the middle. */
export type Bond = { reach: number; head: number; level: number; both: boolean };
export type Feeling = { feel: Feel; /** Phase of the waves. */ phase: number; at: [number, number]; to: [number, number]; /** Middle of the movement; follows `at` softly. */ centre: [number, number]; /** 0–1: a feeling is chosen; the line to its counterpart. */ chosen: number; thread: number; hover: [number, number] };

export type Scene = {
  time: number;
  groups: Group[];
  zones: Zone[];
  /** Growth of the tree, 0–6.5 (Mode.Tree), or today's number (Mode.Day). */
  grow: number;
  /** Lantern x, y and moon x, y, radius; `lantern` false: the lights only circle the moon. */
  river?: { lx: number; ly: number; mx: number; my: number; r: number; lantern: boolean };
  /** Scroll offset in pixels, for the depth of the loose lights. */
  scroll: number;
  /** Upward drift of the loose lights (Eid), 0–1. */
  rise: number;
  pointer: { x: number; y: number; strength: number };
  /** Size of a size-1 light in CSS pixels. */
  dot: number;
  /** One slow wave of light over the days of the month, 0 → 1. */
  kindle: number;
  /** Behind the lights: the thrown pattern or the water. */
  backdrop?: Backdrop;
  /** The solid lantern. */
  lamp?: Lamp;
  /** The solid trees under the lights of Mode.Tree and Mode.Water. */
  tree?: TreeScene;
  waterTree?: TreeScene;
  /** More trees of the first kind, back to front, and the light between them. */
  grove?: TreeScene[];
  bond?: Bond;
  feeling?: Feeling;
  /** Seconds since the sparks first set out to write the number, round after round (Mode.Count). */
  round?: number;
};

const WIDTH = 512;

const VERTEX = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
layout(location = 0) in vec4 seed;
uniform sampler2D forms;
uniform int rows;
uniform vec2 res;
uniform float dpr, time, grow, scroll, rise, dot1, kindle, mixing, solid, round_;
uniform ivec2 mode, form;
uniform vec4 placeA, placeB; // x, y, scale, turn
uniform vec2 lookA, lookB;   // level, share
uniform vec4 river;          // lantern x, y, moon x, y
uniform vec2 moon;           // radius, has lantern
uniform vec3 pointer;
uniform vec4 pair;                // the chosen place and its counterpart, in units
uniform vec4 choice;              // chosen, thread, hovered place
uniform vec4 bond;                // reach, head, level, from both sides (Bond)
out vec4 vColor;
out vec3 vShape; // cos, sin, stretch

const float TAU = 6.2831853;
const float APART = ${APART.toFixed(3)};
${COLOURS}
${LAMP}
${SURFACE}
${FELT}
${WIND}
${ZONE_GLSL}

float ease(float x) { x = clamp(x, 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }
/** Slow, divergence-free wander, in units of its amplitude. */
vec2 wander(vec2 p, float t) {
  return vec2(sin(p.y * 3.1 + t) + 0.6 * sin(p.y * 7.3 - t * 1.3 + p.x * 2.0),
              cos(p.x * 2.7 - t * 0.9) + 0.6 * cos(p.x * 6.1 + t * 1.1 + p.y * 2.0)) * 0.62;
}

struct Spot { vec2 at; vec2 dir; float stretch, size, tint, light; };

Spot formed(int f, vec4 place, int m, int id) {
  ivec2 at = ivec2(id % ${WIDTH}, id / ${WIDTH} + f * rows * 2);
  vec4 a = texelFetch(forms, at, 0);
  vec4 b = texelFetch(forms, at + ivec2(0, rows), 0);
  Spot s;
  float look = b.w;
  s.size = floor(look) / 32.0;
  s.tint = fract(look) / 0.48;
  float c = cos(place.w), n = sin(place.w);
  vec3 p = vec3(a.x * c + a.z * n, a.y, a.z * c - a.x * n);
  vec3 d = vec3(b.x * c + b.z * n, b.y, b.z * c - b.x * n);
  float full = max(length(d), 1e-4);
  float flatness = length(d.xy) / full;
  s.stretch = 1.0 + (full - 1.0) * flatness;
  s.dir = vec2(d.x, -d.y) / max(length(d.xy), 1e-4);
  s.light = clamp(0.75 + p.z * 1.1, 0.16, 1.3);

  if (m == 1) {
    p.xy += breeze(a.xyz, time);
    float born = ease((grow - a.w) / 0.42);
    // Before its hour a light hangs in the air as mist, sinking slowly, and the crown is only guessed.
    float fall = fract(seed.x + time * (0.012 + 0.016 * seed.y));
    vec2 mist = vec2(p.x * 0.92 + (seed.z - 0.5) * 0.42, p.y * 0.55 + 0.34 + (0.5 - fall) * 0.72);
    mist += wander(mist * 1.5 + seed.xy, time * 0.25) * 0.03;
    // It comes in by the trunk and out along the wood, not straight through the air.
    vec2 way = vec2(p.x * 0.18, min(p.y, 0.16 + p.y * 0.3));
    vec2 path = mix(mix(mist, way, ease(born * 1.5)), p.xy, ease(born * 1.6 - 0.6));
    p.xy = path;
    float ember = step(0.9, seed.w);
    float hazy = sin(fall * 3.14159) * mix(0.17, 0.8, ember);
    float spark = born * (1.0 - born) * 4.0;
    float settled = mix(1.0, 0.86 + 0.24 * sin(time * (0.5 + seed.x) + seed.y * TAU), 0.55);
    // On the solid tree they are only its glints; fruit and seeds keep their full light.
    float bare = mix(1.0, a.w < 4.0 ? 0.42 : 1.0, solid);
    s.light = mix(hazy, s.light * settled * bare, born) + spark * 0.55;
    s.size = mix(mix(0.85, 1.6, ember), s.size, born) * (1.0 + spark * 0.7);
    s.stretch = mix(1.0, s.stretch, born * born);
    s.tint = mix(0.9, s.tint, born);
  } else if (m == 4) {
    float rel = fract(seed.z + time * (0.05 + 0.05 * seed.w));
    vec2 q = wander(p.xy * 4.0 + seed.xy * 0.6, time * 0.4);
    p.xy += q * 0.007;
    p.y += (rel - 0.25) * 0.05 * step(0.6, seed.x);
    s.light = (0.62 + 0.38 * sin(time * (0.7 + seed.y) + seed.x * TAU)) * mix(1.0, sin(rel * 3.14159), step(0.6, seed.x));
    // At iftar one wave runs through the days that burn, and today's light (grow is its number) opens and settles.
    float on = step(0.001, kindle);
    float wave = exp(-pow((kindle * 1.8 - a.w / max(grow, 1.0)) * 5.0, 2.0)) * on;
    float open = step(grow - 0.5, a.w) * on * sin(3.14159 * ease((kindle - 0.45) / 0.55));
    p.xy += b.xy / max(length(b.xy), 1e-4) * (0.02 * wave + 0.11 * open * open) * seed.w;
    s.light *= 1.0 + 1.1 * wave + 0.35 * open;
    s.size *= 1.0 + 0.15 * max(wave, open);
  } else if (m == 5) {
    vec3 w = hang(a.xyz);
    vec3 dir = lampTurn * b.xyz;
    s.at = onScreen(w);
    s.dir = vec2(dir.x, -dir.y) / max(length(dir.xy), 1e-4);
    s.stretch = 1.0 + (full - 1.0) * length(dir.xy) / full;
    s.light = clamp(0.62 + w.z * 1.6, 0.10, 1.25) * (0.8 + 0.3 * sin(time * (0.8 + seed.x) + seed.y * TAU));
    return s;
  } else if (m == 6) {
    float kind = floor(a.w);
    float own = fract(a.w);
    float wave = feelA.x, chop = feelA.y, pull = feelB.x, drift = feelB.z;
    vec2 c0 = centre;
    bool loose_ = kind == 4.0;
    float above = step(0.0, a.y);
    s.light *= 0.86 + 0.24 * sin(time * (0.5 + seed.x) + seed.y * TAU);
    if (kind == 7.0) {
      // The thread to the counterpart goes through the heart and the water; with hope it is one light that climbs.
      float t = fract(own + time * 0.045);
      // Two arcs that meet upright in the flower at (0, 0).
      vec2 end = t < 0.5 ? pair.xy : pair.zw;
      float u = abs(t - 0.5) * 2.0;
      vec2 line = u * u * end + 2.0 * u * (1.0 - u) * vec2(0.0, end.y * 0.55);
      line += wander(line * 9.0 + seed.xy * 0.7, time * 0.5) * 0.004;
      float climb = fract(time * 0.07);
      float tail = own * 0.22;
      float at = max(0.0, climb * 1.25 - tail);
      vec2 up = vec2(pair.x + 0.012 * sin(at * 9.0 + time * 0.2) * at * 3.0 + (seed.x - 0.5) * 0.004 * (1.0 + tail * 20.0), pair.y + at * 0.62);
      float threadOn = choice.y * smoothstep(0.0, 0.06, t) * smoothstep(1.0, 0.94, t);
      float riseOn = feelC.y * step(tail, climb * 1.25) * exp(-tail * 13.0) * smoothstep(1.0, 0.82, climb) * step(seed.w, 0.55);
      p.xy = mix(line, up, step(threadOn, riseOn));
      s.light = max(threadOn * 0.95, riseOn * 1.7);
      s.size *= riseOn > threadOn ? 1.6 : 1.0;
    } else if (kind == 6.0) {
      // Reflection: whole in still water, torn into strokes by the waves.
      float torn = 1.0 - feelA.z;
      p.x += (0.003 + 0.05 * torn) * sin(p.y * 190.0 + phase * 1.7) * (0.4 - p.y);
      p.y += surface(p.x, time, wave, phase);
      s.light *= 1.5 * feelA.z * feelA.z * smoothstep(-0.42, 0.0, a.y);
      s.dir = normalize(mix(vec2(1.0, 0.0), s.dir, feelA.z));
    } else if (kind == 3.0) {
      p.y += surface(p.x, time, wave, phase);
      s.light *= 0.55 + 0.55 * sin(p.x * 60.0 + phase + own * TAU) + 0.35 * min(wave, 1.0);
    } else {
      // Crown and roots.
      float close_;
      p.xy = felt(p.xy, time, seed.xy, close_);
      if (kind < 3.0) s.light *= mix(1.0, 0.55, solid); // glints on the solid tree
      if (kind == 1.0 && seed.w > 0.62 && drift < 0.0) {
        // Leaves let go, fall and go on sinking under the surface.
        float t = fract(seed.x + time * 0.035 * (0.6 + 0.8 * seed.y));
        float go = -drift;
        p.y -= go * t * (p.y + 0.30);
        p.x += go * t * 0.05 * sin(t * 14.0 + seed.z * TAU);
        s.light *= mix(1.0, sin(t * 3.14159) * 1.5, go);
      }
      float run = fract(length(p.xy) * (above > 0.5 ? 1.0 : -1.0) * 1.6 - time * 0.22 + 0.05 * seed.x);
      s.light *= 1.0 + feelC.z * (2.2 * exp(-pow((run - 0.5) * 7.0, 2.0)) - 0.25);
      if (kind == 5.0) {
        // A feeling's own light.
        vec2 rest = vec2(a.x, a.y);
        float me = choice.x * step(distance(rest, pair.xy), 0.016 + 0.004 * step(1.0, abs(pair.y) * 2.0));
        float other = choice.x * choice.y * step(distance(rest, pair.zw), 0.016);
        float near = step(distance(rest, choice.zw), 0.016);
        float strong = max(me, max(other * 0.8, near * 0.7));
        s.light = (0.75 + 0.35 * sin(time * (0.6 + own * 3.0) + own * 40.0)) * mix(1.0, 1.7, strong) * mix(1.0, 0.75, choice.x * (1.0 - strong));
        s.size *= 1.0 + 1.1 * strong;
        p.xy = mix(p.xy, a.xy, 0.9); // it stays where its name stands
      } else {
        s.light *= mix(1.0, 0.62 + 0.75 * close_, choice.x * 0.5);
      }
    }
    if (loose_) {
      float t = fract(seed.x + time * 0.03 * (0.4 + abs(drift)) * (0.6 + 0.8 * seed.y));
      p.y = a.y + (t - 0.5) * 0.42 * sign(drift + 1e-3) * min(1.0, abs(drift) + 0.25);
      p.xy += wander(p.xy * 3.0 + seed.zw, time * 0.22) * 0.014 * (1.0 + wave);
      vec2 from = p.xy - c0;
      p.xy -= from * clamp(pull, -0.6, 0.85) * 0.75;
      // Two currents, gold one way and green the other.
      float way = seed.z < 0.5 ? 1.0 : -1.0;
      float ang = seed.w * TAU + way * time * (0.35 + 0.25 * seed.y);
      float rad = 0.045 + 0.13 * seed.y * seed.y + 0.012 * sin(ang * 3.0);
      vec2 ringed = c0 + vec2(cos(ang + way * 0.5) * rad * 1.25, sin(ang) * rad * 0.8);
      p.xy = mix(p.xy, ringed, feelA.w * 0.96);
      s.tint = mix(s.tint, way > 0.0 ? 1.0 : 1.95, feelA.w);
      p.xy += feelB.y * 0.006 * vec2(sin(time * 33.0 + seed.x * 60.0), cos(time * 39.0 + seed.y * 60.0));
      p.y += max(0.0, wave - 0.9) * 0.05 * sin(phase * 1.3 + p.x * 12.0 + seed.x * 3.0) * exp(-abs(p.y) * 6.0);
      s.light *= sin(t * 3.14159) * mix(0.8, 1.35, max(feelA.w, max(abs(drift), abs(pull)) * 0.7));
      s.light = mix(s.light, 1.15 + 0.35 * sin(time + seed.x * 9.0), feelA.w * 0.8);
      s.size *= 1.0 + 0.5 * feelA.w;
    }
    s.light *= feelC.w;
    s.at = place.xy + vec2(p.x, -p.y) * place.z;
    return s;
  } else {
    s.light *= 0.84 + 0.26 * sin(time * (0.5 + seed.x) + seed.y * TAU);
  }
  s.at = place.xy + vec2(p.x, -p.y) * place.z;
  return s;
}

Spot rising() {
  Spot s;
  vec2 L = river.xy, M = river.zw;
  float R = moon.x;
  float side = sign(M.x - L.x + 0.001);
  float down = step(L.y + R * 0.6, M.y); // the moon stands below the lantern (phone)
  float has = moon.y;
  float speed = 0.016 + 0.014 * seed.y;
  float s0 = fract(seed.x + time * speed);
  float cut = 0.52 * has;
  float spread = (seed.z + seed.w - 1.0);
  vec2 at, dir;
  float glow;
  vec2 rim = M - vec2(side * R, 0.0);
  float vertical = mix(-1.0, 1.0, down); // direction in which the lights pass the rim
  if (s0 < cut) {
    float t = s0 / cut;
    t = mix(t, t * t, 0.35);
    vec2 a = L;
    vec2 b = mix(vec2(L.x + side * R * 0.05, L.y - R * 0.95), vec2(L.x - side * R * 0.9, L.y - R * 2.3), down);
    vec2 c = rim - vec2(side * R * 0.12, vertical * R * mix(1.05, 2.2, down));
    float u = 1.0 - t;
    at = u * u * u * a + 3.0 * u * u * t * b + 3.0 * u * t * t * c + t * t * t * rim;
    dir = normalize(3.0 * u * u * (b - a) + 6.0 * u * t * (c - b) + 3.0 * t * t * (rim - c) + 1e-3);
    float wide = R * (0.012 + 0.05 * t * t + mix(0.24, 0.5, down) * pow(sin(t * 3.14159), 0.8) * (1.0 - 0.4 * t));
    at += vec2(-dir.y, dir.x) * spread * wide + wander(at / R + seed.xy, time * 0.35) * R * 0.045 * sin(t * 3.14159);
    // They step out of the lantern, not across it.
    glow = smoothstep(0.34, 0.52, length(at - L) / lamp.z) * smoothstep(0.0, 0.06, t) * mix(0.75, 0.42, t) * (1.0 - 0.45 * down * smoothstep(0.15, 0.4, t));
  } else {
    float t = (s0 - cut) / (1.0 - cut);
    float turn = t * TAU * 0.98;
    float rad = R * (1.0 + 0.045 * spread + (0.03 + 0.13 * t) * abs(spread) * seed.w + 0.02 * sin(turn * 3.0 + seed.x * TAU));
    float ang = turn * -vertical * side;
    vec2 e = vec2(-side * cos(ang), -side * sin(ang) );
    at = M + e * rad;
    dir = vec2(-e.y, e.x);
    glow = 0.5 * (1.0 - 0.7 * t) * smoothstep(1.0, 0.8, t) * mix(smoothstep(0.0, 0.2, t), 1.0, has);
  }
  s.at = at;
  s.dir = dir;
  s.stretch = 1.0 + 0.9 * seed.w;
  s.size = 0.5 + 1.1 * seed.w * seed.w + 1.3 * step(0.97, seed.y);
  s.tint = seed.z < 0.42 ? 1.85 : 0.5 + 0.6 * seed.z;
  s.light = glow * (0.75 + 0.35 * sin(time * (0.8 + seed.z) + seed.w * TAU));
  return s;
}

/**
 * A spark of the number: it leaves the lantern, swings into its place in a digit, stays, and flies on to the moon's rim.
 * The times are the app's, too (lantern-sparks.tsx). A few sparks keep going round while the others stand.
 */
Spot counted(int f, vec4 place, int id) {
  vec4 a = texelFetch(forms, ivec2(id % ${WIDTH}, id / ${WIDTH} + f * rows * 2), 0);
  vec2 home = place.xy + vec2(a.x, -a.y) * place.z;
  // Some stand a little beside the stroke: a soft hem of dust.
  float hem = step(0.8, seed.z) * seed.w * seed.w;
  home += vec2(cos(seed.x * TAU), sin(seed.x * TAU)) * place.z * (0.008 + 0.075 * hem);
  float stray = step(0.88, seed.w);
  float t = fract(round_ / ${ROUND.toFixed(1)} + seed.y * stray) * ${ROUND.toFixed(1)};
  float come = clamp((t - 2.6 * seed.z) / 2.4, 0.0, 1.0);
  float go = clamp((t - 14.0 - 2.8 * seed.x) / 2.8, 0.0, 1.0);
  vec2 L = river.xy, M = river.zw;
  float side = sign(M.x - L.x + 0.001);
  vec2 out_ = normalize(home - L);
  vec2 from = L + out_ * lamp.z * 0.42;
  vec2 bow = vec2(-out_.y, out_.x) * place.z;
  vec2 mid = mix(from, home, 0.55) + bow * (0.9 * seed.y - 0.25) * side;
  float e = 1.0 - pow(1.0 - come, 2.4);
  vec2 at = mix(mix(from, mid, e), mix(mid, home, e), e);
  vec2 dir = mix(mid - from, home - mid, e);
  // It never quite stands still.
  float there = come * (1.0 - go);
  at += wander(home / 34.0 + seed.xy * 0.5, time * 0.7) * mix(3.0, 0.7, there * there);
  if (go > 0.0) {
    float ang = (0.12 + 0.76 * seed.y) * 3.14159;
    vec2 rim = M + vec2(cos(ang), sin(ang)) * moon.x * (1.02 + 0.10 * seed.z);
    vec2 up = mix(home, rim, 0.5) + vec2(side, 0.2) * place.z * (0.7 * seed.w - 0.1);
    float g = go * go * (3.0 - 2.0 * go);
    at = mix(mix(at, up, g), mix(up, rim, g), g);
    dir = mix(up - home, rim - up, g);
  }
  Spot s;
  s.at = at;
  s.dir = normalize(dir + 1e-3);
  float fly = max(sin(come * 3.14159), sin(go * 3.14159));
  s.stretch = 1.0 + 1.3 * fly;
  s.size = 0.95 + 0.8 * seed.y * seed.y + 1.5 * step(0.95, seed.x);
  s.tint = seed.z < 0.18 ? 1.8 : 0.72 + 0.28 * seed.x;
  // The strays join once the first number has been written.
  s.light = mix(1.0, smoothstep(3.0, 5.0, round_), stray) * smoothstep(0.0, 0.2, come) * (1.0 - smoothstep(0.75, 1.0, go)) * (0.62 + 0.38 * sin(time * (0.7 + 1.6 * seed.x) + seed.y * TAU)) * (1.0 - 0.25 * fly);
  return s;
}

Spot loose() {
  Spot s;
  float depth = 0.25 + 0.75 * seed.w;
  float y = fract(seed.y - scroll * 0.00016 * depth - time * (0.0012 + 0.022 * rise) * depth);
  float x = seed.x + 0.012 * sin(time * 0.13 + seed.z * TAU) * (1.0 + 2.0 * rise);
  s.at = vec2(x, y) * res;
  s.dir = vec2(1.0, 0.0);
  s.stretch = 1.0;
  s.size = (0.45 + 1.0 * depth * depth + 1.2 * step(0.985, seed.z)) * (1.0 + 0.7 * rise);
  s.tint = seed.x < 0.4 ? 1.8 : 0.4 + 0.6 * seed.z;
  float edge = smoothstep(0.0, 0.08, y) * smoothstep(1.0, 0.92, y);
  s.light = edge * (0.45 + 0.55 * depth) * (0.62 + 0.38 * sin(time * (0.35 + 0.5 * seed.x) + seed.y * 40.0));
  return s;
}

/** Thread \`k\` in the ground at \`t\` from the left foot to the right; every other one comes up in the middle, to the young tree. */
vec2 thread(float k, float t) {
  float h1 = fract(sin(k * 12.98) * 43758.5), h2 = fract(sin(k * 78.23) * 43758.5);
  float bow = pow(max(0.0, 4.0 * t * (1.0 - t)), 0.6);
  float y = -0.006 - (0.022 + 0.08 * h1) * bow + 0.007 * bow * sin(t * (13.0 + 12.0 * h2) + k * 4.0) + 0.0025 * bow * sin(t * 57.0 + k * 9.0);
  y *= 1.0 - 0.85 * mod(k, 2.0) * exp(-pow((t - 0.5) * 11.0, 2.0));
  return vec2(mix(-APART - 0.05 * (h2 - 0.5), APART + 0.05 * (h1 - 0.5), t), y);
}
/** From crown to crown. */
vec2 leap(float k, float t) {
  float h1 = fract(sin(k * 31.7) * 43758.5), h2 = fract(sin(k * 9.13) * 43758.5);
  return vec2(mix(-0.17 - 0.05 * h1, 0.17 + 0.05 * h2, t), mix(0.20 + 0.10 * h2, 0.20 + 0.10 * h1, t) + (0.05 + 0.05 * h1) * 4.0 * t * (1.0 - t));
}
Spot bonded(vec4 place) {
  Spot s;
  bool deep = seed.w < 0.62;
  bool high = !deep && seed.w < 0.78;
  float k = floor(seed.y * (deep ? 13.0 : 7.0));
  float own = fract(seed.y * (deep ? 13.0 : 7.0));
  // Some lights travel, both ways; the others mark the thread.
  float go = step(0.55, own) * (mod(k, 2.0) < 1.0 ? 1.0 : -1.0);
  float t = fract(seed.x + go * time * (0.018 + 0.02 * seed.z));
  vec2 p, q;
  if (deep || high) {
    p = deep ? thread(k, t) : leap(k, t);
    q = deep ? thread(k, t + 0.004) : leap(k, t + 0.004);
    vec2 d = normalize(q - p);
    p += vec2(-d.y, d.x) * (seed.z - 0.5) * (deep ? 0.0035 : 0.007);
    float side = min(t, 1.0 - t) * 2.0;
    float grown = smoothstep(side - 0.02, side + 0.05, bond.x * 1.07 - 0.05);
    float run = bond.w > 0.5 ? side - bond.y : (t - bond.y) * 2.0;
    // Near the trunks the threads run together, so each gives less.
    float pulse = exp(-run * run * 70.0) * bond.z * mix(0.3, 1.0, smoothstep(0.1, 0.6, side));
    float ends = smoothstep(0.0, 0.05, t) * smoothstep(1.0, 0.95, t);
    s.dir = vec2(d.x, -d.y);
    s.stretch = 2.6;
    s.light = grown * ends * ((deep ? 0.34 : 0.16) * (0.7 + 0.5 * sin(time * (0.6 + seed.z) + seed.x * TAU)) + (deep ? 0.2 : 0.16) * pulse);
    s.size = (0.55 + 0.35 * seed.z) * (1.0 + 0.6 * pulse);
    s.tint = deep ? 0.95 : 1.45;
  } else {
    // Dust on the ground around them.
    p = vec2((seed.x - 0.5) * 1.04, 0.004 * sin(seed.x * 31.0) + 0.012 * (seed.z - 0.5));
    s.dir = vec2(1.0, 0.0);
    s.stretch = 1.4;
    s.light = 0.42 * smoothstep(0.52, 0.3, abs(p.x)) * (0.55 + 0.45 * sin(time * (0.5 + seed.y) + seed.z * TAU));
    s.size = 0.45 + 0.8 * seed.y * seed.y;
    s.tint = 0.9;
  }
  s.at = place.xy + vec2(p.x, -p.y) * place.z;
  return s;
}

Spot find(int m, int f, vec4 place, int id) {
  if (m == 2) return rising();
  if (m == 3) return loose();
  if (m == 7) return bonded(place);
  if (m == 8) return counted(f, place, id);
  return formed(f, place, m, id);
}

void main() {
  int id = gl_VertexID;
  Spot a = find(mode.x, form.x, placeA, id);
  float shown = fract(seed.x * 7.31 + seed.w * 3.17);
  float la = a.light * lookA.x * step(shown, lookA.y);
  Spot s = a;
  float light = la;
  if (mixing > 0.0) {
    Spot b = find(mode.y, form.y, placeB, id);
    float lb = b.light * lookB.x * step(shown, lookB.y);
    // Each light leaves in its own time and flies a shallow arc.
    float late = 0.42 * seed.z;
    float e = ease((mixing - late) / (1.0 - 0.42));
    float air = e * (1.0 - e) * 4.0;
    vec2 way = b.at - a.at;
    s.at = mix(a.at, b.at, e) + vec2(-way.y, way.x) * 0.16 * (seed.w - 0.5) * air
         + wander(a.at / 260.0 + seed.xy, time * 0.3) * 26.0 * air;
    s.dir = normalize(mix(a.dir, b.dir, e) + 1e-3);
    s.stretch = mix(mix(a.stretch, b.stretch, e), 1.0, air);
    s.size = mix(a.size, b.size, e) + air * (0.25 + 1.1 * step(0.86, seed.w));
    s.tint = mix(mix(a.tint, b.tint, e), 0.9, air * 0.6);
    // On the way they are dimmer, and those without a place at either end stay dark.
    light = mix(la, lb, e) * (1.0 - 0.15 * air);
  }

  vec2 off = s.at - pointer.xy;
  s.at += off / (length(off) + 40.0) * 16.0 * pointer.z * exp(-dot(off, off) / 14000.0);

  light *= quiet(s.at);
  // The moon is nearer than the loose lights.
  if (moon.x > 0.0) light *= smoothstep(moon.x * 0.94, moon.x * 0.965, length(s.at - river.zw));

  float minor = dot1 * s.size;
  // Never thinner than a pixel: below that a light gets dimmer instead of smaller.
  float real = max(minor, 0.55 / dpr);
  light *= minor / real;
  float box = real * s.stretch * 5.2;
  gl_Position = vec4(s.at / res * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
  gl_PointSize = min(box * dpr, 160.0);
  if (light < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 1.0; }
  vColor = vec4(s.tint < 1.0 ? mix(INK, GOLD, max(s.tint, 0.0)) : mix(GOLD, GREEN, min(s.tint - 1.0, 1.0)), light);
  vShape = vec3(s.dir, s.stretch);
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
in vec4 vColor;
in vec3 vShape;
out vec4 color;
void main() {
  vec2 p = (gl_PointCoord - 0.5) * 5.2 * vShape.z;
  vec2 q = vec2(dot(p, vShape.xy) / vShape.z, dot(p, vec2(-vShape.y, vShape.x)));
  float d = dot(q, q);
  // A bright core and a wide, faint skirt that reaches zero inside the point.
  float light = exp(-d * 1.6) * 0.8 + exp(-d * 0.55) * 0.12;
  light *= smoothstep(6.7, 3.4, d) * vColor.a;
  vec3 c = vColor.rgb * light;
  color = vec4(c, max(c.r, max(c.g, c.b)));
}`;

export class LightEngine {
  readonly count: number;
  private readonly gl: WebGL2RenderingContext;
  private readonly program: WebGLProgram;
  private readonly u: ReturnType<typeof uniforms>;
  private readonly backdrop: BackdropPass | null;
  private readonly lantern: LanternPass | null;
  private tree: TreePass | null = null;
  private waterTree: TreePass | null = null;
  private readonly rows: number;
  private readonly seeds: WebGLBuffer;
  private readonly texture: WebGLTexture;
  private readonly zoneRects = new Float32Array(ZONES * 4);
  private readonly zoneLooks = new Float32Array(ZONES * 2);
  private readonly zoneBehind = new Float32Array(ZONES);
  private width = 1;
  private height = 1;
  private dpr = 1;

  /** null: no WebGL 2, or the driver refuses — the still images stay. `slots` = how many forms fit in the texture;
   * `full` = with lantern and backdrop. */
  static create(canvas: HTMLCanvasElement, count: number, slots: number, full: boolean): LightEngine | null {
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
    if (!gl) return null;
    const program = link(gl, VERTEX, FRAGMENT, "light");
    return program && new LightEngine(gl, program, count, slots, full);
  }

  private constructor(gl: WebGL2RenderingContext, program: WebGLProgram, count: number, slots: number, full: boolean) {
    this.gl = gl;
    this.program = program;
    this.count = count;
    this.u = uniforms(gl, program);
    this.rows = Math.ceil(count / WIDTH);
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
    this.seeds = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.seeds);
    gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    this.texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, WIDTH, this.rows * 2 * slots);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST);
    gl.useProgram(program);
    gl.uniform1i(this.u("rows"), this.rows);
    gl.enable(gl.BLEND);
    this.backdrop = full ? BackdropPass.create(gl) : null;
    this.lantern = full ? LanternPass.create(gl) : null;
  }

  /** Puts a form into a slot, for the lights from `first` on. */
  setForm(slot: number, form: Form, first = 0) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, this.texture); // the moon of tree-pass.ts may have loaded in between
    for (const [k, data] of [form.a, form.b].entries()) {
      const rows = new Float32Array(WIDTH * this.rows * 4);
      rows.set(data.subarray(0, (this.count - first) * 4), first * 4);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, (slot * 2 + k) * this.rows, WIDTH, this.rows, gl.RGBA, gl.FLOAT, rows);
    }
  }

  /** Wood and blossoms for `Scene.tree` or `Scene.waterTree`; without them the lights alone draw the tree. */
  setTree(mesh: TreeMesh, water: boolean) {
    this[water ? "waterTree" : "tree"] = TreePass.create(this.gl, mesh, water);
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.seeds);
  }

  resize(width: number, height: number, dpr: number) {
    const { gl } = this;
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  draw(s: Scene) {
    const { gl } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const zones = Math.min(ZONES, s.zones.length);
    for (let i = 0; i < zones; i++) {
      const z = s.zones[i];
      this.zoneRects.set([z.x, z.y, z.w, z.h], i * 4);
      this.zoneLooks.set([z.keep, z.feather], i * 2);
      this.zoneBehind[i] = z.behind ?? 1;
    }
    if (s.backdrop) this.backdrop?.draw(s.backdrop, { count: zones, rects: this.zoneRects, looks: this.zoneLooks, behind: this.zoneBehind }, this.width, this.height, this.dpr, s.time);
    if (s.lamp && s.lamp.solid > 0) this.lantern?.draw(s.lamp, this.width, this.height, this.dpr, s.time);
    const quiet = { count: zones, rects: this.zoneRects, looks: this.zoneLooks };
    if (s.tree) this.tree?.draw(s.tree, quiet, this.width, this.height, this.dpr, s.time);
    for (const t of s.grove ?? []) this.tree?.draw(t, quiet, this.width, this.height, this.dpr, s.time);
    if (s.waterTree) this.waterTree?.draw(s.waterTree, quiet, this.width, this.height, this.dpr, s.time, s.feeling);

    gl.useProgram(this.program);
    gl.bindVertexArray(null);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.uniform2f(this.u("res"), this.width, this.height);
    gl.uniform1f(this.u("dpr"), this.dpr);
    gl.uniform1f(this.u("time"), s.time);
    gl.uniform1f(this.u("grow"), s.grow);
    gl.uniform1f(this.u("solid"), (s.tree && this.tree) || (s.waterTree && this.waterTree) ? 1 : 0);
    gl.uniform1f(this.u("scroll"), s.scroll);
    gl.uniform1f(this.u("rise"), s.rise);
    gl.uniform1f(this.u("dot1"), s.dot);
    gl.uniform1f(this.u("kindle"), s.kindle);
    gl.uniform1f(this.u("round_"), s.round ?? 0);
    gl.uniform3f(this.u("pointer"), s.pointer.x, s.pointer.y, s.pointer.strength);
    if (s.river) {
      gl.uniform4f(this.u("river"), s.river.lx, s.river.ly, s.river.mx, s.river.my);
      gl.uniform2f(this.u("moon"), s.river.r, s.river.lantern ? 1 : 0);
    }
    if (s.lamp) {
      gl.uniform4f(this.u("lamp"), s.lamp.x, s.lamp.y, s.lamp.scale, s.lamp.pivot);
      gl.uniformMatrix3fv(this.u("lampTurn"), false, s.lamp.turn);
    }
    if (s.bond) gl.uniform4f(this.u("bond"), s.bond.reach, s.bond.head, s.bond.level, s.bond.both ? 1 : 0);
    if (s.feeling) {
      const { feel: f, at, to, hover } = s.feeling;
      gl.uniform4f(this.u("feelA"), f.wave, f.chop, f.mirror, f.swirl);
      gl.uniform4f(this.u("feelB"), f.pull, f.shake, f.drift, f.lean);
      gl.uniform4f(this.u("feelC"), f.lift, f.rise, f.flow, f.glow);
      gl.uniform4f(this.u("pair"), at[0], at[1], to[0], to[1]);
      gl.uniform4f(this.u("choice"), s.feeling.chosen, s.feeling.thread, hover[0], hover[1]);
      gl.uniform2f(this.u("centre"), s.feeling.centre[0], s.feeling.centre[1]);
      gl.uniform1f(this.u("phase"), s.feeling.phase);
    }
    gl.uniform1i(this.u("zones"), zones);
    gl.uniform4fv(this.u("zone"), this.zoneRects);
    gl.uniform2fv(this.u("zoneLook"), this.zoneLooks);
    for (const g of s.groups) {
      const mix = g.mix >= 1 ? 0 : g.mix;
      const a = g.mix >= 1 ? g.to : g.from;
      const b = g.to;
      gl.uniform2i(this.u("mode"), a.mode, b.mode);
      gl.uniform2i(this.u("form"), a.form ?? 0, b.form ?? 0);
      gl.uniform4f(this.u("placeA"), a.x, a.y, a.scale, a.turn ?? 0);
      gl.uniform4f(this.u("placeB"), b.x, b.y, b.scale, b.turn ?? 0);
      gl.uniform2f(this.u("lookA"), a.level, a.share);
      gl.uniform2f(this.u("lookB"), b.level, b.share);
      gl.uniform1f(this.u("mixing"), mix);
      gl.drawArrays(gl.POINTS, g.first, g.count);
    }
  }

  dispose() {
    const { gl } = this;
    this.backdrop?.dispose();
    this.lantern?.dispose();
    this.tree?.dispose();
    this.waterTree?.dispose();
    gl.deleteBuffer(this.seeds);
    gl.deleteTexture(this.texture);
    gl.deleteProgram(this.program);
    // Safari keeps a context until garbage collection; the page also holds the lantern, the moon and the Earth.
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
