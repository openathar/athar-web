"use client";

import { useEffect, useRef, useState } from "react";
import type { Picture } from "./painter";
import { Scene } from "./scene";
import { BOOK, LAKE } from "./window-scenes";

/**
 * Read. Pray. Pass it on. Each word is first a window: a living picture is seen through its letters only. As the reader
 * scrolls, the picture opens behind the word and fills the stage. The word stays real text in every state.
 */
const STILLS = ["/light/act-read.webp", "/signs/36-40.webp", "/light/act-pass.webp"];

export function Acts({ words, bodies }: { words: readonly string[]; bodies: readonly string[] }) {
  const list = useRef<HTMLOListElement>(null);
  const [pictures, setPictures] = useState<(Picture | null)[]>([{ id: "act read", source: BOOK }, null, { id: "act pass", source: LAKE }]);

  useEffect(() => {
    const el = list.current!;
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        // Day and night over the dunes: the app's picture for 36:40.
        void import("~/components/lp/signs/scenes").then(({ SCENES }) => setPictures(([read, , pass]) => [read, { id: "act pray", source: SCENES["36:40"] }, pass]), () => {});
      },
      { rootMargin: "800px 0px" },
    );
    near.observe(el);

    const stages = [...el.querySelectorAll<HTMLElement>(".ac-stage")];
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      for (const s of stages) {
        const r = s.getBoundingClientRect();
        const x = Math.min(1, Math.max(0, (vh * 0.8 - (r.top + r.height / 2)) / (vh * 0.3)));
        s.style.setProperty("--open", (x * x * (3 - 2 * x)).toFixed(3));
      }
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm) {
      update();
      window.addEventListener("scroll", on, { passive: true });
      window.addEventListener("resize", on);
    }
    return () => {
      near.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);

  return (
    <ol className="ac" ref={list}>
      {words.map((w, i) => (
        <li key={w}>
          <div className="ac-stage">
            <Scene picture={pictures[i]} still={STILLS[i]} className="ac-picture" />
            <span className="ac-mask" aria-hidden>
              {w}
            </span>
            <h3>{w}</h3>
          </div>
          <p>{bodies[i]}</p>
        </li>
      ))}
    </ol>
  );
}
