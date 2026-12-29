import { Methods, PrayerTimes, formatLocalTime, gregorianToHijri, hijriToGregorian } from "@openathar/athan-core-ts";
import type { Locale } from "./i18n.ts";
import { utcOffsetHoursForZone } from "./prayer-times.ts";

/**
 * Imsakiyya (Ramadan-Zeitplan) — reine Logik fuer /[locale]/ramadan.
 *
 * Keine eigene Astronomie: Suhur-Ende = Fajr, Iftar = Maghrib, beides aus
 * `@openathar/athan-core-ts` (Port von athan-core-java); der Monat kommt aus
 * Umm al-Qura (Intl `islamic-umalqura`). Dieselben Regeln wie
 * `GET /v1/ramadan` der API (gemeinsamer Vertrag):
 *
 *  - `adjust` (-1/0/+1) verschiebt den ganzen Monat (Beginn und Eid) um
 *    N Tage — Mondsichtung statt Rechnung. Die Laenge (29/30) bleibt.
 *  - Standard-Jahr: Hijri-Jahr von heute; ist heute schon der (verschobene)
 *    Eid al-Fitr dieses Jahres oder spaeter, das naechste Jahr.
 */

export const METHOD_IDS = Object.keys(Methods) as MethodId[];
export type MethodId = keyof typeof Methods;
export const isMethodId = (v: string): v is MethodId => Object.hasOwn(Methods, v);

export type Adjust = -1 | 0 | 1;

const DAY_MS = 86_400_000;

export type RamadanBounds = {
  hijriYear: number;
  /** 1. Ramadan (UTC-Mitternacht), um `adjust` verschoben. */
  start: Date;
  /** 1. Schawwal (UTC-Mitternacht), um `adjust` verschoben. */
  eidAlFitr: Date;
  /** 29 oder 30. */
  days: number;
};

export function ramadanBounds(hijriYear: number, adjust: Adjust = 0): RamadanBounds {
  const start = hijriToGregorian(hijriYear, 9, 1);
  const eid = hijriToGregorian(hijriYear, 10, 1);
  if (!start || !eid) throw new Error(`No Umm al-Qura date for Ramadan ${hijriYear}`);
  const shift = adjust * DAY_MS;
  return {
    hijriYear,
    start: new Date(start.getTime() + shift),
    eidAlFitr: new Date(eid.getTime() + shift),
    days: Math.round((eid.getTime() - start.getTime()) / DAY_MS),
  };
}

/**
 * Der Ramadan, um den es "heute" geht: der laufende, sonst der naechste.
 * `todayIso` ist das Kalenderdatum des Ortes ("YYYY-MM-DD").
 */
export function defaultRamadanYear(todayIso: string, adjust: Adjust = 0): number {
  const today = new Date(`${todayIso}T00:00:00Z`);
  const y = gregorianToHijri(today, "en").year;
  return today.getTime() >= ramadanBounds(y, adjust).eidAlFitr.getTime() ? y + 1 : y;
}

/** Heutiges Kalenderdatum in einer IANA-Zeitzone ("YYYY-MM-DD"). */
export function todayIsoInZone(timeZone: string, now: Date = new Date()): string {
  // en-CA formatiert als YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export type RamadanDay = {
  /** 1..29/30 */
  day: number;
  /** Gregorianisches Datum "YYYY-MM-DD". */
  date: string;
  /** 0 = Sonntag … 6 = Samstag. */
  weekday: number;
  /** "HH:mm" Ortszeit; null, wenn die Zeit an diesem Ort nicht eintritt. */
  suhurEnds: string | null;
  iftar: string | null;
  isha: string | null;
};

export type RamadanTable = RamadanBounds & { method: MethodId; rows: RamadanDay[] };

/**
 * Der Zeitplan fuer einen Ort. `timeZone` ist die IANA-Zone des Ortes; der
 * UTC-Offset wird pro Zeitpunkt bestimmt, damit ein Sommerzeit-Wechsel
 * mitten im Ramadan richtig in der Tabelle steht.
 */
export function buildRamadanTable(opts: {
  hijriYear: number;
  adjust?: Adjust;
  lat: number;
  lon: number;
  method: MethodId;
  timeZone: string;
}): RamadanTable {
  const bounds = ramadanBounds(opts.hijriYear, opts.adjust ?? 0);
  const calc = new PrayerTimes(Methods[opts.method]);
  const local = (utcMillis: number) =>
    Number.isFinite(utcMillis)
      ? formatLocalTime(utcMillis, utcOffsetHoursForZone(opts.timeZone, new Date(utcMillis)))
      : null;

  const rows: RamadanDay[] = [];
  for (let i = 0; i < bounds.days; i++) {
    const d = new Date(bounds.start.getTime() + i * DAY_MS);
    const t = calc.getTimes(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), opts.lat, opts.lon);
    rows.push({
      day: i + 1,
      date: d.toISOString().slice(0, 10),
      weekday: d.getUTCDay(),
      suhurEnds: local(t.fajr),
      iftar: local(t.maghrib),
      isha: local(t.isha),
    });
  }
  return { ...bounds, method: opts.method, rows };
}

export type IcsLang = "en" | "de" | "ar";
/** The API names the events in three languages; the others get English. */
export const icsLang = (l: Locale): IcsLang => (l === "de" || l === "ar" ? l : "en");

/**
 * Abo-Adresse `GET /v1/ramadan.ics` (gemeinsamer Vertrag mit der API).
 * Koordinaten auf zwei Nachkommastellen (~1 km): die Adresse landet beim
 * Abonnieren im Kalender und wird von dort abgerufen — genauer als noetig
 * soll der Standort darin nicht stehen. Auf die Minute aendert das nichts
 * Sichtbares (0,01° Laenge ≈ 2,4 s).
 */
export function ramadanIcsUrl(opts: {
  base: string;
  lat: number;
  lon: number;
  method: MethodId;
  hijriYear: number;
  adjust: Adjust;
  lang: IcsLang;
}): string {
  const q = new URLSearchParams({
    lat: roundCoord(opts.lat),
    lon: roundCoord(opts.lon),
    method: opts.method,
    year: String(opts.hijriYear),
    adjust: String(opts.adjust),
    lang: opts.lang,
  });
  return `${opts.base.replace(/\/+$/, "")}/v1/ramadan.ics?${q}`;
}

/** Dieselbe Adresse als webcal:// — Apple Kalender und Outlook abonnieren dann direkt. */
export const webcalUrl = (httpsUrl: string) => httpsUrl.replace(/^https?:\/\//, "webcal://");

/** Auf 2 Nachkommastellen, ohne "-0" und ohne ueberfluessige Nullen. */
function roundCoord(v: number): string {
  const r = Math.round(v * 100) / 100;
  return String(Object.is(r, -0) ? 0 : r);
}
