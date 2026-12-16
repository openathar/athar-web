/**
 * Start-page Ramadan moment (lib/ramadan-soon.ts). Run with `npm test`.
 * Ramadan 1448 by Umm al-Qura: 29 Sha'ban = 6 Feb 2027, 1 Ramadan = 8 Feb,
 * 29 days, Eid al-Fitr = 9 Mar.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SOON_WINDOW_DAYS, ramadanMoment } from "./ramadan-soon.ts";

describe("Ramadan moment", () => {
  it("counts down before Ramadan, with the 29 Sha'ban evening", () => {
    assert.deepEqual(ramadanMoment("2026-12-16"), {
      state: "soon",
      hijriYear: 1448,
      daysUntil: 54,
      start: "2027-02-08",
      sightingEvening: "2027-02-06",
    });
    assert.equal(ramadanMoment("2027-02-07")?.state, "soon");
  });

  it(`is hidden more than ${SOON_WINDOW_DAYS} days ahead`, () => {
    assert.equal(ramadanMoment("2026-12-09"), null); // 61 days
    assert.equal(ramadanMoment("2026-12-10")?.state, "soon"); // 60 days
  });

  it("counts the days of Ramadan", () => {
    assert.deepEqual(ramadanMoment("2027-02-08"), { state: "ramadan", hijriYear: 1448, day: 1, days: 29 });
    assert.deepEqual(ramadanMoment("2027-03-08"), { state: "ramadan", hijriYear: 1448, day: 29, days: 29 });
  });

  it("says Eid on 1 Shawwal and disappears after it", () => {
    assert.deepEqual(ramadanMoment("2027-03-09"), { state: "eid", hijriYear: 1448 });
    assert.equal(ramadanMoment("2027-03-10"), null);
  });
});
