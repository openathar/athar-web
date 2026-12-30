"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { link } from "~/components/light/gl";
import type { Locale } from "~/lib/i18n";
import { IQAMA_AFTER, MOMENT_CORE, MOMENT_GLSL, MOMENT_S, MOMENT_STILL, momentPlace, type Moment } from "~/lib/prayer-moment";
import { toArabicDigits } from "~/lib/prayer-times";
import { PRAYER_NAME } from "./prayer-countdown";

/** The iqama is a mosque's own; the page only knows the usual minutes and says so. */
const COPY: Record<Locale, { adhan: string; iqama: string; after: (n: number) => string; close: string }> = {
  en: { adhan: "Time for prayer", iqama: "Iqama", after: (n) => `usually ${n} minutes after the adhan`, close: "Close" },
  de: { adhan: "Zeit zum Gebet", iqama: "Iqama", after: (n) => `meist ${n} Minuten nach dem Adhan`, close: "Schließen" },
  ar: { adhan: "حان وقت الصلاة", iqama: "الإقامة", after: (n) => `غالبًا بعد الأذان بـ${toArabicDigits(n)} ${n <= 10 ? "دقائق" : "دقيقة"}`, close: "إغلاق" },
  pl: { adhan: "Czas na modlitwę", iqama: "Iqama", after: (n) => `zwykle ${n} minut po adhanie`, close: "Zamknij" },
  tr: { adhan: "Namaz vakti", iqama: "Kamet", after: (n) => `genellikle ezandan ${n} dakika sonra`, close: "Kapat" },
};

const VERTEX = `#version 300 es
void main() { gl_Position = vec4(vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)) * 2.0 - 1.0, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
${MOMENT_GLSL}
${MOMENT_CORE}
uniform vec4 place; // the middle (y up), pixels per unit
uniform vec2 look;  // seconds, 1 = iqama
out vec4 color;
void main() {
  vec3 c = moment((gl_FragCoord.xy - place.xy) / place.z, look.x, look.y);
  color = vec4(c, max(c.r, max(c.g, c.b)));
}`;

/** The ten seconds over the page. A click, a tap or Escape ends them; with reduced motion the picture stands still. */
export function MomentView({ moment, since, locale }: { moment: Moment; since: number; locale: Locale }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [closed, setClosed] = useState(false);
  // Read once: later renders of the page must not move the start.
  const [begun] = useState(() => performance.now() - since * 1000);
  const iqama = moment.kind === "iqama";

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && setClosed(true);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  useEffect(() => {
    const el = canvas.current;
    const gl = el?.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
    const program = gl && link(gl, VERTEX, FRAGMENT, "moment");
    if (!el || !gl || !program) return; // the words stand alone
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [place, look] = [gl.getUniformLocation(program, "place"), gl.getUniformLocation(program, "look")];
    gl.useProgram(program);
    let frame = 0;
    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const [w, h] = [Math.round(el.clientWidth * dpr), Math.round(el.clientHeight * dpr)];
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
        gl.viewport(0, 0, w, h);
      }
      const at = momentPlace(w, h);
      gl.uniform4f(place, at.x, h - at.y, at.scale, 0);
      gl.uniform2f(look, still ? MOMENT_STILL[moment.kind] : (performance.now() - begun) / 1000, iqama ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!still) frame = requestAnimationFrame(draw);
    };
    draw();
    if (still) window.addEventListener("resize", draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", draw);
      gl.deleteProgram(program);
    };
  }, [begun, iqama, moment.kind, closed]);

  const page = document.querySelector(".lp");
  if (closed || !page) return null;
  const copy = COPY[locale];
  const name = PRAYER_NAME[moment.key][locale];
  return createPortal(
    <div className="lp-moment" style={{ animationDuration: `${MOMENT_S}s`, animationDelay: `${-since}s` }} onClick={() => setClosed(true)}>
      <canvas ref={canvas} aria-hidden />
      <div className="lp-moment-words" role="status">
        <p className="lp-moment-name">{iqama ? copy.iqama : name}</p>
        <p className="lp-moment-line">{iqama ? `${name} · ${copy.after(IQAMA_AFTER[moment.key])}` : copy.adhan}</p>
      </div>
      <button type="button" className="lp-moment-close" aria-label={copy.close}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
          <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
    </div>,
    page,
  );
}
