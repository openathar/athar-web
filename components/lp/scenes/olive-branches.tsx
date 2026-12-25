"use client";

import { useRef } from "react";
import { scatter, useCanvas, type Frame } from "./use-canvas";

/**
 * Two olive branches that grow towards each other while the page is scrolled. Light runs through both from the stem to
 * the tip; where the tips touch it leaps across, and the blossoms around that place open. Then it begins again.
 * Drawn in a space 1000 wide with its middle at (0, 0); on a phone the picture is closer and the stems leave the frame.
 */
type Twig = { x: number; y: number; a: number; r: number; parent: number; /** Way of the light from the stem, 0–1. */ way: number };
type Leaf = { on: number; a: number; size: number; kind: number; front: boolean; seed: number };
type Bud = { on: number; size: number; seed: number; dx: number; dy: number };
type Branch = { twigs: Twig[]; leaves: Leaf[]; buds: Bud[]; olives: Bud[] };

const STEP = 11;
/** Seconds for the light to run to the tip, to be seen there, and to rest. */
const RUN = 3.2;
const ROUND = 8.5;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};

function growBranch(flip: 1 | -1, seed: number): Branch {
  let n = seed;
  const rnd = () => scatter(n++);
  const spread = (a: number, b: number) => a + (b - a) * rnd();
  const twigs: Twig[] = [];
  const ends: number[] = [];
  const grow = (from: number, x: number, y: number, a: number, steps: number, r: number, bend: number, main: boolean) => {
    let at = from;
    for (let i = 0; i < steps; i++) {
      const f = i / steps;
      a += bend / steps + (rnd() - 0.5) * 0.09;
      x += Math.cos(a) * STEP * flip;
      y += Math.sin(a) * STEP;
      twigs.push({ x, y, a: flip === 1 ? a : Math.PI - a, r: Math.max(0.9, r * (1 - f * 0.82)), parent: at, way: 0 });
      at = twigs.length - 1;
      if (main && i > 7 && i < steps - 7 && i % 5 === 2) {
        const side = Math.floor(i / 5) % 2 ? 1 : -1;
        grow(at, x, y, a + side * spread(0.5, 0.85), Math.round(steps * spread(0.24, 0.42) * (1.2 - f)), r * (1 - f * 0.7) * 0.55, -side * spread(0.2, 0.75), false);
      }
    }
    ends.push(at);
    return at;
  };
  const tip = flip === 1 ? grow(-1, 0, 0, -0.5, 49, 7, 0.86, true) : grow(-1, 0, 0, 0.42, 49, 7, -0.8, true);
  // The tips meet in the middle.
  const [mx, my] = [-9 * flip - twigs[tip].x, 3 * flip - twigs[tip].y];
  for (const t of twigs) {
    t.x += mx;
    t.y += my;
  }
  const steps: number[] = [];
  for (const t of twigs) steps.push(t.parent < 0 ? 1 : steps[t.parent] + 1);
  const far = Math.max(...steps);
  twigs.forEach((t, i) => (t.way = steps[i] / far));

  const leaves: Leaf[] = [];
  const buds: Bud[] = [];
  const olives: Bud[] = [];
  twigs.forEach((t, i) => {
    if (t.way < 0.17 || (t.r > 4.4 && i % 3)) return;
    if (i % 2 === 0 || rnd() < 0.4) {
      for (const side of [-1, 1]) {
        if (rnd() < 0.12) continue;
        const roll = rnd();
        leaves.push({ on: i, a: t.a + side * spread(0.38, 1.0), size: spread(36, 58) * (1 - t.way * 0.18), kind: roll < 0.34 ? 0 : roll < 0.82 ? 1 : 2, front: rnd() < 0.55, seed: rnd() });
      }
    }
    if (rnd() < 0.075 && t.way > 0.25) olives.push({ on: i, size: spread(8, 11.5), seed: rnd(), dx: spread(-3, 3), dy: spread(9, 14) });
    // Blossoms sit near the tips, most of them where the two branches meet.
    if (t.way > 0.22 && rnd() < 0.05 + 0.5 * Math.max(0, t.way - 0.62)) buds.push({ on: i, size: spread(8, 14), seed: rnd(), dx: spread(-13, 13), dy: spread(-13, 13) });
  });
  for (const e of ends) leaves.push({ on: e, a: twigs[e].a, size: spread(38, 50), kind: 1, front: true, seed: rnd() });
  return { twigs, leaves, buds, olives };
}

/* ---------- What is drawn once and then only placed ---------- */

type Art = { leaves: HTMLCanvasElement[]; lit: HTMLCanvasElement; bud: HTMLCanvasElement; olive: HTMLCanvasElement; glow: HTMLCanvasElement; green: HTMLCanvasElement };

function sheet(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  [c.width, c.height] = [w, h];
  paint(c.getContext("2d")!);
  return c;
}
/** An olive leaf from (0, 20) to (160, 20): narrow, with a light middle rib. Kept near its size on the page. */
const LEAF = 0.65;
const leafShape = (g: CanvasRenderingContext2D) => {
  g.beginPath();
  g.moveTo(2, 20);
  g.bezierCurveTo(40, 0, 104, 1, 158, 20);
  g.bezierCurveTo(104, 38, 40, 39, 2, 20);
};
const leaf = (dark: string, mid: string, light: string) =>
  sheet(160 * LEAF, 40 * LEAF, (g) => {
    g.scale(LEAF, LEAF);
    leafShape(g);
    const along = g.createLinearGradient(0, 0, 160, 0);
    along.addColorStop(0, dark);
    along.addColorStop(0.55, mid);
    along.addColorStop(1, light);
    g.fillStyle = along;
    g.fill();
    // The upper half catches the light.
    g.save();
    g.clip();
    const across = g.createLinearGradient(0, 3, 0, 38);
    across.addColorStop(0, "rgba(235,255,246,.42)");
    across.addColorStop(0.48, "rgba(235,255,246,.06)");
    across.addColorStop(0.52, "rgba(3,16,14,.34)");
    across.addColorStop(1, "rgba(3,16,14,.05)");
    g.fillStyle = across;
    g.fillRect(0, 0, 160, 40);
    g.restore();
    g.strokeStyle = "rgba(236,255,244,.5)";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(4, 20);
    g.lineTo(150, 20);
    g.stroke();
  });
const halo = (rgb: string) =>
  sheet(128, 128, (g) => {
    const f = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    f.addColorStop(0, `rgba(${rgb},1)`);
    f.addColorStop(0.18, `rgba(${rgb},.5)`);
    f.addColorStop(0.5, `rgba(${rgb},.12)`);
    f.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = f;
    g.fillRect(0, 0, 128, 128);
  });
const makeArt = (): Art => ({
  leaves: [leaf("#0f3a31", "#1d6650", "#2f8a68"), leaf("#15503f", "#35a077", "#7ff0b6"), leaf("#4f7d70", "#a5d8c3", "#e6fff3")],
  lit: sheet(160 * LEAF, 40 * LEAF, (g) => {
    g.scale(LEAF, LEAF);
    leafShape(g);
    g.fillStyle = "#ffe2a0";
    g.fill();
  }),
  bud: sheet(96, 96, (g) => {
    g.translate(48, 48);
    for (let i = 0; i < 5; i++) {
      g.rotate((Math.PI * 2) / 5);
      const p = g.createRadialGradient(0, -8, 2, 0, -24, 26);
      p.addColorStop(0, "#8ff0c4");
      p.addColorStop(1, "#f4fffa");
      g.fillStyle = p;
      g.beginPath();
      g.moveTo(0, -2);
      g.bezierCurveTo(-24, -14, -18, -44, 0, -40);
      g.bezierCurveTo(18, -44, 24, -14, 0, -2);
      g.fill();
    }
    g.fillStyle = "#f0c46c";
    g.beginPath();
    g.arc(0, 0, 8, 0, 7);
    g.fill();
  }),
  olive: sheet(64, 80, (g) => {
    const f = g.createRadialGradient(24, 26, 3, 32, 42, 38);
    f.addColorStop(0, "#f7e3a8");
    f.addColorStop(0.35, "#b9a04c");
    f.addColorStop(1, "#4d4a22");
    g.fillStyle = f;
    g.beginPath();
    g.ellipse(32, 42, 24, 33, 0.12, 0, 7);
    g.fill();
  }),
  glow: halo("255,206,120"),
  green: halo("120,240,182"),
});

let made: { art: Art; both: Branch[] } | undefined;

function paint(f: Frame, grown: number, time: number) {
  const { g, w, h, still } = f;
  made ??= { art: makeArt(), both: [growBranch(1, 23), growBranch(-1, 811)] };
  const { art, both } = made;
  const k = Math.max(w / 1000, h / 430);
  g.save();
  g.translate(w / 2, h / 2 + 8 * k);
  g.scale(k, k);
  g.lineCap = "round";
  g.imageSmoothingQuality = "high";

  const open = ease((grown - 0.86) / 0.14);
  const round = still ? RUN + 0.5 : time % ROUND;
  const run = open > 0.99 ? round / RUN : -1;
  /** Seconds since the lights met; before that, negative. */
  const met = open > 0.99 ? round - RUN : -1;
  const spark = met >= 0 ? Math.exp(-met * 0.9) : 0;

  g.globalCompositeOperation = "lighter";
  g.globalAlpha = 0.14 + 0.5 * spark;
  const wide = 210 + 130 * spark;
  g.drawImage(art.green, -wide, -wide * 0.6, wide * 2, wide * 1.2);
  g.globalCompositeOperation = "source-over";
  g.globalAlpha = 1;

  for (const [b, { twigs, leaves, buds, olives }] of both.entries()) {
    const side = b ? -1 : 1;
    const born = (way: number) => ease((grown * 1.18 - way) / 0.16);
    // The wind bends a twig the more, the farther it is from the stem.
    const at = twigs.map((t) => {
      const free = t.way * t.way;
      const gust = Math.sin(time * 0.9 + t.way * 2.6 + b * 1.4) + 0.5 * Math.sin(time * 1.7 + t.way * 5 + b);
      // At the meeting point both are calm, so the tips stay together.
      const calm = 0.35 + 0.65 * Math.min(1, Math.hypot(t.x, t.y) / 170);
      return still ? [t.x, t.y] : [t.x + gust * 1.5 * free * calm, t.y + gust * 6.5 * free * calm];
    });
    /** How strongly the running light stands at this place. */
    const shine = (way: number) => (run < 0 ? 0 : (run <= 1.12 ? Math.exp(-(((way - run) / 0.075) ** 2)) + 0.35 * (way < run ? Math.exp((way - run) * 5) : 0) : 0) + spark * Math.max(0, way - 0.45) * 0.9);

    const drawLeaves = (front: boolean) => {
      for (const l of leaves) {
        if (l.front !== front) continue;
        const t = twigs[l.on];
        const s = born(t.way + 0.03 + l.seed * 0.04);
        if (s <= 0.01) continue;
        const [x, y] = at[l.on];
        const flutter = still ? 0 : Math.sin(time * (1.1 + l.seed) + l.seed * 40) * 0.085 + Math.sin(time * 0.9 + t.way * 2.6) * 0.05;
        const size = l.size * s;
        g.save();
        g.translate(x, y);
        g.rotate(l.a + flutter + (1 - s) * 0.9 * side);
        const tall = size * 0.25 * (0.72 + 0.28 * Math.sin(l.seed * 9 + (still ? 0 : time * 0.6)));
        g.globalAlpha = front ? 1 : 0.62;
        g.drawImage(art.leaves[l.kind], 0, -tall / 2, size, tall);
        const lit = shine(t.way) * (front ? 0.85 : 0.5);
        if (lit > 0.02) {
          g.globalAlpha = Math.min(0.9, lit);
          g.globalCompositeOperation = "lighter";
          g.drawImage(art.lit, 0, -tall / 2, size, tall);
          g.globalCompositeOperation = "source-over";
        }
        g.restore();
      }
    };
    const drawWood = (width: number, colour: (t: Twig) => string | null) => {
      for (const [i, t] of twigs.entries()) {
        const s = born(t.way);
        if (s <= 0) continue;
        const c = colour(t);
        if (!c) continue;
        const [x0, y0] = t.parent < 0 ? [at[i][0] - Math.cos(t.a) * STEP, at[i][1] - Math.sin(t.a) * STEP] : at[t.parent];
        g.strokeStyle = c;
        g.lineWidth = Math.max(0.6, t.r * 2 * width * (0.4 + 0.6 * s));
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x0 + (at[i][0] - x0) * s, y0 + (at[i][1] - y0) * s);
        g.stroke();
      }
    };

    drawLeaves(false);
    drawWood(1, () => "#0d2b26");
    g.save();
    g.translate(0, -0.9);
    drawWood(0.62, (t) => (t.r > 3 ? "#35705d" : "#4c8a76"));
    g.translate(0, -0.9);
    drawWood(0.2, () => "rgba(190,240,215,.55)");
    g.restore();
    g.globalCompositeOperation = "lighter";
    drawWood(0.55, (t) => {
      const l = shine(t.way);
      return l > 0.03 ? `rgba(255,214,130,${Math.min(1, l).toFixed(3)})` : null;
    });
    g.globalCompositeOperation = "source-over";
    drawLeaves(true);

    for (const o of olives) {
      const s = born(twigs[o.on].way + 0.1);
      if (s <= 0) continue;
      const [x, y] = at[o.on];
      const swing = still ? 0 : Math.sin(time * 1.3 + o.seed * 20) * 1.4;
      g.drawImage(art.olive, x + o.dx + swing - (o.size * s) / 2, y + o.dy * s - 2, o.size * s, o.size * 1.25 * s);
    }
    for (const p of buds) {
      const t = twigs[p.on];
      const near = clamp((t.way - 0.6) / 0.4);
      // They open once the light has passed for the first time.
      const s = open * ease((time > ROUND || still ? 1 : clamp((round - RUN * t.way - 0.1) / 1.2))) * (1 + 0.22 * spark * near);
      if (s <= 0.01) continue;
      const [x, y] = at[p.on];
      const size = p.size * s * 1.7;
      g.save();
      g.translate(x + p.dx, y + p.dy);
      g.rotate(p.seed * 6 + (1 - s) * 1.4);
      g.drawImage(art.bud, -size / 2, -size / 2, size, size);
      g.restore();
    }
    // The light itself, at the head of its way along the main stem.
    if (run > 0 && run < 1) {
      let head = 0;
      for (const [i, t] of twigs.entries()) if (Math.abs(t.way - run) < Math.abs(twigs[head].way - run) - (t.r > twigs[head].r ? 0 : 0.004)) head = i;
      const [x, y] = at[head];
      g.globalCompositeOperation = "lighter";
      g.drawImage(art.glow, x - 34, y - 34, 68, 68);
      g.globalCompositeOperation = "source-over";
    }
  }

  if (met >= 0) {
    g.globalCompositeOperation = "lighter";
    const r = 60 * spark + 16;
    g.globalAlpha = Math.min(1, spark * 1.2);
    g.drawImage(art.glow, -r * 1.6, -r * 1.6, r * 3.2, r * 3.2);
    for (const [i, delay] of [0, 0.35].entries()) {
      const age = (met - delay) / 2.2;
      if (age <= 0 || age >= 1) continue;
      g.globalAlpha = (1 - age) ** 2 * (i ? 0.4 : 0.75);
      g.strokeStyle = "#ffe2a0";
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(0, 0, 12 + 180 * (1 - (1 - age) ** 2.4), 0, 7);
      g.stroke();
    }
    // What leaps off: sparks that rise and drift away.
    for (let i = 0; i < 34; i++) {
      const life = 1.6 + scatter(i) * 2.6;
      const age = met / life;
      if (age >= 1) continue;
      const a = scatter(i + 60) * Math.PI * 2;
      const far = (30 + scatter(i + 90) * 170) * (1 - (1 - age) ** 2.2);
      const x = Math.cos(a) * far + Math.sin(met * 2 + i) * 5;
      const y = Math.sin(a) * far * 0.7 - 46 * age * age;
      const s = (7 + scatter(i + 30) * 11) * (1 - age);
      g.globalAlpha = 1 - age;
      g.drawImage(i % 3 ? art.glow : art.green, x - s, y - s, s * 2, s * 2);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
  }
  g.restore();
}

export function OliveBranches({ alt }: { alt: string }) {
  const grown = useRef(0);
  const clock = useRef(0);
  const { ref } = useCanvas((f) => {
    const box = ref.current!.getBoundingClientRect();
    const vh = window.innerHeight;
    const goal = f.still ? 1 : clamp((vh * 0.98 - box.top) / (box.height * 0.55 + vh * 0.42));
    // Scrolling leads; growing keeps its own pace, and what has grown stays.
    grown.current = f.still ? 1 : Math.max(grown.current, Math.min(goal, grown.current + f.dt * 0.55));
    clock.current = f.still ? 0 : grown.current > 0.998 ? clock.current + f.dt : 0;
    paint(f, grown.current, grown.current > 0.998 ? clock.current : f.t);
  });
  return (
    <div className="ob" role="img" aria-label={alt}>
      <noscript>
        <img src="/light/branches.webp" alt="" width={1200} height={564} />
      </noscript>
      <canvas ref={ref} />
    </div>
  );
}
