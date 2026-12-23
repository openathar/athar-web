import type { Dhikr } from "~/data/adhkar";
import { translationCredit } from "~/data/adhkar-verses";
import type { Locale } from "~/lib/i18n";
import { GRADE_AR, type DayStrings } from "./app-strings";
import type { Collection } from "~/data/duas";
import { digits } from "./digits";

/** One du'a or Qur'anic dhikr as the page shows it, word for word from the data. */
export type DuaText = {
  id: string;
  occasion: string;
  arabic: string;
  /** Not in Arabic: there the du'a speaks for itself. */
  meaning: string | null;
  /** The Qur'an only: footnotes, reference and credit of the translation. */
  verse: { ref: string; footnotes: string | null; credit: string | null } | null;
  repeat: string | null;
  source: string;
};

/** "Sunan Abi Dawud 5082 · Hasan": collection, number and — outside Bukhari and Muslim — the grade. */
function sourceLine(c: Collection, number: string, grade: string, l: Locale, s: DayStrings): string {
  const name = { bukhari: s.colBukhari, muslim: s.colMuslim, abudawud: s.colAbudawud, tirmidhi: s.colTirmidhi, ibnmajah: s.colIbnmajah }[c];
  const g = grade && c !== "bukhari" && c !== "muslim" ? ` · ${l === "ar" ? (GRADE_AR[grade] ?? grade) : grade}` : "";
  return `${name} ${digits(number, l)}${g}`;
}

export function textOf(e: Dhikr, l: Locale, s: DayStrings): DuaText {
  if (e.kind === "dua") {
    const d = e.dua;
    return {
      id: e.id,
      occasion: d.occasion[l],
      arabic: d.arabic,
      meaning: l === "ar" ? null : d.meaning[l],
      verse: null,
      repeat: d.count ? s.duaRepeat.replace("{n}", digits(d.count, l)) : null,
      source: sourceLine(d.collection, d.number, d.grade, l, s),
    };
  }
  return {
    id: e.id,
    occasion: e.occasion[l],
    arabic: e.verse.text.ar,
    meaning: l === "ar" ? null : (e.verse.text[l] ?? null),
    verse: {
      ref: `${s.quranRef} ${digits(e.verse.ref, l)}`,
      footnotes: (l !== "ar" && e.verse.footnotes[l]) || null,
      credit: translationCredit(l) ?? null,
    },
    repeat: null, // its occasion says how often, as in the app
    source: sourceLine(e.source.collection, e.source.number, e.source.grade, l, s),
  };
}
