import type { Locale } from "~/lib/i18n";
import type { MethodId } from "~/lib/ramadan";
import type { Visibility, YallopClass } from "~/lib/crescent";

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
 * muttersprachlichen Proofread (wie lib/app-copy.ts) — das gilt auch fuer
 * `soon` (Startseite) und `crescent` (Hilal-Karte). Polnisch und Türkisch:
 * Begriffe wie in der App, ebenfalls noch ohne muttersprachliche Prüfung.
 *
 * Hilal-Karte: immer "Vorhersage", nie "Sichtung"; der Monatsbeginn folgt
 * der tatsaechlichen Sichtung bzw. der Behoerde, Umm al-Qura kann abweichen.
 */

/** Pluralformen nach Intl.PluralRules; `other` ist Pflicht. */
export type Plural = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

export type RamadanCopy = {
  metaTitle: string;
  metaDescription: string;
  /** "{year}" = Hijri-Jahr */
  eyebrow: string;
  title: [string, string];
  lead: string;
  hijriSuffix: string;
  /** Lichterbogen im Kopf: Name der Navigation (Screenreader). */
  daysLabel: string;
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
  /** Startseite: Ramadan kommt / Ramadan Mubarak / Eid. "{n}", "{date}", "{day}", "{days}". */
  soon: {
    tomorrow: string;
    daysUntil: Plural;
    sighting: string;
    start: string;
    link: string;
    mubarak: string;
    dayOf: string;
    todayLink: string;
    eid: string;
  };
  /** Hilal-Karte auf /ramadan. */
  crescent: {
    eyebrow: string;
    title: string;
    lead: string;
    evening: string;
    conjunction: string;
    legend: Record<Visibility, string>;
    computing: string;
    mapLabel: string;
    mapHint: string;
    pickedPlace: string;
    compass: { n: string; s: string; e: string; w: string };
    timesIn: string;
    rows: {
      sunset: string;
      moonset: string;
      lag: string;
      best: string;
      age: string;
      altitude: string;
      elongation: string;
      width: string;
      odeh: string;
      yallop: string;
    };
    setsFirst: string;
    beforeConjunction: string;
    noSunset: string;
    yallopClasses: Record<YallopClass, string>;
    units: { h: string; min: string };
    notes: string[];
    credit: string;
  };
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
    daysLabel: "The days of Ramadan",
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
    soon: {
      tomorrow: "begins tomorrow",
      daysUntil: { one: "in {n} day", other: "in {n} days" },
      sighting: "The crescent is sought on the evening of {date} (29 Sha'ban)",
      start: "First fast by calculation (Umm al-Qura): {date}",
      link: "Where can the crescent be seen? Map and timetable",
      mubarak: "Ramadan Mubarak",
      dayOf: "Day {day} of {days}",
      todayLink: "Suhur and iftar for your city",
      eid: "Eid Mubarak",
    },
    crescent: {
      eyebrow: "Crescent map",
      title: "Where can the new crescent be seen?",
      lead: "A prediction for the evening after sunset, everywhere between 60° south and 66° north: from the positions of the sun and the moon, rated with Odeh's criterion. Calculated in your browser.",
      evening: "Evening",
      conjunction: "New moon (conjunction): {date}, {time} UTC",
      legend: {
        "naked-eye": "Easily visible to the naked eye",
        "optics-maybe-naked": "With binoculars; naked eye possible in perfect conditions",
        optics: "Only with binoculars or a telescope",
        "not-visible": "Not visible, even with optical aid",
        impossible: "Moon sets before the sun, or the new moon is after sunset",
      },
      computing: "Calculating…",
      mapLabel: "World map of the predicted crescent visibility on the evening of {date}",
      mapHint: "Tap the map for the result at any place.",
      pickedPlace: "Selected point",
      compass: { n: "N", s: "S", e: "E", w: "W" },
      timesIn: "Times in {zone}",
      rows: {
        sunset: "Sunset",
        moonset: "Moonset",
        lag: "Moon stays after sunset",
        best: "Best time to look",
        age: "Age of the moon",
        altitude: "Moon's altitude",
        elongation: "Distance sun–moon",
        width: "Crescent width",
        odeh: "Odeh (2006)",
        yallop: "Yallop (1997)",
      },
      setsFirst: "The moon sets before the sun — no crescent this evening.",
      beforeConjunction: "At sunset the new moon has not happened yet here — no crescent this evening.",
      noSunset: "The sun does not set here on this day.",
      yallopClasses: {
        A: "easily visible",
        B: "visible in perfect conditions",
        C: "may need optical aid to find",
        D: "needs optical aid",
        E: "not visible with a telescope",
        F: "not visible (below the Danjon limit)",
      },
      units: { h: "h", min: "min" },
      notes: [
        "This is a prediction from astronomy, not a sighting. The month begins with the actual sighting of the crescent, or with the decision of the authority you follow.",
        "Calendars that are calculated, such as Umm al-Qura (used in the timetable above), follow their own rule and can differ from this map.",
        "Rated at the best time to look (sunset plus 4/9 of the time the moon stays up), at sea level, under a clear sky. Criteria: M. Sh. Odeh, Experimental Astronomy 18 (2004); B. D. Yallop, NAO Technical Note 69 (1997). Sun and moon: J. Meeus, Astronomical Algorithms.",
      ],
      credit: "Map: Solar System Scope (CC BY 4.0), based on NASA data",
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
    daysLabel: "Die Tage des Ramadan",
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
    soon: {
      tomorrow: "beginnt morgen",
      daysUntil: { one: "in {n} Tag", other: "in {n} Tagen" },
      sighting: "Hilal-Sichtung: {date}, am Abend (29. Scha'ban)",
      start: "Erster Fastentag laut Berechnung (Umm al-Qura): {date}",
      link: "Wo ist der Hilal zu sehen? Karte und Zeitplan",
      mubarak: "Ramadan Mubarak",
      dayOf: "Tag {day} von {days}",
      todayLink: "Suhur und Iftar für deine Stadt",
      eid: "Eid Mubarak",
    },
    crescent: {
      eyebrow: "Hilal-Karte",
      title: "Wo ist die neue Mondsichel zu sehen?",
      lead: "Eine Vorhersage für den Abend nach Sonnenuntergang, überall zwischen 60° Süd und 66° Nord: aus den Positionen von Sonne und Mond, bewertet nach dem Kriterium von Odeh. In deinem Browser berechnet.",
      evening: "Abend",
      conjunction: "Neumond (Konjunktion): {date}, {time} UTC",
      legend: {
        "naked-eye": "Mit bloßem Auge gut sichtbar",
        "optics-maybe-naked": "Mit Fernglas; bei perfekten Bedingungen auch mit bloßem Auge",
        optics: "Nur mit Fernglas oder Teleskop",
        "not-visible": "Nicht sichtbar, auch nicht mit Optik",
        impossible: "Mond geht vor der Sonne unter, oder Neumond erst nach Sonnenuntergang",
      },
      computing: "Wird berechnet…",
      mapLabel: "Weltkarte der vorhergesagten Sichtbarkeit des Hilal, {date}, am Abend",
      mapHint: "Tippe auf die Karte für das Ergebnis an einem beliebigen Ort.",
      pickedPlace: "Gewählter Punkt",
      compass: { n: "N", s: "S", e: "O", w: "W" },
      timesIn: "Zeiten in {zone}",
      rows: {
        sunset: "Sonnenuntergang",
        moonset: "Monduntergang",
        lag: "Mond nach Sonnenuntergang noch",
        best: "Beste Zeit zum Schauen",
        age: "Alter des Mondes",
        altitude: "Höhe des Mondes",
        elongation: "Abstand Sonne–Mond",
        width: "Breite der Sichel",
        odeh: "Odeh (2006)",
        yallop: "Yallop (1997)",
      },
      setsFirst: "Der Mond geht vor der Sonne unter — an diesem Abend keine Sichel.",
      beforeConjunction: "Bei Sonnenuntergang ist hier noch kein Neumond — an diesem Abend keine Sichel.",
      noSunset: "Die Sonne geht hier an diesem Tag nicht unter.",
      yallopClasses: {
        A: "gut sichtbar",
        B: "bei perfekten Bedingungen sichtbar",
        C: "evtl. Optik zum Auffinden nötig",
        D: "Optik nötig",
        E: "mit Teleskop nicht sichtbar",
        F: "nicht sichtbar (unter der Danjon-Grenze)",
      },
      units: { h: "Std.", min: "Min." },
      notes: [
        "Das ist eine astronomische Vorhersage, keine Sichtung. Der Monat beginnt mit der tatsächlichen Sichtung des Hilal oder mit der Entscheidung der Stelle, der du folgst.",
        "Berechnete Kalender wie Umm al-Qura (den der Zeitplan oben nutzt) folgen ihrer eigenen Regel und können von dieser Karte abweichen.",
        "Bewertet zur besten Zeit (Sonnenuntergang plus 4/9 der Zeit, die der Mond noch am Himmel steht), auf Meereshöhe, bei klarem Himmel. Kriterien: M. Sh. Odeh, Experimental Astronomy 18 (2004); B. D. Yallop, NAO Technical Note 69 (1997). Sonne und Mond: J. Meeus, Astronomical Algorithms.",
      ],
      credit: "Karte: Solar System Scope (CC BY 4.0), auf Basis von NASA-Daten",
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
    daysLabel: "أيام رمضان",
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
    soon: {
      tomorrow: "يبدأ غدًا",
      daysUntil: {
        two: "بعد يومين",
        few: "بعد {n} أيام",
        many: "بعد {n} يومًا",
        other: "بعد {n} يوم",
      },
      sighting: "يُتحرّى الهلال مساء {date} (٢٩ شعبان)",
      start: "أول أيام الصيام حسابًا (أم القرى): {date}",
      link: "أين يُرى الهلال؟ الخريطة والإمساكية",
      mubarak: "رمضان مبارك",
      dayOf: "اليوم {day} من {days}",
      todayLink: "السحور والإفطار لمدينتك",
      eid: "عيد مبارك",
    },
    crescent: {
      eyebrow: "خريطة الهلال",
      title: "أين يمكن رؤية الهلال الجديد؟",
      lead: "توقّع لمساء اليوم بعد غروب الشمس، في كل مكان بين خط عرض ٦٠ جنوبًا و٦٦ شمالًا: من موقعي الشمس والقمر، مقيّمًا بمعيار عودة. يُحسب في متصفحك.",
      evening: "المساء",
      conjunction: "المحاق (الاقتران): {date}، الساعة {time} بالتوقيت العالمي",
      legend: {
        "naked-eye": "يُرى بسهولة بالعين المجردة",
        "optics-maybe-naked": "بالمنظار، وقد يُرى بالعين المجردة في ظروف مثالية",
        optics: "بالمنظار أو التلسكوب فقط",
        "not-visible": "لا يُرى حتى بالأجهزة البصرية",
        impossible: "يغرب القمر قبل الشمس، أو يقع الاقتران بعد الغروب",
      },
      computing: "جارٍ الحساب…",
      mapLabel: "خريطة العالم لإمكانية رؤية الهلال المتوقعة مساء {date}",
      mapHint: "انقر على الخريطة لترى النتيجة في أي مكان.",
      pickedPlace: "النقطة المختارة",
      compass: { n: "ش", s: "ج", e: "ق", w: "غ" },
      timesIn: "الأوقات بتوقيت {zone}",
      rows: {
        sunset: "غروب الشمس",
        moonset: "غروب القمر",
        lag: "مكث القمر بعد الغروب",
        best: "أفضل وقت للتحرّي",
        age: "عمر القمر",
        altitude: "ارتفاع القمر",
        elongation: "البعد بين الشمس والقمر",
        width: "عرض الهلال",
        odeh: "عودة (٢٠٠٦)",
        yallop: "يالوب (١٩٩٧)",
      },
      setsFirst: "يغرب القمر قبل الشمس — لا هلال في هذا المساء.",
      beforeConjunction: "عند الغروب لم يقع الاقتران بعدُ هنا — لا هلال في هذا المساء.",
      noSunset: "لا تغرب الشمس هنا في هذا اليوم.",
      yallopClasses: {
        A: "يُرى بسهولة",
        B: "يُرى في ظروف مثالية",
        C: "قد يحتاج إلى أداة بصرية لإيجاده",
        D: "يحتاج إلى أداة بصرية",
        E: "لا يُرى بالتلسكوب",
        F: "لا يُرى (دون حدّ دانجون)",
      },
      units: { h: "ساعة", min: "دقيقة" },
      notes: [
        "هذا توقّع فلكي وليس رؤية. يبدأ الشهر برؤية الهلال فعلًا، أو بقرار الجهة التي تتبعها.",
        "التقاويم المحسوبة مثل أم القرى (وهو ما تستخدمه الإمساكية أعلاه) تتبع قاعدتها الخاصة، وقد تختلف عن هذه الخريطة.",
        "التقييم في أفضل وقت للتحرّي (الغروب مضافًا إليه ٤/٩ من مدة مكث القمر)، عند مستوى سطح البحر، في سماء صافية. المعايير: محمد شوكت عودة، Experimental Astronomy 18 (2004)؛ ب. د. يالوب، NAO Technical Note 69 (1997). الشمس والقمر: ج. ميوس، Astronomical Algorithms.",
      ],
      credit: "الخريطة: Solar System Scope (CC BY 4.0)، بالاستناد إلى بيانات ناسا",
    },
  },
  pl: {
    metaTitle: "Ramadan {year} – godziny suhuru i iftaru w twoim mieście · Athar",
    metaDescription:
      "Imsakijja na ramadan {year}: sprawdź, o której kończy się suhur i kiedy możesz przerwać post w swoim mieście w każdym dniu miesiąca. Przeglądarka obliczy godziny. Rozkład możesz wydrukować lub zasubskrybować w kalendarzu.",
    eyebrow: "Ramadan {year}",
    title: ["Ramadan {year}", "Godziny postu w twoim mieście"],
    lead: "Sprawdź, o której kończy się suhur i kiedy możesz przerwać post w każdym dniu miesiąca. Wybierz miasto, a przeglądarka obliczy godziny. Rozkład możesz wydrukować lub dodać do kalendarza.",
    hijriSuffix: "r. hidżry",
    daysLabel: "Dni ramadanu",
    place: {
      search: "Miasto",
      placeholder: "Wpisz nazwę miasta, np. Kraków",
      searching: "Szukam…",
      none: "Nie znaleziono miasta.",
      failed: "Wyszukiwarka miast jest teraz niedostępna. Użyj swojej lokalizacji albo spróbuj ponownie.",
      useLocation: "Użyj mojej lokalizacji",
      locating: "Ustalam lokalizację…",
      denied: "Lokalizacja jest niedostępna. Wyszukaj swoje miasto.",
      myLocation: "Moja lokalizacja",
      privacy: "Wyszukiwarka wysyła do api.openathar.org tylko to, co wpiszesz. Twoja lokalizacja zostaje w przeglądarce.",
      source: "Dane miast: GeoNames (CC BY 4.0)",
    },
    method: "Metoda obliczeń",
    sighting: { label: "Początek miesiąca", earlier: "Dzień wcześniej", calculated: "Według obliczeń", later: "Dzień później" },
    facts: { start: "1 ramadanu", eid: "Id al-Fitr", days: "Liczba dni" },
    table: {
      caption: "Ramadan {year} – {place}",
      day: "Dzień",
      date: "Data",
      suhur: "Koniec suhuru (Fadżr)",
      iftar: "Iftar (Maghrib)",
      isha: "Isza",
      today: "Dziś",
      none: "—",
    },
    subscribe: {
      title: "W twoim kalendarzu",
      button: "Subskrybuj w kalendarzu",
      file: "Adres kalendarza (.ics)",
      hint: "Dwa krótkie wpisy dziennie: koniec suhuru i iftar. Twój kalendarz pobiera je z api.openathar.org; adres zawiera miejsce zaokrąglone do około jednego kilometra.",
    },
    print: "Drukuj",
    notes: [
      "Daty są obliczone (kalendarz Umm al-Kura). Tam, gdzie o początku miesiąca decyduje miejscowa obserwacja półksiężyca, ramadan może zacząć się dzień wcześniej lub później – możesz to ustawić powyżej.",
      "Suhur kończy się tutaj dokładnie z nadejściem fadżru. Niektóre rozkłady podają dla ostrożności imsak kilka minut wcześniej.",
      "„—” oznacza, że w tym miejscu tego dnia dana pora nie występuje.",
    ],
    teaser: "Ramadan {year}: godziny postu w twoim mieście",
    methods: {
      MWL: "Muzułmańska Liga Świata",
      ISNA: "Islamskie Stowarzyszenie Ameryki Północnej",
      EGYPT: "Egipski Generalny Urząd Pomiarów",
      MAKKAH: "Uniwersytet Umm al-Kura, Mekka",
      KARACHI: "Uniwersytet Nauk Islamskich, Karaczi",
      TEHRAN: "Instytut Geofizyki, Uniwersytet Teherański",
      JAFARI: "Szyizm dwunastu imamów (szkoła dżafarycka)",
      FRANCE: "UOIF, Francja (12°)",
      RUSSIA: "Duchowy Zarząd Muzułmanów Rosji",
      MALAYSIA: "JAKIM, Malezja",
      SINGAPORE: "MUIS, Singapur",
    },
    soon: {
      tomorrow: "zaczyna się jutro",
      daysUntil: { one: "za {n} dzień", other: "za {n} dni" },
      sighting: "Wypatrywanie półksiężyca: {date}, wieczorem (29 szabana)",
      start: "Pierwszy dzień postu według obliczeń (Umm al-Kura): {date}",
      link: "Gdzie będzie widać półksiężyc? Mapa i godziny postu",
      mubarak: "Ramadan Mubarak",
      dayOf: "Dzień {day} z {days}",
      todayLink: "Suhur i iftar w twoim mieście",
      eid: "Eid Mubarak",
    },
    crescent: {
      eyebrow: "Mapa półksiężyca",
      title: "Gdzie będzie widać nowy półksiężyc?",
      lead: "Prognoza na wieczór, po zachodzie słońca, dla każdego miejsca między 60° szerokości południowej a 66° północnej: na podstawie położenia słońca i księżyca, oceniona według kryterium Odeha. Obliczana w twojej przeglądarce.",
      evening: "Wieczór",
      conjunction: "Nów (koniunkcja): {date}, {time} UTC",
      legend: {
        "naked-eye": "Dobrze widoczny gołym okiem",
        "optics-maybe-naked": "Przez lornetkę; w idealnych warunkach także gołym okiem",
        optics: "Tylko przez lornetkę lub teleskop",
        "not-visible": "Niewidoczny, nawet przez przyrządy optyczne",
        impossible: "Księżyc zachodzi przed słońcem albo nów wypada po zachodzie słońca",
      },
      computing: "Obliczam…",
      mapLabel: "Mapa świata z przewidywaną widocznością półksiężyca: {date}, wieczorem",
      mapHint: "Dotknij mapy, aby zobaczyć wynik dla dowolnego miejsca.",
      pickedPlace: "Wybrany punkt",
      compass: { n: "N", s: "S", e: "E", w: "W" },
      timesIn: "Strefa czasowa: {zone}",
      rows: {
        sunset: "Zachód słońca",
        moonset: "Zachód księżyca",
        lag: "Księżyc na niebie po zachodzie słońca",
        best: "Najlepsza pora na obserwację",
        age: "Wiek księżyca",
        altitude: "Wysokość księżyca",
        elongation: "Odległość słońce–księżyc",
        width: "Szerokość półksiężyca",
        odeh: "Odeh (2006)",
        yallop: "Yallop (1997)",
      },
      setsFirst: "Księżyc zachodzi przed słońcem – tego wieczoru półksiężyca nie będzie.",
      beforeConjunction: "O zachodzie słońca jest tu jeszcze przed nowiem – tego wieczoru półksiężyca nie będzie.",
      noSunset: "Tego dnia słońce tu nie zachodzi.",
      yallopClasses: {
        A: "dobrze widoczny",
        B: "widoczny w idealnych warunkach",
        C: "do odnalezienia może być potrzebny przyrząd optyczny",
        D: "potrzebny przyrząd optyczny",
        E: "niewidoczny przez teleskop",
        F: "niewidoczny (poniżej granicy Danjona)",
      },
      units: { h: "godz.", min: "min" },
      notes: [
        "To prognoza astronomiczna, a nie obserwacja. Miesiąc zaczyna się wtedy, gdy półksiężyc naprawdę zostanie zobaczony, albo zgodnie z decyzją instytucji, której się trzymasz.",
        "Kalendarze obliczane, takie jak Umm al-Kura (korzysta z niego rozkład powyżej), mają własną regułę i mogą się różnić od tej mapy.",
        "Ocena dla najlepszej pory na obserwację (zachód słońca plus 4/9 czasu, przez który księżyc jest jeszcze na niebie), na poziomie morza, przy czystym niebie. Kryteria: M. Sh. Odeh, Experimental Astronomy 18 (2004); B. D. Yallop, NAO Technical Note 69 (1997). Słońce i księżyc: J. Meeus, Astronomical Algorithms.",
      ],
      credit: "Mapa: Solar System Scope (CC BY 4.0), na podstawie danych NASA",
    },
  },
  tr: {
    metaTitle: "Ramazan {year} imsakiyesi — şehrin için imsak ve iftar vakitleri · Athar",
    metaDescription:
      "Ramazan {year} imsakiyesi: ayın her günü için şehrinin imsak ve iftar vakitleri. Tarayıcında hesaplanır, yazdırılabilir, takvimden abone olunabilir.",
    eyebrow: "Ramazan {year}",
    title: ["Ramazan {year}", "Şehrinin imsakiyesi"],
    lead: "Ayın her günü için sahurun bittiği ve orucun açıldığı vakit. Tarayıcında hesaplanır — şehrini seç, yazdır ya da takvimine ekle.",
    hijriSuffix: "(hicri)",
    daysLabel: "Ramazan günleri",
    place: {
      search: "Şehir",
      placeholder: "Şehir ara, örneğin Konya",
      searching: "Aranıyor…",
      none: "Şehir bulunamadı.",
      failed: "Şehir araması şu anda kullanılamıyor. Konumunu kullan ya da yeniden dene.",
      useLocation: "Konumumu kullan",
      locating: "Konum belirleniyor…",
      denied: "Konum alınamıyor. Bunun yerine şehrini ara.",
      myLocation: "Konumum",
      privacy: "Arama, api.openathar.org adresine yalnızca yazdığın metni gönderir. Konumun tarayıcında kalır.",
      source: "Şehir verileri: GeoNames (CC BY 4.0)",
    },
    method: "Hesaplama yöntemi",
    sighting: { label: "Ayın başlangıcı", earlier: "Bir gün önce", calculated: "Hesaplandığı gibi", later: "Bir gün sonra" },
    facts: { start: "1 Ramazan", eid: "Ramazan Bayramı", days: "Gün sayısı" },
    table: {
      caption: "Ramazan {year} — {place}",
      day: "Gün",
      date: "Tarih",
      suhur: "İmsak (sahurun sonu)",
      iftar: "İftar (Akşam)",
      isha: "Yatsı",
      today: "Bugün",
      none: "—",
    },
    subscribe: {
      title: "Takviminde",
      button: "Takviminden abone ol",
      file: "Takvim adresi (.ics)",
      hint: "Günde iki kısa kayıt: imsak ve iftar. Takvim uygulaman bunları api.openathar.org adresinden alır; adreste, yaklaşık bir kilometreye yuvarlanmış yer bilgisi bulunur.",
    },
    print: "Yazdır",
    notes: [
      "Tarihler hesapla belirlenmiştir (Ümmü’l-Kurâ takvimi). Ayın, hilalin o bölgede görülmesiyle başladığı yerlerde Ramazan bir gün önce ya da sonra başlayabilir — bunu yukarıdan ayarlayabilirsin.",
      "Buradaki imsak, sabah namazı vaktinin girdiği andır; sahur o anda biter. Bazı imsakiyeler ihtiyat olarak imsakı birkaç dakika öne alır.",
      "“—” işareti, o vaktin o gün bu yerde oluşmadığını gösterir.",
    ],
    teaser: "Ramazan {year}: şehrinin imsakiyesi",
    methods: {
      MWL: "Dünya Müslüman Birliği",
      ISNA: "Kuzey Amerika İslam Cemiyeti",
      EGYPT: "Mısır Genel Harita Kurumu",
      MAKKAH: "Ümmü’l-Kurâ Üniversitesi, Mekke",
      KARACHI: "İslami Bilimler Üniversitesi, Karaçi",
      TEHRAN: "Tahran Üniversitesi Jeofizik Enstitüsü",
      JAFARI: "Şii İsnâaşeriyye (Caferî)",
      FRANCE: "UOIF, Fransa (12°)",
      RUSSIA: "Rusya Müslümanları Dini İdaresi",
      MALAYSIA: "JAKIM, Malezya",
      SINGAPORE: "MUIS, Singapur",
    },
    soon: {
      tomorrow: "yarın başlıyor",
      daysUntil: { other: "{n} gün sonra" },
      sighting: "Hilal gözlemi: {date} akşamı (29 Şaban)",
      start: "Hesaba göre ilk oruç (Ümmü’l-Kurâ): {date}",
      link: "Hilal nerede görülebilir? Harita ve imsakiye",
      mubarak: "Ramazan Mübarek",
      dayOf: "{day}. gün / {days}",
      todayLink: "Şehrin için imsak ve iftar",
      eid: "Bayramın mübarek olsun",
    },
    crescent: {
      eyebrow: "Hilal haritası",
      title: "Yeni hilal nerede görülebilir?",
      lead: "60° güney ile 66° kuzey enlemleri arasındaki her yer için, gün batımından sonraki akşama ait bir tahmin: güneşin ve ayın konumundan hesaplanır, Odeh ölçütüne göre değerlendirilir. Hesap tarayıcında yapılır.",
      evening: "Akşam",
      conjunction: "Yeni ay (kavuşum): {date}, {time} UTC",
      legend: {
        "naked-eye": "Çıplak gözle rahatça görülür",
        "optics-maybe-naked": "Dürbünle; kusursuz koşullarda çıplak gözle de görülebilir",
        optics: "Yalnızca dürbün ya da teleskopla",
        "not-visible": "Optik aletle bile görülmez",
        impossible: "Ay güneşten önce batar ya da yeni ay gün batımından sonradır",
      },
      computing: "Hesaplanıyor…",
      mapLabel: "{date} akşamı için hilalin tahmini görünürlüğünü gösteren dünya haritası",
      mapHint: "Herhangi bir yerin sonucunu görmek için haritaya dokun.",
      pickedPlace: "Seçilen nokta",
      compass: { n: "K", s: "G", e: "D", w: "B" },
      timesIn: "Saat dilimi: {zone}",
      rows: {
        sunset: "Gün batımı",
        moonset: "Ayın batışı",
        lag: "Gün batımından sonra ayın gökte kalışı",
        best: "Bakmak için en iyi zaman",
        age: "Ayın yaşı",
        altitude: "Ayın yüksekliği",
        elongation: "Güneş–ay açıklığı",
        width: "Hilalin genişliği",
        odeh: "Odeh (2006)",
        yallop: "Yallop (1997)",
      },
      setsFirst: "Ay güneşten önce batıyor — bu akşam hilal yok.",
      beforeConjunction: "Burada gün batımında yeni ay henüz gerçekleşmemiş oluyor — bu akşam hilal yok.",
      noSunset: "Bu gün burada güneş batmıyor.",
      yallopClasses: {
        A: "rahatça görülür",
        B: "kusursuz koşullarda görülür",
        C: "bulmak için optik alet gerekebilir",
        D: "optik alet gerekir",
        E: "teleskopla görülmez",
        F: "görülmez (Danjon sınırının altında)",
      },
      units: { h: "sa", min: "dk" },
      notes: [
        "Bu bir astronomi tahmini, hilalin görülmesi değil. Ay, hilalin gerçekten görülmesiyle ya da uyduğun kurumun kararıyla başlar.",
        "Yukarıdaki imsakiyenin kullandığı Ümmü’l-Kurâ gibi hesaba dayalı takvimler kendi kuralını izler ve bu haritadan farklı olabilir.",
        "Değerlendirme, bakmak için en iyi zamana (gün batımı artı ayın gökte kaldığı sürenin 4/9’u), deniz seviyesine ve açık havaya göredir. Ölçütler: M. Sh. Odeh, Experimental Astronomy 18 (2004); B. D. Yallop, NAO Technical Note 69 (1997). Güneş ve ay: J. Meeus, Astronomical Algorithms.",
      ],
      credit: "Harita: Solar System Scope (CC BY 4.0), NASA verilerine dayanır",
    },
  },
};

/** "{year}" / "{place}" einsetzen. */
export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => values[k] ?? m);
}
