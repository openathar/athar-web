"use client";

import { useEffect, useState } from "react";
import { getPrayerTimesForCoords, nextPrayerKey, type PrayerKey } from "~/lib/prayer-times";
import { placeFromTimezone, type Place } from "~/lib/timezones";
import type { Locale } from "~/lib/i18n";
import { visitorNow } from "~/lib/visitor-now";

/**
 * Countdown to the next prayer. The place comes from the time zone (lib/timezones.ts); the visitor is never asked for a
 * position here. Worked out on the device (@openathar/athan-core-ts via lib/prayer-times), no request.
 */

export const PRAYER_NAME: Record<PrayerKey, Record<Locale, string>> = {
  fajr: { en: "Fajr", de: "Fadschr", ar: "الفجر", pl: "Fadżr", tr: "Sabah" },
  dhuhr: { en: "Dhuhr", de: "Dhuhr", ar: "الظهر", pl: "Zuhr", tr: "Öğle" },
  asr: { en: "Asr", de: "Asr", ar: "العصر", pl: "Asr", tr: "İkindi" },
  maghrib: { en: "Maghrib", de: "Maghrib", ar: "المغرب", pl: "Maghrib", tr: "Akşam" },
  isha: { en: "Isha", de: "Ischa", ar: "العشاء", pl: "Isza", tr: "Yatsı" },
};

/** Hour, minute, second as they stand after the number. */
const UNITS: Record<Locale, [string, string, string]> = {
  en: ["h", "m", "s"],
  de: ["h", "m", "s"],
  ar: ["h", "m", "s"],
  pl: [" godz.", " min", " s"],
  tr: [" sa", " dk", " sn"],
};

const MECCA = { lat: 21.4225, lon: 39.8262, city: "Makkah" };

const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const num = (n: string | number, l: Locale) =>
  l === "ar" ? String(n).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)]) : String(n);

function fmtCountdown(ms: number, l: Locale): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const hh = num(h, l), mm = num(m, l), ss = num(s, l);
  const [uh, um, us] = UNITS[l];
  if (h > 0) return `${hh}${uh} ${mm}${um}`;
  return `${mm}${um} ${ss}${us}`;
}

export function PrayerCountdown({ locale }: { locale: Locale }) {
  // Nothing before the page runs: the server knows neither the visitor's second nor their city, and React would keep
  // the name of the prayer it wrote.
  const [now, setNow] = useState<Date | null>(null);
  const [loc, setLoc] = useState<Place>(MECCA);

  useEffect(() => {
    setNow(visitorNow());
    const t = setInterval(() => setNow(visitorNow()), 1000);
    const here = placeFromTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    if (here) setLoc(here);
    return () => clearInterval(t);
  }, []);

  // An empty line holds the place.
  if (!now) return <span className="lp-count">{"\u00a0"}</span>;
  const data = getPrayerTimesForCoords(loc.lat, loc.lon, loc.city, undefined, now);
  const nowStr = now.toTimeString().slice(0, 5);
  const key = nextPrayerKey(data.timings, nowStr);
  if (!key) return null;

  const [h, m] = (data.timings[key] as string).split(":").map(Number);
  const target = new Date(now);
  target.setHours(h, m, 0, 0);
  if (target.getTime() <= now.getTime()) target.setDate(target.getDate() + 1);

  return (
    <span className="lp-count" aria-live="off">
      {PRAYER_NAME[key][locale]} · {fmtCountdown(target.getTime() - now.getTime(), locale)}
    </span>
  );
}
