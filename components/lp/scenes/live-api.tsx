"use client";

import { useEffect, useState } from "react";
import { Methods, PrayerTimes, formatLocalTime } from "@openathar/athan-core-ts";
import { CITIES, type CityKey } from "~/lib/cities";
import type { Locale } from "~/lib/i18n";
import { utcOffsetHoursForZone } from "~/lib/prayer-times";
import { sceneCopy } from "~/lib/scene-copy";

const SHOWN: CityKey[] = ["berlin", "mecca", "istanbul", "cairo", "jakarta", "newyork"];
const FIELDS = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"] as const;

/** A request and its answer. Nothing is sent: the browser works the answer out with the package the site uses itself. */
export function LiveApi({ base, locale }: { base: string; locale: Locale }) {
  const c = sceneCopy[locale].api;
  const [city, setCity] = useState<CityKey>("berlin");
  const [out, setOut] = useState<{ date: string; offset: number; times: (string | null)[]; ms: number } | null>(null);
  const { lat, lon, zone } = CITIES[city];
  useEffect(() => {
    const now = new Date();
    const offset = utcOffsetHoursForZone(zone, now);
    const local = new Date(now.getTime() + offset * 3_600_000);
    const [y, m, d] = [local.getUTCFullYear(), local.getUTCMonth() + 1, local.getUTCDate()];
    const began = performance.now();
    const r = new PrayerTimes(Methods.MWL).getTimes(y, m, d, lat, lon);
    const times = FIELDS.map((k) => (Number.isFinite(r[k]) ? formatLocalTime(r[k], offset) : null));
    setOut({ date: local.toISOString().slice(0, 10), offset, times, ms: performance.now() - began });
  }, [lat, lon, zone]);

  const ms = out ? new Intl.NumberFormat(locale === "ar" ? "ar-EG" : locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(Math.max(0.1, out.ms)) : "…";
  return (
    <div className="la">
      <div className="la-cities" role="group" aria-label={c.city}>
        {SHOWN.map((k) => (
          <button key={k} type="button" aria-pressed={k === city} onClick={() => setCity(k)}>
            {CITIES[k].name[locale]}
          </button>
        ))}
      </div>
      <div className="la-wire" dir="ltr">
        <pre className="mono la-ask" lang="en"><code>{`curl "${base}/v1/prayer-times\\
  ?lat=${lat}&lon=${lon}\\
  &date=${out?.date ?? "…"}\\
  &method=MWL&utcOffset=${out?.offset ?? "…"}"`}</code></pre>
        <span className="la-line" aria-hidden key={`${city}-line`} />
        <div className="mono la-answer" role="group" aria-label={c.answer} lang="en" key={city}>
          <span>{"{"}</span>
          {FIELDS.map((k, i) => (
            <span key={k} className="la-field" style={{ animationDelay: `${0.35 + i * 0.09}s` }}>
              {`  "${k}": `}
              <b>{out?.times[i] ? `"${out.times[i]}"` : "null"}</b>,
            </span>
          ))}
          <span className="la-field" style={{ animationDelay: ".95s" }}>{"  …"}</span>
          <span>{"}"}</span>
        </div>
      </div>
      <p className="sd-why">{c.took.replace("{n}", ms)}</p>
    </div>
  );
}
