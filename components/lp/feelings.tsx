"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { DEEPER_URL, FEELINGS, STAGE, TEXT_IDS, counterpartOf, type Feeling, type Place } from "~/lib/emotion-map";
import type { Locale } from "~/lib/i18n";
import type { EmotionCopy } from "~/lib/lp-copy";
import { toArabicDigits } from "~/lib/prayer-times";

/**
 * Der Baum an der Wasserlinie: oben die Aeste (Brust), unten die Wurzeln (Bauch), am Wasser das Herz als Blume; jedes
 * Gefuehl nach Amin Sabry ist ein Licht an seinem Platz (lib/emotion-map.ts). Baum und Wasser zeichnet der
 * Lichterschwarm (components/light/swarm-home.ts): er liest die Wahl aus den Datenattributen der Buehne und bewegt
 * sich so, wie sich das Gefuehl anfuehlt (feeling-motion.ts). Ohne Schwarm stehen ein Standbild und Punkte da.
 *
 * Zum Finden: ein Tippen auf der Buehne nimmt das naechste Licht; daneben Suche und Liste aller Gefuehle (ein
 * Tab-Stopp, darin Pfeiltasten), die auch der Weg fuer Tastatur und Screenreader sind.
 */

/** Namen, die immer an ihrem Licht stehen; auf dem Telefon nur die ersten sechs. */
const SIGNS = ["love", "faith", "raja", "sadness", "quwwa", "hate", "shukr", "ghadab", "karama", "sabr", "hurriya", "ikhlas", "peace", "farah"];
const PAD = 0.03;
const byId = new Map(FEELINGS.map((f) => [f.id, f]));

/** Vergleichbar machen: ohne Akzente, Tashkil und Hamza-Formen; ł und ı zerlegt NFKD nicht. */
const plain = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase()
    .replace(/ł/g, "l")
    .replace(/ı/g, "i");
const HAY = FEELINGS.map((f) => plain(`${f.de} ${f.en} ${f.ar} ${f.pl} ${f.tr}`));

const top = (p: Place, s: { up: number; down: number }) => ((s.up + PAD - p.y) / (s.up + s.down + 2 * PAD)) * 100;
const spot = (f: Feeling): CSSProperties => ({
  ["--wx" as string]: f.wide.x,
  ["--wy" as string]: `${top(f.wide, STAGE.wide).toFixed(2)}%`,
  ["--tx" as string]: f.tall.x,
  ["--ty" as string]: `${top(f.tall, STAGE.tall).toFixed(2)}%`,
});

export function Feelings({ copy: c, locale }: { copy: EmotionCopy; locale: Locale }) {
  const stage = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [tall, setTall] = useState(false);
  const [stop, setStop] = useState<string | null>(null);
  const num = (v: number) => (locale === "ar" ? toArabicDigits(v) : String(v));

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 860px)");
    const on = () => setTall(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const cur = sel ? byId.get(sel)! : null;
  const other = sel ? counterpartOf(sel) : null;
  const text = sel ? (TEXT_IDS as readonly string[]).indexOf(sel) : -1;
  // Die sechs Gefuehle mit eigenem Text tragen dort den gelaeufigeren Namen.
  const nameOf = (id: string) => {
    const i = (TEXT_IDS as readonly string[]).indexOf(id);
    return i >= 0 ? c.items[i].name : byId.get(id)![locale];
  };
  const placeOf = (id: string | null) => {
    if (!id) return undefined;
    const p = byId.get(id)![tall ? "tall" : "wide"];
    return `${p.x},${p.y}`;
  };

  /** Das naechste Licht unter Zeiger oder Finger; null, wenn keines nah genug ist, "heart" an der Blume. */
  const nearest = (e: PointerEvent | React.MouseEvent, reach: number): string | null => {
    const r = stage.current!.getBoundingClientRect();
    const s = STAGE[tall ? "tall" : "wide"];
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = s.up + PAD - (e.clientY - r.top) / r.width;
    let best = Math.hypot(x, y) < (tall ? 0.07 : 0.034) ? "heart" : null;
    let d = best ? Math.hypot(x, y) : reach / r.width;
    for (const f of FEELINGS) {
      const p = f[tall ? "tall" : "wide"];
      const q = Math.hypot(p.x - x, p.y - y);
      if (q < d) {
        d = q;
        best = f.id;
      }
    }
    return best;
  };

  const choose = (id: string | null) => {
    setSel(id);
    if (id) setStop(id);
  };

  const words = plain(query.trim());
  const shown = useMemo(() => FEELINGS.filter((_, i) => !words || HAY[i].includes(words)), [words]);
  const tab = shown.some((f) => f.id === stop) ? stop : shown[0]?.id;

  const go = (id: string) => {
    setStop(id);
    list.current?.querySelector<HTMLElement>(`[data-id="${id}"]`)?.focus();
  };
  const onListKey = (e: KeyboardEvent) => {
    const i = shown.findIndex((f) => f.id === tab);
    const step = { ArrowDown: 1, ArrowUp: -1, ArrowRight: locale === "ar" ? -1 : 1, ArrowLeft: locale === "ar" ? 1 : -1 }[e.key];
    const next = step ? i + step : e.key === "Home" ? 0 : e.key === "End" ? shown.length - 1 : -1;
    if (next < 0 || next >= shown.length) return;
    e.preventDefault();
    go(shown[next].id);
  };

  /** Aus der Liste gewaehlt: auf dem Telefon das Licht ins Bild holen. */
  const pick = (id: string) => {
    choose(id);
    const r = stage.current!.getBoundingClientRect();
    const y = r.top + (top(byId.get(id)![tall ? "tall" : "wide"], STAGE[tall ? "tall" : "wide"]) / 100) * r.height;
    if (tall && (y < 60 || y > window.innerHeight - 60)) {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollBy({ top: y - window.innerHeight * 0.45, behavior: still ? "auto" : "smooth" });
    }
  };

  const signs = new Set([...SIGNS, ...[sel, other, hover].filter((v): v is string => !!v && v !== "heart")]);

  return (
    <div className="fl">
      <div
        ref={stage}
        className="fl-stage"
        dir="ltr"
        role="img"
        aria-label={c.alt}
        data-light="water"
        data-motion={cur?.motion}
        data-at={placeOf(sel)}
        data-to={placeOf(other)}
        data-hover={hover === "heart" ? undefined : placeOf(hover)}
        style={{ cursor: hover ? "pointer" : undefined }}
        onPointerMove={(e) => e.pointerType === "mouse" && setHover(nearest(e, 34))}
        onPointerLeave={() => setHover(null)}
        onClick={(e) => {
          const id = nearest(e, 46);
          if (id) choose(id === "heart" ? null : id);
        }}
      >
        <picture className="light-still">
          <source media="(max-width: 860px)" srcSet="/light/water-tall.webp" />
          <img src="/light/water.webp" alt="" loading="lazy" decoding="async" />
        </picture>
        {FEELINGS.map((f) => (
          <i key={f.id} className={`fl-dot light-still is-${f.zone}${f.id === sel || f.id === other ? " is-on" : ""}`} style={spot(f)} />
        ))}
        {[...signs].map((id) => {
          const f = byId.get(id)!;
          const mark = id === sel ? " is-on" : id === other ? " is-pair" : id === hover ? " is-hover" : "";
          return (
            <span key={id} className={`fl-name is-${f.zone}${mark}${!mark && SIGNS.indexOf(id) > 5 ? " is-extra" : ""}${sel && !mark ? " is-back" : ""}`} style={spot(f)}>
              {/* The place is laid out left to right (the tree does not mirror), only the text has its direction. */}
              <bdi lang={locale}>{nameOf(id)}</bdi>
            </span>
          );
        })}
      </div>

      <div className="fl-panel" aria-live="polite">
        {cur ? (
          <>
            <p className="lp-eyebrow mono">
              {cur.zone === "belly" ? c.belly : c.chest}
              <br />
              {cur.side === "strong" ? c.sideStrong : cur.side === "weak" ? c.sideWeak : c.sideMid}
            </p>
            <h3>{nameOf(cur.id)}</h3>
            {locale !== "ar" && (
              <p className="fl-ar quran" lang="ar" dir="rtl">
                {cur.ar}
              </p>
            )}
            {text >= 0 && <p>{c.items[text].body}</p>}
            <p className="fl-moves">{c.motions[cur.motion]}</p>
            {other && (
              <button type="button" className="fl-pair" onClick={() => choose(other)}>
                {c.counterpart}: {nameOf(other)} <span aria-hidden className="lp-app-arrow">→</span>
              </button>
            )}
          </>
        ) : (
          <>
            <h3>{c.heart.name}</h3>
            <p>{c.heart.body}</p>
            <p className="fl-moves">{c.hint}</p>
          </>
        )}
      </div>

      <div className="fl-find" role="group" aria-label={c.all.replace("{n}", num(FEELINGS.length))}>
        <label className="fl-search">
          <span className="mono">{c.all.replace("{n}", num(FEELINGS.length))}</span>
          <input
            type="search"
            value={query}
            placeholder={c.search}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" && tab) {
                e.preventDefault();
                go(tab);
              } else if (e.key === "Enter" && shown[0]) pick(shown[0].id);
            }}
          />
        </label>
        <p className="sr-only" role="status">
          {words ? c.found.replace("{n}", num(shown.length)) : ""}
        </p>
        <div ref={list} className="fl-list" onKeyDown={onListKey}>
          {shown.length === 0 && <p className="fl-none">{c.none}</p>}
          {(["chest", "belly"] as const).map((zone) => {
            const here = shown.filter((f) => f.zone === zone);
            return here.length === 0 ? null : (
              <div key={zone} className={`is-${zone}`}>
                <p className="mono">{zone === "chest" ? c.chest : c.belly}</p>
                <ul>
                  {here.map((f) => (
                    <li key={f.id}>
                      <button type="button" data-id={f.id} aria-pressed={f.id === sel} tabIndex={f.id === tab ? 0 : -1} onClick={() => pick(f.id)} onPointerEnter={() => setHover(f.id)} onPointerLeave={() => setHover(null)}>
                        {nameOf(f.id)}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      <div className="fl-foot">
        <p className="fl-deeper">
          <a href={DEEPER_URL} className="lp-link">
            {c.deeper} <span aria-hidden>↓</span>
          </a>
        </p>
        <p>{c.count.replace("{n}", num(FEELINGS.length))}</p>
        <p>
          {c.note} {c.ours}
        </p>
        <p>
          <a href={c.sourceUrl} rel="noopener">
            {c.source}
          </a>
        </p>
      </div>
    </div>
  );
}
