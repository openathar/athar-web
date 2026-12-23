import type { Motion } from "~/lib/emotion-map";

/**
 * How lights and water answer a feeling: one set of numbers per family, all read by the same shader (Mode.Water in
 * light-engine.ts). The controller moves slowly from one set to the next, so any feeling can follow any other.
 */
export type Feel = {
  /** Height and speed of the waves. */
  wave: number;
  chop: number;
  /** 0–1: the surface becomes a mirror, the crown stands in it upside down. */
  mirror: number;
  /** 0–1: two currents circle the chosen place. */
  swirl: number;
  /** Lights draw toward the chosen place (+) or make room (−). */
  pull: number;
  /** Trembling. */
  shake: number;
  /** Loose lights sink (−) or rise (+). */
  drift: number;
  /** 0–1: everything bends away from the chosen place. */
  lean: number;
  /** The crown stretches upward. */
  lift: number;
  /** 0–1: one single light rises from the chosen place. */
  rise: number;
  /** 0–1: light runs along the wood, from the roots into the branches. */
  flow: number;
  /** Overall brightness; 1 = as at rest. */
  glow: number;
};

/** Nothing chosen: a mild evening. */
export const REST: Feel = { wave: 0.35, chop: 0.5, mirror: 0.15, swirl: 0, pull: 0, shake: 0, drift: 0.05, lean: 0, lift: 0, rise: 0, flow: 0.15, glow: 1 };

export const FEEL: Record<Motion, Feel> = {
  still: { ...REST, wave: 0, chop: 0.15, mirror: 1, drift: 0, flow: 0, glow: 1.05 },
  hold: { ...REST, wave: 0.12, chop: 0.25, mirror: 0.35, drift: 0, flow: 0.1, glow: 1.15 },
  rise: { ...REST, wave: 0.2, chop: 0.35, mirror: 0.3, drift: 0.3, rise: 1, glow: 0.8 },
  open: { ...REST, wave: 0.55, chop: 0.8, pull: -0.5, drift: 0.35, lift: 0.25, glow: 1.3 },
  circle: { ...REST, wave: 0.3, chop: 0.5, swirl: 1, glow: 0.95 },
  flow: { ...REST, wave: 0.3, chop: 0.5, drift: 0.45, flow: 1, glow: 1.05 },
  shake: { ...REST, wave: 0.4, chop: 2.6, pull: 0.8, shake: 1, drift: 0, glow: 0.75 },
  surge: { ...REST, wave: 2.05, chop: 1.9, pull: -0.25, shake: 0.12, drift: 0.2, glow: 1.2 },
  sink: { ...REST, wave: 0.15, chop: 0.25, drift: -1, lift: -0.35, flow: 0, glow: 0.7 },
  close: { ...REST, wave: 0.1, chop: 0.3, pull: 0.85, drift: -0.1, flow: 0, glow: 0.55 },
  tower: { ...REST, wave: 0.45, chop: 0.7, drift: 0.5, lift: 1, flow: 0.3, glow: 1.1 },
  turn: { ...REST, wave: 0.5, chop: 0.8, pull: -0.6, lean: 1, drift: 0, glow: 0.8 },
};
