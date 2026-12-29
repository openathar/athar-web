import { MAX_STROKES, STROKE, numberStrokes } from "~/lib/lantern-number";
import { BODY, FIELD } from "~/lib/light-lantern";
import { COLOURS, KHATAM, LAMP, SURFACE } from "./glsl";
import { ZONES, ZONE_GLSL, link, uniforms } from "./gl";
import type { Lamp } from "./lantern-pass";

/**
 * The soft light behind everything, at half resolution: either the star pattern the lantern throws onto the dark, or
 * the still water of the feelings. For the pattern every point asks through which opening of the lantern the flame
 * sees it, so it moves exactly as the lantern swings and turns. Within the pattern the same light throws a number.
 */

export type Water = {
  /** The trunk at the surface, in canvas pixels, and pixels per unit (the stage's width). */
  x: number;
  y: number;
  scale: number;
  /** How deep the light reaches, in units. */
  depth: number;
  level: number;
  wave: number;
  phase: number;
  mirror: number;
};

/** The number in the light: where on the wall and how high its digits, in the lantern's units from the flame at rest, y up. */
export type Cast = { value: number; arabic: boolean; x: number; y: number; size: number };

export type Backdrop = {
  lamp?: { cast?: Cast; at: Lamp; /** 0–1: how far the pattern has opened. */ open: number; level: number; moon?: { x: number; y: number; r: number } };
  water?: Water;
};

const VERTEX = `#version 300 es
void main() { gl_Position = vec4(vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)) * 2.0 - 1.0, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 res;
uniform float shrink, time;
uniform int what; // 1 the lantern's pattern, 2 the water
uniform vec4 throwing; // open, level
uniform vec3 moon;
uniform vec4 figure;         // the number: x, y, height of its digits; half its width against that height
uniform vec4 stroke[${MAX_STROKES}];
uniform int strokes;
uniform vec4 water, waterLook; // x, y, scale, depth; level, wave, phase, mirror
out vec4 color;
${COLOURS}
${LAMP}
${KHATAM}
${SURFACE}
${ZONE_GLSL}
const vec3 FIRE = vec3(1.0, 0.77, 0.42);

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

/** The colour of the light that leaves the flame in direction d (in the lantern's own frame). */
vec3 through(vec3 d, float soft) {
  float flat_ = max(length(d.xz), 1e-4);
  float a = atan(d.x, d.z);
  float b = a - floor(a / 0.78539816 + 0.5) * 0.78539816;
  float out_ = ${BODY.a.toFixed(3)} / cos(b);
  float y = FLAME_Y + d.y / flat_ * out_;
  float u = tan(b) / 0.41421356 * 0.5;
  vec2 q;
  float dimmed = 1.0;
  const float SIDE = ${(2 * BODY.a * Math.tan(Math.PI / 8) * FIELD).toFixed(5)};
  if (y > ${BODY.high.toFixed(3)} || y < ${BODY.low.toFixed(3)}) {
    // Roof and bowl: smaller stars, drawing together toward the top and the bottom.
    float e = atan(abs(d.y), flat_);
    float edge = atan((y > 0.0 ? ${(BODY.high + 0.1).toFixed(3)} : ${(-BODY.low + 0.0).toFixed(3)}) , ${BODY.a.toFixed(3)});
    dimmed = 0.65 * smoothstep(edge, edge + 0.06, e) * smoothstep(1.5, 1.2, e);
    q = vec2(u / ${FIELD.toFixed(3)}, (e - edge) * 1.9 + 0.1) * CELL;
  } else {
    q = vec2(u / ${FIELD.toFixed(3)}, (y - ${((BODY.high + BODY.low) / 2).toFixed(4)}) / SIDE) * CELL;
    dimmed = smoothstep(0.0, 0.03, ${BODY.high.toFixed(3)} - y) * smoothstep(0.0, 0.03, y - (${BODY.low.toFixed(3)}));
  }
  // Out in the dark the pattern stands twice as fine as in the brass: two stars to a side.
  vec2 k = khatam(q * 2.0 + vec2(CELL * 0.5, 0.0));
  float frame = smoothstep(0.0, soft * 0.8, ${(FIELD / 2).toFixed(3)} * CELL - abs(u) * CELL);
  float light = smoothstep(0.035, 0.045 + soft * 2.0, k.x) * frame * dimmed;
  // Each star keeps its shape: a gold heart, eight green points, and only a breath of green between the stars.
  vec3 c = k.y < 0.5 ? FIRE * 1.1 : k.y < 2.5 ? GREEN * vec3(0.75, 1.3, 0.85) : k.y > 3.5 ? FIRE * 0.35 : GREEN * 0.07;
  return c * light;
}

/** Distance to the number's strokes, its digits one unit high. */
float number(vec2 v) {
  float d = 1e3;
  for (int i = 0; i < strokes; i++) {
    vec2 a = v - stroke[i].xy, b = stroke[i].zw - stroke[i].xy;
    d = min(d, length(a - b * clamp(dot(a, b) / max(dot(b, b), 1e-8), 0.0, 1.0)));
  }
  return d - ${STROKE.toFixed(3)};
}

void main() {
  vec2 p = gl_FragCoord.xy / shrink;
  p.y = res.y - p.y;
  vec3 c = vec3(0.0);
  if (what == 1) {
    vec3 flame = hang(vec3(0.0, FLAME_Y, 0.0));
    vec2 f = onScreen(flame);
    vec2 w = vec2(p.x - f.x, f.y - p.y) / lamp.z;
    mat3 back = transpose(lampTurn);
    float r = length(w);
    // The dark behind the lantern, a little more than its own height away.
    const float WALL = 0.8;
    vec3 seen = through(back * vec3(w, -WALL), 0.045 + 0.018 * min(r, 4.0));
    float dist = length(vec3(w, WALL));
    c = seen * 1.55 / (0.55 + dist * dist * 0.42);
    // The same light on dust between lantern and wall.
    vec3 dust = vec3(0.0);
    float jitter = hash(p + fract(time));
    for (int i = 0; i < 7; i++) {
      float z = -WALL * (float(i) + jitter) / 7.0 + 0.12;
      vec3 v = vec3(w, z);
      float l = length(v);
      dust += through(back * v, 0.2) * smoothstep(0.32, 0.5, l) / (0.25 + l * l * 1.8);
    }
    c += dust * 0.085;
    if (strokes > 0) {
      // The number wanders over the wall as the lantern turns and leans, and tilts as it swings.
      vec2 aim = -lampTurn[2].xy / lampTurn[2].z * WALL - vec2(-0.162, 0.041);
      vec2 up = normalize(lampTurn[1].xy);
      vec2 v = w - figure.xy - aim * 0.6;
      v = vec2(v.x * up.y - v.y * up.x, dot(v, up)) / figure.z;
      // It falls on the wall at a slant: the farther from the lantern, the larger.
      v /= 1.0 + 0.2 * clamp(v.x * sign(figure.x), -1.0, 1.0);
      vec2 e = max(abs(v) - vec2(figure.w, 0.5), 0.0);
      float away = length(e);
      if (away < 1.2) {
        // It comes out of the glow into focus; the flame keeps its edge alive.
        float sharp = smoothstep(0.35, 0.85, throwing.x);
        float blur = mix(0.42, 0.04, sharp) * (1.0 + 0.3 * sin(time * 7.3) * sin(time * 3.1)) + 0.6 / (lamp.z * figure.z);
        float d = number(v);
        float light = smoothstep(blur, -blur, d) * mix(0.35, 1.0, sharp);
        // The brass between flame and wall draws its lines in it.
        vec2 k = khatam(v * 7.0);
        float glass = mix(1.0, smoothstep(0.02, 0.16, k.x), 0.34 * sharp * smoothstep(50.0, 120.0, lamp.z * figure.z)) * (k.y < 0.5 || k.y > 3.5 ? 1.12 : 0.9);
        // The stars step back around it.
        c *= 1.0 - 0.92 * smoothstep(0.35, 0.8, throwing.x) * smoothstep(0.6, 0.05, away);
        c += (FIRE * light * glass * 1.4 + FIRE * vec3(1.0, 0.8, 0.55) * exp(-max(d, 0.0) / 0.14) * 0.10) * smoothstep(0.2, 0.6, throwing.x) * smoothstep(1.2, 0.5, away);
      }
    }
    c *= mix(0.82, 1.12, noise(p * 0.02 + 7.0)) * (0.965 + 0.035 * sin(time * 9.0) * sin(time * 2.7));
    // It opens from the lantern outward.
    float front = throwing.x * throwing.x * 7.0;
    c *= smoothstep(front, front - 1.2, r) * throwing.y;
    // Nothing falls onto the moon.
    if (moon.z > 0.0) c *= smoothstep(moon.z * 0.985, moon.z * 1.03, length(p - moon.xy));
  } else {
    vec2 q = vec2(p.x - water.x, water.y - p.y) / water.z;
    float level = waterLook.x, wave = waterLook.y, phase = waterLook.z, mirror = waterLook.w;
    float s = surface(q.x, time, wave, phase);
    float d = s - q.y;
    float under = smoothstep(-0.001, 0.0015, d);
    float deep = d / water.w;
    // The body of the water: green where light still reaches it, then the page's own dark.
    vec3 body = GREEN * vec3(0.55, 1.0, 1.15) * 0.17 * exp(-deep * 2.3);
    // Light falls in slanted shafts, broken by the waves.
    float slant = q.x + q.y * 0.32;
    float shafts = noise(vec2(slant * 16.0 + phase * 0.10, time * 0.10)) * noise(vec2(slant * 41.0 - phase * 0.14, 3.0 + time * 0.16));
    body += (GOLD * 0.35 + GREEN * 0.65) * shafts * 0.30 * exp(-deep * 1.7);
    // Net of light right under the surface.
    float net = abs(sin(q.x * 60.0 + 3.0 * noise(q * vec2(24.0, 90.0) + phase * 0.3) + d * 160.0));
    body += GREEN * pow(1.0 - net, 5.0) * 0.16 * exp(-d * 34.0) * (1.0 - mirror * 0.7);
    c = body * under;
    // The line itself, and the lit skin of the water receding behind it.
    float line = exp(-abs(d) * water.z * 0.55);
    float skin = (1.0 - under) * exp(d * 60.0) * noise(vec2(q.x * 30.0, d * 900.0 + phase));
    c += mix(GOLD, INK, 0.35) * line * (0.42 + 0.3 * noise(vec2(q.x * 14.0 + phase * 0.5, 1.0))) + mix(GREEN, GOLD, 0.4) * skin * 0.16;
    c *= level * smoothstep(1.35, 0.5, abs(q.x)) * smoothstep(1.55, 0.7, deep);
  }
  c *= quiet(p);
  // A breath of noise against banding.
  c = max(vec3(0.0), c + (hash(p + 3.0 * fract(time)) - 0.5) / 255.0 * step(0.002, max(c.r, c.g)));
  c = 1.0 - exp(-c * 1.25);
  color = vec4(c, max(c.r, max(c.g, c.b)));
}`;

const LAY = `#version 300 es
precision mediump float;
uniform sampler2D image;
uniform vec2 full;
out vec4 color;
void main() { color = texture(image, gl_FragCoord.xy / full); }`;

export class BackdropPass {
  private readonly gl: WebGL2RenderingContext;
  private readonly program: WebGLProgram;
  private readonly lay: WebGLProgram;
  private readonly u: ReturnType<typeof uniforms>;
  private readonly v: ReturnType<typeof uniforms>;
  private readonly empty: WebGLVertexArrayObject;
  private readonly image: WebGLTexture;
  private readonly into: WebGLFramebuffer;
  private readonly soft = new Float32Array(ZONES * 2);
  /** What the strokes in the program show. */
  private shown = "";
  private half = 0;
  private w = 0;
  private h = 0;

  static create(gl: WebGL2RenderingContext): BackdropPass | null {
    const program = link(gl, VERTEX, FRAGMENT, "backdrop");
    const lay = link(gl, VERTEX, LAY, "backdrop overlay");
    return program && lay && new BackdropPass(gl, program, lay);
  }

  private constructor(gl: WebGL2RenderingContext, program: WebGLProgram, lay: WebGLProgram) {
    this.gl = gl;
    this.program = program;
    this.lay = lay;
    this.u = uniforms(gl, program);
    this.v = uniforms(gl, lay);
    this.empty = gl.createVertexArray()!;
    this.image = gl.createTexture()!;
    this.into = gl.createFramebuffer()!;
  }

  draw(b: Backdrop, zones: { count: number; rects: Float32Array; looks: Float32Array; behind: Float32Array }, width: number, height: number, dpr: number, time: number) {
    const { gl, u } = this;
    const shrink = 0.6;
    const w = Math.max(1, Math.round(width * shrink));
    const h = Math.max(1, Math.round(height * shrink));
    gl.bindTexture(gl.TEXTURE_2D, this.image);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.into);
    if (w !== this.w || h !== this.h) {
      this.w = w;
      this.h = h;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR);
      for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.image, 0);
    }
    gl.viewport(0, 0, w, h);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(this.empty);
    gl.useProgram(this.program);
    gl.uniform2f(u("res"), width, height);
    gl.uniform1f(u("shrink"), shrink);
    gl.uniform1f(u("time"), time);
    gl.uniform1i(u("zones"), zones.count);
    gl.uniform4fv(u("zone"), zones.rects);
    // Broad, dim light may stay a little nearer to text than the bright points, and must not show the zones' edges.
    for (let i = 0; i < zones.count; i++) {
      this.soft[i * 2] = zones.behind[i];
      this.soft[i * 2 + 1] = zones.looks[i * 2 + 1] * 2.6;
    }
    gl.uniform2fv(u("zoneLook"), this.soft);
    gl.uniform1i(u("what"), b.lamp ? 1 : 2);
    if (b.lamp) {
      const { at, moon, cast } = b.lamp;
      gl.uniform4f(u("lamp"), at.x, at.y, at.scale, at.pivot);
      gl.uniformMatrix3fv(u("lampTurn"), false, at.turn);
      gl.uniform4f(u("throwing"), b.lamp.open, b.lamp.level * at.lit, 0, 0);
      gl.uniform3f(u("moon"), moon?.x ?? 0, moon?.y ?? 0, moon?.r ?? 0);
      if (cast) {
        const now = `${cast.value} ${cast.arabic}`;
        if (now !== this.shown) {
          this.shown = now;
          const { strokes, width: wide } = numberStrokes(cast.value, cast.arabic);
          this.half = wide / 2;
          gl.uniform4fv(u("stroke"), strokes.flat());
          gl.uniform1i(u("strokes"), strokes.length);
        }
        gl.uniform4f(u("figure"), cast.x, cast.y, cast.size, this.half);
      }
    } else if (b.water) {
      const a = b.water;
      gl.uniform4f(u("water"), a.x, a.y, a.scale, a.depth);
      gl.uniform4f(u("waterLook"), a.level, a.wave, a.phase, a.mirror);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const fw = Math.round(width * dpr);
    const fh = Math.round(height * dpr);
    gl.viewport(0, 0, fw, fh);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(this.lay);
    gl.uniform2f(this.v("full"), fw, fh);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
  }

  dispose() {
    const { gl } = this;
    for (const p of [this.program, this.lay]) gl.deleteProgram(p);
    gl.deleteFramebuffer(this.into);
    gl.deleteTexture(this.image);
  }
}
