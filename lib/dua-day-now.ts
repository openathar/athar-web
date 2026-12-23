/**
 * Where in the day the visitor is, for "Du'as through the day": the real prayer times of a known place, calculated in
 * the browser, or — without one — the clock alone. The rules themselves (`slotAt`, `momentDuas`) are the app's
 * (`dua-day.ts`, `dua-day-pick.ts`, generated from it). Pure, no permission is ever asked for here.
 */
import { Methods, PrayerTimes, formatLocalTime, gregorianToHijri } from "@openathar/athan-core-ts";
import type { DayPhase } from "../data/duas.ts";
import { CITIES, ZONE_HINTS } from "./cities.ts";
import { DAY_SLOTS, slotStarts, type DayBounds, type DaySlot } from "./dua-day.ts";
import { momentDuas } from "./dua-day-pick.ts";
import { placeFromTimezone } from "./timezones.ts";

export type Spot = { lat: number; lon: number };
export type DayTimes = DayBounds & { sunrise: number; dhuhr: number; maghrib: number };

/** The main city of the visitor's time zone, as the maps on this page use it; null when the zone is not known. */
export function spotOfZone(zone: string): Spot | null {
  const hint = ZONE_HINTS.find(([re]) => re.test(zone))?.[1];
  return placeFromTimezone(zone) ?? (hint ? CITIES[hint] : null);
}

/** Ordinary hours for a visitor whose place is not known: near enough to open at the right part of the day. */
const CLOCK: Record<keyof DayTimes, [number, number]> = {
  fajr: [5, 0], sunrise: [6, 30], duhaStart: [6, 45], dhuhr: [12, 30], asr: [15, 45], maghrib: [18, 30], isha: [20, 0], midnight: [24, 0],
};

export function dayTimes(now: Date, spot: Spot | null): DayTimes {
  const [y, m, d] = [now.getFullYear(), now.getMonth(), now.getDate()];
  if (spot) {
    const t = new PrayerTimes(Methods.MWL).getTimes(y, m + 1, d, spot.lat, spot.lon);
    // Midnight sun, polar night: times that do not happen. Then the clock is the better guide.
    if ([t.fajr, t.sunrise, t.dhuhr, t.asr, t.maghrib, t.isha, t.midnight].every(Number.isFinite)) return t;
  }
  return Object.fromEntries(Object.entries(CLOCK).map(([k, [hh, mm]]) => [k, new Date(y, m, d, hh, mm).getTime()])) as DayTimes;
}

/** The current prayer period (the app's `getDayPhase`). */
export function phaseAt(now: number, t: DayTimes): DayPhase {
  if (now < t.fajr || now >= t.isha) return "isha";
  if (now < t.sunrise) return "fajr";
  if (now < t.dhuhr) return "sunrise";
  if (now < t.asr) return "dhuhr";
  return now < t.maghrib ? "asr" : "maghrib";
}

/** What this very moment asks for first: a prayer just finished, Ramadan, Arafah, the crescent. */
export function momentAt(now: Date, t: DayTimes): string[] {
  const ms = now.getTime();
  const last = [t.fajr, t.dhuhr, t.asr, t.maghrib, t.isha].filter((at) => at <= ms).pop();
  const hijri = gregorianToHijri(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())), "en");
  return momentDuas({
    phase: phaseAt(ms, t),
    hijri: { month: hijri.month, day: hijri.day },
    sincePrayer: last === undefined ? null : (ms - last) / 60_000,
  });
}

/** When each time of the day begins today, "HH:mm" by the visitor's clock. */
export function startLabels(t: DayBounds): Record<DaySlot, string> {
  const at = slotStarts(t);
  return Object.fromEntries(
    DAY_SLOTS.map((s) => [s, formatLocalTime(at[s], -new Date(at[s]).getTimezoneOffset() / 60)]),
  ) as Record<DaySlot, string>;
}

/** The app begins each time with another du'a on every launch; the site stores nothing and counts days instead. */
export const dayNumber = (now: Date): number => Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000);
