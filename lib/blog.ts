import type { Locale } from "./i18n";

/**
 * Blog — kurze Artikel über das, was Athar heute wirklich tut.
 *
 * Jede Aussage ist gegen Code/Doku geprüft (Stand 2026-11-17):
 * athan-core-java 0.1.0 auf Maven Central (PrayTimes.org v3.2, Qibla,
 * Umm al-Qura, 38 Referenztests), TS-Port in lib/athan-core.ts mit
 * Referenztests, API V1 (15 Endpunkte, Rate-Limit je IP oder Schlüssel,
 * Schlüssel per Self-Service), Datenschutz wie in lib/privacy-copy.ts.
 * App-Artikel (2026-11-20): gegen athar-mobile-app 1.0 geprüft (Tasbih-Baum,
 * lokale Alarme, einzige Netzanfrage = Städtesuche an api.openathar.org).
 * Ramadan-Artikel (2026-12-25): gegen lib/crescent.ts + Test (6. Feb. 2027 nirgends,
 * 7. Feb. sichtbar), lib/ramadan*.ts, api.openathar.org und App 1.2.0 im App Store geprüft.
 * Ändert sich eines davon, muss der betroffene Artikel mit.
 *
 * Texte je Sprache handgeschrieben, keine Maschinenübersetzung.
 * Arabisch, Polnisch und Türkisch: noch ohne muttersprachliche Prüfung.
 */

/** `store`: unter dem Abschnitt die App-Store-Knöpfe (wie auf /app). */
export type BlogSection = { h?: string; p: string[]; store?: true };

export type BlogText = {
  title: string;
  description: string;
  sections: BlogSection[];
};

export type BlogPost = {
  slug: string;
  /** ISO-Datum der Veröffentlichung */
  date: string;
  text: Record<Locale, BlogText>;
};

export const blogPosts: BlogPost[] = [
  {
    slug: "prayer-times-on-your-device",
    date: "2026-11-17",
    text: {
      en: {
        title: "Prayer times that never leave your device",
        description:
          "Why Athar calculates prayer times, Qibla and the Hijri date in your browser, and what that means for your location.",
        sections: [
          {
            p: [
              "Most prayer-time apps work the same way. Your location goes up to a server, an answer comes down. It works. It also means someone, somewhere, knows where you pray five times a day.",
              "Athar does it the other way round.",
            ],
          },
          {
            h: "The calculation runs where you are",
            p: [
              "When you open openathar.org and allow your browser to use your location, the prayer times are calculated inside the browser. The same goes for the Qibla direction, the Hijri date and tonight's moon phase.",
              "Your coordinates are used on your device and stay there. There is no request that carries them to us, because there is nothing on our side that needs them.",
            ],
          },
          {
            h: "Why this is possible at all",
            p: [
              "Prayer times are astronomy, not a secret. Given a place, a date and a calculation method, the sun's position decides the rest. That is a few hundred lines of careful mathematics, and a phone or laptop does it in a fraction of a millisecond.",
              "So the question was never whether it can run locally. The question was whether the local result is correct. That is what the next article is about: one calculation core, written in Java, mirrored in TypeScript, and held together by reference tests.",
            ],
          },
          {
            h: "What we do not have",
            p: [
              "No cookies, no analytics, no advertising, no third-party scripts. Your light or dark choice is stored in your own browser and never sent anywhere. The privacy page lists every exception, for example that Qur'an verses are fetched by our server, not by your browser.",
              "This is not a feature we will one day monetise. Athar is built as a Sadaqah Jariyah: free, without ads, open source.",
            ],
          },
        ],
      },
      de: {
        title: "Gebetszeiten, die dein Gerät nicht verlassen",
        description:
          "Warum Athar Gebetszeiten, Qibla und das Hijri-Datum im Browser berechnet und was das für deinen Standort bedeutet.",
        sections: [
          {
            p: [
              "Die meisten Gebetszeit-Apps funktionieren gleich. Dein Standort geht an einen Server, eine Antwort kommt zurück. Das funktioniert. Es heißt aber auch: Irgendwer weiß, wo du fünfmal am Tag betest.",
              "Athar macht es andersherum.",
            ],
          },
          {
            h: "Die Rechnung läuft dort, wo du bist",
            p: [
              "Wenn du openathar.org öffnest und deinem Browser den Standort erlaubst, werden die Gebetszeiten im Browser berechnet. Genauso die Qibla-Richtung, das Hijri-Datum und die Mondphase von heute Nacht.",
              "Deine Koordinaten werden auf deinem Gerät genutzt und bleiben dort. Es gibt keine Anfrage, die sie zu uns trägt, weil bei uns nichts sie braucht.",
            ],
          },
          {
            h: "Warum das überhaupt geht",
            p: [
              "Gebetszeiten sind Astronomie, kein Geheimnis. Ort, Datum und Berechnungsmethode genügen, der Stand der Sonne entscheidet den Rest. Das sind ein paar hundert Zeilen sorgfältige Mathematik, und ein Handy oder Laptop rechnet sie in Bruchteilen einer Millisekunde.",
              "Die Frage war also nie, ob es lokal läuft. Die Frage war, ob das lokale Ergebnis stimmt. Darum geht es im nächsten Artikel: ein Rechenkern in Java, gespiegelt in TypeScript und zusammengehalten von Referenztests.",
            ],
          },
          {
            h: "Was wir nicht haben",
            p: [
              "Keine Cookies, keine Analyse, keine Werbung, keine Skripte von Dritten. Deine Hell/Dunkel-Wahl liegt in deinem Browser und geht nirgendwohin. Die Datenschutzseite nennt jede Ausnahme, zum Beispiel, dass Koranverse unser Server holt und nicht dein Browser.",
              "Das ist keine Funktion, die wir später zu Geld machen. Athar ist als Sadaqah Jariyah gebaut: kostenlos, ohne Werbung, Open Source.",
            ],
          },
        ],
      },
      ar: {
        title: "مواقيت صلاة لا تغادر جهازك",
        description:
          "لماذا يحسب أثر مواقيت الصلاة واتجاه القبلة والتاريخ الهجري داخل المتصفح، وماذا يعني ذلك لموقعك.",
        sections: [
          {
            p: [
              "معظم تطبيقات مواقيت الصلاة تعمل بالطريقة نفسها: يُرسَل موقعك إلى خادم، ويعود إليك الجواب. الطريقة تعمل، لكنها تعني أيضًا أن جهةً ما تعرف أين تصلّي خمس مرات في اليوم.",
              "أثر يعمل بالعكس.",
            ],
          },
          {
            h: "الحساب يجري حيث أنت",
            p: [
              "عندما تفتح openathar.org وتسمح للمتصفح باستخدام موقعك، تُحسب مواقيت الصلاة داخل المتصفح نفسه، وكذلك اتجاه القبلة والتاريخ الهجري وطور القمر الليلة.",
              "إحداثياتك تُستخدم على جهازك وتبقى عليه. لا يوجد طلب يحملها إلينا، لأنه لا شيء عندنا يحتاج إليها.",
            ],
          },
          {
            h: "لماذا هذا ممكن أصلًا",
            p: [
              "مواقيت الصلاة علم فلك، لا سرّ. يكفي المكان والتاريخ وطريقة الحساب، وموقع الشمس يحسم الباقي. هي بضع مئات من الأسطر من رياضيات دقيقة، ينجزها الهاتف أو الحاسوب في جزء من الملّي ثانية.",
              "السؤال لم يكن يومًا: هل يمكن الحساب محليًا؟ بل: هل النتيجة المحلية صحيحة؟ وهذا موضوع المقال التالي: نواة حساب واحدة مكتوبة بلغة Java، ونسخة مطابقة لها بلغة TypeScript، تربطهما اختبارات مرجعية.",
            ],
          },
          {
            h: "ما ليس عندنا",
            p: [
              "لا ملفات تعريف ارتباط، ولا أدوات تحليل، ولا إعلانات، ولا سكربتات من أطراف أخرى. اختيارك للوضع الفاتح أو الداكن يُحفظ في متصفحك ولا يُرسل إلى أي مكان. وصفحة الخصوصية تذكر كل استثناء، مثل أن خادمنا هو الذي يجلب آيات القرآن، لا متصفحك.",
              "وهذه ليست ميزة سنحوّلها يومًا إلى مصدر ربح. أثر مبني صدقةً جارية: مجاني، بلا إعلانات، ومفتوح المصدر.",
            ],
          },
        ],
      },
      pl: {
        title: "Czasy modlitw, które zostają na twoim urządzeniu",
        description:
          "Dlaczego Athar wyznacza czasy modlitw, kierunek modlitwy i datę w kalendarzu hidżry w twojej przeglądarce? Co to oznacza dla danych o twojej lokalizacji?",
        sections: [
          {
            p: [
              "Większość aplikacji z czasami modlitw działa tak samo. Twoja lokalizacja trafia na serwer, a z serwera wraca odpowiedź. To działa. Oznacza jednak też, że ktoś gdzieś wie, gdzie modlisz się pięć razy dziennie.",
              "Athar robi to odwrotnie.",
            ],
          },
          {
            h: "Obliczenia odbywają się tam, gdzie jesteś",
            p: [
              "Gdy otwierasz openathar.org i zezwalasz przeglądarce na dostęp do swojej lokalizacji, to ona oblicza czasy modlitw. Wyznacza też kierunek modlitwy i podaje datę w kalendarzu hidżry oraz fazę księżyca na dzisiejszą noc.",
              "Athar korzysta z twoich współrzędnych tylko na twoim urządzeniu. Nie wysyła ich do nas w żadnym zapytaniu, bo nasz serwer ich nie potrzebuje.",
            ],
          },
          {
            h: "Jak to w ogóle możliwe?",
            p: [
              "Za czasami modlitw stoi astronomia, nie tajemnica. Wystarczy znać miejsce, datę i metodę obliczeń. O reszcie decyduje położenie słońca. Obliczenia mieszczą się w kilkuset wierszach starannie napisanego kodu. Telefon albo laptop wykonuje je w ułamku milisekundy.",
              "Nie chodziło więc o to, czy da się to obliczyć na urządzeniu, tylko o to, czy wynik będzie poprawny. O tym jest następny artykuł: o rdzeniu obliczeniowym napisanym w Javie, jego odpowiedniku w TypeScripcie i testach referencyjnych, które sprawdzają zgodność wyników.",
            ],
          },
          {
            h: "Czego u nas nie ma",
            p: [
              "Bez plików cookie, statystyk odwiedzin, reklam i skryptów od zewnętrznych dostawców. Twój wybór jasnego lub ciemnego motywu przeglądarka zapisuje tylko u ciebie i nigdzie go nie wysyła. Na stronie o prywatności opisujemy wszystkie wyjątki. Na przykład wersety Koranu pobiera nasz serwer, a nie twoja przeglądarka.",
              "To nie jest funkcja, na której kiedyś zaczniemy zarabiać. Athar powstaje jako sadaka dżarija: za darmo, bez reklam, z otwartym kodem.",
            ],
          },
        ],
      },
      tr: {
        title: "Cihazından çıkmayan namaz vakitleri",
        description:
          "Athar namaz vakitlerini, kıbleyi ve hicri tarihi neden tarayıcında hesaplıyor ve bu, konumun için ne anlama geliyor?",
        sections: [
          {
            p: [
              "Namaz vakti uygulamalarının çoğu aynı şekilde çalışır. Konumun bir sunucuya gider, oradan bir cevap gelir. İşe yarar. Ama bir yerlerde birinin, günde beş vakit nerede namaz kıldığını bildiği anlamına da gelir.",
              "Athar bunu tersinden yapıyor.",
            ],
          },
          {
            h: "Hesap, sen neredeysen orada yapılır",
            p: [
              "openathar.org’u açıp tarayıcının konumunu kullanmasına izin verdiğinde namaz vakitleri tarayıcının içinde hesaplanır. Kıble yönü, hicri tarih ve ayın bu geceki evresi de öyle.",
              "Koordinatların cihazında kullanılır ve orada kalır. Onları bize taşıyan bir istek yok, çünkü bizim tarafta onlara ihtiyaç duyan bir şey yok.",
            ],
          },
          {
            h: "Bu nasıl mümkün oluyor?",
            p: [
              "Namaz vakitleri sır değil, astronomidir. Yer, tarih ve hesaplama yöntemi belliyse gerisini güneşin konumu belirler. Bu, özenle yazılmış birkaç yüz satır matematik demek; telefon ya da bilgisayar bunu milisaniyenin çok küçük bir bölümünde yapar.",
              "Yani soru hiçbir zaman bunun cihazda hesaplanıp hesaplanamayacağı değildi. Soru, çıkan sonucun doğru olup olmadığıydı. Bir sonraki yazı bunu anlatıyor: Java ile yazılmış tek bir hesap çekirdeği, onun TypeScript’teki karşılığı ve ikisini bir arada tutan referans testleri.",
            ],
          },
          {
            h: "Bizde olmayanlar",
            p: [
              "Çerez yok, analiz yok, reklam yok, üçüncü taraf betiği yok. Açık ya da koyu görünüm tercihin kendi tarayıcında saklanır, hiçbir yere gönderilmez. Gizlilik sayfası her istisnayı tek tek yazar; örneğin Kur’an ayetlerini senin tarayıcının değil, bizim sunucumuzun aldığını.",
              "Bu, ileride paraya çevireceğimiz bir özellik değil. Athar bir sadaka-i cariye olarak yapıldı: ücretsiz, reklamsız, açık kaynak.",
            ],
          },
        ],
      },
    },
  },
  {
    slug: "one-core-two-languages",
    date: "2026-11-19",
    text: {
      en: {
        title: "One calculation, two languages",
        description:
          "How Athar keeps its Java calculation core and the TypeScript port in the browser from ever drifting apart.",
        sections: [
          {
            p: [
              "Calculating prayer times locally only helps if the result is right. And as soon as the same calculation exists twice, it will eventually disagree with itself. One fix lands in one place and not in the other, and nobody notices until someone's Fajr is four minutes off.",
            ],
          },
          {
            h: "One source of truth",
            p: [
              "Athar's calculations live in one library: athan-core, written in Java and published on Maven Central (org.openathar:athan-core). It covers prayer times as a port of the PrayTimes.org method, the Qibla bearing and Hijri conversion following the Umm al-Qura calendar.",
              "The public API uses exactly this library, pulled from Maven Central like any other dependency. It does not contain a second copy of the mathematics.",
            ],
          },
          {
            h: "A port that has to prove itself",
            p: [
              "The browser cannot run Java, so the website uses a TypeScript port of the same core. A port is a promise, and promises drift. So the port is held to the Java results: the reference values from the Java test suite are checked against the TypeScript implementation on every build.",
              "If the two ever disagree, the build fails before anything reaches the website. The rule in the project is short: never implement a calculation a second time without a reference test that ties it to the core.",
            ],
          },
          {
            h: "Why this matters beyond Athar",
            p: [
              "Both libraries are open source. If you build a mosque display, a school timetable or your own app, you do not have to start from a blog post and a formula. You can take the core, run the same tests, and know that your numbers match ours.",
            ],
          },
        ],
      },
      de: {
        title: "Eine Rechnung, zwei Sprachen",
        description:
          "Wie Athar dafür sorgt, dass der Rechenkern in Java und sein TypeScript-Port im Browser nie auseinanderlaufen.",
        sections: [
          {
            p: [
              "Gebetszeiten lokal zu rechnen hilft nur, wenn das Ergebnis stimmt. Und sobald dieselbe Rechnung zweimal existiert, widerspricht sie sich irgendwann selbst. Ein Fix landet an einer Stelle und nicht an der anderen, und keiner merkt es, bis bei jemandem Fadschr vier Minuten daneben liegt.",
            ],
          },
          {
            h: "Eine Quelle der Wahrheit",
            p: [
              "Die Rechnungen von Athar stecken in einer Bibliothek: athan-core, in Java geschrieben und auf Maven Central veröffentlicht (org.openathar:athan-core). Sie enthält die Gebetszeiten als Port der PrayTimes.org-Methode, die Qibla-Richtung und die Hijri-Umrechnung nach dem Umm-al-Qura-Kalender.",
              "Die öffentliche API nutzt genau diese Bibliothek, aus Maven Central eingebunden wie jede andere Abhängigkeit. Eine zweite Kopie der Mathematik enthält sie nicht.",
            ],
          },
          {
            h: "Ein Port, der sich beweisen muss",
            p: [
              "Der Browser kann kein Java ausführen, deshalb nutzt die Website einen TypeScript-Port desselben Kerns. Ein Port ist ein Versprechen, und Versprechen driften. Deshalb muss der Port die Java-Ergebnisse treffen: Die Referenzwerte aus der Java-Testsuite werden bei jedem Build gegen die TypeScript-Umsetzung geprüft.",
              "Weichen beide ab, scheitert der Build, bevor etwas auf der Website landet. Die Regel im Projekt ist kurz: keine Rechnung ein zweites Mal umsetzen ohne Referenztest, der sie an den Kern bindet.",
            ],
          },
          {
            h: "Warum das über Athar hinaus zählt",
            p: [
              "Beide Bibliotheken sind Open Source. Wer eine Moschee-Anzeige, einen Schulstundenplan oder eine eigene App baut, muss nicht bei einem Blogartikel und einer Formel anfangen. Man nimmt den Kern, lässt dieselben Tests laufen und weiß, dass die eigenen Zahlen mit unseren übereinstimmen.",
            ],
          },
        ],
      },
      ar: {
        title: "حساب واحد بلغتين",
        description:
          "كيف يضمن أثر ألّا تفترق نواة الحساب المكتوبة بلغة Java عن نسختها بلغة TypeScript في المتصفح.",
        sections: [
          {
            p: [
              "حساب مواقيت الصلاة محليًا لا يفيد إلا إذا كانت النتيجة صحيحة. وحين يوجد الحساب نفسه في مكانين، فإنه سيخالف نفسه يومًا ما: يُصلَح خطأ في مكان ولا يُصلَح في الآخر، ولا ينتبه أحد حتى يتأخر وقت الفجر عند أحدهم أربع دقائق.",
            ],
          },
          {
            h: "مصدر واحد للحقيقة",
            p: [
              "حسابات أثر موجودة في مكتبة واحدة: athan-core، مكتوبة بلغة Java ومنشورة على Maven Central باسم org.openathar:athan-core. تشمل مواقيت الصلاة وفق طريقة PrayTimes.org، واتجاه القبلة، وتحويل التاريخ الهجري وفق تقويم أم القرى.",
              "والواجهة البرمجية العامة تستخدم هذه المكتبة نفسها، تجلبها من Maven Central كأي مكتبة أخرى، ولا تحتوي على نسخة ثانية من الرياضيات.",
            ],
          },
          {
            h: "نسخة عليها أن تثبت نفسها",
            p: [
              "المتصفح لا يشغّل Java، لذلك يستخدم الموقع نسخة من النواة نفسها بلغة TypeScript. والنسخة وعد، والوعود تنحرف مع الوقت. لذلك تُلزَم النسخة بنتائج Java: القيم المرجعية من اختبارات Java تُفحص على نسخة TypeScript في كل عملية بناء.",
              "وإذا اختلفت النتيجتان يومًا، يفشل البناء قبل أن يصل أي شيء إلى الموقع. والقاعدة في المشروع قصيرة: لا يُكتب حساب مرة ثانية من دون اختبار مرجعي يربطه بالنواة.",
            ],
          },
          {
            h: "لماذا يهم هذا خارج أثر أيضًا",
            p: [
              "المكتبتان مفتوحتا المصدر. من يبني شاشة لمسجد، أو جدولًا لمدرسة، أو تطبيقًا خاصًا به، لا يحتاج إلى البدء من مقال ومعادلة. يأخذ النواة، ويشغّل الاختبارات نفسها، ويعرف أن أرقامه تطابق أرقامنا.",
            ],
          },
        ],
      },
      pl: {
        title: "Jedno obliczenie, dwa języki",
        description:
          "Jak Athar dba o to, żeby rdzeń obliczeniowy w Javie i jego przeglądarkowa wersja w TypeScripcie zawsze dawały te same wyniki.",
        sections: [
          {
            p: [
              "Obliczanie czasów modlitw na urządzeniu ma sens tylko wtedy, gdy wynik jest poprawny. Gdy ten sam algorytm ma dwie wersje, ich wyniki prędzej czy później zaczną się różnić. Wystarczy wprowadzić poprawkę tylko w jednej z nich. Nikt niczego nie zauważy, dopóki aplikacja nie poda komuś godziny modlitwy fadżr z błędem czterech minut.",
            ],
          },
          {
            h: "Jedno źródło prawdy",
            p: [
              "Athar korzysta z jednej biblioteki obliczeniowej: athan-core, napisanej w Javie i dostępnej w Maven Central (org.openathar:athan-core). Biblioteka oblicza czasy modlitw metodą z PrayTimes.org, wyznacza kierunek modlitwy i przelicza daty według kalendarza Umm al-Kura.",
              "Publiczne API korzysta dokładnie z tej biblioteki, pobieranej z Maven Central jak każda inna zależność. Drugiej kopii tych obliczeń w nim nie ma.",
            ],
          },
          {
            h: "Port, który musi się wykazać",
            p: [
              "Przeglądarka nie wykonuje kodu w Javie, dlatego strona korzysta z wersji tego samego rdzenia napisanej w TypeScripcie. Przenosząc kod, obiecujemy te same wyniki, ale z czasem łatwo o rozbieżności. Dlatego przy każdym budowaniu aplikacji porównujemy wyniki wersji w TypeScripcie z wartościami wzorcowymi z testów wersji w Javie.",
              "Jeśli wyniki się różnią, proces budowania zostaje przerwany, zanim zmiany trafią na stronę. W projekcie obowiązuje prosta zasada: nie piszemy drugiej wersji obliczenia bez testu referencyjnego, który porównuje jej wynik z wynikiem rdzenia.",
            ],
          },
          {
            h: "Dlaczego to ważne nie tylko dla Athar",
            p: [
              "Obie biblioteki mają otwarty kod. Jeśli tworzysz tablicę z czasami modlitw dla meczetu, plan lekcji dla szkoły albo własną aplikację, nie musisz zaczynać od wpisu na blogu i wzoru. Możesz skorzystać z rdzenia, uruchomić te same testy i mieć pewność, że dostajesz takie same wyniki jak my.",
            ],
          },
        ],
      },
      tr: {
        title: "Tek hesap, iki dil",
        description:
          "Athar, Java ile yazılmış hesap çekirdeği ile tarayıcıdaki TypeScript portunun birbirinden ayrılmasını nasıl önlüyor?",
        sections: [
          {
            p: [
              "Namaz vakitlerini cihazda hesaplamak ancak sonuç doğruysa işe yarar. Aynı hesap iki yerde durduğunda ise er geç kendisiyle çelişir. Bir düzeltme bir tarafa yapılır, öbür tarafa yapılmaz; birinin sabah vakti dört dakika şaşana kadar da kimse fark etmez.",
            ],
          },
          {
            h: "Doğrunun tek kaynağı",
            p: [
              "Athar’ın bütün hesapları tek bir kütüphanede: athan-core. Java ile yazıldı ve Maven Central’da yayımlandı (org.openathar:athan-core). İçinde PrayTimes.org yönteminin portu olarak namaz vakitleri, kıble açısı ve Ümmü’l-Kurâ takvimine göre hicri tarih çevirisi var.",
              "Herkese açık API de tam olarak bu kütüphaneyi kullanıyor; onu diğer bağımlılıklar gibi Maven Central’dan alıyor. İçinde aynı matematiğin ikinci bir kopyası yok.",
            ],
          },
          {
            h: "Kendini kanıtlamak zorunda olan port",
            p: [
              "Tarayıcı Java çalıştıramaz. Bu yüzden site, aynı çekirdeğin TypeScript portunu kullanıyor. Port, verilmiş bir söz gibidir; sözler de zamanla gevşer. O yüzden port, Java’nın sonuçlarını tutturmak zorunda: Java testlerindeki referans değerler her derlemede TypeScript sürümüyle karşılaştırılıyor.",
              "İkisi bir gün ayrışırsa, siteye herhangi bir şey ulaşmadan derleme durur. Projedeki kural kısa: Onu çekirdeğe bağlayan bir referans testi olmadan hiçbir hesap ikinci kez yazılmaz.",
            ],
          },
          {
            h: "Bu neden yalnızca Athar için önemli değil?",
            p: [
              "İki kütüphane de açık kaynak. Bir cami ekranı, bir okul çizelgesi ya da kendi uygulamanı yapıyorsan işe bir blog yazısı ve bir formülle başlaman gerekmez. Çekirdeği alır, aynı testleri çalıştırır ve sayılarının bizimkilerle aynı olduğunu bilirsin.",
            ],
          },
        ],
      },
    },
  },
  {
    slug: "a-free-public-api",
    date: "2026-11-21",
    text: {
      en: {
        title: "A public API with nothing to sell",
        description:
          "What the Athar API offers today, how it stays free and fair without accounts, and what is still missing.",
        sections: [
          {
            p: [
              "Every developer who builds something for Muslims ends up solving the same problems: prayer times for a city, the Hijri date, the Qibla. Most start from zero, or from a paid API with a free tier that changes its terms one day.",
              "The Athar API is meant to be the boring alternative: free, documented, and with nothing to upsell.",
            ],
          },
          {
            h: "What is there today",
            p: [
              "The first version is live at api.openathar.org: prayer times for a day, a date range or many places at once, the current and next prayer, and an iCalendar feed you can subscribe to in any calendar app. Next to them: calculation methods, the Qibla bearing, Hijri conversion and calendars, Islamic events, the moon phase and a place search.",
              "Behind every prayer time is the same open-source core the website uses, so the API and openathar.org always give the same answer.",
            ],
          },
          {
            h: "Fair without accounts",
            p: [
              "There is no sign-up. To keep the service fair for everyone, requests are counted per IP address in a one-minute window. If you need more, you can create an API key yourself. A key is a random value with an optional label, a creation time and a request counter. No name, no e-mail address.",
            ],
          },
          {
            h: "What is not there yet",
            p: [
              "Since December the API also serves the Qur'an text with translations, each with its source and licence. Adhkar are not in the API yet. We want a text source whose licence clearly allows free redistribution before we publish them, and we would rather wait than guess.",
              "The developer portal on openathar.org lists every endpoint with examples and a playground. If something you need is missing, open an issue on GitHub. That is how the roadmap is decided.",
            ],
          },
        ],
      },
      de: {
        title: "Eine öffentliche API, die nichts verkaufen will",
        description:
          "Was die Athar-API heute bietet, wie sie ohne Konten kostenlos und fair bleibt und was noch fehlt.",
        sections: [
          {
            p: [
              "Wer Software für Musliminnen und Muslime baut, löst früher oder später dieselben Probleme: Gebetszeiten für eine Stadt, das Hijri-Datum, die Qibla. Die meisten fangen bei null an, oder bei einer bezahlten API mit Gratis-Stufe, deren Bedingungen sich eines Tages ändern.",
              "Die Athar-API soll die langweilige Alternative sein: kostenlos, dokumentiert und ohne etwas, das man später verkauft bekommt.",
            ],
          },
          {
            h: "Was es heute gibt",
            p: [
              "Die erste Version läuft unter api.openathar.org: Gebetszeiten für einen Tag, einen Zeitraum oder viele Orte auf einmal, das aktuelle und das nächste Gebet und ein iCalendar-Feed, den man in jeder Kalender-App abonnieren kann. Dazu Berechnungsmethoden, die Qibla-Richtung, Hijri-Umrechnung und Kalender, islamische Ereignisse, die Mondphase und eine Ortssuche.",
              "Hinter jeder Gebetszeit steht derselbe Open-Source-Kern wie auf der Website. API und openathar.org geben also immer dieselbe Antwort.",
            ],
          },
          {
            h: "Fair ohne Konten",
            p: [
              "Es gibt keine Anmeldung. Damit der Dienst für alle fair bleibt, werden Anfragen je IP-Adresse in einem Ein-Minuten-Fenster gezählt. Wer mehr braucht, legt sich selbst einen API-Schlüssel an. Ein Schlüssel ist ein Zufallswert mit optionalem Label, Erstellzeit und Anfragezähler. Kein Name, keine E-Mail-Adresse.",
            ],
          },
          {
            h: "Was noch fehlt",
            p: [
              "Seit Dezember liefert die API auch den Korantext mit Übersetzungen, jeweils mit Quelle und Lizenz. Adhkar sind noch nicht in der API. Wir wollen eine Textquelle, deren Lizenz die freie Weitergabe klar erlaubt, bevor wir sie veröffentlichen, und warten lieber, als zu raten.",
              "Das Entwicklerportal auf openathar.org listet jeden Endpunkt mit Beispielen und einer Testumgebung. Fehlt etwas, das du brauchst, öffne ein Issue auf GitHub. So entsteht die Roadmap.",
            ],
          },
        ],
      },
      ar: {
        title: "واجهة برمجية عامة لا تبيع شيئًا",
        description:
          "ما تقدّمه واجهة أثر البرمجية اليوم، وكيف تبقى مجانية وعادلة من دون حسابات، وما الذي لم يُنجز بعد.",
        sections: [
          {
            p: [
              "كل مطوّر يبني شيئًا للمسلمين يصطدم بالمشكلات نفسها: مواقيت الصلاة لمدينة ما، والتاريخ الهجري، واتجاه القبلة. معظمهم يبدأ من الصفر، أو من واجهة مدفوعة لها باقة مجانية قد تتغيّر شروطها يومًا ما.",
              "واجهة أثر البرمجية تريد أن تكون البديل الهادئ: مجانية، موثّقة، ولا شيء فيها يُباع لاحقًا.",
            ],
          },
          {
            h: "ما المتاح اليوم",
            p: [
              "النسخة الأولى تعمل على api.openathar.org: مواقيت الصلاة ليوم واحد أو لفترة أو لعدة أماكن دفعة واحدة، والصلاة الحالية والقادمة، وتقويم بصيغة iCalendar يمكن الاشتراك فيه من أي تطبيق تقويم. ومعها طرق الحساب، واتجاه القبلة، وتحويل التاريخ الهجري والتقاويم، والمناسبات الإسلامية، وطور القمر، والبحث عن الأماكن.",
              "وخلف كل وقت صلاة النواة المفتوحة المصدر نفسها التي يستخدمها الموقع، فتعطي الواجهة وopenathar.org الجواب نفسه دائمًا.",
            ],
          },
          {
            h: "عادلة من دون حسابات",
            p: [
              "لا يوجد تسجيل. ولكي تبقى الخدمة عادلة للجميع، تُعدّ الطلبات لكل عنوان IP خلال نافذة مدتها دقيقة. ومن يحتاج أكثر ينشئ مفتاحًا برمجيًا بنفسه. المفتاح قيمة عشوائية مع وصف اختياري، ووقت الإنشاء، وعدّاد للطلبات. لا اسم ولا بريد إلكتروني.",
            ],
          },
          {
            h: "ما لم يُنجز بعد",
            p: [
              "منذ كانون الأول تقدّم الواجهة نص القرآن مع ترجمات، ومع كلٍّ منها مصدره ورخصته. أما الأذكار فليست في الواجهة بعد. نريد مصدرًا للنص تسمح رخصته بوضوح بإعادة النشر المجاني قبل أن ننشره، ونفضّل الانتظار على التخمين.",
              "بوابة المطوّرين على openathar.org تعرض كل نقطة وصول مع أمثلة وبيئة تجربة. وإن كان شيء تحتاجه ناقصًا، افتح طلبًا (issue) على GitHub؛ هكذا تُرسم خارطة الطريق.",
            ],
          },
        ],
      },
      pl: {
        title: "Publiczne API, które niczego nie sprzedaje",
        description:
          "Co już oferuje API Athar, jak zapewniamy wszystkim bezpłatny dostęp na równych zasadach bez zakładania konta i czego jeszcze brakuje.",
        sections: [
          {
            p: [
              "Każdy, kto tworzy oprogramowanie dla muzułmanów, w końcu staje przed tymi samymi pytaniami: jak wyznaczyć czasy modlitw w danym mieście, ustalić datę w kalendarzu hidżry i wskazać kierunek modlitwy? Większość zaczyna od zera albo korzysta z płatnego API z darmowym planem, którego warunki pewnego dnia się zmieniają.",
              "API Athar ma być przewidywalne aż do znudzenia: jest darmowe, ma dokumentację i nikt nie będzie cię namawiać na płatny plan.",
            ],
          },
          {
            h: "Co już działa",
            p: [
              "Pierwsza wersja działa pod adresem api.openathar.org. Podaje czasy modlitw na jeden dzień, na wybrany okres albo dla wielu miejsc naraz. Wskazuje, na którą modlitwę jest teraz pora i która będzie następna. Udostępnia też kanał iCalendar, który możesz subskrybować w dowolnej aplikacji kalendarzowej. Znajdziesz tam również metody obliczeń, kierunek modlitwy, przelicznik dat i kalendarze hidżry, wydarzenia islamskie, fazę księżyca oraz wyszukiwarkę miejsc.",
              "API oblicza czasy modlitw za pomocą tego samego otwartego rdzenia co strona openathar.org, więc w obu miejscach dostajesz ten sam wynik.",
            ],
          },
          {
            h: "Równe zasady bez zakładania konta",
            p: [
              "Nie ma rejestracji. Żeby wszyscy mogli korzystać z usługi na równych zasadach, osobno dla każdego adresu IP liczymy zapytania z okresu jednej minuty. Jeśli potrzebujesz wyższego limitu, możesz samodzielnie utworzyć klucz API. Klucz ma losową wartość. Zapisujemy czas jego utworzenia, liczbę zapytań i etykietę, jeśli ją dodasz. Nie podajesz imienia, nazwiska ani adresu e-mail.",
            ],
          },
          {
            h: "Czego jeszcze nie ma",
            p: [
              "Od grudnia API udostępnia także tekst Koranu z przekładami. Zarówno przy tekście oryginalnym, jak i przy każdym przekładzie podajemy źródło i licencję. Azkarów w API jeszcze nie ma. Zanim je opublikujemy, chcemy znaleźć źródło, którego licencja wyraźnie pozwala na swobodne rozpowszechnianie tekstu. Wolimy poczekać, niż zgadywać.",
              "W portalu dla programistów na openathar.org znajdziesz opis każdego endpointu, przykłady i miejsce, w którym możesz wypróbować zapytania. Jeśli czegoś potrzebujesz, a nie ma tego w API, zgłoś to na GitHubie. Tak ustalamy, nad czym będziemy pracować.",
            ],
          },
        ],
      },
      tr: {
        title: "Satacak bir şeyi olmayan, herkese açık bir API",
        description:
          "Athar API’si bugün neler sunuyor, hesap açtırmadan nasıl ücretsiz ve adil kalıyor ve henüz neler eksik?",
        sections: [
          {
            p: [
              "Müslümanlar için bir şey geliştiren herkes sonunda aynı sorunlarla uğraşır: bir şehrin namaz vakitleri, hicri tarih, kıble. Çoğu kişi ya sıfırdan başlar ya da ücretsiz paketinin koşulları bir gün değişen ücretli bir API’den.",
              "Athar API’si işin sıkıcı seçeneği olmak istiyor: ücretsiz, belgelenmiş ve sonradan sana satılacak hiçbir şeyi yok.",
            ],
          },
          {
            h: "Bugün neler var?",
            p: [
              "İlk sürüm api.openathar.org adresinde yayında: tek bir gün, bir tarih aralığı ya da aynı anda birçok yer için namaz vakitleri, içinde bulunulan ve sıradaki namaz, bir de her takvim uygulamasından abone olunabilen bir iCalendar akışı. Bunların yanında hesaplama yöntemleri, kıble açısı, hicri tarih çevirisi ve takvimler, dini günler, ayın evresi ve yer arama var.",
              "Her namaz vaktinin arkasında sitenin de kullandığı aynı açık kaynak çekirdek duruyor. Bu yüzden API ile openathar.org her zaman aynı cevabı verir.",
            ],
          },
          {
            h: "Hesap açmadan adil kullanım",
            p: [
              "Kayıt yok. Hizmet herkes için adil kalsın diye istekler, IP adresi başına bir dakikalık bir pencerede sayılıyor. Daha fazlasına ihtiyacın varsa kendine bir API anahtarı oluşturabilirsin. Anahtar; rastgele bir değer, isteğe bağlı bir etiket, oluşturulma zamanı ve bir istek sayacından oluşur. İsim yok, e-posta adresi yok.",
            ],
          },
          {
            h: "Henüz neler yok?",
            p: [
              "API, aralık ayından beri Kur’an metnini ve meallerini de sunuyor; her biri kaynağı ve lisansıyla birlikte. Zikirler ise henüz API’de yok. Yayımlamadan önce, lisansı serbestçe paylaşmaya açıkça izin veren bir metin kaynağı istiyoruz. Tahmin yürütmektense beklemeyi yeğleriz.",
              "openathar.org’daki geliştirici portalında her uç nokta, örnekleri ve deneme alanıyla birlikte yer alıyor. İhtiyaç duyduğun bir şey eksikse GitHub’da bir issue aç. Yol haritası böyle belirleniyor.",
            ],
          },
        ],
      },
    },
  },
  {
    slug: "athar-on-your-phone",
    date: "2026-11-20",
    text: {
      en: {
        title: "Athar comes to your phone",
        description:
          "The Athar app 1.0: prayer times, adhan alarms, Qibla and the moon, calculated on your phone, and a tree that grows with your dhikr. Submitted to the App Store this weekend.",
        sections: [
          {
            p: [
              "Until now Athar lived in the browser. This weekend we hand version 1.0 of the Athar app to Apple's review. It is the same night, the same gold and the same moon as this website, only in your pocket and without needing a connection.",
            ],
          },
          {
            h: "What is in it",
            p: [
              "Prayer times for where you are, with a live countdown to the next prayer. The calculation runs on the phone with the same TypeScript core as this website, so the app works offline.",
              "Adhan alarms for each of the five prayers. They are set on the phone itself, seven days ahead, never through a push service, because a push message cannot be trusted to arrive on the minute.",
              "A Qibla compass, tonight's real moon with its age and the next new and full moon, the Hijri month, the coming Islamic dates, a du'a for the part of the day with its hadith source, and English, German, Arabic, Polish and Turkish with full right-to-left layout.",
            ],
          },
          {
            h: "A tree that grows with your dhikr",
            p: [
              "The new part is the tree. It is a tasbih counter: 33 times SubhanAllah, 33 times Alhamdulillah, 34 times Allahu akbar, the round the Prophet ﷺ taught Fatimah (Sahih al-Bukhari 6318, Sahih Muslim 2727).",
              "Every count grows the tree a little: first the trunk, then branches, then leaves. Every full round of 100 opens a gold blossom. The tree is drawn from code, not from a picture, and its shape comes from a seed planted on your phone, so no two trees are the same. Athar means trace. This is one you can watch grow.",
              "The count stays on your phone. There is no account it could be sent to. Below it is the feelings tree from this website: branches in the chest, roots in the belly, 133 feelings to tap.",
            ],
          },
          {
            h: "The same promise",
            p: [
              "No account, no ads, no tracking, no analytics. Your location is used on the phone and stays there. The only thing the app ever sends is a city name you type into the search, and that goes to our own API, not to a third party.",
            ],
          },
          {
            h: "When, and how you can help",
            p: [
              "iPhone: Apple's review is through. Version 1.0 is in the App Store now.",
              "Android follows. Google asks new developer accounts to run a closed test with at least twelve testers over fourteen days first. If you have an Android phone and would like to be one of them, open an issue on GitHub in openathar/athar and we will add you.",
            ],
            store: true,
          },
        ],
      },
      de: {
        title: "Athar kommt aufs Telefon",
        description:
          "Die Athar-App 1.0: Gebetszeiten, Adhan-Alarme, Qibla und der Mond, auf deinem Telefon berechnet, und ein Baum, der mit deinem Dhikr wächst. Am Wochenende geht sie an den App Store.",
        sections: [
          {
            p: [
              "Bisher lebte Athar im Browser. An diesem Wochenende geben wir Version 1.0 der Athar-App in Apples Prüfung. Es ist dieselbe Nacht, dasselbe Gold und derselbe Mond wie auf dieser Website, nur in deiner Tasche und ohne Verbindung.",
            ],
          },
          {
            h: "Was drin ist",
            p: [
              "Gebetszeiten für deinen Ort, mit einem laufenden Countdown bis zum nächsten Gebet. Die Berechnung läuft auf dem Telefon, mit demselben TypeScript-Kern wie diese Website. Deshalb funktioniert die App auch offline.",
              "Adhan-Alarme für jedes der fünf Gebete. Sie werden auf dem Telefon selbst gestellt, sieben Tage im Voraus, nie über einen Push-Dienst, denn auf eine Push-Nachricht ist minutengenau kein Verlass.",
              "Ein Qibla-Kompass, der echte Mond heute Nacht mit Alter, nächstem Neu- und Vollmond, der Hijri-Monat, die nächsten islamischen Daten, ein Du'a zur Tageszeit mit Hadith-Quelle, und Englisch, Deutsch, Arabisch, Polnisch und Türkisch mit vollständigem Rechts-nach-links-Layout.",
            ],
          },
          {
            h: "Ein Baum, der mit deinem Dhikr wächst",
            p: [
              "Neu ist der Baum. Er ist ein Tasbih-Zähler: 33-mal SubhanAllah, 33-mal Alhamdulillah, 34-mal Allahu akbar, die Runde, die der Prophet ﷺ Fatima lehrte (Sahih al-Bukhari 6318, Sahih Muslim 2727).",
              "Jede Zählung lässt den Baum ein Stück wachsen: erst den Stamm, dann Äste, dann Blätter. Jede volle Runde von 100 öffnet eine goldene Blüte. Der Baum ist aus Code gezeichnet, nicht aus einem Bild, und seine Form kommt aus einem Samen, der auf deinem Telefon gesetzt wird. Kein Baum gleicht dem anderen. Athar heißt Spur. Diese kannst du wachsen sehen.",
              "Die Zählung bleibt auf deinem Telefon. Es gibt kein Konto, an das sie gehen könnte. Darunter steht der Gefühlsbaum von dieser Website: Äste in der Brust, Wurzeln im Bauch, 133 Gefühle zum Antippen.",
            ],
          },
          {
            h: "Dasselbe Versprechen",
            p: [
              "Kein Konto, keine Werbung, kein Tracking, keine Analyse. Dein Standort wird auf dem Telefon genutzt und bleibt dort. Das Einzige, was die App je sendet, ist ein Städtename, den du in die Suche tippst, und der geht an unsere eigene API, nicht an Dritte.",
            ],
          },
          {
            h: "Wann, und wie du helfen kannst",
            p: [
              "iPhone: Apples Prüfung ist durch. Version 1.0 ist jetzt im App Store.",
              "Android folgt. Google verlangt von neuen Entwicklerkonten zuerst einen geschlossenen Test mit mindestens zwölf Testern über vierzehn Tage. Wenn du ein Android-Telefon hast und dabei sein möchtest, eröffne ein Issue auf GitHub in openathar/athar, dann nehmen wir dich auf.",
            ],
            store: true,
          },
        ],
      },
      ar: {
        title: "أثر يصل إلى هاتفك",
        description:
          "تطبيق أثر ١٫٠: مواقيت الصلاة وتنبيهات الأذان والقبلة والقمر، تُحسب على هاتفك، وشجرة تنمو مع ذكرك. نقدّمه إلى متجر App Store في عطلة نهاية هذا الأسبوع.",
        sections: [
          {
            p: [
              "عاش أثر حتى الآن في المتصفح. وفي عطلة نهاية هذا الأسبوع نقدّم الإصدار ١٫٠ من تطبيق أثر إلى مراجعة Apple. هو الليل نفسه، والذهبي نفسه، والقمر نفسه الذي في هذا الموقع، لكن في جيبك، ودون حاجة إلى اتصال.",
            ],
          },
          {
            h: "ما فيه",
            p: [
              "مواقيت الصلاة لمكانك، مع عدّ تنازلي حيّ حتى الصلاة التالية. يجري الحساب على الهاتف بالنواة نفسها المكتوبة بلغة TypeScript التي يستخدمها هذا الموقع، لذلك يعمل التطبيق دون اتصال.",
              "تنبيهات الأذان لكل صلاة من الصلوات الخمس. تُضبط على الهاتف نفسه لسبعة أيام مقبلة، ولا تمرّ أبدًا عبر خدمة إشعارات خارجية، لأن رسالة كهذه لا يُعتمد على وصولها في دقيقتها.",
              "بوصلة القبلة، وقمر الليلة الحقيقي بعمره وموعد المحاق والبدر القادمين، والشهر الهجري، والمناسبات الإسلامية القادمة، ودعاء لوقت اليوم مع مصدره من الحديث، وخمس لغات: الإنجليزية والألمانية والعربية والبولندية والتركية، مع اتجاه كامل من اليمين إلى اليسار.",
            ],
          },
          {
            h: "شجرة تنمو مع ذكرك",
            p: [
              "الجديد هو الشجرة. إنها عدّاد تسبيح: سبحان الله ثلاثًا وثلاثين، والحمد لله ثلاثًا وثلاثين، والله أكبر أربعًا وثلاثين، كما علّمها النبي ﷺ فاطمة (صحيح البخاري ٦٣١٨، صحيح مسلم ٢٧٢٧).",
              "كل تسبيحة تُنمي الشجرة قليلًا: الجذع أولًا، ثم الأغصان، ثم الأوراق. وكل دورة كاملة من مئة تفتح زهرة ذهبية. الشجرة مرسومة بالبرمجة لا بصورة، وشكلها يأتي من بذرة تُزرع على هاتفك، فلا تشبه شجرةٌ أخرى. أثر يعني ما يبقى بعدك، وهذا أثر تراه ينمو.",
              "العدّ يبقى على هاتفك، فلا حساب يمكن أن يُرسل إليه. وتحتها شجرة المشاعر من هذا الموقع: أغصان في الصدر، وجذور في البطن، و١٣٣ شعورًا تلمسها.",
            ],
          },
          {
            h: "الوعد نفسه",
            p: [
              "بلا حساب، بلا إعلانات، بلا تتبّع، بلا أدوات تحليل. موقعك يُستخدم على الهاتف ويبقى عليه. والشيء الوحيد الذي يرسله التطبيق هو اسم مدينة تكتبه في البحث، ويذهب إلى واجهتنا البرمجية نحن، لا إلى طرف آخر.",
            ],
          },
          {
            h: "متى، وكيف تساعد",
            p: [
              "آيفون: انتهت مراجعة Apple، والإصدار ١٫٠ متاح الآن في متجر App Store.",
              "أندرويد يلحق به. تطلب Google من حسابات المطوّرين الجديدة اختبارًا مغلقًا أولًا مع اثني عشر مختبِرًا على الأقل لأربعة عشر يومًا. إن كان لديك هاتف أندرويد وتودّ أن تكون منهم، افتح طلبًا (issue) على GitHub في openathar/athar وسنضيفك.",
            ],
            store: true,
          },
        ],
      },
      pl: {
        title: "Athar trafia na twój telefon",
        description:
          "Athar 1.0 oblicza na twoim telefonie czasy modlitw, kierunek modlitwy i fazę księżyca. Ustawia alarmy adhanu, a z każdym powtórzeniem dhikru rośnie twoje drzewo. W ten weekend przekazujemy aplikację do weryfikacji w App Store.",
        sections: [
          {
            p: [
              "Do tej pory Athar działał tylko w przeglądarce. W ten weekend przekazujemy wersję 1.0 aplikacji Athar firmie Apple do weryfikacji. Ta sama noc, to samo złoto i ten sam księżyc co na stronie. Tyle że teraz w twojej kieszeni, nawet bez połączenia z siecią.",
            ],
          },
          {
            h: "Co jest w środku",
            p: [
              "Czasy modlitw dla miejsca, w którym jesteś, i odliczanie do następnej modlitwy. Aplikacja wykonuje obliczenia na telefonie. Korzysta z tego samego rdzenia w TypeScripcie co strona, więc działa także bez internetu.",
              "Alarm z adhanem na każdą z pięciu modlitw. Aplikacja ustawia alarmy bezpośrednio na telefonie na siedem dni naprzód. Nie korzysta przy tym z powiadomień push, bo nie ma gwarancji, że powiadomienie dotrze dokładnie o wyznaczonej porze.",
              "Kompas wskazuje kierunek modlitwy. Możesz też zobaczyć, jak tej nocy wygląda księżyc, ile czasu minęło od nowiu i kiedy przypadną najbliższy nów i pełnia. Znajdziesz tu również bieżący miesiąc w kalendarzu hidżry, daty nadchodzących wydarzeń islamskich i du’a na daną porę dnia ze wskazaniem hadisu, z którego pochodzi. Aplikacja działa po angielsku, niemiecku, arabsku, polsku i turecku. W wersji arabskiej cały interfejs ma układ od prawej do lewej.",
            ],
          },
          {
            h: "Drzewo, które rośnie razem z twoim dhikrem",
            p: [
              "Nowością jest drzewo. To licznik tasbihu: 33 razy SubhanAllah, 33 razy Alhamdulillah i 34 razy Allahu akbar. Takiego dhikru Prorok ﷺ nauczył Fatimę (Sahih al-Bukhari 6318, Sahih Muslim 2727).",
              "Z każdym powtórzeniem drzewo trochę rośnie: najpierw pień, potem gałęzie, potem liście. Po każdych 100 powtórzeniach rozkwita złoty kwiat. To nie jest gotowy obrazek. Aplikacja rysuje drzewo, a jego kształt zależy od nasiona zasianego na twoim telefonie. Nie ma więc dwóch takich samych drzew. Athar znaczy „ślad”. Możesz patrzeć, jak ten ślad rośnie.",
              "Liczba powtórzeń zostaje na twoim telefonie. Nie ma konta, na które aplikacja mogłaby ją wysłać. Poniżej znajdziesz znane ze strony drzewo uczuć: gałęzie w piersi, korzenie w brzuchu. Możesz dotknąć na ekranie każdego ze 133 uczuć.",
            ],
          },
          {
            h: "Ta sama obietnica",
            p: [
              "Bez konta, reklam, śledzenia i zbierania statystyk. Aplikacja korzysta z twojej lokalizacji tylko na telefonie. Wysyła jedynie nazwę miasta, jeśli wpiszesz ją w wyszukiwarce. Nazwa trafia do naszego API, nie do zewnętrznego dostawcy.",
            ],
          },
          {
            h: "Kiedy i jak możesz pomóc",
            p: [
              "iPhone: Apple zatwierdziło aplikację. Wersja 1.0 jest już w App Store.",
              "Wersja na Androida pojawi się później. Osoby z nowym kontem deweloperskim Google muszą najpierw przeprowadzić zamknięty test z udziałem co najmniej dwunastu osób przez czternaście dni. Jeśli masz telefon z Androidem i chcesz wziąć udział, zgłoś się w repozytorium openathar/athar na GitHubie przez kartę Issues, a dodamy cię do testu.",
            ],
            store: true,
          },
        ],
      },
      tr: {
        title: "Athar telefonuna geliyor",
        description:
          "Athar uygulaması 1.0: telefonunda hesaplanan namaz vakitleri, ezan alarmları, kıble ve ay, bir de zikrinle büyüyen bir ağaç. Bu hafta sonu App Store’a gönderiliyor.",
        sections: [
          {
            p: [
              "Athar bugüne kadar tarayıcıda yaşıyordu. Bu hafta sonu Athar uygulamasının 1.0 sürümünü Apple’ın incelemesine veriyoruz. Bu sitedeki aynı gece, aynı altın rengi ve aynı ay; bu kez cebinde ve bağlantı gerektirmeden.",
            ],
          },
          {
            h: "İçinde neler var?",
            p: [
              "Bulunduğun yerin namaz vakitleri ve sıradaki namaza canlı geri sayım. Hesap, bu sitedeki TypeScript çekirdeğinin aynısıyla telefonda yapılır; uygulama bu sayede çevrimdışı da çalışır.",
              "Beş vaktin her biri için ezan alarmı. Alarmlar yedi gün önceden, doğrudan telefonun kendisinde kurulur; hiçbir zaman bir push servisinden geçmez, çünkü bir push bildiriminin tam dakikasında geleceğine güvenilemez.",
              "Kıble pusulası, yaşı ve sonraki yeni ay ile dolunay tarihleriyle bu gecenin gerçek ayı, hicri ay, yaklaşan dini günler, günün vaktine uygun, hadis kaynağı belirtilmiş bir dua. Diller: sağdan sola düzeni eksiksiz olmak üzere İngilizce, Almanca, Arapça, Lehçe ve Türkçe.",
            ],
          },
          {
            h: "Zikrinle büyüyen bir ağaç",
            p: [
              "Yeni olan, ağaç. Bu bir tesbih sayacı: 33 kez Sübhanallah, 33 kez Elhamdülillah, 34 kez Allahu ekber; Peygamberimizin ﷺ Hz. Fatıma’ya öğrettiği tesbih (Sahih-i Buhari 6318, Sahih-i Müslim 2727).",
              "Her sayışta ağaç biraz büyür: önce gövde, sonra dallar, sonra yapraklar. 100’e tamamlanan her turda altın bir çiçek açar. Ağaç bir resim değil, kodla çiziliyor. Şeklini telefonunda ekilen bir tohumdan alıyor; bu yüzden hiçbir ağaç diğerine benzemiyor. Athar, iz demek. Bu, büyüdüğünü görebildiğin bir iz.",
              "Sayım telefonunda kalır. Gönderilebileceği bir hesap yok. Onun altında bu sitedeki duygu ağacı var: dalları göğüste, kökleri karında, dokunabileceğin 133 duygu.",
            ],
          },
          {
            h: "Aynı söz",
            p: [
              "Hesap yok, reklam yok, takip yok, analiz yok. Konumun telefonda kullanılır ve orada kalır. Uygulamanın gönderdiği tek şey, aramaya yazdığın şehir adıdır; o da üçüncü bir tarafa değil, bizim kendi API’mize gider.",
            ],
          },
          {
            h: "Ne zaman ve sen nasıl yardım edebilirsin?",
            p: [
              "iPhone: Apple’ın incelemesi tamamlandı. 1.0 sürümü şimdi App Store’da.",
              "Sırada Android var. Google, yeni geliştirici hesaplarından önce en az on iki kişiyle on dört gün süren kapalı bir test istiyor. Android telefonun varsa ve bu teste katılmak istersen GitHub’da openathar/athar altında bir issue aç, seni ekleyelim.",
            ],
            store: true,
          },
        ],
      },
    },
  },
  {
    slug: "where-will-the-crescent-be-seen",
    date: "2026-12-25",
    text: {
      en: {
        title: "Where will the crescent be seen?",
        description:
          "Ramadan 1448 is about six weeks away. Athar now has a crescent map, a timetable for your city and a countdown in the app, and says clearly what a calculation cannot decide.",
        sections: [
          {
            p: [
              "Every year the same evening. Families wait, phones light up, and one question goes around: has it been seen?",
              "By calculation, the first fast of Ramadan 1448 is Monday, 8 February 2027. The crescent is sought on the evening of Saturday, 6 February, the 29th of Sha'ban. We used the weeks before it to prepare Athar for that evening.",
            ],
          },
          {
            h: "A map for one evening",
            p: [
              "The Ramadan page on openathar.org now has a world map. It shows where the new crescent could be visible after sunset: easily with the naked eye, only with binoculars, or not at all. Tap any place and you see when the sun sets there, how long the moon stays after it, and the best time to look.",
              "For 6 February the map is empty. The new moon is at 15:56 UTC, and in Amman and Makkah the sun has already set by then. Our calculation finds no place on the map where the crescent could be seen that evening.",
              "One evening later it looks different. On 7 February the moon stays about 49 minutes after sunset in Amman. Binoculars should find it, and in a perfectly clear sky perhaps the eye alone. In Dakar it should be easy to see.",
            ],
          },
          {
            h: "What the map does not decide",
            p: [
              "It is a prediction from astronomy, not a sighting. The month begins with the actual sighting, or with the decision of the authority you follow. Calculated calendars such as Umm al-Qura follow their own rule and can differ from the map.",
              "That is why the timetable has a switch: one day earlier, as calculated, one day later. Your community decides, and Athar follows.",
            ],
          },
          {
            h: "The timetable for your city",
            p: [
              "Above the map is the imsakiyya: when suhur ends and when to break the fast, for every day of the month. Pick your city and the calculation method your mosque uses, then print the page or subscribe to it in your calendar.",
              "The times are calculated in your browser. If you subscribe, your calendar app fetches them from our server, and the address contains the place rounded to about one kilometre. We would rather tell you that than let you find it.",
            ],
          },
          {
            h: "In the app",
            p: [
              "Version 1.2 for iPhone and iPad is in the App Store. From the first of Sha'ban it counts down to Ramadan and can remind you of the evening of the sighting. During the month it shows the time left until suhur ends and until iftar, and which day of the fast it is.",
              "A Hijri calendar with the Sunnah fasting days is new as well, and so are 46 du'as which the Qur'an quotes from 13 prophets. The app is still free, without ads and without an account.",
            ],
            store: true,
          },
          {
            h: "For developers",
            p: [
              "The same timetable is in the public API, as data and as a calendar feed. The API now also serves the Qur'an text and translations, and every answer names its source, version and licence. Adhkar are still missing there.",
            ],
          },
          {
            h: "Before Sha'ban begins",
            p: [
              "Choose your city once and send the timetable to someone who still keeps the paper one on the fridge. Print it for them if you have to. On the evening of the 29th, go outside anyway, even when the map says there is nothing to see. People looked up long before there were maps.",
            ],
          },
        ],
      },
      de: {
        title: "Wo wird der Hilal zu sehen sein?",
        description:
          "Ramadan 1448 ist noch etwa sechs Wochen entfernt. Athar hat jetzt eine Hilal-Karte, einen Zeitplan für deine Stadt und einen Countdown in der App und sagt klar, was eine Berechnung nicht entscheiden kann.",
        sections: [
          {
            p: [
              "Jedes Jahr derselbe Abend. Familien warten, Telefone leuchten auf, und eine Frage geht herum: Wurde er gesehen?",
              "Laut Berechnung ist der erste Fastentag des Ramadan 1448 Montag, der 8. Februar 2027. Gesucht wird der Hilal am Abend des 6. Februar, einem Samstag, dem 29. Scha'ban. Die Wochen davor haben wir genutzt, um Athar auf diesen Abend vorzubereiten.",
            ],
          },
          {
            h: "Eine Karte für einen Abend",
            p: [
              "Die Ramadan-Seite auf openathar.org hat jetzt eine Weltkarte. Sie zeigt, wo die neue Mondsichel nach Sonnenuntergang sichtbar sein könnte: gut mit bloßem Auge, nur mit Fernglas oder gar nicht. Tippe auf einen Ort, und du siehst, wann dort die Sonne untergeht, wie lange der Mond danach noch steht und wann die beste Zeit zum Schauen ist.",
              "Für den 6. Februar ist die Karte leer. Neumond ist um 15:56 UTC, und in Amman und Mekka ist die Sonne dann schon untergegangen. Unsere Rechnung findet auf der Karte keinen Ort, an dem die Sichel an diesem Abend zu sehen wäre.",
              "Einen Abend später sieht es anders aus. Am 7. Februar steht der Mond in Amman nach Sonnenuntergang noch etwa 49 Minuten am Himmel. Mit dem Fernglas sollte er zu finden sein, bei völlig klarem Himmel vielleicht auch mit bloßem Auge. In Dakar sollte er gut zu sehen sein.",
            ],
          },
          {
            h: "Was die Karte nicht entscheidet",
            p: [
              "Sie ist eine astronomische Vorhersage, keine Sichtung. Der Monat beginnt mit der tatsächlichen Sichtung oder mit der Entscheidung der Stelle, der du folgst. Berechnete Kalender wie Umm al-Qura haben ihre eigene Regel und können von der Karte abweichen.",
              "Deshalb hat der Zeitplan einen Schalter: einen Tag früher, wie berechnet, einen Tag später. Deine Gemeinde entscheidet, Athar richtet sich danach.",
            ],
          },
          {
            h: "Der Zeitplan für deine Stadt",
            p: [
              "Über der Karte steht die Imsakiyya: wann der Suhur endet und wann das Fasten gebrochen wird, für jeden Tag des Monats. Wähle deine Stadt und die Berechnungsmethode deiner Moschee, dann drucke die Seite aus oder abonniere sie im Kalender.",
              "Gerechnet wird in deinem Browser. Beim Abo holt deine Kalender-App die Zeiten von unserem Server, und die Adresse enthält den Ort auf etwa einen Kilometer gerundet. Das sagen wir dir lieber selbst, als dass du es findest.",
            ],
          },
          {
            h: "In der App",
            p: [
              "Version 1.2 für iPhone und iPad ist im App Store. Ab dem 1. Scha'ban zählt sie die Tage bis Ramadan und kann dich an den Abend der Sichtung erinnern. Im Monat selbst zeigt sie die Zeit bis zum Ende des Suhur und bis zum Iftar und den wievielten Fastentag du hast.",
              "Neu sind auch ein Hijri-Kalender mit den Fastentagen der Sunnah und 46 Du'as, die der Koran von 13 Propheten überliefert. Die App bleibt kostenlos, ohne Werbung und ohne Konto.",
            ],
            store: true,
          },
          {
            h: "Für Entwickler",
            p: [
              "Derselbe Zeitplan steht in der öffentlichen API, als Daten und als Kalender-Feed. Sie liefert jetzt auch den Korantext und Übersetzungen, und jede Antwort nennt Quelle, Version und Lizenz. Adhkar fehlen dort noch.",
            ],
          },
          {
            h: "Bevor Scha'ban beginnt",
            p: [
              "Wähle einmal deine Stadt und schick den Zeitplan jemandem, bei dem noch der aus Papier am Kühlschrank hängt. Druck ihn aus, wenn es sein muss. Und geh am Abend des 29. trotzdem hinaus, auch wenn die Karte sagt, dass nichts zu sehen ist. Menschen haben lange vor jeder Karte nach oben geschaut.",
            ],
          },
        ],
      },
      ar: {
        title: "أين سيُرى الهلال؟",
        description:
          "بقي على رمضان ١٤٤٨ نحو ستة أسابيع. في أثر الآن خريطة للهلال، وإمساكية لمدينتك، وعدّ تنازلي في التطبيق، مع كلام واضح عمّا لا يستطيع الحساب أن يحسمه.",
        sections: [
          {
            p: [
              "المساء نفسه كل عام. العائلة تنتظر، والهواتف تضيء، وسؤال واحد يدور بين الجميع: هل رُئي؟",
              "بالحساب، أول أيام الصيام في رمضان ١٤٤٨ هو الاثنين ٨ شباط (فبراير) ٢٠٢٧، ويُتحرّى الهلال بعد غروب شمس السبت ٦ شباط، وهو التاسع والعشرون من شعبان. وقد أمضينا الأسابيع الماضية نهيّئ أثر لذلك المساء.",
            ],
          },
          {
            h: "خريطة لمساء واحد",
            p: [
              "في صفحة رمضان على openathar.org خريطة للعالم تبيّن أين يمكن أن يُرى الهلال بعد الغروب: بسهولة بالعين المجردة، أو بالمنظار فقط، أو لا يُرى أبدًا. انقر أي مكان لتعرف متى تغرب الشمس فيه، وكم يمكث القمر بعدها، وما أفضل وقت للنظر.",
              "في مساء ٦ شباط تبقى الخريطة خالية. يقع الاقتران في الساعة ١٥:٥٦ بالتوقيت العالمي، وتكون الشمس قد غربت في عمّان ومكة قبل ذلك. ولا يجد حسابنا على الخريطة مكانًا يمكن أن يُرى فيه الهلال في تلك الليلة.",
              "وبعد ليلة واحدة تتغيّر الصورة. ففي ٧ شباط يمكث القمر في عمّان نحو ٤٩ دقيقة بعد الغروب، فيُنتظر أن يُرى بالمنظار، وربما بالعين وحدها إن صفت السماء تمامًا. أما في داكار فيُنتظر أن تكون رؤيته سهلة.",
            ],
          },
          {
            h: "ما لا تحسمه الخريطة",
            p: [
              "هذا توقّع فلكي وليس رؤية. يبدأ الشهر برؤية الهلال فعلًا، أو بقرار الجهة التي تتبعها. وللتقاويم المحسوبة مثل أم القرى قاعدتها الخاصة، وقد تختلف عن الخريطة.",
              "لذلك وضعنا في الإمساكية خيارًا بسيطًا: قبل يوم، أو كما في الحساب، أو بعد يوم. القرار لأهل بلدك، وأثر يتبعه.",
            ],
          },
          {
            h: "إمساكية مدينتك",
            p: [
              "فوق الخريطة إمساكية الشهر: متى ينتهي السحور ومتى يحين الإفطار، يومًا بيوم. اختر مدينتك وطريقة الحساب المعتمدة في مسجدك، ثم اطبع الصفحة أو اشترك فيها من تقويمك.",
              "تُحسب الأوقات في متصفحك. فإن اشتركت، جلبها تطبيق التقويم من خادمنا، وفي عنوان الاشتراك مكانك مقرّبًا إلى نحو كيلومتر واحد. نقولها لك نحن، قبل أن تكتشفها وحدك.",
            ],
          },
          {
            h: "في التطبيق",
            p: [
              "الإصدار ١٫٢ متاح في App Store لأجهزة iPhone وiPad. يبدأ العدّ التنازلي لرمضان من أول شعبان، ويمكنه أن يذكّرك بمساء التحرّي. وفي الشهر نفسه ترى كم بقي على نهاية السحور وعلى الإفطار، وفي أي يوم من الصيام أنت.",
              "ومن الجديد أيضًا تقويم هجري فيه أيام صيام السنّة، و٤٦ دعاءً حكاها القرآن عن ١٣ نبيًّا. والتطبيق كما كان: مجاني، بلا إعلانات، وبلا حساب.",
            ],
            store: true,
          },
          {
            h: "للمطوّرين",
            p: [
              "الإمساكية نفسها متاحة في الواجهة البرمجية العامة، بياناتٍ وتقويمًا يمكن الاشتراك فيه. وصارت الواجهة تقدّم نص القرآن وترجمات له، ومع كل جواب المصدر ورقم الإصدار والرخصة. أما الأذكار فلم تصل إليها بعد.",
            ],
          },
          {
            h: "قبل أن يدخل شعبان",
            p: [
              "اختر مدينتك مرة واحدة، وأرسل الإمساكية إلى من لا يزال يعلّق الورقية على باب الثلاجة. واطبعها له إن لزم الأمر. وفي مساء التاسع والعشرين اخرج وانظر، حتى إن قالت الخريطة إنه لا شيء يُرى. فالناس رفعوا أبصارهم إلى السماء قبل أن تكون هناك خرائط.",
            ],
          },
        ],
      },
      pl: {
        title: "Gdzie będzie widać półksiężyc?",
        description:
          "Do ramadanu 1448 zostało około sześciu tygodni. W Athar znajdziesz teraz mapę widoczności półksiężyca, godziny postu dla twojego miasta i odliczanie w aplikacji. Wyjaśniamy też, czego nie da się rozstrzygnąć na podstawie samych obliczeń.",
        sections: [
          {
            p: [
              "Co roku ten sam wieczór. Rodziny czekają, rozświetlają się ekrany telefonów. Wszyscy pytają o jedno: czy ktoś już widział półksiężyc?",
              "Według obliczeń pierwszy dzień postu w ramadanie 1448 przypada w poniedziałek, 8 lutego 2027 roku. Półksiężyca wypatruje się w sobotę wieczorem, 6 lutego, czyli 29 szabana. Przez ostatnie tygodnie przygotowywaliśmy Athar na ten wieczór.",
            ],
          },
          {
            h: "Mapa na jeden wieczór",
            p: [
              "Na stronie poświęconej ramadanowi w serwisie openathar.org znajdziesz teraz mapę świata. Pokazuje, gdzie po zachodzie słońca półksiężyc powinno być łatwo dostrzec gołym okiem, gdzie może być widoczny tylko przez lornetkę, a gdzie nie będzie go widać wcale. Dotknij dowolnego miejsca na mapie, a zobaczysz, o której zachodzi tam słońce, jak długo potem księżyc pozostaje nad horyzontem i kiedy najlepiej go wypatrywać.",
              "Mapa na 6 lutego jest pusta. Nów przypada o 15:56 UTC, gdy w Ammanie i Mekce słońce jest już poniżej horyzontu. Z naszych obliczeń wynika, że tego wieczoru nigdzie na mapie nie da się dostrzec półksiężyca.",
              "Następnego wieczoru wygląda to inaczej. 7 lutego w Ammanie księżyc pozostaje nad horyzontem jeszcze przez około 49 minut po zachodzie słońca. Jego sierp powinien być widoczny przez lornetkę, a przy zupełnie czystym niebie może nawet gołym okiem. W Dakarze powinno być łatwo go dostrzec.",
            ],
          },
          {
            h: "O czym mapa nie rozstrzyga",
            p: [
              "Mapa pokazuje prognozę astronomiczną, a nie wynik obserwacji. Początek miesiąca wyznacza faktyczne dostrzeżenie półksiężyca albo decyzja władz religijnych, których rozstrzygnięcia uznajesz. Kalendarze oparte na obliczeniach, takie jak Umm al-Kura, stosują własne zasady i mogą wskazać inną datę, niż wynikałoby z mapy.",
              "Dlatego w rozkładzie możesz ustawić początek postu na dzień wcześniej, zgodnie z obliczeniami albo na dzień później. Decyduje twoja wspólnota, a Athar się do tego dostosowuje.",
            ],
          },
          {
            h: "Godziny postu dla twojego miasta",
            p: [
              "Nad mapą znajdziesz imsakijję, czyli rozkład na cały ramadan. Dla każdego dnia podaje, do której godziny można zjeść suhur i o której można zakończyć post. Wybierz swoje miasto i metodę obliczeń stosowaną w twoim meczecie. Potem możesz wydrukować stronę albo subskrybować rozkład w swoim kalendarzu.",
              "Godziny postu oblicza twoja przeglądarka. Jeśli włączysz subskrypcję, aplikacja kalendarzowa będzie je pobierać z naszego serwera. Adres subskrypcji zawiera współrzędne miejsca podane z dokładnością do około jednego kilometra. Wolimy powiedzieć ci o tym wprost.",
            ],
          },
          {
            h: "W aplikacji",
            p: [
              "Wersja 1.2 na iPhone’a i iPada jest już w App Store. Od pierwszego dnia szabana odlicza czas do ramadanu. Może ci też przypomnieć, kiedy wieczorem wypatrywać półksiężyca. W ramadanie pokazuje, ile czasu zostało do końca suhuru i do iftaru oraz który to dzień postu.",
              "Nowością jest też kalendarz hidżry z zaznaczonymi dniami postu zgodnymi z sunną. W aplikacji znajdziesz również 46 du’a, czyli modlitw błagalnych 13 proroków przytoczonych w Koranie. Aplikacja nadal jest darmowa, bez reklam i bez konta.",
            ],
            store: true,
          },
          {
            h: "Dla programistów",
            p: [
              "Ten sam rozkład możesz pobrać przez publiczne API w postaci danych lub subskrybować jako kanał kalendarza. API udostępnia teraz także tekst Koranu i przekłady, a każda odpowiedź zawiera źródło, wersję i licencję. Azkarów wciąż tam brakuje.",
            ],
          },
          {
            h: "Zanim zacznie się szaban",
            p: [
              "Wystarczy raz wybrać swoje miasto. Wyślij rozkład komuś, kto wciąż trzyma papierową rozpiskę na lodówce. Jeśli trzeba, wydrukuj ją dla tej osoby. A wieczorem 29 szabana i tak wyjdź na dwór, nawet jeśli według mapy nic nie będzie widać. Ludzie patrzyli w niebo na długo przed tym, zanim powstały mapy.",
            ],
          },
        ],
      },
      tr: {
        title: "Hilal nerede görülecek?",
        description:
          "Ramazan 1448’e yaklaşık altı hafta kaldı. Athar’da artık bir hilal haritası, şehrin için bir imsakiye ve uygulamada bir geri sayım var. Hesabın neye karar veremeyeceğini de açıkça söylüyor.",
        sections: [
          {
            p: [
              "Her yıl aynı akşam. Aileler bekler, telefonların ekranı yanar ve herkes aynı şeyi sorar: Görüldü mü?",
              "Hesaba göre Ramazan 1448’in ilk orucu 8 Şubat 2027 Pazartesi günü. Hilal ise 6 Şubat Cumartesi akşamı, 29 Şaban’da gözlenecek. Öncesindeki haftaları Athar’ı o akşama hazırlamak için kullandık.",
            ],
          },
          {
            h: "Tek bir akşam için bir harita",
            p: [
              "openathar.org’daki Ramazan sayfasında artık bir dünya haritası var. Gün batımından sonra yeni hilalin nerede görülebileceğini gösteriyor: çıplak gözle rahatça, yalnızca dürbünle ya da hiç. Herhangi bir yere dokun; orada güneşin ne zaman battığını, ayın ondan sonra ne kadar gökyüzünde kaldığını ve bakmak için en iyi zamanı görürsün.",
              "6 Şubat için harita boş. Yeni ay saat 15:56 UTC’de gerçekleşiyor; o sırada Amman’da ve Mekke’de güneş çoktan batmış oluyor. Hesabımız, haritada hilalin o akşam görülebileceği hiçbir yer bulmuyor.",
              "Bir akşam sonra durum değişiyor. 7 Şubat’ta ay, Amman’da gün batımından sonra yaklaşık 49 dakika daha gökyüzünde kalıyor. Dürbünle bulunması beklenir; hava tamamen açıksa belki çıplak gözle de görülebilir. Dakar’da ise rahatça görülmesi beklenir.",
            ],
          },
          {
            h: "Haritanın karar vermediği şey",
            p: [
              "Bu bir astronomi tahmini, hilalin görülmesi değil. Ay, hilalin gerçekten görülmesiyle ya da uyduğun kurumun kararıyla başlar. Ümmü’l-Kurâ gibi hesaba dayalı takvimlerin kendi kuralı vardır ve haritadan farklı olabilirler.",
              "İmsakiyede bu yüzden bir seçenek var: bir gün önce, hesaplandığı gibi, bir gün sonra. Kararı cemaatin verir, Athar ona uyar.",
            ],
          },
          {
            h: "Şehrinin imsakiyesi",
            p: [
              "Haritanın üstünde imsakiye yer alıyor: ayın her günü için imsak ve iftar vakti. Şehrini ve camiinin kullandığı hesaplama yöntemini seç, sonra sayfayı yazdır ya da takviminden abone ol.",
              "Vakitler tarayıcında hesaplanır. Abone olursan takvim uygulaman onları bizim sunucumuzdan alır; adreste, yaklaşık bir kilometreye yuvarlanmış yer bilgisi bulunur. Bunu sonradan kendin fark etmendense, baştan biz söyleyelim istedik.",
            ],
          },
          {
            h: "Uygulamada",
            p: [
              "iPhone ve iPad için 1.2 sürümü App Store’da. 1 Şaban’dan itibaren Ramazan’a geri sayıyor ve istersen sana hilalin gözleneceği akşamı hatırlatıyor. Ramazan boyunca imsaka ve iftara ne kadar kaldığını, orucun kaçıncı gününde olduğunu gösteriyor.",
              "Sünnet oruç günlerini gösteren hicri takvim de yeni, Kur’an’ın 13 peygamberden aktardığı 46 dua da. Uygulama hâlâ ücretsiz, reklamsız ve hesapsız.",
            ],
            store: true,
          },
          {
            h: "Geliştiriciler için",
            p: [
              "Aynı imsakiye, veri olarak da takvim akışı olarak da herkese açık API’de var. API artık Kur’an metnini ve meallerini de sunuyor; her cevapta kaynak, sürüm ve lisans belirtiliyor. Zikirler orada hâlâ eksik.",
            ],
          },
          {
            h: "Şaban başlamadan",
            p: [
              "Şehrini bir kez seç ve imsakiyeyi, buzdolabında hâlâ kâğıt olanı asılı duran birine gönder. Gerekirse onun için yazdır. Şaban’ın 29’u akşamı da, harita görülecek bir şey yok dese bile, dışarı çık. İnsanlar haritalar yokken de başını kaldırıp göğe bakardı.",
            ],
          },
        ],
      },
    },
  },
];

/** Neueste zuerst; Artikel mit Datum in der Zukunft erscheinen erst ab ihrem Tag. */
export function publishedPosts(now: Date = new Date()): BlogPost[] {
  const today = now.toISOString().slice(0, 10);
  return blogPosts.filter((p) => p.date <= today).sort((a, b) => b.date.localeCompare(a.date));
}

export function findPost(slug: string, now: Date = new Date()): BlogPost | undefined {
  return publishedPosts(now).find((p) => p.slug === slug);
}
