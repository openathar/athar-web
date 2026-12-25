"use client";

import { useEffect, useRef } from "react";
import { todayIsoInZone } from "~/lib/ramadan";
import { ramadanMoment } from "~/lib/ramadan-soon";
import { visitorNow } from "~/lib/visitor-now";

/**
 * Hangs the start page's swarm behind the text. The engine is loaded when the browser is idle, so it does not
 * compete with the first paint. With reduced motion only the hero is drawn, once; there, without WebGL 2 and
 * without JavaScript the still images (LightForm, OliveTree) and the drawn pattern (Girih) are the composed version.
 */
export function HomeLight() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    const page = el?.closest<HTMLElement>(".lp");
    if (!el || !page) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | null = null;
    let gone = false;
    const start = async () => {
      const { startHomeSwarm } = await import("./swarm-home");
      if (gone) return;
      stop?.();
      stop = startHomeSwarm(el, page, ramadanMoment(todayIsoInZone(Intl.DateTimeFormat().resolvedOptions().timeZone, visitorNow())), still.matches);
      if (!stop) page.dataset.swarm = "off"; // no WebGL 2: the lantern's still image steps in
    };
    // Safari has no requestIdleCallback.
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 600));
    const wait = () => idle(() => void start(), { timeout: 2500 });
    const change = () => {
      stop?.();
      stop = null;
      wait();
    };
    // Phone and desktop have different forms and layouts.
    const width = window.matchMedia("(max-width: 860px)");
    wait();
    still.addEventListener("change", change);
    width.addEventListener("change", change);
    return () => {
      gone = true;
      still.removeEventListener("change", change);
      width.removeEventListener("change", change);
      stop?.();
    };
  }, []);

  return (
    <>
      <div ref={host} className="light-sky" aria-hidden />
      <noscript>
        <style>{".lp-lamp img, .lp-birth-tree { display: block !important } .lp-birth, .lp-birth-hold { position: static !important; height: auto !important; padding-block-end: 0 !important } .lp-birth-hint { display: none }"}</style>
      </noscript>
    </>
  );
}
