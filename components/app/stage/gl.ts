import { DOT_FRAGMENT, DOT_VERTEX, EARTH_FRAGMENT, EVENING_CARD, EVENING_SKY, FLOOD_FRAGMENT, FULL_VERTEX, IMAGE_FRAGMENT, MOON_FRAGMENT, QUAD_VERTEX, SUN_FRAGMENT } from "./shaders";
import type { Corners, Mat3 } from "./space";

type Program = { id: WebGLProgram; at: Map<string, WebGLUniformLocation | null> };
type Value = number | readonly number[] | Float32Array;

/** The most round lights, blossoms and beads in one frame. */
const DOTS = 6000;
const DOT = 8;

const SOURCES = {
  moon: [QUAD_VERTEX, MOON_FRAGMENT],
  earth: [QUAD_VERTEX, EARTH_FRAGMENT],
  image: [QUAD_VERTEX, IMAGE_FRAGMENT],
  card: [FULL_VERTEX, EVENING_CARD],
  sky: [FULL_VERTEX, EVENING_SKY],
  flood: [FULL_VERTEX, FLOOD_FRAGMENT],
  sun: [FULL_VERTEX, SUN_FRAGMENT],
  dots: [DOT_VERTEX, DOT_FRAGMENT],
} as const;
type Name = keyof typeof SOURCES;

/** The journey's one WebGL 2 context: a transparent canvas before the phone, drawn back to front, premultiplied. */
export class Painter {
  private readonly programs = new Map<Name, Program>();
  private readonly full: WebGLVertexArrayObject;
  private readonly cloud: WebGLVertexArrayObject;
  private readonly fullBuffer: WebGLBuffer;
  private readonly dotBuffer: WebGLBuffer;
  private readonly textures: WebGLTexture[] = [];
  private readonly dots = new Float32Array(DOTS * DOT);
  private count = 0;
  private sky: { frame: WebGLFramebuffer; texture: WebGLTexture; w: number; h: number } | null = null;
  width = 1;
  height = 1;
  dpr = 1;

  static create(canvas: HTMLCanvasElement): Painter | null {
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
    return gl && new Painter(gl);
  }

  private constructor(private readonly gl: WebGL2RenderingContext) {
    this.full = gl.createVertexArray()!;
    gl.bindVertexArray(this.full);
    this.fullBuffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.fullBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    this.cloud = gl.createVertexArray()!;
    gl.bindVertexArray(this.cloud);
    this.dotBuffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.dotBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.dots.byteLength, gl.DYNAMIC_DRAW);
    for (const i of [0, 1]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, DOT * 4, i * 16);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  /** Compiles a program ahead of its first use, so no moment of the journey stutters. False: the driver refuses. */
  prepare(name: Name): boolean {
    return !!this.program(name);
  }

  resize(width: number, height: number, dpr: number) {
    const canvas = this.gl.canvas as HTMLCanvasElement;
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
  }

  begin() {
    const { gl } = this;
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  /** `wrap`: the picture goes round (a globe's map). */
  texture(source: TexImageSource, wrap = false): WebGLTexture {
    const { gl } = this;
    const id = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, id);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !wrap);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.textures.push(id);
    return id;
  }

  quad(name: "moon" | "earth" | "image", at: Corners, texture: WebGLTexture, values: Record<string, Value>) {
    const { gl } = this;
    const p = this.use(name);
    if (!p) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(this.at(p, "tex"), 0);
    gl.uniform4fv(this.at(p, "at"), at);
    this.set(p, values);
    this.drawFull();
  }

  /** The evening sky: first small and soft into its own picture, then behind the phone; the card itself in full detail. */
  evening(toLocal: Mat3, scale: number, values: { cardY: number; t: number; open: number; alpha: number; card: number; screenTop: number; screenEnd: number }, detail: number) {
    const { gl } = this;
    const { cardY, t, open, alpha, card } = values;
    if (open > 0 && alpha > 0) {
      const w = Math.max(2, Math.round(this.width * detail));
      const h = Math.max(2, Math.round(this.height * detail));
      const sky = this.skyTarget(w, h);
      const p = this.use("sky");
      if (p) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, sky.frame);
        gl.viewport(0, 0, w, h);
        gl.disable(gl.BLEND);
        this.set(p, { toLocal, cardY, t, unit: 1 / (220 * scale * detail) });
        this.drawFull();
        gl.enable(gl.BLEND);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
      }
      const f = this.use("flood");
      if (f) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, sky.texture);
        gl.uniform1i(this.at(f, "tex"), 0);
        this.set(f, { toLocal, cardY, open, alpha, reach: (this.width + this.height) / scale });
        this.drawFull();
      }
    }
    if (card > 0) {
      const p = this.use("card");
      if (!p) return;
      this.set(p, { toLocal, cardY, t, unit: 1 / (220 * scale * this.dpr), alpha: card, screenTop: values.screenTop, screenEnd: values.screenEnd });
      this.drawFull();
    }
  }

  sun(toLocal: Mat3, sun: readonly number[], tint: readonly number[], horizon: number) {
    const p = this.use("sun");
    if (!p) return;
    this.set(p, { toLocal, sun, tint, horizon });
    this.drawFull();
  }

  /** Collects a round light; `flush` draws them all in one call. */
  dot(x: number, y: number, r: number, soft: number, red: number, green: number, blue: number, alpha: number) {
    if (alpha <= 0.002 || this.count === DOTS) return;
    this.dots.set([x, y, r, soft, red, green, blue, alpha], this.count++ * DOT);
  }

  flush() {
    const { gl } = this;
    if (!this.count) return;
    const p = this.use("dots");
    if (p) {
      gl.uniform1f(this.at(p, "dpr"), this.dpr);
      gl.bindVertexArray(this.cloud);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.dotBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.dots, 0, this.count * DOT);
      gl.drawArrays(gl.POINTS, 0, this.count);
    }
    this.count = 0;
  }

  dispose() {
    const { gl } = this;
    for (const p of this.programs.values()) gl.deleteProgram(p.id);
    for (const t of this.textures) gl.deleteTexture(t);
    if (this.sky) {
      gl.deleteTexture(this.sky.texture);
      gl.deleteFramebuffer(this.sky.frame);
    }
    gl.deleteBuffer(this.fullBuffer);
    gl.deleteBuffer(this.dotBuffer);
    // Safari keeps a context until garbage collection.
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }

  private skyTarget(w: number, h: number) {
    const { gl } = this;
    if (this.sky?.w === w && this.sky.h === h) return this.sky;
    if (this.sky) {
      gl.deleteTexture(this.sky.texture);
      gl.deleteFramebuffer(this.sky.frame);
    }
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    const frame = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return (this.sky = { frame, texture, w, h });
  }

  private drawFull() {
    this.gl.bindVertexArray(this.full);
    this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
  }

  private use(name: Name): Program | null {
    const p = this.program(name);
    if (!p) return null;
    this.gl.useProgram(p.id);
    this.gl.uniform2f(this.at(p, "res"), this.width, this.height);
    return p;
  }

  private set(p: Program, values: Record<string, Value>) {
    const { gl } = this;
    for (const [name, v] of Object.entries(values)) {
      const at = this.at(p, name);
      if (typeof v === "number") gl.uniform1f(at, v);
      else if (v.length === 9) gl.uniformMatrix3fv(at, false, v);
      else if (v.length === 4) gl.uniform4fv(at, v);
      else gl.uniform3fv(at, v);
    }
  }

  private at(p: Program, name: string) {
    let at = p.at.get(name);
    if (at === undefined) p.at.set(name, (at = this.gl.getUniformLocation(p.id, name)));
    return at;
  }

  private program(name: Name): Program | null {
    const known = this.programs.get(name);
    if (known) return known;
    const { gl } = this;
    const id = gl.createProgram()!;
    const [vertex, fragment] = SOURCES[name];
    for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (process.env.NODE_ENV !== "production" && !gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(`${name} shader:`, gl.getShaderInfoLog(s));
      gl.attachShader(id, s);
      gl.deleteShader(s);
    }
    gl.linkProgram(id);
    if (!gl.getProgramParameter(id, gl.LINK_STATUS)) return null;
    const p = { id, at: new Map<string, WebGLUniformLocation | null>() };
    this.programs.set(name, p);
    return p;
  }
}
