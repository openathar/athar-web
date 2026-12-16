/**
 * Web Worker for the crescent map on /[locale]/ramadan: the grid (~46,000
 * places at 1°) and single places are computed here, off the main thread.
 * Messages: see `CrescentRequest` / `CrescentResponse`.
 */
import {
  crescentEvening,
  crescentGrid,
  nearestNewMoon,
  skyForEvening,
  type CrescentEvening,
  type GridSpec,
  type SkyFn,
} from "./crescent.ts";

export type CrescentRequest =
  | { kind: "grid"; date: string; grid: GridSpec }
  | { kind: "point"; id: string; date: string; lat: number; lon: number };

export type CrescentResponse =
  /** `fields`: see `crescentGrid` ([margin, v] per grid point). */
  | { kind: "grid"; date: string; fields: Float32Array; conjunctionMs: number }
  | { kind: "point"; id: string; date: string; result: CrescentEvening | null };

// The project is typed against the DOM lib; this is the slice of the worker scope used here.
const scope = self as unknown as {
  onmessage: (e: MessageEvent<CrescentRequest>) => void;
  postMessage: (message: CrescentResponse, transfer?: Transferable[]) => void;
};
const skies = new Map<string, SkyFn>();
const skyFor = (date: string) => {
  let sky = skies.get(date);
  if (!sky) {
    sky = skyForEvening(date);
    skies.set(date, sky);
  }
  return sky;
};

scope.onmessage = (e) => {
  const m = e.data;
  if (m.kind === "grid") {
    const fields = crescentGrid(m.date, m.grid, skyFor(m.date));
    const conjunctionMs = nearestNewMoon(Date.parse(`${m.date}T12:00:00Z`));
    scope.postMessage({ kind: "grid", date: m.date, fields, conjunctionMs } satisfies CrescentResponse, [fields.buffer]);
  } else {
    const result = crescentEvening(m.lat, m.lon, m.date, { sky: skyFor(m.date) });
    scope.postMessage({ kind: "point", id: m.id, date: m.date, result } satisfies CrescentResponse);
  }
};
