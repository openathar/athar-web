import reflections from "~/data/reflections.json";
import type { Locale } from "~/lib/i18n";
import { getVerse } from "~/lib/quran";
import { allLiveReflections } from "~/lib/reflections-db";
import type { Sign } from "./two-books";

/**
 * Every card of "two books" in one language: the reviewed seed (data/reflections.json) and, where the database is
 * reachable, the rows a human has set to `live`. A row whose verse does not exist is left out.
 */
export async function signsFor(l: Locale): Promise<Sign[]> {
  const rows = [...reflections.entries, ...(await allLiveReflections())];
  const signs = await Promise.all(
    rows.map(async (r) => {
      const verse = await getVerse(r.verse, l).catch(() => null);
      return verse && { verse, field: r.field[l], observation: r.observation[l] };
    }),
  );
  return signs.filter((s) => s !== null);
}

export const DRAFT_MODEL = reflections.provenance.draftModel;
