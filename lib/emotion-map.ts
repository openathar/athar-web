import places from "../data/feeling-places.json" with { type: "json" };

/**
 * Gefuehle nach der "Karte des Gefuehlsbaums" von Amin Sabry (135 Gefuehle und
 * Sensoren: 81 in der Brust, 54 im Bauch). Die Reihenfolge folgt der Karte von
 * links (rechte Koerperseite, staerker) nach rechts (linke Koerperseite,
 * schwaecher). Namen von Hand je Sprache; nicht jedes der 135 Woerter ist
 * uebernommen — nur die, die sich sauber uebersetzen lassen.
 *
 * Auf der Startseite steht der Baum an einer Wasserlinie: die Brust sind die
 * Aeste darueber, der Bauch die Wurzeln darunter, das Herz die Blume dazwischen.
 *
 * Tupel: [id, arabisch, englisch, deutsch, polnisch, türkisch, Bewegung]; Polnisch und Türkisch sind die der App.
 */

/**
 * Wie sich Lichter und Wasser verhalten, wenn ein Gefuehl gewaehlt ist: zwoelf Familien statt 133 Effekte. Die
 * Zuordnung ist eine gestalterische Lesart der Woerter, nicht Teil des Modells von Amin Sabry. Zahlen je Familie:
 * components/light/feeling-motion.ts, die Saetze dazu: lib/lp-copy.ts.
 */
export type Motion =
  | "still" // Spiegel
  | "hold" // alles bleibt an seinem Platz
  | "rise" // ein Licht steigt
  | "open" // es wird weit
  | "circle" // zwei Stroeme umkreisen sich
  | "flow" // von den Wurzeln in die Aeste
  | "shake" // zieht sich zusammen und zittert
  | "surge" // Brandung
  | "sink" // sinkt langsam
  | "close" // zieht sich zurueck
  | "tower" // reckt sich nach oben
  | "turn"; // wendet sich ab

type Row = [id: string, ar: string, en: string, de: string, pl: string, tr: string, motion: Motion];

const chestRows: Row[] = [
  ["sidq", "الصدق والبراءة", "Truthfulness and innocence", "Wahrhaftigkeit und Unschuld", "Prawdomówność i niewinność", "Doğruluk ve masumiyet", "still"],
  ["aman", "أمان", "Safety", "Geborgenheit", "Bezpieczeństwo", "Güven", "hold"],
  ["itminan", "اطمئنان", "Peace of mind", "Seelenruhe", "Spokój ducha", "Huzur", "still"],
  ["faith", "إيمان", "Faith", "Glaube", "Wiara", "İman", "hold"],
  ["shukr", "شكر", "Gratitude", "Dankbarkeit", "Wdzięczność", "Şükür", "flow"],
  ["iqrar", "الاعتراف", "Acknowledgement", "Anerkennung", "Przyznanie", "İtiraf", "flow"],
  ["thiqa", "الثقة", "Trust", "Vertrauen", "Zaufanie", "İtimat", "hold"],
  ["love", "حب", "Love", "Liebe", "Miłość", "Sevgi", "circle"],
  ["shaghaf", "شغف", "Passion", "Leidenschaft", "Pasja", "Tutku", "circle"],
  ["ulfa", "ألفة", "Familiarity", "Vertrautheit", "Zażyłość", "Aşinalık", "circle"],
  ["hadhar", "الحذر", "Caution", "Vorsicht", "Ostrożność", "Temkin", "close"],
  ["hirs", "الحرص", "Diligence", "Sorgfalt", "Staranność", "Özen", "hold"],
  ["faza", "فزع", "Alarm", "Schreck", "Przestrach", "Dehşet", "shake"],
  ["fear", "خوف", "Fear", "Angst", "Strach", "Korku", "shake"],
  ["ishfaq", "إشفاق", "Concern", "Besorgnis", "Zatroskanie", "Endişe", "shake"],
  ["khashya", "خشية", "Reverent fear", "Ehrfürchtige Scheu", "Nabożna bojaźń", "Haşyet", "still"],
  ["khushu", "خشوع", "Humility in prayer", "Demut im Gebet", "Pokora w modlitwie", "Huşu", "still"],
  ["rahab", "رهب", "Dread", "Beklommenheit", "Trwoga", "Ürperti", "shake"],
  ["raghab", "رغب", "Longing", "Verlangen", "Pragnienie", "Rağbet", "rise"],
  ["raja", "رجاء", "Hope", "Hoffnung", "Nadzieja", "Umut", "rise"],
  ["asa", "أسى", "Grief", "Gram", "Zgryzota", "Keder", "sink"],
  ["hasra", "حسرة", "Bitter regret", "Bitteres Bedauern", "Gorzki żal", "Hayıflanma", "sink"],
  ["ghadab", "غضب", "Anger", "Wut", "Gniew", "Öfke", "surge"],
  ["hamiyya", "الحمية", "Hot-headed zeal", "Hitzigkeit", "Zapalczywość", "Cahiliye taassubu", "surge"],
  ["rida", "رضى", "Contentment", "Zufriedenheit", "Zadowolenie", "Rıza", "still"],
  ["ghill", "غِلّ", "Resentment", "Groll", "Uraza", "Kin", "close"],
  ["ghamm", "غمّ", "Gloom", "Bedrücktheit", "Przygnębienie", "Gam", "close"],
  ["ghurur", "غرور", "Vanity", "Eitelkeit", "Próżność", "Kendini beğenme", "tower"],
  ["ghurba", "غربة", "Alienation", "Fremdheit", "Obcość", "Gurbet", "close"],
  ["surur", "السرور", "Delight", "Frohsinn", "Pogoda ducha", "Neşe", "open"],
  ["nadam", "ندم", "Remorse", "Reue", "Skrucha", "Pişmanlık", "sink"],
  ["najwa", "نجوى", "Private conversation", "Vertrauliches Gespräch", "Poufna rozmowa", "Gizli konuşma", "circle"],
  ["israr", "الإسرار", "Keeping a secret", "Verschwiegenheit", "Dochowanie tajemnicy", "Sır saklama", "close"],
  ["aql", "العقل والتعقل", "Reason", "Vernunft", "Rozum", "Akıl", "hold"],
  ["uluw", "العلو والتعالي", "Haughtiness", "Hochmut", "Wyniosłość", "Tepeden bakma", "tower"],
  ["tafakhur", "تفاخر", "Boasting", "Prahlerei", "Przechwałki", "Övünme", "tower"],
  ["karama", "الكرامة", "Dignity", "Würde", "Godność", "Onur", "hold"],
  ["hawn", "الهون", "Meekness", "Sanftmut", "Łagodność", "Yumuşak başlılık", "still"],
  ["iba", "الإباء", "Unbending pride", "Unbeugsamkeit", "Nieugiętość", "Eğilmezlik", "tower"],
  ["istikbar", "استكبار", "Arrogance", "Überheblichkeit", "Pycha", "Büyüklenme", "tower"],
  ["kibr", "كبر", "Pride", "Stolz", "Duma", "Kibir", "tower"],
  ["istisghar", "استصغار", "Belittling", "Geringschätzung", "Lekceważenie", "Küçümseme", "turn"],
  ["ishmiz", "الاشمئزاز", "Disgust and scorn", "Ekel und Verachtung", "Wstręt i pogarda", "İğrenme ve hor görme", "turn"],
  ["ana", "الأنا والهوية", "Ego and identity", "Ego und Identität", "Ego i tożsamość", "Ego ve kimlik", "hold"],
  ["gheera", "الغيرة", "Jealousy", "Eifersucht", "Zazdrość", "Kıskançlık", "surge"],
  ["dhull", "ذلّ", "Humiliation", "Erniedrigung", "Upokorzenie", "Aşağılanma", "sink"],
  ["izza", "عزّة", "Honour", "Ehre", "Honor", "İzzet", "hold"],
  ["istiqlal", "الاستقلالية", "Independence", "Unabhängigkeit", "Niezależność", "Bağımsızlık", "open"],
  ["riya", "رياء", "Pious show", "Scheinfrömmigkeit", "Pozorna pobożność", "Riya", "tower"],
  ["yas", "يأس", "Despair", "Verzweiflung", "Rozpacz", "Umutsuzluk", "sink"],
  ["taa", "الطاعة", "Obedience", "Gehorsam", "Posłuszeństwo", "İtaat", "flow"],
  ["wahda", "وحدة", "Being alone", "Alleinsein", "Samotność", "Yalnızlık", "close"],
  ["lawm", "اللوم", "Blame", "Vorwurf", "Obwinianie", "Kınama", "turn"],
  ["musaraa", "مسارعة", "Hastening to do good", "Eifer zum Guten", "Gorliwość w dobru", "Hayırda yarışma", "flow"],
  ["ajala", "عجلة", "Haste", "Hast", "Pośpiech", "Acele", "surge"],
  ["sabr", "صبر", "Patience", "Geduld", "Cierpliwość", "Sabır", "hold"],
  ["amal", "أمل", "Expectation", "Erwartung", "Oczekiwanie", "Beklenti", "rise"],
  ["azm", "العزم والإصرار", "Resolve", "Entschlossenheit", "Determinacja", "Azim", "hold"],
  ["liyuna", "ليونة ومرونة", "Flexibility", "Biegsamkeit", "Elastyczność", "Esneklik", "flow"],
  ["rafa", "رأفة", "Tenderness", "Milde", "Czułość", "Şefkat", "flow"],
  ["qaswa", "القسوة", "Harshness", "Härte", "Surowość", "Katılık", "turn"],
  ["kazm", "الكظم والغيظ", "Swallowed rage", "Verhaltener Zorn", "Tłumiony gniew", "Öfkeyi yutma", "shake"],
  ["hurriya", "الحرية", "Freedom", "Freiheit", "Wolność", "Özgürlük", "open"],
  ["hudud", "الحدود", "Boundaries", "Grenzen", "Granice", "Sınırlar", "hold"],
  ["istibshar", "الاستبشار", "Glad anticipation", "Frohe Erwartung", "Radosne oczekiwanie", "Sevinçli bekleyiş", "rise"],
  ["intilaq", "الانطلاق", "Unfettered ease", "Ungezwungenheit", "Swoboda", "Serbestlik", "open"],
  ["inqibad", "الانقباض", "Tightness", "Beklemmung", "Ściśnięcie", "Daralma", "close"],
  ["inbisat", "الانبساط", "Openness", "Weite", "Otwartość", "Ferahlık", "open"],
  ["fadl", "الفضل والوفرة", "Abundance", "Fülle", "Obfitość", "Bolluk", "flow"],
  ["raha", "الراحة", "Rest", "Ruhe", "Wytchnienie", "Rahatlık", "still"],
  ["saraah", "السراح", "Liberation", "Befreiung", "Wyzwolenie", "Kurtuluş", "open"],
  ["hajr", "الهجر", "Abandonment", "Verlassenwerden", "Opuszczenie", "Terk edilme", "turn"],
  ["iradh", "الإعراض", "Turning away", "Abwendung", "Odwrócenie się", "Yüz çevirme", "turn"],
  ["khudhlan", "الخذلان", "Being let down", "Im Stich gelassen", "Bycie zawiedzionym", "Yüzüstü bırakılma", "sink"],
  ["khizy", "الخزي", "Disgrace", "Schande", "Hańba", "Rezillik", "close"],
  ["safh", "الصفح", "Overlooking a fault", "Nachsicht", "Wyrozumiałość", "Hoşgörü", "flow"],
  ["afw", "العفو", "Pardon", "Verzeihen", "Przebaczenie", "Af", "flow"],
  ["istinkaf", "الاستنكاف", "Disdain", "Verschmähung", "Wzgarda", "Tenezzül etmeme", "turn"],
  ["ihsan", "إحسان واستحسان", "Goodness and approval", "Güte und Anerkennung", "Dobroć i aprobata", "İhsan ve beğeni", "flow"],
  ["ziyada", "الزيادة والأفضلية", "Superiority", "Überlegenheit", "Wyższość", "Üstünlük", "tower"],
];

const bellyRows: Row[] = [
  ["ikhlas", "الإخلاص", "Sincerity", "Aufrichtigkeit", "Szczerość", "İhlas", "still"],
  ["istikhlas", "الاستخلاص", "Distilling", "Läuterung", "Oczyszczenie", "Arınma", "rise"],
  ["maghfira", "المغفرة", "Forgiveness", "Vergebung", "Odpuszczenie win", "Mağfiret", "flow"],
  ["juhd", "الجهد والكسل", "Effort and laziness", "Mühe und Trägheit", "Wysiłek i lenistwo", "Çaba ve tembellik", "hold"],
  ["hate", "الكراهية", "Hatred", "Hass", "Nienawiść", "Nefret", "surge"],
  ["nufur", "النفور", "Aversion", "Abneigung", "Niechęć", "Antipati", "turn"],
  ["istinfar", "الاستنفار", "Alert mobilisation", "Alarmbereitschaft", "Czujność", "Teyakkuz", "shake"],
  ["jabr", "الجبر والإجبار", "Compulsion", "Zwang", "Przymus", "Zorlama", "close"],
  ["rafd", "الرفض والعصيان", "Refusal and defiance", "Verweigerung und Trotz", "Odmowa i bunt", "Ret ve isyan", "turn"],
  ["utuw", "العُتُوّ", "Insolence", "Aufsässigkeit", "Zuchwałość", "Haddini aşma", "surge"],
  ["ataa", "العطاء", "Giving", "Geben", "Dawanie", "Verme", "flow"],
  ["man", "المنع", "Withholding", "Zurückhalten", "Wstrzymywanie", "Esirgeme", "close"],
  ["daaf", "الضعف", "Weakness", "Schwäche", "Słabość", "Zayıflık", "sink"],
  ["istidaaf", "الاستضعاف", "Oppression", "Unterdrückung", "Uciemiężenie", "Ezilmişlik", "close"],
  ["wahn", "الوهن", "Frailty", "Kraftlosigkeit", "Bezsilność", "Dermansızlık", "sink"],
  ["quwwa", "القوة", "Strength", "Kraft", "Siła", "Güç", "hold"],
  ["khasara", "الخسارة والفقد", "Loss", "Verlust", "Strata", "Kayıp", "sink"],
  ["mal", "المال والملك", "Wealth and ownership", "Besitz", "Majątek i posiadanie", "Mal ve mülk", "hold"],
  ["ghina", "الغنى والفقر", "Riches and poverty", "Reichtum und Armut", "Bogactwo i ubóstwo", "Zenginlik ve yoksulluk", "hold"],
  ["sakan", "السكن والمسكنة", "Shelter and lowliness", "Obdach und Bedürftigkeit", "Schronienie i niedostatek", "Barınma ve muhtaçlık", "still"],
  ["istiqrar", "الاستقرار", "Stability", "Beständigkeit", "Stabilność", "İstikrar", "hold"],
  ["qunut2", "القنوط", "Hopelessness", "Hoffnungslosigkeit", "Beznadzieja", "Ümit kesme", "sink"],
  ["qunut", "القنوت", "Devout obedience", "Ergebenheit", "Pobożne oddanie", "Gönülden bağlılık", "still"],
  ["iltizam", "الالتزام والمسؤوليات", "Commitment", "Verbindlichkeit", "Zobowiązanie", "Yükümlülük", "hold"],
  ["irtibat", "الارتباط والروابط", "Bonds", "Bindungen", "Więzi", "Bağlar", "circle"],
  ["takathur", "تكاثر", "Accumulating", "Anhäufen", "Gromadzenie", "Çoğalma yarışı", "tower"],
  ["tawasul", "التواصل والقرب", "Closeness", "Nähe", "Bliskość", "Yakınlık", "circle"],
  ["adha", "الأذى", "Harm", "Schaden", "Krzywda", "Eziyet", "surge"],
  ["suu", "السوء", "Wrongdoing", "Böses", "Zło", "Kötülük", "turn"],
  ["alaq", "العلق والتعلق", "Attachment", "Anhänglichkeit", "Przywiązanie", "Bağlanma", "circle"],
  ["mann", "المنّ", "Reproach for favours", "Vorhalten von Wohltaten", "Wypominanie dobrodziejstw", "Başa kakma", "turn"],
  ["tamanni", "التمني", "Wishing", "Wünschen", "Marzenie", "Temenni", "rise"],
  ["fujur", "الفجور", "Licentiousness", "Zügellosigkeit", "Rozwiązłość", "Ahlaksızlık", "surge"],
  ["shanaan", "الشنآن", "Hostile hatred", "Feindseligkeit", "Wrogość", "Düşmanlık", "surge"],
  ["marah", "المرح", "Playfulness", "Ausgelassenheit", "Swawola", "Coşkunluk", "open"],
  ["himma", "الهمة والحافز", "Drive", "Antrieb", "Zapał", "Şevk", "rise"],
  ["mutaa", "المتعة والدفء", "Pleasure and warmth", "Genuss und Wärme", "Przyjemność i ciepło", "Haz ve sıcaklık", "open"],
  ["shahwa", "الشهوة", "Craving", "Begierde", "Żądza", "Şehvet", "surge"],
  ["uns", "الأنس", "Companionship", "Geselligkeit", "Towarzystwo", "Ünsiyet", "circle"],
  ["batar", "البطر", "Smugness", "Übermut", "Zadufanie", "Şımarıklık", "tower"],
  ["shaqaa", "الشقاء", "Misery", "Elend", "Niedola", "Bedbahtlık", "sink"],
  ["faragh", "الفراغ", "Emptiness", "Leere", "Pustka", "Boşluk", "close"],
  ["asaf", "الأسف", "Sorrow", "Wehmut", "Żal", "Teessüf", "sink"],
  ["sadness", "الحَزَن", "Sadness", "Trauer", "Smutek", "Üzüntü", "sink"],
  ["huzn", "الحُزن", "Deep grief", "Tiefer Kummer", "Głęboki smutek", "Derin hüzün", "sink"],
  ["farah", "الفرح", "Joy", "Freude", "Radość", "Sevinç", "open"],
  ["tama", "الطمع", "Greed", "Gier", "Chciwość", "Açgözlülük", "close"],
  ["zulm", "الظلم وأكل الحقوق", "Injustice", "Unrecht", "Niesprawiedliwość", "Zulüm", "surge"],
  ["ijram", "الإجرام", "Crime", "Verbrechen", "Przestępstwo", "Suç", "turn"],
  ["udwan", "العدوان", "Aggression", "Aggression", "Agresja", "Saldırganlık", "surge"],
  ["taslim", "الاستسلام والتسليم", "Submission", "Hingabe", "Poddanie", "Teslimiyet", "still"],
  ["peace", "السلام والإسلام", "Peace", "Frieden", "Pokój", "Esenlik", "still"],
  ["qabul", "القبول والتقبل", "Acceptance", "Annahme", "Akceptacja", "Kabul", "still"],
];

/** Gegenstuecke: Brust <-> Bauch. */
export const PAIRS: [string, string][] = [
  ["love", "hate"],
  ["fear", "sadness"],
  ["faith", "peace"],
  ["tafakhur", "takathur"],
  ["sidq", "ikhlas"],
];
export const counterpartOf = (id: string): string | null => {
  for (const [a, b] of PAIRS) {
    if (a === id) return b;
    if (b === id) return a;
  }
  return null;
};
/**
 * "Emotion": Ahmads Reise vom Wasserspiegel in die Tiefe, nach demselben Baum (nur Englisch). Link unter dem Baum.
 */
export const DEEPER_URL = "https://emotion.zoubicloud.com/";
/** Die sechs Gefuehle mit eigenem Text (Reihenfolge wie in EmotionCopy.items). */
export const TEXT_IDS = ["love", "hate", "fear", "sadness", "faith", "peace"] as const;

/* ------------------------------ Plaetze ------------------------------ */

/** Einheit: die Breite der Buehne; x = 0 ist der Stamm, y = 0 die Wasserlinie, y nach oben. */
export type Place = { x: number; y: number };
export type Feeling = {
  id: string;
  ar: string;
  en: string;
  de: string;
  pl: string;
  tr: string;
  motion: Motion;
  zone: "chest" | "belly";
  side: "strong" | "weak" | "mid";
  /** Platz auf der breiten und auf der hohen Buehne (Telefon). */
  wide: Place;
  tall: Place;
};

/** Masse der beiden Buehnen: wie weit die Krone hinauf und die Wurzeln hinab reichen. */
export const STAGE = { wide: { up: 0.4, down: 0.34 }, tall: { up: 1.13, down: 0.9 } } as const;

function place(rows: Row[], zone: "chest" | "belly"): Feeling[] {
  // Vorab berechnet (scripts/place-feelings.mjs): Reihenfolge der Karte von links nach rechts, jedes Licht fuer sich zu treffen.
  const from = zone === "chest" ? 0 : chestRows.length;
  const at = ([x, y]: number[]): Place => ({ x, y });
  return rows.map(([id, ar, en, de, pl, tr, motion], i) => {
    const u = i / (rows.length - 1);
    return { id, ar, en, de, pl, tr, motion, zone, side: Math.abs(u - 0.5) < 0.03 ? "mid" : u < 0.5 ? "strong" : "weak", wide: at(places.wide[from + i]), tall: at(places.tall[from + i]) };
  });
}

export const FEELINGS: Feeling[] = [...place(chestRows, "chest"), ...place(bellyRows, "belly")];
