"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { moonPhaseAt } from "@openathar/athan-core-ts";
import { percent } from "~/lib/format";
import { dateTag, type Locale } from "~/lib/i18n";
import { dayAt } from "~/lib/month-arc";
import { toArabicDigits } from "~/lib/prayer-times";
import type { Adjust, RamadanTable } from "~/lib/ramadan";
import { fill, type RamadanCopy } from "~/lib/ramadan-copy";
import { monthState, msUntilClock } from "~/lib/ramadan-days";
import { visitorNow } from "~/lib/visitor-now";
import type { MonthSwarm } from "~/components/light/swarm-month";

/**
 * Der Monat als Bogen aus Lichtern: ein Licht je Fastentag, darin der Mond am Abend dieses Tages (berechnet,
 * moonPhaseAt). Vergangene Tage brennen, der heutige am hellsten; vor dem Ramadan ist alles dunkel und die
 * Mitte sagt, wann nach dem Hilal gesucht wird. Jedes Licht fuehrt zu seiner Zeile im Zeitplan darunter; daher
 * kommen auch die Zeiten in der Mitte. Zur Iftar-Zeit des gewaehlten Ortes geht einmal eine Welle durch den Bogen.
 *
 * Tastatur: ein Tab-Stopp, darin Pfeiltasten, Pos1 und Ende.
 */
export function MonthOfLights({
  locale,
  copy: c,
  table,
  adjust,
  today,
  zone,
  phaseNames,
}: {
  locale: Locale;
  copy: RamadanCopy;
  table: RamadanTable;
  adjust: Adjust;
  today: string | null;
  zone: string;
  phaseNames: Record<string, string>;
}) {
  const rtl = locale === "ar";
  const num = (v: number | string) => (rtl ? toArabicDigits(v) : String(v));
  const month = useMemo(() => (today ? monthState(today, adjust) : null), [today, adjust]);
  const now = month?.state === "fasting" ? month.day : 0;
  const [seen, setSeen] = useState<number | null>(null);
  const [stop, setStop] = useState<number | null>(null);
  const box = useRef<HTMLElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const swarm = useRef<MonthSwarm | null>(null);
  const { days, rows } = table;

  const moons = useMemo(
    () =>
      rows.map((r) => {
        const p = moonPhaseAt(new Date(`${r.date}T18:00:00Z`));
        return { d: litPath(p.phaseAngle), name: phaseNames[p.key], percent: Math.round(p.illumination * 100) };
      }),
    [rows, phaseNames],
  );

  /* ---------- Lichter ---------- */

  const show = month && { days, day: now, state: month.state, near: month.state === "waiting" ? month.near : 1 };
  const latest = useRef(show);
  latest.current = show;
  const ready = show !== null;

  useEffect(() => {
    const host = sky.current;
    const arc = box.current;
    if (!ready || !host || !arc) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let gone = false;
    const start = async () => {
      if (still.matches) return;
      const { startMonthSwarm } = await import("~/components/light/swarm-month");
      if (gone || still.matches || !latest.current) return;
      swarm.current = startMonthSwarm(host, arc, rtl, latest.current);
    };
    const change = () => {
      swarm.current?.stop();
      swarm.current = null;
      void start();
    };
    void start();
    still.addEventListener("change", change);
    return () => {
      gone = true;
      still.removeEventListener("change", change);
      swarm.current?.stop();
      swarm.current = null;
    };
  }, [ready, rtl]);

  const state = show?.state;
  useEffect(() => {
    if (latest.current) swarm.current?.show(latest.current);
  }, [days, now, state]);

  // Iftar: only when the moment comes while the page is open, and once.
  const iftar = now ? rows[now - 1].iftar : null;
  useEffect(() => {
    if (!iftar) return;
    const left = msUntilClock(iftar, zone, visitorNow());
    if (left <= 0) return;
    const timer = setTimeout(() => swarm.current?.kindle(), left);
    return () => clearTimeout(timer);
  }, [iftar, zone]);

  /* ---------- Text in der Mitte ---------- */

  const fmtDay = useMemo(() => new Intl.DateTimeFormat(dateTag(locale), { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }), [locale]);
  const dateOf = (iso: string) => fmtDay.format(new Date(`${iso}T00:00:00Z`));
  const dayOf = (day: number) => fill(c.soon.dayOf, { day: num(day), days: num(days) });
  const shown = seen ?? (now || null);
  const eyebrow = <p className="rmd-label mono">{fill(c.eyebrow, { year: num(table.hijriYear) })}</p>;

  let centre = eyebrow;
  if (shown && shown <= days) {
    const r = rows[shown - 1];
    centre = (
      <>
        {eyebrow}
        <p className="mol-big">{dayOf(shown)}</p>
        <p className="mol-note">{dateOf(r.date)}</p>
        <dl className="mol-times">
          <div>
            <dt>{c.table.suhur}</dt>
            <dd>{r.suhurEnds ? num(r.suhurEnds) : c.table.none}</dd>
          </div>
          <div>
            <dt>{c.table.iftar}</dt>
            <dd>{r.iftar ? num(r.iftar) : c.table.none}</dd>
          </div>
        </dl>
      </>
    );
  } else if (month?.state === "eid") {
    centre = <p className="mol-big">{c.soon.eid}</p>;
  } else if (month?.state === "waiting") {
    const n = month.daysUntil;
    centre = (
      <>
        {/* Zunehmende Sichel, noch blass: hell auf der Sonnenseite, auch in RTL — es ist der Himmel, kein Text. */}
        <svg className="mol-hilal" viewBox="0 0 100 100" aria-hidden>
          <mask id="mol-hilal-cut">
            <rect width="100" height="100" fill="#fff" />
            <circle cx="38" cy="40" r="37" fill="#000" />
          </mask>
          <circle cx="50" cy="50" r="40" fill="currentColor" mask="url(#mol-hilal-cut)" />
        </svg>
        {eyebrow}
        <p className="mol-big">{n === 1 ? c.soon.tomorrow : fill(c.soon.daysUntil[new Intl.PluralRules(dateTag(locale)).select(n)] ?? c.soon.daysUntil.other, { n: num(n) })}</p>
        <p className="mol-note">{fill(c.soon.sighting, { date: dateOf(month.sighting) })}</p>
      </>
    );
  }

  /* ---------- Bogen ---------- */

  const tab = stop ?? (now || 1);
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    const ahead = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    const next =
      e.key === ahead || e.key === "ArrowDown" ? Math.min(days, tab + 1) : e.key === back || e.key === "ArrowUp" ? Math.max(1, tab - 1) : e.key === "Home" ? 1 : e.key === "End" ? days : 0;
    if (!next) return;
    e.preventDefault();
    setStop(next);
    box.current?.querySelector<HTMLElement>(`[data-day="${next}"]`)?.focus();
  };

  return (
    <>
      <div ref={sky} className="mol-sky" aria-hidden />
      <nav ref={box} className="mol" aria-label={c.daysLabel} onKeyDown={onKey} onPointerLeave={() => setSeen(null)}>
        <ol>
          {rows.map((r, i) => {
            const [x, y] = dayAt(i, days, false);
            const day = r.day;
            return (
              <li
                key={day}
                className={day === now ? "is-lit is-now" : day < now ? "is-lit" : undefined}
                style={{ ["--x" as string]: x.toFixed(4), ["--y" as string]: y.toFixed(4) }}
              >
                <a
                  href={`#day-${day}`}
                  data-day={day}
                  tabIndex={today === null || day === tab ? undefined : -1}
                  aria-current={day === now ? "date" : undefined}
                  suppressHydrationWarning
                  aria-label={`${dayOf(day)} · ${dateOf(r.date)} · ${moons[i].name} ${percent(moons[i].percent / 100, locale)}`}
                  onPointerEnter={() => setSeen(day)}
                  onFocus={() => {
                    setSeen(day);
                    setStop(day);
                  }}
                  onBlur={() => setSeen(null)}
                >
                  <svg viewBox="-1.05 -1.05 2.1 2.1" aria-hidden>
                    <circle r="1" className="mol-disc" />
                    <path d={moons[i].d} className="mol-lit" />
                  </svg>
                </a>
              </li>
            );
          })}
        </ol>
        <div className="mol-centre">{centre}</div>
      </nav>
    </>
  );
}

/** The lit part of the moon in a unit circle: waxing (< 180°) lit on the right, as everywhere on this site. */
function litPath(phaseAngle: number): string {
  const waxing = phaseAngle <= 180;
  const c = Math.cos((phaseAngle * Math.PI) / 180);
  const rim = waxing ? 1 : 0;
  // The terminator bulges toward the lit side for a crescent, away from it when gibbous.
  const terminator = c > 0 ? 1 - rim : rim;
  return `M0-1A1 1 0 0 ${rim} 0 1A${Math.abs(c).toFixed(3)} 1 0 0 ${terminator} 0-1Z`;
}
