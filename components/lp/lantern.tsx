"use client";

import { useEffect, useRef } from "react";
import { LANTERN_SKSL, LANTERN_STILL_T } from "./lantern-sksl";

/**
 * Die Ramadan-Laterne der App (mobile/src/components/lantern-shader.ts), hier mit WebGL gezeichnet:
 * dasselbe Programm, nur von Skias SkSL nach GLSL ES 1.0 übersetzt (Typnamen und Einstiegspunkt).
 * `kindle` ist der Fortschritt durch den Sha'ban (lib/ramadan-soon.ts), wie im Countdown der App.
 * Sie zündet beim ersten Sichtbarwerden, läuft nur, solange sie zu sehen ist, und steht bei
 * prefers-reduced-motion still und brennend. Ohne WebGL bleibt die Fläche in der Wandfarbe (lp.css).
 */
export function Lantern({ kindle }: { kindle: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const kindleRef = useRef(kindle);
  kindleRef.current = kindle;

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { antialias: false, alpha: false, depth: false, stencil: false });
    if (!canvas || !gl) return;
    const program = link(gl);
    if (!program) return;
    gl.useProgram(program);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program, "pos");
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    const u = (name: string) => gl.getUniformLocation(program, name);
    const uRes = u("res");
    const uT = u("t");
    const uP = u("p");
    const uLight = u("light");
    const uKindle = u("kindle");

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let start = -1;
    let raf = 0;
    let visible = false;

    const draw = (t: number) => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uT, t);
      gl.uniform1f(uP, Math.min(1, t / 3));
      gl.uniform1f(uLight, 0);
      gl.uniform1f(uKindle, kindleRef.current);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const frame = (now: number) => {
      if (start < 0) start = now;
      draw((now - start) / 1000);
      raf = visible ? requestAnimationFrame(frame) : 0;
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (still) draw(LANTERN_STILL_T);
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    resize();
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !still && !raf) raf = requestAnimationFrame(frame);
    });
    seen.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      seen.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={ref} className="lp-lantern" aria-hidden />;
}

/** SkSL → GLSL ES 1.0: float2/half4 … → vec2/vec4 …, `half4 main(float2 xy)` → gl_FragColor (y nach unten wie in Skia). */
function toGlsl(sksl: string): string {
  const body = sksl
    .replace("half4 main(float2 xy)", "vec4 skMain(vec2 xy)")
    .replace(/\b(?:float|half)([234])\b/g, "vec$1")
    .replace(/\bhalf\b/g, "float");
  return `precision highp float;\n${body}\nvoid main() { gl_FragColor = skMain(vec2(gl_FragCoord.x, res.y - gl_FragCoord.y)); }\n`;
}

function link(gl: WebGLRenderingContext): WebGLProgram | null {
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      if (process.env.NODE_ENV !== "production") console.warn("lantern shader:", gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  };
  const vs = shader(gl.VERTEX_SHADER, "attribute vec2 pos; void main() { gl_Position = vec4(pos, 0.0, 1.0); }");
  const fs = shader(gl.FRAGMENT_SHADER, toGlsl(LANTERN_SKSL));
  if (!vs || !fs) return null;
  const program = gl.createProgram()!;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}
