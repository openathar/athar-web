"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { moonPhaseAt } from "@openathar/athan-core-ts";
import type { Locale } from "~/lib/i18n";
import type { Picture } from "./painter";
import { Scene } from "./scene";
import { ANSWER, DAY, FEELINGS, LANTERN, MOON } from "./window-scenes";

/**
 * What the site can do, seen through six windows: a day with its five prayers, the du'a picture of the visitor's own
 * hour, tonight's moon, the Ramadan lantern over thirty lights, the tree of feelings, a request and its answer.
 * The windows are links. Same order as `what.items` (landing-copy.ts).
 */
const ARCH = "M0 1V.4C0 .23 .24 .115 .5 0C.76 .115 1 .23 1 .4V1Z";
const FRAME = "M1 239V96C1 56 40 29 80 2C120 29 159 56 159 96V239Z";
const INNER = "M6 234V98C6 61 43 35 80 9C117 35 154 61 154 98V234Z";

/** A picture of the app for the hour, by the visitor's clock: [until hour, du'a]. */
const HOURS: [number, string][] = [[4, "tahajjud"], [7, "wake"], [11, "morning"], [15, "home"], [19, "eveningBi"], [24, "aslamtu"]];

const STILLS = ["day", "hours", "moon", "lantern", "feelings", "answer"];

export function Windows({ items, locale }: { items: { title: string; body: string; href: string }[]; locale: Locale }) {
  const list = useRef<HTMLUListElement>(null);
  const [views, setViews] = useState<(Picture | null)[]>([]);

  useEffect(() => {
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        const now = new Date();
        const dua = HOURS.find(([until]) => now.getHours() < until)![1];
        setViews([
          { id: "day", source: DAY },
          null,
          { id: "moon", source: MOON, texture: "/textures/moon_lroc_2k.jpg", phase: moonPhaseAt(now).ageDays / 29.530588853 },
          { id: "lantern", source: LANTERN, texture: "/light/lantern.webp" },
          { id: "feelings", source: FEELINGS, texture: "/light/water-tall.webp" },
          { id: "answer", source: ANSWER },
        ]);
        void import("~/components/lp/day-duas/deck").then((m) => m.sceneSource(dua)).then((source) => setViews((v) => v.map((x, i) => (i === 1 ? { id: `dua ${dua}`, source } : x))), () => {});
      },
      { rootMargin: "600px 0px" },
    );
    near.observe(list.current!);
    return () => near.disconnect();
  }, []);

  return (
    <ul className="wn" ref={list}>
      {items.map((it, i) => (
        <li key={it.title}>
          <Link href={it.href.startsWith("#") ? it.href : `/${locale}${it.href}`}>
            <span className="wn-view" aria-hidden>
              <Scene picture={views[i] ?? null} still={`/light/window-${STILLS[i]}.webp`} fps={40} />
              <svg viewBox="0 0 160 240">
                {i === 0 && (
                  <clipPath id="wn-arch" clipPathUnits="objectBoundingBox">
                    <path d={ARCH} />
                  </clipPath>
                )}
                <path d={FRAME} className="wn-frame" pathLength={1} />
                <path d={INNER} className="wn-frame" pathLength={1} />
              </svg>
            </span>
            <span className="wn-text">
              <h3>{it.title}</h3>
              <p>{it.body}</p>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
