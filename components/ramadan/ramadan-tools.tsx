"use client";

import { useEffect, useState } from "react";
import { CITIES, ZONE_HINTS } from "~/lib/cities";
import type { Locale } from "~/lib/i18n";
import { defaultRamadanYear, todayIsoInZone } from "~/lib/ramadan";
import type { RamadanCopy } from "~/lib/ramadan-copy";
import { Imsakiyya } from "~/components/ramadan/imsakiyya";
import { CrescentMap } from "~/components/ramadan/crescent-map";

/** Der gewaehlte Ort; die Zone ist die IANA-Zeitzone des Ortes. */
export type Place = { label: string; detail?: string; lat: number; lon: number; zone: string };

/**
 * /ramadan im Browser: ein Ort fuer Imsakiyya und Hilal-Karte. Start ohne
 * Standortabfrage: die Stadt, die zur Browser-Zeitzone passt, sonst Mekka.
 */
export function RamadanTools({ locale, copy, initialYear }: { locale: Locale; copy: RamadanCopy; initialYear: number }) {
  const mecca = CITIES.mecca;
  const [place, setPlace] = useState<Place>({ label: mecca.name[locale], lat: mecca.lat, lon: mecca.lon, zone: mecca.zone });
  // Die Karte gehoert zum Ramadan, um den es heute geht (ohne ±1-Tag-Schalter).
  const [mapYear, setMapYear] = useState(initialYear);

  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const hint = ZONE_HINTS.find(([re]) => re.test(zone))?.[1];
    if (hint) {
      const city = CITIES[hint];
      setPlace({ label: city.name[locale], lat: city.lat, lon: city.lon, zone: city.zone });
    }
    setMapYear(defaultRamadanYear(todayIsoInZone(zone)));
  }, [locale]);

  return (
    <>
      <Imsakiyya locale={locale} copy={copy} initialYear={initialYear} place={place} onPlace={setPlace} />
      <CrescentMap locale={locale} copy={copy.crescent} hijriYear={mapYear} place={place} />
    </>
  );
}
