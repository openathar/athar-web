import { branches, girih, rings, sphere, tree, twins, GIRIH_CELL, type Form } from "~/lib/light-forms";
import type { RamadanMoment } from "~/lib/ramadan-soon";
import { LightEngine, Mode, type Group, type Target, type Zone } from "./light-engine";

/**
 * The start page's one swarm: from the lantern to the moon, down through the page as loose lights, into the
 * olive tree that grows with the chapters, from there into the picture of each chapter, and at the end into the
 * eight-fold pattern. Positions come from the page itself (`data-light` marks), so the layout stays in charge.
 *
 * Desktop: two groups. The first stays with the tree at the side, the second visits the chapters' pictures.
 * Phone: one group; the tree has its own stage before the chapters (lp.css, `.lp-grow-side`).
 *
 * `still` (reduced motion): one unmoving picture of the hero that scrolls with the page; everything below it is
 * shown by the still images.
 */

const TREE = 0;
const RINGS = 1;
const BRANCHES = 2;
const SPHERE = 3;
const TWINS = 4;
const GIRIH = 5;

/** Text the lights dim behind; Qur'an, du'a and names of Allah, where they go out. */
const DIM =
  ".lp-header, .lp-hero2-text > :not(.lp-rsoon), .lp-rsoon > div, p.lp-rsoon, .lp-facts, .lp-chap, .lp-grow-body .reveal, .lp-grow-body .lp-sub-block, .lp-grow-names, .lp-grow-hint, .lp-mymoon-facts, .lp-mymoon-label, .lp-emo-intro, .lp-fm, .lp-emo-note, .lp-appband, .lp-closing2-text, .lp-footer";
const DARK = ".lp-ayah, .lp-dua, .lp-name, .quran";

type Stop = {
  el: Element;
  /** The move here starts when `edge` of the element passes `start` × viewport height and is done at `end`. */
  start: number;
  end: number;
  edge: "top" | "middle";
  target: () => Target;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function startHomeSwarm(host: HTMLElement, page: HTMLElement, moment: RamadanMoment | null, still: boolean): (() => void) | null {
  const mark = (name: string) => page.querySelector<HTMLElement>(`[data-light="${name}"]`);
  const treeBox = mark("tree");
  const grow = page.querySelector<HTMLElement>(".lp-grow");
  const body = page.querySelector<HTMLElement>(".lp-grow-body");
  const moon = page.querySelector<HTMLElement>(".lp-hero2-moon .lp-scene");
  const pattern = mark("girih");
  const calm = page.querySelector(".lp-ayah-sec");
  const after = page.querySelector(".lp-emo-sec");
  const slots = (["rings", "branches", "sphere", "twins"] as const).map(mark);
  if (!treeBox || !grow || !body || !moon || !pattern || !calm || !after || slots.some((s) => !s)) return null;

  const phone = window.matchMedia("(max-width: 860px)");
  const small = phone.matches;
  const canvas = document.createElement("canvas");
  const count = small ? 4000 : 12000;
  const engine = LightEngine.create(canvas, count, still ? 1 : 6);
  if (!engine) return null;
  const visitors = small ? 0 : 7200; // index of the first light that visits the pictures
  const rtl = document.documentElement.dir === "rtl";
  const cols = small ? 3 : 7;

  // The forms are grown one per idle slot, so no single task blocks the page.
  const jobs: [number, number, () => Form][] = [
    [TREE, 0, () => tree(count)],
    [RINGS, visitors, () => rings(count - visitors)],
    [BRANCHES, visitors, () => branches(count - visitors)],
    [SPHERE, visitors, () => sphere(count - visitors)],
    [TWINS, visitors, () => twins(count - visitors)],
    [GIRIH, 0, () => girih(count, cols, 3)],
  ];
  let timer = 0;
  const work = () => {
    const [slot, first, make] = jobs.shift()!;
    engine.setForm(slot, make(), first);
    timer = window.setTimeout(jobs.length ? work : begin, 30);
  };

  let width = 1;
  let height = 1;
  let top = 0;
  const hero = page.querySelector(".lp-hero2")!;
  const measure = () => {
    if (still) canvas.style.height = `${hero.getBoundingClientRect().bottom - page.getBoundingClientRect().top}px`;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    engine.resize(width, height, Math.min(window.devicePixelRatio || 1, 1.75));
  };

  /* ---------- Where the lights are ---------- */

  const eid = moment?.state === "eid";
  const near = moment?.state === "soon" ? 1 - moment.daysUntil / 60 : 1;
  const season =
    moment === null ? { level: 0.4, share: 0.16 } : moment.state === "soon" ? { level: 0.62 + 0.38 * near, share: 0.3 + 0.55 * near } : { level: 1, share: 0.95 };
  const lantern = moment !== null && !eid;
  const river: Target = { mode: Mode.River, x: 0, y: 0, scale: 1, ...season };
  const released: Target = { mode: Mode.Sky, x: 0, y: 0, scale: 1, level: 1, share: small ? 0.32 : 0.3 };
  const sky: Target = { mode: Mode.Sky, x: 0, y: 0, scale: 1, level: 0.5, share: 0.045 };

  const treeAt = (): Target => {
    const box = treeBox.getBoundingClientRect();
    const text = body.getBoundingClientRect();
    // Beside the text the crown may use the margin of the page, too.
    const room = small ? width : (rtl ? width - text.right : text.left) - 12;
    const scale = Math.min(box.height, room / 0.98, 820);
    const x = small ? box.left + box.width / 2 : rtl ? width - Math.min(room - scale * 0.48, room / 2 + 40) : Math.min(room - scale * 0.48, room / 2 + 40);
    return { mode: Mode.Tree, form: TREE, x, y: box.top + (box.height - scale) / 2 + scale * 0.79, scale, turn: 0.12 * Math.sin(time * 0.07) + turnBy, level: small ? 1 : clamp(scale / 560, 0.6, 1.25), share: 1 };
  };
  const slotAt = (el: HTMLElement, form: number, level: number, turn: () => number) => (): Target => {
    const r = el.getBoundingClientRect();
    // From far outside they enter at the edge of the screen instead of racing across it.
    const y = clamp(r.top + r.height / 2, -0.6 * height, 1.6 * height);
    return { mode: Mode.Form, form, x: r.left + r.width / 2, y, scale: r.width, turn: turn(), level, share: 1 };
  };
  const girihAt = (): Target => {
    const r = pattern.getBoundingClientRect();
    // Same rule as the SVG below it: preserveAspectRatio "slice".
    const scale = Math.max(r.width / (cols * GIRIH_CELL), r.height / (3 * GIRIH_CELL));
    return { mode: Mode.Form, form: GIRIH, x: r.left + r.width / 2, y: clamp(r.top + r.height / 2, -0.7 * height, 1.7 * height), scale, level: 0.8, share: 1 };
  };

  const start = eid ? released : river;
  const toSky: Stop = { el: calm, start: 0.9, end: 0.35, edge: "top", target: () => sky };
  const toTree: Stop = { el: grow, start: 0.95, end: 0.25, edge: "top", target: treeAt };
  const toGirih: Stop = { el: pattern, start: 1.0, end: 0.52, edge: "middle", target: girihAt };
  const toEnd: Stop = { el: after, start: 0.7, end: 0.2, edge: "top", target: () => sky };
  const pictures = ([
    [RINGS, 1.25, () => 0.1 * Math.sin(time * 0.1)],
    [BRANCHES, 1, () => 0.16 * Math.sin(time * 0.12)],
    [SPHERE, 1, () => time * 0.05],
    [TWINS, 1.5, () => 0.1 * Math.sin(time * 0.09)],
  ] as const).map(([form, level, turn], i): Stop => ({ el: slots[i]!, start: 1.12, end: 0.62, edge: "middle", target: slotAt(slots[i]!, form, level, turn) }));
  const first: Stop = { el: calm, start: 0, end: 0, edge: "top", target: () => start };
  const routes = small ? [[first, toSky, toTree, ...pictures, toGirih, toEnd]] : [[first, toSky, toTree, toGirih, toEnd], [first, toSky, toTree, ...pictures, toGirih, toEnd]];
  const place = routes.map(() => -1);

  /** Position along a route: 2.4 = 40 % of the way from stop 2 to stop 3. */
  const along = (stops: Stop[]) => {
    for (let i = stops.length - 1; i > 0; i--) {
      const s = stops[i];
      const r = s.el.getBoundingClientRect();
      const at = (s.edge === "top" ? r.top : r.top + r.height / 2) / height;
      const t = clamp((s.start - at) / (s.start - s.end));
      if (t > 0) return i - 1 + t;
    }
    return 0;
  };

  /** How far the tree has grown, 0–6.5: each chapter grows its own part while it comes in. */
  const chapters = [...body.children];
  const grown = () => {
    if (small) {
      const r = grow.querySelector(".lp-grow-side")!.getBoundingClientRect();
      return 5.4 * clamp((0.35 * height - r.top) / Math.max(1, r.height - 0.95 * height));
    }
    let g = 0;
    for (const c of chapters) g += clamp((0.7 * height - c.getBoundingClientRect().top) / (0.8 * height)) * 1.08;
    return g;
  };

  /* ---------- Quiet zones ---------- */

  let dim: Element[] = [];
  let dark: Element[] = [];
  const findText = () => {
    dim = [...page.querySelectorAll(DIM)];
    dark = [...page.querySelectorAll(DARK)];
  };
  const quiet = (): Zone[] => {
    const zones: Zone[] = [];
    for (const [els, keep, pad, feather] of [[dark, 0, 18, 46], [dim, 0.14, 2, 26]] as const) {
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.bottom - top < -60 || r.top - top > height + 60) continue;
        zones.push({ x: r.left - pad, y: r.top - pad - top, w: r.width + pad * 2, h: r.height + pad * 2, keep, feather });
      }
    }
    return zones;
  };

  /* ---------- Frames ---------- */

  const pointer = { x: 0, y: 0, strength: 0 };
  let pointerOn = 0;
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointerOn = 1;
  };
  const onLeave = () => {
    pointerOn = 0;
  };

  let raf = 0;
  let last = 0;
  let lastScroll = -1;
  let busyUntil = 0;
  let time = 40;
  let turnBy = 0;
  let growth = 0;
  let intro = 0;
  let round = 0;

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const scroll = window.scrollY;
    if (scroll !== lastScroll) busyUntil = now + 1200;
    // Nothing but slow breathing: half the frames are enough.
    if (now > busyUntil && now - last < 28) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    intro = Math.min(1, intro + dt / 2.4);
    pointer.strength += (pointerOn - pointer.strength) * Math.min(1, dt * 3);
    if (round++ % 90 === 0) findText();

    // The scroll position leads; the lights follow in their own time.
    const want = grown();
    const step = want - growth;
    growth = Math.abs(step) > 5 ? want : growth + clamp(step, -2.4 * dt, 1.15 * dt);
    turnBy += (clamp((scroll - lastScroll) * 0.0009, -0.06, 0.06) * (lastScroll < 0 ? 0 : 1) - turnBy * 0.8) * Math.min(1, dt * 2);
    lastScroll = scroll;

    const groups: Group[] = routes.map((stops, i) => {
      const goal = along(stops);
      if (place[i] < 0) place[i] = goal;
      // After a jump (a link to a chapter) only the last leg is shown.
      if (Math.abs(goal - place[i]) > 1) place[i] = goal - Math.sign(goal - place[i]);
      place[i] += (goal - place[i]) * (1 - Math.exp(-dt * 3.4));
      if (Math.abs(goal - place[i]) < 0.002) place[i] = goal;
      else busyUntil = now + 300;
      const leg = Math.min(stops.length - 2, Math.floor(place[i]));
      const mix = place[i] - leg;
      const from = stops[leg].target();
      const to = stops[leg + 1].target();
      return {
        first: i === 0 ? 0 : visitors,
        count: i === 0 && !small ? visitors : count - (i === 0 ? 0 : visitors),
        from: { ...from, level: from.level * intro },
        to: { ...to, level: to.level * intro },
        mix,
      };
    });

    paint(groups, scroll);
  };

  const paint = (groups: Group[], scroll: number) => {
    const m = moon.getBoundingClientRect();
    // Looked up every time: the 3D moon replaces its placeholder once three.js has loaded.
    const disc = (moon.querySelector(".lp-moon")?.getBoundingClientRect().height || m.width * 0.88) / 2;
    const lamp = page.querySelector(".lp-lantern")?.getBoundingClientRect();
    engine.draw({
      time,
      groups,
      zones: quiet(),
      grow: growth,
      // The moon fills 82 % of its canvas (moon-stage.tsx: radius 1.5, distance 6.1, 34°); the lights pass just outside.
      river: {
        lx: lamp ? lamp.left + lamp.width * 0.5 : m.left,
        ly: (lamp ? lamp.top + lamp.height * 0.56 : m.bottom) - top,
        mx: m.left + m.width / 2,
        my: m.top + disc - top,
        r: disc * 0.823 * 1.05,
        lantern: lantern && !!lamp,
      },
      scroll,
      rise: eid ? 1 : 0,
      pointer,
      dot: small ? 0.72 : 0.86,
      kindle: 0,
    });
  };

  const paintStill = () => {
    measure();
    top = canvas.getBoundingClientRect().top;
    findText();
    paint([{ first: 0, count, from: start, to: start, mix: 0 }], 0);
  };
  const sizes = new ResizeObserver(still ? paintStill : measure);
  const stop = () => {
    // dispose() loses the context itself; by then another swarm may be running.
    canvas.removeEventListener("webglcontextlost", stop);
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    sizes.disconnect();
    window.removeEventListener("pointermove", onPointer);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    page.removeAttribute("data-swarm");
    host.classList.remove("is-still");
    canvas.remove();
    engine.dispose();
  };
  const begin = () => {
    page.setAttribute("data-swarm", "on"); // hides the still images (light.css)
    raf = requestAnimationFrame(frame);
  };
  canvas.addEventListener("webglcontextlost", stop);
  host.append(canvas);
  if (still) {
    host.classList.add("is-still");
    page.setAttribute("data-swarm", "still");
    sizes.observe(page); // every change of the layout, the countdown card appearing, too
    return stop;
  }
  measure();
  sizes.observe(canvas);
  window.addEventListener("pointermove", onPointer, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  work();
  return stop;
}
