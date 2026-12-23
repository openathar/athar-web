"use client";

import { useEffect, useRef } from "react";
import type { JourneyLabels } from "./stage/engine";

/** The same condition as in journey.css: motion is welcome, scripts run, and there is room for a stage. */
const LIVE = "(scripting: enabled) and (prefers-reduced-motion: no-preference) and (min-height: 500px)";

/**
 * Sets the journey in motion once the page is there and quiet; the first picture and the texts do not wait for it.
 * With reduced motion, without scripts or without WebGL 2 the still pictures of the stops stay (journey.css).
 */
export function JourneyLive(labels: JourneyLabels) {
  const mark = useRef<HTMLSpanElement>(null);
  const { locale, rtl } = labels;
  const winds = labels.winds.join("|");

  useEffect(() => {
    const root = mark.current?.closest<HTMLElement>("[data-journey]");
    if (!root) return;
    const query = window.matchMedia(LIVE);
    let stop: (() => void) | null = null;
    let run = 0;
    const start = () => {
      stop?.();
      stop = null;
      const mine = ++run;
      if (!query.matches) return;
      const go = async () => {
        const { startJourney } = await import("./stage/engine");
        if (mine !== run) return;
        stop = startJourney(root, { locale, rtl, winds: winds.split("|") });
        if (!stop) root.dataset.still = "";
      };
      // Safari has no requestIdleCallback.
      if ("requestIdleCallback" in window) requestIdleCallback(() => void go(), { timeout: 1500 });
      else setTimeout(() => void go(), 300);
    };
    start();
    query.addEventListener("change", start);
    return () => {
      run++;
      query.removeEventListener("change", start);
      stop?.();
    };
  }, [locale, rtl, winds]);

  return <span ref={mark} hidden />;
}
