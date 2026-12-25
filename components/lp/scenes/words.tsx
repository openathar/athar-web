"use client";

import { useEffect, useRef } from "react";

/** Three words, each lit by the reader's own scrolling: light runs through the letters as the line crosses the screen. */
export function Words({ words, bodies }: { words: readonly string[]; bodies: readonly string[] }) {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const rows = [...list.current!.children] as HTMLElement[];
    let raf = 0;
    const update = () => {
      raf = 0;
      for (const el of rows) {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--lit", Math.min(1, Math.max(0, (window.innerHeight * 0.92 - r.top) / (window.innerHeight * 0.5))).toFixed(3));
      }
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);
  return (
    <ol className="wd" ref={list}>
      {words.map((w, i) => (
        <li key={w}>
          <h3>{w}</h3>
          <p>{bodies[i]}</p>
        </li>
      ))}
    </ol>
  );
}
