"use client";

import { useEffect, useState, type ReactNode } from "react";
import { gregorianToHijri, hijriMonthNames } from "@openathar/athan-core-ts";
import type { Locale } from "~/lib/i18n";
import { toArabicDigits } from "~/lib/prayer-times";
import { sceneCopy } from "~/lib/scene-copy";

export type WheelDate = { key: string; name: string; note: string; when: string; iso: string; month: number; day: number };

/**
 * The Hijri year as a wheel of twelve months and their days, around the sphere of lights. The dates stand on it as
 * lights; choosing one turns the year until it is at the top. `children`: the sphere's place (light-form.tsx).
 */
const angle = (month: number, day: number) => ((month - 1 + (day - 1) / 30) / 12) * 360;
const at = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [(Math.cos(a) * r).toFixed(2), (Math.sin(a) * r).toFixed(2)] as const;
};

export function YearWheel({ dates, locale, children }: { dates: WheelDate[]; locale: Locale; children: ReactNode }) {
  const c = sceneCopy[locale].wheel;
  const [i, setI] = useState(0);
  const [turn, setTurn] = useState(-angle(dates[0].month, dates[0].day));
  const [now, setNow] = useState<{ month: number; day: number; ms: number } | null>(null);
  useEffect(() => {
    const d = new Date();
    const h = gregorianToHijri(d, locale);
    setNow({ month: h.month, day: h.day, ms: Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) });
  }, [locale]);
  const pick = (k: number) => {
    setI(k);
    // The short way round.
    const want = -angle(dates[k].month, dates[k].day);
    setTurn((t) => t + ((((want - t) % 360) + 540) % 360) - 180);
  };
  const cur = dates[i];
  const left = now ? Math.round((Date.parse(cur.iso) - now.ms) / 86_400_000) : null;
  const names = hijriMonthNames(locale);
  const here = now && at(angle(now.month, now.day), 262);

  return (
    <div className="yw">
      <div className="yw-stage">
        <div className="yw-core">{children}</div>
        <svg viewBox="-330 -330 660 660" aria-hidden>
          <path d="M0-318l8 13H-8Z" fill="#d4a95f" />
          <g className="yw-turn" style={{ transform: `rotate(${turn}deg)` }}>
            {Array.from({ length: 360 }, (_, k) => {
              const first = k % 30 === 0;
              const passed = now ? k <= angle(now.month, now.day) : false;
              const [x1, y1] = at(k, first ? 238 : 252);
              const [x2, y2] = at(k, 262);
              return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} className={first ? "is-first" : passed ? "is-past" : undefined} />;
            })}
            {names.map((n, m) => (
              <g key={n} transform={`rotate(${m * 30 + 15}) translate(0 -284)`} className={cur.month === m + 1 ? "is-on" : undefined}>
                {/* In the lower half of the wheel the names turn over, so that they can be read. */}
                <text textAnchor="middle" dominantBaseline="central" style={{ transform: `rotate(${Math.cos(((m * 30 + 15 + turn) * Math.PI) / 180) < -0.05 ? 180 : 0}deg)` }}>{n}</text>
              </g>
            ))}
            {here && <circle cx={here[0]} cy={here[1]} r="6" className="yw-now" />}
            {dates.map((d, k) => {
              const [x, y] = at(angle(d.month, d.day), 245);
              return (
                <g key={d.key} transform={`translate(${x} ${y})`} className={`yw-date${k === i ? " is-on" : ""}`} onClick={() => pick(k)}>
                  <circle r="22" fill="transparent" />
                  <circle r="14" className="yw-halo" />
                  <circle r="5.5" />
                </g>
              );
            })}
          </g>
        </svg>
      </div>
      <p className="sd-why">{c.drag}</p>
      <div className="yw-tabs">
        {dates.map((d, k) => (
          <button key={d.key} type="button" aria-pressed={k === i} onClick={() => pick(k)}>
            <b>{d.name}</b>
            <span className="mono">{d.when}</span>
          </button>
        ))}
      </div>
      <div className="yw-text" aria-live="polite">
        <p className="yw-left">{left === null ? "…" : left === 0 ? c.today : left === 1 ? c.day : c.days.replace("{n}", locale === "ar" ? toArabicDigits(left) : String(left))}</p>
        <p>{cur.note}</p>
      </div>
    </div>
  );
}
