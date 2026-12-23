import { hijriToGregorian } from "@openathar/athan-core-ts";
import { defaultRamadanYear, ramadanBounds, type Adjust } from "./ramadan.ts";

/**
 * What the lights of the month show today, on /ramadan — pure date logic on top of lib/ramadan.ts
 * (Umm al-Qura, moved by `adjust` like the timetable below them).
 *
 * - `waiting`: before 1 Ramadan. `near` runs 0 → 1 through Sha'ban; `sighting` is the evening of 29 Sha'ban.
 * - `fasting`: day N of the month.
 * - `eid`: on 1 Shawwal. The timetable already shows the next Ramadan by then.
 */
export type MonthState =
  | { state: "waiting"; daysUntil: number; sighting: string; near: number }
  | { state: "fasting"; day: number }
  | { state: "eid" };

const DAY_MS = 86_400_000;

export function monthState(todayIso: string, adjust: Adjust = 0): MonthState {
  const today = new Date(`${todayIso}T00:00:00Z`);
  const year = defaultRamadanYear(todayIso, adjust);
  const { start } = ramadanBounds(year, adjust);
  const until = Math.round((start.getTime() - today.getTime()) / DAY_MS);
  if (until <= 0) return { state: "fasting", day: 1 - until };
  // After Eid al-Fitr defaultRamadanYear names the next Ramadan, so the one that just ended is a year back.
  if (ramadanBounds(year - 1, adjust).eidAlFitr.getTime() === today.getTime()) return { state: "eid" };
  const shaban = hijriToGregorian(year, 8, 1);
  const sighting = hijriToGregorian(year, 8, 29);
  if (!shaban || !sighting) throw new Error(`No Umm al-Qura date for Sha'ban ${year}`);
  const near = Math.min(1, Math.max(0, (today.getTime() - shaban.getTime()) / (start.getTime() - shaban.getTime())));
  return { state: "waiting", daysUntil: until, sighting: sighting.toISOString().slice(0, 10), near };
}

/** Milliseconds from `now` to "HH:mm" on the clock of `timeZone` today; negative once it has passed. */
export function msUntilClock(hhmm: string, timeZone: string, now: Date): number {
  const clock = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).format(now);
  const [h, m, s] = clock.split(":").map(Number);
  const [th, tm] = hhmm.split(":").map(Number);
  return ((th - h) * 3600 + (tm - m) * 60 - s) * 1000;
}
