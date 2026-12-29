import { dateTag, type Locale } from "./i18n.ts";
import { toArabicDigits } from "./prayer-times.ts";

/** "5.3", "5,3" or "٥.٣": a number with a fixed count of decimals, as the page's language writes it. */
export const decimal = (v: number, digits: number, l: Locale): string =>
  l === "ar"
    ? toArabicDigits(v.toFixed(digits))
    : new Intl.NumberFormat(dateTag(l), { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false }).format(v);

/** A share from 0 to 1 as a whole percentage. Turkish writes the sign first: "%50". */
export function percent(share: number, l: Locale): string {
  const n = Math.round(share * 100);
  return l === "tr" ? `%${n}` : `${l === "ar" ? toArabicDigits(n) : n}%`;
}
