import type { Locale } from "./i18n";

/**
 * Texte der Startseite, die nicht in `dictionaries.ts` stehen (Hero, Rhythmus,
 * Entwickler, Mitmachen). Bewusst von Hand pro Sprache geschrieben, nicht
 * uebersetzt: die arabische Fassung ist keine Wort-fuer-Wort-Uebertragung der
 * deutschen, sondern sagt dasselbe so, wie man es dort sagen wuerde.
 *
 * Regel fuer neue Texte: kurze Saetze, konkrete Dinge, keine Marketing-
 * Floskeln ("nahtlos", "leistungsstark", "Reise"). Was nicht stimmt, steht
 * nicht drin — etwa keine Zahlen, die niemand gemessen hat.
 */
export type LandingCopy = {
  skip: string;
  menu: string;
  nav: { label: string; href: string }[];
  join: string;
  treeAlt: string;
  cosmosOrbAlt: string;
  cosmos: { zoomIn: string; zoomOut: string; zoomReset: string; zoomHint: string };
  hero: {
    eyebrow: string;
    /** Zwei Zeilen: die zweite wird gedaempft gesetzt. */
    title: [string, string];
    lead: string;
    stats: { value: string; label: string }[];
  };
  /** What works here on the website; what needs the phone in your hand is in app-copy.ts (`band.only`). `href`: anchor, or a path below the locale. */
  what: { imgAlt: string; items: { title: string; body: string; href: string }[]; elsewhere: string };
  ways: {
    label: string;
    words: [string, string, string];
    bodies: [string, string, string];
    imgAlt: string;
  };
  promise: {
    title: string;
    lead: string;
    zero: string;
    zeroCaption: string;
    badges: string[];
  };
  dev: {
    label: string;
    title: string;
    lead: string;
    points: string[];
    cta: string;
  };
  state: { label: string; title: string };
  take: {
    label: string;
    title: string;
    lead: string;
    cards: { title: string; body: string; cta: string }[];
    bridgeAlt: string;
  };
  closingAlt: string;
};

export const landingCopy: Record<Locale, LandingCopy> = {
  de: {
    skip: "Zum Inhalt",
    menu: "Abschnitte",
    nav: [
      { label: "Was drinsteckt", href: "#what" },
      { label: "Himmel", href: "#cosmos" },
      { label: "Zeichen", href: "#signs" },
      { label: "Versprechen", href: "#promise" },
      { label: "Entwickler", href: "#dev" },
    ],
    join: "Mitmachen",
    cosmos: { zoomIn: "Hineinzoomen", zoomOut: "Herauszoomen", zoomReset: "Ansicht zurücksetzen", zoomHint: "Ziehen zum Drehen · Strg/⌘ + Scroll oder Pinch zum Zoomen" },
    treeAlt: "Ein Ölbaum aus Licht mit Wurzeln, Stamm und Krone",
    cosmosOrbAlt: "Eine Kugel aus leuchtenden Wurzeln und Ästen, wie ein Netz um die Erde",
    hero: {
      eyebrow: "Islamische Plattform · kostenlos · offen",
      title: ["Eine Spur,", "die weiterläuft."],
      lead: "Gebetszeiten, Qibla, Mond, Kalender und Bittgebete. Kostenlos, ohne Werbung, ohne Tracking, mit offenem Code. Gebaut als Sadaqah Jariyah, damit der Lohn weiterläuft.",
      stats: [
        { value: "100 %", label: "lokal berechnet, kein Server nötig" },
        { value: "0", label: "Tracker, Werbebanner, Konten" },
        { value: "3", label: "Sprachen: Deutsch, English, العربية" },
      ],
    },
    what: {
      imgAlt: "Ein Stammquerschnitt mit Jahresringen aus Licht",
      items: [
        { title: "Gebetszeiten", body: "Für jede Stadt, gerechnet in deinem Browser. Wähl einen Ort am Globus.", href: "#chapter-roots" },
        { title: "Bittgebete durch den Tag", body: "Vom Aufwachen bis in die Nacht, jedes mit seiner Quelle und einem Bild im Licht seiner Stunde.", href: "#duas" },
        { title: "Mond und Hijri-Kalender", body: "Die Mondphase von heute, der Mond eines Tages, der dir wichtig ist, und die nächsten Termine.", href: "#moon" },
        { title: "Ramadan", body: "Der Zeitplan für den ganzen Monat und eine Karte, wo die Sichel voraussichtlich zu sehen ist.", href: "/ramadan" },
        { title: "Gefühle", body: "Ein Baum mit 133 Gefühlen nach dem Modell von Amin Sabry. Such deins.", href: "#feelings" },
        { title: "Offene API", body: "Kostenlos und ohne Account: Gebetszeiten, Qibla, Hijri-Kalender, Mondphase und Städtesuche.", href: "/developers" },
      ],
      elsewhere: "Qibla-Kompass, Tasbih und Erinnerungen gibt es in der App",
    },
    ways: {
      label: "so ist es gedacht",
      words: ["Lesen.", "Beten.", "Weitergeben."],
      bodies: [
        "Vers und Beobachtung nebeneinander. Mondphase, Gebetszeit und Hijri-Datum kommen aus derselben Rechnung.",
        "Die Zeiten rechnet dein Gerät. Kein Konto, keine Cloud, nichts, was dir hinterherläuft.",
        "Der Code liegt offen auf GitHub. Jede Zeile, die jemand beisteuert, läuft weiter, auch wenn er längst woanders ist.",
      ],
      imgAlt: "Zwei Olivenzweige aus Licht, deren Spitzen sich fast berühren",
    },
    promise: {
      title: "Frei. Ohne Kleingedrucktes.",
      lead: "Du brauchst kein Konto und keine Mail-Adresse. Es gibt nichts zu bezahlen, nichts, das verkauft wird, und nichts, das im Hintergrund mitliest.",
      zero: "0",
      zeroCaption: "Tracker. Werbung. Datenverkauf.",
      badges: ["Open Source", "MIT-Lizenz", "Ohne Konto"],
    },
    dev: {
      label: "für Entwickler",
      title: "Rechne selbst nach.",
      lead: "Die Berechnung ist ein TypeScript-Paket, das gegen die Java-Bibliothek getestet wird. Jede Gebetszeit kannst du offline auf deinem eigenen Rechner nachprüfen.",
      points: [
        "Typisiert: Gebetszeiten, Hijri-Daten, Mondphasen",
        "Läuft ohne Netz",
        "Referenztests gegen die Java-Quelle",
        "MIT-Lizenz, nichts, woran du hängenbleibst",
      ],
      cta: "Zum Entwicklerportal →",
    },
    state: { label: "Stand der Dinge", title: "Was läuft, was kommt." },
    take: {
      label: "mitmachen",
      title: "Drei Wege, dabei zu sein.",
      lead: "Zwei Bäume teilen ihr Licht, und zwischen ihnen wächst ein dritter. So entsteht auch Athar: Was einer beiträgt, hilft dem Nächsten. Programmieren musst du dafür nicht können.",
      cards: [
        {
          title: "Benutzen",
          body: "Hier auf der Seite oder in der App, beides ohne Anmeldung. Wenn es dir hilft, sag es weiter.",
          cta: "Zur App →",
        },
        {
          title: "Mitbauen",
          body: "Fehler melden, übersetzen, Code beisteuern. Jeder Beitrag zählt, auch der kleine.",
          cta: "Auf GitHub mitbauen →",
        },
        {
          title: "Darauf aufbauen",
          body: "Die API ist kostenlos und braucht keinen Account. Bau etwas, das es noch nicht gibt.",
          cta: "Zur API →",
        },
      ],
      bridgeAlt: "Zwei Ölbäume, deren Licht sich in den Wurzeln trifft; zwischen ihnen wächst ein dritter Baum",
    },
    closingAlt: "Der Ölbaum unter dem Mond, um ihn herum ein Hain aus weiteren Bäumen",
  },

  en: {
    skip: "Skip to content",
    menu: "Sections",
    nav: [
      { label: "What's inside", href: "#what" },
      { label: "Sky", href: "#cosmos" },
      { label: "Signs", href: "#signs" },
      { label: "Promise", href: "#promise" },
      { label: "Developers", href: "#dev" },
    ],
    join: "Join in",
    cosmos: { zoomIn: "Zoom in", zoomOut: "Zoom out", zoomReset: "Reset view", zoomHint: "Drag to turn · Ctrl/⌘ + scroll or pinch to zoom" },
    treeAlt: "An olive tree made of light, with roots, trunk and crown",
    cosmosOrbAlt: "A sphere of glowing roots and branches, like a net around the earth",
    hero: {
      eyebrow: "Islamic platform · free · open",
      title: ["A trace", "that keeps going."],
      lead: "Prayer times, Qibla, the moon, the Hijri calendar and du’as. Free, no ads, no tracking, open code. Built as Sadaqah Jariyah, so the reward keeps running.",
      stats: [
        { value: "100%", label: "calculated locally, no server needed" },
        { value: "0", label: "trackers, ads, accounts" },
        { value: "3", label: "languages: English, Deutsch, العربية" },
      ],
    },
    what: {
      imgAlt: "A section through a trunk, its growth rings made of light",
      items: [
        { title: "Prayer times", body: "For any city, calculated in your browser. Pick a place on the globe.", href: "#chapter-roots" },
        { title: "Du’as through the day", body: "From waking to the middle of the night, each with its source and a picture in the light of its hour.", href: "#duas" },
        { title: "Moon and Hijri calendar", body: "Tonight’s phase, the moon of a day that matters to you, and the dates coming up.", href: "#moon" },
        { title: "Ramadan", body: "The timetable for the whole month, and a map of where the crescent is likely to be seen.", href: "/ramadan" },
        { title: "Feelings", body: "A tree with 133 feelings, after the model of Amin Sabry. Find yours.", href: "#feelings" },
        { title: "Open API", body: "Free and without an account: prayer times, Qibla, Hijri calendar, moon phase and city lookup.", href: "/developers" },
      ],
      elsewhere: "The Qibla compass, tasbih and reminders are in the app",
    },
    ways: {
      label: "the idea",
      words: ["Read.", "Pray.", "Pass it on."],
      bodies: [
        "A verse and an observation, side by side. Moon phase, prayer time and Hijri date all come out of the same calculation.",
        "Your device works out the times. No account, no cloud, nothing following you around.",
        "The code is open on GitHub. Every line someone adds keeps running long after they've moved on.",
      ],
      imgAlt: "Two olive branches made of light, their tips almost touching",
    },
    promise: {
      title: "Free. No small print.",
      lead: "No account, no email address. Nothing to pay for, nothing sold, nothing quietly reading along in the background.",
      zero: "0",
      zeroCaption: "Trackers. Ads. Data sales.",
      badges: ["Open source", "MIT licence", "No account"],
    },
    dev: {
      label: "for developers",
      title: "Check the maths yourself.",
      lead: "The calculation is a TypeScript package, tested against the Java library. You can re-check any prayer time offline, on your own machine.",
      points: [
        "Typed: prayer times, Hijri dates, moon phases",
        "Runs without a network",
        "Reference tests against the Java source",
        "MIT licence, nothing to get stuck on",
      ],
      cta: "To the developer portal →",
    },
    state: { label: "where things stand", title: "What runs, what's next." },
    take: {
      label: "join in",
      title: "Three ways to be part of it.",
      lead: "Two trees share their light, and a third grows between them. Athar is made the same way: what one person adds helps the next. You don't need to write code.",
      cards: [
        {
          title: "Use it",
          body: "Here on the site or in the app, both without signing up. If it helps you, tell someone.",
          cta: "To the app →",
        },
        {
          title: "Help build it",
          body: "Report bugs, translate, send code. Every contribution counts, small ones too.",
          cta: "Build on GitHub →",
        },
        {
          title: "Build on it",
          body: "The API is free and needs no account. Make something that doesn't exist yet.",
          cta: "To the API →",
        },
      ],
      bridgeAlt: "Two olive trees whose light meets in their roots; a third tree grows between them",
    },
    closingAlt: "The olive tree under the moon, with a grove of other trees around it",
  },

  ar: {
    skip: "إلى المحتوى",
    menu: "الأقسام",
    nav: [
      { label: "ما في الداخل", href: "#what" },
      { label: "السماء", href: "#cosmos" },
      { label: "الآيات", href: "#signs" },
      { label: "الوعد", href: "#promise" },
      { label: "للمطوّرين", href: "#dev" },
    ],
    join: "شاركنا",
    cosmos: { zoomIn: "تكبير", zoomOut: "تصغير", zoomReset: "إعادة العرض", zoomHint: "اسحب للتدوير · Ctrl/⌘ مع التمرير أو القرص للتكبير" },
    treeAlt: "شجرة زيتون من نور بجذورها وجذعها وتاجها",
    cosmosOrbAlt: "كرة من جذور وأغصان متوهجة كأنها شبكة حول الأرض",
    hero: {
      eyebrow: "منصّة إسلامية · مجانية · مفتوحة",
      title: ["أثر", "لا ينقطع."],
      lead: "مواقيت الصلاة والقبلة والقمر والتقويم الهجري والأدعية. مجانية، بلا إعلانات وبلا تتبّع، وشيفرتها مفتوحة. بُنيت صدقةً جارية ليبقى الأجر.",
      stats: [
        { value: "100%", label: "تُحسب على جهازك، دون حاجة إلى خادم" },
        { value: "0", label: "أدوات تتبّع وإعلانات وحسابات" },
        { value: "3", label: "لغات: العربية، English، Deutsch" },
      ],
    },
    what: {
      imgAlt: "مقطع من جذع شجرة حلقاته من نور",
      items: [
        { title: "مواقيت الصلاة", body: "لأي مدينة، تُحسب في متصفحك. اختر مكانًا على الكرة الأرضية.", href: "#chapter-roots" },
        { title: "أدعية اليوم والليلة", body: "من الاستيقاظ إلى جوف الليل، ولكل دعاء مصدره وصورة بضوء ساعته.", href: "#duas" },
        { title: "القمر والتقويم الهجري", body: "طور القمر الليلة، وقمر يومٍ يهمّك، والمناسبات القادمة.", href: "#moon" },
        { title: "رمضان", body: "إمساكية الشهر كله، وخريطة تبيّن أين يُتوقَّع أن يُرى الهلال.", href: "/ramadan" },
        { title: "المشاعر", body: "شجرة فيها ١٣٣ شعورًا وفق نموذج أمين صبري. ابحث عن شعورك.", href: "#feelings" },
        { title: "واجهة برمجية مفتوحة", body: "مجانية وبلا حساب: مواقيت وقبلة وتقويم هجري وطور القمر والبحث عن المدن.", href: "/developers" },
      ],
      elsewhere: "بوصلة القبلة والتسبيح والتذكيرات في التطبيق",
    },
    ways: {
      label: "الفكرة",
      words: ["اقرأ.", "صلِّ.", "شارِك."],
      bodies: [
        "آيةٌ وإلى جانبها مشاهدة. طور القمر ووقت الصلاة والتاريخ الهجري تخرج كلها من حسابٍ واحد.",
        "جهازك هو الذي يحسب المواقيت. لا حساب ولا سحابة، ولا شيء يلاحقك.",
        "الشيفرة مفتوحة على GitHub. وكل سطرٍ يضيفه أحدهم يبقى عاملًا بعد أن ينصرف إلى غيره.",
      ],
      imgAlt: "غصنا زيتون من نور يكاد طرفاهما يتلامسان",
    },
    promise: {
      title: "مجانية. بلا شروط خفية.",
      lead: "لا حساب ولا بريد إلكتروني. لا شيء تدفعه، ولا شيء يُباع، ولا شيء يقرأ خلفك في الخفاء.",
      zero: "0",
      zeroCaption: "تتبّع. إعلانات. بيع بيانات.",
      badges: ["مصدر مفتوح", "رخصة MIT", "بلا حساب"],
    },
    dev: {
      label: "للمطوّرين",
      title: "تحقّق من الحساب بنفسك.",
      lead: "الحساب حزمة TypeScript تُختبر مقابل مكتبة Java. يمكنك مراجعة أي وقت صلاة على جهازك ودون اتصال.",
      points: [
        "مواقيت وتواريخ هجرية وأطوار قمر بأنواع محدّدة",
        "يعمل دون شبكة",
        "اختبارات مرجعية مقابل مصدر Java",
        "رخصة MIT، فلا قيد يُلزمك بشيء",
      ],
      cta: "إلى بوابة المطوّرين ←",
    },
    state: { label: "أين وصلنا", title: "ما يعمل الآن وما هو آتٍ." },
    take: {
      label: "شاركنا",
      title: "ثلاث طرق لتكون معنا.",
      lead: "شجرتان تتقاسمان النور، فتنبت بينهما ثالثة. وهكذا يُبنى «أثر»: ما يضيفه واحد ينفع مَن بعده. ولا تحتاج أن تكتب شيفرة.",
      cards: [
        {
          title: "استخدمها",
          body: "هنا في الموقع أو في التطبيق، وكلاهما دون تسجيل. وإن نفعتك فدُلّ غيرك عليها.",
          cta: "إلى التطبيق ←",
        },
        {
          title: "ساهم في بنائها",
          body: "أبلِغ عن خلل، أو ترجِم، أو أرسل شيفرة. كل مساهمة لها وزنها، ولو صغرت.",
          cta: "ساهم على GitHub ←",
        },
        {
          title: "ابنِ عليها",
          body: "الواجهة البرمجية مجانية ولا تطلب حسابًا. اصنع ما لم يُصنع بعد.",
          cta: "إلى الواجهة البرمجية ←",
        },
      ],
      bridgeAlt: "شجرتا زيتون يلتقي نورهما في الجذور، وتنبت بينهما شجرة ثالثة",
    },
    closingAlt: "شجرة الزيتون تحت القمر، وحولها بستان من الأشجار",
  },
};
