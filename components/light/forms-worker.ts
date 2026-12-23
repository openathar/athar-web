import { FEELINGS } from "~/lib/emotion-map";
import { branches, girih, rings, sphere, tree, twins } from "~/lib/light-forms";
import type { Form } from "~/lib/light-kit";
import { lanternLights } from "~/lib/light-lantern";
import { waterTree } from "~/lib/light-water";
import { Slot, type FormsReply, type FormsRequest } from "./forms-slots";

/**
 * Grows the start page's forms away from the main thread: the trees alone take a few hundred milliseconds on a slow
 * phone. The lantern comes first, everything else while it assembles.
 */
self.onmessage = (e: MessageEvent<FormsRequest>) => {
  const { count, visitors, small, cols } = e.data;
  const guests = count - visitors;
  const jobs: [slot: number, first: number, make: () => Form][] = [
    [Slot.Lamp, 0, () => lanternLights(count)],
    [Slot.Tree, 0, () => tree(count)],
    [Slot.Rings, visitors, () => rings(guests)],
    [Slot.Branches, visitors, () => branches(guests)],
    [Slot.Sphere, visitors, () => sphere(guests)],
    [Slot.Twins, visitors, () => twins(guests)],
    [Slot.Girih, 0, () => girih(count, cols, 3)],
    [Slot.Water, 0, () => waterTree(count, FEELINGS, small)],
  ];
  jobs.forEach(([slot, first, make], i) => {
    const form = make();
    const reply: FormsReply = { slot, first, form, last: i === jobs.length - 1 };
    self.postMessage(reply, { transfer: [form.a.buffer, form.b.buffer] });
  });
};
