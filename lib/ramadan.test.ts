/**
 * Imsakiyya (/ramadan): Monatsgrenzen, Standard-Jahr, Tabelle, Abo-Adresse.
 * Run with `npm test`.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildRamadanTable, defaultRamadanYear, ramadanBounds, ramadanIcsUrl, webcalUrl } from "./ramadan.ts";
import { getPrayerTimesForCoords } from "./prayer-times.ts";

const iso = (d: Date) => d.toISOString().slice(0, 10);

describe("Ramadan bounds (Umm al-Qura)", () => {
  it("Ramadan 1448 runs 8 Feb – 8 Mar 2027, Eid al-Fitr on 9 Mar", () => {
    const b = ramadanBounds(1448);
    assert.equal(iso(b.start), "2027-02-08");
    assert.equal(iso(b.eidAlFitr), "2027-03-09");
    assert.equal(b.days, 29);
  });

  it("adjust shifts start and Eid together, length unchanged", () => {
    const later = ramadanBounds(1448, 1);
    assert.equal(iso(later.start), "2027-02-09");
    assert.equal(iso(later.eidAlFitr), "2027-03-10");
    assert.equal(later.days, 29);
    assert.equal(iso(ramadanBounds(1448, -1).start), "2027-02-07");
  });
});

describe("default Ramadan year", () => {
  it("is the next Ramadan before it starts", () => {
    assert.equal(defaultRamadanYear("2026-12-16"), 1448);
  });

  it("is the current Ramadan on its last day", () => {
    assert.equal(defaultRamadanYear("2027-03-08"), 1448);
  });

  // Am Eid selbst ist der Ramadan vorbei — wie in der API (strikt <).
  it("moves to the next year on Eid al-Fitr itself", () => {
    assert.equal(defaultRamadanYear("2027-03-09"), 1449);
  });

  it("follows the sighting adjustment", () => {
    assert.equal(defaultRamadanYear("2027-03-09", 1), 1448);
  });
});

describe("Imsakiyya table", () => {
  const berlin = buildRamadanTable({ hijriYear: 1448, lat: 52.52, lon: 13.405, method: "MWL", timeZone: "Europe/Berlin" });

  it("has one row per day with date and weekday", () => {
    assert.equal(berlin.rows.length, 29);
    assert.deepEqual(berlin.rows.map((r) => r.day), Array.from({ length: 29 }, (_, i) => i + 1));
    assert.equal(berlin.rows[0].date, "2027-02-08");
    assert.equal(berlin.rows[0].weekday, 1); // Montag
    assert.equal(berlin.rows[28].date, "2027-03-08");
  });

  // Suhur-Ende = Fajr, Iftar = Maghrib aus demselben Kern wie die Tageszeiten.
  it("uses Fajr and Maghrib of the core for every day", () => {
    for (const r of [berlin.rows[0], berlin.rows[14], berlin.rows[28]]) {
      const day = getPrayerTimesForCoords(52.52, 13.405, "Berlin", "Europe/Berlin", new Date(`${r.date}T12:00:00Z`));
      assert.equal(r.suhurEnds, day.timings.fajr);
      assert.equal(r.iftar, day.timings.maghrib);
      assert.equal(r.isha, day.timings.isha);
    }
    assert.equal(berlin.rows[0].suhurEnds, "05:40");
    assert.equal(berlin.rows[0].iftar, "17:06");
  });

  it("shifts rows with the sighting adjustment", () => {
    const later = buildRamadanTable({ hijriYear: 1448, adjust: 1, lat: 52.52, lon: 13.405, method: "MWL", timeZone: "Europe/Berlin" });
    assert.equal(later.rows[0].date, "2027-02-09");
    assert.equal(later.rows[0].iftar, berlin.rows[1].iftar);
  });

  // Ramadan 1446: in New York begann die Sommerzeit am 9. März 2025 — ab da
  // steht jede Zeit eine Stunde spaeter, nicht erst ab dem naechsten Monat.
  it("follows a daylight-saving change within the month", () => {
    const ny = buildRamadanTable({ hijriYear: 1446, lat: 40.7128, lon: -74.006, method: "ISNA", timeZone: "America/New_York" });
    const byDate = Object.fromEntries(ny.rows.map((r) => [r.date, r]));
    assert.equal(byDate["2025-03-08"].iftar, "17:56");
    assert.equal(byDate["2025-03-09"].iftar, "18:58");
    assert.equal(byDate["2025-03-09"].suhurEnds, "06:02");
  });
});

describe("calendar subscription URL", () => {
  const url = ramadanIcsUrl({
    base: "https://api.openathar.org/",
    lat: 52.520008,
    lon: -0.004,
    method: "MAKKAH",
    hijriYear: 1448,
    adjust: -1,
    lang: "ar",
  });

  it("follows the shared /v1/ramadan.ics contract", () => {
    const u = new URL(url);
    assert.equal(u.origin + u.pathname, "https://api.openathar.org/v1/ramadan.ics");
    assert.equal(u.searchParams.get("method"), "MAKKAH");
    assert.equal(u.searchParams.get("year"), "1448");
    assert.equal(u.searchParams.get("adjust"), "-1");
    assert.equal(u.searchParams.get("lang"), "ar");
  });

  it("rounds coordinates to two decimals", () => {
    const u = new URL(url);
    assert.equal(u.searchParams.get("lat"), "52.52");
    assert.equal(u.searchParams.get("lon"), "0");
  });

  it("has a webcal:// form for one-tap subscribing", () => {
    assert.equal(webcalUrl(url), url.replace("https://", "webcal://"));
  });
});
