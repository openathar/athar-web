import type { Form } from "~/lib/light-kit";
import type { TreeMesh } from "~/lib/light-tree-body";

/** What the page and forms-worker.ts say to each other. */
export type FormsRequest = { count: number; visitors: number; small: boolean; cols: number };
export type FormsReply = { slot: number; first: number; form: Form; last: boolean; /** With the two trees: wood and blossoms. */ mesh?: TreeMesh };

/** Slots of the forms in the texture. */
export const Slot = { Tree: 0, Rings: 1, Sphere: 2, Twins: 3, Girih: 4, Lamp: 5, Water: 6 } as const;
