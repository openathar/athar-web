import type { Locale } from "./i18n";
import type { PrayerKey } from "./prayer-times";

/** Texte der Kapitel-Szenen (components/lp/scenes). Von Hand je Sprache; das Arabische braucht noch Ahmads Gegenlesen. */
export type SceneCopy = {
  sun: { drag: string; now: string; high: string; low: string; shadow: string; none: string; why: Record<PrayerKey, string>; bright: string };
  orbit: { title: string; drag: string; pick: string; lit: string; back: string };
  wheel: { drag: string; days: string; day: string; today: string };
  api: { city: string; answer: string; took: string };
  kindle: { hint: string; again: string };
  books: { turn: string };
};

export const sceneCopy: Record<Locale, SceneCopy> = {
  de: {
    sun: {
      drag: "Zieh die Sonne durch den Tag",
      now: "Jetzt",
      high: "Sonne {n}° über dem Horizont",
      low: "Sonne {n}° unter dem Horizont",
      shadow: "Schatten: {n} × so lang wie der Stab",
      none: "Kein Schatten",
      why: {
        fajr: "Fadschr beginnt mit dem ersten Licht. Die Methode MWL rechnet dafür mit 18° unter dem Horizont.",
        dhuhr: "Dhuhr beginnt, sobald die Sonne ihren höchsten Punkt überschritten hat. Kürzer wird der Schatten heute nicht.",
        asr: "Asr beginnt, wenn der Schatten um eine ganze Stablänge länger ist als am Mittag.",
        maghrib: "Maghrib beginnt, wenn die Sonne ganz untergegangen ist.",
        isha: "Ischa beginnt, wenn das letzte Licht verschwindet. MWL rechnet dafür mit 17° unter dem Horizont.",
      },
      bright: "So tief sinkt die Sonne hier heute nicht. Dann gilt eine Regel für helle Nächte.",
    },
    orbit: { title: "Warum der Mond sein Gesicht ändert", drag: "Zieh den Mond um die Erde", pick: "Oder wähl ein Datum: deinen Geburtstag oder jeden Tag, der zählt.", lit: "{n} % beleuchtet", back: "Zurück zu heute" },
    wheel: { drag: "Wähl einen Termin, und das Jahr dreht sich dorthin.", days: "noch {n} Tage", day: "morgen", today: "heute" },
    api: { city: "Stadt", answer: "Antwort", took: "Gerade in deinem Browser gerechnet, in {n} ms. Die API rechnet nach denselben Regeln." },
    kindle: { hint: "Tipp ein Licht an. Es gibt weiter und wird dabei nicht weniger.", again: "Noch einmal" },
    books: { turn: "Karte wenden" },
  },
  en: {
    sun: {
      drag: "Drag the sun through the day",
      now: "Now",
      high: "Sun {n}° above the horizon",
      low: "Sun {n}° below the horizon",
      shadow: "Shadow: {n} × the length of the stick",
      none: "No shadow",
      why: {
        fajr: "Fajr begins with the first light. The MWL method puts it at 18° below the horizon.",
        dhuhr: "Dhuhr begins once the sun has passed its highest point. The shadow gets no shorter today.",
        asr: "Asr begins when the shadow is one full stick longer than it was at noon.",
        maghrib: "Maghrib begins when the sun has fully set.",
        isha: "Isha begins when the last light is gone. MWL puts it at 17° below the horizon.",
      },
      bright: "The sun does not sink that low here today, so a rule for bright nights applies.",
    },
    orbit: { title: "Why the moon changes its face", drag: "Drag the moon around the Earth", pick: "Or pick a date: the day you were born, or any day that matters.", lit: "{n}% lit", back: "Back to today" },
    wheel: { drag: "Pick a date, and the year turns to it.", days: "{n} days to go", day: "tomorrow", today: "today" },
    api: { city: "City", answer: "Response", took: "Calculated in your browser just now, in {n} ms. The API follows the same rules." },
    kindle: { hint: "Tap a light. It passes on what it has and loses nothing.", again: "Once more" },
    books: { turn: "Turn the card" },
  },
  ar: {
    sun: {
      drag: "حرّك الشمس عبر اليوم",
      now: "الآن",
      high: "الشمس فوق الأفق بـ {n}°",
      low: "الشمس تحت الأفق بـ {n}°",
      shadow: "طول الظل: {n} × طول العصا",
      none: "لا ظل",
      why: {
        fajr: "يبدأ الفجر مع أول ضوء، وتحسبه طريقة رابطة العالم الإسلامي عند ١٨° تحت الأفق.",
        dhuhr: "يبدأ الظهر حين تزول الشمس عن أعلى نقطة لها. ولا يقصر الظل اليوم عن هذا.",
        asr: "يبدأ العصر حين يزيد الظل على ظل الزوال بطول العصا كاملًا.",
        maghrib: "يبدأ المغرب حين يغيب قرص الشمس كله.",
        isha: "يبدأ العشاء حين يغيب آخر الضوء، وتحسبه الطريقة نفسها عند ١٧° تحت الأفق.",
      },
      bright: "لا تنزل الشمس هنا اليوم إلى هذا الحد، فتُطبَّق قاعدة الليالي المضيئة.",
    },
    orbit: { title: "لماذا يتغيّر وجه القمر", drag: "حرّك القمر حول الأرض", pick: "أو اختر تاريخًا: يوم ميلادك أو أي يوم يهمّك.", lit: "{n}٪ مضاء", back: "العودة إلى اليوم" },
    wheel: { drag: "اختر مناسبة فتدور السنة إليها.", days: "الأيام المتبقية: {n}", day: "غدًا", today: "اليوم" },
    api: { city: "المدينة", answer: "الجواب", took: "حُسب الآن في متصفحك خلال {n} ملّي ثانية. والواجهة البرمجية تتبع القواعد نفسها." },
    kindle: { hint: "المس نورًا، فيُعطي غيره ولا ينقص.", again: "مرة أخرى" },
    books: { turn: "اقلب البطاقة" },
  },
  pl: {
    sun: {
      drag: "Przesuń słońce po niebie, by zmienić porę dnia",
      now: "Teraz",
      high: "Słońce {n}° nad horyzontem",
      low: "Słońce {n}° pod horyzontem",
      shadow: "Cień: {n} × długość patyka",
      none: "Brak cienia",
      why: {
        fajr: "Fadżr zaczyna się o świcie, gdy pojawia się pierwsze światło. Według metody MWL słońce jest wtedy 18° poniżej horyzontu.",
        dhuhr: "Zuhr zaczyna się, gdy słońce minie najwyższy punkt na niebie. Krótszego cienia już dziś nie będzie.",
        asr: "Asr zaczyna się, gdy cień patyka wydłuży się od południa o długość samego patyka.",
        maghrib: "Maghrib zaczyna się, gdy słońce całkiem zajdzie.",
        isha: "Isza zaczyna się, gdy na niebie gaśnie ostatnie światło. Według metody MWL słońce jest wtedy 17° poniżej horyzontu.",
      },
      bright: "Słońce nie zejdzie tu dziś tak głęboko pod horyzont. W takich warunkach stosuje się regułę dla jasnych nocy.",
    },
    orbit: { title: "Dlaczego zmieniają się fazy księżyca", drag: "Przesuwaj księżyc po orbicie wokół Ziemi", pick: "Możesz też wybrać datę: dzień swoich urodzin albo inny ważny dla ciebie dzień.", lit: "oświetlony w {n}%", back: "Wróć do dzisiejszej daty" },
    wheel: { drag: "Wybierz datę, a koło obróci się tak, by ją wskazać.", days: "za {n} dni", day: "jutro", today: "dziś" },
    api: { city: "Miasto", answer: "Odpowiedź", took: "Twoja przeglądarka właśnie wykonała obliczenia w {n} ms. API oblicza wyniki według tych samych zasad." },
    kindle: { hint: "Dotknij światła. Dzieli się swoim blaskiem i nic przy tym nie traci.", again: "Jeszcze raz" },
    books: { turn: "Odwróć kartę" },
  },
  tr: {
    sun: {
      drag: "Güneşi gün boyunca sürükle",
      now: "Şimdi",
      high: "Güneş ufkun {n}° üstünde",
      low: "Güneş ufkun {n}° altında",
      shadow: "Gölge: çubuk boyunun {n} katı",
      none: "Gölge yok",
      why: {
        fajr: "Sabah vakti ilk ışıkla girer. MWL yöntemi bunun için güneşin ufkun 18° altında olduğu anı alır.",
        dhuhr: "Öğle vakti, güneş en yüksek noktasını geçince girer. Gölge bugün bundan daha kısa olmaz.",
        asr: "İkindi vakti, gölge öğledekinden tam bir çubuk boyu daha uzun olunca girer.",
        maghrib: "Akşam vakti, güneş tamamen batınca girer.",
        isha: "Yatsı vakti, son ışık da kaybolunca girer. MWL bunun için güneşin ufkun 17° altında olduğu anı alır.",
      },
      bright: "Güneş burada bugün o kadar alçalmıyor. Bu durumda aydınlık geceler için ayrı bir kural uygulanır.",
    },
    orbit: { title: "Ay neden yüzünü değiştirir", drag: "Ay’ı Dünya’nın çevresinde sürükle", pick: "Ya da bir tarih seç: doğduğun gün veya senin için önemli herhangi bir gün.", lit: "%{n} aydınlık", back: "Bugüne dön" },
    wheel: { drag: "Bir tarih seç, yıl oraya dönsün.", days: "{n} gün kaldı", day: "yarın", today: "bugün" },
    api: { city: "Şehir", answer: "Cevap", took: "Az önce tarayıcında {n} ms içinde hesaplandı. API de aynı kurallarla hesaplar." },
    kindle: { hint: "Bir ışığa dokun. Elindekini paylaşır ama kendisi hiç azalmaz.", again: "Bir daha" },
    books: { turn: "Kartı çevir" },
  },
};
