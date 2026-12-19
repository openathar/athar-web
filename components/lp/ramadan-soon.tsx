"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { dateTag, type Locale } from "~/lib/i18n";
import { toArabicDigits } from "~/lib/prayer-times";
import { todayIsoInZone } from "~/lib/ramadan";
import { fill, type RamadanCopy } from "~/lib/ramadan-copy";
import { ramadanMoment, type RamadanMoment } from "~/lib/ramadan-soon";

/**
 * Startseite: "Ramadan kommt" (Countdown, Abend der Hilal-Suche, erster
 * Fastentag), im Ramadan "Ramadan Mubarak · Tag N", am Eid "Eid Mubarak",
 * danach nichts. Logik: lib/ramadan-soon.ts.
 *
 * Der Server reicht seinen Stand (UTC-Datum) als `initial` durch, der erste
 * Client-Render ist damit identisch. Die Daten-Zeile (Intl-Formatierung kann
 * zwischen Server- und Browser-ICU abweichen) kommt erst nach dem Mount,
 * zusammen mit dem Ortsdatum des Besuchers.
 */
export function RamadanSoon({
  locale,
  copy: c,
  eyebrow,
  initial,
}: {
  locale: Locale;
  copy: RamadanCopy["soon"];
  /** "Ramadan {year}" */
  eyebrow: string;
  initial: RamadanMoment | null;
}) {
  const [moment, setMoment] = useState(initial);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    setMoment(ramadanMoment(todayIsoInZone(zone)));
    setMounted(true);
  }, []);

  if (!moment) return null;
  const num = (v: number) => (locale === "ar" ? toArabicDigits(v) : String(v));
  const href = `/${locale}/ramadan`;

  if (moment.state === "eid") {
    return (
      <p className="lp-rsoon">
        <span className="lp-rsoon-head">{c.eid}</span>
      </p>
    );
  }

  if (moment.state === "ramadan") {
    return (
      <div className="lp-rsoon">
        <p className="lp-rsoon-head">
          {c.mubarak} <span className="lp-rsoon-count">· {fill(c.dayOf, { day: num(moment.day), days: num(moment.days) })}</span>
        </p>
        <Link href={href} className="lp-link">
          {c.todayLink} <span aria-hidden className="lp-app-arrow">→</span>
        </Link>
      </div>
    );
  }

  const n = moment.daysUntil;
  const plural = c.daysUntil[new Intl.PluralRules(dateTag(locale)).select(n)] ?? c.daysUntil.other;
  const count = n === 1 ? c.tomorrow : fill(plural, { n: num(n) });
  const fmt = new Intl.DateTimeFormat(dateTag(locale), { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  const day = (iso: string) => fmt.format(new Date(`${iso}T00:00:00Z`));

  return (
    <div className="lp-rsoon">
      <div>
        <p className="lp-rsoon-head">
          <span className="mono lp-rsoon-eyebrow">{fill(eyebrow, { year: num(moment.hijriYear) })}</span>
          <span className="lp-rsoon-count">{count}</span>
        </p>
        {/* Erst nach dem Mount: Datumstexte aus Intl. Bis dahin haelt die Zeile ihren Platz. */}
        <ul className="lp-rsoon-dates" aria-hidden={!mounted}>
          <li>{mounted ? fill(c.sighting, { date: day(moment.sightingEvening) }) : "\u00a0"}</li>
          <li>{mounted ? fill(c.start, { date: day(moment.start) }) : "\u00a0"}</li>
        </ul>
        <Link href={href} className="lp-link">
          {c.link} <span aria-hidden className="lp-app-arrow">→</span>
        </Link>
      </div>
    </div>
  );
}

/**
 * Die grosse Laterne oben am Mond (page.tsx, .lp-hero2-moon): vor und im Ramadan, sonst nichts.
 * Gleicher Stand wie RamadanSoon: erst der des Servers, nach dem Mount der des Besuchers.
 */
export function RamadanFanous({ initial }: { initial: RamadanMoment | null }) {
  const [moment, setMoment] = useState(initial);
  useEffect(() => {
    setMoment(ramadanMoment(todayIsoInZone(Intl.DateTimeFormat().resolvedOptions().timeZone)));
  }, []);
  if (!moment || moment.state === "eid") return null;
  return <Fanous />;
}

/*
 * Glitzer, der aus der Laterne rieselt: Startpunkt (x, y in Einheiten `--u` der 36×60-Box), Weg (dx, dy),
 * Dauer, Versatz (negativ: beim Laden schon unterwegs), Groesse; `dot` = runder Funke statt Stern.
 * Feste Werte, damit Server- und Client-Render gleich sind.
 */
const GLITTER: { x: number; y: number; dx: number; dy: number; dur: number; delay: number; size: number; dot?: boolean }[] = [
  { x: 18, y: 50, dx: -6, dy: 52, dur: 3.2, delay: 0, size: 6 },
  { x: 13, y: 44, dx: -12, dy: 40, dur: 2.8, delay: -0.5, size: 2, dot: true },
  { x: 23, y: 46, dx: 10, dy: 46, dur: 3.0, delay: -1.0, size: 5 },
  { x: 18, y: 54, dx: 3, dy: 62, dur: 3.6, delay: -1.7, size: 2.5, dot: true },
  { x: 10, y: 36, dx: -14, dy: 34, dur: 2.6, delay: -2.1, size: 4.5 },
  { x: 26, y: 34, dx: 13, dy: 38, dur: 2.9, delay: -0.3, size: 1.5, dot: true },
  { x: 16, y: 52, dx: -3, dy: 58, dur: 3.4, delay: -2.6, size: 5.5 },
  { x: 21, y: 50, dx: 7, dy: 54, dur: 3.1, delay: -1.3, size: 1.5, dot: true },
  { x: 14, y: 48, dx: -9, dy: 48, dur: 3.3, delay: -2.9, size: 4 },
  { x: 24, y: 40, dx: 15, dy: 30, dur: 2.7, delay: -2.3, size: 2, dot: true },
];

/** Laengen der 36×60-Box; die CSS-Variable `--u` (lp.css) bestimmt die Groesse der Laterne. */
const u = (n: number) => `calc(${n} * var(--u))`;

/* Funkeln an Ort und Stelle rund um die Laterne. */
const GLINTS: { x: number; y: number; size: number; delay: number }[] = [
  { x: 3, y: 20, size: 5, delay: 0 },
  { x: 33, y: 27, size: 4, delay: -1.1 },
  { x: 5, y: 44, size: 3.5, delay: -2.0 },
];

/**
 * Ramadan-Laterne (Fanous) in Gold, wie die der App (mobile/src/components/lantern-shader.ts):
 * Ring, Kuppel mit Lichtloechern, Krone, drei Glasfenster unter Spitzboegen, Flamme. Sie pendelt
 * am Ring, die Flamme flackert, ihr Licht atmet, und sie schuettet Glitzer. Nur transform/opacity;
 * bei prefers-reduced-motion steht sie still mit ruhigem Schein, ohne Glitzer (lp.css).
 */
function Fanous() {
  return (
    <span className="lp-rsoon-fanous" aria-hidden>
      <span className="lp-rsoon-sway">
        <span className="lp-rsoon-glow" />
        <svg viewBox="0 0 36 60">
          <defs>
            <linearGradient id="lp-rsoon-metal" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" className="lp-rsoon-m-dark" />
              <stop offset="0.32" className="lp-rsoon-m-light" />
              <stop offset="0.58" className="lp-rsoon-m-mid" />
              <stop offset="1" className="lp-rsoon-m-dark" />
            </linearGradient>
            <radialGradient id="lp-rsoon-glass" gradientUnits="userSpaceOnUse" cx="18" cy="35" r="13">
              <stop offset="0" stopColor="#fff4d6" />
              <stop offset="0.35" stopColor="#f5c26a" />
              <stop offset="0.75" stopColor="#d27c2c" />
              <stop offset="1" stopColor="#87441a" />
            </radialGradient>
            <radialGradient id="lp-rsoon-shine" gradientUnits="userSpaceOnUse" cx="18" cy="35" r="11">
              <stop offset="0" stopColor="#fffaea" stopOpacity="0.95" />
              <stop offset="1" stopColor="#ffd98f" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g className="lp-rsoon-metal" fill="url(#lp-rsoon-metal)">
            <circle cx="18" cy="3.4" r="2.3" fill="none" className="lp-rsoon-ring" strokeWidth="1.2" />
            <path d="M17.25 5.6h1.5v3.6h-1.5z" />
            <circle cx="18" cy="10.2" r="1.3" />
            <path d="M18 10.8C19.6 14 27 15.4 27 21.2H9C9 15.4 16.4 14 18 10.8Z" />
            <rect x="7" y="21" width="22" height="2.6" rx="0.9" />
            <path d="M8.2 23.6H27.8L26.4 44.2H9.6Z" />
            <path d="M9.6 44.2H26.4L23.2 49H12.8Z" />
            <rect x="13.4" y="49" width="9.2" height="2" rx="0.8" />
            <path d="M15.6 51H20.4L18 55.6Z" />
            <circle cx="18" cy="56.5" r="0.9" />
          </g>
          <g className="lp-rsoon-edge" fill="none" strokeWidth="0.5">
            <path d="M7.6 23.6H28.4M9.4 44.2H26.6M13.4 49H22.6" />
          </g>
          <g fill="url(#lp-rsoon-glass)">
            <path d="M14.4 42.6V29.6Q14.4 27 18 25.4Q21.6 27 21.6 29.6V42.6Z" />
            <path d="M10.1 42.6L9.4 29.8Q9.7 27.4 12.3 26Q13 27.4 13 29.8V42.6Z" />
            <path d="M25.9 42.6L26.6 29.8Q26.3 27.4 23.7 26Q23 27.4 23 29.8V42.6Z" />
          </g>
          <g className="lp-rsoon-light">
            <g fill="url(#lp-rsoon-shine)">
              <path d="M14.4 42.6V29.6Q14.4 27 18 25.4Q21.6 27 21.6 29.6V42.6Z" />
              <path d="M10.1 42.6L9.4 29.8Q9.7 27.4 12.3 26Q13 27.4 13 29.8V42.6Z" />
              <path d="M25.9 42.6L26.6 29.8Q26.3 27.4 23.7 26Q23 27.4 23 29.8V42.6Z" />
            </g>
            <g fill="#ffe6a8">
              <circle cx="18" cy="15.6" r="0.65" />
              <circle cx="15" cy="18.4" r="0.7" />
              <circle cx="18" cy="18.6" r="0.75" />
              <circle cx="21" cy="18.4" r="0.7" />
              <circle cx="12" cy="19.6" r="0.55" />
              <circle cx="24" cy="19.6" r="0.55" />
            </g>
          </g>
          {/* Sprossen der Seitenfenster: ein Hauch Mashrabiya */}
          <g className="lp-rsoon-edge" fill="none" strokeWidth="0.45">
            <path d="M9.7 34.5H13M23 34.5H26.3M9.9 38.6H13M23 38.6H26.1" />
          </g>
          <g className="lp-rsoon-flame">
            <path d="M18 30.2C19.9 32.8 20.7 34.9 20.1 36.9C19.6 38.5 16.4 38.5 15.9 36.9C15.3 34.9 16.1 32.8 18 30.2Z" fill="#ffd27a" />
            <path d="M18 33C18.9 34.6 19.2 35.8 18.9 36.9C18.6 37.7 17.4 37.7 17.1 36.9C16.8 35.8 17.1 34.6 18 33Z" fill="#fffaf0" />
          </g>
        </svg>
      </span>
      <span className="lp-rsoon-glitter">
        {GLITTER.map((g, i) => (
          <i
            key={i}
            className={g.dot ? "lp-rsoon-dot" : undefined}
            style={
              {
                insetInlineStart: u(g.x),
                insetBlockStart: u(g.y),
                width: u(g.size),
                height: u(g.size),
                marginInlineStart: u(-g.size / 2),
                marginBlockStart: u(-g.size / 2),
                "--dx": u(g.dx),
                "--dy": u(g.dy),
                animationDuration: `${g.dur}s`,
                animationDelay: `${g.delay}s`,
              } as CSSProperties
            }
          />
        ))}
        {GLINTS.map((g, i) => (
          <i
            key={`g${i}`}
            className="lp-rsoon-glint"
            style={{
              insetInlineStart: u(g.x),
              insetBlockStart: u(g.y),
              width: u(g.size),
              height: u(g.size),
              marginInlineStart: u(-g.size / 2),
              marginBlockStart: u(-g.size / 2),
              animationDelay: `${g.delay}s`,
            }}
          />
        ))}
      </span>
    </span>
  );
}
