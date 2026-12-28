import { BODY, FIELD, FLAME_Y, lanternMesh } from "~/lib/light-lantern";
import { MAX_STROKES, WIRE, numberStrokes } from "~/lib/lantern-number";
import { COLOURS, KHATAM, LAMP } from "./glsl";
import { link, uniforms } from "./gl";

/**
 * The solid lantern: pierced brass, green and clear glass, a flame. Drawn into its own multisampled buffer the size
 * of the lantern (inside first, then flame, then outside, so that one looks through it), then laid onto the canvas
 * with a little glare.
 */

export type Lamp = {
  /** The flame at rest, in canvas pixels, and pixels per unit. */
  x: number;
  y: number;
  scale: number;
  /** Height of the pivot above the flame, in units. */
  pivot: number;
  /** Rotation, column-major. */
  turn: Float32Array;
  /** 0–1: how much of the brass has closed. */
  solid: number;
  /** 0–1: the flame. */
  lit: number;
  /** The number on the plate before the flame. */
  count?: { value: number; arabic: boolean };
};

const VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec3 at;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec3 pattern;
uniform vec4 box; // x, y, w, h in canvas pixels
${LAMP}
out vec3 vAt, vNormal, vPattern;
out vec2 vScreen;
out float vHeight;
void main() {
  vec3 w = hang(at);
  if (pattern.z > 1.5) w = hang(vec3(0.0, FLAME_Y + 0.045, 0.0)) + vec3(pattern.xy * 0.2, 0.0);
  vec2 s = onScreen(w);
  vAt = w;
  vHeight = at.y;
  vNormal = lampTurn * normal;
  vPattern = pattern;
  vScreen = (s - onScreen(hang(vec3(0.0, FLAME_Y, 0.0)))) / lamp.z;
  vec2 u = (s - box.xy) / box.zw * 2.0 - 1.0;
  gl_Position = vec4(u.x, -u.y, -w.z * 0.3, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vAt, vNormal, vPattern;
in vec2 vScreen;
in float vHeight;
uniform float time, lit, solid, inside;
out vec4 color;
${COLOURS}
${KHATAM}
const vec3 BRASS = vec3(0.86, 0.62, 0.27);
const vec3 FIRE = vec3(1.0, 0.74, 0.38);

float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
/** What polished brass mirrors out here: a dark night, the moon to one side, its own light from below. */
vec3 night(vec3 r) {
  vec3 c = mix(vec3(0.020, 0.028, 0.045), vec3(0.05, 0.06, 0.085), clamp(r.y * 0.5 + 0.5, 0.0, 1.0));
  c += vec3(0.95, 0.90, 0.80) * (pow(max(0.0, dot(r, normalize(vec3(0.72, 0.42, 0.55)))), 14.0) * 1.15 + pow(max(0.0, dot(r, normalize(vec3(-0.65, 0.55, 0.52)))), 30.0) * 0.55);
  c += FIRE * lit * (0.30 * smoothstep(0.1, -0.9, r.y) + 0.10);
  c += GREEN * lit * 0.12 * smoothstep(0.4, 0.0, abs(r.y + 0.1));
  return c;
}

void main() {
  if (vPattern.z > 1.5) {
    if (inside > 0.5) discard;
    // The flame: a drop of light on a wick, and the air around it.
    vec2 p = vPattern.xy;
    p.x += 0.10 * sin(time * 5.3 + p.y * 3.0) * (p.y + 0.4) * 0.4;
    float h = clamp((p.y + 0.32) / 0.75, 0.0, 1.0);
    float body = p.x * p.x / max(1e-3, 0.028 * sin(3.14159 * pow(h, 0.62)) * (1.02 - h) + 0.0006);
    float drop = exp(-body * 1.6) * step(-0.32, p.y) * smoothstep(1.0, 0.86, h);
    float air = exp(-dot(p, p) * 7.0) * smoothstep(1.0, 0.7, length(p));
    float flick = 0.94 + 0.06 * sin(time * 11.0) * sin(time * 3.7);
    vec3 c = (mix(vec3(1.0, 0.62, 0.22), vec3(1.0, 0.96, 0.84), smoothstep(0.75, 0.1, h)) * drop * 1.5 + FIRE * air * 0.75) * lit * flick;
    color = vec4(c, 0.0);
    return;
  }
  // The brass closes from the bowl upward, along a ragged edge that still glows.
  float edge = solid * 1.35 - (vHeight + 0.8) * 0.42 - 0.22 * noise(vec2(vAt.x + vAt.z, vAt.y) * 26.0);
  float there = smoothstep(0.0, 0.05, edge);
  if (there <= 0.0) discard;
  float seam = (1.0 - smoothstep(0.02, 0.2, edge)) * step(solid, 0.999);

  vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
  float strap = 1.0, bevel = 0.0, spill = 0.0, field = 0.0;
  if (vPattern.z > 0.5) {
    vec2 q = vec2(vPattern.x / ${FIELD.toFixed(3)}, vPattern.y) * CELL;
    vec2 k = khatam(q);
    field = k.y;
    float frame = (abs(vPattern.x) - ${(FIELD / 2).toFixed(3)}) * CELL;
    float d = min(k.x - 0.088, -frame);
    float soft = fwidth(k.x) * 0.8 + 1e-4;
    strap = 1.0 - smoothstep(-soft, soft, d);
    bevel = clamp(-d / 0.088, 0.0, 1.0);
    bevel = sqrt(clamp(1.0 - (1.0 - bevel) * (1.0 - bevel), 0.0, 1.0));
    spill = exp(d * 26.0) * step(d, 0.0);
  } else {
    // Mouldings: a row of beaten beads.
    float bead = length(vec2(fract(vPattern.x * 11.0) - 0.5, (fract(vPattern.y * 5.0) - 0.5) * 0.9));
    bevel = smoothstep(0.42, 0.1, bead) * 0.6;
  }
  vec3 dx = dFdx(vAt), dy = dFdy(vAt);
  vec3 r1 = cross(dy, n), r2 = cross(n, dx);
  float det = dot(dx, r1);
  vec3 bump = normalize(abs(det) * n - 0.006 * sign(det) * (dFdx(bevel) * r1 + dFdy(bevel) * r2));
  if (det == 0.0) bump = n;
  float worn = noise(vAt.xy * 34.0 + vAt.z * 21.0) * 0.6 + noise(vAt.yz * 90.0) * 0.4;

  float near = dot(vScreen, vScreen);
  float glare = exp(-near / 0.016) * 1.5 + exp(-near / 0.085) * 0.8 + 0.42 * exp(-near / 0.5) + 0.05;
  vec3 c;
  float alpha;
  if (inside > 0.5) {
    // The far wall seen from within: brass in full lamplight, dark holes.
    float lamb = 0.35 + 0.65 * max(0.0, dot(bump, normalize(vec3(0.0, -0.1, 0.0) - vAt)));
    c = BRASS * FIRE * lit * lamb * (0.5 + 0.5 * worn) * 0.9 + BRASS * 0.02;
    alpha = strap;
    c *= strap;
  } else {
    vec3 eye = normalize(vec3(0.0, 0.0, 6.0) - vAt);
    vec3 mirror = night(reflect(-eye, bump));
    float rim = pow(1.0 - max(0.0, dot(bump, eye)), 4.0);
    vec3 base = BRASS * (0.32 + 0.75 * worn) * (0.62 + 0.38 * smoothstep(-0.5, 0.6, n.x));
    vec3 metal = base * 0.02 + base * mirror * 1.7 + mirror * rim * 0.4;
    metal += base * FIRE * lit * (spill * (0.16 + 0.75 * glare) + 0.05 * glare);
    // Glass: clear in the heart of the star and in the small stars, green in the points between them.
    bool clear = field < 0.5 || field > 3.5;
    float seeds = 0.86 + 0.14 * noise(vPattern.xy * vec2(46.0, 40.0) + vAt.xy * 9.0);
    vec3 pane = clear ? mix(FIRE, vec3(1.0, 0.93, 0.78), clamp(glare * 0.45, 0.0, 1.0)) * (0.12 + 1.15 * glare) : (field < 2.5 ? vec3(0.045, 0.50, 0.185) : vec3(0.02, 0.27, 0.105)) * (0.10 + 1.25 * glare) + vec3(0.42, 0.40, 0.10) * max(0.0, glare - 0.95);
    pane = pane * lit * seeds + (clear ? vec3(0.02, 0.022, 0.026) : vec3(0.004, 0.03, 0.016)) + mirror * 0.05;
    c = mix(pane, metal, strap);
    alpha = mix(clear ? 0.55 : 0.72, 1.0, strap);
  }
  c += FIRE * seam * 0.9;
  c = 1.0 - exp(-c * 1.7);
  color = vec4(c * there, alpha * there);
}`;

const LAY_VERTEX = `#version 300 es
uniform vec4 box;
uniform vec2 res;
out vec2 uv;
void main() {
  uv = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  vec2 p = (box.xy + vec2(uv.x, 1.0 - uv.y) * box.zw) / res;
  gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
}`;

const LAY_FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D image;
uniform float glare;
uniform vec4 box;
uniform vec3 plateAt;       // middle of the plate on the screen, pixels per unit
uniform vec2 plateUp;       // the lantern's upright on the screen, y up
uniform vec2 plateLook;     // how far it is there, half the thickness of the wire
uniform vec4 stroke[${MAX_STROKES}];
uniform int strokes;
out vec4 color;
/** The plate: an eight-pointed star of warm glass in a brass frame, and in it the number as bent wire (lib/lantern-number.ts). */
vec4 plate(vec2 v, float lit, float pw) {
  const vec3 BRASS = vec3(0.86, 0.62, 0.27);
  // Two squares, one turned: the star of the pattern.
  vec2 q = abs(v);
  float star = min(max(q.x, q.y), (q.x + q.y) * 0.70710678) - 0.205;
  float body = 1.0 - smoothstep(-pw, pw, star);
  if (body <= 0.0) return vec4(0.0);
  float d = 1e3;
  for (int i = 0; i < strokes; i++) {
    vec2 a = v - stroke[i].xy, b = stroke[i].zw - stroke[i].xy;
    d = min(d, length(a - b * clamp(dot(a, b) / max(dot(b, b), 1e-8), 0.0, 1.0)));
  }
  d -= plateLook.y;
  vec2 fl = v + vec2(0.0, 0.05);
  float heart = exp(-dot(fl, fl) / 0.018);
  vec3 c = mix(vec3(0.62, 0.30, 0.07), vec3(1.55, 1.02, 0.44), heart) * lit + vec3(0.05, 0.04, 0.025);
  // The wire stands dark before the light; its edge catches some of it.
  c *= 1.0 - 0.35 * exp(-max(d, 0.0) / 0.012);
  c = mix(c, BRASS * (0.05 + 0.30 * lit * smoothstep(-0.007, 0.0, d)), 1.0 - smoothstep(-pw, pw, d));
  float rim = smoothstep(-0.020 - pw, -0.020 + pw, star);
  float bulge = clamp(1.0 - abs(star + 0.010) / 0.010, 0.0, 1.0);
  c = mix(c, BRASS * (0.10 + 0.55 * bulge * (0.5 + 0.5 * smoothstep(-0.2, 0.2, v.y)) + 0.25 * lit), rim);
  return vec4(1.0 - exp(-c * 1.7), 1.0) * body;
}
void main() {
  vec4 c = texture(image, uv);
  if (plateLook.x > 0.0) {
    vec2 p = box.xy + vec2(uv.x, 1.0 - uv.y) * box.zw - plateAt.xy;
    vec2 v = vec2(p.x, -p.y) / plateAt.z;
    vec4 star = plate(vec2(v.x * plateUp.y - v.y * plateUp.x, dot(v, plateUp)), glare, 0.6 / plateAt.z) * plateLook.x;
    c = star + c * (1.0 - star.a);
  }
  if (glare > 0.0) {
    vec3 wide = max(textureLod(image, uv, 4.0).rgb - 0.10, 0.0) * 0.32 + max(textureLod(image, uv, 5.5).rgb - 0.05, 0.0) * 0.38;
    vec2 e = min(uv, 1.0 - uv);
    c.rgb += wide * glare * smoothstep(0.0, 0.16, min(e.x, e.y)) * (plateLook.x > 0.0 ? 0.6 : 1.0);
  }
  color = c;
}`;

export class LanternPass {
  private readonly gl: WebGL2RenderingContext;
  private readonly mesh: WebGLProgram;
  private readonly lay: WebGLProgram;
  private readonly u: ReturnType<typeof uniforms>;
  private readonly v: ReturnType<typeof uniforms>;
  private readonly vao: WebGLVertexArrayObject;
  private readonly empty: WebGLVertexArrayObject;
  private readonly buffer: WebGLBuffer;
  private vertices = 0;
  private chain = 0;
  /** What the strokes in the program show. */
  private shown = "";
  private wire = 0;
  private readonly into: WebGLFramebuffer;
  private readonly resolved: WebGLFramebuffer;
  private readonly samples: WebGLRenderbuffer;
  private readonly depth: WebGLRenderbuffer;
  private readonly image: WebGLTexture;
  private w = 0;
  private h = 0;

  static create(gl: WebGL2RenderingContext): LanternPass | null {
    const mesh = link(gl, VERTEX, FRAGMENT, "lantern");
    const lay = link(gl, LAY_VERTEX, LAY_FRAGMENT, "lantern overlay");
    return mesh && lay && new LanternPass(gl, mesh, lay);
  }

  private constructor(gl: WebGL2RenderingContext, mesh: WebGLProgram, lay: WebGLProgram) {
    this.gl = gl;
    this.mesh = mesh;
    this.lay = lay;
    this.u = uniforms(gl, mesh);
    this.v = uniforms(gl, lay);
    this.empty = gl.createVertexArray()!;
    this.vao = gl.createVertexArray()!;
    this.buffer = gl.createBuffer()!;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    for (let i = 0; i < 3; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12);
    }
    gl.bindVertexArray(null);
    this.into = gl.createFramebuffer()!;
    this.resolved = gl.createFramebuffer()!;
    this.samples = gl.createRenderbuffer()!;
    this.depth = gl.createRenderbuffer()!;
    this.image = gl.createTexture()!;
  }

  private fit(w: number, h: number) {
    if (w === this.w && h === this.h) return;
    const { gl } = this;
    this.w = w;
    this.h = h;
    const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) as number);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.into);
    gl.bindRenderbuffer(gl.RENDERBUFFER, this.samples);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.samples);
    gl.bindRenderbuffer(gl.RENDERBUFFER, this.depth);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT16, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.depth);
    gl.bindTexture(gl.TEXTURE_2D, this.image);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.resolved);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.image, 0);
  }

  /** Draws the lantern onto the canvas of `width` × `height` CSS pixels. */
  draw(l: Lamp, width: number, height: number, dpr: number, time: number) {
    const { gl, u, v } = this;
    const chain = l.pivot + 0.4;
    if (chain > this.chain) {
      this.chain = chain;
      const data = lanternMesh(chain);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      this.vertices = data.length / 9;
    }
    // Room for the swing (turn[3] = −sin, to one side) and the glare; up to the edge of the canvas for the chain.
    const away = -l.turn[3] * l.pivot * l.scale;
    const x = l.x + Math.min(0, away) - l.scale * 0.95;
    const y = Math.max(-8, l.y - l.scale * (l.pivot + 0.1));
    const w = l.scale * 1.9 + Math.abs(away);
    const h = l.y + l.scale * 1.05 - y;
    if (h <= 4) return;
    this.fit(Math.min(2048, Math.round(w * dpr)), Math.min(2048, Math.round(h * dpr)));

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.into);
    gl.viewport(0, 0, this.w, this.h);
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.mesh);
    gl.uniform4f(u("box"), x, y, w, h);
    gl.uniform4f(u("lamp"), l.x, l.y, l.scale, l.pivot);
    gl.uniformMatrix3fv(u("lampTurn"), false, l.turn);
    gl.uniform1f(u("time"), time);
    gl.uniform1f(u("lit"), l.lit);
    gl.uniform1f(u("solid"), l.solid);
    gl.bindVertexArray(this.vao);
    // Inside (without depth writes, so the near side is not cut by it), flame, outside.
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.cullFace(gl.FRONT);
    gl.uniform1f(u("inside"), 1);
    gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLES, 0, this.vertices - 6);
    gl.uniform1f(u("inside"), 0);
    gl.disable(gl.CULL_FACE);
    gl.drawArrays(gl.TRIANGLES, this.vertices - 6, 6);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.depthMask(true);
    gl.drawArrays(gl.TRIANGLES, 0, this.vertices - 6);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.DEPTH_TEST);

    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.into);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.resolved);
    gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, Math.round(width * dpr), Math.round(height * dpr));
    gl.bindVertexArray(this.empty);
    gl.useProgram(this.lay);
    gl.bindTexture(gl.TEXTURE_2D, this.image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform4f(v("box"), x, y, w, h);
    gl.uniform2f(v("res"), width, height);
    gl.uniform1f(v("glare"), l.lit);
    const there = l.count ? Math.min(1, Math.max(0, (l.solid - 0.8) / 0.2)) : 0;
    if (l.count && there > 0) {
      const now = `${l.count.value} ${l.count.arabic}`;
      if (now !== this.shown) {
        this.shown = now;
        const { strokes, height: tall } = numberStrokes(l.count.value, l.count.arabic);
        this.wire = WIRE * tall;
        gl.uniform4fv(v("stroke"), strokes.flat());
        gl.uniform1i(v("strokes"), strokes.length);
      }
      // The middle of the straight body, turned with the lantern (LAMP in glsl.ts).
      const t = l.turn;
      const h = (BODY.high + BODY.low) / 2 - FLAME_Y - l.pivot;
      const near = 6 / (6 - t[5] * h);
      gl.uniform3f(v("plateAt"), l.x + t[3] * h * l.scale * near, l.y - (t[4] * h + l.pivot) * l.scale * near, l.scale);
      const up = Math.hypot(t[3], t[4]) || 1;
      gl.uniform2f(v("plateUp"), t[3] / up, t[4] / up);
    }
    gl.uniform2f(v("plateLook"), there, this.wire);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindVertexArray(null);
  }

  dispose() {
    const { gl } = this;
    for (const p of [this.mesh, this.lay]) gl.deleteProgram(p);
    for (const f of [this.into, this.resolved]) gl.deleteFramebuffer(f);
    for (const b of [this.samples, this.depth]) gl.deleteRenderbuffer(b);
    gl.deleteTexture(this.image);
    gl.deleteBuffer(this.buffer);
  }
}
