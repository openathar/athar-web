"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Methods, PrayerTimes } from "@openathar/athan-core-ts";
import type { CosmosPlace, StripLabels } from "~/components/cosmos-place";
import { solarDeclination } from "~/lib/astro-earth";
import type { Locale } from "~/lib/i18n";
import { getPrayerTimesForCoords, prayerKeys, toArabicDigits, utcOffsetHoursForZone, type PrayerKey } from "~/lib/prayer-times";
import { sceneCopy } from "~/lib/scene-copy";
import { scatter, useCanvas } from "./use-canvas";

/**
 * The day of the chosen place, drawn from the same calculation as its prayer times: the path of the sun over the
 * horizon, a stick and its shadow. Dragging the sun shows why each prayer begins when it does. The times below are
 * buttons that send the sun there; a slider does the same for the keyboard.
 */
const DEG = Math.PI / 180;
type RGB = [number, number, number];
/** Sky at the zenith and at the horizon, by height of the sun. */
const SKY: [number, RGB, RGB][] = [
  [-18, [8, 12, 22], [11, 16, 26]],
  [-9, [12, 22, 48], [52, 48, 74]],
  [-1, [28, 48, 86], [206, 118, 66]],
  [8, [46, 88, 128], [226, 178, 118]],
  [28, [38, 98, 146], [140, 184, 200]],
];
const skyAt = (alt: number, k: 1 | 2) => {
  const i = Math.max(1, SKY.findIndex((s) => s[0] >= alt));
  const [a, b] = alt >= 28 ? [SKY[4], SKY[4]] : [SKY[i - 1], SKY[i]];
  const m = a === b ? 0 : Math.min(1, Math.max(0, (alt - a[0]) / (b[0] - a[0])));
  return `rgb(${a[k].map((v, c) => Math.round(v + (b[k][c] - v) * m)).join(",")})`;
};
const wrap = (h: number) => ((h % 24) + 24) % 24;

export function SunDay({ place, locale, labels }: { place: CosmosPlace | null; locale: Locale; labels: StripLabels }) {
  const c = sceneCopy[locale].sun;
  const rtl = locale === "ar";
  const num = (v: string | number) => (rtl ? toArabicDigits(v) : String(v));
  const day = useMemo(() => {
    if (!place) return null;
    const now = new Date();
    const zone = place.zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
    const offset = utcOffsetHoursForZone(zone, now);
    const times = new PrayerTimes(Methods.MWL).getTimes(now.getFullYear(), now.getMonth() + 1, now.getDate(), place.lat, place.lon);
    const local = (ms: number) => wrap(ms / 3_600_000 + offset);
    const dec = solarDeclination(now) * DEG;
    const lat = place.lat * DEG;
    const noon = local(times.dhuhr);
    const alt = (h: number) => Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos((h - noon) * 15 * DEG)) / DEG;
    const at = {} as Record<PrayerKey, number>;
    for (const k of prayerKeys) at[k] = local(times[k]);
    return { alt, at, noon, now: local(now.getTime()), text: getPrayerTimesForCoords(place.lat, place.lon, place.label, place.zone, now).timings };
  }, [place]);

  const [hour, setHour] = useState(12);
  const [picked, setPicked] = useState<PrayerKey | null>(null);
  const goal = useRef<number | null>(null);
  const shown = useRef(12);
  const started = useRef(false);

  // A new place: the sun goes to that place's present.
  useEffect(() => {
    if (!day) return;
    if (!started.current) shown.current = Number.isFinite(day.at.fajr) ? day.at.fajr : 0;
    started.current = true;
    setPicked(null);
    goal.current = day.now;
  }, [day]);

  const { ref, redraw } = useCanvas(({ g, w, h, t, dt, still }) => {
    if (!day) return;
    if (goal.current !== null) {
      const d = goal.current - shown.current;
      // At most three hours a second: slow enough to watch the shadow turn.
      const step = Math.min(Math.abs(d) * (1 - Math.exp(-dt * 2.6)), 3 * dt);
      shown.current = still || Math.abs(d) < 0.01 ? goal.current : shown.current + Math.sign(d) * step;
      if (shown.current === goal.current) goal.current = null;
      setHour(shown.current);
    }
    const at = shown.current;
    const alt = day.alt(at);
    const X = (hr: number) => (rtl ? 1 - hr / 24 : hr / 24) * w;
    const horizon = h * 0.6;
    const top = Math.max(38, day.alt(day.noon));
    // Below the horizon the path flattens out, so that a deep night stays in the picture; no kink at the horizon itself.
    const rise = (h * 0.46) / top;
    const floor = h * 0.3;
    const Y = (a: number) => horizon - (a > 0 ? a * rise : -floor * (1 - Math.exp((a * rise) / floor)));
    const sx = X(at);
    const sy = Y(alt);

    const sky = g.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, skyAt(alt, 1));
    sky.addColorStop(1, skyAt(alt, 2));
    g.fillStyle = sky;
    g.fillRect(0, 0, w, horizon);
    const dark = Math.min(1, Math.max(0, (-alt - 3) / 12));
    for (let i = 0; dark > 0 && i < 110; i++) {
      g.globalAlpha = dark * (0.35 + 0.5 * scatter(i + 7)) * (0.75 + 0.25 * Math.sin(t * (0.6 + scatter(i)) + i));
      g.fillStyle = "#e9e3d4";
      const r = 0.5 + scatter(i + 40) * 0.9;
      g.fillRect(scatter(i + 90) * w, scatter(i + 200) * horizon * 0.94, r * 1.6, r * 1.6);
    }
    g.globalAlpha = 1;
    // The light around the sun, before the ground covers it.
    const halo = g.createRadialGradient(sx, sy, 0, sx, sy, h * 0.55);
    const glow = Math.max(0, Math.min(1, (alt + 14) / 14));
    halo.addColorStop(0, `rgba(255,226,166,${0.75 * glow})`);
    halo.addColorStop(0.12, `rgba(255,200,120,${0.3 * glow})`);
    halo.addColorStop(1, "rgba(255,170,90,0)");
    g.fillStyle = halo;
    g.fillRect(0, 0, w, horizon);

    const ground = g.createLinearGradient(0, horizon, 0, h);
    const lit = Math.max(0, Math.min(1, (alt + 4) / 26));
    ground.addColorStop(0, `rgb(${16 + 62 * lit},${24 + 60 * lit},${30 + 34 * lit})`);
    ground.addColorStop(1, "#0b0f17");
    g.fillStyle = ground;
    g.fillRect(0, horizon, w, h - horizon);

    // The path of the day; what has passed is drawn in light.
    for (const past of [false, true]) {
      g.beginPath();
      for (let i = 0; i <= 192; i++) {
        const hr = past ? (i / 192) * at : (i / 192) * 24;
        if (i) g.lineTo(X(hr), Y(day.alt(hr)));
        else g.moveTo(X(hr), Y(day.alt(hr)));
      }
      g.strokeStyle = past ? "rgba(255,226,166,.85)" : "rgba(233,227,212,.28)";
      g.lineWidth = past ? 1.8 : 1.2;
      g.setLineDash(past ? [] : [2, 6]);
      g.stroke();
    }
    g.setLineDash([]);

    // The stick and its shadow, away from the sun.
    const foot = { x: w / 2, y: horizon + (h - horizon) * 0.42 };
    const stick = h * 0.13;
    if (alt > 0.3) {
      const long = Math.min(stick / Math.tan(alt * DEG), w * 0.7);
      const side = sx > foot.x ? -1 : 1;
      const end = foot.x + side * long;
      const shade = g.createLinearGradient(foot.x, 0, end, 0);
      shade.addColorStop(0, "rgba(4,7,12,.9)");
      shade.addColorStop(1, `rgba(4,7,12,${long > stick * 4 ? 0 : 0.55})`);
      g.strokeStyle = shade;
      g.lineWidth = 7;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(foot.x, foot.y);
      g.lineTo(end, foot.y + 5);
      g.stroke();
      // One stick, laid on the ground as a measure.
      g.strokeStyle = "rgba(212,169,95,.75)";
      g.lineWidth = 1;
      for (let k = 1; k * stick <= long + stick && k * stick < w * 0.46; k++) {
        g.beginPath();
        g.moveTo(foot.x + side * k * stick, foot.y + 13);
        g.lineTo(foot.x + side * k * stick, foot.y + 21);
        g.stroke();
      }
    }
    g.strokeStyle = "#d4a95f";
    g.lineWidth = 4;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(foot.x, foot.y);
    g.lineTo(foot.x, foot.y - stick);
    g.stroke();

    for (const k of prayerKeys) {
      if (!Number.isFinite(day.at[k])) continue;
      const [x, y] = [X(day.at[k]), Y(day.alt(day.at[k]))];
      const near = Math.abs(day.at[k] - at) < 0.12;
      g.fillStyle = near ? "#fff3d6" : at >= day.at[k] ? "#d4a95f" : "#0b0f17";
      g.strokeStyle = "#d4a95f";
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(x, y, near ? 7 : 5, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      if (near && !still) {
        const p = (t * 0.6) % 1;
        g.globalAlpha = 1 - p;
        g.beginPath();
        g.arc(x, y, 7 + p * 30, 0, Math.PI * 2);
        g.stroke();
        g.globalAlpha = 1;
      }
    }
    g.fillStyle = alt > -0.8 ? "#fff0c8" : "rgba(255,206,140,.55)";
    g.beginPath();
    g.arc(sx, sy, 13, 0, Math.PI * 2);
    g.fill();
  });

  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const k = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    set((rtl ? 1 - k : k) * 24);
  };
  const set = (v: number) => {
    const to = Math.min(23.99, v);
    goal.current = null;
    shown.current = to;
    setHour(to);
    setPicked(null);
    redraw();
  };
  const send = (to: number, k: PrayerKey | null) => {
    goal.current = to;
    setPicked(k);
    redraw();
  };

  const alt = day ? day.alt(hour) : 0;
  const minutes = Math.floor(hour * 60 + 0.01);
  const clock = `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  const degrees = num(Math.abs(alt).toFixed(0));
  const long = 1 / Math.tan(alt * DEG);
  const usual = picked === "fajr" ? -18 : picked === "isha" ? -17 : null;
  const why = picked && day ? (usual !== null && Math.abs(day.alt(day.at[picked]) - usual) > 1.2 ? c.bright : c.why[picked]) : c.drag;

  return (
    <div className="sd">
      <p className="sd-place">
        {place?.current ? labels.currentLocation : labels.timesFor} <b>{place?.label ?? "…"}</b>
      </p>
      <div className="sd-stage">
        <canvas
          ref={ref}
          aria-hidden
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            move(e);
          }}
          onPointerMove={(e) => e.buttons > 0 && move(e)}
        />
        <div className="sd-read">
          <span className="sd-clock" dir="ltr">{num(clock)}</span>
          <span>{(alt >= 0 ? c.high : c.low).replace("{n}", degrees)}</span>
          <span>{alt > 0.5 ? c.shadow.replace("{n}", new Intl.NumberFormat(rtl ? "ar-EG" : locale, { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false }).format(long)) : c.none}</span>
        </div>
      </div>
      <input
        className="sd-range"
        type="range"
        min={0}
        max={24}
        step={1 / 12}
        value={hour}
        aria-label={c.drag}
        aria-valuetext={`${clock}, ${(alt >= 0 ? c.high : c.low).replace("{n}", degrees)}`}
        onChange={(e) => set(Number(e.target.value))}
      />
      <div className="sd-times">
        {prayerKeys.map((k) => (
          <button key={k} type="button" disabled={!day?.text[k]} aria-pressed={picked === k} onClick={() => day && send(day.at[k], k)}>
            <span>{labels.names[k]}</span>
            <b dir="ltr">{day?.text[k] ? num(day.text[k]!) : "—"}</b>
          </button>
        ))}
        <button type="button" className="sd-now" onClick={() => day && send(day.now, null)}>
          <span>{c.now}</span>
          <b dir="ltr">☉</b>
        </button>
      </div>
      <p className="sd-why" aria-live="polite">{why}</p>
      <p className="sd-source mono">{labels.source}: athan-core · MWL</p>
    </div>
  );
}
