"use client";

import { Methods, PrayerTimes } from "@openathar/athan-core-ts";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { Locale } from "~/lib/i18n";
import { IQAMA_AFTER, MOMENT_KEYS, momentAt, type Moment, type MomentKey } from "~/lib/prayer-moment";
import { placeFromTimezone, type Place } from "~/lib/timezones";
import { visitorNow } from "~/lib/visitor-now";

const MomentView = dynamic(() => import("./prayer-moment-view").then((m) => m.MomentView), { ssr: false });

/** The adhan times of one day, at the full minute: as the countdown on the page counts them. */
function timesOf(day: Date, place: Place): Record<MomentKey, number> {
  const t = new PrayerTimes(Methods.MWL).getTimes(day.getFullYear(), day.getMonth() + 1, day.getDate(), place.lat, place.lon);
  return Object.fromEntries(MOMENT_KEYS.map((k) => [k, Math.floor(t[k] / 60_000) * 60_000])) as Record<MomentKey, number>;
}

/**
 * Watches the clock on the start page: when the countdown reaches a prayer, and again at its iqama (the usual minutes),
 * the page shows ten seconds of light (`lib/prayer-moment.ts`). The place comes from the time zone, as in the countdown;
 * where the zone names no city there is no moment.
 */
export function PrayerMoment({ locale }: { locale: Locale }) {
  const [moment, setMoment] = useState<Moment | null>(null);

  useEffect(() => {
    const place = placeFromTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    if (!place) return;
    let day = "";
    let days: Record<MomentKey, number>[] = [];
    const look = () => {
      const now = visitorNow();
      if (now.toDateString() !== day) {
        day = now.toDateString();
        days = [0, -1].map((d) => timesOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, 12), place));
      }
      const next = momentAt(days, IQAMA_AFTER, now.getTime());
      setMoment((was) => (was?.at === next?.at ? was : next));
    };
    look();
    const timer = setInterval(look, 1000);
    return () => clearInterval(timer);
  }, []);

  return moment ? <MomentView key={moment.at} moment={moment} since={(visitorNow().getTime() - moment.at) / 1000} locale={locale} /> : null;
}
