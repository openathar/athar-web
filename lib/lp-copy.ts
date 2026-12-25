import type { Motion } from "./emotion-map";
import type { Locale } from "./i18n";

/**
 * Texte der drei Landing-Varianten (/1, /2, /3). Von Hand je Sprache
 * geschrieben, nicht uebersetzt — gleiche Regeln wie in landing-copy.ts:
 * kurze Saetze, konkrete Dinge, nichts Unbelegtes.
 * Feature-, Versprechen- und Mitmach-Texte kommen aus landing-copy.ts.
 */
export type LpCopy = {
  common: {
    skip: string;
    variant: string;
    fullSite: string;
    github: string;
    developers: string;
    app: string;
    privacy: string;
    blog: string;
    footer: string;
    city: string;
    next: string;
    now: string;
    sunrise: string;
    sunset: string;
    tryIt: string;
  };
  v1: { eyebrow: string; title: [string, string]; lead: string; featTitle: string; codeTitle: string; codeLead: string; };
  v2: { eyebrow: string; title: [string, string]; lead: string; factsTitle: string; datesTitle: string; featTitle: string; birth: { title: string; lead: string; hint: string }; faces: { title: string; hint: string; inDays: string; today: string; days: string }; chapters: Record<"roots" | "trunk" | "branches" | "crown" | "fruit" | "seeds", { name: string; title: string }> };
  v3: { emotions: EmotionCopy; eyebrow: string; title: [string, string]; lead: string; word: string; ayahLabel: string; waysTitle: string; commitLabel: string };
};

export type EmotionCopy = {
  eyebrow: string;
  title: string;
  lead: string;
  note: string;
  source: string;
  sourceUrl: string;
  chest: string;
  belly: string;
  hint: string;
  counterpart: string;
  sideStrong: string;
  sideWeak: string;
  sideMid: string;
  all: string;
  count: string;
  heart: { name: string; body: string };
  /** Reihenfolge: Liebe, Hass, Angst, Trauer, Vertrauen, Frieden */
  items: { name: string; body: string }[];
  alt: string;
  /** Was Licht und Wasser tun, je Familie (lib/emotion-map.ts, Motion); fuer alle, auch ohne Bild. */
  motions: Record<Motion, string>;
  /** Zusatz zu `note`: die Bewegung ist unsere Deutung. */
  ours: string;
  search: string;
  found: string;
  none: string;
  /** Link zu "Emotionen", erst sichtbar, wenn DEEPER_URL gesetzt ist. */
  deeper: string;
};

export const lpCopy: Record<Locale, LpCopy> = {
  en: {
    common: {
      skip: "Skip to content",
      variant: "Version",
      fullSite: "Full site",
      github: "GitHub",
      developers: "Developers",
      app: "App",
      privacy: "Privacy",
      blog: "Blog",
      footer: "Free. No ads. No tracking. Open source under the MIT licence.",
      city: "City",
      next: "Next",
      now: "Now",
      sunrise: "Sunrise",
      sunset: "Sunset",
      tryIt: "Open the tools",
    },
    v1: {
      eyebrow: "Today, worked out on your device",
      title: ["The day,", "to the minute."],
      lead: "Prayer times from the position of the sun. No server involved, no account, nothing that follows you around.",
      featTitle: "Five things meant to last.",
      codeTitle: "Check the maths yourself.",
      codeLead: "The same calculation runs in the app, in the API and in the TypeScript package. Pick any city above and compare.",
    },
    v2: {
      eyebrow: "The moon, as it is tonight",
      title: ["The moon needs", "no account."],
      lead: "Real surface, real phase. The light on it comes from the same maths as the prayer times and the Hijri date.",
      factsTitle: "Tonight",
      datesTitle: "What's coming",
      featTitle: "Five things meant to last.",
      birth: { title: "One light grows into a tree.", lead: "Athar means trace: something that stays, and keeps growing long after you have moved on.", hint: "Scroll, and the tree grows. Tap it, and it answers." },
      faces: { title: "Eight faces of one moon", hint: "Pick one: when does it come back?", inDays: "in", today: "tonight", days: "days" },
      chapters: {
        roots: { name: "Calculation", title: "Calculated on your device." },
        trunk: { name: "Features", title: "Here on this site." },
        branches: { name: "Idea", title: "Read, pray, pass it on." },
        crown: { name: "Calendar", title: "Dates and signs of the day." },
        fruit: { name: "API", title: "Build on it." },
        seeds: { name: "Take part", title: "Three ways to help." },
      },
    },
    v3: {
      emotions: {
        eyebrow: "an idea worth a look",
        title: "Feelings grow like a tree.",
        lead: "Roots in the belly, branches in the chest, and in the middle the heart, like a flower. In the model of the researcher Amin Sabry, every feeling has its own place on this tree. Tap one.",
        note: "A researcher's model, not a medical claim.",
        source: "Source: Amin Sabry, “The Tree of Feelings”",
        sourceUrl: "https://www.aminsabry.net/%d8%b4%d8%ac%d8%b1%d8%a9-%d8%a7%d9%84%d9%85%d8%b4%d8%a7%d8%b9%d8%b1/",
        chest: "Chest · branches",
        belly: "Belly · roots",
        hint: "Tap a feeling on the tree.",
        counterpart: "Its counterpart",
        sideStrong: "Right side of the body · stronger",
        sideWeak: "Left side of the body · weaker",
        sideMid: "Centre",
        all: "All {n} feelings",
        count: "The map counts 135 feelings and sensors. {n} of them are here.",
        heart: { name: "The heart", body: "A flower in the middle of the tree, in the centre of the chest." },
        items: [
          { name: "Love", body: "A branch in the chest. You feel love there, not in the belly." },
          { name: "Hatred", body: "Its sensors sit in the belly, which is why it turns your stomach." },
          { name: "Fear", body: "Tied to the unknown and the future. It sits in the chest." },
          { name: "Sadness", body: "About something that already happened or was lost. It sits in the belly." },
          { name: "Trust in the unseen", body: "Faith and the feeling of safety sit in the chest, on the branches." },
          { name: "Peace", body: "Sits in the belly. When it is lost, the stomach is the first to know." },
        ],
        alt: "An olive tree of light at the edge of still water: branches above the surface, roots below it, and a flower at the waterline",
        motions: {
          still: "The water goes still. The tree stands in it as in a mirror.",
          hold: "Everything keeps its place.",
          rise: "One light rises.",
          open: "The lights make room and spread out.",
          circle: "Two currents circle each other.",
          flow: "Light runs from the roots into the branches.",
          shake: "The lights draw together and tremble.",
          surge: "The water surges.",
          sink: "Leaves and lights sink slowly.",
          close: "The lights draw in, and it grows darker.",
          tower: "The crown stretches upward.",
          turn: "The lights turn away from this place.",
        },
        ours: "How light and water move is our own reading.",
        search: "Search a feeling",
        found: "{n} found",
        none: "No feeling by that name.",
        deeper: "Dive deeper",
      },
      eyebrow: "Sadaqah Jariyah · open source",
      title: ["Leave", "your Athar."],
      lead: "Athar means trace. This is a tool built so the good it does keeps running, long after the people who built it have moved on.",
      word: "أثر",
      ayahLabel: "where the word comes from",
      waysTitle: "Three ways to leave one.",
      commitLabel: "the first commit",
    },
  },
  de: {
    common: {
      skip: "Zum Inhalt",
      variant: "Version",
      fullSite: "Ganze Seite",
      github: "GitHub",
      developers: "Entwickler",
      app: "App",
      privacy: "Datenschutz",
      blog: "Blog",
      footer: "Kostenlos. Ohne Werbung. Ohne Tracking. Open Source unter MIT-Lizenz.",
      city: "Stadt",
      next: "Als Nächstes",
      now: "Jetzt",
      sunrise: "Sonnenaufgang",
      sunset: "Sonnenuntergang",
      tryIt: "Werkzeuge öffnen",
    },
    v1: {
      eyebrow: "Heute, auf deinem Gerät ausgerechnet",
      title: ["Der Tag,", "auf die Minute."],
      lead: "Gebetszeiten aus dem Stand der Sonne. Ohne Server, ohne Konto, ohne etwas, das dir hinterherläuft.",
      featTitle: "Fünf Dinge, die bleiben sollen.",
      codeTitle: "Rechne selbst nach.",
      codeLead: "Dieselbe Rechnung läuft in der App, in der API und im TypeScript-Paket. Wähl oben eine Stadt und vergleiche.",
    },
    v2: {
      eyebrow: "Der Mond, wie er heute Nacht steht",
      title: ["Der Mond braucht", "kein Konto."],
      lead: "Echte Oberfläche, echte Phase. Das Licht darauf kommt aus derselben Rechnung wie Gebetszeiten und Hijri-Datum.",
      factsTitle: "Heute Nacht",
      datesTitle: "Was ansteht",
      featTitle: "Fünf Dinge, die bleiben sollen.",
      birth: { title: "Aus einem Licht wächst ein Baum.", lead: "Athar heißt Spur: etwas, das bleibt und weiterwächst, auch wenn du längst weitergegangen bist.", hint: "Scroll, und der Baum wächst. Tipp ihn an, und er antwortet." },
      faces: { title: "Acht Gesichter eines Mondes", hint: "Wähl eins: wann kommt es wieder?", inDays: "in", today: "heute Nacht", days: "Tagen" },
      chapters: {
        roots: { name: "Rechnen", title: "Gerechnet auf deinem Gerät." },
        trunk: { name: "Funktionen", title: "Hier auf der Seite." },
        branches: { name: "Idee", title: "Lesen, beten, weitergeben." },
        crown: { name: "Kalender", title: "Daten und Zeichen des Tages." },
        fruit: { name: "API", title: "Darauf bauen." },
        seeds: { name: "Mitmachen", title: "Drei Wege, zu helfen." },
      },
    },
    v3: {
      emotions: {
        eyebrow: "ein Gedanke zum Anschauen",
        title: "Gefühle wachsen wie ein Baum.",
        lead: "Wurzeln im Bauch, Äste in der Brust, und in der Mitte das Herz, wie eine Blume. Im Modell des Forschers Amin Sabry hat jedes Gefühl seinen eigenen Platz an diesem Baum. Tipp eins an.",
        note: "Das Modell eines Forschers, keine medizinische Aussage.",
        source: "Quelle: Amin Sabry, „Der Baum der Gefühle“",
        sourceUrl: "https://www.aminsabry.net/%d8%b4%d8%ac%d8%b1%d8%a9-%d8%a7%d9%84%d9%85%d8%b4%d8%a7%d8%b9%d8%b1/",
        chest: "Brust · Äste",
        belly: "Bauch · Wurzeln",
        hint: "Tipp ein Gefühl am Baum an.",
        counterpart: "Sein Gegenstück",
        sideStrong: "Rechte Körperseite · stärker",
        sideWeak: "Linke Körperseite · schwächer",
        sideMid: "Mitte",
        all: "Alle {n} Gefühle",
        count: "Die Karte zählt 135 Gefühle und Sensoren. {n} davon sind hier.",
        heart: { name: "Das Herz", body: "Eine Blume in der Mitte des Baums, im Zentrum der Brust." },
        items: [
          { name: "Liebe", body: "Ein Ast in der Brust. Liebe spürst du dort, nicht im Bauch." },
          { name: "Hass", body: "Seine Sensoren sitzen im Bauch, darum dreht er dir den Magen um." },
          { name: "Angst", body: "Gehört zum Unbekannten und zur Zukunft. Sie sitzt in der Brust." },
          { name: "Trauer", body: "Gilt etwas, das schon geschehen oder verloren ist. Sie sitzt im Bauch." },
          { name: "Vertrauen ins Ungesehene", body: "Glaube und das Gefühl von Sicherheit sitzen in der Brust, auf den Ästen." },
          { name: "Frieden", body: "Sitzt im Bauch. Geht er verloren, merkt es der Magen zuerst." },
        ],
        alt: "Ein Ölbaum aus Licht am Rand eines stillen Wassers: Äste über der Oberfläche, Wurzeln darunter und eine Blume an der Wasserlinie",
        motions: {
          still: "Das Wasser wird still. Der Baum steht darin wie in einem Spiegel.",
          hold: "Alles bleibt an seinem Platz.",
          rise: "Ein Licht steigt auf.",
          open: "Die Lichter machen Platz, es wird weit.",
          circle: "Zwei Strömungen kreisen umeinander.",
          flow: "Licht läuft von den Wurzeln in die Äste.",
          shake: "Die Lichter rücken zusammen und zittern.",
          surge: "Das Wasser brandet auf.",
          sink: "Blätter und Lichter sinken langsam.",
          close: "Die Lichter ziehen sich zurück, es wird dunkler.",
          tower: "Die Krone reckt sich nach oben.",
          turn: "Die Lichter wenden sich von hier ab.",
        },
        ours: "Wie sich Licht und Wasser bewegen, ist unsere eigene Deutung.",
        search: "Gefühl suchen",
        found: "{n} gefunden",
        none: "Kein Gefühl mit diesem Namen.",
        deeper: "Tiefer tauchen",
      },
      eyebrow: "Sadaqah Jariyah · Open Source",
      title: ["Hinterlasse", "deinen Athar."],
      lead: "Athar heißt Spur. Dieses Werkzeug ist gebaut, damit das Gute weiterläuft, auch wenn die, die es gebaut haben, längst woanders sind.",
      word: "أثر",
      ayahLabel: "woher das Wort kommt",
      waysTitle: "Drei Wege, eine zu hinterlassen.",
      commitLabel: "der erste Commit",
    },
  },
  ar: {
    common: {
      skip: "انتقل إلى المحتوى",
      variant: "النسخة",
      fullSite: "الموقع كاملًا",
      github: "GitHub",
      developers: "المطوّرون",
      app: "التطبيق",
      privacy: "الخصوصية",
      blog: "المدوّنة",
      footer: "مجاني، بلا إعلانات ولا تتبّع، ومفتوح المصدر برخصة MIT.",
      city: "المدينة",
      next: "التالية",
      now: "الآن",
      sunrise: "الشروق",
      sunset: "الغروب",
      tryIt: "افتح الأدوات",
    },
    v1: {
      eyebrow: "اليوم، محسوبًا على جهازك",
      title: ["اليوم،", "بالدقيقة."],
      lead: "مواقيت الصلاة من موضع الشمس. بلا خادم، وبلا حساب، وبلا شيء يتتبّعك.",
      featTitle: "خمسة أشياء أُريد لها أن تبقى.",
      codeTitle: "تحقّق من الحساب بنفسك.",
      codeLead: "الحساب نفسه يعمل في التطبيق وفي الواجهة البرمجية وفي حزمة TypeScript. اختر مدينة من الأعلى وقارن.",
    },
    v2: {
      eyebrow: "القمر كما هو الليلة",
      title: ["القمر لا يطلب", "تسجيل دخول."],
      lead: "سطح حقيقي وطور حقيقي. الضوء عليه يأتي من الحساب نفسه الذي يُخرج المواقيت والتاريخ الهجري.",
      factsTitle: "الليلة",
      datesTitle: "ما هو قادم",
      featTitle: "خمسة أشياء أُريد لها أن تبقى.",
      birth: { title: "من نورٍ واحد تنمو شجرة.", lead: "الأثر ما يبقى بعدك، ويظل ينمو وإن مضيت في طريقك.", hint: "مرّر الصفحة لتنمو الشجرة، والمسها لتستجيب لك." },
      faces: { title: "ثمانية وجوه لقمر واحد", hint: "اختر وجهًا لترى متى يعود.", inDays: "بعد", today: "الليلة", days: "يومًا" },
      chapters: {
        roots: { name: "الحساب", title: "يُحسب على جهازك." },
        trunk: { name: "الميزات", title: "هنا في الموقع." },
        branches: { name: "الفكرة", title: "اقرأ، صلِّ، شارِك." },
        crown: { name: "التقويم", title: "تواريخ اليوم وآياته." },
        fruit: { name: "الواجهة البرمجية", title: "ابنِ عليها." },
        seeds: { name: "شارك", title: "ثلاث طرق للمساعدة." },
      },
    },
    v3: {
      emotions: {
        eyebrow: "فكرة تستحق النظر",
        title: "المشاعر شجرة.",
        lead: "جذورها في البطن، وأغصانها في الصدر، وفي وسطها القلب كأنه زهرة. في نموذج الباحث أمين صبري لكل شعور مكانه على هذه الشجرة. المس شعورًا لترى مكانه.",
        note: "هذا نموذج باحث، وليس ادّعاءً طبيًّا.",
        source: "المصدر: أمين صبري، «شجرة المشاعر»",
        sourceUrl: "https://www.aminsabry.net/%d8%b4%d8%ac%d8%b1%d8%a9-%d8%a7%d9%84%d9%85%d8%b4%d8%a7%d8%b9%d8%b1/",
        chest: "الصدر · الأغصان",
        belly: "البطن · الجذور",
        hint: "المس شعورًا على الشجرة.",
        counterpart: "ما يقابله",
        sideStrong: "الجهة اليمنى · أقوى",
        sideWeak: "الجهة اليسرى · أضعف",
        sideMid: "الوسط",
        all: "كل المشاعر ({n})",
        count: "تضم الخريطة ١٣٥ شعورًا ومستشعرًا، وهنا {n} منها.",
        heart: { name: "القلب", body: "زهرة في وسط الشجرة، في منتصف الصدر." },
        items: [
          { name: "الحب", body: "غصن في الصدر. تشعر به هناك، لا في البطن." },
          { name: "الكراهية", body: "مستشعراتها في البطن، ولهذا تشعر بها في بطنك." },
          { name: "الخوف", body: "يرتبط بالمجهول والمستقبل، ومكانه الصدر." },
          { name: "الحزن", body: "يكون على أمر وقع وانتهى أو شيء فُقد، ومكانه البطن." },
          { name: "الإيمان بالغيب", body: "الإيمان والشعور بالأمان في الصدر، على الأغصان." },
          { name: "السلام", body: "مكانه البطن. إذا فُقد كان البطن أول من يشعر." },
        ],
        alt: "شجرة زيتون من نور على حافة ماء ساكن: أغصانها فوق السطح وجذورها تحته، وعند خط الماء زهرة",
        motions: {
          still: "يسكن الماء، وتظهر الشجرة فيه كأنه مرآة.",
          hold: "كل شيء ثابت في مكانه.",
          rise: "نور واحد يصعد.",
          open: "تتباعد الأنوار ويتسع المكان.",
          circle: "تياران يدور أحدهما حول الآخر.",
          flow: "يسري النور من الجذور إلى الأغصان.",
          shake: "تتقارب الأنوار وترتجف.",
          surge: "يهيج الماء ويعلو موجه.",
          sink: "تهبط الأوراق والأنوار ببطء.",
          close: "تنكمش الأنوار ويخفت الضوء.",
          tower: "يمتد تاج الشجرة إلى الأعلى.",
          turn: "تبتعد الأنوار عن هذا المكان.",
        },
        ours: "أما حركة النور والماء فهي تصوّرنا نحن.",
        search: "ابحث عن شعور",
        found: "النتائج: {n}",
        none: "لا يوجد شعور بهذا الاسم.",
        deeper: "انزل أعمق",
      },
      eyebrow: "صدقة جارية · مفتوح المصدر",
      title: ["اترك", "أثرك."],
      lead: "الأثر ما يبقى بعدك. بُنيت هذه الأداة ليستمر خيرها، حتى بعد أن ينشغل عنها من بناها.",
      word: "أثر",
      ayahLabel: "من أين جاءت الكلمة",
      waysTitle: "ثلاث طرق لتترك أثرًا.",
      commitLabel: "أول إضافة",
    },
  },
};
