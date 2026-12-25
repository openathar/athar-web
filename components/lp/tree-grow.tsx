"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { OliveTree } from "./olive-tree";

/**
 * Der Baum begleitet die Kapitel: Von der Buehne (tree-stage.tsx) rueckt er an die Seite, rechts laufen die Kapitel
 * (Wurzeln bis Samen). Gezeichnet wird er vom Lichterschwarm (components/light/swarm-home.ts, `data-light="tree"`),
 * ohne ihn steht ein Standbild da. Die Kapitelnamen fuehren zu ihrem Kapitel; der Teil des Baums, der zum gelesenen
 * oder beruehrten Namen gehoert, leuchtet (`data-focus`). Auf dem Telefon gibt es die Spalte nicht.
 */
export function TreeGrow({ children, chapters, alt, label }: { children: ReactNode; chapters: { id: string; name: string }[]; alt: string; label: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const heads = [...wrap.current!.querySelectorAll<HTMLElement>("[data-chapter]")];
    let raf = 0;
    const update = () => {
      raf = 0;
      let a = 0;
      heads.forEach((h, i) => {
        if (h.getBoundingClientRect().top < window.innerHeight * 0.55) a = i;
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
    <div ref={wrap} className="lp-grow">
      <aside className="lp-grow-side">
        <div className="lp-grow-sticky">
          <div className="lp-grow-tree" role="img" aria-label={alt} data-light="tree" data-focus={hover ?? active}>
            <OliveTree />
          </div>
          <nav aria-label={label}>
            <ol className="lp-grow-names">
              {chapters.map((c, i) => (
                <li key={c.id} className={i === active ? "is-active" : undefined}>
                  <a
                    href={`#${c.id}`}
                    aria-current={i === active ? "location" : undefined}
                    onPointerEnter={() => setHover(i)}
                    onPointerLeave={() => setHover(null)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                  >
                    {c.name}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </aside>
      <div className="lp-grow-body">{children}</div>
    </div>
  );
}
