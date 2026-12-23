/** Everything that is only needed once the section comes near: the du'as themselves and the reckoning of the hours. */
export { MEANINGS_APPROVED } from "~/data/adhkar";
export { DAY_SLOTS, dayDeck, firstCardOf, slotAt, type DayCard, type DaySlot } from "~/lib/dua-day";
export { dayNumber, dayTimes, momentAt, spotOfZone, startLabels, type Spot } from "~/lib/dua-day-now";
export { textOf } from "./text";

import { DAY_DUAS, DAY_SLOTS } from "~/lib/dua-day";

/** The scenes of one time of the day arrive together, and only when one of them is wanted. */
const SCENES = {
  wake: () => import("./scenes/wake"),
  morning: () => import("./scenes/morning"),
  out: () => import("./scenes/out"),
  evening: () => import("./scenes/evening"),
  sleep: () => import("./scenes/sleep"),
  night: () => import("./scenes/night"),
  moment: () => import("./scenes/moment"),
};

export async function sceneSource(id: string): Promise<string> {
  const slot = DAY_SLOTS.find((s) => DAY_DUAS[s].some((e) => e.id === id)) ?? "moment";
  return (await SCENES[slot]()).SCENES[id];
}
