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
 * `soon` (Startseite) und `crescent` (Hilal-Karte).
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
};

/** "{year}" / "{place}" einsetzen. */
export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => values[k] ?? m);
}
