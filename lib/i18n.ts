// Reihenfolge bestimmt die Anzeige in der Sprachwahl — Englisch zuerst.
export const locales = ["en", "de", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

/** Arabisch ist RTL — das bestimmt <html dir> und Layout-Spiegelung. */
export const rtlLocales: Locale[] = ["ar"];
export const isRtl = (l: Locale) => rtlLocales.includes(l);

/** BCP-47-Tag fuer Intl-Datumsformate (Jordanien fuer Arabisch, wie im ganzen Projekt). */
export const dateTag = (l: Locale) => (l === "de" ? "de-DE" : l === "ar" ? "ar-JO" : "en-GB");

export const localeNames: Record<Locale, string> = {
  de: "Deutsch",
  en: "English",
  ar: "العربية",
};
