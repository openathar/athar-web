/**
 * The month of lights on /ramadan (lib/ramadan-days.ts). Run with `npm test`.
 * Ramadan 1448 by Umm al-Qura: 1 Sha'ban = 9 Jan 2027, 1 Ramadan = 8 Feb, 29 days, Eid al-Fitr = 9 Mar.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { monthState, msUntilClock } from "./ramadan-days.ts";

describe("The month of lights", () => {
  it("waits before Ramadan and comes nearer through Sha'ban", () => {
    assert.deepEqual(monthState("2026-12-23"), { state: "waiting", daysUntil: 47, sighting: "2027-02-06", near: 0 });
    assert.deepEqual(monthState("2027-01-24"), { state: "waiting", daysUntil: 15, sighting: "2027-02-06", near: 0.5 });
  });

  it("counts the fasting days, first to last", () => {
    assert.deepEqual(monthState("2027-02-08"), { state: "fasting", day: 1 });
    assert.deepEqual(monthState("2027-03-08"), { state: "fasting", day: 29 });
  });

  it("knows Eid, and waits for the next Ramadan the day after", () => {
    assert.deepEqual(monthState("2027-03-09"), { state: "eid" });
    assert.equal(monthState("2027-03-10").state, "waiting");
  });

  it("follows the ±1 day of a local sighting", () => {
    assert.deepEqual(monthState("2027-02-08", 1), { state: "waiting", daysUntil: 1, sighting: "2027-02-06", near: 30 / 31 });
    assert.deepEqual(monthState("2027-02-07", -1), { state: "fasting", day: 1 });
    assert.deepEqual(monthState("2027-03-09", 1), { state: "fasting", day: 29 });
    assert.deepEqual(monthState("2027-03-10", 1), { state: "eid" });
    assert.deepEqual(monthState("2027-03-08", -1), { state: "eid" });
  });

  it("measures the time to iftar on the clock of the chosen place", () => {
    const now = new Date("2027-02-20T16:30:15Z"); // 17:30:15 in Berlin, 19:30:15 in Mecca
    assert.equal(msUntilClock("17:33", "Europe/Berlin", now), 165_000);
    assert.equal(msUntilClock("18:21", "Asia/Riyadh", now), -(69 * 60 + 15) * 1000);
  });
});
