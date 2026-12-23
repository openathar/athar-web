"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { DaySlot } from "~/lib/dua-day";
import type { Spot } from "~/lib/dua-day-now";
import { isRtl, type Locale } from "~/lib/i18n";
import { useReducedMotion } from "~/lib/use-reduced-motion";
import { visitorNow } from "~/lib/visitor-now";
import { ShareButton } from "~/components/lp/share-button";
import type { DayStrings } from "./app-strings";
import type { DayCopy } from "./copy";
import type { Stage } from "./engine";
import { digits } from "./digits";
import type { DuaText } from "./text";

/**
 * The stage: the living picture of the du'a in view, the line of the day under it, the words below. It opens at the
 * visitor's hour (prayer times of the time zone's place, or of the visitor's own where the browser already has
 * permission; it is never asked for here), follows the clock until one moves, and moves by swipe, drag, arrow keys,
 * the line, or the six times.
 *
 * The du'as, the scenes and the renderer load when the section comes near. Without WebGL a still of each scene
 * stands in (public/day-duas/), without JavaScript the du'a the server chose.
 */

type Slot = { slot: DaySlot; title: string; hint: string; count: number };
type Deck = typeof import("./deck");
type Card = import("~/lib/dua-day").DayCard;
type View = { text: DuaText; slot: DaySlot; index: number };

const ORDER: DaySlot[] = ["wake", "morning", "out", "evening", "sleep", "night"];
const THUMB = 28;

export function DayStage({
  locale,
  strings: s,
  copy,
  slots,
  total,
  first,
  draft,
  line,
}: {
  locale: Locale;
  strings: DayStrings;
  copy: DayCopy;
  slots: Slot[];
  total: number;
  /** What the server shows before the visitor's hour is known. */
  first: View;
  draft: string | null;
  /** CSS gradient of the day's skies. */
  line: string;
}) {
  const rtl = isRtl(locale);
  const reduced = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);

  const near = useNear(section);
  const [deck, setDeck] = useState<Deck | null>(null);
  const spot = useSpot(near, deck);
  const [clock, setClock] = useState<{ current: DaySlot; starts: Record<DaySlot, string> } | null>(null);
  const [cards, setCards] = useState<Card[] | null>(null);
  const [index, setIndex] = useState(first.index);
  /** The du'a under the finger while the line is being scrubbed. */
  const [scrub, setScrub] = useState<number | null>(null);
  const [live, setLive] = useState(false);
  /** Another try after the browser took the context away. */
  const [round, setRound] = useState(0);
  /** Counts the renderers made, so what they show is told to each new one. */
  const [tick, setTick] = useState(0);
  const picked = useRef(false);
  /** How the next picture comes: over from the last one, or out of the sky after scrubbing. */
  const opens = useRef(false);
  const drawn = useRef<{ id: string; index: number } | null>(null);

  useEffect(() => {
    if (near && !deck) void import("./deck").then(setDeck, () => {});
  }, [near, deck]);

  // --- The hour. Until the visitor moves, the deck follows it. ---
  useEffect(() => {
    if (!deck || spot === undefined) return;
    const read = () => {
      const now = visitorNow();
      const times = deck.dayTimes(now, spot);
      const current = deck.slotAt(now.getTime(), times);
      setClock({ current, starts: deck.startLabels(times) });
      if (picked.current) return;
      const next = deck.dayDeck(current, deck.momentAt(now, times), deck.dayNumber(now));
      let at: DaySlot = current;
      if (process.env.NODE_ENV === "development") {
        const wish = new URLSearchParams(window.location.search).get("day") as DaySlot;
        if (deck.DAY_SLOTS.includes(wish)) at = wish;
      }
      setCards(next);
      setIndex(deck.firstCardOf(at, next));
    };
    read();
    const timer = setInterval(read, 30_000);
    return () => clearInterval(timer);
  }, [deck, spot]);

  const card = cards?.[Math.min(cards.length - 1, scrub ?? index)] ?? null;
  const view: View = card && deck ? { text: deck.textOf(card.entry, locale, s), slot: card.slot, index: scrub ?? index } : first;
  const id = view.text.id;
  const at = view.index;
  const count = cards?.length ?? total;
  const slot = slots.find((x) => x.slot === view.slot)!;

  // --- The stage ---
  useEffect(() => {
    const host = picture.current;
    if (!near || !deck || !host) return;
    let gone = false;
    let undo = () => {};
    void import("./engine").then(({ createStage }) => {
      if (gone) return;
      const canvas = document.createElement("canvas");
      canvas.className = "dd-canvas";
      const made = createStage(canvas, {
        source: deck.sceneSource,
        reduced,
        onFirst: () => setLive(true),
        onLost: () => setTimeout(() => setRound((r) => (r < 3 ? r + 1 : r)), 800),
      });
      if (!made) return;
      host.append(canvas);
      stage.current = made;
      drawn.current = null;
      const fit = () => made.resize({ width: canvas.clientWidth, height: canvas.clientHeight, top: -canvas.offsetTop, picture: host.clientHeight });
      const sizes = new ResizeObserver(fit);
      sizes.observe(canvas);
      fit();
      let inView = false;
      const show = () => made.visible(inView && !document.hidden);
      const seen = new IntersectionObserver(([e]) => {
        inView = e.isIntersecting;
        show();
      });
      seen.observe(canvas);
      document.addEventListener("visibilitychange", show);
      undo = () => {
        sizes.disconnect();
        seen.disconnect();
        document.removeEventListener("visibilitychange", show);
        made.dispose();
        canvas.remove();
        stage.current = null;
        setLive(false);
      };
      setTick((n) => n + 1);
    });
    return () => {
      gone = true;
      undo();
    };
  }, [near, deck, reduced, round]);

  // The hour in the sky, with its light over the handle of the line.
  useEffect(() => {
    if (!card || !stage.current) return;
    const track = range.current!.getBoundingClientRect();
    const share = count > 1 ? at / (count - 1) : 0;
    const x = track.left + THUMB / 2 + (rtl ? 1 - share : share) * (track.width - THUMB);
    stage.current.hour(ORDER.indexOf(card.slot) + card.k / card.of, x / document.documentElement.clientWidth);
  }, [card, at, count, rtl, tick]);

  // The picture of the du'a in view.
  useEffect(() => {
    const st = stage.current;
    if (!st || !cards || scrub !== null) return;
    const was = drawn.current;
    if (was?.id === id) return;
    drawn.current = { id, index };
    if (!was || opens.current) st.open(id);
    else st.go(id, index > was.index === rtl ? 1 : -1, Math.abs(index - was.index) > 1);
    opens.current = false;
    // What is one step away is prepared, so the next change can begin at once.
    const timer = setTimeout(() => st.warm([index + 1, index - 1].flatMap((i) => cards[i]?.entry.id ?? [])), reduced ? 300 : 1700);
    return () => clearTimeout(timer);
  }, [id, index, cards, scrub, rtl, reduced, tick]);

  // --- Moving ---
  const turnTo = useCallback(
    (to: number) => {
      if (!cards) return;
      picked.current = true;
      setScrub(null);
      setIndex(Math.min(cards.length - 1, Math.max(0, to)));
    },
    [cards],
  );
  const onKey = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const onLine = e.target === range.current;
    const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ...(onLine ? { ArrowUp: 1, ArrowDown: -1 } : {}) }[e.key];
    if (step) turnTo(index + step);
    else if (onLine && e.key === "Home") turnTo(0);
    else if (onLine && e.key === "End") turnTo(count - 1);
    else return;
    e.preventDefault();
  };

  // The line: while it is held only the sky travels; where it rests, the picture appears.
  const holding = useRef(false);
  const rest = useRef(0);
  const settle = (i: number) => {
    window.clearTimeout(rest.current);
    opens.current = true;
    turnTo(i);
  };
  const onLine = (i: number) => {
    if (!cards) return;
    if (!holding.current) return turnTo(i); // a screen reader's step
    picked.current = true;
    stage.current?.scrub();
    drawn.current = drawn.current && { ...drawn.current, id: "" };
    setScrub(i);
    window.clearTimeout(rest.current);
    rest.current = window.setTimeout(() => settle(i), 420);
  };
  const letGo = () => {
    if (!holding.current) return;
    holding.current = false;
    if (scrub !== null) settle(scrub);
  };
  useEffect(() => () => window.clearTimeout(rest.current), []);

  // Swipe and drag: the finger draws the light across.
  const pull = useRef<{ x: number; y: number; at: number; k: number; way: number; on: boolean; id: number } | null>(null);
  const fade = (k: number) => words.current?.style.setProperty("--pull", String(k));
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    // With a mouse the words stay selectable; only the picture is dragged.
    if (!cards || !e.isPrimary || e.button !== 0 || (e.pointerType === "mouse" && !picture.current!.contains(e.target as Node))) return;
    if ((e.target as Element).closest("a,button,input")) return;
    pull.current = { x: e.clientX, y: e.clientY, at: e.timeStamp, k: 0, way: 0, on: false, id: e.pointerId };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const p = pull.current;
    if (!p || p.id !== e.pointerId || !cards) return;
    const dx = e.clientX - p.x;
    if (!p.on) {
      if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(e.clientY - p.y) * 1.2) return;
      p.on = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const way = Math.sign(dx) || 1;
    const next = cards[index + (way > 0 === rtl ? 1 : -1)];
    // At either end of the day it only gives a little: there is no picture behind it.
    p.way = next ? way : 0;
    p.k = next ? Math.min(1, Math.abs(dx) / (Math.min(720, e.currentTarget.clientWidth) * 0.85)) : 0;
    if (next) stage.current?.pull(next.entry.id, p.k, way);
    fade(p.k);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const p = pull.current;
    pull.current = null;
    if (!p) return;
    fade(0);
    if (!p.on) {
      if (e.type === "pointerup" && picture.current!.contains(e.target as Node)) stage.current?.replay();
      return;
    }
    const speed = (p.k * 1000) / Math.max(1, e.timeStamp - p.at);
    if (e.type === "pointerup" && p.way && (p.k > 0.3 || (speed > 0.55 && p.k > 0.05))) turnTo(index + (p.way > 0 === rtl ? 1 : -1));
    else stage.current?.back();
  };

  const place = spot === undefined ? null : spot ? (spot.own ? copy.here : copy.zone) : copy.clock;
  const position = s.duaOf.replace("{i}", digits(at + 1, locale)).replace("{n}", digits(count, locale));

  return (
    <section ref={section} className="dd" aria-labelledby="dd-title" onKeyDown={onKey}>
      <noscript>
        <style>{".dd-line,.dd-turn button{display:none!important}.dd-turn{display:block!important}"}</style>
      </noscript>
      <header className="lp-wrap dd-head">
        <h2 className="title-l" id="dd-title">
          {s.dayTitle}
        </h2>
        <p className="dd-hour">
          <b>{slot.title}</b> {slot.hint}
        </p>
      </header>

      <div className="dd-move" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <div ref={picture} className="dd-picture" aria-hidden>
          {/* The composed moment of the scene: what is seen without WebGL and without JavaScript. */}
          {!live && <img key={id} className="dd-still" src={`/day-duas/${id}.webp`} alt="" width={1200} height={560} loading="lazy" decoding="async" draggable={false} />}
        </div>

        <div className="lp-wrap dd-line">
          <input
            ref={range}
            className="dd-range"
            style={{ "--dd-day": line } as CSSProperties}
            type="range"
            min={0}
            max={count - 1}
            step={1}
            value={at}
            aria-label={s.dayTitle}
            aria-valuetext={`${position}, ${slot.title}`}
            onChange={(e) => onLine(Number(e.target.value))}
            onPointerDown={() => (holding.current = true)}
            onPointerUp={letGo}
            onPointerCancel={letGo}
          />
          <ol className="dd-times">
            {slots.map((x) => (
              <li key={x.slot} style={{ flexGrow: x.count }}>
                <button type="button" aria-current={x.slot === view.slot ? "true" : undefined} onClick={() => cards && turnTo(deck!.firstCardOf(x.slot, cards))}>
                  <span className="dd-time-name">{x.title}</span>
                  <span className="dd-time-at">
                    {clock ? digits(clock.starts[x.slot], locale) : "\u00a0"}
                    {clock?.current === x.slot && <span className="dd-now"> {s.nowLabel}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div ref={words} className="lp-wrap dd-words" data-scrub={scrub !== null || undefined}>
          <div className="dd-turn">
            <button type="button" aria-label={s.duaPrev} disabled={at === 0} onClick={() => turnTo(index - 1)}>
              <Chevron back />
            </button>
            <p className="dd-occasion">{view.text.occasion}</p>
            <button type="button" aria-label={s.duaNext} disabled={at === count - 1} onClick={() => turnTo(index + 1)}>
              <Chevron />
            </button>
          </div>
          <Words text={view.text} hold={scrub !== null} instant={reduced} copy={copy} />
        </div>
      </div>

      <p className="lp-wrap dd-note">
        {draft && <span>{draft}</span>} {place && <span>{place}</span>}
      </p>
    </section>
  );
}

/** The words. They change as a whole: the old ones leave, the new ones are there; the page glides to their height. */
function Words({ text, hold, instant, copy }: { text: DuaText; hold: boolean; instant: boolean; copy: DayCopy }) {
  const [shown, setShown] = useState(text);
  const inner = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  const leaving = hold || shown.id !== text.id;

  useEffect(() => {
    if (hold || shown === text) return;
    if (instant || shown.id === text.id) return setShown(text);
    const timer = setTimeout(() => setShown(text), 260);
    return () => clearTimeout(timer);
  }, [text.id, hold, instant, shown]);

  useEffect(() => {
    const el = inner.current!;
    const sizes = new ResizeObserver(() => setHeight(el.offsetHeight));
    sizes.observe(el);
    return () => sizes.disconnect();
  }, []);

  const size = shown.arabic.length > 420 ? "xl" : shown.arabic.length > 190 ? "l" : shown.arabic.length > 90 ? "m" : "s";
  return (
    <div className="dd-room" style={{ height }} aria-live="polite">
      <div ref={inner} className="dd-dua" data-leaving={leaving || undefined} data-size={size}>
        <blockquote>
          <p className="quran dd-arabic" lang="ar" dir="rtl">
            {shown.arabic}
          </p>
          {shown.meaning && <p className="dd-meaning">{shown.meaning}</p>}
        </blockquote>
        {shown.verse && (
          <div className="dd-verse">
            <p>
              {shown.verse.ref}
              {shown.verse.credit && ` · ${shown.verse.credit}`}
            </p>
            {shown.verse.footnotes && <p>{shown.verse.footnotes}</p>}
          </div>
        )}
        {shown.repeat && <p className="dd-repeat">{shown.repeat}</p>}
        <p className="dd-source">
          <cite>{shown.source}</cite>
          <ShareButton text={[shown.arabic, shown.meaning, `— ${shown.source}`].filter(Boolean).join("\n")} url="https://openathar.org" label={copy.share} />
        </p>
      </div>
    </div>
  );
}

function Chevron({ back = false }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden data-back={back || undefined}>
      <path d="M9 4.5 16.5 12 9 19.5" />
    </svg>
  );
}

/** True from a viewport before the section comes in until it is some screens away again: then its context is given back. */
function useNear(ref: React.RefObject<HTMLElement | null>): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const come = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "100% 0px" });
    const leave = new IntersectionObserver(([e]) => !e.isIntersecting && setNear(false), { rootMargin: "350% 0px" });
    come.observe(el);
    leave.observe(el);
    return () => {
      come.disconnect();
      leave.disconnect();
    };
  }, [ref]);
  return near;
}

/** The place the times are for. `undefined` until it is settled, `null` = not known. Never asks for permission. */
function useSpot(near: boolean, deck: Deck | null): (Spot & { own?: true }) | null | undefined {
  const [spot, setSpot] = useState<(Spot & { own?: true }) | null>();
  useEffect(() => {
    if (!deck) return;
    setSpot((have) => have ?? deck.spotOfZone(Intl.DateTimeFormat().resolvedOptions().timeZone));
  }, [deck]);
  useEffect(() => {
    if (!near || !navigator.permissions || !navigator.geolocation) return;
    let gone = false;
    let status: PermissionStatus | null = null;
    const use = () => {
      if (status?.state !== "granted") return;
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => !gone && setSpot({ lat: coords.latitude, lon: coords.longitude, own: true }),
        () => {},
        { timeout: 8000, maximumAge: 3_600_000 },
      );
    };
    navigator.permissions.query({ name: "geolocation" }).then(
      (st) => {
        if (gone) return;
        status = st;
        use();
        st.addEventListener("change", use);
      },
      () => {},
    );
    return () => {
      gone = true;
      status?.removeEventListener("change", use);
    };
  }, [near]);
  return spot;
}
