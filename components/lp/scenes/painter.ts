import { fragmentSource, VERTEX } from "~/components/lp/day-duas/program";

/**
 * One WebGL 2 context for all the small pictures of the page (windows, verses, the three words): each is painted
 * off screen and copied onto its own 2D canvas, so any number of them costs one context. The scenes are written like
 * the app's (`vec3 scene(vec2 q, float asp, float px)`); beside its uniforms they may declare `tex` and `phase`.
 */
export type Picture = { /** Names the program: one source per id. */ id: string; source: string; texture?: string; phase?: number };

type Program = { program: WebGLProgram; at: (name: string) => WebGLUniformLocation | null; ready: boolean };
export type Painter = {
  /** Paints one moment; false while the program or its texture is still on the way. */
  paint: (to: CanvasRenderingContext2D, picture: Picture, t: number) => boolean;
  /** Has the program ready before it is wanted. */
  warm: (picture: Picture) => void;
};

let shared: Painter | null | undefined;

/** null without WebGL 2: then the still images stay. */
export function painter(): Painter | null {
  if (shared === undefined) shared = create();
  return shared;
}

function create(): Painter | null {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false });
  if (!gl) return null;
  canvas.addEventListener("webglcontextlost", () => {
    shared = undefined; // the next frame starts over with a new context
  });
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const shader = (type: number, source: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  };
  const vertex = shader(gl.VERTEX_SHADER, VERTEX);
  const programs = new Map<string, Program>();
  const textures = new Map<string, WebGLTexture | null>();

  const programOf = ({ id, source }: Picture): Program => {
    let p = programs.get(id);
    if (!p) {
      const program = gl.createProgram();
      const fragment = shader(gl.FRAGMENT_SHADER, fragmentSource(source));
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.bindAttribLocation(program, 0, "pos");
      gl.linkProgram(program);
      gl.deleteShader(fragment);
      const places = new Map<string, WebGLUniformLocation | null>();
      const at = (name: string) => {
        if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
        return places.get(name)!;
      };
      p = { program, at, ready: false };
      programs.set(id, p);
    }
    if (!p.ready && (!parallel || gl.getProgramParameter(p.program, parallel.COMPLETION_STATUS_KHR))) {
      if (!gl.getProgramParameter(p.program, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(`scene ${id}: ${gl.getProgramInfoLog(p.program)}`);
      p.ready = true;
    }
    return p;
  };
  const textureOf = (url: string) => {
    if (!textures.has(url)) {
      textures.set(url, null);
      const image = new Image();
      image.onload = () => {
        const made = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, made);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        textures.set(url, made);
      };
      image.src = url;
    }
    return textures.get(url)!;
  };

  return {
    warm: (picture) => {
      programOf(picture);
      if (picture.texture) textureOf(picture.texture);
    },
    paint: (to, picture, t) => {
      const p = programOf(picture);
      const texture = picture.texture ? textureOf(picture.texture) : null;
      if (!p.ready || (picture.texture && !texture)) return false;
      const { width: w, height: h } = to.canvas;
      if (canvas.width < w) canvas.width = w;
      if (canvas.height < h) canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.useProgram(p.program);
      gl.uniform2f(p.at("res"), w, h);
      gl.uniform1f(p.at("t"), t);
      gl.uniform1f(p.at("p"), Math.min(1, t / 3));
      gl.uniform1f(p.at("light"), 0);
      gl.uniform1f(p.at("phase"), picture.phase ?? 0.5);
      if (texture) gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      to.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h);
      return true;
    },
  };
}
