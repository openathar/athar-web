"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import type { Locale } from "~/lib/i18n";
import type { VerseText } from "~/lib/quran";
import { toArabicDigits } from "~/lib/prayer-times";
import { sceneCopy } from "~/lib/scene-copy";
import { painter, type Picture } from "~/components/lp/scenes/painter";
import { Scene } from "~/components/lp/scenes/scene";
import { NIGHT } from "~/components/lp/scenes/window-scenes";

/** `lang`: the language of `field` and `observation`. */
export type Sign = { verse: VerseText; lang: Locale; field: string; observation: string };
type Labels = { revealed: string; observed: string; draft: string; next: string };

/**
 * "Two books" as in the app (mobile/src/components/two-books.tsx): a deck of cards under a drawn picture of the verse.
 * One face carries the verse as it was revealed; turned over, the world as it is observed. A tap turns the card, a
 * swipe or "another sign" brings the next. The verse moves only when the reader moves it. Without JavaScript both
 * faces stand below each other.
 */
export function TwoBooks({ signs, locale, labels, first }: { signs: Sign[]; locale: Locale; labels: Labels; first: number }) {
  const c = sceneCopy[locale].books;
  const num = (s: string | number) => (locale === "ar" ? toArabicDigits(s) : String(s));
  const [index, setIndex] = useState(first);
  const [turned, setTurned] = useState(false);
  const [scenes, setScenes] = useState<Record<string, string> | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const sign = signs[index];

  // The page is built for everyone; the visitor's own date decides the first card.
  useEffect(() => {
    const now = new Date();
    setIndex(Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000) % signs.length);
  }, [signs.length]);

  useEffect(() => {
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        void import("./scenes").then((m) => setScenes(m.SCENES), () => {});
      },
      { rootMargin: "800px 0px" },
    );
    near.observe(root.current!);
    return () => near.disconnect();
  }, []);

  const pictureOf = useCallback(
    (key: string): Picture | null => scenes && (scenes[key] ? { id: `sign ${key}`, source: scenes[key] } : { id: "sign night", source: NIGHT }),
    [scenes],
  );
  const picture = useMemo(() => pictureOf(sign.verse.key), [pictureOf, sign]);
  const following = (index + 1) % signs.length;
  useEffect(() => {
    const next = pictureOf(signs[following].verse.key);
    const timer = setTimeout(() => next && painter()?.warm(next), 1500);
    return () => clearTimeout(timer);
  }, [pictureOf, signs, following]);

  const next = async (way: number) => {
    if (busy.current) return;
    const el = card.current!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    busy.current = true;
    if (!calm) await el.animate({ transform: `translateX(${way * 115}%) rotate(${way * 9}deg)`, opacity: 0 }, { duration: 300, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" }).finished;
    setTurned(false);
    setIndex(following);
    requestAnimationFrame(() => {
      for (const a of el.getAnimations()) a.cancel();
      el.style.transform = "";
      // It rises out of the deck.
      if (!calm) el.animate([{ transform: "translateY(1.1rem) scale(.95)", opacity: 0.55 }, { transform: "none", opacity: 1 }], { duration: 480, easing: "cubic-bezier(.2,.8,.3,1)" });
      busy.current = false;
    });
  };

  const onCard = (e: MouseEvent) => {
    if ((e.target as Element).closest("a, button") || swiped.current || window.getSelection()?.toString()) return;
    setTurned((v) => !v);
  };

  // Swipe: with a finger or a pen only, so a mouse can still select the verse.
  const pull = useRef<{ x: number; y: number; at: number; on: boolean } | null>(null);
  const swiped = useRef(false);
  const onDown = (e: PointerEvent) => {
    swiped.current = false;
    if (e.isPrimary && e.pointerType !== "mouse" && !busy.current) pull.current = { x: e.clientX, y: e.clientY, at: e.timeStamp, on: false };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const p = pull.current;
    if (!p) return;
    const dx = e.clientX - p.x;
    if (!p.on) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - p.y)) return;
      p.on = swiped.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    card.current!.style.transform = `translateX(${dx}px) rotate(${dx / 26}deg)`;
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const p = pull.current;
    pull.current = null;
    if (!p?.on) return;
    const dx = e.clientX - p.x;
    const fast = Math.abs(dx) / Math.max(1, e.timeStamp - p.at) > 0.6;
    if (e.type === "pointerup" && (fast || Math.abs(dx) > e.currentTarget.clientWidth * 0.28)) return void next(Math.sign(dx));
    const el = card.current!;
    const from = el.style.transform;
    el.style.transform = "";
    el.animate([{ transform: from }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,1.3,.4,1)" });
  };

  const v = sign.verse;
  const counter = `${num(index + 1)} / ${num(signs.length)}`;
  const foot = (hidden: boolean) => (
    <div className="bk-foot">
      <span className="bk-count">{counter}</span>
      <button type="button" tabIndex={hidden ? -1 : 0} onClick={() => setTurned((t) => !t)}>
        {c.turn}
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v4.5h-4.5" />
        </svg>
      </button>
    </div>
  );
  return (
    <div className="bk" ref={root}>
      <noscript>
        <style>{".bk-face{grid-area:auto!important;transform:none!important;visibility:visible!important}.bk button{display:none!important}"}</style>
      </noscript>
      <Scene picture={picture} still={`/signs/${v.key.replace(":", "-")}.webp`} className="bk-picture" />
      <button type="button" className="bk-next" onClick={() => void next(locale === "ar" ? 1 : -1)}>
        {labels.next} <span aria-hidden className="lp-app-arrow">→</span>
      </button>
      <div className="bk-deck" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <i className="bk-ghost" aria-hidden />
        <i className="bk-ghost" aria-hidden />
        <div className="bk-card" ref={card} onClick={onCard}>
          <div className="bk-turn" data-turned={turned || undefined}>
            <article className="bk-face" aria-hidden={turned}>
              <span className="bk-mark" aria-hidden>
                {num(v.key)}
              </span>
              <header>
                <b>{labels.revealed}</b>
                <span>{num(v.key)}</span>
              </header>
              <p lang="ar" dir="rtl" className="quran bk-verse">
                {v.arabic}
              </p>
              <p className="bk-meaning" lang={v.lang}>{v.rendered}</p>
              {v.footnotes && <p className="bk-fine bk-notes">{v.footnotes}</p>}
              <p className="bk-fine">
                {v.attribution} ·{" "}
                <a href={v.sourceUrl} tabIndex={turned ? -1 : 0}>
                  {v.sourceLabel}
                </a>{" "}
                ·{" "}
                <a href="https://tanzil.net" tabIndex={turned ? -1 : 0}>
                  {v.arabicSource} (tanzil.net)
                </a>
              </p>
              {foot(turned)}
            </article>
            <article className="bk-face bk-back" aria-hidden={!turned}>
              <header>
                <b>{labels.observed}</b>
                <span lang={sign.lang}>{sign.field}</span>
              </header>
              <p className="bk-observation" lang={sign.lang}>{sign.observation}</p>
              <p className="bk-fine">{labels.draft}</p>
              {foot(!turned)}
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
