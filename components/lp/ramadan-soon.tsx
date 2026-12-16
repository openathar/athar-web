"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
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
      {/* Zunehmende Sichel wie auf /ramadan: hell unten rechts, auch in RTL — es ist der Himmel, kein Text. */}
      <svg className="lp-rsoon-hilal" viewBox="0 0 100 100" aria-hidden>
        <defs>
          <mask id="lp-rsoon-cut">
            <rect width="100" height="100" fill="#fff" />
            <circle cx="38" cy="40" r="37" fill="#000" />
          </mask>
        </defs>
        <circle cx="50" cy="50" r="40" fill="currentColor" mask="url(#lp-rsoon-cut)" />
      </svg>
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
