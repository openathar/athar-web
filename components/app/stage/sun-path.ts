import type { Locale } from "~/lib/i18n";
import { SCREENS } from "./screens";

/**
 * The day of the captures as the path of the sun: across the page the hours, upwards its height over the horizon.
 * The hours are those on the phone's screen, the heights are computed for the same city and day (17 February 2027),
 * so sunrise and Maghrib lie on the horizon by themselves. Pure, shared by the server's still picture and the stage.
 */
const DEG = Math.PI / 180;
const DECLINATION = -23.44 * DEG * Math.cos(((2 * Math.PI) / 365) * (48 + 10));
const FROM = 4;
const TO = 20.75;
/** The upper edge of the sun touches the horizon here (refraction and radius), as the prayer times reckon it. */
const HORIZON = -0.833;

export const hour = (hhmm: string) => Number(hhmm.slice(0, 2)) + Number(hhmm.slice(3)) / 60;

export type SunPath = {
  d: string;
  horizon: number;
  at: (hour: number) => { x: number; y: number; high: number };
  /** Where the six times lie. */
  stations: { x: number; y: number; high: number; hour: number }[];
};

/** `box`: x, width, top of noon, the horizon's y and how far the night reaches beneath it, in the units of the drawing. */
export function sunPath(locale: Locale, box: { x: number; w: number; top: number; horizon: number; depth: number }, rtl: boolean): SunPath {
  const s = SCREENS[locale];
  const noon = hour(s.times[2]);
  const lat = s.city.lat * DEG;
  const height = (h: number) =>
    Math.asin(Math.sin(DECLINATION) * Math.sin(lat) + Math.cos(DECLINATION) * Math.cos(lat) * Math.cos((h - noon) * 15 * DEG)) / DEG;
  const top = height(noon) - HORIZON;
  const at = (h: number) => {
    const high = height(h) - HORIZON;
    const share = (h - FROM) / (TO - FROM);
    // Beneath the horizon the path goes on without a kink but flattens, so the night does not run off the page.
    const rise = (high / top) * (box.horizon - box.top);
    const y = high > 0 ? box.horizon - rise : box.horizon + box.depth * (1 - Math.exp(rise / box.depth));
    return { x: box.x + box.w * (rtl ? 1 - share : share), y, high };
  };
  let d = "";
  for (let i = 0; i <= 96; i++) {
    const p = at(FROM + ((TO - FROM) * i) / 96);
    d += `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }
  return { d, horizon: box.horizon, at, stations: s.times.map((t) => ({ ...at(hour(t)), hour: hour(t) })) };
}
