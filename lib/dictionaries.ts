import type { Locale } from "./i18n";

export type Dict = {
  meta: { title: string; description: string };
  ayah: { text: string; ref: string };
  hero: { name: string; meaning: string; cta: string; ctaSecondary: string };
  map: {
    useLocation: string;
    locating: string;
    denied: string;
    myLocation: string;
    next: string;
    source: string;
    live: string;
    offline: string;
    names: Record<"fajr" | "dhuhr" | "asr" | "maghrib" | "isha", string>;
  };
  cosmos: {
    label: string;
    heading: string;
    intro: string;
    tabs: { earth: string; moon: string; map: string };
    moonView: {
      phase: string;
      illumination: string;
      age: string;
      nextNew: string;
      nextFull: string;
      hint: string;
      days: string;
    };
  };
  status: { badge: string; text: string };
  what: { heading: string; items: { title: string; body: string }[] };
  promise: { heading: string; items: string[] };
  legacy: { label: string; heading: string; body: string[] };
  dates: { label: string; heading: string; intro: string; hijriYear: string; today: string };
  sky: {
    label: string;
    heading: string;
    intro: string;
    moon: string;
    illuminated: string;
    nextFull: string;
    nextNew: string;
    days: string;
  };
  earth: {
    pickHint: string;
    currentLocation: string;
    timesFor: string;
    names: Record<"fajr" | "dhuhr" | "asr" | "maghrib" | "isha", string>;
    dayNight: string;
    moonPhase: string;
    phaseNames: Record<
      "new" | "waxing-crescent" | "first-quarter" | "waxing-gibbous" | "full" | "waning-gibbous" | "last-quarter" | "waning-crescent",
      string
    >;
    source: string;
  };
  signs: {
    heading: string;
    intro: string;
    revealed: string;
    observed: string;
    draft: string;
    next: string;
  };
  campaign: {
    label: string;
    heading: string;
    body: string[];
    closing: string;
    cta: string;
    meta: string[];
  };
  roadmap: { heading: string; phases: { title: string; body: string; state: string }[] };
  theme: { light: string; dark: string };
  nav: { language: string; developers: string };
  footer: { madeAs: string; source: string; imprint: string };
  /**
   * Nur die lokalisierte Huelle des Developer-Portals. Die Referenz selbst
   * ist bewusst englisch und steht in lib/api-reference.ts bzw. der Seite.
   */
  devs: {
    meta: { title: string; description: string };
    backHome: string;
  };
};

export const dictionaries: Record<Locale, Dict> = {
  en: {
    meta: {
      title: "Athar — free, ad-free Islamic platform",
      description:
        "Prayer times, Qibla, Quran and Adhkar. 100% free, no ads, no tracking. Open source, built as Sadaqah Jariyah.",
    },
    ayah: {
      text: "And We record what they have put forth and what they left behind (their athar).",
      ref: "Surah Ya-Sin 36:12",
    },
    hero: {
      name: "Athar",
      meaning: "the trace · the footprint · the lasting legacy",
      cta: "Find your Athar",
      ctaSecondary: "Read the architecture",
    },
    map: {
      useLocation: "Use my location",
      locating: "Locating…",
      denied: "Location unavailable — please pick a city.",
      myLocation: "My location",
      next: "Next",
      source: "Source: athan-core",
      live: "live",
      offline: "last known values",
      names: { fajr: "Fajr", dhuhr: "Dhuhr", asr: "Asr", maghrib: "Maghrib", isha: "Isha" },
    },
    cosmos: {
      label: "sun & moon",
      heading: "Two lights, one clock",
      intro:
        "Prayer times are written by the sun's position, the months by the moon's phases — two lights that kept time long before us. Turn the globe, zoom in, and watch the moon trace its orbit.",
      tabs: { earth: "Earth", moon: "Moon", map: "Map" },
      moonView: {
        phase: "Phase",
        illumination: "Illuminated",
        age: "Moon age",
        nextNew: "until new moon",
        nextFull: "until full moon",
        hint: "The lit shape matches tonight's real phase — drag to turn, scroll to zoom.",
        days: "days",
      },
    },
    status: {
      badge: "Pre-Alpha",
      text: "We build in the open. The calculation core is published, the public API is live, the mobile app is next.",
    },
    what: {
      heading: "What we are building",
      items: [
        { title: "Precise prayer times", body: "Astronomical offline calculation (MWL, ISNA, Umm Al-Qura and more) after a single location lookup. No connection required afterwards." },
        { title: "Qibla compass", body: "Device sensors plus offline calculation — works without network." },
        { title: "Quran & Adhkar", body: "Offline Mushaf in multiple languages and fonts, Hisn Al-Muslim, Ruqyah and daily Adhkar." },
        { title: "Tracking without surveillance", body: "Khatma goals, digital Tasbeeh and a Ramadan dashboard — your data stays yours." },
        { title: "Public API", body: "A free, rate-limited API for prayer times, Qibla, the Hijri calendar, the moon and city lookup — for other developers to build on." },
      ],
    },
    promise: {
      heading: "Our promise",
      items: [
        "No ads — ever.",
        "No tracking, no selling of data, no third-party analytics.",
        "No paywalls, no premium tier, no subscriptions.",
        "Fully open source, auditable by anyone.",
      ],
    },
    earth: {
      pickHint: "Click anywhere on the earth to see prayer times there.",
      currentLocation: "Current location:",
      timesFor: "Prayer times for",
      names: { fajr: "Fajr", dhuhr: "Dhuhr", asr: "Asr", maghrib: "Maghrib", isha: "Isha" },
      dayNight: "Day/night computed from solar position",
      moonPhase: "Moon",
      phaseNames: {
        "new": "New Moon",
        "waxing-crescent": "Waxing Crescent",
        "first-quarter": "First Quarter",
        "waxing-gibbous": "Waxing Gibbous",
        "full": "Full Moon",
        "waning-gibbous": "Waning Gibbous",
        "last-quarter": "Last Quarter",
        "waning-crescent": "Waning Crescent"
      },
      source: "source",
    },
    signs: {
      heading: "The Written Book and the Witnessed Book",
      intro:
        "Islamic tradition calls the Qur'an 'the inscribed Book' and the universe 'the witnessed Book' — one truth, two books. In Arabic, the word ayah means both 'verse' and 'sign'; neither book is offered to prove the other.",
      revealed: "Revelation",
      observed: "Observation",
      draft: "drafted with {model}, running locally · editorially reviewed",
      next: "Another sign",
    },
    dates: {
      label: "the islamic calendar",
      heading: "What's coming",
      intro: "Computed locally from today's date — not a fixed list, always the next real occurrence.",
      hijriYear: "AH",
      today: "Today",
    },
    sky: {
      label: "today in the sky",
      heading: "The sky tonight",
      intro: "Computed locally from today's date — the moon's real phase and the next events.",
      moon: "Moon",
      illuminated: "illuminated",
      nextFull: "Next full moon",
      nextNew: "Next new moon",
      days: "days",
    },
    legacy: {
      label: "the question behind it",
      heading: "Code outlives its authors",
      body: [
        "Software written in the nineties still runs today. Its authors are long gone, their names appear nowhere — the code keeps working.",
        "This platform is built on the same question: what of it still runs when no one tends it?",
      ],
    },
    campaign: {
      label: "my athar",
      heading: "My Athar",
      meta: ["commit  athar", "author  ahmad al zoubi", "date    2026 —"],
      body: [
        "I build this platform so that it remains: free, without ads, without tracking.",
        "And as long as someone uses it to pray, the reward continues.",
        "My athar is to inspire. Yours might be a line of code, or a tree, or a mark on the heart of a child who saw how you lived.",
      ],
      closing: "Find your Athar.",
      cta: "Follow the project",
    },
    roadmap: {
      heading: "Roadmap",
      phases: [
        { title: "Web tools", body: "Prayer times (live, location-aware), Qibla compass and Hijri calendar — running in your browser now.", state: "Live" },
        { title: "Calculation core", body: "A single shared library for prayer times, Qibla and Hijri conversion — published to Maven Central. The web computes locally via a TypeScript port kept in sync by reference tests; the public API consumes the library directly.", state: "Live" },
        { title: "Public API", body: "Free and rate-limited. Live at api.openathar.org with 21 endpoints — prayer times (day, range, batch, next prayer, calendar feed), a Ramadan timetable (also as a calendar feed), Qur'an text and translations, Qibla, Hijri calendar, observances, moon and city lookup, cacheable where the answer cannot change. Free self-serve API keys and a developer portal with a live playground are live too. Adhkar content is still to come.", state: "Live" },
        { title: "Mobile apps", body: "Android and iOS — offline-first, reliable Adhan notifications, widgets and Live Activities. The first version is built; store releases are next.", state: "In progress" },
        { title: "AI Quran explanation", body: "AI that explains the Quran from science and connects it with text, video and images that never existed before.", state: "Vision" },
      ],
    },
    theme: { light: "Switch to light", dark: "Switch to dark" },
    nav: { language: "Language", developers: "API" },
    footer: {
      madeAs: "Built as Sadaqah Jariyah.",
      source: "Source code",
      imprint: "Legal notice",
    },
    devs: {
      meta: {
        title: "Athar API — free prayer times, Qibla, Hijri calendar and moon for developers",
        description:
          "A free, rate-limited REST API for prayer times (day, range, batch, calendar feed), Qibla, the Hijri calendar, Islamic observances, moon phase and city lookup. No account, no email, self-serve API keys for a higher rate limit.",
      },
      backHome: "← Back to Athar",
    },
  },
  de: {
    meta: {
      title: "Athar — kostenlose, werbefreie islamische Plattform",
      description:
        "Gebetszeiten, Qibla, Quran und Adhkar. 100% kostenlos, keine Werbung, kein Tracking. Open Source, als Sadaqah Jariyah gebaut.",
    },
    ayah: {
      text: "Und Wir schreiben auf, was sie vorausgeschickt haben und ihre Spuren (Atharahum).",
      ref: "Surah Ya-Sin 36:12",
    },
    hero: {
      name: "Athar",
      meaning: "die Spur · der Fußabdruck · das bleibende Vermächtnis",
      cta: "Finde dein Athar",
      ctaSecondary: "Architektur lesen",
    },
    map: {
      useLocation: "Standort verwenden",
      locating: "Ort wird bestimmt…",
      denied: "Standort nicht verfügbar — bitte Stadt wählen.",
      myLocation: "Mein Standort",
      next: "Nächstes",
      source: "Quelle: athan-core",
      live: "live",
      offline: "zuletzt bekannte Werte",
      names: { fajr: "Fadschr", dhuhr: "Dhuhr", asr: "Asr", maghrib: "Maghrib", isha: "Ischa" },
    },
    cosmos: {
      label: "sonne & mond",
      heading: "Zwei Lichter, eine Uhr",
      intro:
        "Die Gebetszeiten schreibt die Sonnenposition, die Monate der Mond — zwei Lichter, die schon lange vor uns die Zeit halten. Dreh den Globus, zoom hinein und sieh dem Mond auf seiner Bahn zu.",
      tabs: { earth: "Erde", moon: "Mond", map: "Karte" },
      moonView: {
        phase: "Phase",
        illumination: "Beleuchtet",
        age: "Mondalter",
        nextNew: "bis zum Neumond",
        nextFull: "bis zum Vollmond",
        hint: "Die Lichtgestalt entspricht der echten Phase am heutigen Himmel — ziehen zum Drehen, scrollen zum Zoomen.",
        days: "Tage",
      },
    },
    status: {
      badge: "Pre-Alpha",
      text: "Wir bauen öffentlich. Der Berechnungs-Kern ist veröffentlicht, die öffentliche API ist live, die Mobile-App folgt.",
    },
    what: {
      heading: "Was entsteht",
      items: [
        { title: "Präzise Gebetszeiten", body: "Astronomische Offline-Berechnung (MWL, ISNA, Umm Al-Qura u.a.) nach einmaligem Standortabruf. Danach ohne Verbindung nutzbar." },
        { title: "Qibla-Kompass", body: "Gerätesensoren plus Offline-Berechnung — funktioniert ohne Netz." },
        { title: "Quran & Adhkar", body: "Offline-Mushaf in mehreren Sprachen und Schriftarten, Hisn Al-Muslim, Ruqyah und tägliche Adhkar." },
        { title: "Begleitung ohne Überwachung", body: "Khatma-Ziele, digitales Tasbeeh und Ramadan-Dashboard — deine Daten bleiben deine." },
        { title: "Öffentliche API", body: "Eine kostenlose, rate-limitierte API für Gebetszeiten, Qibla, Hijri-Kalender, Mond und Städtesuche — als Grundlage für andere Entwickler." },
      ],
    },
    promise: {
      heading: "Unser Versprechen",
      items: [
        "Keine Werbung — niemals.",
        "Kein Tracking, kein Datenverkauf, keine fremden Analyse-Dienste.",
        "Keine Paywall, kein Premium, keine Abos.",
        "Vollständig Open Source und für jeden überprüfbar.",
      ],
    },
    earth: {
      pickHint: "Klicke einen Punkt auf der Erde an, um die Gebetszeiten dort zu sehen.",
      currentLocation: "Aktueller Standort:",
      timesFor: "Gebetszeiten für",
      names: { fajr: "Fadschr", dhuhr: "Dhuhr", asr: "Asr", maghrib: "Maghrib", isha: "Ischa" },
      dayNight: "Tag/Nacht aus dem Sonnenstand berechnet",
      moonPhase: "Mond",
      phaseNames: {
        "new": "Neumond",
        "waxing-crescent": "Zunehmende Sichel",
        "first-quarter": "Erstes Viertel",
        "waxing-gibbous": "Zunehmender Mond",
        "full": "Vollmond",
        "waning-gibbous": "Abnehmender Mond",
        "last-quarter": "Letztes Viertel",
        "waning-crescent": "Abnehmende Sichel"
      },
      source: "Quelle",
    },
    signs: {
      heading: "Das geschriebene Buch und das sichtbare Buch",
      intro:
        "Die islamische Tradition nennt den Koran „das geschriebene Buch“ und die Schöpfung „das sichtbare Buch“ — eine Wahrheit, zwei Bücher. Im Arabischen meint das Wort Aya zugleich „Vers“ und „Zeichen“; keines der beiden Bücher soll das andere beweisen.",
      revealed: "Offenbarung",
      observed: "Beobachtung",
      draft: "Entwurf mit {model}, lokal erzeugt · redaktionell geprüft",
      next: "Ein weiteres Zeichen",
    },
    dates: {
      label: "der islamische Kalender",
      heading: "Was ansteht",
      intro: "Lokal aus dem heutigen Datum berechnet — keine feste Liste, immer der nächste tatsächliche Termin.",
      hijriYear: "n.H.",
      today: "Heute",
    },
    sky: {
      label: "der Himmel heute",
      heading: "Der Himmel heute Nacht",
      intro: "Lokal aus dem heutigen Datum berechnet — die echte Mondphase und die nächsten Ereignisse.",
      moon: "Mond",
      illuminated: "beleuchtet",
      nextFull: "Nächster Vollmond",
      nextNew: "Nächster Neumond",
      days: "Tage",
    },
    legacy: {
      label: "die Frage dahinter",
      heading: "Code überlebt seine Autoren",
      body: [
        "Software aus den Neunzigern läuft bis heute. Ihre Autoren sind längst weg, ihre Namen stehen nirgends — der Code arbeitet weiter.",
        "Diese Plattform ist mit derselben Frage gebaut: Was davon läuft noch, wenn niemand sie mehr betreut?",
      ],
    },
    campaign: {
      label: "mein Athar",
      heading: "Mein Athar",
      meta: ["commit  athar", "autor   ahmad al zoubi", "datum   2026 —"],
      body: [
        "Ich baue diese Plattform, damit sie bleibt: kostenlos, ohne Werbung, ohne Tracking.",
        "Und solange jemand mit ihr betet, läuft der Lohn weiter.",
        "Mein Athar ist es, zu inspirieren. Deins ist vielleicht eine Zeile Code, oder ein Baum, oder eine Spur im Herzen eines Kindes, das gesehen hat, wie du gelebt hast.",
      ],
      closing: "Finde dein Athar.",
      cta: "Das Projekt verfolgen",
    },
    roadmap: {
      heading: "Roadmap",
      phases: [
        { title: "Web-Werkzeuge", body: "Gebetszeiten (live, standortbezogen), Qibla-Kompass und Hijri-Kalender — laufen jetzt in deinem Browser.", state: "Live" },
        { title: "Berechnungs-Kern", body: "Eine gemeinsame Bibliothek für Gebetszeiten, Qibla und Hijri-Konvertierung — veröffentlicht auf Maven Central. Das Web rechnet lokal über einen TypeScript-Port, der durch Referenztests synchron gehalten wird; die öffentliche API nutzt die Bibliothek direkt.", state: "Live" },
        { title: "Öffentliche API", body: "Kostenlos und rate-limitiert. Live unter api.openathar.org mit 21 Endpunkten — Gebetszeiten (Tag, Zeitraum, Batch, nächstes Gebet, Kalender-Feed), ein Ramadan-Zeitplan (auch als Kalender-Feed), Qurantext und Übersetzungen, Qibla, Hijri-Kalender, islamische Termine, Mond und Städtesuche, dauerhaft cachebar, wo sich die Antwort nicht ändern kann. Kostenlose Self-Service-API-Keys und ein Entwicklerportal mit Live-Playground sind ebenfalls live. Adhkar-Inhalte kommen noch.", state: "Live" },
        { title: "Mobile Apps", body: "Android und iOS — offline-first, zuverlässige Adhan-Benachrichtigungen, Widgets und Live Activities. Die erste Version steht, als Nächstes kommen die Store-Veröffentlichungen.", state: "In Arbeit" },
        { title: "KI-Erklärung des Quran", body: "KI, die den Quran aus der Wissenschaft erklärt und ihn mit Text, Video und Bildern verbindet, die es nie zuvor gab.", state: "Vision" },
      ],
    },
    theme: { light: "Zu hell wechseln", dark: "Zu dunkel wechseln" },
    nav: { language: "Sprache", developers: "API" },
    footer: {
      madeAs: "Gebaut als Sadaqah Jariyah.",
      source: "Quellcode",
      imprint: "Impressum",
    },
    devs: {
      meta: {
        title: "Athar API — kostenlose Gebetszeiten, Qibla, Hijri-Kalender und Mond für Entwickler",
        description:
          "Eine kostenlose, rate-limitierte REST-API für Gebetszeiten (Tag, Zeitraum, Batch, Kalender-Feed), Qibla, Hijri-Kalender, islamische Termine, Mondphase und Städtesuche. Kein Account, keine E-Mail, selbstbedienbare API-Keys für ein höheres Limit.",
      },
      backHome: "← Zurück zu Athar",
    },
  },
  ar: {
    meta: {
      title: "أثر — منصة إسلامية مجانية بلا إعلانات",
      description:
        "مواقيت الصلاة والقبلة والقرآن والأذكار. مجانية بالكامل، بلا إعلانات وبلا تتبّع. مفتوحة المصدر، صدقة جارية.",
    },
    ayah: {
      text: "وَنَكْتُبُ مَا قَدَّمُوا وَآثَارَهُمْ",
      ref: "سورة يس ٣٦:١٢",
    },
    hero: {
      name: "أثر",
      meaning: "الأثر · الخطوة الباقية · الإرث الدائم",
      cta: "اعثر على أثرك",
      ctaSecondary: "اقرأ البنية التقنية",
    },
    map: {
      useLocation: "استخدام موقعي",
      locating: "جارٍ تحديد الموقع…",
      denied: "الموقع غير متاح — الرجاء اختيار مدينة.",
      myLocation: "موقعي",
      next: "القادمة",
      source: "المصدر: athan-core",
      live: "مباشر",
      offline: "آخر قيم معروفة",
      names: { fajr: "الفجر", dhuhr: "الظهر", asr: "العصر", maghrib: "المغرب", isha: "العشاء" },
    },
    cosmos: {
      label: "الشمس والقمر",
      heading: "شمس وقمر، وميقات واحد",
      intro:
        "الشمس تحدد مواقيت الصلاة، والقمر يحدد الشهور — نوران يعدّان الوقت قبل أن نعدّه نحن. أدِر الأرض، وقرّب، وتابع القمر في مداره.",
      tabs: { earth: "الأرض", moon: "القمر", map: "الخريطة" },
      moonView: {
        phase: "الطور",
        illumination: "الجزء المضيء",
        age: "عمر القمر",
        nextNew: "حتى المحاق",
        nextFull: "حتى اكتمال البدر",
        hint: "الشكل المضيء يطابق طور القمر الحقيقي الليلة — اسحب للتدوير، ومرّر للتقريب.",
        days: "يومًا",
      },
    },
    status: {
      badge: "نسخة أولية",
      text: "نبني في العلن. نواة الحساب منشورة، والواجهة البرمجية العامة مباشرة، وتطبيق الجوال هو التالي.",
    },
    what: {
      heading: "ما الذي نبنيه",
      items: [
        { title: "مواقيت صلاة دقيقة", body: "حساب فلكي دون اتصال (رابطة العالم الإسلامي، ISNA، أم القرى وغيرها) بعد تحديد الموقع مرة واحدة." },
        { title: "بوصلة القبلة", body: "حسّاسات الجهاز مع حساب دون اتصال — تعمل بلا إنترنت." },
        { title: "القرآن والأذكار", body: "مصحف دون اتصال بلغات وخطوط متعددة، حصن المسلم، الرقية والأذكار اليومية." },
        { title: "متابعة دون مراقبة", body: "أهداف الختمة، التسبيح الرقمي ولوحة رمضان — بياناتك تبقى لك." },
        { title: "واجهة برمجية عامة", body: "واجهة مجانية لمواقيت الصلاة والقبلة والتقويم الهجري والقمر والبحث عن المدن — أساس يبني عليه المطوّرون." },
      ],
    },
    promise: {
      heading: "وعدنا",
      items: [
        "بلا إعلانات — أبداً.",
        "بلا تتبّع، بلا بيع بيانات، وبلا أدوات تحليل خارجية.",
        "بلا اشتراكات وبلا نسخة مدفوعة.",
        "مفتوحة المصدر بالكامل ويمكن لأي أحد مراجعتها.",
      ],
    },
    earth: {
      pickHint: "انقر على أي نقطة من الأرض لعرض مواقيت الصلاة فيها.",
      currentLocation: "الموقع الحالي:",
      timesFor: "مواقيت الصلاة في",
      names: { fajr: "الفجر", dhuhr: "الظهر", asr: "العصر", maghrib: "المغرب", isha: "العشاء" },
      dayNight: "النهار والليل محسوبان من موضع الشمس",
      moonPhase: "القمر",
      phaseNames: {
        "new": "محاق",
        "waxing-crescent": "هلال متزايد",
        "first-quarter": "التربيع الأول",
        "waxing-gibbous": "أحدب متزايد",
        "full": "بدر",
        "waning-gibbous": "أحدب متناقص",
        "last-quarter": "التربيع الأخير",
        "waning-crescent": "هلال متناقص"
      },
      source: "المصدر",
    },
    signs: {
      heading: "الكتاب المسطور والكتاب المنظور",
      intro:
        "يسمّي التراث الإسلامي القرآنَ «الكتاب المسطور» والكونَ «الكتاب المنظور» — حقيقة واحدة في كتابين. وفي العربية، تحمل كلمة «آية» معنى النصّ والعلامة معًا؛ فلا يدّعي أحد الكتابين إثبات الآخر.",
      revealed: "الوحي",
      observed: "المشاهدة",
      draft: "مسوّدة بنموذج {model} يعمل محلياً · روجعت تحريرياً",
      next: "إشارة أخرى",
    },
    dates: {
      label: "التقويم الإسلامي",
      heading: "ما هو قادم",
      intro: "يُحسب محلياً من تاريخ اليوم — ليست قائمة ثابتة، بل الموعد الفعلي القادم دائماً.",
      hijriYear: "هـ",
      today: "اليوم",
    },
    sky: {
      label: "السماء اليوم",
      heading: "السماء الليلة",
      intro: "يُحسب محلياً من تاريخ اليوم — طور القمر الحقيقي والأحداث القادمة.",
      moon: "القمر",
      illuminated: "مضاء",
      nextFull: "البدر القادم",
      nextNew: "المحاق القادم",
      days: "أيام",
    },
    legacy: {
      label: "السؤال خلف ذلك",
      heading: "الشيفرة تبقى بعد كاتبها",
      body: [
        "برمجيات كُتبت في التسعينات ما زالت تعمل اليوم. كتّابها رحلوا منذ زمن ولا تُذكر أسماؤهم — والشيفرة تواصل عملها.",
        "وهذه المنصة مبنية على السؤال نفسه: ما الذي سيبقى يعمل منها حين لا يرعاها أحد؟",
      ],
    },
    campaign: {
      label: "أثري",
      heading: "أثري",
      meta: ["الإيداع: أثر", "المؤلف: أحمد الزعبي", "التاريخ: ٢٠٢٦"],
      body: [
        "أبني هذه المنصة لتبقى: مجانية، بلا إعلانات، وبلا تتبّع.",
        "وما دام أحدٌ يستعين بها على صلاته، يستمر الأجر.",
        "أثري أن أُلهِم. وأثرك قد يكون سطرًا من الكود، أو شجرة، أو أثرًا في قلب طفل رأى كيف عشت.",
      ],
      closing: "اعثر على أثرك.",
      cta: "تابع المشروع",
    },
    roadmap: {
      heading: "خارطة الطريق",
      phases: [
        { title: "أدوات الويب", body: "مواقيت الصلاة (مباشرة وحسب الموقع)، بوصلة القبلة، والتقويم الهجري — تعمل الآن في متصفحك.", state: "متاح" },
        { title: "نواة الحساب", body: "مكتبة واحدة مشتركة لمواقيت الصلاة والقبلة وتحويل التقويم — منشورة على Maven Central. يحسبها الويب محلياً عبر نسخة TypeScript تُحفظ متزامنة باختبارات مرجعية، وتستهلكها الواجهة البرمجية مباشرة.", state: "متاح" },
        { title: "الواجهة البرمجية العامة", body: "مجانية ومحدودة المعدّل. متاحة على api.openathar.org بإحدى وعشرين نقطة وصول — مواقيت الصلاة (يوم، فترة، دفعة، الصلاة التالية، تقويم قابل للاشتراك)، إمساكية رمضان (وكذلك تقويماً قابلاً للاشتراك)، نص القرآن وترجماته، القبلة، التقويم الهجري، المناسبات، القمر والبحث عن المدن، وتُخزَّن مؤقتاً حيث لا تتغير الإجابة. ومفاتيح API مجانية ذاتية الخدمة وبوابة مطوّرين مع ساحة تجربة حيّة متاحة أيضاً. أما محتوى الأذكار فسيأتي لاحقاً.", state: "متاح" },
        { title: "تطبيقات الجوال", body: "أندرويد وiOS — تعمل دون اتصال، تنبيهات أذان موثوقة، ودجات وأنشطة مباشرة. النسخة الأولى جاهزة، والخطوة التالية النشر في المتاجر.", state: "قيد العمل" },
        { title: "شرح القرآن بالذكاء الاصطناعي", body: "ذكاء اصطناعي يشرح القرآن من العلم ويربطه بنصوص وفيديوهات وصور لم توجد من قبل.", state: "رؤية" },
      ],
    },
    theme: { light: "الوضع الفاتح", dark: "الوضع الداكن" },
    nav: { language: "اللغة", developers: "واجهة API" },
    footer: {
      madeAs: "بُنيت كصدقة جارية.",
      source: "الشيفرة المصدرية",
      imprint: "بيانات الناشر",
    },
    devs: {
      meta: {
        title: "واجهة أثر البرمجية — مواقيت صلاة وقبلة وتقويم هجري وقمر مجاني للمطوّرين",
        description:
          "واجهة REST مجانية ومحدودة المعدّل لمواقيت الصلاة (يوم، فترة، دفعة، تقويم قابل للاشتراك)، القبلة، التقويم الهجري، المناسبات الإسلامية، طور القمر والبحث عن المدن. بلا حساب، بلا بريد إلكتروني، مفاتيح API ذاتية الخدمة لحد أعلى.",
      },
      backHome: "→ العودة إلى أثر",
    },
  },
  pl: {
    meta: {
      title: "Athar – darmowa platforma islamska bez reklam",
      description:
        "Czasy modlitw, kierunek modlitwy, Koran i azkary. W 100% za darmo, bez reklam i bez śledzenia. Platforma ma otwarty kod źródłowy i powstaje jako sadaka dżarija.",
    },
    ayah: {
      text: "I zapisujemy, co oni przygotowali pierwej i co pozostawili (ich athar).",
      ref: "Sura Ja-Sin 36:12",
    },
    hero: {
      name: "Athar",
      meaning: "ślad · odcisk stopy · to, co zostaje",
      cta: "Znajdź swój athar",
      ctaSecondary: "Zobacz, jak zbudowana jest platforma",
    },
    map: {
      useLocation: "Użyj mojej lokalizacji",
      locating: "Ustalam położenie…",
      denied: "Lokalizacja jest niedostępna. Wybierz miasto z listy.",
      myLocation: "Moja lokalizacja",
      next: "Następna",
      source: "Źródło: athan-core",
      live: "na żywo",
      offline: "ostatnie znane wartości",
      names: { fajr: "Fadżr", dhuhr: "Zuhr", asr: "Asr", maghrib: "Maghrib", isha: "Isza" },
    },
    cosmos: {
      label: "słońce i księżyc",
      heading: "Dwa światła, jeden zegar",
      intro:
        "Czasy modlitw wyznacza położenie słońca, a miesiące – fazy księżyca. Te dwa światła odmierzały czas na długo przed nami. Obróć globus, przybliż widok i zobacz, jak księżyc porusza się po orbicie.",
      tabs: { earth: "Ziemia", moon: "Księżyc", map: "Mapa" },
      moonView: {
        phase: "Faza",
        illumination: "Oświetlenie",
        age: "Wiek księżyca",
        nextNew: "Do nowiu",
        nextFull: "Do pełni",
        hint: "Tak wygląda oświetlona część tarczy księżyca dzisiejszej nocy. Przeciągnij, aby obrócić widok, lub przewiń, aby zmienić powiększenie.",
        days: "dnia",
      },
    },
    status: {
      badge: "Pre-Alpha",
      text: "Otwarcie pracujemy nad projektem. Udostępniliśmy już bibliotekę obliczeniową, działa też publiczne API. Następny krok to aplikacja mobilna.",
    },
    what: {
      heading: "Co powstaje",
      items: [
        { title: "Dokładne czasy modlitw", body: "Wystarczy raz ustalić lokalizację. Potem czasy modlitw są wyliczane bez internetu za pomocą metod astronomicznych (MWL, ISNA, Umm al-Kura i inne)." },
        { title: "Kompas wskazujący kierunek modlitwy", body: "Kompas korzysta z czujników urządzenia i sam oblicza kierunek. Nie potrzebuje połączenia z internetem." },
        { title: "Koran i azkary", body: "Mushaf bez internetu w kilku językach i krojach pisma, Hisn al-Muslim, rukja i codzienne azkary." },
        { title: "Twoje postępy bez śledzenia", body: "Możesz wyznaczyć sobie cel przeczytania całego Koranu, korzystać z cyfrowego tasbihu i panelu na ramadan. Twoje dane zostają u ciebie." },
        { title: "Publiczne API", body: "Bezpłatne API z limitem zapytań pozwala sprawdzać czasy modlitw, kierunek modlitwy, daty w kalendarzu hidżry i dane o księżycu oraz wyszukiwać miasta. Możesz je wykorzystać we własnej aplikacji." },
      ],
    },
    promise: {
      heading: "Nasza obietnica",
      items: [
        "Żadnych reklam. Nigdy.",
        "Bez śledzenia, bez sprzedaży danych, bez zewnętrznych narzędzi analitycznych.",
        "Bez płatnych treści, bez wersji premium, bez abonamentów.",
        "W pełni otwarty kod, który każdy może sprawdzić.",
      ],
    },
    earth: {
      pickHint: "Kliknij dowolne miejsce na Ziemi, aby zobaczyć tamtejsze czasy modlitw.",
      currentLocation: "Aktualna lokalizacja:",
      timesFor: "Czasy modlitw:",
      names: { fajr: "Fadżr", dhuhr: "Zuhr", asr: "Asr", maghrib: "Maghrib", isha: "Isza" },
      dayNight: "Zasięg dnia i nocy wyznacza położenie słońca",
      moonPhase: "Księżyc",
      phaseNames: {
        "new": "Nów",
        "waxing-crescent": "Przybywający sierp",
        "first-quarter": "Pierwsza kwadra",
        "waxing-gibbous": "Księżyc przybywający",
        "full": "Pełnia",
        "waning-gibbous": "Księżyc ubywający",
        "last-quarter": "Ostatnia kwadra",
        "waning-crescent": "Ubywający sierp"
      },
      source: "źródło",
    },
    signs: {
      heading: "Księga zapisana i księga widzialna",
      intro:
        "Tradycja islamska nazywa Koran „księgą zapisaną”, a stworzenie „księgą widzialną”: jedna prawda, dwie księgi. Arabskie słowo aja znaczy zarazem „werset” i „znak”. Żadna z tych ksiąg nie ma tu służyć jako dowód prawdziwości drugiej.",
      revealed: "Objawienie",
      observed: "Obserwacja",
      draft: "szkic powstał przy użyciu lokalnie działającego modelu {model} · po weryfikacji redakcyjnej",
      next: "Kolejny znak",
    },
    dates: {
      label: "kalendarz islamski",
      heading: "Co przed nami",
      intro: "Twoje urządzenie wylicza najbliższe terminy na podstawie dzisiejszej daty. Nie korzysta z gotowej listy.",
      hijriYear: "r. H.",
      today: "Dziś",
    },
    sky: {
      label: "dziś na niebie",
      heading: "Niebo tej nocy",
      intro: "Na podstawie dzisiejszej daty twoje urządzenie wylicza fazę księżyca i terminy najbliższych zjawisk.",
      moon: "Księżyc",
      illuminated: "oświetlenia",
      nextFull: "Następna pełnia",
      nextNew: "Następny nów",
      days: "dni",
    },
    legacy: {
      label: "pytanie, od którego się zaczęło",
      heading: "Kod przeżywa swoich autorów",
      body: [
        "Programy napisane w latach dziewięćdziesiątych działają do dziś. Ich autorów już tu nie ma, ich nazwisk nigdzie nie widać, a kod wciąż działa.",
        "Ta platforma wyrasta z tego samego pytania: co z niej będzie działać, gdy nikt się już nią nie zajmie?",
      ],
    },
    campaign: {
      label: "mój athar",
      heading: "Mój athar",
      meta: ["commit  athar", "autor   ahmad al zoubi", "data    2026 —"],
      body: [
        "Buduję tę platformę, żeby służyła dalej: za darmo, bez reklam i bez śledzenia.",
        "A dopóki komuś pomaga w modlitwie, dopóty ten dobry czyn przynosi nagrodę.",
        "Chcę inspirować innych. To mój athar. Twoim może być linijka kodu, drzewo albo ślad w sercu dziecka, które widziało, jak żyjesz.",
      ],
      closing: "Znajdź swój athar.",
      cta: "Śledź projekt",
    },
    roadmap: {
      heading: "Plan",
      phases: [
        { title: "Narzędzia w przeglądarce", body: "Już w przeglądarce sprawdzisz aktualne czasy modlitw dla swojej lokalizacji, skorzystasz z kompasu wskazującego kierunek modlitwy i zajrzysz do kalendarza hidżry.", state: "Działa" },
        { title: "Biblioteka obliczeniowa", body: "W Maven Central udostępniliśmy wspólną bibliotekę do wyznaczania czasów modlitw i kierunku modlitwy oraz przeliczania dat kalendarza hidżry. Przeglądarka wykonuje obliczenia lokalnie za pomocą wersji w TypeScripcie. Testy referencyjne sprawdzają zgodność wyników, a publiczne API korzysta bezpośrednio z biblioteki.", state: "Działa" },
        { title: "Publiczne API", body: "API jest bezpłatne i ma limit zapytań. Pod adresem api.openathar.org działa 21 punktów końcowych. Możesz sprawdzić czasy modlitw na dany dzień, na wybrany okres lub dla wielu miejsc naraz, a także godzinę następnej modlitwy. Czasy modlitw i rozkład postu na ramadan są też dostępne w formie subskrypcji kalendarza. API udostępnia tekst Koranu i przekłady, wskazuje kierunek modlitwy, podaje daty z kalendarza hidżry, ważne daty islamskie i dane o księżycu oraz pozwala wyszukiwać miasta. Odpowiedzi, które nie mogą się zmienić, można przechowywać w pamięci podręcznej. Możesz też samodzielnie utworzyć bezpłatny klucz API i wypróbować zapytania w portalu dla programistów. Azkary pojawią się później.", state: "Działa" },
        { title: "Aplikacje mobilne", body: "Android i iOS: praca bez internetu, niezawodne powiadomienia o adhanie, widżety i Live Activities. Pierwsza wersja jest gotowa, teraz pora na publikację w sklepach.", state: "W toku" },
        { title: "AI objaśnia Koran", body: "AI, która objaśnia Koran w świetle nauki i łączy go z tekstem, filmem i obrazami, jakich dotąd nie było.", state: "Wizja" },
      ],
    },
    theme: { light: "Włącz jasny motyw", dark: "Włącz ciemny motyw" },
    nav: { language: "Język", developers: "API" },
    footer: {
      madeAs: "Projekt powstał jako sadaka dżarija.",
      source: "Kod źródłowy",
      imprint: "Nota prawna",
    },
    devs: {
      meta: {
        title: "Athar API dla programistów – bezpłatny dostęp do czasów modlitw, kierunku modlitwy, kalendarza hidżry i danych o księżycu",
        description:
          "Bezpłatne API REST z limitem zapytań: czasy modlitw (na dany dzień, na wybrany okres, dla wielu miejsc naraz lub w formie subskrypcji kalendarza), kierunek modlitwy, kalendarz hidżry, ważne daty islamskie, faza księżyca i wyszukiwanie miast. Nie potrzebujesz konta ani adresu e-mail. Jeśli potrzebujesz wyższego limitu, możesz samodzielnie utworzyć klucz API.",
      },
      backHome: "← Wróć do Athar",
    },
  },
  tr: {
    meta: {
      title: "Athar – ücretsiz, reklamsız İslami platform",
      description:
        "Namaz vakitleri, kıble, Kur’an ve zikirler. %100 ücretsiz, reklam yok, takip yok. Açık kaynak, sadaka-i cariye olarak yapıldı.",
    },
    ayah: {
      text: "İşlediklerini ve eserlerini (âsârahum) yazan Biziz.",
      ref: "Yasin Suresi 36:12",
    },
    hero: {
      name: "Athar",
      meaning: "iz · ayak izi · geride kalan",
      cta: "Kendi izini bul",
      ctaSecondary: "Mimariye göz at",
    },
    map: {
      useLocation: "Konumumu kullan",
      locating: "Konum bulunuyor…",
      denied: "Konum alınamadı. Lütfen bir şehir seç.",
      myLocation: "Konumum",
      next: "Sıradaki",
      source: "Kaynak: athan-core",
      live: "canlı",
      offline: "bilinen son değerler",
      names: { fajr: "Sabah", dhuhr: "Öğle", asr: "İkindi", maghrib: "Akşam", isha: "Yatsı" },
    },
    cosmos: {
      label: "güneş ve ay",
      heading: "İki ışık, tek saat",
      intro:
        "Namaz vakitlerini güneşin konumu, ayları ise ay belirler. Bu iki ışık, zamanı bizden çok önce de ölçüyordu. Küreyi çevir, yakınlaş ve ayın yörüngesinde dönüşünü izle.",
      tabs: { earth: "Dünya", moon: "Ay", map: "Harita" },
      moonView: {
        phase: "Evre",
        illumination: "Aydınlanma",
        age: "Ayın yaşı",
        nextNew: "Yeni aya kalan",
        nextFull: "Dolunaya kalan",
        hint: "Aydınlık kısım, ayın bu geceki gerçek evresini gösterir. Döndürmek için sürükle, yakınlaşmak için kaydır.",
        days: "gün",
      },
    },
    status: {
      badge: "Pre-Alpha",
      text: "Her şeyi açıkta yapıyoruz. Hesaplama çekirdeği yayınlandı, herkese açık API çalışıyor, sırada mobil uygulama var.",
    },
    what: {
      heading: "Neler yapıyoruz",
      items: [
        { title: "Hassas hesaplanmış namaz vakitleri", body: "İnternetsiz astronomik hesap (MWL, ISNA, Ümmü’l-Kurâ ve diğerleri). Konumun bir kez belirlenmesi yeter, sonrasında bağlantı gerekmez." },
        { title: "Kıble pusulası", body: "Cihazın sensörleri ve cihazda yapılan hesap. İnternet olmadan çalışır." },
        { title: "Kur’an ve zikirler", body: "Birden çok dilde ve yazı tipinde çevrimdışı Mushaf, Hısnü’l-Müslim, rukye ve günlük zikirler." },
        { title: "Gözetlemeden takip", body: "Hatim hedefleri, dijital tesbih ve Ramazan paneli. Verilerin sende kalır." },
        { title: "Herkese açık API", body: "Namaz vakitleri, kıble, hicri takvim, ay ve şehir arama için ücretsiz, istek sınırı olan bir API. Başka geliştiriciler de üzerine bir şeyler kurabilsin diye." },
      ],
    },
    promise: {
      heading: "Sözümüz",
      items: [
        "Reklam yok. Hiçbir zaman.",
        "Takip yok, veri satışı yok, üçüncü taraf analiz araçları yok.",
        "Ücretli içerik yok, premium sürüm yok, abonelik yok.",
        "Tamamen açık kaynak, herkes inceleyebilir.",
      ],
    },
    earth: {
      pickHint: "Oradaki namaz vakitlerini görmek için dünyada bir noktaya tıkla.",
      currentLocation: "Şu anki konum:",
      timesFor: "Namaz vakitleri:",
      names: { fajr: "Sabah", dhuhr: "Öğle", asr: "İkindi", maghrib: "Akşam", isha: "Yatsı" },
      dayNight: "Gece ve gündüz, güneşin konumundan hesaplanır",
      moonPhase: "Ay",
      phaseNames: {
        "new": "Yeni ay",
        "waxing-crescent": "Büyüyen hilal",
        "first-quarter": "İlk dördün",
        "waxing-gibbous": "Büyüyen ay",
        "full": "Dolunay",
        "waning-gibbous": "Küçülen ay",
        "last-quarter": "Son dördün",
        "waning-crescent": "Küçülen hilal"
      },
      source: "kaynak",
    },
    signs: {
      heading: "Yazılı kitap ve görünen kitap",
      intro:
        "İslam geleneği Kur’an’a “yazılı kitap”, kâinata “görünen kitap” der: tek hakikat, iki kitap. Arapçada ayet kelimesi hem Kur’an ayeti hem de “işaret” demektir. Burada iki kitaptan hiçbiri ötekine delil olarak sunulmaz.",
      revealed: "Vahiy",
      observed: "Gözlem",
      draft: "taslak: {model}, yerel olarak çalıştırıldı · editör kontrolünden geçti",
      next: "Başka bir ayet",
    },
    dates: {
      label: "hicri takvim",
      heading: "Yaklaşan günler",
      intro: "Bugünün tarihinden yola çıkarak cihazda hesaplanır. Sabit bir liste değil, hep sıradaki gerçek tarihler.",
      hijriYear: "hicri",
      today: "Bugün",
    },
    sky: {
      label: "bugün gökyüzünde",
      heading: "Bu geceki gökyüzü",
      intro: "Bugünün tarihine göre cihazda hesaplanır: ayın gerçek evresi ve yaklaşan gök olayları.",
      moon: "Ay",
      illuminated: "aydınlık",
      nextFull: "Sonraki dolunay",
      nextNew: "Sonraki yeni ay",
      days: "gün",
    },
    legacy: {
      label: "her şeyin başındaki soru",
      heading: "Kod, yazanından uzun yaşar",
      body: [
        "Doksanlarda yazılmış programlar bugün hâlâ çalışıyor. Yazanlar çoktan başka yerlerde, adları hiçbir yerde geçmiyor, ama kod işini yapmaya devam ediyor.",
        "Bu platform da aynı soruyla kuruldu: Kimse ilgilenmediğinde geriye çalışan ne kalır?",
      ],
    },
    campaign: {
      label: "benim izim",
      heading: "Benim izim",
      meta: ["commit  athar", "yazar   ahmad al zoubi", "tarih   2026 —"],
      body: [
        "Bu platformu kalıcı olsun diye yapıyorum: ücretsiz, reklamsız, takipsiz.",
        "Biri onunla namaz kıldığı sürece sevabı da sürer.",
        "Benim izim ilham vermek. Seninki belki bir satır kod, belki bir ağaç, belki de nasıl yaşadığını görmüş bir çocuğun kalbinde kalan izdir.",
      ],
      closing: "Kendi izini bul.",
      cta: "Projeyi takip et",
    },
    roadmap: {
      heading: "Yol haritası",
      phases: [
        { title: "Web araçları", body: "Namaz vakitleri (canlı, bulunduğun yere göre), kıble pusulası ve hicri takvim şu anda tarayıcında çalışıyor.", state: "Yayında" },
        { title: "Hesaplama çekirdeği", body: "Namaz vakitleri, kıble ve hicri tarih dönüşümü için tek bir ortak kütüphane; Maven Central’da yayınlandı. Site, referans testleriyle uyumlu tutulan TypeScript sürümüyle cihazda hesaplar; herkese açık API ise kütüphaneyi doğrudan kullanır.", state: "Yayında" },
        { title: "Herkese açık API", body: "Ücretsiz, istek sınırı var. api.openathar.org adresinde 21 uç noktayla yayında: namaz vakitleri (gün, tarih aralığı, toplu sorgu, sıradaki namaz, takvim aboneliği), Ramazan imsakiyesi (takvim aboneliği olarak da), Kur’an metni ve mealleri, kıble, hicri takvim, önemli günler, ay ve şehir arama. Cevabın değişemeyeceği yerlerde sonuçlar önbelleğe alınabilir. Kendin oluşturabildiğin ücretsiz API anahtarları ve canlı deneme alanı olan geliştirici portalı da yayında. Zikirler daha sonra gelecek.", state: "Yayında" },
        { title: "Mobil uygulamalar", body: "Android ve iOS: internetsiz de çalışır, güvenilir ezan bildirimleri, widget’lar ve Live Activities. İlk sürüm hazır, sırada mağaza yayınları var.", state: "Sürüyor" },
        { title: "Yapay zekâ ile Kur’an açıklaması", body: "Kur’an’ı bilimin ışığında açıklayan, onu daha önce hiç var olmamış metin, video ve görsellerle buluşturan bir yapay zekâ.", state: "Vizyon" },
      ],
    },
    theme: { light: "Açık görünüme geç", dark: "Koyu görünüme geç" },
    nav: { language: "Dil", developers: "API" },
    footer: {
      madeAs: "Sadaka-i cariye olarak yapıldı.",
      source: "Kaynak kod",
      imprint: "Yasal bilgiler",
    },
    devs: {
      meta: {
        title: "Athar API – geliştiriciler için ücretsiz namaz vakitleri, kıble, hicri takvim ve ay",
        description:
          "Namaz vakitleri (gün, tarih aralığı, toplu sorgu, takvim aboneliği), kıble, hicri takvim, İslami günler, ay evresi ve şehir arama için ücretsiz, istek sınırı olan bir REST API. Hesap yok, e-posta yok; daha yüksek sınır için API anahtarını kendin oluşturursun.",
      },
      backHome: "← Athar’a dön",
    },
  },
};
