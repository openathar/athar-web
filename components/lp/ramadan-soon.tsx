"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { dateTag, type Locale } from "~/lib/i18n";
import { toArabicDigits } from "~/lib/prayer-times";
import { visitorNow } from "~/lib/visitor-now";
import { todayIsoInZone } from "~/lib/ramadan";
import { fill, type RamadanCopy } from "~/lib/ramadan-copy";
import { ramadanMoment, type RamadanMoment } from "~/lib/ramadan-soon";

/**
 * Startseite: "Ramadan kommt" (Countdown, Abend der Hilal-Suche, erster
 * Fastentag), im Ramadan "Ramadan Mubarak · Tag N", am Eid "Eid Mubarak",
 * danach nichts. Logik: lib/ramadan-soon.ts. Daneben haengt so lange die
 * Laterne (components/light/swarm-home.ts); ihr Platz haengt an
 * `data-lantern` am Hero, das hier dem Ortsdatum nachgefuehrt wird.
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
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const now = ramadanMoment(todayIsoInZone(zone, visitorNow()));
    const hero = root.current?.closest<HTMLElement>(".lp-hero2");
    if (hero) {
      if (now) hero.dataset.lantern = "on";
      else delete hero.dataset.lantern;
    }
    setMoment(now);
    setMounted(true);
  }, []);

  const num = (v: number) => (locale === "ar" ? toArabicDigits(v) : String(v));
  const more = (label: string) => (
    <p className="lp-rsoon-more">
      <Link href={`/${locale}/ramadan`} className="lp-link">
        {label} <span aria-hidden className="lp-app-arrow">→</span>
      </Link>
    </p>
  );

  let body = null;
  if (moment?.state === "eid") {
    body = <p className="lp-rsoon-big">{c.eid}</p>;
  } else if (moment?.state === "ramadan") {
    body = (
      <>
        <p className="lp-eyebrow mono">{c.mubarak}</p>
        <p className="lp-rsoon-big">{fill(c.dayOf, { day: num(moment.day), days: num(moment.days) })}</p>
        {more(c.todayLink)}
      </>
    );
  } else if (moment) {
    const n = moment.daysUntil;
    const plural = c.daysUntil[new Intl.PluralRules(dateTag(locale)).select(n)] ?? c.daysUntil.other;
    const fmt = new Intl.DateTimeFormat(dateTag(locale), { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
    const day = (iso: string) => fmt.format(new Date(`${iso}T00:00:00Z`));
    body = (
      <>
        <p className="lp-eyebrow mono">{fill(eyebrow, { year: num(moment.hijriYear) })}</p>
        <p className="lp-rsoon-big">{n === 1 ? c.tomorrow : fill(plural, { n: num(n) })}</p>
        {/* Erst nach dem Mount: Datumstexte aus Intl. Bis dahin haelt die Zeile ihren Platz. */}
        <ul className="lp-rsoon-dates" aria-hidden={!mounted}>
          <li>{mounted ? fill(c.sighting, { date: day(moment.sightingEvening) }) : "\u00a0"}</li>
          <li>{mounted ? fill(c.start, { date: day(moment.start) }) : "\u00a0"}</li>
        </ul>
        {more(c.link)}
      </>
    );
  }
  return (
    <div ref={root} className="lp-rsoon" hidden={!moment}>
      {body}
    </div>
  );
}
