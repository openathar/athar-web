import assert from "node:assert/strict";
import { test } from "node:test";
import { skyAt, skyGradient } from "../components/lp/day-duas/sky.ts";
import { DAY_SLOTS, slotAt, slotStarts } from "./dua-day.ts";
import { dayNumber, dayTimes, momentAt, phaseAt, spotOfZone, startLabels } from "./dua-day-now.ts";

const at = (h: number, m = 0, day = 23, month = 11, year = 2026) => new Date(year, month, day, h, m);

test("without a known place the clock decides, and every hour has its time of the day", () => {
  const t = dayTimes(at(12), null);
  const cases: [number, string][] = [[3, "night"], [5, "wake"], [6, "morning"], [11, "out"], [17, "evening"], [22, "sleep"]];
  for (const [h, slot] of cases) assert.equal(slotAt(at(h).getTime(), t), slot, `${h}:00`);
  assert.equal(startLabels(t).evening, "15:45");
  assert.equal(startLabels(t).night, "00:00");
});

test("the time zone gives a place, an unknown one none", () => {
  assert.equal(spotOfZone("Europe/Berlin")?.lat, 52.52);
  assert.ok(spotOfZone("Asia/Amman"));
  assert.equal(spotOfZone("Antarctica/Troll"), null);
});

test("with a place the prayer times decide; the starts run forward", () => {
  // Greenwich, read on a clock that may stand anywhere: compared as moments, not as clock times.
  const now = at(12);
  const t = dayTimes(now, { lat: 51.48, lon: -now.getTimezoneOffset() / 4 });
  assert.ok(t.fajr < t.sunrise && t.sunrise < t.duhaStart && t.duhaStart < t.asr && t.asr < t.maghrib && t.maghrib < t.isha && t.isha < t.midnight);
  assert.equal(slotAt(t.fajr, t), "wake");
  assert.equal(slotAt(t.asr + 1, t), "evening");
  const s = slotStarts(t);
  for (let i = 1; i < DAY_SLOTS.length; i++) assert.ok(s[DAY_SLOTS[i]] >= s[DAY_SLOTS[i - 1]]);
});

test("where the sun does not rise or set, the clock stands in", () => {
  const night = dayTimes(at(12), { lat: 78.2, lon: 15.6 });
  assert.ok(Object.values(night).every(Number.isFinite));
  assert.equal(slotAt(at(12).getTime(), night), "out");
});

test("just after a prayer its du'a comes first, later it does not", () => {
  const t = dayTimes(at(12), null);
  assert.equal(phaseAt(at(12, 40).getTime(), t), "dhuhr");
  assert.equal(momentAt(at(12, 40), t)[0], "afterSalah");
  assert.ok(!momentAt(at(14), t).includes("afterSalah"));
  assert.ok(!momentAt(at(4), t).includes("afterSalah"), "before the first prayer of the day");
});

test("Ramadan, Arafah and the crescent by the Hijri date", () => {
  // 1448 AH: Ramadan begins on 8 February 2027 (Umm al-Qura); Arafah of 1448 falls on 15 May 2027.
  const evening = at(19, 15, 20, 1, 2027);
  assert.ok(momentAt(evening, dayTimes(evening, null)).includes("iftar"));
  const arafah = at(14, 0, 15, 4, 2027);
  assert.ok(momentAt(arafah, dayTimes(arafah, null)).includes("arafah"));
  const crescent = at(19, 15, 8, 1, 2027);
  assert.ok(momentAt(crescent, dayTimes(crescent, null)).includes("hilal"));
});

test("another du'a each day, the same all day long", () => {
  assert.equal(dayNumber(at(0, 1)), dayNumber(at(23, 59)));
  assert.equal(dayNumber(at(12, 0, 24)), dayNumber(at(12)) + 1);
});

test("the sky passes from hour to hour without a jump, sun by day and moon by night", () => {
  let last = skyAt(0);
  for (let h = 0.02; h <= 6; h += 0.02) {
    const s = skyAt(h);
    for (const k of ["top", "mid", "low"] as const) s[k].forEach((v, i) => assert.ok(v >= 0 && v <= 1 && Math.abs(v - last[k][i]) < 0.04, `${k} at ${h}`));
    assert.ok(!(s.sun > 0 && s.moon > 0), `sun and moon at ${h}`);
    last = s;
  }
  assert.ok(skyAt(2.4).sun > 0.8 && skyAt(5.2).moon > 0.5);
  assert.match(skyGradient([0, 0.1, 0.3, 0.5, 0.7, 0.8, 1], true), /^linear-gradient\(to left, rgb\(.* 0\.0%.* 100\.0%\)$/);
});
