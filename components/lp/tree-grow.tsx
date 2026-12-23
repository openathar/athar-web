"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { OliveTree } from "./olive-tree";

/**
 * Der Baum waechst mit dem Text: links haftet der Baum, rechts laufen die
 * Kapitel (Wurzeln bis Samen). Gezeichnet wird er vom Lichterschwarm
 * (components/light/swarm-home.ts, `data-light="tree"`). Ohne ihn zeigt ein
 * Standbild dasselbe: der Scroll-Fortschritt setzt nur `--p` am Wrapper (kein
 * React-Render pro Scroll-Event), das Bild wird per clip-path von unten nach
 * oben freigegeben, ein blasses Duplikat zeigt vorab die Form. Kapitelnamen
 * markieren, wo man gerade ist. Auf dem Telefon hat der Baum eine eigene
 * Buehne vor dem ersten Kapitel.
 */
export function TreeGrow({
  children,
  names,
  alt,
  hint,
}: {
  children: ReactNode;
  names: string[];
  alt: string;
  hint: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const side = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = wrap.current;
      if (!el) return;
      const vh = window.innerHeight;
      // Am Schreibtisch begleitet die Spalte alle Kapitel, auf dem Telefon ist sie nur die Buehne.
      const r = side.current!.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, ((vh * 0.55 - r.top) / Math.max(1, r.height - vh * 0.1)) * 1.2));
      el.style.setProperty("--p", p.toFixed(4));
      let a = 0;
      el.querySelectorAll<HTMLElement>("[data-chapter]").forEach((c, i) => {
        if (c.getBoundingClientRect().top < vh * 0.55) a = i;
      });
      setActive(a);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={wrap} className="lp-grow" style={{ ["--p" as string]: 1 }}>
      <aside ref={side} className="lp-grow-side">
        <div className="lp-grow-sticky">
          <div className="lp-grow-tree" role="img" aria-label={alt} data-light="tree">
            <OliveTree className="lp-grow-ghost" />
            <OliveTree className="lp-grow-real" />
          </div>
          <ol className="lp-grow-names" aria-hidden>
            {names.map((n, i) => (
              <li key={n} className={i === active ? "is-active" : undefined}>
                {n}
              </li>
            ))}
          </ol>
          <p className="lp-grow-hint mono" aria-hidden>
            {hint}
          </p>
        </div>
      </aside>
      <div className="lp-grow-body">{children}</div>
    </div>
  );
}
