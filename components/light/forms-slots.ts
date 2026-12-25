import type { Form } from "~/lib/light-kit";
import type { TreeMesh } from "~/lib/light-tree-body";

/** What the page and forms-worker.ts say to each other. */
export type FormsRequest = { count: number; visitors: number; small: boolean; cols: number };
export type FormsReply = { slot: number; first: number; form: Form; last: boolean; /** With the two trees: wood and blossoms. */ mesh?: TreeMesh };

/** Slots of the forms in the texture. */
export const Slot = { Tree: 0, Rings: 1, Branches: 2, Sphere: 3, Twins: 4, Girih: 5, Lamp: 6, Water: 7 } as const;
