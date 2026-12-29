// Reihenfolge bestimmt die Anzeige in der Sprachwahl — Englisch zuerst.
export const locales = ["en", "de", "ar", "pl", "tr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

/** Arabisch ist RTL — das bestimmt <html dir> und Layout-Spiegelung. */
export const rtlLocales: Locale[] = ["ar"];
export const isRtl = (l: Locale) => rtlLocales.includes(l);

/** BCP-47-Tag fuer Intl-Datumsformate (Jordanien fuer Arabisch, wie im ganzen Projekt). */
const DATE_TAGS: Record<Locale, string> = { en: "en-GB", de: "de-DE", ar: "ar-JO", pl: "pl-PL", tr: "tr-TR" };
export const dateTag = (l: Locale) => DATE_TAGS[l];

export const localeNames: Record<Locale, string> = {
  de: "Deutsch",
  en: "English",
  ar: "العربية",
  pl: "Polski",
  tr: "Türkçe",
};
