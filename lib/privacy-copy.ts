import type { Locale } from "~/lib/i18n";

/**
 * Datenschutzerklärung — jede Aussage hier ist im Code geprüft (Stand
 * 2026-11-16): Web (kein Analytics/Cookie, localStorage nur "athar-theme",
 * Verse holt der Server, nicht der Browser), API (IP als Rate-Limit-Schlüssel
 * im Redis-Fenster, Schlüssel = Zufallswert + Label), App (kein Tracking-SDK,
 * einziger Netzzugriff = Städtesuche an api.openathar.org, Standort nur
 * lokal), Ramadan-Seite (Städtesuche sendet nur den Suchtext, Kalender-Abo
 * enthält den Ort auf 2 Nachkommastellen gerundet). Ändert sich eines davon,
 * MUSS dieser Text mit.
 *
 * Arabisch: von Ahmad gelesen und freigegeben am 2026-11-17 (docs/arabic-review.md);
 * die Sätze zur Ramadan-Seite (2026-12-16) sind noch Entwurf und brauchen seine Freigabe.
 * Polnisch und Türkisch: noch ohne muttersprachliche Prüfung. Polnisch nennt als einzige
 * Sprache eine zweite Übersetzungsquelle (Buczacki 1858, Wikisource statt QuranEnc).
 */

export type PrivacyCopy = {
  title: string;
  metaDescription: string;
  updated: string;
  intro: string;
  sections: { id: string; h: string; p: string[] }[];
};

export const privacyCopy: Record<Locale, PrivacyCopy> = {
  en: {
    title: "Privacy",
    metaDescription:
      "What Athar does and does not do with your data: no accounts, no ads, no tracking — on the website, in the app and in the API.",
    updated: "Last updated: 16 December 2026",
    intro:
      "Athar is built as a Sadaqah Jariyah: free, without ads, without accounts and without tracking. This page says exactly what that means in practice — for the website, the app and the public API.",
    sections: [
      {
        id: "short",
        h: "In short",
        p: [
          "We do not run advertising, analytics or tracking tools. There are no accounts and no sign-up. Prayer times, Qibla, the Hijri calendar and the moon are calculated on your own device. Your location is never sent to us — unless you subscribe to a calendar for it yourself.",
        ],
      },
      {
        id: "website",
        h: "The website (openathar.org)",
        p: [
          "No cookies, no analytics, no advertising, no social-media widgets and no third-party scripts. Fonts and images are served from our own server — your browser does not contact Google or any other font or image host.",
          "Your light/dark choice is saved in your browser (local storage, key “athar-theme”). It stays on your device and is never sent to us.",
          "If you allow your browser to share your location (for the countdown or “use my location”), it is used inside your browser to calculate prayer times. It is not transmitted.",
          "On the Ramadan page, the city search sends only the text you type to api.openathar.org to find the place. If you subscribe to the Ramadan calendar there, your calendar app fetches it from api.openathar.org; its address contains the place, rounded to about one kilometre, the calculation method and the language. Nothing is stored for it.",
          "Qur’an verses and their translations are stored on our own server (Arabic text: Tanzil Project, tanzil.net; translations: QuranEnc.com) — neither your browser nor our server contacts another service to show them. Links to tanzil.net, QuranEnc.com, GitHub and other sites leave this website — their own privacy rules apply there.",
        ],
      },
      {
        id: "app",
        h: "The mobile app",
        p: [
          "All calculations run on your phone. Your location stays on the phone. Adhan alarms are local notifications — no push service, no account.",
          "The only thing the app ever sends over the network is the text you type into the city search, to api.openathar.org, to find a place. It does not send your coordinates. There is no analytics, crash-reporting or advertising component in the app.",
          "Your settings (calculation method, language, theme, alarm switches, recent cities) are stored on your device only.",
          "Permissions: location while the app is in use (to calculate for where you are; you can pick a city instead), notifications (for adhan alarms) and, on Android, exact alarms (so an alarm sounds on the minute).",
        ],
      },
      {
        id: "api",
        h: "The public API (api.openathar.org)",
        p: [
          "What you send (coordinates, dates, a search text) is used to answer your request. We do not build user profiles from it.",
          "To enforce the rate limit we count requests per IP address, or per API key if you send one, in a one-minute window held in a temporary store.",
          "An API key is a random value plus an optional label you choose (up to 64 characters), its creation time and a request counter. No name, no e-mail address. Keys are kept until you ask us to delete them.",
        ],
      },
      {
        id: "logs",
        h: "Technical logs",
        p: [
          "Like any web service, Cloudflare, which sits in front of the website and the API, processes technical data such as your IP address, the requested address and the time in order to deliver pages and to protect against abuse.",
          "For the website, our own server keeps an access log: time, requested address and response status. It does not contain your IP address, because requests reach our server through Cloudflare. These logs are deleted after 30 days. We use them only to operate and secure the website — not for analytics, advertising or profiling.",
          "The API (api.openathar.org), which the app uses for the city search, keeps no access log at all: what you search for is used only to answer the request and is not stored.",
        ],
      },
      {
        id: "rights",
        h: "Your rights and contact",
        p: [
          "You may ask what we hold about you, ask for it to be corrected or deleted (for example an API key you created), and complain to a data-protection authority. Because we hold no accounts, there is usually nothing tied to you — but ask and we will check.",
          "Responsible: Ahmad Al Zoubi (project openathar). Contact: open an issue at github.com/openathar.",
        ],
      },
    ],
  },
  de: {
    title: "Datenschutz",
    metaDescription:
      "Was Athar mit deinen Daten macht und was nicht: keine Konten, keine Werbung, kein Tracking — auf der Website, in der App und in der API.",
    updated: "Stand: 16. Dezember 2026",
    intro:
      "Athar ist als Sadaqah Jariyah gebaut: kostenlos, ohne Werbung, ohne Konten und ohne Tracking. Diese Seite sagt genau, was das konkret heißt — für die Website, die App und die öffentliche API.",
    sections: [
      {
        id: "short",
        h: "Kurz gesagt",
        p: [
          "Wir betreiben keine Werbung, keine Analyse- und keine Tracking-Werkzeuge. Es gibt keine Konten und keine Anmeldung. Gebetszeiten, Qibla, Hijri-Kalender und Mond werden auf deinem eigenen Gerät berechnet. Dein Standort wird nie an uns gesendet — es sei denn, du abonnierst selbst einen Kalender dafür.",
        ],
      },
      {
        id: "website",
        h: "Die Website (openathar.org)",
        p: [
          "Keine Cookies, keine Analyse, keine Werbung, keine Social-Media-Widgets und keine Skripte von Dritten. Schriften und Bilder kommen von unserem eigenen Server — dein Browser nimmt keinen Kontakt zu Google oder einem anderen Schrift- oder Bilderdienst auf.",
          "Deine Hell/Dunkel-Wahl wird in deinem Browser gespeichert (Local Storage, Schlüssel „athar-theme“). Sie bleibt auf deinem Gerät und wird nie an uns gesendet.",
          "Wenn du deinem Browser erlaubst, deinen Standort zu teilen (für den Countdown oder „Standort verwenden“), wird er im Browser genutzt, um Gebetszeiten zu berechnen. Er wird nicht übertragen.",
          "Auf der Ramadan-Seite sendet die Städtesuche nur den Text, den du eintippst, an api.openathar.org, um den Ort zu finden. Abonnierst du dort den Ramadan-Kalender, holt deine Kalender-App ihn von api.openathar.org; seine Adresse enthält den Ort, auf etwa einen Kilometer gerundet, die Berechnungsmethode und die Sprache. Gespeichert wird dabei nichts.",
          "Koranverse und ihre Übersetzungen liegen auf unserem eigenen Server (arabischer Text: Tanzil Project, tanzil.net; Übersetzungen: QuranEnc.com) — weder dein Browser noch unser Server fragt dafür einen anderen Dienst an. Links zu tanzil.net, QuranEnc.com, GitHub und anderen Seiten verlassen diese Website — dort gelten deren eigene Datenschutzregeln.",
        ],
      },
      {
        id: "app",
        h: "Die mobile App",
        p: [
          "Alle Berechnungen laufen auf deinem Telefon. Dein Standort bleibt auf dem Telefon. Adhan-Alarme sind lokale Benachrichtigungen — kein Push-Dienst, kein Konto.",
          "Das Einzige, was die App je über das Netz sendet, ist der Text, den du in die Städtesuche tippst, an api.openathar.org, um einen Ort zu finden. Deine Koordinaten sendet sie nicht. Die App enthält keine Analyse-, Absturzberichts- oder Werbekomponente.",
          "Deine Einstellungen (Berechnungsmethode, Sprache, Darstellung, Alarm-Schalter, letzte Städte) liegen nur auf deinem Gerät.",
          "Berechtigungen: Standort während der Nutzung (um für deinen Ort zu rechnen; du kannst stattdessen eine Stadt wählen), Benachrichtigungen (für Adhan-Alarme) und unter Android exakte Alarme (damit ein Alarm auf die Minute klingelt).",
        ],
      },
      {
        id: "api",
        h: "Die öffentliche API (api.openathar.org)",
        p: [
          "Was du sendest (Koordinaten, Daten, ein Suchtext), dient dazu, deine Anfrage zu beantworten. Wir erstellen daraus keine Nutzerprofile.",
          "Um das Anfragelimit durchzusetzen, zählen wir Anfragen pro IP-Adresse — oder pro API-Schlüssel, wenn du einen sendest — in einem Ein-Minuten-Fenster in einem temporären Speicher.",
          "Ein API-Schlüssel besteht aus einem Zufallswert und einer optionalen Bezeichnung (bis 64 Zeichen), die du wählst, dem Erstellungszeitpunkt und einem Anfragezähler. Kein Name, keine E-Mail-Adresse. Schlüssel bleiben gespeichert, bis du sie löschen lässt.",
        ],
      },
      {
        id: "logs",
        h: "Technische Protokolle",
        p: [
          "Wie jeder Webdienst verarbeitet Cloudflare, das vor Website und API sitzt, technische Daten wie deine IP-Adresse, die angeforderte Adresse und die Uhrzeit, um Seiten auszuliefern und vor Missbrauch zu schützen.",
          "Für die Website führt unser eigener Server ein Zugriffsprotokoll: Uhrzeit, angeforderte Adresse und Antwortstatus. Deine IP-Adresse steht nicht darin, weil Anfragen über Cloudflare bei unserem Server ankommen. Diese Protokolle werden nach 30 Tagen gelöscht. Wir nutzen sie nur zum Betrieb und zur Absicherung der Website — nicht für Analyse, Werbung oder Profilbildung.",
          "Die API (api.openathar.org), die die App für die Städtesuche nutzt, führt überhaupt kein Zugriffsprotokoll: Wonach du suchst, wird nur zur Beantwortung der Anfrage verwendet und nicht gespeichert.",
        ],
      },
      {
        id: "rights",
        h: "Deine Rechte und Kontakt",
        p: [
          "Du kannst Auskunft darüber verlangen, was wir über dich speichern, die Berichtigung oder Löschung verlangen (zum Beispiel eines API-Schlüssels, den du erstellt hast) und dich bei einer Datenschutzbehörde beschweren. Da wir keine Konten führen, ist meist nichts mit dir verknüpft — frag trotzdem, wir prüfen es.",
          "Verantwortlich: Ahmad Al Zoubi (Projekt openathar). Kontakt: Issue auf github.com/openathar eröffnen.",
        ],
      },
    ],
  },
  ar: {
    title: "الخصوصية",
    metaDescription:
      "ما يفعله «أثر» بياناتك وما لا يفعله: لا حسابات ولا إعلانات ولا تتبّع — في الموقع والتطبيق وواجهة البرمجة.",
    updated: "آخر تحديث: ١٦ ديسمبر ٢٠٢٦",
    intro:
      "«أثر» مبنيّ صدقةً جارية: مجاني، بلا إعلانات، بلا حسابات، وبلا تتبّع. توضّح هذه الصفحة بالضبط ما يعنيه ذلك عمليًا — للموقع والتطبيق وواجهة البرمجة العامة.",
    sections: [
      {
        id: "short",
        h: "باختصار",
        p: [
          "لا نشغّل إعلانات ولا أدوات تحليل ولا تتبّع. لا توجد حسابات ولا تسجيل. تُحسب مواقيت الصلاة والقبلة والتقويم الهجري والقمر على جهازك أنت. موقعك لا يُرسَل إلينا أبدًا — إلا إذا اشتركتَ بنفسك في تقويم له.",
        ],
      },
      {
        id: "website",
        h: "الموقع (openathar.org)",
        p: [
          "لا ملفات تعريف ارتباط، ولا تحليلات، ولا إعلانات، ولا أدوات تواصل اجتماعي، ولا سكربتات من أطراف ثالثة. تُقدَّم الخطوط والصور من خادمنا نحن — متصفحك لا يتصل بغوغل ولا بأي خدمة خطوط أو صور أخرى.",
          "يُحفظ اختيارك للوضع الفاتح أو الداكن في متصفحك (التخزين المحلي، المفتاح «athar-theme»). يبقى على جهازك ولا يُرسَل إلينا.",
          "إذا سمحتَ لمتصفحك بمشاركة موقعك (للعدّاد التنازلي أو «استخدم موقعي») فيُستخدم داخل المتصفح لحساب المواقيت فقط، ولا يُنقل.",
          "في صفحة رمضان يرسل بحث المدن النص الذي تكتبه فقط إلى api.openathar.org للعثور على المكان. وإذا اشتركتَ هناك في تقويم رمضان، يجلبه تطبيق التقويم من api.openathar.org، ويتضمّن عنوانه المكان مقرّبًا إلى نحو كيلومتر واحد، وطريقة الحساب واللغة. ولا يُحفظ شيء من ذلك.",
          "آيات القرآن وتفسيرها وترجماتها محفوظة على خادمنا نحن (النص العربي: مشروع تنزيل tanzil.net؛ الترجمات والتفسير الميسر: QuranEnc.com)، فلا يتصل متصفحك ولا خادمنا بأي خدمة أخرى لعرضها. الروابط إلى tanzil.net وQuranEnc.com وGitHub ومواقع أخرى تخرج من هذا الموقع، وتسري هناك سياسات خصوصيتها.",
        ],
      },
      {
        id: "app",
        h: "تطبيق الجوال",
        p: [
          "تجري كل الحسابات على هاتفك. موقعك يبقى على الهاتف. تنبيهات الأذان إشعارات محلية — بلا خدمة دفع وبلا حساب.",
          "الشيء الوحيد الذي يرسله التطبيق عبر الشبكة هو النص الذي تكتبه في بحث المدن، إلى api.openathar.org، للعثور على مكان. ولا يرسل إحداثياتك. لا يحتوي التطبيق على أي مكوّن للتحليل أو تقارير الأعطال أو الإعلانات.",
          "إعداداتك (طريقة الحساب، اللغة، المظهر، مفاتيح التنبيه، آخر المدن) تُحفظ على جهازك فقط.",
          "الأذونات: الموقع أثناء استخدام التطبيق (لحساب المواقيت لمكانك؛ ويمكنك اختيار مدينة بدلًا منه)، والإشعارات (لتنبيهات الأذان)، وعلى أندرويد المنبّهات الدقيقة (ليرنّ التنبيه في الدقيقة المضبوطة).",
        ],
      },
      {
        id: "api",
        h: "واجهة البرمجة العامة (api.openathar.org)",
        p: [
          "ما ترسله (إحداثيات، تواريخ، نص بحث) يُستخدم للردّ على طلبك. لا نبني منه ملفات تعريفية للمستخدمين.",
          "لفرض حدّ الطلبات نعدّ الطلبات لكل عنوان IP — أو لكل مفتاح API إن أرسلتَ مفتاحًا — ضمن نافذة مدتها دقيقة في مخزن مؤقت.",
          "مفتاح API هو قيمة عشوائية مع وسم اختياري تختاره (حتى ٦٤ حرفًا) ووقت الإنشاء وعدّاد للطلبات. لا اسم ولا بريد إلكتروني. تبقى المفاتيح محفوظة حتى تطلب حذفها.",
        ],
      },
      {
        id: "logs",
        h: "السجلات التقنية",
        p: [
          "كأي خدمة ويب، تعالج Cloudflare — الموضوعة أمام الموقع والواجهة — بيانات تقنية مثل عنوان IP والعنوان المطلوب والوقت، من أجل تقديم الصفحات والحماية من إساءة الاستخدام.",
          "بالنسبة للموقع، يحتفظ خادمنا بسجلّ وصول: الوقت والعنوان المطلوب وحالة الردّ. لا يتضمن عنوان IP الخاص بك لأن الطلبات تصل إلى خادمنا عبر Cloudflare. تُحذف هذه السجلات بعد ٣٠ يومًا. نستخدمها فقط لتشغيل الموقع وتأمينه — لا للتحليل ولا للإعلان ولا لبناء ملفات تعريفية.",
          "أما الواجهة البرمجية (api.openathar.org)، التي يستخدمها التطبيق للبحث عن المدن، فلا تحتفظ بأي سجلّ وصول: ما تبحث عنه يُستخدم فقط للإجابة عن الطلب ولا يُخزَّن.",
        ],
      },
      {
        id: "rights",
        h: "حقوقك والتواصل",
        p: [
          "يحق لك أن تسأل عمّا نحتفظ به عنك، وأن تطلب تصحيحه أو حذفه (مثل مفتاح API أنشأتَه)، وأن تشتكي إلى سلطة حماية البيانات. وبما أننا لا نحتفظ بحسابات فغالبًا لا يوجد شيء مرتبط بك — لكن اسأل وسنتحقق.",
          "المسؤول: أحمد الزعبي (مشروع openathar). للتواصل: افتح بلاغًا (issue) على github.com/openathar.",
        ],
      },
    ],
  },
  pl: {
    title: "Prywatność",
    metaDescription:
      "Jak Athar korzysta z twoich danych? Na stronie, w aplikacji i w API nie ma kont, reklam ani śledzenia.",
    updated: "Ostatnia aktualizacja: 16 grudnia 2026",
    intro:
      "Athar powstaje jako sadaka dżarija: za darmo, bez reklam, bez kont i bez śledzenia. Ta strona wyjaśnia dokładnie, co to oznacza w praktyce – dla strony internetowej, aplikacji i publicznego API.",
    sections: [
      {
        id: "short",
        h: "W skrócie",
        p: [
          "Nie wyświetlamy reklam i nie używamy narzędzi analitycznych ani śledzących. Nie ma kont ani rejestracji. Twoje urządzenie oblicza czasy modlitw, kierunek modlitwy, daty w kalendarzu hidżry i fazy księżyca. Twoja lokalizacja trafia do nas tylko wtedy, gdy zasubskrybujesz kalendarz dla tej lokalizacji.",
        ],
      },
      {
        id: "website",
        h: "Strona internetowa (openathar.org)",
        p: [
          "Żadnych plików cookie, analityki, reklam, wtyczek mediów społecznościowych ani skryptów podmiotów trzecich. Czcionki i obrazy pochodzą z naszego własnego serwera – twoja przeglądarka nie łączy się z Google ani z żadnym innym dostawcą czcionek lub obrazów.",
          "Przeglądarka zapamiętuje, czy wybierasz jasny, czy ciemny motyw (pamięć lokalna, klucz „athar-theme”). To ustawienie pozostaje na twoim urządzeniu i nigdy do nas nie trafia.",
          "Jeśli zezwolisz na dostęp do lokalizacji na potrzeby odliczania lub wybierzesz opcję „Użyj mojej lokalizacji” i udzielisz takiej zgody, przeglądarka obliczy czasy modlitw dla twojego położenia. Nie wysyła twojej lokalizacji.",
          "Na stronie o ramadanie wyszukiwarka miast wysyła do api.openathar.org tylko tekst wpisany w polu wyszukiwania. Jeśli zasubskrybujesz tam kalendarz na ramadan, twoja aplikacja kalendarzowa pobierze go z api.openathar.org. Adres kalendarza zawiera lokalizację podaną z dokładnością do około jednego kilometra, metodę obliczeń i język. Niczego przy tym nie zapisujemy.",
          "Wersety Koranu i ich przekłady są przechowywane na naszym własnym serwerze (tekst arabski: Tanzil Project, tanzil.net; przekład polski: Jan Murza Tarak Buczacki, 1858, pl.wikisource.org; pozostałe przekłady: QuranEnc.com) – ani twoja przeglądarka, ani nasz serwer nie łączą się z inną usługą, aby je wyświetlić. Linki do tanzil.net, QuranEnc.com, GitHuba i innych stron prowadzą poza tę stronę – tam obowiązują ich własne zasady prywatności.",
        ],
      },
      {
        id: "app",
        h: "Aplikacja mobilna",
        p: [
          "Telefon wykonuje wszystkie obliczenia. Twoja lokalizacja pozostaje na urządzeniu. Powiadomienia o adhanie również działają lokalnie – bez usługi push i bez konta.",
          "Aplikacja wysyła przez internet tylko tekst wpisany w wyszukiwarce miast. Trafia on do api.openathar.org, aby można było znaleźć miejscowość. Aplikacja nie wysyła twoich współrzędnych. Nie zawiera narzędzi analitycznych, reklamowych ani służących do zgłaszania awarii.",
          "Aplikacja zapisuje twoje ustawienia tylko na urządzeniu: metodę obliczeń, język, motyw, informacje o włączonych alarmach i listę ostatnio wybranych miast.",
          "Uprawnienia: dostęp do lokalizacji podczas korzystania z aplikacji (żeby obliczyć czasy modlitw dla miejsca, w którym jesteś; możesz też wybrać miasto), wyświetlanie powiadomień o adhanie, a na Androidzie także ustawianie dokładnych alarmów, które dzwonią o wyznaczonej minucie.",
        ],
      },
      {
        id: "api",
        h: "Publiczne API (api.openathar.org)",
        p: [
          "To, co wysyłasz (współrzędne, daty, wyszukiwany tekst), służy do udzielenia odpowiedzi na twoje zapytanie. Nie tworzymy na tej podstawie profili użytkowników.",
          "Żeby przestrzegać limitu, zliczamy zapytania w jednominutowych przedziałach. Licznik przechowujemy w pamięci tymczasowej osobno dla każdego adresu IP lub, jeśli wysyłasz klucz API, dla danego klucza.",
          "Klucz API ma losową wartość. Zapisujemy przy nim czas utworzenia i licznik zapytań. Możesz też nadać mu własną etykietę (do 64 znaków). Nie potrzebujemy imienia, nazwiska ani adresu e-mail. Klucze przechowujemy, dopóki nie poprosisz o ich usunięcie.",
        ],
      },
      {
        id: "logs",
        h: "Logi techniczne",
        p: [
          "Ruch do strony i API przechodzi przez usługę Cloudflare. Jak inne usługi internetowe, Cloudflare przetwarza dane techniczne, takie jak twój adres IP, adres żądanego zasobu i czas zapytania. Dzięki temu może dostarczać strony i chronić je przed nadużyciami.",
          "Nasz serwer prowadzi dziennik dostępu do strony. Zapisuje w nim czas zapytania, adres żądanego zasobu i status odpowiedzi. W dzienniku nie ma twojego adresu IP, ponieważ zapytania docierają do serwera przez Cloudflare. Wpisy usuwamy po 30 dniach. Korzystamy z nich wyłącznie po to, żeby utrzymać i zabezpieczyć stronę. Nie służą do analizy ruchu, reklam ani profilowania.",
          "API (api.openathar.org), z którego aplikacja korzysta przy wyszukiwaniu miast, nie prowadzi dziennika dostępu. Wpisany tekst służy tylko do obsługi zapytania. Nie zapisujemy go.",
        ],
      },
      {
        id: "rights",
        h: "Twoje prawa i kontakt",
        p: [
          "Możesz zapytać, jakie dane o tobie przechowujemy, zażądać ich sprostowania lub usunięcia (na przykład utworzonego przez ciebie klucza API) oraz wnieść skargę do organu ochrony danych. Ponieważ nie prowadzimy kont, zwykle nie ma nic, co byłoby z tobą powiązane – ale zapytaj, a sprawdzimy.",
          "Administrator danych: Ahmad Al Zoubi (projekt openathar). Aby się skontaktować, utwórz zgłoszenie na github.com/openathar.",
        ],
      },
    ],
  },
  tr: {
    title: "Gizlilik",
    metaDescription:
      "Athar verilerinle ne yapar, ne yapmaz: sitede, uygulamada ve API’de hesap yok, reklam yok, takip yok.",
    updated: "Son güncelleme: 16 Aralık 2026",
    intro:
      "Athar bir sadaka-i cariye olarak yapıldı: ücretsiz, reklamsız, hesapsız ve takipsiz. Bu sayfa, bunun site, uygulama ve herkese açık API için uygulamada tam olarak ne anlama geldiğini anlatır.",
    sections: [
      {
        id: "short",
        h: "Kısaca",
        p: [
          "Reklam, analiz ya da takip aracı kullanmıyoruz. Hesap yok, kayıt yok. Namaz vakitleri, kıble, hicri takvim ve ay kendi cihazında hesaplanır. Konumun bize hiçbir zaman gönderilmez — konumun için bir takvime kendin abone olmadığın sürece.",
        ],
      },
      {
        id: "website",
        h: "Web sitesi (openathar.org)",
        p: [
          "Çerez, analiz, reklam, sosyal medya eklentisi ve üçüncü taraf betiği yok. Yazı tipleri ve görseller kendi sunucumuzdan gelir — tarayıcın Google’a ya da başka bir yazı tipi veya görsel sağlayıcısına bağlanmaz.",
          "Açık/koyu görünüm tercihin tarayıcında saklanır (yerel depolama, anahtar: “athar-theme”). Cihazında kalır ve bize hiçbir zaman gönderilmez.",
          "Tarayıcının konumunu paylaşmasına izin verirsen (geri sayım ya da “Konumumu kullan” için), konumun namaz vakitlerini hesaplamak üzere tarayıcının içinde kullanılır. İletilmez.",
          "Ramazan sayfasındaki şehir araması, yeri bulmak için api.openathar.org adresine yalnızca yazdığın metni gönderir. Orada Ramazan takvimine abone olursan takvim uygulaman onu api.openathar.org adresinden alır; takvimin adresinde yaklaşık bir kilometreye yuvarlanmış yer bilgisi, hesaplama yöntemi ve dil bulunur. Bunun için hiçbir şey saklanmaz.",
          "Kur’an ayetleri ve mealleri kendi sunucumuzda saklanır (Arapça metin: Tanzil Project, tanzil.net; mealler: QuranEnc.com) — bunları göstermek için ne tarayıcın ne de sunucumuz başka bir hizmete bağlanır. tanzil.net, QuranEnc.com, GitHub ve diğer sitelere giden bağlantılar seni bu sitenin dışına çıkarır — orada o sitelerin kendi gizlilik kuralları geçerlidir.",
        ],
      },
      {
        id: "app",
        h: "Mobil uygulama",
        p: [
          "Bütün hesaplar telefonunda yapılır. Konumun telefonda kalır. Ezan alarmları yerel bildirimlerdir — push servisi yok, hesap yok.",
          "Uygulamanın ağ üzerinden gönderdiği tek şey, bir yeri bulmak için şehir aramasına yazdığın metindir; bu metin api.openathar.org adresine gider. Koordinatlarını göndermez. Uygulamada analiz, çökme raporu ya da reklam bileşeni yoktur.",
          "Ayarların (hesaplama yöntemi, dil, görünüm, alarm düğmeleri, son şehirler) yalnızca cihazında saklanır.",
          "İzinler: uygulama kullanılırken konum (bulunduğun yere göre hesaplamak için; bunun yerine bir şehir seçebilirsin), bildirimler (ezan alarmları için) ve Android’de tam zamanlı alarmlar (alarmın dakikasında çalması için).",
        ],
      },
      {
        id: "api",
        h: "Herkese açık API (api.openathar.org)",
        p: [
          "Gönderdiklerin (koordinatlar, tarihler, arama metni) isteğini yanıtlamak için kullanılır. Bunlardan kullanıcı profili oluşturmayız.",
          "İstek sınırını uygulamak için istekleri IP adresi başına ya da gönderiyorsan API anahtarı başına, geçici bir depoda tutulan bir dakikalık bir pencerede sayarız.",
          "API anahtarı; rastgele bir değer, senin seçtiğin isteğe bağlı bir etiket (en fazla 64 karakter), oluşturulma zamanı ve bir istek sayacından oluşur. İsim yok, e-posta adresi yok. Anahtarlar, sen silinmesini isteyene kadar saklanır.",
        ],
      },
      {
        id: "logs",
        h: "Teknik kayıtlar",
        p: [
          "Her web hizmetinde olduğu gibi, sitenin ve API’nin önünde duran Cloudflare, sayfaları iletmek ve kötüye kullanıma karşı korumak için IP adresin, istenen adres ve saat gibi teknik verileri işler.",
          "Web sitesi için kendi sunucumuz bir erişim kaydı tutar: saat, istenen adres ve yanıt durumu. İstekler sunucumuza Cloudflare üzerinden ulaştığı için bu kayıtta IP adresin yer almaz. Kayıtlar 30 gün sonra silinir. Onları yalnızca siteyi çalıştırmak ve güvenliğini sağlamak için kullanırız — analiz, reklam ya da profil çıkarma için değil.",
          "Uygulamanın şehir araması için kullandığı API (api.openathar.org) hiçbir erişim kaydı tutmaz: aradığın şey yalnızca isteği yanıtlamak için kullanılır ve saklanmaz.",
        ],
      },
      {
        id: "rights",
        h: "Hakların ve iletişim",
        p: [
          "Hakkında ne sakladığımızı sorabilir, bunların düzeltilmesini ya da silinmesini isteyebilir (örneğin oluşturduğun bir API anahtarının) ve bir veri koruma kurumuna şikâyette bulunabilirsin. Hesap tutmadığımız için genellikle sana bağlı bir kayıt yoktur — yine de sor, kontrol ederiz.",
          "Veri sorumlusu: Ahmad Al Zoubi (openathar projesi). İletişim: github.com/openathar adresinde bir issue aç.",
        ],
      },
    ],
  },
};
