"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "~/lib/i18n";
import { sceneCopy } from "~/lib/scene-copy";
import { scatter, useCanvas } from "./use-canvas";

/** A field of unlit lamps. One is touched, lights its neighbours, and they theirs; none of them loses its light. */
const COUNT = 230;
const NEAR = 0.115;
type Lamp = { x: number; y: number; /** Time it caught light. */ at: number; from: number };

export function Kindle({ locale }: { locale: Locale }) {
  const c = sceneCopy[locale].kindle;
  const lamps = useRef<Lamp[]>([]);
  const clock = useRef(0);
  const [full, setFull] = useState(false);
  const told = useRef(false);

  useEffect(() => {
    // Evenly loose: a grid, shaken.
    const cols = 23;
    lamps.current = Array.from({ length: COUNT }, (_, i) => ({
      x: (((i % cols) + 0.5 + (scatter(i) - 0.5) * 0.85) / cols) * 0.94 + 0.03,
      y: ((Math.floor(i / cols) + 0.5 + (scatter(i + 500) - 0.5) * 0.85) / (COUNT / cols)) * 0.88 + 0.06,
      at: Infinity,
      from: -1,
    }));
  }, []);

  const { ref, redraw } = useCanvas(({ g, w, h, t, still }) => {
    clock.current = t;
    const all = lamps.current;
    const ratio = h / w;
    let burning = 0;
    for (const [i, l] of all.entries()) {
      const age = still && l.at < Infinity ? 9 : t - l.at;
      const [x, y] = [l.x * w, l.y * h];
      if (l.from >= 0 && age > -0.4) {
        const p = all[l.from];
        const k = Math.min(1, (age + 0.4) / 0.4);
        g.strokeStyle = `rgba(212,169,95,${0.34 * Math.exp(-Math.max(0, age) * 0.35) + 0.07})`;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(p.x * w, p.y * h);
        g.lineTo(p.x * w + (x - p.x * w) * k, p.y * h + (y - p.y * h) * k);
        g.stroke();
      }
      if (age < 0) {
        g.fillStyle = "rgba(152,160,176,.42)";
        g.beginPath();
        g.arc(x, y, 1.7, 0, Math.PI * 2);
        g.fill();
        continue;
      }
      burning++;
      const flare = 1 + 1.6 * Math.exp(-age * 3);
      const live = 0.86 + 0.14 * Math.sin(t * (1.4 + scatter(i)) + i);
      const r = 15 * flare * live;
      const glow = g.createRadialGradient(x, y, 0, x, y, r);
      glow.addColorStop(0, "rgba(255,226,160,.85)");
      glow.addColorStop(0.22, "rgba(212,169,95,.42)");
      glow.addColorStop(1, "rgba(212,169,95,0)");
      g.fillStyle = glow;
      g.fillRect(x - r, y - r, r * 2, r * 2);
      // It hands its light on, once.
      if (age > 0.28) {
        for (const [j, o] of all.entries()) {
          if (o.at < Infinity || Math.hypot(o.x - l.x, (o.y - l.y) * ratio) > NEAR * Math.max(1, 520 / w)) continue;
          o.at = t + 0.35 + scatter(i * 31 + j) * 0.7;
          o.from = i;
        }
      }
    }
    if (burning === all.length && burning > 0 && !told.current) {
      told.current = true;
      setFull(true);
    }
  });

  const light = (x: number, y: number) => {
    let best = -1;
    let d = 1;
    lamps.current.forEach((l, i) => {
      const q = Math.hypot(l.x - x, l.y - y);
      if (q < d && l.at === Infinity) [best, d] = [i, q];
    });
    if (best < 0) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) for (const l of lamps.current) l.at = 0;
    else lamps.current[best].at = clock.current;
    redraw();
  };
  const again = () => {
    for (const l of lamps.current) [l.at, l.from] = [Infinity, -1];
    told.current = false;
    setFull(false);
    redraw();
  };
  return (
    <div className="kd">
      <canvas
        ref={ref}
        aria-hidden
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          light((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
        }}
      />
      <button type="button" onClick={() => (full ? again() : light(0.5, 0.5))}>
        {full ? c.again : c.hint}
      </button>
    </div>
  );
}
