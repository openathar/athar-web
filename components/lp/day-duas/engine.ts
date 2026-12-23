import { VERTEX, fragmentSource } from "./program.ts";
import { STILL_T } from "./scenes/prelude.ts";
import { FLOW, STAGE } from "./shaders.ts";
import { skyAt } from "./sky.ts";

/**
 * Draws the stage of "Du'as through the day": the scene in view, the way from one to the next, and the sky one scrubs
 * through. One WebGL 2 context. Two layers hold a scene each and are drawn into textures; a third pass lets them flow
 * into one another only while something moves; the last lays the picture on the page.
 */

/** Pixels a scene is drawn with at most; fewer when the machine cannot keep up. */
const BUDGET = 1_250_000;
const MIN_SCALE = 0.4;
const WIDEST = 3;
const PROGRAMS = 7;
/** Seconds the app's scenes take to arrive (`p`). A picture that comes flowing in is already on its way. */
const INTRO = 3;
const HEAD_START = 0.7;

type Scene = { program: WebGLProgram; u: Record<"res" | "t" | "p" | "light", WebGLUniformLocation | null>; parts: WebGLShader[]; linked: boolean };
type Target = { tex: WebGLTexture; fbo: WebGLFramebuffer };
type Layer = Target & {
  id: string | null;
  /** Seconds the scene has been running. */
  t: number;
  /** 1 = only sky, 0 = the scene. */
  veil: number;
  /** Holds a finished picture instead of a scene (a change interrupted by another). */
  frozen: boolean;
  /** Its texture holds a picture of the present size. */
  painted: boolean;
};

export type Box = { width: number; height: number; /** The picture inside the canvas, CSS pixels. */ top: number; picture: number };

export type Stage = {
  /** The picture arrives out of the sky (first one, or after scrubbing). */
  open(id: string): void;
  /** A finger draws the next picture in: `k` 0 … 1. */
  pull(id: string, k: number, dir: number): void;
  /** On to `id`, from wherever the pull stands; `dir` = the way the light moves (−1 to the left). */
  go(id: string, dir: number, far?: boolean): void;
  back(): void;
  /** Only sky, at this hour. */
  scrub(): void;
  /** Hour of the day (0 … 6) and where its light stands, as a share of the width. */
  hour(h: number, x: number): void;
  replay(): void;
  warm(ids: string[]): void;
  resize(box: Box): void;
  visible(on: boolean): void;
  dispose(): void;
};

export function createStage(
  canvas: HTMLCanvasElement,
  { source, reduced, onLost, onFirst }: { source: (id: string) => Promise<string>; reduced: boolean; onLost: () => void; onFirst: () => void },
): Stage | null {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) return null;
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  let gone = false;

  // --- Programs ---
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const vs = compile(gl.VERTEX_SHADER, VERTEX);
  const start = (fragment: string) => {
    const program = gl.createProgram()!;
    const fs = compile(gl.FRAGMENT_SHADER, fragment);
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.bindAttribLocation(program, 0, "pos");
    gl.linkProgram(program);
    return { program, fs };
  };
  const own = (fragment: string) => {
    const { program, fs } = start(fragment);
    const ok = gl.getProgramParameter(program, gl.LINK_STATUS);
    if (!ok && process.env.NODE_ENV !== "production") console.warn("day-duas:", gl.getShaderInfoLog(fs));
    gl.deleteShader(fs);
    const seen = new Map<string, WebGLUniformLocation | null>();
    return ok ? { program, u: (n: string) => (seen.has(n) ? seen.get(n)! : (seen.set(n, gl.getUniformLocation(program, n)), seen.get(n)!)) } : null;
  };
  const flow = own(FLOW);
  const stage = own(STAGE);
  if (!flow || !stage) return null;

  const scenes = new Map<string, Scene | "loading" | "broken">();
  const request = async (id: string) => {
    if (scenes.has(id)) return;
    scenes.set(id, "loading");
    let src: string;
    try {
      src = await source(id);
    } catch {
      // The network failed: the sky stays, and what is still wanted is asked for again.
      setTimeout(() => {
        scenes.delete(id);
        if (!gone && (from.id === id || to.id === id)) void request(id);
      }, 4000);
      return;
    }
    if (gone) return;
    const { program, fs } = start(fragmentSource(src));
    scenes.set(id, { program, parts: [fs], linked: false, u: { res: null, t: null, p: null, light: null } });
    wake();
  };
  /** The program once the driver has finished it; asks without waiting where the browser allows that. */
  const ready = (id: string | null): Scene | null => {
    const s = id ? scenes.get(id) : undefined;
    if (!s || typeof s === "string") return null;
    if (!s.linked) {
      if (parallel && !gl.getProgramParameter(s.program, parallel.COMPLETION_STATUS_KHR)) return null;
      if (!gl.getProgramParameter(s.program, gl.LINK_STATUS)) {
        if (process.env.NODE_ENV !== "production") console.warn(`scene "${id}":`, s.parts.map((p) => gl.getShaderInfoLog(p)).join());
        scenes.set(id!, "broken");
        return null;
      }
      s.parts.forEach((p) => gl.deleteShader(p));
      s.linked = true;
      for (const n of ["res", "t", "p", "light"] as const) s.u[n] = gl.getUniformLocation(s.program, n);
    }
    scenes.delete(id!);
    scenes.set(id!, s); // most recently used last
    return s;
  };
  const tidy = () => {
    for (const [id, s] of scenes) {
      if (scenes.size <= PROGRAMS) return;
      if (typeof s === "string" || !s.linked || id === from.id || id === to.id) continue;
      gl.deleteProgram(s.program);
      scenes.delete(id);
    }
  };

  // --- Pictures ---
  const target = (): Target => {
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return { tex, fbo: gl.createFramebuffer()! };
  };
  const layer = (): Layer => ({ ...target(), id: null, t: 0, veil: 1, frozen: false, painted: false });
  let from = layer();
  let to = layer();
  let mixed = target();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.disable(gl.DEPTH_TEST);

  // --- State ---
  let box: Box = { width: 0, height: 0, top: 0, picture: 0 };
  let scale = 1;
  let quality = 1;
  let [w, h] = [0, 0];
  let mode: "rest" | "pull" | "go" | "back" = "rest";
  let k = 0;
  let from0 = 0;
  let since = 0;
  let lasts = 1;
  let dir = -1;
  let scrubbing = false;
  let hour = { h: 0, x: 0.5 };
  let shown = { h: -1, x: 0.5 };
  let on = 0;
  let time = 0;
  let seen = false;
  let raf = 0;
  let last = 0;
  let first = true;
  let settled = false;
  /** A jump over other times: the sky travels through the hours between, from here. */
  let journey: { h: number; x: number } | null = null;

  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    // Very wide windows: the picture keeps its proportions and thins out at the sides instead.
    const width = Math.min(box.width, box.picture * WIDEST);
    const area = Math.max(1, width * box.picture);
    scale = Math.max(MIN_SCALE, Math.min(dpr, Math.sqrt(BUDGET / area)) * quality);
    const nw = Math.max(2, Math.round(width * scale));
    const nh = Math.max(2, Math.round(box.picture * scale));
    canvas.width = Math.max(2, Math.round(box.width * scale));
    canvas.height = Math.max(2, Math.round(box.height * scale));
    if (nw === w && nh === h) return;
    [w, h] = [nw, nh];
    for (const t of [from, to, mixed]) {
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
    }
    for (const l of [from, to]) l.frozen = l.painted = false; // their pictures are gone with the old size
  };

  // --- Drawing ---
  const paintLayer = (l: Layer) => {
    if (l.frozen) return true;
    const s = ready(l.id);
    if (!s) return false;
    gl.bindFramebuffer(gl.FRAMEBUFFER, l.fbo);
    gl.viewport(0, 0, w, h);
    gl.useProgram(s.program);
    gl.uniform2f(s.u.res, w, h);
    gl.uniform1f(s.u.t, l.t);
    gl.uniform1f(s.u.p, Math.min(1, l.t / INTRO));
    gl.uniform1f(s.u.light, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    l.painted = true;
    return true;
  };
  /** `small`: with its smaller copies, for the light it throws. Without them the filter must not ask for any. */
  const texture = (unit: number, tex: WebGLTexture, at: WebGLUniformLocation | null, small = false) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, small ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (small) gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(at, unit);
  };
  const paint = (moving: boolean) => {
    let picture: Target = from;
    const hasA = paintLayer(from);
    const hasB = moving && paintLayer(to);
    if (!hasA) from.veil = 1;
    if (moving && !hasB) to.veil = 1;
    if (moving || from.veil > 0.001) {
      const s = skyAt(shown.h);
      const { u } = flow;
      gl.bindFramebuffer(gl.FRAMEBUFFER, mixed.fbo);
      gl.viewport(0, 0, w, h);
      gl.useProgram(flow.program);
      texture(0, from.tex, u("a"));
      texture(1, to.tex, u("b"));
      gl.uniform2f(u("res"), w, h);
      gl.uniform1f(u("k"), moving ? k : 0);
      gl.uniform1f(u("dir"), dir);
      gl.uniform1f(u("va"), from.veil);
      gl.uniform1f(u("vb"), to.veil);
      gl.uniform1f(u("time"), time);
      gl.uniform1f(u("stars"), s.stars);
      gl.uniform3fv(u("top"), s.top);
      gl.uniform3fv(u("mid"), s.mid);
      gl.uniform3fv(u("low"), s.low);
      const up = (v: number) => 0.76 - 0.5 * v;
      const strength = (v: number) => Math.min(1, Math.max(0, (v + 0.35) / 0.35));
      const x = 0.5 + ((shown.x - 0.5) * canvas.width) / w;
      gl.uniform3f(u("sun"), x, up(s.sun), strength(s.sun));
      gl.uniform3f(u("moon"), x, up(s.moon), strength(s.moon));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      picture = mixed;
    }
    const { u } = stage;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(stage.program);
    texture(0, picture.tex, u("pic"), true);
    gl.uniform2f(u("res"), canvas.width, canvas.height);
    gl.uniform4f(u("rect"), (canvas.width - w) / 2, box.top * scale, w, h);
    gl.uniform1f(u("sides"), w < canvas.width - 2 ? 1 : 0);
    gl.uniform1f(u("lod"), Math.max(0, Math.floor(Math.log2(w)) - 4));
    gl.uniform1f(u("time"), time);
    gl.uniform1f(u("on"), on);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // --- One frame ---
  const ease = (x: number) => x * x * (3 - 2 * x);
  const toward = (v: number, goal: number, dt: number, tau: number) => goal + (v - goal) * Math.exp(-dt / tau);
  const arrive = () => {
    [from, to] = [to, from];
    journey = null;
    k = 0;
    mode = "rest";
    to.id = null;
    to.frozen = to.painted = false;
  };
  let slow = 0;
  let count = 0;
  const watch = (dt: number) => {
    // Average over about a second: give way when frames are late, come back when they are not.
    slow += dt;
    if (++count < 60) return;
    const mean = slow / count;
    [slow, count] = [0, 0];
    if (mean > 0.0225 && quality > 0.45) quality *= 0.82;
    else if (mean < 0.0175 && quality < 1 && !settled) {
      quality = Math.min(1, quality * 1.1);
      if (quality === 1) settled = true;
    } else return;
    size();
    paint(mode !== "rest"); // a canvas that changed its size is empty until it is drawn again
  };

  const frame = (now: number) => {
    raf = 0;
    if (gone || w === 0) return;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    if (mode === "go" || mode === "back") {
      since += dt;
      const f = Math.min(1, since / lasts);
      k = from0 + ((mode === "go" ? 1 : 0) - from0) * ease(f);
      if (f >= 1) {
        if (mode === "go") arrive();
        else [mode, k] = ["rest", 0];
      }
    }
    const moving = mode !== "rest";
    // The old scene stands still while its light is drawn out: only one scene is ever computed at a time.
    if (!moving) from.t += dt;
    else if (ready(to.id)) to.t += dt;
    from.frozen = from.frozen || (moving && from.painted);
    if (!moving && from.id) from.frozen = false;
    for (const l of [from, to]) l.veil = toward(l.veil, scrubbing || !(l.frozen || ready(l.id)) ? 1 : 0, dt, scrubbing ? 0.12 : 0.42);
    if (shown.h < 0) shown = { ...hour };
    if (moving && journey) {
      const f = ease(k);
      shown = { h: journey.h + (hour.h - journey.h) * f, x: journey.x + (hour.x - journey.x) * f };
      from.veil = Math.max(from.veil, ease(Math.min(1, k / 0.4)));
      to.veil = Math.max(ready(to.id) ? 0 : 1, 1 - ease(Math.max(0, (k - 0.6) / 0.4)));
    } else shown = { h: toward(shown.h, hour.h, dt, 0.16), x: toward(shown.x, hour.x, dt, 0.07) };
    on = toward(on, 1, dt, 0.35);
    paint(moving);
    if (first) {
      first = false;
      onFirst();
    }
    tidy();
    watch(dt);
    if (seen) raf = requestAnimationFrame(frame);
  };
  /** Reduced motion: the composed moment of each scene, drawn once. */
  const still = () => {
    raf = 0;
    if (gone || w === 0) return;
    const s = ready(from.id);
    if (!s) {
      // Not there yet: ask again shortly, without a loop when it can never come.
      if (from.id && scenes.get(from.id) !== "broken" && seen) raf = requestAnimationFrame(still);
      return;
    }
    from.t = STILL_T;
    from.veil = 0;
    on = 1;
    paint(false);
    if (first) {
      first = false;
      onFirst();
    }
    tidy();
  };
  const wake = () => {
    if (!raf && seen && !gone) {
      last = 0;
      raf = requestAnimationFrame(reduced ? still : frame);
    }
  };

  const enter = (l: Layer, id: string) => {
    if (l.id === id && !l.frozen) return;
    l.id = id;
    l.frozen = l.painted = false;
    l.t = HEAD_START;
    l.veil = ready(id) ? 0 : 1;
    void request(id);
  };
  /** A change that is interrupted goes on from the picture as it stands. */
  const hold = () => {
    if (mode === "rest" || k < 0.001) return;
    [from.tex, mixed.tex] = [mixed.tex, from.tex];
    [from.fbo, mixed.fbo] = [mixed.fbo, from.fbo];
    from.frozen = from.painted = true;
    from.veil = 0;
    from.id = null;
    k = 0;
  };

  const lost = (e: Event) => {
    e.preventDefault();
    if (gone) return;
    gone = true;
    cancelAnimationFrame(raf);
    onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);

  return {
    open(id) {
      scrubbing = false;
      if (reduced || !from.id || from.veil > 0.6 || mode !== "rest") {
        if (mode !== "rest") arrive();
        from.id = null;
        enter(from, id);
        from.t = 0;
        from.veil = 1;
      } else enter(from, id);
      wake();
    },
    pull(id, amount, way) {
      if (reduced) return;
      if (mode === "go" || mode === "back") hold();
      if (to.id !== id) enter(to, id);
      dir = way;
      k = amount;
      mode = "pull";
      wake();
    },
    go(id, way, far = false) {
      if (reduced) return this.open(id);
      if (to.id !== id || mode === "rest") {
        hold();
        enter(to, id);
      }
      dir = way;
      from0 = mode === "rest" ? 0 : k;
      since = 0;
      lasts = (far ? 2.6 : 1.5) * (1 - 0.6 * from0);
      journey = far && shown.h >= 0 ? { ...shown } : null;
      mode = "go";
      wake();
    },
    back() {
      if (mode !== "pull") return;
      from0 = k;
      since = 0;
      lasts = 0.15 + 0.5 * k;
      mode = "back";
      wake();
    },
    scrub() {
      if (reduced) return;
      if (mode !== "rest") {
        hold();
        mode = "rest";
        journey = null;
      }
      scrubbing = true;
      wake();
    },
    hour(at, x) {
      hour = { h: at, x };
      wake();
    },
    replay() {
      if (mode === "rest" && !reduced) from.t = 0;
    },
    warm(ids) {
      for (const id of ids) void request(id).then(() => ready(id));
    },
    resize(next) {
      box = next;
      if (gone || box.width <= 0) return;
      size();
      if (reduced) {
        if (!first) still();
      } else if (!first) paint(mode !== "rest");
      wake();
    },
    visible(yes) {
      seen = yes;
      if (yes) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    dispose() {
      if (gone) return;
      gone = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", lost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
