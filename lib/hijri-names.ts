import { gregorianToHijri, hijriMonthNames, type HijriDate } from "@openathar/athan-core-ts";
import type { Locale } from "./i18n.ts";

/**
 * Hijri month names for every language of the site. athan-core-ts names them in English, German and Arabic; Polish
 * and Turkish are the app's (mobile/src/lib/hijri-names.ts). Display only, no calculation lives here.
 */
const EXTRA: Partial<Record<Locale, readonly string[]>> = {
  pl: ["Muharram", "Safar", "Rabi al-Awwal", "Rabi as-Sani", "Dżumada al-Ula", "Dżumada as-Sanija", "Radżab", "Szaban", "Ramadan", "Szawwal", "Zu al-Kada", "Zu al-Hidżdża"],
  tr: ["Muharrem", "Safer", "Rebiülevvel", "Rebiülahir", "Cemaziyelevvel", "Cemaziyelahir", "Recep", "Şaban", "Ramazan", "Şevval", "Zilkade", "Zilhicce"],
};

export const hijriMonthsFor = (l: Locale): readonly string[] => EXTRA[l] ?? hijriMonthNames(l as "en" | "de" | "ar");

/** The Hijri date of a day, its month named in the page's language. */
export function hijriOf(date: Date, l: Locale): HijriDate {
  const names = EXTRA[l];
  if (!names) return gregorianToHijri(date, l as "en" | "de" | "ar");
  const h = gregorianToHijri(date, "en");
  return { ...h, monthName: names[h.month - 1] };
}
