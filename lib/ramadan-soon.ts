import { gregorianToHijri, hijriToGregorian } from "@openathar/athan-core-ts";
import { ramadanBounds } from "./ramadan.ts";

/**
 * The Ramadan moment on the start page — pure date logic, Umm al-Qura
 * (the same calendar as /ramadan, adjust 0).
 *
 * - `soon`: up to SOON_WINDOW_DAYS before 1 Ramadan — days until, the evening
 *   of 29 Sha'ban (when the crescent is sought) and the calculated first day.
 * - `ramadan`: during the month — day N of 29/30.
 * - `eid`: on 1 Shawwal. The day after, the moment is gone (`null`).
 *
 * Dates are ISO strings ("YYYY-MM-DD") so the server can hand the value to
 * the client unchanged (no hydration mismatch); the client then recomputes
 * with the visitor's own calendar date.
 */

export const SOON_WINDOW_DAYS = 60;

export type RamadanMoment =
  | { state: "soon"; hijriYear: number; daysUntil: number; start: string; sightingEvening: string }
  | { state: "ramadan"; hijriYear: number; day: number; days: number }
  | { state: "eid"; hijriYear: number };

const DAY_MS = 86_400_000;
const iso = (d: Date) => d.toISOString().slice(0, 10);

export function ramadanMoment(todayIso: string): RamadanMoment | null {
  const today = new Date(`${todayIso}T00:00:00Z`);
  const y = gregorianToHijri(today, "en").year;
  // Months 10–12: this year's Ramadan is over, the next one is in year y + 1.
  for (const hijriYear of [y, y + 1]) {
    const b = ramadanBounds(hijriYear);
    const t = today.getTime();
    if (t < b.start.getTime()) {
      const daysUntil = Math.round((b.start.getTime() - t) / DAY_MS);
      if (daysUntil > SOON_WINDOW_DAYS) return null;
      const evening = hijriToGregorian(hijriYear, 8, 29);
      if (!evening) return null;
      return { state: "soon", hijriYear, daysUntil, start: iso(b.start), sightingEvening: iso(evening) };
    }
    if (t < b.eidAlFitr.getTime()) {
      return { state: "ramadan", hijriYear, day: Math.round((t - b.start.getTime()) / DAY_MS) + 1, days: b.days };
    }
    if (t === b.eidAlFitr.getTime()) return { state: "eid", hijriYear };
  }
  return null;
}
