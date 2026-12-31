import type { Locale } from "~/lib/i18n";
import { SCREENS, type ShotKey } from "~/components/app/stage/screens";

/**
 * Seite /[locale]/app — die App "Athar". Texte folgen dem, was die App wirklich tut (`../mobile`, Version 1.4.0,
 * Build 28, 2026-12-23) und der Store-Beschreibung (`../mobile/docs/store-listing.md`). Ändert sich der
 * Funktionsumfang oder das Datenschutzverhalten der App, MUSS dieser Text mit (und lib/privacy-copy.ts).
 *
 * Zwei Versprechen, die hier nie brechen dürfen:
 * - Die App sammelt keine Daten (App-Store-Angabe "Data Not Collected").
 * - Das App-Repo ist privat: die App nie "Open Source" nennen (offen sind Kern, API, Website).
 *
 * Arabisch: an den arabischen Store-Text angelehnt; braucht wie dieser noch einen
 * muttersprachlichen Proofread.
 */

/** App-Store-Eintrag. */
export const APP_STORE_URL = "https://apps.apple.com/app/id6837805285";
export const APP_STORE_ID = "6837805285";

/**
 * Die Version, die der App Store gerade ausliefert. Sobald Apple 1.4.0 freigegeben hat: hier "1.4.0" eintragen —
 * dann verschwinden der Versionshinweis und alle Vermerke "ab Version 1.4" von selbst.
 */
export const APP_VERSION_LIVE: string = "1.2.0";
/** Die Version, die Bilder und Texte dieser Seite zeigen. */
export const APP_VERSION_SHOWN = "1.4.0";

const rank = (v: string) => v.split(".").reduce((n, part) => n * 1000 + Number(part), 0);
/** Ist eine Funktion, die mit `since` kam, schon im App Store? */
export const isLive = (since: string = "0.0.0") => rank(APP_VERSION_LIVE) >= rank(since);

/** "1.4.0" → "1.4", im Arabischen "١٫٤". */
export function versionLabel(v: string, l: Locale): string {
  const short = v.replace(/\.0$/, "");
  return l === "ar" ? short.replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]).replace(/\./g, "٫") : short;
}

/**
 * Google Play: der Eintrag ist vorbereitet (Paket `org.openathar.mobile`), aber noch nicht
 * veröffentlicht (Identitätsprüfung läuft). Sobald die App im Play Store live ist, PLAY_LIVE auf
 * true setzen — dann wird überall (App-Seite, Startseite, Fußzeile) aus "demnächst" ein
 * echter Play-Knopf samt QR-Code.
 */
export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=org.openathar.mobile";
export const PLAY_LIVE = false;

/** Die Stationen der Seite: was der Bildschirm zeigt, tritt dort aus dem Telefon. */
export type StopKey = "times" | "dua" | "qibla" | "tasbih";

export type AppCopy = {
  nav: string;
  /** Kurzer Aufruf in Kopfzeile und auf der Startseite. */
  getApp: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: [string, string];
  appName: string;
  lead: string;
  /** Kleine Zeile über dem Store-Namen im Knopf ("Download on the"). */
  storeKicker: string;
  ctaAria: string;
  playKicker: string;
  /** Für den Play-Knopf, sobald PLAY_LIVE. */
  playLiveKicker: string;
  /** Kurz, für die Fußzeile: "Google Play · coming soon". */
  playSoon: string;
  note: string;
  /** Solange der Store eine ältere Version hat ({live}, {shown}). */
  versionNote: string;
  /** Vermerk an einer Funktion, die erst {shown} bringt. */
  from: string;
  /** Apples Datenschutz-Etikett, wie es im Store der jeweiligen Sprache heißt. */
  noData: { label: string; body: string };
  qrHint: string;
  qrAria: string;
  iconAlt: string;
  facts: { k: string; v: string }[];
  /** `since`: ab dieser Version; `sinceNote` sagt, was genau, wenn es nicht das Ganze ist ({v}). */
  stops: Record<StopKey, { title: string; body: string; since?: string; sinceNote?: string }>;
  /** Unter der Qibla-Station: {city}, {deg}, {km}. */
  qiblaLine: string;
  city: string;
  /** Beschreibung des Sonnenbogens für Vorlesegeräte. */
  sunAria: string;
  chapters: Record<"features" | "privacy", { name: string; title: string }>;
  features: { title: string; body: string; since?: string; sinceNote?: string }[];
  sources: string;
  /** Beschreibung der Bilder. */
  shots: Record<ShotKey, string>;
  privacyLead: string;
  privacyPoints: string[];
  privacyLink: string;
  closing: string;
  /** Abschnitt auf der Startseite. */
  /** Abschnitt der Startseite: was es nur in der App gibt (was die Seite selbst kann: landing-copy.ts, `what`). */
  band: { eyebrow: string; title: string; lead: string; only: { title: string; body: string }[]; more: string };
};

/** "Berlin – Mekka: 137° von Norden, 4.130 km", mit den Zahlen, die auch auf dem Bildschirm stehen. */
export function qiblaLine(l: Locale): string {
  const c = appCopy[l];
  const { bearing, km } = SCREENS[l].city;
  const n = (v: number) => v.toLocaleString(l === "ar" ? "ar-EG" : l);
  return c.qiblaLine.replace("{city}", c.city).replace("{deg}", n(bearing)).replace("{km}", n(km));
}

export const appCopy: Record<Locale, AppCopy> = {
  en: {
    nav: "App",
    getApp: "Get the app",
    metaTitle: "Athar for iPhone — Prayer Times & Qibla",
    metaDescription: "Athar – Prayer Times & Qibla: prayer times calculated on your phone, Qibla on a 3D globe, the moon and the Hijri calendar, du’as through the day and a tasbih tree. Free, no ads, no account — and no data collected.",
    eyebrow: "The app · iPhone and iPad",
    title: ["Prayer times and Qibla,", "on your phone."],
    appName: "Athar – Prayer Times & Qibla",
    lead: "Athar (أثر) means “the trace you leave”. A prayer app built as a Sadaqah Jariyah: free for good, with no ads, no account and no tracking — and it collects no data at all.",
    storeKicker: "Download on the",
    ctaAria: "Download Athar on the App Store",
    playKicker: "Coming soon to",
    playLiveKicker: "Get it on",
    playSoon: "coming soon",
    note: "For iPhone and iPad. The Android version is being tested on Google Play.",
    versionNote: "The pictures show version {shown}. The App Store has version {live} at the moment; what is marked “from version {shown}” comes with the update.",
    from: "From version {v}",
    noData: {
      label: "Data Not Collected",
      body: "That is the privacy label on the App Store — and we mean it.",
    },
    qrHint: "On a computer? Point your phone camera at the code to open Athar in the store.",
    qrAria: "QR code: open Athar on the {store}",
    iconAlt: "Athar app icon",
    facts: [
      { k: "Platform", v: "iPhone, iPad · Android in testing" },
      { k: "Price", v: "Free" },
      { k: "Ads · account · tracking", v: "None" },
      { k: "Data collected", v: "None" },
      { k: "Languages", v: "8" },
    ],
    stops: {
      times: {
        title: "The day, reckoned by the sun.",
        body: "Athar works out the prayer times on your phone, for the place where you are. No internet needed. Ten calculation methods, or the usual one for your region.",
      },
      dua: {
        title: "A du’a for this hour.",
        body: "Seventy cards, from waking to the middle of the night. Each has the du’a, its source and a picture in the light of its hour.",
        since: "1.4.0",
      },
      qibla: {
        title: "The way to Makkah.",
        body: "Hold the phone flat and turn. The ring turns with you, the needle stays on the Kaaba, and the phone taps once when you face it.",
      },
      tasbih: {
        title: "A light for every count.",
        body: "A hundred counts make a full tree, and a new one begins. All of them stand in your garden, counted on your phone only.",
        since: "1.4.0",
        sinceNote: "The garden: from version {v}",
      },
    },
    qiblaLine: "{city} to Makkah: {deg}° from north, {km} km",
    city: "London",
    sunAria: "The path of the sun over London on 17 February 2027, with the six times from the screen",
    chapters: {
      features: { name: "Also inside", title: "What else the app does." },
      privacy: { name: "Privacy", title: "Your data stays on your phone." },
    },
    features: [
      {
        title: "Prayer reminders",
        body: "One for each prayer if you like, with a reminder before it and one for the iqama. Set on the phone itself: no push service, no server in between.",
      },
      {
        title: "Ramadan",
        body: "From 1 Sha’ban a countdown with the evening of the moon sighting. In Ramadan the time left to suhur and iftar, and the day of the fast.",
      },
      {
        title: "Moon and Hijri calendar",
        body: "Tonight’s real moon, the month at a glance, the Islamic dates and the Sunnah fasting days.",
      },
      { title: "Morning and evening adhkar", body: "Each with its counter and its source." },
      {
        title: "Du’as of the Prophets",
        body: "46 du’as the Qur’an quotes from 13 prophets, from Adam to Muhammad ﷺ, with their verses word for word.",
      },
      {
        title: "Your heart",
        body: "Choose what you feel, sad, afraid, angry, alone or grateful, and receive a verse of the Qur’an and a du’a for it.",
      },
      {
        title: "Two books",
        body: "Thirty signs: the verse as it was revealed, the world as it is measured. Signs not yet reviewed are marked as drafts.",
        since: "1.4.0",
        sinceNote: "Thirty signs with their pictures: from version {v}",
      },
      { title: "The 99 Names of Allah", body: "One for today, and all ninety-nine with their meaning." },
      {
        title: "Anywhere",
        body: "The prayer times of any city, calculated on your phone. Only the name you type leaves the phone, and it is not stored.",
      },
      { title: "On the home screen", body: "Four widgets: the next prayer, the moon tonight, a verse or du’a of the hour, your tasbih tree." },
      {
        title: "Eight languages",
        body: "English, Deutsch, العربية, Polski, Türkçe, Русский, Bosanski, اردو. Arabic and Urdu run from right to left.",
      },
    ],
    sources: "Qur’an text: Tanzil Project (tanzil.net). Translations of the meanings: QuranEnc.com. Du’as and dhikr are quoted from the hadith collections, each with its number. The meanings of the du’as were written for Athar and are still being reviewed.",
    shots: {
      moon: "The Prayer screen in Athar: Hijri date, the moon and the time left to iftar",
      times: "The Prayer screen in Athar: the six times of the day in London",
      dua: "The Prayer screen in Athar: du’as through the day, the card for the evening",
      qibla: "The Qibla screen in Athar: a compass ring around the Earth, seen from London",
      tasbih: "The Tasbih screen in Athar: a glowing tree and a string of beads, 31 of 34",
    },
    privacyLead: "Athar does not know who you are or where you are. Everything that needs your location is worked out on the phone itself.",
    privacyPoints: [
      "Your location never leaves the phone.",
      "The only thing the app sends is the text you type into the city search — to api.openathar.org, to find the place. Never your coordinates, and it is not stored.",
      "No analytics, no crash reporting, no advertising, no account.",
      "Prayer reminders are local notifications — no push service.",
    ],
    privacyLink: "Read the full privacy policy",
    closing: "Free. No ads. No data collected.",
    band: {
      eyebrow: "The app · iPhone and iPad",
      title: "Only in the app.",
      lead: "Some things need the phone in your hand. That is why these are only in the app, free, with no ads and no data collected.",
      only: [
        { title: "Tasbih", body: "Every count lights up a part of the tree. A hundred make it whole." },
        { title: "Qibla compass", body: "Hold the phone flat and turn until the needle points to the Kaaba." },
        { title: "Prayer reminders", body: "One for each prayer, set on the phone itself, with no push service." },
        { title: "Adhkar with a counter", body: "Morning and evening, each with its source." },
        { title: "Your heart", body: "Choose what you feel and receive a verse of the Qur’an and a du’a." },
        { title: "Widgets", body: "The next prayer and the moon on your home screen." },
      ],
      more: "More about the app",
    },
  },
  de: {
    nav: "App",
    getApp: "App laden",
    metaTitle: "Athar fürs iPhone — Gebetszeiten & Qibla",
    metaDescription: "Athar – Gebetszeiten & Qibla: Gebetszeiten auf dem Telefon berechnet, Qibla auf einem 3D-Globus, Mond und Hijri-Kalender, Du’as durch den Tag und ein Tasbih-Baum. Kostenlos, ohne Werbung, ohne Konto — und ohne Datenerfassung.",
    eyebrow: "Die App · iPhone und iPad",
    title: ["Gebetszeiten und Qibla,", "auf deinem Telefon."],
    appName: "Athar – Gebetszeiten & Qibla",
    lead: "Athar (أثر) heißt „die Spur, die du hinterlässt“. Eine Gebets-App, gebaut als Sadaqah Jariyah: dauerhaft kostenlos, ohne Werbung, ohne Konto und ohne Tracking — und sie erfasst überhaupt keine Daten.",
    storeKicker: "Laden im",
    ctaAria: "Athar im App Store laden",
    playKicker: "Demnächst bei",
    playLiveKicker: "Jetzt bei",
    playSoon: "demnächst",
    note: "Für iPhone und iPad. Die Android-Version wird bei Google Play getestet.",
    versionNote: "Die Bilder zeigen Version {shown}. Im App Store liegt im Moment Version {live}; was mit „ab Version {shown}“ markiert ist, kommt mit dem Update.",
    from: "Ab Version {v}",
    noData: {
      label: "Keine Daten erfasst",
      body: "So steht es im Datenschutz-Etikett im App Store — und so meinen wir es.",
    },
    qrHint: "Am Computer? Richte die Kamera deines Handys auf den Code, um Athar im Store zu öffnen.",
    qrAria: "QR-Code: Athar im {store} öffnen",
    iconAlt: "App-Symbol von Athar",
    facts: [
      { k: "Plattform", v: "iPhone, iPad · Android im Test" },
      { k: "Preis", v: "Kostenlos" },
      { k: "Werbung · Konto · Tracking", v: "Keins" },
      { k: "Erfasste Daten", v: "Keine" },
      { k: "Sprachen", v: "8" },
    ],
    stops: {
      times: {
        title: "Der Tag, nach der Sonne gerechnet.",
        body: "Athar rechnet die Gebetszeiten auf deinem Telefon aus, für den Ort, an dem du bist. Ganz ohne Internet. Zehn Berechnungsmethoden, oder die übliche für deine Region.",
      },
      dua: {
        title: "Ein Du’a für diese Stunde.",
        body: "Siebzig Karten, vom Aufwachen bis in die Nacht. Jede mit dem Du’a, seiner Quelle und einem Bild im Licht ihrer Stunde.",
        since: "1.4.0",
      },
      qibla: {
        title: "Der Weg nach Mekka.",
        body: "Halte das Telefon flach und dreh dich. Der Ring dreht sich mit, die Nadel bleibt bei der Kaaba, und das Telefon tickt einmal, sobald du zu ihr schaust.",
      },
      tasbih: {
        title: "Ein Licht für jede Zählung.",
        body: "Hundert Zählungen ergeben einen vollen Baum, dann beginnt ein neuer. Alle stehen in deinem Garten, gezählt nur auf deinem Telefon.",
        since: "1.4.0",
        sinceNote: "Der Garten: ab Version {v}",
      },
    },
    qiblaLine: "{city} – Mekka: {deg}° von Norden, {km} km",
    city: "Berlin",
    sunAria: "Der Weg der Sonne über Berlin am 17. Februar 2027, mit den sechs Zeiten vom Bildschirm",
    chapters: {
      features: { name: "Auch darin", title: "Was die App noch kann." },
      privacy: { name: "Datenschutz", title: "Deine Daten bleiben auf deinem Telefon." },
    },
    features: [
      {
        title: "Gebetserinnerungen",
        body: "Auf Wunsch eine für jedes Gebet, dazu eine Erinnerung vorher und eine für die Iqama. Auf dem Telefon selbst eingestellt: kein Push-Dienst, kein Server dazwischen.",
      },
      {
        title: "Ramadan",
        body: "Ab dem 1. Scha’ban ein Countdown mit dem Abend der Mondsichtung. Im Ramadan die Zeit bis Suhur und Iftar und der Fastentag.",
      },
      {
        title: "Mond und Hijri-Kalender",
        body: "Der echte Mond heute Nacht, der Monat auf einen Blick, die islamischen Daten und die Fastentage der Sunnah.",
      },
      { title: "Morgen- und Abend-Adhkar", body: "Jedes mit seinem Zähler und seiner Quelle." },
      {
        title: "Du’as der Propheten",
        body: "46 Du’as, die der Qur’an von 13 Propheten zitiert, von Adam bis Muhammad ﷺ, mit ihren Versen im Wortlaut.",
      },
      {
        title: "Dein Herz",
        body: "Wähle, was du fühlst, traurig, ängstlich, wütend, allein oder dankbar, und erhalte dazu einen Vers aus dem Qur’an und ein Du’a.",
      },
      {
        title: "Zwei Bücher",
        body: "Dreißig Zeichen: der Vers, wie er offenbart wurde, und die Welt, wie sie gemessen wird. Noch nicht geprüfte sind als Entwurf markiert.",
        since: "1.4.0",
        sinceNote: "Dreißig Zeichen mit ihren Bildern: ab Version {v}",
      },
      { title: "Die 99 Namen Allahs", body: "Einer für heute, und alle neunundneunzig mit ihrer Bedeutung." },
      {
        title: "Anderswo",
        body: "Die Gebetszeiten jeder Stadt, auf deinem Telefon berechnet. Nur der Name, den du eintippst, verlässt das Telefon, und er wird nicht gespeichert.",
      },
      { title: "Auf dem Home-Bildschirm", body: "Vier Widgets: das nächste Gebet, der Mond heute Nacht, ein Vers oder Du’a der Stunde, dein Tasbih-Baum." },
      {
        title: "Acht Sprachen",
        body: "Deutsch, English, العربية, Polski, Türkçe, Русский, Bosanski, اردو. Arabisch und Urdu laufen von rechts nach links.",
      },
    ],
    sources: "Qur’an-Text: Tanzil Project (tanzil.net). Übersetzungen der Bedeutungen: QuranEnc.com. Du’as und Dhikr sind aus den Hadith-Sammlungen zitiert, jedes mit seiner Nummer. Die Bedeutungen der Du’as wurden für Athar geschrieben und werden noch geprüft.",
    shots: {
      moon: "Der Gebets-Bildschirm in Athar: Hijri-Datum, der Mond und die Zeit bis zum Iftar",
      times: "Der Gebets-Bildschirm in Athar: die sechs Zeiten des Tages in Berlin",
      dua: "Der Gebets-Bildschirm in Athar: Bittgebete durch den Tag, die Karte für den Abend",
      qibla: "Der Qibla-Bildschirm in Athar: ein Kompassring um die Erde, von Berlin aus gesehen",
      tasbih: "Der Tasbih-Bildschirm in Athar: ein leuchtender Baum und eine Gebetskette, 31 von 34",
    },
    privacyLead: "Athar weiß nicht, wer du bist und wo du bist. Alles, was deinen Standort braucht, wird auf dem Telefon selbst ausgerechnet.",
    privacyPoints: [
      "Dein Standort verlässt das Telefon nie.",
      "Das Einzige, was die App sendet, ist der Text, den du in die Städtesuche tippst — an api.openathar.org, um den Ort zu finden. Nie deine Koordinaten, und er wird nicht gespeichert.",
      "Keine Analyse, keine Absturzberichte, keine Werbung, kein Konto.",
      "Gebetserinnerungen sind lokale Benachrichtigungen — kein Push-Dienst.",
    ],
    privacyLink: "Die ganze Datenschutzerklärung lesen",
    closing: "Kostenlos. Ohne Werbung. Ohne Datenerfassung.",
    band: {
      eyebrow: "Die App · iPhone und iPad",
      title: "Nur in der App.",
      lead: "Manches braucht das Telefon in deiner Hand. Diese Dinge gibt es deshalb nur in der App, kostenlos, ohne Werbung und ohne Datenerfassung.",
      only: [
        { title: "Tasbih", body: "Jede Zählung lässt am Baum ein Licht aufgehen. Hundert ergeben einen vollen Baum." },
        { title: "Qibla-Kompass", body: "Halte das Telefon flach und dreh dich, bis die Nadel zur Kaaba zeigt." },
        { title: "Gebetserinnerungen", body: "Für jedes Gebet, auf dem Telefon selbst eingestellt, ohne Push-Dienst." },
        { title: "Adhkar mit Zähler", body: "Morgens und abends, jedes mit seiner Quelle." },
        { title: "Dein Herz", body: "Wähle, was du fühlst, und erhalte einen Vers aus dem Qur’an und ein Du’a." },
        { title: "Widgets", body: "Das nächste Gebet und der Mond auf dem Home-Bildschirm." },
      ],
      more: "Mehr über die App",
    },
  },
  ar: {
    nav: "التطبيق",
    getApp: "حمّل التطبيق",
    metaTitle: "أثر على آيفون — مواقيت الصلاة والقبلة",
    metaDescription: "أثر: مواقيت الصلاة والقبلة — مواقيت تُحسب على هاتفك، والقبلة على كرة أرضية ثلاثية الأبعاد، والقمر والتقويم الهجري، وأدعية اليوم والليلة، وشجرة التسبيح. مجاني، بلا إعلانات ولا حساب، ولا يجمع أي بيانات.",
    eyebrow: "التطبيق · آيفون وآيباد",
    title: ["مواقيت الصلاة والقبلة", "على هاتفك."],
    appName: "أثر: مواقيت الصلاة والقبلة",
    lead: "«أثر» هو الأثر الذي تتركه. تطبيق للصلاة مبنيّ صدقةً جارية: مجاني دائمًا، بلا إعلانات، بلا حساب، وبلا تتبّع — ولا يجمع أي بيانات على الإطلاق.",
    storeKicker: "حمّله من",
    ctaAria: "حمّل «أثر» من App Store",
    playKicker: "قريبًا على",
    playLiveKicker: "حمّله من",
    playSoon: "قريبًا",
    note: "للآيفون والآيباد. ونسخة أندرويد قيد الاختبار على Google Play.",
    versionNote: "تعرض الصور الإصدار {shown}. والمتاح في App Store الآن هو الإصدار {live}؛ وما كُتب عنده «من الإصدار {shown}» يأتي مع التحديث.",
    from: "من الإصدار {v}",
    noData: {
      label: "لا يتم جمع البيانات",
      body: "هذا ما يقوله ملصق الخصوصية في App Store — ونحن نعنيه.",
    },
    qrHint: "على الحاسوب؟ وجّه كاميرا هاتفك نحو الرمز لفتح «أثر» في المتجر.",
    qrAria: "رمز QR: افتح «أثر» في {store}",
    iconAlt: "أيقونة تطبيق أثر",
    facts: [
      { k: "المنصّة", v: "آيفون وآيباد · أندرويد قيد الاختبار" },
      { k: "السعر", v: "مجاني" },
      { k: "إعلانات · حساب · تتبّع", v: "لا شيء" },
      { k: "البيانات المجموعة", v: "لا شيء" },
      { k: "اللغات", v: "٨" },
    ],
    stops: {
      times: {
        title: "اليوم محسوبًا بالشمس.",
        body: "يحسب «أثر» مواقيت الصلاة على هاتفك، للمكان الذي أنت فيه، دون حاجة إلى إنترنت. عشر طرق حساب، أو الطريقة المعتادة في منطقتك.",
      },
      dua: {
        title: "دعاء لهذه الساعة.",
        body: "سبعون بطاقة، من الاستيقاظ إلى جوف الليل. في كل بطاقة الدعاء ومصدره وصورة بضوء ساعتها.",
        since: "1.4.0",
      },
      qibla: {
        title: "الطريق إلى مكة.",
        body: "أمسك الهاتف أفقيًّا ودُر معه. تدور الحلقة معك، وتبقى الإبرة نحو الكعبة، ويهتزّ الهاتف مرة واحدة حين تستقبلها.",
      },
      tasbih: {
        title: "ضوء لكل تسبيحة.",
        body: "مئة تسبيحة تُتمّ شجرة، ثم تبدأ شجرة جديدة. وكلها تقف في بستانك، وتُعَدّ على هاتفك وحده.",
        since: "1.4.0",
        sinceNote: "البستان: من الإصدار {v}",
      },
    },
    qiblaLine: "من {city} إلى مكة: {deg}° من الشمال، {km} كم",
    city: "دبي",
    sunAria: "مسار الشمس فوق دبي يوم ١٧ فبراير ٢٠٢٧، مع المواقيت الستة التي على الشاشة",
    chapters: {
      features: { name: "وفيه أيضًا", title: "ما الذي يقدّمه التطبيق أيضًا." },
      privacy: { name: "الخصوصية", title: "تبقى بياناتك على هاتفك." },
    },
    features: [
      {
        title: "تذكير بالصلاة",
        body: "تذكير لكل صلاة إن شئت، ومعه تذكير قبلها وتذكير بالإقامة. يُضبط على الهاتف نفسه: بلا خدمة دفع وبلا خادم وسيط.",
      },
      {
        title: "رمضان",
        body: "من أول شعبان عدّ تنازلي مع مساء تحرّي الهلال. وفي رمضان الوقت المتبقي حتى السحور والإفطار، ويوم الصيام.",
      },
      {
        title: "القمر والتقويم الهجري",
        body: "قمر الليلة الحقيقي، والشهر في لمحة، والمناسبات الإسلامية وأيام الصيام المسنونة.",
      },
      { title: "أذكار الصباح والمساء", body: "لكل ذكر عدّاده ومصدره." },
      {
        title: "أدعية الأنبياء",
        body: "٤٦ دعاءً حكاها القرآن عن ١٣ نبيًّا، من آدم إلى محمد ﷺ، مع آياتها بنصّها.",
      },
      {
        title: "قلبك",
        body: "اختر ما تشعر به، من حزن أو خوف أو غضب أو وحدة أو شكر، فتجد له آية من القرآن ودعاءً.",
      },
      {
        title: "كتابان",
        body: "ثلاثون بطاقة: الآية كما أُنزلت، والعالَم كما يُقاس. وما لم يُراجَع بعد فعليه علامة مسوّدة.",
        since: "1.4.0",
        sinceNote: "الثلاثون مع صورها: من الإصدار {v}",
      },
      { title: "أسماء الله الحسنى", body: "اسم لهذا اليوم، والأسماء التسعة والتسعون كلها مع معانيها." },
      {
        title: "في مكان آخر",
        body: "مواقيت الصلاة لأي مدينة، تُحسب على هاتفك. لا يغادر الهاتفَ إلا الاسم الذي تكتبه، ولا يُحفظ.",
      },
      { title: "على الشاشة الرئيسية", body: "أربع أدوات: الصلاة التالية، وقمر الليلة، وآية أو دعاء الساعة، وشجرة تسبيحك." },
      {
        title: "ثماني لغات",
        body: "العربية، English، Deutsch، Polski، Türkçe، Русский، Bosanski، اردو. والعربية والأردية من اليمين إلى اليسار.",
      },
    ],
    sources: "نص القرآن: مشروع تنزيل (tanzil.net). ترجمات المعاني: QuranEnc.com. الأدعية والأذكار منقولة من كتب الحديث، ولكلٍّ منها رقمه. أما معاني الأدعية باللغات الأخرى فكُتبت لأجل «أثر» وما زالت قيد المراجعة.",
    shots: {
      moon: "شاشة الصلاة في «أثر»: التاريخ الهجري والقمر والوقت المتبقي حتى الإفطار",
      times: "شاشة الصلاة في «أثر»: مواقيت اليوم الستة في دبي",
      dua: "شاشة الصلاة في «أثر»: أدعية اليوم والليلة، بطاقة المساء",
      qibla: "شاشة القبلة في «أثر»: حلقة بوصلة حول الأرض، من دبي",
      tasbih: "شاشة التسبيح في «أثر»: شجرة مضيئة ومسبحة، ٣١ من ٣٤",
    },
    privacyLead: "لا يعرف «أثر» من أنت ولا أين أنت. كل ما يحتاج إلى موقعك يُحسب على الهاتف نفسه.",
    privacyPoints: [
      "لا يغادر موقعك الهاتف أبدًا.",
      "الشيء الوحيد الذي يرسله التطبيق هو النص الذي تكتبه في بحث المدن — إلى api.openathar.org لإيجاد المكان. لا إحداثياتك أبدًا، ولا يُحفظ.",
      "لا تحليلات، ولا تقارير أعطال، ولا إعلانات، ولا حساب.",
      "التذكير بالصلاة إشعارات محلية — بلا خدمة دفع.",
    ],
    privacyLink: "اقرأ سياسة الخصوصية كاملة",
    closing: "مجاني. بلا إعلانات. لا يجمع أي بيانات.",
    band: {
      eyebrow: "التطبيق · آيفون وآيباد",
      title: "في التطبيق وحده.",
      lead: "بعض الأشياء تحتاج إلى الهاتف في يدك، ولذلك تجدها في التطبيق وحده، مجانًا، بلا إعلانات ولا جمع للبيانات.",
      only: [
        { title: "التسبيح", body: "مع كل تسبيحة يضيء جزء من الشجرة، وبمئة تكتمل." },
        { title: "بوصلة القبلة", body: "أمسك الهاتف أفقيًّا ودُر حتى تشير الإبرة إلى الكعبة." },
        { title: "تذكير بالصلاة", body: "لكل صلاة إن شئت، يُضبط على الهاتف نفسه بلا خادم وسيط." },
        { title: "أذكار بعدّاد", body: "في الصباح والمساء، ولكل ذكر مصدره." },
        { title: "قلبك", body: "اختر ما تشعر به، فتجد له آية من القرآن ودعاءً." },
        { title: "أدوات الشاشة", body: "الصلاة التالية والقمر على شاشتك الرئيسية." },
      ],
      more: "المزيد عن التطبيق",
    },
  },
  pl: {
    nav: "Aplikacja",
    getApp: "Pobierz aplikację",
    metaTitle: "Athar na iPhone’a – czasy modlitw i kierunek modlitwy",
    metaDescription: "Athar – czasy modlitw i kierunek modlitwy: telefon oblicza czasy modlitw, a globus 3D wskazuje kierunek Mekki. W aplikacji znajdziesz też fazy księżyca, kalendarz hidżry, du’a na różne pory dnia i drzewo tasbih. Za darmo, bez reklam, bez konta i bez gromadzenia danych.",
    eyebrow: "Aplikacja · iPhone i iPad",
    title: ["Czasy modlitw i kierunek modlitwy", "w twoim telefonie."],
    appName: "Athar – czasy modlitw i kierunek modlitwy",
    lead: "Athar (أثر) znaczy „ślad, który zostawiasz”. Ta aplikacja do modlitwy powstała jako sadaka dżarija. Zawsze będzie bezpłatna. Nie ma w niej reklam, nie potrzebujesz konta i nikt cię nie śledzi. Aplikacja nie gromadzi żadnych danych.",
    storeKicker: "Pobierz w",
    ctaAria: "Pobierz Athar w App Store",
    playKicker: "Wkrótce w",
    playLiveKicker: "Pobierz z",
    playSoon: "wkrótce",
    note: "Na iPhone’a i iPada. Trwają testy wersji na Androida w Google Play. Zrzuty ekranu pokazują angielską wersję aplikacji, ale możesz z niej korzystać także po polsku.",
    versionNote: "Zrzuty ekranu pokazują wersję {shown}. W App Store jest teraz dostępna wersja {live}. Funkcje z dopiskiem „Od wersji {shown}” pojawią się wraz z aktualizacją.",
    from: "Od wersji {v}",
    noData: {
      label: "Dane nie są gromadzone",
      body: "Tak brzmi etykieta prywatności w App Store. I dokładnie tak jest.",
    },
    qrHint: "Czytasz to na komputerze? Skieruj aparat telefonu na kod, aby otworzyć Athar w sklepie.",
    qrAria: "Kod QR: otwórz Athar w {store}",
    iconAlt: "Ikona aplikacji Athar",
    facts: [
      { k: "Platforma", v: "iPhone, iPad · wersja na Androida w trakcie testów" },
      { k: "Cena", v: "Za darmo" },
      { k: "Reklamy · konto · śledzenie", v: "Brak" },
      { k: "Gromadzone dane", v: "Żadne" },
      { k: "Języki", v: "8" },
    ],
    stops: {
      times: {
        title: "Dzień w rytmie słońca.",
        body: "Athar oblicza na telefonie czasy modlitw dla miejsca, w którym jesteś. Nie potrzebujesz internetu. Możesz wybrać jedną z dziesięciu metod obliczeń albo skorzystać z metody przyjętej w twoim regionie.",
      },
      dua: {
        title: "Du’a na tę godzinę.",
        body: "Siedemdziesiąt kart, od przebudzenia aż po środek nocy. Na każdej znajdziesz tekst du’a, źródło i ilustrację w świetle danej pory dnia lub nocy.",
        since: "1.4.0",
      },
      qibla: {
        title: "Droga do Mekki.",
        body: "Trzymaj telefon płasko i powoli się obracaj. Pierścień obraca się razem z tobą, a igła cały czas wskazuje Kaabę. Gdy zwrócisz się w jej stronę, telefon raz lekko zawibruje.",
      },
      tasbih: {
        title: "Jedno światło na każde powtórzenie.",
        body: "Po stu powtórzeniach drzewo jest już w pełni wyrośnięte i zaczyna rosnąć następne. Wszystkie drzewa zostają w twoim ogrodzie. Ich liczbę zapisuje tylko twój telefon.",
        since: "1.4.0",
        sinceNote: "Ogród: od wersji {v}",
      },
    },
    qiblaLine: "{city} – Mekka: {deg}° od północy, {km} km",
    city: "Londyn",
    sunAria: "Droga słońca nad Londynem 17 lutego 2027 roku. Zaznaczono na niej sześć godzin widocznych na ekranie.",
    chapters: {
      features: { name: "Co jeszcze", title: "Co jeszcze potrafi aplikacja." },
      privacy: { name: "Prywatność", title: "Twoje dane zostają w telefonie." },
    },
    features: [
      {
        title: "Przypomnienia o modlitwie",
        body: "Możesz ustawić powiadomienie na porę każdej modlitwy, a także wcześniejsze przypomnienie i osobne powiadomienie na czas iqamy. Wszystko ustawiasz na telefonie, bez usługi push i bez pośrednictwa serwera.",
      },
      {
        title: "Ramadan",
        body: "Od 1 szabana aplikacja odlicza czas do ramadanu i wskazuje wieczór wypatrywania półksiężyca. W ramadanie pokazuje, ile czasu zostało do końca suhuru i do iftaru oraz który to dzień postu.",
      },
      {
        title: "Księżyc i kalendarz hidżry",
        body: "Prawdziwy księżyc tej nocy, cały miesiąc na jednym widoku, daty islamskie i dni postu według sunny.",
      },
      { title: "Poranne i wieczorne azkary", body: "Każdy ze swoim licznikiem i źródłem." },
      {
        title: "Du’a proroków",
        body: "46 du’a, które Koran przytacza ze słów 13 proroków, od Adama do Muhammada ﷺ, z dosłownym tekstem wersetów.",
      },
      {
        title: "Twoje serce",
        body: "Wybierz, co czujesz: smutek, lęk, złość, samotność albo wdzięczność. Dostaniesz na to werset Koranu i du’a.",
      },
      {
        title: "Dwie księgi",
        body: "Trzydzieści znaków: werset taki, jak został objawiony, i świat taki, jak go mierzymy. Znaki jeszcze niesprawdzone są oznaczone jako szkice.",
        since: "1.4.0",
        sinceNote: "Trzydzieści znaków z obrazami: od wersji {v}",
      },
      { title: "99 imion Allaha", body: "Jedno na dziś i wszystkie dziewięćdziesiąt dziewięć ze znaczeniem." },
      {
        title: "Gdziekolwiek",
        body: "Czasy modlitw w dowolnym mieście, obliczone na telefonie. Z telefonu wychodzi tylko wpisana nazwa miasta i nie jest ona nigdzie zapisywana.",
      },
      { title: "Na ekranie początkowym", body: "Cztery widżety: następna modlitwa, księżyc tej nocy, werset lub du’a na tę godzinę i twoje drzewo tasbih." },
      {
        title: "Osiem języków",
        body: "Polski, English, Deutsch, العربية, Türkçe, Русский, Bosanski, اردو. Arabski i urdu biegną od prawej do lewej.",
      },
    ],
    sources: "Tekst Koranu: Tanzil Project (tanzil.net). Przekłady znaczeń: QuranEnc.com, po polsku Jan Murza Tarak Buczacki, 1858 (pl.wikisource.org). Du’a i dhikr są cytowane ze zbiorów hadisów, każde z numerem. Znaczenia du’a napisano dla Athar i wciąż są sprawdzane.",
    shots: {
      moon: "Ekran modlitwy w Athar: data hidżry, księżyc i czas do iftaru",
      times: "Ekran modlitwy w Athar: sześć czasów dnia w Londynie",
      dua: "Ekran modlitwy w Athar: du’a przez cały dzień, karta na wieczór",
      qibla: "Ekran kierunku modlitwy w Athar: pierścień kompasu wokół Ziemi widzianej z Londynu",
      tasbih: "Ekran tasbih w Athar: świecące drzewo i sznur paciorków, 31 z 34",
    },
    privacyLead: "Athar nie wie, kim jesteś ani gdzie jesteś. Wszystko, do czego potrzebna jest twoja lokalizacja, liczy się w samym telefonie.",
    privacyPoints: [
      "Twoja lokalizacja nigdy nie opuszcza telefonu.",
      "Aplikacja wysyła tylko jedno: tekst, który wpisujesz w wyszukiwarkę miast. Trafia do api.openathar.org, żeby znaleźć miejsce. Nigdy nie są to twoje współrzędne i nic nie jest zapisywane.",
      "Bez analityki, bez raportów o awariach, bez reklam, bez konta.",
      "Przypomnienia o modlitwie to powiadomienia lokalne, bez usługi push.",
    ],
    privacyLink: "Przeczytaj całą politykę prywatności",
    closing: "Za darmo. Bez reklam. Bez gromadzenia danych.",
    band: {
      eyebrow: "Aplikacja · iPhone i iPad",
      title: "Tylko w aplikacji.",
      lead: "Do niektórych rzeczy trzeba mieć telefon w ręce. Dlatego są tylko w aplikacji, za darmo, bez reklam i bez gromadzenia danych.",
      only: [
        { title: "Tasbih", body: "Każde powtórzenie rozświetla część drzewa. Po stu powtórzeniach świeci już całe drzewo." },
        { title: "Kompas wskazujący kierunek modlitwy", body: "Trzymaj telefon płasko i obracaj się, aż igła wskaże Kaabę." },
        { title: "Przypomnienia o modlitwie", body: "Na każdą modlitwę możesz ustawić osobne przypomnienie. Działa na telefonie, bez usługi push." },
        { title: "Azkary z licznikiem", body: "Na rano i na wieczór. Przy każdym znajdziesz źródło." },
        { title: "Twoje serce", body: "Wybierz, co czujesz, a dostaniesz werset Koranu i du’a." },
        { title: "Widżety", body: "Następna modlitwa i księżyc na ekranie początkowym." },
      ],
      more: "Więcej o aplikacji",
    },
  },
  tr: {
    nav: "Uygulama",
    getApp: "Uygulamayı indir",
    metaTitle: "iPhone için Athar – Namaz Vakitleri ve Kıble",
    metaDescription: "Athar – Namaz Vakitleri ve Kıble: telefonunda hesaplanan namaz vakitleri, 3B kürede kıble, ay ve hicri takvim, gün boyu dualar ve bir tesbih ağacı. Ücretsiz, reklamsız, hesapsız; hiçbir veri toplanmaz.",
    eyebrow: "Uygulama · iPhone ve iPad",
    title: ["Namaz vakitleri ve kıble,", "telefonunda."],
    appName: "Athar – Namaz Vakitleri ve Kıble",
    lead: "Athar (أثر), “geride bıraktığın iz” demektir. Sadaka-i cariye olarak yapılmış bir namaz uygulaması: hep ücretsiz, reklam yok, hesap yok, takip yok. Hiçbir veri toplamaz.",
    storeKicker: "Hemen indir",
    ctaAria: "Athar’ı App Store’dan indir",
    playKicker: "Çok yakında",
    playLiveKicker: "Hemen indir",
    playSoon: "yakında",
    note: "iPhone ve iPad için. Android sürümü Google Play’de test ediliyor. Resimlerde uygulamanın İngilizcesi görünüyor; telefonunda Türkçe de çalışır.",
    versionNote: "Resimler {shown} sürümünü gösteriyor. App Store’da şu an {live} sürümü var; “{shown} sürümünden itibaren” notu olanlar güncellemeyle gelecek.",
    from: "{v} sürümünden itibaren",
    noData: {
      label: "Veriler Toplanmaz",
      body: "App Store’daki gizlilik etiketinde böyle yazıyor. Gerçekten de öyle.",
    },
    qrHint: "Bilgisayarda mısın? Athar’ı mağazada açmak için telefonunun kamerasını koda tut.",
    qrAria: "QR kod: Athar’ı mağazada aç ({store})",
    iconAlt: "Athar uygulama simgesi",
    facts: [
      { k: "Platform", v: "iPhone, iPad · Android test aşamasında" },
      { k: "Fiyat", v: "Ücretsiz" },
      { k: "Reklam · hesap · takip", v: "Yok" },
      { k: "Toplanan veri", v: "Yok" },
      { k: "Dil sayısı", v: "8" },
    ],
    stops: {
      times: {
        title: "Güneşe göre hesaplanan gün.",
        body: "Athar, namaz vakitlerini bulunduğun yer için telefonunda hesaplar. İnternet gerekmez. On hesaplama yönteminden birini ya da bölgende kullanılanı seçebilirsin.",
      },
      dua: {
        title: "Bu saat için bir dua.",
        body: "Uyanıştan gece yarısına kadar yetmiş kart. Her birinde bir dua, kaynağı ve kendi saatinin ışığında bir resim.",
        since: "1.4.0",
      },
      qibla: {
        title: "Mekke’ye giden yol.",
        body: "Telefonu düz tut ve dön. Halka seninle döner, ibre Kâbe’yi gösterir; Kâbe’ye yöneldiğinde telefon bir kez hafifçe titreşir.",
      },
      tasbih: {
        title: "Her zikirde bir ışık.",
        body: "Yüz zikirde bir ağaç tamamlanır, sonra yenisi başlar. Hepsi bahçende durur ve yalnızca telefonunda sayılır.",
        since: "1.4.0",
        sinceNote: "Bahçe: {v} sürümünden itibaren",
      },
    },
    qiblaLine: "{city} – Mekke: kuzeyden {deg}°, {km} km",
    city: "Londra",
    sunAria: "Güneşin 17 Şubat 2027’de Londra üzerindeki yolu, ekrandaki altı vakitle",
    chapters: {
      features: { name: "Dahası", title: "Uygulamada başka neler var." },
      privacy: { name: "Gizlilik", title: "Verilerin telefonunda kalır." },
    },
    features: [
      {
        title: "Namaz hatırlatmaları",
        body: "İstersen her namaz için; ayrıca vakitten önce bir hatırlatma ve kamet için bir tane daha. Doğrudan telefonunda kurulur: ne push hizmeti var ne de aracı bir sunucu.",
      },
      {
        title: "Ramazan",
        body: "1 Şaban’dan itibaren geri sayım ve hilalin gözleneceği akşam. Ramazan’da imsaka ve iftara kalan süre ile orucun kaçıncı günü olduğu.",
      },
      {
        title: "Ay ve hicri takvim",
        body: "Bu gecenin gerçek ayı, bir bakışta bütün ay, İslami günler ve sünnet oruçları.",
      },
      { title: "Sabah ve akşam zikirleri", body: "Her birinin kendi sayacı ve kaynağı var." },
      {
        title: "Peygamberlerin duaları",
        body: "Kur’an’ın, Hz. Âdem’den Hz. Muhammed’e ﷺ kadar 13 peygamberden aktardığı 46 dua, ayetleriyle birlikte, kelimesi kelimesine.",
      },
      {
        title: "Kalbin",
        body: "Ne hissettiğini seç: üzgün, korkmuş, öfkeli, yalnız ya da şükür dolu. Karşına ona uygun bir ayet ve bir dua çıksın.",
      },
      {
        title: "İki kitap",
        body: "Otuz işaret: indirildiği gibi ayet, ölçüldüğü gibi dünya. Henüz incelenmemiş olanlar taslak olarak işaretli.",
        since: "1.4.0",
        sinceNote: "Resimleriyle otuz işaret: {v} sürümünden itibaren",
      },
      { title: "Allah’ın 99 ismi", body: "Bugün için bir isim ve anlamlarıyla doksan dokuzunun tamamı." },
      {
        title: "Her yerde",
        body: "Herhangi bir şehrin namaz vakitleri, telefonunda hesaplanır. Telefondan yalnızca yazdığın şehir adı çıkar, o da kaydedilmez.",
      },
      { title: "Ana ekranda", body: "Dört widget: sıradaki namaz, bu geceki ay, saatin ayeti veya duası ve tesbih ağacın." },
      {
        title: "Sekiz dil",
        body: "Türkçe, English, Deutsch, العربية, Polski, Русский, Bosanski, اردو. Arapça ve Urduca sağdan sola akar.",
      },
    ],
    sources: "Kur’an metni: Tanzil Project (tanzil.net). Mealler: QuranEnc.com. Dualar ve zikirler, numaralarıyla birlikte hadis kitaplarından alınmıştır. Duaların anlamları Athar için yazıldı ve hâlâ inceleniyor.",
    shots: {
      moon: "Athar’da namaz ekranı: hicri tarih, ay ve iftara kalan süre",
      times: "Athar’da namaz ekranı: Londra’da günün altı vakti",
      dua: "Athar’da namaz ekranı: gün boyu dualar, akşam kartı",
      qibla: "Athar’da kıble ekranı: Londra’dan bakışla Dünya’nın çevresinde bir pusula halkası",
      tasbih: "Athar’da tesbih ekranı: ışıldayan bir ağaç ve bir tesbih, 31 / 34",
    },
    privacyLead: "Athar kim olduğunu da nerede olduğunu da bilmez. Konumunun gerektiği her şey telefonun kendisinde hesaplanır.",
    privacyPoints: [
      "Konumun telefondan asla çıkmaz.",
      "Uygulamanın gönderdiği tek şey, şehir aramasına yazdığın metindir. Yeri bulmak için api.openathar.org adresine gider. Koordinatların asla gönderilmez, yazdığın da kaydedilmez.",
      "Analiz yok, çökme raporu yok, reklam yok, hesap yok.",
      "Namaz hatırlatmaları yerel bildirimlerdir, push hizmeti kullanılmaz.",
    ],
    privacyLink: "Gizlilik politikasının tamamını oku",
    closing: "Ücretsiz. Reklam yok. Veri toplama yok.",
    band: {
      eyebrow: "Uygulama · iPhone ve iPad",
      title: "Yalnızca uygulamada.",
      lead: "Bazı şeyler için telefonun elinde olması gerekir. Bu yüzden bunlar yalnızca uygulamada; ücretsiz, reklamsız ve veri toplamadan.",
      only: [
        { title: "Tesbih", body: "Her zikirde ağaçta bir ışık yanar. Yüz olunca ağaç tamamlanır." },
        { title: "Kıble pusulası", body: "Telefonu düz tut ve ibre Kâbe’yi gösterene kadar dön." },
        { title: "Namaz hatırlatmaları", body: "Her namaz için, doğrudan telefonunda kurulur, push hizmeti yok." },
        { title: "Sayaçlı zikirler", body: "Sabah ve akşam, her biri kaynağıyla." },
        { title: "Kalbin", body: "Ne hissettiğini seç, karşına bir ayet ve bir dua çıksın." },
        { title: "Widget’lar", body: "Sıradaki namaz ve ay, ana ekranında." },
      ],
      more: "Uygulama hakkında daha fazlası",
    },
  },
};
