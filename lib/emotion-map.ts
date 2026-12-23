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
 * Tupel: [id, arabisch, englisch, deutsch, Bewegung]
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

type Row = [id: string, ar: string, en: string, de: string, motion: Motion];

const chestRows: Row[] = [
  ["sidq", "الصدق والبراءة", "Truthfulness and innocence", "Wahrhaftigkeit und Unschuld", "still"],
  ["aman", "أمان", "Safety", "Geborgenheit", "hold"],
  ["itminan", "اطمئنان", "Peace of mind", "Seelenruhe", "still"],
  ["faith", "إيمان", "Faith", "Glaube", "hold"],
  ["shukr", "شكر", "Gratitude", "Dankbarkeit", "flow"],
  ["iqrar", "الاعتراف", "Acknowledgement", "Anerkennung", "flow"],
  ["thiqa", "الثقة", "Trust", "Vertrauen", "hold"],
  ["love", "حب", "Love", "Liebe", "circle"],
  ["shaghaf", "شغف", "Passion", "Leidenschaft", "circle"],
  ["ulfa", "ألفة", "Familiarity", "Vertrautheit", "circle"],
  ["hadhar", "الحذر", "Caution", "Vorsicht", "close"],
  ["hirs", "الحرص", "Diligence", "Sorgfalt", "hold"],
  ["faza", "فزع", "Alarm", "Schreck", "shake"],
  ["fear", "خوف", "Fear", "Angst", "shake"],
  ["ishfaq", "إشفاق", "Concern", "Besorgnis", "shake"],
  ["khashya", "خشية", "Reverent fear", "Ehrfürchtige Scheu", "still"],
  ["khushu", "خشوع", "Humility in prayer", "Demut im Gebet", "still"],
  ["rahab", "رهب", "Dread", "Beklommenheit", "shake"],
  ["raghab", "رغب", "Longing", "Verlangen", "rise"],
  ["raja", "رجاء", "Hope", "Hoffnung", "rise"],
  ["asa", "أسى", "Grief", "Gram", "sink"],
  ["hasra", "حسرة", "Bitter regret", "Bitteres Bedauern", "sink"],
  ["ghadab", "غضب", "Anger", "Wut", "surge"],
  ["hamiyya", "الحمية", "Hot-headed zeal", "Hitzigkeit", "surge"],
  ["rida", "رضى", "Contentment", "Zufriedenheit", "still"],
  ["ghill", "غِلّ", "Resentment", "Groll", "close"],
  ["ghamm", "غمّ", "Gloom", "Bedrücktheit", "close"],
  ["ghurur", "غرور", "Vanity", "Eitelkeit", "tower"],
  ["ghurba", "غربة", "Alienation", "Fremdheit", "close"],
  ["surur", "السرور", "Delight", "Frohsinn", "open"],
  ["nadam", "ندم", "Remorse", "Reue", "sink"],
  ["najwa", "نجوى", "Private conversation", "Vertrauliches Gespräch", "circle"],
  ["israr", "الإسرار", "Keeping a secret", "Verschwiegenheit", "close"],
  ["aql", "العقل والتعقل", "Reason", "Vernunft", "hold"],
  ["uluw", "العلو والتعالي", "Haughtiness", "Hochmut", "tower"],
  ["tafakhur", "تفاخر", "Boasting", "Prahlerei", "tower"],
  ["karama", "الكرامة", "Dignity", "Würde", "hold"],
  ["hawn", "الهون", "Meekness", "Sanftmut", "still"],
  ["iba", "الإباء", "Unbending pride", "Unbeugsamkeit", "tower"],
  ["istikbar", "استكبار", "Arrogance", "Überheblichkeit", "tower"],
  ["kibr", "كبر", "Pride", "Stolz", "tower"],
  ["istisghar", "استصغار", "Belittling", "Geringschätzung", "turn"],
  ["ishmiz", "الاشمئزاز", "Disgust and scorn", "Ekel und Verachtung", "turn"],
  ["ana", "الأنا والهوية", "Ego and identity", "Ego und Identität", "hold"],
  ["gheera", "الغيرة", "Jealousy", "Eifersucht", "surge"],
  ["dhull", "ذلّ", "Humiliation", "Erniedrigung", "sink"],
  ["izza", "عزّة", "Honour", "Ehre", "hold"],
  ["istiqlal", "الاستقلالية", "Independence", "Unabhängigkeit", "open"],
  ["riya", "رياء", "Pious show", "Scheinfrömmigkeit", "tower"],
  ["yas", "يأس", "Despair", "Verzweiflung", "sink"],
  ["taa", "الطاعة", "Obedience", "Gehorsam", "flow"],
  ["wahda", "وحدة", "Being alone", "Alleinsein", "close"],
  ["lawm", "اللوم", "Blame", "Vorwurf", "turn"],
  ["musaraa", "مسارعة", "Hastening to do good", "Eifer zum Guten", "flow"],
  ["ajala", "عجلة", "Haste", "Hast", "surge"],
  ["sabr", "صبر", "Patience", "Geduld", "hold"],
  ["amal", "أمل", "Expectation", "Erwartung", "rise"],
  ["azm", "العزم والإصرار", "Resolve", "Entschlossenheit", "hold"],
  ["liyuna", "ليونة ومرونة", "Flexibility", "Biegsamkeit", "flow"],
  ["rafa", "رأفة", "Tenderness", "Milde", "flow"],
  ["qaswa", "القسوة", "Harshness", "Härte", "turn"],
  ["kazm", "الكظم والغيظ", "Swallowed rage", "Verhaltener Zorn", "shake"],
  ["hurriya", "الحرية", "Freedom", "Freiheit", "open"],
  ["hudud", "الحدود", "Boundaries", "Grenzen", "hold"],
  ["istibshar", "الاستبشار", "Glad anticipation", "Frohe Erwartung", "rise"],
  ["intilaq", "الانطلاق", "Unfettered ease", "Ungezwungenheit", "open"],
  ["inqibad", "الانقباض", "Tightness", "Beklemmung", "close"],
  ["inbisat", "الانبساط", "Openness", "Weite", "open"],
  ["fadl", "الفضل والوفرة", "Abundance", "Fülle", "flow"],
  ["raha", "الراحة", "Rest", "Ruhe", "still"],
  ["saraah", "السراح", "Liberation", "Befreiung", "open"],
  ["hajr", "الهجر", "Abandonment", "Verlassenwerden", "turn"],
  ["iradh", "الإعراض", "Turning away", "Abwendung", "turn"],
  ["khudhlan", "الخذلان", "Being let down", "Im Stich gelassen", "sink"],
  ["khizy", "الخزي", "Disgrace", "Schande", "close"],
  ["safh", "الصفح", "Overlooking a fault", "Nachsicht", "flow"],
  ["afw", "العفو", "Pardon", "Verzeihen", "flow"],
  ["istinkaf", "الاستنكاف", "Disdain", "Verschmähung", "turn"],
  ["ihsan", "إحسان واستحسان", "Goodness and approval", "Güte und Anerkennung", "flow"],
  ["ziyada", "الزيادة والأفضلية", "Superiority", "Überlegenheit", "tower"],
];

const bellyRows: Row[] = [
  ["ikhlas", "الإخلاص", "Sincerity", "Aufrichtigkeit", "still"],
  ["istikhlas", "الاستخلاص", "Distilling", "Läuterung", "rise"],
  ["maghfira", "المغفرة", "Forgiveness", "Vergebung", "flow"],
  ["juhd", "الجهد والكسل", "Effort and laziness", "Mühe und Trägheit", "hold"],
  ["hate", "الكراهية", "Hatred", "Hass", "surge"],
  ["nufur", "النفور", "Aversion", "Abneigung", "turn"],
  ["istinfar", "الاستنفار", "Alert mobilisation", "Alarmbereitschaft", "shake"],
  ["jabr", "الجبر والإجبار", "Compulsion", "Zwang", "close"],
  ["rafd", "الرفض والعصيان", "Refusal and defiance", "Verweigerung und Trotz", "turn"],
  ["utuw", "العُتُوّ", "Insolence", "Aufsässigkeit", "surge"],
  ["ataa", "العطاء", "Giving", "Geben", "flow"],
  ["man", "المنع", "Withholding", "Zurückhalten", "close"],
  ["daaf", "الضعف", "Weakness", "Schwäche", "sink"],
  ["istidaaf", "الاستضعاف", "Oppression", "Unterdrückung", "close"],
  ["wahn", "الوهن", "Frailty", "Kraftlosigkeit", "sink"],
  ["quwwa", "القوة", "Strength", "Kraft", "hold"],
  ["khasara", "الخسارة والفقد", "Loss", "Verlust", "sink"],
  ["mal", "المال والملك", "Wealth and ownership", "Besitz", "hold"],
  ["ghina", "الغنى والفقر", "Riches and poverty", "Reichtum und Armut", "hold"],
  ["sakan", "السكن والمسكنة", "Shelter and lowliness", "Obdach und Bedürftigkeit", "still"],
  ["istiqrar", "الاستقرار", "Stability", "Beständigkeit", "hold"],
  ["qunut2", "القنوط", "Hopelessness", "Hoffnungslosigkeit", "sink"],
  ["qunut", "القنوت", "Devout obedience", "Ergebenheit", "still"],
  ["iltizam", "الالتزام والمسؤوليات", "Commitment", "Verbindlichkeit", "hold"],
  ["irtibat", "الارتباط والروابط", "Bonds", "Bindungen", "circle"],
  ["takathur", "تكاثر", "Accumulating", "Anhäufen", "tower"],
  ["tawasul", "التواصل والقرب", "Closeness", "Nähe", "circle"],
  ["adha", "الأذى", "Harm", "Schaden", "surge"],
  ["suu", "السوء", "Wrongdoing", "Böses", "turn"],
  ["alaq", "العلق والتعلق", "Attachment", "Anhänglichkeit", "circle"],
  ["mann", "المنّ", "Reproach for favours", "Vorhalten von Wohltaten", "turn"],
  ["tamanni", "التمني", "Wishing", "Wünschen", "rise"],
  ["fujur", "الفجور", "Licentiousness", "Zügellosigkeit", "surge"],
  ["shanaan", "الشنآن", "Hostile hatred", "Feindseligkeit", "surge"],
  ["marah", "المرح", "Playfulness", "Ausgelassenheit", "open"],
  ["himma", "الهمة والحافز", "Drive", "Antrieb", "rise"],
  ["mutaa", "المتعة والدفء", "Pleasure and warmth", "Genuss und Wärme", "open"],
  ["shahwa", "الشهوة", "Craving", "Begierde", "surge"],
  ["uns", "الأنس", "Companionship", "Geselligkeit", "circle"],
  ["batar", "البطر", "Smugness", "Übermut", "tower"],
  ["shaqaa", "الشقاء", "Misery", "Elend", "sink"],
  ["faragh", "الفراغ", "Emptiness", "Leere", "close"],
  ["asaf", "الأسف", "Sorrow", "Wehmut", "sink"],
  ["sadness", "الحَزَن", "Sadness", "Trauer", "sink"],
  ["huzn", "الحُزن", "Deep grief", "Tiefer Kummer", "sink"],
  ["farah", "الفرح", "Joy", "Freude", "open"],
  ["tama", "الطمع", "Greed", "Gier", "close"],
  ["zulm", "الظلم وأكل الحقوق", "Injustice", "Unrecht", "surge"],
  ["ijram", "الإجرام", "Crime", "Verbrechen", "turn"],
  ["udwan", "العدوان", "Aggression", "Aggression", "surge"],
  ["taslim", "الاستسلام والتسليم", "Submission", "Hingabe", "still"],
  ["peace", "السلام والإسلام", "Peace", "Frieden", "still"],
  ["qabul", "القبول والتقبل", "Acceptance", "Annahme", "still"],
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
 * "Emotionen" — Ahmads Reise vom Wasserspiegel in die Tiefe, nach demselben Baum. Die Seite ist noch nicht online:
 * sobald hier ihre Adresse steht, erscheint unter dem Baum der Link hinab.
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
  return rows.map(([id, ar, en, de, motion], i) => {
    const u = i / (rows.length - 1);
    return { id, ar, en, de, motion, zone, side: Math.abs(u - 0.5) < 0.03 ? "mid" : u < 0.5 ? "strong" : "weak", wide: at(places.wide[from + i]), tall: at(places.tall[from + i]) };
  });
}

export const FEELINGS: Feeling[] = [...place(chestRows, "chest"), ...place(bellyRows, "belly")];
