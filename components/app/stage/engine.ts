import type { Locale } from "~/lib/i18n";
import { Painter } from "./gl";
import { HOME_ICON, KAABA_ICON, bearingFrom, dial, greatCircle, project, wrap180 } from "./globe";
import { PETAL_RGB, PICTURE, SMALL_TREES, beadAngle, bigTree, fromFoot, smallTree, type BigTree } from "./grove";
import { BARS, BEADS, CARD, KAABA, MOON, PRAYERS, QIBLA, SCREEN, SCREENS, TREE } from "./screens";
import { Space, along, clamp, deg, ease, mix, poseAlong, span, type Corners, type Key, type Pose } from "./space";
import { hour, sunPath, type SunPath } from "./sun-path";

export type JourneyLabels = { locale: Locale; rtl: boolean; winds: readonly string[] };

const STOPS = ["hero", "times", "dua", "qibla", "tasbih"] as const;
type Stop = (typeof STOPS)[number];
/** A stop on the page: it arrives at `from`, holds until `to`. */
type Hold = { from: number; to: number };

const INK = [0.914, 0.89, 0.831] as const;
const GOLD = [0.831, 0.663, 0.373] as const;
const DEG = Math.PI / 180;
/** Up to here the phone counts as a narrow screen (journey.css). */
const NARROW = 860;

const quad = (): Corners => new Float32Array(16);

function image(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = src;
  return img.decode().then(() => img);
}

/** Moves towards a target like something with weight; critically damped, independent of the frame rate. */
class Follow {
  v = 0;
  constructor(public x: number, private readonly speed: number) {}
  step(to: number, dt: number) {
    const w = this.speed;
    const f = 1 + 2 * dt * w;
    const d = 1 / (f + dt * dt * w * w);
    const x = (f * this.x + dt * this.v + dt * dt * w * w * to) * d;
    this.v = (this.v + dt * w * w * (to - this.x)) * d;
    this.x = x;
    return x;
  }
}

/**
 * One day and one night with one phone. Where the reader is on the page decides everything: how the phone stands,
 * what its screen shows and how far that has come out of the glass; the clock only adds what lives (sand, wind,
 * the slow turn of the moon). Each thing starts as a copy of the picture on the screen, at the same place.
 *
 * Returns null where WebGL 2 is missing; the still pictures then stay.
 */
export function startJourney(root: HTMLElement, labels: JourneyLabels): (() => void) | null {
  const find = <T extends Element>(q: string) => root.querySelector<T>(q)!;
  const stage = find<HTMLElement>("[data-stage]");
  const phone = find<HTMLElement>("[data-phone]");
  const canvas = find<HTMLCanvasElement>("[data-light]");
  const painter = Painter.create(canvas);
  if (!painter || !painter.prepare("moon")) return null;

  const S = SCREENS[labels.locale];
  const m = labels.rtl ? -1 : 1;
  const space = new Space();
  const sections = STOPS.map((k) => find<HTMLElement>(`[data-stop="${k}"]`));
  const texts = STOPS.map((k) => find<HTMLElement>(`[data-stop="${k}"] [data-text]`));
  const today = find<HTMLElement>("[data-today]");
  const barMarks = [...root.querySelectorAll<HTMLElement>("[data-bars]")];
  const tabQibla = find<HTMLElement>("[data-tab=qibla]");
  const tabTasbih = find<HTMLElement>("[data-tab=tasbih]");
  const moonGap = find<HTMLElement>("[data-gap=moon]");
  const nameGaps = [...root.querySelectorAll<HTMLElement>("[data-gap=name]")];
  const timeGaps = [...root.querySelectorAll<HTMLElement>("[data-gap=time]")];
  const dim = find<HTMLElement>("[data-dim]");
  const treeGap = find<HTMLElement>("[data-gap=tree]");
  const beadGap = find<HTMLElement>("[data-gap=beads]");
  const day = find<SVGSVGElement>("[data-day]");
  const over = find<SVGSVGElement>("[data-over]");
  const digits = (n: number | string) => (labels.locale === "ar" ? String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]) : String(n));

  /* ---------- Drawings that live in SVG: the day's path, the prayers, the compass ---------- */
  day.innerHTML = `<defs><linearGradient id="ap-earth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17222e"/><stop offset=".35" stop-color="#111a24"/><stop offset="1" stop-color="#0b0f17" stop-opacity="0"/></linearGradient><linearGradient id="ap-fade" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#d4a95f" stop-opacity="0"/><stop offset=".08" stop-color="#d4a95f"/><stop offset=".92" stop-color="#d4a95f"/><stop offset="1" stop-color="#d4a95f" stop-opacity="0"/></linearGradient></defs><g data-el="ground"><path data-el="soil" fill="url(#ap-earth)"/><path data-el="rim" class="ap-rim"/></g><g data-el="sunway"><line data-el="horizon" class="ap-horizon"/><path data-el="path" class="ap-path" pathLength="1"/><path data-el="gone" class="ap-path is-gone" pathLength="1"/></g>`;
  over.innerHTML =
    PRAYERS.map(
      (k, i) =>
        `<g data-station="${k}"><circle r="4"/><g data-name><text class="ap-name${i === 4 ? " is-next" : i === 5 ? " is-ink" : ""}">${S.names[i]}</text></g><g data-time><text class="ap-time${i === 4 ? " is-next" : i === 5 ? " is-ink" : ""}">${S.times[i]}</text></g></g>`,
    ).join("") +
    `<g data-el="compass"><g data-el="dial">${dial(labels.winds, digits)}</g><circle data-el="halo" class="ap-halo" r="144"/><path data-el="needle" class="ap-needle"/><path data-el="mark" class="ap-mark"/><path data-el="line" class="ap-line" d="M0 -164L0 -147"/><g data-el="kaaba"><circle data-el="kaabaRing" class="ap-kaaba-ring" r="17"/><g transform="scale(.9)">${KAABA_ICON}</g></g><path data-el="arc" class="ap-arc"/><path data-el="spark" class="ap-spark"/><g data-el="mapKaaba"><g transform="scale(.75) translate(0 -8.5)"><ellipse cy="8.5" rx="11" ry="3.2" fill="#232c3b"/>${KAABA_ICON}</g></g><g data-el="mapHome"><g transform="scale(.75)">${HOME_ICON}</g></g></g>`;
  const el = Object.fromEntries([...root.querySelectorAll<SVGElement>("[data-el]")].map((e) => [e.dataset.el!, e]));
  const uprights = [...over.querySelectorAll<SVGTextElement>("[data-upright]")].map((text) => ({ text, at: Number(text.dataset.upright) }));
  const stations = [...over.querySelectorAll<SVGGElement>("[data-station]")].map((g) => {
    const name = g.querySelector<SVGGElement>("[data-name]")!;
    const time = g.querySelector<SVGGElement>("[data-time]")!;
    return { g, dot: g.querySelector("circle")!, name, time, nameWidth: 0, timeWidth: 0 };
  });
  const widths = () => {
    stations.forEach((s, i) => {
      s.nameWidth = (s.name.firstElementChild as SVGTextElement).getComputedTextLength();
      s.timeWidth = (s.time.firstElementChild as SVGTextElement).getComputedTextLength();
      // Never narrower than the longest English name: Polish and Turkish names stand on the English captures.
      const gap = Math.max(s.nameWidth + 6, 80);
      nameGaps[i].style.width = `calc(var(--u) * ${gap})`;
      if (labels.rtl) nameGaps[i].style.insetInlineStart = `calc(var(--u) * ${423 - gap})`;
    });
  };
  void document.fonts.ready.then(widths);

  /** The stage in pixels. */
  let W = stage.clientWidth;
  let H = stage.clientHeight;

  /* ---------- Pictures, loaded when the page is quiet ---------- */
  let moon: WebGLTexture | null = null;
  let earth: WebGLTexture | null = null;
  let tree: (BigTree & { woodT: WebGLTexture; glowT: WebGLTexture }) | null = null;
  const grove: (WebGLTexture | undefined)[] = [];
  let gone = false;
  const quiet = () => new Promise<void>((done) => ("requestIdleCallback" in window ? requestIdleCallback(() => done(), { timeout: 700 }) : setTimeout(done, 60)));
  void (async () => {
    const picture = await image("/app/textures/moon.webp");
    if (gone) return;
    moon = painter.texture(picture, true);
    for (const name of ["dots", "image", "sun", "earth", "card", "sky", "flood"] as const) {
      await quiet();
      if (gone) return;
      painter.prepare(name);
    }
    const map = await image("/app/textures/earth.webp");
    if (gone) return;
    earth = painter.texture(map, true);
    await quiet();
    if (gone) return;
    const big = bigTree(W > NARROW ? 1.5 : 1.1);
    tree = { ...big, woodT: painter.texture(big.wood), glowT: painter.texture(big.glow) };
    for (let i = 0; i < SMALL_TREES.length; i++) {
      await quiet();
      if (gone) return;
      grove[i] = painter.texture(smallTree(SMALL_TREES[i].index, 0.36));
    }
  })().catch(() => {
    // A picture did not load: what depends on it stays on the screen.
  });

  /* ---------- Layout: where the phone stands at every stop ---------- */
  /** Points → pixels of the phone at rest, and its element's own unit. */
  let unit = 1;
  let top = 0;
  let holds: Record<Stop, Hold> = {} as never;
  let poses: Key<Pose>[] = [];
  let scrolls: Key<number>[] = [];
  let sky: SunPath;
  let wide = true;
  let X = (f: number) => f;
  let groundY = 0;
  let ringY = 0;

  /** Height of a text without the empty room its box may hold (journey.css, last stop). */
  const lines = (t: HTMLElement) => {
    const last = t.lastElementChild as HTMLElement;
    return last.getBoundingClientRect().bottom - t.getBoundingClientRect().top;
  };

  const layout = () => {
    W = stage.clientWidth;
    H = stage.clientHeight;
    wide = W > NARROW;
    const box = root.getBoundingClientRect();
    top = box.top + window.scrollY;
    const page = Math.min(W, 1240);
    X = (f) => W / 2 + m * f * page;
    unit = phone.offsetWidth / 460;
    painter.resize(W, H, Math.min(window.devicePixelRatio || 1, wide ? 1.75 : 2));
    for (const svg of [day, over]) svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    holds = Object.fromEntries(
      STOPS.map((k, i) => {
        const from = sections[i].offsetTop;
        return [k, { from, to: Math.max(from + 1, from + sections[i].offsetHeight - H) }];
      }),
    ) as Record<Stop, Hold>;
    const { hero, times, dua, qibla, tasbih } = holds;
    const p = (x: number, y: number, s = 1, ry = 0, rx = 0, rz = 0): Pose => ({ x, y, k: unit * s, rx: deg(rx), ry: deg(ry * m), rz: deg(rz * m) });
    const at = (h: Hold, t: number) => mix(h.from, h.to, t);
    const heroText = texts[0];
    const heroY = heroText.offsetTop + heroText.offsetHeight + 30 + (SCREEN.h / 2 + 10) * unit;
    // On a narrow screen the phone stands under the text, however long the language makes it.
    const textEnd = (i: number) => parseFloat(getComputedStyle(texts[i]).insetBlockStart) + lines(texts[i]);
    const under = (i: number, scale = 1) => Math.max(H * 0.63, textEnd(i) + 18 + (SCREEN.h / 2 + 10) * unit * scale);
    ringY = under(3) - H * 0.005;
    poses = wide
      ? [
          [hero.from, p(X(0.21), H * 0.55, 1, -18, 7)],
          [hero.to, p(X(0.2), H * 0.55, 1, -10, 4)],
          [at(times, -0.06), p(X(0.12), H * 0.55, 0.96)],
          [at(times, 0.1), p(X(0.12), H * 0.55, 0.96)],
          [at(times, 0.42), p(W / 2, H * 1.03, 0.98, 0, 16)],
          [times.to, p(W / 2, H * 1.03, 0.98, 0, 16)],
          [at(dua, -0.05), p(X(0.2), H * 0.55, 1.06)],
          [dua.to, p(X(0.2), H * 0.55, 1.06, -5)],
          [at(qibla, 0), p(X(0.1), H * 0.54, 0.98)],
          [at(qibla, 0.12), p(X(0.1), H * 0.54, 0.98)],
          [at(qibla, 0.5), p(X(0.005), H * 0.54, 0.84, 30, 3)],
          [qibla.to, p(X(0.005), H * 0.54, 0.84, 30, 3)],
          [at(tasbih, 0), p(X(0.17), H * 0.63, 0.98)],
          [tasbih.to, p(X(0.17), H * 0.63, 0.98)],
        ]
      : [
          [hero.from, p(W / 2, heroY, 1, -14, 6)],
          [Math.max(hero.from + 1, heroY - H * 0.66), p(W / 2, H * 0.66, 1, -8, 4)],
          [at(times, -0.06), p(W / 2, under(1))],
          [at(times, 0.12), p(W / 2, under(1))],
          [at(times, 0.42), p(W / 2, H * 1.09, 1, 0, 14)],
          [times.to, p(W / 2, H * 1.09, 1, 0, 14)],
          [at(dua, -0.05), p(W / 2, under(2, 1.08), 1.08)],
          [dua.to, p(W / 2, under(2, 1.08), 1.08)],
          [at(qibla, 0), p(W / 2, under(3))],
          [at(qibla, 0.5), p(W / 2, under(3) + H * 0.02, 0.94, 0, 10)],
          [qibla.to, p(W / 2, under(3) + H * 0.02, 0.94, 0, 10)],
          [at(tasbih, 0), p(W / 2, under(4) + H * 0.05)],
          [tasbih.to, p(W / 2, under(4) + H * 0.05)],
        ];
    scrolls = [
      [mix(hero.to, times.from, 0.25), 0],
      [at(times, -0.08), 330],
      [mix(times.to, dua.from, 0.1), 330],
      [mix(times.to, dua.from, 0.92), 930],
    ];
    sky = sunPath(labels.locale, { x: 0, w: W, top: Math.max(H * (wide ? 0.35 : 0.43), textEnd(1) + (W < 1300 ? 62 : -16)), horizon: H * (wide ? 0.69 : 0.67), depth: H * (wide ? 0.19 : 0.16) }, labels.rtl);
    el.path.setAttribute("d", sky.d);
    el.gone.setAttribute("d", sky.d);
    set(el.horizon, { x1: 0, x2: W, y1: sky.horizon, y2: sky.horizon });
    const fade = day.querySelector("#ap-fade")!;
    fade.setAttribute("x2", String(W));
    widths();
  };

  /* ---------- Light: loose grains all over the stage ---------- */
  const grains = Array.from({ length: 260 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random(), s: Math.random(), t: Math.random() }));

  /* ---------- The reader ---------- */
  const at = new Follow(0, 11);
  const pointerX = new Follow(0, 5);
  const pointerY = new Follow(0, 5);
  const heading = new Follow(0, 6);
  const target = { x: 0, y: 0, moved: -1e9, dx: 0 };
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const x = e.clientX / window.innerWidth - 0.5;
    target.dx = clamp(target.dx + (x - target.x) * 150, -48, 48);
    target.x = x;
    target.y = e.clientY / window.innerHeight - 0.5;
    target.moved = performance.now();
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

  const corners = quad();
  const born = performance.now();
  /** The moon leaves the glass by itself once the page has settled. */
  let intro = 0;
  let detail = 0.75;
  let slow = 0;
  let clock = 0;
  const bearing = bearingFrom(S.city);
  const lon0 = wrap180(S.city.lng + wrap180(KAABA.lng - S.city.lng) / 2);
  const way = greatCircle(S.city, KAABA);

  const frame = (now: number, dt: number) => {
    clock += dt;
    const { hero, times, dua, qibla, tasbih } = holds;
    const y = held ? at.x : at.step(window.scrollY - top, dt);
    const px = pointerX.step(target.x, dt);
    const py = pointerY.step(target.y, dt);
    const share = (h: Hold) => (y - h.from) / (h.to - h.from);
    const travel = (a: Hold, b: Hold) => (y - a.to) / (b.from - a.to);

    /* What has come out of the glass, 0–1 */
    if (moon && now - born > 700) intro = Math.min(1, intro + dt / 2.6);
    const rise = ease(intro);
    const flood = Math.min(span(y, dua.from - H * 0.12, mix(dua.from, dua.to, 0.42)), 1 - span(y, dua.to + H * 0.02, dua.to + H * 0.42));
    const globe = span(share(qibla), 0.1, 0.52);
    const grow = tree ? span(share(tasbih), 0.06, 0.6) : 0;
    // Between two tabs the display goes dark first: a du'a is never seen through another picture.
    const todayOut = 1 - span(y, dua.to + H * 0.34, dua.to + H * 0.46);
    const qiblaOut = 1 - span(y, qibla.to + H * 0.3, qibla.to + H * 0.42);
    const qiblaIn = span(y, dua.to + H * 0.48, dua.to + H * 0.66);
    const treeIn = span(y, qibla.to + H * 0.46, qibla.to + H * 0.66);

    /* The phone */
    const pose = { ...poseAlong(poses, y) };
    const flat = Math.max(flood, qiblaIn * (1 - globe), treeIn * (1 - span(share(tasbih), 0.6, 1)));
    pose.ry += px * 0.16 * (1 - flat * 0.8);
    pose.rx -= py * 0.1 * (1 - flat * 0.8);
    space.set(pose);
    phone.style.transform = space.css(unit);
    // Light from where the sun, the moon or the sky stands falls on the frame.
    phone.style.setProperty("--ap-turn", `${(100 + (pose.ry / DEG) * 3).toFixed(1)}deg`);

    /* Its screen */
    const scrolled = along(scrolls, y);
    today.style.transform = `translate3d(0,${((-scrolled / SCREEN.h) * 100).toFixed(4)}%,0)`;
    today.style.opacity = barMarks[0].style.opacity = String(todayOut);
    barMarks[1].style.opacity = String(span(scrolled, 120, 210) * todayOut);
    barMarks[2].style.opacity = String(span(scrolled, 600, 760) * todayOut);
    tabQibla.style.opacity = String(earth ? qiblaIn * qiblaOut : 0);
    tabTasbih.style.opacity = String(tree ? treeIn : 0);
    moonGap.style.opacity = String(moon ? clamp(rise * 400) : 0);
    dim.style.opacity = ((wide ? 0.5 : 0.74) * globe * qiblaOut).toFixed(3);
    treeGap.style.opacity = beadGap.style.opacity = tree ? "1" : "0";

    texts.forEach((t, i) => {
      if (!i) return;
      const h = holds[STOPS[i]];
      const seen = span(y, h.from - H * 0.42, h.from - H * 0.1) * (i === 4 ? 1 : 1 - span(y, h.to + H * 0.02, h.to + H * 0.3));
      t.style.opacity = seen.toFixed(3);
      t.style.visibility = seen < 0.004 ? "hidden" : "visible";
    });

    painter.begin();

    /* Evening: the sky of the card, seen through the phone and all around it */
    const cardY = S.card.y + 930 - scrolled;
    const live = Math.min(span(scrolled, 640, 760), todayOut);
    if (live > 0) {
      const t = S.cardTime + duaClock;
      duaClock += dt;
      painter.evening(space.toLocal, pose.k, { cardY, t, open: flood, alpha: span(flood, 0, 0.12), card: live, screenTop: BARS.top, screenEnd: BARS.tab.y }, detail);
    } else duaClock = 0;

    /* Loose lights, in the sky and between the things */
    const calm = 1 - 0.5 * flood;
    const come = clamp((now - born - 400) / 2500);
    for (const g of grains) {
      const depth = 0.25 + 0.75 * g.z;
      const gy = (((g.y - y * 0.00022 * depth - clock * 0.0016 * depth) % 1) + 1) % 1;
      const sx = (g.x + 0.006 * Math.sin(clock * 0.13 + g.t * 6.28)) * W + px * -26 * depth;
      const sy = gy * H;
      const edge = Math.min(1, gy * 9, (1 - gy) * 9);
      const twinkle = 0.62 + 0.38 * Math.sin(clock * (0.35 + 0.5 * g.s) + g.t * 40);
      if (hidden(sx, sy)) continue;
      const c = g.s > 0.55 ? GOLD : INK;
      painter.dot(sx, sy, 0.55 + 0.9 * depth * depth + (g.s > 0.985 ? 1.1 : 0), 1, c[0], c[1], c[2], edge * twinkle * (0.18 + 0.4 * depth) * calm * come);
    }
    painter.flush();

    if (moon && y < times.from + H * 0.2) drawMoon(y, rise, pose, hero, times);
    drawDay(y, times, dua);
    drawQibla(now, dt, y, qiblaIn, globe, qibla, tasbih, pose);
    drawTree(y, treeIn, grow, tasbih, pose);
  };
  let duaClock = 0;

  /** Behind the phone, or on text that is being read. */
  const hidden = (x: number, y: number) => {
    const l = space.toLocal;
    const w = l[2] * x + l[5] * y + l[8];
    const lx = (l[0] * x + l[3] * y + l[6]) / w;
    const ly = (l[1] * x + l[4] * y + l[7]) / w;
    if (lx > -10 && lx < SCREEN.w + 10 && ly > -10 && ly < SCREEN.h + 10) return true;
    for (const z of quietZones) if (x > z[0] && x < z[2] && y > z[1] && y < z[3]) return true;
    return false;
  };
  let quietZones: number[][] = [];
  const readZones = () => {
    const s = stage.getBoundingClientRect();
    quietZones = texts
      .map((t) => ({ r: t.getBoundingClientRect(), h: lines(t) }))
      .filter(({ r, h }) => r.top + h > s.top && r.top < s.bottom)
      .map(({ r, h }) => [r.left - s.left - 12, r.top - s.top - 8, r.right - s.left + 12, r.top - s.top + h + 8]);
  };

  function drawMoon(y: number, rise: number, pose: Pose, hero: Hold, times: Hold) {
    const r0 = MOON.size / 2;
    const from = space.point(MOON.x, S.moon.y);
    const up = span(y, hero.from + H * 0.04, hero.to + H * 0.12);
    const off = span(y, hero.to - H * 0.05, times.from - H * 0.02);
    // Before the glass, then over the page, then up and away while the day begins.
    const near = wide ? { x: pose.x - m * W * 0.006, y: from.y - H * 0.075, r: r0 * pose.k * 1.62 } : { x: pose.x + m * W * 0.05, y: from.y - H * 0.045, r: r0 * pose.k * 1.42 };
    const high = wide ? { x: X(0.2), y: H * 0.36, r: H * 0.31 } : { x: W * 0.5, y: H * 0.4, r: W * 0.43 };
    const away = { x: X(wide ? 0.1 : 0), y: -high.r * 1.4, r: high.r * 1.1 };
    let to = { x: mix(near.x, high.x, up), y: mix(near.y, high.y, up), r: mix(near.r, high.r, up) };
    to = { x: mix(to.x, away.x, off), y: mix(to.y, away.y, off), r: mix(to.r, away.r, off) };
    to.y += Math.sin(clock * 0.5) * 3 * rise * (1 - up);
    if (rise <= 0 || off >= 1) return;
    space.square(corners, MOON.x, S.moon.y, r0, to, rise);
    // It starts turning as slowly as in the app, but sways back: the moon always shows us the same face.
    const a = S.moonPhase * 2 * Math.PI;
    painter!.quad("moon", corners, moon!, { lon0: S.moonTurn + 0.3 * Math.sin(moonClock / 15), alpha: 1, sun: [Math.sin(a), 0.075, -Math.cos(a)] });
    moonClock = Math.max(0, clock - 0.7);
  }
  let moonClock = 0;

  function drawDay(y: number, times: Hold, dua: Hold) {
    const s = (y - times.from) / (times.to - times.from);
    const shown = y > times.from - H * 0.1 && y < dua.from - H * 0.3;
    const leave = 1 - span(y, times.to + H * 0.02, times.to + H * 0.34);
    hide(el.sunway, !shown);
    if (!shown) {
      for (const st of stations) hide(st.g, true);
      for (const g of [...nameGaps, ...timeGaps]) g.style.opacity = "0";
      return;
    }
    const drawn = span(s, 0.16, 0.44);
    // From before dawn until after Isha.
    const first = hour(S.times[0]) - 0.9;
    const last = hour(S.times[5]) + 0.55;
    const now = mix(first, last, clamp((s - 0.3) / 0.68));
    const begin = 4;
    const end = 20.75;
    set(el.path, { "stroke-dasharray": `${drawn} 1`, opacity: 0.34 * leave });
    set(el.gone, { "stroke-dasharray": `${Math.min(drawn, (now - begin) / (end - begin))} 1`, opacity: leave * span(s, 0.24, 0.34) });
    set(el.horizon, { opacity: drawn * leave });
    const sun = sky.at(now);
    const lit = span(s, 0.22, 0.34) * leave;
    if (lit > 0) {
      const high = clamp(sun.high / 22);
      const r = (wide ? 15 : 10) * (1 + 0.25 * (1 - high));
      painter!.sun(space.toLocal, [sun.x, sun.y, r, lit * span(sun.high, -19, -3)], [mix(1.0, 1.0, high), mix(0.5, 0.8, high), mix(0.22, 0.52, high)], sky.horizon);
    }
    const k = space.pose.k;
    const size = wide ? 17 : 12.5;
    stations.forEach((st, i) => {
      const f = span(s, 0.02 + i * 0.022, 0.22 + i * 0.03);
      const visible = s > -0.05;
      hide(st.g, !visible);
      if (!visible) return;
      const row = S.rows.y + i * S.rows.step;
      const p = sky.stations[i];
      const base = labels.rtl ? space.point(420, row) : space.point(20, row);
      const end_ = labels.rtl ? space.point(20, row) : space.point(420, row);
      const w1 = (st.nameWidth / 18) * size;
      const t1 = (st.timeWidth / 18) * size;
      // Night's times hang beneath the path, the day's stand on it; at the edges they stay on the page.
      const above = i > 0 && i < 5;
      const lean = i === 1 ? -1 : i === 4 ? 1 : 0;
      const wideOne = Math.max(w1, t1);
      const cx = clamp(p.x + lean * m * (wide ? wideOne * 0.62 : wideOne * 0.3), wideOne / 2 + 8, W - wideOne / 2 - 8);
      const lift = above ? -(wide ? 24 : 16) - (lean ? size * 0.1 : 0) : (wide ? 34 : 26);
      const ny = above ? p.y + lift - size * 1.35 : p.y + lift;
      const ty = above ? p.y + lift : p.y + lift + size * 1.35;
      const arcUp = Math.sin(f * Math.PI) * H * 0.05;
      const nameX = labels.rtl ? mix(base.x, cx + w1 / 2, f) : mix(base.x, cx - w1 / 2, f);
      const timeX = labels.rtl ? mix(end_.x, cx - t1 / 2, f) : mix(end_.x, cx + t1 / 2, f);
      const scale = mix((18 * k) / 18, size / 18, f);
      set(st.name, { transform: `translate(${nameX.toFixed(2)} ${(mix(base.y, ny, f) - arcUp).toFixed(2)}) scale(${scale.toFixed(4)})` });
      set(st.time, { transform: `translate(${timeX.toFixed(2)} ${(mix(end_.y, ty, f) - arcUp).toFixed(2)}) scale(${scale.toFixed(4)})` });
      const passed = clamp((now - p.hour) * 3 + 0.5) * span(s, 0.28, 0.32);
      set(st.dot, { cx: p.x, cy: p.y, r: 2.5 + 2 * passed, opacity: span(f, 0.7, 1) });
      st.g.classList.toggle("is-out", f > 0.6);
      st.g.classList.toggle("is-passed", passed > 0.5);
      // On the screen the copies lie exactly on the originals; only once they leave do they count.
      const free = clamp(f * 60);
      set(st.g, { opacity: leave * free });
      // The list has its entries back when the sun has gone round.
      nameGaps[i].style.opacity = timeGaps[i].style.opacity = String(free * leave);
    });
  }

  function drawQibla(now: number, dt: number, y: number, seen: number, e: number, qibla: Hold, tasbih: Hold, pose: Pose) {
    const compass = el.compass as SVGGElement;
    const leave = span(y, qibla.to + H * 0.02, qibla.to + H * 0.62);
    const show = !!earth && seen > 0 && leave < 1;
    hide(compass, !show);
    if (!show) {
      heading.x = heading.v = 0;
      return;
    }
    const s = (y - qibla.from) / (qibla.to - qibla.from);
    const on = space.point(QIBLA.x, QIBLA.y);
    const R = wide ? Math.min(H * 0.4, W * 0.27) : Math.min(W * 0.455, H * 0.26);
    const to = { x: wide ? X(0.235) : W / 2, y: wide ? H * 0.52 : ringY, k: R / 186 };
    const f = e;
    const c = { x: mix(on.x, to.x, f), y: mix(on.y, to.y, f) - leave * H * 0.95 - Math.sin(f * Math.PI) * H * 0.03, k: mix(on.k, to.k, f) };

    // The ring turns as if the reader turned: first by scrolling, then by the pointer – and comes back to the Kaaba.
    const away = now - target.moved;
    if (away > 500) target.dx *= Math.exp(-dt * 2.2);
    const turned = span(s, 0.34, 0.74);
    const goal = shortWay(bearing) * turned + target.dx * span(s, 0.3, 0.45);
    const head = heading.step(goal, dt);
    const off = Math.abs(wrap180(head - bearing));
    const near = f > 0.02 ? Math.max(0, 1 - off / 30) : 0;
    const facing = span(1 - off / 6, 0, 0.6) * f;

    set(compass, { transform: `translate(${c.x.toFixed(2)} ${c.y.toFixed(2)}) scale(${c.k.toFixed(4)})`, opacity: seen });
    set(el.dial, { transform: `rotate(${(-head).toFixed(3)})` });
    for (const u of uprights) {
      // A number the needle would cover steps back.
      const clear = span(Math.abs(wrap180(u.at - bearing)), 5, 11);
      set(u.text, { transform: `rotate(${head.toFixed(3)})`, opacity: mix(1, clear, f) });
    }
    const a = (bearing - head - 90) * DEG;
    const ray = (r: number) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
    set(el.needle, { d: `M${ray(190)}L${ray(162)}`, "stroke-width": 4 + 3 * near, "stroke-opacity": 0.8 + 0.2 * near });
    set(el.kaaba, { transform: `translate(${ray(190)})` });
    set(el.kaabaRing, { opacity: facing });
    set(el.mark, { d: "M0 -198L0 -164", "stroke-width": 4 + 3 * near, stroke: near > 0 ? "#d4a95f" : "#e9e3d4", "stroke-opacity": near > 0 ? 0.55 + 0.45 * near : 0.9 });
    set(el.line, { opacity: facing });
    set(el.halo, { opacity: facing * (0.8 + 0.2 * Math.sin(now / 900)) });

    // The Earth leans until home and the Kaaba stand in the middle, as when you zoom in the app.
    const tilt = ((S.city.lat + KAABA.lat) / 2) * 0.5 * f;
    const r = (QIBLA.globe / 2) * c.k;
    space.square(corners, QIBLA.x, QIBLA.y, QIBLA.globe / 2, { x: c.x, y: c.y, r }, f > 0 ? Math.max(f, 0.0001) : 0);
    painter!.quad("earth", corners, earth!, { lon0: lon0 * DEG, tilt: tilt * DEG, alpha: seen });
    const spot = (p: { lat: number; lng: number }) => {
      const q = project(p.lat, p.lng, lon0, tilt);
      return `${(q.x * 143).toFixed(2)} ${(-q.y * 143).toFixed(2)}`;
    };
    const line = way.map(spot);
    set(el.arc, { d: `M${line.join("L")}` });
    const run = (clock * 0.42) % 1.5;
    const head_ = Math.floor(clamp(run) * 48);
    const tail = Math.floor(clamp(run - 0.22) * 48);
    set(el.spark, { d: head_ > tail ? `M${line.slice(tail, head_ + 1).join("L")}` : "M0 0" });
    set(el.mapHome, { transform: `translate(${spot(S.city)})` });
    set(el.mapKaaba, { transform: `translate(${spot(KAABA)})` });

    // Facing it: light rises from the globe past the mark, as the app's stream of pearls.
    if (facing > 0.02) {
      for (let i = 0; i < 70; i++) {
        const h = (n: number) => fract(Math.sin((i + 1) * n) * 43758.5453);
        const up = fract(h(93.989) + clock * (0.1 + 0.1 * h(39.425)));
        const wideness = mix(10, 40, up) * c.k;
        const lx = c.x + ((h(12.9898) + h(4.1414)) / 2 - 0.5) * 2 * wideness;
        const ly = c.y - r - up * (wide ? c.y - r : H * 0.12);
        painter!.dot(lx, ly, (0.8 + 1.5 * h(78.233)) * c.k * 0.8, 0.6, 0.98, 0.88, 0.66, facing * 0.8 * Math.sin(Math.PI * Math.min(1, up * 1.05)) * (1 - leave));
      }
      painter!.flush();
    }
  }
  /** Turning to the bearing takes the short way round. */
  const shortWay = (b: number) => wrap180(b);

  function drawTree(y: number, seen: number, e: number, tasbih: Hold, pose: Pose) {
    const show = !!tree && seen > 0;
    set(el.ground, { opacity: show ? e : 0 });
    if (!show || !tree) return;
    const s = (y - tasbih.from) / (tasbih.to - tasbih.from);
    const u = TREE.w / 1000; // drawing units → points
    const foot = space.point(SCREEN.w / 2, S.tree.y + (940 - TREE.view.y) * u);
    const k0 = foot.k * u;
    const size = wide ? 1.95 : 1.6;
    const k = k0 * mix(1, size, e);
    groundY = foot.y;
    const place = (x: number, yy: number, w: number, h: number, scale: number): Corners => {
      for (let i = 0; i < 4; i++) {
        corners[i * 4] = x + (i & 1) * w * scale;
        corners[i * 4 + 1] = yy + (i >> 1) * h * scale;
        corners[i * 4 + 2] = 1;
      }
      return corners;
    };
    // The ground runs on from the screen to both edges of the page.
    const left = space.point(-9, 0).x;
    const right = space.point(SCREEN.w + 9, 0).x;
    const at0 = groundY + 14 * k;
    const swell = `C${left * 0.62} ${at0 - 6} ${left * 0.3} ${at0 + 16} 0 ${at0 + 10}`;
    const swell2 = `C${mix(right, W, 0.35)} ${at0 - 8} ${mix(right, W, 0.7)} ${at0 + 14} ${W} ${at0 + 6}`;
    set(el.soil, { d: `M${left} ${at0}${swell}V${at0 + H * 0.26}H${W}V${at0 + 6}C${mix(right, W, 0.7)} ${at0 + 14} ${mix(right, W, 0.35)} ${at0 - 8} ${right} ${at0}Z` });
    set(el.rim, { d: `M${left} ${at0}${swell}M${right} ${at0}${swell2}` });
    set(el.ground, { opacity: e });

    // The grove: the last six where the screen has them, the older ones out over the page, one after the other.
    for (let i = SMALL_TREES.length - 1; i >= 0; i--) {
      const t = SMALL_TREES[i];
      const texture = grove[i];
      if (!texture) continue;
      const out = t.turn ? span(s, 0.22 + t.turn * 0.045, 0.44 + t.turn * 0.045) : 1;
      if (out <= 0) continue;
      const scale = t.s * k * mix(0.2, 1, out);
      const x = foot.x + t.x * k;
      if (x < -120 || x > W + 120) continue;
      const base = groundY + t.y * k + (t.turn ? 14 * k : 0);
      painter!.quad("image", place(x + PICTURE.x * scale, base + PICTURE.y * scale, PICTURE.w, PICTURE.h, scale), texture, { alpha: t.alpha * seen * out });
    }

    const breath = 0.7 - 0.2 * Math.cos(clock * 1.2);
    painter!.quad("image", place(foot.x + PICTURE.x * k, foot.y + PICTURE.y * k, PICTURE.w, PICTURE.h, k), tree.glowT, { alpha: breath * seen });
    painter!.quad("image", place(foot.x + PICTURE.x * k, foot.y + PICTURE.y * k, PICTURE.w, PICTURE.h, k), tree.woodT, { alpha: seen });
    const wind = e;
    for (const tone of [0, 1, 2]) {
      const [r, g, b] = PETAL_RGB[tone];
      tree.petals.forEach((p, i) => {
        if (p.tone !== tone) return;
        const at_ = fromFoot(p);
        const high = clamp(-at_.y / 750);
        const sway = wind * high * high * 7 * Math.sin(clock * 0.6 + at_.x * 0.004) + wind * 1.6 * Math.sin(clock * 1.7 + i);
        const glint = 1 + wind * 0.22 * Math.sin(clock * (0.8 + (i % 7) * 0.13) + i * 2.4);
        painter!.dot(foot.x + (at_.x + sway) * k, foot.y + (at_.y + wind * 1.4 * Math.sin(clock * 1.3 + i * 1.7)) * k, p.r * k * glint, 0, r, g, b, seen);
      });
    }
    // Some lights let go of the crown and drift over the page.
    for (let i = 0; i < 46; i++) {
      const h = (n: number) => fract(Math.sin((i + 3) * n) * 43758.5453);
      const life = fract(h(12.9898) + clock * (0.022 + 0.02 * h(4.1414)));
      const p = fromFoot(tree.petals[Math.floor(h(78.233) * tree.petals.length)]);
      const drift = life * life;
      const lx = foot.x + p.x * k - m * drift * W * (0.12 + 0.34 * h(39.425)) + Math.sin(clock * 0.7 + i) * 10 * life;
      const ly = foot.y + p.y * k + drift * H * (0.5 * h(93.989) - 0.12) + Math.sin(clock * 0.9 + i * 2) * 8 * life;
      if (hidden(lx, ly) && life > 0.25) continue;
      painter!.dot(lx, ly, (1.6 + 1.8 * h(27.17)) * (wide ? 1 : 0.8), 0.9, 0.56, 0.95, 0.76, e * Math.sin(Math.PI * life) * 0.85);
    }
    painter!.flush();
    drawBeads(s, seen, pose);
  }

  /** The string lets go at the tassel: bead by bead rolls round, falls and runs out into a line over the page. */
  function drawBeads(s: number, seen: number, pose: Pose) {
    const cy = S.beads.y;
    const line = H - (wide ? 46 : 34);
    const width = Math.min(W - (wide ? 80 : 40), 1152 - 80);
    const step = width / (BEADS.of - 1);
    const r1 = wide ? 7.5 : 4.2;
    const gate = space.point(BEADS.x, cy + BEADS.ring);
    for (let i = 0; i < BEADS.of; i++) {
      const a0 = beadAngle(i);
      // The first one counted goes first; the three still dark stay on the string.
      const counted = i < BEADS.count;
      const order = i;
      const u = counted ? clamp((s - 0.4 - order * 0.0115) / 0.24) : 0;
      const on = 1 - span(s, 0.36, 0.44);
      let x: number;
      let yy: number;
      let r = BEADS.r * pose.k;
      if (u <= 0.34) {
        const a = mix(a0, Math.PI / 2, easeIn(u / 0.34));
        const p = space.point(BEADS.x + BEADS.ring * Math.cos(a), cy + BEADS.ring * Math.sin(a));
        x = p.x;
        yy = p.y;
        r = BEADS.r * p.k;
      } else {
        const fall = clamp((u - 0.34) / 0.24);
        const roll = ease((u - 0.42) / 0.58);
        const goal = W / 2 + m * (width / 2 - (order + 1.5) * step);
        x = mix(gate.x, goal, roll);
        yy = mix(gate.y, line, fall * fall);
        r = mix(BEADS.r * gate.k, r1, roll);
      }
      if (!counted) {
        const [sr, sg, sb] = [0.137, 0.172, 0.231];
        painter!.dot(x, yy, r + 0.5 * pose.k, 0, sr, sg, sb, seen * mix(0.35, 1, on));
        painter!.dot(x, yy, r - 0.5 * pose.k, 0, 0.071, 0.102, 0.149, seen);
        continue;
      }
      const round = clamp(u * 3);
      painter!.dot(x, yy, r * 3.1, 1, GOLD[0], GOLD[1], GOLD[2], seen * round * 0.2);
      painter!.dot(x, yy, r + 0.5 * pose.k * (1 - round), 0, mix(GOLD[0], 0.72, round), mix(GOLD[1], 0.54, round), mix(GOLD[2], 0.27, round), seen);
      // Off the glass a bead is a ball: light from above.
      if (round > 0) {
        painter!.dot(x - r * 0.12, yy - r * 0.16, r * 0.78, 0, 0.86, 0.69, 0.4, seen * round * 0.75);
        painter!.dot(x - r * 0.28, yy - r * 0.36, r * 0.3, 0.7, 1, 0.95, 0.8, seen * round * 0.9);
      }
    }
    painter!.flush();
  }

  /* ---------- Running, only while it can be seen ---------- */
  let raf = 0;
  let last = 0;
  let near = false;
  let zoneAge = 0;
  const loop = (now: number) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    if (zoneAge++ % 6 === 0) readZones();
    frame(now, dt);
    // A slow graphics chip gets a softer sky before it drops frames.
    slow = mix(slow, dt, 0.06);
    if (slow > 0.024 && detail > 0.4) {
      detail -= 0.15;
      slow = 0.016;
    }
    raf = requestAnimationFrame(loop);
  };
  let held = false;
  const wake = () => {
    const run = near && !document.hidden && !held;
    if (run && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    } else if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  const seen = new IntersectionObserver(([e]) => {
    near = e.isIntersecting;
    wake();
  });
  seen.observe(stage);
  document.addEventListener("visibilitychange", wake);
  const sizes = new ResizeObserver(() => layout());
  sizes.observe(root);
  sizes.observe(stage);

  layout();
  at.x = window.scrollY - top;
  phone.style.translate = "none";
  phone.style.transformOrigin = "0 0";
  root.dataset.live = "";

  if (process.env.NODE_ENV === "development") {
    // For comparisons with the captures and for tools/stills.mjs: one frame, drawn at a place on the page and a time.
    // `hold(true)` starts held; `hold(false)` lets it run again.
    const hold = (on: boolean) => {
      held = on;
      wake();
    };
    /** `share` 0–1 is the hold of a stop, `on` screens farther down is the way to the next one. */
    const show = (stop: Stop, share: number, seconds = 20, risen = 1, on = 0) => {
      hold(true);
      const h = holds[stop];
      const y = mix(h.from, h.to, share) + on * H;
      window.scrollTo(0, y + top);
      at.x = y;
      at.v = target.dx = 0;
      intro = risen;
      clock = seconds;
      heading.x = 0;
      readZones();
      for (let i = 0; i < 60; i++) heading.step(shortWay(bearing) * span(share, 0.34, 0.74), 0.05);
      frame(born + 60_000, 0.0001);
      return { loaded: [!!moon, !!earth, !!tree, grove.filter(Boolean).length] };
    };
    Object.assign(window, { journey: { hold, show, holds: () => holds } });
    if (new URLSearchParams(window.location.search).has("held")) held = true;
  }

  return () => {
    gone = true;
    cancelAnimationFrame(raf);
    seen.disconnect();
    sizes.disconnect();
    document.removeEventListener("visibilitychange", wake);
    window.removeEventListener("pointermove", onPointer);
    delete root.dataset.live;
    phone.removeAttribute("style");
    painter.dispose();
  };
}

const fract = (x: number) => x - Math.floor(x);
const easeIn = (x: number) => {
  const t = clamp(x);
  return t * t;
};
function set(e: Element, values: Record<string, string | number>) {
  for (const [k, v] of Object.entries(values)) e.setAttribute(k, typeof v === "number" ? String(Math.round(v * 1000) / 1000) : v);
}
function hide(e: SVGElement, hidden: boolean) {
  e.style.display = hidden ? "none" : "";
}
