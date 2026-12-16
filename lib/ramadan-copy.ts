import type { Locale } from "~/lib/i18n";
import type { MethodId } from "~/lib/ramadan";

/**
 * Seite /[locale]/ramadan — Imsakiyya. Handgeschrieben pro Sprache.
 *
 * Zwei Aussagen, die hier nie verwischt werden duerfen:
 * - Die Daten sind berechnet (Umm al-Qura); eine oertliche Mondsichtung kann
 *   um einen Tag abweichen — dafuer der ±1-Tag-Schalter.
 * - Suhur-Ende ist hier Fajr selbst; manche Imsakiyyas setzen ein Imsak
 *   einige Minuten davor. Das wird benannt, nicht erfunden.
 *
 * Methodennamen wie in der App (`../mobile/src/lib/i18n.ts`); Jafari, das die
 * App nicht anbietet, ergaenzt. Arabisch: Entwurf, braucht noch einen
 * muttersprachlichen Proofread (wie lib/app-copy.ts).
 */

export type RamadanCopy = {
  metaTitle: string;
  metaDescription: string;
  /** "{year}" = Hijri-Jahr */
  eyebrow: string;
  title: [string, string];
  lead: string;
  hijriSuffix: string;
  place: {
    search: string;
    placeholder: string;
    searching: string;
    none: string;
    failed: string;
    useLocation: string;
    locating: string;
    denied: string;
    myLocation: string;
    /** Hinweis unter der Suche: was gesendet wird. */
    privacy: string;
    source: string;
  };
  method: string;
  sighting: { label: string; earlier: string; calculated: string; later: string };
  facts: { start: string; eid: string; days: string };
  table: { caption: string; day: string; date: string; suhur: string; iftar: string; isha: string; today: string; none: string };
  subscribe: { title: string; button: string; file: string; hint: string };
  print: string;
  notes: string[];
  /** Link von der Startseite ("{year}" = Hijri-Jahr). */
  teaser: string;
  methods: Record<MethodId, string>;
};

export const ramadanCopy: Record<Locale, RamadanCopy> = {
  en: {
    metaTitle: "Ramadan {year} timetable — suhur and iftar for your city · Athar",
    metaDescription:
      "Imsakiyya for Ramadan {year}: when suhur ends and when to break the fast, every day of the month, for your city. Calculated in your browser, printable, as a calendar subscription.",
    eyebrow: "Ramadan {year}",
    title: ["Ramadan {year}", "The timetable for your city"],
    lead: "When suhur ends and when to break the fast, for every day of the month. Calculated in your browser — pick your city, print it, or add it to your calendar.",
    hijriSuffix: "AH",
    place: {
      search: "City",
      placeholder: "Search a city, e.g. Amman",
      searching: "Searching…",
      none: "No city found.",
      failed: "The city search is not reachable right now. Use your location or try again.",
      useLocation: "Use my location",
      locating: "Locating…",
      denied: "Location not available. Search for your city instead.",
      myLocation: "My location",
      privacy: "The search sends only what you type to api.openathar.org. Your location stays in your browser.",
      source: "City data: GeoNames (CC BY 4.0)",
    },
    method: "Calculation method",
    sighting: { label: "Start of the month", earlier: "One day earlier", calculated: "As calculated", later: "One day later" },
    facts: { start: "1 Ramadan", eid: "Eid al-Fitr", days: "Days" },
    table: {
      caption: "Ramadan {year} — {place}",
      day: "Day",
      date: "Date",
      suhur: "Suhur ends (Fajr)",
      iftar: "Iftar (Maghrib)",
      isha: "Isha",
      today: "Today",
      none: "—",
    },
    subscribe: {
      title: "In your calendar",
      button: "Subscribe in your calendar",
      file: "Calendar address (.ics)",
      hint: "Two short entries a day: suhur ends and iftar. Your calendar app fetches them from api.openathar.org; the address contains the place rounded to about one kilometre.",
    },
    print: "Print",
    notes: [
      "The dates are calculated (Umm al-Qura calendar). Where the month begins with a local moon sighting, it may start a day earlier or later — set that above.",
      "Suhur ends here at Fajr itself. Some timetables show an imsak a few minutes earlier as a precaution.",
      "“—” means the time does not occur at this place on that day.",
    ],
    teaser: "Ramadan {year}: the timetable for your city",
    methods: {
      MWL: "Muslim World League",
      ISNA: "Islamic Society of North America",
      EGYPT: "Egyptian General Authority of Survey",
      MAKKAH: "Umm al-Qura University, Makkah",
      KARACHI: "University of Islamic Sciences, Karachi",
      TEHRAN: "Institute of Geophysics, University of Tehran",
      JAFARI: "Shia Ithna-Ashari (Jafari)",
      FRANCE: "UOIF, France (12°)",
      RUSSIA: "Spiritual Administration of Muslims of Russia",
      MALAYSIA: "JAKIM, Malaysia",
      SINGAPORE: "MUIS, Singapore",
    },
  },
  de: {
    metaTitle: "Ramadan {year} — Suhur und Iftar für deine Stadt · Athar",
    metaDescription:
      "Imsakiyya für Ramadan {year}: wann der Suhur endet und wann das Fasten gebrochen wird, jeden Tag des Monats, für deine Stadt. Im Browser berechnet, druckbar, als Kalender-Abo.",
    eyebrow: "Ramadan {year}",
    title: ["Ramadan {year}", "Der Zeitplan für deine Stadt"],
    lead: "Wann der Suhur endet und wann das Fasten gebrochen wird, für jeden Tag des Monats. In deinem Browser berechnet — Stadt wählen, ausdrucken oder in den Kalender holen.",
    hijriSuffix: "n.H.",
    place: {
      search: "Stadt",
      placeholder: "Stadt suchen, z. B. Köln",
      searching: "Suche…",
      none: "Keine Stadt gefunden.",
      failed: "Die Städtesuche ist gerade nicht erreichbar. Nutze deinen Standort oder versuche es noch einmal.",
      useLocation: "Meinen Standort verwenden",
      locating: "Standort wird ermittelt…",
      denied: "Standort nicht verfügbar. Suche stattdessen nach deiner Stadt.",
      myLocation: "Mein Standort",
      privacy: "Die Suche sendet nur, was du eintippst, an api.openathar.org. Dein Standort bleibt in deinem Browser.",
      source: "Städtedaten: GeoNames (CC BY 4.0)",
    },
    method: "Berechnungsmethode",
    sighting: { label: "Monatsbeginn", earlier: "Einen Tag früher", calculated: "Wie berechnet", later: "Einen Tag später" },
    facts: { start: "1. Ramadan", eid: "Eid al-Fitr", days: "Tage" },
    table: {
      caption: "Ramadan {year} — {place}",
      day: "Tag",
      date: "Datum",
      suhur: "Suhur-Ende (Fajr)",
      iftar: "Iftar (Maghrib)",
      isha: "Isha",
      today: "Heute",
      none: "—",
    },
    subscribe: {
      title: "Im Kalender",
      button: "Im Kalender abonnieren",
      file: "Kalender-Adresse (.ics)",
      hint: "Zwei kurze Einträge pro Tag: Suhur-Ende und Iftar. Deine Kalender-App holt sie von api.openathar.org; die Adresse enthält den Ort auf etwa einen Kilometer gerundet.",
    },
    print: "Drucken",
    notes: [
      "Die Daten sind berechnet (Umm-al-Qura-Kalender). Wo der Monat mit einer örtlichen Mondsichtung beginnt, kann er einen Tag früher oder später anfangen — das lässt sich oben einstellen.",
      "Der Suhur endet hier mit Fajr selbst. Manche Zeitpläne nennen vorsichtshalber ein Imsak einige Minuten davor.",
      "„—“ heißt: Diese Zeit tritt an diesem Ort an dem Tag nicht ein.",
    ],
    teaser: "Ramadan {year}: der Zeitplan für deine Stadt",
    methods: {
      MWL: "Muslim World League",
      ISNA: "Islamische Gesellschaft Nordamerikas",
      EGYPT: "Ägyptische Vermessungsbehörde",
      MAKKAH: "Umm-al-Qura-Universität, Mekka",
      KARACHI: "Universität für Islamische Wissenschaften, Karatschi",
      TEHRAN: "Institut für Geophysik, Universität Teheran",
      JAFARI: "Schiitisch, Ithna-Aschari (Dschafari)",
      FRANCE: "UOIF, Frankreich (12°)",
      RUSSIA: "Geistliche Verwaltung der Muslime Russlands",
      MALAYSIA: "JAKIM, Malaysia",
      SINGAPORE: "MUIS, Singapur",
    },
  },
  ar: {
    metaTitle: "إمساكية رمضان {year} — السحور والإفطار لمدينتك · أثر",
    metaDescription:
      "إمساكية رمضان {year}: متى ينتهي السحور ومتى يحين الإفطار، لكل يوم من الشهر، لمدينتك. تُحسب في متصفحك، قابلة للطباعة، واشتراك في التقويم.",
    eyebrow: "رمضان {year}",
    title: ["رمضان {year}", "إمساكية مدينتك"],
    lead: "متى ينتهي السحور ومتى يحين الإفطار، لكل يوم من أيام الشهر. تُحسب في متصفحك — اختر مدينتك، واطبعها، أو أضفها إلى تقويمك.",
    hijriSuffix: "هـ",
    place: {
      search: "المدينة",
      placeholder: "ابحث عن مدينة، مثل عمّان",
      searching: "جارٍ البحث…",
      none: "لم يُعثر على مدينة.",
      failed: "بحث المدن غير متاح الآن. استخدم موقعك أو حاول مرة أخرى.",
      useLocation: "استخدم موقعي",
      locating: "جارٍ تحديد الموقع…",
      denied: "الموقع غير متاح. ابحث عن مدينتك بدلًا من ذلك.",
      myLocation: "موقعي",
      privacy: "يرسل البحث ما تكتبه فقط إلى api.openathar.org. أما موقعك فيبقى في متصفحك.",
      source: "بيانات المدن: GeoNames (CC BY 4.0)",
    },
    method: "طريقة الحساب",
    sighting: { label: "بداية الشهر", earlier: "قبل يوم", calculated: "كما في الحساب", later: "بعد يوم" },
    facts: { start: "١ رمضان", eid: "عيد الفطر", days: "عدد الأيام" },
    table: {
      caption: "رمضان {year} — {place}",
      day: "اليوم",
      date: "التاريخ",
      suhur: "نهاية السحور (الفجر)",
      iftar: "الإفطار (المغرب)",
      isha: "العشاء",
      today: "اليوم",
      none: "—",
    },
    subscribe: {
      title: "في تقويمك",
      button: "اشترك في تقويمك",
      file: "عنوان التقويم (.ics)",
      hint: "إدخالان قصيران كل يوم: نهاية السحور والإفطار. يجلبهما تطبيق التقويم من api.openathar.org، ويتضمّن العنوان المكان مقرّبًا إلى نحو كيلومتر واحد.",
    },
    print: "اطبع",
    notes: [
      "التواريخ محسوبة (تقويم أم القرى). حيث يبدأ الشهر برؤية الهلال محليًا، قد يبدأ قبل يوم أو بعده — يمكنك ضبط ذلك أعلاه.",
      "ينتهي السحور هنا عند الفجر نفسه. وبعض الإمساكيات تذكر الإمساك قبله ببضع دقائق احتياطًا.",
      "«—» يعني أن هذا الوقت لا يقع في هذا المكان في ذلك اليوم.",
    ],
    teaser: "رمضان {year}: إمساكية مدينتك",
    methods: {
      MWL: "رابطة العالم الإسلامي",
      ISNA: "الجمعية الإسلامية لأمريكا الشمالية",
      EGYPT: "الهيئة المصرية العامة للمساحة",
      MAKKAH: "جامعة أم القرى، مكة المكرمة",
      KARACHI: "جامعة العلوم الإسلامية، كراتشي",
      TEHRAN: "معهد الجيوفيزياء، جامعة طهران",
      JAFARI: "الشيعة الإثنا عشرية (الجعفري)",
      FRANCE: "اتحاد المنظمات الإسلامية في فرنسا (١٢°)",
      RUSSIA: "الإدارة الدينية لمسلمي روسيا",
      MALAYSIA: "جاكيم، ماليزيا",
      SINGAPORE: "مجلس الشؤون الإسلامية، سنغافورة",
    },
  },
};

/** "{year}" / "{place}" einsetzen. */
export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => values[k] ?? m);
}
