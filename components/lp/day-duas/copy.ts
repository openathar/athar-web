import type { Locale } from "~/lib/i18n";

/** Words only the website needs; everything else is the app's (`app-strings.ts`). Written per language. */
export type DayCopy = {
  /** Which times the six hours follow. */
  zone: string;
  here: string;
  clock: string;
  share: string;
};

export const DAY_COPY: Record<Locale, DayCopy> = {
  en: {
    zone: "Times from your time zone, calculated on your device.",
    here: "Times for where you are, calculated on your device.",
    clock: "Approximate times, by your clock.",
    share: "Share",
  },
  de: {
    zone: "Zeiten nach deiner Zeitzone, auf deinem Gerät berechnet.",
    here: "Zeiten für deinen Standort, auf deinem Gerät berechnet.",
    clock: "Ungefähre Zeiten nach deiner Uhr.",
    share: "Teilen",
  },
  ar: {
    zone: "الأوقات حسب منطقتك الزمنية، محسوبة على جهازك.",
    here: "الأوقات لموقعك، محسوبة على جهازك.",
    clock: "أوقات تقريبية حسب ساعتك.",
    share: "مشاركة",
  },
  pl: {
    zone: "Godziny według twojej strefy czasowej, obliczone na twoim urządzeniu.",
    here: "Godziny dla miejsca, w którym jesteś, obliczone na twoim urządzeniu.",
    clock: "Godziny przybliżone, według twojego zegara.",
    share: "Udostępnij",
  },
  tr: {
    zone: "Vakitler saat dilimine göre, cihazında hesaplandı.",
    here: "Vakitler bulunduğun yere göre, cihazında hesaplandı.",
    clock: "Saatine göre yaklaşık vakitler.",
    share: "Paylaş",
  },
};
