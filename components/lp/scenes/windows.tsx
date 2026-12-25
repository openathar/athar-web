"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { gregorianToHijri, moonPhaseAt } from "@openathar/athan-core-ts";
import type { Locale } from "~/lib/i18n";
import { litPath } from "./moon-shape";
import { scatter } from "./use-canvas";

/**
 * What the site can do, seen through six windows. Behind each pointed arch a small scene: the sun on its path, the
 * light of a du'a card's hour, tonight's moon, the thirty nights, the tree at the water, a request and its answer.
 * The windows are links; under pointer or focus their light comes on. Same order as `what.items` (landing-copy.ts).
 */
const ARCH = "M4 236V92C4 56 40 28 80 4C120 28 156 56 156 92V236Z";

function Sun() {
  return (
    <>
      <rect width="160" height="240" fill="#14253c" />
      <path d="M-10 190Q80 20 170 190" className="wn-path" />
      <g className="wn-sun"><circle r="26" fill="#d4a95f" opacity=".22" /><circle r="11" fill="#ffe7b0" /></g>
      <path d="M0 176H160V240H0Z" fill="#0c1420" />
      {[28, 54, 80, 106, 132].map((x) => <circle key={x} cx={x} cy="206" r="3" className="wn-dot" style={{ animationDelay: `${x / 26}s` }} />)}
    </>
  );
}
function Hours() {
  return (
    <>
      <rect width="160" height="240" className="wn-hours" />
      <path d="M0 170Q40 140 80 164T160 150V240H0Z" fill="#0d1a24" />
      <path d="M0 200Q50 176 96 196T160 188V240H0Z" fill="#091019" />
      {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={scatter(i) * 160} cy={40 + scatter(i + 9) * 90} r={0.8 + scatter(i + 3)} className="wn-star" style={{ animationDelay: `${-scatter(i) * 9}s` }} />)}
    </>
  );
}
function Moon({ f }: { f: number }) {
  return (
    <>
      <rect width="160" height="240" fill="#0d1422" />
      <g transform="translate(80 108)">
        <circle r="56" fill="#d4a95f" opacity=".08" className="wn-breathe" />
        <circle r="42" fill="#1a2130" />
        <clipPath id="wn-moon"><path d={litPath(f, 42)} /></clipPath>
        <image href="/textures/moon_lroc_2k.jpg" x="-84" y="-42" width="168" height="84" preserveAspectRatio="none" clipPath="url(#wn-moon)" />
      </g>
      <path d="M0 200H160V240H0Z" fill="#0a111c" />
      <path d="M58 212H102M66 220H94M72 228H88" className="wn-glint" />
    </>
  );
}
function Nights({ lit }: { lit: number }) {
  return (
    <>
      <rect width="160" height="240" fill="#101a24" />
      {Array.from({ length: 30 }, (_, i) => (
        <circle key={i} cx={35 + (i % 5) * 22.5} cy={78 + Math.floor(i / 5) * 25} r={i < lit ? 5 : 3.6} className={i < lit ? "wn-lit" : "wn-night"} style={{ animationDelay: `${i * 0.13}s` }} />
      ))}
      <path d="M80 26a13 13 0 1 0 11 20 11 11 0 0 1-11-20Z" fill="#d4a95f" />
    </>
  );
}
function Tree() {
  return (
    <>
      <rect width="160" height="240" fill="#0d1622" />
      <path d="M0 150H160V240H0Z" fill="#0f3a2e" />
      <path d="M80 152C78 126 82 116 80 98M80 122Q58 108 44 84M80 116Q104 102 118 80M80 104Q70 84 72 62M80 106Q92 86 94 66" className="wn-wood" />
      <path d="M80 152Q60 176 42 198M80 152Q82 180 78 214M80 152Q102 174 122 196" className="wn-root" />
      {[[44, 84], [58, 66], [72, 60], [94, 64], [108, 72], [119, 82], [84, 48], [34, 98], [128, 98]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8" className="wn-leaf" style={{ animationDelay: `${-i * 0.7}s` }} />)}
      <path d="M-40 150q20-5 40 0t40 0 40 0 40 0 40 0 40 0" className="wn-wave" />
    </>
  );
}
function Answer() {
  return (
    <>
      <rect width="160" height="240" fill="#0d131d" />
      <g className="wn-code">
        {[[30, 70, 64], [42, 90, 84], [42, 106, 60], [42, 122, 76], [42, 138, 52], [42, 154, 70], [30, 174, 14]].map(([x, y, w], i) => <rect key={i} x={x} y={y} width={w} height="5" rx="2.5" style={{ animationDelay: `${i * 0.22}s` }} />)}
      </g>
      <circle cx="80" cy="42" r="5" className="wn-dot" />
      <path d="M80 47V62" stroke="#d4a95f" />
    </>
  );
}

export function Windows({ items, locale }: { items: { title: string; body: string; href: string }[]; locale: Locale }) {
  const [sky, setSky] = useState({ f: 0.12, lit: 0 });
  useEffect(() => {
    const now = new Date();
    const h = gregorianToHijri(now, "en");
    setSky({ f: moonPhaseAt(now).ageDays / 29.530588853, lit: h.month === 9 ? h.day : 0 });
  }, []);
  const views = [<Sun key="s" />, <Hours key="h" />, <Moon key="m" f={sky.f} />, <Nights key="n" lit={sky.lit} />, <Tree key="t" />, <Answer key="a" />];
  return (
    <ul className="wn">
      {items.map((it, i) => (
        <li key={it.title}>
          <Link href={it.href.startsWith("#") ? it.href : `/${locale}${it.href}`}>
            <svg viewBox="0 0 160 240" aria-hidden className="wn-view">
              <defs><clipPath id={`wn-${i}`}><path d={ARCH} /></clipPath></defs>
              <g clipPath={`url(#wn-${i})`}>{views[i]}</g>
              <path d={ARCH} className="wn-frame" pathLength={1} />
            </svg>
            <span className="wn-text"><h3>{it.title}</h3><p>{it.body}</p></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
