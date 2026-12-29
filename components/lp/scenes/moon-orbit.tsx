"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { moonPhaseAt, type MoonPhaseKey } from "@openathar/athan-core-ts";
import { hijriOf } from "~/lib/hijri-names";
import { dateTag, type Locale } from "~/lib/i18n";
import { toArabicDigits } from "~/lib/prayer-times";
import { sceneCopy } from "~/lib/scene-copy";
import { useReducedMotion } from "~/lib/use-reduced-motion";
import { litPath } from "./moon-shape";
import { Scene } from "./scene";
import { EARTH, FACE } from "./window-scenes";

/**
 * The moon on its way around the Earth, seen from above, beside the moon as it looks from down here. The sun shines
 * from the left; whoever moves the moon sees why its face changes. Eight marks are the eight named phases.
 * It begins today; a chosen date (a birthday) takes its place, and moving the moon counts on from there.
 */
const EARTH_PICTURE = { id: "earth", source: EARTH, texture: "/textures/2k_earth_daymap.jpg" };
const DAY = 86_400_000;
const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const SYNODIC = 29.530588853;
const KEYS: MoonPhaseKey[] = ["new", "waxing-crescent", "first-quarter", "waxing-gibbous", "full", "waning-gibbous", "last-quarter", "waning-crescent"];
/** Quarters and full and new moon last a day; everything between has the other four names. */
const keyOf = (f: number): MoonPhaseKey => {
  const day = 1 / SYNODIC;
  for (const i of [0, 2, 4, 6]) if (Math.abs(((f - i / 8 + 1.5) % 1) - 0.5) < day) return KEYS[i];
  return KEYS[Math.floor(f * 4) * 2 + 1];
};
const R = 150;
/** New moon stands between Earth and sun (left); from there counter-clockwise, as seen from the north. */
const spot = (f: number, r = R) => ({ x: -Math.cos(f * Math.PI * 2) * r, y: Math.sin(f * Math.PI * 2) * r });

export function MoonOrbit({ locale, phaseNames }: { locale: Locale; phaseNames: Record<string, string> }) {
  const c = sceneCopy[locale].orbit;
  const still = useReducedMotion();
  const svg = useRef<SVGSVGElement>(null);
  /** The day it counts from. */
  const [base, setBase] = useState<{ date: Date; f: number } | null>(null);
  /** At that day, or on the way to it. */
  const [home, setHome] = useState(true);
  const [f, setF] = useState(0.5);
  const raf = useRef(0);

  useEffect(() => {
    const date = new Date();
    const start = moonPhaseAt(date).ageDays / SYNODIC;
    setBase({ date, f: start });
    setF(start);
    return () => cancelAnimationFrame(raf.current);
  }, []);

  const count = (date: Date) => {
    const to = moonPhaseAt(date).ageDays / SYNODIC;
    setBase({ date, f: to });
    setHome(true);
    go(to);
  };

  const drag = (e: PointerEvent) => {
    cancelAnimationFrame(raf.current);
    setHome(false);
    const r = svg.current!.getBoundingClientRect();
    const a = Math.atan2(e.clientY - r.top - r.height / 2, -(e.clientX - r.left - r.width / 2));
    setF((a / (Math.PI * 2) + 1) % 1);
  };
  /** Travels forward in time, as the real moon does. */
  const go = (to: number) => {
    cancelAnimationFrame(raf.current);
    const way = (to - f + 1) % 1;
    if (still || way < 0.001) return setF(to);
    const from = f;
    const began = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - began) / (500 + way * 1900));
      setF((from + way * (k * k * (3 - 2 * k))) % 1);
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  const moon = spot(f);
  const ahead = base && !home ? (f - base.f + 1) % 1 : 0;
  const date = base && new Date(base.date.getTime() + ahead * SYNODIC * DAY);
  const real = home && date ? moonPhaseAt(date) : null;
  const key = real?.key ?? keyOf(f);
  const lit = real?.illumination ?? (1 - Math.cos(f * Math.PI * 2)) / 2;
  const hijri = date && hijriOf(date, locale);
  const num = (v: number) => (locale === "ar" ? toArabicDigits(v) : String(v));
  const face = useMemo(() => ({ id: "moon face", source: FACE, texture: "/textures/moon_lroc_2k.jpg", phase: f }), [f]);

  return (
    <div className="mo">
      <h3 className="lp-sub">{c.title}</h3>
      <p className="mo-drag">{c.drag}</p>
      <div className="mo-row" dir="ltr">
        <div className="mo-map">
        <svg
          ref={svg}
          viewBox="-215 -200 430 400"
          className="mo-orbit"
          aria-hidden
          onPointerDown={(e) => {
            if ((e.target as Element).closest("[data-mark]")) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag(e);
          }}
          onPointerMove={(e) => e.buttons > 0 && e.currentTarget.hasPointerCapture(e.pointerId) && drag(e)}
        >
          <defs>
            <linearGradient id="mo-ray"><stop stopColor="#d4a95f" stopOpacity="0" /><stop offset=".45" stopColor="#d4a95f" stopOpacity=".7" /><stop offset="1" stopColor="#d4a95f" stopOpacity="0" /></linearGradient>
          </defs>
          {[-168, -120, -72, -24, 24, 72, 120, 168].map((y, i) => (
            <rect key={y} className="mo-ray" x="-215" y={y} width="120" height="1.4" fill="url(#mo-ray)" style={{ animationDelay: `${-i * 0.53}s` }} />
          ))}
          <circle r={R} className="mo-ring" />
          <line className="mo-sight" x2={moon.x} y2={moon.y} />
          <circle r="38" fill="#0a1a2c" />
          {KEYS.map((k, i) => {
            const p = spot(i / 8);
            return (
              <g key={k} data-mark onClick={() => {
                setHome(false);
                go(i / 8);
              }} className={`mo-mark${k === key ? " is-on" : ""}`} transform={`translate(${p.x} ${p.y})`}>
                <circle r="19" fill="transparent" />
                <circle r="4" />
              </g>
            );
          })}
          {base && <circle className="mo-today" cx={spot(base.f, R + 34).x} cy={spot(base.f, R + 34).y} r="3.5" />}
          <g transform={`translate(${moon.x} ${moon.y})`} className="mo-moon">
            <circle r="17" fill="#2a3040" />
            <path d="M0-17A17 17 0 0 0 0 17Z" fill="#e9e3d4" />
            <circle r="24" className="mo-hold" />
          </g>
        </svg>
          <Scene picture={EARTH_PICTURE} className="mo-earth" fps={30} />
        </div>
        <figure className="mo-face">
          <span className="mo-disc">
          <svg viewBox="-104 -104 208 208" role="img" aria-label={phaseNames[key]}>
            <defs>
              <clipPath id="mo-disc"><circle r="100" /></clipPath>
              <clipPath id="mo-lit"><path d={litPath(f, 100)} /></clipPath>
              <filter id="mo-soft"><feGaussianBlur stdDeviation="2.2" /></filter>
              <mask id="mo-mask"><rect x="-104" y="-104" width="208" height="208" fill="#0b0b0b" /><path d={litPath(f, 101)} fill="#fff" filter="url(#mo-soft)" /></mask>
            </defs>
            <g clipPath="url(#mo-disc)">
              <circle r="100" fill="#0d121c" />
              <image href="/textures/moon_lroc_2k.jpg" x="-200" y="-100" width="400" height="200" preserveAspectRatio="none" mask="url(#mo-mask)" />
            </g>
          </svg>
          <Scene picture={face} />
          </span>
          <figcaption dir={locale === "ar" ? "rtl" : "ltr"}>
            <b aria-live="polite">{phaseNames[key]}</b>
            <span>{c.lit.replace("{n}", num(Math.round(lit * 100)))}</span>
            {date && hijri && (
              <>
                <span className="mo-when">{new Intl.DateTimeFormat(dateTag(locale), { weekday: "short", day: "numeric", month: "long", year: "numeric" }).format(date)}</span>
                <span>
                  {num(hijri.day)} {hijri.monthName} {num(hijri.year)}
                </span>
              </>
            )}
          </figcaption>
        </figure>
      </div>
      <input
        className="sd-range"
        type="range"
        min={0}
        max={0.999}
        step={0.005}
        value={f}
        aria-label={c.drag}
        aria-valuetext={phaseNames[key]}
        onChange={(e) => {
          cancelAnimationFrame(raf.current);
          setHome(false);
          setF(Number(e.target.value));
        }}
      />
      <p className="mo-pick">
        <label>
          {c.pick}
          <input type="date" value={date ? isoDay(date) : ""} onChange={(e) => e.target.value && count(new Date(`${e.target.value}T12:00:00`))} />
        </label>
        {date && isoDay(date) !== isoDay(new Date()) && (
          <button type="button" onClick={() => count(new Date())}>
            {c.back}
          </button>
        )}
      </p>
    </div>
  );
}
