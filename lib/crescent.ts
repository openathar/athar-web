/**
 * Crescent visibility — where the new crescent can be seen on a given evening.
 *
 * Pure TypeScript, no dependency, no network. Used by the crescent map on
 * /[locale]/ramadan (in a Web Worker, `crescent-worker.ts`) and by the tests.
 *
 * Sources (all formulas below cite their chapter/equation):
 * - J. Meeus, "Astronomical Algorithms", 2nd ed. (1998):
 *   ch. 12 sidereal time, ch. 13 coordinates, ch. 22 nutation (low accuracy),
 *   ch. 25 Sun (low accuracy, ~0.01°), ch. 40 topocentric parallax,
 *   ch. 47 Moon (ELP-2000/82 truncated, ~10″ in longitude),
 *   ch. 49 true new moon (the same port as the API's `/v1/moon`, MoonService.java).
 * - B. D. Yallop, "A Method for Predicting the First Sighting of the New
 *   Crescent Moon", NAO Technical Note No. 69 (1997): best time (eq. 4.1),
 *   topocentric width (eqs. 3.8–3.10) and the q-test (eq. 6.1, Table 5).
 * - M. Sh. Odeh, "New Criterion for Lunar Crescent Visibility",
 *   Experimental Astronomy 18 (2004/2006) 39–64: the V-test (eq. 2), airless
 *   topocentric ARCV and topocentric width, zones A–D.
 *
 * This is a prediction. A Hijri month begins with the actual sighting (or the
 * decision of an authority); calculated calendars such as Umm al-Qura follow
 * their own rule and can differ from what this predicts.
 */

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;
const TAU = 2 * Math.PI;
const DAY_MS = 86_400_000;
const J2000 = 2451545.0;
const JD_UNIX_EPOCH = 2440587.5;
/** TT − UT in seconds — the API's value for the 2020s (MoonService.java). Off by ~25 s in the 1970s: < 0.005° of lunar motion. */
const DELTA_T_DAYS = 69 / 86_400;
/** Equatorial radius of the Earth in km (Meeus ch. 47 uses 6378.14 for the parallax). */
const EARTH_RADIUS_KM = 6378.14;
/** Geometric altitude of the Sun's centre at sunset: refraction 34′ + semi-diameter 16′ (Meeus ch. 15). */
const SUNSET_ALT = -0.8333 * D2R;
/** Standard refraction at the horizon, 34′ (Meeus ch. 15). */
const HORIZON_REFRACTION = (34 / 60) * D2R;

const norm = (x: number) => ((x % TAU) + TAU) % TAU;
const wrapPi = (x: number) => {
  const n = norm(x);
  return n > Math.PI ? n - TAU : n;
};
const clamp1 = (x: number) => Math.max(-1, Math.min(1, x));

export const julianDay = (ms: number) => ms / DAY_MS + JD_UNIX_EPOCH;
export const msOfJulianDay = (jd: number) => (jd - JD_UNIX_EPOCH) * DAY_MS;

/* ------------------------------------------------------------------ */
/* Sun, Moon, nutation, sidereal time                                  */
/* ------------------------------------------------------------------ */

/** Nutation in longitude and true obliquity, radians. Meeus ch. 22 (low accuracy, 0.5″) and eq. 22.2. */
function nutation(T: number): { dpsi: number; eps: number } {
  const om = (125.04452 - 1934.136261 * T) * D2R;
  const L = (280.4665 + 36000.7698 * T) * D2R;
  const Lp = (218.3165 + 481267.8813 * T) * D2R;
  const dpsi = (-17.2 * Math.sin(om) - 1.32 * Math.sin(2 * L) - 0.23 * Math.sin(2 * Lp) + 0.21 * Math.sin(2 * om)) / 3600;
  const deps = (9.2 * Math.cos(om) + 0.57 * Math.cos(2 * L) + 0.1 * Math.cos(2 * Lp) - 0.09 * Math.cos(2 * om)) / 3600;
  const eps0 = 23 + 26 / 60 + (21.448 - 46.815 * T - 0.00059 * T * T + 0.001813 * T * T * T) / 3600;
  return { dpsi: dpsi * D2R, eps: (eps0 + deps) * D2R };
}

/** Ecliptic → equatorial, Meeus eqs. 13.3 and 13.4. */
function toEquatorial(lon: number, lat: number, eps: number): { ra: number; dec: number } {
  const sl = Math.sin(lon);
  const ra = norm(Math.atan2(sl * Math.cos(eps) - Math.tan(lat) * Math.sin(eps), Math.cos(lon)));
  const dec = Math.asin(clamp1(Math.sin(lat) * Math.cos(eps) + Math.cos(lat) * Math.sin(eps) * sl));
  return { ra, dec };
}

/** Apparent geocentric longitude of the Sun, radians. Meeus ch. 25 (low accuracy). */
function sunLongitude(T: number, dpsi: number): number {
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * D2R;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M) +
    0.000289 * Math.sin(3 * M);
  // Aberration −20.4898″/R, with R ≈ 1 AU: −0.00569° (Meeus eq. 25.10 context); nutation added separately.
  return norm((L0 + C - 0.00569) * D2R + dpsi);
}

// Meeus Table 47.A: multiples of D, M, M′, F; coefficients of Σl (1e-6 °) and Σr (1e-3 km).
// prettier-ignore
const TA = [
  0,0,1,0,6288774,-20905355, 2,0,-1,0,1274027,-3699111, 2,0,0,0,658314,-2955968, 0,0,2,0,213618,-569925,
  0,1,0,0,-185116,48888, 0,0,0,2,-114332,-3149, 2,0,-2,0,58793,246158, 2,-1,-1,0,57066,-152138,
  2,0,1,0,53322,-170733, 2,-1,0,0,45758,-204586, 0,1,-1,0,-40923,-129620, 1,0,0,0,-34720,108743,
  0,1,1,0,-30383,104755, 2,0,0,-2,15327,10321, 0,0,1,2,-12528,0, 0,0,1,-2,10980,79661,
  4,0,-1,0,10675,-34782, 0,0,3,0,10034,-23210, 4,0,-2,0,8548,-21636, 2,1,-1,0,-7888,24208,
  2,1,0,0,-6766,30824, 1,0,-1,0,-5163,-8379, 1,1,0,0,4987,-16675, 2,-1,1,0,4036,-12831,
  2,0,2,0,3994,-10445, 4,0,0,0,3861,-11650, 2,0,-3,0,3665,14403, 0,1,-2,0,-2689,-7003,
  2,0,-1,2,-2602,0, 2,-1,-2,0,2390,10056, 1,0,1,0,-2348,6322, 2,-2,0,0,2236,-9884,
  0,1,2,0,-2120,5751, 0,2,0,0,-2069,0, 2,-2,-1,0,2048,-4950, 2,0,1,-2,-1773,4130,
  2,0,0,2,-1595,0, 4,-1,-1,0,1215,-3958, 0,0,2,2,-1110,0, 3,0,-1,0,-892,3258,
  2,1,1,0,-810,2616, 4,-1,-2,0,759,-1897, 0,2,-1,0,-713,-2117, 2,2,-1,0,-700,2354,
  2,1,-2,0,691,0, 2,-1,0,-2,596,0, 4,0,1,0,549,-1423, 0,0,4,0,537,-1117,
  4,-1,0,0,520,-1571, 1,0,-2,0,-487,-1739, 2,1,0,-2,-399,0, 0,0,2,-2,-381,-4421,
  1,1,1,0,351,0, 3,0,-2,0,-340,0, 4,0,-3,0,330,0, 2,-1,2,0,327,0,
  0,2,1,0,-323,1165, 1,1,-1,0,299,0, 2,0,3,0,294,0, 2,0,-1,-2,0,8752,
];

// Meeus Table 47.B: multiples of D, M, M′, F; coefficient of Σb (1e-6 °).
// prettier-ignore
const TB = [
  0,0,0,1,5128122, 0,0,1,1,280602, 0,0,1,-1,277693, 2,0,0,-1,173237,
  2,0,-1,1,55413, 2,0,-1,-1,46271, 2,0,0,1,32573, 0,0,2,1,17198,
  2,0,1,-1,9266, 0,0,2,-1,8822, 2,-1,0,-1,8216, 2,0,-2,-1,4324,
  2,0,1,1,4200, 2,1,0,-1,-3359, 2,-1,-1,1,2463, 2,-1,0,1,2211,
  2,-1,-1,-1,2065, 0,1,-1,-1,-1870, 4,0,-1,-1,1828, 0,1,0,1,-1794,
  0,0,0,3,-1749, 0,1,-1,1,-1565, 1,0,0,1,-1491, 0,1,1,1,-1475,
  0,1,1,-1,-1410, 0,1,0,-1,-1344, 1,0,0,-1,-1335, 0,0,3,1,1107,
  4,0,0,-1,1021, 4,0,-1,1,833, 0,0,1,-3,777, 4,0,-2,1,671,
  2,0,0,-3,607, 2,0,2,-1,596, 2,-1,1,-1,491, 2,0,-2,1,-451,
  0,0,3,-1,439, 2,0,2,1,422, 2,0,-3,-1,421, 2,1,-1,1,-366,
  2,1,0,1,-351, 4,0,0,1,331, 2,-1,1,1,315, 2,-2,0,-1,302,
  0,0,1,3,-283, 2,1,1,-1,-229, 1,1,0,-1,223, 1,1,0,1,223,
  0,1,-2,-1,-220, 2,1,-1,-1,-220, 1,0,1,1,-185, 2,-1,-2,-1,181,
  0,1,2,1,-177, 4,0,-2,-1,176, 4,-1,-1,-1,166, 1,0,1,-1,-164,
  4,0,1,-1,132, 1,0,-1,-1,-119, 4,-1,0,-1,115, 2,-2,0,1,107,
];

/**
 * Geocentric Moon, Meeus ch. 47: longitude (with nutation, i.e. apparent),
 * latitude (radians) and distance between the centres of Earth and Moon (km).
 */
export function moonEcliptic(T: number, dpsi: number): { lon: number; lat: number; dist: number } {
  const T2 = T * T, T3 = T2 * T, T4 = T3 * T;
  const Lp = (218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000) * D2R; // 47.1
  const D = (297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000) * D2R; // 47.2
  const M = (357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000) * D2R; // 47.3
  const Mp = (134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000) * D2R; // 47.4
  const F = (93.272095 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000) * D2R; // 47.5
  const A1 = (119.75 + 131.849 * T) * D2R;
  const A2 = (53.09 + 479264.29 * T) * D2R;
  const A3 = (313.45 + 481266.484 * T) * D2R;
  const E = 1 - 0.002516 * T - 0.0000074 * T2; // 47.6
  const E2 = E * E;

  let sl = 0, sr = 0, sb = 0;
  for (let i = 0; i < TA.length; i += 6) {
    const m = TA[i + 1];
    const arg = TA[i] * D + m * M + TA[i + 2] * Mp + TA[i + 3] * F;
    const e = m === 0 ? 1 : m === 1 || m === -1 ? E : E2;
    sl += TA[i + 4] * e * Math.sin(arg);
    sr += TA[i + 5] * e * Math.cos(arg);
  }
  for (let i = 0; i < TB.length; i += 5) {
    const m = TB[i + 1];
    const arg = TB[i] * D + m * M + TB[i + 2] * Mp + TB[i + 3] * F;
    const e = m === 0 ? 1 : m === 1 || m === -1 ? E : E2;
    sb += TB[i + 4] * e * Math.sin(arg);
  }
  // Additive terms (Venus, Jupiter, flattening of the Earth), p. 338.
  sl += 3958 * Math.sin(A1) + 1962 * Math.sin(Lp - F) + 318 * Math.sin(A2);
  sb +=
    -2235 * Math.sin(Lp) + 382 * Math.sin(A3) + 175 * Math.sin(A1 - F) + 175 * Math.sin(A1 + F) +
    127 * Math.sin(Lp - Mp) - 115 * Math.sin(Lp + Mp);

  return {
    lon: norm(Lp + sl * 1e-6 * D2R + dpsi),
    lat: sb * 1e-6 * D2R,
    dist: 385000.56 + sr / 1000,
  };
}

/** Sun and Moon at one instant, geocentric apparent, radians (distance in km). */
export type Sky = {
  sunRa: number;
  sunDec: number;
  sunLon: number;
  moonRa: number;
  moonDec: number;
  moonLon: number;
  moonDist: number;
  /** Greenwich apparent sidereal time. */
  gast: number;
  /** True obliquity of the ecliptic. */
  eps: number;
};

export type SkyFn = (ms: number) => Sky;

/** Apparent sidereal time at Greenwich, Meeus eq. 12.4 plus the equation of the equinoxes. */
function siderealTime(jdUt: number, dpsi: number, eps: number): number {
  const d = jdUt - J2000;
  const T = d / 36525;
  const gmst = 280.46061837 + 360.98564736629 * d + 0.000387933 * T * T - (T * T * T) / 38710000;
  return norm(gmst * D2R + dpsi * Math.cos(eps));
}

/** Full computation at one instant (UTC milliseconds). */
export function skyAt(ms: number): Sky {
  const jd = julianDay(ms);
  const T = (jd + DELTA_T_DAYS - J2000) / 36525;
  const { dpsi, eps } = nutation(T);
  const sunLon = sunLongitude(T, dpsi);
  const sun = toEquatorial(sunLon, 0, eps);
  const moon = moonEcliptic(T, dpsi);
  const meq = toEquatorial(moon.lon, moon.lat, eps);
  return {
    sunRa: sun.ra,
    sunDec: sun.dec,
    sunLon,
    moonRa: meq.ra,
    moonDec: meq.dec,
    moonLon: moon.lon,
    moonDist: moon.dist,
    gast: siderealTime(jd, dpsi, eps),
    eps,
  };
}

/**
 * The sky sampled every `stepMs` between `fromMs` and `toMs`, linearly
 * interpolated in between — for a map, where thousands of places share one
 * evening. With 20-minute steps the interpolation error is far below 0.001°
 * (the lunar motion is nearly linear over minutes); outside the window it
 * falls back to the full computation. Sidereal time is computed, not interpolated.
 */
export function skyTable(fromMs: number, toMs: number, stepMs = 20 * 60_000): SkyFn {
  const n = Math.ceil((toMs - fromMs) / stepMs) + 1;
  const rows: Sky[] = [];
  for (let i = 0; i < n; i++) rows.push(skyAt(fromMs + i * stepMs));
  const lerpAngle = (a: number, b: number, f: number) => norm(a + wrapPi(b - a) * f);
  return (ms: number) => {
    const x = (ms - fromMs) / stepMs;
    const i = Math.floor(x);
    if (i < 0 || i >= n - 1) return skyAt(ms);
    const f = x - i;
    const a = rows[i], b = rows[i + 1];
    const jd = julianDay(ms);
    const dpsi = 0; // the equation of the equinoxes is below 1.2″ of arc; ignored in the interpolated path
    return {
      sunRa: lerpAngle(a.sunRa, b.sunRa, f),
      sunDec: a.sunDec + (b.sunDec - a.sunDec) * f,
      sunLon: lerpAngle(a.sunLon, b.sunLon, f),
      moonRa: lerpAngle(a.moonRa, b.moonRa, f),
      moonDec: a.moonDec + (b.moonDec - a.moonDec) * f,
      moonLon: lerpAngle(a.moonLon, b.moonLon, f),
      moonDist: a.moonDist + (b.moonDist - a.moonDist) * f,
      gast: siderealTime(jd, dpsi, a.eps),
      eps: a.eps,
    };
  };
}

/* ------------------------------------------------------------------ */
/* New moon                                                            */
/* ------------------------------------------------------------------ */

const SYNODIC_MONTH = 29.530588861;

/**
 * Julian day (UT) of the true new moon of lunation k (k = 0: 6 Jan 2000).
 * Meeus ch. 49, principal periodic terms plus the planetary corrections —
 * a line-for-line port of `MoonService.phase(k, 0)` behind the API's `/v1/moon`.
 */
export function newMoonJd(k: number): number {
  const t = k / 1236.85;
  const t2 = t * t, t3 = t2 * t, t4 = t3 * t;
  const jde = 2451550.09766 + SYNODIC_MONTH * k + 0.00015437 * t2 - 0.00000015 * t3 + 0.00000000073 * t4;
  const e = 1 - 0.002516 * t - 0.0000074 * t2;
  const m = (2.5534 + 29.1053567 * k - 0.0000014 * t2 - 0.00000011 * t3) * D2R;
  const mp = (201.5643 + 385.81693528 * k + 0.0107582 * t2 + 0.00001238 * t3 - 0.000000058 * t4) * D2R;
  const f = (160.7108 + 390.67050284 * k - 0.0016118 * t2 - 0.00000227 * t3 + 0.000000011 * t4) * D2R;
  const om = (124.7746 - 1.56375588 * k + 0.0020672 * t2 + 0.00000215 * t3) * D2R;
  const c =
    -0.4072 * Math.sin(mp) + 0.17241 * e * Math.sin(m) + 0.01608 * Math.sin(2 * mp) + 0.01039 * Math.sin(2 * f) +
    0.00739 * e * Math.sin(mp - m) - 0.00514 * e * Math.sin(mp + m) + 0.00208 * e * e * Math.sin(2 * m) -
    0.00111 * Math.sin(mp - 2 * f) - 0.00057 * Math.sin(mp + 2 * f) + 0.00056 * e * Math.sin(2 * mp + m) -
    0.00042 * Math.sin(3 * mp) + 0.00042 * e * Math.sin(m + 2 * f) + 0.00038 * e * Math.sin(m - 2 * f) -
    0.00024 * e * Math.sin(2 * mp - m) - 0.00017 * Math.sin(om);
  const a = [
    299.77 + 0.107408 * k - 0.009173 * t2, 251.88 + 0.016321 * k, 251.83 + 26.651886 * k, 349.42 + 36.412478 * k,
    84.66 + 18.206239 * k, 141.74 + 53.303771 * k, 207.14 + 2.453732 * k, 154.84 + 7.30686 * k,
    34.52 + 27.261239 * k, 207.19 + 0.121824 * k, 291.34 + 1.844379 * k, 161.72 + 24.198154 * k,
    239.56 + 25.513099 * k, 331.55 + 3.592518 * k,
  ];
  const w = [0.000325, 0.000165, 0.000164, 0.000126, 0.00011, 0.000062, 0.00006, 0.000056, 0.000047, 0.000042, 0.00004, 0.000037, 0.000035, 0.000023];
  let add = 0;
  for (let i = 0; i < a.length; i++) add += w[i] * Math.sin(a[i] * D2R);
  return jde + c + add - DELTA_T_DAYS;
}

/** The true new moon (UTC ms) closest to `ms`. */
export function nearestNewMoon(ms: number): number {
  let k = Math.round((julianDay(ms) - 2451550.09766) / SYNODIC_MONTH);
  let best = msOfJulianDay(newMoonJd(k));
  for (const dk of [-1, 1]) {
    const cand = msOfJulianDay(newMoonJd(k + dk));
    if (Math.abs(cand - ms) < Math.abs(best - ms)) {
      best = cand;
      k += dk;
    }
  }
  return best;
}

/** The last true new moon at or before `ms`. */
export function newMoonBefore(ms: number): number {
  const near = nearestNewMoon(ms);
  return near <= ms ? near : nearestNewMoon(near - 20 * DAY_MS);
}

/* ------------------------------------------------------------------ */
/* Horizon geometry                                                    */
/* ------------------------------------------------------------------ */

const altitude = (H: number, dec: number, phi: number) =>
  Math.asin(clamp1(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H)));

/** Azimuth from north through east. */
const azimuth = (H: number, dec: number, phi: number) =>
  norm(Math.atan2(-Math.cos(dec) * Math.sin(H), Math.sin(dec) * Math.cos(phi) - Math.cos(dec) * Math.cos(H) * Math.sin(phi)));

/** Angular distance between two equatorial positions. */
const separation = (ra1: number, dec1: number, ra2: number, dec2: number) =>
  Math.acos(clamp1(Math.sin(dec1) * Math.sin(dec2) + Math.cos(dec1) * Math.cos(dec2) * Math.cos(ra1 - ra2)));

type Observer = { phi: number; lam: number; rhoSin: number; rhoCos: number };

/** Geocentric position of a sea-level observer, Meeus ch. 11 (b/a = 0.99664719). */
function observer(latDeg: number, lonDeg: number): Observer {
  const phi = latDeg * D2R;
  const u = Math.atan(0.99664719 * Math.tan(phi));
  return { phi, lam: lonDeg * D2R, rhoSin: 0.99664719 * Math.sin(u), rhoCos: Math.cos(u) };
}

type MoonView = { H: number; ra: number; dec: number; alt: number; sinPi: number };

/** Topocentric Moon, Meeus eqs. 40.2 and 40.3. */
function topoMoon(s: Sky, o: Observer): MoonView {
  const H = s.gast + o.lam - s.moonRa;
  const sinPi = EARTH_RADIUS_KM / s.moonDist;
  const cosDec = Math.cos(s.moonDec);
  const den = cosDec - o.rhoCos * sinPi * Math.cos(H);
  const dRa = Math.atan2(-o.rhoCos * sinPi * Math.sin(H), den);
  const dec = Math.atan2((Math.sin(s.moonDec) - o.rhoSin * sinPi) * Math.cos(dRa), den);
  const Ht = H - dRa;
  return { H: Ht, ra: norm(s.moonRa + dRa), dec, alt: altitude(Ht, dec, o.phi), sinPi };
}

/** Ecliptic longitude of an equatorial position, Meeus eq. 13.1. */
const eclipticLon = (ra: number, dec: number, eps: number) =>
  norm(Math.atan2(Math.sin(ra) * Math.cos(eps) + Math.tan(dec) * Math.sin(eps), Math.cos(ra)));

/* ------------------------------------------------------------------ */
/* Criteria                                                            */
/* ------------------------------------------------------------------ */

/** Yallop's q, NAO TN 69 eq. 6.1: ARCV geocentric (°), W′ topocentric width (′). */
export const yallopQ = (arcv: number, w: number) => (arcv - (11.8371 - 6.3226 * w + 0.7319 * w * w - 0.1018 * w * w * w)) / 10;

export type YallopClass = "A" | "B" | "C" | "D" | "E" | "F";

/** NAO TN 69, Table 5. */
export function yallopClass(q: number): YallopClass {
  if (q > 0.216) return "A";
  if (q > -0.014) return "B";
  if (q > -0.16) return "C";
  if (q > -0.232) return "D";
  if (q > -0.293) return "E";
  return "F";
}

/** Odeh's V, eq. 2: ARCV airless topocentric (°), W topocentric width (′). */
export const odehV = (arcv: number, w: number) => arcv - (-0.1018 * w * w * w + 0.7319 * w * w - 6.3226 * w + 7.1651);

export type OdehZone = "A" | "B" | "C" | "D";

/** Odeh (2006), section 5: A naked eye, B optical aid (naked eye possible), C optical aid only, D not visible. */
export function odehZone(v: number): OdehZone {
  if (v >= 5.65) return "A";
  if (v >= 2) return "B";
  if (v >= -0.96) return "C";
  return "D";
}

/* ------------------------------------------------------------------ */
/* One evening at one place                                            */
/* ------------------------------------------------------------------ */

/**
 * What the map shows. `impossible`: the Moon sets before the Sun, or the
 * (topocentric) conjunction has not happened by sunset — no crescent at all.
 * The other four are Odeh's zones A–D.
 */
export type Visibility = "naked-eye" | "optics-maybe-naked" | "optics" | "not-visible" | "impossible";

const ZONE_VISIBILITY: Record<OdehZone, Visibility> = { A: "naked-eye", B: "optics-maybe-naked", C: "optics", D: "not-visible" };

/** `margin` ≤ 0: no crescent at all; otherwise Odeh's zone for `v`. */
export const visibilityOf = (margin: number, v: number): Visibility =>
  margin <= 0 ? "impossible" : ZONE_VISIBILITY[odehZone(v)];

export type CrescentEvening = {
  /** UTC ms. */
  sunset: number;
  /** UTC ms; null if the Moon set before the Sun. */
  moonset: number | null;
  visibility: Visibility;
  /**
   * > 0 exactly when a crescent exists, in degrees: the smallest of the Moon's
   * height above its setting altitude at sunset, its topocentric lead over the
   * Sun in longitude, and the geocentric age × 0.5°/h. Continuous, so a map can
   * interpolate the boundary between cells.
   */
  margin: number;
  /** Hours from the geocentric conjunction; at best time, or at sunset if there is no best time. */
  ageHours: number;
  /** Only when the Moon sets after the Sun. */
  best: null | {
    /** UTC ms, sunset + 4/9 lag (Yallop eq. 4.1). */
    time: number;
    lagMinutes: number;
    /** Topocentric altitude of the Moon above the airless horizon, °. */
    moonAltitude: number;
    /** Geocentric ARCL/ARCV/DAZ (Yallop), ° */
    arcl: number;
    arcv: number;
    daz: number;
    /** Topocentric ARCL/ARCV/DAZ (Odeh), ° */
    arclTopo: number;
    arcvTopo: number;
    dazTopo: number;
    /** Equatorial horizontal parallax, ′. */
    parallax: number;
    /** Topocentric crescent width, ′ — Yallop's W′ (geocentric ARCL) and Odeh's W (topocentric ARCL). */
    widthYallop: number;
    width: number;
    q: number;
    yallop: YallopClass;
    v: number;
    odeh: OdehZone;
  };
};

/**
 * Crescent on the evening of the local calendar day `dateIso` ("YYYY-MM-DD")
 * at `lat`/`lon` (degrees, east positive). `null` where the Sun does not set
 * or the Moon does not set (polar day/night).
 *
 * `conjunctionMs`: the geocentric new moon of this month (default: the one
 * nearest to that day). `sky`: a shared `skyTable` for maps, otherwise exact.
 */
export function crescentEvening(
  lat: number,
  lon: number,
  dateIso: string,
  opts: { sky?: SkyFn; conjunctionMs?: number } = {},
): CrescentEvening | null {
  const sky = opts.sky ?? skyAt;
  const o = observer(lat, lon);
  const [y, m, d] = dateIso.split("-").map(Number);
  const noon = Date.UTC(y, m - 1, d, 12) - (lon / 15) * 3_600_000;
  const conj = opts.conjunctionMs ?? nearestNewMoon(noon);

  // Sunset: Newton on the hour angle, ~360°/day for the Sun (Meeus ch. 15 idea, iterated).
  let ts = noon;
  for (let i = 0; i < 6; i++) {
    const s = sky(ts);
    const cosH0 = (Math.sin(SUNSET_ALT) - Math.sin(o.phi) * Math.sin(s.sunDec)) / (Math.cos(o.phi) * Math.cos(s.sunDec));
    if (cosH0 < -1 || cosH0 > 1) return null;
    const dH = wrapPi(Math.acos(cosH0) - wrapPi(s.gast + o.lam - s.sunRa));
    const dt = (dH / TAU) * DAY_MS;
    ts += dt;
    if (Math.abs(dt) < 1000) break;
  }

  const atSunset = sky(ts);
  const mv = topoMoon(atSunset, o);
  const sd = 0.27245 * Math.asin(mv.sinPi); // Yallop eq. 3.8 (radians here)
  const moonSetAlt = -(HORIZON_REFRACTION + sd); // upper limb on the refracted horizon
  const ageAtSunset = (ts - conj) / 3_600_000;
  // Topocentric conjunction before sunset: the Moon, seen from here, is already east of the Sun.
  const topoLead = wrapPi(eclipticLon(mv.ra, mv.dec, atSunset.eps) - atSunset.sunLon) * R2D;
  const aboveSet = (mv.alt - moonSetAlt) * R2D;
  const margin = Math.min(aboveSet, topoLead, ageAtSunset * 0.5);

  if (aboveSet <= 0) {
    return { sunset: ts, moonset: null, visibility: "impossible", margin, ageHours: ageAtSunset, best: null };
  }

  // Moonset: Newton on the topocentric hour angle, ~347.8°/day for the Moon.
  let tm = ts;
  for (let i = 0; i < 10; i++) {
    const v = topoMoon(sky(tm), o);
    const cosH0 = (Math.sin(moonSetAlt) - Math.sin(o.phi) * Math.sin(v.dec)) / (Math.cos(o.phi) * Math.cos(v.dec));
    if (cosH0 < -1) return null; // never sets
    const dH = Math.acos(clamp1(cosH0)) - wrapPi(v.H);
    const dt = (dH / (TAU * 0.9661)) * DAY_MS;
    tm += dt;
    if (Math.abs(dt) < 1000) break;
  }

  const lag = tm - ts;
  const tb = ts + (4 / 9) * lag;
  const s = sky(tb);
  const Hs = s.gast + o.lam - s.sunRa;
  const hSun = altitude(Hs, s.sunDec, o.phi);
  const azSun = azimuth(Hs, s.sunDec, o.phi);
  const Hm = s.gast + o.lam - s.moonRa;
  const hMoon = altitude(Hm, s.moonDec, o.phi);
  const azMoon = azimuth(Hm, s.moonDec, o.phi);
  const t = topoMoon(s, o);
  const azMoonTopo = azimuth(t.H, t.dec, o.phi);

  const arcl = separation(s.sunRa, s.sunDec, s.moonRa, s.moonDec);
  const arclTopo = separation(s.sunRa, s.sunDec, t.ra, t.dec);
  const parallax = Math.asin(t.sinPi) * R2D * 60;
  const sdArcmin = 0.27245 * parallax; // eq. 3.8
  const sdTopo = sdArcmin * (1 + Math.sin(hMoon) * t.sinPi); // eq. 3.9
  const widthYallop = sdTopo * (1 - Math.cos(arcl)); // eq. 3.10
  const width = sdTopo * (1 - Math.cos(arclTopo));
  const arcv = (hMoon - hSun) * R2D;
  const arcvTopo = (t.alt - hSun) * R2D;
  const q = yallopQ(arcv, widthYallop);
  const v = odehV(arcvTopo, width);
  const zone = odehZone(v);

  return {
    sunset: ts,
    moonset: tm,
    visibility: visibilityOf(margin, v),
    margin,
    ageHours: (tb - conj) / 3_600_000,
    best: {
      time: tb,
      lagMinutes: lag / 60_000,
      moonAltitude: t.alt * R2D,
      arcl: arcl * R2D,
      arcv,
      daz: wrapPi(azSun - azMoon) * R2D,
      arclTopo: arclTopo * R2D,
      arcvTopo,
      dazTopo: wrapPi(azSun - azMoonTopo) * R2D,
      parallax,
      widthYallop,
      width,
      q,
      yallop: yallopClass(q),
      v,
      odeh: zone,
    },
  };
}

/* ------------------------------------------------------------------ */
/* A whole map                                                         */
/* ------------------------------------------------------------------ */

export type GridSpec = { latMax: number; latMin: number; step: number };

/** Map grid: rows from `latMax` down to `latMin`, columns from −180° to +180°. */
export function gridSize(g: GridSpec): { cols: number; rows: number } {
  return { cols: Math.round(360 / g.step) + 1, rows: Math.round((g.latMax - g.latMin) / g.step) + 1 };
}

/** One sky table for every place on the map — the evening runs from the date line eastward to westward. */
export function skyForEvening(dateIso: string): SkyFn {
  const day = Date.parse(`${dateIso}T00:00:00Z`);
  return skyTable(day - 6 * 3_600_000, day + 2 * DAY_MS);
}

/**
 * The map as two continuous fields per grid point, interleaved:
 * `[margin, v, margin, v, …]` (see `CrescentEvening.margin`, Odeh's V).
 * NaN where the Sun or the Moon does not set; `v` is NaN where the Moon sets
 * first. A renderer interpolates both and classifies with `visibilityOf`.
 */
export function crescentGrid(dateIso: string, g: GridSpec, sky: SkyFn = skyForEvening(dateIso)): Float32Array {
  const { cols, rows } = gridSize(g);
  const out = new Float32Array(cols * rows * 2).fill(Number.NaN);
  const conjunctionMs = nearestNewMoon(Date.parse(`${dateIso}T12:00:00Z`));
  for (let r = 0; r < rows; r++) {
    const lat = g.latMax - r * g.step;
    for (let c = 0; c < cols; c++) {
      const e = crescentEvening(lat, -180 + c * g.step, dateIso, { sky, conjunctionMs });
      if (!e) continue;
      const i = (r * cols + c) * 2;
      out[i] = e.margin;
      if (e.best) out[i + 1] = e.best.v;
    }
  }
  return out;
}
