"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { CITIES, ZONE_HINTS } from "~/lib/cities";
import type { Locale } from "~/lib/i18n";
import { buildRamadanTable, defaultRamadanYear, todayIsoInZone, type Adjust, type MethodId } from "~/lib/ramadan";
import type { RamadanCopy } from "~/lib/ramadan-copy";
import { visitorNow } from "~/lib/visitor-now";
import { Imsakiyya } from "~/components/ramadan/imsakiyya";
import { CrescentMap } from "~/components/ramadan/crescent-map";
import { MonthOfLights } from "~/components/ramadan/month-of-lights";

/** Der gewaehlte Ort; die Zone ist die IANA-Zeitzone des Ortes. */
export type Place = { label: string; detail?: string; lat: number; lon: number; zone: string };

/**
 * /ramadan im Browser: ein Ort und eine Tabelle fuer Lichterbogen, Imsakiyya
 * und Hilal-Karte. Start ohne Standortabfrage: die Stadt, die zur
 * Browser-Zeitzone passt, sonst Mekka. `children` ist der Kopftext vom Server.
 */
export function RamadanTools({
  locale,
  copy,
  initialYear,
  phaseNames,
  children,
}: {
  locale: Locale;
  copy: RamadanCopy;
  /** Vom Server (UTC) — der Client rechnet mit dem Datum des gewaehlten Ortes nach. */
  initialYear: number;
  phaseNames: Record<string, string>;
  children: ReactNode;
}) {
  const mecca = CITIES.mecca;
  const [place, setPlace] = useState<Place>({ label: mecca.name[locale], lat: mecca.lat, lon: mecca.lon, zone: mecca.zone });
  const [method, setMethod] = useState<MethodId>("MWL");
  const [adjust, setAdjust] = useState<Adjust>(0);
  // "Heute" am gewaehlten Ort — erst im Browser, damit Server und Client gleich rendern.
  const [today, setToday] = useState<string | null>(null);
  // Die Karte gehoert zum Ramadan, um den es heute geht (ohne ±1-Tag-Schalter).
  const [mapYear, setMapYear] = useState(initialYear);

  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const hint = ZONE_HINTS.find(([re]) => re.test(zone))?.[1];
    if (hint) {
      const city = CITIES[hint];
      setPlace({ label: city.name[locale], lat: city.lat, lon: city.lon, zone: city.zone });
    }
    setMapYear(defaultRamadanYear(todayIsoInZone(zone, visitorNow())));
  }, [locale]);

  useEffect(() => {
    setToday(todayIsoInZone(place.zone, visitorNow()));
  }, [place.zone]);

  const year = today ? defaultRamadanYear(today, adjust) : initialYear;
  const table = useMemo(
    () => buildRamadanTable({ hijriYear: year, adjust, lat: place.lat, lon: place.lon, method, timeZone: place.zone }),
    [year, adjust, place, method],
  );

  return (
    <>
      <section className="lp-wrap rmd-hero">
        <div>{children}</div>
        <MonthOfLights locale={locale} copy={copy} table={table} adjust={adjust} today={today} zone={place.zone} phaseNames={phaseNames} />
      </section>
      <Imsakiyya
        locale={locale}
        copy={copy}
        table={table}
        today={today}
        place={place}
        onPlace={setPlace}
        onMethod={setMethod}
        adjust={adjust}
        onAdjust={setAdjust}
      />
      <CrescentMap locale={locale} copy={copy.crescent} hijriYear={mapYear} place={place} />
    </>
  );
}
