import { MEANINGS_APPROVED } from "~/data/adhkar";
import { DAY_CARDS, DAY_DUAS, DAY_SLOTS, type DaySlot } from "~/lib/dua-day";
import { isRtl, type Locale } from "~/lib/i18n";
import { DAY_STRINGS, type DayStrings } from "./app-strings";
import { DAY_COPY } from "./copy";
import { DayStage } from "./day-stage";
import { skyGradient } from "./sky";
import { textOf } from "./text";
import "./day-duas.css";

const TITLE: Record<DaySlot, keyof DayStrings> = { wake: "dayWake", morning: "dayMorning", out: "dayOut", evening: "dayEvening", sleep: "daySleep", night: "dayNight" };
const HINT: Record<DaySlot, keyof DayStrings> = { wake: "dayWakeHint", morning: "dayMorningHint", out: "dayOutHint", evening: "dayEveningHint", sleep: "daySleepHint", night: "dayNightHint" };

/**
 * "Du'as through the day", as in the app (mobile/src/components/dua-cards.tsx), with the room a page has. The server
 * renders a du'a of the morning; in the browser the section opens at the visitor's own hour (`day-stage.tsx`).
 */
export function DayDuas({ locale: l }: { locale: Locale }) {
  const s = DAY_STRINGS[l];
  const total = DAY_CARDS.length;
  const slots = DAY_SLOTS.map((slot) => ({ slot, title: s[TITLE[slot]], hint: s[HINT[slot]], count: DAY_DUAS[slot].length }));
  const bounds = slots.reduce<number[]>((all, { count }) => [...all, all[all.length - 1] + count / total], [0]);
  // Of the du'as of a morning another one each day, as before in "du'a of the day".
  const list = DAY_DUAS.morning;
  const first = textOf(list[Math.floor(Date.now() / 86_400_000) % list.length], l, s);

  return (
    <DayStage
      locale={l}
      strings={s}
      copy={DAY_COPY[l]}
      slots={slots}
      total={total}
      first={{ text: first, slot: "morning", index: slots[0].count }}
      draft={l !== "ar" && !MEANINGS_APPROVED ? s.adhkarDraft : null}
      line={skyGradient(bounds, isRtl(l))}
    />
  );
}
