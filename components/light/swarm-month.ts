import { month } from "~/lib/light-forms";
import { LightEngine, Mode, type Target, type Zone } from "./light-engine";

/**
 * The lights of /ramadan: they gather around the days of the month (components/ramadan/month-of-lights.tsx draws
 * the arc and the moons). Before Ramadan they wait as dust along the arc, on Eid they are released into the sky.
 */
export type MonthShow = { days: number; day: number; state: "waiting" | "fasting" | "eid"; near: number };
export type MonthSwarm = { show(m: MonthShow): void; kindle(): void; stop(): void };

const KINDLE_SECONDS = 12;

export function startMonthSwarm(host: HTMLElement, arc: HTMLElement, rtl: boolean, first: MonthShow): MonthSwarm | null {
  const canvas = document.createElement("canvas");
  const small = window.matchMedia("(max-width: 860px)").matches;
  const count = small ? 2600 : 5200;
  const engine = LightEngine.create(canvas, count, 2, false);
  if (!engine) return null;

  let width = 1;
  let height = 1;
  // `from` → `to`: the two slots of the texture take turns.
  let slot = 0;
  let from: Target;
  let to: Target;
  let mix = 1;
  let pace = 3;
  let rise = 0;

  const place = (t: Target): Target => {
    if (t.mode === Mode.Sky) return t;
    const box = arc.getBoundingClientRect();
    const mine = canvas.getBoundingClientRect();
    // Same circle as in ramadan.css: centre at half the width, radius 44 % of it.
    return { ...t, x: box.left - mine.left + box.width / 2, y: box.top - mine.top + box.width / 2, scale: box.width * 0.44 };
  };
  const formOf = (m: MonthShow): Target => {
    slot = 1 - slot;
    engine.setForm(slot, month(count, m.days, m.state === "eid" ? m.days : m.day, m.near, rtl));
    const level = m.state === "waiting" ? 0.7 : 0.8;
    const share = m.state === "waiting" ? 0.24 + 0.36 * m.near : 1;
    return { mode: Mode.Day, form: slot, x: 0, y: 0, scale: 1, level, share };
  };
  const release = () => {
    from = to;
    to = { mode: Mode.Sky, x: 0, y: 0, scale: 1, level: 1, share: small ? 0.3 : 0.42 };
    mix = 0;
    pace = 8;
    rise = 1;
  };

  let quiet: Zone[] = [];
  const measure = () => {
    width = host.clientWidth;
    height = host.clientHeight;
    engine.resize(width, height, Math.min(window.devicePixelRatio || 1, 1.75));
    const mine = canvas.getBoundingClientRect();
    quiet = [...host.parentElement!.querySelectorAll(".rmd-hero > div:first-child > *, .mol-centre")].map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left - mine.left, y: r.top - mine.top, w: r.width, h: r.height, keep: 0.12, feather: 22 };
    });
  };

  let raf = 0;
  let last = 0;
  let time = 20;
  let intro = 0;
  let kindle = 0;
  let visible = false;
  let releaseAt = 0;
  let day = 0;

  const frame = (now: number) => {
    raf = visible ? requestAnimationFrame(frame) : 0;
    const moving = mix < 1 || kindle > 0;
    if (!moving && now - last < 28) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    intro = Math.min(1, intro + dt / 2.5);
    mix = Math.min(1, mix + dt / pace);
    if (kindle > 0) kindle = kindle + dt / KINDLE_SECONDS >= 1 ? 0 : kindle + dt / KINDLE_SECONDS;
    if (releaseAt && time > releaseAt) {
      releaseAt = 0;
      release();
    }
    const a = place(from);
    const b = place(to);
    engine.draw({
      time,
      groups: [{ first: 0, count, from: { ...a, level: a.level * intro }, to: { ...b, level: b.level * intro }, mix }],
      zones: quiet,
      grow: day,
      scroll: 0,
      rise,
      pointer: { x: 0, y: 0, strength: 0 },
      dot: small ? 0.75 : 0.85,
      kindle,
    });
  };

  const sizes = new ResizeObserver(measure);
  const seen = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(frame);
  });
  const stop = () => {
    canvas.removeEventListener("webglcontextlost", stop);
    visible = false;
    cancelAnimationFrame(raf);
    sizes.disconnect();
    seen.disconnect();
    arc.removeAttribute("data-swarm");
    canvas.remove();
    engine.dispose();
  };

  const settle = (m: MonthShow) => {
    rise = 0;
    day = m.day;
    // On Eid the whole month burns for a moment, then the lights go.
    releaseAt = m.state === "eid" ? time + 3.5 : 0;
    return formOf(m);
  };
  from = to = settle(first);
  canvas.addEventListener("webglcontextlost", stop);
  host.append(canvas);
  measure();
  sizes.observe(host);
  sizes.observe(arc);
  seen.observe(host);
  arc.setAttribute("data-swarm", "on");

  return {
    show(m) {
      from = to;
      to = settle(m);
      mix = 0;
      pace = 3;
    },
    kindle() {
      kindle = 0.001;
    },
    stop,
  };
}
