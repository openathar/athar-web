"use client";

import { useEffect, useRef, useState } from "react";
import { STILL_T } from "~/components/lp/day-duas/scenes/prelude";
import { painter, type Picture } from "./painter";

const FADE = 0.9;

/**
 * A living picture. It runs only while it is on screen; a new `picture` comes over the old one. The still image stands
 * there until the first frame, without WebGL and without JavaScript; with reduced motion one composed moment is painted.
 */
export function Scene({ picture, still, className = "", fps = 60 }: { picture: Picture | null; still?: string; className?: string; fps?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  const wanted = useRef(picture);
  const redraw = useRef(() => {});

  useEffect(() => {
    wanted.current = picture;
    redraw.current();
  }, [picture]);

  useEffect(() => {
    const canvas = ref.current!;
    const g = canvas.getContext("2d")!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    // On a phone several pictures share the screen: an even 30 looks calmer than a changing 60.
    const pace = window.matchMedia("(pointer: coarse)").matches ? Math.min(fps, 30) : fps;
    const before = document.createElement("canvas");
    let [raf, last, t, fade] = [0, 0, 0, 1];
    let seen = false;
    let shown: Picture | null = null;

    const frame = (now: number) => {
      raf = 0;
      if (!seen) return;
      const dt = (now - last) / 1000;
      if (dt < 1 / pace - 0.004) return next();
      last = now;
      const p = painter();
      const want = wanted.current;
      if (!p || !want || canvas.width === 0) return;
      const still = motion.matches;
      if (want.id !== shown?.id) {
        // What was there stays until the new picture is ready, then gives way to it.
        if (shown) {
          before.width = canvas.width;
          before.height = canvas.height;
          before.getContext("2d")!.drawImage(canvas, 0, 0);
        }
        if (!p.paint(g, want, still ? STILL_T : 0)) return next();
        fade = shown && !still ? 0 : 1;
        t = 0;
        shown = want;
        setLive(true);
      } else {
        t += Math.min(0.1, dt);
        p.paint(g, want, still ? STILL_T : t);
        fade = Math.min(1, fade + dt / FADE);
      }
      if (fade < 1) {
        g.globalAlpha = 1 - fade * fade * (3 - 2 * fade);
        g.drawImage(before, 0, 0, canvas.width, canvas.height);
        g.globalAlpha = 1;
      }
      if (!still) next();
    };
    const next = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    redraw.current = next;

    const size = new ResizeObserver(() => {
      const k = Math.min(window.devicePixelRatio || 1, 1.5);
      const [w, h] = [Math.round(canvas.clientWidth * k), Math.round(canvas.clientHeight * k)];
      if (w === canvas.width && h === canvas.height) return;
      canvas.width = w;
      canvas.height = h;
      next();
    });
    const view = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) next();
    });
    size.observe(canvas);
    view.observe(canvas);
    motion.addEventListener("change", next);
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      view.disconnect();
      motion.removeEventListener("change", next);
    };
  }, [fps]);

  return (
    <span className={`sc ${className}`} aria-hidden>
      {still && !live && <img src={still} alt="" loading="lazy" decoding="async" draggable={false} />}
      <canvas ref={ref} />
    </span>
  );
}
