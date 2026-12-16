/**
 * Crescent visibility (lib/crescent.ts) against published reference values.
 * Run with `npm test`.
 *
 * References:
 * - J. Meeus, Astronomical Algorithms, 2nd ed. (1998): Example 25.a (Sun),
 *   Example 47.a (Moon).
 * - B. D. Yallop, NAO Technical Note No. 69 (1997), Table 4 ("The 295
 *   observations listed in order of decreasing q") and Table 5 (q limits).
 * - M. Sh. Odeh, Experimental Astronomy 18 (2004) 39–64, Table V (ARCV
 *   limits against W) and section 7.1 (geocentric new-moon times).
 * - The API's MoonServiceTest (../api) for the new-moon port, and
 *   ICOP / moonsighting.com for Ramadan 1448: conjunction 6 Feb 2027 15:56 UT,
 *   "On February 6, the moon cannot be seen anywhere in the world"
 *   (https://astronomycenter.net/icop/ram48.html, https://moonsighting.com/1448rmd.html).
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { nextMoonEvents } from "@openathar/athan-core-ts";
import {
  crescentEvening,
  crescentGrid,
  gridSize,
  moonEcliptic,
  msOfJulianDay,
  nearestNewMoon,
  odehV,
  odehZone,
  skyAt,
  skyForEvening,
  visibilityOf,
  yallopClass,
  yallopQ,
} from "./crescent.ts";

const R2D = 180 / Math.PI;
const near = (actual: number, expected: number, tol: number, what: string) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${what}: ${actual} vs ${expected} (±${tol})`);

describe("Sun and Moon (Meeus)", () => {
  it("Moon, Example 47.a: 1992 April 12, 0h TD", () => {
    const m = moonEcliptic((2448724.5 - 2451545) / 36525, 0);
    near(m.lon * R2D, 133.162655, 1e-5, "λ");
    near(m.lat * R2D, -3.229126, 1e-5, "β");
    near(m.dist, 368409.7, 0.1, "Δ km");
  });

  it("Sun, Example 25.a: 1992 October 13, 0h TD", () => {
    const s = skyAt(msOfJulianDay(2448908.5 - 69 / 86_400));
    near(s.sunLon * R2D, 199.90895, 0.001, "apparent λ");
    near(s.sunRa * R2D, 198.38083, 0.001, "α");
    near(s.sunDec * R2D, -7.78507, 0.001, "δ");
  });
});

describe("new moon", () => {
  const cases: [string, string][] = [
    ["2000-01-06T18:14:00Z", "Meeus / API MoonServiceTest"],
    ["2024-10-02T18:49:00Z", "API MoonServiceTest"],
    ["1990-02-25T08:54:00Z", "Odeh §7.1 (Pierce)"],
    ["1996-01-20T12:50:00Z", "Odeh §7.1 (Stamm)"],
    ["2002-09-07T03:10:00Z", "Odeh §7.1 (Mirsaeed)"],
    ["2027-02-06T15:56:00Z", "ICOP, Ramadan 1448"],
  ];
  for (const [when, source] of cases) {
    it(`${when} (${source}) within 2 minutes`, () => {
      const t = Date.parse(when);
      near((nearestNewMoon(t) - t) / 60_000, 0, 2, "minutes");
    });
  }

  it("is the instant where the Moon's longitude meets the Sun's (ch. 47 vs ch. 49 agree)", () => {
    const s = skyAt(nearestNewMoon(Date.parse("2027-02-06T12:00:00Z")));
    const d = (((s.moonLon - s.sunLon) * R2D + 540) % 360) - 180;
    near(d, 0, 0.03, "λ☾ − λ☉ °"); // 0.03° ≈ 3.5 minutes of lunar motion
  });

  it("agrees with the core's synodic estimate within its stated ±0.5 day", () => {
    const from = new Date("2027-01-20T00:00:00Z");
    const coreNext = from.getTime() + nextMoonEvents(from).nextNewMoon * 86_400_000;
    near((nearestNewMoon(coreNext) - coreNext) / 86_400_000, 0, 0.5, "days");
  });
});

describe("Yallop (1997), Table 4", () => {
  // No, local date of the evening, lat, long (east +), ARCL, ARCV, DAZ, Age h, Lag min, π ′, W′ ′, q, class
  type Row = [number, string, number, number, number, number, number, number, number, number, number, number, string];
  const rows: Row[] = [
    [284, "1991-03-17", 39.0, -76.8, 21.7, 21.7, 0.9, 39.9, 110.5, 58.4, 1.1, 1.617, "A"],
    [207, "1933-03-27", 48.6, 7.7, 19.2, 18.6, 4.9, 39.4, 112.6, 55.1, 0.84, 1.158, "A"],
    // Listed as 1989-10-03: the UT date of best time; the local evening is 2 October.
    [245, "1989-10-02", 36.1, -108.8, 34.6, 13.4, 32.0, 75.7, 67.0, 54.0, 2.6, 1.485, "A"],
    [251, "1990-05-24", 34.2, -118.1, 10.1, 10.1, 0.7, 15.4, 51.9, 61.2, 0.26, -0.014, "C"],
    [120, "1972-03-15", 35.5, -117.6, 9.6, 9.3, -2.6, 14.7, 42.0, 60.8, 0.23, -0.11, "C"],
    [122, "1973-07-01", -44.0, 170.5, 10.6, 8.5, -6.3, 17.9, 50.5, 61.1, 0.28, -0.156, "C"],
    [289, "1995-01-01", 33.0, -106.0, 9.1, 9.0, -0.3, 13.5, 43.2, 60.2, 0.2, -0.153, "C"],
    [278, "1990-02-25", 35.6, -83.5, 8.5, 8.5, -0.6, 14.8, 38.3, 59.4, 0.18, -0.222, "D"],
    [271, "1984-09-25", 15.6, 35.6, 8.4, 8.2, 1.7, 12.5, 30.5, 61.4, 0.18, -0.248, "E"],
    [195, "1987-06-26", -30.1, -71.0, 9.0, 4.0, -8.0, 16.4, 16.8, 54.0, 0.18, -0.671, "F"],
  ];
  for (const [no, date, lat, lon, arcl, arcv, daz, age, lag, pi, w, q, cls] of rows) {
    it(`No. ${no}, ${date} at ${lat}°, ${lon}°`, () => {
      const e = crescentEvening(lat, lon, date);
      assert.ok(e?.best, "moon sets after the sun");
      const b = e.best;
      // The table is rounded to 0.1° / 0.1 h / 0.1 min / 0.01′ / 0.001.
      near(b.arcl, arcl, 0.1, "ARCL");
      near(b.arcv, arcv, 0.1, "ARCV");
      near(b.daz, daz, 0.1, "DAZ");
      near(e.ageHours, age, 0.15, "Age");
      near(b.lagMinutes, lag, 0.5, "Lag");
      near(b.parallax, pi, 0.1, "π");
      near(b.widthYallop, w, w < 1 ? 0.01 : 0.1, "W′");
      near(b.q, q, 0.003, "q");
      // 251 (q −0.013 vs −0.014) sits on the B/C limit; the class follows our own q.
      if (no !== 251) assert.equal(b.yallop, cls);
    });
  }

  it("q = +0.216 at ARCL = 12°, DAZ = 0 with Bruin's W (the A limit, §6)", () => {
    const w = 15 * (1 - Math.cos(12 / R2D));
    near(yallopQ(12, w), 0.216, 0.0005, "q");
    assert.equal(yallopClass(0.2161), "A");
    assert.equal(yallopClass(0.216), "B");
  });
});

describe("Odeh (2006)", () => {
  // Table V: W (′) and ARCV1 (zone C), ARCV2 (zone B), ARCV3 (zone A) limits.
  const table: [number, number, number, number][] = [
    [0.1, 5.6, 8.5, 12.2], [0.2, 5.0, 7.9, 11.6], [0.3, 4.4, 7.3, 11.0], [0.4, 3.8, 6.7, 10.4], [0.5, 3.2, 6.2, 9.8],
    [0.6, 2.7, 5.6, 9.3], [0.7, 2.1, 5.1, 8.7], [0.8, 1.6, 4.5, 8.2], [0.9, 1.0, 4.0, 7.6],
  ];
  it("equation 2 reproduces the limits of Table V", () => {
    for (const [w, a1, a2, a3] of table) {
      near(odehV(a1, w), -0.96, 0.1, `V at ARCV1, W=${w}`);
      near(odehV(a2, w), 2, 0.1, `V at ARCV2, W=${w}`);
      near(odehV(a3, w), 5.65, 0.1, `V at ARCV3, W=${w}`);
    }
    assert.deepEqual([5.65, 2, -0.96, -0.97].map(odehZone), ["A", "B", "C", "D"]);
  });
});

describe("map", () => {
  it("the shared sky table gives the same answer as the exact computation", () => {
    const date = "2027-02-07";
    const sky = skyForEvening(date);
    for (const [lat, lon] of [[21.4225, 39.8262], [52.52, 13.405], [-33.9, 18.4], [40.71, -74.0], [-6.2, 106.8]]) {
      const exact = crescentEvening(lat, lon, date);
      const fast = crescentEvening(lat, lon, date, { sky });
      assert.ok(exact?.best && fast?.best);
      near(fast.sunset, exact.sunset, 2000, "sunset ms");
      near(fast.best.v, exact.best.v, 0.005, "V");
      assert.equal(fast.visibility, exact.visibility);
    }
  });

  it("Ramadan 1448: on 6 Feb 2027 the crescent cannot be seen anywhere; on 7 Feb it can", () => {
    const g = { latMax: 60, latMin: -60, step: 2 };
    const { cols, rows } = gridSize(g);
    const classes = (fields: Float32Array) => {
      const out = new Set<string>();
      for (let i = 0; i < fields.length; i += 2) out.add(visibilityOf(fields[i], fields[i + 1]));
      return out;
    };
    const feb6 = crescentGrid("2027-02-06", g);
    assert.equal(feb6.length, cols * rows * 2);
    assert.deepEqual([...classes(feb6)].sort(), ["impossible", "not-visible"]);
    assert.ok(classes(crescentGrid("2027-02-07", g)).has("naked-eye"));
    assert.equal(crescentEvening(21.4225, 39.8262, "2027-02-06")?.visibility, "impossible"); // Makkah: conjunction after sunset
  });
});
