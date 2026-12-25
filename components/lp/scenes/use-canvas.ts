import { useEffect, useRef, type RefObject } from "react";

export type Frame = { g: CanvasRenderingContext2D; w: number; h: number; /** Seconds since the scene started. */ t: number; dt: number; still: boolean };

/**
 * A 2D canvas that is sized to its box and drawn only while it is on screen. With reduced motion it is drawn once
 * per change (`redraw`). `draw` may change between renders without restarting the scene.
 */
export function useCanvas(draw: (f: Frame) => void): { ref: RefObject<HTMLCanvasElement | null>; redraw: () => void } {
  const ref = useRef<HTMLCanvasElement>(null);
  const latest = useRef(draw);
  const once = useRef(() => {});
  useEffect(() => {
    latest.current = draw;
  });
  useEffect(() => {
    const canvas = ref.current!;
    const g = canvas.getContext("2d")!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let last = 0;
    let t = 0;
    let seen = false;
    const paint = (dt: number) => {
      const k = canvas.width / Math.max(1, canvas.clientWidth);
      g.setTransform(k, 0, 0, k, 0, 0);
      g.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      latest.current({ g, w: canvas.clientWidth, h: canvas.clientHeight, t, dt, still: motion.matches });
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      paint(dt);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      if (!seen) return;
      if (motion.matches) paint(0);
      else raf = requestAnimationFrame(loop);
    };
    once.current = () => motion.matches && requestAnimationFrame(() => paint(0));
    const size = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      paint(0);
    });
    const view = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      run();
    });
    size.observe(canvas);
    view.observe(canvas);
    motion.addEventListener("change", run);
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      view.disconnect();
      motion.removeEventListener("change", run);
    };
  }, []);
  return { ref, redraw: () => once.current() };
}

/** Fixed pseudo-random numbers 0–1, so stars and lights stand still between frames. */
export const scatter = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
