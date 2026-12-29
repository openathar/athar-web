import { moonPhaseAt } from "@openathar/athan-core-ts";
import { STAGE, type Motion } from "~/lib/emotion-map";
import { GIRIH_CELL } from "~/lib/light-forms";
import { FLAME_Y, HOOK_Y } from "~/lib/light-lantern";
import type { RamadanMoment } from "~/lib/ramadan-soon";
import { visitorNow } from "~/lib/visitor-now";
import type { Backdrop } from "./backdrop-pass";
import { FEEL, REST, type Feel } from "./feeling-motion";
import { Slot, type FormsReply, type FormsRequest } from "./forms-slots";
import { GROUND, Grove, Together } from "./grove";
import type { Lamp } from "./lantern-pass";
import { ROUND, STANDING, numberLights } from "~/lib/lantern-number";
import { LightEngine, Mode, type Group, type Scene, type Target, type Zone } from "./light-engine";

/**
 * The start page's one swarm. When the page opens it gathers to the Ramadan lantern; brass and glass close around
 * it, the flame is lit, and out of it the lights go on: around the moon, down through the page, onto the stage where
 * the olive tree grows under tonight's moon (tree-pass.ts gives it wood and blossoms), into the picture of each
 * chapter, between the two trees of "Take part" (grove.ts), into the eight-fold pattern, and at last into the tree at
 * the waterline, where every feeling is one light. The page closes with a grove under the same moon.
 * Positions come from the page itself (`data-light` marks), so the layout stays in charge.
 *
 * Desktop: two groups. From the stage the tree moves to the side of the chapters and the first group stays with it;
 * the second visits the chapters' pictures. Phone: one group; the tree stays on its stage.
 *
 * `still` (reduced motion): one unmoving picture of the hero that scrolls with the page; everything below it is
 * shown by the still images.
 */

/** Text the lights dim behind; Qur'an, du'a and names of Allah, where they go out. */
const DIM =
  ".lp-header, .lp-hero2-text > *, .lp-facts, .lp-chap, .lp-grow-body .reveal, .lp-grow-body .lp-sub-block, .lp-grow-names, .lp-birth-text, .fl-head, .fl-panel, .fl-find, .fl-foot, .lp-appband, .lp-closing2-text, .lp-footer";
/** The names standing in the tree. */
const NAMES = ".fl-name:not(.is-back)";
const DARK = ".lp-ayah, .dd, .lp-name, .quran:not(.fl-ar)";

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
  const birth = mark("birth");
  const body = page.querySelector<HTMLElement>(".lp-grow-body");
  const moon = page.querySelector<HTMLElement>(".lp-hero2-moon .lp-scene");
  const pattern = mark("girih");
  const calm = page.querySelector(".lp-ayah-sec");
  const lake = mark("water");
  const lampBox = mark("lamp");
  const after = page.querySelector(".fl-foot");
  const slots = (["rings", "sphere", "twins"] as const).map(mark);
  const closing = mark("grove");
  if (!treeBox || !birth || !grow || !body || !moon || !pattern || !calm || !lake || !lampBox || !after || !closing || slots.some((s) => !s)) return null;

  const phone = window.matchMedia("(max-width: 860px)");
  const small = phone.matches;
  const canvas = document.createElement("canvas");
  const count = small ? 5000 : 14000;
  const engine = LightEngine.create(canvas, count, still ? 1 : 7, true);
  if (!engine) return null;
  const visitors = small ? 0 : 8400; // index of the first light that visits the pictures
  const rtl = document.documentElement.dir === "rtl";
  const cols = small ? 3 : 7;

  // Grown in a worker; the lantern arrives first and opens the scene.
  let worker: Worker | undefined;
  let grownUp = false;
  const work = () => {
    worker = new Worker(new URL("./forms-worker.ts", import.meta.url));
    worker.onmessage = (e: MessageEvent<FormsReply>) => {
      const { slot, first, form, last, mesh } = e.data;
      engine.setForm(slot, form, first);
      if (mesh) engine.setTree(mesh, slot === Slot.Water);
      if (slot === Slot.Lamp) begin();
      if (!last) return;
      grownUp = true;
      worker?.terminate();
    };
    const request: FormsRequest = { count, visitors, small, cols };
    worker.postMessage(request);
  };

  /** Puts the number into its slot; gives its width against its height. */
  function writeDays({ value, arabic }: { value: number; arabic: boolean }, n: number): number {
    const { x, y, width: w } = numberLights(value, arabic, n);
    const form = { n, a: new Float32Array(n * 4), b: new Float32Array(n * 4) };
    for (let i = 0; i < n; i++) form.a.set([x[i], y[i]], i * 4);
    engine!.setForm(still ? 0 : Slot.Count, form);
    return w;
  }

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
    moment === null ? { level: 0.5, share: 0.24 } : moment.state === "soon" ? { level: 0.72 + 0.28 * near, share: 0.4 + 0.45 * near } : { level: 1, share: 0.9 };
  /** How strongly the lantern burns: a good flame from the first day it hangs here, full in Ramadan. */
  const burns = moment === null ? 0 : moment.state === "soon" ? 0.74 + 0.26 * near : 1;
  const lantern = moment !== null;
  /** What its sparks write: the days to Ramadan, in Ramadan the day of the fast. */
  const days = moment === null || moment.state === "eid" ? undefined : { value: moment.state === "soon" ? moment.daysUntil : moment.day, arabic: rtl };
  /** The first of the swarm write it; the others stay on their way from the lantern to the moon. */
  const writers = days ? (small ? 1200 : 2200) : 0;
  const wide = days ? writeDays(days, writers) : 0;
  const river: Target = { mode: Mode.River, x: 0, y: 0, scale: 1, ...season };
  const released: Target = { mode: Mode.Sky, x: 0, y: 0, scale: 1, level: 1, share: small ? 0.32 : 0.3 };
  const sky: Target = { mode: Mode.Sky, x: 0, y: 0, scale: 1, level: 0.5, share: 0.045 };

  /** 0 on the stage, 1 beside the chapters. */
  const aside = () => (small ? 0 : smooth(height, 0.42 * height, grow.getBoundingClientRect().top));
  const treeAt = (): Target => {
    const stage = birth.getBoundingClientRect();
    const k = aside();
    // On the stage: held in the window while the stage passes; on the phone it leaves with it.
    const scale0 = small ? Math.min(width * 1.12, height * 0.6) : Math.min(height * 0.88, width * 0.62);
    const x0 = small ? width / 2 : width * (rtl ? 0.36 : 0.64);
    const y0 = height * (small ? 0.83 : 0.82) + Math.max(0, stage.top) + (small ? Math.min(0, stage.bottom - height) : 0);
    let [x, y, scale] = [x0, y0, scale0];
    if (k > 0) {
      const box = treeBox.getBoundingClientRect();
      const text = body.getBoundingClientRect();
      const held = treeBox.parentElement!.getBoundingClientRect().top;
      // Beside the text the crown may use the margin of the page, too.
      const room = (rtl ? width - text.right : text.left) - 12;
      const scale1 = Math.min(box.height, room / 0.98, 820);
      const in1 = Math.min(room - scale1 * 0.48, room / 2 + 40);
      const y1 = box.top - Math.max(0, held) + (box.height - scale1) / 2 + scale1 * 0.79;
      x += ((rtl ? width - in1 : in1) - x) * k;
      y += (y1 - y) * k;
      scale += (scale1 - scale) * k;
    }
    return { mode: Mode.Tree, form: Slot.Tree, x, y, scale, turn: 0.12 * Math.sin(time * 0.07) + turnBy, level: clamp(scale / 560, 0.6, 1.25), share: 1 };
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
    return { mode: Mode.Form, form: Slot.Girih, x: r.left + r.width / 2, y: clamp(r.top + r.height / 2, -0.7 * height, 1.7 * height), scale, level: 0.8, share: 1 };
  };

  const start = eid ? released : river;

  /* ---------- The lantern ---------- */

  /** Seconds since the lights began to gather. */
  let opening = still || window.scrollY > window.innerHeight * 0.6 || !lantern ? 60 : 0;
  // A heavy pendulum: swing across, swing toward the viewer, twist of the chain.
  const swing = { side: 0.1, sideV: 0, near: 0, nearV: 0, twist: 0.5, twistV: 0 };
  const turn = new Float32Array(9);
  let lamp: Lamp | undefined;
  const smooth = (a: number, b: number, v: number) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const hangLamp = (dt: number) => {
    if (!lantern) return;
    const w = 1.75; // slow, as a heavy body on a long chain
    for (let k = 0; k < 2; k++) {
      const h = dt / 2;
      swing.sideV += (-w * w * swing.side - 0.2 * swing.sideV + 0.016 * Math.sin(time * 0.43) + 0.012 * Math.sin(time * 1.13)) * h;
      swing.side += swing.sideV * h;
      swing.nearV += (-w * w * swing.near - 0.24 * swing.nearV + 0.01 * Math.sin(time * 0.31 + 2)) * h;
      swing.near += swing.nearV * h;
      swing.twistV += (-0.5 * swing.twist - 0.22 * swing.twistV + 0.055 * Math.sin(time * 0.19)) * h;
      swing.twist += swing.twistV * h;
    }
    const box = lampBox.getBoundingClientRect();
    if (box.width === 0) return;
    const scale = box.width / 0.82;
    const y = box.top - top + (HOOK_Y - FLAME_Y) * scale;
    const [cz, sz] = [Math.cos(swing.side), Math.sin(swing.side)];
    const [cx, sx] = [Math.cos(swing.near + 0.05), Math.sin(swing.near + 0.05)];
    const [cy, sy] = [Math.cos(swing.twist + 0.2), Math.sin(swing.twist + 0.2)];
    // Rz · Rx · Ry, column by column.
    turn.set([cz * cy - sz * sx * sy, sz * cy + cz * sx * sy, -cx * sy, -sz * cx, cz * cx, sx, cz * sy + sz * sx * cy, sz * sy - cz * sx * cy, cx * cy]);
    const flicker = opening < 5 ? (Math.sin(opening * 47) > 0.2 || opening > 4.4 ? 1 : 0.25) : 1;
    lamp = {
      x: box.left + box.width / 2,
      y,
      scale,
      pivot: Math.max(HOOK_Y - FLAME_Y + 0.1, (y - page.getBoundingClientRect().top + top) / scale),
      turn,
      solid: smooth(2.0, 4.0, opening),
      lit: burns * (0.05 * smooth(2.4, 3.6, opening) + 0.95 * smooth(3.7, 4.9, opening) * flicker) * (1 + 0.035 * Math.sin(time * 7.3) * Math.sin(time * 3.1)),
    };
  };
  /** The thrown pattern reaches down the page, but is gone before the verse. */
  const thrown = (scroll: number): Backdrop | undefined => {
    const level = (0.62 + 0.38 * near) * (1 - smooth(0.35, 1.05, scroll / height));
    if (!lamp || level <= 0 || opening < 3.7) return undefined;
    const at = countAt();
    const calm: [number, number, number, number] | undefined = at && [(at.x - lamp.x) / lamp.scale, (lamp.y - at.y) / lamp.scale, ((wide / 2 + 0.35) * at.scale) / lamp.scale, smooth(1, 4, writing() % ROUND) * (1 - smooth(14.5, 18, writing() % ROUND))];
    return { lamp: { calm, at: lamp, open: clamp((opening - 3.9) / 3.2), level, moon: moonAt } };
  };
  /** Seconds since the writing sparks set out: once the brass has closed. After half an hour back to the same moment of an early round. */
  const writing = () => {
    const t = Math.max(0, opening - 4.4);
    return still ? STANDING : t < 1800 ? t : ROUND + (t % ROUND);
  };
  /** The number stands under the moon, beside the foot of the lantern: there the page is free on every screen. */
  const countAt = (): Target | undefined => {
    if (!days || !moonAt || !lamp) return undefined;
    const side = Math.sign(moonAt.x - lamp.x) || 1;
    const room = (side > 0 ? width - lamp.x : lamp.x) - lamp.scale * 0.5 - 16;
    const size = Math.min(lamp.scale * (small ? 0.56 : 0.6), room / wide);
    const x = lamp.x + (lamp.scale * 0.5 + (size * wide) / 2) * side;
    return { mode: Mode.Count, form: still ? 0 : Slot.Count, x, y: moonAt.y + moonAt.r + size * 0.78, scale: size, level: 1.75, share: 1 };
  };
  let moonAt: { x: number; y: number; r: number } | undefined;
  const atLamp = (): Target => ({ mode: Mode.Lamp, form: Slot.Lamp, x: 0, y: 0, scale: 1, level: 1.05 - 0.8 * smooth(2.6, 4.2, opening), share: 1 });
  const scatter: Target = { mode: Mode.Sky, x: 0, y: 0, scale: 1, level: 0.85, share: 0.8 };

  /* ---------- The water ---------- */

  const stage = STAGE[small ? "tall" : "wide"];
  const waterAt = (): Target => {
    const r = lake.getBoundingClientRect();
    return { mode: Mode.Water, form: Slot.Water, x: r.left + r.width / 2, y: clamp(r.top + (stage.up + 0.03) * r.width, -1.6 * height, 2.6 * height), scale: r.width, level: 1.15, share: 1 };
  };
  const feeling: NonNullable<Scene["feeling"]> = { feel: { ...REST }, phase: 0, at: [0, 0], to: [0, 0], centre: [0, 0.02], chosen: 0, thread: 0, hover: [9, 9] };
  let told = "";
  let goal: Feel = REST;
  let hasPair = false;
  const point = (v?: string): [number, number] => (v ? (v.split(",").map(Number) as [number, number]) : [9, 9]);
  /** feelings.tsx writes the choice into the stage's data attributes. */
  const listen = (dt: number) => {
    const d = lake.dataset;
    const now = `${d.motion}|${d.at}|${d.to}`;
    if (now !== told) {
      told = now;
      goal = d.motion ? FEEL[d.motion as Motion] : REST;
      if (d.at) feeling.at = point(d.at);
      hasPair = !!d.to;
      if (d.to) feeling.to = point(d.to);
      feeling.thread = 0;
    }
    feeling.hover = point(d.hover);
    const chosen = d.motion ? 1 : 0;
    const k = 1 - Math.exp(-dt * 1.5);
    for (const key of Object.keys(REST) as (keyof Feel)[]) feeling.feel[key] += (goal[key] - feeling.feel[key]) * k;
    feeling.chosen += (chosen - feeling.chosen) * (1 - Math.exp(-dt * 3));
    feeling.thread += ((hasPair ? 1 : 0) - feeling.thread) * (1 - Math.exp(-dt * 1.2));
    const c = chosen ? feeling.at : [0, 0.02];
    for (const i of [0, 1] as const) feeling.centre[i] += (c[i] - feeling.centre[i]) * (1 - Math.exp(-dt * 2.4));
    feeling.phase += dt * (0.5 + 2.1 * feeling.feel.chop);
  };
  const toSky: Stop = { el: calm, start: 0.9, end: 0.35, edge: "top", target: () => sky };
  const toTree: Stop = { el: birth, start: 0.95, end: 0.1, edge: "top", target: treeAt };
  const toGirih: Stop = { el: pattern, start: 1.0, end: 0.52, edge: "middle", target: girihAt };
  const toWater: Stop = { el: lake, start: small ? 0.95 : 1.0, end: 0.38, edge: "top", target: waterAt };
  const toEnd: Stop = { el: after, start: 0.45, end: 0, edge: "top", target: () => sky };
  const pair = slots[2]!;
  const between = (): Target => {
    const r = pair.getBoundingClientRect();
    return { mode: Mode.Bond, x: r.left + r.width / 2, y: clamp(r.top + GROUND * r.width, -0.6 * height, 1.6 * height), scale: r.width, level: 1.2, share: 1 };
  };
  const pictures = [slotAt(slots[0]!, Slot.Rings, 1.25, () => 0.1 * Math.sin(time * 0.1)), slotAt(slots[1]!, Slot.Sphere, 1, () => time * 0.05), between].map(
    (target, i): Stop => ({ el: slots[i]!, start: 1.12, end: 0.62, edge: "middle", target }),
  );
  const first: Stop = { el: calm, start: 0, end: 0, edge: "top", target: () => (opening < 6 ? atLamp() : start) };
  const routes = small
    ? [[first, toSky, toTree, ...pictures, toGirih, toWater, toEnd]]
    : [[first, toSky, toTree, toGirih, toWater, toEnd], [first, toSky, toTree, ...pictures, toGirih, toWater, toEnd]];
  const place = routes.map(() => -1);
  /** The tree's place in the first route. */
  const TREE = routes[0].indexOf(toTree);

  /** Position along a route: 2.4 = 40 % of the way from stop 2 to stop 3. */
  const along = (stops: Stop[]) => {
    if (!grownUp) return 0; // the forms are not all there yet
    for (let i = stops.length - 1; i > 0; i--) {
      const s = stops[i];
      const r = s.el.getBoundingClientRect();
      const at = (s.edge === "top" ? r.top : r.top + r.height / 2) / height;
      const t = clamp((s.start - at) / (s.start - s.end));
      if (t > 0) return i - 1 + t;
    }
    return 0;
  };

  /** The way through the stage, 0–1: first the light falls, then the tree grows out of the place where it landed. */
  const FALL = 0.12;
  /** On the desktop the grown tree stands alone for this many screens after the words have gone (lp.css, `.lp-birth`). */
  const ALONE = 0.8;
  const staged = () => {
    const r = birth.getBoundingClientRect();
    return clamp((0.12 * height - r.top) / Math.max(1, r.height - ((small ? 0 : ALONE) + 0.88) * height));
  };
  /** How far the tree has grown, 0–6.5: to the open crown on the stage; fruit and seeds come with their chapters. */
  const late = [...body.children].slice(-2);
  const grown = () => {
    let g = 4.15 * clamp((staged() - FALL) / 0.72);
    if (small) return g * 1.25;
    for (const c of late) g += clamp((0.7 * height - c.getBoundingClientRect().top) / (0.8 * height)) * 1.18;
    return g;
  };

  /* ---------- The solid tree ---------- */

  const phase = (moonPhaseAt(visitorNow()).phaseAngle * Math.PI) / 180;
  const touch = { x: 0, y: 0, age: -1 };
  const parts: [number, number, number, number] = [0, 0, 0, 0];
  let fallen = 0;
  let landed = -1;
  let treePlace: Target | undefined;
  /** `there`: how much of the first group stands in the tree. */
  const treeScene = (dt: number, there: number, pinned: boolean): Scene["tree"] => {
    if (there <= 0) {
      treePlace = undefined;
      touch.age = -1;
      return undefined;
    }
    const at = treeAt();
    treePlace = at;
    const p = staged();
    // The light falls in its own time, never faster than the eye can follow.
    fallen = growth > 0.4 ? 1 : clamp(fallen + clamp(p / FALL - fallen, -2 * dt, 0.55 * dt));
    landed = fallen < 1 ? -1 : landed < 0 && growth > 0.4 ? 9 : Math.max(0, landed) + dt;
    if (touch.age >= 0) touch.age = touch.age > 9 ? -1 : touch.age + dt;
    // The chapter being read lights its part of the tree (tree-grow.tsx).
    const focus = aside() > 0.6 ? Number(treeBox.dataset.focus ?? -1) : -1;
    for (const i of [0, 1, 2, 3] as const) parts[i] += ((focus === i ? 1 : 0) - parts[i]) * (1 - Math.exp(-dt * 2.5));
    const away = small ? 0 : aside();
    const up = smooth(FALL, 0.95, p);
    const side = rtl ? -1 : 1;
    return {
      x: at.x,
      y: at.y,
      scale: at.scale,
      turn: at.turn ?? 0,
      grow: growth,
      there: pinned ? 1 : there,
      seed: fallen,
      landed,
      moon: { x: side * (0.06 + 0.13 * up), y: -0.42 + 0.97 * up, r: small ? 0.3 : 0.335, level: (1 - away) * there, phase },
      hand: [(pointer.x - at.x) / at.scale, (at.y - pointer.y + top) / at.scale, pointer.strength],
      touch: [touch.x, touch.y, touch.age],
      parts,
    };
  };
  /* ---------- The trees that stand together ---------- */

  const together = new Together();
  const grove = new Grove();
  const groveScene = (dt: number): Pick<Scene, "grove" | "bond"> => {
    if (!grownUp) return {};
    const hand = { x: pointer.x, y: pointer.y, strength: pointer.strength };
    // The canvas may start below the top of the window.
    const box = (r: DOMRect) => ({ left: r.left, top: r.top - top, width: r.width });
    if (onScreen(pair)) {
      const r = pair.getBoundingClientRect();
      const { trees, bond } = together.frame(box(r), clamp((0.95 * height - r.top) / (0.5 * height)), dt, time, hand);
      return { grove: trees, bond };
    }
    if (!onScreen(closing) || closing.getBoundingClientRect().top > 0.8 * height) return {};
    return { grove: grove.frame(box(closing.getBoundingClientRect()), dt, time, hand, phase) };
  };
  const ways = [...body.querySelectorAll(".lp-ways--stack > li")];
  const onWay = (e: Event) => {
    const li = (e.target as Element).closest(".lp-ways--stack > li");
    if (!li || (e instanceof PointerEvent && li.contains(e.relatedTarget as Node | null))) return;
    together.show(ways.indexOf(li));
  };

  /** A tap on a tree: a ring of light runs through it, and blossoms fly. Links and buttons keep their own meaning. */
  const onClick = (e: MouseEvent) => {
    if ((e.target as Element).closest("a, button, input, select, summary")) return;
    if ((onScreen(pair) && together.tap(e.clientX, e.clientY - top)) || (onScreen(closing) && grove.tap(e.clientX, e.clientY - top))) return;
    if (!treePlace || growth < 3) return;
    const x = (e.clientX - treePlace.x) / treePlace.scale;
    const y = (treePlace.y - e.clientY) / treePlace.scale;
    if (Math.abs(x) > 0.55 || y < -0.05 || y > 0.86) return;
    Object.assign(touch, { x, y, age: 0 });
  };

  /* ---------- Quiet zones ---------- */

  const onScreen = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < height;
  };
  let dim: Element[] = [];
  let dark: Element[] = [];
  let names: Element[] = [];
  const findText = () => {
    dim = [...page.querySelectorAll(DIM)];
    dark = [...page.querySelectorAll(DARK)];
  };
  const quiet = (): Zone[] => {
    const zones: Zone[] = [];
    for (const [els, keep, pad, feather] of [[dark, 0, 18, 46], [dim, 0.14, 2, 42], [names, 0.05, 1, 9]] as const) {
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.bottom - top < -60 || r.top - top > height + 60) continue;
        zones.push({ x: r.left - pad, y: r.top - pad - top, w: r.width + pad * 2, h: r.height + pad * 2, keep, feather, behind: keep === 0 ? 0 : els === names ? 1 : el.closest(".fl") ? 0.62 : 0.2 });
      }
    }
    return zones;
  };

  /* ---------- Frames ---------- */

  const pointer = { x: 0, y: 0, strength: 0 };
  let pointerOn = 0;
  let lastPointer: { x: number; y: number; at: number } | null = null;
  /** Pointer or finger passing the lantern pushes it. */
  const nudge = (e: PointerEvent) => {
    const before = lastPointer;
    lastPointer = { x: e.clientX, y: e.clientY, at: e.timeStamp };
    if (!lamp || !before || e.timeStamp - before.at > 120) return;
    const reach = lamp.scale * 0.75;
    const near = Math.exp(-(((e.clientX - lamp.x) / reach) ** 2) - ((e.clientY - lamp.y) / (reach * 1.5)) ** 2);
    if (near < 0.05) return;
    const dx = clamp(e.clientX - before.x, -40, 40);
    const dy = clamp(e.clientY - before.y, -40, 40);
    swing.sideV = clamp(swing.sideV + dx * 0.0013 * near, -0.36, 0.36);
    swing.nearV = clamp(swing.nearV - dy * 0.0009 * near, -0.24, 0.24);
    swing.twistV += dx * 0.0035 * near * Math.sign(lamp.y - e.clientY || 1);
    busyUntil = performance.now() + 6000;
  };
  /** A tap pushes it away from the finger. */
  const tap = (e: PointerEvent) => {
    lastPointer = null;
    if (!lamp || Math.abs(e.clientX - lamp.x) > lamp.scale * 0.5 || Math.abs(e.clientY - lamp.y) > lamp.scale) return;
    swing.sideV = clamp(swing.sideV + Math.sign(lamp.x - e.clientX || 1) * 0.16, -0.36, 0.36);
    swing.twistV += 0.25 * Math.sign(lamp.x - e.clientX || 1);
    busyUntil = performance.now() + 6000;
  };
  const onPointer = (e: PointerEvent) => {
    nudge(e);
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
    opening += dt;
    if (opening < 9) busyUntil = now + 100;
    if (lastScroll >= 0) swing.nearV += clamp((scroll - lastScroll) * 0.00022, -0.02, 0.02);
    hangLamp(dt);
    listen(dt);
    names = onScreen(lake) ? [...lake.querySelectorAll(NAMES)] : [];

    // The scroll position leads; the lights follow in their own time.
    const want = fallen < 1 && place[0] < TREE + 0.5 ? 0 : grown();
    const step = want - growth;
    growth = Math.abs(step) > 5 || place[0] > TREE + 0.5 ? want : growth + clamp(step, -2.4 * dt, 1.15 * dt);
    turnBy += (clamp((scroll - lastScroll) * 0.0009, -0.06, 0.06) * (lastScroll < 0 ? 0 : 1) - turnBy * 0.8) * Math.min(1, dt * 2);
    lastScroll = scroll;

    const groups: Group[] = routes.flatMap((stops, i) => {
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
      const show = (t: Target): Target => ({ ...t, level: t.level * intro });
      const part = { first: i === 0 ? 0 : visitors, count: i === 0 && !small ? visitors : count - (i === 0 ? 0 : visitors) };
      // The first of the first group write the number while they are on the hero.
      const number = i === 0 && from === river ? countAt() : undefined;
      const rest = number ? { first: writers, count: part.count - writers } : part;
      // The opening: gather to the lantern, then leave it.
      if (place[i] < 0.02 && opening < 8.5) {
        if (opening < 4.6) return [{ ...part, from: scatter, to: atLamp(), mix: clamp(opening / 3.1) }];
        const leave: Group = { ...rest, from: atLamp(), to: start, mix: clamp((opening - 4.6) / 3.8) };
        return number ? [leave, { first: 0, count: writers, from: number, to: number, mix: 0 }] : [leave];
      }
      const onward: Group = { ...rest, from: show(from), to: show(to), mix };
      return number ? [onward, { first: 0, count: writers, from: show(number), to: show(to), mix }] : [onward];
    });

    // The water is there as long as the first group stands in or near it.
    const stops = routes[0];
    // The tree is there from the first lights that reach it, and goes when they move on.
    const arrived = clamp((place[0] - TREE + 0.75) / 0.5);
    const tree = treeScene(dt, arrived * (1 - clamp((place[0] - TREE) * 1.5)), place[0] <= TREE);
    const more = groveScene(dt);
    if (tree || more.grove) busyUntil = Math.max(busyUntil, now + 100);
    const w = stops.length - 2;
    const there = clamp(place[0] - w + 1) * (1 - clamp(place[0] - w) * 0.75);
    if (there > 0) {
      if (feeling.feel.shake > 0.1 || feeling.feel.wave > 1) busyUntil = now + 100;
      const at = waterAt();
      const f = feeling.feel;
      paint(groups, scroll, { water: { x: at.x, y: at.y, scale: at.scale, depth: stage.down + 0.1, level: smooth(0, 1, there), wave: f.wave, phase: feeling.phase, mirror: f.mirror }       }, tree, more, {
        x: at.x,
        y: at.y,
        scale: at.scale,
        turn: 0,
        grow: 6.5,
        there: clamp((place[0] - w + 0.6) / 0.5) * (1 - clamp((place[0] - w) * 1.2)),
        seed: 1,
        landed: -1,
        hand: [(pointer.x - at.x) / at.scale, (at.y - pointer.y + top) / at.scale, pointer.strength],
        touch: [0, 0, -1],
        parts: [0.6 * f.flow, 0.6 * f.flow, 0.6 * f.flow, 0],
      });
    } else paint(groups, scroll, thrown(scroll), tree, more);
  };

  const paint = (groups: Group[], scroll: number, backdrop: Backdrop | undefined, tree?: Scene["tree"], more?: Pick<Scene, "grove" | "bond">, waterTree?: Scene["waterTree"]) => {
    const m = moon.getBoundingClientRect();
    // Looked up every time: the 3D moon replaces its placeholder once three.js has loaded.
    const disc = (moon.querySelector(".lp-moon")?.getBoundingClientRect().height || m.width * 0.88) / 2;
    moonAt = { x: m.left + m.width / 2, y: 0, r: disc * 0.823 };
    const moonBox = moon.querySelector(".lp-moon")?.getBoundingClientRect();
    if (moonBox) moonAt.x = moonBox.left + moonBox.width / 2;
    moonAt.y = (moonBox?.top ?? m.top) + disc - top;
    engine.draw({
      time,
      groups,
      zones: quiet(),
      grow: growth,
      // The moon fills 82 % of its canvas (moon-stage.tsx: radius 1.5, distance 6.1, 34°); the lights pass just outside.
      river: {
        lx: lamp ? lamp.x + Math.sin(swing.side) * lamp.pivot * lamp.scale : m.left,
        ly: lamp ? lamp.y : m.bottom,
        mx: moonAt.x,
        my: moonAt.y,
        r: moonAt.r * 1.05,
        lantern: !!lamp && !eid,
      },
      scroll,
      rise: eid ? 1 : 0,
      pointer,
      dot: small ? 0.72 : 0.86,
      kindle: 0,
      backdrop,
      lamp,
      tree,
      waterTree,
      ...more,
      feeling,
      round: writing(),
    });
  };

  const paintStill = () => {
    measure();
    top = canvas.getBoundingClientRect().top;
    findText();
    hangLamp(0);
    // Once for the moon's place, once with the pattern around it.
    for (let k = 0; k < 2; k++) {
      const number = countAt();
      const groups: Group[] = [{ first: number ? writers : 0, count: count - (number ? writers : 0), from: start, to: start, mix: 0 }];
      if (number) groups.push({ first: 0, count: writers, from: number, to: number, mix: 0 });
      paint(groups, 0, thrown(0));
    }
  };
  const sizes = new ResizeObserver(still ? paintStill : measure);
  const stop = () => {
    // dispose() loses the context itself; by then another swarm may be running.
    canvas.removeEventListener("webglcontextlost", lost);
    worker?.terminate();
    cancelAnimationFrame(raf);
    sizes.disconnect();
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("pointerdown", tap);
    window.removeEventListener("click", onClick);
    body.removeEventListener("pointerover", onWay);
    body.removeEventListener("focusin", onWay);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    page.removeAttribute("data-swarm");
    host.classList.remove("is-still");
    canvas.remove();
    engine.dispose();
  };
  const begin = () => {
    measure();
    page.setAttribute("data-swarm", "on"); // hides the still images (light.css)
    raf = requestAnimationFrame(frame);
  };
  const lost = () => {
    stop();
    page.dataset.swarm = "off"; // the still images step in
  };
  canvas.addEventListener("webglcontextlost", lost);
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
  window.addEventListener("pointerdown", tap, { passive: true });
  window.addEventListener("click", onClick);
  body.addEventListener("pointerover", onWay);
  body.addEventListener("focusin", onWay);
  document.documentElement.addEventListener("pointerleave", onLeave);
  work();
  return stop;
}
