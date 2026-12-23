import type { Form } from "~/lib/light-forms";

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
export type Zone = { x: number; y: number; w: number; h: number; keep: number; feather: number };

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
};

const WIDTH = 512;
const ZONES = 14;

const VERTEX = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
layout(location = 0) in vec4 seed;
uniform sampler2D forms;
uniform int rows;
uniform vec2 res;
uniform float dpr, time, grow, scroll, rise, dot1, kindle, mixing;
uniform ivec2 mode, form;
uniform vec4 placeA, placeB; // x, y, scale, turn
uniform vec2 lookA, lookB;   // level, share
uniform vec4 river;          // lantern x, y, moon x, y
uniform vec2 moon;           // radius, has lantern
uniform vec3 pointer;
uniform vec4 zone[${ZONES}];
uniform vec2 zoneLook[${ZONES}]; // keep, feather
uniform int zones;
out vec4 vColor;
out vec3 vShape; // cos, sin, stretch

const float TAU = 6.2831853;
const vec3 INK = vec3(0.914, 0.890, 0.831);
const vec3 GOLD = vec3(0.831, 0.663, 0.373);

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
  s.tint = fract(look) / 0.96;
  float c = cos(place.w), n = sin(place.w);
  vec3 p = vec3(a.x * c + a.z * n, a.y, a.z * c - a.x * n);
  vec3 d = vec3(b.x * c + b.z * n, b.y, b.z * c - b.x * n);
  float full = max(length(d), 1e-4);
  float flatness = length(d.xy) / full;
  s.stretch = 1.0 + (full - 1.0) * flatness;
  s.dir = vec2(d.x, -d.y) / max(length(d.xy), 1e-4);
  s.light = clamp(0.75 + p.z * 1.1, 0.16, 1.3);

  if (m == 1) {
    // Wind: the higher, the more; the roots stand still.
    float h = max(0.0, a.y);
    p.x += h * h * 0.035 * sin(time * 0.55 + a.x * 2.2) + h * 0.004 * sin(time * 1.7 + a.x * 21.0 + a.y * 17.0);
    p.y += h * 0.004 * sin(time * 1.3 + a.x * 17.0);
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
    s.light = mix(hazy, s.light * settled, born) + spark * 0.55;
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
    glow = smoothstep(0.0, 0.06, t) * mix(0.75, 0.42, t) * (1.0 - 0.45 * down * smoothstep(0.15, 0.4, t));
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
  s.tint = 0.55 + 0.45 * seed.z;
  s.light = glow * (0.75 + 0.35 * sin(time * (0.8 + seed.z) + seed.w * TAU));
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
  s.tint = 0.4 + 0.6 * seed.z;
  float edge = smoothstep(0.0, 0.08, y) * smoothstep(1.0, 0.92, y);
  s.light = edge * (0.45 + 0.55 * depth) * (0.62 + 0.38 * sin(time * (0.35 + 0.5 * seed.x) + seed.y * 40.0));
  return s;
}

Spot find(int m, int f, vec4 place, int id) {
  if (m == 2) return rising();
  if (m == 3) return loose();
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

  for (int i = 0; i < zones; i++) {
    vec4 z = zone[i];
    vec2 d = max(z.xy - s.at, s.at - z.xy - z.zw);
    float outside = max(d.x, d.y);
    light *= mix(zoneLook[i].x, 1.0, smoothstep(0.0, zoneLook[i].y, outside));
  }

  float minor = dot1 * s.size;
  // Never thinner than a pixel: below that a light gets dimmer instead of smaller.
  float real = max(minor, 0.55 / dpr);
  light *= minor / real;
  float box = real * s.stretch * 5.2;
  gl_Position = vec4(s.at / res * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
  gl_PointSize = min(box * dpr, 160.0);
  if (light < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 1.0; }
  vColor = vec4(mix(INK, GOLD, clamp(s.tint, 0.0, 1.0)), light);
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
  private readonly at = new Map<string, WebGLUniformLocation | null>();
  private readonly rows: number;
  private readonly seeds: WebGLBuffer;
  private readonly texture: WebGLTexture;
  private readonly zoneRects = new Float32Array(ZONES * 4);
  private readonly zoneLooks = new Float32Array(ZONES * 2);
  private width = 1;
  private height = 1;
  private dpr = 1;

  /** null: no WebGL 2, or the driver refuses — the still images stay. `slots` = how many forms fit in the texture. */
  static create(canvas: HTMLCanvasElement, count: number, slots: number): LightEngine | null {
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
    if (!gl) return null;
    const program = link(gl);
    return program && new LightEngine(gl, program, count, slots);
  }

  private constructor(gl: WebGL2RenderingContext, program: WebGLProgram, count: number, slots: number) {
    this.gl = gl;
    this.program = program;
    this.count = count;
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
    gl.blendFunc(gl.ONE, gl.ONE);
  }

  /** Puts a form into a slot, for the lights from `first` on. */
  setForm(slot: number, form: Form, first = 0) {
    const { gl } = this;
    for (const [k, data] of [form.a, form.b].entries()) {
      const rows = new Float32Array(WIDTH * this.rows * 4);
      rows.set(data.subarray(0, (this.count - first) * 4), first * 4);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, (slot * 2 + k) * this.rows, WIDTH, this.rows, gl.RGBA, gl.FLOAT, rows);
    }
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
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(this.u("res"), this.width, this.height);
    gl.uniform1f(this.u("dpr"), this.dpr);
    gl.uniform1f(this.u("time"), s.time);
    gl.uniform1f(this.u("grow"), s.grow);
    gl.uniform1f(this.u("scroll"), s.scroll);
    gl.uniform1f(this.u("rise"), s.rise);
    gl.uniform1f(this.u("dot1"), s.dot);
    gl.uniform1f(this.u("kindle"), s.kindle);
    gl.uniform3f(this.u("pointer"), s.pointer.x, s.pointer.y, s.pointer.strength);
    if (s.river) {
      gl.uniform4f(this.u("river"), s.river.lx, s.river.ly, s.river.mx, s.river.my);
      gl.uniform2f(this.u("moon"), s.river.r, s.river.lantern ? 1 : 0);
    }
    const zones = Math.min(ZONES, s.zones.length);
    for (let i = 0; i < zones; i++) {
      const z = s.zones[i];
      this.zoneRects.set([z.x, z.y, z.w, z.h], i * 4);
      this.zoneLooks.set([z.keep, z.feather], i * 2);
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
    gl.deleteBuffer(this.seeds);
    gl.deleteTexture(this.texture);
    gl.deleteProgram(this.program);
    // Safari keeps a context until garbage collection; the page also holds the lantern, the moon and the Earth.
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }

  private u(name: string) {
    let at = this.at.get(name);
    if (at === undefined) this.at.set(name, (at = this.gl.getUniformLocation(this.program, name)));
    return at;
  }
}

function link(gl: WebGL2RenderingContext): WebGLProgram | null {
  const program = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(program, s);
    gl.deleteShader(s);
    if (process.env.NODE_ENV !== "production" && !gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn("light shader:", gl.getShaderInfoLog(s));
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}
