import type { Locale } from "~/lib/i18n";

const ARABIC = "٠١٢٣٤٥٦٧٨٩";

/** Numbers as the page's language writes them. On its own, so the first load carries no du'a data for it. */
export const digits = (v: string | number, l: Locale) => (l === "ar" ? String(v).replace(/\d/g, (d) => ARABIC[Number(d)]) : String(v));
